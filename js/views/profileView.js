/**
 * AniVault - Profile & Cloud Sync View
 * Namespace: window.AniVault.views.profile
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  const profileView = {
    render(container) {
      const store = window.AniVault.store;
      const supabase = window.AniVault.supabaseService;
      const user = store.getUser();
      const rankInfo = store.getRankInfo();
      const metrics = store.getMetrics();
      const isAuthenticated = supabase && supabase.isAuthenticated();
      const authProfile = isAuthenticated ? supabase.getAuthUserProfile() : null;
      const lastSync = (supabase && supabase.getLastSync()) || user.lastSync;
      const formattedDate = lastSync ? new Date(lastSync).toLocaleString() : 'Pendiente';

      container.innerHTML = `
        <div class="flex flex-col w-full pb-16 max-w-2xl mx-auto gap-4">
          
          <!-- User Profile Card -->
          <div class="relative w-full rounded-2xl bg-white p-5 border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] overflow-hidden mt-1">
            <div class="relative flex flex-col items-center text-center">
              
              <!-- Avatar Frame with Camera Edit Button -->
              <div class="relative mb-3">
                <div class="w-24 h-24 rounded-full p-1 bg-[#1D4ED8] border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]">
                  <div class="w-full h-full rounded-full overflow-hidden bg-surface-container-low flex items-center justify-center">
                    ${user.avatarUrl ? `
                      <img id="profile-avatar-img" class="w-full h-full object-cover" src="${user.avatarUrl}" alt="${user.username}"/>
                    ` : `
                      <span class="material-symbols-outlined text-[#1D4ED8] text-[38px]">person</span>
                    `}
                  </div>
                </div>
                <button id="btn-edit-avatar" title="Elegir foto desde tu dispositivo" aria-label="Cambiar foto de perfil" class="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#1D4ED8] text-white flex items-center justify-center border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
                  <span class="material-symbols-outlined text-[17px]">photo_camera</span>
                </button>
                <input type="file" id="profile-avatar-file-input" accept="image/*" class="hidden"/>
              </div>

              <!-- Username & Automatic Rank/Title -->
              <div class="flex items-center justify-center gap-1.5 mb-1">
                <h2 class="font-display font-extrabold text-xl text-[#18181B] tracking-tight" id="profile-username-display">${user.username}</h2>
                <button id="btn-edit-username" title="Editar nombre" class="text-on-surface-variant hover:text-[#1D4ED8] p-0.5">
                  <span class="material-symbols-outlined text-[16px]">edit</span>
                </button>
              </div>

              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B]" title="Tu rango sube automáticamente según los animes guardados">
                <span class="material-symbols-outlined text-[15px]" style="font-variation-settings: 'FILL' 1;">workspace_premium</span>
                <span id="profile-level-display">${rankInfo.formattedLabel}</span>
              </div>

              <!-- Rank Progress Strip -->
              <div class="w-full max-w-xs mt-2.5 mb-3 flex flex-col gap-1">
                <div class="flex items-center justify-between text-[10px] font-mono font-semibold text-on-surface-variant">
                  <span>${rankInfo.count} ${rankInfo.count === 1 ? 'anime' : 'animes'}</span>
                  <span>${rankInfo.next ? `Faltan ${rankInfo.remaining} para Nivel ${rankInfo.next.level}` : `¡Rango máximo (${rankInfo.totalRanks}/${rankInfo.totalRanks})!`}</span>
                </div>
                <div class="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden border border-[#18181B]">
                  <div class="h-full rounded-full bg-[#1D4ED8] transition-all duration-300" style="width: ${rankInfo.progressPercent}%"></div>
                </div>
              </div>

              <!-- Cloud Status Indicator -->
              <div class="w-full rounded-xl bg-surface-container-low p-3 flex items-center justify-between border-[1.5px] border-[#18181B]">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl bg-white border-[1.5px] border-[#18181B] flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-[20px] ${isAuthenticated ? 'text-[#059669]' : 'text-outline'}">database</span>
                  </div>
                  <div class="flex flex-col text-left min-w-0">
                    <span class="text-xs font-bold text-[#18181B] truncate">${isAuthenticated ? (authProfile?.email || 'Cuenta sincronizada en la nube') : 'Modo Local (Sin cuenta iniciada)'}</span>
                    <span class="text-[11px] text-on-surface-variant truncate">Último sync: ${formattedDate}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1 px-2.5 py-1 rounded-full ${isAuthenticated ? 'bg-[#ECFDF5] text-[#059669] border border-[#059669]/30' : 'bg-white text-outline border border-[#18181B]/30'} text-xs font-bold shrink-0">
                  <span class="material-symbols-outlined text-[13px] ${isAuthenticated ? 'animate-pulse' : ''}">check_circle</span>
                  <span>${isAuthenticated ? 'Nube' : 'Local'}</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Account & Private Cloud Sync Section -->
          <div class="bg-white rounded-2xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-[#ECFDF5] border border-[#18181B] text-[#059669] flex items-center justify-center">
                  <span class="material-symbols-outlined text-[18px]">manage_accounts</span>
                </div>
                <h3 class="font-display font-bold text-sm text-[#18181B]">Cuenta y Biblioteca Privada</h3>
              </div>
              <span class="text-[10px] font-mono font-bold ${isAuthenticated ? 'text-[#059669] bg-[#ECFDF5] border border-[#059669]/30' : 'text-[#904d00] bg-[#FEF3C7] border border-[#F59E0B]/40'} px-2 py-0.5 rounded-full">
                ${isAuthenticated ? (authProfile?.provider === 'google' ? 'Google Auth' : 'Cuenta Email') : 'Sin sesión'}
              </span>
            </div>

            ${isAuthenticated ? `
              <p class="text-xs text-on-surface-variant leading-relaxed">
                Sesión iniciada como <strong class="text-[#18181B]">${authProfile?.email || user.username}</strong>. Tu catálogo es privado y solo tú puedes verlo o modificarlo desde cualquiera de tus dispositivos.
              </p>

              <div class="flex flex-col gap-2">
                <div class="grid grid-cols-2 gap-2">
                  <button id="btn-test-supabase-conn" class="py-2 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-[#18181B] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1">
                    <span class="material-symbols-outlined text-[16px] text-[#1D4ED8]">bolt</span> Comprobar Nube
                  </button>
                  <button id="btn-logout-account" class="py-2 px-3 rounded-xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#BA1A1A] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1">
                    <span class="material-symbols-outlined text-[16px]">logout</span> Cerrar Sesión
                  </button>
                </div>

                <button id="btn-sync-all-action" class="w-full py-2.5 rounded-xl bg-white hover:bg-surface-container-low text-[#1D4ED8] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px]">cloud_upload</span>
                  <span>Subir mi catálogo local a Supabase (sobreescribir nube)</span>
                </button>

                <button id="btn-pull-cloud-action" class="w-full py-2.5 rounded-xl bg-white hover:bg-surface-container-low text-[#059669] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-1.5">
                  <span class="material-symbols-outlined text-[16px]">cloud_download</span>
                  <span>Descargar nube a este dispositivo (actualizar local)</span>
                </button>
              </div>
            ` : `
              <p class="text-xs text-on-surface-variant leading-relaxed">
                Estás usando AniVault en modo local. Inicia sesión o crea una cuenta gratuita con Google o tu correo para guardar tu propia biblioteca privada en la nube y usarla en PC y móvil.
              </p>
              <button id="btn-go-login-account" class="w-full py-2.5 rounded-xl bg-[#1D4ED8] hover:bg-[#0037b0] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2">
                <span class="material-symbols-outlined text-[18px]">login</span>
                <span>Iniciar Sesión / Crear Cuenta</span>
              </button>
            `}
          </div>

          <!-- Estadísticas de Colección -->
          <div class="bg-white rounded-2xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <h3 class="font-display font-extrabold text-base text-[#18181B]">Estadísticas de Colección</h3>
              <span class="text-[11px] font-bold text-[#1D4ED8] flex items-center gap-1">
                <span class="material-symbols-outlined text-[14px]">trending_up</span> En tiempo real
              </span>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <div class="bg-surface-container-low rounded-xl p-3 border-[1.5px] border-[#18181B] flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#18181B] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">video_library</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="font-display font-extrabold text-lg text-[#18181B] leading-none tabular-nums">${metrics.totalAnimes}</span>
                  <span class="text-[11px] text-on-surface-variant font-medium truncate mt-0.5">Animes en Bóveda</span>
                </div>
              </div>

              <div class="bg-surface-container-low rounded-xl p-3 border-[1.5px] border-[#18181B] flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-lg bg-[#ECFDF5] border border-[#18181B] text-[#059669] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">auto_stories</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="font-display font-extrabold text-lg text-[#18181B] leading-none tabular-nums">${metrics.totalSeasons}</span>
                  <span class="text-[11px] text-on-surface-variant font-medium truncate mt-0.5">Temporadas</span>
                </div>
              </div>

              <div class="bg-surface-container-low rounded-xl p-3 border-[1.5px] border-[#18181B] flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-lg bg-[#ECFDF5] border border-[#18181B] text-[#059669] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">play_circle</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="font-display font-extrabold text-lg text-[#18181B] leading-none tabular-nums">${metrics.totalEpisodesWatched.toLocaleString()}</span>
                  <span class="text-[11px] text-on-surface-variant font-medium truncate mt-0.5">Episodios Vistos</span>
                </div>
              </div>

              <div class="bg-surface-container-low rounded-xl p-3 border-[1.5px] border-[#18181B] flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#18181B] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">schedule</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="font-display font-extrabold text-lg text-[#18181B] leading-none tabular-nums">${metrics.totalHours}h</span>
                  <span class="text-[11px] text-on-surface-variant font-medium truncate mt-0.5">Tiempo Dedicado</span>
                </div>
              </div>
            </div>

            <div class="bg-surface-container-low rounded-xl p-3 border-[1.5px] border-[#18181B] flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#18181B] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">local_fire_department</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="text-[11px] text-on-surface-variant font-medium">Género más visto</span>
                  <span class="font-display font-bold text-xs text-[#18181B] truncate">${metrics.topGenre}</span>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded-full bg-[#ECFDF5] border border-[#059669]/30 text-[#059669] text-[11px] font-mono font-bold shrink-0">${metrics.topGenrePercent}%</span>
            </div>
          </div>

          <!-- Install as Native App (PWA) -->
          <div class="bg-white rounded-2xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <img src="assets/logo.png" alt="AniVault" class="w-7 h-7 rounded-lg object-contain border border-[#18181B]"/>
                <h3 class="font-display font-bold text-sm text-[#18181B]">Instalar AniVault como Aplicación</h3>
              </div>
              <span class="text-[10px] font-mono font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#1D4ED8]/30 px-2 py-0.5 rounded-full">PWA App</span>
            </div>

            <p class="text-xs text-on-surface-variant leading-relaxed">
              Descarga AniVault como una aplicación independiente en tu PC o móvil (con acceso directo y su icono oficial, sin barra de navegador).
            </p>

            <button id="btn-install-pwa-profile" type="button" class="w-full py-2.5 px-3 rounded-xl bg-[#1D4ED8] hover:bg-[#0037b0] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2">
              <span class="material-symbols-outlined text-[18px]">install_mobile</span>
              <span>Descargar / Instalar Aplicación</span>
            </button>
          </div>

          <!-- Gestión y Exportación -->
          <div class="bg-white rounded-2xl p-4 border-[1.5px] border-[#18181B] shadow-[2px_3px_0px_#18181B] flex flex-col gap-2.5">
            <h3 class="font-display font-extrabold text-base text-[#18181B]">Gestión y Exportación</h3>

            <button id="btn-export-backup-json" type="button" class="w-full p-3 rounded-xl bg-surface-container-low hover:bg-surface-container border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-between gap-3 text-left">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-lg bg-[#EFF6FF] border border-[#18181B] text-[#1D4ED8] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">download</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="text-xs font-bold text-[#18181B]">Exportar biblioteca completa</span>
                  <span class="text-[11px] text-on-surface-variant truncate">Descarga archivo .JSON local sin conexión</span>
                </div>
              </div>
              <span class="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0">chevron_right</span>
            </button>

            <button id="btn-import-backup-json-trigger" type="button" class="w-full p-3 rounded-xl bg-surface-container-low hover:bg-surface-container border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-between gap-3 text-left">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-9 h-9 rounded-lg bg-[#ECFDF5] border border-[#18181B] text-[#059669] flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">upload</span>
                </div>
                <div class="flex flex-col min-w-0">
                  <span class="text-xs font-bold text-[#18181B]">Importar catálogo anime</span>
                  <span class="text-[11px] text-on-surface-variant truncate">Restaurar desde archivo .JSON guardado</span>
                </div>
              </div>
              <span class="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0">chevron_right</span>
            </button>
            <input type="file" id="profile-import-file-input" accept=".json" class="hidden"/>

            <button id="btn-reset-demo-data" type="button" class="w-full py-2.5 rounded-xl bg-[#FEE2E2]/60 hover:bg-[#FEE2E2] text-[#BA1A1A] text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all mt-1 flex items-center justify-center gap-1.5">
              <span class="material-symbols-outlined text-[16px]">delete_sweep</span>
              <span>Vaciar toda la biblioteca</span>
            </button>
          </div>

        </div>
      `;

      this.bindEvents(container);
    },

    bindEvents(container) {
      const store = window.AniVault.store;
      const supabase = window.AniVault.supabaseService;

      // Editar Avatar (abre directamente el explorador de archivos en PC / galería en móvil)
      const editAvatarBtn = container.querySelector('#btn-edit-avatar');
      const avatarFileInput = container.querySelector('#profile-avatar-file-input');
      if (editAvatarBtn && avatarFileInput) {
        editAvatarBtn.onclick = () => avatarFileInput.click();

        avatarFileInput.onchange = async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;

          const compressedUrl = await window.AniVault.ui.compressImage(file, {
            maxDimension: 160,
            quality: 0.72,
            skipUnderBytes: 15000
          });
          if (compressedUrl) {
            store.updateUser({ avatarUrl: compressedUrl });
            this.render(container);
            window.AniVault.ui.showToast('Foto de perfil optimizada y actualizada ✨', 'success');
          }
        };
      }

      // Editar Nombre (solo nombre; el rango/título otaku es automático y no editable)
      const editUsernameBtn = container.querySelector('#btn-edit-username');
      if (editUsernameBtn) {
        editUsernameBtn.onclick = () => {
          window.AniVault.ui.showModal({
            title: 'Editar Nombre de Perfil',
            inputs: [
              { id: 'modal-username-val', label: 'Nombre de usuario', value: store.getUser().username }
            ],
            confirmText: 'Guardar Nombre',
            onConfirm: (data) => {
              const username = (data['modal-username-val'] || '').trim();
              if (username) {
                store.updateUser({ username });
                this.render(container);
                window.AniVault.ui.showToast('Nombre actualizado correctamente', 'success');
              }
            }
          });
        };
      }

      // Ir a iniciar sesión / registrarse
      const goLoginBtn = container.querySelector('#btn-go-login-account');
      if (goLoginBtn) {
        goLoginBtn.onclick = () => {
          localStorage.removeItem('anivault_guest_mode');
          window.location.hash = '#/login';
        };
      }

      // Cerrar sesión
      const logoutBtn = container.querySelector('#btn-logout-account');
      if (logoutBtn && supabase) {
        logoutBtn.onclick = async () => {
          await supabase.signOut();
          localStorage.removeItem('anivault_guest_mode');
          await store.setAuthUser(null);
          window.AniVault.ui.showToast('Sesión cerrada', 'info');
          window.location.hash = '#/login';
        };
      }

      // Probar conexión Supabase
      const testSupabaseBtn = container.querySelector('#btn-test-supabase-conn');
      if (testSupabaseBtn && supabase) {
        testSupabaseBtn.onclick = async () => {
          testSupabaseBtn.disabled = true;
          testSupabaseBtn.innerHTML = '<span class="material-symbols-outlined text-[16px] animate-spin">progress_activity</span> Probando...';
          const res = await supabase.testConnection();
          testSupabaseBtn.disabled = false;
          testSupabaseBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]">bolt</span> Comprobar Nube';
          window.AniVault.ui.showModal({
            title: res.success ? '¡Conexión Exitosa con Supabase!' : 'Fallo de Conexión',
            message: res.message,
            confirmText: 'Entendido'
          });
        };
      }

      // Subir catálogo local → nube (push)
      const syncAllBtn = container.querySelector('#btn-sync-all-action');
      if (syncAllBtn && supabase) {
        syncAllBtn.onclick = async () => {
          syncAllBtn.disabled = true;
          syncAllBtn.innerHTML = '<span class="material-symbols-outlined text-[16px] animate-spin">sync</span> Subiendo...';
          const res = await store.uploadToCloud();
          syncAllBtn.disabled = false;
          syncAllBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]">cloud_upload</span> <span>Subir mi catálogo local a Supabase (sobreescribir nube)</span>';
          if (res && res.success) {
            window.AniVault.ui.showToast('☁️ Catálogo local subido a Supabase correctamente', 'success');
            this.render(container);
          } else {
            window.AniVault.ui.showToast('Error al subir: ' + ((res && res.message) || ''), 'error');
          }
        };
      }

      // Descargar nube → local (pull), el que debe usarse para actualizar este dispositivo
      const pullCloudBtn = container.querySelector('#btn-pull-cloud-action');
      if (pullCloudBtn && supabase) {
        pullCloudBtn.onclick = async () => {
          pullCloudBtn.disabled = true;
          pullCloudBtn.innerHTML = '<span class="material-symbols-outlined text-[16px] animate-spin">sync</span> Descargando...';
          const res = await store.pullFromCloud();
          pullCloudBtn.disabled = false;
          pullCloudBtn.innerHTML = '<span class="material-symbols-outlined text-[16px]">cloud_download</span> <span>Descargar nube a este dispositivo (actualizar local)</span>';
          if (res && res.success) {
            window.AniVault.ui.showToast('✅ Dispositivo actualizado desde Supabase', 'success');
            this.render(container);
          } else {
            window.AniVault.ui.showToast('Error al descargar: ' + ((res && res.message) || ''), 'error');
          }
        };
      }

      // Instalar como aplicación (PWA)
      const installPwaBtn = container.querySelector('#btn-install-pwa-profile');
      if (installPwaBtn) {
        installPwaBtn.onclick = () => {
          if (typeof window.AniVault.promptInstall === 'function') {
            window.AniVault.promptInstall();
          }
        };
      }

      // Exportar Backup
      const exportBtn = container.querySelector('#btn-export-backup-json');
      if (exportBtn) {
        exportBtn.onclick = () => {
          store.exportBackup();
          window.AniVault.ui.showToast('Archivo JSON de copia de seguridad descargado', 'success');
        };
      }

      // Importar Backup
      const importTrigger = container.querySelector('#btn-import-backup-json-trigger');
      const importInput = container.querySelector('#profile-import-file-input');
      if (importTrigger && importInput) {
        importTrigger.onclick = () => importInput.click();

        importInput.onchange = (e) => {
          const file = e.target.files?.[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const res = store.importBackup(event.target.result);
              if (res.success) {
                window.AniVault.ui.showToast(`¡Restaurados ${res.count} animes con éxito!`, 'success');
                this.render(container);
              } else {
                window.AniVault.ui.showToast(res.message, 'error');
              }
            };
            reader.readAsText(file);
          }
        };
      }

      // Vaciar biblioteca
      const resetBtn = container.querySelector('#btn-reset-demo-data');
      if (resetBtn) {
        resetBtn.onclick = () => {
          window.AniVault.ui.showModal({
            title: '¿Vaciar toda la biblioteca?',
            message: 'Esta acción eliminará todos los animes guardados y dejará la bóveda completamente vacía para empezar de cero.',
            confirmText: 'Sí, vaciar todo',
            confirmClass: 'bg-red-500 text-white',
            onConfirm: () => {
              store.clearAll();
              this.render(container);
              window.AniVault.ui.showToast('La biblioteca ha sido vaciada', 'info');
            }
          });
        };
      }
    }
  };

  window.AniVault.views.profile = profileView;
})();
