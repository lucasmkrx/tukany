// SPDX-License-Identifier: MPL-2.0

import { singleStringPractice } from './guide-layout.mjs';

// Keep the exact string and fret for each step of the printed practice chart.
// Equal pitches on different strings occupy separate columns in the TAB.
export function practiceExercise(model, patterns, selectedPattern) {
  const pattern = selectedPattern ?? patterns[0];
  if (pattern) {
    const start = pattern.points.find((point) => point.root);
    // A blues shape can omit a passing tone in this particular octave.
    const points = pattern.points.filter(
      ({ midi }) => midi >= start.midi && midi <= start.midi + 12,
    );
    return { kind: 'pattern', pattern, start, points };
  }

  const points = singleStringPractice(model);
  const start = points[0];
  const kind = start.row === points.at(-1).row ? 'string' : 'roots';
  return { kind, pattern, start, points };
}
