import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://blog.dosviajerosalinfinito.com',
  integrations: [sitemap()],
  build: { format: 'directory' },
});
