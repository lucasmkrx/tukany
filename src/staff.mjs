// SPDX-License-Identifier: MPL-2.0

import { isAccidentalPitch, pitchColor } from './board.mjs';
import { copy } from './i18n.mjs';
import { lowestPlayableTonic, midiName, mod, spelledMidiName } from './music.mjs';
import { bassClefPath, trebleClefPath } from './staff-glyphs.mjs';
import { staffKeySignature, staffSpellingState } from './staff-key.mjs';

const letters = 'CDEFGAB';
export const lineGap = 8;
export const staffTop = 24;
const staffBottom = staffTop + 4 * lineGap;
const staffStart = 6;
const engravingScale = 1.5;
const clefWidth = 42;
const compactWidth = 36;
const cueWidth = 39;
const signatureSpacing = 9;
const clefs = {
  guitar: {
    id: 'treble',
    label: 'trebleStaff',
    bottomStep: 30, // E4
    anchorStep: 32, // G4
    signatureOctave: 4,
    path: trebleClefPath,
  },
  bass: {
    id: 'bass',
    label: 'bassStaff',
    bottomStep: 18, // G2
    anchorStep: 24, // F3
    signatureOctave: 2,
    path: bassClefPath,
  },
};
export const staffY = (step, clef) =>
  staffBottom + (clef.bottomStep - step) * (lineGap / 2);

export const accidentalPaths = {
  '♯': 'M-2-6v13M2-8V5M-4-1l8-2m-8 6 8-2',
  '♭': 'M-2-9V5Q5 2 4-1Q3-4-2 0',
  '♮': 'M-2-7V4l5-2V-5l-5 2M3 2v5',
  '𝄪': 'M-3-3l6 6m-6 0 6-6M-3-3h1m4 0h1m-1 6h1m-6 0h1',
};

function ledgerOffsets(step, clef) {
  const offsets = [];
  for (let line = clef.bottomStep - 2; line >= step; line -= 2) {
    offsets.push((step - line) * (lineGap / 2));
  }
  for (let line = clef.bottomStep + 10; line <= step; line += 2) {
    offsets.push((step - line) * (lineGap / 2));
  }
  return offsets;
}

export function staffPitchName(midi, state, notation = staffSpellingState(state)) {
  const writtenMidi = midi + 12; // Guitar and bass notation sounds an octave lower.
  const outside = !notation.scaleData.intervals.includes(mod(midi - notation.root));
  if (outside && ['sharp', 'flat'].includes(state.spelling))
    return midiName(writtenMidi, state.spelling);
  return spelledMidiName(writtenMidi, notation);
}

export function practiceStaffPoints({ state, points }, patterns) {
  if (patterns.length) return patterns.flatMap((pattern) => pattern.points);

  // With no fingering system, show a playable scale from tonic to tonic.
  const scalePoints = points.filter((point) => point.inScale);
  const pitches = new Set(scalePoints.map((point) => point.midi));
  const intervals = [...state.scaleData.intervals, 12];
  const tonic = lowestPlayableTonic(pitches, state.root, intervals);
  // A short custom tuning may have no complete tonic-to-tonic octave.
  // Its lowest twelve semitones still contain every scale degree.
  const low = tonic ?? Math.min(...pitches);
  const high = low + (tonic === undefined ? 11 : 12);
  return scalePoints.filter((point) => point.midi >= low && point.midi <= high);
}

export function staffLayout({ state, points, keepUnisons = false }, pattern) {
  const clef = clefs[state.instrument];
  // Preserve the playing order in an exercise, including the same pitch
  // played on different strings. Only the overview sorts and merges pitches.
  const pitches = keepUnisons
    ? points
    : [...new Map(points.map((point) => [point.midi, point])).values()].sort(
        (a, b) => a.midi - b.midi,
      );
  const focused = pattern && new Set(pattern.points.map((point) => point.midi));
  const notation = staffSpellingState(state);
  const signature = staffKeySignature(notation);
  const keyAlterations = new Map(signature.map(([letter, sign]) => [letter, sign]));
  const alterations = new Map();
  const headerWidth = clefWidth + signature.length * signatureSpacing;
  let nextX = headerWidth + 17;
  const notes = pitches.map((point, index) => {
    const { midi, fill, lightText, inScale } = point;
    const name = staffPitchName(midi, state, notation);
    const [, letter, signs, octave] = /^([A-G])([♯♭]*)(-?\d+)$/.exec(name);
    const step = Number(octave) * 7 + letters.indexOf(letter);
    const y = staffY(step, clef);
    // Quarter-note stems point toward the middle line. Distant ledger notes
    // reach that line, even when it takes more than the usual 3½ spaces.
    const toMiddle = staffY(clef.bottomStep + 4, clef) - y;
    const stemEnd =
      toMiddle < 0
        ? Math.min(toMiddle, -3.5 * lineGap)
        : Math.max(toMiddle, 3.5 * lineGap);
    // A signature covers every octave. In this unbarred sequence an inline
    // alteration carries only at its own written staff position.
    const previous = alterations.get(step) ?? keyAlterations.get(letter) ?? '';
    const accidental = signs === previous ? '' : signs || '♮';
    alterations.set(step, signs);
    const glyphs = [...accidental.replaceAll('♯♯', '𝄪')];
    // Reserve space between the accidental and either adjacent note ring.
    const x = nextX + glyphs.length * 8;
    nextX = x + 23;
    const inPattern = focused?.has(midi) ?? false;
    return {
      point,
      index,
      root: mod(midi) === notation.root,
      midi,
      fill,
      lightText,
      name,
      x,
      y,
      stemEnd,
      glyphs,
      ledger: ledgerOffsets(step, clef),
      inScale,
      inPattern,
      muted: Boolean(focused && !inPattern),
    };
  });
  const top = Math.min(
    staffTop - 17,
    ...notes.map(({ y, stemEnd }) => y + Math.min(-13, stemEnd - 2)),
  );
  const bottom = Math.max(
    staffBottom + 10,
    ...notes.map(({ y, stemEnd }) => y + Math.max(13, stemEnd + 2)),
  );
  return {
    clef,
    notes,
    signature,
    headerWidth,
    width: Math.max(headerWidth + 83, nextX - 7),
    top,
    height: bottom - top + 7,
    patternNumber: pattern?.number,
  };
}

function clefMarkup(clef) {
  // SMuFL uses 250 design units per staff space and registers clefs on their pitches.
  const scale = lineGap / 250;
  const y = staffY(clef.anchorStep, clef);
  return `<path class="staff-clef" data-clef="${clef.id}" fill="currentColor" d="${clef.path}" transform="translate(13 ${y}) scale(${scale} ${-scale})"/>`;
}

function staffLines(start, end) {
  const lines = [];
  for (let line = 0; line < 5; line++) {
    lines.push(`M${start} ${staffTop + line * lineGap}H${end}`);
  }
  return `<path class="staff-lines" d="${lines.join('')}" fill="none" stroke="currentColor" stroke-width=".85"/>`;
}

export function keySignaturePositions(signature, clef) {
  return signature.map(([letter, sign], i) => {
    // In treble clef the sharps occupy A4–G5, the flats F4–E5.
    // Bass uses the same arrangement two octaves lower.
    const index = letters.indexOf(letter);
    const wraps = index < letters.indexOf(sign === '♯' ? 'A' : 'F');
    const octave = clef.signatureOctave + Number(wraps);
    const y = staffY(octave * 7 + index, clef);
    const x = clefWidth + (i + 0.5) * signatureSpacing;
    return { letter, sign, x, y };
  });
}

function keySignatureMarkup(signature, clef) {
  if (!signature.length) return '';
  const paths = keySignaturePositions(signature, clef).map(({ letter, sign, x, y }) => {
    return `<path data-pitch="${letter}${sign}" d="${accidentalPaths[sign]}" transform="translate(${x} ${y})"/>`;
  });
  return `<g class="staff-key-signature" data-clef="${clef.id}" fill="none" stroke="currentColor" stroke-width="1.3">${paths.join('')}</g>`;
}

// The outline follows the tilt and size of the head. Draw it over stems
// and ledger lines, but behind the notehead.
function notehead(fill, inPattern = false, accidental = false) {
  const rx = inPattern ? 6.8 : 5.3;
  const ry = inPattern ? 4.1 : 3.5;
  return `<g transform="rotate(-23)">
    <ellipse class="staff-note-ring" rx="${rx + 2.2}" ry="${ry + 2.2}" fill="none" pointer-events="none"/>
    <ellipse class="staff-notehead${accidental ? ' accidental-pitch' : ''}" rx="${rx}" ry="${ry}" fill="${fill}"/>
  </g>`;
}

function noteStem(stemEnd, inPattern = false) {
  const headEdge = inPattern ? 6.2 : 5;
  const x = stemEnd < 0 ? headEdge - 1 : -headEdge;
  return `<rect class="staff-stem" x="${x}" y="${Math.min(0, stemEnd)}" width="1" height="${Math.abs(stemEnd)}" fill="currentColor"/>`;
}

// Keep a borrowed root in the middle octave beside the signature. It is
// a cue only, so it never changes the spacing or keyboard order of the scale.
export function borrowedStaffRoot(state, name) {
  const clef = clefs[state.instrument];
  const signature = staffKeySignature(staffSpellingState(state));
  const base = clef.bottomStep + 1;
  const step = base + mod(letters.indexOf(name[0]) - base, 7);
  const signatureSign = signature.find((pitch) => pitch[0] === name[0])?.slice(1) ?? '';
  const sign = name.slice(1);
  const accidental = sign === signatureSign ? '' : sign || '♮';
  const marks = [...accidental.replaceAll('♯♯', '𝄪')].map(
    (glyph, i) =>
      `<path d="${accidentalPaths[glyph]}" transform="translate(${-15 - 8 * i} 0)" stroke="currentColor" stroke-width="1.2" fill="none"/>`,
  );
  return `<g class="current-note borrowed-root" transform="translate(0 ${staffY(step, clef)})">
    ${marks.join('')}
    ${noteStem((step < clef.bottomStep + 4 ? -3.5 : 3.5) * lineGap)}
    ${notehead('currentColor')}
  </g>`;
}

// Screen columns can grow to accommodate fingers or a short exercise. Keep
// the underlying engraving coordinates intact for the printed chart.
const tabGap = 9.5;
const columnWidth = (coarse) => (coarse ? 46 : 37.5);

// Reserve room for complete opening targets, including their accidentals.
// Shorter lines can grow to fill the viewport without resizing the glyphs.
export function screenStaffSize(layout, width, coarse) {
  const { notes, headerWidth, signature } = layout;
  const header = headerWidth * engravingScale;
  const marks = (note) => note.glyphs.length * 8 * engravingScale;
  const leading = notes.slice(0, 3);
  const minimum = Math.max(
    180,
    leading.reduce(
      (space, n) => space + columnWidth(coarse) + marks(n),
      6 * engravingScale,
    ),
  );
  const compactSignature = signature.length > 0 && width - header < minimum;
  const inlineCue = width - header - cueWidth * engravingScale >= minimum;
  const available = width - (compactSignature ? compactWidth * engravingScale : header);
  const spacing = columnWidth(coarse);
  const padding = 12 * engravingScale;
  let room = available - padding;
  let count = 0;
  for (const note of notes) {
    if (room < (count + 1) * spacing + marks(note)) break;
    room -= marks(note);
    count++;
  }
  // Use spare width between the first visible notes so the last one
  // doesn't end halfway through a label or TAB number.
  const minSpacing = count && count >= leading.length ? room / count : spacing;
  return { compactSignature, inlineCue, coarse, minSpacing };
}

function screenLayout(layout, options) {
  const {
    coarse,
    minSpacing = 0,
    labels = 'notes',
    tab,
    strings = layout.clef.id === 'bass' ? 4 : 6,
    exercise,
    extraMidi,
  } = options;
  // A 46px column leaves a 44.5px touch target and still fits three notes
  // with four inline accidentals in 195px of available notation space.
  const spacing =
    Math.max(columnWidth(coarse), Math.min(76, minSpacing)) / engravingScale;
  const inset = coarse ? 0.5 : 1;
  const top = layout.top - 3;
  const musicEnd = layout.top + layout.height;
  const labelY = musicEnd + 3;
  const tabY = musicEnd + (labels ? 20 : 3);
  const tabEnd = tabY + (strings - 1) * tabGap;
  const bottom = tab ? tabEnd + 13 : labels ? labelY + 12 : musicEnd + 2;
  let edge = layout.headerWidth + 6;
  const notes = layout.notes.map((note) => {
    const extra = note.midi === extraMidi;
    const marks = note.glyphs.length * 8;
    const x = edge + marks + spacing / 2;
    edge += marks + spacing;
    return {
      ...note,
      x,
      extra,
      inPattern: !extra && (note.inPattern || Boolean(exercise)),
      // Include accidentals in the same button as the note they modify.
      left: (marks && !coarse ? 0 : inset) - spacing / 2 - marks,
      right: spacing / 2 - inset,
    };
  });
  return {
    ...layout,
    notes,
    top,
    height: bottom - top,
    width: edge + 6,
    bottom,
    labels,
    labelY,
    tabY,
    tabEnd,
    tabStrings: tab ? strings : 0,
  };
}

function tabLines({ tabStrings, tabY }, start, end) {
  if (!tabStrings) return '';
  const lines = Array.from(
    { length: tabStrings },
    (_, i) => `M${start} ${tabY + i * tabGap}H${end}`,
  );
  return `<path class="staff-tab-lines" d="${lines.join('')}" fill="none" stroke="currentColor" stroke-width=".75"/>`;
}

function pitchLabel({ labels, labelY }, { name, point, root, y, right }) {
  if (!labels) return '';
  const text = labels === 'degrees' ? point.degree || '–' : name;
  const baseline = labelY - y;
  // Rare spellings such as B♭♭4 need more room than a simple two-character C4.
  const width = Math.min(right * 2 - 1, Math.max(19, text.length * 5.4 + 4));
  const limit = root ? width - 4 : right * 2 - 1;
  const fit =
    text.length * 5.4 > limit
      ? ` textLength="${limit}" lengthAdjust="spacingAndGlyphs"`
      : '';
  const pill = root
    ? `<rect class="staff-root-pill" x="${-width / 2}" y="${baseline - 9.5}" width="${width}" height="13" rx="6.5" fill="none" stroke="currentColor" stroke-width=".8"/>`
    : '';
  return `${pill}<text class="staff-label" text-anchor="middle" y="${baseline}" fill="currentColor" font-size="9"${fit}>${text}</text>`;
}

function tabFret({ tabStrings, tabY }, { point, y }) {
  if (!tabStrings || !point.string) return '';
  const baseline = tabY + (point.string - 1) * tabGap - y + 3;
  return `<text class="staff-tab-fret" text-anchor="middle" y="${baseline}" font-size="9" fill="currentColor" stroke="var(--paper)" stroke-width="3" paint-order="stroke">${point.fret}</text>`;
}

function staffNote(note, score, tabStop, selected) {
  const {
    index,
    midi,
    fill,
    name,
    x,
    y,
    stemEnd,
    glyphs,
    ledger,
    inScale,
    inPattern,
    muted,
    extra,
    root,
    left,
    right,
  } = note;
  const ledgers = ledger.length
    ? `<path d="${ledger.map((offset) => `M-9 ${offset}h18`).join('')}" stroke="currentColor" stroke-width="1.2"/>`
    : '';
  const accidentals = glyphs.map(
    (sign, i) =>
      `<path class="staff-accidental" data-sign="${sign}" d="${accidentalPaths[sign]}" transform="translate(${-15 - (glyphs.length - 1 - i) * 8} 0)" fill="none" stroke="currentColor" stroke-width="1.3"/>`,
  );
  const classes = [
    'staff-note',
    inPattern && 'is-in-pattern',
    muted && 'is-muted',
    !inScale && 'is-outside',
    extra && 'is-extra',
    root && 'is-root',
    selected && 'is-selected',
  ]
    .filter(Boolean)
    .join(' ');
  const stem = noteStem(stemEnd, inPattern);
  const pc = mod(midi);
  const head = notehead(
    inPattern ? pitchColor(pc, fill) : 'currentColor',
    inPattern,
    isAccidentalPitch(pc),
  );
  const target = `<rect class="staff-note-target" x="${left}" y="${score.top + 1 - y}" width="${right - left}" height="${score.height - 2}" rx="5" fill="transparent"/>`;
  const marks = `<rect class="staff-underline" x="-7" y="${score.bottom - 5 - y}" width="14" height="2" rx="1" fill="none"/>
     <circle class="staff-pluck" cy="${stemEnd < 0 ? 11 : -11}" r="2.1" fill="none"/>`;
  return `<g class="${classes}" data-staff-midi="${midi}" data-staff-index="${index}" data-pitch="${pc}" role="button" tabindex="${tabStop ? 0 : -1}" aria-label="${name}" aria-pressed="${selected}" transform="translate(${x} ${y})"><title>${name}</title>${target}${ledgers}${accidentals.join('')}${stem}${head}${pitchLabel(score, note)}${tabFret(score, note)}${marks}</g>`;
}

export function staffMarkup(layout, lang, options = {}) {
  const score = screenLayout(layout, options);
  const { clef, notes, signature, headerWidth, width, top, height, patternNumber } =
    score;
  const label = [copy[lang][clef.label], copy[lang].writtenPitch];
  if (signature.length) label.push(`${copy[lang].keySignature} ${signature.join(' ')}`);
  if (patternNumber !== undefined) {
    label.push(`${copy[lang].pattern} ${patternNumber}`);
  }
  if (score.tabStrings) label.push(copy[lang].staff.tab);
  const compact = options.compactSignature;
  const pinnedWidth = compact ? compactWidth : headerWidth;
  const clefColumn = compact ? pinnedWidth : headerWidth + cueWidth;
  const showSigns = compact && options.showSignature;
  const start = showSigns ? pinnedWidth : headerWidth;
  const noteWidth = width - start;
  const active = notes.find((note) => note.midi === options.activeMidi);
  const entry = active ?? notes.find((note) => note.inPattern) ?? notes[0];
  const tabTitle = score.tabStrings
    ? `<text class="staff-tab-title" x="20" y="${(score.tabY + score.tabEnd) / 2 + 3}" text-anchor="middle" fill="currentColor" font-size="9">TAB</text>`
    : '';
  return `<div class="staff-score" role="toolbar" aria-label="${label.join(' · ')}" aria-describedby="staff-scope staff-keys">
    <svg xmlns="http://www.w3.org/2000/svg" class="staff-clef-column" width="${pinnedWidth * engravingScale}" style="--cue-width:${clefColumn * engravingScale}px" height="${height * engravingScale}" viewBox="0 ${top} ${clefColumn} ${height}" preserveAspectRatio="xMinYMid slice" aria-hidden="true">
      ${staffLines(staffStart, clefColumn)}
      ${clefMarkup(clef)}
      ${compact ? '' : keySignatureMarkup(signature, clef)}
      <g class="staff-root-cue" transform="translate(${clefColumn - 11} 0)"${compact ? ' display="none"' : ''}></g>
      ${tabTitle}${tabLines(score, 36, clefColumn)}
    </svg>
    <svg xmlns="http://www.w3.org/2000/svg" class="staff-notes-svg" width="${noteWidth * engravingScale}" height="${height * engravingScale}" viewBox="${start} ${top} ${noteWidth} ${height}">
      <g aria-hidden="true">${staffLines(start, width - 5)}${tabLines(score, start, width - 5)}${showSigns ? keySignatureMarkup(signature, clef) : ''}</g>
      ${notes.map((note) => staffNote(note, score, note === entry, note === active)).join('')}
    </svg>
  </div>`;
}
