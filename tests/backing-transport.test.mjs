// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import test from 'node:test';
import { selection } from '../src/music.mjs';
import { backingChart } from '../src/backing-chart.mjs';
import { arrange } from '../src/backing-grooves.mjs';
import { backingTransport } from '../src/backing-transport.mjs';

const groove = 'funk';
const { bars } = backingChart(selection({ scale: 'major' }), groove);

function setup(start = 0) {
  const context = { currentTime: 0 };
  const played = [];
  const band = { play: (event, time) => played.push({ event, time }) };
  const clock = backingTransport(context, band, { bars, groove, bpm: 120, start });
  function schedule(time) {
    context.currentTime = time;
    clock.schedule();
    return played.splice(0);
  }
  return { context, clock, schedule };
}

test('irregular timer ticks preserve the selected bar, beat times and next pass', () => {
  const start = bars.length - 1;
  const { context, clock, schedule } = setup(start);
  for (let i = 0; i < 8; i++) {
    const beat = i % 4;
    const pass = Math.floor(i / 4);
    const bar = pass ? 0 : start;
    const time = 0.075 + i / 2;
    const tick = time - (i % 2 ? 0.12 : 0.04);
    const events = schedule(tick);
    assert.deepEqual(schedule(tick), []);
    assert.equal(clock.position(), undefined);
    const expected = arrange({
      chord: bars[bar],
      nextChord: bars[(bar + 1) % bars.length],
      groove,
      bar,
      pass,
      bpm: 120,
    }).filter((event) => Math.floor(event.step / 4) === beat);
    assert.deepEqual(
      events.map((hit) => hit.event),
      expected,
    );
    for (const hit of events) {
      const downbeat = time - beat / 2;
      assert.ok(Math.abs(hit.time - downbeat - hit.event.offset) < 1e-9);
    }
    context.currentTime = time + 0.001;
    const mark = clock.position();
    assert.equal(mark.bar, bar);
    assert.equal(mark.beat, beat);
    assert.ok(Math.abs(mark.time - time) < 1e-9);
    assert.equal(clock.position(), undefined);
  }
});

test('a tempo edit keeps scheduled notes and changes the next beat within the bar', () => {
  const { context, clock, schedule } = setup();
  schedule(0);
  clock.setTempo(60);
  const next = schedule(0.5);
  assert.ok(next.length > 0);
  assert.ok(next.every(({ time }) => time >= 0.56 && time < 1.575));
  assert.deepEqual(schedule(1), []);
  assert.ok(schedule(1.5).length > 0);
  context.currentTime = 1.6;
  // A delayed animation frame skips over the marks that have already played.
  const mark = clock.position();
  assert.equal(mark.beat, 2);
  assert.ok(Math.abs(mark.time - 1.575) < 1e-9);
});

test('progress follows the audible beat and its scheduled tempo, including after a delay', () => {
  const { context, clock, schedule } = setup();
  context.outputLatency = 0.1;
  function progress(time) {
    context.currentTime = time;
    const heard = clock.outputTime();
    clock.position(heard);
    return clock.beatProgress(heard);
  }
  schedule(0);
  assert.equal(progress(0.15), 0);
  clock.setTempo(60);
  assert.ok(Math.abs(progress(0.425) - 0.5) < 1e-9);
  schedule(0.5);
  assert.ok(Math.abs(progress(0.625) - 0.9) < 1e-9);
  assert.ok(Math.abs(progress(0.925) - 0.25) < 1e-9);
  assert.equal(progress(120), 1);
});

test('after a long sleep the next beat resumes without a burst of missed notes', () => {
  const { context, clock, schedule } = setup();
  schedule(0);
  const resumed = schedule(120);
  assert.ok(resumed.length > 0);
  assert.ok(
    resumed.every(({ time, event }) => time > 120 && event.step >= 4 && event.step < 8),
  );
  assert.equal(clock.position().beat, 0);
  context.currentTime += 0.1;
  assert.equal(clock.position().beat, 1);
});

test('the visual beat follows output latency until a hardware timestamp is available', (t) => {
  const { context, clock, schedule } = setup();
  t.mock.method(performance, 'now', () => 5000);
  context.outputLatency = 0.1;
  context.getOutputTimestamp = () => ({ performanceTime: 0, contextTime: 0 });
  schedule(0);
  context.currentTime = 0.15;
  assert.equal(clock.position(), undefined);
  context.currentTime = 0.18;
  assert.equal(clock.position().beat, 0);
  schedule(0.5);
  context.getOutputTimestamp = () => ({ performanceTime: 4990, contextTime: 0.57 });
  assert.equal(clock.position(), undefined); // Never lead the audio clock.
  context.currentTime = 0.6;
  assert.equal(clock.position().beat, 1);
});

test('invalid device timing falls back to the running audio clock without inventing beats', (t) => {
  const { context, clock, schedule } = setup();
  t.mock.method(performance, 'now', () => 5000);
  context.outputLatency = 0.1;
  schedule(0);
  context.getOutputTimestamp = () => ({ performanceTime: 5000, contextTime: 0 });
  context.currentTime = 0.15;
  assert.equal(clock.position(), undefined);
  context.currentTime = 0.2;
  assert.equal(clock.position().beat, 0);
  schedule(0.5);
  context.getOutputTimestamp = () => ({ performanceTime: 80000, contextTime: 0.5 });
  context.currentTime = 0.61;
  assert.equal(clock.position(), undefined);
  context.currentTime = 0.7;
  assert.equal(clock.position().beat, 1);
  for (const invalid of [NaN, Infinity, 1e6, -1]) {
    context.outputLatency = invalid;
    assert.equal(clock.outputTime(), context.currentTime);
    assert.equal(clock.position(), undefined);
  }
});

test('a live groove and dynamics change affects the next beat without restarting the chart', () => {
  const { context, clock, schedule } = setup(2);
  schedule(0);
  clock.setGroove(2, 0);
  const second = schedule(0.52);
  const expected = arrange({
    chord: bars[2],
    nextChord: bars[3],
    groove,
    variant: 2,
    intensity: 0,
    bar: 2,
    pass: 0,
    bpm: 120,
  }).filter((e) => Math.floor(e.step / 4) === 1);
  assert.deepEqual(
    second.map((hit) => hit.event),
    expected,
  );
  context.currentTime = 0.58;
  const { bar, beat } = clock.position();
  assert.deepEqual([bar, beat], [2, 1]);
});

test('offbeat bass notes leave the chart on the same root until the audible bar line', () => {
  const { context, clock, schedule } = setup(1);
  context.outputLatency = 0.04;
  const root = bars[1].tones[0];
  let movingBass = false;
  for (let beat = 0; beat < 4; beat++) {
    const events = schedule(beat / 2);
    context.currentTime = beat / 2 + 0.12;
    assert.equal(bars[clock.position().bar].tones[0], root);
    for (const { time, event } of events) {
      if (event.part !== 'bass' || event.note % 12 === root) continue;
      movingBass = true;
      assert.equal(clock.position(time + 0.001), undefined);
    }
  }
  assert.ok(movingBass);
  schedule(2);
  context.currentTime = 2.114;
  assert.equal(clock.position(), undefined);
  context.currentTime = 2.116;
  assert.equal(bars[clock.position().bar].tones[0], bars[2].tones[0]);
  assert.notEqual(bars[2].tones[0], root);
});

test('each lap advances the arrangement automatically', () => {
  const { context, clock, schedule } = setup();
  const measure = (pass) => {
    const result = [];
    for (let i = 0; i < bars.length * 4; i++) {
      const time = (pass * bars.length * 4 + i) / 2;
      result.push(...schedule(time).map((hit) => hit.event));
      context.currentTime = time + 0.08;
      assert.equal(clock.position().pass, pass);
    }
    return result;
  };
  const first = measure(0);
  const second = measure(1);
  assert.notDeepEqual(first, second);
  assert.notDeepEqual(measure(2), second);
});

test('switching back cancels a queued chart until the downbeat is scheduled', () => {
  const { clock, schedule } = setup(1);
  const next = { ...backingChart(selection({ scale: 'major' }), groove, 2), take: 2 };
  schedule(0);
  clock.queueTake(next);
  assert.deepEqual(clock.cancelTake(), { take: 0, jam: 'song' });
  for (let i = 1; i <= 4; i++) schedule(i / 2);
  assert.equal(clock.position(2.1).bar, 2);
  clock.queueTake(next);
  for (let i = 5; i <= 8; i++) schedule(i / 2);
  assert.deepEqual(clock.cancelTake(), { take: 2, jam: 'song' });
  clock.queueTake({ bars, take: 0 });
  assert.equal(clock.position(4.1).take, 2);
  for (let i = 9; i <= 12; i++) schedule(i / 2);
  assert.equal(clock.position(6.1).take, 0);
});

test('a prepared chart starts on the next downbeat without advancing the visual cue early', () => {
  const { context, clock, schedule } = setup(3);
  const next = backingChart(selection({ scale: 'major' }), groove, 1);
  assert.equal(next.bars.length, 8);
  for (let i = 0; i <= 8; i++) {
    const time = i / 2;
    const played = schedule(time);
    if (i === 1) clock.queueTake({ ...next, take: 1 });
    assert.ok(played.length);
    assert.equal(clock.position(), undefined);
    context.currentTime = time + 0.08;
    const mark = clock.position();
    assert.equal(mark.take, i < 4 ? 0 : 1);
    assert.equal(mark.bar, i < 4 ? 3 : Math.floor(i / 4) - 1);
    assert.equal(mark.beat, i % 4);
    assert.equal(mark.pass, 0);
    assert.ok(Math.abs(mark.time - time - 0.075) < 1e-9);
    if (i % 4 === 0) {
      const down = played.find(
        (hit) => hit.event.part === 'drums' && hit.event.step === 0,
      );
      assert.equal(down.time, mark.time);
      const root = played.find(
        (hit) => hit.event.part === 'bass' && hit.event.step === 0,
      );
      assert.equal(root.event.note % 12, (i < 4 ? bars : next.bars)[mark.bar].tones[0]);
    }
  }
});
