/**
 * TerraSense - Módulo BioGuia (Recomendação de Bioinsumos & Economia Circular)
 * FLL - SESI Under Construction Hortolândia
 */

class BioGuiaManager {
  constructor() {
    this.recipes = BIOINSUMOS_RECIPES;
    this.currentFilter = 'all';
    this.searchQuery = '';
    this.selectedRecipe = null;

    this.container = document.getElementById('bioguia-grid');
    this.featuredContainer = document.getElementById('bioguia-featured');
    this.modal = document.getElementById('recipe-modal');

    this.initEvents();
  }

  initEvents() {
    // Filtros de Categoria
    const filterButtons = document.querySelectorAll('[data-bio-filter]');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        filterButtons.forEach(b => {
          b.classList.remove('bg-teal-700', 'text-white', 'shadow-sm');
          b.classList.add('bg-white', 'text-gray-700', 'hover:bg-gray-100');
        });
        btn.classList.add('bg-teal-700', 'text-white', 'shadow-sm');
        btn.classList.remove('bg-white', 'text-gray-700', 'hover:bg-gray-100');

        this.currentFilter = btn.getAttribute('data-bio-filter');
        this.renderList();
      });
    });

    // Busca por texto
    const searchInput = document.getElementById('bioguia-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderList();
      });
    }

    // Fechar Modal
    const closeModalBtn = document.getElementById('close-recipe-modal');
    if (closeModalBtn) {
      closeModalBtn.addEventListener('click', () => this.closeModal());
    }
    if (this.modal) {
      this.modal.addEventListener('click', (e) => {
        if (e.target === this.modal) this.closeModal();
      });
    }
  }

  // Atualiza a receita em destaque baseada no diagnóstico atual do solo
  updateFeaturedRecipe(topRecipe, diagnosticData) {
    if (!this.featuredContainer || !topRecipe) return;

    this.featuredContainer.innerHTML = `
      <div class="ts-card p-5 border-l-8 border-l-[#11676A] bg-gradient-to-r from-emerald-50/50 to-white">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center justify-center p-1.5 rounded-lg bg-teal-100 text-teal-800">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </span>
            <span class="text-xs font-bold uppercase tracking-wider text-teal-900">Recomendação Ativa Inteligente</span>
          </div>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${topRecipe.badgeColor}">
            ${topRecipe.categoryLabel}
          </span>
        </div>

        <h3 class="text-lg sm:text-xl font-bold text-gray-900 mb-1">${topRecipe.title}</h3>
        <p class="text-sm text-gray-600 mb-4">${topRecipe.summary}</p>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4 text-xs text-gray-700 bg-white/80 p-3 rounded-lg border border-gray-100">
          <div><span class="font-semibold text-gray-500 block">Tempo de Preparo:</span> ${topRecipe.prepTime}</div>
          <div><span class="font-semibold text-gray-500 block">Fermentação:</span> ${topRecipe.fermentationTime}</div>
          <div><span class="font-semibold text-emerald-700 block">Economia Estimada:</span> ${topRecipe.savingsVsSynthetic}</div>
        </div>

        <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-100">
          <div class="text-xs text-gray-500 flex items-center gap-1.5">
            <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Indicado para: <strong>${diagnosticData ? diagnosticData.overallTitle : 'Correção Agroecológica'}</strong></span>
          </div>
          <button onclick="window.bioGuiaApp.openRecipeModal('${topRecipe.id}')" 
                  class="btn-primary text-xs sm:text-sm px-4 py-2 flex items-center gap-2">
            <span>Ver Modo de Preparo Completo</span>
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
    `;
  }

  renderList() {
    if (!this.container) return;

    let filtered = this.recipes.filter(recipe => {
      const matchesCategory = (this.currentFilter === 'all') || (recipe.category === this.currentFilter);
      const matchesSearch = !this.searchQuery || 
        recipe.title.toLowerCase().includes(this.searchQuery) ||
        recipe.summary.toLowerCase().includes(this.searchQuery) ||
        recipe.ingredients.some(i => i.toLowerCase().includes(this.searchQuery)) ||
        recipe.targetIssues.some(t => t.toLowerCase().includes(this.searchQuery));
      return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
      this.container.innerHTML = `
        <div class="col-span-full text-center py-12 bg-white rounded-xl border border-dashed border-gray-300 p-6">
          <svg class="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-base font-semibold text-gray-700">Nenhuma receita encontrada para essa busca.</p>
          <p class="text-xs text-gray-500 mt-1">Experimente limpar os filtros ou buscar por ingredientes como "cinza", "esterco", "babosa".</p>
        </div>
      `;
      return;
    }

    this.container.innerHTML = filtered.map(recipe => `
      <div class="ts-card p-5 flex flex-col justify-between hover:shadow-lg transition-all duration-200">
        <div>
          <div class="flex items-center justify-between gap-2 mb-2">
            <span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold ${recipe.badgeColor}">
              ${recipe.categoryLabel}
            </span>
            <span class="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
              ${recipe.costEstimated}
            </span>
          </div>

          <h4 class="text-base font-bold text-gray-900 mb-1.5">${recipe.title}</h4>
          <p class="text-xs text-gray-600 line-clamp-3 mb-4">${recipe.summary}</p>

          <div class="space-y-1 mb-4 text-xs text-gray-500">
            <div class="flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>Preparo: ${recipe.prepTime}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" /></svg>
              <span class="text-emerald-700 font-medium">${recipe.savingsVsSynthetic}</span>
            </div>
          </div>
        </div>

        <button onclick="window.bioGuiaApp.openRecipeModal('${recipe.id}')"
                class="btn-secondary w-full text-xs py-2 px-3 flex items-center justify-center gap-1.5">
          <span>Ver Receita Passo a Passo</span>
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
        </button>
      </div>
    `).join('');
  }

  openRecipeModal(recipeId) {
    const recipe = this.recipes.find(r => r.id === recipeId);
    if (!recipe || !this.modal) return;
    this.selectedRecipe = recipe;

    const modalTitle = document.getElementById('modal-recipe-title');
    const modalCategory = document.getElementById('modal-recipe-category');
    const modalCost = document.getElementById('modal-recipe-cost');
    const modalSavings = document.getElementById('modal-recipe-savings');
    const modalPrepTime = document.getElementById('modal-recipe-preptime');
    const modalFermentation = document.getElementById('modal-recipe-fermentation');
    const modalShelfLife = document.getElementById('modal-recipe-shelflife');
    const modalIngredients = document.getElementById('modal-recipe-ingredients');
    const modalInstructions = document.getElementById('modal-recipe-instructions');
    const modalApplication = document.getElementById('modal-recipe-application');
    const modalIssues = document.getElementById('modal-recipe-issues');

    if (modalTitle) modalTitle.textContent = recipe.title;
    if (modalCategory) {
      modalCategory.textContent = recipe.categoryLabel;
      modalCategory.className = `inline-flex items-center px-2.5 py-0.5 rounded text-xs font-semibold ${recipe.badgeColor}`;
    }
    if (modalCost) modalCost.textContent = recipe.costEstimated;
    if (modalSavings) modalSavings.textContent = recipe.savingsVsSynthetic;
    if (modalPrepTime) modalPrepTime.textContent = recipe.prepTime;
    if (modalFermentation) modalFermentation.textContent = recipe.fermentationTime;
    if (modalShelfLife) modalShelfLife.textContent = recipe.shelfLife;
    if (modalApplication) modalApplication.textContent = recipe.application;

    if (modalIssues) {
      modalIssues.innerHTML = recipe.targetIssues.map(issue => `
        <span class="inline-block bg-gray-100 text-gray-700 text-xs px-2.5 py-1 rounded-md font-medium border border-gray-200">
          ✓ ${issue}
        </span>
      `).join('');
    }

    if (modalIngredients) {
      modalIngredients.innerHTML = recipe.ingredients.map((ing, idx) => `
        <li class="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 py-1 border-b border-gray-100 last:border-0">
          <input type="checkbox" id="ing-${idx}" class="mt-0.5 rounded text-teal-700 focus:ring-teal-500 cursor-pointer">
          <label for="ing-${idx}" class="cursor-pointer select-none">${ing}</label>
        </li>
      `).join('');
    }

    if (modalInstructions) {
      modalInstructions.innerHTML = recipe.instructions.map((step, idx) => `
        <div class="flex items-start gap-3">
          <span class="flex-shrink-0 w-6 h-6 rounded-full bg-teal-100 text-teal-800 text-xs font-bold flex items-center justify-center">
            ${idx + 1}
          </span>
          <p class="text-xs sm:text-sm text-gray-700 pt-0.5 leading-relaxed">${step}</p>
        </div>
      `).join('');
    }

    this.modal.classList.remove('hidden');
    this.modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  }

  closeModal() {
    if (!this.modal) return;
    this.modal.classList.add('hidden');
    this.modal.classList.remove('flex');
    document.body.style.overflow = '';
  }
}

