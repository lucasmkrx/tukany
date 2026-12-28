// SPDX-License-Identifier: MPL-2.0

// The Yamaha C5 was recorded every minor third. Within A2–A5, transposing
// the closest hammer strike never shifts the instrument by more than a semitone.
function nearest(note) {
  return Math.max(45, Math.min(81, 3 * Math.round(note / 3)));
}

export function grandSamplesFor(notes) {
  const pitches = new Set(Array.from(notes, nearest));
  return [...pitches].flatMap((pitch) =>
    [1, 2, 3].map((layer) => `grand/${pitch}-${layer}`),
  );
}

export const grandSamples = grandSamplesFor(
  Array.from({ length: 13 }, (_, i) => 45 + i * 3),
);

export function grandHit({ note, vel = 0.5, stroke = 0 }) {
  const pitch = nearest(note);
  // Around each boundary a second strike may bring out a different hammer
  // attack. Keep the recorded stereo pair intact and play only one take.
  const touch = vel + [0, -0.017, 0.012, -0.006][stroke % 4];
  const layer = touch < 0.445 ? 1 : touch < 0.655 ? 2 : 3;
  // The grand decays faster than the electric piano on the same bus.
  // Bring up the quieter, rounder attacks a little more than hard accents.
  const level = 2.04 - 0.25 * vel;
  return {
    id: `grand/${pitch}-${layer}`,
    rate: 2 ** ((note - pitch) / 12),
    level,
  };
}
