// SPDX-License-Identifier: MPL-2.0
import { resumeAudio, suspendWhenIdle } from './audio-idle.mjs';
import { backingJams, backingProgressions } from './backing-chart.mjs';
import { backingSlider, backingSwitch, backingTimeline } from './backing-controls.mjs';
import { enableBackingMix } from './backing-mix.mjs';
import { backingPreset } from './backing-styles.mjs';
import { bandParams, bandSettings, hasBandParams } from './band-settings.mjs';
import { borrowedRootMarkup, pitchColor, pitchLabelColor } from './board.mjs';
import { copy } from './i18n.mjs';
import { needsLightLabel, rootName, selection } from './music.mjs';
import { scaleName } from './workspace.mjs';

const storageKey = 'tukany.band.v1';

function readSettings() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? {};
  } catch {
    return {};
  }
}

// A compact spectrum of the actual mix, with more resolution at low frequencies.
function levelMeter(element) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const edges = [1, 2, 4, 6, 9, 14, 22, 34, 56, 90, 144, 230];
  const data = new Uint8Array(edges.at(-1));
  const bars = [5, 10, 16, 9, 20, 14, 7, 13, 17, 9, 5].map((height) => {
    const bar = document.createElement('span');
    bar.style.height = height + 'px';
    element.append(bar);
    return bar;
  });
  return {
    reset() {
      for (const bar of bars) bar.style.removeProperty('transform');
    },
    draw(analyser) {
      if (reduced.matches || document.hidden || !element.offsetWidth) return;
      analyser.getByteFrequencyData(data);
      bars.forEach((bar, i) => {
        let peak = 0;
        for (let bin = edges[i]; bin < edges[i + 1]; bin++)
          peak = Math.max(peak, data[bin]);
        bar.style.transform = 'scaleY(' + (0.12 + (peak / 220) ** 2) + ')';
      });
    },
  };
}

function sameChart(a, b) {
  return a && a.jam === b.jam && a.take === b.take;
}

function chartPreview(bars) {
  const names = bars.map((bar) => bar.label);
  // Show the harmonic rhythm when a short song and a vamp use the
  // same two chords. For longer songs, list the chords in order of entry.
  if (bars.length > 4) return [...new Set(names)].join(' · ');
  const runs = [];
  for (const name of names) {
    if (runs.at(-1)?.name === name) runs.at(-1).count++;
    else runs.push({ name, count: 1 });
  }
  return runs
    .map(({ name, count }) => (count === 1 ? name : name + ' × ' + count))
    .join(' · ');
}

export function enableBackingTracks(getState) {
  const el = (name) => document.getElementById('backing-' + name);
  const panel = el('tracks'),
    meter = levelMeter(el('meter'));
  const style = el('style'),
    groove = backingSwitch(el('groove')),
    intensity = backingSwitch(el('intensity')),
    play = el('play'),
    bpm = el('bpm'),
    volume = el('volume');
  const jamTypes = ['song', 'one', 'two', 'dominant'];
  const strip = el('bars'),
    timeline = backingTimeline(el('progress'), select),
    jamGroup = el('harmony'),
    jamSwitch = backingSwitch(jamGroup, jamTypes),
    progressions = el('progressions'),
    positions = backingSwitch(progressions),
    message = el('status');
  const loading = document.createElement('progress');
  loading.id = 'backing-load';
  loading.setAttribute('aria-labelledby', message.id);
  loading.hidden = true;
  message.after(loading);
  const showTempo = backingSlider(
    el('tempo-trigger'),
    el('tempo-slider'),
    [60, 90, 120, 150, 180, 210],
    ' BPM',
    changeTempo,
  );
  const showVolume = backingSlider(
    el('volume-trigger'),
    volume,
    [0, 25, 50, 75, 100],
    '%',
    (value) => {
      volume.value = value;
      muted = false;
      syncVolume();
      remember(false);
    },
  );
  const query = new URLSearchParams(location.search);
  const saved = readSettings();
  const mixer = enableBackingMix(el('volume-popup'), saved.mixes, () => {
    syncMix(selection(getState()));
    remember(false);
  });
  const practice = bandSettings(query, selection(getState()).scaleData, saved);
  style.value = practice.style;
  volume.value = practice.volume;
  // Only a linked or resumed jam needs a Harmony switch. Keep it available
  // for that session so the player can compare the jam with the full song.
  let jamSession = practice.choices[practice.style].jam !== 'song';
  // Seed a style when it is first chosen, then keep its settings. A
  // scale change during a song must never silently change the groove or BPM.
  const choices = practice.choices;
  const preset = () =>
    (choices[style.value] ??= backingPreset(
      style.value,
      selection(getState()).scaleData,
    ));
  const tempo = () => preset().tempos[preset().variant];
  const bank = new Map(),
    loads = new Map();
  let context, decoder, instruments, band, transport, menuKey;
  let preparation = 0;
  let score,
    jams,
    harmony,
    queued,
    current = 0,
    pass = 0,
    currentBeat = 0,
    muted = practice.muted,
    warming = false,
    pending = false,
    request = 0,
    failed = false;
  const labels = () => copy[getState().lang];
  const chosen = () => queued ?? preset();
  const chartFor = ({ jam, take }) => jams[jam][take] ?? jams[jam][0];

  // The controls reflect the requested chart. The chord and fretboard
  // keep following the audible chart until the band reaches the next bar.
  function showChoices() {
    const { jam, take } = chosen();
    const charts = jams[jam];
    const t = labels();
    jamGroup.hidden = !jamSession || !jams.one;
    for (const value of jamTypes) {
      const chart = jams[value] && chartFor({ jam: value, take });
      jamSwitch.label(
        value,
        chart && t.backingJams[value],
        chart && chartPreview(chart.bars),
      );
    }
    jamSwitch.select(jam);
    jamGroup.setAttribute('aria-busy', String(Boolean(queued)));
    progressions.hidden = charts.length === 1;
    if (!progressions.hidden) {
      charts.forEach(({ bars, preview }, index) => {
        positions.label(
          index,
          preview ?? t.backingBluesForms[index],
          bars.map((bar) => bar.label).join(' · '),
        );
      });
    }
    positions.select(take);
    progressions.setAttribute('aria-busy', String(Boolean(queued)));
  }

  function setChart({ jam, take, style: id = style.value }) {
    Object.assign(choices[id], { jam, take });
  }

  function snapshot() {
    const active = style.value;
    const { take, jam } = chosen();
    return {
      style: active,
      volume: volume.valueAsNumber,
      muted,
      mixes: mixer.mixes,
      choices: {
        ...choices,
        [active]: { ...preset(), take, jam },
      },
    };
  }

  function remember(share = true) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(snapshot()));
    } catch {
      // The current practice session and its link still work without storage.
    }
    if (share) document.dispatchEvent(new Event('bandchange'));
  }

  function renderPlay() {
    const t = labels();
    const active = Boolean(transport || pending);
    const label = active ? t.stopBacking : t.playBacking;
    play.setAttribute('aria-label', label);
    play.title = label;
    play.firstElementChild.className = 'icon fa-solid fa-' + (active ? 'stop' : 'play');
    play.classList.toggle('loading', pending);
    panel.classList.toggle('playing', Boolean(transport));
    if (!transport) meter.reset();
    loading.hidden = !pending;
    const status = failed ? t.backingFailed : pending ? t.backingLoading : '';
    message.hidden = !status && !queued;
    message.textContent = queued ? t.backingNextBar : status;
    message.classList.toggle('error', failed);
    el('context').hidden = !message.hidden;
    el('section').hidden = !transport || Boolean(queued);
  }

  function showProgress() {
    const t = labels();
    const section = timeline.show(current, pass, currentBeat, score.bars.length, t);
    const label = el('section');
    if (label.textContent !== section) label.textContent = section;
  }
  function cue() {
    const t = labels();
    showProgress();
    const chord = score.bars[current];
    el('chord').textContent = chord.label;
    el('notes').textContent = chord.notes.join(' ');
    el('count').textContent =
      t.backingBar.replace('{n}', current + 1) + ' / ' + score.bars.length;
  }
  function highlight() {
    const chord = score.bars[current];
    const root = transport ? chord.tones[0] : null;
    const outside = Boolean(transport && chord.rootOutsideScale);
    el('line').hidden = !transport;
    el('line').classList.toggle('root-outside-scale', outside);
    el('root-label').textContent = outside ? labels().outsideScale : labels().chordRoot;
    const pitch = el('pitch');
    pitch.textContent = transport ? chord.notes[0] : '';
    pitch.style.backgroundColor = transport ? pitchColor(root) : '';
    pitch.style.color = transport ? pitchLabelColor(needsLightLabel(root)) : '';
    const map = document.querySelector('#board .fretboard-map');
    if (!map) return;
    for (const marker of map.querySelectorAll('.borrowed-root')) marker.remove();
    let matched = false;
    for (const note of map.querySelectorAll('.note')) {
      const active = Number(note.dataset.midi) % 12 === root;
      note.classList.toggle('current-note', active);
      if (active) matched = true;
      // Out-of-scale positions have no degree label in the all-notes view.
      if (!note.childElementCount) note.textContent = active ? chord.notes[0] : '';
    }
    if (transport && !matched) {
      map.insertAdjacentHTML(
        'beforeend',
        borrowedRootMarkup(getState(), chord, parseFloat(map.style.height)),
      );
    }
  }
  function show(bar, beat = -1, nextPass = pass, audible) {
    if (audible && !sameChart(audible, preset())) {
      if (sameChart(queued, audible)) queued = null;
      setChart(audible);
      render(true);
    }
    const previous = strip.children[current];
    if (previous && current !== bar) {
      previous.removeAttribute('aria-current');
      previous.style.removeProperty('--played');
    }
    currentBeat = Math.max(beat, 0);
    if (bar !== current || pass !== nextPass || beat === -1) {
      current = bar;
      pass = nextPass;
      cue();
      highlight();
    } else showProgress();
    const button = strip.children[bar];
    button.setAttribute('aria-current', 'step');
    button.style.setProperty('--played', (beat + 1) * 25 + '%');
  }
  function renderBars() {
    strip.dataset.length = score.bars.length;
    const buttons = score.bars.map(({ label }, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.bar = i;
      button.textContent = label;
      return button;
    });
    strip.replaceChildren(...buttons);
    show(current);
  }

  function syncVolume() {
    const value = muted ? 0 : Number(volume.value);
    band?.master(value);
    const mute = el('mute');
    mute.setAttribute('aria-pressed', String(value === 0));
    mute.setAttribute('aria-label', labels().backingMute + ' · ' + value + '%');
    const icon = (on) => 'icon fa-solid fa-' + (on ? 'volume-high' : 'volume-xmark');
    mute.firstElementChild.className = icon(value);
    el('volume-trigger').firstElementChild.className = icon(value && !mixer.silent);
    mute.lastElementChild.textContent = value + '%';
    showVolume(volume.valueAsNumber, muted || mixer.silent);
  }
  function syncMix(state) {
    const summary = mixer.show(state.instrument, labels());
    const name = rootName(state) + ' ' + scaleName(state.scaleData, state.lang);
    el('context').textContent = summary ? name + ' · ' + summary : name;
    if (band) {
      for (const [part, value] of Object.entries(mixer.levels(instruments.levels)))
        band.volume(part, value);
    }
    syncVolume();
  }
  function labelGroove(index) {
    const name = labels().backingGrooves[style.value][index];
    groove.label(index, name, name + ' · ' + preset().tempos[index] + ' BPM');
  }
  function drawTempo(next) {
    bpm.value = next;
    showTempo(next);
    labelGroove(preset().variant);
    el('slower').disabled = next === Number(bpm.min);
    el('faster').disabled = next === Number(bpm.max);
  }
  function changeTempo(value) {
    const rounded = Number.isFinite(value) ? Math.round(value) : tempo();
    const next = Math.max(Number(bpm.min), Math.min(Number(bpm.max), rounded));
    preset().tempos[preset().variant] = next;
    drawTempo(next);
    transport?.setTempo(next);
    remember();
  }

  function stop() {
    ++request;
    const next = queued;
    queued = null;
    pending = failed = false;
    transport?.stop();
    transport = band = null;
    suspendWhenIdle(context);
    if (next) {
      setChart(next);
      render();
    }
    renderPlay();
    show(0, -1, 0);
  }
  function failure(error) {
    stop();
    failed = true;
    renderPlay();
    console.error(error);
  }
  function settings() {
    return {
      bars: score.bars,
      groove: style.value,
      bpm: tempo(),
      variant: preset().variant,
      intensity: preset().intensity,
      start: current,
      take: preset().take,
      jam: preset().jam,
      pass,
    };
  }
  async function loadInstruments() {
    if (instruments) return;
    const [audio, { startBacking }] = await Promise.all([
      import('./backing-band.mjs'),
      import('./backing-transport.mjs'),
    ]);
    instruments = { ...audio, startBacking };
  }

  // Changing the chart stops the old queue. Already-started decodes are
  // shared with the next selection and with a Play click at any point.
  async function prepareOpening() {
    if (!decoder || pending || transport || navigator.onLine === false) return;
    const token = ++preparation;
    try {
      await instruments.loadOpening(
        decoder,
        settings(),
        bank,
        loads,
        () => token === preparation,
      );
    } catch {
      // Play can retry missing files with the live decoder.
    }
  }
  async function preload() {
    if (navigator.connection?.saveData || navigator.onLine === false) return;
    try {
      warming = true;
      await loadInstruments();
      await instruments.preloadSounds(() => {
        try {
          decoder ??= new OfflineAudioContext(2, 1, 48000);
        } catch {
          // The browser can still save the WAVs without an offline decoder.
          return;
        }
        return prepareOpening();
      });
    } catch {
      // Storage and background loading are optional for playback.
    }
  }
  function start() {
    const { createBand, levels, startBacking } = instruments;
    transport?.stop();
    transport = null;
    band = createBand(context, bank, mixer.levels(levels));
    syncVolume();
    try {
      transport = startBacking(context, band, settings(), show, failure, (fraction) => {
        meter.draw(band.analyser);
        timeline.advance(fraction);
      });
    } catch (error) {
      band.dispose();
      throw error;
    }
    pending = false;
    renderPlay();
    highlight();
  }
  async function playTrack() {
    ++preparation;
    const token = ++request;
    queued = null;
    transport?.stop();
    transport = band = null;
    pending = true;
    failed = false;
    loading.removeAttribute('value');
    renderPlay();
    highlight();
    try {
      // Only the original click opens the device. The offline decoder has
      // no output and shares its prepared buffers with the live player.
      context ??= new AudioContext({ latencyHint: 'interactive' });
      await Promise.all([resumeAudio(context), loadInstruments()]);
      if (token !== request) return;
      const ids = await instruments.loadOpening(
        context,
        settings(),
        bank,
        loads,
        undefined,
        (done, total) => {
          if (token !== request) return;
          loading.max = total;
          loading.value = done;
        },
      );
      if (token !== request) return;
      start();
      // Alternate performances are optional on a bad connection. A later
      // play retries missing sounds and leaves the decoded bank intact.
      instruments
        .loadBank(context, ids, bank, loads)
        .catch((error) => console.warn(error));
    } catch (error) {
      if (token === request) failure(error);
    }
  }
  function select(bar, nextPass = pass) {
    if (queued) {
      queued = null;
      showChoices();
      remember();
    }
    show(bar, -1, nextPass);
    if (transport) {
      try {
        start();
      } catch (error) {
        failure(error);
      }
    } else prepareOpening();
  }
  function render(fromPlayback = false) {
    const state = selection(getState()),
      t = labels();
    const menu = [style.value, state.lang].join('|');
    if (menu !== menuKey) {
      if (!menuKey) drawTempo(tempo());
      menuKey = menu;
      panel.dataset.style = style.value;
      preset().tempos.forEach((_, i) => labelGroove(i));
      groove.select(preset().variant);
      t.backingDynamics.forEach((name, i) => intensity.label(i, name));
      intensity.select(preset().intensity);
    }
    const root = rootName(state);
    const key = [
      style.value,
      root,
      state.scaleData.id,
      state.scaleData.formula,
      state.spelling,
    ].join('|');
    if (key !== harmony) {
      // A transposition or style change can arrive before the queued bar.
      // Keep the choice for its original style and rebuild its pitches.
      if (queued) setChart(queued);
      queued = null;
      jams = jamSession
        ? backingJams(state, style.value)
        : { song: backingProgressions(state, style.value) };
      if (!Object.hasOwn(jams, preset().jam)) {
        preset().jam = 'song';
        if (!score) jamSession = false;
      }
      harmony = key;
    }
    showChoices();
    syncMix(state);
    const next = chartFor(preset());
    if (score !== next) {
      score = next;
      pass = 0;
      current = 0;
      renderBars();
      if (!fromPlayback && (transport || pending)) playTrack();
      else if (!fromPlayback) prepareOpening();
    }
    for (const button of strip.children) {
      const i = Number(button.dataset.bar);
      const chord = score.bars[i];
      const title = t.backingBar.replace('{n}', i + 1) + ' · ' + chord.label;
      button.setAttribute('aria-label', title);
      button.title = title + ' · ' + chord.notes.join(' ');
    }
    cue();
    renderPlay();
    highlight();
  }
  async function chooseChart(jam, take) {
    const next = { style: style.value, jam, take, bars: chartFor({ jam, take }).bars };
    if (sameChart(chosen(), next)) return;
    if (!transport) {
      setChart(next);
      render();
      remember();
      return;
    }
    // Replace an unplayed choice, including when the user slides back to
    // the current position. Only the latest sample load can commit a change.
    const scheduled = transport.cancelTake();
    queued = sameChart(scheduled, next) && sameChart(preset(), next) ? null : next;
    showChoices();
    renderPlay();
    remember();
    if (sameChart(scheduled, next)) return;
    try {
      // Keep the current chart and root visible until the new downbeat.
      const ids = await instruments.loadOpening(
        context,
        {
          ...settings(),
          ...next,
          pass: 0,
          start: 0,
        },
        bank,
        loads,
      );
      if (queued !== next) return;
      transport.queueTake(next);
      instruments
        .loadBank(context, ids, bank, loads)
        .catch((error) => console.warn(error));
    } catch (error) {
      if (queued === next) failure(error);
    }
  }
  jamGroup.addEventListener('change', ({ target }) => {
    chooseChart(target.value, chosen().take);
  });
  progressions.addEventListener('change', ({ target }) => {
    chooseChart(chosen().jam, Number(target.value));
  });
  play.addEventListener('click', () => (pending || transport ? stop() : playTrack()));
  strip.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (button) select(Number(button.dataset.bar));
  });
  style.addEventListener('change', () => {
    drawTempo(tempo());
    render();
    remember();
  });
  el('groove').addEventListener('change', ({ target }) => {
    preset().variant = Number(target.value);
    changeTempo(tempo());
    transport?.setGroove(preset().variant, preset().intensity);
    prepareOpening();
  });
  el('intensity').addEventListener('change', ({ target }) => {
    preset().intensity = Number(target.value);
    transport?.setGroove(preset().variant, preset().intensity);
    prepareOpening();
    remember();
  });
  bpm.addEventListener('change', () => changeTempo(bpm.valueAsNumber));
  bpm.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') bpm.blur();
  });
  el('slower').addEventListener('click', () => changeTempo(tempo() - 1));
  el('faster').addEventListener('click', () => changeTempo(tempo() + 1));
  el('mute').addEventListener('click', () => {
    if (!Number(volume.value)) {
      volume.value = volume.defaultValue;
      muted = false;
    } else muted = !muted;
    syncVolume();
    remember(false);
  });
  window.addEventListener('pagehide', stop);
  // Reading the fretboard or exporting a chart requires no band downloads.
  function warm(event) {
    if (warming || event.target.closest('#backing-collapse')) return;
    if (event.target.closest('button, input, select')) preload();
  }
  play.addEventListener('pointerenter', warm);
  panel.addEventListener('pointerdown', warm);
  panel.addEventListener('focusin', warm);
  window.addEventListener('online', () => {
    if (warming) preload();
  });
  const update = () => {
    const firstRender = !score;
    render();
    // Opening a favorite or a shared session also restores the band on
    // the next home visit, just like the associated instrument and scale.
    if (firstRender && hasBandParams(query)) remember(false);
  };
  update.params = (compact) => {
    const params = bandParams(snapshot());
    if (compact) {
      // A change of scale can also change the default accompaniment. Only
      // omit the band when reopening the link would yield this exact preset.
      const defaults = bandSettings(
        new URLSearchParams(),
        selection(getState()).scaleData,
      );
      if (params.toString() === bandParams(defaults).toString())
        return new URLSearchParams();
    }
    return params;
  };
  return update;
}
