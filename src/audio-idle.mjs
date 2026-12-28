// SPDX-License-Identifier: MPL-2.0

// Keep the band and fretboard independent. Each can release the audio device
// between plays without losing its decoded buffers or stopping the other.
const idle = new WeakMap();

export function resumeAudio(context) {
  clearTimeout(idle.get(context));
  idle.delete(context);
  // Call directly from the gesture, even if a suspension is still in flight.
  return context.resume();
}

export function suspendWhenIdle(context) {
  if (!context || idle.has(context)) return;
  // Allow the stop fades and the band's delayed disconnect to finish.
  const timer = setTimeout(async () => {
    idle.set(context, null);
    try {
      await context.suspend();
      // A new gesture may have arrived while the device was suspending.
      if (!idle.has(context) && context.state === 'suspended') await context.resume();
    } catch {
      // The document may already be inactive during pagehide.
    }
  }, 150);
  idle.set(context, timer);
}
