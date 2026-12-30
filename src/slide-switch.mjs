// SPDX-License-Identifier: MPL-2.0

// Keep the native radios for keyboard input. A horizontal drag previews the
// destination, and releasing commits it through the same radio change handler.
export function enableSlideSwitch(group) {
  const control = group.querySelector('.switch-control');
  let gesture;

  function positionAt(x) {
    const { left, width } = control.getBoundingClientRect();
    const count = gesture.radios.length;
    const index = Math.floor(((x - left) / width) * count);
    return Math.max(0, Math.min(count - 1, index));
  }

  function clear(event) {
    if (gesture?.id !== event.pointerId) return;
    gesture = undefined;
    delete control.dataset.preview;
    delete control.dataset.previewHint;
    if (control.hasPointerCapture(event.pointerId))
      control.releasePointerCapture(event.pointerId);
  }

  function move(event) {
    if (gesture?.id !== event.pointerId || gesture.scrolling) return;
    if (control.dataset.preview === undefined) {
      const dx = Math.abs(event.clientX - gesture.x);
      const dy = Math.abs(event.clientY - gesture.y);
      if (Math.max(dx, dy) < 5) return;
      if (dy > dx) {
        gesture.scrolling = true;
        return;
      }
    }
    const index = positionAt(event.clientX);
    if (control.dataset.preview === String(index)) return;
    control.dataset.preview = String(index);
    control.dataset.previewHint = gesture.radios[index].title;
  }

  control.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || gesture) return;
    gesture = {
      // Harmony can gain a fourth position when the style or scale changes.
      radios: control.querySelectorAll('input[type="radio"]:enabled'),
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scrolling: false,
    };
    control.setPointerCapture(event.pointerId);
  });
  control.addEventListener('pointermove', move);
  control.addEventListener('pointerup', (event) => {
    if (gesture?.id !== event.pointerId) return;
    move(event);
    const select = !gesture.scrolling && event.button === 0;
    const radio = gesture.radios[positionAt(event.clientX)];
    clear(event);
    if (select && radio && !radio.disabled) {
      radio.focus({ preventScroll: true });
      radio.click();
    }
  });
  control.addEventListener('pointercancel', clear);
  control.addEventListener('lostpointercapture', clear);
}
