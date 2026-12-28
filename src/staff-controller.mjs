// SPDX-License-Identifier: MPL-2.0

import { countLabel, positionLabel } from './locales.mjs';
import { copy } from './i18n.mjs';
import { escape } from './board.mjs';
import { spelledMidiName } from './music.mjs';
import {
  practiceStaffPoints,
  screenStaffSize,
  staffLayout,
  staffMarkup,
  staffPitchName,
} from './staff.mjs';
import { staffViewport } from './staff-viewport.mjs';

const samePosition = (a, b) => a?.row === b.row && a.fret === b.fret;

// One column per sounding pitch. A pattern changes how the columns look
// and which fret to prefer, without filtering or moving the notes.
export function enableStaff(onInspect, play) {
  const el = (name) => document.getElementById('staff-' + name);
  const staff = el('notation');
  const viewport = staffViewport(staff, el('earlier'), el('later'), el('visible'));
  const coarse = matchMedia('(pointer: coarse)');
  const positions = new Map();
  const remembered = new Map();
  let state, t, pattern, overview, patternCount, setup;
  let layout,
    nodes = [],
    extra,
    size,
    width;
  let selected = null,
    sounding = null,
    showSignature = false;
  const arpeggio = () => state.scaleData.family === 'arpeggio';
  const member = (point) =>
    !pattern || pattern.points.some((p) => samePosition(p, point));
  const location = (point) =>
    `${positionLabel(state.lang, t, 'string', point.string)} · ${point.fret ? positionLabel(state.lang, t, 'fret', point.fret) : t.staff.open}`;
  const nodeFor = (point) =>
    point && nodes[layout.notes.findIndex((note) => note.midi === point.midi)];

  function preferred(midi) {
    const candidates = positions.get(midi) ?? [];
    const last = remembered.get(midi);
    return (
      candidates.find((p) => samePosition(last, p) && member(p)) ??
      candidates.find(member) ??
      candidates[0]
    );
  }
  function positionAt(node) {
    const note = layout.notes[Number(node.dataset.staffIndex)];
    return selected?.midi === note.midi ? selected : preferred(note.midi);
  }
  function degree(point) {
    if (!point.inScale) return arpeggio() ? t.outsideChord : t.outsideScale;
    if (point.root && !arpeggio()) return t.staff.root + ' (1)';
    return t.degree + ' ' + point.degree;
  }
  function outside(point) {
    if (!point.inScale) return '';
    if (!member(point)) return t.staff.outsidePattern;
    if (point.midi === extra) return t.staff.outsideRange;
    return '';
  }
  function describe(node) {
    const point = positionAt(node);
    const spoken = (name) =>
      name
        .replaceAll('♯', ' ' + t.staff.sharp + ' ')
        .replaceAll('♭', ' ' + t.staff.flat + ' ');
    const written = staffPitchName(point.midi, state);
    const details = [
      /[♯♭]/.test(written) ? t.staff.written + ' ' + spoken(written) : '',
      t.staff.sounds + ' ' + spoken(spelledMidiName(point.midi, state)),
      spoken(degree(point)),
      location(point),
      outside(point),
    ];
    node.setAttribute('aria-description', details.filter(Boolean).join(', '));
  }

  function details() {
    const point = selected;
    const info = el('details');
    info.hidden = !point;
    if (!point) {
      info.replaceChildren();
    } else {
      const extraLabel = outside(point);
      info.innerHTML = `<div class="staff-pitches">
        <span>${escape(t.staff.written)} <strong>${staffPitchName(point.midi, state)}</strong></span>
        <span>${escape(t.staff.sounds)} <strong>${spelledMidiName(point.midi, state)}</strong></span>
        <span>${escape(degree(point))}</span>
      </div><strong>${escape(location(point))}</strong>${extraLabel ? ' · ' + escape(extraLabel) : ''}`;
    }
  }

  function caption() {
    const base = layout.notes.filter((note) => note.midi !== extra);
    const low = base[0],
      high = base.at(-1);
    const count = base.length;
    const scope = pattern
      ? t.pattern + ' ' + pattern.number
      : patternCount
        ? t.staff.allPatterns
        : high.midi - low.midi === 12
          ? t.staff.octave
          : t.staff.available;
    const highlighted = pattern
      ? base.filter((note) => note.inPattern).length + ' / '
      : '';
    el('scope').textContent =
      `${scope} · ${highlighted}${countLabel(state.lang, t, 'noteCount', count)}`;
    el('range').textContent =
      low.name === high.name ? low.name : low.name + ' – ' + high.name;
    el('written').textContent = t.staff.written;
    el('heading').textContent = t[layout.clef.label];
    el('context').textContent =
      document.getElementById('fretboard-heading').textContent +
      ' · ' +
      t[state.instrument];
    const signature = el('signature');
    signature.hidden = !size.compactSignature;
    const signsLabel = el('signs');
    signsLabel.hidden = signature.hidden || !showSignature;
    signature.setAttribute('aria-expanded', String(!signsLabel.hidden));
    if (!signature.hidden) {
      const signs = layout.signature;
      const sharp = signs[0].includes('♯');
      el('accidentals').textContent =
        signs.length === 1
          ? '1 ' + (sharp ? t.staff.sharp : t.staff.flat)
          : (sharp ? t.staff.signatureSharps : t.staff.signatureFlats).replace(
              '{count}',
              signs.length,
            );
      signsLabel.textContent = signs.join(' ');
    }
  }

  function markSounding(midi) {
    sounding = midi;
    for (const node of nodes)
      node.classList.toggle('sounding', Number(node.dataset.staffMidi) === midi);
  }
  function markSelection(reveal = true) {
    const current = nodeFor(selected);
    const entry =
      current ?? nodes.find((n) => n.classList.contains('is-in-pattern')) ?? nodes[0];
    for (const node of nodes) {
      node.setAttribute('tabindex', node === entry ? '0' : '-1');
      node.classList.toggle('is-selected', node === current);
      node.setAttribute('aria-pressed', String(node === current));
    }
    if (current) {
      describe(current);
      if (reveal) viewport.reveal(current);
    }
    details();
  }

  function render({ scroll = staff.scrollLeft, reveal = true } = {}) {
    const focused = staff.contains(document.activeElement);
    extra =
      selected && !overview.some((p) => p.midi === selected.midi)
        ? selected.midi
        : undefined;
    const points = extra === undefined ? overview : [...overview, selected];
    layout = staffLayout({ state, points }, pattern);
    width = staff.clientWidth;
    size = screenStaffSize(layout, width, coarse.matches);
    staff.innerHTML = staffMarkup(layout, state.lang, {
      ...size,
      showSignature,
      labels: state.labels,
      extraMidi: extra,
    });
    nodes = [...staff.querySelectorAll('[data-staff-midi]')];
    nodes.forEach(describe);
    caption();
    viewport.update(nodes, t.staff.visible);
    staff.scrollLeft = scroll;
    markSelection(reveal);
    markSounding(sounding);
    if (focused) staff.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
    viewport.refresh();
  }

  function select(point, { deferRemoval = false, revealFret = true } = {}) {
    if (!point) return;
    const previous = nodeFor(selected);
    selected = point;
    remembered.set(point.midi, point);
    const needsExtra = !nodeFor(point);
    if (needsExtra || (!deferRemoval && extra !== undefined && extra !== point.midi))
      render();
    else {
      if (previous && previous !== nodeFor(point)) describe(previous);
      markSelection();
    }
    onInspect(point, revealFret);
  }
  function inspect(midi, coordinate) {
    if (coordinate) {
      const match = positions.get(midi)?.find((p) => samePosition(coordinate, p));
      select(match, { revealFret: false });
      return;
    }
    select(preferred(midi));
  }

  function setModel(model, patterns, selectedPattern) {
    state = model.state;
    t = copy[state.lang];
    const patternChanged = pattern?.id !== selectedPattern?.id;
    pattern = selectedPattern;
    patternCount = patterns.length;
    const key = [
      state.instrument,
      state.tuning,
      state.tuningData.notes.join(),
      state.frets,
      state.root,
      state.tonic,
      state.scale,
      state.formula,
    ].join('|');
    const reset = setup !== key;
    setup = key;
    overview = practiceStaffPoints(model, patterns);
    positions.clear();
    for (const point of model.points) {
      if (!positions.has(point.midi)) positions.set(point.midi, []);
      positions.get(point.midi).push(point);
    }
    if (reset) {
      remembered.clear();
      showSignature = false;
      selected = null;
    } else if (selected) {
      // A pitch can occur on different strings across two fingerings.
      // Retain the exact fret when compatible, otherwise follow the new shape.
      selected = patternChanged
        ? (preferred(selected.midi) ?? null)
        : (positions.get(selected.midi)?.find((p) => samePosition(selected, p)) ?? null);
    }
    el('keys').textContent = t.staff.keyboard;
    el('earlier').setAttribute('aria-label', t.staff.earlier);
    el('later').setAttribute('aria-label', t.staff.later);
    render({ scroll: reset ? 0 : staff.scrollLeft, reveal: false });
    if (pattern && !selected && (reset || patternChanged)) viewport.revealPattern();
    onInspect(selected);
  }

  el('signature').addEventListener('click', () => {
    showSignature = !showSignature;
    render({ scroll: 0, reveal: false });
  });

  // Keep a temporary note mounted through the pointer's focus event. Rebuild
  // after click or keyboard navigation so a press cannot lose its target.
  staff.addEventListener('focusin', (event) => {
    const node = event.target.closest('[data-staff-index]');
    if (node) select(positionAt(node), { deferRemoval: true });
  });
  staff.addEventListener('click', (event) => {
    const node = event.target.closest('[data-staff-index]');
    if (!node) return;
    const point = positionAt(node);
    node.focus({ preventScroll: true });
    // Most browsers have already selected the position on focus. A
    // pending temporary note must stay mounted until this click arrives.
    if (!samePosition(selected, point) || (extra !== undefined && extra !== point.midi))
      select(point);
    play(point.midi);
  });
  staff.addEventListener('keydown', (event) => {
    const node = event.target.closest('[data-staff-index]');
    if (!node || event.altKey || event.ctrlKey || event.metaKey) return;
    const index = Number(node.dataset.staffIndex);
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!event.repeat) play(positionAt(node).midi);
      return;
    }
    const to = {
      ArrowLeft: index - 1,
      ArrowDown: index - 1,
      ArrowRight: index + 1,
      ArrowUp: index + 1,
      Home: 0,
      End: nodes.length - 1,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (!nodes[to]) return;
    nodes[to].focus({ preventScroll: true });
    if (extra !== undefined && selected?.midi !== extra) render();
  });
  new ResizeObserver(() => {
    if (state && staff.clientWidth !== width) render();
  }).observe(staff);
  coarse.addEventListener('change', () => {
    if (state) render();
  });
  return { setModel, inspect, markSounding };
}
