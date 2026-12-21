import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// El blog vive en dosviajerosalinfinito.com/blog. Se construye en dist/blog/ para que el Worker
// (que sirve dist/) responda en la misma ruta que tiene el route de Cloudflare.
export default defineConfig({
  site: 'https://dosviajerosalinfinito.com',
  base: '/blog',
  outDir: './dist/blog',
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
