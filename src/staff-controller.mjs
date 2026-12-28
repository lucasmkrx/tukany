// SPDX-License-Identifier: MPL-2.0

import { copy } from './i18n.mjs';
import { escape } from './board.mjs';
import { spelledMidiName } from './music.mjs';
import { practiceExercise } from './practice-exercise.mjs';
import {
  borrowedStaffRoot,
  practiceStaffPoints,
  screenStaffSize,
  staffLayout,
  staffMarkup,
  staffPitchName,
} from './staff.mjs';
import { staffViewport } from './staff-viewport.mjs';

const samePosition = (a, b) => a?.row === b.row && a.fret === b.fret;
const emptyView = () => ({ selected: null, scroll: 0, manual: false });

// The exercise follows an ordered sequence of positions, the overview a set of
// distinct pitches. Only the latter can substitute another string for a note.
export function enableStaff(onInspect, play) {
  const el = (name) => document.getElementById('staff-' + name);
  const staff = el('notation');
  const viewport = staffViewport(staff, el('earlier'), el('later'), el('visible'));
  const coarse = matchMedia('(pointer: coarse)');
  const positions = new Map();
  const remembered = new Map();
  let state, t, pattern, exercise, overview, patternCount, setup;
  let views,
    inExercise = false,
    tab = true;
  let layout,
    nodes = [],
    extra,
    size,
    showSignature = false,
    width;
  let chord = null,
    bars = [],
    sounding = null;
  const view = () => (inExercise ? views.exercise : views.overview);
  const arpeggio = () => state.scaleData.family === 'arpeggio';
  const member = (point) =>
    !pattern || pattern.points.some((p) => samePosition(p, point));
  const steps = () => (inExercise ? exercise.points : overview);
  const location = (point) =>
    `${t.string} ${point.string} · ${point.fret ? t.fret + ' ' + point.fret : t.staff.open}`;
  const stepMatches = (note, point) =>
    note.midi === point.midi && (!inExercise || samePosition(note.point, point));
  const nodeFor = (point) =>
    point && nodes[layout.notes.findIndex((note) => stepMatches(note, point))];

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
    if (inExercise) return note.point;
    const current = view().selected;
    return current?.midi === note.midi ? current : preferred(note.midi);
  }
  function degree(point) {
    if (!point.inScale) return arpeggio() ? t.outsideChord : t.outsideScale;
    if (point.root) return (arpeggio() ? t.chordRoot : t.staff.root) + ' (1)';
    return t.degree + ' ' + point.degree;
  }
  function outside(point) {
    if (!point.inScale) return '';
    if (inExercise && !exercise.points.some((p) => samePosition(p, point)))
      return t.staff.outsideExercise;
    if (!member(point)) return t.staff.outsidePattern;
    if (!inExercise && point.midi === extra) return t.staff.outsideOverview;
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
      inExercise && samePosition(exercise.start, point) ? t.staff.start : '',
      /[♯♭]/.test(written) ? t.staff.written + ' ' + spoken(written) : '',
      t.staff.sounds + ' ' + spoken(spelledMidiName(point.midi, state)),
      spoken(degree(point)),
      location(point),
      outside(point),
    ];
    node.setAttribute('aria-description', details.filter(Boolean).join(', '));
  }

  function alternatives(open) {
    const point = view().selected;
    const options = point && !inExercise ? positions.get(point.midi) : null;
    const button = el('alternates');
    button.hidden = !options || options.length < 2;
    const list = el('positions');
    list.hidden = button.hidden || !open;
    button.setAttribute('aria-expanded', String(!list.hidden));
    button.textContent = list.hidden
      ? t.staff.positions + (options ? ` (${options.length - 1})` : '')
      : t.staff.hidePositions;
    list.replaceChildren();
    if (list.hidden) return;
    options.forEach((p, i) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.dataset.position = i;
      option.textContent = [location(p), outside(p)].filter(Boolean).join(' · ');
      const selected = samePosition(point, p);
      option.setAttribute('aria-pressed', String(selected));
      if (selected) option.setAttribute('aria-description', t.staff.selectedPosition);
      list.append(option);
    });
  }
  function details() {
    const point = view().selected;
    const info = el('details');
    if (!point) {
      info.textContent = t.staff[state.instrument + 'Hint'];
    } else {
      const extraLabel = outside(point);
      info.innerHTML = `<div class="staff-pitches">
        <span>${escape(t.staff.written)} <strong>${staffPitchName(point.midi, state)}</strong></span>
        <span>${escape(t.staff.sounds)} <strong>${spelledMidiName(point.midi, state)}</strong></span>
        <span>${escape(degree(point))}</span>
      </div><strong>${escape(location(point))}</strong>${extraLabel ? ' · ' + escape(extraLabel) : ''}`;
    }
    alternatives(false);
  }

  function caption() {
    const base = layout.notes.filter((note) => note.midi !== extra);
    const low = base[0],
      high = base.at(-1);
    const shape = inExercise ? exercise.pattern : pattern;
    let scope;
    if (shape) scope = t.pattern + ' ' + shape.number;
    else if (inExercise)
      scope = exercise.kind === 'roots' ? t.staff.roots : t.staff.oneString;
    else if (patternCount) scope = t.staff.allPatterns;
    else scope = high.midi - low.midi === 12 ? t.staff.octave : t.staff.available;
    el('scope').textContent =
      `${scope} · ${base.length} ${base.length === 1 ? t.singleNote : t.noteCount}`;
    el('range').textContent =
      low.name === high.name ? low.name : low.name + ' – ' + high.name;
    el('written').textContent = t.staff.written;
    el('heading').textContent = t[layout.clef.label];
    el('context').textContent =
      document.getElementById('fretboard-heading').textContent +
      ' · ' +
      t[state.instrument];
    el('tab').hidden = !inExercise;
    el('tab').textContent = tab ? t.staff.hideTab : t.staff.showTab;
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

  function highlightRoot(current, progression) {
    chord = current;
    bars = progression;
    if (!nodes.length) return;
    const root = chord?.tones[0];
    const pitches = new Set(),
      matches = [];
    for (const node of nodes) {
      const pitch = Number(node.dataset.staffMidi) % 12;
      pitches.add(pitch);
      node.classList.toggle('current-note', pitch === root);
      if (pitch === root) matches.push(node);
    }
    // Keep the same space throughout a progression, even on bars with
    // no borrowed pitch. Small screens use the labeled cue above the music.
    const needsCue = chord && bars.some((bar) => !pitches.has(bar.tones[0]));
    const inline = needsCue && size.inlineCue;
    staff.classList.toggle('with-root-cue', Boolean(inline));
    staff.classList.toggle('root-outside-scale', Boolean(chord?.rootOutsideScale));
    const cue = staff.querySelector('.staff-root-cue');
    cue.innerHTML =
      inline && !matches.length ? borrowedStaffRoot(state, chord.notes[0]) : '';
    const label = el('chord');
    label.hidden = !chord;
    label.classList.toggle('outside', Boolean(chord?.rootOutsideScale));
    if (chord) {
      const outsideLabel = arpeggio() ? t.outsideChord : t.outsideScale;
      // Reserve the longer translation even when the current bar has a
      // short label. A line break here would move every note under the hand.
      label.dataset.root = t.chordRoot;
      label.dataset.outside = outsideLabel;
      el('chord-text').textContent =
        `${chord.rootOutsideScale ? outsideLabel : t.chordRoot} · ${chord.notes[0]}`;
    }
    if (!viewport.manual) {
      if (staff.contains(document.activeElement))
        viewport.reveal([document.activeElement]);
      else if (!view().selected) viewport.reveal(matches);
    }
    viewport.refresh();
  }

  function markSounding(midi, point = sounding) {
    sounding = midi === point?.midi ? point : null;
    drawSound();
  }
  function drawSound() {
    const active = nodeFor(sounding);
    for (const node of nodes) node.classList.toggle('sounding', node === active);
  }
  function markSelection(reveal = true) {
    const current = nodeFor(view().selected);
    const entry =
      current ?? nodes.find((n) => !n.classList.contains('is-extra')) ?? nodes[0];
    for (const node of nodes) {
      node.setAttribute('tabindex', node === entry ? '0' : '-1');
      node.classList.toggle('is-selected', node === current);
      node.setAttribute('aria-pressed', String(node === current));
    }
    if (current) {
      describe(current);
      if (reveal) viewport.reveal([current]);
    }
    details();
  }

  function render({ scroll = staff.scrollLeft, reveal = true } = {}) {
    const focused = staff.contains(document.activeElement);
    const selected = view().selected;
    const points = steps();
    extra =
      !inExercise && selected && !points.some((p) => p.midi === selected.midi)
        ? selected.midi
        : undefined;
    layout = staffLayout(
      {
        state,
        points: extra === undefined ? points : [...points, selected],
        keepUnisons: inExercise,
      },
      inExercise ? exercise.pattern : pattern,
    );
    width = staff.clientWidth;
    size = screenStaffSize(layout, width, coarse.matches);
    staff.innerHTML = staffMarkup(layout, state.lang, {
      ...size,
      showSignature,
      labels: el('labels').checked ? state.labels : false,
      tab: inExercise && tab,
      strings: state.strings,
      extraMidi: extra,
      exercise: inExercise,
    });
    nodes = [...staff.querySelectorAll('[data-staff-midi]')];
    nodes.forEach(describe);
    caption();
    viewport.update(nodes, t.staff.visible);
    staff.scrollLeft = scroll;
    highlightRoot(chord, bars);
    markSelection(reveal);
    drawSound();
    if (focused) staff.querySelector('[tabindex="0"]')?.focus({ preventScroll: true });
    viewport.refresh();
  }

  function select(point, { deferRemoval = false, revealFret = true } = {}) {
    if (!point) return;
    const previous = nodeFor(view().selected);
    view().selected = point;
    if (!inExercise) remembered.set(point.midi, point);
    const needsExtra = !inExercise && !nodeFor(point);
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
    if (inExercise) {
      const current = view().selected;
      const step =
        exercise.points.find((p) => p.midi === midi && samePosition(current, p)) ??
        exercise.points.find((p) => p.midi === midi);
      if (step) return select(step);
    }
    select(preferred(midi));
  }

  function setModel(model, patterns, selectedPattern) {
    state = model.state;
    t = copy[state.lang];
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
      pattern?.id,
    ].join('|');
    const reset = setup !== key;
    setup = key;
    overview = practiceStaffPoints(model, pattern ? [pattern] : patterns);
    exercise = practiceExercise(model, patterns, pattern);
    positions.clear();
    for (const point of model.points) {
      if (!positions.has(point.midi)) positions.set(point.midi, []);
      positions.get(point.midi).push(point);
    }
    if (reset) {
      remembered.clear();
      showSignature = false;
      views = {
        overview: emptyView(),
        exercise: { ...emptyView(), selected: exercise.start },
      };
      viewport.manual = false;
    } else {
      for (const item of Object.values(views)) {
        const p = item.selected;
        if (p)
          item.selected = positions.get(p.midi)?.find((q) => samePosition(p, q)) ?? null;
      }
    }
    el('view-label').textContent = t.staff.view;
    el('overview').textContent = t.staff.overview;
    el('exercise').textContent = t.staff.exercise;
    el('labels-text').textContent = t.staff.labels;
    el('keys').textContent = t.staff.keyboard;
    el('earlier').setAttribute('aria-label', t.staff.earlier);
    el('later').setAttribute('aria-label', t.staff.later);
    el('positions').setAttribute('aria-label', t.staff.positions);
    render({ scroll: reset ? 0 : staff.scrollLeft, reveal: !viewport.manual });
    onInspect(view().selected);
  }

  el('view').addEventListener('change', (event) => {
    view().scroll = staff.scrollLeft;
    view().manual = viewport.manual;
    inExercise = event.target.value === 'exercise';
    viewport.manual = view().manual;
    render({ scroll: view().scroll, reveal: !viewport.manual });
    onInspect(view().selected);
  });
  el('tab').addEventListener('click', () => {
    tab = !tab;
    render({ reveal: false });
  });
  el('labels').addEventListener('change', () => render({ reveal: false }));
  el('signature').addEventListener('click', () => {
    showSignature = !showSignature;
    viewport.manual = true;
    render({ scroll: 0, reveal: false });
  });
  el('alternates').addEventListener('click', () => alternatives(el('positions').hidden));
  el('positions').addEventListener('click', (event) => {
    const button = event.target.closest('[data-position]');
    if (!button) return;
    const point = positions.get(view().selected.midi)[Number(button.dataset.position)];
    select(point);
    el('alternates').focus({ preventScroll: true });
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
    if (
      !samePosition(view().selected, point) ||
      (extra !== undefined && extra !== point.midi)
    )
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
    if (extra !== undefined && view().selected?.midi !== extra) render();
  });
  new ResizeObserver(() => {
    if (state && staff.clientWidth !== width) render();
  }).observe(staff);
  coarse.addEventListener('change', () => {
    if (state) render();
  });
  return {
    setModel,
    inspect,
    highlightRoot,
    markSounding,
    get selected() {
      return view().selected;
    },
  };
}
