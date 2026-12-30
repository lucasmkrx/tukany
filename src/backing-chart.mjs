// SPDX-License-Identifier: MPL-2.0

import { mod, noteName, rootName, SCALES, spellDegree, spellScale } from './music.mjs';
import { modalChanges } from './backing-modes.mjs';
import { catalogScale } from './backing-styles.mjs';

// Chord tones are in harmonic order so the bass can target the fifth or seventh
// independently of the inversion played by the keys.
const shapes = {
  '': [0, 4, 7],
  m: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  5: [0, 7],
  m6: [0, 3, 7, 9],
  7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  mΔ7: [0, 3, 7, 11],
  'm7♭5': [0, 3, 6, 10],
  '7♭5': [0, 4, 6, 10],
  dim7: [0, 3, 6, 9],
  'Δ7♯5': [0, 4, 8, 11],
  '7sus': [0, 5, 7, 10],
  '9sus': [0, 5, 7, 10, 2],
  '7♭9': [0, 4, 7, 10, 1],
  6: [0, 4, 7, 9],
  '6/9': [0, 4, 7, 9, 2],
  maj9: [0, 4, 7, 11, 2],
  9: [0, 4, 7, 10, 2],
  m9: [0, 3, 7, 10, 2],
};

// One scale degree per bar. Each list of chord qualities starts at degree one.
// The vamp pairs the tonic with a degree that brings out the mode's color.
// The blues form has its own tonic, subdominant and turnaround qualities.
const forms = {
  major: {
    chords: ['maj7', 'm7', 'm7', 'maj7', '9', 'm7'],
    vamp: 4,
    bars: '1625',
    funk: '1125',
    soul: '14364125',
    bossa: '16253625',
    swing: '16253625',
    rock: '1564',
    metal: '1165',
    blues: { 1: '', 4: '', 5: '7' },
  },
  'natural-minor': {
    chords: ['m9', 'm7♭5', 'maj7', 'm7', 'm7', 'maj7', '7'],
    vamp: 6,
    bars: '16451345',
    funk: '1147',
    soul: '1436',
    bossa: '14173645',
    swing: '12513625',
    rock: '1671',
    metal: '1767',
    blues: { 1: 'm7', 4: 'm7', 5: 'm7' },
  },
  dorian: {
    chords: ['m7', 'm7', 'maj7', '9', 'm7', 'm7♭5', 'maj7'],
    vamp: 4,
    bars: '14143214',
    funk: '1144',
    soul: '1147',
    swing: '14114324',
    bossa: '14173214',
    rock: '1471',
    metal: '1341',
    blues: { 1: 'm7', 4: '7', 5: 'm7' },
  },
  mixolydian: {
    chords: ['9', 'm7', 'm7♭5', 'maj7', 'm7', 'm7', 'maj7'],
    vamp: 7,
    bars: '17415471',
    funk: '1174',
    soul: '1417',
    swing: '11417414',
    bossa: '17415174',
    rock: '1741',
    metal: '1174',
    blues: { 1: '7', 4: '', 5: 'm7' },
  },
  phrygian: {
    chords: ['m7', 'maj7', '7', 'm7', 'm7♭5', 'maj7', 'm7'],
    vamp: 2,
    bars: '12147621',
    metal: '1121',
    funk: '1122',
    rock: '1271',
  },
  lydian: {
    chords: ['maj7', '9', 'm7', 'm7♭5', 'maj7'],
    vamp: 2,
    bars: '12125132',
    rock: '1252',
    funk: '1122',
    soul: '1215',
  },
  locrian: { chords: ['m7♭5', 'maj7'], vamp: 2, bars: '1121' },
  'harmonic-minor': {
    chords: ['m', 'm7♭5', 'aug', 'm7', '7', 'maj7'],
    vamp: 5,
    bars: '1645',
    bossa: '1425',
    swing: '1251',
    blues: { 1: 'm', 4: 'm7', 5: '7' },
  },
  'melodic-minor': {
    chords: ['m6', 'm7', 'aug', '9', '7'],
    vamp: 5,
    bars: '1245',
    swing: '1251',
    funk: '1144',
    metal: '1145',
  },
  'phrygian-dominant': {
    chords: ['7', 'maj7', 'dim', 'm'],
    vamp: 2,
    bars: '1242',
    funk: '1124',
    metal: '1214',
  },
};

// These named lead scales conventionally sit over a fuller harmony. Passing
// notes (the blue note or an extra bebop degree) needn't become chord tones.
const accompaniment = {
  'major-pentatonic': 'major',
  'major-blues': 'major',
  'minor-pentatonic': 'natural-minor',
  'minor-blues': 'natural-minor',
  'bebop-dominant': 'mixolydian',
  'bebop-major': 'major',
  'bebop-dorian': 'dorian',
  chromatic: 'major',
};

// Keep arpeggios intact. A custom study can be as sparse as a lone root.
function tonicQuality({ intervals }) {
  return [
    'maj9',
    'm9',
    '9',
    '6/9',
    '9sus',
    '7♭9',
    '6',
    'm6',
    '7sus',
    '7♭5',
    'Δ7♯5',
    '7',
    'maj7',
    'm7',
    'mΔ7',
    'm7♭5',
    'dim7',
    '',
    'm',
    'aug',
    'dim',
    'sus4',
    'sus2',
    '5',
  ].find((quality) => shapes[quality].every((n) => intervals.includes(n)));
}

// Choose inversions for the whole loop. A locally convenient inversion in
// the last bar can otherwise force the top voice to jump on the return.
function inversions({ tones }) {
  if (tones.length === 1) return [[55 + mod(tones[0] - 55)]];
  if (tones.length === 2) {
    const low = 45 + mod(tones[0] - 45);
    return [[low, low + mod(tones[1] - tones[0]), low + 12]];
  }
  // Leave the fifth to the bass in ninth chords.
  const notes = tones
    .filter((_, i) => tones.length !== 5 || i !== 2)
    .map((pc) => 49 + mod(pc - 49))
    .sort((a, b) => a - b);
  const choices = [];
  for (let i = 0; i < notes.length; i++) {
    choices.push([...notes]);
    // Drop the second-highest voice an octave. A ninth chord otherwise
    // easily collapses to a cluster around middle C, especially on Rhodes.
    if (notes.length === 4) {
      const [low, inner, second, top] = notes;
      if (second >= 60) choices.push([second - 12, low, inner, top]);
    }
    notes.push(notes.shift() + 12);
  }
  return choices;
}

function movement(from, to) {
  // Reward common tones even where a triad gains or loses a seventh.
  const distances = (a, b) =>
    a.reduce((sum, n) => sum + Math.min(...b.map((other) => (other - n) ** 2)), 0);
  return (
    distances(from, to) +
    distances(to, from) +
    2 * (to.at(-1) - from.at(-1)) ** 2 +
    (to[0] - from[0]) ** 2
  );
}

function register(notes) {
  const high = notes.at(-1);
  let cost = 0.3 * (notes[0] - 54) ** 2 + 0.35 * (high - 65) ** 2;
  // Separate the lowest pair and leave the smaller intervals higher up.
  for (let i = 1; i < notes.length; i++) {
    const gap = notes[i] - notes[i - 1];
    if (gap === 1) cost += i === 1 ? 32 : 12;
    if (i === 1 && gap === 2) cost += 8;
  }
  if (notes.length === 4 && high - notes[0] < 8) cost += 25;
  return cost;
}

function voiceChart(bars) {
  const choices = bars.map(inversions);
  // Reuse each transition cost for every possible starting inversion.
  const edges = choices.map((options, i) =>
    options.map((notes) => choices.at(i - 1).map((from) => movement(from, notes))),
  );
  let best = Infinity;
  for (const [start, first] of choices[0].entries()) {
    let paths = [{ cost: register(first), voicings: [first] }];
    for (let i = 1; i < choices.length; i++) {
      paths = choices[i].map((notes, end) => {
        let score = Infinity,
          prior;
        for (const [j, path] of paths.entries()) {
          const cost = path.cost + edges[i][end][i === 1 ? start : j];
          if (cost < score) {
            score = cost;
            prior = path.voicings;
          }
        }
        return { cost: score + register(notes), voicings: [...prior, notes] };
      });
    }
    for (const [end, { cost, voicings }] of paths.entries()) {
      const total = cost + edges[0][start][end];
      if (total < best) {
        best = total;
        bars.forEach((chord, i) => {
          chord.keys = voicings[i];
        });
      }
    }
  }
}

// Spell the chord itself, even where a scale uses another letter for a tone.
// For instance the third of C7♭5 is E, spelled F♭ in the C altered scale.
const chordDegrees = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', '#5', '6', 'b7', '7'];
function chordNotes(tones, quality, name, spelling) {
  if (spelling !== 'key') return tones.map((pc) => noteName(pc, spelling));
  const tonic = name.length > 3 ? noteName(tones[0], 'flat') : name;
  return tones.map((pc) => {
    const distance = mod(pc - tones[0]);
    const degree = quality === 'dim7' && distance === 9 ? 'bb7' : chordDegrees[distance];
    const note = spellDegree(tonic, degree);
    return note.length > 3 ? noteName(pc, 'flat') : note;
  });
}

// Switching progressions can change the form. Automatic variations keep the
// chord targets fixed. The first position keeps short studies available.
const changes = {
  major: {
    rock: ['14541645', '16453645'],
    metal: ['14651145', '16541455'],
    funk: ['14651125', '13641425'],
    soul: ['16451325', '12513625'],
    bossa: ['13451625', '12514625'],
    swing: ['13642525', '12513625'],
  },
  'natural-minor': {
    rock: ['17361647', '14761367'],
    metal: ['11671147', '14711657'],
    funk: ['14711147', '17341457'],
    soul: ['16741457', '13741647'],
    bossa: ['12513457', '14361425'],
    swing: ['14361251', '16741255'],
  },
  // Hold the modal center. In harmonic minor use the raised seventh
  // in the dominant to bring the line home.
  'harmonic-minor': {
    bars: ['14651425', '11451645'],
    bossa: ['16251425', '16456251'],
    swing: ['14251625', '16254125'],
    rock: ['11651465', '14651645'],
    metal: ['15151645', '11451655'],
  },
  'melodic-minor': { bars: ['14251125', '11451251'] },
  'phrygian-dominant': { bars: ['14121142', '11421412'] },
  dorian: {
    bars: ['11443214', '14321474'],
    funk: ['14141144', '17441174'],
    rock: ['11741474', '17411414'],
    metal: ['11741134', '14341714'],
  },
  mixolydian: {
    bars: ['11417417', '14715417'],
    funk: ['17411147', '11471741'],
    rock: ['11471474', '14741147'],
    metal: ['17471147', '11471747'],
  },
  phrygian: { bars: ['11124742', '14126742'], metal: ['12121142', '11421112'] },
  lydian: { bars: ['11215312', '12153152'], rock: ['11251512', '15121152'] },
  locrian: { bars: ['12121112', '11121122'] },
};
function formFor(id, form, groove, blues, take) {
  const original = blues ? '141144115415' : (form?.[groove] ?? form?.bars ?? '1111');
  const variation = take % 3;
  if (!variation || !form) return original;
  if (blues) return ['111144115411', '141144115451'][variation - 1];
  const alternate = changes[id]?.[groove] ?? changes[id]?.bars;
  return alternate?.[variation - 1] ?? original;
}

// Color a degree only where the scale supplies the extension. A suspended
// dominant in Soul carries the tonic over the V bass until the next I.
function chordQuality(id, groove, degree, original, next, lead) {
  if (lead === 'chromatic' && degree === 6 && next === 2) return '7';
  if (id === 'major') {
    if (groove === 'soul') {
      if (degree === 1 && lead === 'major-pentatonic') return '6/9';
      if (degree === 5 && next === 1) return '9sus';
      if (degree === 1 || degree === 4) return 'maj9';
      if (degree === 2 || degree === 6) return 'm9';
    }
    if (groove === 'bossa') {
      if (degree === 1) return '6/9';
      if (degree === 2) return 'm9';
    }
    if (groove === 'swing' && degree === 1) return '6';
    if (groove === 'funk' && degree === 1) return '6/9';
  }
  if (id === 'natural-minor') {
    if (degree === 4 && ['bossa', 'soul', 'funk'].includes(groove)) return 'm9';
    if (degree === 6 && groove === 'soul') return 'maj9';
  }
  if (id === 'harmonic-minor' && (groove === 'swing' || groove === 'bossa')) {
    if (degree === 1) return 'mΔ7';
    if (degree === 5) return '7♭9';
  }
  if (id === 'dorian' && degree === 1 && (groove === 'soul' || groove === 'bossa'))
    return 'm9';
  return original;
}

// Swing pickups and voicings depend on the return to bar one. Choose the
// whole vamp before spelling and voicing the chords. In the modal palettes
// the first move away from home is the characteristic contrast.
function vampDegrees(degrees, form, degree) {
  const tonic = degrees[0];
  const contrast = form
    ? [degree, form.chords[degree - 1]]
    : degrees.find(([n]) => n !== 1);
  const vamp = [tonic, tonic, contrast, contrast];
  // A few songs already split the four bars evenly (e.g. Dorian Funk).
  // Give the player one more bar on the tonic and a quick answer instead.
  if (degrees.length === 4 && degrees.every(([n], i) => n === vamp[i][0]))
    vamp[2] = tonic;
  return vamp;
}

function planChart(state, groove, take, jam) {
  const { root, scaleData } = state;
  const leadId = catalogScale(scaleData).id;
  // A custom bebop or chromatic formula already contains its parent.
  // Never add unselected pitches to a custom pentatonic or blues formula.
  const parentId = accompaniment[leadId];
  const parent = parentId && SCALES.find((s) => s.id === parentId);
  const useParent =
    parent &&
    (scaleData.id !== 'custom' ||
      parent.intervals.every((n) => scaleData.intervals.includes(n)));
  const scale = useParent ? parent : scaleData;
  const id = useParent ? parentId : leadId;
  const form = forms[id];
  const blues = groove === 'blues' && form?.blues;
  const dominantBlues =
    jam === 'dominant' ||
    ['major-blues', 'major-pentatonic', 'chromatic'].includes(leadId);
  const modal = modalChanges(id, groove, take);
  let degrees =
    modal ??
    [...formFor(id, form, groove, blues, take)].map((degree) => [
      Number(degree),
      form?.chords[degree - 1],
    ]);
  if (jam === 'one') degrees = Array(4).fill(degrees[0]);
  if (jam === 'two') {
    // In Funk the minor iv answers Dorian's major IV over the same bass roots.
    const degree =
      blues || (id === 'natural-minor' && groove === 'funk') ? 4 : form?.vamp;
    degrees = vampDegrees(degrees, form, degree);
  }
  const spelling = state.spelling === 'both' ? 'key' : state.spelling;
  const names = spellScale({
    ...state,
    scaleData: scale,
    tonic: rootName(state),
    spelling,
  });
  const pitches = scale.intervals.map((n) => mod(root + n));
  const tonic = !form && !modal ? tonicQuality(scale) : undefined;
  const bars = degrees.map(([degree, original], bar) => {
    const i = degree - 1;
    const fifth = pitches.includes(mod(pitches[i] + 7));
    let quality = original ?? tonic;
    if (blues) quality = dominantBlues ? '7' : blues[degree];
    else if ((form || modal) && (groove === 'metal' || groove === 'rock') && fifth)
      quality = '5';
    else if (form)
      quality = chordQuality(
        id,
        groove,
        degree,
        original,
        degrees[(bar + 1) % degrees.length][0],
        leadId,
      );
    // On Iwato and double-harmonic VII the suspended shell has no fifth.
    const offsets = shapes[quality] ?? [0];
    const tones = offsets.filter((n) => n !== 7 || fifth).map((n) => mod(pitches[i] + n));
    const notes = chordNotes(tones, quality, names[i], spelling);
    // A parent key can supply a root missing from the player's lead scale.
    const rootOutsideScale = !scaleData.intervals.includes(mod(tones[0] - root));
    return { label: notes[0] + (quality ?? ''), tones, notes, rootOutsideScale };
  });
  voiceChart(bars);
  if (groove === 'swing' && (form || modal)) {
    const lead = scaleData.intervals.map((n) => mod(root + n));
    for (const [i, chord] of bars.entries()) {
      // A pickup belongs to the line, not to the printed chord. Leave the
      // scale's chromatic passing tones available for the bebop player.
      const target = bars[(i + 1) % bars.length].tones[0];
      const steps = [-2, -1, 1, 2].filter((step) => lead.includes(mod(target + step)));
      chord.approach = { target, steps };
    }
  }
  return { bars };
}

export function backingChart(state, groove, take = 0) {
  return planChart(state, groove, take, 'song');
}

// Show a short, distinct root sequence for each position. Some swing charts
// share their opening four bars, so compare the closing line in that case.
export function backingProgressions(state, groove) {
  const first = backingChart(state, groove);
  if (first.bars.every((bar) => bar.label === first.bars[0].label)) return [first];
  const charts = [first, backingChart(state, groove, 1), backingChart(state, groove, 2)];
  if (first.bars.length === 12) return charts; // Named blues forms.
  const roots = (bars) => bars.map((bar) => bar.notes[0]).join('–');
  const openings = charts.map(({ bars }) => roots(bars.slice(0, 4)));
  const distinct = new Set(openings).size === charts.length;
  return charts.map(({ bars }, index) => ({
    bars,
    preview: distinct ? openings[index] : roots(bars.slice(-4)),
  }));
}

export function backingJams(state, groove) {
  const song = backingProgressions(state, groove);
  if (song.length === 1) return { song };
  const jams = {
    song,
    one: [planChart(state, groove, 0, 'one')],
    two: [planChart(state, groove, 0, 'two')],
  };
  // Offer the minor-against-major blues sound alongside the minor forms.
  // Custom formulas and natural minor keep their selected pitches.
  if (
    groove === 'blues' &&
    ['minor-pentatonic', 'minor-blues'].includes(state.scaleData.id)
  )
    jams.dominant = song.map((_, take) => planChart(state, groove, take, 'dominant'));
  return jams;
}
