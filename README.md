# blog.dosviajerosalinfinito.com

Blog de **Dos viajeros al infinito**. Sitio estático hecho con [Astro](https://astro.build), publicado como Worker de Cloudflare (solo archivos estáticos, sin código de servidor). Los artículos se cargan desde un panel web ([Sveltia CMS](https://sveltiacms.app)) en `/admin/`.

## Cómo está armado

- `src/content/posts/<slug>/index.md`: cada artículo, con sus fotos en la misma carpeta (la portada se llama como quieras, se referencia en `cover`).
- `src/content.config.ts`: los campos de un artículo (título, resumen, fecha, autor, portada, etiquetas, borrador).
- `src/pages/`: lista (`index.astro`), artículo (`[slug].astro`), etiquetas, RSS (`rss.xml`), `ultimos.json` (los 3 últimos, para la landing) y 404.
- `public/admin/`: el panel de carga (`config.yml` define los campos en español).
- Las fotos se optimizan solas al publicar (WebP en varios tamaños).

## Desarrollo

```bash
npm ci
npm run dev        # http://localhost:4321 · panel: http://localhost:4321/admin/index.html
npm run build      # genera dist/
```

En local, el panel puede trabajar sobre la carpeta del repo sin login: en Chrome o Edge, botón «Work with Local Repository».

## Puesta en marcha (una sola vez)

1. **Publicar el sitio (Workers Builds).** En Cloudflare: Workers & Pages → Create → Import a repository → este repo. Comando de build `npm run build`, comando de deploy `npx wrangler deploy`. Desde ahí, cada push a `main` (también lo que se publica desde el panel) sale online en ~1 minuto.
2. **Dominio.** En el Worker, Settings → Domains & Routes → Add → Custom domain: `blog.dosviajerosalinfinito.com` (o descomentar `routes` en `wrangler.toml`).
3. **Login del panel con GitHub.** Seguir el README de [sveltia-cms-auth](https://github.com/sveltia/sveltia-cms-auth): se despliega un Worker chico en Cloudflare y se registra la app en GitHub. Después, completar `base_url` en `public/admin/config.yml` con la URL de ese Worker.
4. **Accesos.** Cada persona que carga artículos necesita una cuenta de GitHub con permiso de escritura en este repo (Settings → Collaborators → Add people).

## Antes de abrir el blog

- Reemplazar los 3 artículos de ejemplo (dicen «Artículo de ejemplo») por artículos reales.
- Sacar el `hidden` de la sección «Del blog» en la landing (`dosviajerosalinfinito-web`) y conectarla a `/ultimos.json`.
