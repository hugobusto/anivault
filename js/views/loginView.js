/**
 * AniVault - Login / Registro Multi-Usuario (Google + Correo/Contraseña)
 * Diseño: Washi & Cobalt Editorial
 * Namespace: window.AniVault.views.login
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  const loginView = {
    mode: 'login', // 'login' | 'register'
    showPassword: false,

    render(container) {
      const isRegister = this.mode === 'register';

      container.innerHTML = `
        <div class="flex flex-col w-full max-w-md mx-auto items-center text-center py-4 pb-16">
          
          <!-- Logo oficial AniVault -->
          <div class="relative mb-3">
            <div class="relative w-20 h-20 bg-surface-container-lowest rounded-xl p-1.5 flex items-center justify-center border-[1.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B]">
              <img src="assets/logo.png" alt="AniVault Logo" class="w-full h-full object-contain rounded-lg"/>
            </div>
          </div>

          <h1 class="font-display font-extrabold text-2xl text-[#18181B] tracking-tight">
            AniVault
          </h1>
          <p class="text-xs text-on-surface-variant max-w-xs mt-1 leading-relaxed">
            Accede a tu biblioteca personal de anime sincronizada en todos tus dispositivos.
          </p>

          <!-- Card de Autenticación -->
          <div class="w-full mt-5 bg-surface-container-lowest rounded-xl p-5 border-[1.5px] border-[#18181B] shadow-[3px_3px_0px_#18181B] text-left flex flex-col gap-4">
            
            <!-- Selector Iniciar Sesión / Crear Cuenta -->
            <div class="grid grid-cols-2 gap-1 bg-surface-container-low p-1 rounded-xl border-[1.5px] border-[#18181B]">
              <button id="tab-auth-login" type="button" class="py-2 rounded-lg text-xs font-bold transition-all ${!isRegister ? 'bg-[#1D4ED8] text-white border-[1.5px] border-[#18181B] shadow-[1.5px_1.5px_0px_#18181B]' : 'text-on-surface-variant hover:text-[#18181B]'}">
                Iniciar Sesión
              </button>
              <button id="tab-auth-register" type="button" class="py-2 rounded-lg text-xs font-bold transition-all ${isRegister ? 'bg-[#1D4ED8] text-white border-[1.5px] border-[#18181B] shadow-[1.5px_1.5px_0px_#18181B]' : 'text-on-surface-variant hover:text-[#18181B]'}">
                Crear Cuenta
              </button>
            </div>

            <!-- Botón Google OAuth -->
            <button id="btn-login-google-action" type="button" class="w-full bg-surface-container-lowest hover:bg-surface-container-low text-[#18181B] py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2.5 border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"></path>
              </svg>
              <span>Continuar con Google</span>
            </button>

            <div class="flex items-center gap-3">
              <div class="h-[1.5px] flex-1 bg-[#18181B]/15"></div>
              <span class="text-[10px] font-mono font-bold uppercase text-outline">o con tu correo</span>
              <div class="h-[1.5px] flex-1 bg-[#18181B]/15"></div>
            </div>

            <!-- Formulario Correo + Contraseña -->
            <form id="auth-email-form" class="flex flex-col gap-3">
              ${isRegister ? `
                <div>
                  <label class="block text-[11px] font-bold text-[#18181B] uppercase mb-1" for="auth-username">Nombre / Apodo</label>
                  <input id="auth-username" type="text" placeholder="Ej. OtakuMaster" class="w-full bg-white px-3 py-2.5 rounded-lg text-xs text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"/>
                </div>
              ` : ''}

              <div>
                <label class="block text-[11px] font-bold text-[#18181B] uppercase mb-1" for="auth-email">Correo electrónico</label>
                <input id="auth-email" type="email" required placeholder="tu@correo.com" class="w-full bg-white px-3 py-2.5 rounded-lg text-xs text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"/>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-[#18181B] uppercase mb-1" for="auth-password">Contraseña</label>
                <div class="relative">
                  <input id="auth-password" type="${this.showPassword ? 'text' : 'password'}" required minlength="6" placeholder="Mínimo 6 caracteres" class="w-full bg-white pl-3 pr-10 py-2.5 rounded-lg text-xs text-[#18181B] placeholder:text-outline border-[1.5px] border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20"/>
                  <button id="btn-toggle-pw" type="button" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-[#18181B] p-1">
                    <span class="material-symbols-outlined text-[16px]">${this.showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div id="auth-feedback-box" class="hidden p-2.5 rounded-lg text-xs font-medium leading-relaxed border-[1.5px]"></div>

              <button id="btn-auth-submit" type="submit" class="w-full py-2.5 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#1e40af] text-white text-xs font-bold border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center justify-center gap-2 mt-1">
                <span class="material-symbols-outlined text-[18px]">${isRegister ? 'person_add' : 'login'}</span>
                <span>${isRegister ? 'Crear Mi Cuenta' : 'Entrar a Mi Biblioteca'}</span>
              </button>
            </form>
          </div>

          <!-- Modo Local (Opcional sin cuenta) -->
          <button id="btn-guest-mode" type="button" class="mt-4 py-2 px-4 bg-surface-container-low text-[#18181B] hover:text-[#1D4ED8] text-xs font-bold rounded-lg border-[1.5px] border-[#18181B] shadow-[2px_2px_0px_#18181B] active:translate-x-[1px] active:translate-y-[1px] active:shadow-none transition-all flex items-center gap-1.5 group">
            <span>Entrar sin cuenta (solo guardado en este dispositivo)</span>
            <span class="material-symbols-outlined text-[16px] transition-transform group-hover:translate-x-0.5">arrow_forward</span>
          </button>

        </div>
      `;

      this.bindEvents(container);
    },

    bindEvents(container) {
      const supabase = window.AniVault.supabaseService;
      const store = window.AniVault.store;

      const feedbackBox = container.querySelector('#auth-feedback-box');
      const showFeedback = (msg, isSuccess = false) => {
        if (!feedbackBox) return;
        feedbackBox.textContent = msg;
        feedbackBox.className = `p-2.5 rounded-lg text-xs font-medium leading-relaxed border-[1.5px] ${
          isSuccess
            ? 'bg-[#059669]/10 text-[#059669] border-[#059669]'
            : 'bg-[#ffdad6] text-[#93000a] border-[#ba1a1a]'
        }`;
        feedbackBox.classList.remove('hidden');
      };

      container.querySelector('#tab-auth-login')?.addEventListener('click', () => {
        this.mode = 'login';
        this.render(container);
      });

      container.querySelector('#tab-auth-register')?.addEventListener('click', () => {
        this.mode = 'register';
        this.render(container);
      });

      container.querySelector('#btn-toggle-pw')?.addEventListener('click', () => {
        this.showPassword = !this.showPassword;
        const pwInput = container.querySelector('#auth-password');
        const icon = container.querySelector('#btn-toggle-pw .material-symbols-outlined');
        if (pwInput) pwInput.type = this.showPassword ? 'text' : 'password';
        if (icon) icon.textContent = this.showPassword ? 'visibility_off' : 'visibility';
      });

      // Google OAuth
      container.querySelector('#btn-login-google-action')?.addEventListener('click', async () => {
        const btn = container.querySelector('#btn-login-google-action');
        if (btn) btn.disabled = true;
        const res = await supabase.signInWithGoogle();
        if (btn) btn.disabled = false;
        if (!res.success) {
          showFeedback(res.message || 'No se pudo iniciar sesión con Google.');
        }
      });

      // Email / Password Form
      container.querySelector('#auth-email-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = (container.querySelector('#auth-email')?.value || '').trim();
        const password = container.querySelector('#auth-password')?.value || '';
        const username = (container.querySelector('#auth-username')?.value || '').trim();
        const submitBtn = container.querySelector('#btn-auth-submit');

        if (!email || password.length < 6) {
          showFeedback('Introduce un correo válido y una contraseña de al menos 6 caracteres.');
          return;
        }

        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<span class="material-symbols-outlined text-[16px] animate-spin">progress_activity</span> Procesando...';
        }

        let res;
        if (this.mode === 'register') {
          res = await supabase.signUpWithEmail(email, password, username);
        } else {
          res = await supabase.signInWithEmail(email, password);
        }

        if (res.success) {
          if (res.needsEmailConfirmation) {
            showFeedback(res.message, true);
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.innerHTML = '<span class="material-symbols-outlined text-[18px]">person_add</span><span>Crear Mi Cuenta</span>';
            }
          } else {
            await store.setAuthUser(res.user || supabase.getCurrentUser());
            window.AniVault.ui.showToast('¡Sesión iniciada correctamente! ✨', 'success');
            window.location.hash = '#/biblioteca';
          }
        } else {
          showFeedback(res.message || 'No se pudo completar el acceso.');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = this.mode === 'register'
              ? '<span class="material-symbols-outlined text-[18px]">person_add</span><span>Crear Mi Cuenta</span>'
              : '<span class="material-symbols-outlined text-[18px]">login</span><span>Entrar a Mi Biblioteca</span>';
          }
        }
      });

      // Modo Local Invitado
      container.querySelector('#btn-guest-mode')?.addEventListener('click', async () => {
        localStorage.setItem('anivault_guest_mode', '1');
        await store.setAuthUser(null);
        window.AniVault.ui.showToast('Modo local activado (sin sincronización en la nube)', 'info');
        window.location.hash = '#/biblioteca';
      });
    }
  };

  window.AniVault.views.login = loginView;
})();
