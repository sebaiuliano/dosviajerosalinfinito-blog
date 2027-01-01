import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada artículo es una carpeta en src/content/posts/<slug>/ con index.md y sus fotos al lado.
const posts = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/posts', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(1).max(90),
      description: z.string().min(1).max(220), // el panel exige 110–160; acá solo se frena lo absurdo para no romper el build
      date: z.coerce.date(),
      author: z.enum(['Seba', 'Juli', 'Seba y Juli']).default('Seba y Juli'),
      cover: image(),
      coverAlt: z.string(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      publishAt: z.coerce.date().optional(), // programado: hasta ese momento no aparece en el sitio (ver src/lib.ts)
    }),
});

export const collections = { posts };
