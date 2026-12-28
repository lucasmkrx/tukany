// SPDX-License-Identifier: MPL-2.0

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  backingPreset,
  initialBackingStyle,
  recommendedScales,
} from '../src/backing-styles.mjs';
import { initialScaleFamily } from '../src/scale-picker.mjs';
import { parseFormula, SCALES } from '../src/music.mjs';

test('each catalog entry and its equivalent custom formula open on the same style', () => {
  const styles = ['blues', 'bossa', 'funk', 'metal', 'rock', 'soul', 'swing'];
  for (const scale of SCALES) {
    const style = initialBackingStyle(scale);
    assert.ok(styles.includes(style), scale.id);
    const custom = parseFormula(scale.formula.join(' '));
    assert.equal(initialBackingStyle(custom), style, scale.id);
    for (const genre of styles) {
      const preset = backingPreset(genre, scale);
      assert.deepEqual(preset, backingPreset(genre, custom), scale.id);
      assert.equal(preset.tempos.length, 3);
      assert.ok(
        preset.tempos.every((bpm) => Number.isInteger(bpm) && bpm >= 40 && bpm <= 220),
      );
      assert.equal(preset.intensity, scale.family === 'arpeggio' ? 0 : 1);
      assert.equal(preset.take, 0);
      assert.ok(preset.tempos[preset.variant]);
    }
  }
});

test('presets make room for chord studies and select an idiomatic groove for bebop', () => {
  const preset = (id) =>
    backingPreset(
      'swing',
      SCALES.find((s) => s.id === id),
    );
  const bebop = preset('bebop-dorian');
  assert.equal(bebop.variant, 2);
  assert.equal(bebop.tempos[bebop.variant], 160);
  bebop.tempos[2] = 99;
  assert.equal(preset('major').tempos[2], 176);
  assert.equal(preset('bebop-major').tempos[2], 160);
  assert.equal(preset('whole-tone').variant, 1);
  assert.equal(preset('minor-7').variant, 1);
  assert.equal(backingPreset('rock', parseFormula('1 5')).intensity, 0);
});

test('styles follow the characteristic notes of scales and arpeggios', () => {
  const preferred = {
    blues: [
      'major-pentatonic',
      'minor-pentatonic',
      'minor-blues',
      'major-blues',
      'dominant-7',
    ],
    funk: ['dorian', 'minor-7'],
    rock: ['major', 'natural-minor', 'sus4'],
    metal: ['phrygian', 'phrygian-dominant', 'harmonic-minor'],
    bossa: ['lydian', 'major-7'],
    swing: ['bebop-dominant', 'altered', 'half-diminished', 'diminished-7'],
  };
  for (const [style, ids] of Object.entries(preferred)) {
    for (const id of ids) {
      const scale = SCALES.find((s) => s.id === id);
      assert.equal(initialBackingStyle(scale), style, id);
    }
  }
});

test('enharmonic spellings, extended chords and sparse custom vamps get a starting style', () => {
  const style = (formula) => initialBackingStyle(parseFormula(formula));
  assert.equal(style('1 #2 4 ♯4 5 b7'), style('1 ♭3 4 ♭5 5 ♭7'));
  assert.equal(style('1 2 b3 5 b7'), 'funk');
  assert.equal(style('1 2 3 5 7'), 'bossa');
  assert.equal(style('1 b2 5'), 'metal');
  assert.equal(style('1 5'), 'rock');
  assert.equal(style('1'), 'rock');
});

test('each style suggests distinct named scales across families, including common choices', () => {
  const characteristic = {
    blues: 'minor-blues',
    bossa: 'major',
    funk: 'dorian',
    swing: 'bebop-dominant',
    metal: 'phrygian',
    rock: 'minor-pentatonic',
    soul: 'major-pentatonic',
  };
  for (const [style, id] of Object.entries(characteristic)) {
    const picks = recommendedScales(style);
    assert.equal(new Set(picks).size, 6, style);
    assert.ok(
      picks.every((scale) => SCALES.includes(scale)),
      style,
    );
    assert.ok(
      picks.some((scale) => scale.id === id),
      style,
    );
    assert.ok(
      picks.some((scale) => initialScaleFamily(scale.id) === 'common'),
      style,
    );
    assert.ok(new Set(picks.map((scale) => scale.family)).size > 1, style);
  }
});
