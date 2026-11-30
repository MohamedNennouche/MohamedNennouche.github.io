import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getNews } from './content';
import { site } from './site';
import { ROUTES, UI, tr, type Lang } from '../i18n/ui';

export async function newsFeed(context: APIContext, lang: Lang) {
  const news = await getNews(lang);
  return rss({
    title: `${site.name}, ${UI[lang]['nav.news']}`,
    description: tr(site.tagline, lang),
    site: context.site!,
    items: news.map((n) => ({
      title: n.publication ? `${UI[lang]['news.auto']}${lang === 'fr' ? ' : ' : ': '}${n.title}` : n.title,
      pubDate: n.date,
      link: n.link ?? `${ROUTES.news[lang]}#${n.id}`,
      description: n.publication ? [n.publication.authors.join(', '), n.publication.venue].filter(Boolean).join('. ') : n.entry?.body?.slice(0, 280),
    })),
    customData: `<language>${lang === 'fr' ? 'fr-FR' : 'en-GB'}</language>`,
  });
}