// SPDX-License-Identifier: MPL-2.0

import { grandSamples, grandSamplesFor, grandHit } from './backing-grand.mjs';
import { createSampleStore } from './backing-cache.mjs';
import { archtopSamples, archtopSamplesFor, archtopHit } from './backing-archtop.mjs';
import { lineup } from './backing-phrases.mjs';
import { arrange, chartPitches, guitarString } from './backing-grooves.mjs';
import { drumHit, drumSamples, drumSamplesFor, firstDrumTake } from './backing-drums.mjs';
import { createGuitar, guitarHit, guitarSamples } from './backing-guitar.mjs';
import {
  acousticSamples,
  uprightSamplesFor,
  uprightHit,
  cleanHit,
  cleanSamplesFor,
  bassRelease,
  pitchedHit,
  pitchedSamples,
  pitchedSamplesFor,
} from './backing-sampler.mjs';

const cabinets = [
  'guitar/rock-left',
  'guitar/rock-right',
  'guitar/metal-left',
  'guitar/metal-right',
];
export const samples = [
  ...drumSamples,
  ...pitchedSamples,
  ...guitarSamples,
  ...cabinets,
  ...acousticSamples,
  ...grandSamples,
  ...archtopSamples,
];
export const levels = { drums: 82, bass: 76, keys: 72 };

const pick = {
  upright: uprightHit,
  clean: cleanHit,
  grand: grandHit,
  archtop: archtopHit,
};

export function sampleFor(event) {
  if (event.voice) return pick[event.voice](event);
  if (event.guitar) return guitarHit(event);
  return event.part === 'drums' ? drumHit(event) : pitchedHit(event);
}

export function chartSamples(bars, groove) {
  const notes = chartPitches(bars, groove);
  const { upright, keyboard, clean } = lineup[groove];
  const ids = new Set([
    ...drumSamplesFor(groove),
    ...pitchedSamplesFor(
      { bass: upright ? [] : notes.bass, keys: keyboard ? [] : notes.keys },
      groove,
    ),
    ...(upright ? uprightSamplesFor(notes.bass) : []),
    ...(keyboard === 'grand' ? grandSamplesFor(notes.keys) : []),
    ...(keyboard === 'archtop' ? archtopSamplesFor(notes.keys) : []),
    ...(clean ? cleanSamplesFor(notes.keys) : []),
  ]);
  if (notes.guitar.size) {
    ids.add('guitar/' + groove + '-left');
    ids.add('guitar/' + groove + '-right');
    for (const [root, strings] of notes.guitar) {
      for (const note of strings) {
        const string = guitarString(note, root);
        for (const take of [1, 2])
          for (const alternate of [false, true]) {
            ids.add(guitarHit({ note, string, take }, alternate).id);
            if (note === root)
              ids.add(guitarHit({ note, take, muted: true }, alternate).id);
          }
      }
    }
  }
  return [...ids];
}

// Prime every pitch, articulation and drum layer. Keep the exact attacks
// for the first two bars, then load the other takes during playback.
function primary(id) {
  if (id.startsWith('drums/')) return firstDrumTake(id);
  if (id.startsWith('guitar/')) return id; // Both sides of the stereo pair.
  if (id.startsWith('grand/')) return id.replace(/-\d$/, '-2');
  if (id.startsWith('keys/')) return id.replace(/-\w+$/, '-1');
  if (id.startsWith('clean/')) return id.replace(/-\d$/, '-1');
  return id.replace(/2$/, '1');
}

export function openingSamples(ids, settings) {
  const { bars, start, pass } = settings;
  const initial = new Set(ids.map(primary));
  for (let i = 0; i < 2; i++) {
    const bar = (start + i) % bars.length;
    const events = arrange({
      ...settings,
      chord: bars[bar],
      nextChord: bars[(bar + 1) % bars.length],
      length: bars.length,
      bar,
      pass: pass + Number(bar < start),
    });
    for (const event of events) initial.add(sampleFor(event).id);
  }
  return [...initial];
}

const recordings = createSampleStore(import.meta.url);

export function preloadSounds(prepare) {
  return recordings.prepareOpening(prepare);
}

export function libraryStatus() {
  return recordings.status(samples);
}

export function downloadLibrary(options) {
  return recordings.download(samples, options);
}

// The opening set contains many short, independent recordings.
export async function loadOpening(ctx, settings, bank, loads, preparing, progress) {
  const chart = chartSamples(settings.bars, settings.groove);
  await loadBank(ctx, openingSamples(chart, settings), bank, loads, {
    workers: 24,
    preparing,
    progress,
  });
  return chart;
}

export async function loadBank(
  ctx,
  ids = samples,
  bank = new Map(),
  loads = new Map(),
  { workers = 6, preparing, progress } = {},
) {
  const pending = [...new Set(ids)].filter((id) => !bank.has(id));
  const total = pending.length;
  let loaded = 0;
  async function decode(id) {
    const data = await recordings.bytes(id);
    try {
      bank.set(id, await ctx.decodeAudioData(data));
    } catch (error) {
      if (!preparing) await recordings.discard(id);
      throw error;
    }
  }
  // Stop/play, key changes and retries may overlap. Share pending decodes
  // by recording so a style change doesn't have to wait for an unused sound.
  async function load() {
    while (pending.length && (!preparing || preparing())) {
      const id = pending.pop();
      if (bank.has(id)) continue;
      // ConvolverNode needs the device's exact rate. Cache these two tiny
      // impulse responses now and decode them in the live context on Play.
      if (preparing && cabinets.includes(id)) {
        await recordings.bytes(id);
        continue;
      }
      if (!loads.has(id))
        loads.set(
          id,
          decode(id).finally(() => loads.delete(id)),
        );
      await loads.get(id);
      progress?.(++loaded, total);
    }
  }
  await Promise.all(Array.from({ length: Math.min(workers, pending.length) }, load));
  return bank;
}

function gain(ctx, value) {
  const node = ctx.createGain();
  node.gain.value = value;
  return node;
}
function filter(ctx, type, hz, db = 0) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = hz;
  node.gain.value = db;
  node.Q.value = 0.7;
  return node;
}

function saturate(ctx, amount, level = 1) {
  const drive = ctx.createWaveShaper();
  drive.curve = Float32Array.from(
    { length: 4097 },
    (_, i) => level * Math.tanh(amount * (i / 2048 - 1)),
  );
  drive.oversample = '2x';
  return drive;
}

// Short, diffuse stereo reflections. Keep the bass dry.
function room(ctx) {
  const response = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 0.68), ctx.sampleRate);
  let state = 23;
  for (let ch = 0; ch < 2; ch++) {
    const data = response.getChannelData(ch);
    for (let i = Math.ceil(ctx.sampleRate * 0.014); i < data.length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) | 0;
      data[i] = (state / 2147483648) * Math.exp((-8 * i) / data.length);
    }
  }
  const node = ctx.createConvolver();
  node.buffer = response;
  return node;
}
const partTrim = { drums: 0.54, bass: 0.32, keys: 0.17 };
const headroom = 0.87;
// Match the close-miked heavy kit to the quieter acoustic ride and
// cross-stick without changing which velocity layers are triggered.
const kitTrim = { rock: 0.93, metal: 0.9, bossa: 1.14, swing: 1.2 };
function releaseTime({ muted, guitar, voice, part, duration }) {
  if (muted) return 0.042;
  if (guitar) return guitar === 'metal' ? 0.068 : 0.091;
  if (voice === 'clean') return 0.055;
  if (voice === 'archtop') return 0.095;
  if (voice === 'upright') return 0.115;
  if (voice === 'grand') return Math.min(0.36, 0.18 + duration * 0.2);
  if (part === 'bass') return 0.08;
  return Math.min(0.26, 0.14 + duration * 0.15);
}
export function createBand(ctx, bank, mix = levels) {
  const master = gain(ctx, headroom);
  const glue = ctx.createDynamicsCompressor();
  Object.entries({
    threshold: -14,
    knee: 10,
    ratio: 2.4,
    attack: 0.012,
    release: 0.14,
  }).forEach(([key, value]) => (glue[key].value = value));
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  analyser.smoothingTimeConstant = 0.74;
  glue.connect(master).connect(analyser).connect(ctx.destination);
  const ambience = room(ctx);
  ambience
    .connect(filter(ctx, 'highpass', 220))
    .connect(filter(ctx, 'lowpass', 5800))
    .connect(glue);

  const buses = {};
  for (const part of Object.keys(levels)) {
    buses[part] = gain(ctx, (partTrim[part] * mix[part]) / 100);
    buses[part].connect(glue);
  }
  // The drum overheads already include the room.
  buses.keys.connect(gain(ctx, 0.22)).connect(ambience);
  const lfo = ctx.createOscillator();
  // A quiet stereo chorus around a dry, unmodulated electric piano.
  // Only the delayed copies receive pitch modulation.
  lfo.frequency.value = 0.39;
  lfo.start();
  const keys = filter(ctx, 'highpass', 130);
  const piano = keys
    .connect(filter(ctx, 'peaking', 325, -1.8))
    .connect(filter(ctx, 'highshelf', 1450, 3));
  piano.connect(gain(ctx, 1.19)).connect(buses.keys);
  const chorus = piano.connect(filter(ctx, 'highpass', 235)).connect(gain(ctx, 0.25));
  for (const side of [-1, 1]) {
    const delay = ctx.createDelay(0.04);
    delay.delayTime.value = 0.016 + side * 0.004;
    lfo.connect(gain(ctx, side * 0.001)).connect(delay.delayTime);
    const pan = ctx.createStereoPanner();
    pan.pan.value = side;
    chorus.connect(delay).connect(pan).connect(buses.keys);
  }

  const bass = filter(ctx, 'highpass', 36);
  // Tame the low mids shared by the bass, kick and left hand of the piano.
  bass
    .connect(filter(ctx, 'peaking', 225, -1.5))
    .connect(filter(ctx, 'peaking', 780, 3))
    .connect(saturate(ctx, 1.7, 0.67))
    .connect(buses.bass);
  const drums = filter(ctx, 'lowshelf', 105, -2.6);
  drums
    .connect(filter(ctx, 'highpass', 32))
    .connect(filter(ctx, 'peaking', 2700, 2.2))
    .connect(buses.drums);
  // Keep stereo piano and acoustic plucks out of the electric piano chorus.
  const grand = filter(ctx, 'highpass', 95);
  grand.connect(buses.keys);
  const clean = filter(ctx, 'highpass', 145);
  clean.connect(filter(ctx, 'peaking', 2400, -1.4)).connect(buses.keys);
  const archtop = filter(ctx, 'highpass', 95);
  archtop
    .connect(filter(ctx, 'highshelf', 2900, 1.4))
    .connect(gain(ctx, 2))
    .connect(buses.keys);
  const upright = filter(ctx, 'highpass', 34);
  upright
    .connect(filter(ctx, 'peaking', 185, -1.8))
    .connect(filter(ctx, 'highshelf', 920, 1.7))
    .connect(buses.bass);
  const input = { drums, keys, bass, grand, clean, archtop, upright };
  const playing = new Set();
  let openHat, lastBass, nowStep, chordOnset;
  let lastKick = -Infinity;
  let stroke = 0;
  const lastChord = [];
  const dampers = new Map();
  const amps = new Map();
  let disposed = false;

  function trigger(buffer, rate, target, start, level, pan) {
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    const amp = gain(ctx, level);
    source.connect(amp);
    if (pan) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = pan;
      amp.connect(panner).connect(target);
    } else amp.connect(target);
    source.onended = () => playing.delete(source);
    playing.add(source);
    source.start(start);
    return { source, envelope: amp.gain };
  }

  function play(event, time) {
    if (disposed) return;
    const { part, name, note, vel, duration, guitar, muted } = event;
    if (guitar) {
      if (nowStep !== event.step || time - chordOnset > 0.08) {
        lastChord.splice(0).forEach((release) => release(time));
        nowStep = event.step;
        chordOnset = time;
        stroke++;
      }
      if (!amps.has(guitar))
        amps.set(guitar, createGuitar(ctx, bank, buses.keys, guitar === 'metal'));
      amps.get(guitar)(event, time, stroke, voice);
    } else {
      const { id, rate, level, pan } = sampleFor(event);
      let trim = 1;
      if (part === 'drums') {
        trim = kitTrim[event.groove] ?? 1;
        if (name.startsWith('kick')) {
          // In a fast run, share the weight of one isolated kick between
          // the strokes in a 220 ms window. Keep a clear downbeat.
          const spacing = Math.max(0, time - lastKick);
          const floor = event.step % 4 === 0 ? 0.8 : 0.63;
          trim *= Math.max(floor, Math.min(1, Math.sqrt(spacing / 0.22)));
          lastKick = time;
        }
      }
      let position = pan;
      if (event.voice === 'clean') position = 0.32;
      else if (event.voice === 'archtop') position = (note - 60) / 66;
      else if (part === 'keys' && !event.voice)
        position = Math.max(-0.38, Math.min(0.38, (note - 60) / 32));
      const buffer = bank.get(id) ?? bank.get(primary(id));
      voice(buffer, rate, input[event.voice ?? part], time, level * trim, position);
    }

    function voice(buffer, rate, target, start, level = 1, pan = 0) {
      const { source, envelope } = trigger(buffer, rate, target, start, vel * level, pan);
      let releaseNoise;
      const end = duration ? start + duration : Infinity;
      const release = duration ? releaseTime(event) : 0;
      if (duration) {
        envelope.setTargetAtTime(0, end, release / 5);
        source.stop(end + release + 0.01);
        const off = bassRelease(event);
        if (off)
          releaseNoise = trigger(
            bank.get(off.id),
            off.rate,
            target,
            end,
            vel * off.level,
          ).source;
      }
      const choke = (when) => {
        if (when >= end) {
          // A connected guitar stroke ends just before the next pick. If
          // the old strings are still decaying into the amp, damp them
          // from their current level so the new attack remains distinct.
          if (guitar && when < end + release) envelope.setTargetAtTime(0, when, 0.004);
          return;
        }
        releaseNoise?.stop(when);
        envelope.cancelScheduledValues(when);
        envelope.setTargetAtTime(0, when, 0.006);
        source.stop(when + 0.035);
      };
      if (guitar) lastChord.push(choke);
      else if (part === 'keys') {
        // Only restriking the same key damps it. Other fingers may keep ringing.
        const key = (event.voice ?? 'keys') + note;
        dampers.get(key)?.(start);
        dampers.set(key, choke);
      } else if (part === 'bass') {
        lastBass?.(start);
        lastBass = choke;
      } else if (name?.startsWith('hat') || name === 'pedal') {
        openHat?.(start);
        openHat = undefined;
      } else if (name === 'open' || name === 'loose') {
        openHat?.(start);
        openHat = choke;
      }
    }
  }
  return {
    play,
    analyser,
    master(value) {
      if (disposed) return;
      const level = (headroom * value) / 100;
      // A session started muted should be silent from its first sample.
      if (playing.size) master.gain.setTargetAtTime(level, ctx.currentTime, 0.012);
      else master.gain.setValueAtTime(level, ctx.currentTime);
    },
    volume(part, value) {
      buses[part].gain.setTargetAtTime(
        (partTrim[part] * value) / 100,
        ctx.currentTime,
        0.012,
      );
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      const when = ctx.currentTime;
      master.gain.setTargetAtTime(0, when, 0.004);
      lfo.stop(when + 0.03);
      for (const voice of playing) voice.stop(when + 0.03);
      playing.clear();
      lastChord.length = 0;
      dampers.clear();
      openHat = lastBass = undefined;
      setTimeout(() => {
        master.disconnect();
        analyser.disconnect();
      }, 60);
    },
  };
}
