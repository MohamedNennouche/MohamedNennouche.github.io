// Charge et valide src/data/site.yaml et src/data/publications.json au build.
import { readFileSync } from 'node:fs';
import { load } from 'js-yaml';
import { z } from 'astro/zod';

const i18n = z.union([z.string(), z.object({ fr: z.string(), en: z.string().optional() })]);
const url = z.union([z.url(), z.literal('')]).optional();

const siteSchema = z.object({
  name: z.string(),
  honorific: z.string().optional(),
  title: i18n,
  affiliation: z.object({ name: i18n, url }),
  university: z.object({ name: i18n, url }),
  location: z.string(),
  tagline: i18n,
  email: z.union([z.email(), z.literal('')]),
  links: z.record(z.string(), url),
  interests: z.array(i18n),
  skills: z.array(z.object({ label: i18n, items: z.array(i18n) })),
  reviewing: z.object({ journals: z.array(z.string()).default([]), conferences: z.array(z.string()).default([]) }),
  cv: z.object({ fr: z.string(), en: z.string() }),
});

const pubSchema = z.object({
  title: z.string(),
  authors: z.array(z.string()).default([]),
  date: z.coerce.string(),
  year: z.number().optional(),
  type: z.enum(['journal', 'conference', 'preprint', 'thesis', 'chapter', 'book', 'other']),
  status: z.enum(['published', 'submitted']).default('published'),
  venue: z.string().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  pages: z.string().optional(),
  doi: z.string().optional(),
  hal: z.string().optional(),
  url: z.string().optional(),
  pdf: z.string().optional(),
  note: z.string().optional(),
});

function parse<T>(schema: z.ZodType<T>, data: unknown, file: string): T {
  const res = schema.safeParse(data);
  if (!res.success) throw new Error(`Format invalide dans ${file} :\n${z.prettifyError(res.error)}`);
  return res.data;
}

export const site = parse(siteSchema, load(readFileSync('src/data/site.yaml', 'utf8')), 'src/data/site.yaml');
export const publications = parse(
  z.array(pubSchema),
  JSON.parse(readFileSync('src/data/publications.json', 'utf8')),
  'src/data/publications.json',
);
export type Publication = (typeof publications)[number];
