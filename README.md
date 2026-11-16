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

## 📡 Firmware ESP32 (Bluetooth Low Energy)

O código-fonte pronto para gravar no microcontrolador ESP32 está localizado em:
`firmware/terrasense_esp32_ble.ino`

### Pinagem Padrão no ESP32:
| Sensor | Pino GPIO no ESP32 | Descrição |
|---|---|---|
| **Sensor de Umidade Capacitivo v1.2** | GPIO 34 (Analógico) | Sinal de umidade em tensão (0 a 3.3V) |
| **Sonda Digital DS18B20** | GPIO 4 (Digital OneWire) | Com resistor pull-up de 4.7kΩ entre VCC e Dados |
| **Módulo Analógico de pH (BNC)** | GPIO 35 (Analógico) | Sinal calibrado de pH |
| **LED Indicador de Status BLE** | GPIO 2 (LED Interno) | Aceso contínuo quando conectado ao celular |

---

## 💡 Estrutura de Arquivos

```
TerraSense/
├── package.json               # Configurações do Node.js e dependências
├── server.js                 # Servidor Express com rotas de Healthcheck (/healthz, /ping)
├── .gitignore                # Arquivos ignorados pelo Git (node_modules, etc.)
├── README.md                 # Guia completo de uso, deploy e referências
├── firmware/
│   └── terrasense_esp32_ble.ino # Código Arduino/ESP32 pronto para carregar via BLE
└── public/
    ├── index.html            # Aplicação Web SPA (Dashboard, BioGuia, Sobre, Histórico)
    ├── css/
    │   └── styles.css        # Identidade visual, escala de pH e estilos responsivos
    ├── js/
    │   ├── data.js           # Catálogo de culturas, receitas e motor de diagnóstico
    │   ├── bluetooth.js      # Conexão Web Bluetooth (BLE) e simulação de campo
    │   ├── bioguia.js        # Lógica de receitas agroecológicas e filtros
    │   ├── history.js        # Armazenamento LocalStorage e exportação (CSV/Texto)
    │   └── app.js            # Controlador mestre, gráficos Chart.js e navegação
    └── assets/
        ├── favicon.svg       # Ícone da aplicação
        └── logo.svg          # Logo oficial TerraSense
```

---

## 🌍 Compromisso com os ODS da ONU
- **ODS 2 — Fome Zero e Agricultura Sustentável:** Fortalecimento da produção familiar com insumos biológicos de baixo custo.
- **ODS 12 — Consumo e Produção Responsáveis:** Eliminação de desperdício através da valorização de resíduos agrícolas locais.
- **ODS 15 — Vida Terrestre:** Proteção da saúde e da microbiota viva do solo contra contaminação química.

---
*Desenvolvido com orgulho pela equipe **SESI Under Construction Hortolândia** para a FIRST® LEGO® League.*

