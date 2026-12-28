// SPDX-License-Identifier: MPL-2.0

import { riffParts } from './backing-riffs.mjs';

// Instrument choices drive both the arrangement and its on-demand sample bank.
export const lineup = {
  blues: { keyboard: 'grand', clean: true },
  bossa: { keyboard: 'archtop', upright: true },
  swing: { keyboard: 'grand', upright: true },
  funk: { clean: true },
  soul: { clean: true },
  rock: {},
  metal: {},
};

// Two laps of a short vamp make one eight-bar statement. A twelve-bar
// progression keeps all three lines together, including its last two bars.
// Play verse, refrain, varied verse, varied refrain before returning home.
export function phraseFor(bar, pass, length) {
  const span = Math.max(8, length);
  const elapsed = pass * length + bar;
  const position = elapsed % span;
  const cycle = Math.floor(elapsed / span) % 4;
  const lift = cycle % 2 === 1;
  const turnaround = position >= span - 2;
  const section = turnaround ? 2 : lift ? 3 : position >= 4 ? 1 : 0;
  // Ease back on the last two bars' approach to the quieter verse. A
  // transition never requires swapping the meter, kit or picking pattern.
  const level = lift
    ? turnaround
      ? 1.02 - (position % 2) * 0.04
      : 1.04
    : 0.96 + (0.07 * position) / (span - 1);
  return {
    section,
    start: position === 0,
    end: position === span - 1,
    lift,
    turnaround,
    cycle,
    response: position % 4 >= 2,
    level,
  };
}

// One verse and chorus, including their transitions. The second pair
// varies the parts while following the same timeline.
export function songForm(length) {
  const bars = 2 * Math.max(8, length);
  const sections = [];
  for (let i = 0; i < bars; i++) {
    const { section } = phraseFor(i % length, Math.floor(i / length), length);
    if (section !== sections.at(-1)?.section)
      sections.push({ section, start: i, length: 0 });
    sections.at(-1).length++;
  }
  return { bars, sections };
}

// Each answer is a two-beat figure. Keep the opening of the selected groove
// intact. Quarter-note walking, two-feel and boogie retain their footwork.
// prettier-ignore
const answers = {
  blues: [
    [[8,2,2.4],[10,1,1.1],[12,0,3.6]],
    [[8,2,3.6],[12,1,2.2],[14,0,1.1]],
    [[8,4,2.2],[10,3,1],[12,2,2.2],[14,1,1]],
  ],
  bossa: [
    [[8,2,5],[14,1,1.3]],
    [[8,2,7.5]],
    [[8,2,2.8],[11,4,.9],[12,2,2.6],[15,1,.8]],
  ],
  swing: [
    [[8,1,3.8],[12,2,3.8]],
    [[8,2,5.6],[14,1,1.2]],
    [[8,2,2.3],[10,1,1.1],[12,0,3.7]],
  ],
  funk: [
    [[8,4,1.3],[10,0,2.5],[13,2,.85],[15,1,.7]],
    [[10,2,1.8],[14,0,1]],
    [[8,0,2],[11,4,.8],[13,2,.8],[14,1,1.2]],
  ],
  soul: [
    [[8,4,2.7],[11,3,.9],[12,2,3.2]],
    [[8,2,3.4],[12,1,3.4]],
    [[8,4,1.7],[10,3,1.6],[12,2,1.6],[14,1,1.5]],
  ],
};

// Paired comping rhythms. The second player or upper fingers pick out a
// recurring figure over the sustained chord. Negative indices count down
// from the top of the current voicing. The last note leads to the next bar.
// prettier-ignore
const figures = {
  blues: [
    [[6,-2,1.1],[8,-1,3.7],[12,-2,2.6]],
    [[8,-1,2.2],[10,-2,1.1],[12,-3,3.1]],
    [[6,-3,1.2],[8,-2,2.3],[10,-1,1.1],[12,-2,3.1]],
  ],
  bossa: [
    [[6,-1,2.7],[10,-2,1.7],[12,-1,3]],
    [[8,-2,1.8],[10,-1,2.7],[14,-2,1.4]],
    [[7,-2,1.9],[10,-1,1.8],[13,-2,2.3]],
  ],
  funk: [
    [[7,-2,.9],[10,-1,1.6],[13,-2,1]],
    [[6,-1,1.3],[9,-2,.9],[10,-1,2.1]],
    [[7,-2,.85],[9,-1,.9],[11,-2,1.2],[14,-3,1.2]],
  ],
  soul: [
    [[7,-2,1.5],[9,-1,3.4],[13,-2,2.5]],
    [[6,-1,3.7],[10,-2,1.6],[12,-3,3.6]],
    [[8,-3,1.6],[10,-2,1.6],[12,-1,3.3]],
  ],
  swing: [
    [[6,-2,1.3],[8,-1,2.4],[10,-2,3.7]],
    [[8,-1,2.5],[10,-2,1.1],[12,-3,2.6]],
    [[6,-3,1.1],[8,-2,2.4],[10,-1,1.2],[12,-2,2]],
  ],
};

// Leave a full eighth before a new comping attack. A sixteenth pickup
// in the rhythm part otherwise flams against the replacement chord.
function answerChord(hits, step, duration, technique) {
  return [...hits.filter(([s]) => s <= step - 2), [step, duration, technique]];
}

export function phraseParts(options) {
  const { bar, take, groove, pattern, light, variant, phrase } = options;
  if (groove === 'metal' || groove === 'rock') return riffParts(options);

  const { lift, cycle, response, turnaround, end } = phrase;
  const index = bar % pattern.bass.length;
  let bass = pattern.bass[index];
  const kicks = pattern.kicks[index];
  let chords = pattern.chords[index];
  const line = Math.floor(bar / 4);
  const reprise = cycle >= 2;
  const call = bar % 4 === 0;
  const statement = (take + Number(reprise)) % 3;

  // Change the back half of an answer, never the starting point of a bar.
  // Leave the last bar free for a held chord and the drummer's pickup.
  if (end || (!light && (bar % 4 === 1 ? lift || line > 0 : response && reprise))) {
    const tail = answers[groove][variant];
    bass = [...bass.filter(([s]) => s < tail[0][0]), ...tail];
  }
  // The same idea appears on the second and fourth bars. In the refrain,
  // answer it a bar early. Take two and the reprise develop its direction.
  let figure;
  const answerBar = bar % 4 === (lift ? 2 : 1);
  const reply = bar % 4 === 3 && !end;
  if (end) {
    const held = groove === 'funk' ? 3.7 : groove === 'bossa' ? 4.6 : 6.8;
    chords = answerChord(
      chords,
      groove === 'funk' || groove === 'bossa' ? 10 : 8,
      held,
      'resolve',
    );
  } else if (answerBar || (!light && (reply || turnaround))) {
    const direction =
      (statement + Number(reply || turnaround) + Number(lift && line > 0)) % 3;
    figure = figures[groove][direction];
    if (light || (groove === 'funk' && variant === 1)) figure = figure.slice(-2);
    const start = figure[0][0];
    // Give a pianist room for the right hand or a guitarist room to pick.
    // The held notes underneath are released independently of the melody.
    const support = groove === 'funk' ? 2.5 : groove === 'bossa' ? 3.5 : 6.6;
    chords = answerChord(chords, start, support, 'support');
  } else if (lift || (!call && (line + statement) % 2)) {
    const step = groove === 'funk' && variant !== 1 ? 11 : groove === 'bossa' ? 10 : 8;
    // A longer answer on the strong beat opens up the refrain without
    // changing the bass, bossa clave or walking feel.
    chords = answerChord(chords, step, groove === 'funk' ? 2.4 : 4.7, 'open');
  }
  return { bass, kicks, chords, figure };
}
