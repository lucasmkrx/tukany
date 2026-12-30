// SPDX-License-Identifier: MPL-2.0
import { enableSettingsPopover } from './dropdown.mjs';
import { songForm } from './backing-phrases.mjs';

export function backingTimeline(track, select) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const progress = track.querySelector('[role="progressbar"]');
  let chartLength, form, formStart, active, beatInSection;

  function draw(fraction = 0) {
    const ratio = (beatInSection + fraction) / (4 * active.length);
    active.node.style.setProperty('--progress', ratio * 100 + '%');
  }
  return {
    show(bar, pass, beat, length, t) {
      if (chartLength !== length) {
        chartLength = length;
        form = songForm(length);
        progress.setAttribute('aria-valuemax', form.bars * 4);
        track.replaceChildren(
          progress,
          ...form.sections.map((part) => {
            const matches = form.sections.filter((item) => item.section === part.section);
            if (matches.length > 1) part.ordinal = matches.indexOf(part) + 1;
            part.node = document.createElement('button');
            part.node.type = 'button';
            part.node.style.flexGrow = part.length;
            part.node.addEventListener('click', () => {
              const target = formStart + part.start;
              select(target % length, Math.floor(target / length));
            });
            return part.node;
          }),
        );
      }
      // Keep the current arrangement variation when seeking within a repeated form.
      const elapsed = pass * length + bar;
      const position = elapsed % form.bars;
      formStart = elapsed - position;
      for (const part of form.sections) {
        const name = t.backingSections[part.section];
        if (part.node.textContent !== name) {
          part.node.textContent = name;
          if (part.ordinal)
            part.node.setAttribute('aria-label', name + ' ' + part.ordinal);
        }
        const past = position >= part.start + part.length;
        const current = position >= part.start && !past;
        part.node.classList.toggle('past', past);
        if (current && active !== part) {
          active?.node.removeAttribute('aria-current');
          active = part;
          part.node.setAttribute('aria-current', 'step');
        }
      }
      beatInSection = (position - active.start) * 4 + beat;
      const name = active.node.textContent;
      const count = t.backingBar.replace('{n}', position - active.start + 1);
      progress.setAttribute('aria-valuenow', position * 4 + beat);
      progress.setAttribute(
        'aria-valuetext',
        name + ' · ' + count + ' / ' + active.length,
      );
      draw();
      return name;
    },
    advance(fraction) {
      if (!reduced.matches && !document.hidden) draw(fraction);
    },
  };
}

// Create the radios once. Relabeling a style or changing language should
// preserve keyboard focus and any drag in progress.
export function backingSwitch(group, values = [0, 1, 2]) {
  const control = document.createElement('div');
  control.className = 'switch-control';
  control.innerHTML = '<span class="switch-thumb" aria-hidden="true"></span>';
  const positions = new Map();
  for (const value of values) {
    const label = document.createElement('label');
    label.innerHTML =
      '<input type="radio"><span class="switch-option"><span></span></span>';
    const input = label.querySelector('input');
    input.name = group.id;
    input.value = value;
    control.append(label);
    positions.set(value, {
      label,
      input,
      text: label.querySelector('.switch-option > span'),
    });
  }
  group.append(control);
  return {
    label(value, name, hint = '') {
      const { label, input, text } = positions.get(value);
      label.hidden = input.disabled = !name;
      text.textContent = name ?? '';
      input.title = hint;
    },
    select(value) {
      positions.get(value).input.checked = true;
    },
  };
}

export function backingSlider(trigger, range, steps, unit, change) {
  const panel = trigger.popoverTargetElement;
  enableSettingsPopover(trigger, panel);
  const track = panel.querySelector('.backing-steps');
  const min = Number(range.min);
  const span = Number(range.max) - min;
  const percent = (value) => ((value - min) / span) * 100 + '%';
  const ticks = steps.map((value) => {
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.dataset.step = value;
    tick.style.left = percent(value);
    tick.textContent = value;
    tick.setAttribute('aria-label', value + unit);
    tick.addEventListener('click', () => change(value));
    track.append(tick);
    return tick;
  });
  // Catch a drag within about 10px of a mark. WebKit may blur the input
  // mid-drag, and Firefox can send a final input after pointerup.
  const radius = Math.round(span * 0.04);
  let pointer = false;
  range.addEventListener('pointerdown', () => (pointer = true));
  range.addEventListener('keydown', () => (pointer = false));
  range.addEventListener('change', () => (pointer = false));
  range.addEventListener('input', () => {
    const value = range.valueAsNumber;
    const snap = pointer
      ? steps.find((step) => Math.abs(step - value) <= radius)
      : undefined;
    change(snap ?? value);
  });
  return (value, muted = false) => {
    range.value = value;
    range.style.setProperty('--level', percent(value));
    range.setAttribute('aria-valuetext', value + unit);
    range.classList.toggle('muted', muted);
    trigger.querySelector('span').textContent = (muted ? 0 : value) + unit;
    ticks.forEach((tick, i) => tick.classList.toggle('selected', steps[i] === value));
  };
}
