// SPDX-License-Identifier: MPL-2.0

// Keep the complete target and any accidental between the sticky clef and
// the right edge. All distances here are CSS pixels, including on touch devices.
export function staffViewport(staff, earlier, later, visible) {
  const pages = visible.parentElement;
  let base = [];
  let format;
  let first = 0,
    last = 0;
  let manual = false;
  let frame;

  function measurements() {
    const left = staff.querySelector('.staff-clef-column').getBoundingClientRect().right;
    const right = staff.getBoundingClientRect().right;
    return { left, right };
  }

  function refresh() {
    if (!base.length) return;
    pages.hidden = staff.scrollWidth <= staff.clientWidth + 1;
    if (pages.hidden) return;
    const { left, right } = measurements();
    const bounds = base.map((element) => element.getBoundingClientRect());
    // Allow for fractional scroll offsets at the ends of the strip.
    first = bounds.findIndex((rect) => rect.left >= left - 1);
    last = bounds.findLastIndex((rect) => rect.right <= right + 1);
    earlier.disabled = staff.scrollLeft < 1;
    later.disabled = staff.scrollLeft + staff.clientWidth >= staff.scrollWidth - 1;
    const label =
      first < 0 || last < first
        ? ''
        : format
            .replace('{first}', first + 1)
            .replace('{last}', last + 1)
            .replace('{total}', base.length);
    if (visible.textContent !== label) visible.textContent = label;
  }

  function reveal(targets, align) {
    if (!targets.length || staff.scrollWidth <= staff.clientWidth) return;
    const { left, right } = measurements();
    let offset = Infinity;
    for (const target of targets) {
      const rect = target.getBoundingClientRect();
      const start = rect.left - left - 2;
      const end = rect.right - right + 2;
      const move =
        align === 'start'
          ? start
          : align === 'end'
            ? end
            : Math.min(0, start) || Math.max(0, end);
      if (Math.abs(move) < Math.abs(offset)) offset = move;
    }
    if (offset) staff.scrollLeft += offset;
  }

  function pan(forward) {
    manual = true;
    refresh();
    if (pages.hidden) return;
    const before = staff.scrollLeft;
    // Keep one complete note in common with the preceding viewport.
    const anchor = base[forward ? last : first];
    if (anchor) reveal([anchor], forward ? 'start' : 'end');
    if (Math.abs(staff.scrollLeft - before) < 1) {
      // At high zoom there may be only one whole note to anchor to.
      const next = base[forward ? last + 1 : first - 1];
      if (next) reveal([next], forward ? 'start' : 'end');
      else staff.scrollLeft = forward ? staff.scrollWidth : 0;
    }
    refresh();
  }

  earlier.addEventListener('click', () => pan(false));
  later.addEventListener('click', () => pan(true));
  staff.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = undefined;
      refresh();
    });
  });
  staff.addEventListener(
    'wheel',
    (event) => {
      if (event.deltaX || event.shiftKey) manual = true;
    },
    { passive: true },
  );
  staff.addEventListener('pointerdown', () => {
    manual = true;
  });

  return {
    update(elements, template) {
      base = elements.filter((n) => !n.classList.contains('is-extra'));
      format = template;
      refresh();
    },
    reveal,
    refresh,
    set manual(value) {
      manual = value;
    },
    get manual() {
      return manual;
    },
  };
}
