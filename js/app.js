/**
 * AniVault - Global Application Orchestrator
 * Namespace: window.AniVault.app
 * Inicializa router, sincronización y telemetría de cabecera.
 */
window.AniVault = window.AniVault || {};

(function () {
  function initTheme() {
    const applyTheme = (theme) => {
      const isDark = theme === 'dark';
      document.documentElement.classList.toggle('dark', isDark);
      document.documentElement.classList.toggle('light', !isDark);

      const icon = document.getElementById('header-theme-icon');
      if (icon) {
        icon.textContent = isDark ? 'light_mode' : 'dark_mode';
      }

      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) {
        metaTheme.setAttribute('content', isDark ? '#0f111a' : '#fbf8fc');
      }
    };

    const current = localStorage.getItem('anivault_theme') === 'dark' ? 'dark' : 'light';
    applyTheme(current);

    window.AniVault.toggleTheme = () => {
      const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
      localStorage.setItem('anivault_theme', next);
      applyTheme(next);
    };

    const themeBtn = document.getElementById('header-theme-btn');
    if (themeBtn) {
      themeBtn.onclick = () => window.AniVault.toggleTheme();
    }
  }

  function updateHeaderTelemetry() {
    const syncBtn = document.getElementById('header-sync-btn');
    const syncIcon = document.getElementById('header-sync-icon');
    const syncText = document.getElementById('header-sync-text');
    const syncTextMobile = document.getElementById('header-sync-text-mobile');
    const avatarImg = document.getElementById('header-avatar-img');
    const avatarIcon = document.getElementById('header-avatar-icon');

    const supabase = window.AniVault.supabaseService;
    const store = window.AniVault.store;

    if (!store) return;

    const isAuthenticated = supabase && supabase.isAuthenticated();
    const authProfile = isAuthenticated ? supabase.getAuthUserProfile() : null;
    const user = store.getUser();

    if (avatarImg && avatarIcon) {
      if (user && user.avatarUrl) {
        avatarImg.src = user.avatarUrl;
        avatarImg.classList.remove('hidden');
        avatarIcon.classList.add('hidden');
      } else {
        avatarImg.classList.add('hidden');
        avatarIcon.classList.remove('hidden');
      }
    }

    if (syncIcon && syncText && syncTextMobile) {
      if (isAuthenticated) {
        syncIcon.textContent = 'cloud_done';
        syncIcon.className = 'material-symbols-outlined text-[15px] text-[#059669]';
        syncText.textContent = authProfile && authProfile.email ? authProfile.email : 'Cloud Activo';
        syncText.className = 'font-sans text-[11px] font-bold text-[#059669] hidden sm:inline max-w-[140px] truncate';
        syncTextMobile.textContent = 'Cloud';
        syncTextMobile.className = 'font-sans text-[11px] font-bold text-[#059669] sm:hidden';
      } else {
        syncIcon.textContent = 'cloud_off';
        syncIcon.className = 'material-symbols-outlined text-[15px] text-[#904d00]';
        syncText.textContent = 'Modo Local';
        syncText.className = 'font-sans text-[11px] font-bold text-[#904d00] hidden sm:inline';
        syncTextMobile.textContent = 'Local';
        syncTextMobile.className = 'font-sans text-[11px] font-bold text-[#904d00] sm:hidden';
      }
    }

    if (syncBtn) {
      syncBtn.onclick = () => {
        window.location.hash = isAuthenticated ? '#/perfil' : '#/login';
      };
    }
  }

  function initPWA() {
    window.AniVault.deferredInstallPrompt = null;

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent);
    const installBtn = document.getElementById('header-install-btn');

    const updateInstallVisibility = () => {
      if (!installBtn) return;
      if (isStandalone) {
        installBtn.classList.add('hidden');
        installBtn.classList.remove('flex');
        return;
      }
      // Visible tanto en PC como en móvil cuando aún no está instalada como app
      installBtn.classList.remove('hidden');
      installBtn.classList.add('flex');
    };

    window.AniVault.promptInstall = async () => {
      const promptEvent = window.AniVault.deferredInstallPrompt;
      if (promptEvent) {
        promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          window.AniVault.deferredInstallPrompt = null;
          updateInstallVisibility();
          window.AniVault.ui?.showToast('¡AniVault se está instalando como aplicación! 🚀', 'success');
        }
        return;
      }

      if (isStandalone) {
        window.AniVault.ui?.showToast('Ya estás usando AniVault como aplicación instalada ✅', 'info');
        return;
      }

      if (isIOS) {
        window.AniVault.ui?.showModal({
          title: 'Instalar AniVault en iPhone / iPad',
          message: 'En Safari, pulsa el botón Compartir (cuadrado con flecha hacia arriba) en la barra inferior y selecciona "Añadir a pantalla de inicio". Se instalará con su icono oficial de AniVault.',
          confirmText: 'Entendido'
        });
      } else if (/firefox/i.test(window.navigator.userAgent)) {
        window.AniVault.ui?.showModal({
          title: 'Instalar AniVault en PC',
          message: 'Firefox en PC no incluye instalación nativa de aplicaciones web (PWA). Para descargar AniVault como aplicación de escritorio en Windows/Mac con su icono oficial, abre esta misma URL en Google Chrome o Microsoft Edge y pulsa el botón "Instalar" (⊕) en la barra de direcciones.',
          confirmText: 'Entendido'
        });
      } else {
        window.AniVault.ui?.showModal({
          title: 'Instalar AniVault en PC o Móvil',
          message: 'En Chrome o Edge (PC), mira a la derecha de la barra de direcciones el icono de Instalar (pantalla con flecha) o abre el menú (⋮) → "Guardar y compartir" / "Aplicaciones" → "Instalar AniVault...".\n\nEn móvil Android: menú (⋮) → "Instalar aplicación".',
          confirmText: 'Entendido'
        });
      }
    };

    if (installBtn) {
      installBtn.onclick = () => window.AniVault.promptInstall();
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      window.AniVault.deferredInstallPrompt = e;
      updateInstallVisibility();
    });

    window.addEventListener('appinstalled', () => {
      window.AniVault.deferredInstallPrompt = null;
      if (installBtn) {
        installBtn.classList.add('hidden');
        installBtn.classList.remove('flex');
      }
      window.AniVault.ui?.showToast('¡AniVault instalada correctamente en tu dispositivo! 🎉', 'success');
    });

    updateInstallVisibility();

    // Registrar Service Worker para habilitar instalación PWA nativa
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('./sw.js').catch((err) => {
        console.warn('No se pudo registrar el Service Worker PWA:', err);
      });
    }
  }

  async function bootstrap() {
    const container = document.getElementById('app-container');
    if (!container) return;

    const supabase = window.AniVault.supabaseService;
    const store = window.AniVault.store;

    initTheme();
    initPWA();

    // 1. Recuperar sesión activa (Email o Google PKCE) antes de montar rutas
    if (supabase) {
      const user = await supabase.initSession();
      if (store) {
        await store.setAuthUser(user);
      }

      // Escuchar cambios futuros de cuenta (login / logout / OAuth)
      supabase.onAuthChange(async (changedUser) => {
        if (store) {
          await store.setAuthUser(changedUser);
        }
        updateHeaderTelemetry();
        if (window.AniVault.router) {
          window.AniVault.router.handleRoute();
        }
      });
    }

    // 2. Inicializar router ya con la sesión cargada
    if (window.AniVault.router) {
      window.AniVault.router.init(container);
    }

    updateHeaderTelemetry();

    // Escuchar cambios del store para mantener la cabecera sincronizada
    if (store) {
      store.subscribe(() => {
        updateHeaderTelemetry();
      });
    }

    console.log('🏯 AniVault iniciado correctamente en el namespace universal window.AniVault');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
