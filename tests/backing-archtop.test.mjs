// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import {
  archtopHit,
  archtopSamples,
  archtopSamplesFor,
} from '../src/backing-archtop.mjs';

test('each archtop chart loads just the two strengths and two takes it can play', () => {
  assert.deepEqual(archtopSamplesFor(new Set()), []);
  assert.equal(archtopSamplesFor(new Set([59, 60, 61])).length, 4);
  const all = new Set();
  for (let note = 45; note <= 78; note++) {
    const used = new Set();
    for (const vel of [0.35, 0.65]) {
      for (const stroke of [0, 1]) {
        const { id, rate, level } = archtopHit({ note, vel, stroke });
        const pitch = Number(id.split('/')[1].split('-')[0]);
        assert.ok(Math.abs(pitch - note) <= 1);
        assert.ok(Math.abs(pitch + 12 * Math.log2(rate) - note) < 1e-9);
        assert.ok(level > 0 && level < 1.6);
        used.add(id);
        all.add(id);
      }
    }
    assert.equal(used.size, 4);
    assert.deepEqual(used, new Set(archtopSamplesFor(new Set([note]))));
  }
  assert.deepEqual(all, new Set(archtopSamples));
  assert.equal(all.size, archtopSamples.length);
});

test('short syncopations get a firmer attack and adjacent notes use different takes', () => {
  const hit = { note: 60, vel: 0.48, stroke: 2, duration: 0.4 };
  assert.match(archtopHit(hit).id, /soft/);
  assert.match(archtopHit({ ...hit, duration: 0.16 }).id, /normal/);
  assert.notEqual(archtopHit(hit).id, archtopHit({ ...hit, note: 61 }).id);
});

test('archtop plucks are tuned, level matched and fade to silence', async () => {
  for (const id of archtopSamples) {
    const wav = await readFile(
      new URL('../public/sounds/' + id + '.wav', import.meta.url),
    );
    assert.equal(wav.readUInt16LE(22), 1, id);
    assert.equal(wav.readUInt16LE(34), 16, id);
    const sr = wav.readUInt32LE(24);
    const pcm = wav.subarray(wav.indexOf('data') + 8);
    assert.equal(pcm.readInt16LE(0), 0, id);
    assert.equal(pcm.readInt16LE(pcm.length - 2), 0, id);
    const sample = (i) => pcm.readInt16LE(i * 2) / 32768;
    let energy = 0;
    for (let i = 0; i < 0.18 * sr; i++) energy += sample(i) ** 2;
    const rms = Math.sqrt(energy / (0.18 * sr));
    assert.ok(rms > 0.21 && rms < 0.29, id);

    // Fit a parabola to the autocorrelation peak around one period, after
    // the pick attack. This resolves tuning more finely than whole samples.
    const pitch = Number(id.split('/')[1].split('-')[0]);
    const period = sr / (440 * 2 ** ((pitch - 69) / 12));
    const lag = Math.round(period);
    function correlation(delay) {
      let sum = 0;
      for (let i = Math.round(0.07 * sr); i < 0.29 * sr; i++)
        sum += sample(i) * sample(i + delay);
      return sum;
    }
    const a = correlation(lag - 1);
    const b = correlation(lag);
    const c = correlation(lag + 1);
    assert.ok(b > 0.9 * correlation(0), id);
    const measured = lag + (a - c) / (2 * (a - 2 * b + c));
    assert.ok(Math.abs(1200 * Math.log2(measured / period)) < 4, id);
  }
});
