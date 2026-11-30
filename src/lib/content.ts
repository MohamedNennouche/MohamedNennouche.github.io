// Accès au contenu, communs à toutes les pages.
import { getCollection, render, type CollectionEntry } from 'astro:content';
import { publications, type Publication } from './site';
import type { Lang } from '../i18n/ui';

const byDateDesc = (a: { date: Date }, b: { date: Date }) => b.date.getTime() - a.date.getTime();
const startDesc = (a: { data: { start: Date } }, b: { data: { start: Date } }) =>
  b.data.start.getTime() - a.data.start.getTime();

/** Date d’une publication (chaîne AAAA[-MM[-JJ]]) en objet Date UTC. */
export const pubDate = (p: Publication) => {
  const [y, m = 1, d = 1] = p.date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
};

export type NewsItem = {
  id: string;
  title: string;
  date: Date;
  link?: string;
  entry?: CollectionEntry<'news'>;
  publication?: Publication;
  lang: Lang; // langue réelle du texte (repli FR possible sur le site EN)
};

/** Actualités Markdown (+ entrées automatiques pour les publications de moins de 12 mois). */
export async function getNews(lang: Lang): Promise<NewsItem[]> {
  const all = await getCollection('news');
  const langOf = (e: CollectionEntry<'news'>): Lang => (e.filePath?.endsWith('.en.md') ? 'en' : 'fr');
  const baseOf = (e: CollectionEntry<'news'>) => e.filePath!.replace(/\.(fr|en)\.md$/, '');
  const groups = new Map<string, CollectionEntry<'news'>[]>();
  for (const e of all) groups.set(baseOf(e), [...(groups.get(baseOf(e)) ?? []), e]);

  const items: NewsItem[] = [...groups.values()].map((versions) => {
    const entry = versions.find((v) => langOf(v) === lang) ?? versions.find((v) => langOf(v) === 'fr') ?? versions[0];
    return { id: entry.id, title: entry.data.title, date: entry.data.date, link: entry.data.link, entry, lang: langOf(entry) };
  });

  const cutoff = Date.now() - 365 * 24 * 3600 * 1000;
  for (const p of publications) {
    const date = pubDate(p);
    if (p.status === 'published' && date.getTime() >= cutoff) {
      items.push({ id: `pub-${p.doi ?? p.hal}`, title: p.title, date, link: p.url, publication: p, lang: 'en' });
    }
  }
  return items.sort(byDateDesc);
}

export const renderEntry = render;

export const getExperience = async () => (await getCollection('experience')).sort(startDesc);
export const getEducation = async () => (await getCollection('education')).sort(startDesc);
export const getActivities = async () =>
  (await getCollection('activities')).sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
export const getCourses = async () => (await getCollection('courses')).map((c) => c.data);

/** Regroupe des éléments par année (ordre décroissant). */
export function groupByYear<T>(items: T[], dateOf: (x: T) => Date): [number, T[]][] {
  const map = new Map<number, T[]>();
  for (const it of items) {
    const y = dateOf(it).getUTCFullYear();
    map.set(y, [...(map.get(y) ?? []), it]);
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0]);
}

export { publications };