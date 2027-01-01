# dosviajerosalinfinito.com/blog

Blog de **Dos viajeros al infinito**. Sitio estático hecho con [Astro](https://astro.build), publicado como Worker de Cloudflare en `dosviajerosalinfinito.com/blog` (un route que tiene prioridad sobre la landing solo en `/blog`). Los artículos se cargan desde un panel web ([Sveltia CMS](https://sveltiacms.app)) en `/blog/admin/`.

## Cómo está armado

- `src/content/posts/<slug>/index.md`: cada artículo, con sus fotos en la misma carpeta.
- `src/content.config.ts`: los campos de un artículo (título, resumen, fecha, autor, portada, etiquetas, borrador).
- `src/pages/`: lista (`index.astro`), artículo (`[slug].astro`), etiquetas, RSS (`rss.xml`), `ultimos.json` (los 3 últimos, para la landing) y 404.
- `public/admin/`: el panel de carga (`config.yml` define los campos en español).
- `worker/`: el Worker. Sirve `dist/`, redirige `www` al dominio principal (301) y atiende el login del panel en `/blog/cms-auth/` con una copia sin cambios de [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth).
- `astro.config.mjs`: `base: '/blog'` y salida en `dist/blog/`. Los links internos se arman con `url()` / `postUrl()` de `src/lib.ts`.
- Las fotos se optimizan solas al publicar (WebP en varios tamaños).

## Desarrollo

```bash
npm ci
npm run dev        # http://localhost:4321/blog/ · panel: http://localhost:4321/blog/admin/index.html
npm run build      # genera dist/blog/
npx wrangler dev   # el Worker completo (blog + login), en http://localhost:8787/blog/
```

En local, el panel puede trabajar sobre la carpeta del repo sin login: en Chrome o Edge, botón «Work with Local Repository».

## Puesta en marcha

1. ✅ **Workers Builds** conectado a este repo: cada push a `main` (también lo que se publica desde el panel) sale online en ~1 minuto.
2. ✅ **Ruta** `dosviajerosalinfinito.com/blog*` (en `wrangler.toml`).
3. ✅ **App de GitHub para el login.** En GitHub → Settings → Developer settings → OAuth Apps → New OAuth App:
   - Application name: `Blog Dos Viajeros al Infinito`
   - Homepage URL: `https://dosviajerosalinfinito.com/blog/`
   - Authorization callback URL: `https://dosviajerosalinfinito.com/blog/cms-auth/callback`
   
   ✅ Hecho. El Client ID está en `wrangler.toml` (`[vars]`, es público). El secret está en Cloudflare → Workers → `dosviajerosalinfinito-blog` → Settings → Runtime variables and secrets, como `GITHUB_CLIENT_SECRET` de tipo Secret (los secretos sobreviven a cada deploy; las variables de texto que no estén en `wrangler.toml`, no).
4. **Accesos.** Cada persona que carga artículos necesita una cuenta de GitHub con permiso de escritura en este repo (Settings → Collaborators → Add people).

## Reglas de formato y SEO

En el panel (`public/admin/config.yml`):

- Título de 30 a 65 caracteres y resumen de 110 a 160, con contador. No deja guardar fuera de esos límites.
- Descripción de la foto obligatoria; de 1 a 4 etiquetas.
- Fotos: al subirlas se pasan a WebP y se achican a 2048 px como máximo (nunca se agrandan). Límite de 25 MB por archivo.
- Cada artículo nuevo arranca con una plantilla (intro, subtítulos, «En resumen») y marcado como **borrador**.
- El editor tiene fotos y tablas; los subtítulos van con «Encabezado 2».

En el sitio, automático: índice «En este artículo» cuando hay 3 subtítulos o más, imagen para compartir de 1200 × 630, datos estructurados de artículo, sitemap, RSS y tiempo de lectura. El tema claro u oscuro sigue al del sistema hasta que la persona lo cambia con el botón del encabezado; los colores son variables en `src/styles/global.css`.

Revisión: el artículo se guarda como borrador y se pide revisión (legibilidad, oraciones largas, estructura) antes de sacarle la marca de borrador.

## Programar un artículo

Con **Programar publicación** (`publishAt`) en una fecha futura y sin la marca de borrador, el artículo queda cargado pero no aparece en el sitio. Cada build publica en `/blog/programados.json` los horarios pendientes; el Worker los mira cada 5 minutos y, cuando llega la hora, llama al deploy hook para volver a armar el sitio. Si el build falla, reintenta durante una hora.

Mientras tanto, los párrafos de otros artículos que enlazan al programado no se muestran. El texto igual se puede ver en GitHub, porque el repo es público.

Necesita un secreto en Cloudflare: Workers → `dosviajerosalinfinito-blog` → Settings → Builds → Deploy Hooks (rama `main`), y esa URL en Settings → Runtime variables and secrets como `DEPLOY_HOOK_URL`, de tipo Secret.

## Antes de abrir el blog

- Reemplazar los 3 artículos de ejemplo (dicen «Artículo de ejemplo») por artículos reales.
- Sacar el `hidden` de la sección «Del blog» en la landing (`dosviajerosalinfinito-web`) y conectarla a `/blog/ultimos.json`.
