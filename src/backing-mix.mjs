// SPDX-License-Identifier: MPL-2.0

// Guitarists can play with a bass line. Bassists start with room for their own.
export function instrumentMix(instrument, saved) {
  const mix = { drums: 100, bass: instrument === 'bass' ? 0 : 100, keys: 100 };
  for (const part of Object.keys(mix)) {
    const value = saved?.[part];
    if (Number.isInteger(value) && value >= 0 && value <= 100) mix[part] = value;
  }
  return mix;
}

// A full slider preserves the band's original balance and headroom. All
// chordal instruments, including the rock and metal amps, share the keys bus.
export function mixLevels(mix, levels) {
  return {
    drums: (mix.drums * levels.drums) / 100,
    bass: (mix.bass * levels.bass) / 100,
    keys: (mix.keys * levels.keys) / 100,
  };
}

export function enableBackingMix(panel, saved, change) {
  const mixes = {
    guitar: instrumentMix('guitar', saved?.guitar),
    bass: instrumentMix('bass', saved?.bass),
  };
  const sliders = panel.querySelectorAll('[data-mix-part]');
  const status = panel.querySelector('#backing-mix-status');
  let instrument;
  for (const slider of sliders) {
    slider.addEventListener('input', () => {
      mixes[instrument][slider.dataset.mixPart] = slider.valueAsNumber;
      change();
    });
  }
  panel.querySelector('#backing-reset-mix').addEventListener('click', () => {
    mixes[instrument] = instrumentMix(instrument);
    change();
  });
  return {
    mixes,
    get silent() {
      const { drums, bass, keys } = mixes[instrument];
      return !drums && !bass && !keys;
    },
    levels(levels) {
      return mixLevels(mixes[instrument], levels);
    },
    show(next, t) {
      instrument = next;
      const mix = mixes[instrument];
      for (const slider of sliders) {
        const value = mix[slider.dataset.mixPart];
        const percent = value + '%';
        slider.value = value;
        slider.style.setProperty('--level', percent);
        slider.setAttribute('aria-valuetext', percent);
        slider.nextElementSibling.textContent = percent;
      }
      let summary = '';
      if (this.silent) summary = t.backingSilent;
      else if (!mix.bass && !mix.keys) summary = t.backingDrumsOnly;
      else if (!mix.drums || !mix.keys) {
        summary = [
          mix.drums && t.backingDrums,
          mix.bass && t.backingBass,
          mix.keys && t.backingChords,
        ]
          .filter(Boolean)
          .join(' + ');
      } else if (!mix.bass) summary = t.backingNoBass;
      if (status.textContent !== summary) status.textContent = summary;
      return summary;
    },
  };
}
