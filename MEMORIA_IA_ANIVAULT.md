---
title: Memoria del Proyecto AniVault (Contexto para IA y Obsidian)
project: AniVault
repo_local: C:\proyectos\AniVault
updated: 2026-12-09
stack:
  - HTML5 / Tailwind CSS CDN / Material Symbols
  - Vanilla JavaScript (window.AniVault namespace, sin bundler ni Node en frontend)
  - Supabase (PostgreSQL + Auth Google/Email + RLS por user_id)
  - Vercel (Hosting gratuito *.vercel.app + Serverless /api/telegram)
  - PWA (manifest.webmanifest + sw.js Network-First)
---

# 🏯 Memoria Técnica de AniVault

> **Propósito de este documento:** Servir como memoria completa y punto de partida para cualquier IA o desarrollador que continúe trabajando en **AniVault**, resumiendo toda la arquitectura, decisiones tomadas, problemas resueltos, configuración de repositorios, base de datos y estado actual del proyecto.

---

## 1. Resumen y Decisiones del Usuario

- **Ubicación del proyecto:** `C:\proyectos\AniVault` (proyecto independiente; **no** debe estar dentro de `C:\proyectos\DI`).
- **Infraestructura coste cero (sin comprar dominio):**
  - **Hosting:** Vercel (`*.vercel.app`).
  - **Base de datos y autenticación:** Supabase (PostgreSQL + Supabase Auth).
  - **Bot opcional:** Telegram Bot (`api/telegram.js` para webhook en Vercel y `bot/local_telegram_bot.js` para router/PC con long-polling).
- **Sin datos de ejemplo:** La aplicación arranca completamente vacía (`SEED_ANIMES: []`) para que cada usuario añada sus animes manualmente.
- **Sin dependencias Node.js en frontend:** En el equipo de desarrollo no había `node`/`npm` en el `PATH`, y además se evitó ES6 `import`/`export` en el navegador para que funcione tanto en servidor (`https://...vercel.app`, `start.bat`) como abriendo `index.html` directamente sin errores CORS. Todo el código cliente cuelga del namespace global `window.AniVault`.

---

## 2. Repositorios Git y Despliegue en Vercel (IMPORTANTE)

Existen **dos remotos Git** configurados en `C:\proyectos\AniVault`:

| Remoto | URL | Uso |
|---|---|---|
| `origin` | `https://github.com/HugoBCDAM/AniVault.git` | Repositorio principal de la cuenta `HugoBCDAM`. |
| `hugobusto` | `https://github.com/hugobusto/anivault.git` | **Repositorio conectado a Vercel** (cuenta `hugobusto`, `HugoBCDAM` añadido como colaborador). |

> [!WARNING] Regla importante al hacer `git push`
> Si solo se hace `git push origin main`, **Vercel no desplegará los cambios** porque Vercel está vinculado a `hugobusto/anivault.git`. Para desplegar en Vercel hay que hacer push a **`hugobusto main`** (y mantener `origin main` sincronizado).

**Último estado local conocido (`2026-12-09`):**
- Commit local más reciente: `1415b60` (`feat: creacion de rangos`, modificación de los 30 títulos en `js/seedData.js` por el usuario; pendiente de push si el usuario decide subirlo más adelante).
- Último commit subido a ambos remotos (`origin` y `hugobusto`): `c1c43a5`.

---

## 3. Configuración de Supabase (Base de Datos y Auth)

- **Project URL:** `https://lmgpqvdgxosujoysreoh.supabase.co`
- **Public / Publishable Key (segura en frontend con RLS):** `sb_publishable_f8ZYU_5P2mkdtnZsFnhEng_8-YsYO59`
  - *Nota de seguridad:* **Nunca** poner la clave `sb_secret_...` en el código frontend (Supabase bloquea las Secret Keys desde navegador con `Forbidden use of secret API key in browser`).
- **Esquema SQL (`supabase_schema.sql`):**
  - **`public.animes`:** Aislada por `user_id uuid not null default auth.uid() references auth.users(id) on delete cascade`. Clave primaria compuesta **`PRIMARY KEY (user_id, id)`** para que distintos usuarios puedan guardar el mismo título (ej. `solo-leveling`) sin colisión de PK.
  - **`public.user_settings`:** 1 fila por usuario (`id uuid primary key references auth.users(id)`), guarda `username`, `avatar_url`, `level_title`, `telegram_chat_id`, etc.
  - **RLS estricto:** Políticas `to authenticated` comprobando `auth.uid() = user_id` (en `animes`) y `auth.uid() = id` (en `user_settings`). El rol `anon` no tiene acceso directo a las tablas.
- **Autenticación (`js/supabase.js`):**
  - Flujo **PKCE** (`flowType: 'pkce'`) para que el callback de Google (`?code=...`) no colisione con el router por hash (`#/biblioteca`, `#/login`).
  - Métodos: `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`, `signOut`, `initSession`, `onAuthChange`.
  - **Nota sobre Google OAuth:** Se configuró con un Google Group (`@googlegroups.com`) como correo de soporte en Google Cloud Console. En Supabase → *Authentication → URL Configuration*, el *Site URL* y *Redirect URLs* deben apuntar a la URL de Vercel (`https://<tu-app>.vercel.app/**`) para evitar redirecciones a `localhost:3000`.

---

## 4. Arquitectura de Archivos del Proyecto

```text
C:\proyectos\AniVault\
├── index.html                  # Shell SPA, Tailwind config, PWA meta tags y carga de scripts (?v=...)
├── manifest.webmanifest        # Manifiesto PWA (PC + Móvil, iconos, shortcuts)
├── sw.js                       # Service Worker Network-First (instalación PWA sin caché obsoleta)
├── vercel.json                 # Cabeceras no-cache para JS/CSS/SW/Manifest + rewrites SPA y /api
├── supabase_schema.sql         # Esquema multiusuario PostgreSQL + RLS
├── start.bat                   # Lanzador local en Windows
├── README.md                   # Documentación general
├── MEMORIA_IA_ANIVAULT.md      # Este documento de memoria técnica
├── assets/                     # Logo sin fondo verde + iconos PWA (64, 180, 192, 512, maskable)
├── api/
│   └── telegram.js             # Webhook Serverless Vercel para Telegram (/viendo, /animes, /ep, /fav)
├── bot/
│   └── local_telegram_bot.js   # Bot Telegram long-polling para router/PC
├── css/
│   └── styles.css              # Estilos dark-glassmorphic y animaciones
└── js/
    ├── seedData.js             # Catálogo vacío + 30 rangos OTAKU_RANKS + getRankProgress()
    ├── supabase.js             # Cliente Supabase, Auth (Google/Email), CRUD por user_id y perfil
    ├── store.js                # Store reactivo, localStorage aislado por usuario, sync, métricas
    ├── ui.js                   # Toasts, modales accesibles (inputs + select) y modal de filtros
    ├── router.js               # Router SPA por hash (#/...) con guardia de sesión y refreshCurrentView()
    ├── app.js                  # Bootstrapper, initSession, initPWA (PC/Móvil) y telemetría de header
    └── views/
        ├── loginView.js        # Login/Registro (Google + Email/Password + modo local opcional)
        ├── libraryView.js      # Biblioteca, búsqueda debounced, filtros (incl. Dropeadas), contadores Pelis/OVAs
        ├── detailView.js       # Ficha detalle: stepper micro-reactivo, temporadas, selector Película/OVA, notas
        ├── favoritesView.js    # Vista favoritos (Grid/Lista) y métricas
        ├── addView.js          # Formulario alta anime + carátula FileReader/URL + 4 estados
        └── profileView.js      # Perfil: avatar desde archivos (compresión canvas 256px), rango automático, cuenta y backup JSON
```

---

## 5. Historial de Funcionalidades y Correcciones Realizadas

1. **Arquitectura base sin CORS (`window.AniVault`):**
   - Migrado de ES6 modules a scripts clásicos ordenados para funcionar tanto en Vercel como en local.
   - Eliminados todos los datos y avatares de ejemplo (`SEED_ANIMES: []`).
2. **Corrección del menú de estados en `detailView.js`:**
   - El menú `#status-menu` se recortaba por `overflow: hidden` del banner; se cambió para abrir hacia arriba (`bottom-full mb-2`, `z-50`) con los 4 estados (`En Emisión`, `Finalizada`, `Pendiente`, `Dropeada`).
   - Se añadió la píldora **Dropeadas** en `libraryView.js`, el filtro en `store.js`, el botón en `addView.js` y el emoji 🔴 en `api/telegram.js`.
   - Corregido el color de la etiqueta **Pendiente** en las tarjetas de `libraryView.js` (de gris a amarillo `bg-amber-400/15 text-amber-400`).
3. **Selector de Película vs OVA/Especial (`detailView.js`, `ui.js`, `store.js`, `libraryView.js`):**
   - `ui.showModal()` soporta campos `type: 'select'`.
   - Al vincular en `detailView.js` se elige `Película` (`movie`) u `OVA / Especial` (`ova`), guardando `type` dentro de `movies` (jsonb) y actualizando contadores separados (`Pelis` y `OVAs`) en `libraryView.js`.
4. **Sincronización bidireccional real con Supabase (`store.js`, `router.js`, `libraryView.js`, `profileView.js`, `vercel.json`):**
   - El botón 🔄 (`triggerSync()`) hacía push en lugar de pull y resucitaba animes borrados desde otro dispositivo; ahora `triggerSync()` hace `pullFromCloud()`.
   - En `profileView.js` se separaron explícitamente **Subir mi catálogo local** (push) y **Descargar nube** (pull).
   - `syncWithSupabaseBackground()` ahora reemplaza el catálogo local incluso cuando la nube devuelve `[]` (0 animes) y llama a `router.refreshCurrentView()` para actualizar `biblioteca`/`favoritos` al instante.
   - `deleteAnime(id)` espera (`await`) a `supabase.deleteAnime(id)` y `clearAll()` ejecuta `supabase.deleteAllForUser()`.
   - Añadidas cabeceras `no-cache` en `vercel.json` y query `?v=...` en `index.html`.
5. **Logo oficial y PWA instalable en PC y Móvil:**
   - Procesada la imagen original eliminando el fondo verde chroma-key y generando PNGs transparentes en `assets/` (`logo.png`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon.png`, `icon-maskable-512.png`).
   - `manifest.webmanifest` + `sw.js` (Network-First) + botón **Instalar App** visible en cabecera y en Perfil para PC (Chrome/Edge) y móvil (Android/iOS).
6. **Sistema Multiusuario (Google + Correo/Contraseña):**
   - Credenciales públicas embebidas en `supabase.js`, aislamiento por `user_id` en Supabase y `localStorage` segmentado (`anivault_library_v4_<uid>`).
   - `loginView.js` con pestañas Iniciar Sesión / Crear Cuenta, Google OAuth PKCE y guardia en `router.js`.
7. **Avatar desde dispositivo y 30 Rangos Automáticos:**
   - En `profileView.js`, pulsar la cámara abre el explorador de archivos en PC o galería/archivos en móvil (`<input type="file" accept="image/*">`), comprime a máx. `192px` WebP/JPEG y lo sincroniza con `user_settings`.
   - `OTAKU_RANKS` en `js/seedData.js` define **30 rangos progresivos** según el número de animes guardados (`Humano` con 0 hasta `Dios del Anime` con 550+, ampliable añadiendo filas). El rango es de solo lectura y no se puede editar manualmente.
8. **Optimización de almacenamiento en Base de Datos (`ui.js`, `addView.js`, `store.js`, `supabase.js`, `profileView.js`):**
   - `ui.compressImage()` comprime y redimensiona carátulas (máx. `480px`, WebP `0.78`) y avatares (máx. `192px`, WebP `0.78`), reduciendo imágenes de varios MB a ~15–30 KB.
   - Se eliminó la duplicación de `coverUrl` en `bannerUrl` / `banner_url` (`detailView.js` ya usa `coverUrl` como respaldo).
   - `store.optimizeDatabaseStorage()` comprime automáticamente registros antiguos pesados y cuenta con botón manual **Optimizar espacio en Base de Datos** en `profileView.js`.

---

## 6. Guía Rápida para Futuras IAs

1. **Antes de editar:** Lee `js/store.js`, `js/supabase.js` y la vista concreta en `js/views/` que vayas a tocar. Respeta el patrón `window.AniVault.*` sin introducir `import`/`export` en el cliente.
2. **Al modificar scripts o estilos:** Incrementa el parámetro `?v=...` en `index.html` para evitar problemas de caché en móviles/navegadores.
3. **Al desplegar:** Verifica sintaxis JS (llaves y paréntesis balanceados), no metas claves `sb_secret_` en archivos públicos, y haz push a **`origin main`** y **`hugobusto main`** (si el usuario pide desplegar).
4. **Si amplías los rangos:** Edita `OTAKU_RANKS` en `js/seedData.js` manteniendo el orden ascendente por `minAnimes`.
