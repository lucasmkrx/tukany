// SPDX-License-Identifier: MPL-2.0

// MIDI pitches of the original performances. The Rhodes player recorded fewer
// velocity layers above F4, where the tine changes less with a harder strike.
const piano = [45, 50, 55, 59, 62, 65, 71, 76, 81];
const bass = [28, 31, 33, 36, 38, 41, 43, 46, 48, 51, 53];
const dynamics = [28, 33, 38, 43, 48, 53];

function samples(part, pitches, layers) {
  return pitches.flatMap((pitch) => layers.map((layer) => `${part}/${pitch}-${layer}`));
}
function recordings(regular, accented, keys, short) {
  return [
    ...samples('keys', keys, ['1', '2', 'soft']),
    ...samples(
      'keys',
      keys.filter((n) => n <= 65),
      ['medium'],
    ),
    ...samples('bass', regular, short ? ['1', '2', 'stac1', 'stac2'] : ['1', '2']),
    ...samples('bass', accented, ['mp1', 'mp2', 'f1', 'f2', 'rel1']),
  ];
}

export const pitchedSamples = recordings(bass, dynamics, piano, true);

function hasStaccato(groove) {
  return groove !== 'swing' && groove !== 'bossa';
}

export function pitchedSamplesFor(notes, groove) {
  const roots = (pitches, recorded) => [
    ...new Set(Array.from(pitches, (n) => nearest(n, recorded))),
  ];
  return recordings(
    roots(notes.bass, bass),
    roots(notes.bass, dynamics),
    roots(notes.keys, piano),
    hasStaccato(groove),
  );
}

function nearest(note, roots) {
  return roots.reduce((a, b) => (Math.abs(note - a) <= Math.abs(note - b) ? a : b));
}
function hit({ part, note }, pitch, layer, level) {
  return { id: `${part}/${pitch}-${layer}`, rate: 2 ** ((note - pitch) / 12), level };
}

// Select one real strike per voice. Layer crossfades cause audible phasing
// between independently struck tines. Small variations at the boundaries let
// repeated chords change color while preserving the written pitches.
function rhodes(event) {
  const { note, vel = 0.48, stroke = 0 } = event;
  const pitch = nearest(note, piano);
  const touch = vel + [0, -0.015, 0.012, -0.006][stroke % 4];
  if (touch < 0.415) return hit(event, pitch, 'soft', 1.02);
  if (touch >= 0.665) return hit(event, pitch, '2', 1.19);
  if (touch >= 0.52 && pitch <= 65) return hit(event, pitch, 'medium', 1.14);
  // The octave around F4 rings louder than the rest of the keyboard.
  return hit(event, pitch, '1', pitch === 65 || pitch === 76 ? 0.86 : 1);
}

function shortPluck({ duration, vel, groove }) {
  return duration <= 0.235 && vel >= 0.62 && hasStaccato(groove);
}

export function pitchedHit(event) {
  if (event.part === 'keys') return rhodes(event);
  const { note, take = 1, vel } = event;
  // The stronger plucks have a sharper transient and lower sustained RMS.
  // Compensate for that crest factor before the amp and velocity envelope.
  if (shortPluck(event)) return hit(event, nearest(note, bass), 'stac' + take, 1.38);
  if (vel < 0.66) return hit(event, nearest(note, dynamics), 'mp' + take, 0.96);
  if (vel >= 0.9) {
    const pitch = nearest(note, dynamics);
    return hit(event, pitch, 'f' + take, pitch === 38 || pitch === 43 ? 1.55 : 1.33);
  }
  return hit(event, nearest(note, bass), take, 1);
}

// The short takes already contain the player's damping hand. Use a separate
// recorded string release only for a held note, fading it on long sustains.
export function bassRelease(event) {
  if (
    event.part !== 'bass' ||
    event.voice === 'upright' ||
    shortPluck(event) ||
    !(event.duration >= 0.17)
  )
    return null;
  const level = 0.17 * Math.exp(-0.65 * event.duration);
  return hit(event, nearest(event.note, dynamics), 'rel1', level);
}

// Pizzicato double bass and clean electric guitar have their own ranges and
// attacks. Keep the sample selection identical at preload and note-on.
const upright = [27, 30, 33, 36, 39, 42, 45, 48, 51];
const clean = [48, 50, 52, 55, 59, 61, 64, 67, 72];
export const uprightSamplesFor = (notes) =>
  samples(
    'upright',
    [...new Set(Array.from(notes, (n) => nearest(n, upright)))],
    ['2-1', '2-2', '3-1', '3-2', '4-1', '4-2'],
  );
export function cleanSamplesFor(notes) {
  const pitches = [...new Set(Array.from(notes, (n) => nearest(n, clean)))];
  return [
    ...samples('clean', pitches, [1, 2]),
    ...samples(
      'clean',
      pitches.filter((n) => n !== 67),
      [0],
    ),
  ];
}
export const acousticSamples = [...uprightSamplesFor(upright), ...cleanSamplesFor(clean)];

export function uprightHit({ note, vel, take }) {
  const touch = vel < 0.56 ? 2 : vel < 0.795 ? 3 : 4;
  return hit({ part: 'upright', note }, nearest(note, upright), touch + '-' + take, 1.68);
}
export function cleanHit({ note, vel, stroke }) {
  const pitch = nearest(note, clean);
  const take = vel < 0.43 && pitch !== 67 ? 0 : 1 + (stroke % 2);
  return hit({ part: 'clean', note }, pitch, take, 1.89);
}
