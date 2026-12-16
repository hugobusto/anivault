/**
 * AniVault - Library View
 * Namespace: window.AniVault.views.library
 * Catálogo, búsqueda en vivo con debounce, filtros rápidos, modal de filtros avanzados (tune)
 * y tarjetas de anime interactivas.
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  const libraryView = {
    currentFilter: 'all',
    currentSearch: '',
    currentSort: 'rating',
    currentGenre: 'all',
    currentFormat: 'all',
    debounceTimer: null,

    render(container) {
      const store = window.AniVault.store;
      const animes = store.getAnimes({
        filter: this.currentFilter,
        search: this.currentSearch,
        sort: this.currentSort,
        genre: this.currentGenre,
        format: this.currentFormat
      });

      const supabase = window.AniVault.supabaseService;
      const isCloudConnected = supabase && supabase.isAuthenticated();
      const lastSyncTime = (supabase && supabase.getLastSync()) || store.getUser().lastSync;
      const formattedSync = lastSyncTime ? new Date(lastSyncTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'reciente';

      const allCount = store.animes.length;
      const airingCount = store.animes.filter(a => a.status === 'airing').length;
      const completedCount = store.animes.filter(a => a.status === 'completed').length;
      const planningCount = store.animes.filter(a => a.status === 'planning').length;
      const droppedCount = store.animes.filter(a => a.status === 'dropped').length;

      const hasActiveAdvancedFilters = this.currentGenre !== 'all' || this.currentFormat !== 'all';

      container.innerHTML = `
        <div class="flex flex-col w-full gap-4 pb-12">
          
          <!-- Cloud Status Banner -->
          <div class="flex items-center justify-between bg-surface-container-lowest px-4 py-2.5 rounded-xl border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full ${isCloudConnected ? 'bg-[#059669]' : 'bg-[#1D4ED8]'} animate-pulse shrink-0"></span>
              <span class="text-xs font-semibold ${isCloudConnected ? 'text-[#059669]' : 'text-[#1D4ED8]'} truncate">
                ${isCloudConnected ? `Sincronizado con Supabase Cloud (${formattedSync})` : `Modo Local Activo · Cambios guardados en navegador`}
              </span>
            </div>
            <button id="btn-force-sync" title="Sincronizar ahora" class="flex items-center justify-center text-[#18181B] bg-surface-container-low hover:bg-surface-container active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] rounded-lg transition-all p-1.5" type="button">
              <span class="material-symbols-outlined text-[18px]">sync</span>
            </button>
          </div>

          <!-- Search & Controls Strip -->
          <div class="flex flex-col gap-3">
            <div class="flex items-center gap-2">
              <!-- Live Search Input -->
              <div class="relative flex-1 flex items-center">
                <span class="material-symbols-outlined absolute left-3 text-[20px] text-[#434655] pointer-events-none">search</span>
                <input id="library-search-input" value="${this.currentSearch}" class="w-full bg-surface-container-lowest pl-10 pr-10 py-2.5 rounded-xl text-xs md:text-sm text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 transition-all shadow-[2px_2px_0px_#18181B]" placeholder="Buscar anime por título, estudio o género..." type="text"/>
                ${this.currentSearch ? `
                  <button id="library-clear-search" class="absolute right-3 text-outline hover:text-[#18181B]" type="button">
                    <span class="material-symbols-outlined text-[18px]">cancel</span>
                  </button>
                ` : ''}
              </div>

              <!-- Advanced Filters Button (Tune) -->
              <button id="btn-advanced-filters" title="Filtros avanzados y ordenación" class="relative flex items-center justify-center w-11 h-11 bg-surface-container-lowest hover:bg-surface-container-low text-[#18181B] rounded-xl transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] shrink-0 active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B]" type="button">
                <span class="material-symbols-outlined text-[20px]">tune</span>
                ${hasActiveAdvancedFilters ? `<span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#1D4ED8] animate-ping"></span>` : ''}
              </button>
            </div>

            <!-- Status Quick Pills -->
            <div class="flex items-center gap-2 overflow-x-auto pb-1.5 no-scrollbar">
              <button data-filter="all" class="filter-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B] ${this.currentFilter === 'all' ? 'bg-[#1D4ED8] text-white' : 'bg-surface-container-lowest text-[#18181B] hover:bg-surface-container-low'}">
                <span>Todos</span>
                <span class="px-1.5 py-0.2 rounded-full font-mono text-[10px] ${this.currentFilter === 'all' ? 'bg-white/20 text-white' : 'bg-surface-container-high text-[#434655]'}">${allCount}</span>
              </button>
              <button data-filter="airing" class="filter-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B] ${this.currentFilter === 'airing' ? 'bg-[#059669] text-white' : 'bg-surface-container-lowest text-[#18181B] hover:bg-surface-container-low'}">
                <span>En emisión</span>
                <span class="px-1.5 py-0.2 rounded-full font-mono text-[10px] ${this.currentFilter === 'airing' ? 'bg-white/20 text-white' : 'bg-[#059669]/15 text-[#059669]'}">${airingCount}</span>
              </button>
              <button data-filter="completed" class="filter-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B] ${this.currentFilter === 'completed' ? 'bg-[#1D4ED8] text-white' : 'bg-surface-container-lowest text-[#18181B] hover:bg-surface-container-low'}">
                <span>Finalizadas</span>
                <span class="px-1.5 py-0.2 rounded-full font-mono text-[10px] ${this.currentFilter === 'completed' ? 'bg-white/20 text-white' : 'bg-[#1D4ED8]/15 text-[#1D4ED8]'}">${completedCount}</span>
              </button>
              <button data-filter="planning" class="filter-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B] ${this.currentFilter === 'planning' ? 'bg-[#D97706] text-white' : 'bg-surface-container-lowest text-[#18181B] hover:bg-surface-container-low'}">
                <span>Pendientes</span>
                <span class="px-1.5 py-0.2 rounded-full font-mono text-[10px] ${this.currentFilter === 'planning' ? 'bg-white/20 text-white' : 'bg-[#D97706]/15 text-[#D97706]'}">${planningCount}</span>
              </button>
              <button data-filter="dropped" class="filter-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-[1px_1px_0px_#18181B] ${this.currentFilter === 'dropped' ? 'bg-[#ba1a1a] text-white' : 'bg-surface-container-lowest text-[#18181B] hover:bg-surface-container-low'}">
                <span>Dropeadas</span>
                <span class="px-1.5 py-0.2 rounded-full font-mono text-[10px] ${this.currentFilter === 'dropped' ? 'bg-white/20 text-white' : 'bg-[#ba1a1a]/15 text-[#ba1a1a]'}">${droppedCount}</span>
              </button>
            </div>
          </div>

          <!-- Active filters badge bar if any -->
          ${hasActiveAdvancedFilters ? `
            <div class="flex items-center gap-2 text-xs bg-surface-container-lowest px-3 py-2 rounded-xl border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
              <span class="text-on-surface-variant font-semibold">Filtros activos:</span>
              ${this.currentGenre !== 'all' ? `<span class="bg-[#059669]/15 text-[#059669] border border-[#059669]/30 px-2 py-0.5 rounded font-bold">${this.currentGenre}</span>` : ''}
              ${this.currentFormat !== 'all' ? `<span class="bg-[#1D4ED8]/15 text-[#1D4ED8] border border-[#1D4ED8]/30 px-2 py-0.5 rounded font-bold">${this.currentFormat}</span>` : ''}
              <button id="btn-clear-advanced-filters" class="ml-auto text-[#18181B] hover:text-[#ba1a1a] font-bold flex items-center gap-0.5">
                <span class="material-symbols-outlined text-[14px]">close</span> Quitar
              </button>
            </div>
          ` : ''}

          <!-- Anime Catalog Cards Container -->
          <div id="library-cards-container" class="flex flex-col gap-3 mt-1">
            ${this.renderCardsHtml(animes)}
          </div>

        </div>
      `;

      this.bindEvents(container);
    },

    renderCardsHtml(animes) {
      const store = window.AniVault.store;
      if (store.animes.length === 0) {
        return `
          <div class="flex flex-col items-center justify-center p-8 md:p-14 text-center bg-surface-container-lowest rounded-xl border-[1.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B] mt-3">
            <div class="w-16 h-16 rounded-xl bg-[#1D4ED8]/10 border-[1.5px] border-[#18181B] flex items-center justify-center text-[#1D4ED8] mb-3.5 shadow-[2px_2px_0px_#18181B]">
              <span class="material-symbols-outlined text-3xl">video_library</span>
            </div>
            <h3 class="font-display font-extrabold text-xl text-[#18181B]">Tu Bóveda está vacía</h3>
            <p class="text-xs text-on-surface-variant max-w-sm mt-1.5 leading-relaxed">
              Comienza a construir tu biblioteca anime personal. Añade manualmente tus series en emisión, finalizadas o pendientes.
            </p>
            <button onclick="window.location.hash='#/anadir'" class="mt-5 px-5 py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-2">
              <span class="material-symbols-outlined text-[18px]">add</span>
              <span>Añadir mi primer anime</span>
            </button>
          </div>
        `;
      }

      if (animes.length === 0) {
        return `
          <div class="flex flex-col items-center justify-center p-10 text-center bg-surface-container-lowest rounded-xl border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] mt-2">
            <span class="material-symbols-outlined text-4xl text-outline mb-2">search_off</span>
            <h3 class="font-display font-bold text-base text-[#18181B]">No se encontraron animes</h3>
            <p class="text-xs text-on-surface-variant max-w-xs mt-1">Intenta con otro término de búsqueda o restablece los filtros.</p>
          </div>
        `;
      }

      return animes.map(anime => {
        const seasons = anime.seasons || [];
        const activeSeason = seasons[seasons.length - 1] || { name: 'T1', currentEp: 1, totalEps: 12 };
        const seasonIndex = seasons.length > 0 ? seasons.length : 1;
        const progressPercent = activeSeason.totalEps > 0 ? Math.min(100, Math.round((activeSeason.currentEp / activeSeason.totalEps) * 100)) : 0;

        const statusBadges = {
          'airing': { label: 'En emisión', bg: 'bg-[#059669]/15 border border-[#059669]/30', text: 'text-[#059669]', bar: 'bg-[#059669]' },
          'completed': { label: 'Finalizada', bg: 'bg-[#059669]/15 border border-[#059669]/30', text: 'text-[#059669]', bar: 'bg-[#059669]' },
          'planning': { label: 'Pendiente', bg: 'bg-[#D97706]/15 border border-[#D97706]/30', text: 'text-[#D97706]', bar: 'bg-[#D97706]' },
          'dropped': { label: 'Dropeada', bg: 'bg-[#ba1a1a]/15 border border-[#ba1a1a]/30', text: 'text-[#ba1a1a]', bar: 'bg-[#ba1a1a]' }
        };
        const statusMeta = statusBadges[anime.status] || statusBadges.airing;
        const extras = anime.movies || [];
        const moviesCount = extras.filter(m => (m.type || 'movie') === 'movie').length;
        const ovasCount = extras.filter(m => m.type === 'ova').length || anime.ovasCount || 0;

        return `
          <div class="anime-card relative bg-surface-container-lowest hover:bg-surface-container-low rounded-xl p-3 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] transition-all group cursor-pointer overflow-hidden" data-id="${anime.id}">
            <div class="flex gap-3">
              
              <!-- Thumbnail Cover -->
              <div class="relative w-24 h-36 rounded-lg overflow-hidden shrink-0 border-[1.5px] border-[#18181B] bg-surface-container-high">
                <img class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" src="${anime.coverUrl}" alt="${anime.title}" onerror="this.src='https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&q=80'"/>
                <div class="absolute top-1.5 left-1.5 bg-white/95 border border-[#18181B] px-1.5 py-0.5 rounded text-[10px] font-bold font-mono text-[#18181B] flex items-center gap-0.5">
                  <span>${anime.rating || '8.0'}</span>
                  <span class="material-symbols-outlined text-[10px] text-[#D97706]" style="font-variation-settings: 'FILL' 1;">star</span>
                </div>
              </div>

              <!-- Content & Metadata -->
              <div class="flex flex-col flex-1 min-w-0 justify-between py-0.5">
                <div>
                  <div class="flex items-start justify-between gap-1">
                    <h3 class="font-display font-bold text-base text-[#18181B] truncate leading-tight group-hover:text-[#1D4ED8] transition-colors">${anime.title}</h3>
                    <button class="btn-card-fav p-1 active:scale-125 transition-transform shrink-0" data-id="${anime.id}" type="button" title="Marcar como favorito">
                      <span class="material-symbols-outlined text-[20px] ${anime.favorite ? 'text-[#D97706]' : 'text-outline'}" style="font-variation-settings: 'FILL' ${anime.favorite ? 1 : 0};">star</span>
                    </button>
                  </div>
                  <p class="text-xs text-on-surface-variant truncate">${anime.altTitle || anime.studio || 'Anime'}</p>

                  <div class="flex flex-wrap gap-1 mt-2">
                    <span class="bg-surface-container-low border border-[#18181B]/25 text-[#18181B] px-1.5 py-0.5 rounded text-[10px] font-mono font-medium">${seasons.length} Temp.</span>
                    <span class="bg-surface-container-low border border-[#18181B]/25 text-[#18181B] px-1.5 py-0.5 rounded text-[10px] font-mono font-medium">${moviesCount} Pelis</span>
                    <span class="bg-surface-container-low border border-[#18181B]/25 text-[#18181B] px-1.5 py-0.5 rounded text-[10px] font-mono font-medium">${ovasCount} OVAs</span>
                  </div>
                </div>

                <!-- Bottom Progress Bar & Episode Count -->
                <div class="mt-2.5">
                  <div class="flex items-center justify-between gap-2 mb-1.5">
                    <div class="flex items-center gap-1.5 min-w-0">
                      <span class="material-symbols-outlined text-[14px] text-[#1D4ED8]">play_circle</span>
                      <span class="font-mono text-xs text-[#18181B] font-semibold truncate tabular-nums">T${seasonIndex}: Cap. ${activeSeason.currentEp} / ${activeSeason.totalEps || '?'}</span>
                    </div>
                    <span class="${statusMeta.bg} ${statusMeta.text} px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0">${statusMeta.label}</span>
                  </div>

                  <div class="w-full bg-surface-container-high border border-[#18181B]/20 rounded-full h-1.5 overflow-hidden">
                    <div class="h-full rounded-full transition-all duration-300 ${statusMeta.bar}" style="width: ${progressPercent}%"></div>
                  </div>
                </div>

              </div>

              <!-- Chevron indicator -->
              <div class="flex items-center justify-center pl-1 text-[#434655] group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all">
                <span class="material-symbols-outlined text-[20px]">chevron_right</span>
              </div>

            </div>
          </div>
        `;
      }).join('');
    },

    bindEvents(container) {
      const store = window.AniVault.store;

      // Delegación de clics en las tarjetas para máxima eficiencia
      const cardsContainer = container.querySelector('#library-cards-container');
      if (cardsContainer) {
        cardsContainer.onclick = async (e) => {
          const favBtn = e.target.closest('.btn-card-fav');
          if (favBtn) {
            e.stopPropagation();
            const id = favBtn.getAttribute('data-id');
            const isFav = await store.toggleFavorite(id);
            const icon = favBtn.querySelector('.material-symbols-outlined');
            if (icon) {
              icon.style.fontVariationSettings = isFav ? "'FILL' 1" : "'FILL' 0";
              icon.className = `material-symbols-outlined text-[20px] ${isFav ? 'text-[#D97706]' : 'text-outline'}`;
            }
            window.showToast?.(isFav ? 'Añadido a favoritos ⭐' : 'Retirado de favoritos');
            return;
          }

          const card = e.target.closest('.anime-card');
          if (card) {
            const id = card.getAttribute('data-id');
            window.location.hash = `#/detalle?id=${id}`;
          }
        };
      }

      // Píldoras de estado
      container.querySelectorAll('.filter-pill').forEach(pill => {
        pill.onclick = () => {
          this.currentFilter = pill.getAttribute('data-filter');
          this.render(container);
        };
      });

      // Búsqueda en vivo con debounce
      const searchInput = container.querySelector('#library-search-input');
      if (searchInput) {
        searchInput.oninput = (e) => {
          clearTimeout(this.debounceTimer);
          this.debounceTimer = setTimeout(() => {
            this.currentSearch = e.target.value;
            const filtered = store.getAnimes({
              filter: this.currentFilter,
              search: this.currentSearch,
              sort: this.currentSort,
              genre: this.currentGenre,
              format: this.currentFormat
            });
            if (cardsContainer) {
              cardsContainer.innerHTML = this.renderCardsHtml(filtered);
            }
          }, 150);
        };
      }

      // Botón limpiar búsqueda
      const clearSearchBtn = container.querySelector('#library-clear-search');
      if (clearSearchBtn) {
        clearSearchBtn.onclick = () => {
          this.currentSearch = '';
          this.render(container);
        };
      }

      // Botón de Filtros Avanzados (tune)
      const tuneBtn = container.querySelector('#btn-advanced-filters');
      if (tuneBtn) {
        tuneBtn.onclick = () => {
          window.AniVault.ui.showFilterModal({
            currentSort: this.currentSort,
            currentGenre: this.currentGenre,
            currentFormat: this.currentFormat,
            onApply: (filters) => {
              this.currentSort = filters.sort;
              this.currentGenre = filters.genre;
              this.currentFormat = filters.format;
              this.render(container);
              window.showToast?.('Filtros avanzados aplicados');
            }
          });
        };
      }

      // Quitar filtros avanzados
      const clearAdvBtn = container.querySelector('#btn-clear-advanced-filters');
      if (clearAdvBtn) {
        clearAdvBtn.onclick = () => {
          this.currentGenre = 'all';
          this.currentFormat = 'all';
          this.render(container);
        };
      }

      // Botón forzar sincronización — ahora hace PULL (nube → local)
      const forceSyncBtn = container.querySelector('#btn-force-sync');
      if (forceSyncBtn) {
        forceSyncBtn.onclick = async () => {
          const icon = forceSyncBtn.querySelector('.material-symbols-outlined');
          if (icon) icon.classList.add('animate-spin');
          const res = await store.triggerSync(); // triggerSync ahora hace pull
          if (icon) icon.classList.remove('animate-spin');
          if (res.simulated) {
            window.AniVault.ui.showToast('Modo local: sin conexión a Supabase', 'info');
          } else if (res.success) {
            window.AniVault.ui.showToast('✅ Catálogo actualizado desde Supabase', 'success');
          } else {
            window.AniVault.ui.showToast('Error al sincronizar: ' + (res.message || ''), 'error');
          }
          this.render(container);
        };
      }
    }
  };

  window.AniVault.views.library = libraryView;
})();
