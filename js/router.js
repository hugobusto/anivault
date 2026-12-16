/**
 * AniVault - Universal SPA Router
 * Namespace: window.AniVault.router
 */
window.AniVault = window.AniVault || {};
window.AniVault.views = window.AniVault.views || {};

(function () {
  class Router {
    constructor() {
      this.container = null;
      this.currentPath = '';
    }

    init(containerElement) {
      this.container = containerElement;
      window.addEventListener('hashchange', () => this.handleRoute());
      
      if (!window.location.hash || window.location.hash === '#/') {
        window.location.hash = '#/biblioteca';
      } else {
        this.handleRoute();
      }
    }

    parseHash() {
      const hash = (window.location.hash || '').slice(2) || 'biblioteca';
      const [path, queryString] = hash.split('?');
      const params = new URLSearchParams(queryString || '');
      return { path: path.toLowerCase(), params };
    }

    handleRoute() {
      let { path, params } = this.parseHash();
      const supabase = window.AniVault.supabaseService;
      const isAuthenticated = supabase && supabase.isAuthenticated();
      const isGuest = localStorage.getItem('anivault_guest_mode') === '1';

      // Guardia de sesión: exigir login salvo que haya sesión activa o modo local elegido
      if (!isAuthenticated && !isGuest && path !== 'login') {
        window.location.hash = '#/login';
        return;
      }

      if (isAuthenticated && path === 'login') {
        window.location.hash = '#/biblioteca';
        return;
      }

      this.currentPath = path;

      // Mostrar u ocultar barra inferior según si estamos en login sin sesión
      const bottomNav = document.getElementById('main-bottom-nav');
      if (bottomNav) {
        if (path === 'login' && !isAuthenticated) {
          bottomNav.classList.add('hidden');
        } else {
          bottomNav.classList.remove('hidden');
        }
      }

      const views = window.AniVault.views;
      const routeMap = {
        'biblioteca': views.library,
        'favoritos': views.favorites,
        'anadir': views.add,
        'detalle': views.detail,
        'perfil': views.profile,
        'login': views.login
      };

      const view = routeMap[path] || views.library;

      // Actualizar título en el Header
      const sectionLabel = document.getElementById('header-section-label');
      if (sectionLabel) {
        const titles = {
          'biblioteca': 'Biblioteca',
          'favoritos': 'Mis Favoritos',
          'anadir': 'Nueva Entrada',
          'detalle': 'Ficha de Detalle',
          'perfil': 'Perfil & Sincronización',
          'login': 'Bienvenida'
        };
        sectionLabel.textContent = titles[path] || 'AniVault';
      }

      // Actualizar tabs activas en la barra de navegación inferior
      document.querySelectorAll('.nav-tab').forEach(tab => {
        const navTarget = tab.getAttribute('data-nav');
        if (navTarget === path) {
          tab.className = 'nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-1 transition-all text-[#1D4ED8] font-bold';
        } else {
          tab.className = 'nav-tab flex flex-col items-center justify-center min-w-[56px] min-h-[44px] gap-1 transition-all text-on-surface-variant hover:text-[#18181B]';
        }
      });

      if (this.container && view && typeof view.render === 'function') {
        window.scrollTo(0, 0);
        view.render(this.container, params);
      }
    }

    refreshCurrentView() {
      if (!this.container) return;
      if (this.currentPath !== 'biblioteca' && this.currentPath !== 'favoritos') return;
      const views = window.AniVault.views;
      const view = this.currentPath === 'favoritos' ? views.favorites : views.library;
      if (view && typeof view.render === 'function') {
        view.render(this.container);
      }
    }

    navigate(path, params = {}) {
      let query = '';
      const entries = Object.entries(params);
      if (entries.length > 0) {
        query = '?' + entries.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
      }
      window.location.hash = `#/${path}${query}`;
    }
  }

  window.AniVault.router = new Router();
})();
