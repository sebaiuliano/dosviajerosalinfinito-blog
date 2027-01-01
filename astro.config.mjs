import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';
import { glob, readFile, writeFile } from 'node:fs/promises';

// Un artículo puede enlazar a otro que todavía no salió (borrador o programado). Hasta que se publique, se saca ese párrafo
// (o, fuera de un párrafo, solo el link) para no dejar links rotos. Vuelve solo en el build que lo publica.
const linksPendientes = {
  name: 'links-pendientes',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const pending = (slug) => existsSync(`src/content/posts/${slug}/index.md`) && !existsSync(new URL(`${slug}/index.html`, dir));
      const link = /<a [^>]*href="\/blog\/([a-z0-9-]+)\/?(?:#[^"]*)?"[^>]*>(.*?)<\/a>/gs;
      for await (const file of glob('**/*.html', { cwd: dir })) {
        const path = new URL(file, dir);
        const html = await readFile(path, 'utf8');
        const out = html
          .replace(/<p>(?:(?!<\/p>).)*<\/p>/gs, (p) => ([...p.matchAll(link)].some((m) => pending(m[1])) ? '' : p))
          .replace(link, (a, slug, text) => (pending(slug) ? text : a));
        if (out !== html) { await writeFile(path, out); logger.info(`${file}: link a un artículo sin publicar, oculto por ahora`); }
      }
    },
  },
};

// El blog vive en dosviajerosalinfinito.com/blog. Se construye en dist/blog/ para que el Worker
// (que sirve dist/) responda en la misma ruta que tiene el route de Cloudflare.
export default defineConfig({
  site: 'https://dosviajerosalinfinito.com',
  base: '/blog',
  outDir: './dist/blog',
  trailingSlash: 'ignore',
  integrations: [sitemap(), linksPendientes],
  build: { format: 'directory' },
});
