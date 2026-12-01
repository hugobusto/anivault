/**
 * AniVault - Configuración Inicial Limpia y Sistema de Rangos Extensible
 * Catálogo vacío para inserción manual por el usuario.
 */
window.AniVault = window.AniVault || {};

// Lista extensible de rangos/títulos según la cantidad de animes guardados.
// Para ampliar en el futuro, simplemente añade más objetos ordenados por minAnimes.
const OTAKU_RANKS = [
  { minAnimes: 0, level: 1, title: 'Humano' },
  { minAnimes: 1, level: 2, title: 'Aprendiz de Ninja' },
  { minAnimes: 3, level: 3, title: 'Genin' },
  { minAnimes: 5, level: 4, title: 'Cazador Novato' },
  { minAnimes: 8, level: 5, title: 'Chunin' },
  { minAnimes: 12, level: 6, title: 'Guerrero Saiyan' },
  { minAnimes: 16, level: 7, title: 'Jonin' },
  { minAnimes: 20, level: 8, title: 'Espadachín' },
  { minAnimes: 25, level: 9, title: 'Cazador de Demonios' },
  { minAnimes: 30, level: 10, title: 'Hashira' },
  { minAnimes: 38, level: 11, title: 'Capitán Shinigami' },
  { minAnimes: 46, level: 12, title: 'Super Saiyan' },
  { minAnimes: 55, level: 13, title: 'Jinchuriki' },
  { minAnimes: 65, level: 14, title: 'Caballero Mágico' },
  { minAnimes: 75, level: 15, title: 'Pilar de la Humanidad' },
  { minAnimes: 90, level: 16, title: 'Maestro Haki' },
  { minAnimes: 105, level: 17, title: 'Cazador de Rango S' },
  { minAnimes: 120, level: 18, title: 'Super Saiyan Blue' },
  { minAnimes: 140, level: 19, title: 'Espadachín Legendario' },
  { minAnimes: 160, level: 20, title: 'Kage' },
  { minAnimes: 185, level: 21, title: 'Rey de los Piratas' },
  { minAnimes: 210, level: 22, title: 'Dios de la Destrucción' },
  { minAnimes: 240, level: 23, title: 'Emperador del Nuevo Mundo' },
  { minAnimes: 270, level: 24, title: 'Sabio de los Seis Caminos' },
  { minAnimes: 300, level: 25, title: 'Ángel Divino' },
  { minAnimes: 340, level: 26, title: 'Guerrero del Infinito' },
  { minAnimes: 380, level: 27, title: 'Monarca de las Sombras' },
  { minAnimes: 425, level: 28, title: 'Dios Super Saiyan' },
  { minAnimes: 475, level: 29, title: 'Ser Trascendental' },
  { minAnimes: 550, level: 30, title: 'Dios del Anime' }
];

function getRankProgress(animeCount = 0) {
  const count = Math.max(0, Number(animeCount) || 0);
  let currentIdx = 0;

  for (let i = 0; i < OTAKU_RANKS.length; i++) {
    if (count >= OTAKU_RANKS[i].minAnimes) {
      currentIdx = i;
    } else {
      break;
    }
  }

  const current = OTAKU_RANKS[currentIdx];
  const next = currentIdx < OTAKU_RANKS.length - 1 ? OTAKU_RANKS[currentIdx + 1] : null;

  let progressPercent = 100;
  let remaining = 0;
  if (next) {
    const span = Math.max(1, next.minAnimes - current.minAnimes);
    const gained = Math.max(0, count - current.minAnimes);
    progressPercent = Math.min(100, Math.round((gained / span) * 100));
    remaining = Math.max(0, next.minAnimes - count);
  }

  return {
    current,
    next,
    count,
    remaining,
    progressPercent,
    totalRanks: OTAKU_RANKS.length,
    formattedLabel: `Nivel ${current.level} · ${current.title}`
  };
}

window.AniVault.seedData = {
  SEED_ANIMES: [],
  OTAKU_RANKS,
  getRankProgress,

  DEFAULT_USER: {
    username: 'Mi Perfil',
    email: '',
    avatarUrl: '',
    levelTitle: `Nivel ${OTAKU_RANKS[0].level} · ${OTAKU_RANKS[0].title}`,
    isGoogleConnected: false,
    lastSync: null
  }
};
