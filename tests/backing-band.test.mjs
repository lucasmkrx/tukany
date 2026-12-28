// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  chartSamples,
  openingSamples,
  loadBank,
  samples,
  sampleFor,
} from '../src/backing-band.mjs';
import { arrange } from '../src/backing-grooves.mjs';
import { backingChart } from '../src/backing-chart.mjs';
import { guitarHit } from '../src/backing-guitar.mjs';
import { bassRelease } from '../src/backing-sampler.mjs';
import { selection } from '../src/music.mjs';

test('guitars have separate recorded takes within two semitones of each power chord note', () => {
  for (let note = 38; note <= 63; note++) {
    for (const guitar of ['rock', 'metal']) {
      const picks = [1, 2].map((take) => sampleFor({ part: 'keys', note, guitar, take }));
      assert.notEqual(picks[0].id, picks[1].id);
      for (const { id, rate } of picks) {
        assert.ok(samples.includes(id));
        const pitch = Number(id.match(/^guitar\/(\d+)-[12]$/)[1]);
        assert.ok(Math.abs(note - pitch) <= 2);
        assert.ok(Math.abs(pitch + 12 * Math.log2(rate) - note) < 1e-6);
      }
    }
  }
});

test('a style change can add just the missing recordings to the decoded bank', async (t) => {
  const picks = samples.filter((id) => id.startsWith('guitar/'));
  const rest = samples.filter((id) => !id.startsWith('guitar/'));
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url) => {
    requests.push(url.pathname.split('/sounds/')[1].replace('.wav', ''));
    return new Response(new Uint8Array(1));
  });
  const ctx = { decodeAudioData: async (data) => data };
  const bank = await loadBank(ctx, rest);
  assert.deepEqual(new Set(requests), new Set(rest));
  const first = bank.get(rest[0]);
  requests.length = 0;
  assert.equal(await loadBank(ctx, [...samples, ...picks], bank), bank);
  assert.equal(requests.length, picks.length);
  assert.deepEqual(new Set(requests), new Set(picks));
  assert.equal(bank.get(rest[0]), first);
  requests.length = 0;
  await loadBank(ctx, samples, bank);
  assert.equal(requests.length, 0);
});

test('a failed sample fetch can retry without replacing a working bank', async (t) => {
  const id = 'guitar/40-1';
  const bank = new Map([['drums/kick1', 'kick']]);
  let attempt = 0;
  t.mock.method(globalThis, 'fetch', async () =>
    ++attempt === 1 ? new Response(null, { status: 503 }) : new Response('note'),
  );
  const ctx = { decodeAudioData: async () => 'note' };
  await assert.rejects(loadBank(ctx, [id], bank), /Missing sample guitar\/40-1/);
  assert.equal(bank.has(id), false);
  await loadBank(ctx, [id], bank);
  assert.equal(bank.get(id), 'note');
  assert.equal(bank.get('drums/kick1'), 'kick');
});

test('the chart download covers every variation, including alternate takes and releases', () => {
  for (const groove of ['blues', 'rock', 'metal', 'bossa', 'funk', 'soul', 'swing']) {
    for (const [root, scale] of [
      [9, 'minor-blues'],
      [1, 'major'],
      [2, 'altered'],
      [6, 'locrian'],
      [0, 'bebop-major'],
      [5, 'double-harmonic-mode-7'],
    ]) {
      const { bars } = backingChart(selection({ root, scale }), groove);
      const ids = new Set(chartSamples(bars, groove));
      const has = (id) => assert.ok(ids.has(id), groove + ' ' + scale + ' ' + id);
      for (const id of ids) assert.ok(samples.includes(id), id);
      const guitar = groove === 'rock' || groove === 'metal';
      if (guitar) {
        has('guitar/' + groove + '-left');
        has('guitar/' + groove + '-right');
      } else assert.ok(![...ids].some((id) => id.startsWith('guitar/')));
      if (guitar && scale === 'minor-blues')
        assert.ok(![...ids].some((id) => id.startsWith('keys/')));
      for (const variant of [0, 1, 2])
        for (const intensity of [0, 1, 2]) {
          for (let pass = 0; pass < 4; pass++) {
            const bpm = [40, 90, 148, 220][pass];
            for (const [bar, chord] of bars.entries()) {
              const events = arrange({
                chord,
                nextChord: bars[(bar + 1) % bars.length],
                length: bars.length,
                groove,
                variant,
                intensity,
                pass,
                bar,
                bpm,
              });
              for (const event of events) {
                has(sampleFor(event).id);
                const off = bassRelease(event);
                if (off) has(off.id);
                if (event.guitar) {
                  for (const take of [1, 2]) {
                    has(guitarHit({ ...event, take }).id);
                    has(guitarHit({ ...event, take }, true).id);
                  }
                }
              }
            }
          }
        }
    }
  }
});

test('overlapping chart changes share decodes without waiting for unrelated samples', async (t) => {
  const requests = [];
  const { promise, resolve } = Promise.withResolvers();
  t.mock.method(globalThis, 'fetch', async (url) => {
    const id = url.pathname.split('/sounds/')[1].replace('.wav', '');
    requests.push(id);
    if (id === 'guitar/rock-left') await promise;
    return new Response(id);
  });
  const ctx = { decodeAudioData: async (data) => data };
  const bank = new Map(),
    loads = new Map();
  const first = loadBank(ctx, ['guitar/rock-left', 'drums/kick1'], bank, loads);
  await loadBank(ctx, ['drums/kick1', 'keys/59-1'], bank, loads);
  assert.equal(bank.size, 2);
  resolve();
  await first;
  assert.equal(requests.length, 3);
  assert.equal(bank.size, 3);
  assert.equal(loads.size, 0);
});

test('the opening download includes both sides of a chart wrap and defers other takes', () => {
  for (const groove of ['blues', 'rock', 'metal', 'bossa', 'funk', 'soul', 'swing']) {
    const { bars } = backingChart(
      selection({ scale: 'minor-blues', root: 9 }),
      groove,
      1,
    );
    const ids = chartSamples(bars, groove);
    const start = bars.length - 1;
    const settings = {
      groove,
      bars,
      start,
      pass: 0,
      take: 1,
      bpm: 102,
      variant: 2,
      intensity: 2,
    };
    const initial = new Set(openingSamples(ids, settings));
    assert.ok(initial.size < ids.length);
    for (const id of initial) assert.ok(ids.includes(id), id);
    for (const [bar, pass] of [
      [start, 0],
      [0, 1],
    ]) {
      const events = arrange({
        ...settings,
        chord: bars[bar],
        nextChord: bars[(bar + 1) % bars.length],
        bar,
        pass,
        length: bars.length,
      });
      for (const event of events) {
        const { id } = sampleFor(event);
        assert.ok(initial.has(id), id);
        const release = bassRelease(event);
        if (release) assert.ok(initial.has(release.id));
      }
    }
  }
});

test('acoustic bass and clean guitar preserve the note pitch at each playing strength', () => {
  for (const [voice, part, first, last] of [
    ['clean', 'keys', 48, 72],
    ['upright', 'bass', 28, 51],
  ]) {
    for (let note = first; note <= last; note++) {
      const attacks = new Set();
      for (const vel of [0.35, 0.61, 0.9]) {
        for (const take of [1, 2]) {
          const event = { voice, part, note, take, stroke: take - 1, vel, duration: 0.7 };
          const { id, rate, level } = sampleFor(event);
          assert.ok(samples.includes(id), id);
          assert.ok(level > 0 && level < 2);
          const pitch = Number(id.split('/')[1].split('-')[0]);
          assert.ok(Math.abs(pitch + 12 * Math.log2(rate) - note) < 1e-6);
          assert.equal(bassRelease(event), null);
          attacks.add(id);
        }
      }
      assert.ok(attacks.size >= (voice === 'upright' ? 6 : 2));
    }
  }
});
