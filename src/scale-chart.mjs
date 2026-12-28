// SPDX-License-Identifier: MPL-2.0

import { SCALES, spellScale } from './music.mjs';
import { practiceParams } from './practice-link.mjs';

// Every chart lives one level below its explorer. The path sets the language,
// and the explicit key makes practice independent of a visitor's saved setup.
export function diagramLink(setup) {
  return `../?${practiceParams(setup)}#fretboard`;
}

export function scaleRow(scale, root = 0) {
  return {
    notes: spellScale({ scale, root }).join(' '),
    guitar: diagramLink({ scale, root }),
    bass: diagramLink({ scale, root, instrument: 'bass' }),
  };
}

function enableTransposition() {
  const picker = document.getElementById('chart-root');
  let displayedRoot = 0;
  function transpose() {
    const root = Number(picker.value);
    if (root === displayedRoot) return;
    for (const { id } of SCALES) {
      const row = document.getElementById(id);
      const data = scaleRow(id, root);
      row.querySelector('.chart-notes').textContent = data.notes;
      for (const link of row.querySelectorAll('[data-instrument]'))
        link.href = data[link.dataset.instrument];
    }
    displayedRoot = root;
  }
  picker.addEventListener('change', transpose);
  // Reconcile form values restored by browser history with the static C chart.
  window.addEventListener('pageshow', transpose);
  picker.disabled = false;
}

if (typeof document !== 'undefined') enableTransposition();
