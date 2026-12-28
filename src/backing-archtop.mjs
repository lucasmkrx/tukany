// SPDX-License-Identifier: MPL-2.0

// The microphone captured two separate strokes at each of two pick strengths.
// The recordings are a minor third apart, so pitches in the working range
// need at most one semitone of transposition.
const roots = [45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78];
const strikes = ['soft1', 'soft2', 'normal1', 'normal2'];

function nearest(note) {
  return roots.reduce((a, b) => (Math.abs(note - a) <= Math.abs(note - b) ? a : b));
}

export function archtopSamplesFor(notes) {
  const pitches = new Set(Array.from(notes, nearest));
  return [...pitches].flatMap((pitch) =>
    strikes.map((strike) => `archtop/${pitch}-${strike}`),
  );
}

export const archtopSamples = archtopSamplesFor(roots);

export function archtopHit({ note, vel = 0.48, duration, take = 1, stroke = take - 1 }) {
  const pitch = nearest(note);
  // Favor pick definition on clipped offbeats. Stagger the two takes across
  // strings so adjacent voices mapped to the same pitch use different takes.
  const soft = vel < (duration <= 0.21 ? 0.47 : 0.5);
  const strike = strikes[(soft ? 0 : 2) + ((stroke + note) % 2)];
  return {
    id: `archtop/${pitch}-${strike}`,
    rate: 2 ** ((note - pitch) / 12),
    level: soft ? 1.22 : 1.29,
  };
}
