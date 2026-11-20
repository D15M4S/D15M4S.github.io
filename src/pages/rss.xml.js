import rss from '@astrojs/rss';
import { getPublished } from '../utils';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';
import { CATEGORIES } from '../data/taxonomy';

export async function GET(context) {
  const posts = await getPublished('posts');
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.date,
      categories: [CATEGORIES[post.data.category].name, ...post.data.tags],
      link: `/posts/${post.id}/`,
    })),
    customData: '<language>ko</language>',
  });
}
