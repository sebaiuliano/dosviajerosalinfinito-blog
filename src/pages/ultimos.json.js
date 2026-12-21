// Los últimos 3 artículos, para la sección "Del blog" de dosviajerosalinfinito.com.
import { getImage } from 'astro:assets';
import { publishedPosts, formatDate } from '../lib';
export async function GET(context) {
  const posts = (await publishedPosts()).slice(0, 3);
  const items = await Promise.all(posts.map(async (p) => {
    const img = await getImage({ src: p.data.cover, width: 800, height: 500, fit: 'cover', format: 'webp' });
    return { title: p.data.title, description: p.data.description, date: p.data.date.toISOString(), dateText: formatDate(p.data.date), url: new URL(`/${p.id}/`, context.site).href, image: new URL(img.src, context.site).href, imageAlt: p.data.coverAlt, tags: p.data.tags };
  }));
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': 'https://dosviajerosalinfinito.com' } });
}
