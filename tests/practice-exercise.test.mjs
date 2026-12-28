// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { boardModel } from '../src/music.mjs';
import { practicePatterns } from '../src/patterns.mjs';
import { practiceExercise } from '../src/practice-exercise.mjs';
import { staffLayout } from '../src/staff.mjs';

function plan(input, id) {
  const model = boardModel(input);
  const { patterns } = practicePatterns(model.state);
  const selected = patterns.find((pattern) => pattern.id === id);
  const exercise = practiceExercise(model, patterns, selected);
  assert.equal(exercise.start, exercise.points[0]);
  return exercise;
}

const coordinates = ({ string, fret, midi }) => [string, fret, midi];

test('the C major chart begins on the first pattern root and keeps its exact fingering for either hand', () => {
  for (const hand of ['right', 'left']) {
    const exercise = plan({ hand });
    assert.equal(exercise.kind, 'pattern');
    assert.equal(exercise.pattern.id, 'caged-major-1');
    assert.deepEqual(exercise.points.map(coordinates), [
      [6, 8, 48],
      [6, 10, 50],
      [5, 7, 52],
      [5, 8, 53],
      [5, 10, 55],
      [4, 7, 57],
      [4, 9, 59],
      [4, 10, 60],
    ]);
  }
});

test('selecting a bass route can change every position while preserving the pitches', () => {
  const input = { instrument: 'bass' };
  const first = plan(input);
  const second = plan(input, 'octave-2');
  assert.deepEqual(coordinates(first.start), [4, 8, 36]);
  assert.deepEqual(coordinates(second.start), [3, 3, 36]);
  assert.deepEqual(
    first.points.map(({ midi }) => midi),
    second.points.map(({ midi }) => midi),
  );
  assert.ok(first.points.every(({ string }, i) => string !== second.points[i].string));
});

test('A minor blues Pattern 3 omits the passing tone missing in the starting octave', () => {
  const exercise = plan({ root: 9, scale: 'minor-blues' }, 'blues-3');
  assert.equal(exercise.pattern.id, 'blues-3');
  assert.deepEqual(exercise.points.map(coordinates), [
    [5, 12, 57],
    [4, 10, 60],
    [4, 12, 62],
    [3, 9, 64],
    [3, 12, 67],
    [2, 10, 69],
  ]);
});

test('Drop D harmonic minor uses open string 6 and excludes notes outside the scale', () => {
  const exercise = plan({
    tuning: 'guitar-drop-d',
    root: 2,
    scale: 'harmonic-minor',
    allNotes: true,
  });
  assert.equal(exercise.kind, 'string');
  assert.equal(exercise.pattern, undefined);
  assert.ok(exercise.points.every(({ string }) => string === 6));
  assert.deepEqual(
    exercise.points.map(({ fret }) => fret),
    [0, 2, 3, 5, 7, 8, 11, 12],
  );
});

test('the roots exercise keeps a separate step and TAB column for each unison', () => {
  for (const hand of ['right', 'left']) {
    const model = boardModel({
      hand,
      tuning: 'custom',
      customTuning: 'C2 C#2 D2 C3 C#3 D3',
      frets: 20,
      root: 11,
    });
    const { kind, points } = practiceExercise(
      model,
      practicePatterns(model.state).patterns,
    );
    assert.equal(kind, 'roots');
    assert.deepEqual(points.map(coordinates), [
      [6, 11, 47],
      [5, 10, 47],
      [4, 9, 47],
      [3, 11, 59],
      [2, 10, 59],
      [1, 9, 59],
    ]);
    const { notes } = staffLayout({ state: model.state, points, keepUnisons: true });
    assert.deepEqual(
      notes.map(({ name }) => name),
      ['B3', 'B3', 'B3', 'B4', 'B4', 'B4'],
    );
    assert.ok(notes.every(({ x }, i) => !i || x > notes[i - 1].x));
  }
});
