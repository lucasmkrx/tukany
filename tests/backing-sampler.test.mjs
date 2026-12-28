// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { bassRelease, pitchedHit, pitchedSamples } from '../src/backing-sampler.mjs';

const pluck = { part: 'bass', note: 33, duration: 0.55, vel: 0.74, take: 1 };

test('each pitched recording repeats near its named pitch after the attack', async () => {
  for (const id of pitchedSamples) {
    if (id.includes('-rel')) continue;
    const wav = await readFile(
      new URL('../public/sounds/' + id + '.wav', import.meta.url),
    );
    assert.equal(wav.readUInt16LE(22), 1, id);
    assert.equal(wav.readUInt16LE(34), 16, id);
    const rate = wav.readUInt32LE(24);
    const midi = Number(id.split('/')[1].split('-')[0]);
    const period = Math.round(rate / (440 * 2 ** ((midi - 69) / 12)));
    const pcm = wav.subarray(wav.indexOf('data') + 8);
    // Skip the pick or hammer transient and stop before staccato damping.
    let xy = 0,
      xx = 0,
      yy = 0;
    for (let i = Math.round(rate * 0.04); i < rate * 0.18; i++) {
      const x = pcm.readInt16LE(i * 2);
      const y = pcm.readInt16LE((i + period) * 2);
      xy += x * y;
      xx += x * x;
      yy += y * y;
    }
    assert.ok(xy / Math.sqrt(xx * yy) > 0.9, id);
  }
});

test('the same Rhodes note has four distinct strikes and fewer layers at the top', () => {
  for (const [note, count] of [
    [60, 4],
    [76, 3],
  ]) {
    const ids = [0.34, 0.46, 0.58, 0.73].map(
      (vel) => pitchedHit({ part: 'keys', note, vel }).id,
    );
    assert.equal(new Set(ids).size, count);
  }
  const event = { part: 'keys', note: 62, vel: 0.52 };
  const a = pitchedHit({ ...event, stroke: 1 });
  const b = pitchedHit({ ...event, stroke: 2 });
  assert.notEqual(a.id, b.id);
  assert.equal(a.rate, b.rate);
});

test('fingerstyle bass alternates takes for three dynamics and a real short pluck', () => {
  const ids = new Set();
  for (const take of [1, 2]) {
    const note = { ...pluck, take };
    for (const vel of [0.58, 0.74, 0.96]) ids.add(pitchedHit({ ...note, vel }).id);
    const short = { ...note, duration: 0.2, groove: 'funk' };
    ids.add(pitchedHit(short).id);
    assert.equal(bassRelease(short), null);
    assert.equal(pitchedHit({ ...short, groove: 'swing' }).id, pitchedHit(note).id);
  }
  assert.equal(ids.size, 8);
  assert.equal(bassRelease({ ...pluck, duration: 0.08 }), null);
  const { level } = bassRelease(pluck);
  assert.ok(level > bassRelease({ ...pluck, duration: 1.5 }).level && level < 0.2);
});

test('every layer maps to the requested pitch and all samples are reachable', () => {
  const ids = new Set();
  for (const [part, first, last] of [
    ['keys', 45, 81],
    ['bass', 28, 53],
  ]) {
    for (let note = first; note <= last; note++) {
      for (const vel of [0.34, 0.46, 0.58, 0.73, 0.94]) {
        for (const take of [1, 2]) {
          const event = { part, note, vel, take, duration: 0.5 };
          const hits = [
            pitchedHit(event),
            pitchedHit({ ...event, duration: 0.2 }),
            bassRelease(event),
          ];
          for (const { id, rate, level } of hits.filter(Boolean)) {
            assert.ok(id.startsWith(part + '/'));
            assert.ok(level > 0 && level < 1.6);
            const original = Number(id.split('/')[1].split('-')[0]);
            assert.ok(Math.abs(original - note) <= 3);
            assert.ok(Math.abs(original + 12 * Math.log2(rate) - note) < 1e-9);
            ids.add(id);
          }
        }
      }
    }
  }
  assert.equal(ids.size, pitchedSamples.length);
  assert.deepEqual(ids, new Set(pitchedSamples));
});
