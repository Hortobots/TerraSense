/**
 * TerraSense - Módulo de Histórico & Relatórios Simplificados
 * FLL - SESI Under Construction Hortolândia
 */

const STORAGE_KEY = 'terrasense_history_v1';

class HistoryManager {
  constructor() {
    this.history = [];
    this.container = document.getElementById('history-list');
    this.statsTotal = document.getElementById('stat-total-readings');
    this.statsAvgHumidity = document.getElementById('stat-avg-humidity');
    this.statsAvgTemp = document.getElementById('stat-avg-temp');
    this.statsAvgPh = document.getElementById('stat-avg-ph');

    this.loadHistory();
    this.initEvents();
  }

  loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        this.history = JSON.parse(raw);
      } else {
        // Carrega amostras padrão do SESI
        this.history = [...DEFAULT_SAMPLE_HISTORY];
        this.saveToStorage();
      }
    } catch (e) {
      console.error('Erro ao ler histórico do LocalStorage:', e);
      this.history = [...DEFAULT_SAMPLE_HISTORY];
    }
    this.render();
  }

  saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.history));
    } catch (e) {
      console.error('Erro ao salvar no LocalStorage:', e);
    }
  }

  initEvents() {
    // Exportar CSV
    const exportCsvBtn = document.getElementById('btn-export-csv');
    if (exportCsvBtn) {
      exportCsvBtn.addEventListener('click', () => this.exportCsv());
    }

    // Exportar Texto / WhatsApp
    const exportTxtBtn = document.getElementById('btn-export-txt');
    if (exportTxtBtn) {
      exportTxtBtn.addEventListener('click', () => this.exportTxt());
    }

    // Imprimir Relatório
    const printBtn = document.getElementById('btn-print-report');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    // Limpar Histórico
    const clearBtn = document.getElementById('btn-clear-history');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (confirm('Deseja realmente limpar todo o histórico de leituras do solo?')) {
          this.history = [];
          this.saveToStorage();
          this.render();
          if (window.showToast) window.showToast('Histórico limpo com sucesso.', 'info');
        }
      });
    }

    // Restaurar Amostras
    const resetSamplesBtn = document.getElementById('btn-reset-samples');
    if (resetSamplesBtn) {
      resetSamplesBtn.addEventListener('click', () => {
        this.history = [...DEFAULT_SAMPLE_HISTORY];
        this.saveToStorage();
        this.render();
        if (window.showToast) window.showToast('Amostras padrão do SESI restauradas.', 'success');
      });
    }

    // Busca rápida
    const searchInput = document.getElementById('history-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase().trim();
        this.render(query);
      });
    }
  }

  addReading(reading) {
    const entry = {
      id: 'read_' + Date.now(),
      timestamp: new Date().toISOString(),
      plotName: reading.plotName || 'Ponto de Coleta Padrão',
      cropKey: reading.cropKey,
      cropName: reading.cropName,
      humidity: Number(reading.humidity),
      temp: Number(reading.temp),
      ph: Number(reading.ph),
      status: reading.overallStatus,
      statusText: reading.overallTitle,
      healthScore: reading.healthScore,
      recommendedRecipeId: reading.topRecipe.id,
      recommendedRecipeTitle: reading.topRecipe.title,
      notes: reading.notes || ''
    };

    this.history.unshift(entry);
    this.saveToStorage();
    this.render();
    return entry;
  }

  deleteReading(id) {
    if (confirm('Excluir esta leitura permanentemente?')) {
      this.history = this.history.filter(item => item.id !== id);
      this.saveToStorage();
      this.render();
      if (window.showToast) window.showToast('Leitura removida.', 'info');
    }
  }

  updateStats() {
    const total = this.history.length;
    if (this.statsTotal) this.statsTotal.textContent = total;

    if (total === 0) {
      if (this.statsAvgHumidity) this.statsAvgHumidity.textContent = '-- %';
      if (this.statsAvgTemp) this.statsAvgTemp.textContent = '-- °C';
      if (this.statsAvgPh) this.statsAvgPh.textContent = '--';
      return;
    }

    const sumH = this.history.reduce((acc, cur) => acc + (cur.humidity || 0), 0);
    const sumT = this.history.reduce((acc, cur) => acc + (cur.temp || 0), 0);
    const sumPh = this.history.reduce((acc, cur) => acc + (cur.ph || 0), 0);

    if (this.statsAvgHumidity) this.statsAvgHumidity.textContent = `${(sumH / total).toFixed(1)}%`;
    if (this.statsAvgTemp) this.statsAvgTemp.textContent = `${(sumT / total).toFixed(1)}°C`;
    if (this.statsAvgPh) this.statsAvgPh.textContent = (sumPh / total).toFixed(2);
  }

  formatDate(isoString) {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return isoString;
    }
  }

  render(filterQuery = '') {
    this.updateStats();
    if (!this.container) return;

    let items = this.history;
    if (filterQuery) {
      items = items.filter(item => 
        item.plotName.toLowerCase().includes(filterQuery) ||
        item.cropName.toLowerCase().includes(filterQuery) ||
        item.recommendedRecipeTitle.toLowerCase().includes(filterQuery) ||
        (item.notes && item.notes.toLowerCase().includes(filterQuery))
      );
    }

    if (items.length === 0) {
      this.container.innerHTML = `
        <div class="text-center py-12 bg-white rounded-xl border border-dashed border-gray-300 p-6">
          <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <p class="text-base font-semibold text-gray-700">Nenhum registro de diagnóstico encontrado.</p>
          <p class="text-xs text-gray-500 mt-1">Conecte o sensor ou use o botão 'Registrar Leitura' no Dashboard para salvar amostras.</p>
        </div>
      `;
      return;
    }

    this.container.innerHTML = `
      <div class="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <table class="min-w-full divide-y divide-gray-200 text-left text-xs">
          <thead class="bg-[#F7F5EC] text-gray-700 font-bold uppercase tracking-wider">
            <tr>
              <th class="py-3 px-3.5">Data / Hora</th>
              <th class="py-3 px-3.5">Local / Ponto</th>
              <th class="py-3 px-3.5">Cultura</th>
              <th class="py-3 px-3.5">Umidade</th>
              <th class="py-3 px-3.5">Temp.</th>
              <th class="py-3 px-3.5">pH</th>
              <th class="py-3 px-3.5">Status Geral</th>
              <th class="py-3 px-3.5">Bioinsumo Indicado</th>
              <th class="py-3 px-3.5 text-right no-print">Ações</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 bg-white">
            ${items.map(item => {
              let badgeClass = 'badge-ideal';
              if (item.status === 'warning') badgeClass = 'badge-warning';
              else if (item.status === 'danger') badgeClass = 'badge-danger';

              return `
                <tr class="hover:bg-teal-50/40 transition-colors">
                  <td class="py-3 px-3.5 whitespace-nowrap text-gray-500 font-medium">${this.formatDate(item.timestamp)}</td>
                  <td class="py-3 px-3.5 font-bold text-gray-900">${item.plotName}</td>
                  <td class="py-3 px-3.5 text-gray-700">${item.cropName}</td>
                  <td class="py-3 px-3.5 font-semibold text-blue-700">${item.humidity.toFixed(1)}%</td>
                  <td class="py-3 px-3.5 font-semibold text-amber-700">${item.temp.toFixed(1)}°C</td>
                  <td class="py-3 px-3.5 font-bold text-teal-800">${item.ph.toFixed(2)}</td>
                  <td class="py-3 px-3.5">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${badgeClass}">
                      ${item.healthScore}% Saúde
                    </span>
                  </td>
                  <td class="py-3 px-3.5 text-gray-800 font-medium">
                    <button onclick="window.bioGuiaApp.openRecipeModal('${item.recommendedRecipeId}')"
                            class="text-teal-700 hover:text-teal-900 hover:underline flex items-center gap-1">
                      <span>${item.recommendedRecipeTitle}</span>
                    </button>
                  </td>
                  <td class="py-3 px-3.5 text-right whitespace-nowrap no-print">
                    <button onclick="window.historyApp.deleteReading('${item.id}')"
                            title="Excluir medição"
                            class="text-gray-400 hover:text-red-600 p-1 rounded-md transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  exportCsv() {
    if (this.history.length === 0) {
      alert('Não há dados no histórico para exportar.');
      return;
    }

    const headers = [
      'ID',
      'Data e Hora',
      'Local / Canteiro',
      'Cultura',
      'Umidade (%)',
      'Temperatura (°C)',
      'pH do Solo',
      'Indice de Saude (%)',
      'Diagnostico',
      'Bioinsumo Recomendado',
      'Observacoes'
    ];

    const rows = this.history.map(item => [
      `"${item.id}"`,
      `"${this.formatDate(item.timestamp)}"`,
      `"${(item.plotName || '').replace(/"/g, '""')}"`,
      `"${(item.cropName || '').replace(/"/g, '""')}"`,
      item.humidity.toFixed(1),
      item.temp.toFixed(1),
      item.ph.toFixed(2),
      item.healthScore,
      `"${(item.statusText || '').replace(/"/g, '""')}"`,
      `"${(item.recommendedRecipeTitle || '').replace(/"/g, '""')}"`,
      `"${(item.notes || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `terrasense_relatorio_solo_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  exportTxt() {
    if (this.history.length === 0) {
      alert('Não há dados no histórico para exportar.');
      return;
    }

    let report = `🌱 RELATÓRIO DE MONITORAMENTO TERRASENSE\n`;
    report += `Projeto: FLL - SESI Under Construction (Hortolândia)\n`;
    report += `Data de Emissão: ${new Date().toLocaleString('pt-BR')}\n`;
    report += `Total de Amostras: ${this.history.length}\n`;
    report += `=================================================\n\n`;

    this.history.forEach((item, index) => {
      report += `[#${index + 1}] ${item.plotName}\n`;
      report += `• Data: ${this.formatDate(item.timestamp)}\n`;
      report += `• Cultura: ${item.cropName}\n`;
      report += `• Umidade do Solo: ${item.humidity.toFixed(1)}%\n`;
      report += `• Temperatura: ${item.temp.toFixed(1)}°C\n`;
      report += `• pH do Solo: ${item.ph.toFixed(2)}\n`;
      report += `• Saúde Geral: ${item.healthScore}%\n`;
      report += `• Bioinsumo Indicado: ${item.recommendedRecipeTitle}\n`;
      if (item.notes) report += `• Observações: ${item.notes}\n`;
      report += `-------------------------------------------------\n`;
    });

    report += `\nDesenvolvido com carinho pela equipe TerraSense para a agricultura familiar brasileira.`;

    // Cria arquivo para download ou copia para a área de transferência
    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `terrasense_resumo_campo_${new Date().toISOString().slice(0, 10)}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (navigator.clipboard) {
      navigator.clipboard.writeText(report).then(() => {
        if (window.showToast) window.showToast('Relatório baixado e copiado para a área de transferência (pronto para WhatsApp)!', 'success');
      }).catch(() => {});
    }
  }
}

