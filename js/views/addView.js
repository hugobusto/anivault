/**
 * AniVault - Add Anime View
 * Namespace: window.AniVault.views.add
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  const addView = {
    previewUrl: '',
    selectedStatus: 'airing',

    render(container) {
      this.previewUrl = '';
      this.selectedStatus = 'airing';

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
                <h2 class="font-display font-extrabold text-xl text-[#18181B]">Añadir Anime</h2>
              </div>
            </div>

            <button id="btn-save-anime-top" class="px-4 py-2 rounded-full bg-[#1D4ED8] hover:bg-[#0037b0] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-1.5" type="button">
              <span class="material-symbols-outlined text-[16px]">done</span>
              <span>Añadir</span>
            </button>
          </div>

          <form id="form-add-anime" class="flex flex-col gap-4 mt-2" onsubmit="event.preventDefault();">
            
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
                  <input id="input-title" required class="w-full bg-white px-3 py-2.5 rounded-xl text-sm text-[#18181B] font-semibold placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. Solo Leveling, Frieren..." type="text"/>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase tracking-wider mb-1" for="input-alt-title">TÍTULO JAPONÉS / ROMAJI</label>
                  <input id="input-alt-title" class="w-full bg-white px-3 py-2 rounded-xl text-xs font-medium text-[#18181B] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. 俺だけレベルアップな件 / Sousou no Frieren" type="text"/>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase tracking-wider mb-1" for="input-studio">ESTUDIO DE ANIMACIÓN</label>
                  <input id="input-studio" class="w-full bg-white px-3 py-2 rounded-xl text-xs font-medium text-[#18181B] placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" placeholder="Ej. MAPPA, WIT Studio, A-1 Pictures..." type="text"/>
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

            <!-- Episode & Rating Configuration Strip -->
            <div class="grid grid-cols-2 gap-3">
              <div class="bg-white p-3.5 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-1">
                <label class="text-[11px] font-bold text-[#18181B] uppercase" for="input-total-eps">Capítulos Totales</label>
                <input id="input-total-eps" type="number" min="1" value="12" class="w-full bg-[#fbf8fc] px-3 py-2 rounded-xl text-sm font-mono font-bold text-[#1D4ED8] focus:outline-none border-[1.5px] border-[#18181B]"/>
              </div>
              <div class="bg-white p-3.5 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-1">
                <label class="text-[11px] font-bold text-[#18181B] uppercase" for="input-rating">Puntuación (1-10)</label>
                <input id="input-rating" type="number" step="0.1" min="1" max="10" value="8.5" class="w-full bg-[#fbf8fc] px-3 py-2 rounded-xl text-sm font-mono font-bold text-[#B45309] focus:outline-none border-[1.5px] border-[#18181B]"/>
              </div>
            </div>

            <!-- Personal Notes -->
            <div class="bg-white p-3.5 rounded-2xl border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-1">
              <label class="text-[11px] font-bold text-[#18181B] uppercase" for="input-notes">Notas u Observaciones</label>
              <textarea id="input-notes" rows="2" class="w-full bg-[#fbf8fc] p-3 rounded-xl text-xs text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none resize-none" placeholder="Motivo de seguimiento, recomendaciones o teorías..."></textarea>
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

        // Drag and Drop
        dropZone.ondragover = (e) => {
          e.preventDefault();
          dropZone.classList.add('border-primary');
        };
        dropZone.ondragleave = () => {
          dropZone.classList.remove('border-primary');
        };
        dropZone.ondrop = (e) => {
          e.preventDefault();
          dropZone.classList.remove('border-primary');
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

      // Guardar Anime
      const handleSave = async () => {
        const title = (container.querySelector('#input-title')?.value || '').trim();
        if (!title) {
          window.AniVault.ui.showToast('Por favor introduce el título del anime', 'warning');
          container.querySelector('#input-title')?.focus();
          return;
        }

        const altTitle = (container.querySelector('#input-alt-title')?.value || '').trim();
        const studio = (container.querySelector('#input-studio')?.value || '').trim();
        const genres = (container.querySelector('#input-genres')?.value || '').trim();
        const totalEps = Number(container.querySelector('#input-total-eps')?.value) || 12;
        const rating = parseFloat(container.querySelector('#input-rating')?.value) || 8.0;
        const notes = (container.querySelector('#input-notes')?.value || '').trim();
        const favorite = container.querySelector('#input-fav-check')?.checked || false;

        const newAnime = await store.addAnime({
          title,
          altTitle,
          studio,
          genres,
          status: this.selectedStatus,
          coverUrl: this.previewUrl || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&q=80',
          bannerUrl: '',
          totalEps,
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
