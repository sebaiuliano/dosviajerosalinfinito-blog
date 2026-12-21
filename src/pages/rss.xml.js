import rss from '@astrojs/rss';
import { publishedPosts, postUrl } from '../lib';
export async function GET(context) {
  const posts = await publishedPosts();
  return rss({
    title: 'Blog de Dos Viajeros al Infinito',
    description: 'Lo que aprendemos en cada viaje a Disney y Universal Orlando.',
    site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: postUrl(p.id) })),
    customData: '<language>es-AR</language>',
  });
}
