/**
 * ============================================================================
 * TerraSense - Aplicação Principal (Main Controller)
 * FLL - SESI Under Construction Hortolândia
 * ============================================================================
 * Análise Integrada dos 3 Pilares: Solo, Ar e Luz
 * Recomendação Agroecológica Inteligente de Culturas e Bioinsumos
 * ============================================================================
 */

class TerraSenseApp {
  constructor() {
    this.currentCropKey = 'hortalicas';
    this.currentReading = {
      humidity: 58.4,    // Solo Umidade (%)
      ph: 6.45,          // Solo pH
      temp: 24.2,        // Ar Temp (°C)
      airHumidity: 62.0, // Ar Umidade (%)
      light: 82.0,       // Luz (%)
      lightClass: "Pleno Sol",
      status: "ideal",
      leds: { green: 1, yellow: 0, red: 0 },
      rec: "Tomateiro, Milho Verde, Feijão Carioca",
      source: 'init'
    };

    this.trendHistory = [];
    this.maxTrendPoints = 14;
    this.chart = null;
    this.activeRecommenderFilter = 'all';

    this.init();
  }

  init() {
    // 1. Inicializar Módulos Filhos
    this.historyApp = new HistoryManager();
    window.historyApp = this.historyApp;

    this.bioGuiaApp = new BioGuiaManager();
    window.bioGuiaApp = this.bioGuiaApp;

    this.btManager = new TerraBluetoothManager(
      (data, source) => this.onSensorDataReceived(data, source),
      (state, message) => this.onBluetoothStatusChanged(state, message)
    );
    window.btManager = this.btManager;

    // 2. Configurar Interface & Navegação
    this.initNavigation();
    this.initCropSelector();
    this.initChart();
    this.initActionButtons();
    this.initRecommenderTab();

    // 3. Renderizar BioGuia e Dashboard com dados iniciais
    this.bioGuiaApp.renderList();
    this.updateDashboard(this.currentReading);

    // Inicia em modo simulação para demonstração imediata
    this.btManager.startSimulation();
  }

  // NAVEGAÇÃO ENTRE ABAS
  initNavigation() {
    const navButtons = document.querySelectorAll('[data-tab-target]');
    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-tab-target');
        this.switchTab(targetId);
      });
    });
  }

  switchTab(targetId) {
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.remove('active');
    });

    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    document.querySelectorAll('[data-tab-target]').forEach(btn => {
      const match = btn.getAttribute('data-tab-target') === targetId;
      if (btn.classList.contains('mobile-nav-item')) {
        btn.classList.toggle('active', match);
      } else {
        btn.classList.toggle('border-teal-700', match);
        btn.classList.toggle('text-teal-900', match);
        btn.classList.toggle('font-bold', match);
        btn.classList.toggle('border-transparent', !match);
        btn.classList.toggle('text-gray-600', !match);
      }
    });

    if (targetId === 'tab-history') {
      this.historyApp.render();
    } else if (targetId === 'tab-recommender') {
      this.renderFullRecommenderGrid();
    }
  }

  // SELETOR DE CULTURA AGRÍCOLA
  initCropSelector() {
    const cropSelect = document.getElementById('crop-selector');
    if (!cropSelect) return;

    cropSelect.innerHTML = Object.entries(CROPS_DATABASE).map(([key, crop]) => `
      <option value="${key}">${crop.icon} ${crop.name}</option>
    `).join('');

    cropSelect.value = this.currentCropKey;

    cropSelect.addEventListener('change', (e) => {
      this.setCrop(e.target.value);
    });
  }

  setCrop(cropKey) {
    if (!CROPS_DATABASE[cropKey]) return;
    this.currentCropKey = cropKey;
    const cropSelect = document.getElementById('crop-selector');
    if (cropSelect) cropSelect.value = cropKey;

    this.updateDashboard(this.currentReading);
    const crop = CROPS_DATABASE[this.currentCropKey];
    window.showToast(`Cultura em análise alterada para: ${crop.name}`, 'info');
  }

  // GRÁFICO EM TEMPO REAL COM CHART.JS (4 TRAÇOS: SOLO, PH, TEMP, LUZ)
  initChart() {
    const ctx = document.getElementById('trend-chart');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Umidade Solo (%)',
            borderColor: '#0284C7',
            backgroundColor: 'rgba(2, 132, 199, 0.08)',
            borderWidth: 2.5,
            tension: 0.35,
            fill: true,
            yAxisID: 'yPercent',
            data: []
          },
          {
            label: 'Luz LDR (%)',
            borderColor: '#F59E0B',
            backgroundColor: 'transparent',
            borderWidth: 2,
            tension: 0.3,
            yAxisID: 'yPercent',
            data: []
          },
          {
            label: 'Temp. Ar (°C)',
            borderColor: '#EA580C',
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [4, 4],
            tension: 0.3,
            yAxisID: 'yTemp',
            data: []
          },
          {
            label: 'pH do Solo',
            borderColor: '#11676A',
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            tension: 0.25,
            yAxisID: 'yPH',
            data: []
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            position: 'top',
            labels: {
              boxWidth: 12,
              font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: 600 }
            }
          },
          tooltip: {
            backgroundColor: '#1F2937',
            titleFont: { size: 12 },
            bodyFont: { size: 12 },
            padding: 10,
            cornerRadius: 8
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 } }
          },
          yPercent: {
            type: 'linear',
            position: 'left',
            min: 0,
            max: 100,
            title: { display: true, text: 'Umidade & Luz %', color: '#0284C7', font: { size: 10, weight: 'bold' } },
            grid: { color: 'rgba(0, 0, 0, 0.05)' }
          },
          yTemp: {
            type: 'linear',
            position: 'right',
            min: 10,
            max: 45,
            display: false,
            grid: { drawOnChartArea: false }
          },
          yPH: {
            type: 'linear',
            position: 'right',
            min: 3,
            max: 9,
            title: { display: true, text: 'pH', color: '#11676A', font: { size: 10, weight: 'bold' } },
            grid: { drawOnChartArea: false }
          }
        }
      }
    });
  }

  addChartPoint(reading) {
    if (!this.chart) return;
    const now = new Date();
    const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;

    this.chart.data.labels.push(timeLabel);
    this.chart.data.datasets[0].data.push(reading.humidity);
    this.chart.data.datasets[1].data.push(reading.light);
    this.chart.data.datasets[2].data.push(reading.temp);
    this.chart.data.datasets[3].data.push(reading.ph);

    if (this.chart.data.labels.length > this.maxTrendPoints) {
      this.chart.data.labels.shift();
      this.chart.data.datasets.forEach(ds => ds.data.shift());
    }

    this.chart.update('none');
  }

  // BOTÕES E AÇÕES DO DASHBOARD
  initActionButtons() {
    // 1. Botão Conectar Arduino USB / Bluetooth HC-06 (Web Serial)
    const btnConnectSerial = document.getElementById('btn-connect-serial');
    if (btnConnectSerial) {
      btnConnectSerial.addEventListener('click', async () => {
        try {
          await this.btManager.connectSerial(9600);
          window.showToast('Arduino / HC-06 conectado com sucesso via Porta Serial!', 'success');
        } catch (err) {
          window.showToast(err.message || 'Erro ao conectar via Serial.', 'warning');
          this.showBluetoothHelpModal(err.message);
        }
      });
    }

    // 2. Botão Conectar BLE (ESP32 / HM-10)
    const btnConnectBle = document.getElementById('btn-connect-ble');
    if (btnConnectBle) {
      btnConnectBle.addEventListener('click', async () => {
        try {
          await this.btManager.connectBle();
          window.showToast('Conectado via Web Bluetooth BLE!', 'success');
        } catch (err) {
          window.showToast(err.message || 'Erro ao conectar via Bluetooth BLE.', 'warning');
          this.showBluetoothHelpModal(err.message);
        }
      });
    }

    // 3. Botão Desconectar Universal
    const btnDisconnect = document.getElementById('btn-disconnect-active');
    if (btnDisconnect) {
      btnDisconnect.addEventListener('click', async () => {
        await this.btManager.disconnect();
        window.showToast('Dispositivo desconectado.', 'info');
      });
    }

    // 4. Botão Alternar Simulação
    const btnToggleSim = document.getElementById('btn-toggle-sim');
    if (btnToggleSim) {
      btnToggleSim.addEventListener('click', () => {
        if (this.btManager.getConnectionState() === 'simulating') {
          this.btManager.stopSimulation();
          window.showToast('Simulação pausada.', 'info');
        } else {
          this.btManager.startSimulation();
          window.showToast('Modo Simulação ativado.', 'success');
        }
      });
    }

    // 5. Cenários de Campo Rápidos para Demonstração FLL
    document.querySelectorAll('[data-scenario]').forEach(btn => {
      btn.addEventListener('click', () => {
        const scenario = btn.getAttribute('data-scenario');
        this.btManager.injectScenario(scenario);
        window.showToast(`Cenário '${scenario.toUpperCase()}' aplicado aos sensores.`, 'info');
      });
    });

    // 6. Botão Salvar / Registrar Leitura
    const btnSaveReading = document.getElementById('btn-save-reading');
    if (btnSaveReading) {
      btnSaveReading.addEventListener('click', () => this.promptSaveReading());
    }

    const confirmSaveBtn = document.getElementById('btn-confirm-save-reading');
    if (confirmSaveBtn) {
      confirmSaveBtn.addEventListener('click', () => this.confirmSaveReading());
    }
    const cancelSaveBtn = document.getElementById('btn-cancel-save-reading');
    if (cancelSaveBtn) {
      cancelSaveBtn.addEventListener('click', () => this.closeSaveModal());
    }
  }

  promptSaveReading() {
    const modal = document.getElementById('save-reading-modal');
    if (!modal) return;

    const inputPlot = document.getElementById('input-plot-name');
    if (inputPlot && !inputPlot.value) {
      inputPlot.value = `Canteiro ${new Date().toLocaleDateString('pt-BR')} - Horta SESI`;
    }

    const previewDetails = document.getElementById('save-preview-details');
    if (previewDetails) {
      const diag = analyzeSoilHealth(this.currentReading.humidity, this.currentReading.temp, this.currentReading.ph, this.currentCropKey, this.currentReading.airHumidity, this.currentReading.light);
      const recs = recommendBestCrops(this.currentReading.humidity, this.currentReading.ph, this.currentReading.temp, this.currentReading.airHumidity, this.currentReading.light);
      const topCrop = recs.length ? recs[0].crop.name : diag.crop.name;

      previewDetails.innerHTML = `
        <div class="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-700 space-y-1.5">
          <p><strong>Cultura Monitorada:</strong> ${diag.crop.name}</p>
          <div class="grid grid-cols-3 gap-1 py-1 border-y border-gray-200 text-[11px]">
            <div><strong>Solo:</strong> ${this.currentReading.humidity.toFixed(1)}% | pH ${this.currentReading.ph.toFixed(2)}</div>
            <div><strong>Ar (DHT11):</strong> ${this.currentReading.temp.toFixed(1)}°C | ${this.currentReading.airHumidity.toFixed(0)}%</div>
            <div><strong>Luz (LDR):</strong> ${this.currentReading.light.toFixed(0)}% (${this.currentReading.lightClass})</div>
          </div>
          <p><strong>Mais Recomendado para Plantar:</strong> 🌟 ${topCrop}</p>
          <p><strong>Bioinsumo Indicado:</strong> ${diag.topRecipe.title}</p>
        </div>
      `;
    }

    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  closeSaveModal() {
    const modal = document.getElementById('save-reading-modal');
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  confirmSaveReading() {
    const inputPlot = document.getElementById('input-plot-name');
    const inputNotes = document.getElementById('input-plot-notes');

    const diag = analyzeSoilHealth(this.currentReading.humidity, this.currentReading.temp, this.currentReading.ph, this.currentCropKey, this.currentReading.airHumidity, this.currentReading.light);
    const recs = recommendBestCrops(this.currentReading.humidity, this.currentReading.ph, this.currentReading.temp, this.currentReading.airHumidity, this.currentReading.light);
    const topCrop = recs.length ? recs[0].crop.name : diag.crop.name;

    this.historyApp.addReading({
      plotName: inputPlot ? inputPlot.value.trim() : 'Ponto de Coleta',
      notes: inputNotes ? inputNotes.value.trim() : '',
      cropKey: this.currentCropKey,
      cropName: diag.crop.name,
      humidity: this.currentReading.humidity,
      ph: this.currentReading.ph,
      temp: this.currentReading.temp,
      airHumidity: this.currentReading.airHumidity,
      light: this.currentReading.light,
      lightClass: this.currentReading.lightClass,
      overallStatus: diag.overallStatus,
      overallTitle: diag.overallTitle,
      healthScore: diag.healthScore,
      recommendedCrop: topCrop,
      topRecipe: diag.topRecipe
    });

    this.closeSaveModal();

    if (diag.healthScore >= 80 && window.confetti) {
      window.confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    }

    window.showToast(`Medição completa salva com sucesso no Histórico!`, 'success');
  }

  // RECEBIMENTO DE DADOS DOS SENSORES (SERIAL, BLE OU SIMULAÇÃO)
  onSensorDataReceived(data, source) {
    this.currentReading = {
      humidity: data.humidity ?? 55,
      ph: data.ph ?? 6.5,
      temp: data.temp ?? 24,
      airHumidity: data.airHumidity ?? 60,
      light: data.light ?? 75,
      lightClass: data.lightClass || (data.light >= 65 ? "Pleno Sol" : data.light >= 35 ? "Meia-Sombra" : "Sombra"),
      status: data.status || "ideal",
      leds: data.leds || { green: 1, yellow: 0, red: 0 },
      rec: data.rec || "",
      source: source
    };

    this.updateDashboard(this.currentReading);
    this.addChartPoint(this.currentReading);
  }

  // ATUALIZAÇÃO DOS INDICADORES VISUAIS NO DASHBOARD
  updateDashboard(reading) {
    const diag = analyzeSoilHealth(
      reading.humidity,
      reading.temp,
      reading.ph,
      this.currentCropKey,
      reading.airHumidity,
      reading.light
    );

    // 1. Pilar SOLO: Umidade (%)
    const elHVal = document.getElementById('metric-humidity-val');
    const elHBadge = document.getElementById('metric-humidity-badge');
    const elHCircle = document.getElementById('humidity-circle-progress');
    if (elHVal) elHVal.textContent = reading.humidity.toFixed(1);

    if (elHCircle) {
      const dash = Math.min(100, Math.max(0, reading.humidity));
      elHCircle.setAttribute('stroke-dasharray', `${dash}, 100`);
      if (diag.hStatus === 'ideal') elHCircle.setAttribute('stroke', '#16A34A');
      else if (diag.hStatus === 'warning') elHCircle.setAttribute('stroke', '#D97706');
      else elHCircle.setAttribute('stroke', '#DC2626');
    }

    if (elHBadge) {
      if (diag.hStatus === 'ideal') {
        elHBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-ideal';
        elHBadge.textContent = 'Ideal';
      } else if (diag.hStatus === 'warning') {
        elHBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-warning';
        elHBadge.textContent = reading.humidity < diag.crop.idealHumidity.min ? 'Baixa' : 'Alta';
      } else {
        elHBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-danger';
        elHBadge.textContent = reading.humidity < diag.crop.idealHumidity.min ? 'Muito Seco' : 'Encharcado';
      }
    }

    // 2. Pilar SOLO: pH do Solo
    const elPhVal = document.getElementById('metric-ph-val');
    const elPhBadge = document.getElementById('metric-ph-badge');
    const elPhPointer = document.getElementById('ph-scale-pointer');
    if (elPhVal) elPhVal.textContent = reading.ph.toFixed(2);

    if (elPhPointer) {
      const clampedPh = Math.min(14, Math.max(0, reading.ph));
      const phPercent = (clampedPh / 14) * 100;
      elPhPointer.style.left = `${phPercent}%`;
    }

    if (elPhBadge) {
      elPhBadge.textContent = diag.phLabel;
      if (diag.phStatus === 'ideal') elPhBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-ideal';
      else if (diag.phStatus === 'warning') elPhBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-warning';
      else elPhBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-danger';
    }

    // 3. Pilar AR (Sensor DHT11: Temperatura e Umidade do Ar)
    const elTVal = document.getElementById('metric-temp-val');
    const elTBadge = document.getElementById('metric-temp-badge');
    const elTBar = document.getElementById('temp-bar-level');
    const elAirHVal = document.getElementById('metric-air-humidity-val');
    if (elTVal) elTVal.textContent = reading.temp.toFixed(1);
    if (elAirHVal) elAirHVal.textContent = `${reading.airHumidity.toFixed(0)}%`;

    if (elTBar) {
      const tPercent = Math.min(100, Math.max(5, ((reading.temp - 10) / 35) * 100));
      elTBar.style.width = `${tPercent}%`;
      if (diag.tStatus === 'ideal') elTBar.className = 'h-full bg-emerald-500 rounded-full transition-all duration-500';
      else if (diag.tStatus === 'warning') elTBar.className = 'h-full bg-amber-500 rounded-full transition-all duration-500';
      else elTBar.className = 'h-full bg-red-500 rounded-full transition-all duration-500';
    }

    if (elTBadge) {
      if (diag.tStatus === 'ideal') {
        elTBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-ideal';
        elTBadge.textContent = 'Ameno / Adequado';
      } else if (diag.tStatus === 'warning') {
        elTBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-warning';
        elTBadge.textContent = reading.temp > diag.crop.idealTemp.max ? 'Quente' : 'Frio';
      } else {
        elTBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-danger';
        elTBadge.textContent = 'Crítico Térmico';
      }
    }

    // 4. Pilar LUZ (Sensor LDR: Luminosidade %)
    const elLightVal = document.getElementById('metric-light-val');
    const elLightBadge = document.getElementById('metric-light-badge');
    const elLightBar = document.getElementById('light-bar-level');
    const elLightClass = document.getElementById('metric-light-class');
    if (elLightVal) elLightVal.textContent = reading.light.toFixed(0);
    if (elLightClass) elLightClass.textContent = reading.lightClass;

    if (elLightBar) {
      elLightBar.style.width = `${Math.min(100, Math.max(2, reading.light))}%`;
      if (reading.light >= 65) elLightBar.className = 'h-full bg-amber-400 rounded-full transition-all duration-500';
      else if (reading.light >= 35) elLightBar.className = 'h-full bg-yellow-300 rounded-full transition-all duration-500';
      else elLightBar.className = 'h-full bg-gray-400 rounded-full transition-all duration-500';
    }

    if (elLightBadge) {
      if (reading.light >= 65) {
        elLightBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-300';
        elLightBadge.textContent = 'Pleno Sol';
      } else if (reading.light >= 35) {
        elLightBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-yellow-100 text-yellow-800 border border-yellow-300';
        elLightBadge.textContent = 'Meia-Sombra';
      } else {
        elLightBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-gray-100 text-gray-700 border border-gray-300';
        elLightBadge.textContent = 'Sombra / Baixa Luz';
      }
    }

    // 5. Painel Virtual dos 3 LEDs do Arduino (Verde, Amarelo, Vermelho)
    const ledG = document.getElementById('vled-green');
    const ledY = document.getElementById('vled-yellow');
    const ledR = document.getElementById('vled-red');
    if (ledG) {
      const on = reading.leds && reading.leds.green;
      ledG.classList.toggle('opacity-100', on);
      ledG.classList.toggle('opacity-25', !on);
      ledG.classList.toggle('shadow-[0_0_12px_#22c55e]', on);
    }
    if (ledY) {
      const on = reading.leds && reading.leds.yellow;
      ledY.classList.toggle('opacity-100', on);
      ledY.classList.toggle('opacity-25', !on);
      ledY.classList.toggle('shadow-[0_0_12px_#eab308]', on);
    }
    if (ledR) {
      const on = reading.leds && reading.leds.red;
      ledR.classList.toggle('opacity-100', on);
      ledR.classList.toggle('opacity-25', !on);
      ledR.classList.toggle('shadow-[0_0_12px_#ef4444]', on);
    }

    // 6. Banner de Diagnóstico Inteligente
    const diagScore = document.getElementById('diag-score-val');
    const diagTitle = document.getElementById('diag-title');
    const diagBadge = document.getElementById('diag-badge');
    const diagIssues = document.getElementById('diag-issues-list');
    const diagRecipeBtn = document.getElementById('diag-recipe-btn');
    const diagRecipeName = document.getElementById('diag-recipe-name');

    if (diagScore) diagScore.textContent = `${diag.healthScore}%`;
    if (diagTitle) diagTitle.textContent = diag.overallTitle;
    if (diagBadge) {
      diagBadge.className = `inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${diag.overallBadge}`;
      diagBadge.textContent = diag.overallTitle;
    }

    if (diagIssues) {
      diagIssues.innerHTML = diag.issues.map(iss => `
        <li class="flex items-start gap-2 text-xs text-gray-700">
          <span class="text-teal-700 font-bold">•</span>
          <span>${iss}</span>
        </li>
      `).join('');
    }

    if (diagRecipeName) {
      diagRecipeName.textContent = diag.topRecipe.title;
    }

    if (diagRecipeBtn) {
      diagRecipeBtn.onclick = () => {
        this.switchTab('tab-bioguia');
        this.bioGuiaApp.openRecipeModal(diag.topRecipe.id);
      };
    }

    // Atualiza receita recomendada em destaque no BioGuia
    this.bioGuiaApp.updateFeaturedRecipe(diag.topRecipe, diag);

    // 7. Atualizar Perfil Ilustrado do Solo + Sol + Céu
    this.updateSoilIllustration(reading, diag);

    // 8. Atualizar Motor de Recomendação: "O QUE PLANTAR NESSA TERRA?"
    this.updateCropRecommendations(reading);
  }

  // ATUALIZAÇÃO DO MOTOR DE RECOMENDAÇÃO: O QUE PLANTAR
  updateCropRecommendations(reading) {
    const recommendations = recommendBestCrops(
      reading.humidity,
      reading.ph,
      reading.temp,
      reading.airHumidity,
      reading.light
    );

    // 1. Atualizar Widget Rápido no Dashboard (Top 3 Culturas)
    const dashboardRecContainer = document.getElementById('dashboard-recommender-cards');
    if (dashboardRecContainer && recommendations.length > 0) {
      const top3 = recommendations.slice(0, 3);
      dashboardRecContainer.innerHTML = top3.map((rec, idx) => {
        const isCurrent = rec.key === this.currentCropKey;
        return `
          <div class="bg-white p-4 rounded-xl border ${isCurrent ? 'border-teal-600 ring-2 ring-teal-600/20 shadow-sm' : 'border-gray-200'} flex flex-col justify-between hover:border-teal-400 transition-all">
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-2xl">${rec.crop.icon}</span>
                <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold ${rec.statusBadge}">
                  ${rec.compatibilityScore}% Match
                </span>
              </div>
              <h4 class="font-extrabold text-sm text-gray-900 leading-snug">${rec.crop.name}</h4>
              <p class="text-[11px] text-gray-500 mt-1 line-clamp-2">${rec.crop.description}</p>
              
              <!-- Barra de compatibilidade -->
              <div class="w-full bg-gray-100 h-2 rounded-full mt-3 overflow-hidden">
                <div class="h-full ${rec.compatibilityScore >= 80 ? 'bg-emerald-500' : rec.compatibilityScore >= 55 ? 'bg-amber-500' : 'bg-red-400'} rounded-full transition-all duration-500"
                     style="width: ${rec.compatibilityScore}%;"></div>
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
              <span class="text-[10px] font-semibold text-gray-500">${rec.crop.cycleDays}</span>
              ${isCurrent
            ? `<span class="text-[11px] font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg">Cultura Ativa</span>`
            : `<button onclick="window.terraApp.setCrop('${rec.key}')" 
                           class="btn-secondary text-[11px] py-1 px-2.5 flex items-center gap-1 font-bold">
                     <span>Adotar</span>
                     <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
                   </button>`
          }
            </div>
          </div>
        `;
      }).join('');
    }

    // 2. Se a aba "O que Plantar" estiver aberta, renderiza a grade completa
    this.renderFullRecommenderGrid(recommendations);
  }

  // ABA DEDICADA: O QUE PLANTAR NESSA TERRA?
  initRecommenderTab() {
    // Filtros de Categoria da Aba Recommender
    document.querySelectorAll('[data-rec-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-rec-filter]').forEach(b => {
          b.classList.remove('bg-teal-700', 'text-white', 'shadow-sm');
          b.classList.add('bg-white', 'text-gray-700', 'hover:bg-gray-100');
        });
        btn.classList.add('bg-teal-700', 'text-white', 'shadow-sm');
        btn.classList.remove('bg-white', 'text-gray-700', 'hover:bg-gray-100');

        this.activeRecommenderFilter = btn.getAttribute('data-rec-filter');
        this.renderFullRecommenderGrid();
      });
    });
  }

  renderFullRecommenderGrid(cachedRecs = null) {
    const grid = document.getElementById('recommender-full-grid');
    if (!grid) return;

    const recs = cachedRecs || recommendBestCrops(
      this.currentReading.humidity,
      this.currentReading.ph,
      this.currentReading.temp,
      this.currentReading.airHumidity,
      this.currentReading.light
    );

    let filtered = recs;
    if (this.activeRecommenderFilter === 'ideal') {
      filtered = recs.filter(r => r.compatibilityScore >= 78);
    } else if (this.activeRecommenderFilter === 'warning') {
      filtered = recs.filter(r => r.compatibilityScore >= 55 && r.compatibilityScore < 78);
    } else if (this.activeRecommenderFilter === 'unfavorable') {
      filtered = recs.filter(r => r.compatibilityScore < 55);
    }

    grid.innerHTML = filtered.map(rec => {
      const isCurrent = rec.key === this.currentCropKey;
      return `
        <div class="ts-card p-5 bg-white border ${isCurrent ? 'border-teal-700 ring-2 ring-teal-700/20' : 'border-cream-300'} flex flex-col justify-between hover:shadow-md transition-all">
          <div>
            <!-- Topo do Card -->
            <div class="flex items-start justify-between gap-3 mb-2">
              <div class="flex items-center gap-2.5">
                <span class="text-3xl">${rec.crop.icon}</span>
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    ${rec.crop.category}
                  </span>
                  <h3 class="text-base font-extrabold text-gray-900 leading-snug mt-1">${rec.crop.name}</h3>
                </div>
              </div>
              <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${rec.statusBadge}">
                ${rec.compatibilityScore}% Match
              </span>
            </div>

            <p class="text-xs text-gray-600 mt-2 mb-3 leading-relaxed">${rec.crop.description}</p>

            <!-- Diagnóstico dos 3 Pilares -->
            <div class="bg-[#F7F5EC] p-3 rounded-xl border border-cream-300 text-xs space-y-1.5 mb-3">
              <div class="font-bold text-gray-700 text-[11px] uppercase tracking-wide">Compatibilidade dos 3 Pilares:</div>
              ${rec.pillarDiagnosis.map(d => `
                <div class="flex items-start gap-1.5 text-[11px] text-gray-700">
                  <span class="${d.status === 'ok' ? 'text-emerald-600' : 'text-amber-600'} font-bold">
                    ${d.status === 'ok' ? '✓' : '•'}
                  </span>
                  <span>${d.text}</span>
                </div>
              `).join('')}
            </div>

            <!-- Ficha Técnica -->
            <div class="grid grid-cols-2 gap-2 text-[11px] text-gray-600 mb-3 bg-white p-2.5 rounded-lg border border-gray-100">
              <div><span class="font-semibold text-gray-800">Ciclo:</span> ${rec.crop.cycleDays}</div>
              <div><span class="font-semibold text-gray-800">Espaçamento:</span> ${rec.crop.spacing}</div>
              <div class="col-span-2"><span class="font-semibold text-gray-800">Consórcio Recomendado:</span> ${rec.crop.goodCompanionPlants.join(', ')}</div>
            </div>
          </div>

          <div class="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
            <span class="text-xs font-semibold ${rec.compatibilityScore >= 78 ? 'text-emerald-700' : rec.compatibilityScore >= 55 ? 'text-amber-700' : 'text-red-700'}">
              ${rec.statusLabel}
            </span>

            ${isCurrent
          ? `<span class="btn-primary text-xs px-3 py-1.5 cursor-default opacity-90">Cultura Selecionada</span>`
          : `<button onclick="window.terraApp.setCrop('${rec.key}'); window.terraApp.switchTab('tab-dashboard');" 
                         class="btn-secondary text-xs px-3.5 py-1.5 font-bold flex items-center gap-1.5">
                   <span>Adotar no Dashboard</span>
                   <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                 </button>`
        }
          </div>
        </div>
      `;
    }).join('');
  }

  // ATUALIZAÇÃO DO PERFIL ILUSTRADO (SOLO, RAIZ, SOL, NUVENS E LUZ)
  updateSoilIllustration(reading, diag) {
    const illValH = document.getElementById('ill-val-humidity');
    const illSubH = document.getElementById('ill-sub-humidity');
    const illValT = document.getElementById('ill-val-temp');
    const illSubT = document.getElementById('ill-sub-temp');
    const illValPh = document.getElementById('ill-val-ph');
    const illSubPh = document.getElementById('ill-sub-ph');

    const illSunGroup = document.getElementById('ill-sun-group');
    const illHeat = document.getElementById('ill-heat-beam');
    const illCracks = document.getElementById('ill-drought-cracks');
    const illPool = document.getElementById('ill-waterlog-pool');
    const illDrops = document.getElementById('ill-moisture-drops-group');
    const illSoilTop = document.getElementById('soil-grad-top');
    const illSoilMid = document.getElementById('soil-grad-mid');

    // Umidade no Perfil
    if (illValH) {
      let hLabel = 'Ideal';
      if (diag.hStatus === 'warning') hLabel = reading.humidity < diag.crop.idealHumidity.min ? 'Baixa' : 'Alta';
      else if (diag.hStatus === 'danger') hLabel = reading.humidity < diag.crop.idealHumidity.min ? 'Seco' : 'Saturado';
      illValH.textContent = `${reading.humidity.toFixed(1)}% (${hLabel})`;
    }
    if (illSubH) {
      if (reading.humidity < 40) illSubH.textContent = 'Solo seco. Déficit hídrico radicular.';
      else if (reading.humidity > 75) illSubH.textContent = 'Encharcado. Excesso de água nos poros.';
      else illSubH.textContent = 'Rizosfera bem hidratada. Água capilar ativa.';
    }

    // Temperatura e Luz no Perfil
    if (illValT) {
      let tLabel = 'Ótima';
      if (diag.tStatus === 'warning') tLabel = reading.temp > diag.crop.idealTemp.max ? 'Quente' : 'Frio';
      else if (diag.tStatus === 'danger') tLabel = 'Crítica';
      illValT.textContent = `${reading.temp.toFixed(1)}°C | Luz ${reading.light.toFixed(0)}%`;
    }
    if (illSubT) {
      illSubT.textContent = `Microclima: ${reading.lightClass} com ar a ${reading.temp.toFixed(1)}°C.`;
    }

    // pH e Disponibilidade Nutricional
    if (illValPh) {
      illValPh.textContent = `pH ${reading.ph.toFixed(2)} (${diag.phLabel})`;
    }
    if (illSubPh) {
      if (reading.ph < 5.8) illSubPh.textContent = 'Solo ácido: Fósforo e Cálcio retidos.';
      else if (reading.ph > 7.2) illSubPh.textContent = 'Solo alcalino: Micronutrientes bloqueados.';
      else illSubPh.textContent = 'N-P-K e micronutrientes prontamente assimiláveis.';
    }

    // Efeito do Sensor LDR no Sol do SVG
    if (illSunGroup) {
      // Modula a escala e brilho do sol com base no LDR
      const sunScale = 0.6 + (reading.light / 100) * 0.7; // 0.6x a 1.3x
      illSunGroup.setAttribute('transform', `translate(110, 45) scale(${sunScale})`);
      illSunGroup.style.opacity = Math.max(0.3, reading.light / 100).toString();
    }

    if (illHeat) {
      illHeat.style.opacity = (reading.light > 60 && reading.temp > 24) ? '0.35' : '0.10';
      illHeat.setAttribute('fill', reading.temp > 29 ? '#EF4444' : '#F59E0B');
    }

    // Reatividade do solo
    if (illCracks) illCracks.style.opacity = reading.humidity < 40 ? '0.85' : '0';
    if (illPool) illPool.style.opacity = reading.humidity > 75 ? '0.9' : '0';
    if (illDrops) illDrops.style.opacity = reading.humidity < 35 ? '0.2' : (reading.humidity > 75 ? '1' : '0.85');

    // Tonalidade da terra
    if (illSoilTop && illSoilMid) {
      if (reading.humidity < 40) {
        illSoilTop.setAttribute('stop-color', '#73523B');
        illSoilMid.setAttribute('stop-color', '#5A3E2A');
      } else if (reading.humidity > 75) {
        illSoilTop.setAttribute('stop-color', '#2D3E4E');
        illSoilMid.setAttribute('stop-color', '#1E2B37');
      } else {
        illSoilTop.setAttribute('stop-color', '#543825');
        illSoilMid.setAttribute('stop-color', '#3B2213');
      }
    }
  }

  // STATUS DA CONEXÃO
  onBluetoothStatusChanged(state, message) {
    const statusText = document.getElementById('bt-status-text');
    const statusDot = document.getElementById('bt-status-dot');
    const btnConnectSerial = document.getElementById('btn-connect-serial');
    const btnConnectBle = document.getElementById('btn-connect-ble');
    const btnDisconnect = document.getElementById('btn-disconnect-active');

    if (statusText) statusText.textContent = message;

    if (statusDot) {
      statusDot.className = 'w-3 h-3 rounded-full mr-2';
      if (state === 'connected') {
        statusDot.classList.add('bg-emerald-500', 'live-pulse');
      } else if (state === 'simulating') {
        statusDot.classList.add('bg-blue-500', 'live-pulse');
      } else if (state === 'connecting') {
        statusDot.classList.add('bg-amber-500', 'animate-ping');
      } else {
        statusDot.classList.add('bg-gray-400');
      }
    }

    if (btnConnectSerial && btnConnectBle && btnDisconnect) {
      if (state === 'connected') {
        btnConnectSerial.classList.add('hidden');
        btnConnectBle.classList.add('hidden');
        btnDisconnect.classList.remove('hidden');
      } else {
        btnConnectSerial.classList.remove('hidden');
        btnConnectBle.classList.remove('hidden');
        btnDisconnect.classList.add('hidden');
      }
    }
  }

  showBluetoothHelpModal(errorMsg = '') {
    const modal = document.getElementById('bt-help-modal');
    if (!modal) return;
    const msgEl = document.getElementById('bt-help-error-msg');
    if (msgEl && errorMsg) {
      msgEl.textContent = errorMsg;
    }
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const closeBtn = document.getElementById('close-bt-help');
    if (closeBtn) {
      closeBtn.onclick = () => {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      };
    }
  }
}

// Utilitário de Notificações Toast
window.showToast = function (message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  let bgClass = 'bg-gray-900 text-white';
  if (type === 'success') bgClass = 'bg-[#11676A] text-white';
  else if (type === 'warning') bgClass = 'bg-amber-700 text-white';
  else if (type === 'danger') bgClass = 'bg-red-700 text-white';

  toast.className = `${bgClass} px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2 transform transition-all duration-300 translate-y-3 opacity-0`;
  toast.innerHTML = `<span>${message}</span>`;

  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  });

  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// Inicialização ao carregar o DOM
document.addEventListener('DOMContentLoaded', () => {
  window.terraApp = new TerraSenseApp();
});
