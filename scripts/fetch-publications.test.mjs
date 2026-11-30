import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCsl, normalizeHal, dedupe } from './fetch-publications.mjs';

const csl = {
  type: 'proceedings-article',
  title: 'Application of Machine Learning to Signal Detection',
  'container-title': '2024 CSNDSP',
  author: [
    { given: 'Mohamed', family: 'Nennouche' },
    { given: 'Jean-Marc', family: 'Boï' },
  ],
  issued: { 'date-parts': [[2024, 7, 17]] },
  page: '534-538',
  DOI: '10.1109/CSNDSP60683.2024.10636416',
};
const hal = {
  halId_s: 'hal-04671602',
  title_s: ['Application of machine learning to signal detection'],
  authFullName_s: ['Mohamed Nennouche'],
  producedDate_s: '2024-07-17',
  docType_s: 'COMM',
  uri_s: 'https://hal.science/hal-04671602v1',
  fileMain_s: 'https://hal.science/hal-04671602/document',
};

test('normalizeCsl', () => {
  const p = normalizeCsl(csl);
  assert.equal(p.type, 'conference');
  assert.equal(p.date, '2024-07-17');
  assert.equal(p.year, 2024);
  assert.deepEqual(p.authors, ['Mohamed Nennouche', 'Jean-Marc Boï']);
  assert.equal(p.url, 'https://doi.org/10.1109/csndsp60683.2024.10636416');
});

test('normalizeCsl : date partielle et type inconnu', () => {
  const p = normalizeCsl({ type: 'weird', title: 'X', issued: { 'date-parts': [[2026, 6]] } });
  assert.equal(p.date, '2026-06');
  assert.equal(p.type, 'other');
});

test('normalizeHal', () => {
  const p = normalizeHal({ ...hal, docType_s: 'THESE' });
  assert.equal(p.type, 'thesis');
  assert.equal(p.hal, 'hal-04671602');
  assert.equal(p.pdf, 'https://hal.science/hal-04671602/document');
});

test('dedupe fusionne une notice DOI et une notice HAL sans DOI au même titre', () => {
  const out = dedupe([normalizeCsl(csl), normalizeHal(hal)]);
  assert.equal(out.length, 1);
  assert.equal(out[0].doi, '10.1109/csndsp60683.2024.10636416');
  assert.equal(out[0].title, 'Application of Machine Learning to Signal Detection'); // la notice DOI garde la priorité
  assert.equal(out[0].hal, 'hal-04671602');
  assert.equal(out[0].pdf, 'https://hal.science/hal-04671602/document');
});

test('dedupe trie par date décroissante', () => {
  const out = dedupe([
    { title: 'A', date: '2023-01' },
    { title: 'B', date: '2025-05-02' },
  ]);
  assert.deepEqual(
    out.map((p) => p.title),
    ['B', 'A'],
  );
});
