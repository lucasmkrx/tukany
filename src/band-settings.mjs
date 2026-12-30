// SPDX-License-Identifier: MPL-2.0
import { backingPreset, initialBackingStyle } from './backing-styles.mjs';

const styles = ['blues', 'bossa', 'funk', 'metal', 'rock', 'soul', 'swing'];

const valid = (n, min, max, fallback) =>
  Number.isInteger(n) && n >= min && n <= max ? n : fallback;
const fromLink = (value, fallback) => valid(Number(value), 1, 3, fallback + 1) - 1;
const jamChoice = (value) =>
  ['one', 'two', 'dominant'].includes(value) ? value : 'song';

function savedPreset(settings, defaults) {
  return {
    jam: jamChoice(settings.jam),
    take: valid(settings.take, 0, 2, defaults.take),
    variant: valid(settings.variant, 0, 2, defaults.variant),
    intensity: valid(settings.intensity, 0, 2, defaults.intensity),
    tempos: defaults.tempos.map((bpm, i) => valid(settings.tempos?.[i], 40, 220, bpm)),
  };
}

export function hasBandParams(query) {
  return ['style', 'groove', 'bpm', 'intensity', 'progression', 'jam'].some((name) =>
    query.has(name),
  );
}

export function resumesBand(query, saved) {
  return (
    styles.includes(saved.style) &&
    !hasBandParams(query) &&
    !['key', 'root', 'scale', 'formula'].some((field) => query.has(field))
  );
}

export function bandSettings(query, scale, saved = {}) {
  const choices = {};
  // Shared diagrams use their advertised defaults even on a device that
  // last practiced another song. Volume always stays local.
  const shared = !resumesBand(query, saved);
  const preferred = shared ? query.get('style') : saved.style;
  const style = styles.includes(preferred) ? preferred : initialBackingStyle(scale);
  for (const id of styles) {
    const choice = saved.choices?.[id];
    if (!choice || (shared && id === style)) continue;
    choices[id] = savedPreset(choice, backingPreset(id, scale));
  }
  const choice = (choices[style] ??= backingPreset(style, scale));
  if (shared) choice.jam = jamChoice(query.get('jam'));
  choice.take = fromLink(query.get('progression'), choice.take);
  choice.variant = fromLink(query.get('groove'), choice.variant);
  choice.intensity = fromLink(query.get('intensity'), choice.intensity);
  // A link names one groove. Preserve any other tempos edited on this
  // device when reopening that link or refreshing the current setup.
  if (shared && saved.choices?.[style]) {
    const previous = savedPreset(saved.choices[style], choice);
    choice.tempos = choice.tempos.map((bpm, i) =>
      i === choice.variant ? bpm : previous.tempos[i],
    );
  }
  choice.tempos[choice.variant] = valid(
    Number(query.get('bpm')),
    40,
    220,
    choice.tempos[choice.variant],
  );
  return {
    style,
    choices,
    volume: valid(saved.volume, 0, 100, 100),
    muted: saved.muted === true,
  };
}

export function bandParams({ style, choices }) {
  const { tempos, variant, intensity, take, jam } = choices[style];
  const params = new URLSearchParams({
    style,
    groove: variant + 1,
    bpm: tempos[variant],
    intensity: intensity + 1,
    progression: take + 1,
  });
  if (jam && jam !== 'song') params.set('jam', jam);
  return params;
}
