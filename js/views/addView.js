/**
 * AniVault - Add Anime / Movie View
 * Namespace: window.AniVault.views.add
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  const addView = {
    previewUrl: '',
    selectedStatus: 'airing',
    entryType: 'series', // 'series' | 'movie'
    draftSeasons: [],
    draftExtras: [],

    render(container) {
      this.previewUrl = '';
      this.selectedStatus = 'airing';
      this.entryType = 'series';
      this.draftSeasons = [
        { name: 'Temporada 1', currentEp: 0, totalEps: 12, status: 'airing' }
      ];
      this.draftExtras = [];

      container.innerHTML = `
        <div class="flex flex-col w-full pb-16 max-w-2xl mx-auto">
          
          <!-- Header bar -->
          <div class="py-3 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              <button onclick="window.history.back()" title="Cancelar" class="w-9 h-9 rounded-full bg-white hover:bg-surface-container-low flex items-center justify-center text-[#18181B] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                <span class="material-symbols-outlined text-[18px]">close</span>
              </button>
              <div>
                <span class="text-[10px] text-[#1D4ED8] uppercase font-bold tracking-wider block">Nueva Entrada</span>
                <h2 class="font-display font-extrabold text-xl text-[#18181B]">Añadir a la Bóveda</h2>
              </div>
            </div>

            <button id="btn-save-anime-top" class="px-4 py-2 rounded-full bg-[#1D4ED8] hover:bg-[#0037b0] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-1.5" type="button">
              <span class="material-symbols-outlined text-[16px]">done</span>
              <span>Añadir</span>
            </button>
          </div>

          <form id="form-add-anime" class="flex flex-col gap-4 mt-2" onsubmit="event.preventDefault();">

            <!-- Tipo de Entrada: Anime (Serie) vs Película -->
            <div class="bg-white p-3.5 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-2">
              <span class="text-xs font-bold text-[#18181B]">¿Qué deseas añadir?</span>
              <div class="grid grid-cols-2 gap-2">
                <button type="button" data-entry-type="series" class="entry-type-btn py-2 px-3 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center gap-1.5 transition-all">
                  <span class="material-symbols-outlined text-[17px]">tv</span>
                  <span>Anime (Serie)</span>
                </button>
                <button type="button" data-entry-type="movie" class="entry-type-btn py-2 px-3 rounded-xl bg-surface-container-low text-[#18181B] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center gap-1.5 transition-all">
                  <span class="material-symbols-outlined text-[17px]">movie</span>
                  <span>Película</span>
                </button>
              </div>
            </div>
            
            <!-- Bento Grid: Cover Uploader & Basic Metadata -->
            <div class="grid grid-cols-12 gap-3 items-start">
              
              <!-- Cover Art Frame (Aspect ~2:3) -->
              <div class="col-span-12 sm:col-span-5 relative group">
                <div id="cover-drop-zone" class="relative w-full aspect-[2/3] rounded-2xl overflow-hidden bg-white flex flex-col items-center justify-center border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] hover:bg-surface-container-low cursor-pointer transition-all">
                  
                  <div id="cover-placeholder" class="flex flex-col items-center justify-center p-3 text-center gap-1.5">
                    <div class="w-12 h-12 rounded-2xl bg-[#EFF6FF] border-[1.5px] border-[#18181B] flex items-center justify-center text-[#1D4ED8] shadow-[2px_2px_0px_#18181B]">
                      <span class="material-symbols-outlined text-[26px]">add_photo_alternate</span>
                    </div>
                    <p class="text-xs font-bold text-[#18181B]">Subir Carátula</p>
                    <span class="font-mono text-[10px] text-on-surface-variant">2:3 Vertical</span>
                  </div>

                  <img id="cover-preview-img" class="absolute inset-0 w-full h-full object-cover hidden" alt="Vista previa carátula"/>
                  <input type="file" id="cover-file-input" accept="image/*" class="hidden"/>
                </div>

                <button id="btn-paste-cover-url" class="w-full mt-2 py-1 text-center text-xs font-bold text-[#1D4ED8] hover:underline flex items-center justify-center gap-1" type="button">
                  <span class="material-symbols-outlined text-[14px]">link</span> Pegar URL
                </button>
              </div>

              <!-- Primary Metadata Inputs -->
              <div class="col-span-12 sm:col-span-7 flex flex-col gap-2.5">
                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase tracking-wider mb-1" for="input-title">TÍTULO PRINCIPAL *</label>
                  <input id="input-title" required class="w-full bg-white px-3 py-2.5 rounded-xl text-sm text-[#18181B] font-semibold placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. Solo Leveling, Your Name..." type="text"/>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase tracking-wider mb-1" for="input-alt-title">TÍTULO JAPONÉS / ROMAJI</label>
                  <input id="input-alt-title" class="w-full bg-white px-3 py-2 rounded-xl text-xs font-medium text-[#18181B] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. 俺だけレベルアップな件 / Kimi no Na wa" type="text"/>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase tracking-wider mb-1" for="input-studio">ESTUDIO DE ANIMACIÓN</label>
                  <input id="input-studio" class="w-full bg-white px-3 py-2 rounded-xl text-xs font-medium text-[#18181B] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. MAPPA, CoMix Wave, A-1 Pictures..." type="text"/>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase tracking-wider mb-1" for="input-genres">GÉNEROS / ETIQUETAS</label>
                  <input id="input-genres" class="w-full bg-white px-3 py-2 rounded-xl text-xs font-medium text-[#18181B] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. Acción • Fantasía Oscura • Shonen" type="text"/>
                </div>
              </div>

            </div>

            <!-- General Status Selector -->
            <div class="bg-white p-4 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-2.5">
              <div class="flex items-center justify-between">
                <span class="text-xs font-bold text-[#18181B]">Estado General</span>
                <span class="text-[11px] text-on-surface-variant font-medium">Visibilidad de catálogo</span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-2" id="status-selection-group">
                <button type="button" data-status="airing" class="status-btn-choice py-2 px-2 rounded-xl bg-[#1D4ED8] text-white flex flex-col items-center justify-center gap-1 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <span class="w-2 h-2 rounded-full bg-[#34D399]"></span>
                  <span class="text-xs font-bold">En emisión</span>
                </button>
                <button type="button" data-status="completed" class="status-btn-choice py-2 px-2 rounded-xl bg-surface-container-low text-[#18181B] flex flex-col items-center justify-center gap-1 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <span class="w-2 h-2 rounded-full bg-[#059669]"></span>
                  <span class="text-xs font-bold">Finalizada</span>
                </button>
                <button type="button" data-status="planning" class="status-btn-choice py-2 px-2 rounded-xl bg-surface-container-low text-[#18181B] flex flex-col items-center justify-center gap-1 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <span class="w-2 h-2 rounded-full bg-[#F59E0B]"></span>
                  <span class="text-xs font-bold">Pendiente</span>
                </button>
                <button type="button" data-status="dropped" class="status-btn-choice py-2 px-2 rounded-xl bg-surface-container-low text-[#18181B] flex flex-col items-center justify-center gap-1 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <span class="w-2 h-2 rounded-full bg-[#BA1A1A]"></span>
                  <span class="text-xs font-bold">Dropeada</span>
                </button>
              </div>
            </div>

            <!-- Temporadas Builder (visible cuando es Anime/Serie) -->
            <div id="add-seasons-section" class="flex flex-col gap-2.5">
              <div class="flex items-center justify-between">
                <h3 class="font-display font-bold text-sm text-[#18181B] flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[#1D4ED8] text-[18px]">layers</span>
                  <span>Temporadas</span>
                </h3>
                <span id="add-seasons-count-badge" class="text-xs font-mono font-bold text-on-surface-variant">1 temporada</span>
              </div>

              <div id="add-seasons-list" class="flex flex-col gap-2.5">
                ${this.renderDraftSeasons()}
              </div>

              <button id="btn-add-draft-season" type="button" class="w-full py-2.5 rounded-xl bg-white hover:bg-surface-container-low text-[#1D4ED8] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1.5">
                <span class="material-symbols-outlined text-[18px]">add_circle</span>
                <span>Añadir otra temporada</span>
              </button>
            </div>

            <!-- Películas y OVAs Builder (solo visible cuando es Anime/Serie) -->
            <div id="add-extras-section" class="flex flex-col gap-2.5">
              <div class="flex items-center justify-between">
                <h3 class="font-display font-bold text-sm text-[#18181B] flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-[#059669] text-[18px]">movie</span>
                  <span>Películas y OVAs</span>
                </h3>
                <span class="text-[11px] text-on-surface-variant font-medium">Especiales vinculados</span>
              </div>

              <div id="add-extras-list" class="flex flex-col gap-2">
                ${this.renderDraftExtras()}
              </div>

              <div class="grid grid-cols-2 gap-2">
                <button id="btn-add-draft-movie" type="button" class="py-2.5 px-3 rounded-xl bg-white hover:bg-surface-container-low text-[#1D4ED8] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[17px]">add</span>
                  <span>Película</span>
                </button>
                <button id="btn-add-draft-ova" type="button" class="py-2.5 px-3 rounded-xl bg-white hover:bg-surface-container-low text-[#1D4ED8] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[17px]">add</span>
                  <span>OVA</span>
                </button>
              </div>
            </div>

            <!-- Rating & Notes -->
            <div class="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div class="sm:col-span-4 bg-white p-3.5 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-1">
                <label class="text-[11px] font-bold text-[#18181B] uppercase" for="input-rating">Puntuación (1-10)</label>
                <input id="input-rating" type="number" step="0.1" min="1" max="10" value="8.5" class="w-full bg-[#fbf8fc] px-3 py-2 rounded-xl text-sm font-mono font-bold text-[#B45309] focus:outline-none border-[1.5px] border-[#18181B]"/>
              </div>
              <div class="sm:col-span-8 bg-white p-3.5 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-1">
                <label class="text-[11px] font-bold text-[#18181B] uppercase" for="input-notes">Notas u Observaciones</label>
                <textarea id="input-notes" rows="2" class="w-full bg-[#fbf8fc] p-2.5 rounded-xl text-xs text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none resize-none" placeholder="Motivo de seguimiento, recomendaciones o teorías..."></textarea>
              </div>
            </div>

            <!-- Favorite Checkbox -->
            <label class="flex items-center gap-3 px-4 py-3 bg-white rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] cursor-pointer">
              <input type="checkbox" id="input-fav-check" class="w-4 h-4 rounded text-[#1D4ED8] focus:ring-0 border-[1.5px] border-[#18181B]"/>
              <span class="text-xs font-bold text-[#18181B]">Añadir a Favoritos ⭐ de inmediato</span>
            </label>

            <!-- Bottom Save Button -->
            <button id="btn-save-anime-bottom" type="button" class="w-full py-3.5 rounded-2xl bg-[#1D4ED8] hover:bg-[#0037b0] text-white text-sm font-bold border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2 mt-2">
              <span class="material-symbols-outlined text-[20px]">bookmark_add</span>
              <span>Guardar en mi Biblioteca</span>
            </button>

          </form>

        </div>
      `;

      this.bindEvents(container);
    },

    renderDraftSeasons() {
      return this.draftSeasons.map((s, idx) => `
        <div class="bg-white rounded-2xl p-3.5 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex flex-col gap-3" data-draft-season="${idx}">
          <div class="flex items-center gap-2">
            <span class="px-2 py-1 rounded-lg bg-[#1D4ED8] text-white text-[11px] font-mono font-bold border border-[#18181B]">S${idx + 1}</span>
            <input type="text" data-season-field="name" data-idx="${idx}" value="${s.name}" class="draft-season-input flex-1 bg-[#fbf8fc] px-3 py-1.5 rounded-lg text-xs font-bold text-[#18181B] border-[1.5px] border-[#18181B] focus:outline-none" placeholder="Nombre de la temporada"/>
            ${this.draftSeasons.length > 1 ? `
              <button type="button" data-remove-season="${idx}" class="btn-remove-draft-season w-8 h-8 rounded-lg bg-[#FEE2E2] text-[#BA1A1A] border-[1.5px] border-[#18181B] flex items-center justify-center shrink-0" title="Eliminar temporada">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            ` : ''}
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1">
              <span class="text-[10px] font-bold text-on-surface-variant uppercase">Visto / Actual</span>
              <div class="flex items-center gap-1.5">
                <button type="button" data-season-step="-1" data-idx="${idx}" class="btn-draft-season-step w-8 h-8 rounded-lg bg-surface-container-low text-[#18181B] border-[1.5px] border-[#18181B] font-bold flex items-center justify-center">-</button>
                <input type="number" min="0" data-season-field="currentEp" data-idx="${idx}" value="${s.currentEp}" class="draft-season-input w-full text-center bg-[#fbf8fc] py-1.5 rounded-lg text-xs font-mono font-bold text-[#1D4ED8] border-[1.5px] border-[#18181B]"/>
                <button type="button" data-season-step="1" data-idx="${idx}" class="btn-draft-season-step w-8 h-8 rounded-lg bg-surface-container-low text-[#18181B] border-[1.5px] border-[#18181B] font-bold flex items-center justify-center">+</button>
              </div>
            </div>
            <div class="flex flex-col gap-1">
              <span class="text-[10px] font-bold text-on-surface-variant uppercase">Total Capítulos</span>
              <input type="number" min="1" data-season-field="totalEps" data-idx="${idx}" value="${s.totalEps}" class="draft-season-input w-full bg-[#fbf8fc] px-3 py-1.5 rounded-lg text-xs font-mono font-bold text-[#18181B] border-[1.5px] border-[#18181B]"/>
            </div>
          </div>
        </div>
      `).join('');
    },

    renderDraftExtras() {
      if (this.draftExtras.length === 0) {
        return `
          <div class="p-3 rounded-xl bg-surface-container-low border-[1.5px] border-dashed border-[#18181B]/40 text-center text-xs text-on-surface-variant">
            No has añadido películas ni OVAs todavía (opcional).
          </div>
        `;
      }

      return this.draftExtras.map((m, idx) => {
        const isOva = m.type === 'ova';
        return `
          <div class="bg-white rounded-xl p-3 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-9 h-9 rounded-lg bg-surface-container-low border border-[#18181B] flex items-center justify-center shrink-0 ${isOva ? 'text-[#059669]' : 'text-[#1D4ED8]'}">
                <span class="material-symbols-outlined text-[18px]">${isOva ? 'video_library' : 'theaters'}</span>
              </div>
              <div class="flex flex-col min-w-0">
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="px-1.5 py-0.5 rounded text-[9px] font-bold font-mono uppercase shrink-0 ${isOva ? 'bg-[#ECFDF5] text-[#059669]' : 'bg-[#EFF6FF] text-[#1D4ED8]'}">${isOva ? 'OVA' : 'Película'}</span>
                  <span class="font-display font-bold text-xs text-[#18181B] truncate">${m.title}</span>
                </div>
                <span class="text-[10px] text-on-surface-variant">${m.completed ? 'Completada' : 'Pendiente de ver'} · ${m.duration}</span>
              </div>
            </div>
            <button type="button" data-remove-extra="${idx}" class="btn-remove-draft-extra w-8 h-8 rounded-lg bg-surface-container-low hover:bg-[#FEE2E2] text-[#BA1A1A] border-[1.5px] border-[#18181B] flex items-center justify-center shrink-0" title="Quitar">
              <span class="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
        `;
      }).join('');
    },

    refreshSeasonsDOM(container) {
      const list = container.querySelector('#add-seasons-list');
      const badge = container.querySelector('#add-seasons-count-badge');
      if (list) list.innerHTML = this.renderDraftSeasons();
      if (badge) badge.textContent = `${this.draftSeasons.length} ${this.draftSeasons.length === 1 ? 'temporada' : 'temporadas'}`;
      this.bindSeasonEvents(container);
    },

    refreshExtrasDOM(container) {
      const list = container.querySelector('#add-extras-list');
      if (list) list.innerHTML = this.renderDraftExtras();
      this.bindExtraEvents(container);
    },

    bindSeasonEvents(container) {
      container.querySelectorAll('.draft-season-input').forEach(inp => {
        inp.oninput = () => {
          const idx = Number(inp.getAttribute('data-idx'));
          const field = inp.getAttribute('data-season-field');
          if (!this.draftSeasons[idx]) return;
          if (field === 'name') {
            this.draftSeasons[idx].name = inp.value;
          } else if (field === 'currentEp') {
            this.draftSeasons[idx].currentEp = Math.max(0, Number(inp.value) || 0);
          } else if (field === 'totalEps') {
            this.draftSeasons[idx].totalEps = Math.max(1, Number(inp.value) || 1);
          }
        };
      });

      container.querySelectorAll('.btn-draft-season-step').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-idx'));
          const delta = Number(btn.getAttribute('data-season-step'));
          const s = this.draftSeasons[idx];
          if (!s) return;
          const next = Math.max(0, Math.min(s.totalEps || 9999, (Number(s.currentEp) || 0) + delta));
          s.currentEp = next;
          this.refreshSeasonsDOM(container);
        };
      });

      container.querySelectorAll('.btn-remove-draft-season').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-remove-season'));
          if (this.draftSeasons.length > 1) {
            this.draftSeasons.splice(idx, 1);
            this.refreshSeasonsDOM(container);
          }
        };
      });
    },

    bindExtraEvents(container) {
      container.querySelectorAll('.btn-remove-draft-extra').forEach(btn => {
        btn.onclick = () => {
          const idx = Number(btn.getAttribute('data-remove-extra'));
          this.draftExtras.splice(idx, 1);
          this.refreshExtrasDOM(container);
        };
      });
    },

    bindEvents(container) {
      const store = window.AniVault.store;
      const dropZone = container.querySelector('#cover-drop-zone');
      const fileInput = container.querySelector('#cover-file-input');
      const previewImg = container.querySelector('#cover-preview-img');
      const placeholder = container.querySelector('#cover-placeholder');

      const applyImage = (url) => {
        this.previewUrl = url;
        previewImg.src = url;
        previewImg.classList.remove('hidden');
        placeholder.classList.add('hidden');
      };

      if (dropZone && fileInput) {
        dropZone.onclick = () => fileInput.click();

        const handleCoverFile = async (file) => {
          if (!file) return;
          const compressed = await window.AniVault.ui.compressImage(file, {
            maxDimension: 360,
            quality: 0.72,
            skipUnderBytes: 20000
          });
          if (compressed) applyImage(compressed);
        };

        fileInput.onchange = (e) => handleCoverFile(e.target.files?.[0]);

        dropZone.ondragover = (e) => {
          e.preventDefault();
          dropZone.classList.add('ring-2', 'ring-[#1D4ED8]');
        };
        dropZone.ondragleave = () => {
          dropZone.classList.remove('ring-2', 'ring-[#1D4ED8]');
        };
        dropZone.ondrop = (e) => {
          e.preventDefault();
          dropZone.classList.remove('ring-2', 'ring-[#1D4ED8]');
          handleCoverFile(e.dataTransfer.files?.[0]);
        };
      }

      // Pegar URL
      const pasteUrlBtn = container.querySelector('#btn-paste-cover-url');
      if (pasteUrlBtn) {
        pasteUrlBtn.onclick = () => {
          window.AniVault.ui.showModal({
            title: 'Pegar URL de Carátula',
            inputs: [
              { id: 'modal-cover-url', label: 'URL de la imagen (JPG, PNG, WebP)', placeholder: 'https://images.unsplash.com/...' }
            ],
            confirmText: 'Aplicar URL',
            onConfirm: (data) => {
              const url = (data['modal-cover-url'] || '').trim();
              if (url) applyImage(url);
            }
          });
        };
      }

      // Tipo de Entrada: Anime (Serie) vs Película
      const seasonsSection = container.querySelector('#add-seasons-section');
      const extrasSection = container.querySelector('#add-extras-section');
      container.querySelectorAll('.entry-type-btn').forEach(btn => {
        btn.onclick = () => {
          this.entryType = btn.getAttribute('data-entry-type') === 'movie' ? 'movie' : 'series';
          container.querySelectorAll('.entry-type-btn').forEach(b => {
            const isSel = b.getAttribute('data-entry-type') === this.entryType;
            b.className = isSel
              ? 'entry-type-btn py-2 px-3 rounded-xl bg-[#1D4ED8] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center gap-1.5 transition-all'
              : 'entry-type-btn py-2 px-3 rounded-xl bg-surface-container-low text-[#18181B] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] flex items-center justify-center gap-1.5 transition-all';
          });
          if (seasonsSection) {
            seasonsSection.classList.toggle('hidden', this.entryType === 'movie');
          }
          if (extrasSection) {
            extrasSection.classList.toggle('hidden', this.entryType === 'movie');
          }
        };
      });

      // Selección de Estado
      const statusStyles = {
        'airing': 'bg-[#1D4ED8] text-white',
        'completed': 'bg-[#004f35] text-white',
        'planning': 'bg-[#F59E0B] text-[#18181B]',
        'dropped': 'bg-[#BA1A1A] text-white'
      };

      container.querySelectorAll('.status-btn-choice').forEach(btn => {
        btn.onclick = () => {
          this.selectedStatus = btn.getAttribute('data-status');
          container.querySelectorAll('.status-btn-choice').forEach(b => {
            b.className = 'status-btn-choice py-2 px-2 rounded-xl bg-surface-container-low text-[#18181B] flex flex-col items-center justify-center gap-1 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]';
          });
          const activeClass = statusStyles[this.selectedStatus] || 'bg-[#1D4ED8] text-white';
          btn.className = `status-btn-choice py-2 px-2 rounded-xl ${activeClass} flex flex-col items-center justify-center gap-1 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]`;
        };
      });

      // Temporadas: añadir y editar en borrador
      this.bindSeasonEvents(container);
      const addSeasonBtn = container.querySelector('#btn-add-draft-season');
      if (addSeasonBtn) {
        addSeasonBtn.onclick = () => {
          const nextIdx = this.draftSeasons.length + 1;
          this.draftSeasons.push({
            name: `Temporada ${nextIdx}`,
            currentEp: 0,
            totalEps: 12,
            status: 'planning'
          });
          this.refreshSeasonsDOM(container);
        };
      }

      // Películas y OVAs: añadir en borrador eligiendo tipo
      this.bindExtraEvents(container);
      const openAddExtraModal = (defaultType) => {
        window.AniVault.ui.showModal({
          title: 'Añadir Película u OVA',
          inputs: [
            {
              id: 'draft-extra-type',
              label: 'Tipo',
              type: 'select',
              value: defaultType,
              options: [
                { value: 'movie', label: 'Película' },
                { value: 'ova', label: 'OVA / Especial' }
              ]
            },
            { id: 'draft-extra-title', label: 'Título *', placeholder: defaultType === 'ova' ? 'Ej. OVA 1: En busca del trébol' : 'Ej. Mugen Train' },
            { id: 'draft-extra-dur', label: 'Duración (opcional)', placeholder: defaultType === 'ova' ? 'Ej. 24m' : 'Ej. 1h 55m' },
            {
              id: 'draft-extra-status',
              label: 'Estado',
              type: 'select',
              value: 'pending',
              options: [
                { value: 'pending', label: 'Pendiente de ver' },
                { value: 'completed', label: 'Completada / Vista' }
              ]
            }
          ],
          confirmText: 'Añadir',
          onConfirm: (data) => {
            const title = (data['draft-extra-title'] || '').trim();
            if (!title) return;
            const itemType = data['draft-extra-type'] === 'ova' ? 'ova' : 'movie';
            this.draftExtras.push({
              type: itemType,
              title,
              duration: (data['draft-extra-dur'] || '').trim() || (itemType === 'ova' ? '24m' : '1h 45m'),
              synopsis: '',
              completed: data['draft-extra-status'] === 'completed'
            });
            this.refreshExtrasDOM(container);
          }
        });
      };

      container.querySelector('#btn-add-draft-movie')?.addEventListener('click', () => openAddExtraModal('movie'));
      container.querySelector('#btn-add-draft-ova')?.addEventListener('click', () => openAddExtraModal('ova'));

      // Guardar Anime / Película
      const handleSave = async () => {
        const title = (container.querySelector('#input-title')?.value || '').trim();
        if (!title) {
          window.AniVault.ui.showToast('Por favor introduce el título', 'warning');
          container.querySelector('#input-title')?.focus();
          return;
        }

        const altTitle = (container.querySelector('#input-alt-title')?.value || '').trim();
        const studio = (container.querySelector('#input-studio')?.value || '').trim();
        const genres = (container.querySelector('#input-genres')?.value || '').trim();
        const rating = parseFloat(container.querySelector('#input-rating')?.value) || 8.0;
        const notes = (container.querySelector('#input-notes')?.value || '').trim();
        const favorite = container.querySelector('#input-fav-check')?.checked || false;

        let finalSeasons;
        let finalMovies = [...this.draftExtras];

        if (this.entryType === 'movie') {
          const isCompleted = this.selectedStatus === 'completed';
          finalSeasons = [{
            name: 'Película',
            currentEp: isCompleted ? 1 : 0,
            totalEps: 1,
            status: isCompleted ? 'completed' : this.selectedStatus
          }];
          if (finalMovies.length === 0) {
            finalMovies = [{
              type: 'movie',
              title,
              duration: '1h 45m',
              synopsis: 'Película principal',
              completed: isCompleted
            }];
          }
        } else {
          finalSeasons = this.draftSeasons.map((s, i) => {
            const total = Math.max(1, Number(s.totalEps) || 12);
            const cur = Math.max(0, Math.min(total, Number(s.currentEp) || 0));
            return {
              name: (s.name || `Temporada ${i + 1}`).trim(),
              currentEp: cur,
              totalEps: total,
              status: cur >= total ? 'completed' : this.selectedStatus
            };
          });
        }

        const ovasCount = finalMovies.filter(m => m.type === 'ova').length;

        const newAnime = await store.addAnime({
          title,
          altTitle,
          studio,
          genres,
          status: this.selectedStatus,
          coverUrl: this.previewUrl || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&q=80',
          bannerUrl: '',
          seasons: finalSeasons,
          movies: finalMovies,
          ovasCount,
          rating,
          notes,
          favorite
        });

        window.AniVault.ui.showToast(`¡"${newAnime.title}" guardado en la bóveda! 🚀`, 'success');
        window.location.hash = '#/biblioteca';
      };

      const topSaveBtn = container.querySelector('#btn-save-anime-top');
      const bottomSaveBtn = container.querySelector('#btn-save-anime-bottom');
      if (topSaveBtn) topSaveBtn.onclick = handleSave;
      if (bottomSaveBtn) bottomSaveBtn.onclick = handleSave;
    }
  };

  window.AniVault.views.add = addView;
})();
