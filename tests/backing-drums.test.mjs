// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { drumHit, drumSamples, drumSamplesFor } from '../src/backing-drums.mjs';

test('velocity layers select distinct recordings and rotate through real takes', () => {
  for (const [name, velocities] of Object.entries({
    kick1: [0.45, 0.7, 0.95],
    snare1: [0.36, 0.68, 0.88],
    hat2: [0.14, 0.23, 0.32, 0.41],
    ride1: [0.26, 0.4, 0.48],
    rim: [0.4, 0.6],
  })) {
    const used = new Set();
    for (const vel of velocities) {
      const take = (stroke) => drumHit({ name, vel, stroke }).id;
      const ids = new Set([take(0), take(1), take(2)]);
      assert.ok(ids.size >= 2);
      assert.equal(take(ids.size), take(0));
      for (const id of ids) {
        assert.ok(!used.has(id), id);
        assert.ok(drumSamples.includes(id), id);
        used.add(id);
      }
    }
  }
});

test('style changes the strike or tuning without depending on playback history', () => {
  const snare = { name: 'snare2', vel: 0.9, stroke: 1 };
  const rock = drumHit({ ...snare, groove: 'rock' });
  assert.notEqual(rock.id, drumHit({ ...snare, groove: 'funk' }).id);
  assert.deepEqual(rock, drumHit({ ...snare, groove: 'rock' }));
  const kick = { name: 'kick2', vel: 0.5 };
  assert.ok(drumHit({ ...kick, groove: 'swing' }).rate > drumHit(kick).rate);
});

test('rock and metal alternate both recorded kick drums over three velocity layers', () => {
  for (const groove of ['rock', 'metal']) {
    const recordings = new Set();
    for (const vel of [0.45, 0.72, 0.92]) {
      for (let stroke = 0; stroke < 4; stroke++) {
        const { id } = drumHit({ name: 'kick1', stroke, groove, vel });
        const number = Number(id.match(/^drums\/tama-kick(\d+)$/)[1]);
        // Odd-numbered recordings are the right D112, even numbers the left.
        assert.equal(number % 2, 1 - (stroke % 2));
        recordings.add(id);
      }
    }
    assert.equal(recordings.size, 12);
  }
});

test('Tama backbeats and four-bar tom fills alternate without retuning one sample', () => {
  const snare = (vel, stroke) => drumHit({ groove: 'rock', name: 'snare1', vel, stroke });
  const takes = [0.65, 0.82, 0.96].flatMap((vel) =>
    [0, 1, 2].map((stroke) => snare(vel, stroke).id),
  );
  assert.equal(new Set(takes).size, 9);
  for (const name of ['tom1', 'tom2']) {
    const fill = (stroke) => drumHit({ groove: 'metal', name, vel: 0.62, stroke });
    assert.notEqual(fill(3).id, fill(7).id);
  }
});

test('each style loads a single kit including matching cymbal articulations', () => {
  const all = new Set();
  for (const groove of ['rock', 'metal', 'blues', 'swing', 'funk', 'soul', 'bossa']) {
    const heavy = groove === 'rock' || groove === 'metal';
    const ids = drumSamplesFor(groove);
    for (const id of ids) {
      assert.equal(id.startsWith('drums/tama-'), heavy, groove + ' ' + id);
      all.add(id);
    }
    const names = ['loose', 'bell'];
    if (heavy) names.push('china', 'crash', 'hat', 'ride', 'snare', 'tom1', 'tom2');
    if (groove === 'rock') names.push('open');
    for (const name of names) {
      const takes = new Set();
      for (let stroke = 0; stroke < 2; stroke++) {
        const hit = drumHit({ name, groove, vel: 0.39, stroke });
        assert.ok(ids.includes(hit.id), hit.id);
        assert.ok(hit.level > 0 && hit.level <= 1 && Math.abs(hit.pan) <= 1);
        takes.add(hit.id);
      }
      if (name !== 'china') assert.equal(takes.size, 2, name);
    }
  }
  assert.deepEqual(all, new Set(drumSamples));
});

test('every listed hit has a stereo image, headroom and a complete PCM file', () => {
  assert.equal(new Set(drumSamples).size, drumSamples.length);
  for (const id of drumSamples) {
    const hit = drumHit({ name: id.split('/')[1] });
    assert.equal(hit.id, id);
    assert.ok(hit.level > 0 && hit.level <= 1 && Math.abs(hit.pan) <= 1);
    const file = readFileSync(new URL(`../public/sounds/${id}.wav`, import.meta.url));
    assert.equal(file.toString('ascii', 8, 12), 'WAVE', id);
    assert.equal(file.readUInt16LE(20), 1, id);
    assert.equal(file.readUInt16LE(22), 2, id);
    assert.equal(file.readUInt16LE(34), 16, id);
    assert.equal(file.readUInt32LE(40), file.length - 44, id);
    let peak = 0,
      width = 0;
    for (let i = 44; i < file.length; i += 4) {
      const left = file.readInt16LE(i);
      const right = file.readInt16LE(i + 2);
      peak = Math.max(peak, Math.abs(left), Math.abs(right));
      width = Math.max(width, Math.abs(left - right));
    }
    assert.ok(peak > 16000 && peak < 30000 && width > 100, id);
  }
});
