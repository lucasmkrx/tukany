// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createGuitar,
  guitarHit,
  guitarPitches,
  guitarSamples,
} from '../src/backing-guitar.mjs';

test('alternate guitar attacks preserve pitch and limit sample transposition', () => {
  const takes = new Set();
  for (let note = 38; note <= 63; note++) {
    for (const take of [1, 2]) {
      for (const alternate of [false, true]) {
        const { id, rate } = guitarHit({ note, take }, alternate);
        const pitch = Number(id.match(/^guitar\/(\d+)-[12]$/)[1]);
        assert.ok(guitarPitches.includes(pitch));
        assert.ok(Math.abs(note - pitch) <= (alternate ? 3 : 2));
        assert.ok(Math.abs(pitch + 12 * Math.log2(rate) - note) < 1e-6);
        if (note === 40) takes.add(id);
      }
    }
  }
  assert.equal(takes.size, 4);
});

test('each guitar speaker filter is a distinct short mono measurement', async () => {
  const responses = [];
  for (const genre of ['rock', 'metal']) {
    for (const side of ['left', 'right']) {
      const url = new URL(
        '../public/sounds/guitar/' + genre + '-' + side + '.wav',
        import.meta.url,
      );
      const wav = await readFile(url);
      assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
      assert.equal(wav.readUInt16LE(22), 1);
      assert.equal(wav.readUInt32LE(24), 48000);
      assert.equal(wav.readUInt16LE(34), 16);
      const data = wav.subarray(wav.indexOf('data') + 8);
      assert.ok(data.length > 1024 && data.length <= 9600);
      assert.ok(data.some((n) => n !== 0));
      assert.ok(!responses.some((other) => other.equals(data)));
      responses.push(data);
    }
  }
});

test('picked fifths and octaves retain their wound-string timbre in overlapping registers', () => {
  const ids = new Set();
  for (const string of [4, 5, 6]) {
    const [lo, hi] = string === 6 ? [38, 51] : string === 5 ? [45, 58] : [50, 63];
    for (let note = lo; note <= hi; note++)
      for (const muted of string === 6 ? [false, true] : [false])
        for (const take of [1, 2])
          for (const alternate of [true, false]) {
            const { id, rate } = guitarHit({ note, string, take, muted }, alternate);
            assert.ok(guitarSamples.includes(id), id);
            assert.equal(id.startsWith('guitar/mute-'), muted);
            assert.equal(id.startsWith('guitar/a-'), string === 5);
            assert.ok(Math.abs(12 * Math.log2(rate)) <= (alternate ? 3.001 : 2.001), id);
            ids.add(id);
          }
  }
  assert.deepEqual(ids, new Set(guitarSamples));
});

test('each strum uses independent performances and recorded mutes change with the stroke', () => {
  const node = () => ({
    frequency: {},
    gain: {},
    pan: {},
    Q: {},
    connect: (target) => target,
  });
  const ctx = {
    sampleRate: 48000,
    createBiquadFilter: node,
    createConvolver: node,
    createWaveShaper: node,
    createGain: node,
    createStereoPanner: node,
  };
  const bank = new Map(guitarSamples.map((id) => [id, { id }]));
  const play = createGuitar(ctx, bank, node(), true);
  function strike(muted, stroke) {
    const voices = [];
    play(
      { note: 40, string: 6, step: 0, muted },
      1,
      stroke,
      (buffer, rate, target, start, level) => {
        voices.push({ id: buffer.id, rate, target, start, level });
      },
    );
    assert.equal(voices.length, 2);
    assert.notEqual(voices[0].target, voices[1].target);
    assert.notEqual(voices[0].start, voices[1].start);
    assert.ok(voices.every((v) => v.start >= 1 && v.start < 1.015 && v.level > 0));
    assert.ok(voices[0].id.endsWith('-1') && voices[1].id.endsWith('-2'));
    assert.ok(voices.every((v) => v.id.includes('mute-') === muted));
    return voices.map((v) => v.id);
  }
  const held = strike(false, 1);
  const down = strike(true, 2),
    up = strike(true, 3);
  assert.equal(new Set([...held, ...down, ...up]).size, 6);
});
