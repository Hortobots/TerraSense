/**
 * ============================================================================
 * TerraSense - Gerenciador de Comunicação (Web Serial & Web Bluetooth & Simulação)
 * FLL - SESI Under Construction Hortolândia
 * ============================================================================
 * Suporta:
 * 1. Web Serial API (navigator.serial):
 *    - Conecta diretamente ao Arduino Uno / Nano via cabo USB
 *    - Conecta ao Módulo Bluetooth HC-06 pareado no Windows/Mac/Linux (Porta COM Bluetooth SPP)
 * 2. Web Bluetooth API (navigator.bluetooth):
 *    - Conecta via BLE (ESP32 ou módulos BLE HM-10/AT-09)
 * 3. Modo Simulação / Demonstração de Campo:
 *    - Opera 100% offline para apresentações em bancada, feira de ciências e FLL.
 * ============================================================================
 */

const TERRA_BLE_CONFIG = {
  serviceUuid: '4fafc201-1fb5-459e-8fcc-c5c9c331914b',
  characteristicUuidTx: 'beb5483e-36e1-4688-b7f5-ea07361b26a8',
  nordicServiceUuid: '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
  nordicTxUuid: '6e400003-b5a3-f393-e0a9-e50e24dcca9e'
};

class TerraBluetoothManager {
  constructor(onDataCallback, onStatusCallback) {
    this.onData = onDataCallback;
    this.onStatus = onStatusCallback;

    // Estado de Conexão
    this.connectionState = 'disconnected'; // 'disconnected' | 'serial' | 'ble' | 'simulating'
    this.connectionType = null; // 'serial' | 'ble' | 'simulation'

    // Recursos Web Serial (Arduino USB / Bluetooth HC-06 SPP)
    this.serialPort = null;
    this.serialReader = null;
    this.serialKeepReading = false;
    this.serialLineBuffer = '';

    // Recursos Web Bluetooth (BLE)
    this.bleDevice = null;
    this.bleServer = null;
    this.bleCharacteristic = null;

    // Recursos de Simulação
    this.simTimer = null;
    this.currentSimData = {
      humidity: 58.4,    // Solo Umidade (%)
      ph: 6.45,          // Solo pH
      temp: 24.2,        // Ar Temp (°C)
      airHumidity: 62.0, // Ar Umidade (%)
      light: 82.0,       // Luz (%)
      lightClass: "Pleno Sol",
      status: "ideal",
      leds: { green: 1, yellow: 0, red: 0 },
      rec: "Tomateiro, Milho Verde, Feijão Carioca"
    };

    // Auto-binds
    this.handleBleDisconnection = this.handleBleDisconnection.bind(this);
    this.handleBleNotification = this.handleBleNotification.bind(this);
  }

  isBleSupported() {
    return !!(navigator && navigator.bluetooth);
  }

  isSerialSupported() {
    return !!(navigator && navigator.serial);
  }

  getConnectionState() {
    return this.connectionState;
  }

  // ==========================================================================
  // CONEXÃO 1: WEB SERIAL (ARDUINO UNO / NANO / BLUETOOTH HC-06 SPP)
  // ==========================================================================
  async connectSerial(baudRate = 9600) {
    if (!this.isSerialSupported()) {
      throw new Error(
        "A Web Serial API não é suportada neste navegador. Utilize Google Chrome ou Microsoft Edge no computador para conectar ao Arduino via USB ou Bluetooth HC-06."
      );
    }

    this.stopSimulation();
    if (this.connectionState === 'ble') {
      await this.disconnectBle();
    }

    try {
      this.updateStatus('connecting', 'Selecionando porta Serial / Bluetooth HC-06...');
      
      // Abre janela nativa do navegador para o usuário selecionar a porta COM do Arduino ou do HC-06
      this.serialPort = await navigator.serial.requestPort();
      
      this.updateStatus('connecting', 'Abrindo comunicação a 9600 bps...');
      await this.serialPort.open({ baudRate: baudRate });

      this.connectionState = 'connected';
      this.connectionType = 'serial';
      this.updateStatus('connected', 'Arduino / HC-06 Conectado via Serial');

      // Inicia leitura assíncrona contínua do fluxo de dados
      this.serialKeepReading = true;
      this.readSerialStream();

      return true;
    } catch (error) {
      this.disconnectSerial();
      if (error.name === 'NotFoundError') {
        throw new Error('Nenhuma porta serial foi selecionada.');
      } else {
        throw error;
      }
    }
  }

  async readSerialStream() {
    while (this.serialPort && this.serialPort.readable && this.serialKeepReading) {
      const textDecoder = new TextDecoderStream();
      const readableStreamClosed = this.serialPort.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();
      this.serialReader = reader;

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          if (value) {
            this.processSerialChunk(value);
          }
        }
      } catch (err) {
        console.warn('[TerraSense Serial] Erro de fluxo:', err);
      } finally {
        reader.releaseLock();
      }
    }
  }

  processSerialChunk(chunk) {
    this.serialLineBuffer += chunk;
    const lines = this.serialLineBuffer.split(/\r?\n/);
    // Guarda o último pedaço incompleto no buffer
    this.serialLineBuffer = lines.pop();

    for (const line of lines) {
      const cleanLine = line.trim();
      if (!cleanLine) continue;
      this.parsePayload(cleanLine, 'serial');
    }
  }

  async disconnectSerial() {
    this.serialKeepReading = false;
    if (this.serialReader) {
      try {
        await this.serialReader.cancel();
      } catch (e) {}
      this.serialReader = null;
    }
    if (this.serialPort) {
      try {
        await this.serialPort.close();
      } catch (e) {}
      this.serialPort = null;
    }
    this.connectionState = 'disconnected';
    this.connectionType = null;
    this.updateStatus('disconnected', 'Desconectado');
  }

  // ==========================================================================
  // CONEXÃO 2: WEB BLUETOOTH BLE (ESP32 / HM-10)
  // ==========================================================================
  async connectBle() {
    if (!this.isBleSupported()) {
      throw new Error(
        "Web Bluetooth não é suportado pelo seu navegador atual. (Recomendado: Google Chrome no Android, Windows, Mac ou Linux)."
      );
    }

    this.stopSimulation();
    if (this.connectionState === 'serial') {
      await this.disconnectSerial();
    }

    try {
      this.updateStatus('connecting', 'Procurando kit TerraSense via Bluetooth...');

      this.bleDevice = await navigator.bluetooth.requestDevice({
        filters: [
          { name: 'TerraSense-Kit' },
          { namePrefix: 'TerraSense' }
        ],
        optionalServices: [
          TERRA_BLE_CONFIG.serviceUuid,
          TERRA_BLE_CONFIG.nordicServiceUuid,
          'battery_service'
        ]
      });

      this.bleDevice.addEventListener('gattserverdisconnected', this.handleBleDisconnection);
      this.updateStatus('connecting', `Conectando ao dispositivo ${this.bleDevice.name}...`);

      this.bleServer = await this.bleDevice.gatt.connect();

      let service = null;
      try {
        service = await this.bleServer.getPrimaryService(TERRA_BLE_CONFIG.serviceUuid);
        this.bleCharacteristic = await service.getCharacteristic(TERRA_BLE_CONFIG.characteristicUuidTx);
      } catch (err) {
        service = await this.bleServer.getPrimaryService(TERRA_BLE_CONFIG.nordicServiceUuid);
        this.bleCharacteristic = await service.getCharacteristic(TERRA_BLE_CONFIG.nordicTxUuid);
      }

      await this.bleCharacteristic.startNotifications();
      this.bleCharacteristic.addEventListener('characteristicvaluechanged', this.handleBleNotification);

      this.connectionState = 'connected';
      this.connectionType = 'ble';
      this.updateStatus('connected', `Kit ${this.bleDevice.name} Conectado via BLE`);
      return true;

    } catch (error) {
      this.disconnectBle();
      if (error.name === 'NotFoundError') {
        throw new Error('Nenhum kit TerraSense foi selecionado na janela Bluetooth.');
      } else if (error.name === 'SecurityError') {
        throw new Error('Permissão Bluetooth negada pelo usuário ou política do navegador.');
      } else {
        throw error;
      }
    }
  }

  handleBleNotification(event) {
    try {
      const value = event.target.value;
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(value).trim();
      this.parsePayload(text, 'ble');
    } catch (e) {
      console.warn('[TerraSense BLE] Erro ao decodificar frame:', e);
    }
  }

  handleBleDisconnection() {
    this.connectionState = 'disconnected';
    this.connectionType = null;
    this.updateStatus('disconnected', 'Dispositivo Bluetooth desconectado.');
  }

  async disconnectBle() {
    if (this.bleCharacteristic) {
      try {
        await this.bleCharacteristic.stopNotifications();
      } catch (e) {}
      this.bleCharacteristic = null;
    }
    if (this.bleDevice && this.bleDevice.gatt.connected) {
      this.bleDevice.gatt.disconnect();
    }
    this.bleDevice = null;
    this.bleServer = null;
    this.connectionState = 'disconnected';
    this.connectionType = null;
    this.updateStatus('disconnected', 'Desconectado');
  }

  // Desconexão Universal (qualquer modo ativo)
  async disconnect() {
    this.stopSimulation();
    if (this.serialPort) {
      await this.disconnectSerial();
    }
    if (this.bleDevice) {
      await this.disconnectBle();
    }
    this.connectionState = 'disconnected';
    this.connectionType = null;
    this.updateStatus('disconnected', 'Desconectado');
  }

  // ==========================================================================
  // PARSER DE PAYLOAD UNIVERSAL (JSON & CSV FALLBACK)
  // ==========================================================================
  parsePayload(text, source) {
    // 1. Tenta decodificar JSON completo do novo firmware Arduino
    // Ex: {"solo_umid":62.5,"solo_ph":6.45,"ar_temp":24.5,"ar_umid":65.0,"luz":82.0,"luz_class":"Pleno Sol","status":"ideal","leds":{"g":1,"y":0,"r":0},"rec":"Tomate, Milho"}
    if (text.startsWith('{') && text.endsWith('}')) {
      try {
        const parsed = JSON.parse(text);
        
        // Mapeia chaves novas e compatíveis
        const data = {
          humidity: parseFloat(parsed.solo_umid ?? parsed.h ?? parsed.humidity ?? 50),
          ph: parseFloat(parsed.solo_ph ?? parsed.ph ?? 6.5),
          temp: parseFloat(parsed.ar_temp ?? parsed.t ?? parsed.temp ?? 24),
          airHumidity: parseFloat(parsed.ar_umid ?? parsed.air_humidity ?? 60),
          light: parseFloat(parsed.luz ?? parsed.light ?? 70),
          lightClass: parsed.luz_class || (parsed.luz >= 65 ? "Pleno Sol" : parsed.luz >= 35 ? "Meia-Sombra" : "Sombra"),
          status: parsed.status || "ideal",
          leds: {
            green: parsed.leds ? (parsed.leds.g ? 1 : 0) : 1,
            yellow: parsed.leds ? (parsed.leds.y ? 1 : 0) : 0,
            red: parsed.leds ? (parsed.leds.r ? 1 : 0) : 0
          },
          rec: parsed.rec || ""
        };

        if (this.onData) this.onData(data, source);
        return;
      } catch (err) {
        console.warn('[TerraSense] Erro ao parsear JSON:', err, text);
      }
    }

    // 2. Fallback para CSV legado (ex: "58.4,24.1,6.3,65.0,80.0")
    const parts = text.split(/[,;:]+/).map(p => parseFloat(p.trim())).filter(n => !isNaN(n));
    if (parts.length >= 3) {
      const data = {
        humidity: parts[0],
        temp: parts[1],
        ph: parts[2],
        airHumidity: parts[3] ?? 60.0,
        light: parts[4] ?? 75.0,
        lightClass: (parts[4] ?? 75) >= 65 ? "Pleno Sol" : (parts[4] ?? 75) >= 35 ? "Meia-Sombra" : "Sombra",
        status: "ideal",
        leds: { green: 1, yellow: 0, red: 0 },
        rec: ""
      };
      if (this.onData) this.onData(data, source);
    }
  }

  // ==========================================================================
  // CONEXÃO 3: MODO SIMULAÇÃO DE CAMPO / DEMONSTRAÇÃO
  // ==========================================================================
  startSimulation(customInitial = null) {
    this.disconnectSerial();
    this.disconnectBle();

    if (customInitial) {
      this.currentSimData = { ...this.currentSimData, ...customInitial };
    }

    this.connectionState = 'simulating';
    this.connectionType = 'simulation';
    this.updateStatus('simulating', 'Modo Simulação / Demonstração Ativo');

    // Emite primeiro valor imediatamente
    if (this.onData) {
      this.onData({ ...this.currentSimData }, 'simulation');
    }

    // Configura oscilação orgânica a cada 3 segundos
    clearInterval(this.simTimer);
    this.simTimer = setInterval(() => {
      // Pequenas variações orgânicas de bancada
      const hDelta = (Math.random() - 0.5) * 1.4;
      const phDelta = (Math.random() - 0.5) * 0.05;
      const tDelta = (Math.random() - 0.5) * 0.3;
      const airHDelta = (Math.random() - 0.5) * 1.5;
      const lightDelta = (Math.random() - 0.5) * 2.5;

      this.currentSimData.humidity = Math.min(95, Math.max(15, this.currentSimData.humidity + hDelta));
      this.currentSimData.ph = Math.min(9.0, Math.max(3.8, this.currentSimData.ph + phDelta));
      this.currentSimData.temp = Math.min(38, Math.max(12, this.currentSimData.temp + tDelta));
      this.currentSimData.airHumidity = Math.min(95, Math.max(25, this.currentSimData.airHumidity + airHDelta));
      this.currentSimData.light = Math.min(100, Math.max(5, this.currentSimData.light + lightDelta));

      if (this.currentSimData.light >= 65) this.currentSimData.lightClass = "Pleno Sol";
      else if (this.currentSimData.light >= 35) this.currentSimData.lightClass = "Meia-Sombra";
      else this.currentSimData.lightClass = "Sombra";

      // Determina LEDs simulados
      if (this.currentSimData.humidity < 35 || this.currentSimData.humidity > 85 || this.currentSimData.ph < 5.2 || this.currentSimData.temp > 33) {
        this.currentSimData.status = "critico";
        this.currentSimData.leds = { green: 0, yellow: 0, red: 1 };
      } else if (this.currentSimData.humidity < 48 || this.currentSimData.ph < 5.8 || this.currentSimData.light < 25) {
        this.currentSimData.status = "atencao";
        this.currentSimData.leds = { green: 0, yellow: 1, red: 0 };
      } else {
        this.currentSimData.status = "ideal";
        this.currentSimData.leds = { green: 1, yellow: 0, red: 0 };
      }

      if (this.onData) {
        this.onData({
          humidity: Number(this.currentSimData.humidity.toFixed(1)),
          ph: Number(this.currentSimData.ph.toFixed(2)),
          temp: Number(this.currentSimData.temp.toFixed(1)),
          airHumidity: Number(this.currentSimData.airHumidity.toFixed(1)),
          light: Number(this.currentSimData.light.toFixed(1)),
          lightClass: this.currentSimData.lightClass,
          status: this.currentSimData.status,
          leds: { ...this.currentSimData.leds },
          rec: this.currentSimData.rec
        }, 'simulation');
      }
    }, 3000);
  }

  stopSimulation() {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
    if (this.connectionState === 'simulating') {
      this.connectionState = 'disconnected';
      this.connectionType = null;
      this.updateStatus('disconnected', 'Desconectado');
    }
  }

  // Injeta cenários rápidos para teste em feira/banca avaliadora
  injectScenario(scenario) {
    let preset = {
      humidity: 62.0,
      ph: 6.45,
      temp: 24.0,
      airHumidity: 65.0,
      light: 82.0,
      lightClass: "Pleno Sol",
      status: "ideal",
      leds: { green: 1, yellow: 0, red: 0 },
      rec: "Tomateiro, Milho Verde, Feijão Carioca"
    };

    if (scenario === 'ideal') {
      preset = {
        humidity: 65.0,
        ph: 6.40,
        temp: 23.5,
        airHumidity: 65.0,
        light: 80.0,
        lightClass: "Pleno Sol",
        status: "ideal",
        leds: { green: 1, yellow: 0, red: 0 },
        rec: "Tomateiro, Milho Verde, Feijão Carioca"
      };
    } else if (scenario === 'sombra') {
      preset = {
        humidity: 68.0,
        ph: 6.50,
        temp: 21.0,
        airHumidity: 75.0,
        light: 38.0,
        lightClass: "Meia-Sombra",
        status: "ideal",
        leds: { green: 1, yellow: 0, red: 0 },
        rec: "Alface, Rúcula, Couve, Morango"
      };
    } else if (scenario === 'seco') {
      preset = {
        humidity: 24.0,
        ph: 6.20,
        temp: 32.5,
        airHumidity: 32.0,
        light: 94.0,
        lightClass: "Pleno Sol",
        status: "critico",
        leds: { green: 0, yellow: 0, red: 1 },
        rec: "Mandioca, Alecrim (Recomenda-se mulching urgente)"
      };
    } else if (scenario === 'acido') {
      preset = {
        humidity: 48.0,
        ph: 4.85,
        temp: 25.5,
        airHumidity: 55.0,
        light: 75.0,
        lightClass: "Pleno Sol",
        status: "critico",
        leds: { green: 0, yellow: 0, red: 1 },
        rec: "Solo Ácido! Aplicar Calda de Cinzas antes de semear"
      };
    } else if (scenario === 'encharcado') {
      preset = {
        humidity: 89.0,
        ph: 6.60,
        temp: 19.5,
        airHumidity: 88.0,
        light: 42.0,
        lightClass: "Meia-Sombra",
        status: "critico",
        leds: { green: 0, yellow: 0, red: 1 },
        rec: "Solo Encharcado! Drenar canteiros para evitar asfixia radicular"
      };
    }

    this.currentSimData = { ...preset };
    if (this.connectionState !== 'simulating') {
      this.startSimulation(preset);
    } else {
      if (this.onData) this.onData(preset, 'simulation');
    }
  }

  updateStatus(state, message) {
    if (this.onStatus) {
      this.onStatus(state, message);
    }
  }
}
