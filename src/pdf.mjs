// SPDX-License-Identifier: MPL-2.0

import {
  selection,
  boardModel,
  rootName,
  spellScale,
  midiName,
  noteName,
  prettyDegree,
  fretFill,
  needsLightLabel,
  PALETTE,
  SCALES,
  pitchPreference,
} from './music.mjs';
import { FAMILIES } from './catalog.mjs';
import {
  guideBoardLayout,
  singleStringPractice,
  guidePatternLayout,
  guidePlan,
  catalogIndexCapacity,
  catalogIndexColumns,
} from './guide-layout.mjs';
import { copy } from './i18n.mjs';
import { practicePatterns } from './patterns.mjs';
import { practiceParams } from './practice-link.mjs';
import { pageUrl } from './site.mjs';
import { scaleName } from './workspace.mjs';
import {
  accidentalPaths,
  keySignaturePositions,
  lineGap,
  staffLayout,
  staffTop,
  staffY,
} from './staff.mjs';
import { LANGUAGES, tuningName as localizedTuningName } from './locales.mjs';
const paperSizes = { a4: [841.89, 595.28], letter: [792, 612] };

export async function createAtlas(
  input = {},
  {
    scope = 'selected',
    allKeys = false,
    paperSize = 'a4',
    asset,
    progress = () => {},
    signal,
  } = {},
) {
  if (!Object.hasOwn(paperSizes, paperSize))
    throw new Error('Paper size must be a4 or letter');
  const [W, H] = paperSizes[paperSize],
    M = 32,
    R = W - M;
  const pdf = globalThis.PDFLib ?? {};
  const { PDFDocument, rgb, PDFName, PDFString, PDFHexString } = pdf;
  if (!PDFDocument || !globalThis.fontkit)
    throw new Error('PDF libraries are not loaded');
  const get =
    asset ??
    (async (path) => {
      const r = await fetch(new URL(`../${path}`, import.meta.url));
      if (!r.ok) throw new Error(`Cannot load ${path}`);
      return new Uint8Array(await r.arrayBuffer());
    });
  const initial = selection({
      ...input,
      allNotes: scope === 'selected' && !allKeys && input.allNotes,
    }),
    t = copy[initial.lang];
  const tr = (en, pt, es, it, fr, de) => ({ en, pt, es, it, fr, de })[initial.lang],
    doc = await PDFDocument.create();
  doc.registerFontkit(globalThis.fontkit);
  const [bodyBytes, boldBytes, titleBytes, wordmarkBytes, birdBytes] = await Promise.all([
    get('assets/fonts/DejaVuSans.ttf'),
    get('assets/fonts/DejaVuSans-Bold.ttf'),
    get('assets/fonts/Literata-Bold.ttf'),
    get('assets/tukany-wordmark.svg'),
    get('assets/tukany-logo.svg'),
  ]);
  const body = await doc.embedFont(bodyBytes, { subset: true }),
    bold = await doc.embedFont(boldBytes, { subset: true }),
    display = await doc.embedFont(titleBytes, { subset: true });
  const color = (hex) =>
    rgb(
      ...hex
        .replace('#', '')
        .match(/../g)
        .map((v) => parseInt(v, 16) / 255),
    );
  const ink = color('#12171b'),
    muted = color('#57524d'),
    accent = color('#9d390c'),
    orange = color('#d85a16'),
    rule = color('#d4cfc5'),
    grid = color('#aeaaa1'),
    paper = rgb(1, 1, 1),
    pale = color('#faf8f2');
  const fretColors = {
    open: '#efebe5',
    octave: '#e9e3da',
    marker: '#f2eee8',
    upper: '#f8f5f0',
    lower: '#ffffff',
  };
  // Use the original vector artwork and its light-mode fills for print.
  function readMark(bytes) {
    const svg = new TextDecoder().decode(bytes);
    const bounds = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    const paths = [...svg.matchAll(/<path fill="(#[\da-fA-F]{6})" d="([^"]+)"/g)];
    if (!bounds || !paths.length) throw new Error('Cannot read the Tukany logo');
    return {
      width: Number(bounds[1]),
      height: Number(bounds[2]),
      paths: paths.map(([, fill, d]) => ({ d, fill: color(fill) })),
    };
  }
  const bird = readMark(birdBytes);
  const wordmark = readMark(wordmarkBytes);
  function drawMark(page, mark, x, top, height) {
    for (const { d, fill } of mark.paths)
      page.drawSvgPath(d, {
        x,
        y: H - top,
        scale: height / mark.height,
        color: fill,
      });
  }
  function brand(page, top = 17, height = 44) {
    const birdHeight = height * 0.75;
    const birdWidth = birdHeight * (bird.width / bird.height);
    const wordmarkX = R - height * (wordmark.width / wordmark.height);
    const x = wordmarkX - birdWidth - height * 0.12;
    // Match the spacing and capital T alignment of the website lockup.
    drawMark(page, bird, x, top, birdHeight);
    drawMark(page, wordmark, wordmarkX, top + height * 0.02, height);
    return x;
  }
  const selected =
    scope === 'catalog'
      ? SCALES
      : scope === 'family'
        ? SCALES.filter((s) => s.family === initial.scaleData.family)
        : [initial.scaleData];
  if (!selected.length) throw new Error(t.selectFamily);
  const variants = selected
    .flatMap((scale) =>
      (allKeys && scope === 'selected'
        ? Array.from({ length: 12 }, (_, root) => root)
        : [initial.root]
      ).map((root) =>
        selection({
          ...initial,
          root,
          // Keep the spelling on the cover throughout a single-key book.
          tonic: scope === 'selected' ? initial.tonic : rootName(initial),
          scale: scale.id,
        }),
      ),
    )
    .map((s) => ({ ...s, title: `${rootName(s)} ${s.scaleData.name[s.lang]}` }));
  const collection =
    scope === 'catalog'
      ? t.scalesAndArpeggios
      : scope === 'family'
        ? FAMILIES[initial.scaleData.family][initial.lang]
        : scaleName(initial.scaleData, initial.lang);
  const editionTitle =
    scope !== 'selected'
      ? t.collectionOnRoot
          .replace('{collection}', collection)
          .replace('{root}', rootName(initial))
      : allKeys
        ? t.scaleInAllKeys.replace('{scale}', collection)
        : variants[0].title;
  const plan = guidePlan(variants, {
    scope,
    coverTitle: tr(
      'Cover and contents',
      'Capa e sumário',
      'Portada e índice',
      'Copertina e indice',
      'Couverture et sommaire',
      'Titelblatt und Inhaltsverzeichnis',
    ),
    readTitle: tr(
      'How to use this guide',
      'Como usar este guia',
      'Cómo usar esta guía',
      'Come usare questa guida',
      'Mode d’emploi',
      'So nutzt du diesen Leitfaden',
    ),
    contentsTitle:
      scope === 'catalog'
        ? tr(
            'Alphabetical index',
            'Índice alfabético',
            'Índice alfabético',
            'Indice alfabetico',
            'Index alphabétique',
            'Alphabetisches Register',
          )
        : tr(
            'Contents, continued',
            'Continuação do sumário',
            'Continuación del índice',
            'Indice (seguito)',
            'Sommaire (suite)',
            'Inhalt (Fortsetzung)',
          ),
  });
  const chartEntries = plan.entries.filter((entry) => entry.type === 'scale');
  const catalogFamilies =
    scope === 'catalog'
      ? Object.entries(FAMILIES).flatMap(([id, names]) => {
          const children = chartEntries.filter(
            (entry) => entry.state.scaleData.family === id,
          );
          return children.length
            ? [{ title: names[initial.lang], number: children[0].number, children }]
            : [];
        })
      : [];
  const pages = plan.entries.map(() => {
    const p = doc.addPage([W, H]);
    p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: paper });
    return p;
  });
  const checkAbort = () => {
    if (signal?.aborted) throw new DOMException('Export canceled', 'AbortError');
  };
  checkAbort();
  function rect(page, x, top, width, height, fill, border) {
    page.drawRectangle({
      x,
      y: H - top - height,
      width,
      height,
      color: fill,
      borderColor: border,
      borderWidth: border ? 0.5 : 0,
    });
  }
  function line(page, x, y, z, v, stroke = rule, width = 0.6) {
    page.drawLine({
      start: { x, y: H - y },
      end: { x: z, y: H - v },
      thickness: width,
      color: stroke,
    });
  }
  function circle(page, x, y, r, fill, border, width = 0.5) {
    page.drawCircle({
      x,
      y: H - y,
      size: r,
      color: typeof fill === 'string' ? color(fill) : fill,
      borderColor: border
        ? typeof border === 'string'
          ? color(border)
          : border
        : undefined,
      borderWidth: border ? width : 0,
    });
  }
  function poly(page, points, fill, border) {
    const [[firstX, firstY], ...rest] = points;
    page.pushOperators(
      pdf.pushGraphicsState(),
      pdf.setFillingColor(fill),
      pdf.setStrokingColor(border),
      pdf.setLineWidth(0.45),
      pdf.moveTo(firstX, H - firstY),
      ...rest.map(([x, y]) => pdf.lineTo(x, H - y)),
      pdf.closePath(),
      pdf.fillAndStroke(),
      pdf.popGraphicsState(),
    );
  }
  function openStringColumn(page, left, right, top, bottom) {
    const y1 = H - top,
      y2 = H - bottom,
      radius = 7;
    page.pushOperators(
      pdf.pushGraphicsState(),
      pdf.setFillingColor(color(fretFill(0, fretColors))),
      pdf.moveTo(left + radius, y1),
      pdf.lineTo(right - radius, y1),
      pdf.appendQuadraticCurve(right, y1, right, y1 - radius),
      pdf.lineTo(right, y2 + radius),
      pdf.appendQuadraticCurve(right, y2, right - radius, y2),
      pdf.lineTo(left + radius, y2),
      pdf.appendQuadraticCurve(left, y2, left, y2 + radius),
      pdf.lineTo(left, y1 - radius),
      pdf.appendQuadraticCurve(left, y1, left + radius, y1),
      pdf.closePath(),
      pdf.fill(),
      pdf.popGraphicsState(),
    );
  }
  function text(
    page,
    x,
    top,
    str,
    size = 10,
    font = body,
    fill = ink,
    width,
    align = 'left',
  ) {
    str = String(str);
    const measured = font.widthOfTextAtSize(str, size);
    if (width && measured > width) size *= width / measured;
    const actual = Math.min(width ?? measured, measured);
    const xx = x - (align === 'right' ? actual : align === 'center' ? actual / 2 : 0);
    page.drawText(str, { x: xx, y: H - top, size, font, color: fill });
  }
  // Literata covers all six languages. Use the music-capable face for accidentals.
  function heading(page, x, top, value, size, width, fill = ink) {
    const runs = value
      .split(/([♯♭♮]+)/)
      .filter(Boolean)
      .map((str) => ({
        str,
        font: /[♯♭♮]/.test(str) ? bold : display,
      }));
    const length = runs.reduce(
      (sum, { str, font }) => sum + font.widthOfTextAtSize(str, size),
      0,
    );
    size *= Math.min(1, width / length);
    for (const { str, font } of runs) {
      text(page, x, top, str, size, font, fill);
      x += font.widthOfTextAtSize(str, size);
    }
  }
  function kicker(page, x, top, value, width) {
    rect(page, x, top - 6, 15, 2.6, orange);
    text(
      page,
      x + 22,
      top - 1,
      value.toLocaleUpperCase(LANGUAGES[initial.lang].tag),
      8.5,
      bold,
      accent,
      width - 22,
    );
  }
  function wrapParagraph(str, width, size) {
    const lines = [''];
    for (const word of str.split(/\s+/)) {
      const next = (lines.at(-1) + ' ' + word).trim();
      if (lines.at(-1) && body.widthOfTextAtSize(next, size) > width) lines.push(word);
      else lines[lines.length - 1] = next;
    }
    return lines;
  }
  const ringWidth = (r, small) => (small ? Math.min(1.25, r * 0.22) : 1.65);
  function note(page, x, y, pc, root, r, label = '', small = false, dim = false) {
    const fill = dim ? '#e4e1da' : (PALETTE[pc] ?? '#ffffff');
    if (root) {
      const ring = ringWidth(r, small);
      circle(page, x, y, r + ring, dim ? '#868078' : '#111111');
      // On white accidentals use the whole rim for contrast.
      if (fill !== '#ffffff') circle(page, x, y, r + ring * 0.42, paper);
    }
    // A fine edge keeps light notes visible on a monochrome print.
    const edge =
      fill === '#ffffff' && !root
        ? ink
        : !dim && [2, 4].includes(pc)
          ? '#90732d'
          : undefined;
    circle(page, x, y, r, fill, edge, fill === '#ffffff' ? (small ? 0.5 : 0.65) : 0.3);
    if (!label) return;
    const size = Math.min(small ? 10 : 12, r * (small ? 1.55 : 1.34)),
      labelInk = dim ? muted : needsLightLabel(pc) ? paper : ink;
    if (label.includes('/')) {
      const splitSize = Math.min(size * 0.8, r * 0.95);
      label
        .split('/')
        .forEach((name, i) =>
          text(
            page,
            x,
            y + (i ? 0.76 : -0.13) * splitSize,
            name,
            splitSize,
            bold,
            labelInk,
            r * 1.63,
            'center',
          ),
        );
    } else {
      const fitted = Math.min(size, (r * 1.78) / bold.widthOfTextAtSize(label, 1));
      text(
        page,
        x,
        y + fitted * 0.35,
        label,
        fitted,
        bold,
        labelInk,
        undefined,
        'center',
      );
    }
  }
  const instrument = (s) => t[s.instrument],
    hand = (s) => t[s.hand];
  const tuningName = (s) => localizedTuningName(s.tuningData, s.lang);
  const rootTerm = (s) =>
    s.scaleData.family === 'arpeggio'
      ? t.chordRoot
      : tr('Tonic', 'Tônica', 'Tónica', 'Tonica', 'Tonique', 'Grundton');
  const rootMarker = (s) =>
    s.scaleData.family === 'arpeggio' ? t.chordRootMarker : t.rootMarker;
  // The tuning uses one unambiguous name per string. Dual spellings
  // remain available on the map itself and in the note/degree key.
  const tuningSpelling = (s) =>
    s.spelling === 'both' ? s.tuningData.preferred : pitchPreference(s);
  const pitchNames = (s, octaves = false) =>
    s.tuningData.notes.map((m) =>
      octaves ? midiName(m, tuningSpelling(s)) : noteName(m, tuningSpelling(s)),
    );
  const contentsTitle = tr(
    'Contents',
    'Sumário',
    'Índice',
    'Indice',
    'Sommaire',
    'Inhalt',
  );
  function footer(page, n, chart, focused) {
    const baseline = H - 20;
    line(page, M, baseline - 13, R, baseline - 13);
    text(page, M, baseline, 'Tukany  ·  Lucas Marques  ·  CC BY 4.0', 8, body, muted);
    const links = [];
    if (chart) {
      const label = tr(
        'Play on',
        'Tocar em',
        'Tocar en',
        'Suona su',
        'Jouer sur',
        'Spielen auf',
      );
      links.push([
        label + ' tukany.com ↗',
        pageUrl(chart.lang) + '?' + practiceParams(chart, focused?.id),
      ]);
      if (scope === 'catalog') links.push([plan.entries[1].title, 2]);
    }
    if (n > 1) links.push([contentsTitle, 1]);
    const gap = 18;
    const end = pages.length === 1 ? R : R - 60;
    const sizes = links.map(([label]) => bold.widthOfTextAtSize(label, 8.5));
    let x = end - sizes.reduce((sum, w) => sum + w, 0) - (links.length - 1) * gap;
    links.forEach(([label, target], i) => {
      text(page, x, baseline, label, 8.5, bold, accent);
      line(page, x, baseline + 2, x + sizes[i], baseline + 2, orange, 0.45);
      addLink(page, [x, baseline - 10, x + sizes[i], baseline + 5], target);
      x += sizes[i] + gap;
    });
    if (pages.length > 1)
      text(page, R, baseline, `${n} / ${pages.length}`, 8.5, bold, ink, 50, 'right');
  }
  function setup(page, s, x, top, width, cover = false) {
    const unit = (term) =>
      s.lang === 'de' ? term : term.toLocaleLowerCase(LANGUAGES[s.lang].tag);
    const details = `${instrument(s)} · ${s.strings} ${unit(t.strings)} · ${s.frets} ${unit(t.frets)} · ${hand(s)}`;
    if (cover) {
      const half = width / 2 - 12;
      text(page, x, top, details, 10.5, bold, ink, half);
      text(page, x, top + 16, tuningName(s), 10, body, muted, half);
      text(page, R, top, t.openStrings, 9.5, body, muted, half, 'right');
      text(
        page,
        R,
        top + 16,
        pitchNames(s, true).join('    '),
        10.5,
        bold,
        ink,
        half,
        'right',
      );
      return;
    }
    text(page, x, top, details, 9.5, bold, ink, width, 'right');
    text(
      page,
      x,
      top + 13,
      `${tuningName(s)} · ${t.openStrings}`,
      8.5,
      body,
      muted,
      width,
      'right',
    );
    text(
      page,
      x,
      top + 26,
      pitchNames(s, true).join('    '),
      9,
      bold,
      ink,
      width,
      'right',
    );
  }
  function head(page, title, subtitle) {
    const titleWidth = brand(page) - M - 24;
    kicker(page, M, 29, editionTitle, titleWidth);
    heading(page, M, 59, title, 27, titleWidth);
    if (subtitle) text(page, M, 82, subtitle, 10, body, muted, R - M);
  }
  function drawBoard(
    page,
    state,
    {
      x = M,
      top = 128,
      width = R - M,
      height = 190,
      lo = 0,
      hi = state.frets,
      small = false,
      route,
      excerpt = false,
      focus,
      focusPattern,
    } = {},
  ) {
    const model = boardModel(state, { lo, hi }),
      l = guideBoardLayout(state, { x, top, width, height, lo, hi, small, excerpt });
    if (small) {
      for (let f = lo; f <= hi; f++) {
        const [a, b] = l.edges(f);
        rect(
          page,
          Math.min(a, b),
          top,
          Math.abs(b - a),
          height,
          color(fretFill(f, fretColors)),
          grid,
        );
      }
    } else {
      const [oa, ob] = l.edges(0),
        left = Math.min(oa, ob),
        right = Math.max(oa, ob),
        openTop = l.edgeY(l.nut),
        openBottom = l.edgeY(l.nut, true);
      openStringColumn(page, left, right, openTop, openBottom);
      for (let f = 1; f <= hi; f++) {
        const [a, b] = l.edges(f);
        poly(
          page,
          [
            [a, l.edgeY(a)],
            [b, l.edgeY(b)],
            [b, l.edgeY(b, true)],
            [a, l.edgeY(a, true)],
          ],
          color(fretFill(f, fretColors)),
          grid,
        );
      }
    }
    model.rows.forEach((m, row) => {
      const stroke = color('#847f77'),
        thickness = small ? 0.45 + row * 0.05 : 0.5 + row * 0.07;
      if (!small)
        line(
          page,
          l.left,
          l.stringY(row, l.left),
          l.nut,
          l.stringY(row, l.nut),
          stroke,
          thickness,
        );
      line(
        page,
        !small ? l.nut : l.left,
        l.stringY(row, !small ? l.nut : l.left),
        l.end,
        l.stringY(row, l.end),
        stroke,
        thickness,
      );
      const compact = small || excerpt;
      const name = compact
        ? noteName(m, tuningSpelling(state))
        : midiName(m, tuningSpelling(state));
      const size = compact ? Math.min(7.5, l.rowGap * 0.78) : 9;
      const baseline = l.y(row, lo) + size * 0.34;
      const labelX = compact ? l.labelX : (l.labelX + l.left) / 2;
      if (!compact)
        text(
          page,
          l.labelX + (state.hand === 'left' ? 10 : -10),
          baseline,
          row + 1,
          8,
          body,
          muted,
          8,
          'center',
        );
      text(page, labelX, baseline, name, size, bold, ink, compact ? 13 : 22, 'center');
    });
    if (l.nut !== null)
      line(
        page,
        l.nut,
        l.edgeY(l.nut),
        l.nut,
        l.edgeY(l.nut, true),
        ink,
        small ? 1.8 : 3,
      );
    const points = route?.points ?? model.points;
    for (const n of points) {
      const [a, b] = l.edges(n.fret);
      const gap = l.y(1, n.fret) - l.y(0, n.fret);
      const dotSize = Math.min(
        Math.abs(a - b) / 2,
        gap / 2,
        l.y(0, n.fret) - l.edgeY(l.center(n.fret)),
      );
      // Keep an unbroken gap between the outer ring and adjacent strings.
      const space = dotSize - (small ? 0.6 : 1.05);
      const radius = Math.min(
        excerpt ? 8.5 : small ? 10.5 : 11,
        space - (n.root ? ringWidth(space, small) : 0),
      );
      const label = small
        ? n.root
          ? rootMarker(state)
          : n.degree
        : state.labels === 'degrees'
          ? n.degree
          : n.name;
      note(
        page,
        l.center(n.fret),
        l.y(n.row, n.fret),
        n.pc,
        n.root,
        radius,
        label,
        small,
        n.inScale === false || Boolean(focus && !focus.has(`${n.row}:${n.fret}`)),
      );
    }
    if (focusPattern) {
      const edges = [...l.edges(focusPattern.lo), ...l.edges(focusPattern.hi)];
      const left = Math.min(...edges),
        right = Math.max(...edges);
      const y = top - 3;
      line(page, left, y, right, y, accent, 0.8);
      line(page, left, y, left, top + 2, accent, 0.8);
      line(page, right, y, right, top + 2, accent, 0.8);
      text(
        page,
        (left + right) / 2,
        y - 3,
        `${t.pattern} ${focusPattern.number}`,
        7.5,
        bold,
        accent,
        right - left + 12,
        'center',
      );
    }
    let previousLabel = lo;
    const labelSize = small || excerpt ? 7.5 : 8.5;
    const fretLabel = (fret) =>
      fret === 0 && !small && !excerpt ? t.open : String(fret);
    const labelWidth = (fret) =>
      (fret % 12 === 0 ? bold : body).widthOfTextAtSize(fretLabel(fret), labelSize);
    const labelsFit = (a, b) =>
      Math.abs(l.center(a) - l.center(b)) >= (labelWidth(a) + labelWidth(b)) / 2 + 2;
    // Use a predictable interval when every fret number won't fit.
    const sparse = (small || excerpt) && hi > lo && !labelsFit(hi - 1, hi);
    for (let f = lo; f <= hi; f++) {
      if (sparse && f !== lo && f !== hi && f % 2 !== 0) continue;
      const yy = top + height + (small ? 10 : 13);
      if (f !== lo && f !== hi && (!labelsFit(previousLabel, f) || !labelsFit(f, hi)))
        continue;
      previousLabel = f;
      text(
        page,
        l.center(f),
        yy,
        fretLabel(f),
        labelSize,
        f % 12 === 0 ? bold : body,
        f % 12 === 0 ? ink : muted,
        undefined,
        'center',
      );
    }
  }
  function addLink(page, box, target) {
    const annot = doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [box[0], H - box[3], box[2], H - box[1]],
      Border: [0, 0, 0],
      ...(typeof target === 'string'
        ? { A: { S: 'URI', URI: PDFString.of(target) } }
        : { Dest: [pages[target - 1].ref, 'Fit'] }),
    });
    page.node.addAnnot(doc.context.register(annot));
  }
  function contents(
    page,
    entries,
    { x = M, top, width = R - M, step, columns, index = false },
  ) {
    const rows = Math.ceil(entries.length / columns);
    const columnWidth = (width - (columns - 1) * 22) / columns;
    const size = index ? 9.2 : 10.5;
    entries.forEach((entry, i) => {
      const xx = x + Math.floor(i / rows) * (columnWidth + 22);
      const yy = top + (i % rows) * step;
      const inset = index ? 19 : 0;
      if (index) {
        const letter = (item) =>
          item.state.scaleData.name[initial.lang][0].toLocaleUpperCase(
            LANGUAGES[initial.lang].tag,
          );
        if (i % rows === 0 || letter(entries[i - 1]) !== letter(entry))
          text(page, xx, yy, letter(entry), 10, bold, accent);
      }
      const bottom = yy + step * 0.33;
      line(page, xx + inset, bottom, xx + columnWidth, bottom);
      const title = index ? entry.state.scaleData.name[initial.lang] : entry.title;
      const titleWidth = columnWidth - inset - 25;
      if (scope === 'selected' && allKeys && entry.state) {
        // The edition title already names the scale. Show what changes by key.
        const names = spellScale(entry.state).slice(1);
        const cell = Math.min(44, (titleWidth - 30) / Math.max(1, names.length));
        text(page, xx, yy, rootName(entry.state), 11, bold, ink, 30);
        names.forEach((name, j) =>
          text(
            page,
            xx + 30 + cell * (j + 0.5),
            yy,
            name,
            9.5,
            body,
            muted,
            cell - 3,
            'center',
          ),
        );
      } else if (index && body.widthOfTextAtSize(title, 7.5) > titleWidth) {
        // Leave parenthetical descriptions legible on two lines.
        const split = title.indexOf(' (');
        const cut =
          split > 0 ? split : title.lastIndexOf(' ', Math.ceil(title.length * 0.65));
        text(page, xx + inset, yy - 4, title.slice(0, cut), 7.7, body, ink, titleWidth);
        text(
          page,
          xx + inset,
          yy + 3.8,
          title.slice(cut + 1),
          7.7,
          body,
          ink,
          titleWidth,
        );
      } else text(page, xx + inset, yy, title, size, body, ink, titleWidth);
      text(page, xx + columnWidth, yy, entry.number, size, bold, accent, 22, 'right');
      addLink(page, [xx, bottom - step, xx + columnWidth, bottom], entry.number);
    });
  }
  const example =
    chartEntries.find(
      ({ state }) => state.scale === initial.scale && state.root === initial.root,
    ) ?? chartEntries[0];
  function cover() {
    const page = pages[0];
    const width = R - M;
    const titleWidth = brand(page, 22, 68) - M - 24;
    const scopeName =
      scope === 'catalog'
        ? t.catalogScope
        : scope === 'family'
          ? t.scaleFamily
          : t.transposeGuide;
    kicker(
      page,
      M,
      34,
      `${scopeName}    ·    ${variants.length} ${t.scaleMaps}    ·    ${pages.length} ${t.pages}`,
      titleWidth,
    );
    const qualifier = editionTitle.match(/ \([^)]*\)/)?.[0];
    if (qualifier && display.widthOfTextAtSize(editionTitle, 25) > titleWidth) {
      heading(page, M, 67, editionTitle.replace(qualifier, ''), 30, titleWidth);
      text(page, M, 87, qualifier.trim(), 13, body, muted, titleWidth);
    } else heading(page, M, 78, editionTitle, 36, titleWidth);
    line(page, M, 102, R, 102, orange, 1.2);
    setup(page, initial, M, 122, width, true);
    line(page, M, 151, R, 151);

    const start = 174;
    const end = H - 55;
    const pageLabel = (n) => `${t.page} ${n}  →`;
    if (scope === 'family' && chartEntries.length === 2) {
      // A small book has room to compare the same twelve frets for each scale.
      heading(page, M, start + 15, contentsTitle, 21, width * 0.4);
      const guide = plan.entries[1];
      text(
        page,
        R,
        start + 13,
        `${guide.title}     ·     ${pageLabel(guide.number)}`,
        10.5,
        bold,
        accent,
        width * 0.58,
        'right',
      );
      addLink(page, [R - width * 0.58, start - 4, R, start + 22], guide.number);
      const top = start + 32;
      const step = (end - top) / chartEntries.length;
      const boardWidth = width * 0.51;
      chartEntries.forEach(({ state, title, number }, i) => {
        const y = top + i * step;
        const center = y + step / 2;
        const height = Math.min(step - 39, state.strings * 29);
        line(page, M, y, R, y);
        text(page, M, center - 37, pageLabel(number), 9.5, bold, accent);
        heading(page, M, center - 12, title, 19, width - boardWidth - 22);
        formula(page, state, M, R - boardWidth - 22, center + 16);
        drawBoard(page, state, {
          x: R - boardWidth,
          top: center - height / 2 - 5,
          width: boardWidth,
          height,
          hi: 12,
          excerpt: true,
        });
        addLink(page, [M, y, R, y + step], number);
      });
    } else {
      const leftWidth = width * 0.48;
      const indexX = M + leftWidth + 32;
      const s = example.state;
      const x = M + 16;
      const right = M + leftWidth - 16;
      rect(page, M, start, leftWidth, end - start, pale);
      text(page, x, start + 27, t.fretboard, 10, bold, muted);
      text(
        page,
        right,
        start + 27,
        pageLabel(example.number),
        10,
        bold,
        accent,
        leftWidth / 2,
        'right',
      );
      const split = example.title.indexOf(' (');
      const long = split > 0 && display.widthOfTextAtSize(example.title, 16) > right - x;
      heading(
        page,
        x,
        start + 58,
        long ? example.title.slice(0, split) : example.title,
        21,
        right - x,
      );
      if (long)
        text(
          page,
          x,
          start + 76,
          example.title.slice(split + 1),
          11,
          body,
          muted,
          right - x,
        );
      formula(page, s, x, right, start + 104);
      const height = Math.min(end - start - 205, s.strings * 30);
      const boardTop = (start + 148 + end - 57 - height) / 2;
      drawBoard(page, s, {
        x,
        top: boardTop,
        width: right - x,
        height,
        hi: 12,
        excerpt: true,
      });
      text(
        page,
        x,
        end - 21,
        s.hand === 'left' ? t.nutRight : t.nutLeft,
        9.5,
        body,
        muted,
        right - x,
      );
      addLink(page, [M, start, M + leftWidth, end], example.number);
      heading(page, indexX, start + 18, contentsTitle, 21, R - indexX);
      const entries =
        scope === 'catalog'
          ? [
              ...plan.entries.filter(
                (e) => e.type === 'contents' || e.type === 'reading',
              ),
              ...catalogFamilies,
            ]
          : plan.entries.slice(1, 32);
      const top = start + 30;
      if (scope === 'family' && chartEntries.length <= 9) {
        contents(page, [entries[0]], {
          x: indexX,
          width: R - indexX,
          top: top + 18,
          columns: 1,
          step: 27,
        });
        const first = top + 27;
        const step = (end - first) / chartEntries.length;
        chartEntries.forEach(({ title, number, state }, i) => {
          const y = first + i * step;
          const mid = y + step / 2;
          const compare = chartEntries.length === 3;
          const baseline = mid - (compare ? 24 : 4);
          text(
            page,
            indexX,
            baseline,
            title,
            compare ? 12 : 10.5,
            bold,
            ink,
            R - indexX - 25,
          );
          text(page, R, baseline, number, 10.5, bold, accent, 22, 'right');
          if (compare) formula(page, state, indexX, R, mid + 5);
          else
            state.scaleData.formula.forEach((degree, j) =>
              text(
                page,
                indexX + 5 + 25 * j,
                mid + 10,
                prettyDegree(degree),
                9.5,
                body,
                muted,
                23,
                'center',
              ),
            );
          line(page, indexX, y + step, R, y + step);
          addLink(page, [indexX, y, R, y + step], number);
        });
      } else {
        const columns = entries.length > 14 ? 2 : 1;
        const step = (end - top) / Math.ceil(entries.length / columns);
        contents(page, entries, {
          x: indexX,
          width: R - indexX,
          top: top + step * 0.67,
          columns,
          step,
        });
      }
    }
    footer(page, 1);
  }
  const chartTypes = new Set();
  function readingGuide() {
    const page = pages[plan.readingPage - 1];
    head(page, plan.entries[plan.readingPage - 1].title);
    const s = example.state;
    const bandY = 82;
    const boardWidth = (R - M) * 0.34;
    const left = M + 18;
    const right = R - boardWidth - 38;
    rect(page, M, bandY, R - M, 138, pale);
    const exampleTitle = `${rootName(s)} ${scaleName(s.scaleData, s.lang)}`;
    heading(page, left, bandY + 34, exampleTitle, 18, right - left);
    note(page, left + 8, bandY + 54, s.root, true, 7, rootMarker(s), true);
    text(page, left + 23, bandY + 57, `${rootTerm(s)} · ${rootName(s)}`, 9.5, bold, ink);
    text(
      page,
      right,
      bandY + 57,
      `${t.page} ${example.number}  →`,
      10,
      bold,
      accent,
      95,
      'right',
    );
    formula(page, s, left, right, bandY + 92);
    const height = Math.min(100, 22 * s.strings);
    drawBoard(page, s, {
      x: R - boardWidth - 16,
      top: bandY + 63 - height / 2,
      width: boardWidth,
      height,
      hi: 6,
      excerpt: true,
    });
    addLink(page, [M, bandY, R, bandY + 138], example.number);
    const columns = [
      [
        tr(
          'Read the neck',
          'Leia o braço',
          'Lee el diapasón',
          'Leggere la tastiera',
          'Lire le manche',
          'Das Griffbrett lesen',
        ),
        [
          initial.hand === 'left'
            ? tr(
                'The nut is on the right. Fret numbers and pitches rise toward the left. Fret 0 is an open string.',
                'A pestana fica à direita. A numeração das casas aumenta e as notas ficam mais agudas para a esquerda. A casa 0 é a corda solta.',
                'La cejuela está a la derecha. Los números de traste y la altura de las notas aumentan hacia la izquierda. El traste 0 es la cuerda al aire.',
                'Il capotasto è a destra. Verso sinistra aumentano i numeri dei tasti e l’altezza delle note. Il tasto 0 indica la corda a vuoto.',
                'Le sillet est à droite. Vers la gauche, les numéros de cases augmentent et les notes montent. La case 0 indique une corde à vide.',
                'Der Sattel ist rechts. Nach links steigen Bundnummern und Tonhöhe. Bund 0 steht für die leere Saite.',
              )
            : tr(
                'The nut is on the left. Fret numbers and pitches rise toward the right. Fret 0 is an open string.',
                'A pestana fica à esquerda. A numeração das casas aumenta e as notas ficam mais agudas para a direita. A casa 0 é a corda solta.',
                'La cejuela está a la izquierda. Los números de traste y la altura de las notas aumentan hacia la derecha. El traste 0 es la cuerda al aire.',
                'Il capotasto è a sinistra. Verso destra aumentano i numeri dei tasti e l’altezza delle note. Il tasto 0 indica la corda a vuoto.',
                'Le sillet est à gauche. Vers la droite, les numéros de cases augmentent et les notes montent. La case 0 indique une corde à vide.',
                'Der Sattel ist links. Nach rechts steigen Bundnummern und Tonhöhe. Bund 0 steht für die leere Saite.',
              ),
          tr(
            `From top to bottom, ${pitchNames(initial).reverse().join(', ')}. String 1 is the highest-pitched string. The bottom line is the lowest.`,
            `De cima para baixo, ${pitchNames(initial).reverse().join(', ')}. A corda 1 é a mais aguda. A linha inferior é a mais grave.`,
            `De arriba abajo, ${pitchNames(initial).reverse().join(', ')}. La cuerda 1 es la más aguda. La línea inferior es la más grave.`,
            `Dall’alto in basso: ${pitchNames(initial).reverse().join(', ')}. La prima corda è la più acuta. La linea in basso è la più grave.`,
            `De haut en bas : ${pitchNames(initial).reverse().join(', ')}. La corde 1 est la plus aiguë, la ligne du bas représente la plus grave.`,
            `Von oben nach unten: ${pitchNames(initial).reverse().join(', ')}. Saite 1 klingt am höchsten. Die unterste Linie zeigt die tiefste Saite.`,
          ),
          tr(
            'One fret raises the pitch by a half step. Fret 12 sounds an octave above the open string.',
            'Uma casa eleva a nota em um semitom. Os números indicam posições; a casa 12 fica uma oitava acima da corda solta.',
            'Cada traste eleva la nota un semitono. Los números indican posiciones; el traste 12 está una octava por encima de la cuerda al aire.',
            'Un tasto vale un semitono. I numeri indicano le posizioni. Al dodicesimo tasto la nota è un’ottava sopra la corda a vuoto.',
            'Une case vaut un demi-ton. Les numéros indiquent les positions. À la douzième case, la note est une octave au-dessus de la corde à vide.',
            'Ein Bund entspricht einem Halbton. Die Bundnummern geben die Position an. Bund 12 klingt eine Oktave höher als die leere Saite.',
          ),
        ],
      ],
      [
        tr(
          'Read the symbols',
          'Leia os símbolos',
          'Lee los símbolos',
          'Leggere i simboli',
          'Lire les symboles',
          'Die Zeichen lesen',
        ),
        [
          tr(
            'The seven natural pitches each have a color. The five pitches between them use white circles. A pitch keeps its color when its name changes. A black ring marks the scale tonic or chord root.',
            'As sete alturas naturais têm cores próprias. As cinco alturas entre elas aparecem em círculos brancos. A cor se mantém quando o nome muda. O anel preto marca a tônica da escala ou a fundamental do acorde.',
            'Las siete alturas naturales tienen colores propios. Las cinco alturas intermedias llevan círculos blancos. El color se conserva al cambiar el nombre. El anillo negro marca la tónica de la escala o la fundamental del acorde.',
            'Le sette altezze naturali hanno colori distinti. Le cinque altezze intermedie usano cerchi bianchi. Il colore si conserva al cambiare del nome. L’anello nero indica la tonica della scala o la fondamentale dell’accordo.',
            'Les sept hauteurs naturelles ont chacune une couleur. Les cinq hauteurs intermédiaires sont en blanc. La couleur reste la même quand le nom change. L’anneau noir marque la tonique de la gamme ou la fondamentale de l’accord.',
            'Die sieben Stammtöne haben eigene Farben. Die fünf dazwischenliegenden Tonhöhen erscheinen weiß. Die Farbe bleibt gleich, wenn sich der Name ändert. Der schwarze Ring markiert den Grundton der Skala oder des Akkords.',
          ),
          tr(
            'R marks the scale tonic or chord root. Degrees express intervals from that note. The signs ♯ and ♭ mean sharp and flat.',
            'T indica tônica e F indica fundamental. Os graus expressam intervalos a partir dessa nota. Os sinais ♯ e ♭ indicam sustenido e bemol.',
            'T indica tónica y F indica fundamental. Los grados expresan intervalos desde esa nota. Los signos ♯ y ♭ indican sostenido y bemol.',
            'T indica la tonica e F la fondamentale. I gradi misurano gli intervalli da questa nota. ♯ indica il diesis, ♭ il bemolle.',
            'T désigne la tonique et F la fondamentale. Les degrés indiquent les intervalles depuis cette note. ♯ signifie dièse et ♭ bémol.',
            'G kennzeichnet den Grundton der Skala oder des Akkords. Die Stufen geben die Intervalle zum Grundton an. ♯ steht für ein Kreuz, ♭ für ein Be.',
          ),
          tr(
            'C♯ and D♭ name the same pitch. The scale degree determines which letter to use. For example, the seventh of F♯ major is E♯.',
            'C♯ e D♭ indicam a mesma altura. O grau determina a letra: o 7º grau de F♯ maior é E♯. A = lá, B = si, C = dó, D = ré, E = mi, F = fá, G = sol.',
            'C♯ y D♭ indican la misma altura. El grado determina la letra: el 7.º grado de F♯ mayor es E♯. A = la, B = si, C = do, D = re, E = mi, F = fa, G = sol.',
            'C♯ e D♭ indicano lo stesso suono. Il grado determina la lettera: il settimo grado di F♯ maggiore è E♯. A = la, B = si, C = do, D = re, E = mi, F = fa, G = sol.',
            'C♯ et D♭ ont la même hauteur. Le degré détermine la lettre : le septième degré de F♯ majeur est E♯. A = la, B = si, C = do, D = ré, E = mi, F = fa, G = sol.',
            'C♯ und D♭ klingen gleich. Die Stufe bestimmt den Buchstaben: Die siebte Stufe von Fis-Dur ist E♯. Im Heft gelten internationale Notennamen: B entspricht dem deutschen H, B♭ dem deutschen B.',
          ),
        ],
      ],
      [
        tr(
          'Use the maps',
          'Use os mapas',
          'Usa los mapas',
          'Usare i diagrammi',
          'Utiliser les diagrammes',
          'Mit Diagrammen üben',
        ),
        [
          chartTypes.has('patterns') &&
            (initial.instrument === 'bass'
              ? tr(
                  'Each small diagram gives a starting string and fret. Play from the lower ring to the octave and back.',
                  'Cada diagrama indica a corda e a casa iniciais. Toque do anel mais grave até a oitava e volte.',
                  'Cada diagrama indica la cuerda y el traste iniciales. Toca desde la nota rodeada más grave hasta la octava y vuelve.',
                  'Ogni diagramma indica la corda e il tasto iniziali. Parti dalla nota cerchiata più grave, sali all’ottava e torna indietro.',
                  'Chaque diagramme indique la corde et la case de départ. Partez de la note entourée la plus grave, montez à l’octave et revenez.',
                  'Jedes kleine Diagramm nennt Startsaite und Bund. Spiele vom tieferen eingekreisten Ton zur Oktave und zurück.',
                )
              : tr(
                  'Choose one pattern. Find each ring, then play the degrees in order. The pattern number identifies the position. The dots show scale degrees.',
                  'Escolha um desenho. Localize os anéis e toque os graus em ordem. O número do desenho indica a posição. Os pontos mostram os graus.',
                  'Elige un patrón. Busca los círculos y toca los grados en orden. El número del patrón indica la posición. Los puntos muestran los grados.',
                  'Scegli una posizione. Trova le note cerchiate e suona i gradi in ordine. Il numero indica la posizione. I punti mostrano i gradi.',
                  'Choisissez une position. Repérez les notes entourées et jouez les degrés dans l’ordre. Le numéro indique la position. Les points indiquent les degrés.',
                  'Wähle ein Griffmuster. Suche die Kreise und spiele die Stufen der Reihe nach. Die Nummer bezeichnet das Muster. Die Punkte zeigen die Stufen.',
                )),
          chartTypes.has('tab') &&
            tr(
              'Read TAB from left to right. Each line is a string. Play the numbered fret directly below each staff note.',
              'Leia a tablatura da esquerda para a direita. Cada linha é uma corda. Toque a casa indicada sob cada nota da pauta.',
              'Lee la tablatura de izquierda a derecha. Cada línea es una cuerda. Toca el traste indicado debajo de cada nota del pentagrama.',
              'Leggi la tablatura da sinistra a destra. Ogni linea è una corda. Suona il tasto indicato sotto ogni nota del pentagramma.',
              'Lisez la tablature de gauche à droite. Chaque ligne représente une corde. Jouez la case indiquée sous chaque note de la portée.',
              'Lies die Tabulatur von links nach rechts. Jede Linie ist eine Saite. Spiele den Bund, der unter der jeweiligen Note steht.',
            ),
          tr(
            'The staff shows written pitches. Each note sounds one octave lower. The tuning at the top gives the actual pitches of the open strings.',
            'A pauta mostra as notas escritas. Cada nota soa uma oitava abaixo. A afinação no topo indica o som real das cordas soltas.',
            'El pentagrama muestra las notas escritas. Cada nota suena una octava más grave. La afinación de arriba indica el sonido real de las cuerdas al aire.',
            'Le note sul pentagramma suonano un’ottava sotto l’altezza scritta. L’accordatura in alto indica le altezze reali delle corde a vuoto.',
            'Les notes de la portée sonnent une octave plus bas que les notes écrites. L’accordage en haut indique les hauteurs réelles des cordes à vide.',
            'Jeder Ton klingt eine Oktave tiefer als notiert. Die Stimmung oben zeigt die tatsächlichen Tonhöhen der leeren Saiten.',
          ),
          tr(
            'Start with three notes. Repeat a rhythm, leave a rest, and vary the ending. Listen before adding more notes.',
            'Comece com três notas. Repita um ritmo, deixe uma pausa e varie o final. Ouça antes de acrescentar mais notas.',
            'Empieza con tres notas. Repite un ritmo, deja un silencio y varía el final. Escucha antes de añadir más notas.',
            'Inizia con tre note. Ripeti un ritmo, lascia una pausa e varia il finale. Ascolta prima di aggiungere altre note.',
            'Commencez avec trois notes. Répétez un rythme, laissez un silence et variez la fin. Écoutez avant d’ajouter des notes.',
            'Beginne mit drei Tönen. Wiederhole einen Rhythmus, lass eine Pause und variiere den Schluss. Höre erst hin, bevor du weitere Töne hinzufügst.',
          ),
        ],
      ],
    ];
    const tipTop = H - 88;
    const gap = 24;
    const width = (R - M - 2 * gap) / 3;
    // Fit the longest translated column and use the same type in all three.
    let size = 10.5,
      blocks;
    for (; size >= 8; size -= 0.25) {
      blocks = columns.map(([, paragraphs]) =>
        paragraphs.filter(Boolean).map((value) => wrapParagraph(value, width, size)),
      );
      const tallest = Math.max(
        ...blocks.map((paragraphs) =>
          paragraphs.reduce((total, lines) => total + lines.length * size * 1.38 + 9, 0),
        ),
      );
      if (tallest <= tipTop - 260) break;
    }
    columns.forEach(([title], i) => {
      const x = M + i * (width + gap);
      heading(page, x, 251, title, 15.5, width);
      let y = 273;
      for (const lines of blocks[i]) {
        for (const value of lines) {
          text(page, x, y, value, size, body, ink, width);
          y += size * 1.38;
        }
        y += 9;
      }
    });
    line(page, M, tipTop, R, tipTop);
    kicker(
      page,
      M,
      tipTop + 20,
      tr(
        'BEFORE PLAYING OVER A BACKING TRACK',
        'ANTES DE TOCAR COM UMA BACKING TRACK',
        'ANTES DE TOCAR CON UNA PISTA DE ACOMPAÑAMIENTO',
        'PRIMA DI SUONARE SU UNA BASE',
        'AVANT DE JOUER SUR UN ACCOMPAGNEMENT',
        'VOR DEM SPIELEN MIT BEGLEITUNG',
      ),
      R - M,
    );
    text(
      page,
      M,
      tipTop + 38,
      tr(
        'Confirm the key and chord symbols. A scale offers a collection of notes. Listen and target the current chord’s tones.',
        'Confira a tonalidade e as cifras. A escala oferece um conjunto de notas. Ouça e busque as notas do acorde atual.',
        'Comprueba la tonalidad y el cifrado de los acordes. Usa las notas de la escala para improvisar y escucha qué notas encajan con el acorde que suena.',
        'Controlla la tonalità e le sigle degli accordi. La scala offre un insieme di note: ascolta e punta a quelle dell’accordo in corso.',
        'Vérifiez la tonalité et les symboles d’accords. La gamme fournit une palette de notes. Écoutez l’harmonie et visez les notes de l’accord en cours.',
        'Prüfe Tonart und Akkordsymbole. Die Skala gibt dir einen Tonvorrat. Höre auf die Harmonie und steuere Töne des gerade klingenden Akkords an.',
      ),
      9.5,
      body,
      ink,
      R - M,
    );
    footer(page, plan.readingPage);
  }
  function formula(page, s, x, end, top) {
    const names = spellScale(s);
    const start =
      x +
      Math.max(bold.widthOfTextAtSize(t.notes, 9), bold.widthOfTextAtSize(t.degrees, 9)) +
      15;
    const cell = Math.min(60, (end - start) / names.length);
    text(page, x, top + 3, t.notes, 9, bold, muted);
    text(page, x, top + 21, t.degrees, 9, bold, muted);
    names.forEach((name, i) => {
      const x = start + (i + 0.5) * cell;
      const pc = (s.root + s.scaleData.intervals[i]) % 12;
      note(page, x, top, pc, i === 0, Math.min(9.2, cell / 2 - 2), name);
      text(
        page,
        x,
        top + 21,
        prettyDegree(s.scaleData.formula[i]),
        9,
        bold,
        ink,
        cell - 3,
        'center',
      );
    });
  }
  function chartHeader(page, s, focused) {
    const width = R - M;
    const title = `${rootName(s)} ${scaleName(s.scaleData, s.lang)}`;
    const setupRight = brand(page) - 26;
    const setupWidth = 245;
    const titleWidth = setupRight - setupWidth - M - 16;
    setup(page, s, setupRight, 28, setupWidth);
    kicker(page, M, 26, FAMILIES[s.scaleData.family]?.[s.lang] ?? t.custom, titleWidth);
    const sub = title.search(/ [(·/]/);
    if (sub > 0 && display.widthOfTextAtSize(title, 19) > titleWidth) {
      heading(page, M, 46, title.slice(0, sub), 20, titleWidth);
      text(
        page,
        M,
        60,
        title.slice(sub + 1).replace(/^[·/] /, ''),
        10,
        body,
        muted,
        titleWidth,
      );
    } else heading(page, M, 56, title, 28, titleWidth);

    rect(page, M, 69, width, 44, pale);
    formula(page, s, M + 11, M + 0.62 * width, 84);
    const legend = M + width * 0.66;
    line(page, legend - 21, 77, legend - 21, 105);
    note(page, legend, 84, s.root, true, 7, rootMarker(s), true);
    const label = `${rootTerm(s)} · ${rootName(s)}`;
    text(page, legend + 14, 87, label, 9.5, bold, ink);
    if (focused || s.allNotes) {
      const x = legend + 32 + bold.widthOfTextAtSize(label, 9.5);
      note(page, x, 84, 0, false, 6, '', true, true);
      text(
        page,
        x + 11,
        87,
        focused
          ? tr(
              'Outside pattern',
              'Fora do desenho',
              'Fuera del patrón',
              'Fuori posizione',
              'Hors position',
              'Außerhalb des Griffmusters',
            )
          : s.scaleData.family === 'arpeggio'
            ? t.outsideChord
            : t.outsideScale,
        8.5,
        body,
        muted,
        R - x - 21,
      );
    }
    text(
      page,
      legend - 8,
      104,
      s.hand === 'left' ? t.nutRight : t.nutLeft,
      8.5,
      body,
      muted,
      R - legend - 4,
    );
  }
  function drawStaff(page, layout, top, height, right) {
    const x = M + 114;
    const scale = Math.min(1.2, (right - x) / layout.width, height / layout.height);
    // Spread the exercise evenly without stretching any music glyphs.
    // TAB aligns each fret with its notehead using these same positions.
    const spare = (right - x) / scale - layout.width;
    const extra = spare / (layout.notes.length + 1);
    const margin = (height - layout.height * scale) / 2;
    const sx = (v) => x + scale * v;
    const sy = (v) => top + margin + scale * (v - layout.top);
    const mid = top + height / 2;
    const label = t[layout.clef.label];
    const split = label.indexOf(' ');
    const wrap = split > 0 && bold.widthOfTextAtSize(label, 8.5) > 108;
    if (wrap) {
      text(page, M, mid - 17, label.slice(0, split), 9.5, bold, ink, 108);
      text(page, M, mid - 6, label.slice(split + 1), 9.5, bold, ink, 108);
    } else text(page, M, mid - 11, label, 10.5, bold, ink, 108);
    text(page, M, mid + (wrap ? 7 : 3), t.writtenPitch, 8.5, body, muted, 108);
    const range = [layout.notes[0]?.name, layout.notes.at(-1)?.name]
      .filter(Boolean)
      .join(' - ');
    text(page, M, mid + (wrap ? 19 : 16), range, 9, bold, accent, 108);
    for (let i = 0; i < 5; i++)
      line(
        page,
        sx(6),
        sy(staffTop + i * lineGap),
        sx(layout.width + spare - 5),
        sy(staffTop + i * lineGap),
        ink,
        0.7 * scale,
      );
    // Bravura clefs use a y-up baseline; ordinary SVG paths and the staff layout use y-down.
    page.pushOperators(
      pdf.pushGraphicsState(),
      pdf.translate(sx(13), H - sy(staffY(layout.clef.anchorStep, layout.clef))),
      pdf.scale(1, -1),
    );
    page.drawSvgPath(layout.clef.path, {
      x: 0,
      y: 0,
      scale: (scale * lineGap) / 250,
      color: ink,
    });
    page.pushOperators(pdf.popGraphicsState());
    const accidental = (sign, x, y) =>
      page.drawSvgPath(accidentalPaths[sign], {
        x: sx(x),
        y: H - sy(y),
        scale,
        borderColor: ink,
        borderWidth: 1.25,
      });
    keySignaturePositions(layout.signature, layout.clef).forEach(({ sign, x, y }) =>
      accidental(sign, x, y),
    );
    return layout.notes.map((n, i) => {
      const column = n.x + extra * (i + 1);
      for (const delta of n.ledger)
        line(
          page,
          sx(column - 9),
          sy(n.y + delta),
          sx(column + 9),
          sy(n.y + delta),
          ink,
          scale,
        );
      n.glyphs.forEach((sign, i) =>
        accidental(sign, column - 12 - (n.glyphs.length - 1 - i) * 8, n.y),
      );
      const stemX = sx(column + (n.stemEnd < 0 ? 4.5 : -4.5));
      line(page, stemX, sy(n.y), stemX, sy(n.y + n.stemEnd), ink, scale);
      page.drawEllipse({
        x: sx(column),
        y: H - sy(n.y),
        xScale: 5.1 * scale,
        yScale: 3.55 * scale,
        rotate: pdf.degrees(23),
        color: ink,
      });
      return sx(column);
    });
  }
  function exerciseCue(s, rootsOnly) {
    return rootsOnly
      ? tr(
          'Play the ringed note on each string, from the lowest string to the highest.',
          'Toque a nota marcada com um anel em cada corda, da mais grave à mais aguda.',
          'Toca la nota rodeada en cada cuerda, de la más grave a la más aguda.',
          'Suona la nota cerchiata su ogni corda, dalla più grave alla più acuta.',
          'Jouez la note entourée sur chaque corde, de la plus grave à la plus aiguë.',
          'Spiele den markierten Ton auf jeder Saite, von der tiefsten bis zur höchsten.',
        )
      : s.scaleData.family === 'arpeggio'
        ? tr(
            'Play the chord tones one at a time. Reverse the order and finish on the root.',
            'Toque uma nota do acorde por vez. Inverta a ordem e termine na fundamental.',
            'Toca las notas del acorde una a una. Vuelve en orden inverso hasta la fundamental.',
            'Suona le note dell’accordo una alla volta. Torna indietro fino alla fondamentale.',
            'Jouez les notes de l’accord une à une. Revenez en sens inverse à la fondamentale.',
            'Spiele die Akkordtöne einzeln. Kehre die Reihenfolge um und ende auf dem Grundton.',
          )
        : tr(
            'Follow the fret numbers from left to right. Play up and back, one note per beat.',
            'Leia as casas da esquerda para a direita. Suba e desça devagar, uma nota por pulso.',
            'Lee los trastes de izquierda a derecha. Sube y baja despacio, una nota por pulso.',
            'Leggi i tasti da sinistra a destra. Sali e scendi lentamente, una nota per battito.',
            'Lisez les cases de gauche à droite. Montez et redescendez lentement, une note par temps.',
            'Lies die Bundnummern von links nach rechts. Spiele langsam auf und ab, einen Ton pro Schlag.',
          );
  }
  function exerciseTab(page, s, exercise, staff, top) {
    const oneString = exercise[0].row === exercise.at(-1).row;
    line(page, M, top, R, top, rule, 1);
    const title = oneString
      ? tr(
          'One octave on one string',
          'Uma oitava em uma corda',
          'Una octava en una cuerda',
          'Un’ottava su una corda',
          'Une octave sur une corde',
          'Eine Oktave auf einer Saite',
        )
      : tr(
          'One root on each string',
          'Uma tônica em cada corda',
          'Una tónica por cuerda',
          'Una tonica per corda',
          'Une tonique par corde',
          'Ein Grundton pro Saite',
        );
    text(page, M, top + 16, title, 11.5, bold, accent, (R - M) * 0.62);
    if (oneString)
      text(
        page,
        R,
        top + 16,
        `${t.string} ${exercise[0].string} · ${midiName(s.tuningData.notes[s.strings - exercise[0].string], tuningSpelling(s))}`,
        10,
        bold,
        ink,
        (R - M) * 0.35,
        'right',
      );
    text(page, M, top + 34, exerciseCue(s, !oneString), 10, body, ink, R - M);
    const start = M + 120,
      end = R - 5;
    const firstY = H - 132,
      lastY = H - 54;
    const positions = drawStaff(page, staff, top + 43, firstY - top - 74, R);
    const y = (row) => firstY + ((lastY - firstY) * row) / (s.strings - 1);
    text(page, M, firstY + 35, 'TAB', 11, bold, ink);
    text(page, M, firstY + 50, t.frets, 9, body, muted, 78);
    pitchNames(s)
      .reverse()
      .forEach((name, row) => {
        text(page, start - 17, y(row) + 3, name, 8.5, bold, muted, 32, 'center');
        line(page, start, y(row), end, y(row), grid, 0.8);
      });
    [start, end].forEach((x) => line(page, x, firstY, x, lastY, ink, 1));
    // TAB always reads in time order, including on left-handed sheets.
    exercise.forEach((point, i) => {
      const x = positions[i];
      text(page, x, firstY - 14, point.name, 10.5, bold, ink, 34, 'center');
      rect(page, x - 10, y(point.row) - 6, 20, 12, paper);
      text(
        page,
        x,
        y(point.row) + 3.8,
        point.fret,
        11,
        bold,
        point.root ? accent : ink,
        20,
        'center',
      );
    });
  }
  function startLocation(point) {
    const fret = point.fret === 0 ? t.open : `${t.fret} ${point.fret}`;
    return `${t.string} ${point.string} · ${fret}`;
  }
  function scalePage(entry) {
    const s = entry.state,
      page = pages[entry.number - 1];
    const { system, patterns } = practicePatterns(s);
    const focused = plan.readingPage
      ? undefined
      : patterns.find((p) => p.id === input.range);
    const points = focused && new Set(focused.points.map((p) => `${p.row}:${p.fret}`));
    const model = boardModel(s);
    const exercise = patterns.length ? null : singleStringPractice(model);
    chartTypes.add(exercise ? 'tab' : 'patterns');
    const pattern = focused ?? patterns[0];
    const start = pattern?.points.find((point) => point.root);
    // Begin the notation at the exact pitch in the cue. Only include notes
    // actually present in the position, even for an extended blues shape.
    const passage =
      exercise ??
      pattern.points.filter(({ midi }) => midi >= start.midi && midi <= start.midi + 12);
    const staff = staffLayout({
      state: s,
      points: passage,
      keepUnisons: Boolean(exercise),
    });
    chartHeader(page, s, focused);
    const width = R - M;
    const boardTop = focused ? 134 : 123;
    const boardHeight = exercise ? 155 : patterns.length > 3 ? 120 : 141;
    drawBoard(page, s, {
      top: boardTop,
      height: boardHeight,
      focus: points,
      focusPattern: focused,
    });
    const afterBoard = boardTop + boardHeight + 21;
    if (exercise) {
      exerciseTab(page, s, exercise, staff, afterBoard + 10);
    } else {
      const staffHeight = patterns.length > 3 ? 62 : 82;
      const cueX = R - width * 0.27;
      drawStaff(page, staff, afterBoard, staffHeight, cueX - 27);
      const mid = afterBoard + staffHeight / 2;
      const begin = tr('Start', 'Início', 'Inicio', 'Inizio', 'Départ', 'Start');
      const title = `${begin} · ${t.pattern} ${pattern.number}`;
      const cue = tr(
        'Play up and back, one note per beat.',
        'Suba e desça, uma nota por pulso.',
        'Sube y baja, una nota por pulso.',
        'Sali e scendi, una nota per battito.',
        'Montez et redescendez, une note par temps.',
        'Spiele auf und ab, einen Ton pro Schlag.',
      );
      line(page, cueX - 14, mid - 23, cueX - 14, mid + 23, rule, 1);
      text(page, cueX, mid - 14, title, 10, bold, accent, R - cueX);
      text(
        page,
        cueX,
        mid,
        `${start.name} · ${startLocation(start)}`,
        9.5,
        bold,
        ink,
        R - cueX,
      );
      text(page, cueX, mid + 15, cue, 9, body, ink, R - cueX);
      const sectionTop = afterBoard + staffHeight + 4;
      line(page, M, sectionTop, R, sectionTop, rule, 1);
      const top = sectionTop + 22;
      const boxes = guidePatternLayout(patterns, {
        strings: s.strings,
        width,
        height: H - 38 - top,
      });
      const caption =
        s.scaleData.family === 'arpeggio'
          ? t.patternSystems[system]
          : `${t.patterns} · ${t.patternSystems[system]}`;
      text(page, M, sectionTop + 15, caption, 11, bold, ink, width);
      patterns.forEach((pattern, i) => {
        const box = boxes[i],
          x = M + box.x,
          y = top + box.top;
        const label = `${t.pattern} ${pattern.number}`;
        const detail =
          s.instrument === 'bass'
            ? startLocation(pattern.points[0])
            : pattern.shape
              ? t.patternShape.replace('{shape}', pattern.shape)
              : `${t.degree} ${pattern.startDegree}`;
        if (pattern === focused) {
          rect(page, x, y - 18, box.captionWidth, 15, pale);
          rect(page, x, y - 18, 2, 15, accent);
        }
        text(
          page,
          x + box.captionWidth / 2,
          y - 6,
          `${label} · ${detail}`,
          9,
          bold,
          pattern === focused ? accent : ink,
          box.captionWidth - 8,
          'center',
        );
        drawBoard(page, s, {
          x: x + (box.captionWidth - box.width) / 2,
          top: y,
          width: box.width,
          height: box.height,
          lo: pattern.lo,
          hi: pattern.hi,
          small: true,
          route: pattern,
        });
      });
    }
    footer(page, entry.number, s, focused);
  }
  if (plan.readingPage) cover();
  const chartIndex =
    scope === 'catalog'
      ? [...chartEntries].sort((a, b) =>
          a.state.scaleData.name[initial.lang].localeCompare(
            b.state.scaleData.name[initial.lang],
            LANGUAGES[initial.lang].tag,
          ),
        )
      : [];
  for (let i = 0; i < plan.extra; i++) {
    const page = pages[i + 1];
    head(
      page,
      plan.entries[i + 1].title,
      tr(
        'Click a title to go directly to its scale map.',
        'Clique em um título para abrir o mapa da escala.',
        'Haz clic en un título para ir al mapa de la escala.',
        'Seleziona un titolo per aprire il relativo diagramma.',
        'Cliquez sur un titre pour accéder au diagramme correspondant.',
        'Klicke auf einen Titel, um direkt zum zugehörigen Diagramm zu springen.',
      ),
    );
    if (scope === 'catalog') {
      const entries = chartIndex.slice(
        i * catalogIndexCapacity,
        (i + 1) * catalogIndexCapacity,
      );
      contents(page, entries, {
        top: 109,
        step: (H - 164) / 23,
        columns: catalogIndexColumns,
        index: true,
      });
    } else {
      contents(page, plan.entries.slice(32 + i * 48, 32 + (i + 1) * 48), {
        top: 109,
        step: (H - 164) / 23,
        columns: 2,
      });
    }
    footer(page, i + 2);
  }
  let rendered = 0;
  for (const entry of chartEntries) {
    checkAbort();
    scalePage(entry);
    progress(++rendered, variants.length);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  // Only explain the diagram types actually present in this edition.
  if (plan.readingPage) readingGuide();
  function addBookmarks(parent, parentRef, entries) {
    const refs = entries.map(() => doc.context.nextRef());
    entries.forEach((entry, i) => {
      const item = doc.context.obj({
        Title: PDFHexString.fromText(entry.title),
        Parent: parentRef,
        Dest: [pages[entry.number - 1].ref, 'Fit'],
      });
      if (i) item.set(PDFName.of('Prev'), refs[i - 1]);
      if (i + 1 < refs.length) item.set(PDFName.of('Next'), refs[i + 1]);
      if (entry.children) {
        addBookmarks(item, refs[i], entry.children);
        item.set(PDFName.of('Count'), doc.context.obj(-entry.children.length));
      }
      doc.context.assign(refs[i], item);
    });
    parent.set(PDFName.of('First'), refs[0]);
    parent.set(PDFName.of('Last'), refs.at(-1));
  }
  if (plan.readingPage) {
    const bookmarks =
      scope === 'catalog'
        ? [...plan.entries.filter((e) => e.type !== 'scale'), ...catalogFamilies]
        : plan.entries;
    const outline = doc.context.obj({ Type: 'Outlines', Count: bookmarks.length });
    const outlineRef = doc.context.register(outline);
    addBookmarks(outline, outlineRef, bookmarks);
    doc.catalog.set(PDFName.of('Outlines'), outlineRef);
  }
  doc.catalog.set(PDFName.of('Lang'), PDFString.of(LANGUAGES[initial.lang].tag));
  doc.setTitle(
    `Tukany · ${instrument(initial)} · ${editionTitle} · ${tuningName(initial)}`,
  );
  doc.setAuthor('Lucas Marques');
  doc.setSubject(
    tr(
      'Guided practice scale maps',
      'Mapas de escalas para prática guiada',
      'Mapas de escalas para práctica guiada',
      'Diagrammi di scale per esercizi guidati',
      'Diagrammes de gammes et exercices guidés',
      'Skalendiagramme für angeleitetes Üben',
    ),
  );
  doc.setKeywords([
    'Tukany',
    'scales',
    instrument(initial),
    hand(initial),
    LANGUAGES[initial.lang].tag,
    'CC BY 4.0',
  ]);
  checkAbort();
  return doc.save();
}
