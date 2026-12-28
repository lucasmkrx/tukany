// SPDX-License-Identifier: MPL-2.0

import { fretRuler, selection, mod } from './music.mjs';

const stringLabelWidth = 19;
const patternEndInset = 3;

// Give each position the same column, including the centered last row.
// A single octave route or an open chord needs less than a page of width.
export function guidePatternLayout(patterns, { strings, width, height }) {
  if (!patterns.length) return [];
  const rows = patterns.length <= 3 ? 1 : 2;
  const columns = Math.ceil(patterns.length / rows);
  const gap = columns < 4 ? 24 : 14;
  const columnWidth = Math.min(300, (width - (columns - 1) * gap) / columns);
  const caption = 18,
    labels = 13,
    rowGap = 6;
  const rowHeight = (height - (rows - 1) * rowGap) / rows;
  const gridHeight = Math.min(strings * 30, rowHeight - caption - labels);
  return patterns.map(({ lo, hi }, i) => {
    const row = Math.floor(i / columns);
    const count = Math.min(columns, patterns.length - row * columns);
    const inset = (width - count * columnWidth - (count - 1) * gap) / 2;
    return {
      x: inset + (i % columns) * (columnWidth + gap),
      top: (rowHeight - gridHeight - labels + caption) / 2 + row * (rowHeight + rowGap),
      width: Math.min(
        columnWidth,
        stringLabelWidth + patternEndInset + (hi - lo + 1) * 76,
      ),
      height: gridHeight,
      captionWidth: columnWidth,
    };
  });
}

// The books use a continuous tapered neck; the open-string lane stays rectangular.
export function guideBoardLayout(
  input,
  {
    x = 44,
    top = 128,
    width = 754,
    height = 190,
    lo = 0,
    hi,
    small = false,
    excerpt = false,
  } = {},
) {
  const state = selection(input),
    rows = state.strings;
  hi ??= state.frets;
  const mirror = (v) => (state.hand === 'left' ? 2 * x + width - v : v);
  const scale = width / 754,
    vertical = Math.min(1, height / 156);
  const label = x + (small || excerpt ? 7 : 17 * scale),
    left = x + (small || excerpt ? stringLabelWidth : 44 * scale),
    end = x + width - (small ? patternEndInset : 0);
  const ruler = fretRuler(0, state.frets);
  // The open lane is not a physical fret. Reserve space for its markers,
  // then scale all fretted intervals together.
  const origin = ruler(Math.max(0, lo - 1));
  const lane =
    lo > 0
      ? 0
      : Math.max(excerpt ? 21 : small ? 10 : 0, ((end - left) * ruler(0)) / ruler(hi));
  const nut = left + lane;
  const fretScale = hi === 0 ? 0 : (end - nut) / (ruler(hi) - origin);
  const bound = (fret) => (fret < 0 ? left : nut + (ruler(fret) - origin) * fretScale);
  const rawEdges = (f) => [bound(f - 1), bound(f)];
  const edges = (f) => rawEdges(f).map(mirror);
  const rawCenter = (f) => {
    const [a, b] = rawEdges(f);
    return (a + b) / 2;
  };
  const center = (f) => mirror(rawCenter(f));
  const middle = top + height / 2;
  const halfAt = (xx) =>
    height / 2 -
    (small ? 0 : 9 * vertical * (1 - Math.max(0, Math.min(1, (xx - nut) / (end - nut)))));
  const rawY = (row, raw) => {
    const margin = small ? height / rows / 2 : 15 * vertical;
    return middle + ((row / (rows - 1)) * 2 - 1) * (halfAt(raw) - margin);
  };
  const stringY = (row, xx) => rawY(row, mirror(xx));
  const y = (row, fret) => rawY(row, rawCenter(fret));
  const edgeY = (xx, bottom = false) => {
    const raw = mirror(xx);
    return middle + (bottom ? 1 : -1) * halfAt(raw);
  };
  const rowGap = small ? height / rows : (height - 48 * vertical) / (rows - 1);
  return {
    x,
    width,
    left: mirror(left),
    end: mirror(end),
    nut: lo === 0 ? mirror(nut) : null,
    labelX: mirror(label),
    edges,
    center,
    y,
    stringY,
    edgeY,
    rowGap,
  };
}

// Choose a playable ascending octave, keeping the hand span small. These routes
// are derived from actual pitches, so drop and extended-range tunings work too.
export function bassRoute(input, startRow) {
  const s = selection(input),
    rows = [...s.tuningData.notes].reverse();
  const fret = mod(s.root - rows[startRow]),
    root = rows[startRow] + fret;
  const targets = s.scaleData.intervals.concat(12).map((n) => root + n);
  let routes = [
    {
      points: [{ row: startRow, fret, midi: root, degree: '1' }],
      lo: fret,
      hi: fret,
      cost: 0,
    },
  ];
  for (let step = 1; step < targets.length; step++) {
    const next = [];
    for (const route of routes) {
      const last = route.points.at(-1);
      for (let row = 0; row <= last.row; row++) {
        const f = targets[step] - rows[row];
        if (f < 0 || f > s.frets) continue;
        const lo = Math.min(route.lo, f),
          hi = Math.max(route.hi, f);
        const points = route.points.concat({
          row,
          fret: f,
          midi: targets[step],
          degree: step === targets.length - 1 ? '1' : s.scaleData.formula[step],
        });
        next.push({
          points,
          lo,
          hi,
          cost:
            (hi - lo) * 12 +
            points.reduce(
              (v, p, i) =>
                i
                  ? v +
                    Math.abs(p.fret - points[i - 1].fret) +
                    Math.abs(p.row - points[i - 1].row) * 0.5
                  : v,
              0,
            ),
        });
      }
    }
    routes = next.sort((a, b) => a.cost - b.cost).slice(0, 96);
  }
  if (!routes.length) return null;
  const route = routes[0];
  return {
    points: route.points,
    startFret: fret,
    lo: Math.max(0, route.lo - 1),
    hi: Math.min(s.frets, Math.max(route.hi, route.lo + 3)),
  };
}

// The model lists strings high to low, with frets ascending on each string.
// Where no full octave fits, locate the first root on each string instead.
export function singleStringPractice({ rows, points }) {
  const roots = [];
  for (let row = rows.length - 1; row >= 0; row--) {
    const notes = points.filter((point) => point.row === row && point.inScale);
    const start = notes.findIndex((point) => point.root);
    if (start < 0) continue;
    const end = notes.findIndex((point) => point.fret === notes[start].fret + 12);
    if (end >= 0) return notes.slice(start, end + 1);
    roots.push(notes[start]);
  }
  return roots;
}

export const catalogIndexColumns = 3;
export const catalogIndexCapacity = 24 * catalogIndexColumns;

export function guidePlan(
  variants,
  { scope = 'selected', coverTitle, readTitle, contentsTitle },
) {
  const charts = variants.map((state) => ({ title: state.title, type: 'scale', state }));
  if (scope === 'selected' && charts.length === 1)
    return {
      entries: [{ ...charts[0], number: 1 }],
      extra: 0,
      readingPage: null,
      firstScalePage: 1,
    };

  let extra = 0;
  if (scope === 'catalog') extra = Math.ceil(charts.length / catalogIndexCapacity);
  else while (charts.length + 2 + extra > 32 + extra * 48) extra++;
  const entries = [
    { title: coverTitle, type: 'cover' },
    ...Array.from({ length: extra }, () => ({ title: contentsTitle, type: 'contents' })),
    { title: readTitle, type: 'reading' },
    ...charts,
  ];
  return {
    entries: entries.map((entry, i) => ({ ...entry, number: i + 1 })),
    extra,
    readingPage: extra + 2,
    firstScalePage: extra + 3,
  };
}
