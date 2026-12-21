import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Cada artículo es una carpeta en src/content/posts/<slug>/ con index.md y sus fotos al lado.
const posts = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/posts', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(180),
      date: z.coerce.date(),
      author: z.enum(['Seba', 'Juli', 'Seba y Juli']).default('Seba y Juli'),
      cover: image(),
      coverAlt: z.string(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    }),
});

export const collections = { posts };
