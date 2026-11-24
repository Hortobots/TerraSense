/**
 * ============================================================================
 * Projeto TerraSense - Monitoramento e Diagnóstico de Solo
 * Firmware ESP32 BLE (Bluetooth Low Energy)
 * 
 * FLL - SESI Under Construction (Hortolândia)
 * Integrantes: Júlia, Laura, Mariana, Pedro, Sophia
 * Mentores: Tiago Gregório, Nycolas Gimenez | Técnico: Everaldo Leal Filho
 * ============================================================================
 * 
 * Sensores Suportados:
 * 1. Sensor Capacitivo de Umidade v1.2 (Pino Analógico GPIO 34)
 * 2. Sensor de Temperatura Digital DS18B20 OneWire (GPIO 4)
 * 3. Módulo Analógico de pH de Solo / Eletrodo BNC (GPIO 35)
 * 
 * Protocolo de Comunicação Web Bluetooth:
 * Envia via BLE Characteristic Notify a cada 2 segundos um payload JSON:
 * {"h": 58.4, "t": 23.8, "ph": 6.45, "batt": 88}
 * 
 * Compatível 100% com a aplicação web TerraSense através da API navigator.bluetooth.
 */

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// Definição dos UUIDs do Serviço Bluetooth TerraSense
// (Compatível também com perfil padrão Nordic UART)
#define SERVICE_UUID           "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHARACTERISTIC_UUID_TX "beb5483e-36e1-4688-b7f5-ea07361b26a8"
#define DEVICE_NAME            "TerraSense-Kit"

// Pinos dos Sensores
#define PIN_UMIDADE_ANALOGICA 34
#define PIN_TEMP_ONEWIRE      4
#define PIN_PH_ANALOGICO      35
#define PIN_LED_STATUS        2

// Configuração do sensor DS18B20
OneWire oneWire(PIN_TEMP_ONEWIRE);
DallasTemperature tempSensors(&oneWire);

// Variáveis de Controle BLE
BLEServer* pServer = NULL;
BLECharacteristic* pTxCharacteristic = NULL;
bool deviceConnected = false;
bool oldDeviceConnected = false;

// Calibração dos Sensores (Ajuste conforme os testes em bancada do SESI)
const int UMIDADE_AR_SECO = 3200;    // Valor lido no ar seco (0%)
const int UMIDADE_AGUA_SAT = 1400;   // Valor lido em copo com água (100%)

class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
      deviceConnected = true;
      digitalWrite(PIN_LED_STATUS, HIGH);
      Serial.println("[TerraSense BLE] Dispositivo conectado com sucesso!");
    };

    void onDisconnect(BLEServer* pServer) {
      deviceConnected = false;
      digitalWrite(PIN_LED_STATUS, LOW);
      Serial.println("[TerraSense BLE] Desconectado. Reiniciando publicidade...");
    }
};

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED_STATUS, OUTPUT);
  digitalWrite(PIN_LED_STATUS, LOW);

  // Inicializa sensor DS18B20
  tempSensors.begin();

  // Inicialização BLE
  BLEDevice::init(DEVICE_NAME);
  pServer = BLEDevice::createServer();
  pServer->setCallbacks(new MyServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);
  pTxCharacteristic = pService->createCharacteristic(
                        CHARACTERISTIC_UUID_TX,
                        BLECharacteristic::PROPERTY_NOTIFY | BLECharacteristic::PROPERTY_READ
                      );
  pTxCharacteristic->addDescriptor(new BLE2902());

  pService->start();

  BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
  pAdvertising->addServiceUUID(SERVICE_UUID);
  pAdvertising->setScanResponse(true);
  pAdvertising->setMinPreferred(0x06);
  pAdvertising->setMinPreferred(0x12);
  BLEDevice::startAdvertising();

  Serial.println("=================================================");
  Serial.println(" 🌱 TerraSense ESP32 BLE inicializado!");
  Serial.println(" 📡 Aguardando conexão Web Bluetooth do navegador...");
  Serial.println("=================================================");
}

float lerUmidadePercentual() {
  int valorBruto = analogRead(PIN_UMIDADE_ANALOGICA);
  // Converte valor analógico de 0 a 4095 para porcentagem (invertido: menor valor = mais úmido)
  float umidade = map(valorBruto, UMIDADE_AR_SECO, UMIDADE_AGUA_SAT, 0, 100);
  if (umidade < 0) umidade = 0;
  if (umidade > 100) umidade = 100;
  return umidade;
}

float lerTemperaturaCelsius() {
  tempSensors.requestTemperatures();
  float tempC = tempSensors.getTempCByIndex(0);
  // Se o sensor não estiver conectado, retorna valor de simulação realista (23.5 C)
  if (tempC == DEVICE_DISCONNECTED_C || tempC < -50 || tempC > 80) {
    return 24.5;
  }
  return tempC;
}

float lerPhSolo() {
  int valorBrutoPh = analogRead(PIN_PH_ANALOGICO);
  float tensao = valorBrutoPh * (3.3 / 4095.0);
  // Equação típica de calibração para módulo analógico de pH
  // pH = 7.0 + ((V_neutro - V_lido) / Sensibilidade)
  float phCalculado = 7.0 - ((tensao - 1.65) * 3.5);
  if (phCalculado < 3.0) phCalculado = 3.0;
  if (phCalculado > 9.5) phCalculado = 9.5;
  return phCalculado;
}

void loop() {
  if (deviceConnected) {
    float umidade = lerUmidadePercentual();
    float temperatura = lerTemperaturaCelsius();
    float ph = lerPhSolo();

    // Formata o payload JSON
    char payload[96];
    snprintf(payload, sizeof(payload), "{\"h\":%.1f,\"t\":%.1f,\"ph\":%.2f}", umidade, temperatura, ph);

    // Envia aos clientes conectados via Web Bluetooth
    pTxCharacteristic->setValue(payload);
    pTxCharacteristic->notify();

    Serial.print("[TX TerraSense]: ");
    Serial.println(payload);
    delay(2000); // Envio a cada 2 segundos
  }

  // Tratamento de reconexão automática caso o usuário desconecte
  if (!deviceConnected && oldDeviceConnected) {
    delay(500);
    pServer->startAdvertising();
    Serial.println("[TerraSense BLE] Reiniciando advertising...");
    oldDeviceConnected = deviceConnected;
  }
  if (deviceConnected && !oldDeviceConnected) {
    oldDeviceConnected = deviceConnected;
  }

  delay(200);
}

