// SPDX-License-Identifier: MPL-2.0

// Direct pickup recordings from the three wound strings. A fifth and an
// octave can share a MIDI pitch in different chords but use different frets.
const low = [40, 41, 43, 45, 47, 48, 50, 36];
const middle = [45, 47, 49, 51, 53, 55, 57, 59];
const upper = [51, 52, 54, 55, 57, 59, 61, 64];
// Favor the fret above on ties for a brighter second muted stroke.
const mutes = [52, 51, 50, 49, 48, 47, 46, 45, 44, 43, 42, 41, 40];
export const guitarPitches = [...low, ...upper];
export const guitarSamples = [
  ...guitarPitches,
  ...middle.map((n) => 'a-' + n),
  ...mutes.map((n) => 'mute-' + n),
].flatMap((pitch) => [1, 2].map((take) => 'guitar/' + pitch + '-' + take));

export function guitarHit(
  { note, take, muted, string = note <= 50 ? 6 : 4 },
  alternate = false,
) {
  const pitches = muted ? mutes : string === 6 ? low : string === 5 ? middle : upper;
  const prefix = muted ? 'mute-' : string === 5 ? 'a-' : '';
  const nearer = (a, b) => (Math.abs(note - a) <= Math.abs(note - b) ? a : b);
  const nearest = pitches.reduce(nearer);
  // Vary repeated attacks using the same player's adjacent fret.
  const pitch = alternate ? pitches.filter((n) => n !== nearest).reduce(nearer) : nearest;
  return {
    id: 'guitar/' + prefix + pitch + '-' + take,
    rate: 2 ** ((note - pitch) / 12),
  };
}

function filter(ctx, type, hz, db = 0, q = 0.8) {
  const node = ctx.createBiquadFilter();
  node.type = type;
  node.frequency.value = hz;
  node.gain.value = db;
  node.Q.value = q;
  return node;
}

// Offset the first stage's operating point to give light picking even
// harmonics. Coupling filters keep the following stage out of DC saturation.
function stage(ctx, drive, bias, level) {
  const node = ctx.createWaveShaper();
  node.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = (i / 2048 - 1) * drive;
    return level * (Math.tanh(x + bias) - Math.tanh(bias));
  });
  node.oversample = '4x';
  return node;
}

function amplifier(ctx, bank, bus, metal, right) {
  const input = filter(ctx, 'highpass', metal ? 120 : 87);
  const cab = ctx.createConvolver();
  cab.normalize = false;
  const id = 'guitar/' + (metal ? 'metal' : 'rock') + (right ? '-right' : '-left');
  cab.buffer = bank.get(id);
  const output = ctx.createGain();
  // decodeAudioData resamples the 48 kHz measurement to the context rate.
  // Compensate for the corresponding change in the sum of the FIR taps.
  // The left metal cabinet is about 1 dB louder over the chord range.
  const trim = metal ? (right ? 1.17 : 1.05) : 1.22;
  output.gain.value = (48000 / ctx.sampleRate) * trim;
  const pan = ctx.createStereoPanner();
  pan.pan.value = (right ? 1 : -1) * (metal ? 0.81 : 0.67);

  // Use less gain per take than on a single guitar. Clear some low mids
  // shared with the bass and restore attack after the second drive stage.
  input
    .connect(filter(ctx, 'lowshelf', 260, right ? -5.2 : -1.4))
    .connect(filter(ctx, 'peaking', metal ? 820 : 1120, metal ? 4.5 : 3.15))
    .connect(stage(ctx, (metal ? 3.45 : 2.65) * (right ? 1.1 : 0.98), 0.23, 0.69))
    .connect(filter(ctx, 'highpass', metal ? 90 : 64))
    .connect(filter(ctx, 'highshelf', 2600, metal ? -0.85 : -1.8))
    .connect(stage(ctx, metal ? 3.55 : 2.85, -0.095, 0.87))
    .connect(filter(ctx, 'peaking', metal ? 560 : 910, metal ? -2.6 : 0.65))
    .connect(filter(ctx, 'lowshelf', 325, right ? -7.8 : -6.3))
    .connect(filter(ctx, 'peaking', right ? 1350 : 1680, right ? 4.1 : 2.6, 0.76))
    .connect(filter(ctx, 'highpass', 72))
    .connect(filter(ctx, 'highshelf', 1850, metal ? 3.65 : 2.9))
    .connect(cab)
    .connect(filter(ctx, 'lowpass', metal ? 7200 : 6450, 0, 0.65))
    .connect(output)
    .connect(pan)
    .connect(bus);
  return input;
}

export function createGuitar(ctx, bank, bus, metal) {
  const amps = [false, true].map((right) => amplifier(ctx, bank, bus, metal, right));
  // Each player stays on the same side. Alternate adjacent frets within
  // a repeated picking pattern without exchanging the two guitar tones.
  return function play(event, time, stroke, voice) {
    const up = event.step % 4 === 2 || (event.muted && stroke % 2 === 0);
    const lag = (metal ? 0.003 : 0.005) + 0.003 * (1 + Math.sin(stroke * 1.87));
    const accent = (up ? 0.94 : 1.04) * (event.muted ? 1.14 : 1);
    for (let side = 0; side < 2; side++) {
      const alternate = event.muted
        ? (stroke + side) % 2 === 0
        : (stroke + side * 2) % 5 === 0;
      const { id, rate } = guitarHit({ ...event, take: side + 1 }, alternate);
      const timing =
        (side === Math.floor(stroke / 4) % 2 ? 0 : lag) +
        ((stroke + event.note + side) % 4) * 0.00045;
      const pressure = 1 + Math.sin(stroke * 2.3 + side * 4.7) * 0.0013;
      voice(bank.get(id), rate * pressure, amps[side], time + timing, accent);
    }
  };
}
