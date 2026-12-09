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
      const isAuthenticated = supabase && supabase.isAuthenticated();
      const authProfile = isAuthenticated ? supabase.getAuthUserProfile() : null;
      const lastSync = (supabase && supabase.getLastSync()) || user.lastSync;
      const formattedDate = lastSync ? new Date(lastSync).toLocaleString() : 'Pendiente';

      container.innerHTML = `
        <div class="flex flex-col w-full pb-16 max-w-2xl mx-auto gap-4">
          
          <!-- User Profile Card -->
          <div class="relative w-full rounded-2xl bg-surface-container-low p-5 border border-white/5 shadow-xl overflow-hidden mt-1">
            <div class="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-primary-container/20 blur-3xl pointer-events-none"></div>
            <div class="absolute -bottom-16 -left-12 w-40 h-40 rounded-full bg-secondary-container/15 blur-2xl pointer-events-none"></div>

            <div class="relative flex flex-col items-center text-center">
              
              <!-- Avatar Frame with Camera Edit Button -->
              <div class="relative mb-3">
                <div class="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-primary via-primary-container to-secondary shadow-[0_0_24px_rgba(160,120,255,0.45)]">
                  <div class="w-full h-full rounded-full overflow-hidden bg-surface-container-high flex items-center justify-center">
                    ${user.avatarUrl ? `
                      <img id="profile-avatar-img" class="w-full h-full object-cover" src="${user.avatarUrl}" alt="${user.username}"/>
                    ` : `
                      <span class="material-symbols-outlined text-primary text-[38px]">person</span>
                    `}
                  </div>
                </div>
                <button id="btn-edit-avatar" title="Elegir foto desde tu dispositivo" aria-label="Cambiar foto de perfil" class="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg active:scale-90 transition-transform">
                  <span class="material-symbols-outlined text-[17px]">photo_camera</span>
                </button>
                <input type="file" id="profile-avatar-file-input" accept="image/*" class="hidden"/>
              </div>

              <!-- Username & Automatic Rank/Title -->
              <div class="flex items-center justify-center gap-1.5 mb-1">
                <h2 class="font-display font-extrabold text-xl text-on-surface tracking-tight" id="profile-username-display">${user.username}</h2>
                <button id="btn-edit-username" title="Editar nombre" class="text-on-surface-variant hover:text-primary p-0.5">
                  <span class="material-symbols-outlined text-[16px]">edit</span>
                </button>
              </div>

              <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-highest/80 text-primary text-xs font-semibold border border-white/5" title="Tu rango sube automáticamente según los animes guardados">
                <span class="material-symbols-outlined text-[15px]" style="font-variation-settings: 'FILL' 1;">workspace_premium</span>
                <span id="profile-level-display">${rankInfo.formattedLabel}</span>
              </div>

              <!-- Rank Progress Strip -->
              <div class="w-full max-w-xs mt-2 mb-3 flex flex-col gap-1">
                <div class="flex items-center justify-between text-[10px] font-mono text-on-surface-variant">
                  <span>${rankInfo.count} ${rankInfo.count === 1 ? 'anime' : 'animes'}</span>
                  <span>${rankInfo.next ? `Faltan ${rankInfo.remaining} para Nivel ${rankInfo.next.level}` : `¡Rango máximo (${rankInfo.totalRanks}/${rankInfo.totalRanks})!`}</span>
                </div>
                <div class="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                  <div class="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all duration-300" style="width: ${rankInfo.progressPercent}%"></div>
                </div>
              </div>

              <!-- Cloud Status Indicator -->
              <div class="w-full rounded-xl bg-surface-container/70 p-3 flex items-center justify-between border border-white/5 shadow-inner">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-9 h-9 rounded-xl bg-surface-container-highest flex items-center justify-center shrink-0">
                    <span class="material-symbols-outlined text-[20px] ${isAuthenticated ? 'text-tertiary' : 'text-outline'}">database</span>
                  </div>
                  <div class="flex flex-col text-left min-w-0">
                    <span class="text-xs font-bold text-on-surface truncate">${isAuthenticated ? (authProfile?.email || 'Cuenta sincronizada en la nube') : 'Modo Local (Sin cuenta iniciada)'}</span>
                    <span class="text-[11px] text-on-surface-variant truncate">Último sync: ${formattedDate}</span>
                  </div>
                </div>
                <div class="flex items-center gap-1 px-2.5 py-1 rounded-full ${isAuthenticated ? 'bg-tertiary-container/30 text-tertiary' : 'bg-surface-container-high text-outline'} text-xs font-bold shrink-0">
                  <span class="material-symbols-outlined text-[13px] ${isAuthenticated ? 'animate-pulse' : ''}">check_circle</span>
                  <span>${isAuthenticated ? 'Nube' : 'Local'}</span>
                </div>
              </div>

            </div>
          </div>

          <!-- Account & Private Cloud Sync Section -->
          <div class="bg-surface-container-low rounded-2xl p-4 border border-white/5 shadow-md flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-tertiary/20 text-tertiary flex items-center justify-center">
                  <span class="material-symbols-outlined text-[18px]">manage_accounts</span>
                </div>
                <h3 class="font-display font-bold text-sm text-on-surface">Cuenta y Biblioteca Privada</h3>
              </div>
              <span class="text-[10px] font-mono font-bold ${isAuthenticated ? 'text-tertiary bg-tertiary-container/20' : 'text-secondary bg-secondary-container/20'} px-2 py-0.5 rounded-full">
                ${isAuthenticated ? (authProfile?.provider === 'google' ? 'Google Auth' : 'Cuenta Email') : 'Sin sesión'}
              </span>
            </div>

            ${isAuthenticated ? `
              <p class="text-xs text-on-surface-variant leading-relaxed">
                Sesión iniciada como <strong class="text-on-surface">${authProfile?.email || user.username}</strong>. Tu catálogo es privado y solo tú puedes verlo o modificarlo desde cualquiera de tus dispositivos.
              </p>

              <div class="flex flex-col gap-2">
                <div class="grid grid-cols-2 gap-2">
                  <button id="btn-test-supabase-conn" class="py-2 px-3 rounded-xl bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-semibold transition-all flex items-center justify-center gap-1 border border-white/5">
                    <span class="material-symbols-outlined text-[16px]">bolt</span> Comprobar Nube
                  </button>
                  <button id="btn-logout-account" class="py-2 px-3 rounded-xl bg-error-container/20 hover:bg-error-container/35 text-error text-xs font-bold transition-all flex items-center justify-center gap-1 border border-error/20">
                    <span class="material-symbols-outlined text-[16px]">logout</span> Cerrar Sesión
                  </button>
                </div>

                <button id="btn-sync-all-action" class="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-secondary text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-secondary/20 shadow-sm">
                  <span class="material-symbols-outlined text-[16px]">cloud_upload</span>
                  <span>Subir mi catálogo local a Supabase (sobreescribir nube)</span>
                </button>

                <button id="btn-pull-cloud-action" class="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-tertiary text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-tertiary/20 shadow-sm">
                  <span class="material-symbols-outlined text-[16px]">cloud_download</span>
                  <span>Descargar nube a este dispositivo (actualizar local)</span>
                </button>

                <button id="btn-optimize-db-storage" class="w-full py-2.5 rounded-xl bg-surface-container hover:bg-surface-container-high text-primary text-xs font-bold transition-all flex items-center justify-center gap-1.5 border border-primary/20 shadow-sm">
                  <span class="material-symbols-outlined text-[16px]">compress</span>
                  <span>Optimizar espacio en Base de Datos (${store.getEstimatedStorageStats().label})</span>
                </button>
              </div>
            ` : `
              <p class="text-xs text-on-surface-variant leading-relaxed">
                Estás usando AniVault en modo local. Inicia sesión o crea una cuenta gratuita con Google o tu correo para guardar tu propia biblioteca privada en la nube y usarla en PC y móvil.
              </p>
              <button id="btn-go-login-account" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-2 shadow-md">
                <span class="material-symbols-outlined text-[18px]">login</span>
                <span>Iniciar Sesión / Crear Cuenta</span>
              </button>
            `}
          </div>

          <!-- Telegram Bot Section -->
          <div class="bg-surface-container-low rounded-2xl p-4 border border-white/5 shadow-md flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg bg-secondary/20 text-secondary flex items-center justify-center">
                  <span class="material-symbols-outlined text-[18px]">send</span>
                </div>
                <h3 class="font-display font-bold text-sm text-on-surface">Bot de Telegram (@AniVaultBot)</h3>
              </div>
              <span class="text-[10px] font-mono font-bold text-secondary bg-secondary-container/20 px-2 py-0.5 rounded-full">Telegram API</span>
            </div>

            <p class="text-xs text-on-surface-variant leading-relaxed">
              Puedes consultar tus series y sumar capítulos directamente chateando con tu bot de Telegram desde el móvil.
            </p>

            <div class="bg-surface-container p-3 rounded-xl border border-white/5 flex flex-col gap-1.5 font-mono text-[11px]">
              <span class="text-secondary font-bold">Comandos disponibles en Telegram:</span>
              <div class="text-on-surface-variant flex flex-col gap-0.5">
                <div><strong class="text-primary">/viendo</strong> - Lista tus animes en curso con su capítulo actual.</div>
                <div><strong class="text-primary">/animes</strong> - Lista completa de tu biblioteca.</div>
                <div><strong class="text-primary">/ep [anime] [cap]</strong> - Actualiza el capítulo visto al instante.</div>
                <div><strong class="text-primary">/fav [anime]</strong> - Conmuta si una serie es favorita.</div>
              </div>
            </div>

            <div>
              <label class="block text-[11px] font-bold text-outline uppercase mb-1" for="profile-telegram-token">TELEGRAM BOT TOKEN (Opcional)</label>
              <input id="profile-telegram-token" type="password" value="${localStorage.getItem('anivault_telegram_token') || ''}" placeholder="123456789:ABCdefGhIJKlmNoPQRstuVWXyz..." class="w-full bg-surface-container px-3 py-2 rounded-xl text-xs font-mono text-on-surface placeholder:text-outline border border-white/5 focus:outline-none"/>
              <span class="text-[10px] text-outline mt-1 block">Consíguelo gratis hablando con @BotFather en Telegram.</span>
            </div>

            <button id="btn-save-telegram-token" class="py-2 px-3 rounded-xl bg-surface-container-high hover:bg-surface-bright text-xs font-bold text-secondary transition-all flex items-center justify-center gap-1 border border-white/5">
              <span class="material-symbols-outlined text-[16px]">save</span> Guardar Token de Telegram
            </button>
          </div>

          <!-- Install as Native App (PWA) -->
          <div class="bg-surface-container-low rounded-2xl p-4 border border-white/5 shadow-md flex flex-col gap-3">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-2">
                <img src="assets/logo.png" alt="AniVault" class="w-7 h-7 rounded-lg object-contain"/>
                <h3 class="font-display font-bold text-sm text-on-surface">Instalar AniVault como Aplicación</h3>
              </div>
              <span class="text-[10px] font-mono font-bold text-primary bg-primary/15 px-2 py-0.5 rounded-full">PWA App</span>
            </div>

            <p class="text-xs text-on-surface-variant leading-relaxed">
              Descarga AniVault como una aplicación independiente en tu PC o móvil (con acceso directo y su icono oficial, sin barra de navegador).
            </p>

            <button id="btn-install-pwa-profile" type="button" class="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs font-bold transition-all active:scale-95 flex items-center justify-center gap-2 shadow-md">
              <span class="material-symbols-outlined text-[18px]">install_mobile</span>
              <span>Descargar / Instalar Aplicación</span>
            </button>
          </div>

          <!-- Backup & Data (JSON) -->
          <div class="bg-surface-container-low rounded-2xl p-4 border border-white/5 shadow-md flex flex-col gap-3">
            <div class="flex items-center gap-2">
              <div class="w-7 h-7 rounded-lg bg-primary/20 text-primary flex items-center justify-center">
                <span class="material-symbols-outlined text-[18px]">folder_zip</span>
              </div>
              <h3 class="font-display font-bold text-sm text-on-surface">Copias de Seguridad y Datos (JSON)</h3>
            </div>

            <p class="text-xs text-on-surface-variant">
              Exporta tu biblioteca completa en un archivo JSON o restáurala en cualquier navegador sin depender de ningún servicio externo.
            </p>

            <div class="grid grid-cols-2 gap-2 mt-1">
              <button id="btn-export-backup-json" class="py-2.5 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-on-surface transition-all flex items-center justify-center gap-1.5 border border-white/5">
                <span class="material-symbols-outlined text-[16px] text-primary">download</span> Exportar Backup
              </button>
              
              <button id="btn-import-backup-json-trigger" class="py-2.5 px-3 rounded-xl bg-surface-container hover:bg-surface-container-high text-xs font-bold text-on-surface transition-all flex items-center justify-center gap-1.5 border border-white/5">
                <span class="material-symbols-outlined text-[16px] text-secondary">upload</span> Importar Backup
              </button>
              <input type="file" id="profile-import-file-input" accept=".json" class="hidden"/>
            </div>

            <button id="btn-reset-demo-data" class="w-full py-2 rounded-xl text-outline hover:text-error hover:bg-error-container/20 text-xs font-semibold transition-all mt-1 flex items-center justify-center gap-1">
              <span class="material-symbols-outlined text-[15px]">delete_sweep</span>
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
            maxDimension: 192,
            quality: 0.78,
            skipUnderBytes: 25000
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

      // Optimizar peso de imágenes y registros en Supabase
      const optimizeDbBtn = container.querySelector('#btn-optimize-db-storage');
      if (optimizeDbBtn) {
        optimizeDbBtn.onclick = async () => {
          optimizeDbBtn.disabled = true;
          optimizeDbBtn.innerHTML = '<span class="material-symbols-outlined text-[16px] animate-spin">compress</span> Optimizando imágenes...';
          const res = await store.optimizeDatabaseStorage();
          if (res.optimizedCount > 0) {
            const savedText = res.savedBytes >= 1048576
              ? `${(res.savedBytes / 1048576).toFixed(2)} MB`
              : `${Math.max(1, Math.round(res.savedBytes / 1024))} KB`;
            window.AniVault.ui.showToast(`✅ Optimizados ${res.optimizedCount} elementos (-${savedText} ahorrados)`, 'success');
          } else {
            window.AniVault.ui.showToast('Tu base de datos ya está completamente optimizada ✨', 'info');
          }
          this.render(container);
        };
      }

      // Guardar token Telegram
      const saveTelegramBtn = container.querySelector('#btn-save-telegram-token');
      if (saveTelegramBtn) {
        saveTelegramBtn.onclick = () => {
          const token = (container.querySelector('#profile-telegram-token')?.value || '').trim();
          if (token) {
            localStorage.setItem('anivault_telegram_token', token);
          } else {
            localStorage.removeItem('anivault_telegram_token');
          }
          window.AniVault.ui.showToast('Token de Telegram guardado', 'info');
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
