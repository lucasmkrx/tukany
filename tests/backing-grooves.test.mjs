// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { phraseFor, songForm } from '../src/backing-phrases.mjs';
import { arrange } from '../src/backing-grooves.mjs';
import { backingChart } from '../src/backing-chart.mjs';
import { selection } from '../src/music.mjs';
import { samples, sampleFor } from '../src/backing-band.mjs';

const grooves = ['blues', 'rock', 'metal', 'bossa', 'funk', 'soul', 'swing'];
const seventh = { tones: [0, 3, 7, 10], keys: [55, 58, 60, 63] };
test('only the final walking pickup can leave the chord to approach the next root', () => {
  const state = selection({ scale: 'bebop-major' });
  const { bars } = backingChart(state, 'swing');
  const passing = [];
  for (const variant of [0, 1, 2]) {
    for (const [bar, chord] of bars.entries()) {
      const nextChord = bars[(bar + 1) % bars.length];
      const line = arrange({
        chord,
        nextChord,
        groove: 'swing',
        bar,
        pass: 0,
        length: bars.length,
        bpm: 160,
        variant,
      }).filter((e) => e.part === 'bass');
      for (const event of line) {
        const tone = event.note % 12;
        if (chord.tones.includes(tone)) continue;
        assert.notEqual(variant, 1);
        assert.equal(event, line.at(-1));
        assert.ok(event.step >= 12);
        assert.ok(state.scaleData.intervals.includes(tone));
        const distance = Math.abs(tone - nextChord.tones[0]);
        assert.ok([1, 2, 10, 11].includes(distance));
        passing.push(tone);
      }
    }
  }
  assert.ok(passing.includes(8)); // A flat approaches G in the C bebop major scale.
});

test('distorted rhythm parts leave the suspended fourth to the keyboard when the scale has no fifth', () => {
  const chord = backingChart(selection({ scale: 'double-harmonic-mode-7' }), 'metal')
    .bars[0];
  const parts = performance('metal', 0, 0, chord).filter((e) => e.part === 'keys');
  assert.ok(parts.some((e) => e.guitar));
  assert.ok(parts.some((e) => !e.guitar && e.note % 12 === 5));
  assert.ok(parts.every((e) => chord.tones.includes(e.note % 12)));
});
function performance(groove, bar = 0, pass = 0, chord = seventh, bpm = 100) {
  return arrange({ chord, groove, bar, pass, bpm });
}

function checkBar(events, chord, bpm) {
  assert.deepEqual(
    new Set(events.map((e) => e.part)),
    new Set(['drums', 'bass', 'keys']),
  );
  assert.equal(events[0].offset, 0);
  let previous = 0;
  for (const event of events) {
    assert.ok(event.offset >= previous && event.offset < 240 / bpm);
    previous = event.offset;
    assert.ok(event.vel > 0 && event.vel <= 1);
    if (event.part !== 'drums') {
      assert.ok(Number.isInteger(event.note) && chord.tones.includes(event.note % 12));
      assert.ok(event.duration > 0 && event.offset + event.duration <= 240 / bpm);
    }
    if (!event.guitar) {
      const { id, rate } = sampleFor(event);
      assert.ok(samples.includes(id), id);
      assert.ok(rate > 0 && Number.isFinite(rate));
    }
  }
}

test('every part stays within its bar and harmony, including custom single-note vamps', () => {
  const chords = [
    { tones: [8], keys: [56] },
    { tones: [4, 11], keys: [52, 59, 64] },
    { tones: [7, 10, 1], keys: [55, 58, 61] },
    seventh,
    { tones: [5, 9, 0, 3, 7], keys: [55, 57, 63, 65] },
    { tones: [2, 5, 9, 0, 4, 7], keys: [50, 53, 57, 60, 64, 67] },
  ];
  for (const groove of grooves) {
    for (const chord of chords) {
      for (const bpm of [50, 96, 220]) {
        for (let bar = 0; bar < 12; bar++) {
          const events = performance(groove, bar, bar % 2, chord, bpm);
          checkBar(events, chord, bpm);
        }
      }
    }
  }
});

test('the seven arrangements have distinct rhythms and repeatable variations', () => {
  const patterns = new Set();
  for (const groove of grooves) {
    const events = performance(groove);
    assert.deepEqual(events, performance(groove));
    assert.notDeepEqual(events, performance(groove, 0, 1));
    patterns.add(events.map((e) => e.part + '@' + e.step).join(' '));
  }
  assert.equal(patterns.size, grooves.length);
});

test('each style has three distinct rhythms for the same chord', () => {
  for (const groove of grooves) {
    const options = { chord: seventh, groove, bar: 0, pass: 0, bpm: 100 };
    assert.deepEqual(
      arrange({ ...options, variant: 0, intensity: 1 }),
      performance(groove),
    );
    const rhythms = [0, 1, 2].map((variant) =>
      arrange({ ...options, variant })
        .filter((event) => event.part === 'bass')
        .map((event) => event.step)
        .join(),
    );
    assert.equal(new Set(rhythms).size, 3, groove);
  }
});

test('light and strong settings change dynamics and density without moving the downbeat', () => {
  for (const groove of grooves) {
    for (const variant of [0, 1, 2]) {
      const levels = [0, 1, 2].map((intensity) => {
        const events = arrange({
          chord: seventh,
          groove,
          variant,
          intensity,
          bpm: 96,
          bar: 0,
          pass: 0,
        });
        assert.equal(events[0].offset, 0);
        const root = events.find((e) => e.part === 'bass' && e.step === 0);
        assert.equal(root.note % 12, 0);
        return { hits: events.length, velocity: root.vel };
      });
      for (const key of ['hits', 'velocity']) {
        const [light, normal, strong] = levels.map((level) => level[key]);
        assert.ok(light < normal && normal < strong, `${groove} ${variant} ${key}`);
      }
    }
  }
});

test('Light gives every rock and metal riff more space without losing the downbeat or final chord', () => {
  for (const groove of ['rock', 'metal']) {
    for (const variant of [0, 1, 2]) {
      const counts = [0, 0];
      const length = 4;
      for (let i = 0; i < 32; i++) {
        const bar = i % length;
        const pass = Math.floor(i / length);
        const attacks = [0, 1].map((intensity) => {
          const events = grooveBar(groove, variant, 120, bar, {
            pass,
            length,
            intensity,
          });
          const guitar = events.filter((event) => event.guitar);
          const steps = new Set(guitar.map((event) => event.step));
          assert.ok(steps.has(0));
          counts[intensity] += steps.size;
          return guitar;
        });
        if (phraseFor(bar, pass, length).end) {
          const [light, steady] = attacks;
          const landing = steady.at(-1).step;
          const held = light.filter((event) => event.step === landing);
          assert.equal(held.length, 3);
          assert.ok(held.every((event) => event.offset + event.duration > 1.9));
        }
      }
      assert.ok(counts[0] < counts[1], groove + ' ' + variant);
    }
  }
});

test('all rhythm and intensity combinations respect the bar, pitch and sample limits', () => {
  const options = [0, 1, 2].flatMap((variant) =>
    [0, 1, 2].map((intensity) => ({ variant, intensity })),
  );
  for (const groove of grooves) {
    for (const settings of options) {
      for (const bpm of [50, 220]) {
        for (let bar = 0; bar < 8; bar++) {
          const chord = bar < 4 ? seventh : { tones: [1], keys: [61] };
          const events = arrange({ chord, groove, ...settings, bpm, bar, pass: bar % 2 });
          checkBar(events, chord, bpm);
        }
      }
    }
  }
});

test('blues shuffles the upbeat, bossa alternates cross-stick bars, swing walks on quarter notes', () => {
  const upbeat = (groove) =>
    performance(groove).find((e) => e.step === 2 && e.part === 'drums').offset;
  assert.ok(Math.abs(upbeat('blues') - 0.4) < 0.007);
  assert.ok(Math.abs(upbeat('bossa') - 0.3) < 0.007);
  const sticks = (bar) =>
    performance('bossa', bar)
      .filter((e) => e.name === 'rim')
      .map((e) => e.step);
  assert.deepEqual(sticks(0), [0, 6, 12]);
  assert.deepEqual(sticks(1), [4, 10]);
  assert.deepEqual(
    performance('swing')
      .filter((e) => e.part === 'bass')
      .map((e) => e.step),
    [0, 4, 8, 12],
  );
});

function grooveBar(groove, variant, bpm, bar = 0, extra) {
  return arrange({
    groove,
    variant,
    bpm,
    bar,
    pass: 0,
    length: 8,
    chord: seventh,
    ...extra,
  });
}

test('slow blues stays in 12/8 while the jazz ride relaxes at fast tempos', () => {
  for (const bpm of [40, 96, 132, 180, 220]) {
    const beat = 60 / bpm;
    const hats = grooveBar('blues', 1, bpm).filter((e) => e.name?.startsWith('hat'));
    assert.equal(hats.length, 12);
    hats.forEach((e, i) => assert.ok(Math.abs(e.offset - (i * beat) / 3) < 0.006));
    const jazz = grooveBar('swing', 0, bpm);
    const ride = jazz.filter((e) => e.name?.startsWith('ride'));
    const short =
      ride.find((e) => e.step === 8).offset - ride.find((e) => e.step === 6).offset;
    if (bpm >= 180) assert.ok(Math.abs(short - 0.1) < 0.006);
    else assert.ok(short / beat < 1 / 3);
    const kicks = jazz.filter((e) => e.name?.startsWith('kick'));
    assert.deepEqual(
      kicks.map((e) => e.step),
      [0, 4, 8, 12],
    );
    assert.ok(kicks.every((e) => e.vel < ride.find((r) => r.step === e.step).vel));
  }
});

test('jazz piano answers sit behind the beat and rejoin the ride on the upbeat', () => {
  for (const bpm of [96, 180, 220]) {
    const events = grooveBar('swing', 0, bpm, 1);
    const keys = events.filter((e) => e.part === 'keys');
    const offbeat = events.find((e) => e.name?.startsWith('ride') && e.step === 6);
    const beat = 60 / bpm;
    const melody = keys.find((e) => e.step === 8);
    const reply = keys.find((e) => e.step === 10);
    assert.ok(melody.offset - 2 * beat > 0.01 && melody.offset - 2 * beat < 0.031);
    assert.ok(Math.abs(reply.offset - offbeat.offset - beat) < 0.009);
  }
});

test('samba leans into the second beat and leaves room for the hi-hat pedal', () => {
  const bpm = 144;
  const beat = 60 / bpm;
  for (const variant of [0, 1, 2]) {
    const events = grooveBar('bossa', variant, bpm);
    const kick = (step) =>
      events.find((e) => e.name?.startsWith('kick') && e.step === step);
    const hat = (step) =>
      events.find((e) => e.name?.startsWith('hat') && e.step === step);
    const pedals = events.filter((e) => e.name === 'pedal');
    assert.deepEqual(
      pedals.map((e) => e.step),
      [4, 12],
    );
    assert.ok(pedals.every((e) => !hat(e.step)));
    if (variant === 2) {
      assert.ok(kick(4).vel > kick(0).vel && kick(12).vel > kick(8).vel);
      assert.ok(kick(3).offset < beat * 0.74);
      assert.ok(hat(2).offset < beat * 0.49);
      assert.ok(Math.abs(kick(4).offset - beat) < 0.003);
    } else assert.ok(Math.abs(hat(2).offset - beat / 2) < 0.006);
  }
});

test('funk and soul ghost notes fill gaps around the kick across every form', () => {
  for (const groove of ['funk', 'soul'])
    for (const variant of [0, 1, 2])
      for (let pass = 0; pass < 4; pass++)
        for (let bar = 0; bar < 8; bar++) {
          const drums = grooveBar(groove, variant, 105, bar, { pass, intensity: 2 });
          const hits = drums.filter((e) => /^(ghost|kick)/.test(e.name));
          assert.equal(new Set(hits.map((e) => e.step)).size, hits.length);
        }
});

test('rock signals the fill with a loose hat, and metal alternates physical drums across bar lines', () => {
  for (const variant of [0, 1, 2]) {
    const rock = grooveBar('rock', variant, 120, 6);
    assert.ok(rock.some((e) => e.step === 14 && e.name === 'loose'));
  }
  for (let bar = 0; bar < 8; bar++) {
    const metal = grooveBar('metal', 2, 164, bar, { pass: 1, take: 1 });
    const kicks = metal.filter((e) => e.name?.startsWith('kick'));
    for (const hit of kicks) {
      const take = Number(sampleFor(hit).id.match(/tama-kick(\d+)$/)[1]);
      assert.equal(take % 2, 1 - (hit.step % 2));
    }
    const levels = kicks.map((e) => e.vel);
    assert.ok(Math.min(...levels) / Math.max(...levels) > 0.78);
  }
});

test('rock and metal strum root, fifth, octave and use a single string for muted gallops', () => {
  for (const groove of ['rock', 'metal']) {
    const chord = performance(groove).filter((e) => e.guitar === groove && e.step === 0);
    const notes = chord.map((e) => e.note).sort((a, b) => a - b);
    assert.deepEqual(
      notes.map((n) => n - notes[0]),
      [0, 7, 12],
    );
    assert.ok(chord[2].offset > chord[0].offset);
  }
  const muted = performance('metal').filter((e) => e.muted);
  assert.ok(muted.length >= 4);
  assert.ok(muted.every((e) => e.note % 12 === 0 && e.duration < 0.2));
});

test('the harmony still spells out an arpeggio when the bassist is muted', () => {
  for (const groove of ['rock', 'metal']) {
    for (const chord of [seventh, { tones: [0, 3, 6], keys: [54, 60, 63] }]) {
      const downbeat = performance(groove, 0, 0, chord).filter(
        (event) => event.part === 'keys' && event.step === 0,
      );
      assert.deepEqual(
        new Set(downbeat.map((event) => event.note % 12)),
        new Set(chord.tones),
      );
    }
  }
});

test('sample URLs preserve the module revision and resolve to packaged PCM files', async (t) => {
  const { loadBank } = await import('../src/backing-band.mjs?v=probe');
  const root = new URL('../sounds/', import.meta.url);
  t.mock.method(globalThis, 'fetch', async (url) => {
    assert.equal(url.search, '?v=probe');
    assert.ok(url.pathname.startsWith(root.pathname));
    const file = new URL(
      '../public/sounds/' + url.pathname.slice(root.pathname.length),
      import.meta.url,
    );
    const wav = await readFile(file);
    assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
    assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
    return new Response(wav);
  });
  const bank = await loadBank({ decodeAudioData: async (data) => data.byteLength });
  assert.equal(bank.size, samples.length);
  assert.ok(samples.every((id) => bank.get(id) > 44));
});

test('a piano answer uses guide tones and varies the balance of the fingers', () => {
  const keys = performance('funk').filter((e) => e.part === 'keys');
  const opening = keys.filter((e) => e.step === 0);
  assert.deepEqual(new Set(opening.map((e) => e.note)), new Set(seventh.keys));
  const answer = keys.filter((e) => e.step === 7);
  assert.deepEqual(new Set(answer.map((e) => e.note % 12)), new Set([3, 10]));
  assert.ok(new Set(opening.map((e) => e.vel)).size > 2);
  assert.ok(new Set(opening.map((e) => e.duration)).size > 1);
});

test('repeated drum strokes rotate independently and across passes', () => {
  const hats = (pass) =>
    performance('funk', 0, pass).filter((e) => e.name?.startsWith('hat'));
  const hits = hats(0);
  assert.ok(hits.length >= 8);
  assert.deepEqual(
    hits.map((e) => e.stroke),
    hits.map((_, i) => i),
  );
  assert.equal(hats(1)[0].stroke, 1);
  assert.notEqual(sampleFor(hits[0]).id, sampleFor(hats(1)[0]).id);
});

test('all grooves vary the written parts across passes at fixed tempo and intensity', () => {
  for (const groove of grooves)
    for (const variant of [0, 1, 2]) {
      const phrases = [];
      for (let pass = 0; pass < 8; pass++) {
        const phrase = [];
        for (let bar = 0; bar < 4; bar++) {
          const events = arrange({
            chord: seventh,
            pass,
            bar,
            groove,
            variant,
            bpm: 120,
            intensity: 1,
          });
          checkBar(events, seventh, 120);
          // Ignore the timing offsets, velocity, pick and sample selection.
          phrase.push(
            events.map((e) => [e.step, e.note ?? e.name.replace(/\d+$/, ''), e.voice]),
          );
        }
        phrases.push(JSON.stringify(phrase));
      }
      assert.ok(new Set(phrases).size >= 5, groove + ' ' + variant);
    }
});

test('the band plays a connected verse and refrain with a two-bar turnaround on full chart boundaries', () => {
  for (const length of [4, 8, 12]) {
    const span = Math.max(8, length);
    for (let i = 0; i < 4 * span; i++) {
      const phrase = phraseFor(i % length, Math.floor(i / length), length);
      const position = i % span;
      assert.equal(phrase.start, position === 0);
      assert.equal(phrase.end, position === span - 1);
      assert.equal(phrase.turnaround, position >= span - 2);
      assert.equal(phrase.lift, Math.floor(i / span) % 2 === 1);
      if (i) {
        const before = phraseFor((i - 1) % length, Math.floor((i - 1) / length), length);
        assert.ok(Math.abs(before.level - phrase.level) < 0.06);
      }
    }
  }
});

test('the progress bar follows the performed sections across short charts and reprises', () => {
  for (const length of [4, 8, 12]) {
    const { bars, sections } = songForm(length);
    assert.equal(bars, length === 12 ? 24 : 16);
    assert.deepEqual(
      sections.map((part) => part.section),
      [0, 1, 2, 3, 2],
    );
    for (let i = 0; i < bars * 2; i++) {
      const position = i % bars;
      const current = sections.filter(
        (p) => p.start <= position && position < p.start + p.length,
      );
      assert.equal(current.length, 1);
      assert.equal(
        current[0].section,
        phraseFor(i % length, Math.floor(i / length), length).section,
      );
    }
  }
});

test('the pulse survives every turnaround, including walking, clave and half-time', () => {
  for (const groove of grooves)
    for (const variant of [0, 1, 2]) {
      const length = groove === 'blues' ? 12 : 4;
      for (let i = 0; i < 4 * Math.max(8, length); i++) {
        const bar = i % length,
          pass = Math.floor(i / length);
        const phrase = phraseFor(bar, pass, length);
        const events = arrange({
          chord: seventh,
          nextChord: seventh,
          bar,
          pass,
          groove,
          variant,
          bpm: 112,
          length,
        });
        const part = (name) => events.filter((e) => e.part === name);
        const steps = (name) =>
          part('drums')
            .filter((e) => e.name.startsWith(name))
            .map((e) => e.step);
        if (groove === 'swing') {
          if (!variant)
            assert.deepEqual(
              part('bass').map((e) => e.step),
              [0, 4, 8, 12],
            );
          assert.deepEqual(steps('pedal'), [4, 12]);
        } else if (groove === 'bossa') {
          if (variant !== 2)
            assert.deepEqual(steps('rim'), bar % 2 ? [4, 10] : [0, 6, 12]);
        } else {
          const backbeat = steps(
            groove === 'soul' && variant !== 2 ? 'rim' : 'snare',
          ).filter((s) => s % 4 === 0);
          const half = variant === 1 && ['rock', 'metal', 'soul'].includes(groove);
          assert.deepEqual(backbeat, half ? [8] : [4, 12]);
        }
        if (!phrase.end) assert.equal(steps('tom').length, 0);
        if (phrase.end) {
          const sustains = part('keys').some(
            (e) => e.duration + e.offset >= (3 * 60) / 112,
          );
          assert.ok(sustains, groove + ' ' + variant);
        }
        const fingers = part('keys').map((e) => [e.voice, e.step, e.note].join('/'));
        assert.equal(new Set(fingers).size, fingers.length, groove + ' ' + variant);
      }
    }
});

test('rock and metal pickups connect to a low next root without a drop of more than an octave', () => {
  for (const groove of ['rock', 'metal'])
    for (const variant of [0, 1, 2]) {
      for (let bar = 0; bar < 8; bar++) {
        const events = arrange({
          groove,
          variant,
          bar,
          pass: 0,
          bpm: 112,
          length: 8,
          chord: { tones: [1, 8], keys: [49, 56, 61] },
          nextChord: { tones: [4, 11], keys: [52, 59, 64] },
        });
        const line = events.filter((e) => e.part === 'bass');
        assert.ok(line.at(-1).note - 28 <= 12);
        assert.equal(line[0].note, 37);
      }
    }
});

test('connected power chords ring until the next stroke while muted strokes still have space', () => {
  for (const groove of ['rock', 'metal']) {
    const events = performance(groove).filter((e) => e.guitar);
    const chord = events.filter((e) => !e.step);
    assert.deepEqual(
      chord.map((e) => e.string),
      [6, 5, 4],
    );
    assert.ok(chord[0].vel > chord[1].vel && chord[1].vel > chord[2].vel);
    const next = events.find((e) => e.step);
    const gap = next.offset - Math.max(...chord.map((e) => e.offset + e.duration));
    assert.ok(gap > 0 && gap < 0.022);
    const mute = events.find((e) => e.muted);
    assert.equal(mute.string, 6);
    assert.ok(mute.duration < chord[0].duration);
  }
});
