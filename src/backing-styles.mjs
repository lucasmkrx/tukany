// SPDX-License-Identifier: MPL-2.0

import { SCALES } from './catalog.mjs';

// Lead-scale suggestions span families. Keep them separate from the starting
// style so e.g. minor pentatonic can be useful for both Blues and Rock.
// prettier-ignore
const picks = {
  blues: ['minor-blues', 'minor-pentatonic', 'major-blues', 'major-pentatonic', 'mixolydian', 'dorian'],
  bossa: ['major', 'natural-minor', 'harmonic-minor', 'melodic-minor', 'dorian', 'lydian'],
  funk: ['dorian', 'minor-pentatonic', 'mixolydian', 'major-pentatonic', 'minor-blues', 'natural-minor'],
  swing: ['major', 'bebop-major', 'bebop-dorian', 'bebop-dominant', 'dorian', 'melodic-minor'],
  metal: ['natural-minor', 'harmonic-minor', 'phrygian', 'phrygian-dominant', 'minor-pentatonic', 'locrian'],
  rock: ['minor-pentatonic', 'natural-minor', 'major-pentatonic', 'major', 'mixolydian', 'dorian'],
  soul: ['major-pentatonic', 'minor-pentatonic', 'major', 'dorian', 'mixolydian', 'major-blues'],
};

export function recommendedScales(style) {
  return picks[style].map((id) => SCALES.find((scale) => scale.id === id));
}

// An enharmonic spelling of a known formula should get the same settings.
export function catalogScale(scale) {
  if (scale.id !== 'custom') return scale;
  const pitches = scale.intervals.join();
  return SCALES.find((s) => s.intervals.join() === pitches) ?? scale;
}

export function initialBackingStyle(scale) {
  const { id, family, intervals } = catalogScale(scale);

  if (
    [
      'major-pentatonic',
      'minor-pentatonic',
      'minor-blues',
      'major-blues',
      'mixolydian',
    ].includes(id)
  )
    return 'blues';
  if (id === 'major') return 'rock';
  if (id === 'lydian' || id === 'harmonic-major') return 'bossa';
  if (id === 'dorian-sharp-4' || id === 'dorian-flat-2') return 'funk';
  if (id === 'harmonic-major-mode-3' || id === 'harmonic-major-mode-5') return 'metal';
  if (
    family === 'double-harmonic' ||
    ['phrygian', 'phrygian-dominant', 'harmonic-minor', 'locrian'].includes(id)
  )
    return 'metal';
  if (['bebop', 'symmetric', 'melodic-minor'].includes(family)) return 'swing';

  // Match unfamiliar formulas and arpeggios by their chord tones. Extensions
  // can sit above the same accompaniment as the underlying seventh chord.
  const has = (semitones) => intervals.includes(semitones);
  if (has(1) && has(7)) return 'metal';
  if (has(6) || (has(4) && has(8) && !has(7))) return 'swing';
  if (has(3)) {
    if (has(11)) return 'swing';
    if (!has(8) && (has(9) || has(10))) return 'funk';
    return 'rock';
  }
  if (has(4)) {
    if (has(11)) return 'bossa';
    if (has(10)) return 'blues';
    return 'rock';
  }
  // A bare root, suspended chord or open fifth works with a power riff.
  return 'rock';
}

// Order follows the three localized grooves in each style.
const defaultTempos = {
  blues: [88, 66, 132],
  rock: [112, 92, 142],
  metal: [148, 85, 164],
  bossa: [128, 96, 145],
  funk: [96, 86, 112],
  soul: [76, 68, 112],
  swing: [132, 116, 176],
};

// Leave space for the player on a single chord. A slower groove makes
// an augmented or diminished tonic easier to follow.
export function backingPreset(style, scale) {
  const { family, intervals } = catalogScale(scale);
  const tempos = [...defaultTempos[style]];
  const study = family === 'arpeggio' || family === 'custom';
  const sparse = study || !intervals.includes(7) || family === 'symmetric';
  let variant = 0;
  if (style === 'swing' && family === 'bebop') {
    variant = 2;
    tempos[2] = 160;
  } else if (sparse) {
    // Slow blues, Soft, Sparse, Two-feel, Half-time or Breakdown.
    variant = 1;
  }
  return { variant, tempos, intensity: study ? 0 : 1, take: 0, jam: 'song' };
}
