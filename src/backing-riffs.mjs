// SPDX-License-Identifier: MPL-2.0

// Each two-bar guitar figure sits over its groove's kick and bass. The reply
// keeps the opening of both bars. From beat three the players answer together.
// Guitar rows are [sixteenth, length, strings], bass rows [sixteenth, tone, length].
// Light leaves selected attacks to the rhythm section, one list per bar.
// prettier-ignore
const riffs = {
  rock: [
    { // Backbeat. Low downstroke, high upstroke, then lean into the next two.
      landing: 8,
      lightRests: [[4,14], [12]],
      chorus: [
        [[0,5.6],[6,1.5,'high'],[8,5.5],[14,1.5,'octave']],
        [[0,1.6],[2,5.5],[8,1.5,'high'],[10,5.5]],
      ],
      guitar: [
        [[0,3.6],[4,1.2,'mute'],[6,1.5,'high'],[8,5.3,'fifth'],[14,1.4,'high']],
        [[0,1.7,'fifth'],[2,5.3],[8,1.6,'high'],[10,5.1,'octave']],
      ],
      reply: [
        { kicks:[8,10], bass:[[8,0,1.6],[10,4,3.5],[14,2,1.6]],
          chords:[[8,1.3,'mute'],[10,3.6,'octave'],[14,1.3,'high']] },
        { kicks:[8,14], bass:[[8,0,3.5],[12,2,1.5],[14,1,1.5]],
          chords:[[8,3.5,'fifth'],[12,1.4,'high'],[14,1.5,'fifth']] },
      ],
    },
    { // Half-time. Let the snare answer the long chord on beat three.
      landing: 10,
      lightRests: [[6,11], [14]],
      chorus: [
        [[0,7.5],[8,3.5,'high'],[12,3.5]],
        [[0,2.5],[3,6.5],[10,3.5],[14,1.4,'octave']],
      ],
      guitar: [
        [[0,5.6],[6,1.5,'high'],[8,3.4,'octave'],[12,3.5,'fifth']],
        [[0,2.4,'fifth'],[3,6.4],[10,5.1,'high']],
      ],
      reply: [
        { kicks:[11,12], bass:[[11,0,0.8],[12,4,3.4]],
          chords:[[8,2.5,'high'],[11,0.7,'mute'],[12,3.4,'octave']] },
        { kicks:[10,14], bass:[[10,2,3.3],[14,0,1.6]],
          chords:[[10,3.4,'high'],[14,1.5,'fifth']] },
      ],
    },
    { // Driving eighths. Two clipped low notes frame the ringing treble pair.
      landing: 12,
      lightRests: [[2,10], [2,10]],
      chorus: [
        [[0,3.5],[4,1.6],[6,1.6,'high'],[8,3.5],[12,1.6],[14,1.6,'high']],
        [[0,1.6],[2,1.4,'mute'],[4,1.6],[6,3.5],[10,1.4,'mute'],[12,3.4]],
      ],
      guitar: [
        [[0,1.7],[2,1.2,'mute'],[4,1.6,'fifth'],[6,1.6,'high'],[8,1.7],[10,1.2,'mute'],[12,3.5,'fifth']],
        [[0,1.7,'fifth'],[2,1.2,'mute'],[4,1.6,'fifth'],[6,3.5,'high'],[10,1.2,'mute'],[12,3.4,'octave']],
      ],
      reply: [
        { kicks:[8,10,14], bass:[[8,0,1.6],[10,2,1.7],[12,4,1.6],[14,2,1.6]],
          chords:[[8,1.5,'fifth'],[10,1.6,'high'],[12,1.6,'octave'],[14,1.6,'high']] },
        { kicks:[8,12,14], bass:[[8,2,1.6],[10,0,1.6],[12,0,1.6],[14,2,1.6]],
          chords:[[10,1.2,'mute'],[12,1.6,'fifth'],[14,1.6,'high']] },
      ],
    },
  ],
  metal: [
    { // Gallop. Mirror the pair of short chugs around the backbeat.
      landing: 12,
      lightRests: [[4,10,11], [10,11]],
      chorus: [
        [[0,1.6],[2,0.7,'mute'],[3,0.7,'mute'],[4,1,'mute'],[6,1.6],[8,1.5,'mute'],[10,0.7,'mute'],[11,0.7,'mute'],[12,3.5]],
        [[0,1.5],[2,3.5,'octave'],[6,3.4],[10,0.7,'mute'],[11,0.7,'mute'],[14,1.5]],
      ],
      guitar: [
        [[0,1.6],[2,0.7,'mute'],[3,0.7,'mute'],[4,1,'mute'],[6,1.6,'fifth'],[8,1.3,'mute'],[10,0.7,'mute'],[11,0.7,'mute'],[12,3.4,'octave']],
        [[0,0.7,'mute'],[1,0.7,'mute'],[2,1.6,'fifth'],[6,3.4,'high'],[10,0.7,'mute'],[11,0.7,'mute'],[14,1.5,'fifth']],
      ],
      reply: [
        { kicks:[8,10,11,14], bass:[[8,0,1.7],[10,0,0.7],[11,0,0.7],[14,2,1.6]],
          chords:[[8,1.6,'octave'],[10,0.7,'mute'],[11,0.7,'mute'],[14,1.5,'high']] },
        { kicks:[10,11,12], bass:[[10,0,0.7],[11,0,0.7],[12,0,3.5]],
          chords:[[10,0.7,'mute'],[11,0.7,'mute'],[12,3.4,'fifth']] },
      ],
    },
    { // Breakdown. The 3+3 accents leave room around the half-time snare.
      landing: 10,
      lightRests: [[9,11], [6,14]],
      chorus: [
        [[0,2.6],[3,1.2,'mute'],[6,2.6],[11,0.7,'mute'],[12,3.5]],
        [[0,0.7,'mute'],[1,4.4],[6,2.6,'high'],[10,3.6],[14,1.2,'mute']],
      ],
      guitar: [
        [[0,1.8],[3,1,'mute'],[6,1.4,'mute'],[11,0.7,'mute'],[12,3.4,'fifth']],
        [[0,0.7,'mute'],[1,2.3,'fifth'],[6,1.4,'mute'],[10,2.7,'octave'],[14,1.1,'mute']],
      ],
      reply: [
        { kicks:[9,12], bass:[[9,0,1.4],[12,2,3.4]],
          chords:[[9,1.2,'mute'],[12,3.4,'high']] },
        { kicks:[10,13], bass:[[10,0,1.8],[13,0,2.5]],
          chords:[[10,1.4,'mute'],[13,2.5,'fifth']] },
      ],
    },
    { // Double kick. Let the feet carry the sixteenths under longer chords.
      landing: 12,
      lightRests: [[6,10,14], [2,10]],
      chorus: [
        [[0,3.5],[4,1.2,'mute'],[6,1.3,'mute'],[8,5.5],[14,1.5,'high']],
        [[0,3.5],[4,1.2,'mute'],[6,3.5],[10,1.2,'mute'],[12,3.5]],
      ],
      guitar: [
        [[0,3.5],[4,1.2,'mute'],[6,1.2,'mute'],[8,3.5,'fifth'],[12,1.2,'mute'],[14,1.2,'mute']],
        [[0,1.6,'fifth'],[2,1.2,'mute'],[4,1.2,'mute'],[6,3.4,'high'],[10,1.2,'mute'],[12,3.5,'octave']],
      ],
      reply: [
        { bass:[[8,0,1.7],[10,0,1.6],[12,2,1.6],[14,4,1.6]],
          chords:[[8,1.2,'mute'],[10,1.2,'mute'],[12,1.6,'high'],[14,1.6,'octave']] },
        { bass:[[8,2,1.6],[10,0,1.6],[12,0,3.5]],
          chords:[[10,1.2,'mute'],[12,3.5,'fifth']] },
      ],
    },
  ],
};

export function riffParts({
  groove,
  bar,
  take = 0,
  variant = 0,
  pattern,
  phrase,
  light,
}) {
  const riff = riffs[groove][variant];
  const row = bar % 2;
  const { response, turnaround, end, lift, cycle, section } = phrase;
  let bass = pattern.bass[row];
  let kicks = pattern.kicks[row];
  // In the refrain, wider strums ring over the same low end.
  let chords = lift && !light ? riff.chorus[row] : riff.guitar[row];
  if (response || turnaround) {
    const reply = riff.reply[row];
    bass = bass.filter(([step]) => step < 8).concat(reply.bass);
    chords = chords.filter(([step]) => step < 8).concat(reply.chords);
    if (reply.kicks) kicks = kicks.filter((step) => step < 8).concat(reply.kicks);
  }

  if (light) chords = chords.filter(([step]) => !riff.lightRests[row].includes(step));

  // Trade registers on each return. Open up the low dyad for the chorus,
  // preserving the picking rhythm and the pockets for the soloist.
  const reprise = (Number(cycle >= 2) + take) % 2 === 1;
  chords = chords.map(([step, duration, strings]) => {
    if (strings === 'fifth' && lift && !light) return [step, duration];
    if (strings === 'high' && reprise) return [step, duration, 'octave'];
    if (strings === 'octave' && reprise) return [step, duration, 'high'];
    return [step, duration, strings];
  });
  if (!light && !end && (turnaround || (section === 1 && row))) {
    // Answer the stand-alone octave with a fifth on the bar before a change.
    // On shorter phrases, climb to the octave instead. Keep the kick pattern.
    const [step, , length] = bass.at(-1);
    const previous = bass.at(-2)[1];
    const target = previous === 4 || (turnaround && previous !== 2) ? 2 : 4;
    bass = [...bass.slice(0, -1), [step, target, length]];
  }
  if (end) {
    // Hold a full chord and the bass root through the drum fill. Each riff
    // lands on one of its own kick accents, including the half-time figures.
    const { landing } = riff;
    chords = chords
      .filter(([step]) => step < landing)
      .concat([[landing, 15.6 - landing]]);
    bass = bass.filter(([step]) => step < landing).concat([[landing, 0, 15.6 - landing]]);
  }
  return { bass, kicks, chords };
}
