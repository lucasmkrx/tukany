// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInThisContext } from 'node:vm';
import { readPracticeLink } from '../src/practice-link.mjs';
import { pdfCopy } from '../src/pdf-copy.mjs';
import { createAtlas, pdfFonts } from '../src/pdf.mjs';
import { LANGUAGES } from '../src/locales.mjs';
import { FAMILIES, SCALES } from '../src/catalog.mjs';
import { copy } from '../src/i18n.mjs';
for (const name of ['pdf-lib.min.js', 'fontkit.umd.min.js'])
  runInThisContext(
    await readFile(new URL(`../public/vendor/${name}`, import.meta.url), 'utf8'),
    { filename: name },
  );
const asset = async (path) =>
  new Uint8Array(await readFile(new URL(`../public/${path}`, import.meta.url)));
test('individual charts are single, localized pages for guitar and bass', async () => {
  for (const state of [
    ...['ja', 'zh', 'ko', 'ru', 'id'].map((lang) => ({
      instrument: 'guitar',
      strings: 6,
      root: 6,
      scale: 'major',
      lang,
    })),
    { instrument: 'guitar', strings: 6, root: 7, scale: 'major', lang: 'en' },
    { instrument: 'guitar', strings: 6, root: 5, scale: 'minor-blues', lang: 'it' },
    { instrument: 'bass', strings: 4, root: 5, scale: 'minor-blues', lang: 'fr' },
    { instrument: 'guitar', strings: 7, root: 5, scale: 'minor-blues', lang: 'de' },
    {
      instrument: 'guitar',
      strings: 6,
      root: 9,
      scale: 'minor-pentatonic',
      hand: 'left',
      lang: 'pt',
    },
    {
      instrument: 'guitar',
      strings: 7,
      tuning: 'guitar-7-standard',
      root: 0,
      scale: 'harmonic-minor',
      lang: 'es',
    },
    {
      instrument: 'bass',
      strings: 4,
      hand: 'left',
      root: 0,
      scale: 'natural-minor',
      spelling: 'sharp',
      lang: 'en',
    },
    {
      instrument: 'guitar',
      strings: 7,
      tuning: 'guitar-7-drop-a',
      root: 6,
      lang: 'pt',
      scale: 'harmonic-minor',
      spelling: 'both',
    },
    {
      instrument: 'guitar',
      strings: 7,
      tuning: 'guitar-7-drop-a',
      hand: 'left',
      root: 1,
      lang: 'es',
      scale: 'harmonic-minor',
      spelling: 'both',
    },
    {
      instrument: 'bass',
      strings: 6,
      lang: 'es',
      scale: 'diminished-7',
    },
    {
      instrument: 'bass',
      strings: 4,
      tuning: 'custom',
      customTuning: 'C0 C4 C5 C6',
      frets: 20,
      root: 11,
      lang: 'en',
      scale: 'major',
    },
  ]) {
    const bytes = await createAtlas(state, { asset }),
      doc = await PDFLib.PDFDocument.load(bytes);
    assert.match(doc.getTitle(), /^Tukany · /);
    assert.equal(doc.getPageCount(), 1);
    assert.deepEqual(doc.getPage(0).getSize(), { width: 841.89, height: 595.28 });
    assert.equal(
      doc.catalog.get(PDFLib.PDFName.of('Lang')).decodeText(),
      LANGUAGES[state.lang].tag,
    );
    const scale = SCALES.find((entry) => entry.id === state.scale);
    assert.ok(doc.getTitle().includes(scale.name[state.lang]));
    assert.ok(doc.getTitle().includes(copy[state.lang][state.instrument]));
    if (state.lang === 'es') {
      assert.match(doc.getSubject(), /práctica guiada/);
      assert.match(doc.getKeywords(), /es-ES/);
    }
    const names = [...doc.context.enumerateIndirectObjects()]
      .filter(([, o]) => o instanceof PDFLib.PDFDict)
      .map(([, o]) => o.get(PDFLib.PDFName.of('BaseFont'))?.toString() ?? '')
      .join(' ');
    assert.equal(doc.getSubject(), pdfCopy[state.lang].subject);
    if (pdfFonts[state.lang]) {
      for (const path of pdfFonts[state.lang])
        assert.ok(names.includes(path.split('/').at(-1).replace('.ttf', '')));
      assert.doesNotMatch(names, /Literata|DejaVu/);
      continue;
    }
    assert.match(names, /\/DejaVuSans(?:-\d+)?(?:\s|$)/);
    assert.match(names, /DejaVuSans-Bold/);
    assert.match(names, /Literata-Bold/);
  }
});
test('Letter catalog has correctly sized pages, linked indexes, and bookmarks grouped by family', async () => {
  const state = { scale: 'major', lang: 'fr' };
  const doc = await PDFLib.PDFDocument.load(
    await createAtlas(state, { scope: 'catalog', paperSize: 'letter', asset }),
  );
  const pages = doc.getPages();
  assert.equal(pages.length, 70);
  for (const page of pages) assert.deepEqual(page.getSize(), { width: 792, height: 612 });
  const key = PDFLib.PDFName.of;
  const get = (dict, field) => doc.context.lookup(dict.get(key(field)));
  const destination = (item) => get(item, 'Dest').get(0).toString();
  const links = (page) =>
    page.node
      .Annots()
      .asArray()
      .map((ref) => doc.context.lookup(ref));
  const pageRefs = pages.map((page) => page.ref.toString());
  const coverTargets = links(pages[0]).map(destination);
  assert.ok(coverTargets.includes(pageRefs[1]));
  const alphaTargets = links(pages[1]).map(destination);
  const frOrder = [...SCALES].sort((a, b) => a.name.fr.localeCompare(b.name.fr, 'fr-FR'));
  assert.deepEqual(alphaTargets, [
    ...frOrder.map((scale) => pageRefs[3 + SCALES.indexOf(scale)]),
    pageRefs[0],
  ]);
  for (const [i, page] of pages.slice(3).entries()) {
    const [play, index, contents] = links(page);
    assert.equal(destination(index), pageRefs[1]);
    assert.equal(destination(contents), pageRefs[0]);
    const url = new URL(get(get(play, 'A'), 'URI').decodeText());
    assert.equal(url.origin, 'https://tukany.com');
    const { state } = readPracticeLink(url.searchParams);
    assert.equal(state.lang, 'fr');
    assert.equal(state.scale, SCALES[i].id);
  }
  const outlines = get(doc.catalog, 'Outlines');
  let item = get(outlines, 'First');
  assert.equal(get(item, 'Title').decodeText(), 'Couverture et sommaire');
  for (let i = 0; i < 3; i++) item = get(item, 'Next');
  for (const [id, family] of Object.entries(FAMILIES)) {
    const scales = SCALES.filter((scale) => scale.family === id);
    assert.equal(get(item, 'Title').decodeText(), family.fr);
    assert.equal(get(item, 'Count').asNumber(), -scales.length);
    assert.ok(coverTargets.includes(destination(item)));
    let child = get(item, 'First');
    assert.equal(destination(item), destination(child));
    for (const scale of scales) {
      assert.equal(destination(child), pageRefs[3 + SCALES.indexOf(scale)]);
      assert.ok(get(child, 'Title').decodeText().includes(scale.name.fr));
      child = get(child, 'Next');
    }
    assert.equal(child, undefined);
    item = get(item, 'Next');
  }
  assert.equal(item, undefined);
});
test('all-key exports keep one scale per map page and support cancellation', async () => {
  const bytes = await createAtlas(
      { scale: 'minor-pentatonic' },
      { asset, allKeys: true },
    ),
    doc = await PDFLib.PDFDocument.load(bytes);
  assert.equal(doc.getPageCount(), 14);
  assert.ok(doc.getTitle().includes('Minor pentatonic in all 12 keys'));
  const destinations = doc
    .getPage(0)
    .node.Annots()
    .asArray()
    .map((ref) =>
      doc.context.lookup(ref).get(PDFLib.PDFName.of('Dest')).get(0).toString(),
    );
  for (const page of doc.getPages().slice(1))
    assert.ok(destinations.includes(page.ref.toString()));
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(() => createAtlas({}, { asset, signal: controller.signal }), {
    name: 'AbortError',
  });
});

test('the 12-key guide transposes custom formulas without carrying over a single position', async () => {
  const input = {
    scale: 'custom',
    formula: '1 2 b3 5 b7',
    root: 6,
    tonic: 'Gb',
    instrument: 'bass',
    strings: 5,
    hand: 'left',
    labels: 'degrees',
    range: 'octave-3',
    allNotes: true,
  };
  const bytes = await createAtlas(input, { asset, allKeys: true, paperSize: 'letter' });
  const doc = await PDFLib.PDFDocument.load(bytes);
  const key = PDFLib.PDFName.of;
  const charts = doc.getPages().slice(2);
  assert.equal(charts.length, 12);
  for (const [root, page] of charts.entries()) {
    const play = doc.context.lookup(page.node.Annots().get(0));
    const url = new URL(play.get(key('A')).get(key('URI')).decodeText());
    const { state, range } = readPracticeLink(url.searchParams);
    assert.equal(state.root, root);
    if (root === input.root) assert.equal(state.tonic, input.tonic);
    for (const field of ['scale', 'formula', 'instrument', 'strings', 'hand', 'labels'])
      assert.equal(state[field], input[field], field);
    assert.equal(range, 'full');
    assert.equal(state.allNotes, false);
  }
});

test('main-scale exports name the actual fingering system and include every pattern', async () => {
  const drawText = PDFLib.PDFPage.prototype.drawText;
  const rendered = [];
  PDFLib.PDFPage.prototype.drawText = function (value, options) {
    rendered.push({ page: this.ref.toString(), value, ...options });
    return drawText.call(this, value, options);
  };
  try {
    for (const lang of ['en', 'pt', 'es']) {
      for (const [scale, system, count] of [
        ['harmonic-minor', 'three-per-string', 7],
        ['minor-blues', 'blues', 5],
        ['whole-tone', 'three-per-string', 6],
        ['diminished-hw', 'four-per-string', 8],
      ]) {
        rendered.length = 0;
        const bytes = await createAtlas({ scale, root: 9, frets: 24, lang }, { asset });
        const doc = await PDFLib.PDFDocument.load(bytes);
        assert.equal(doc.getPageCount(), 1);
        const map = rendered.filter(
          (item) => item.page === doc.getPage(0).ref.toString(),
        );
        const heading = `${copy[lang].patterns} · ${copy[lang].patternSystems[system]}`;
        assert.ok(
          map.some((item) => item.value === heading),
          `${lang}: ${scale}`,
        );
        const captions = map.filter(
          (item) =>
            item.value.startsWith(copy[lang].pattern + ' ') && /\d+ ·/.test(item.value),
        );
        assert.equal(captions.length, count, `${lang}: ${scale}`);
        assert.ok(captions.every((item) => item.size >= 7));
        assert.ok(captions.every((item) => item.y > 90));
      }
    }
  } finally {
    PDFLib.PDFPage.prototype.drawText = drawText;
  }
});

test('key-spelled PDFs retain distinct enharmonic tonics and written scale notes', async () => {
  const drawText = PDFLib.PDFPage.prototype.drawText;
  const rendered = [];
  PDFLib.PDFPage.prototype.drawText = function (value, options) {
    rendered.push({ page: this.ref.toString(), value });
    return drawText.call(this, value, options);
  };
  try {
    for (const [root, tonic, lang, expected, unwanted] of [
      [6, 'F#', 'en', 'E♯', 'C♭'],
      [6, 'Gb', 'pt', 'C♭', 'E♯'],
      [1, 'C#', 'es', 'B♯', 'C♭'],
    ]) {
      rendered.length = 0;
      const bytes = await createAtlas(
        { root, tonic, lang, scale: 'major', spelling: 'key' },
        { asset },
      );
      const doc = await PDFLib.PDFDocument.load(bytes);
      const map = rendered.filter((item) => item.page === doc.getPage(0).ref.toString());
      assert.ok(
        map.some((item) => item.value === expected),
        `${tonic}: ${expected}`,
      );
      assert.ok(!map.some((item) => item.value === unwanted), `${tonic}: no ${unwanted}`);
      assert.ok(doc.getTitle().includes(tonic.replace('#', '♯').replace('b', '♭')));
    }
  } finally {
    PDFLib.PDFPage.prototype.drawText = drawText;
  }
});

test('individual charts honor the selected fingering and outside-note display', async () => {
  const drawText = PDFLib.PDFPage.prototype.drawText;
  const printed = new Set();
  PDFLib.PDFPage.prototype.drawText = function (value, options) {
    printed.add(value);
    return drawText.call(this, value, options);
  };
  try {
    for (const allNotes of [false, true]) {
      printed.clear();
      await createAtlas(
        { scale: 'major', root: 0, range: 'caged-major-1', spelling: 'sharp', allNotes },
        { asset },
      );
      assert.ok(printed.has('Pattern 1'));
      assert.equal(printed.has('G♯'), allNotes);
    }
  } finally {
    PDFLib.PDFPage.prototype.drawText = drawText;
  }
});

test('practice links and starting points follow the selected shape in either hand', async () => {
  const drawText = PDFLib.PDFPage.prototype.drawText;
  const printed = [];
  PDFLib.PDFPage.prototype.drawText = function (value, options) {
    printed.push({ value, ...options });
    return drawText.call(this, value, options);
  };
  try {
    for (const hand of ['left', 'right']) {
      printed.length = 0;
      const bytes = await createAtlas(
        {
          instrument: 'bass',
          root: 9,
          scale: 'minor-blues',
          hand,
          range: 'octave-2',
          frets: 24,
          labels: 'degrees',
          allNotes: true,
        },
        { asset },
      );
      const doc = await PDFLib.PDFDocument.load(bytes);
      const key = PDFLib.PDFName.of;
      const link = doc.context.lookup(doc.getPage(0).node.Annots().get(0));
      const url = new URL(link.get(key('A')).get(key('URI')).decodeText());
      const { state, range } = readPracticeLink(url.searchParams);
      assert.equal(state.hand, hand);
      assert.equal(range, 'octave-2');
      assert.equal(state.frets, 24);
      assert.equal(state.labels, 'degrees');
      assert.equal(state.allNotes, true);
      assert.equal(state.root, 9);
      assert.equal(state.instrument, 'bass');
      const labels = printed.map((item) => item.value);
      assert.ok(labels.includes('A · String 3 · Open'));
      assert.ok(labels.includes('Pattern 1 · String 4 · Fret 5'));
      assert.ok(labels.includes('Pattern 2 · String 3 · Open'));
    }
  } finally {
    PDFLib.PDFPage.prototype.drawText = drawText;
  }
});

test('a map without a fingering aligns playable TAB frets to staff notes in time order', async () => {
  const page = PDFLib.PDFPage.prototype;
  const { drawText, drawEllipse } = page;
  const texts = [],
    heads = [];
  page.drawText = function (value, options) {
    texts.push({ value, ...options });
    return drawText.call(this, value, options);
  };
  page.drawEllipse = function (options) {
    if (options.rotate) heads.push(options.x);
    return drawEllipse.call(this, options);
  };
  try {
    for (const [settings, expected] of [
      [{ scale: 'major-triad', root: 0, hand: 'right' }, ['8', '12', '15', '20']],
      [{ scale: 'major-triad', root: 0, hand: 'left' }, ['8', '12', '15', '20']],
      // Repeated roots on different strings still need separate staff notes.
      [
        { tuning: 'custom', customTuning: 'C2 C#2 D2 C3 C#3 D3', frets: 20, root: 11 },
        ['11', '10', '9', '11', '10', '9'],
      ],
    ]) {
      texts.length = heads.length = 0;
      await createAtlas(settings, { asset });
      assert.ok(texts.some(({ value }) => value === 'TAB'));
      const tab = texts.filter(({ value, y }) => y < 150 && /^\d+$/.test(value));
      assert.deepEqual(
        tab.map(({ value }) => value),
        expected,
      );
      assert.equal(heads.length, tab.length);
      for (const [i, { x, font, size, value }] of tab.entries()) {
        assert.ok(
          Math.abs(x + font.widthOfTextAtSize(value, size) / 2 - heads[i]) < 0.01,
        );
        if (i) assert.ok(x > tab[i - 1].x);
      }
    }
  } finally {
    page.drawText = drawText;
    page.drawEllipse = drawEllipse;
  }
});

test('covers and charts keep the enlarged vector artwork together at the right margin', async (t) => {
  const marks = await Promise.all(
    ['tukany-logo', 'tukany-wordmark'].map(async (name) => {
      const source = new TextDecoder().decode(await asset(`assets/${name}.svg`));
      const [, width, height] = source.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
      return {
        path: source.match(/ d="([^"]+)"/)[1],
        width: Number(width),
        height: Number(height),
      };
    }),
  );
  const paths = t.mock.method(PDFLib.PDFPage.prototype, 'drawSvgPath');
  for (const paperSize of ['a4', 'letter']) {
    paths.mock.resetCalls();
    await createAtlas(
      { scale: 'minor-blues', root: 9, instrument: 'bass' },
      { asset, scope: 'family', paperSize },
    );
    const [birds, words] = marks.map(({ path, width, height }) =>
      paths.mock.calls
        .filter(({ arguments: [d] }) => d === path)
        .map(({ arguments: [, { scale, x, y }], this: page }) => ({
          x,
          top: page.getHeight() - y,
          right: x + scale * width,
          height: height * scale,
          page,
        })),
    );
    assert.equal(words.length, 4);
    assert.equal(birds.length, words.length);
    words.forEach((word, i) => {
      const bird = birds[i];
      assert.equal(word.page, bird.page);
      assert.ok(word.height >= (i === 0 ? 64 : 42));
      assert.ok(Math.abs(bird.height - word.height * 0.75) < 0.01);
      assert.ok(Math.abs(word.right - word.page.getWidth() + 32) < 0.01);
      assert.ok(bird.right < word.x && word.x - bird.right < word.height * 0.15);
      assert.ok(word.top > bird.top && word.top - bird.top < 2);
    });
  }
});

test('the written octave starts on the indicated string and fret of the chosen pattern', async (t) => {
  const labels = t.mock.method(PDFLib.PDFPage.prototype, 'drawText');
  const ellipses = t.mock.method(PDFLib.PDFPage.prototype, 'drawEllipse');
  for (const [range, cue, octave] of [
    [undefined, 'C · String 6 · Fret 8', 'C4 - C5'],
    ['caged-major-2', 'C · String 4 · Fret 10', 'C5 - C6'],
  ]) {
    labels.mock.resetCalls();
    ellipses.mock.resetCalls();
    await createAtlas({ scale: 'major', root: 0, range }, { asset });
    const text = labels.mock.calls.map(({ arguments: [value] }) => value);
    assert.ok(text.includes(cue));
    assert.ok(text.includes(octave));
    assert.equal(
      ellipses.mock.calls.filter(({ arguments: [options] }) => options.rotate).length,
      8,
    );
  }
});

test('a single-key book keeps the same tonic on every chart and practice link', async () => {
  const doc = await PDFLib.PDFDocument.load(
    await createAtlas(
      { scale: 'minor-pentatonic', root: 10 },
      { asset, scope: 'family' },
    ),
  );
  const key = PDFLib.PDFName.of;
  for (const page of doc.getPages().slice(2)) {
    const play = doc.context.lookup(page.node.Annots().get(0));
    const url = new URL(play.get(key('A')).get(key('URI')).decodeText());
    assert.equal(url.searchParams.get('key'), 'Bb');
  }
});

test('every edition supplies guide text and East Asian fonts cover the translated catalog', async () => {
  for (const lang of Object.keys(LANGUAGES)) {
    assert.deepEqual(Object.keys(pdfCopy[lang]).sort(), Object.keys(pdfCopy.en).sort());
    assert.ok(Object.values(pdfCopy[lang]).every((s) => s.trim()));
    assert.match(pdfCopy[lang].strings, /\{pitches\}/);
    if (!pdfFonts[lang]) continue;
    const text =
      JSON.stringify([
        copy[lang],
        pdfCopy[lang],
        SCALES.map((scale) => scale.name[lang]),
        Object.values(FAMILIES).map((f) => f[lang]),
      ]) + '♭♮♯↗→·–';
    for (const path of pdfFonts[lang]) {
      const face = globalThis.fontkit.create(await asset(path));
      const missing = [...new Set(text)].filter(
        (c) => !face.hasGlyphForCodePoint(c.codePointAt(0)),
      );
      assert.deepEqual(missing, [], path);
    }
  }
});
