/**
 * AniVault - Detail View (Micro-Reactive Engine)
 * Namespace: window.AniVault.views.detail
 * Ficha cinematográfica completa con Hero banner, Stepper táctil sin recarga de pantalla,
 * matriz de episodios reactiva, gestión de temporadas y películas, y notas con autoguardado.
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  const detailView = {
    currentAnime: null,
    activeSeasonIndex: 0,
    notesDebounceTimer: null,

    render(container, params) {
      const store = window.AniVault.store;
      const id = params ? params.get('id') : null;
      const anime = id ? store.getAnimeById(id) : null;

      if (!anime) {
        container.innerHTML = `
          <div class="flex flex-col items-center justify-center p-12 text-center">
            <span class="material-symbols-outlined text-5xl text-outline mb-3">error_outline</span>
            <h2 class="text-xl font-bold font-display text-on-surface">Anime no encontrado</h2>
            <p class="text-xs text-on-surface-variant max-w-xs mt-1">El título solicitado no existe en tu bóveda de anime.</p>
            <a href="#/biblioteca" class="mt-4 px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold shadow-md">Volver a la biblioteca</a>
          </div>
        `;
        return;
      }

      this.currentAnime = anime;
      const seasons = anime.seasons && anime.seasons.length > 0 
        ? anime.seasons 
        : [{ name: 'Temporada 1', currentEp: 1, totalEps: 12, status: 'airing' }];
      
      this.activeSeasonIndex = Math.min(this.activeSeasonIndex, seasons.length - 1);
      if (this.activeSeasonIndex < 0) this.activeSeasonIndex = 0;

      const activeSeason = seasons[this.activeSeasonIndex];
      const progressPercent = activeSeason.totalEps > 0 
        ? Math.min(100, Math.round(((Number(activeSeason.currentEp) || 0) / activeSeason.totalEps) * 100)) 
        : 0;
      const franchiseStats = this.computeFranchiseStats(anime, seasons);

      container.innerHTML = `
        <div class="flex flex-col w-full pb-16">
          
          <!-- Hero Banner with Washi editorial scrim overlay -->
          <div class="relative w-full -mx-4 md:mx-0 md:rounded-xl overflow-hidden border-b-[1.5px] md:border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
            <div class="w-full h-72 md:h-96 bg-cover bg-center transition-transform duration-700 ease-out scale-105" style="background-image: url('${anime.bannerUrl || anime.coverUrl}');"></div>
            
            <!-- Atmospheric Light Washi Scrim Gradients -->
            <div class="absolute inset-0 bg-gradient-to-t from-[#fbf8fc] via-[#fbf8fc]/75 to-transparent"></div>
            <div class="absolute inset-0 bg-gradient-to-r from-[#fbf8fc]/60 via-transparent to-transparent"></div>

            <!-- Top Action Bar -->
            <div class="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-auto">
              <button onclick="window.history.back()" title="Volver atrás" class="w-10 h-10 rounded-full bg-surface-container-lowest border-[1.5px] border-[#18181B] flex items-center justify-center text-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                <span class="material-symbols-outlined text-[20px]">arrow_back</span>
              </button>

              <div class="flex items-center gap-2">
                <!-- Favorite Toggle -->
                <button id="detail-btn-fav" title="Marcar como favorito" class="w-10 h-10 rounded-full bg-surface-container-lowest border-[1.5px] border-[#18181B] flex items-center justify-center shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                  <span class="material-symbols-outlined text-[20px] ${anime.favorite ? 'text-[#D97706]' : 'text-outline'}" style="font-variation-settings: 'FILL' ${anime.favorite ? 1 : 0};">star</span>
                </button>
                <!-- Share Button -->
                <button id="detail-btn-share" title="Copiar ficha" class="w-10 h-10 rounded-full bg-surface-container-lowest border-[1.5px] border-[#18181B] flex items-center justify-center text-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                  <span class="material-symbols-outlined text-[20px]">share</span>
                </button>
                <!-- Delete Button -->
                <button id="detail-btn-delete" title="Eliminar anime" class="w-10 h-10 rounded-full bg-surface-container-lowest hover:bg-[#ffdad6] border-[1.5px] border-[#18181B] flex items-center justify-center text-[#ba1a1a] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                  <span class="material-symbols-outlined text-[20px]">delete</span>
                </button>
              </div>
            </div>

            <!-- Hero Content Overlay Box -->
            <div class="absolute bottom-0 left-0 right-0 p-4 md:p-6 flex flex-col gap-1">
              <div class="flex items-center gap-2">
                <span class="text-xs font-mono font-bold text-[#18181B] bg-surface-container-lowest border-[1.5px] border-[#18181B] px-2 py-0.5 rounded uppercase tracking-wider">${anime.studio || 'Estudio Oficial'}</span>
                <span class="text-xs text-[#18181B] flex items-center gap-1 font-semibold">
                  <span class="material-symbols-outlined text-[14px] text-[#059669]">verified</span> Canon Oficial
                </span>
              </div>
              
              <h1 class="font-display font-extrabold text-2xl md:text-4xl text-[#18181B] tracking-tight leading-tight">${anime.title}</h1>
              <p class="text-xs md:text-sm text-on-surface-variant flex items-center gap-2">
                <span class="text-[#1D4ED8] font-bold">${anime.altTitle || ''}</span>
                ${anime.genres ? `<span class="text-[#18181B]/40">•</span><span class="truncate font-medium text-[#18181B]/80">${anime.genres}</span>` : ''}
              </p>

              <!-- Rating & Status Strip -->
              <div class="flex items-center justify-between mt-3 bg-surface-container-lowest rounded-xl p-3 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                <div class="flex items-center gap-2.5">
                  <div class="w-9 h-9 rounded-lg bg-[#D97706] border-[1.5px] border-[#18181B] flex items-center justify-center text-white shadow-[1px_1px_0px_#18181B]">
                    <span class="material-symbols-outlined text-[20px]">hotel_class</span>
                  </div>
                  <div class="flex flex-col">
                    <span class="text-[10px] text-on-surface-variant font-semibold uppercase">Mi Puntuación</span>
                    <div class="flex items-center gap-1">
                      <span class="font-display font-bold text-lg text-[#D97706] leading-none tabular-nums" id="score-display">${Number(anime.rating || 8.0).toFixed(1)}</span>
                      <span class="text-xs text-outline">/10</span>
                      <button id="btn-edit-score" class="ml-1 text-[#1D4ED8] hover:opacity-80 p-0.5">
                        <span class="material-symbols-outlined text-[15px]">edit</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div class="h-8 w-[1.5px] bg-[#18181B]/20"></div>

                <!-- Status Selector Dropdown -->
                <div class="relative">
                  <button id="btn-status-dropdown" type="button" class="flex items-center gap-1.5 bg-surface-container-low hover:bg-surface-container px-3 py-1.5 rounded-lg text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all text-xs font-bold">
                    <span id="status-dot-indicator" class="w-2 h-2 rounded-full ${anime.status === 'completed' ? 'bg-[#1D4ED8]' : anime.status === 'planning' ? 'bg-[#D97706]' : anime.status === 'dropped' ? 'bg-[#ba1a1a]' : 'bg-[#059669]'}"></span>
                    <span id="status-label-text">${anime.status === 'completed' ? 'Finalizada' : anime.status === 'planning' ? 'Pendiente' : anime.status === 'dropped' ? 'Dropeada' : 'En Emisión'}</span>
                    <span class="material-symbols-outlined text-[16px] text-[#18181B]">expand_more</span>
                  </button>
                  <!-- Pop-up upwards to avoid clipping inside overflow-hidden banner -->
                  <div id="status-menu" class="hidden absolute right-0 bottom-full mb-2 w-44 bg-white rounded-xl shadow-[3px_3px_0px_#18181B] p-1.5 z-50 border-[1.5px] border-[#18181B] flex-col gap-1">
                    <button type="button" data-status="airing" class="status-option flex items-center justify-between w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-surface-container-low text-[#059669] font-bold transition-colors">
                      <span class="flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-[#059669]"></span> En Emisión
                      </span>
                      <span class="status-check-icon material-symbols-outlined text-[16px] text-[#059669] ${anime.status === 'airing' || !anime.status ? '' : 'hidden'}">check</span>
                    </button>
                    <button type="button" data-status="completed" class="status-option flex items-center justify-between w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-surface-container-low text-[#1D4ED8] font-bold transition-colors">
                      <span class="flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-[#1D4ED8]"></span> Finalizada
                      </span>
                      <span class="status-check-icon material-symbols-outlined text-[16px] text-[#1D4ED8] ${anime.status === 'completed' ? '' : 'hidden'}">check</span>
                    </button>
                    <button type="button" data-status="planning" class="status-option flex items-center justify-between w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-surface-container-low text-[#D97706] font-bold transition-colors">
                      <span class="flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-[#D97706]"></span> Pendiente
                      </span>
                      <span class="status-check-icon material-symbols-outlined text-[16px] text-[#D97706] ${anime.status === 'planning' ? '' : 'hidden'}">check</span>
                    </button>
                    <button type="button" data-status="dropped" class="status-option flex items-center justify-between w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-surface-container-low text-[#ba1a1a] font-bold transition-colors">
                      <span class="flex items-center gap-2">
                        <span class="w-2 h-2 rounded-full bg-[#ba1a1a]"></span> Dropeada
                      </span>
                      <span class="status-check-icon material-symbols-outlined text-[16px] text-[#ba1a1a] ${anime.status === 'dropped' ? '' : 'hidden'}">check</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>

          <!-- Franchise Progress Bento Card -->
          <div class="bg-white rounded-2xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-3 mt-4">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2">
                <span class="material-symbols-outlined text-[#1D4ED8] text-[20px]">monitoring</span>
                <h2 class="font-display font-bold text-base text-[#18181B]">Progreso de la Franquicia</h2>
              </div>
              <span id="franchise-percent-pill" class="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] border border-[#059669]/30 text-[#059669] text-[11px] font-mono font-bold">${franchiseStats.globalPercent}% Global</span>
            </div>

            <div class="w-full h-2 rounded-full bg-surface-container-low border border-[#18181B] overflow-hidden">
              <div id="franchise-progress-bar" class="h-full bg-[#059669] transition-all duration-300 rounded-full" style="width: ${franchiseStats.globalPercent}%"></div>
            </div>

            <div class="grid grid-cols-4 gap-2 text-center">
              <div class="bg-surface-container-low rounded-xl py-2 px-1 border-[1.5px] border-[#18181B]">
                <span id="franchise-seasons-count" class="block font-display font-extrabold text-base text-[#18181B] leading-tight tabular-nums">${franchiseStats.seasonsCount}</span>
                <span class="text-[10px] text-on-surface-variant font-semibold">Temporadas</span>
              </div>
              <div class="bg-surface-container-low rounded-xl py-2 px-1 border-[1.5px] border-[#18181B]">
                <span id="franchise-movies-count" class="block font-display font-extrabold text-base text-[#18181B] leading-tight tabular-nums">${franchiseStats.moviesCount}</span>
                <span class="text-[10px] text-on-surface-variant font-semibold">${franchiseStats.moviesCount === 1 ? 'Película' : 'Películas'}</span>
              </div>
              <div class="bg-surface-container-low rounded-xl py-2 px-1 border-[1.5px] border-[#18181B]">
                <span id="franchise-ovas-count" class="block font-display font-extrabold text-base text-[#18181B] leading-tight tabular-nums">${franchiseStats.ovasCount}</span>
                <span class="text-[10px] text-on-surface-variant font-semibold">OVAs</span>
              </div>
              <div class="bg-surface-container-low rounded-xl py-2 px-1 border-[1.5px] border-[#18181B]">
                <span id="franchise-ep-counter" class="block font-display font-extrabold text-base text-[#059669] leading-tight tabular-nums">${franchiseStats.watchedEps}<span class="text-[11px] text-on-surface-variant font-semibold">/${franchiseStats.totalEps}</span></span>
                <span class="text-[10px] text-on-surface-variant font-semibold">Episodios</span>
              </div>
            </div>
          </div>

          <!-- Seasons Tabs & Episode Tracker Section -->
          <div class="flex flex-col gap-3 mt-4">
            <div class="flex items-center justify-between">
              <h2 class="font-display font-bold text-lg text-[#18181B] flex items-center gap-2">
                <span class="material-symbols-outlined text-[#1D4ED8] text-[22px]">video_library</span>
                Temporadas
              </h2>
              <span class="text-xs text-on-surface-variant font-mono font-bold">Total: ${seasons.length} ${seasons.length === 1 ? 'creada' : 'creadas'}</span>
            </div>
            
            <!-- Season Navigation Tabs Bar -->
            <div id="season-tabs-bar" class="flex items-center gap-2 bg-surface-container-low p-1.5 rounded-xl border-[1.5px] border-[#18181B] overflow-x-auto no-scrollbar">
              ${seasons.map((s, idx) => `
                <button data-season-idx="${idx}" class="season-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 shrink-0 ${idx === this.activeSeasonIndex ? 'bg-surface-container-lowest text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]' : 'text-on-surface-variant hover:text-[#18181B] border-[1.5px] border-transparent'}">
                  <span class="season-dot w-1.5 h-1.5 rounded-full bg-[#059669]"></span>
                  <span class="season-name-label">${s.name}</span>
                  <span class="season-ep-counter text-[10px] text-[#059669] font-bold tabular-nums">(${s.currentEp}/${s.totalEps || '?'})</span>
                </button>
              `).join('')}
            </div>

            <!-- Active Season Controller (Micro-Reactive Core) -->
            <div class="bg-surface-container-lowest rounded-xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex flex-col gap-4">
              <div class="flex items-start justify-between gap-2">
                <div class="flex flex-col">
                  <span class="text-[10px] text-[#1D4ED8] font-bold uppercase tracking-wider">Temporada Seleccionada</span>
                  <h3 id="active-season-title" class="font-display font-bold text-base text-[#18181B]">${activeSeason.name}</h3>
                </div>
                <div id="season-status-chip" class="flex items-center gap-1.5 bg-[#059669]/10 border-[1.5px] border-[#059669] px-2.5 py-1 rounded-full text-[#059669] text-xs font-bold">
                  <span class="w-2 h-2 rounded-full bg-[#059669] ${activeSeason.status === 'completed' ? '' : 'animate-ping'}"></span>
                  <span id="season-status-chip-text">${activeSeason.status === 'completed' ? 'Completada' : 'En Curso'}</span>
                </div>
              </div>

              <!-- Large Stepper Controller -->
              <div class="bg-surface-container-low rounded-xl p-3 flex items-center justify-between gap-3 border-[1.5px] border-[#18181B]">
                <div class="flex flex-col pl-2">
                  <span class="text-xs text-on-surface-variant font-medium">Progreso del arco</span>
                  <div class="flex items-baseline gap-1.5 mt-0.5">
                    <span class="text-xs text-outline font-semibold">Capítulo</span>
                    <span class="font-display font-extrabold text-2xl text-[#1D4ED8] tabular-nums" id="stepper-current-ep">${activeSeason.currentEp}</span>
                    <span class="text-xs text-outline font-semibold" id="stepper-total-ep">de ${activeSeason.totalEps || '?'}</span>
                  </div>
                </div>

                <div class="flex items-center gap-2">
                  <button id="btn-step-dec" aria-label="Decrementar episodio" class="w-11 h-11 rounded-lg bg-white hover:bg-surface-container text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center justify-center transition-all">
                    <span class="material-symbols-outlined text-[22px]">remove</span>
                  </button>
                  <button id="btn-step-inc" aria-label="Incrementar episodio" class="w-11 h-11 rounded-lg bg-[#1D4ED8] hover:bg-[#1e40af] text-white border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none flex items-center justify-center transition-all">
                    <span class="material-symbols-outlined text-[22px]">add</span>
                  </button>
                </div>
              </div>

              <!-- Progress Meter Bar -->
              <div class="flex flex-col gap-1.5">
                <div class="flex justify-between text-xs">
                  <span id="season-ep-summary-text" class="text-on-surface-variant font-medium">Capítulo ${activeSeason.currentEp} de ${activeSeason.totalEps || '?'} emitidos</span>
                  <span class="text-[#059669] font-bold font-mono tabular-nums" id="season-percent-label">${progressPercent}% completado</span>
                </div>
                <div class="w-full h-2 rounded-full bg-surface-container-low border border-[#18181B] overflow-hidden">
                  <div id="season-progress-bar" class="h-full bg-[#059669] transition-all duration-300 rounded-full" style="width: ${progressPercent}%"></div>
                </div>
              </div>

              <!-- Episode Quick Matrix Chips Container -->
              <div class="flex flex-col gap-2 pt-1">
                <div class="flex items-center justify-between">
                  <span class="text-xs text-on-surface-variant uppercase font-bold tracking-wider">Acceso Directo a Capítulos</span>
                  <span class="text-[11px] font-mono text-[#1D4ED8] font-bold flex items-center gap-1">
                    <span class="material-symbols-outlined text-[13px]">bolt</span> Autoguardado Instantáneo
                  </span>
                </div>
                <div class="grid grid-cols-6 sm:grid-cols-12 gap-1.5" id="episode-chips-container">
                  ${this.renderEpisodeChips(activeSeason)}
                </div>
              </div>

            </div>

            <!-- Add New Season Button placed below episodes -->
            <button id="btn-add-season" type="button" class="w-full py-2.5 rounded-xl bg-white hover:bg-surface-container-low text-[#1D4ED8] text-xs font-bold flex items-center justify-center gap-2 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">
              <span class="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Añadir Nueva Temporada</span>
            </button>
          </div>

          <!-- Movies & OVAs Linked Section -->
          <div class="flex flex-col gap-3 mt-4">
            <div class="flex items-center justify-between">
              <h2 class="font-display font-bold text-lg text-[#18181B] flex items-center gap-2">
                <span class="material-symbols-outlined text-[#1D4ED8] text-[22px]">movie</span>
                Películas y Especiales
              </h2>
              <span id="movies-counter-label" class="text-xs text-on-surface-variant font-mono font-bold">${(anime.movies || []).length} vinculadas</span>
            </div>

            <div id="movies-list-container" class="flex flex-col gap-2">
              ${this.renderMoviesList(anime.movies)}
            </div>

            <button id="btn-add-movie-prompt" class="w-full py-2.5 rounded-xl bg-white hover:bg-surface-container-low text-[#1D4ED8] text-xs font-bold flex items-center justify-center gap-2 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none">
              <span class="material-symbols-outlined text-[18px]">add</span>
              <span>Vincular Película u OVA</span>
            </button>
          </div>

          <!-- Personal Notes Section with Micro-Autosave -->
          <div class="bg-white rounded-xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex flex-col gap-2.5 mt-4">
            <div class="flex items-center justify-between">
              <span class="font-display font-bold text-sm text-[#18181B] flex items-center gap-2">
                <span class="material-symbols-outlined text-[#1D4ED8] text-[18px]">sticky_note_2</span>
                Notas Personales y Teorías
              </span>
              <span id="notes-status" class="text-[11px] font-mono font-bold text-[#059669]">Guardado</span>
            </div>
            <textarea id="notes-textarea" rows="3" class="w-full bg-surface-container-low rounded-lg p-3 text-xs md:text-sm text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none focus:bg-white resize-none transition-all" placeholder="Escribe observaciones, fechas de estreno o enlaces...">${anime.notes || ''}</textarea>
          </div>

        </div>
      `;

      this.bindEvents(container);
    },

    renderEpisodeChips(season) {
      const total = Number(season.totalEps) || 12;
      const current = Number(season.currentEp) || 1;
      let html = '';
      for (let i = 1; i <= total; i++) {
        const isDone = i <= current;
        const isCurrent = i === current;
        const pad = i < 10 ? '0' + i : i;
        html += `
          <button data-ep="${i}" class="chip-ep flex flex-col items-center justify-center py-2 rounded-lg text-xs font-mono font-bold transition-all active:translate-x-[1px] active:translate-y-[1px] active:shadow-none border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] ${
            isCurrent 
              ? 'bg-[#1D4ED8] text-white' 
              : isDone 
                ? 'bg-[#059669]/15 text-[#059669]' 
                : 'bg-white text-on-surface-variant hover:text-[#18181B]'
          }">
            <span class="text-[11px]">E${pad}</span>
          </button>
        `;
      }
      return html;
    },

    renderMoviesList(movies) {
      if (!movies || movies.length === 0) {
        return `
          <div class="p-4 rounded-xl bg-surface-container-low border-[1.5px] border-dashed border-[#18181B]/30 text-center text-xs text-on-surface-variant">
            No hay películas u OVAs vinculadas a este anime todavía.
          </div>
        `;
      }
      return movies.map((m, mIdx) => {
        const isOva = m.type === 'ova';
        return `
        <div class="bg-white rounded-xl p-3 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-12 h-14 rounded-lg bg-surface-container-low flex flex-col items-center justify-center ${isOva ? 'text-[#1D4ED8]' : 'text-[#059669]'} shrink-0 border-[1.5px] border-[#18181B]">
              <span class="material-symbols-outlined text-[20px]">${isOva ? 'video_library' : 'theaters'}</span>
              <span class="text-[9px] font-bold font-mono uppercase mt-0.5">${m.duration || (isOva ? 'OVA' : 'FILM')}</span>
            </div>
            <div class="flex flex-col min-w-0">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase shrink-0 border ${isOva ? 'bg-[#1D4ED8]/10 text-[#1D4ED8] border-[#1D4ED8]/30' : 'bg-[#059669]/10 text-[#059669] border-[#059669]/30'}">${isOva ? 'OVA' : 'Película'}</span>
                <h4 class="font-display font-bold text-sm text-[#18181B] truncate">${m.title}</h4>
              </div>
              <p class="text-xs text-on-surface-variant truncate">${m.synopsis || (isOva ? 'OVA / Especial vinculado' : 'Película oficial vinculada')}</p>
            </div>
          </div>
          <button data-movie-idx="${mIdx}" class="btn-toggle-movie px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none ${m.completed ? 'bg-[#059669] text-white' : 'bg-surface-container-low text-[#18181B]'}">
            <span class="material-symbols-outlined text-[14px]">${m.completed ? 'check_circle' : 'schedule'}</span>
            <span>${m.completed ? 'Visto' : 'Pendiente'}</span>
          </button>
        </div>
      `;
      }).join('');
    },

    computeFranchiseStats(anime, seasonsList = null) {
      const seasons = seasonsList || (anime.seasons && anime.seasons.length > 0
        ? anime.seasons
        : [{ name: 'Temporada 1', currentEp: 1, totalEps: 12, status: 'airing' }]);
      const extras = anime.movies || [];
      const moviesCount = extras.filter(m => (m.type || 'movie') === 'movie').length;
      const ovasCount = extras.filter(m => m.type === 'ova').length;
      const watchedEps = seasons.reduce((acc, s) => acc + (Number(s.currentEp) || 0), 0);
      const totalEps = seasons.reduce((acc, s) => acc + (Number(s.totalEps) || 0), 0);
      const completedExtras = extras.filter(m => Boolean(m.completed)).length;
      const totalUnits = totalEps + extras.length;
      const doneUnits = Math.min(totalEps, watchedEps) + completedExtras;
      const globalPercent = totalUnits > 0 ? Math.min(100, Math.round((doneUnits / totalUnits) * 100)) : 0;
      return {
        seasonsCount: seasons.length,
        moviesCount,
        ovasCount,
        watchedEps,
        totalEps,
        globalPercent
      };
    },

    updateFranchiseProgressDOM(anime) {
      if (!anime) return;
      const stats = this.computeFranchiseStats(anime);
      const pill = document.getElementById('franchise-percent-pill');
      const bar = document.getElementById('franchise-progress-bar');
      const epCounter = document.getElementById('franchise-ep-counter');
      const seasonsEl = document.getElementById('franchise-seasons-count');
      const moviesEl = document.getElementById('franchise-movies-count');
      const ovasEl = document.getElementById('franchise-ovas-count');

      if (pill) pill.textContent = `${stats.globalPercent}% Global`;
      if (bar) bar.style.width = `${stats.globalPercent}%`;
      if (epCounter) epCounter.innerHTML = `${stats.watchedEps}<span class="text-[11px] text-on-surface-variant font-semibold">/${stats.totalEps}</span>`;
      if (seasonsEl) seasonsEl.textContent = stats.seasonsCount;
      if (moviesEl) moviesEl.textContent = stats.moviesCount;
      if (ovasEl) ovasEl.textContent = stats.ovasCount;
    },

    // Micro-parche del DOM sin reconstruir la vista
    patchEpisodeDOM(patchData) {
      const epEl = document.getElementById('stepper-current-ep');
      const percentEl = document.getElementById('season-percent-label');
      const barEl = document.getElementById('season-progress-bar');
      const summaryEl = document.getElementById('season-ep-summary-text');
      const chipsContainer = document.getElementById('episode-chips-container');

      if (epEl) epEl.textContent = patchData.currentEp;
      if (percentEl) percentEl.textContent = `${patchData.percent}% completado`;
      if (barEl) barEl.style.width = `${patchData.percent}%`;
      if (summaryEl) summaryEl.textContent = `Capítulo ${patchData.currentEp} de ${patchData.totalEps} emitidos`;

      if (chipsContainer) {
        chipsContainer.innerHTML = this.renderEpisodeChips(patchData.season);
        this.bindChipClicks();
      }

      // Actualizar contador en la pestaña activa
      const activeTab = document.querySelector(`.season-tab-btn[data-season-idx="${patchData.seasonIndex}"]`);
      if (activeTab) {
        const counterEl = activeTab.querySelector('.season-ep-counter');
        if (counterEl) counterEl.textContent = `(${patchData.currentEp}/${patchData.totalEps})`;
        const dot = activeTab.querySelector('.season-dot');
        if (dot) {
          dot.className = `season-dot w-1.5 h-1.5 rounded-full ${patchData.season.status === 'completed' ? 'bg-tertiary' : 'bg-secondary'}`;
        }
      }

      if (patchData.anime) {
        this.currentAnime = patchData.anime;
      }
      this.updateFranchiseProgressDOM(this.currentAnime);
    },

    bindChipClicks() {
      const store = window.AniVault.store;
      const anime = this.currentAnime;
      if (!anime) return;

      document.querySelectorAll('.chip-ep').forEach(chip => {
        chip.onclick = async () => {
          const ep = Number(chip.getAttribute('data-ep'));
          const patchData = await store.setEpisode(anime.id, this.activeSeasonIndex, ep);
          if (patchData) {
            this.patchEpisodeDOM(patchData);
            window.AniVault.ui.showToast(`Fijado en capítulo ${ep}`, 'info', 1500);
          }
        };
      });
    },

    bindEvents(container) {
      const store = window.AniVault.store;
      const anime = this.currentAnime;
      if (!anime) return;

      // 1. Favorito
      const favBtn = container.querySelector('#detail-btn-fav');
      if (favBtn) {
        favBtn.onclick = async () => {
          const isFav = await store.toggleFavorite(anime.id);
          anime.favorite = isFav;
          const icon = favBtn.querySelector('.material-symbols-outlined');
          if (icon) {
            icon.style.fontVariationSettings = isFav ? "'FILL' 1" : "'FILL' 0";
            icon.className = `material-symbols-outlined text-[20px] ${isFav ? 'text-[#D97706]' : 'text-outline'}`;
          }
          window.AniVault.ui.showToast(isFav ? 'Añadido a favoritos ⭐' : 'Retirado de favoritos', 'star');
        };
      }

      // 2. Compartir
      const shareBtn = container.querySelector('#detail-btn-share');
      if (shareBtn) {
        shareBtn.onclick = () => {
          const text = `${anime.title} - ${anime.altTitle || ''} (Viendo en AniVault)`;
          navigator.clipboard?.writeText?.(text);
          window.AniVault.ui.showToast('¡Ficha copiada al portapapeles!', 'info');
        };
      }

      // 3. Eliminar anime
      const deleteBtn = container.querySelector('#detail-btn-delete');
      if (deleteBtn) {
        deleteBtn.onclick = () => {
          window.AniVault.ui.showModal({
            title: '¿Eliminar de tu Bóveda?',
            message: `¿Estás seguro de que quieres eliminar "${anime.title}"? Esta acción retirará el anime de tu biblioteca.`,
            confirmText: 'Sí, eliminar',
            confirmClass: 'bg-red-500 text-white',
            onConfirm: async () => {
              await store.deleteAnime(anime.id);
              window.AniVault.ui.showToast('Anime eliminado de la biblioteca', 'info');
              window.location.hash = '#/biblioteca';
            }
          });
        };
      }

      // 4. Stepper Episodio (+) y (-) con micro-reactividad DOM
      const incBtn = container.querySelector('#btn-step-inc');
      if (incBtn) {
        incBtn.onclick = async () => {
          const patchData = await store.updateEpisode(anime.id, this.activeSeasonIndex, 1);
          if (patchData) {
            this.patchEpisodeDOM(patchData);
            window.AniVault.ui.showToast('Capítulo incrementado (+1)', 'info', 1200);
          }
        };
      }

      const decBtn = container.querySelector('#btn-step-dec');
      if (decBtn) {
        decBtn.onclick = async () => {
          const patchData = await store.updateEpisode(anime.id, this.activeSeasonIndex, -1);
          if (patchData) {
            this.patchEpisodeDOM(patchData);
          }
        };
      }

      // 5. Clics en los chips de episodios
      this.bindChipClicks();

      // 6. Pestañas de temporadas
      container.querySelectorAll('.season-tab-btn').forEach(tab => {
        tab.onclick = () => {
          this.activeSeasonIndex = Number(tab.getAttribute('data-season-idx'));
          const seasons = anime.seasons || [];
          const season = seasons[this.activeSeasonIndex];
          if (!season) return;

          // Actualizar títulos y estado de la temporada activa en el DOM
          document.querySelectorAll('.season-tab-btn').forEach(t => {
            t.className = 'season-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 shrink-0 text-on-surface-variant hover:text-[#18181B] border-[1.5px] border-transparent';
          });
          tab.className = 'season-tab-btn flex-1 py-2 px-3 rounded-lg text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 shrink-0 bg-surface-container-lowest text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]';

          const titleEl = document.getElementById('active-season-title');
          if (titleEl) titleEl.textContent = season.name;

          const chipText = document.getElementById('season-status-chip-text');
          if (chipText) chipText.textContent = season.status === 'completed' ? 'Completada' : 'En Curso';

          const percent = season.totalEps ? Math.min(100, Math.round(((Number(season.currentEp) || 0) / season.totalEps) * 100)) : 0;
          this.patchEpisodeDOM({
            season,
            seasonIndex: this.activeSeasonIndex,
            currentEp: season.currentEp,
            totalEps: season.totalEps || 12,
            percent
          });
        };
      });

      // 7. Añadir nueva temporada
      const addSeasonBtn = container.querySelector('#btn-add-season');
      if (addSeasonBtn) {
        addSeasonBtn.onclick = () => {
          const nextNum = (anime.seasons ? anime.seasons.length : 1) + 1;
          window.AniVault.ui.showModal({
            title: `Añadir Temporada ${nextNum}`,
            inputs: [
              { id: 'modal-season-name', label: 'Nombre de la temporada', value: `Temporada ${nextNum}` },
              { id: 'modal-season-total', label: 'Número total de capítulos', type: 'number', value: 12 }
            ],
            confirmText: 'Añadir Temporada',
            onConfirm: async (data) => {
              const updated = await store.addSeason(anime.id, {
                name: data['modal-season-name'] || `Temporada ${nextNum}`,
                totalEps: Number(data['modal-season-total']) || 12
              });
              if (updated) {
                this.currentAnime = updated;
                this.activeSeasonIndex = updated.seasons.length - 1;
                this.render(container, new URLSearchParams(`id=${anime.id}`));
                window.AniVault.ui.showToast('Nueva temporada añadida con éxito', 'success');
              }
            }
          });
        };
      }

      // 8. Películas: alternar estado
      const bindMovieToggles = () => {
        container.querySelectorAll('.btn-toggle-movie').forEach(btn => {
          btn.onclick = async () => {
            const mIdx = Number(btn.getAttribute('data-movie-idx'));
            const updated = await store.toggleMovieStatus(anime.id, mIdx);
            if (updated) {
              this.currentAnime = updated;
              const moviesList = container.querySelector('#movies-list-container');
              if (moviesList) {
                moviesList.innerHTML = this.renderMoviesList(updated.movies);
                bindMovieToggles();
              }
              this.updateFranchiseProgressDOM(updated);
            }
          };
        });
      };
      bindMovieToggles();

      // 9. Vincular película u OVA modal
      const addMovieBtn = container.querySelector('#btn-add-movie-prompt');
      if (addMovieBtn) {
        addMovieBtn.onclick = () => {
          window.AniVault.ui.showModal({
            title: 'Vincular Película u OVA',
            inputs: [
              {
                id: 'movie-type-val',
                label: 'Tipo',
                type: 'select',
                value: 'movie',
                options: [
                  { value: 'movie', label: 'Película' },
                  { value: 'ova', label: 'OVA / Especial' }
                ]
              },
              { id: 'movie-title-val', label: 'Título de la película o especial', placeholder: 'Ej. Mugen Train' },
              { id: 'movie-dur-val', label: 'Duración (opcional)', placeholder: 'Ej. 1h 55m / 24m' },
              { id: 'movie-syn-val', label: 'Sinopsis o descripción breve', placeholder: 'Ej. Continuación directa de T1' }
            ],
            confirmText: 'Vincular',
            onConfirm: async (data) => {
              if (!data['movie-title-val']) return;
              const selectedType = data['movie-type-val'] === 'ova' ? 'ova' : 'movie';
              const updated = await store.addMovie(anime.id, {
                type: selectedType,
                title: data['movie-title-val'].trim(),
                duration: data['movie-dur-val'] ? data['movie-dur-val'].trim() : (selectedType === 'ova' ? '24m' : '1h 30m'),
                synopsis: data['movie-syn-val'] ? data['movie-syn-val'].trim() : '',
                completed: false
              });
              if (updated) {
                this.currentAnime = updated;
                const moviesList = container.querySelector('#movies-list-container');
                const counter = container.querySelector('#movies-counter-label');
                if (moviesList) {
                  moviesList.innerHTML = this.renderMoviesList(updated.movies);
                  bindMovieToggles();
                }
                if (counter) counter.textContent = `${(updated.movies || []).length} vinculadas`;
                this.updateFranchiseProgressDOM(updated);
                window.AniVault.ui.showToast(selectedType === 'ova' ? 'OVA vinculada correctamente' : 'Película vinculada correctamente', 'success');
              }
            }
          });
        };
      }

      // 10. Notas personales: autoguardado debounced
      const notesTextarea = container.querySelector('#notes-textarea');
      const notesStatus = container.querySelector('#notes-status');
      if (notesTextarea) {
        notesTextarea.oninput = () => {
          if (notesStatus) notesStatus.textContent = 'Guardando...';
          clearTimeout(this.notesDebounceTimer);
          this.notesDebounceTimer = setTimeout(async () => {
            await store.updateAnime(anime.id, { notes: notesTextarea.value });
            if (notesStatus) notesStatus.textContent = 'Guardado';
          }, 500);
        };
      }

      // 11. Editor de Puntuación
      const editScoreBtn = container.querySelector('#btn-edit-score');
      if (editScoreBtn) {
        editScoreBtn.onclick = () => {
          window.AniVault.ui.showModal({
            title: 'Editar Mi Puntuación',
            inputs: [
              { id: 'score-num-val', label: 'Puntuación personal (de 1.0 a 10.0)', type: 'number', step: '0.1', min: '1', max: '10', value: anime.rating || 8.5 }
            ],
            confirmText: 'Guardar Nota',
            onConfirm: async (data) => {
              const val = parseFloat(data['score-num-val']);
              if (!isNaN(val)) {
                await store.updateAnime(anime.id, { rating: val });
                anime.rating = val;
                const scoreDisplay = document.getElementById('score-display');
                if (scoreDisplay) scoreDisplay.textContent = val.toFixed(1);
                window.AniVault.ui.showToast(`Puntuación actualizada a ${val.toFixed(1)} ★`, 'star');
              }
            }
          });
        };
      }

      // 12. Desplegable de Estado
      const statusBtn = container.querySelector('#btn-status-dropdown');
      const statusMenu = container.querySelector('#status-menu');
      if (statusBtn && statusMenu) {
        statusBtn.onclick = (e) => {
          e.stopPropagation();
          const isHidden = statusMenu.classList.contains('hidden');
          if (isHidden) {
            statusMenu.classList.remove('hidden');
            statusMenu.classList.add('flex');
          } else {
            statusMenu.classList.add('hidden');
            statusMenu.classList.remove('flex');
          }
        };

        const closeStatusMenu = (e) => {
          if (!statusMenu.contains(e.target) && e.target !== statusBtn && !statusBtn.contains(e.target)) {
            statusMenu.classList.add('hidden');
            statusMenu.classList.remove('flex');
          }
        };
        document.addEventListener('click', closeStatusMenu);

        const statusNames = { 'airing': 'En Emisión', 'completed': 'Finalizada', 'planning': 'Pendiente', 'dropped': 'Dropeada' };
        const statusColors = { 'airing': 'bg-[#059669]', 'completed': 'bg-[#1D4ED8]', 'planning': 'bg-[#D97706]', 'dropped': 'bg-[#ba1a1a]' };

        container.querySelectorAll('.status-option').forEach(opt => {
          opt.onclick = async (e) => {
            e.stopPropagation();
            const newStatus = opt.getAttribute('data-status');
            await store.updateAnime(anime.id, { status: newStatus });
            anime.status = newStatus;

            const labelEl = document.getElementById('status-label-text');
            const dotEl = document.getElementById('status-dot-indicator');

            if (labelEl) labelEl.textContent = statusNames[newStatus] || newStatus;
            if (dotEl) dotEl.className = `w-2 h-2 rounded-full ${statusColors[newStatus] || 'bg-secondary'}`;

            // Actualizar marcas de verificación (checkmarks) dentro del menú
            container.querySelectorAll('.status-option').forEach(o => {
              const checkIcon = o.querySelector('.status-check-icon');
              const oStatus = o.getAttribute('data-status');
              if (checkIcon) {
                if (oStatus === newStatus) {
                  checkIcon.classList.remove('hidden');
                } else {
                  checkIcon.classList.add('hidden');
                }
              }
            });

            statusMenu.classList.add('hidden');
            statusMenu.classList.remove('flex');
            window.AniVault.ui.showToast(`Estado cambiado a ${statusNames[newStatus]}`, 'info');
          };
        });
      }
    }
  };

  window.AniVault.views.detail = detailView;
})();
