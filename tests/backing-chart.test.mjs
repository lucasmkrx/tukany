// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { mod, parseTonic, SCALES, selection } from '../src/music.mjs';
import { backingChart, backingProgressions } from '../src/backing-chart.mjs';

const grooves = ['blues', 'rock', 'metal', 'bossa', 'funk', 'soul', 'swing'];

function labels(scale, groove, root = 0) {
  const { bars } = backingChart(selection({ root, scale }), groove);
  return bars.map((bar) => bar.label).join(' ');
}

test('chords are playable, spelled and in scale across every key, scale and groove', () => {
  for (const { id, intervals, family } of SCALES) {
    // These four lead scales allow the chords of their parent key.
    const lead = [
      'major-pentatonic',
      'minor-pentatonic',
      'major-blues',
      'minor-blues',
    ].includes(id);
    for (let root = 0; root < 12; root++) {
      const state = selection({ root, scale: id });
      for (const groove of grooves) {
        const charts = backingProgressions(state, groove);
        assert.equal(charts.length, family === 'arpeggio' ? 1 : 3, id + ' ' + groove);
        for (const { bars } of charts) {
          assert.ok([4, 8, 12].includes(bars.length));
          assert.equal(bars[0].tones[0], root);
          for (const [i, { tones, keys, notes, label }] of bars.entries()) {
            const context = `${id} ${groove} ${label}`;
            if (groove !== 'metal' && groove !== 'rock')
              assert.ok(Math.abs(keys.at(-1) - bars.at(i - 1).keys.at(-1)) <= 5, context);
            assert.ok(label.startsWith(notes[0]) && label.length <= 7, context);
            assert.deepEqual(
              notes.map((n) => parseTonic(n).pitch),
              tones,
              context,
            );
            assert.ok(keys.length > 0 && keys.length <= 4, context);
            assert.ok(
              keys.every((n) => n >= 45 && n <= 81 && tones.includes(mod(n))),
              context,
            );
            const offsets = tones.map((pc) => mod(pc - root));
            assert.equal(
              bars[i].rootOutsideScale,
              !intervals.includes(offsets[0]),
              context,
            );
            if (!lead)
              assert.ok(
                offsets.every((n) => intervals.includes(n)),
                context,
              );
            if (family === 'arpeggio') assert.deepEqual(offsets, intervals, context);
          }
        }
      }
    }
  }
});

test('the blues groove uses a quick change and a turnaround in major and minor', () => {
  assert.equal(labels('major-blues', 'blues'), 'C7 F7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7');
  assert.equal(
    labels('minor-pentatonic', 'blues', 9),
    'Am7 Dm7 Am7 Am7 Dm7 Dm7 Am7 Am7 Em7 Dm7 Am7 Em7',
  );
  assert.equal(
    labels('harmonic-minor', 'blues', 9),
    'Am Dm7 Am Am Dm7 Dm7 Am Am E7 Dm7 Am E7',
  );
});

test('grooves change the harmony while preserving characteristic modal notes', () => {
  assert.equal(labels('major', 'rock'), 'C5 G5 A5 F5');
  assert.equal(labels('phrygian', 'metal', 4), 'E5 E5 F5 E5');
  assert.equal(labels('major', 'bossa'), 'C6/9 Am7 Dm9 G9 Em7 Am7 Dm9 G9');
  assert.equal(labels('dorian', 'funk'), 'Cm7 Cm7 F9 F9');
  assert.equal(labels('phrygian-dominant', 'swing', 4), 'E7 Fmaj7 Am Fmaj7');
  assert.equal(labels('whole-tone', 'soul'), 'Caug Caug Caug D7♭5');
  assert.equal(
    labels('major-pentatonic', 'soul'),
    'C6/9 Fmaj9 Em7 Am9 Fmaj9 C6/9 Dm9 G9sus',
  );
  assert.equal(labels('harmonic-minor', 'swing'), 'CmΔ7 Dm7♭5 G7♭9 CmΔ7');
  assert.equal(labels('chromatic', 'swing'), 'C6 A7 Dm7 G9 Em7 A7 Dm7 G9');
});

test('altered, suspended and symmetric scales spell distinct tonic colors', () => {
  for (const [scale, label, tones] of [
    ['double-harmonic-mode-5', 'C7♭5', [0, 4, 6, 10]],
    ['double-harmonic-mode-7', 'Csus4', [0, 5]],
    ['iwato', 'C7sus', [0, 5, 10]],
    ['diminished-wh', 'Cdim7', [0, 3, 6, 9]],
    ['diminished-hw', 'C7♭9', [0, 4, 7, 10, 1]],
  ]) {
    const chord = backingChart(selection({ scale }), 'swing').bars[0];
    assert.equal(chord.label, label, scale);
    assert.deepEqual(chord.tones, tones, scale);
  }
});

test('custom ninth chords retain the extension and stay on the written harmony', () => {
  for (const [formula, name] of [
    ['1 2 3 5 7', 'Cmaj9'],
    ['1 2 b3 5 b7', 'Cm9'],
    ['1 2 3 5 b7', 'C9'],
  ]) {
    const state = selection({ scale: 'custom', formula });
    const charts = backingProgressions(state, 'soul');
    assert.equal(charts.length, 1);
    assert.equal(charts[0].bars[0].label, name);
  }
});

test('chord names respect altered tones, enharmonic preferences and unusual tonics', () => {
  const altered = selection({ scale: 'altered' });
  assert.deepEqual(backingChart(altered, 'swing').bars[0].notes, ['C', 'E', 'G♭', 'B♭']);
  const sharp = selection({ scale: 'altered', spelling: 'sharp' });
  assert.deepEqual(backingChart(sharp, 'swing').bars[0].notes, ['C', 'E', 'F♯', 'A♯']);
  const flat = selection({ scale: 'major-blues', root: 3, tonic: 'Fbb' });
  for (const { notes, tones } of backingChart(flat, 'blues').bars) {
    assert.deepEqual(
      notes.map((n) => parseTonic(n).pitch),
      tones,
    );
  }
});

test('custom formulas preserve the selected pitches from a lone note to a full mode', () => {
  for (const formula of [
    '1',
    '1 b2 #4',
    '1 5',
    '1 3 #5',
    '1 b3 4 5 b7',
    '1 2 b3 4 5 6 b7',
  ]) {
    const state = selection({
      scale: 'custom',
      root: 1,
      tonic: 'Db',
      spelling: 'both',
      formula,
    });
    for (const groove of grooves) {
      const { bars } = backingChart(state, groove);
      assert.equal(bars[0].notes[0], 'D♭');
      for (const bar of bars) {
        assert.ok(
          bar.tones.every((pc) => state.scaleData.intervals.includes(mod(pc - 1))),
        );
        assert.ok(bar.keys.every((n) => bar.tones.includes(mod(n))));
      }
      if (formula === '1') assert.deepEqual(bars[0].tones, [1]);
      if (formula === '1 2 b3 4 5 6 b7') {
        assert.deepEqual(
          bars,
          backingChart(selection({ ...state, scale: 'dorian' }), groove).bars,
        );
      }
    }
  }
});

test('custom bebop and chromatic formulas can use a complete parent scale', () => {
  for (const scale of SCALES.filter(
    (s) => s.family === 'bebop' || s.id === 'chromatic',
  )) {
    const custom = selection({ scale: 'custom', formula: scale.formula.join(' ') });
    const named = selection({ scale: scale.id });
    for (const groove of grooves) {
      assert.deepEqual(
        backingProgressions(custom, groove),
        backingProgressions(named, groove),
        scale.id + ' ' + groove,
      );
    }
  }
});

test('the switch offers three distinct previews or a single fixed chord', () => {
  for (const { id } of SCALES) {
    const state = selection({ root: 9, scale: id });
    for (const style of grooves) {
      const charts = backingProgressions(state, style);
      const sequences = charts.map(({ bars }) => bars.map((bar) => bar.label).join(' '));
      assert.equal(new Set(sequences).size, charts.length, id + ' ' + style);
      if (charts.length === 1) {
        assert.equal(new Set(sequences[0].split(' ')).size, 1);
        continue;
      }
      assert.equal(charts.length, 3);
      if (charts[0].bars.length === 12) {
        assert.ok(charts.every((chart) => !chart.preview));
        continue;
      }
      const previews = charts.map(({ preview }) => preview);
      assert.equal(new Set(previews).size, 3, id + ' ' + style);
      for (const { preview, bars } of charts) {
        assert.ok(
          bars
            .map((chord) => chord.notes[0])
            .join('–')
            .includes(preview),
        );
      }
    }
  }
});

test('three progressions for major and minor keep the same tonic', () => {
  for (const groove of grooves) {
    for (const scale of ['major', 'natural-minor', 'minor-blues', 'major-pentatonic']) {
      const state = selection({ root: 9, scale });
      const charts = [0, 1, 2].map((take) => backingChart(state, groove, take).bars);
      assert.equal(
        new Set(charts.map((bars) => bars.map((b) => b.label).join(' '))).size,
        3,
        groove + ' ' + scale,
      );
      assert.ok(
        charts.every(
          (bars) => bars[0].tones[0] === 9 && [4, 8, 12].includes(bars.length),
        ),
      );
      assert.deepEqual(backingChart(state, groove, 3).bars, charts[0]);
    }
  }
});

test('alternate progressions develop short studies into two distinct lines with an in-scale cadence', () => {
  for (const id of [
    'major',
    'natural-minor',
    'harmonic-minor',
    'melodic-minor',
    'dorian',
    'mixolydian',
    'phrygian',
    'lydian',
    'locrian',
    'phrygian-dominant',
  ]) {
    const state = selection({ root: 1, scale: id });
    for (const groove of grooves) {
      for (const take of [1, 2]) {
        const { bars } = backingChart(state, groove, take);
        assert.equal(
          bars.length,
          backingChart(state, groove).bars.length === 12 ? 12 : 8,
        );
        const roots = bars.map((b) => b.tones[0]);
        assert.equal(roots[0], 1);
        if (bars.length === 8)
          assert.notDeepEqual(roots.slice(0, 4), roots.slice(4), id + groove);
        for (const chord of bars)
          assert.ok(
            chord.tones.every((n) => state.scaleData.intervals.includes(mod(n - 1))),
            id + groove,
          );
      }
    }
  }
});

test('piano and acoustic chord inversions carry the top voice through the repeat', () => {
  for (const scale of ['major', 'natural-minor', 'harmonic-minor', 'dorian']) {
    for (const groove of ['soul', 'funk', 'bossa', 'swing', 'blues']) {
      for (const take of [0, 1, 2]) {
        const { bars } = backingChart(selection({ root: 1, scale }), groove, take);
        for (const [i, { keys }] of bars.entries()) {
          const prior = bars.at(i - 1).keys;
          assert.ok(
            Math.abs(prior.at(-1) - keys.at(-1)) <= 5,
            scale + ' ' + groove + ' ' + take + ' ' + i,
          );
        }
      }
    }
  }
});
