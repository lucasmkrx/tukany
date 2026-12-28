// SPDX-License-Identifier: MPL-2.0

// Each row gives the minimum strike velocity, then alternate performances
// of that articulation. Keep each kit's room sound and mic positions together.
const virtuosity = {
  kick: [
    [0, 'kick7', 'kick8'],
    [0.56, 'kick4', 'kick5', 'kick6'],
    [0.81, 'kick1', 'kick2', 'kick3'],
  ],
  snare: [
    [0, 'snare4', 'snare5', 'snare6'],
    [0.52, 'snare1', 'snare2', 'snare3'],
    [0.83, 'snare7', 'snare8', 'snare9'],
  ],
  rimshot: [[0, 'snare10', 'snare11', 'snare12']],
  ghost: [[0, 'ghost1', 'ghost2', 'ghost3']],
  rim: [
    [0, 'rim3', 'rim4'],
    [0.5, 'rim', 'rim2'],
  ],
  hat: [
    [0, 'hat4', 'hat5', 'hat6'],
    [0.19, 'hat1', 'hat2', 'hat3'],
    [0.28, 'hat7', 'hat8', 'hat9'],
    [0.38, 'hat10', 'hat11', 'hat12'],
  ],
  open: [[0, 'open2', 'open']],
  loose: [[0, 'loose1', 'loose2']],
  bell: [[0, 'bell1', 'bell2']],
  pedal: [[0, 'pedal', 'pedal2']],
  ride: [
    [0, 'ride3', 'ride4'],
    [0.32, 'ride1', 'ride2'],
    [0.44, 'ride5', 'ride6'],
  ],
  crash: [[0, 'crash']],
  tom1: [[0, 'tom1']],
  tom2: [[0, 'tom2']],
};

// The Tama kit has two physical kick drums. Even when velocities move
// between layers, consecutive pedal strokes alternate right and left.
function tamaRow(minimum, piece, first, count) {
  return [
    minimum,
    ...Array.from({ length: count }, (_, i) => 'tama-' + piece + (first + i)),
  ];
}
const tama = {
  kick: [
    tamaRow(0, 'kick', 1, 4),
    tamaRow(0.62, 'kick', 5, 4),
    tamaRow(0.8, 'kick', 9, 4),
  ],
  snare: [
    tamaRow(0, 'snare', 1, 3),
    tamaRow(0.71, 'snare', 4, 3),
    tamaRow(0.89, 'snare', 7, 3),
  ],
  ghost: [tamaRow(0, 'ghost', 1, 3)],
  tom1: [tamaRow(0, 'rack', 1, 2)],
  tom2: [tamaRow(0, 'floor', 1, 2)],
  hat: [tamaRow(0, 'hat', 1, 2), tamaRow(0.23, 'hat', 3, 2), tamaRow(0.35, 'hat', 5, 2)],
  open: [tamaRow(0, 'open', 1, 2)],
  loose: [tamaRow(0, 'loose', 1, 2)],
  ride: [tamaRow(0, 'ride', 1, 2), tamaRow(0.37, 'ride', 3, 2)],
  bell: [tamaRow(0, 'bell', 1, 2)],
  crash: [tamaRow(0, 'crash', 1, 2)],
  china: [tamaRow(0, 'china', 1, 1)],
};

function recordings(layers, parts = Object.keys(layers)) {
  return parts
    .flatMap((part) => layers[part].flatMap(([, ...takes]) => takes))
    .map((take) => 'drums/' + take);
}
export const drumSamples = [...recordings(virtuosity), ...recordings(tama)];

// The first take of each articulation and velocity is enough to start
// playing while the remaining performances load on a slow connection.
const firsts = new Map();
for (const kit of [virtuosity, tama]) {
  for (const rows of Object.values(kit)) {
    for (const [, ...takes] of rows) {
      for (const take of takes) firsts.set('drums/' + take, 'drums/' + takes[0]);
    }
  }
}
export function firstDrumTake(id) {
  return firsts.get(id);
}

export function drumSamplesFor(groove) {
  if (groove === 'rock') return recordings(tama);
  if (groove === 'metal')
    return recordings(
      tama,
      Object.keys(tama).filter((part) => part !== 'open'),
    );
  if (groove === 'bossa')
    return recordings(virtuosity, ['kick', 'rim', 'hat', 'pedal', 'loose', 'bell']);
  const kit = ['kick', 'snare', 'ghost', 'tom1', 'tom2', 'loose', 'bell'];
  if (groove !== 'soul') kit.push('crash');
  if (groove === 'funk' || groove === 'blues') kit.push('rimshot');
  if (groove === 'soul') kit.push('rim');
  if (groove === 'swing') kit.push('pedal');
  if (['blues', 'swing'].includes(groove)) kit.push('ride');
  if (groove !== 'swing') {
    kit.push('hat');
    if (groove !== 'soul') kit.push('open');
  }
  return recordings(virtuosity, kit);
}

// The overheads already place the kit. Keep the kick and snare centered.
const pan = {
  hat: -0.08,
  open: -0.06,
  loose: -0.06,
  pedal: -0.06,
  tom1: -0.12,
  tom2: 0.14,
};
const trim = {
  ghost: 0.89,
  rim: 0.88,
  open: 0.59,
  loose: 0.56,
  bell: 0.61,
  pedal: 0.36,
  ride: 0.86,
  crash: 0.52,
  tom1: 0.83,
  tom2: 0.95,
  hat10: 0.79,
  hat11: 0.79,
  hat12: 0.79,
  ride2: 0.69,
};
// Match the more sustained cymbals and snare to the acoustic kit while
// leaving room for the much shorter attack of the two close-miked kicks.
const tamaTrim = {
  snare: 0.85,
  ghost: 0.72,
  'tama-rack1': 0.73,
  tom1: 0.93,
  tom2: 0.78,
  hat: 0.54,
  open: 0.53,
  loose: 0.51,
  ride: 0.42,
  bell: 0.5,
  'tama-bell2': 0.4,
  crash: 0.49,
  china: 0.47,
};

export function drumHit({ name, vel, stroke, groove }) {
  const heavy = groove === 'rock' || groove === 'metal';
  const layers = heavy ? tama : virtuosity;
  const levels = heavy ? tamaTrim : trim;
  let part = name.startsWith('tom') ? name : name.replace(/\d+$/, '');
  if (part === 'snare' && (groove === 'funk' || groove === 'blues') && vel >= 0.95)
    part = 'rimshot';
  // No mutable counters. Looking up a sample before scheduling playback
  // must select the very same recording as the eventual trigger.
  const index = stroke ?? Number(name.match(/\d+$/)?.[0] ?? 1) - 1;
  // Toms often land four bars apart. A two-take cycle would then keep
  // selecting the same performance on every fill.
  const rotation = part.startsWith('tom') ? index + Math.floor(index / 4) : index;
  const row =
    vel === undefined ? null : layers[part].findLast(([minimum]) => vel >= minimum);
  const take = row ? row[1 + (rotation % (row.length - 1))] : name;
  let rate = 1;
  if (part === 'kick' && (groove === 'swing' || groove === 'bossa')) rate = 1.16;
  if (part === 'kick' && groove === 'metal') rate = 1.035;
  if ((part === 'snare' || part === 'ghost') && groove === 'rock') rate = 0.92;
  return {
    id: 'drums/' + take,
    rate,
    level: levels[take] ?? levels[part] ?? 1,
    pan: pan[part] ?? 0,
  };
}
