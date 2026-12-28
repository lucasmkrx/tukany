// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { grandHit, grandSamples, grandSamplesFor } from '../src/backing-grand.mjs';

test('a chart needs only the three strikes of each nearby piano key', () => {
  assert.deepEqual(grandSamplesFor(new Set()), []);
  const ids = grandSamplesFor(new Set([59, 60, 61, 62, 63]));
  assert.deepEqual(ids, [
    'grand/60-1',
    'grand/60-2',
    'grand/60-3',
    'grand/63-1',
    'grand/63-2',
    'grand/63-3',
  ]);
  const first = grandHit({ note: 61, vel: 0.445, stroke: 1 });
  const second = grandHit({ note: 61, vel: 0.445, stroke: 2 });
  assert.notEqual(first.id, second.id);
  assert.equal(first.rate, second.rate);
  assert.equal(first.level, second.level);
});

test('all grand piano dynamics preserve pitch within one semitone of a recorded key', () => {
  const used = new Set();
  for (let note = 45; note <= 81; note++) {
    const strikes = [0.31, 0.55, 0.81].map((vel) => grandHit({ note, vel }));
    assert.deepEqual(
      strikes.map((hit) => hit.id),
      grandSamplesFor(new Set([note])),
    );
    for (const { id, rate, level } of strikes) {
      const pitch = Number(id.match(/^grand\/(\d+)-[123]$/)[1]);
      assert.ok(Math.abs(note - pitch) <= 1);
      assert.ok(Math.abs(pitch + 12 * Math.log2(rate) - note) < 1e-9);
      assert.ok(level > 0 && level < 2.1);
      used.add(id);
    }
  }
  assert.deepEqual([...used], grandSamples);
});

test('grand piano attacks retain their stereo image and pitch in mono', async () => {
  for (const id of grandSamples) {
    const wav = await readFile(new URL(`../public/sounds/${id}.wav`, import.meta.url));
    assert.equal(wav.readUInt16LE(22), 2, id);
    assert.equal(wav.readUInt16LE(34), 16, id);
    const rate = wav.readUInt32LE(24);
    const pitch = Number(id.split('/')[1].split('-')[0]);
    const period = Math.round(rate / (440 * 2 ** ((pitch - 69) / 12)));
    const pcm = wav.subarray(wav.indexOf('data') + 8);
    assert.equal(pcm.readInt32LE(pcm.length - 4), 0, id);
    let mid = 0,
      side = 0,
      delayed = 0,
      cross = 0;
    for (let i = Math.round(rate * 0.04); i < rate * 0.18; i++) {
      const l = pcm.readInt16LE(i * 4);
      const r = pcm.readInt16LE(i * 4 + 2);
      const offset = (i + period) * 4;
      const next = pcm.readInt16LE(offset) + pcm.readInt16LE(offset + 2);
      mid += (l + r) ** 2;
      side += (l - r) ** 2;
      delayed += next ** 2;
      cross += (l + r) * next;
    }
    assert.ok(side > mid * 0.01 && side < mid, id);
    assert.ok(cross / Math.sqrt(mid * delayed) > 0.9, id);
  }
});
