// Construit src/data/publications.json à partir de src/data/publications.yaml
// (DOI via doi.org → CrossRef/DataCite, identifiants HAL et idHAL via l'API HAL).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { load } from 'js-yaml';

const INPUT = 'src/data/publications.yaml';
const OUTPUT = 'src/data/publications.json';
const UA = 'academic-portfolio-builder/1.0 (static site generator)';
const HAL_FIELDS =
  'halId_s,title_s,authFullName_s,producedDate_s,docType_s,journalTitle_s,conferenceTitle_s,volume_s,issue_s,page_s,doiId_s,uri_s,fileMain_s';

const CSL_TYPES = {
  'journal-article': 'journal',
  'proceedings-article': 'conference',
  'paper-conference': 'conference',
  'posted-content': 'preprint',
  article: 'preprint',
  thesis: 'thesis',
  dissertation: 'thesis',
  'book-chapter': 'chapter',
  chapter: 'chapter',
  book: 'book',
};
const HAL_TYPES = {
  ART: 'journal',
  COMM: 'conference',
  POSTER: 'conference',
  THESE: 'thesis',
  HDR: 'thesis',
  COUV: 'chapter',
  OUV: 'book',
  PREPRINT: 'preprint',
  UNDEFINED: 'preprint',
  REPORT: 'other',
};

const pad = (n) => String(n).padStart(2, '0');

export function normalizeCsl(csl) {
  const [y, m, d] = (csl.issued ?? csl.published)?.['date-parts']?.[0] ?? [];
  const doi = (csl.DOI ?? '').toLowerCase() || undefined;
  return {
    title: String(Array.isArray(csl.title) ? csl.title[0] : (csl.title ?? '')).trim(),
    authors: (csl.author ?? []).map((a) => a.literal ?? [a.given, a.family].filter(Boolean).join(' ')),
    date: [y, m && pad(m), d && pad(d)].filter(Boolean).join('-'),
    year: y,
    type: CSL_TYPES[csl.type] ?? 'other',
    venue:
      [csl['container-title']].flat()[0] || csl['event-title'] || (csl.publisher === 'arXiv' ? 'arXiv' : undefined),
    volume: csl.volume,
    issue: csl.issue,
    pages: csl.page,
    doi,
    url: doi ? `https://doi.org/${doi}` : csl.URL,
  };
}

export function normalizeHal(doc) {
  const date = doc.producedDate_s ?? '';
  return {
    title: String(doc.title_s?.[0] ?? '').trim(),
    authors: doc.authFullName_s ?? [],
    date,
    year: Number(date.slice(0, 4)) || undefined,
    type: HAL_TYPES[doc.docType_s] ?? 'other',
    venue: doc.journalTitle_s ?? doc.conferenceTitle_s,
    volume: doc.volume_s,
    issue: doc.issue_s,
    pages: doc.page_s,
    doi: doc.doiId_s?.toLowerCase(),
    hal: doc.halId_s,
    url: doc.uri_s,
    pdf: doc.fileMain_s,
  };
}

const titleKey = (t) => String(t).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== ''));

/** Fusionne les doublons (même DOI, même identifiant HAL ou même titre). Les premiers gardent la priorité. */
export function dedupe(pubs) {
  const out = [];
  for (const p of pubs) {
    const twin = out.find(
      (q) => (p.doi && q.doi === p.doi) || (p.hal && q.hal === p.hal) || titleKey(q.title) === titleKey(p.title),
    );
    if (twin) Object.assign(twin, { ...clean(p), ...clean(twin) });
    else out.push({ ...p });
  }
  return out.map(clean).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers: { 'User-Agent': UA, ...headers }, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const fetchDoi = async (doi) =>
  normalizeCsl(await getJson(`https://doi.org/${doi}`, { Accept: 'application/vnd.citationstyles.csl+json' }));

async function fetchHal(query) {
  const url = `https://api.archives-ouvertes.fr/search/?q=${encodeURIComponent(query)}&fl=${HAL_FIELDS}&wt=json&rows=500`;
  return (await getJson(url)).response.docs.map(normalizeHal);
}

async function main() {
  const config = load(readFileSync(INPUT, 'utf8')) ?? {};
  const previous = existsSync(OUTPUT) ? JSON.parse(readFileSync(OUTPUT, 'utf8')) : [];
  const pubs = [];
  let failures = 0;

  for (const item of config.items ?? []) {
    const { doi, hal, ...overrides } = item;
    try {
      if (!doi && !hal) throw new Error('chaque entrée doit avoir "doi" ou "hal"');
      const base = doi ? await fetchDoi(doi) : (await fetchHal(`halId_s:${hal}`))[0];
      if (!base) throw new Error('identifiant introuvable');
      pubs.push({ ...base, ...(hal && { hal }), ...overrides });
    } catch (err) {
      failures++;
      const old = previous.find((p) => (doi && p.doi === String(doi).toLowerCase()) || (hal && p.hal === hal));
      console.warn(`⚠ ${doi ?? hal ?? '?'} : ${err.message}${old ? ' → version précédente conservée' : ''}`);
      if (old) pubs.push({ ...old, ...overrides });
    }
  }

  if (config.idHAL) {
    try {
      pubs.push(...(await fetchHal(`authIdHal_s:${config.idHAL}`)));
    } catch (err) {
      failures++;
      console.warn(`⚠ idHAL ${config.idHAL} : ${err.message} → versions précédentes conservées`);
      pubs.push(...previous.filter((p) => p.hal));
    }
  }

  const exclude = new Set((config.exclude ?? []).map((x) => String(x).toLowerCase()));
  const result = dedupe(pubs).filter((p) => !exclude.has(p.doi) && !exclude.has(String(p.hal).toLowerCase()));
  writeFileSync(OUTPUT, JSON.stringify(result, null, 2) + '\n');
  console.log(`${result.length} publications → ${OUTPUT}${failures ? ` (${failures} erreur(s))` : ''}`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
