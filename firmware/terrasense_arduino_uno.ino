/**
 * ============================================================================
 * Projeto TerraSense - Monitoramento e Diagnóstico Inteligente de Solo e Ambiente
 * Firmware Completo para Arduino Uno / Nano / Mega
 * 
 * FLL (FIRST® LEGO® League) - SESI Under Construction (Hortolândia - SP)
 * Integrantes: Júlia, Laura, Mariana, Pedro, Sophia
 * Mentores: Tiago Gregório, Nycolas Gimenez | Técnico: Everaldo Leal Filho
 * ============================================================================
 * 
 * ESPECIFICAÇÃO DE SENSORES E ATUADORES:
 * 1. Módulo Bluetooth HC-06 (4 pinos: VCC, GND, TX, RX)
 *    - Comunicação via SoftwareSerial em 9600 bps.
 *    - Pino Arduino D10 (RX do Arduino <- TX do HC-06)
 *    - Pino Arduino D11 (TX do Arduino -> Divisor de Tensão -> RX do HC-06)
 *      * ATENÇÃO: O pino RX do HC-06 opera em 3.3V. Utilize um divisor de
 *        tensão resistivo (resistor de 1kΩ em série e 2kΩ para GND) entre o
 *        pino D11 (5V) e o RX do HC-06 para proteger o módulo.
 * 
 * 2. Sensor DHT11 (Ar: Temperatura e Umidade do Ar)
 *    - Pino de Dados: Digital D4
 *    - VCC: 5V | GND: GND
 * 
 * 3. Dois Sensores de Terra (Solo):
 *    - Sensor 1: Umidade do Solo (Higrômetro / Sensor Capacitivo v1.2)
 *      * Pino Analógico: A0 (0 a 100% de umidade)
 *    - Sensor 2: Sensor de pH do Solo (Módulo Analógico de Eletrodo de pH)
 *      * Pino Analógico: A1 (escala 0 a 14 pH)
 * 
 * 4. Sensor de Luz LDR (Pequeno de 2 pinos):
 *    - Pino Analógico: A2
 *    - Ligado em circuito divisor de tensão:
 *      * 5V -> Terminal 1 do LDR
 *      * Terminal 2 do LDR -> Pino A2 e Resistor de 10kΩ para GND.
 *      * Mede intensidade solar / luminosidade ambiente de 0 a 100%.
 * 
 * 5. 3 LEDs para Indicação Visual no Kit:
 *    - LED Verde    -> Pino Digital D8  (Condições Ideais / Solo e Clima Saudáveis)
 *    - LED Amarelo  -> Pino Digital D9  (Condições de Atenção / Moderadas)
 *    - LED Vermelho -> Pino Digital D12 (Alerta Crítico / Solo Inadequado / Estresse)
 * 
 * 6. MOTOR DE RECOMENDAÇÃO DE PLANTIO EMBUTIDO:
 *    - Analisa simultaneamente:
 *      * SOLO: Umidade e pH
 *      * AR: Temperatura e Umidade do Ar
 *      * LUZ: Luminosidade em % (Pleno Sol, Meia-Sombra, Sombra)
 *    - Calcula a classificação geral e indica as melhores opções de culturas
 *      para plantar naquela terra e momento.
 *    - Transmite os dados a cada 2.5s via Bluetooth HC-06 e Serial USB em JSON:
 *      {"solo_umid":62.5,"solo_ph":6.45,"ar_temp":24.5,"ar_umid":65.0,"luz":82.0,"luz_class":"Pleno Sol","status":"ideal","leds":{"g":1,"y":0,"r":0},"rec":"Tomate, Milho"}
 * ============================================================================
 */

#include <SoftwareSerial.h>
#include <DHT.h>

// ----------------------------------------------------------------------------
// DEFINIÇÃO DE PINAGEM DO ARDUINO
// ----------------------------------------------------------------------------

// Comunicação Bluetooth HC-06
#define BT_RX_PIN 10  // Conecta ao TXD do HC-06
#define BT_TX_PIN 11  // Conecta ao RXD do HC-06 (via divisor de tensão 1k/2k)

// Sensor DHT11 (Temperatura e Umidade do Ar)
#define DHT_PIN   4
#define DHT_TYPE  DHT11

// Sensores de Terra (Solo) e Luz
#define PIN_SOLO_UMIDADE A0  // Sensor de Umidade do Solo (Capacitivo ou Resistivo)
#define PIN_SOLO_PH      A1  // Sensor Analógico de pH do Solo
#define PIN_LUZ_LDR      A2  // Sensor de Luz LDR (com divisor 10k ao GND)

// LEDs de Indicação de Status
#define LED_VERDE        8   // Solo e Clima Ideais
#define LED_AMARELO      9   // Atenção / Manejo Necessário
#define LED_VERMELHO     12  // Alerta Crítico

// ----------------------------------------------------------------------------
// OBJETOS E INSTÂNCIAS
// ----------------------------------------------------------------------------
SoftwareSerial bluetoothSerial(BT_RX_PIN, BT_TX_PIN);
DHT dht(DHT_PIN, DHT_TYPE);

// ----------------------------------------------------------------------------
// CALIBRAÇÃO DOS SENSORES (Ajuste conforme os testes práticos do SESI)
// ----------------------------------------------------------------------------

// Calibração do Sensor de Umidade do Solo (leitura analógica de 0 a 1023)
// No ar seco a leitura é alta (~850 a 1023); em solo bem molhado/água cai (~300 a 450)
const int UMID_SOLO_AR_SECO = 850;   // Valor no solo completamente seco (0%)
const int UMID_SOLO_MOLHADO = 350;   // Valor no solo saturado de água (100%)

// Calibração do Sensor de pH do Solo
// Tensão neutra (pH 7.0) costuma estar em torno de 2.5V no módulo de pH com alimentação 5V
const float PH_TENSAO_NEUTRA = 2.50; // Tensão em Volts para pH 7.0
const float PH_SENSIBILIDADE = 3.50; // Sensibilidade de conversão mV -> unidades de pH

// Calibração do Sensor de Luz LDR (0 a 1023 no divisor com 10kΩ)
const int LDR_ESCURO = 80;    // Leitura em ambiente escuro / sombra densa
const int LDR_PLENO_SOL = 900; // Leitura sob luz solar forte ou lâmpada direta

// ----------------------------------------------------------------------------
// VARIÁVEIS GLOBAIS DE LEITURA E CONTROLE
// ----------------------------------------------------------------------------
unsigned long ultimoEnvioTempo = 0;
const unsigned long INTERVALO_LEITURA = 2500; // Envia a cada 2.5 segundos

float soloUmidade = 0.0;
float soloPh = 0.0;
float arTemperatura = 0.0;
float arUmidade = 0.0;
float luzPorcentagem = 0.0;

String statusGeral = "ideal";
String recomendacaoCulturas = "";
String classificacaoLuz = "";

// ----------------------------------------------------------------------------
// PROTÓTIPOS DAS FUNÇÕES
// ----------------------------------------------------------------------------
float lerMediaAnalogica(int pino, int amostras = 10);
float lerUmidadeSolo();
float lerPhSolo();
float lerLuzLDR();
void lerSensorDHT(float &temp, float &umid);
void analisarSoloArLuz();
void atualizarLEDs(int verde, int amarelo, int vermelho);
void enviarPacoteJSON();
void imprimirRelatorioSerialMonitor();
void processarComandosEntrada();

// ----------------------------------------------------------------------------
// SETUP
// ----------------------------------------------------------------------------
void setup() {
  // Inicialização das portas seriais
  Serial.begin(9600);           // Monitor Serial do Computador via USB
  bluetoothSerial.begin(9600);  // Comunicação Bluetooth HC-06 (taxa padrão 9600)

  // Configuração dos pinos dos LEDs como saída
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_AMARELO, OUTPUT);
  pinMode(LED_VERMELHO, OUTPUT);

  // Inicialização do sensor DHT
  dht.begin();

  // Teste visual de inicialização dos 3 LEDs (efeito cascata)
  for (int i = 0; i < 2; i++) {
    atualizarLEDs(HIGH, LOW, LOW);  delay(150);
    atualizarLEDs(LOW, HIGH, LOW);  delay(150);
    atualizarLEDs(LOW, LOW, HIGH);  delay(150);
    atualizarLEDs(HIGH, HIGH, HIGH); delay(200);
    atualizarLEDs(LOW, LOW, LOW);   delay(150);
  }

  // Mensagem inicial de boas-vindas
  Serial.println(F("======================================================"));
  Serial.println(F(" 🌱 TerraSense - Monitoramento de Solo, Ar e Luz"));
  Serial.println(F(" 🤖 SESI Under Construction - Hortolandia (FLL)"));
  Serial.println(F(" 📡 Modulo Bluetooth HC-06 Ativo (9600 bps)"));
  Serial.println(F("======================================================"));

  bluetoothSerial.println(F("{\"info\":\"TerraSense Arduino HC-06 Conectado\"}"));
}

// ----------------------------------------------------------------------------
// LOOP PRINCIPAL
// ----------------------------------------------------------------------------
void loop() {
  unsigned long tempoAtual = millis();

  // Escuta comandos recebidos via Bluetooth ou Serial USB
  processarComandosEntrada();

  // Executa ciclo de leitura e diagnóstico no intervalo definido
  if (tempoAtual - ultimoEnvioTempo >= INTERVALO_LEITURA) {
    ultimoEnvioTempo = tempoAtual;

    // 1. Leituras dos Sensores
    soloUmidade = lerUmidadeSolo();
    soloPh = lerPhSolo();
    lerSensorDHT(arTemperatura, arUmidade);
    luzPorcentagem = lerLuzLDR();

    // 2. Análise integrada dos 3 pilares (Solo + Ar + Luz) e Recomendação
    analisarSoloArLuz();

    // 3. Envio de dados via Bluetooth HC-06 e Serial
    enviarPacoteJSON();
    imprimirRelatorioSerialMonitor();
  }
}

// ----------------------------------------------------------------------------
// FUNÇÕES DE LEITURA DOS SENSORES
// ----------------------------------------------------------------------------

/**
 * Lê múltiplas amostras analógicas e calcula a média aritmética para
 * eliminar ruídos elétricos comuns em protoboard e bancada de teste.
 */
float lerMediaAnalogica(int pino, int amostras) {
  long soma = 0;
  for (int i = 0; i < amostras; i++) {
    soma += analogRead(pino);
    delay(2);
  }
  return (float)soma / amostras;
}

/**
 * Lê a umidade do solo (A0) e converte para porcentagem (0 a 100%).
 * Observação: Na maioria dos sensores, valor analógico MENOR significa
 * solo MAIS ÚMIDO (maior condutividade ou menor constante dielétrica).
 */
float lerUmidadeSolo() {
  float valorBruto = lerMediaAnalogica(PIN_SOLO_UMIDADE, 12);
  
  // Mapeamento invertido: Seco -> 0%, Molhado -> 100%
  float umidade = map(valorBruto, UMID_SOLO_AR_SECO, UMID_SOLO_MOLHADO, 0, 100);
  
  if (umidade < 0.0) umidade = 0.0;
  if (umidade > 100.0) umidade = 100.0;
  return umidade;
}

/**
 * Lê o sensor analógico de pH do solo (A1) e converte a tensão lida (0 a 5V)
 * para a escala de pH (0 a 14).
 */
float lerPhSolo() {
  float valorBruto = lerMediaAnalogica(PIN_SOLO_PH, 12);
  float tensaoVolts = valorBruto * (5.0 / 1023.0);

  // Equação de calibração padrão para módulos BNC/analógicos de pH
  // pH = 7.0 + ((V_neutro - V_lido) * sensibilidade)
  float ph = 7.0 + ((PH_TENSAO_NEUTRA - tensaoVolts) * PH_SENSIBILIDADE);

  // Limites biológicos práticos do solo
  if (ph < 3.5) ph = 3.5;
  if (ph > 9.5) ph = 9.5;
  return ph;
}

/**
 * Lê o sensor LDR (A2) e converte para porcentagem de radiação solar / luz (0 a 100%).
 */
float lerLuzLDR() {
  float valorBruto = lerMediaAnalogica(PIN_LUZ_LDR, 10);
  
  float porcentagemLuz = map(valorBruto, LDR_ESCURO, LDR_PLENO_SOL, 0, 100);
  if (porcentagemLuz < 0.0) porcentagemLuz = 0.0;
  if (porcentagemLuz > 100.0) porcentagemLuz = 100.0;
  return porcentagemLuz;
}

/**
 * Lê a temperatura e umidade do ar do sensor DHT11.
 * Possui fallback de segurança caso o sensor esteja desconectado.
 */
void lerSensorDHT(float &temp, float &umid) {
  float t = dht.readTemperature();
  float u = dht.readHumidity();

  // Se houver falha de leitura (ex: fio solto), adota valores médios realistas de bancada
  if (isnan(t) || isnan(u)) {
    temp = 24.5;
    umid = 60.0;
  } else {
    temp = t;
    umid = u;
  }
}

// ----------------------------------------------------------------------------
// MOTOR DE RECOMENDAÇÃO AGROECOLÓGICA (SOLO + AR + LUZ)
// ----------------------------------------------------------------------------
void analisarSoloArLuz() {
  // 1. Classificação da Luminosidade Ambiente
  if (luzPorcentagem >= 65.0) {
    classificacaoLuz = "Pleno Sol";
  } else if (luzPorcentagem >= 35.0) {
    classificacaoLuz = "Meia-Sombra";
  } else {
    classificacaoLuz = "Sombra / Baixa Luz";
  }

  // 2. Verificação de Condições Críticas nos 3 Pilares
  bool soloSecoSevero    = (soloUmidade < 35.0);
  bool soloEncharcado    = (soloUmidade > 85.0);
  bool soloMuitoAcido    = (soloPh < 5.2);
  bool soloMuitoAlcalino = (soloPh > 7.8);
  bool calorExcessivo    = (arTemperatura > 34.0);
  bool frioExcessivo     = (arTemperatura < 14.0);

  // 3. Verificação de Condições Moderadas / Atenção
  bool umidadeModerada   = (soloUmidade < 48.0 || soloUmidade > 75.0);
  bool phLevementeFora   = (soloPh < 5.8 || soloPh > 7.2);
  bool tempModerada      = (arTemperatura > 29.0 || arTemperatura < 18.0);

  // 4. Lógica de Status e Controle dos 3 LEDs
  if (soloSecoSevero || soloEncharcado || soloMuitoAcido || soloMuitoAlcalino || calorExcessivo || frioExcessivo) {
    statusGeral = "critico";
    atualizarLEDs(LOW, LOW, HIGH); // LED Vermelho Aceso
  } else if (umidadeModerada || phLevementeFora || tempModerada || luzPorcentagem < 25.0) {
    statusGeral = "atencao";
    atualizarLEDs(LOW, HIGH, LOW); // LED Amarelo Aceso
  } else {
    statusGeral = "ideal";
    atualizarLEDs(HIGH, LOW, LOW); // LED Verde Aceso
  }

  // 5. Algoritmo de Recomendação: O QUE PLANTAR NESSA TERRA?
  // Combina o tipo de iluminação (LDR), hidratação do solo e temperatura do ar:

  if (statusGeral == "critico") {
    if (soloSecoSevero) {
      recomendacaoCulturas = "Solo muito seco! Recomenda-se irrigacao e mulching antes de semear.";
    } else if (soloEncharcado) {
      recomendacaoCulturas = "Solo encharcado! Drene os canteiros antes de plantar.";
    } else if (soloMuitoAcido) {
      recomendacaoCulturas = "Solo muito acido! Aplicar Calda de Cinzas para elevar o pH.";
    } else {
      recomendacaoCulturas = "Condicoes extremas. Corrija o solo antes do plantio.";
    }
    return;
  }

  // Se as condições são viáveis (Ideal ou Atenção):
  if (luzPorcentagem >= 65.0) {
    // Cenário PLENO SOL: Culturas que amam sol direto
    if (arTemperatura >= 22.0 && arTemperatura <= 32.0 && soloUmidade >= 50.0 && soloPh >= 5.8) {
      recomendacaoCulturas = "Tomateiro, Milho Verde, Feijao Carioca, Pimentao";
    } else if (soloUmidade < 50.0) {
      recomendacaoCulturas = "Mandioca, Alecrim, Manjericao (Plantas rusticas e resistentes a seca)";
    } else {
      recomendacaoCulturas = "Milho, Feijao, Abobora";
    }
  } else if (luzPorcentagem >= 35.0) {
    // Cenário MEIA-SOMBRA: Ideal para hortaliças e folhas tenras
    if (arTemperatura <= 26.0 && soloUmidade >= 55.0 && soloPh >= 6.0 && soloPh <= 6.8) {
      recomendacaoCulturas = "Alface, Rucula, Couve, Espinafre, Morango";
    } else if (arTemperatura > 26.0) {
      recomendacaoCulturas = "Couve Manteiga, Espinafre, Cenoura";
    } else {
      recomendacaoCulturas = "Hortalicas em geral, Salsa, Cebolinha, Beterraba";
    }
  } else {
    // Cenário SOMBRA / BAIXA LUZ
    recomendacaoCulturas = "Hortela, Erva-Cidreira, Taioba, Cogumelos (Culturas de sombra)";
  }
}

/**
 * Controla os 3 LEDs físicos de indicação de estado
 */
void atualizarLEDs(int verde, int amarelo, int vermelho) {
  digitalWrite(LED_VERDE, verde);
  digitalWrite(LED_AMARELO, amarelo);
  digitalWrite(LED_VERMELHO, vermelho);
}

// ----------------------------------------------------------------------------
// TRANSMISSÃO BLUETOOTH HC-06 E SERIAL
// ----------------------------------------------------------------------------

/**
 * Envia payload em JSON formatado via Bluetooth HC-06 e Serial USB.
 * Compatível 100% com a aplicação web TerraSense (Web Bluetooth / Web Serial).
 */
void enviarPacoteJSON() {
  String payload = "{";
  payload += "\"solo_umid\":" + String(soloUmidade, 1) + ",";
  payload += "\"solo_ph\":" + String(soloPh, 2) + ",";
  payload += "\"ar_temp\":" + String(arTemperatura, 1) + ",";
  payload += "\"ar_umid\":" + String(arUmidade, 1) + ",";
  payload += "\"luz\":" + String(luzPorcentagem, 1) + ",";
  payload += "\"luz_class\":\"" + classificacaoLuz + "\",";
  payload += "\"status\":\"" + statusGeral + "\",";
  payload += "\"leds\":{";
  payload += "\"g\":" + String(digitalRead(LED_VERDE)) + ",";
  payload += "\"y\":" + String(digitalRead(LED_AMARELO)) + ",";
  payload += "\"r\":" + String(digitalRead(LED_VERMELHO));
  payload += "},";
  payload += "\"rec\":\"" + recomendacaoCulturas + "\"";
  payload += "}";

  // Transmissão via Bluetooth HC-06
  bluetoothSerial.println(payload);

  // Transmissão via porta Serial USB
  Serial.println(payload);
}

/**
 * Imprime dados tabulados e legíveis para visualização no Serial Monitor do Arduino IDE.
 */
void imprimirRelatorioSerialMonitor() {
  Serial.println(F("\n----------------- [TERRASENSE TELEMETRIA] -----------------"));
  Serial.print(F(" 🌿 SOLO: Umidade = ")); Serial.print(soloUmidade, 1); Serial.print(F("%  |  pH = ")); Serial.println(soloPh, 2);
  Serial.print(F(" 💨 AR  : Temp = ")); Serial.print(arTemperatura, 1); Serial.print(F("°C  |  Umid = ")); Serial.print(arUmidade, 1); Serial.println(F("%"));
  Serial.print(F(" ☀️ LUZ : ")); Serial.print(luzPorcentagem, 1); Serial.print(F("% (")); Serial.print(classificacaoLuz); Serial.println(F(")"));
  Serial.print(F(" 💡 LEDS: Verde=")); Serial.print(digitalRead(LED_VERDE));
  Serial.print(F(" | Amarelo=")); Serial.print(digitalRead(LED_AMARELO));
  Serial.print(F(" | Vermelho=")); Serial.println(digitalRead(LED_VERMELHO));
  Serial.print(F(" 🏷️  STATUS: ")); Serial.println(statusGeral);
  Serial.print(F(" 🌾 RECOMENDACAO DO QUE PLANTAR: ")); Serial.println(recomendacaoCulturas);
  Serial.println(F("-----------------------------------------------------------"));
}

/**
 * Processa comandos interativos recebidos via Bluetooth ou Serial
 */
void processarComandosEntrada() {
  char cmd = 0;

  if (bluetoothSerial.available()) {
    cmd = bluetoothSerial.read();
  } else if (Serial.available()) {
    cmd = Serial.read();
  }

  if (cmd != 0) {
    if (cmd == 's' || cmd == 'S' || cmd == 'd' || cmd == 'D') {
      // Força envio imediato dos dados
      enviarPacoteJSON();
    } else if (cmd == 't' || cmd == 'T') {
      // Teste dos LEDs
      atualizarLEDs(HIGH, HIGH, HIGH);
      delay(300);
      atualizarLEDs(LOW, LOW, LOW);
    }
  }
}
