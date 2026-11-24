# 🌱 TerraSense - Monitoramento e Diagnóstico de Solo

<p align="center">
  <img src="public/assets/logo-sesi.jpg" alt="SESI São Paulo" height="38" />
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <img src="public/assets/logo-under-construction.jpg" alt="SESI Under Construction" height="52" />
</p>

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Hortobots/TerraSense)

> **Projeto de Inovação FLL (FIRST® LEGO® League) • SESI Under Construction, Hortolândia - SP**  
> Diagnóstico acessível de solo (umidade, temperatura e pH) com recomendação inteligente de bioinsumos e biofertilizantes caseiros baseados em **Economia Circular**.

---

## 👥 Equipe & Créditos

- **Integrantes da Equipe:**
  - Júlia Sayumi Doi Oyama
  - Laura Camile Lopes Ferreira
  - Mariana Martins
  - Pedro Gabriel Tomazini Trindade
  - Sophia Izzi
- **Mentores:**
  - Tiago Ferreira Gregório
  - Nycolas Queiroz Gimenez
- **Técnico Responsável:**
  - Everaldo de Jesus Leal Filho
- **Instituição:** Escola SESI Hortolândia (Equipe SESI Under Construction)

---

## 🌾 A Situação-Problema & A Solução TerraSense

Na agricultura familiar brasileira — responsável por mais de 70% dos alimentos frescos consumidos no país — uma análise laboratorial de solo tradicional custa entre **R$ 150 e R$ 400 por amostra** e leva até **30 dias** para entrega do laudo.

O **TerraSense** resolve esse gargalo com um kit multiparâmetro portátil de baixíssimo custo (**R$ 95 a R$ 140**), capaz de:
1. **Medir em menos de 10 segundos:**
   - **Umidade do Solo (%)** — Sensor Capacitivo v1.2 (imune a corrosão galvânica).
   - **Temperatura do Solo (°C)** — Sonda digital DS18B20 em aço inox.
   - **pH do Solo (0 a 14)** — Eletrodo BNC analógico ou escala colorimétrica digital.
2. **Conectar-se via Web Bluetooth (BLE):** Comunicação direta do ESP32 para o navegador do celular, dispensando internet ou cabos no campo.
3. **BioGuia de Economia Circular:** Gera automaticamente receitas de bioinsumos (ex: *Calda de Cinzas*, *Supermagro*, *Bokashi*, *Hidrogel de Babosa*, *EM Nativos*) utilizando resíduos gratuitos da própria propriedade rural (esterco, cinza de fogão, palhada de poda, casca de ovo).

---

## 🚀 Como Rodar Localmente

### Opção A: Executar com Node.js (Servidor Web com Healthcheck)
```bash
# 1. Instale as dependências (Express)
npm install

# 2. Inicie o servidor
npm start
```
Acesse no seu navegador: `http://localhost:3000`  
Endpoint de monitoramento: `http://localhost:3000/healthz`

### Opção B: Abrir Direto no Navegador (Sem Instalação)
Você pode simplesmente abrir o arquivo `public/index.html` em qualquer navegador moderno (como Google Chrome ou Microsoft Edge). Todas as funcionalidades e o simulador funcionarão perfeitamente.

---

## 📦 Como Subir para o GitHub

No terminal (PowerShell ou Bash) dentro da pasta `TerraSense`:

```bash
# Inicialize o repositório git
git init

# Adicione todos os arquivos
git add .

# Crie o primeiro commit
git commit -m "feat: lancamento inicial da plataforma TerraSense FLL"

# Crie um novo repositório no seu GitHub (ex: terrasense-fll) e vincule:
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/terrasense-fll.git

# Envie para o GitHub
git push -u origin main
```

---

## ☁️ Deploy no Render (Passo a Passo)

1. Acesse **[render.com](https://render.com)** e faça login com sua conta do GitHub.
2. Clique em **"New +"** no canto superior direito e selecione **"Web Service"**.
3. Selecione o repositório do TerraSense que você acabou de subir no GitHub.
4. Preencha as configurações do serviço:
   - **Name:** `terrasense-solo` (ou nome de sua escolha)
   - **Region:** Ohio (US East) ou Oregon (US West)
   - **Branch:** `main`
   - **Runtime:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** `Free`
5. Clique em **"Create Web Service"**.
6. Em cerca de 2 minutos, seu app estará no ar com HTTPS gratuito em:  
   `https://seu-app.onrender.com`

---

## ⏱️ Como Evitar que o Render Entre em "Sleep" (UptimeRobot)

Instâncias gratuitas do Render entram em modo de hibernação (*spin down*) após 15 minutos de inatividade. O TerraSense possui endpoints dedicados `/healthz` e `/ping` para mantê-lo **100% online 24/7**.

1. Crie uma conta gratuita em **[uptimerobot.com](https://uptimerobot.com)**.
2. Clique em **"+ Add New Monitor"**.
3. Configure:
   - **Monitor Type:** `HTTP(s)`
   - **Friendly Name:** `TerraSense Keep-Alive`
   - **URL (or IP):** `https://seu-app.onrender.com/healthz` *(ou `/ping`)*
   - **Monitoring Interval:** `Every 5 minutes` ou `Every 10 minutes`
4. Clique em **"Create Monitor"**.
5. Pronto! O robô fará uma requisição periódica leve, retornando `200 OK {"status": "online"}` e garantindo resposta instantânea quando o agricultor acessar a página!

---

## 📡 Firmwares Disponíveis

### 1. Novo Firmware Arduino Uno / Nano (Recomendado)
O código-fonte pronto para gravar no **Arduino Uno / Nano / Mega** está localizado em:
`firmware/terrasense_arduino_uno.ino`

#### Pinagem Oficial no Arduino:
| Sensor / Módulo | Pinos no Arduino | Observações / Ligação |
|---|---|---|
| **Módulo Bluetooth HC-06 (4 pinos)** | RX=D10, TX=D11 (via divisor de tensão) | VCC (5V), GND (GND). TX do HC-06 vai em D10 (RX Arduino). TX do Arduino (D11) usa divisor 1k/2k para rebaixar 5V -> 3.3V no RX do HC-06. |
| **Sensor de Ar DHT11** | Dados no Pino Digital D4 | VCC (5V), GND (GND), com resistor pull-up 4.7kΩ ou 10kΩ. |
| **Sensor de Solo 1: Umidade do Solo** | Pino Analógico A0 | Mede umidade volumétrica de 0% a 100% (capacitivo v1.2 ou resistivo). |
| **Sensor de Solo 2: pH do Solo** | Pino Analógico A1 | Módulo de pH analógico (escala 0 a 14 pH). |
| **Sensor de Luz LDR (2 pinos)** | Pino Analógico A2 | Em divisor de tensão com resistor de 10kΩ ao GND. |
| **LED Verde (Condição Ideal)** | Pino Digital D8 | Com resistor de 220Ω ou 330Ω ao GND. |
| **LED Amarelo (Atenção / Manejo)** | Pino Digital D9 | Com resistor de 220Ω ou 330Ω ao GND. |
| **LED Vermelho (Alerta Crítico)** | Pino Digital D12 | Com resistor de 220Ω ou 330Ω ao GND. |

#### Formato do Pacote JSON Transmitido (9600 bps):
```json
{
  "solo_umid": 62.5,
  "solo_ph": 6.45,
  "ar_temp": 24.2,
  "ar_umid": 65.0,
  "luz": 82.0,
  "luz_class": "Pleno Sol",
  "status": "ideal",
  "leds": { "g": 1, "y": 0, "r": 0 },
  "rec": "Tomateiro, Milho Verde, Feijao Carioca"
}
```

---

### 2. Firmware ESP32 BLE (Bluetooth Low Energy)
Localizado em `firmware/terrasense_esp32_ble.ino` para placas baseadas em ESP32 com Bluetooth 4.0/5.0 nativo.

---

## 🌾 Análise Integrada dos 3 Pilares & Recomendador de Culturas

O novo TerraSense não avalia apenas o solo isolado, mas sim o ecossistema completo:
1. **Pilar SOLO:** Umidade e pH da rizosfera.
2. **Pilar AR (DHT11):** Temperatura e umidade relativa do ar (conforto térmico vegetal e risco de geada/queima).
3. **Pilar LUZ (LDR):** Radiação solar incidente e classificação fotossintética (Pleno Sol, Meia-Sombra ou Sombra).

Com base nessa tripla verificação em tempo real, o algoritmo avalia mais de 10 culturas agrícolas e exibe na nova aba **"O que Plantar?"** a porcentagem de compatibilidade (Match %) e orientações de plantio e consórcio agroecológico.

---

## 💡 Estrutura de Arquivos

```
TerraSense/
├── package.json                   # Configurações do Node.js e dependências
├── server.js                     # Servidor Express com rotas de Healthcheck (/healthz, /ping)
├── .gitignore                    # Arquivos ignorados pelo Git (node_modules, etc.)
├── README.md                     # Guia completo de uso, deploy e referências
├── firmware/
│   ├── terrasense_arduino_uno.ino # Código completo para Arduino Uno/Nano + HC-06 + DHT11 + LDR + LEDs
│   └── terrasense_esp32_ble.ino   # Código para microcontrolador ESP32 BLE
└── public/
    ├── index.html                # Aplicação Web SPA (Dashboard, O que Plantar?, BioGuia, Sobre, Histórico)
    ├── css/
    │   └── styles.css            # Identidade visual, escala de pH, LEDs virtuais e responsividade
    ├── js/
    │   ├── data.js               # Catálogo de culturas, motor de recomendação agroecológica e bioinsumos
    │   ├── bluetooth.js          # Suporte a Web Serial (Arduino/HC-06), Web Bluetooth (BLE) e simulação
    │   ├── bioguia.js            # Lógica de receitas agroecológicas e economia circular
    │   ├── history.js            # Histórico dos 3 pilares em LocalStorage e exportação (CSV/Texto)
    │   └── app.js                # Controlador principal, gráficos Chart.js e painel de LEDs
    └── assets/
        ├── favicon.svg           # Ícone da aplicação
        └── logo.svg              # Logo oficial TerraSense
```

---

## 🌍 Compromisso com os ODS da ONU
- **ODS 2 — Fome Zero e Agricultura Sustentável:** Fortalecimento da produção familiar com insumos biológicos de baixo custo.
- **ODS 12 — Consumo e Produção Responsáveis:** Eliminação de desperdício através da valorização de resíduos agrícolas locais.
- **ODS 15 — Vida Terrestre:** Proteção da saúde e da microbiota viva do solo contra contaminação química.

---
*Desenvolvido com orgulho pela equipe **SESI Under Construction Hortolândia** para a FIRST® LEGO® League.*

