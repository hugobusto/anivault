/**
 * AniVault - Unified Reactive Store
 * Namespace: window.AniVault.store
 * Catálogo vacío por defecto para inserción manual limpia.
 */
window.AniVault = window.AniVault || {};

(function () {
  const STORAGE_KEY_ANIMES_PREFIX = 'anivault_library_v4_';
  const STORAGE_KEY_USER_PREFIX = 'anivault_user_v4_';

  class Store {
    constructor() {
      this.animes = [];
      this.user = {};
      this.activeUserId = 'guest';
      this.listeners = new Set();
      this.init();
    }

    getKeys() {
      const uid = this.activeUserId || 'guest';
      return {
        animesKey: STORAGE_KEY_ANIMES_PREFIX + uid,
        userKey: STORAGE_KEY_USER_PREFIX + uid
      };
    }

    init() {
      // Limpiar versiones antiguas compartidas/sin aislar
      localStorage.removeItem('anivault_library_data_v2');
      localStorage.removeItem('anivault_user_data_v2');
      localStorage.removeItem('anivault_library_data');
      localStorage.removeItem('anivault_user_data');
      localStorage.removeItem('anivault_library_data_v3');
      localStorage.removeItem('anivault_user_data_v3');

      this.loadForNamespace('guest');
    }

    loadForNamespace(uid, profileHint = null) {
      this.activeUserId = uid || 'guest';
      const { animesKey, userKey } = this.getKeys();
      const seed = window.AniVault.seedData || { SEED_ANIMES: [], DEFAULT_USER: {} };

      const localAnimes = localStorage.getItem(animesKey);
      if (localAnimes) {
        try {
          this.animes = JSON.parse(localAnimes);
        } catch (e) {
          this.animes = [];
        }
      } else {
        this.animes = [];
      }

      const localUser = localStorage.getItem(userKey);
      let parsedUser = {};
      if (localUser) {
        try {
          parsedUser = JSON.parse(localUser);
        } catch (e) {
          parsedUser = {};
        }
      }

      this.user = {
        ...(seed.DEFAULT_USER || {}),
        ...parsedUser
      };

      if (profileHint) {
        if (profileHint.username && (!parsedUser.username || parsedUser.username === 'Mi Perfil AniVault')) {
          this.user.username = profileHint.username;
        }
        if (profileHint.avatarUrl && !parsedUser.avatarUrl) {
          this.user.avatarUrl = profileHint.avatarUrl;
        }
        if (profileHint.email) {
          this.user.email = profileHint.email;
        }
      }

      this.saveLocal();
    }

    async setAuthUser(authUser) {
      const supabase = window.AniVault.supabaseService;
      if (authUser && authUser.id) {
        localStorage.removeItem('anivault_guest_mode');
        const hint = supabase ? supabase.getAuthUserProfile() : null;
        this.loadForNamespace(authUser.id, hint);
        await this.syncWithSupabaseBackground();
        if (supabase) {
          const cloudProfile = await supabase.fetchUserProfile();
          if (cloudProfile) {
            if (cloudProfile.username) this.user.username = cloudProfile.username;
            if (cloudProfile.avatarUrl) this.user.avatarUrl = cloudProfile.avatarUrl;
            this.saveLocal();
          }
        }
      } else {
        this.loadForNamespace('guest');
      }
    }

    saveLocal() {
      const { animesKey, userKey } = this.getKeys();
      localStorage.setItem(animesKey, JSON.stringify(this.animes));
      localStorage.setItem(userKey, JSON.stringify(this.user));
      this.notify();
    }

    subscribe(callback) {
      this.listeners.add(callback);
      return () => this.listeners.delete(callback);
    }

    notify() {
      this.listeners.forEach(cb => {
        try { cb(this); } catch (e) { console.error('Error en listener de Store:', e); }
      });
    }

    async syncWithSupabaseBackground() {
      const supabase = window.AniVault.supabaseService;
      if (!supabase || !supabase.isAuthenticated()) return;
      try {
        const cloudAnimes = await supabase.fetchAllAnimes();
        // Siempre reemplazar con la versión de la nube, aunque esté vacía.
        // Esto garantiza que si se borra algo en otro dispositivo, se propague aquí.
        if (cloudAnimes !== null) {
          this.animes = cloudAnimes;
          this.saveLocal();
          if (window.AniVault.router && typeof window.AniVault.router.refreshCurrentView === 'function') {
            window.AniVault.router.refreshCurrentView();
          }
          // Si hay registros pesados antiguos en Supabase, optimizarlos en segundo plano
          if (this.hasHeavyMedia()) {
            this.optimizeDatabaseStorage({ silent: true });
          }
        }
      } catch (err) {
        console.warn('Sync background falló:', err);
      }
    }

    // Descarga la nube y reemplaza el estado local — para "Sincronizar desde la nube"
    async pullFromCloud() {
      const supabase = window.AniVault.supabaseService;
      if (!supabase || !supabase.isAuthenticated()) {
        return { success: false, simulated: true };
      }
      try {
        const cloudAnimes = await supabase.fetchAllAnimes();
        if (cloudAnimes !== null) {
          this.animes = cloudAnimes;
          this.saveLocal();
          this.notify();
          return { success: true };
        }
        return { success: false, message: 'No se pudo obtener datos de Supabase.' };
      } catch (err) {
        return { success: false, message: err.message };
      }
    }

    // --- CRUD ANIMES ---

    getAnimes({ filter = 'all', search = '', sort = 'rating', genre = 'all', format = 'all' } = {}) {
      let result = [...this.animes];

      // Filtro de estado
      if (filter === 'airing') {
        result = result.filter(a => a.status === 'airing');
      } else if (filter === 'completed') {
        result = result.filter(a => a.status === 'completed');
      } else if (filter === 'planning') {
        result = result.filter(a => a.status === 'planning');
      } else if (filter === 'dropped') {
        result = result.filter(a => a.status === 'dropped');
      } else if (filter === 'favorites') {
        result = result.filter(a => Boolean(a.favorite));
      }

      // Filtro por género
      if (genre && genre !== 'all') {
        const gLower = genre.toLowerCase();
        result = result.filter(a => (a.genres && a.genres.toLowerCase().includes(gLower)));
      }

      // Filtro por formato
      if (format && format !== 'all') {
        if (format === 'movies') {
          result = result.filter(a => a.movies && a.movies.some(m => (m.type || 'movie') === 'movie'));
        } else if (format === 'ovas') {
          result = result.filter(a => (a.movies && a.movies.some(m => m.type === 'ova')) || (a.ovasCount && a.ovasCount > 0));
        }
      }

      // Buscador
      if (search && search.trim()) {
        const q = search.trim().toLowerCase();
        result = result.filter(a => 
          (a.title && a.title.toLowerCase().includes(q)) ||
          (a.altTitle && a.altTitle.toLowerCase().includes(q)) ||
          (a.studio && a.studio.toLowerCase().includes(q)) ||
          (a.genres && a.genres.toLowerCase().includes(q))
        );
      }

      // Ordenación
      if (sort === 'rating') {
        result.sort((a, b) => (Number(b.rating) || 0) - (Number(a.rating) || 0));
      } else if (sort === 'title') {
        result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      } else if (sort === 'updated') {
        result.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
      } else if (sort === 'episodes') {
        result.sort((a, b) => {
          const epA = (a.seasons && a.seasons[0]) ? a.seasons[0].totalEps || 0 : 0;
          const epB = (b.seasons && b.seasons[0]) ? b.seasons[0].totalEps || 0 : 0;
          return epB - epA;
        });
      }

      return result;
    }

    getAnimeById(id) {
      return this.animes.find(a => a.id === id);
    }

    async sanitizeMediaPayload(target) {
      const ui = window.AniVault.ui;
      if (!target || typeof target !== 'object') return target;

      const origCover = target.coverUrl;
      if (target.bannerUrl && target.bannerUrl === origCover) {
        target.bannerUrl = '';
      }

      if (ui && typeof ui.compressImage === 'function') {
        if (typeof target.coverUrl === 'string' && target.coverUrl.startsWith('data:image/') && target.coverUrl.length > 25000) {
          target.coverUrl = await ui.compressImage(target.coverUrl, { maxDimension: 360, quality: 0.72, skipUnderBytes: 20000 });
        }
        if (typeof target.bannerUrl === 'string' && target.bannerUrl.startsWith('data:image/') && target.bannerUrl.length > 25000) {
          target.bannerUrl = await ui.compressImage(target.bannerUrl, { maxDimension: 360, quality: 0.72, skipUnderBytes: 20000 });
        }
      }
      return target;
    }

    async addAnime(animeData) {
      const id = animeData.id || (animeData.title || 'anime').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `anime-${Date.now()}`;
      const newAnime = await this.sanitizeMediaPayload({
        id,
        title: animeData.title,
        altTitle: animeData.altTitle || '',
        studio: animeData.studio || '',
        genres: animeData.genres || '',
        status: animeData.status || 'airing',
        coverUrl: animeData.coverUrl || 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&q=80',
        bannerUrl: (animeData.bannerUrl && animeData.bannerUrl !== animeData.coverUrl) ? animeData.bannerUrl : '',
        rating: Number(animeData.rating) || 8.0,
        favorite: Boolean(animeData.favorite),
        notes: animeData.notes || '',
        seasons: animeData.seasons && animeData.seasons.length > 0 ? animeData.seasons : [
          { name: 'Temporada 1', currentEp: 1, totalEps: Number(animeData.totalEps) || 12, status: animeData.status || 'airing' }
        ],
        movies: animeData.movies || [],
        ovasCount: Number(animeData.ovasCount) || 0,
        updatedAt: new Date().toISOString()
      });

      this.animes.unshift(newAnime);
      this.saveLocal();

      const supabase = window.AniVault.supabaseService;
      if (supabase && supabase.isAuthenticated()) {
        supabase.upsertAnime(newAnime);
      }

      return newAnime;
    }

    async updateAnime(id, patch) {
      const index = this.animes.findIndex(a => a.id === id);
      if (index === -1) return null;

      const cleanPatch = { ...(patch || {}) };
      if (cleanPatch.coverUrl || cleanPatch.bannerUrl) {
        await this.sanitizeMediaPayload(cleanPatch);
      }

      this.animes[index] = {
        ...this.animes[index],
        ...cleanPatch,
        updatedAt: new Date().toISOString()
      };

      const updated = this.animes[index];
      this.saveLocal();

      const supabase = window.AniVault.supabaseService;
      if (supabase && supabase.isAuthenticated()) {
        supabase.upsertAnime(updated);
      }

      return updated;
    }

    async deleteAnime(id) {
      this.animes = this.animes.filter(a => a.id !== id);
      this.saveLocal();

      const supabase = window.AniVault.supabaseService;
      if (supabase && supabase.isAuthenticated()) {
        await supabase.deleteAnime(id);
      }
    }

    async toggleFavorite(id) {
      const anime = this.getAnimeById(id);
      if (!anime) return false;
      const newStatus = !anime.favorite;
      await this.updateAnime(id, { favorite: newStatus });
      return newStatus;
    }

    async updateEpisode(id, seasonIndex = 0, delta = 1) {
      const anime = this.getAnimeById(id);
      if (!anime || !anime.seasons || !anime.seasons[seasonIndex]) return null;

      const seasons = JSON.parse(JSON.stringify(anime.seasons));
      const targetSeason = seasons[seasonIndex];
      let nextEp = (Number(targetSeason.currentEp) || 0) + delta;

      if (nextEp < 0) nextEp = 0;
      if (targetSeason.totalEps && nextEp > targetSeason.totalEps) {
        nextEp = targetSeason.totalEps;
      }

      targetSeason.currentEp = nextEp;
      if (targetSeason.totalEps && nextEp >= targetSeason.totalEps) {
        targetSeason.status = 'completed';
      } else {
        targetSeason.status = 'airing';
      }

      const updated = await this.updateAnime(id, { seasons });
      return {
        anime: updated,
        season: targetSeason,
        seasonIndex,
        currentEp: nextEp,
        totalEps: targetSeason.totalEps || 12,
        percent: targetSeason.totalEps ? Math.min(100, Math.round((nextEp / targetSeason.totalEps) * 100)) : 0
      };
    }

    async setEpisode(id, seasonIndex = 0, epNumber) {
      const anime = this.getAnimeById(id);
      if (!anime || !anime.seasons || !anime.seasons[seasonIndex]) return null;

      const seasons = JSON.parse(JSON.stringify(anime.seasons));
      const targetSeason = seasons[seasonIndex];
      targetSeason.currentEp = Math.max(0, Number(epNumber));
      if (targetSeason.totalEps && targetSeason.currentEp >= targetSeason.totalEps) {
        targetSeason.status = 'completed';
      } else {
        targetSeason.status = 'airing';
      }

      const updated = await this.updateAnime(id, { seasons });
      return {
        anime: updated,
        season: targetSeason,
        seasonIndex,
        currentEp: targetSeason.currentEp,
        totalEps: targetSeason.totalEps || 12,
        percent: targetSeason.totalEps ? Math.min(100, Math.round((targetSeason.currentEp / targetSeason.totalEps) * 100)) : 0
      };
    }

    async addSeason(id, seasonData) {
      const anime = this.getAnimeById(id);
      if (!anime) return null;
      const seasons = [...(anime.seasons || [])];
      seasons.push({
        name: seasonData.name || `Temporada ${seasons.length + 1}`,
        currentEp: 0,
        totalEps: Number(seasonData.totalEps) || 12,
        status: 'planning'
      });
      return await this.updateAnime(id, { seasons });
    }

    async addMovie(id, movieData) {
      const anime = this.getAnimeById(id);
      if (!anime) return null;
      const movies = [...(anime.movies || [])];
      const itemType = movieData.type === 'ova' ? 'ova' : 'movie';
      movies.push({
        type: itemType,
        title: movieData.title,
        duration: movieData.duration || (itemType === 'ova' ? '24m' : '1h 45m'),
        synopsis: movieData.synopsis || '',
        completed: Boolean(movieData.completed)
      });
      const ovasCount = movies.filter(m => m.type === 'ova').length;
      return await this.updateAnime(id, { movies, ovasCount });
    }

    async toggleMovieStatus(id, movieIndex = 0) {
      const anime = this.getAnimeById(id);
      if (!anime || !anime.movies || !anime.movies[movieIndex]) return null;

      const movies = JSON.parse(JSON.stringify(anime.movies));
      movies[movieIndex].completed = !movies[movieIndex].completed;
      return await this.updateAnime(id, { movies });
    }

    // --- METRICS BENTO ---

    getMetrics() {
      let totalWatchedMinutes = 0;
      let totalEpisodesWatched = 0;
      let totalSeasons = 0;
      let ratingsSum = 0;
      let ratedCount = 0;
      const genreCounts = {};
      let genreMentions = 0;

      this.animes.forEach(a => {
        if (Array.isArray(a.seasons)) {
          totalSeasons += a.seasons.length;
          a.seasons.forEach(s => {
            const ep = Number(s.currentEp) || 0;
            totalEpisodesWatched += ep;
            totalWatchedMinutes += ep * 24;
          });
        }
        if (Array.isArray(a.movies)) {
          a.movies.forEach(m => {
            if (m.completed) totalWatchedMinutes += 105;
          });
        }
        if (a.rating && a.rating > 0) {
          ratingsSum += Number(a.rating);
          ratedCount++;
        }
        if (a.genres && typeof a.genres === 'string') {
          a.genres
            .split(/[,•/|;]+/)
            .map(g => g.trim())
            .filter(Boolean)
            .forEach(g => {
              genreCounts[g] = (genreCounts[g] || 0) + 1;
              genreMentions++;
            });
        }
      });

      const sortedGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]);
      const topGenre = sortedGenres.length > 0
        ? sortedGenres.slice(0, 2).map(([g]) => g).join(' / ')
        : 'Sin géneros aún';
      const topGenrePercent = sortedGenres.length > 0 && genreMentions > 0
        ? Math.round((sortedGenres[0][1] / Math.max(1, this.animes.length)) * 100)
        : 0;

      const totalHours = Math.round(totalWatchedMinutes / 60);
      const avgRating = ratedCount > 0 ? (ratingsSum / ratedCount).toFixed(1) : '0.0';

      return {
        totalHours,
        totalEpisodesWatched,
        totalSeasons,
        avgRating,
        topGenre,
        topGenrePercent,
        totalAnimes: this.animes.length,
        favoritesCount: this.animes.filter(a => a.favorite).length
      };
    }

    getRankInfo() {
      const seed = window.AniVault.seedData || {};
      if (typeof seed.getRankProgress === 'function') {
        return seed.getRankProgress(this.animes.length);
      }
      return {
        current: { minAnimes: 0, level: 1, title: 'Visitante del Portal' },
        next: null,
        count: this.animes.length,
        remaining: 0,
        progressPercent: 100,
        totalRanks: 1,
        formattedLabel: 'Nivel 1 · Visitante del Portal'
      };
    }

    getUser() {
      const rankInfo = this.getRankInfo();
      return {
        ...this.user,
        levelTitle: rankInfo.formattedLabel
      };
    }

    updateUser(patch) {
      // El rango/título otaku se calcula automáticamente y nunca se sobreescribe manualmente
      const safePatch = { ...(patch || {}) };
      delete safePatch.levelTitle;
      const rankInfo = this.getRankInfo();
      this.user = { ...this.user, ...safePatch, levelTitle: rankInfo.formattedLabel };
      this.saveLocal();

      const supabase = window.AniVault.supabaseService;
      if (supabase && supabase.isAuthenticated()) {
        supabase.upsertUserProfile(this.user);
      }
      return this.getUser();
    }

    async clearAll() {
      const seed = window.AniVault.seedData || { DEFAULT_USER: {} };
      this.animes = [];
      this.user = { ...(seed.DEFAULT_USER || {}), email: this.user.email };
      this.saveLocal();
      const supabase = window.AniVault.supabaseService;
      if (supabase && supabase.isAuthenticated()) {
        await supabase.deleteAllForUser();
      }
    }

    exportBackup() {
      const backupData = {
        version: '3.0',
        timestamp: new Date().toISOString(),
        user: this.user,
        animes: this.animes
      };
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `anivault_backup_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    importBackup(jsonString) {
      try {
        const data = JSON.parse(jsonString);
        if (Array.isArray(data.animes)) {
          this.animes = data.animes;
          const seed = window.AniVault.seedData || { DEFAULT_USER: {} };
          if (data.user) {
            this.user = { ...(seed.DEFAULT_USER || {}), ...data.user };
          }
          this.saveLocal();
          if (this.hasHeavyMedia()) {
            this.optimizeDatabaseStorage({ silent: true });
          } else {
            const supabase = window.AniVault.supabaseService;
            if (supabase && supabase.isAuthenticated()) {
              supabase.syncAll(this.animes);
            }
          }
          return { success: true, count: this.animes.length };
        }
        return { success: false, message: 'El archivo JSON no tiene un formato válido de AniVault.' };
      } catch (err) {
        return { success: false, message: `Error al leer el archivo: ${err.message}` };
      }
    }

    // triggerSync ahora hace PULL (descarga nube → local) para que el botón 🔄
    // en cualquier dispositivo traiga el estado real de Supabase, incluyendo borrados.
    async triggerSync() {
      const supabase = window.AniVault.supabaseService;
      if (supabase && supabase.isAuthenticated()) {
        return await this.pullFromCloud();
      } else {
        await new Promise(r => setTimeout(r, 600));
        this.user.lastSync = new Date().toISOString();
        this.saveLocal();
        return { success: true, simulated: true, timestamp: this.user.lastSync };
      }
    }

    // uploadToCloud: sube el catálogo local a Supabase (usado en Perfil → "Subir catálogo")
    async uploadToCloud() {
      const supabase = window.AniVault.supabaseService;
      if (!supabase || !supabase.isAuthenticated()) {
        return { success: false, message: 'Inicia sesión para subir tu biblioteca a la nube.' };
      }
      return await supabase.syncAll(this.animes);
    }

    getEstimatedStorageStats() {
      const animesBytes = JSON.stringify(this.animes || []).length;
      const userBytes = JSON.stringify(this.user || {}).length;
      const totalBytes = animesBytes + userBytes;
      const label = totalBytes >= 1048576
        ? `${(totalBytes / 1048576).toFixed(2)} MB`
        : `${Math.max(1, Math.round(totalBytes / 1024))} KB`;
      return { totalBytes, label, hasHeavy: this.hasHeavyMedia() };
    }

    hasHeavyMedia() {
      const heavyAvatar = typeof this.user?.avatarUrl === 'string' && this.user.avatarUrl.startsWith('data:image/') && this.user.avatarUrl.length > 20000;
      const heavyAnime = (this.animes || []).some(a =>
        (typeof a.coverUrl === 'string' && a.coverUrl.startsWith('data:image/') && a.coverUrl.length > 25000) ||
        (typeof a.bannerUrl === 'string' && a.bannerUrl && (a.bannerUrl === a.coverUrl || (a.bannerUrl.startsWith('data:image/') && a.bannerUrl.length > 25000)))
      );
      return heavyAvatar || heavyAnime;
    }

    async optimizeDatabaseStorage({ silent = false } = {}) {
      const ui = window.AniVault.ui;
      const supabase = window.AniVault.supabaseService;
      if (!ui || typeof ui.compressImage !== 'function') {
        return { success: false, optimizedCount: 0, savedBytes: 0 };
      }

      const beforeBytes = this.getEstimatedStorageStats().totalBytes;
      let optimizedCount = 0;
      const changedAnimes = [];

      for (let i = 0; i < this.animes.length; i++) {
        const anime = this.animes[i];
        let changed = false;
        const origCover = anime.coverUrl;

        // Primero eliminar bannerUrl si estaba duplicado con la carátula original
        if (anime.bannerUrl && anime.bannerUrl === origCover) {
          anime.bannerUrl = '';
          changed = true;
        }

        if (typeof anime.coverUrl === 'string' && anime.coverUrl.startsWith('data:image/') && anime.coverUrl.length > 25000) {
          const compressed = await ui.compressImage(anime.coverUrl, { maxDimension: 360, quality: 0.72, skipUnderBytes: 20000 });
          if (compressed && compressed.length < anime.coverUrl.length) {
            anime.coverUrl = compressed;
            changed = true;
          }
        }

        if (anime.bannerUrl && anime.bannerUrl.startsWith('data:image/') && anime.bannerUrl.length > 25000) {
          const compressedBanner = await ui.compressImage(anime.bannerUrl, { maxDimension: 360, quality: 0.72, skipUnderBytes: 20000 });
          if (compressedBanner && compressedBanner.length < anime.bannerUrl.length) {
            anime.bannerUrl = compressedBanner;
            changed = true;
          }
        }

        if (changed) {
          optimizedCount++;
          changedAnimes.push(anime);
        }
      }

      if (typeof this.user?.avatarUrl === 'string' && this.user.avatarUrl.startsWith('data:image/') && this.user.avatarUrl.length > 20000) {
        const compressedAvatar = await ui.compressImage(this.user.avatarUrl, { maxDimension: 160, quality: 0.72, skipUnderBytes: 15000 });
        if (compressedAvatar && compressedAvatar.length < this.user.avatarUrl.length) {
          this.user.avatarUrl = compressedAvatar;
          optimizedCount++;
          if (supabase && supabase.isAuthenticated()) {
            await supabase.upsertUserProfile(this.user);
          }
        }
      }

      if (optimizedCount > 0) {
        this.saveLocal();
        if (supabase && supabase.isAuthenticated() && changedAnimes.length > 0) {
          await supabase.syncAll(changedAnimes);
        }
      }

      const afterBytes = this.getEstimatedStorageStats().totalBytes;
      const savedBytes = Math.max(0, beforeBytes - afterBytes);

      if (!silent) {
        this.notify();
      }
      return { success: true, optimizedCount, savedBytes, beforeBytes, afterBytes };
    }
  }

  window.AniVault.store = new Store();
})();
