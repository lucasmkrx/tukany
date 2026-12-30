// SPDX-License-Identifier: MPL-2.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { levels } from '../src/backing-band.mjs';
import { instrumentMix, mixLevels } from '../src/backing-mix.mjs';

test('the default guitar mix preserves the band and bass practice leaves out the bass', () => {
  assert.deepEqual(mixLevels(instrumentMix('guitar'), levels), levels);
  assert.deepEqual(mixLevels(instrumentMix('bass'), levels), { ...levels, bass: 0 });
});

test('saved part levels are validated independently and never boost the original mix', () => {
  const mix = instrumentMix('bass', { drums: 25, bass: 50, keys: 0, extra: 100 });
  assert.deepEqual(mix, { drums: 25, bass: 50, keys: 0 });
  assert.deepEqual(mixLevels(mix, levels), {
    drums: levels.drums / 4,
    bass: levels.bass / 2,
    keys: 0,
  });
  for (const value of [null, '50', true, -1, 101, 22.5, Infinity, NaN]) {
    const saved = { drums: value, bass: value, keys: 30 };
    assert.deepEqual(instrumentMix('bass', saved), { drums: 100, bass: 0, keys: 30 });
    assert.equal(instrumentMix('guitar', saved).bass, 100);
  }
});
