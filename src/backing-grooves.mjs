// SPDX-License-Identifier: MPL-2.0

import { lineup, phraseFor, phraseParts } from './backing-phrases.mjs';
import { playDrums } from './backing-percussion.mjs';
import { mod } from './catalog.mjs';

// Each row is one bar, in sixteenths. Bass entries give start, chord-tone
// index (4 means the octave), and length. Chords give start and length.
// Keep each bar on one line so the bass and kick accents can be compared.
// prettier-ignore
const patterns = {
  funk: {
    swing: 0.53,
    kicks: [[0,6,10], [0,3,8,10], [0,6,9,14], [0,3,10]],
    bass: [
      [[0,0,4.5], [6,2,1.2], [8,4,1.3], [10,0,3.2], [15,3,0.8]],
      [[0,0,2.6], [3,4,1.2], [6,3,1.5], [8,2,1.5], [10,0,4.6]],
      [[0,0,4.9], [6,2,1.6], [9,0,2.6], [12,3,1.1], [14,4,1.2]],
      [[0,0,2.6], [3,2,2.2], [7,3,1.2], [10,0,2.7], [14,1,1.5]],
    ],
    chords: [
      [[0,4.8], [7,1.35], [10,2.5]],
      [[0,2.1], [3,3.5], [10,1.1], [12,2.2]],
      [[0,5.1], [9,1.2], [14,1]],
      [[0,2.1], [6,3.2], [10,2.6]],
    ],
  },
  soul: {
    swing: 0.58,
    kicks: [[0,7,8], [0,6,10], [0,8,11], [0,7,10]],
    bass: [
      [[0,0,6.5], [7,2,0.9], [8,4,5.4], [14,3,1.6]],
      [[0,0,5.4], [6,2,3.6], [10,0,5.5]],
      [[0,0,7], [8,2,2.8], [11,4,2.4], [14,1,1.7]],
      [[0,0,6], [7,2,2.3], [10,0,5]],
    ],
    chords: [
      [[0,9.7], [11,3.7]],
      [[0,6], [7,7.7]],
      [[0,12], [14,1.5]],
      [[0,7], [10,4.4]],
    ],
  },
  swing: {
    kicks: [[0,4,8,12], [0,4,8,12], [0,4,8,12], [0,4,8,12]],
    bass: [
      [[0,0,3.8], [4,1,3.8], [8,2,3.8], [12,3,3.8]],
      [[0,0,3.8], [4,2,3.8], [8,4,3.8], [12,2,3.8]],
      [[0,0,3.8], [4,3,3.8], [8,2,3.8], [12,1,3.8]],
      [[0,0,3.8], [4,2,3.8], [8,1,3.8], [12,2,3.8]],
    ],
    chords: [
      [[0,4], [6,1.8], [12,2.6]],
      [[0,2.2], [10,4]],
      [[0,4.6], [8,1.8], [14,1.3]],
      [[0,6], [10,2.4]],
    ],
  },
  blues: {
    shuffle: 2/3,
    kicks: [[0,8,10], [0,6,8], [0,2,8,10], [0,6,8]],
    bass: [
      [[0,0,2.4], [2,0,1.1], [4,1,3.3], [8,2,2.4], [10,2,1], [12,3,3]],
      [[0,0,3.3], [4,2,2.2], [6,2,1], [8,4,3], [12,2,2.2], [14,1,1]],
      [[0,0,2.4], [2,0,1], [4,1,3.2], [8,2,2.4], [10,3,1.1], [12,4,3]],
      [[0,0,3.2], [4,1,3.2], [8,2,3.2], [12,1,2.1], [14,0,1]],
    ],
    chords: [
      [[0,2.4], [4,1.8], [10,1], [12,2]],
      [[0,4.8], [6,1.1], [12,2.2]],
      [[0,2.6], [4,1.6], [8,2.6], [12,1.6]],
      [[0,2.5], [6,1], [8,4.4]],
    ],
  },
  bossa: {
    kicks: [[0,6,8,14], [0,6,8,14], [0,6,8,14], [0,6,8,14]],
    bass: [
      [[0,0,5], [6,0,1.3], [8,2,5], [14,2,1.1]],
      [[0,0,5.3], [6,0,1.2], [8,2,6.2]],
      [[0,0,5], [6,0,1.3], [8,2,5], [14,2,1.2]],
      [[0,0,5], [6,2,1.2], [8,4,4.8], [14,2,1.1]],
    ],
    chords: [
      [[0,4.5], [6,2.2], [12,2.8]],
      [[0,2.5], [4,3.5], [10,3.6]],
      [[0,3.4], [6,3.2], [12,2.4]],
      [[0,2.2], [4,3.7], [10,2.3], [14,1.2]],
    ],
  },
  rock: {
    kicks: [[0,6,8], [0,2,8,10]],
    bass: [
      [[0,0,3.5], [4,0,1.5], [6,2,1.7], [8,0,3.5], [12,0,1.5], [14,2,1.6]],
      [[0,0,1.8], [2,0,3.5], [6,2,1.6], [8,0,1.6], [10,0,3.5], [14,4,1.4]],
    ],
    chords: [
      [[0,5.3], [6,1.4], [8,5.2], [14,1.2]],
      [[0,1.6], [2,5.4], [8,1.6], [10,4.7]],
    ],
  },
  metal: {
    kicks: [[0,2,3,6,8,10,11], [0,1,2,6,10,11,14]],
    bass: [
      [[0,0,1.6], [2,0,0.7], [3,0,0.7], [6,2,1.5], [8,0,1.6], [10,0,1.6], [12,4,2.8]],
      [[0,0,1.7], [2,0,1.4], [6,2,3], [10,0,1.7], [14,0,1.4]],
    ],
    chords: [
      [[0,1.7], [2,0.7,'mute'], [3,0.7,'mute'], [6,1.5], [8,1.3,'mute'], [10,0.7,'mute'], [11,0.7,'mute'], [12,3.3]],
      [[0,0.7,'mute'], [1,0.7,'mute'], [2,1.6], [6,3.3], [10,0.7,'mute'], [11,0.7,'mute'], [14,1.6]],
    ],
  },
};

// The alternatives use two-bar call and response figures. They change the
// rhythm section together, leaving chord selection and tempo to the player.
// prettier-ignore
const alternatives = {
  blues: [
    { // Slow blues, in twelve-eight
      shuffle: 2/3,
      kicks: [[0,8], [0,6,8]],
      bass: [[[0,0,6.1],[8,2,4.9],[14,1,1]], [[0,0,5.7],[6,1,1],[8,2,6.7]]],
      chords: [[[0,6.5],[10,1.1],[12,2.5]], [[0,4.7],[6,1],[8,6.3]]],
    },
    { // Boogie
      shuffle: 0.62,
      kicks: [[0,4,8,12], [0,4,8,10,12]],
      bass: [
        [[0,0,2],[2,0,1],[4,1,2],[6,1,1],[8,2,2],[10,2,1],[12,3,2],[14,2,1]],
        [[0,0,2],[2,1,1],[4,2,2],[6,3,1],[8,4,2],[10,3,1],[12,2,2],[14,1,1]],
      ],
      chords: [[[0,1.8],[4,1.7],[6,1],[12,2]], [[0,1.7],[4,1.6],[8,2],[12,1.9],[14,1]]],
    },
  ],
  rock: [
    { // Half-time
      kicks: [[0,6,12], [0,3,10,14]],
      bass: [[[0,0,5.3],[6,2,4.7],[12,0,3.4]], [[0,0,2.4],[3,0,6.2],[10,2,3.1],[14,4,1.4]]],
      chords: [[[0,7.5],[8,3],[12,3.5]], [[0,2.5],[3,6.4],[10,4.8]]],
    },
    { // Driving eighths
      kicks: [[0,2,6,8,10,14], [0,2,6,8,12,14]],
      bass: [
        [[0,0,1.7],[2,0,1.6],[4,0,1.7],[6,2,1.4],[8,0,1.7],[10,0,1.6],[12,0,1.7],[14,2,1.5]],
        [[0,0,1.7],[2,0,1.6],[4,0,1.7],[6,0,1.6],[8,2,1.7],[10,2,1.4],[12,4,1.6],[14,2,1.5]],
      ],
      chords: [
        [[0,1.8],[2,1.4,'mute'],[4,1.8],[6,1.7],[8,1.8],[10,1.3,'mute'],[12,3.3]],
        [[0,1.8],[2,1.5,'mute'],[4,1.8],[6,3.5],[10,1.5,'mute'],[12,1.6],[14,1.5]],
      ],
    },
  ],
  metal: [
    { // Breakdown
      kicks: [[0,3,6,11,12], [0,1,6,10,14]],
      bass: [[[0,0,1.8],[3,0,1.2],[6,0,1.7],[11,0,0.8],[12,2,3.1]], [[0,0,0.7],[1,0,2.2],[6,2,1.6],[10,0,2.6],[14,0,1]]],
      chords: [
        [[0,1.7],[3,1,'mute'],[6,1.3,'mute'],[11,0.7,'mute'],[12,3.1]],
        [[0,0.7,'mute'],[1,2.1],[6,1.4,'mute'],[10,2.2],[14,1,'mute']],
      ],
    },
    { // Double kick
      kicks: [[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15], [0,1,2,3,4,5,6,7,8,9,10,11,12,14]],
      bass: [
        [[0,0,1.7],[2,0,1.6],[4,0,1.5],[6,2,1.5],[8,0,1.7],[10,0,1.6],[12,0,1.6],[14,2,1.5]],
        [[0,0,1.6],[2,0,1.5],[4,2,1.5],[6,0,1.6],[8,0,1.6],[10,0,1.5],[12,4,3.2]],
      ],
      chords: [
        [[0,3.2],[4,1,'mute'],[6,1.3,'mute'],[8,3.2],[12,1,'mute'],[14,1.3,'mute']],
        [[0,1.4],[2,1,'mute'],[4,1,'mute'],[6,3.3],[10,1,'mute'],[12,3.4]],
      ],
    },
  ],
  bossa: [
    { // Soft
      kicks: [[0,8], [0,8,14]],
      bass: [[[0,0,6.8],[8,2,6.4]], [[0,0,6.4],[8,2,4.8],[14,2,1.2]]],
      chords: [[[0,5.3],[6,3.6],[12,2.3]], [[0,2.5],[4,4.5],[10,4.7]]],
    },
    { // Samba
      kicks: [[0,3,4,7,8,11,12,15], [0,3,4,8,11,12,15]],
      bass: [[[0,0,2.2],[4,2,3.2],[7,2,0.7],[8,0,2.5],[12,2,3.4]], [[0,0,2.6],[3,0,0.7],[4,2,3.4],[8,4,2],[11,0,0.8],[12,2,3.4]]],
      chords: [[[0,2],[3,1.6],[6,1.7],[10,1.4],[13,2]], [[0,1.8],[3,1.6],[7,1.8],[10,1.5],[12,2]]],
    },
  ],
  funk: [
    { // Sparse
      swing: 0.55,
      kicks: [[0,10], [0,7,10]],
      bass: [[[0,0,5.8],[10,4,1.6]], [[0,0,4.3],[7,2,1.1],[10,0,4.2]]],
      chords: [[[0,2.3],[10,1.4]], [[0,3.1],[7,1.3]]],
    },
    { // Syncopated
      swing: 0.52,
      kicks: [[0,3,7,10,13], [0,5,8,11,14]],
      bass: [[[0,0,2.3],[3,4,1],[7,2,1.4],[9,3,0.8],[10,0,2.3],[13,4,1]], [[0,0,2.7],[5,2,1.4],[8,0,2.3],[11,4,1],[14,3,1.5]]],
      chords: [[[0,1.4],[3,1.2],[6,0.9],[10,1.6],[15,0.7]], [[0,1.5],[5,1],[7,0.9],[11,1],[14,1.4]]],
    },
  ],
  soul: [
    { // Half-time
      swing: 0.59,
      kicks: [[0,6,12], [0,7,11]],
      bass: [[[0,0,5.5],[6,2,4.2],[12,4,3.4]], [[0,0,6.6],[7,2,2.6],[11,0,4.6]]],
      chords: [[[0,10.8],[12,3.5]], [[0,6.6],[7,8]]],
    },
    { // Uptown
      kicks: [[0,4,8,12], [0,4,6,8,12]],
      bass: [[[0,0,3.2],[4,1,1.5],[6,2,1.5],[8,4,3.4],[12,2,1.6],[14,1,1.4]], [[0,0,3.3],[4,2,1.5],[6,3,1.4],[8,4,1.6],[10,2,2.9],[14,1,1.6]]],
      chords: [[[0,1.3],[2,1.1],[6,1.2],[10,1.1],[14,1]], [[0,1.5],[2,1.2],[6,1.4],[10,1.2],[12,2.4]]],
    },
  ],
  swing: [
    { // Two-feel
      kicks: [[0,8], [0,8]],
      bass: [[[0,0,6.9],[8,2,7]], [[0,0,6.5],[8,2,5.3],[14,1,1.1]]],
      chords: [[[0,3.6],[6,1.2],[12,2]], [[0,4.5],[10,2.6]]],
    },
    { // Bebop
      kicks: [[0,6,12], [0,8,14]],
      bass: [[[0,0,3.8],[4,1,3.7],[8,2,2.2],[10,3,1],[12,4,3.6]], [[0,0,3.7],[4,2,3.6],[8,3,3.7],[12,2,2.2],[14,1,1]]],
      chords: [[[0,1.8],[6,1],[8,1.8],[14,1.1]], [[0,2],[4,1.6],[10,1],[12,2.2]]],
    },
  ],
};

// Repeatable timing and velocity variations keep a practice loop reproducible.
function variation(n) {
  const x = Math.sin(n * 12.9898 + 1.337) * 43758.5453;
  return x - Math.floor(x);
}

function bassPitch(tones, index) {
  const root = 28 + mod(tones[0] - 28);
  if (index === 4 || (index === 3 && tones.length === 3)) return root + 12;
  const fifth = tones.find((pc) => mod(pc - tones[0]) === 7);
  const tone = index === 2 ? (fifth ?? tones[2]) : tones[index];
  return root + mod((tone ?? fifth ?? tones[0]) - tones[0]);
}

function approachNotes({ target, steps }) {
  const root = bassPitch([target], 0);
  return steps.map((step) => root + step).filter((note) => note >= 28);
}

// Plan from downbeat to downbeat, so a walking line approaches the next
// root in a playable register. Retain the written octave pops and pedal
// notes. Only the final pickup can change pitch class.
function bassLine(hits, chord, nextChord, guitar, walk) {
  const written = hits.map(([, index]) => bassPitch(chord.tones, index));
  if (!nextChord) return written;
  const target = bassPitch(nextChord.tones, 0);
  // Match the power riff exactly, but take the pickup on a lower string
  // if the next downbeat would otherwise drop by more than an octave.
  if (guitar) {
    if (written.at(-1) - target > 12) written[written.length - 1] -= 12;
    return written;
  }
  const distance = (a, b) => Math.abs(a - b) + 2 * Math.max(0, Math.abs(a - b) - 5);
  let paths = [{ notes: [target], cost: 0 }];
  const root = written[0];
  for (let i = hits.length - 1; i >= 0; i--) {
    const [step, index] = hits[i];
    const approach = i === hits.length - 1 && step >= 12 && target !== root;
    const choices = new Set([written[i]]);
    if (approach)
      for (const tone of [0, 1, 2, 3]) choices.add(bassPitch(chord.tones, tone));
    for (const note of choices) if (note >= 40) choices.add(note - 12);
    // A live switch can change the next downbeat during the pickup.
    if (walk && approach && chord.approach?.target === nextChord.tones[0])
      for (const note of approachNotes(chord.approach)) choices.add(note);
    paths = Array.from(choices, (note) => {
      let cost = Infinity,
        notes;
      for (const path of paths) {
        const next = path.notes[0];
        const unison = note === next && (approach || written[i] !== written[i + 1]);
        const movement = distance(note, next);
        const stepwise = walk && approach && movement > 0 && movement <= 2;
        const score =
          path.cost +
          (approach ? 2 : 1) * movement +
          (unison ? 6 : 0) -
          (stepwise ? 5 : 0);
        if (score < cost) {
          cost = score;
          notes = [note, ...path.notes];
        }
      }
      // Make an explicit octave accent expensive to lose, but allow an
      // ordinary fifth to move to the adjacent string for a smoother line.
      if (note !== written[i]) {
        const samePitchClass = mod(note - written[i]) === 0;
        cost += samePitchClass ? (index === 4 ? 21 : 3) : 4;
      }
      return { notes, cost };
    });
  }
  return paths[0].notes.slice(0, -1);
}

// Power chords use only the pitches in the selected harmony. Unusual vamps
// without a perfect fifth still get the weight of the octave.
function powerChord(tones, groove) {
  const low = groove === 'metal' ? 38 : 40;
  const root = low + mod(tones[0] - low);
  return tones.includes(mod(root + 7)) ? [root, root + 7, root + 12] : [root, root + 12];
}

export function guitarString(note, root) {
  return note === root ? 6 : note === root + 7 ? 5 : 4;
}

function supportingKeys(chord, strings) {
  if (!strings) return chord.keys;
  return chord.keys.filter((note) => !strings.some((n) => n % 12 === note % 12));
}

// Cover all three groove variants, including live intensity changes, without
// downloading the entire instrument library. Timing doesn't affect the pitches.
export function chartPitches(bars, groove) {
  const guitar = groove === 'rock' || groove === 'metal';
  const notes = { bass: new Set(), keys: new Set(), guitar: new Map() };
  const indices = guitar ? [0, 1, 2, 4] : [0, 1, 2, 3, 4];
  for (const chord of bars) {
    if (chord.approach)
      for (const note of approachNotes(chord.approach)) notes.bass.add(note);
    for (const index of indices) {
      const note = bassPitch(chord.tones, index);
      notes.bass.add(note);
      if (index !== 4 && note >= 40) notes.bass.add(note - 12);
    }
    const strings = guitar && powerChord(chord.tones, groove);
    if (strings) notes.guitar.set(strings[0], strings);
    const keys = supportingKeys(chord, strings);
    for (const note of keys) notes.keys.add(note);
    if (!guitar) {
      // Include both octave displacements used by compingNotes.
      for (const stroke of [0, 2]) {
        for (const note of compingNotes(
          keys,
          chord.tones,
          1,
          stroke,
          groove === 'swing' || groove === 'soul',
        ))
          notes.keys.add(note);
      }
    }
  }
  return notes;
}

export function arrange({
  chord,
  groove,
  bar,
  pass,
  bpm,
  variant = 0,
  intensity = 1,
  take = 0,
  length = 4,
  nextChord,
}) {
  const phrase = phraseFor(bar, pass, length);
  const band = lineup[groove];
  const pattern = alternatives[groove][variant - 1] ?? patterns[groove];
  const jazz = groove === 'swing',
    blues = groove === 'blues';
  const bossa = groove === 'bossa',
    soul = groove === 'soul';
  const metal = groove === 'metal',
    guitar = metal || groove === 'rock';
  const light = intensity === 0,
    strong = intensity === 2;
  const {
    bass,
    chords,
    kicks: kickSteps,
    figure,
  } = phraseParts({ bar, pass, take, phrase, groove, pattern, light, variant });
  const uptown = soul && variant === 2;
  const beat = 60 / bpm;
  // Friberg & Sundström measured roughly 100 ms between the ride's skip
  // note and the next beat at higher tempos. Cap the lilt at slower speeds.
  // Slow blues keeps its actual 12/8 subdivision at every practice tempo.
  const shuffle = jazz
    ? Math.min(variant === 2 ? 0.7 : 0.73, 1 - 0.1 / beat)
    : pattern.shuffle &&
      pattern.shuffle - (variant === 1 ? 0 : Math.max(0, bpm - 125) * 0.00075);
  const timing = (step) => {
    // Shuffle eighths in blues and swing. Soul and funk delay only sixteenths.
    if (shuffle) {
      const sub = step % 4;
      return (
        beat *
        (Math.floor(step / 4) +
          (sub <= 2 ? (sub * shuffle) / 2 : shuffle + ((sub - 2) * (1 - shuffle)) / 2))
      );
    }
    // A small shared anticipation on the back half of each samba beat.
    // Leave the other bossa grooves straight and the quarter pulses fixed.
    if (bossa && variant === 2 && step % 4 >= 2)
      return (beat * step) / 4 - Math.min(0.014, beat * 0.025);
    return (beat * (Math.floor(step / 2) + (step % 2) * (pattern.swing ?? 0.5))) / 2;
  };
  const seed = (pass * 16 + bar) * 173 + variant * 53 + take * 761;
  const rand = (n) => variation(seed + n);
  // Share a small phrase accent across the band. Preserve the first beat
  // exactly and keep the tighter styles closer to the kick.
  const dynamics =
    (light ? 0.74 : strong ? 1.06 : 0.96) * [1, 0.96, 0.98, 1.01][bar % 4] * phrase.level;
  const velocity = (v) => Math.min(1, v * dynamics);
  const looseness = Math.min(1, beat / 0.5) * (metal ? 0.45 : 1);

  const events = [];
  const strokes = {};
  const drum = (step, name, vel, drag = 0, takes = 0) => {
    let stroke = strokes[name] ?? bar + pass + take;
    strokes[name] = stroke + 1;
    // The kit chooses the physical drum by stroke parity. Rotate the two
    // takes per foot without reversing the lead foot across the bar line.
    if (name === 'kick' && metal && variant === 2) {
      stroke = step + 2 * (bar + pass + take);
      name += 1 + (step % 2);
    } else if (takes) name += 1 + Math.floor(rand(step + 11 * name.length) * takes);
    events.push({
      part: 'drums',
      groove,
      intensity,
      stroke,
      step,
      name,
      offset:
        timing(step) + looseness * (drag + (step ? (rand(step + 49) - 0.5) * 0.005 : 0)),
      vel: velocity(vel * (0.96 + rand(step + 62) * 0.08)),
    });
  };
  playDrums({
    drum,
    groove,
    bar,
    pass,
    take,
    variant,
    intensity,
    kickSteps,
    shuffle,
    phrase,
  });
  const line = bass.filter(
    ([step, , length]) => !light || !step || !(step % 4) || length > 1.1 || metal,
  );
  const pitches = bassLine(line, chord, nextChord, guitar, jazz && variant !== 1);
  let pluck = bar + pass + take;
  const pocket = (soul ? 0.013 : blues ? 0.009 : jazz ? 0.004 : 0.003) * looseness;
  for (const [hit, [step, , length]] of line.entries()) {
    const note = pitches[hit];
    const locked = kickSteps.includes(step);
    const offset =
      timing(step) +
      (locked ? pocket * 0.5 : pocket) +
      looseness * rand(step + 87) * 0.005;
    events.push({
      part: 'bass',
      ...(band.upright && { voice: 'upright' }),
      groove,
      intensity,
      stroke: pluck,
      step,
      note,
      offset,
      duration: Math.min(
        ((length * beat) / 4) * (0.94 + rand(step + 85) * 0.09),
        4 * beat - offset - 0.01,
      ),
      take: 1 + (pluck++ % 2),
      vel: velocity(
        (step === 0 ? 0.97 : (locked ? 0.79 : 0.69) + 0.12 * rand(step + 94)) *
          (jazz || bossa ? 0.84 : blues ? 0.91 : 1),
      ),
    });
  }
  const notes = guitar ? powerChord(chord.tones, groove) : chord.keys;
  // Arpeggios and altered chords can specify more than a power chord. Let
  // the piano play the missing tones on beat one, even in bass practice.
  if (guitar) {
    for (const note of supportingKeys(chord, notes)) {
      events.push({
        part: 'keys',
        groove,
        intensity,
        stroke: bar + pass,
        step: 0,
        note,
        offset: 0.012,
        take: 1,
        duration: beat,
        vel: velocity(0.47),
      });
    }
  }
  // The accompaniment and the upper line share the same clock and touch,
  // but keep independent releases. Do not double a single-note exercise.
  const gestures = [...chords];
  if (figure && notes.length > 1) {
    for (const [i, [step, degree, length]] of figure.entries()) {
      const tone = notes.at(degree) ?? notes[0];
      const note =
        i === figure.length - 1 && nextChord
          ? leadTo(notes, tone, nextChord.keys.at(-1), gestures.at(-1)[3])
          : tone;
      gestures.push([step, length, 'answer', note]);
    }
  }
  for (const [hit, [step, length, technique, melody]] of gestures.entries()) {
    const muted = technique === 'mute';
    // Let connected strings ring into the next pick. Keep the written
    // rests, syncopated stops and short muted notes intact.
    const nextPick = chords[hit + 1]?.[0] ?? 16;
    const connected = guitar && !muted && nextPick - step - length <= 0.8;
    const answer = technique === 'answer';
    const support = technique === 'support' && notes.length > 1;
    if (light && step && !guitar && length < 1.4 && !answer) continue;
    const emphasis = step === 0 || step === 10;
    const vel =
      (emphasis ? 0.72 : 0.59) + rand(step + 133) * 0.08 - (soul || bossa ? 0.1 : 0);
    // The first attack defines the chord. Answer it with a lighter shell
    // or a shifted top voice, leaving space for the bass and the soloist.
    const stroke = hit + bar + pass + take;
    const clean =
      band.clean &&
      (answer ||
        (!technique && step > 0 && length < (soul ? 4.5 : 2.4) && hit % 2 === 1));
    const voice = clean ? 'clean' : band.keyboard;
    let voices;
    if (guitar) voices = guitarStrings(notes, technique);
    else if (answer) voices = [melody];
    else if (support) {
      voices = notes.slice(0, band.clean ? 2 : 1);
      const first = figure[0][1];
      if (!band.clean && voices[0] === notes.at(first)) voices = [notes[1]];
    } else if (technique === 'resolve' || technique === 'open') voices = notes;
    else {
      // Stable first inversion across laps. Lighter answers use the guide
      // tones while the keyboard and the bass carry the chord underneath.
      voices = compingNotes(notes, chord.tones, step, hit, soul || jazz);
      if (clean || (bossa && step)) voices = voices.slice(-2);
    }
    const spread =
      (clean
        ? 0.004
        : bossa
          ? 0.003
          : soul && !uptown
            ? 0.012
            : blues
              ? 0.008
              : metal
                ? 0.003
                : guitar
                  ? 0.0065
                  : 0.005) *
      looseness *
      (0.8 + rand(step + 147) * 0.4);
    // Let the piano's answering line lean behind the walking pulse, then
    // meet the ride on the upbeat. Keep the supporting chords in time.
    const behind =
      jazz && answer
        ? step % 4
          ? 0
          : Math.min(0.024, 0.05 * beat)
        : guitar || clean
          ? 0.004
          : pocket * (1.1 + rand(step + 327) * 0.8);
    voices.forEach((note, i) => {
      // A pianist's fingers don't always land in the same order as a
      // guitar downstroke. Give the inner voices less weight and sustain.
      const top = i === voices.length - 1;
      const order =
        guitar || clean || bossa
          ? step % 4 === 2
            ? voices.length - 1 - i
            : i
          : (stroke % 2 ? voices.length - 1 - i : i) * 0.6 + rand(248 + i + step) * 0.85;
      const offset =
        timing(step) + behind + order * spread + rand(step + 110 + i) * 0.001;
      const string = guitar && guitarString(note, notes[0]);
      // A treble upstroke still has a clear leading string. The octave
      // of a full downstroke sits behind the root and fifth.
      const touch = guitar
        ? muted
          ? 0.88
          : i === 0
            ? 0.94
            : string === 5
              ? 0.77
              : 0.57
        : (top ? 1.05 : i === 0 ? 0.85 : 0.76) * (0.9 + rand(442 + step + i) * 0.2);
      const hold = answer
        ? 1.04
        : support
          ? 1.09
          : clean
            ? 0.75
            : bossa
              ? top
                ? 1.02
                : 0.8
              : guitar
                ? 0.99
                : top
                  ? 1.12
                  : 0.93;
      const strike = velocity(vel * touch * (support ? 0.76 : answer ? 0.92 : 1));
      events.push({
        part: 'keys',
        ...(voice && { voice }),
        groove,
        intensity,
        stroke,
        step,
        note,
        offset,
        take: strike > 0.65 ? 2 : 1,
        duration: Math.min(
          connected
            ? timing(nextPick) - offset - (metal ? 0.009 : 0.005)
            : ((length * beat) / 4) * hold * (0.91 + rand(step + 110 + i) * 0.14),
          4 * beat - offset - 0.01,
        ),
        vel: strike,
        ...(guitar ? { guitar: groove, muted, string } : {}),
      });
    });
  }
  return events.sort((a, b) => a.offset - b.offset);
}

function guitarStrings(notes, technique) {
  if (technique === 'mute') return notes.slice(0, 1);
  if (technique === 'fifth') return notes.slice(0, 2);
  if (technique === 'high') return notes.slice(-2);
  if (technique === 'octave') return [notes[0], notes.at(-1)];
  return notes;
}

function leadTo(notes, tone, target, previous) {
  // Keep the contour of the figure unless a nearby common tone or step
  // lets the answer settle into the top voice of the following chord.
  const score = (n) =>
    Math.abs(n - target) + 0.7 * Math.abs(n - tone) + (n === previous ? 6 : 0);
  return notes.reduce(
    (a, b) => (Math.abs(b - tone) <= 4 && score(b) < score(a) ? b : a),
    tone,
  );
}

function compingNotes(notes, tones, step, stroke, open) {
  if (!step || notes.length < 3) return notes;
  if (step && stroke % 2) {
    // Prefer guide tones (third and seventh) on a syncopated response.
    const guide = notes.filter((n) => n % 12 === tones[1] || n % 12 === tones[3]);
    return guide.length >= 2 ? guide : notes.slice(-2);
  }
  if (
    open &&
    notes.length === 4 &&
    notes[2] >= 60 &&
    notes[3] - notes[0] < 12 &&
    stroke % 3 === 0
  ) {
    return [notes[2] - 12, notes[0], notes[1], notes[3]].sort((a, b) => a - b);
  }
  if (step && stroke % 4 === 2 && notes[0] + 12 > notes.at(-1))
    return [...notes.slice(1), notes[0] + 12];
  return notes;
}
