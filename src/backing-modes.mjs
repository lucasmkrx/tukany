// SPDX-License-Identifier: MPL-2.0

// Each palette is an anchor, its characteristic contrast and a second
// way home. The numbers are one-based positions in the selected scale,
// including in the five-, six- and eight-note collections. Keeping the
// qualities explicit avoids treating a notated flat fourth as a major third.
// prettier-ignore
const palettes = {
  // Harmonic minor modes
  'locrian-natural-6': [[1, 'm7♭5'], [4, '7'], [3, 'm7']],
  'ionian-augmented': [[1, 'Δ7♯5'], [4, 'maj7'], [2, 'm7']],
  'dorian-sharp-4': [[1, 'm6'], [2, '7'], [3, 'maj7']],
  'lydian-sharp-2': [[1, 'maj7'], [7, '7'], [6, 'm7']],
  ultralocrian: [[1, 'dim7'], [2, 'm'], [6, '7']],

  // Melodic minor modes. Keep the dominant shell on altered tonics.
  'dorian-flat-2': [[1, 'm6'], [3, '7'], [4, '7']],
  'lydian-augmented': [[1, 'Δ7♯5'], [2, '7'], [7, 'm7']],
  'lydian-dominant': [[1, '9'], [2, '7'], [5, 'm6']],
  'mixolydian-flat-6': [[1, '9'], [4, 'm'], [7, '7']],
  'locrian-natural-2': [[1, 'm7♭5'], [4, 'm7'], [7, '7']],
  altered: [[1, '7♭5'], [2, 'm6'], [5, '7']],

  'harmonic-major': [[1, 'maj7'], [4, 'm'], [5, '7']],
  'harmonic-major-mode-2': [[1, 'm7♭5'], [4, '7'], [7, 'maj7']],
  'harmonic-major-mode-3': [[1, 'm7'], [2, 'm'], [6, 'maj7']],
  'harmonic-major-mode-4': [[1, 'mΔ7'], [2, '7'], [5, 'maj7']],
  'harmonic-major-mode-5': [[1, '7♭9'], [4, 'maj7'], [7, 'm6']],
  'harmonic-major-mode-6': [[1, 'Δ7♯5'], [7, '7'], [6, 'm']],
  'harmonic-major-mode-7': [[1, 'dim7'], [2, 'maj7'], [6, '7']],

  'double-harmonic': [[1, 'maj7'], [2, 'maj7'], [4, 'm']],
  'double-harmonic-mode-2': [[1, 'maj7'], [7, 'maj7'], [3, 'm']],
  'double-harmonic-mode-3': [[1, 'm'], [2, 'm'], [6, 'maj7']],
  'double-harmonic-mode-4': [[1, 'mΔ7'], [2, '7♭5'], [5, '']],
  'double-harmonic-mode-5': [[1, '7♭5'], [4, 'maj7'], [7, 'm']],
  'double-harmonic-mode-6': [[1, 'Δ7♯5'], [4, 'maj7'], [6, 'm']],
  'double-harmonic-mode-7': [[1, 'sus4'], [2, 'maj7'], [4, 'm']],

  // Sparse pentatonics favor open fourths and suspended chords.
  egyptian: [[1, '7sus'], [5, ''], [4, 'm7']],
  ritusen: [[1, 'sus2'], [2, 'm7'], [3, '']],
  hirajoshi: [[1, 'm'], [5, 'maj7'], [4, 'sus4']],
  'in-sen': [[1, '7sus'], [3, 'sus4'], [5, 'm']],
  iwato: [[1, '7sus'], [4, 'maj7'], [5, 'm']],
  kumoi: [[1, 'm6'], [2, 'sus4'], [4, 'sus4']],
  pelog: [[1, 'm'], [5, 'maj7'], [2, '5']],

  // Symmetric collections need an especially clear bass anchor.
  'whole-tone': [[1, 'aug'], [2, '7♭5'], [6, 'aug']],
  'diminished-wh': [[1, 'dim7'], [2, '7'], [4, 'm7']],
  'diminished-hw': [[1, '7♭9'], [3, '7'], [2, 'dim7']],
  augmented: [[1, 'Δ7♯5'], [3, 'maj7'], [5, 'maj7']],
  prometheus: [[1, '7♭5'], [2, '7'], [6, 'aug']],
};

// Keep the first study short. The longer two trade a repeated tonic
// for a contrasting middle and leave room for the two-bar turnaround.
const motion = {
  blues: ['1121', '12112213', '11122321'],
  bossa: ['1213', '11213123', '13122113'],
  funk: ['1122', '12131122', '11312112'],
  swing: ['1123', '12131223', '13121123'],
  metal: ['1121', '12111321', '11123112'],
  rock: ['1211', '11213121', '13121132'],
  soul: ['1112', '12133112', '11312132'],
};

export function modalChanges(id, groove, take) {
  const palette = palettes[id];
  if (!palette) return;
  return [...motion[groove][take % 3]].map((slot) => palette[slot - 1]);
}
