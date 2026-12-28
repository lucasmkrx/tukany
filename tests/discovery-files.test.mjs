// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import test from 'node:test';
import { chartKinds, pageUrl, practiceExamples, siteOrigin } from '../src/site.mjs';
import { robots, sitemap } from '../scripts/sitemap.mjs';
import { assistantDirectory, markdownPage, textCatalog } from '../scripts/llms.mjs';
import { LANGUAGES, tuningName } from '../src/locales.mjs';
import { discoveryCopy } from '../src/discovery-copy.mjs';
import { copy } from '../src/i18n.mjs';
import { SCALES, TUNINGS, spellScale, midiName, prettyDegree } from '../src/music.mjs';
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
      ...languages.map((lang) => pageUrl(lang) + 'llms-full.txt'),
      ...languages
        .filter((lang) => lang !== 'en')
        .map((lang) => pageUrl(lang) + 'llms.txt'),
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

test('each directory, guide and full catalog shares the local practice links and answers', () => {
  for (const lang of languages) {
    const home = pageUrl(lang);
    const info = discoveryCopy[lang];
    const t = copy[lang];
    const directory = assistantDirectory(lang);
    const guide = markdownPage(lang);
    const catalog = textCatalog(lang);
    assert.match(directory, /^# Tukany\n\n> [^\n]+Lucas Marques[^\n]+\n/, lang);
    assert.ok(directory.includes(`](${home}llms-full.txt)`));
    assert.ok(directory.includes(String(SCALES.length)));
    assert.ok(directory.includes(String(TUNINGS.length)));
    for (const kind of kinds) {
      const url = pageUrl(lang, kind);
      assert.ok(directory.includes(`](${url})`));
      assert.ok(directory.includes(`](${url}index.md)`));
    }
    for (const source of [directory, guide, catalog]) {
      assert.doesNotMatch(source, /undefined|\{\w+\}/, lang);
      assert.ok(source.includes(`## ${info.examplesHeading}`));
      for (const { label, href } of practiceExamples(lang)) {
        assert.ok(source.includes(`[${label}](${href})`), href);
      }
      for (const [, href] of source.matchAll(/\]\((https:\/\/[^)]+)\)/g)) {
        const url = new URL(href);
        if (url.origin === siteOrigin) {
          assert.ok(href.startsWith(home), href);
          assert.equal(url.searchParams.has('lang'), false, href);
        }
      }
      assert.ok(source.includes(t.credits));
      assert.ok(source.includes('CC BY 4.0'));
    }
    for (const { question, answer, id } of info.questions) {
      for (const source of [catalog, guide]) {
        assert.ok(source.includes(`[${question}](${home}#answer-${id})`));
        assert.ok(source.includes(answer));
      }
    }
    const formula = new URL(catalog.match(/\]\(([^)]+[?&]formula=[^)]+)\)/)[1]);
    const state = readPracticeLink(formula.searchParams).state;
    assert.equal(formula.hash, '#pdf-export');
    assert.equal(state.root, 9);
    assert.equal(state.scale, 'custom');
    assert.deepEqual(spellScale(state), ['A', 'C', 'D', 'E', 'G']);
  }
});

test('every plain-text catalog reproduces all localized names, formulas, notes and playable tunings', () => {
  for (const lang of languages) {
    const rows = [
      ...textCatalog(lang).matchAll(/^- \[([^\]]+)\]\(([^)]+)\) · (\S+) · (.+)$/gm),
    ];
    assert.equal(rows.length, SCALES.length + TUNINGS.length, lang);
    const scales = new Set(),
      tunings = new Set();
    for (const [row, label, href, id, details] of rows) {
      const url = new URL(href);
      assert.equal(url.origin + url.pathname, pageUrl(lang), row);
      assert.equal(url.searchParams.get('key'), 'C', row);
      assert.equal(url.hash, '#fretboard', row);
      const { state } = readPracticeLink(url.searchParams);
      const tuning = TUNINGS.find((item) => item.id === id);
      if (tuning) {
        assert.equal(state.tuning, id, row);
        assert.equal(state.instrument, tuning.instrument, row);
        assert.equal(state.strings, tuning.strings, row);
        const instrument = discoveryCopy[lang].stringGroup
          .replace('{instrument}', copy[lang][tuning.instrument])
          .replace('{strings}', tuning.strings);
        assert.equal(label, `${instrument} · ${tuningName(tuning, lang)}`, row);
        assert.equal(
          details,
          tuning.notes.map((n) => midiName(n, tuning.preferred)).join(' '),
          row,
        );
        tunings.add(id);
      } else {
        const scale = SCALES.find((item) => item.id === id);
        assert.ok(scale, row);
        assert.equal(state.scale, id, row);
        assert.equal(label, scale.name[lang], row);
        assert.equal(
          details,
          `${scale.formula.map(prettyDegree).join(' ')} · ${spellScale(state).join(' ')}`,
          row,
        );
        scales.add(id);
      }
    }
    assert.deepEqual(scales, new Set(SCALES.map(({ id }) => id)), lang);
    assert.deepEqual(tunings, new Set(TUNINGS.map(({ id }) => id)), lang);
  }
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
