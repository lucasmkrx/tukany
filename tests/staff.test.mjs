// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  practiceStaffPoints,
  screenStaffSize,
  staffLayout,
  staffMarkup,
  staffPitchName,
} from '../src/staff.mjs';
import { boardModel, PALETTE, selection } from '../src/music.mjs';
import { scalePatterns } from '../src/patterns.mjs';

function layoutFor(midis, input = {}) {
  return staffLayout({
    state: selection(input),
    points: midis.map((midi) => ({
      midi,
      inScale: true,
      fill: PALETTE[midi % 12] ?? '#ffffff',
    })),
  });
}

const staffLabels = (markup) =>
  [...markup.matchAll(/class="staff-label"[^>]*>([^<]+)<\/text>/g)].map(
    ([, text]) => text,
  );

function columns(markup) {
  return markup.split(/<g class="staff-note(?= |")/).slice(1);
}

test('a pattern highlights its exact pitches without moving or hiding other notes', () => {
  for (const instrument of ['guitar', 'bass']) {
    const input = { instrument, frets: 24, allNotes: true };
    const model = boardModel(input);
    const { patterns } = scalePatterns(input);
    const points = practiceStaffPoints(model, patterns);
    const overview = staffLayout({ state: model.state, points });
    const pitches = [...new Set(points.map(({ midi }) => midi))].sort((a, b) => a - b);
    assert.deepEqual(
      overview.notes.map(({ midi }) => midi),
      pitches,
    );
    assert.ok(pitches.length < new Set(model.points.map(({ midi }) => midi)).size);
    const original = staffMarkup(overview, 'en');
    assert.doesNotMatch(original, /is-muted|is-outside|is-in-pattern/);
    const transforms = (score) =>
      columns(score).map((col) => col.match(/transform="translate\(([^)]+)\)/)[1]);
    for (const pattern of patterns) {
      const focus = staffLayout({ state: model.state, points }, pattern);
      const members = new Set(pattern.points.map(({ midi }) => midi));
      assert.deepEqual(
        focus.notes.map(({ midi }) => midi),
        pitches,
      );
      assert.deepEqual(
        screenStaffSize(focus, 328, true),
        screenStaffSize(overview, 328, true),
      );
      const markup = staffMarkup(focus, 'es');
      assert.match(markup, new RegExp(`Patrón ${pattern.number}"`));
      assert.doesNotMatch(markup, /staff-pitch-letter/);
      assert.deepEqual(staffLabels(markup), staffLabels(original));
      assert.deepEqual(transforms(markup), transforms(original));
      assert.equal(markup.match(/tabindex="0"/g).length, 1);
      assert.equal(markup.match(/class="staff-note-target"/g).length, pitches.length);
      const buttons = columns(markup);
      for (const note of focus.notes) {
        const included = members.has(note.midi);
        assert.equal(note.inPattern, included);
        assert.equal(note.muted, !included);
        assert.equal(buttons[note.index].includes('is-in-pattern'), included);
        assert.equal(buttons[note.index].includes('is-muted'), !included);
        assert.ok(buttons[note.index].includes(`data-staff-index="${note.index}"`));
      }
    }
    const mirrored = boardModel({ ...input, hand: 'left', allNotes: false });
    assert.deepEqual(
      staffLayout({
        state: mirrored.state,
        points: practiceStaffPoints(mirrored, patterns),
      }),
      overview,
    );
  }
});

test('only scale tonics have a static label outline', () => {
  const triad = boardModel({ scale: 'major-triad' });
  const layout = staffLayout({
    state: triad.state,
    points: practiceStaffPoints(triad, []),
  });
  const score = staffMarkup(layout, 'en');
  assert.deepEqual(staffLabels(score), ['C4', 'E4', 'G4', 'C5']);
  assert.doesNotMatch(
    score,
    /staff-root-pill|is-root|staff-root-cue|current-note|staff-tab-/,
  );
  const scale = staffMarkup(layoutFor([48, 52, 55, 60]), 'en');
  assert.deepEqual(
    columns(scale).map((note) => note.includes('staff-root-pill')),
    [true, false, false, true],
  );
});

test('setups without fingerings show one playable scale, even in a restricted custom tuning', () => {
  const model = boardModel({ tuning: 'guitar-drop-d', root: 2, allNotes: true });
  const points = practiceStaffPoints(model, []);
  const pitches = [...new Set(points.map(({ midi }) => midi))].sort((a, b) => a - b);
  assert.deepEqual(pitches, [38, 40, 42, 43, 45, 47, 49, 50]);
  const restricted = boardModel({
    tuning: 'custom',
    customTuning: 'C-1 C1 C3 C5 C7 C9',
    frets: 20,
    root: 11,
    allNotes: true,
  });
  const fallback = practiceStaffPoints(restricted, []);
  assert.ok(fallback.every((point) => point.inScale));
  assert.deepEqual(
    [...new Set(fallback.map(({ midi }) => midi))].sort((a, b) => a - b),
    [1, 3, 4, 6, 8, 10, 11],
  );
});

test('guitar uses treble and bass uses bass, both an octave above the sounding pitch', () => {
  const guitar = layoutFor([40, 48, 50, 52, 67, 69]);
  const bass = layoutFor([28, 29, 31, 45, 47, 48], { instrument: 'bass' });
  for (const [layout, clef, expected] of [
    [
      guitar,
      'treble',
      [
        ['E3', [-20, -12, -4]],
        ['C4', [0]],
        ['D4', []],
        ['E4', []],
        ['G5', []],
        ['A5', [0]],
      ],
    ],
    [
      bass,
      'bass',
      [
        ['E2', [0]],
        ['F2', []],
        ['G2', []],
        ['A3', []],
        ['B3', []],
        ['C4', [0]],
      ],
    ],
  ]) {
    assert.equal(layout.clef.id, clef);
    assert.deepEqual(
      layout.notes.map(({ name, ledger }) => [name, ledger]),
      expected,
    );
    assert.ok(layout.notes.every((note, i, notes) => !i || notes[i - 1].y > note.y));
    const markup = staffMarkup(layout, 'en');
    assert.deepEqual(
      [...markup.matchAll(/class="staff-clef" data-clef="([^"]+)"/g)].map(([, id]) => id),
      [clef],
    );
  }
  const [, c4, d4, e4] = guitar.notes;
  assert.equal(c4.y - d4.y, d4.y - e4.y);
});

test('enharmonic notation respects the scale, written octave, and spelling controls', () => {
  const sharp = { root: 1, tonic: 'C#', scale: 'major' };
  const flat = { root: 6, tonic: 'Gb', scale: 'major' };
  const [b4, c5] = layoutFor([59, 60]).notes;
  for (const spelling of ['both', 'key']) {
    const [bSharp] = layoutFor([60], { ...sharp, spelling }).notes;
    const [cFlat] = layoutFor([59], { ...flat, spelling }).notes;
    assert.deepEqual([bSharp.name, bSharp.y, bSharp.ledger], ['B♯4', b4.y, []]);
    assert.deepEqual([cFlat.name, cFlat.y, cFlat.ledger], ['C♭5', c5.y, []]);
  }
  assert.equal(staffPitchName(61, selection({ spelling: 'flat' })), 'D♭5');
  assert.equal(staffPitchName(61, selection({ spelling: 'sharp' })), 'C♯5');
  assert.deepEqual(layoutFor([69], { scale: 'diminished-7' }).notes[0].glyphs, [
    '♭',
    '♭',
  ]);
  assert.deepEqual(layoutFor([67], { root: 8, tonic: 'G#' }).notes[0].glyphs, ['𝄪']);
  const blues = layoutFor([63, 64, 76], { scale: 'major-blues' }).notes;
  assert.deepEqual(
    blues.map(({ name, glyphs }) => [name, glyphs]),
    [
      ['E♭5', ['♭']],
      ['E5', ['♮']],
      ['E6', []],
    ],
  );
});

test('the seven signature signs sit at their conventional written pitches in each clef', () => {
  for (const [root, tonic, instrument, pitches] of [
    [1, 'C#', 'guitar', 'F5 C5 G5 D5 A4 E5 B4'],
    [1, 'C#', 'bass', 'F3 C3 G3 D3 A2 E3 B2'],
    [11, 'Cb', 'guitar', 'B4 E5 A4 D5 G4 C5 F4'],
    [11, 'Cb', 'bass', 'B2 E3 A2 D3 G2 C3 F2'],
  ]) {
    const reference = layoutFor(
      Array.from({ length: 60 }, (_, i) => 20 + i),
      { instrument },
    );
    const heightOf = new Map(reference.notes.map(({ name, y }) => [name, y]));
    const layout = layoutFor([60], { root, tonic, instrument });
    const markup = staffMarkup(layout, 'en');
    const signs = [
      ...markup.matchAll(
        /<path data-pitch="([A-G])[♭♯]"[^>]*transform="translate\(([\d.]+) ([\d.]+)\)"/g,
      ),
    ];
    const positions = pitches.split(' ');
    assert.equal(signs.length, positions.length);
    signs.forEach(([, letter, x, y], i) => {
      assert.equal(letter, positions[i][0]);
      assert.equal(Number(y), heightOf.get(positions[i]));
      assert.ok(Number(x) + 4 < layout.headerWidth);
    });
  }
});

test('quarter notes use filled tilted heads and change stem direction at each middle line', () => {
  // The middle lines are D3 in bass and B4 in treble.
  const bass = layoutFor([36, 38, 40], { instrument: 'bass' });
  const layout = layoutFor([57, 59, 60]);
  assert.deepEqual(
    [...bass.notes, ...layout.notes].map(({ name, stemEnd }) => [name, stemEnd]),
    [
      ['C3', -28],
      ['D3', 28],
      ['E3', 28],
      ['A4', -28],
      ['B4', 28],
      ['C5', 28],
    ],
  );
  const markup = staffMarkup(layout, 'en');
  assert.equal(
    (
      markup.match(
        /<g transform="rotate\(-[\d.]+\)">\s*<ellipse class="staff-note-ring"[^>]+>\s*<ellipse class="staff-notehead"[^>]+fill="currentColor"/g,
      ) ?? []
    ).length,
    layout.notes.length,
  );
  const stems = [
    ...markup.matchAll(
      /class="staff-stem" x="([^"]+)" y="([^"]+)" width="([^"]+)" height="([^"]+)"/g,
    ),
  ];
  assert.equal(stems.length, layout.notes.length);
  stems.forEach(([, x, y, width, height], i) => {
    const { stemEnd } = layout.notes[i];
    assert.ok(stemEnd < 0 ? Number(x) > 0 : Number(x) + Number(width) < 0);
    assert.equal(Number(y), Math.min(0, stemEnd));
    assert.equal(Number(height), Math.abs(stemEnd));
  });
});

test('custom tuning extremes and the highest fret fit within the SVG bounds', () => {
  const model = boardModel({
    tuning: 'custom',
    customTuning: 'C-1 D-1 E-1 F-1 G-1 G9',
    frets: 24,
    allNotes: true,
  });
  const { notes, height, top, width } = staffLayout(model);
  assert.deepEqual([notes[0].name, notes.at(-1).name], ['C0', 'G12']);
  const [trebleMiddle] = layoutFor([59]).notes;
  assert.equal(notes[0].y + notes[0].stemEnd, trebleMiddle.y);
  assert.equal(notes.at(-1).y + notes.at(-1).stemEnd, trebleMiddle.y);
  for (const { x, y, stemEnd, ledger } of notes) {
    assert.ok(x - 12 > 0 && x + 12 < width);
    for (const offset of [0, ...ledger]) {
      assert.ok(y + offset > top && y + offset < top + height);
    }
    assert.ok(y - 10 > top && y + 10 < top + height);
    assert.ok(y + stemEnd > top && y + stemEnd < top + height);
  }
});

test('labels can show the full written pitch, degree or plain notation', () => {
  const model = boardModel({ root: 2, scale: 'harmonic-minor' });
  const layout = staffLayout({
    state: model.state,
    points: practiceStaffPoints(model, []),
  });
  const names = staffMarkup(layout, 'en');
  const degrees = staffMarkup(layout, 'en', { labels: 'degrees' });
  const plain = staffMarkup(layout, 'en', { labels: false });
  assert.deepEqual(staffLabels(names), [
    'D4',
    'E4',
    'F4',
    'G4',
    'A4',
    'B♭4',
    'C♯5',
    'D5',
  ]);
  assert.deepEqual(staffLabels(degrees), ['1', '2', '♭3', '4', '5', '♭6', '7', '1']);
  for (const score of [names, degrees]) {
    assert.equal(score.match(/class="staff-root-pill"/g).length, 2);
    assert.match(score, /aria-label="C♯5"/);
  }
  assert.doesNotMatch(plain, /staff-label|staff-root-pill|staff-pitch-letter/);
  assert.match(plain, /data-sign="♯"/);
  assert.match(plain, /aria-label="C♯5"/);
});

test('the printed staff keeps each TAB string and fret in order, including unisons', () => {
  const { state, points } = boardModel({
    root: 11,
    tuning: 'custom',
    customTuning: 'C2 C#2 D2 C3 C#3 D3',
    frets: 20,
  });
  const steps = points.filter((point) => point.root).reverse();
  const layout = staffLayout({ state, points: steps, keepUnisons: true });
  assert.deepEqual(
    layout.notes.map((note) => note.name),
    ['B3', 'B3', 'B3', 'B4', 'B4', 'B4'],
  );
  assert.deepEqual(
    layout.notes.map((note) => note.point.fret),
    [11, 10, 9, 11, 10, 9],
  );
  assert.equal(staffLayout({ state, points: steps }).notes.length, 2);
  assert.deepEqual(
    staffLayout({ state, points: steps.toReversed(), keepUnisons: true }).notes.map(
      (note) => note.point.string,
    ),
    [1, 2, 3, 4, 5, 6],
  );
  for (const [index, note] of layout.notes.entries()) {
    assert.equal(note.index, index);
    assert.equal(note.point, steps[index]);
    if (index) assert.ok(note.x > layout.notes[index - 1].x);
  }
});

test('compact clef keeps the accessible signature while making room for the notes', () => {
  const layout = layoutFor([49, 51, 53, 54, 56, 58, 60, 61], { root: 1, tonic: 'C#' });
  const normal = staffMarkup(layout, 'en');
  const compact = staffMarkup(layout, 'en', { compactSignature: true, coarse: true });
  assert.match(normal, /class="staff-clef-column" width="157.5"/);
  assert.match(compact, /class="staff-clef-column" width="54"/);
  assert.match(compact, /role="toolbar" aria-label="[^"]*F♯ C♯ G♯ D♯ A♯ E♯ B♯/);
  assert.doesNotMatch(compact, /class="staff-key-signature"/);
  assert.deepEqual(staffLabels(compact), staffLabels(normal));
  assert.equal(staffLabels(compact)[6], 'B♯4');
  const small = screenStaffSize(layout, 258, true);
  assert.equal(small.compactSignature, true);
  const expanded = staffMarkup(layout, 'en', { ...small, showSignature: true });
  assert.match(expanded, /class="staff-notes-svg"[\s\S]*class="staff-key-signature"/);
  assert.deepEqual(staffLabels(expanded), staffLabels(compact));
  const large = screenStaffSize(layout, 700, true);
  assert.equal(large.compactSignature, false);
});

test('temporary notes remain identifiable and targets never overlap, including double flats', () => {
  const model = boardModel({ root: 7, allNotes: true });
  const layout = staffLayout({
    state: model.state,
    points: model.points.filter(({ midi }) => midi <= 42),
  });
  const markup = staffMarkup(layout, 'en', { extraMidi: 41 });
  const [, extra, next] = columns(markup);
  assert.match(extra, /is-outside is-extra/);
  assert.match(extra, /aria-pressed="false"/);
  assert.match(extra, /data-sign="♮"/);
  assert.match(extra, /class="staff-underline"/);
  assert.match(extra, /class="staff-note-ring"/);
  assert.match(next, /data-sign="♯"/);
  const altered = layoutFor([44, 45, 46, 47, 48], { root: 8, scale: 'chromatic' });
  assert.deepEqual(altered.notes[1].glyphs, ['♭', '♭']);
  const original = structuredClone(altered);
  for (const coarse of [true, false]) {
    const score = staffMarkup(altered, 'en', screenStaffSize(altered, 258, coarse));
    let previousRight = altered.headerWidth;
    for (const [i, col] of columns(score).entries()) {
      const x = Number(col.match(/transform="translate\(([^ ]+) /)[1]);
      const [, dx, width, height] = col
        .match(
          /class="staff-note-target" x="([^"]+)" y="[^"]+" width="([^"]+)" height="([^"]+)"/,
        )
        .map(Number);
      assert.ok(x + dx > previousRight);
      assert.ok(width * 1.5 >= (coarse ? 44 : 33));
      assert.ok(height * 1.5 >= (coarse ? 44 : 36));
      previousRight = x + dx + width;
      // The first three targets must fit alongside the clef on a 320px phone.
      if (i === 2) assert.ok(previousRight * 1.5 <= 258);
    }
  }
  assert.deepEqual(altered, original);
});
