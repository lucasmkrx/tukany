// SPDX-License-Identifier: MPL-2.0

import { expect, test } from './practice-test.mjs';

test('the browser renders every part, including stereo guitars, and silences bass releases in bass practice', async ({
  page,
}) => {
  await page.goto('/');
  const renders = await page.evaluate(async () => {
    const { chartSamples, createBand, levels, loadBank } =
      await import('./src/backing-band.mjs');
    const { backingChart } = await import('./src/backing-chart.mjs');
    const { arrange } = await import('./src/backing-grooves.mjs');
    const { selection } = await import('./src/music.mjs');
    const state = selection({ root: 9, scale: 'minor-blues' });
    const bank = new Map();
    async function render(groove, part, muteBass = false) {
      const { bars } = backingChart(state, groove);
      const ctx = new OfflineAudioContext(2, 96000, 48000);
      await loadBank(ctx, chartSamples(bars, groove), bank);
      const band = createBand(ctx, bank, muteBass ? { ...levels, bass: 0 } : levels);
      const events = arrange({
        groove,
        chord: bars[0],
        bpm: 120,
        intensity: 2,
        bar: 0,
        pass: 0,
      });
      for (const e of events) if (!part || e.part === part) band.play(e, e.offset);
      const output = await ctx.startRendering();
      const left = output.getChannelData(0);
      const right = output.getChannelData(1);
      let peak = 0,
        difference = 0;
      for (let i = 0; i < output.length; i++) {
        peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
        difference = Math.max(difference, Math.abs(left[i] - right[i]));
      }
      band.dispose();
      return { peak, difference };
    }
    const results = {
      drums: await render('funk', 'drums'),
      piano: await render('funk', 'keys'),
      bass: await render('funk', 'bass'),
      rock: await render('rock', 'keys'),
      metal: await render('metal', 'keys'),
      muted: await render('funk', 'bass', true),
    };
    for (const groove of ['rock', 'blues', 'metal', 'bossa', 'funk', 'soul', 'swing'])
      results[groove + ' mix'] = await render(groove);
    return results;
  });
  for (const [name, sound] of Object.entries(renders)) {
    if (name === 'muted') {
      expect(sound.peak).toBe(0);
      continue;
    }
    expect(sound.peak, name).toBeGreaterThan(0.01);
    expect(sound.peak, name).toBeLessThan(1);
    if (name !== 'bass') expect(sound.difference, name).toBeGreaterThan(0.001);
  }
});

test('fast kicks leave space for accents and a new pick damps the previous guitar tail', async ({
  page,
}) => {
  await page.goto('/');
  const { kicks, ringing, damped } = await page.evaluate(async () => {
    const { createBand, loadBank, sampleFor } = await import('./src/backing-band.mjs');
    const kick = { part: 'drums', groove: 'metal', name: 'kick', stroke: 0, vel: 0.35 };
    const pick = {
      part: 'keys',
      guitar: 'rock',
      note: 40,
      step: 0,
      vel: 0.3,
      duration: 0.195,
    };
    const bank = await loadBank(new OfflineAudioContext(2, 1, 48000), [
      sampleFor(kick).id,
      'guitar/rock-left',
      'guitar/rock-right',
      ...[1, 2].map((take) => sampleFor({ ...pick, take }).id),
    ]);
    async function render(play) {
      const ctx = new OfflineAudioContext(2, 48000, 48000);
      const band = createBand(ctx, bank);
      play(band);
      const output = (await ctx.startRendering()).getChannelData(0);
      band.dispose();
      return (ms) =>
        output.subarray(ms * 48, (ms + 40) * 48).reduce((sum, v) => sum + v * v, 0);
    }
    const energy = await render((band) => {
      // Let the browser's compressor settle before comparing identical hits.
      band.play({ ...kick, step: 0, vel: 0.05 }, 0);
      for (const [time, step] of [
        [0.4, 0],
        [0.49, 1],
        [0.58, 4],
        [0.95, 8],
      ])
        band.play({ ...kick, step }, time);
    });
    async function tail(repick) {
      const energy = await render((band) => {
        band.play(pick, 0);
        // A silent second attack isolates the decay of the first stroke.
        if (repick) band.play({ ...pick, step: 2, vel: 0 }, 0.2);
      });
      return energy(220);
    }
    return {
      kicks: [408, 498, 588, 958].map(energy),
      ringing: await tail(false),
      damped: await tail(true),
    };
  });
  const [isolated, quick, accent, recovered] = kicks;
  expect(quick).toBeGreaterThan(0);
  expect(quick).toBeLessThan(accent);
  expect(accent).toBeLessThan(isolated);
  expect(recovered / isolated).toBeCloseTo(1, 1);
  expect(damped).toBeLessThan(ringing * 0.5);
});
