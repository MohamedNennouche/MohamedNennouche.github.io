// Schémas des contenus : si un fichier ne respecte pas le format, le build échoue avec un message clair.
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { load } from 'js-yaml';
import { ACTIVITY_TAGS, COURSE_TYPES } from './lib/constants';

/** Texte bilingue : soit une simple chaîne (identique en FR/EN), soit { fr, en }. */
const i18n = z.union([z.string(), z.object({ fr: z.string(), en: z.string().optional() })]);
const date = z.coerce.date();
const md = (dir: string) => glob({ base: `./src/content/${dir}`, pattern: '**/[^_]*.md' });


export const collections = {
  // Prose longue : un fichier par langue (fr.md, en.md).
  profile: defineCollection({ loader: md('profile'), schema: z.object({ title: z.string() }) }),
  research: defineCollection({ loader: md('research'), schema: z.object({ title: z.string() }) }),

  // Actualités : AAAA-MM-JJ-sujet.fr.md (+ .en.md facultatif).
  news: defineCollection({
    loader: md('news'),
    schema: ({ image }) =>
      z.object({
        title: z.string(),
        date,
        link: z.url().optional(),
        image: image().optional(),
        imageAlt: z.string().optional(),
      }).refine((d) => !d.image || d.imageAlt, { message: 'imageAlt est obligatoire quand une image est fournie', path: ['imageAlt'] }),
  }),

  activities: defineCollection({
    loader: md('activities'),
    schema: z.object({
      title: i18n,
      date,
      end: date.optional(),
      tags: z.array(z.enum(ACTIVITY_TAGS)).min(1),
      location: i18n.optional(),
      summary: i18n.optional(),
      link: z.url().optional(),
    }),
  }),

  experience: defineCollection({
    loader: md('experience'),
    schema: z.object({
      role: i18n,
      org: i18n,
      location: i18n.optional(),
      start: date,
      end: date.optional(),
      summary: i18n,
      tools: z.array(z.string()).default([]),
      teaching: z.boolean().default(false),
    }),
  }),

  education: defineCollection({
    loader: md('education'),
    schema: z.object({
      degree: i18n,
      field: i18n.optional(),
      institution: i18n,
      location: i18n,
      start: date,
      end: date.optional(),
      grade: z.string().optional(),
      details: i18n.optional(),
      highlight: i18n.optional(),
    }),
  }),

  // Cours réalisés : une ligne par (cours, type, année).
  courses: defineCollection({
    loader: file('src/data/courses.yaml', {
      parser: (text) => (load(text) as object[]).map((c, i) => ({ id: String(i), ...c })),
    }),
    schema: z.object({
      title: i18n,
      institution: z.string(),
      program: i18n,
      type: z.enum(COURSE_TYPES),
      year: z.string().regex(/^\d{4}-\d{4}$/, 'format attendu : 2024-2025'),
      hours: z.number().positive().optional(),
    }),
  }),
};
