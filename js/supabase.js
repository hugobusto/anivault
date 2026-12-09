/**
 * AniVault - Cliente, Autenticación Multi-Usuario y Sincronización con Supabase
 * Namespace: window.AniVault.supabaseService
 */
window.AniVault = window.AniVault || {};

(function () {
  // Credenciales públicas del proyecto (seguras en frontend gracias a RLS por user_id)
  const DEFAULT_SUPABASE_URL = 'https://lmgpqvdgxosujoysreoh.supabase.co';
  const DEFAULT_SUPABASE_KEY = 'sb_publishable_f8ZYU_5P2mkdtnZsFnhEng_8-YsYO59';

  const STORAGE_KEYS = {
    LAST_SYNC_PREFIX: 'anivault_supabase_last_sync_'
  };

  function normalizeSupabaseUrl(rawUrl) {
    let url = (rawUrl || DEFAULT_SUPABASE_URL).trim();
    url = url.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
    return url || DEFAULT_SUPABASE_URL;
  }

  class SupabaseService {
    constructor() {
      this.client = null;
      this.url = normalizeSupabaseUrl(DEFAULT_SUPABASE_URL);
      this.key = DEFAULT_SUPABASE_KEY;
      this.currentUser = null;
      this.authListeners = new Set();
      this.initClient();
    }

    initClient() {
      if (this.url && this.key && window.supabase && typeof window.supabase.createClient === 'function') {
        try {
          this.client = window.supabase.createClient(this.url, this.key, {
            auth: {
              flowType: 'pkce',
              detectSessionInUrl: true,
              persistSession: true,
              autoRefreshToken: true
            }
          });
        } catch (err) {
          console.warn('Error al inicializar cliente Supabase:', err);
          this.client = null;
        }
      } else {
        this.client = null;
      }
    }

    isConfigured() {
      return Boolean(this.client);
    }

    isAuthenticated() {
      return Boolean(this.client && this.currentUser);
    }

    getCurrentUser() {
      return this.currentUser;
    }

    getAuthUserProfile() {
      if (!this.currentUser) return null;
      const meta = this.currentUser.user_metadata || {};
      const email = this.currentUser.email || '';
      const provider = (this.currentUser.app_metadata && this.currentUser.app_metadata.provider) || 'email';
      const fallbackName = email ? email.split('@')[0] : 'Usuario AniVault';
      return {
        id: this.currentUser.id,
        email,
        provider,
        username: meta.full_name || meta.name || meta.username || fallbackName,
        avatarUrl: meta.avatar_url || meta.picture || ''
      };
    }

    onAuthChange(cb) {
      this.authListeners.add(cb);
      return () => this.authListeners.delete(cb);
    }

    notifyAuthChange() {
      this.authListeners.forEach(cb => {
        try { cb(this.currentUser); } catch (e) { console.error('Error en authListener:', e); }
      });
    }

    async initSession() {
      if (!this.client) return null;
      try {
        const { data, error } = await this.client.auth.getSession();
        if (error) {
          console.warn('Error leyendo sesión Supabase:', error.message);
        }
        this.currentUser = data && data.session ? data.session.user : null;

        // Limpiar ?code=... de la URL tras PKCE OAuth si existe
        if (window.location.search && window.location.search.includes('code=')) {
          const cleanUrl = window.location.pathname + (window.location.hash || '#/biblioteca');
          window.history.replaceState({}, document.title, cleanUrl);
        }

        // Escuchar cambios futuros de sesión (login, logout, refresh token)
        if (!this._authSubscribed) {
          this._authSubscribed = true;
          this.client.auth.onAuthStateChange((_event, session) => {
            const newUser = session ? session.user : null;
            const prevId = this.currentUser ? this.currentUser.id : null;
            const nextId = newUser ? newUser.id : null;
            this.currentUser = newUser;
            if (prevId !== nextId) {
              this.notifyAuthChange();
            }
          });
        }

        return this.currentUser;
      } catch (err) {
        console.warn('Error inicializando sesión:', err);
        this.currentUser = null;
        return null;
      }
    }

    // --- AUTENTICACIÓN (GOOGLE & EMAIL/CONTRASEÑA) ---

    async signUpWithEmail(email, password, username = '') {
      if (!this.client) return { success: false, message: 'Cliente Supabase no disponible.' };
      try {
        const cleanEmail = (email || '').trim().toLowerCase();
        const { data, error } = await this.client.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin + '/',
            data: {
              username: (username || '').trim() || cleanEmail.split('@')[0]
            }
          }
        });

        if (error) {
          return { success: false, message: this.translateAuthError(error.message) };
        }

        // Si Supabase tiene confirmación por email activada, session viene null hasta confirmar
        if (data.user && !data.session) {
          return {
            success: true,
            needsEmailConfirmation: true,
            message: '¡Cuenta creada! Revisa tu bandeja de entrada (y spam) para confirmar tu correo electrónico y luego inicia sesión.'
          };
        }

        this.currentUser = data.session ? data.session.user : data.user;
        this.notifyAuthChange();
        return { success: true, needsEmailConfirmation: false, user: this.currentUser };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    async signInWithEmail(email, password) {
      if (!this.client) return { success: false, message: 'Cliente Supabase no disponible.' };
      try {
        const cleanEmail = (email || '').trim().toLowerCase();
        const { data, error } = await this.client.auth.signInWithPassword({
          email: cleanEmail,
          password
        });

        if (error) {
          return { success: false, message: this.translateAuthError(error.message) };
        }

        this.currentUser = data.session ? data.session.user : data.user;
        this.notifyAuthChange();
        return { success: true, user: this.currentUser };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    async signInWithGoogle() {
      if (!this.client) return { success: false, message: 'Cliente Supabase no disponible.' };
      if (window.location.protocol === 'file:') {
        return {
          success: false,
          message: 'El inicio de sesión con Google requiere abrir AniVault desde una URL web (https://...vercel.app o localhost).'
        };
      }
      try {
        const { error } = await this.client.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin + '/'
          }
        });
        if (error) {
          return { success: false, message: this.translateAuthError(error.message) };
        }
        return { success: true };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    async signOut() {
      if (this.client) {
        try {
          await this.client.auth.signOut();
        } catch (err) {
          console.warn('Error al cerrar sesión:', err);
        }
      }
      this.currentUser = null;
      this.notifyAuthChange();
    }

    translateAuthError(msg = '') {
      const m = msg.toLowerCase();
      if (m.includes('invalid login credentials')) return 'Correo o contraseña incorrectos.';
      if (m.includes('email not confirmed')) return 'Debes confirmar tu correo electrónico antes de iniciar sesión (revisa tu bandeja de entrada o spam).';
      if (m.includes('user already registered')) return 'Ya existe una cuenta registrada con este correo. Prueba a iniciar sesión.';
      if (m.includes('password should be at least')) return 'La contraseña debe tener al menos 6 caracteres.';
      if (m.includes('provider is not enabled') || m.includes('unsupported provider')) {
        return 'El inicio de sesión con Google aún no está activado en el panel de Supabase (Authentication > Providers > Google).';
      }
      if (m.includes('unable to validate email address')) return 'Introduce un correo electrónico válido.';
      if (m.includes('rate limit')) return 'Demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo.';
      return msg;
    }

    // --- OPERACIONES DE BASE DE DATOS AISLADAS POR USER_ID ---

    async testConnection() {
      if (!this.isConfigured()) {
        return { success: false, message: 'Cliente Supabase no inicializado.' };
      }
      if (!this.currentUser) {
        return { success: false, message: 'Inicia sesión para comprobar la sincronización privada de tu biblioteca.' };
      }
      try {
        const { error } = await this.client.from('animes').select('id').eq('user_id', this.currentUser.id).limit(1);
        if (error) {
          return { success: false, message: `Error de Supabase: ${error.message}` };
        }
        return { success: true, message: `¡Conectado como ${this.currentUser.email}! Tu biblioteca privada está sincronizada.` };
      } catch (err) {
        return { success: false, message: `No se pudo conectar: ${err.message}` };
      }
    }

    async fetchAllAnimes() {
      if (!this.isAuthenticated()) return null;
      try {
        const { data, error } = await this.client
          .from('animes')
          .select('*')
          .eq('user_id', this.currentUser.id)
          .order('updated_at', { ascending: false });

        if (error) throw error;
        return (data || []).map(row => {
          const movies = Array.isArray(row.movies) ? row.movies : [];
          return {
            id: row.id,
            title: row.title,
            altTitle: row.alt_title,
            studio: row.studio,
            genres: row.genres,
            status: row.status,
            coverUrl: row.cover_url,
            bannerUrl: row.banner_url,
            seasons: row.seasons || [],
            movies,
            ovasCount: movies.filter(m => m && m.type === 'ova').length,
            rating: Number(row.rating) || 0,
            favorite: Boolean(row.favorite),
            notes: row.notes || '',
            updatedAt: row.updated_at
          };
        });
      } catch (err) {
        console.warn('Error al obtener animes de Supabase:', err);
        return null;
      }
    }

    async upsertAnime(anime) {
      if (!this.isAuthenticated()) return false;
      try {
        const payload = {
          user_id: this.currentUser.id,
          id: anime.id,
          title: anime.title,
          alt_title: anime.altTitle || '',
          studio: anime.studio || '',
          genres: anime.genres || '',
          status: anime.status || 'airing',
          cover_url: anime.coverUrl || '',
          // No duplicar banner_url si coincide con cover_url (detailView usa coverUrl como respaldo)
          banner_url: (anime.bannerUrl && anime.bannerUrl !== anime.coverUrl) ? anime.bannerUrl : '',
          seasons: anime.seasons || [],
          movies: anime.movies || [],
          rating: anime.rating || 0,
          favorite: Boolean(anime.favorite),
          notes: anime.notes || '',
          updated_at: new Date().toISOString()
        };
        const { error } = await this.client.from('animes').upsert(payload, { onConflict: 'user_id,id' });
        if (error) throw error;
        localStorage.setItem(STORAGE_KEYS.LAST_SYNC_PREFIX + this.currentUser.id, new Date().toISOString());
        return true;
      } catch (err) {
        console.warn('Error al guardar anime en Supabase:', err);
        return false;
      }
    }

    async deleteAnime(id) {
      if (!this.isAuthenticated()) return false;
      try {
        const { error } = await this.client
          .from('animes')
          .delete()
          .eq('id', id)
          .eq('user_id', this.currentUser.id);
        if (error) throw error;
        localStorage.setItem(STORAGE_KEYS.LAST_SYNC_PREFIX + this.currentUser.id, new Date().toISOString());
        return true;
      } catch (err) {
        console.warn('Error al eliminar anime de Supabase:', err);
        return false;
      }
    }

    async deleteAllForUser() {
      if (!this.isAuthenticated()) return false;
      try {
        const { error } = await this.client
          .from('animes')
          .delete()
          .eq('user_id', this.currentUser.id);
        if (error) throw error;
        localStorage.setItem(STORAGE_KEYS.LAST_SYNC_PREFIX + this.currentUser.id, new Date().toISOString());
        return true;
      } catch (err) {
        console.warn('Error al vaciar biblioteca en Supabase:', err);
        return false;
      }
    }

    async syncAll(localAnimes) {
      if (!this.isAuthenticated()) return { success: false, message: 'Debes iniciar sesión para sincronizar.' };
      try {
        if (!localAnimes || localAnimes.length === 0) {
          await this.deleteAllForUser();
          const now = new Date().toISOString();
          localStorage.setItem(STORAGE_KEYS.LAST_SYNC_PREFIX + this.currentUser.id, now);
          return { success: true, timestamp: now };
        }

        const rows = localAnimes.map(a => ({
          user_id: this.currentUser.id,
          id: a.id,
          title: a.title,
          alt_title: a.altTitle || '',
          studio: a.studio || '',
          genres: a.genres || '',
          status: a.status || 'airing',
          cover_url: a.coverUrl || '',
          banner_url: (a.bannerUrl && a.bannerUrl !== a.coverUrl) ? a.bannerUrl : '',
          seasons: a.seasons || [],
          movies: a.movies || [],
          rating: a.rating || 0,
          favorite: Boolean(a.favorite),
          notes: a.notes || '',
          updated_at: a.updatedAt || new Date().toISOString()
        }));

        const { error } = await this.client.from('animes').upsert(rows, { onConflict: 'user_id,id' });
        if (error) throw error;
        const now = new Date().toISOString();
        localStorage.setItem(STORAGE_KEYS.LAST_SYNC_PREFIX + this.currentUser.id, now);
        return { success: true, timestamp: now };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    getLastSync() {
      if (!this.currentUser) return null;
      return localStorage.getItem(STORAGE_KEYS.LAST_SYNC_PREFIX + this.currentUser.id);
    }

    async fetchUserProfile() {
      if (!this.isAuthenticated()) return null;
      try {
        const { data, error } = await this.client
          .from('user_settings')
          .select('username, avatar_url, level_title, updated_at')
          .eq('id', this.currentUser.id)
          .maybeSingle();
        if (error) throw error;
        return data ? {
          username: data.username,
          avatarUrl: data.avatar_url,
          levelTitle: data.level_title,
          updatedAt: data.updated_at
        } : null;
      } catch (err) {
        console.warn('Error obteniendo perfil de Supabase:', err);
        return null;
      }
    }

    async upsertUserProfile(userPatch = {}) {
      if (!this.isAuthenticated()) return false;
      try {
        const payload = {
          id: this.currentUser.id,
          username: userPatch.username || 'Mi Perfil',
          avatar_url: userPatch.avatarUrl || '',
          level_title: userPatch.levelTitle || '',
          updated_at: new Date().toISOString()
        };
        const { error } = await this.client.from('user_settings').upsert(payload, { onConflict: 'id' });
        if (error) throw error;
        return true;
      } catch (err) {
        console.warn('Error guardando perfil en Supabase:', err);
        return false;
      }
    }
  }

  window.AniVault.supabaseService = new SupabaseService();
})();
