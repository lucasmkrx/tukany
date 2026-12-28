// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import test from 'node:test';
import { chartKinds, pageUrl, siteOrigin } from '../src/site.mjs';
import { robots, sitemap } from '../scripts/sitemap.mjs';
import { assistantDirectory, textCatalog } from '../scripts/llms.mjs';
import { LANGUAGES } from '../src/locales.mjs';
import { SCALES, TUNINGS, spellScale, midiName } from '../src/music.mjs';
import { readPracticeLink } from '../src/practice-link.mjs';
import { scaleRow } from '../src/scale-chart.mjs';

const kinds = [undefined, ...chartKinds];
const languages = Object.keys(LANGUAGES);
const urls = languages.flatMap((lang) => kinds.map((kind) => pageUrl(lang, kind)));

test('robots permits public pages and assets and points to the production sitemap', () => {
  assert.deepEqual(
    robots()
      .split('\n')
      .filter((line) => line && !line.startsWith('#')),
    ['User-agent: *', 'Allow: /', `Sitemap: ${siteOrigin}/sitemap.xml`],
  );
});

test('each sitemap entry names exactly its own set of reciprocal translations', () => {
  const xml = sitemap();
  assert.ok(xml.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)];
  assert.equal(entries.length, urls.length);
  const addresses = entries.map(([, entry]) => {
    const url = entry.match(/<loc>([^<]+)<\/loc>/)[1];
    assert.doesNotMatch(url, /[?#]|\/(practice|scales)\//);
    const kind = kinds.find((kind) =>
      languages.some((lang) => pageUrl(lang, kind) === url),
    );
    const translations = [
      ...entry.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g),
    ];
    assert.equal(translations.length, languages.length + 1);
    const byLang = Object.fromEntries(translations.map(([, code, href]) => [code, href]));
    for (const lang of languages) assert.equal(byLang[lang], pageUrl(lang, kind));
    assert.equal(byLang['x-default'], byLang.en);
    return url;
  });
  assert.deepEqual(addresses.sort(), [...urls].sort());
});

test('assistant directory includes every HTML and Markdown edition and portable practice examples', () => {
  const directory = assistantDirectory();
  assert.match(directory, /^# Tukany\n\n> /);
  const links = [...directory.matchAll(/\]\((https:\/\/[^)]+)\)/g)]
    .map((entry) => new URL(entry[1]))
    .filter((url) => url.origin === siteOrigin);
  assert.deepEqual(
    new Set(links.filter((url) => !url.search && !url.hash).map((url) => url.href)),
    new Set([
      ...urls,
      ...urls.map((url) => url + 'index.md'),
      siteOrigin + '/llms-full.txt',
    ]),
  );
  const examples = links
    .filter((url) => url.search)
    .map((url) => readPracticeLink(url.searchParams).state);
  assert.ok(examples.some((s) => s.root === 9 && s.scale === 'minor-pentatonic'));
  assert.ok(
    examples.some((s) => s.strings === 5 && s.hand === 'left' && s.instrument === 'bass'),
  );
  assert.ok(
    examples.some(
      (s) => s.tuning === 'bass-4-drop-c' && s.scale === 'natural-minor' && s.root === 2,
    ),
  );
  assert.ok(directory.includes(`${SCALES.length} named scales`));
  assert.ok(directory.includes(`${TUNINGS.length} tuning presets`));
});

test('plain-text reference links and pitches cover the complete playable catalog', () => {
  const rows = textCatalog()
    .split('\n')
    .filter((line) => line.startsWith('- [') && line.includes(') · '));
  assert.equal(rows.length, SCALES.length + TUNINGS.length);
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
