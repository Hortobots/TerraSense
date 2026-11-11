/**
 * TerraSense - Aplicação Principal (Main Controller)
 * FLL - SESI Under Construction Hortolândia
 */

class TerraSenseApp {
  constructor() {
    this.currentCropKey = 'hortalicas';
    this.currentReading = {
      humidity: 58.4,
      temp: 23.8,
      ph: 6.45,
      source: 'init'
    };
    this.trendHistory = [];
    this.maxTrendPoints = 12;
    this.chart = null;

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

    // 3. Renderizar BioGuia inicial e primeira leitura
    this.bioGuiaApp.renderList();
    this.updateDashboard(this.currentReading);

    // Inicia em modo simulação amigável para demonstração imediata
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
    // Oculta todas as abas
    document.querySelectorAll('.tab-content').forEach(tab => {
      tab.classList.remove('active');
    });

    // Ativa aba desejada
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      targetElement.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Atualiza estado visual nos botões de navegação desktop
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

    // Se mudou para a aba de histórico, atualiza renderização
    if (targetId === 'tab-history') {
      this.historyApp.render();
    }
  }

  // SELETOR DE CULTURA AGRÍCOLA
  initCropSelector() {
    const cropSelect = document.getElementById('crop-selector');
    if (!cropSelect) return;

    cropSelect.innerHTML = Object.entries(CROPS_DATABASE).map(([key, crop]) => `
      <option value="${key}">${crop.name}</option>
    `).join('');

    cropSelect.value = this.currentCropKey;

    cropSelect.addEventListener('change', (e) => {
      this.currentCropKey = e.target.value;
      this.updateDashboard(this.currentReading);
      const crop = CROPS_DATABASE[this.currentCropKey];
      window.showToast(`Parâmetros ajustados para a cultura: ${crop.name}`, 'info');
    });
  }

  // GRÁFICO EM TEMPO REAL COM CHART.JS
  initChart() {
    const ctx = document.getElementById('trend-chart');
    if (!ctx) return;

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Umidade (%)',
            borderColor: '#0284C7',
            backgroundColor: 'rgba(2, 132, 199, 0.08)',
            borderWidth: 2.5,
            tension: 0.35,
            fill: true,
            yAxisID: 'yH',
            data: []
          },
          {
            label: 'Temperatura (°C)',
            borderColor: '#EA580C',
            backgroundColor: 'transparent',
            borderWidth: 2,
            borderDash: [4, 4],
            tension: 0.3,
            yAxisID: 'yT',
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
          yH: {
            type: 'linear',
            position: 'left',
            min: 0,
            max: 100,
            title: { display: true, text: 'Umidade %', color: '#0284C7', font: { size: 10, weight: 'bold' } },
            grid: { color: 'rgba(0, 0, 0, 0.05)' }
          },
          yT: {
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
    this.chart.data.datasets[1].data.push(reading.temp);
    this.chart.data.datasets[2].data.push(reading.ph);

    if (this.chart.data.labels.length > this.maxTrendPoints) {
      this.chart.data.labels.shift();
      this.chart.data.datasets.forEach(ds => ds.data.shift());
    }

    this.chart.update('none'); // Update rápido sem reflow pesado
  }

  // BOTÕES E AÇÕES DO DASHBOARD
  initActionButtons() {
    // Botão Conectar Bluetooth
    const btnConnect = document.getElementById('btn-connect-ble');
    if (btnConnect) {
      btnConnect.addEventListener('click', async () => {
        try {
          await this.btManager.connect();
          window.showToast('Conectado com sucesso ao kit TerraSense!', 'success');
        } catch (err) {
          window.showToast(err.message || 'Erro ao conectar via Bluetooth.', 'warning');
          // Mostra modal informativo sobre Web Bluetooth se o navegador não der suporte
          this.showBluetoothHelpModal(err.message);
        }
      });
    }

    // Botão Desconectar
    const btnDisconnect = document.getElementById('btn-disconnect-ble');
    if (btnDisconnect) {
      btnDisconnect.addEventListener('click', () => {
        this.btManager.disconnect();
        window.showToast('Dispositivo desconectado.', 'info');
      });
    }

    // Botão Alternar Simulação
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

    // Cenários de Teste Rápido
    document.querySelectorAll('[data-scenario]').forEach(btn => {
      btn.addEventListener('click', () => {
        const scenario = btn.getAttribute('data-scenario');
        this.btManager.injectScenario(scenario);
        window.showToast(`Cenário '${scenario.toUpperCase()}' aplicado ao solo.`, 'info');
      });
    });

    // Botão Salvar / Registrar Leitura
    const btnSaveReading = document.getElementById('btn-save-reading');
    if (btnSaveReading) {
      btnSaveReading.addEventListener('click', () => this.promptSaveReading());
    }

    // Modal de Salvar Registro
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
      inputPlot.value = `Talhão ${new Date().toLocaleDateString('pt-BR')} - Canteiro Principal`;
    }

    const previewDetails = document.getElementById('save-preview-details');
    if (previewDetails) {
      const diag = analyzeSoilHealth(this.currentReading.humidity, this.currentReading.temp, this.currentReading.ph, this.currentCropKey);
      previewDetails.innerHTML = `
        <div class="p-3 bg-gray-50 rounded-lg border border-gray-200 text-xs text-gray-700 space-y-1">
          <p><strong>Cultura:</strong> ${diag.crop.name}</p>
          <p><strong>Umidade:</strong> ${this.currentReading.humidity.toFixed(1)}% | <strong>Temperatura:</strong> ${this.currentReading.temp.toFixed(1)}°C | <strong>pH:</strong> ${this.currentReading.ph.toFixed(2)}</p>
          <p><strong>Condição:</strong> ${diag.overallTitle} (${diag.healthScore}% Saúde)</p>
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

    const diag = analyzeSoilHealth(this.currentReading.humidity, this.currentReading.temp, this.currentReading.ph, this.currentCropKey);

    const newEntry = this.historyApp.addReading({
      plotName: inputPlot ? inputPlot.value.trim() : 'Ponto de Coleta',
      notes: inputNotes ? inputNotes.value.trim() : '',
      cropKey: this.currentCropKey,
      cropName: diag.crop.name,
      humidity: this.currentReading.humidity,
      temp: this.currentReading.temp,
      ph: this.currentReading.ph,
      overallStatus: diag.overallStatus,
      overallTitle: diag.overallTitle,
      healthScore: diag.healthScore,
      topRecipe: diag.topRecipe
    });

    this.closeSaveModal();

    // Confetti se o solo estiver em condição ideal
    if (diag.healthScore >= 80 && window.confetti) {
      window.confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    }

    window.showToast(`Leitura registrada com sucesso no Histórico!`, 'success');
  }

  // RECEBIMENTO DE DADOS DOS SENSORES (BLE OU SIMULAÇÃO)
  onSensorDataReceived(data, source) {
    this.currentReading = {
      humidity: data.humidity,
      temp: data.temp,
      ph: data.ph,
      source: source
    };

    this.updateDashboard(this.currentReading);
    this.addChartPoint(this.currentReading);
  }

  // ATUALIZAÇÃO DOS INDICADORES VISUAIS NO DASHBOARD
  updateDashboard(reading) {
    const diag = analyzeSoilHealth(reading.humidity, reading.temp, reading.ph, this.currentCropKey);

    // 1. Atualizar Umidade
    const elHVal = document.getElementById('metric-humidity-val');
    const elHBadge = document.getElementById('metric-humidity-badge');
    const elHCircle = document.getElementById('humidity-circle-progress');
    if (elHVal) elHVal.textContent = reading.humidity.toFixed(1);

    if (elHCircle) {
      // 0 a 100% -> stroke-dasharray "X, 100"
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

    // 2. Atualizar Temperatura
    const elTVal = document.getElementById('metric-temp-val');
    const elTBadge = document.getElementById('metric-temp-badge');
    const elTBar = document.getElementById('temp-bar-level');
    if (elTVal) elTVal.textContent = reading.temp.toFixed(1);

    if (elTBar) {
      // Mapeia 10°C a 45°C para 0 a 100% da barra
      const tPercent = Math.min(100, Math.max(5, ((reading.temp - 10) / 35) * 100));
      elTBar.style.width = `${tPercent}%`;
      if (diag.tStatus === 'ideal') elTBar.className = 'h-full bg-emerald-500 rounded-full transition-all duration-500';
      else if (diag.tStatus === 'warning') elTBar.className = 'h-full bg-amber-500 rounded-full transition-all duration-500';
      else elTBar.className = 'h-full bg-red-500 rounded-full transition-all duration-500';
    }

    if (elTBadge) {
      if (diag.tStatus === 'ideal') {
        elTBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-ideal';
        elTBadge.textContent = 'Adequada';
      } else if (diag.tStatus === 'warning') {
        elTBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-warning';
        elTBadge.textContent = reading.temp > diag.crop.idealTemp.max ? 'Quente' : 'Frio';
      } else {
        elTBadge.className = 'inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold badge-danger';
        elTBadge.textContent = 'Crítico Térmico';
      }
    }

    // 3. Atualizar pH (Escala Colorimétrica)
    const elPhVal = document.getElementById('metric-ph-val');
    const elPhBadge = document.getElementById('metric-ph-badge');
    const elPhPointer = document.getElementById('ph-scale-pointer');
    if (elPhVal) elPhVal.textContent = reading.ph.toFixed(2);

    if (elPhPointer) {
      // pH de 0 a 14 mapeado em porcentagem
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

    // 4. Banner de Diagnóstico Inteligente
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

    // 5. Atualizar Perfil Ilustrado do Solo em Tempo Real
    this.updateSoilIllustration(reading, diag);
  }

  updateSoilIllustration(reading, diag) {
    const illValH = document.getElementById('ill-val-humidity');
    const illSubH = document.getElementById('ill-sub-humidity');
    const illValT = document.getElementById('ill-val-temp');
    const illSubT = document.getElementById('ill-sub-temp');
    const illValPh = document.getElementById('ill-val-ph');
    const illSubPh = document.getElementById('ill-sub-ph');

    const illCracks = document.getElementById('ill-drought-cracks');
    const illPool = document.getElementById('ill-waterlog-pool');
    const illDrops = document.getElementById('ill-moisture-drops-group');
    const illHeat = document.getElementById('ill-heat-beam');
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

    // Temperatura no Perfil
    if (illValT) {
      let tLabel = 'Ótima';
      if (diag.tStatus === 'warning') tLabel = reading.temp > diag.crop.idealTemp.max ? 'Quente' : 'Frio';
      else if (diag.tStatus === 'danger') tLabel = 'Crítica';
      illValT.textContent = `${reading.temp.toFixed(1)}°C (${tLabel})`;
    }
    if (illSubT) {
      if (reading.temp > 28) illSubT.textContent = `Calor elevado (${reading.temp.toFixed(1)}°C) acelera evaporação.`;
      else if (reading.temp < 18) illSubT.textContent = `Solo frio (${reading.temp.toFixed(1)}°C) reduz metabolismo.`;
      else illSubT.textContent = `Microbiota ativa a ${reading.temp.toFixed(1)}°C.`;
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

    // Reatividade visual da imagem do solo
    if (illCracks) {
      illCracks.style.opacity = reading.humidity < 40 ? '0.85' : '0';
    }
    if (illPool) {
      illPool.style.opacity = reading.humidity > 75 ? '0.9' : '0';
    }
    if (illDrops) {
      illDrops.style.opacity = reading.humidity < 35 ? '0.2' : (reading.humidity > 75 ? '1' : '0.85');
    }
    if (illHeat) {
      illHeat.style.opacity = reading.temp > 28 ? '0.35' : (reading.temp < 18 ? '0.05' : '0.15');
      illHeat.setAttribute('fill', reading.temp > 29 ? '#EF4444' : '#F59E0B');
    }

    // Adaptação da tonalidade da terra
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

  // ATUALIZAÇÃO DO STATUS DE BLUETOOTH
  onBluetoothStatusChanged(state, message) {
    const statusText = document.getElementById('bt-status-text');
    const statusDot = document.getElementById('bt-status-dot');
    const btnConnect = document.getElementById('btn-connect-ble');
    const btnDisconnect = document.getElementById('btn-disconnect-ble');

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

    if (btnConnect && btnDisconnect) {
      if (state === 'connected') {
        btnConnect.classList.add('hidden');
        btnDisconnect.classList.remove('hidden');
      } else {
        btnConnect.classList.remove('hidden');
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
window.showToast = function(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  let bgClass = 'bg-gray-900 text-white';
  if (type === 'success') bgClass = 'bg-[#11676A] text-white';
  else if (type === 'warning') bgClass = 'bg-amber-700 text-white';
  else if (type === 'danger') bgClass = 'bg-red-700 text-white';

  toast.className = `${bgClass} px-4 py-2.5 rounded-xl shadow-lg text-xs sm:text-sm font-medium flex items-center gap-2 transform transition-all duration-300 translate-y-3 opacity-0`;
  toast.innerHTML = `
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Anima entrada
  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
    toast.classList.add('translate-y-0', 'opacity-100');
  });

  // Remove após 3.5 segundos
  setTimeout(() => {
    toast.classList.add('opacity-0', 'translate-y-2');
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// Inicialização ao carregar o DOM
document.addEventListener('DOMContentLoaded', () => {
  window.terraApp = new TerraSenseApp();
});

