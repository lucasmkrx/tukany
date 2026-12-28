// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { chartKinds, pageUrl, siteOrigin } from '../src/site.mjs';
import { sitemap } from '../scripts/sitemap.mjs';
import { textCatalog } from '../scripts/llms.mjs';
import { LANGUAGES } from '../src/locales.mjs';
import { SCALES, TUNINGS, spellScale, midiName } from '../src/music.mjs';
import { readPracticeLink } from '../src/practice-link.mjs';
import { scaleRow } from '../src/scale-chart.mjs';

const publicFile = (name) =>
  readFile(new URL(`../public/${name}`, import.meta.url), 'utf8');

test('sitemap and assistant directory include the canonical pages in every language', async () => {
  const [robots, directory] = await Promise.all([
    publicFile('robots.txt'),
    publicFile('llms.txt'),
  ]);
  assert.match(robots, /^User-agent: \*\nAllow: \/$/m);
  assert.ok(
    robots.split('\n').includes(`Sitemap: ${new URL('/sitemap.xml', siteOrigin)}`),
  );

  const urls = Object.keys(LANGUAGES).flatMap((lang) => [
    pageUrl(lang),
    ...chartKinds.map((kind) => pageUrl(lang, kind)),
  ]);
  const addresses = [...sitemap().matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (entry) => entry[1],
  );
  assert.deepEqual(addresses.sort(), urls.sort());
  assert.equal(new Set(addresses).size, 18);
  for (const url of addresses) assert.doesNotMatch(url, /[?#]|\/(practice|scales)\//);

  const links = [...directory.matchAll(/\]\((https:\/\/[^)]+)\)/g)]
    .map((entry) => new URL(entry[1]))
    .filter((url) => url.origin === siteOrigin && !url.search);
  assert.deepEqual(
    new Set(links.map((url) => url.href)),
    new Set([...urls, siteOrigin + '/llms-full.txt']),
  );
  assert.ok(directory.includes(`${SCALES.length} named scales`));
  assert.ok(directory.includes(`${TUNINGS.length} tuning presets`));
});

test('plain-text reference links and pitches cover the complete playable catalog', () => {
  const rows = textCatalog()
    .split('\n')
    .filter((line) => line.startsWith('- ['));
  const scales = new Set(),
    tunings = new Set();
  for (const row of rows) {
    const url = new URL(row.match(/\]\(([^)]+)\)/)[1]);
    assert.equal(url.origin + url.pathname, pageUrl('en'));
    assert.equal(url.searchParams.get('key'), 'C');
    const { state } = readPracticeLink(url.searchParams);
    if (row.includes('-string ')) {
      const tuning = TUNINGS.find((item) => item.id === state.tuning);
      assert.ok(
        row.endsWith(tuning.notes.map((n) => midiName(n, tuning.preferred)).join(' ')),
        row,
      );
      tunings.add(tuning.id);
    } else {
      assert.ok(row.endsWith(spellScale(state).join(' ')), row);
      scales.add(state.scale);
    }
  }
  assert.deepEqual(scales, new Set(SCALES.map(({ id }) => id)));
  assert.deepEqual(tunings, new Set(TUNINGS.map(({ id }) => id)));
});

test('chart notes and links agree for both instruments and all roots, including enharmonics', () => {
  for (const { id } of SCALES) {
    for (let root = 0; root < 12; root++) {
      const row = scaleRow(id, root);
      for (const instrument of ['guitar', 'bass']) {
        const url = new URL(row[instrument], pageUrl('pt', 'scale'));
        const { state } = readPracticeLink(url.searchParams);
        assert.equal(url.pathname, '/pt/');
        assert.equal(url.hash, '#fretboard');
        assert.equal(state.root, root);
        assert.equal(state.scale, id);
        assert.equal(state.instrument, instrument);
        assert.equal(row.notes, spellScale(state).join(' '));
      }
    }
  }
});
