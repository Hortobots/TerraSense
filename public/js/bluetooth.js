/**
 * TerraSense - Módulo Web Bluetooth & Fallback de Simulação
 * FLL - SESI Under Construction Hortolândia
 * 
 * Permite conexão com ESP32 / Arduino com Bluetooth Low Energy (BLE)
 * e oferece transição transparente para o Modo Demonstração de Campo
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
    this.device = null;
    this.server = null;
    this.characteristic = null;
    this.connectionState = 'disconnected'; // 'disconnected' | 'connected' | 'simulating'
    this.simTimer = null;
    this.currentSimData = {
      humidity: 58.0,
      temp: 23.5,
      ph: 6.2
    };

    // Auto-bind para eventos
    this.handleDisconnection = this.handleDisconnection.bind(this);
    this.handleNotification = this.handleNotification.bind(this);
  }

  isSupported() {
    return !!(navigator && navigator.bluetooth);
  }

  getConnectionState() {
    return this.connectionState;
  }

  async connect() {
    // 1. Verificação de Suporte
    if (!this.isSupported()) {
      throw new Error("Web Bluetooth não é suportado pelo seu navegador atual. (Recomendado: Google Chrome no Android, Windows, Mac ou Linux). Ativando Modo Simulação...");
    }

    // 2. Parar simulação prévia se estiver rodando
    this.stopSimulation();

    try {
      this.updateStatus('connecting', 'Procurando kit TerraSense via Bluetooth...');

      // 3. Solicitação de pareamento com filtros amigáveis
      this.device = await navigator.bluetooth.requestDevice({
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

      this.device.addEventListener('gattserverdisconnected', this.handleDisconnection);

      this.updateStatus('connecting', `Conectando ao dispositivo ${this.device.name}...`);

      // 4. Conectar ao servidor GATT
      this.server = await this.device.gatt.connect();

      // 5. Obter Serviço e Característica
      let service = null;
      try {
        service = await this.server.getPrimaryService(TERRA_BLE_CONFIG.serviceUuid);
        this.characteristic = await service.getCharacteristic(TERRA_BLE_CONFIG.characteristicUuidTx);
      } catch (err) {
        // Fallback para perfil Nordic UART
        service = await this.server.getPrimaryService(TERRA_BLE_CONFIG.nordicServiceUuid);
        this.characteristic = await service.getCharacteristic(TERRA_BLE_CONFIG.nordicTxUuid);
      }

      // 6. Ativar notificações contínuas do ESP32
      await this.characteristic.startNotifications();
      this.characteristic.addEventListener('characteristicvaluechanged', this.handleNotification);

      this.connectionState = 'connected';
      this.updateStatus('connected', `Kit ${this.device.name} Conectado via BLE`);
      return true;

    } catch (error) {
      this.disconnect();
      if (error.name === 'NotFoundError') {
        throw new Error('Nenhum kit TerraSense foi selecionado na janela Bluetooth.');
      } else if (error.name === 'SecurityError') {
        throw new Error('Permissão Bluetooth negada pelo usuário ou política do navegador.');
      } else {
        throw error;
      }
    }
  }

  handleNotification(event) {
    try {
      const value = event.target.value;
      const decoder = new TextDecoder('utf-8');
      const text = decoder.decode(value).trim();

      // Tentativa de parse em JSON
      if (text.startsWith('{') && text.endsWith('}')) {
        const parsed = JSON.parse(text);
        const data = {
          humidity: parseFloat(parsed.h ?? parsed.humidity ?? 50),
          temp: parseFloat(parsed.t ?? parsed.temp ?? 24),
          ph: parseFloat(parsed.ph ?? 6.5)
        };
        if (this.onData) this.onData(data, 'ble');
        return;
      }

      // Fallback para formato texto separado por vírgula ou ponto-e-vírgula (ex: "58.4,24.1,6.3")
      const parts = text.split(/[,;:]+/).map(p => parseFloat(p.trim())).filter(n => !isNaN(n));
      if (parts.length >= 3) {
        const data = {
          humidity: parts[0],
          temp: parts[1],
          ph: parts[2]
        };
        if (this.onData) this.onData(data, 'ble');
      }
    } catch (e) {
      console.warn('[TerraSense BLE] Erro ao decodificar frame de dados:', e);
    }
  }

  handleDisconnection() {
    this.connectionState = 'disconnected';
    this.updateStatus('disconnected', 'Dispositivo Bluetooth desconectado.');
  }

  async disconnect() {
    this.stopSimulation();
    if (this.characteristic) {
      try {
        await this.characteristic.stopNotifications();
      } catch (e) {}
      this.characteristic = null;
    }
    if (this.device && this.device.gatt.connected) {
      this.device.gatt.disconnect();
    }
    this.device = null;
    this.server = null;
    this.connectionState = 'disconnected';
    this.updateStatus('disconnected', 'Desconectado');
  }

  // MODO SIMULAÇÃO DE CAMPO / DEMONSTRAÇÃO
  startSimulation(customInitial = null) {
    if (this.device && this.device.gatt.connected) {
      this.disconnect();
    }

    if (customInitial) {
      this.currentSimData = { ...customInitial };
    }

    this.connectionState = 'simulating';
    this.updateStatus('simulating', 'Modo Simulação / Demonstração Ativo');

    // Emite primeiro valor imediatamente
    if (this.onData) {
      this.onData({ ...this.currentSimData }, 'simulation');
    }

    // Configura oscilação realista contínua a cada 3.5 segundos
    clearInterval(this.simTimer);
    this.simTimer = setInterval(() => {
      // Pequenas variações ambientais orgânicas
      const hDelta = (Math.random() - 0.5) * 1.8;
      const tDelta = (Math.random() - 0.5) * 0.4;
      const phDelta = (Math.random() - 0.5) * 0.08;

      this.currentSimData.humidity = Math.min(95, Math.max(15, this.currentSimData.humidity + hDelta));
      this.currentSimData.temp = Math.min(38, Math.max(12, this.currentSimData.temp + tDelta));
      this.currentSimData.ph = Math.min(9.0, Math.max(3.8, this.currentSimData.ph + phDelta));

      if (this.onData) {
        this.onData({
          humidity: Number(this.currentSimData.humidity.toFixed(1)),
          temp: Number(this.currentSimData.temp.toFixed(1)),
          ph: Number(this.currentSimData.ph.toFixed(2))
        }, 'simulation');
      }
    }, 3500);
  }

  stopSimulation() {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
    if (this.connectionState === 'simulating') {
      this.connectionState = 'disconnected';
      this.updateStatus('disconnected', 'Desconectado');
    }
  }

  // Gera uma leitura manual simulada específica (ex: Solo Ácido, Solo Seco, Solo Ideal)
  injectScenario(scenario) {
    let preset = { humidity: 55, temp: 24.0, ph: 6.5 };
    if (scenario === 'acido') {
      preset = { humidity: 48, temp: 25.5, ph: 5.1 };
    } else if (scenario === 'seco') {
      preset = { humidity: 24, temp: 31.0, ph: 6.2 };
    } else if (scenario === 'encharcado') {
      preset = { humidity: 88, temp: 21.0, ph: 6.8 };
    } else if (scenario === 'ideal') {
      preset = { humidity: 65, temp: 22.8, ph: 6.5 };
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

