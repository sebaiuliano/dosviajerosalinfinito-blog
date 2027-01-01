import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export async function publishedPosts(): Promise<Post[]> {
  const now = Date.now();
  const all = await getCollection('posts', ({ data }) => import.meta.env.DEV || (!data.draft && (data.publishAt?.getTime() ?? 0) <= now));
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

// Horarios de los artículos programados que este build dejó afuera. El Worker los lee para saber cuándo volver a publicar.
export async function scheduledTimes(): Promise<string[]> {
  const now = Date.now();
  const pending = await getCollection('posts', ({ data }) => !data.draft && (data.publishAt?.getTime() ?? 0) > now);
  return pending.map((p) => p.data.publishAt!.toISOString()).sort();
}

const fmt = new Intl.DateTimeFormat('es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const formatDate = (d: Date) => fmt.format(d);

export function readingMinutes(body = ''): number {
  const words = body.replace(/[#>*_`\-\[\]()!|]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export const slugTag = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const MAIN_SITE = 'https://dosviajerosalinfinito.com';

// Arma una URL del blog respetando la base (/blog): url('/') → '/blog/', url('/x/') → '/blog/x/'.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path: string) => `${BASE}${path.startsWith('/') ? path : `/${path}`}`;
export const postUrl = (id: string) => url(`/${id}/`);
