// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { selection } from '../src/music.mjs';
import {
  bandSettings,
  bandParams,
  hasBandParams,
  resumesBand,
} from '../src/band-settings.mjs';

const major = selection({ scale: 'major' }).scaleData;
const edited = new URLSearchParams(
  'style=funk&groove=3&bpm=77&intensity=1&progression=3',
);

test('link settings round trip, playback remains idle and volume stays on the device', () => {
  const saved = { ...bandSettings(edited, major), volume: 42, muted: true };
  const home = bandSettings(new URLSearchParams(), major, saved);
  assert.deepEqual(home, saved);
  assert.equal(bandParams(home).toString(), edited.toString());
  const elsewhere = bandSettings(bandParams(home), major);
  assert.equal(elsewhere.volume, 100);
  assert.equal(elsewhere.muted, false);
  assert.deepEqual(elsewhere.choices.funk, home.choices.funk);
  const plain = bandSettings(new URLSearchParams('key=C'), major, saved);
  assert.equal(plain.style, 'rock');
  assert.equal(plain.volume, 42);
  assert.equal(resumesBand(new URLSearchParams('lang=pt'), saved), true);
  assert.equal(resumesBand(new URLSearchParams('key=C'), saved), false);
  // Refreshing the public URL after editing a second groove preserves the
  // first groove's speed and uses only the shared tempo for the active one.
  saved.choices.funk.tempos = [103, 84, 68];
  const restored = bandSettings(edited, major, saved);
  assert.deepEqual(restored.choices.funk.tempos, [103, 84, 77]);
});

test('unsafe or unsupported band choices always have playable fallbacks', () => {
  for (const query of [
    '',
    'key=C&style=__proto__&groove=-1&intensity=4&progression=99&bpm=2200',
  ]) {
    const params = new URLSearchParams(query);
    const saved = {
      choices: { rock: { variant: -1, tempos: [null, 222, -5], take: '2' } },
      style: 'constructor',
      volume: '1',
    };
    const settings = bandSettings(params, major, saved);
    assert.deepEqual(settings, bandSettings(new URLSearchParams(), major));
  }
});

test('retired practice settings leave the saved band unchanged and stay out of new links', () => {
  const oldOptions = { loop: '2-3', countIn: '1', speedup: '5', tones: '1' };
  const query = new URLSearchParams(oldOptions);
  const current = bandSettings(edited, major);
  const saved = { ...current, loop: '2-3', countIn: true, speedup: 5, tones: true };
  assert.equal(hasBandParams(query), false);
  assert.deepEqual(bandSettings(query, major, saved), current);
  assert.equal(bandParams(saved).toString(), edited.toString());
});

test('jam links preserve the selected song progression and keep the local mix private', () => {
  for (const jam of ['one', 'two', 'dominant']) {
    const params = new URLSearchParams('style=blues&progression=2&jam=' + jam);
    const scale = selection({ scale: 'minor-pentatonic' }).scaleData;
    const saved = bandSettings(params, scale);
    assert.equal(saved.choices.blues.jam, jam);
    const home = bandSettings(new URLSearchParams(), scale, saved);
    assert.deepEqual(home, saved);
    const link = bandParams({ ...home, mixes: { bass: { bass: 45 } } });
    assert.equal(
      link.toString(),
      'style=blues&groove=1&bpm=88&intensity=2&progression=2&jam=' + jam,
    );
    assert.deepEqual(bandSettings(link, scale), saved);
    const diagram = bandSettings(new URLSearchParams('key=C'), scale, saved);
    assert.equal(diagram.choices.blues.jam, 'song');
  }
  for (const jam of ['__proto__', 'constructor', 'all', '']) {
    const settings = bandSettings(new URLSearchParams({ jam }), major);
    assert.equal(settings.choices.rock.jam, 'song');
    assert.equal(bandParams(settings).has('jam'), false);
  }
});
