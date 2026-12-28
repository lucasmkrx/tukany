// SPDX-License-Identifier: MPL-2.0

import { expect, test } from './practice-test.mjs';

function states(page) {
  return page.evaluate(() => window.audioContexts.map((context) => context.state));
}

// Each Play builds a fresh analyser after the master gain. Read that mix
// directly so a moving chart or a previous session's tail can't pass the test.
async function expectMix(page, session) {
  await expect
    .poll(
      () =>
        page.evaluate((index) => {
          const meter = window.bandMeters[index];
          if (meter?.context.state !== 'running') return 0;
          const samples = new Float32Array(meter.fftSize);
          meter.getFloatTimeDomainData(samples);
          return Math.max(...samples.map(Math.abs));
        }, session),
      { intervals: [50, 100], timeout: 10000 },
    )
    .toBeGreaterThan(0.001);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.audioContexts = [];
    window.bandMeters = [];
    window.AudioContext = class extends AudioContext {
      constructor(options) {
        super(options);
        window.audioContexts.push(this);
      }
      createAnalyser() {
        const meter = super.createAnalyser();
        window.bandMeters.push(meter);
        return meter;
      }
    };
  });
  await page.goto('/?key=A&scale=minor-blues#backing-tracks');
  await page.locator('#backing-play').click();
  await expectMix(page, 0);
});

test('Stop suspends the band and both idle and immediate replays produce audio', async ({
  page,
}) => {
  const play = page.locator('#backing-play');
  await play.click();
  await expect.poll(() => states(page), { timeout: 2000 }).toEqual(['suspended']);
  await play.click();
  await expectMix(page, 1);

  // Stop and restart before the old session finishes fading out.
  await play.dblclick();
  await expectMix(page, 2);
  const clock = () => page.evaluate(() => window.audioContexts[0].currentTime);
  const start = await clock();
  await expect.poll(clock).toBeGreaterThan(start + 2);
  await expectMix(page, 2);
  expect(await states(page)).toEqual(['running']);
});

test('a late suspension cannot silence a newer Play', async ({ page }) => {
  const play = page.locator('#backing-play');
  await page.evaluate(() => {
    const [context] = window.audioContexts;
    const suspend = context.suspend.bind(context);
    context.suspend = () =>
      new Promise((resolve) => {
        window.finishSuspend = async () => {
          await suspend();
          resolve();
        };
      });
  });
  await play.click();
  await page.waitForFunction(() => Boolean(window.finishSuspend));
  await play.click();
  await expectMix(page, 1);
  await page.evaluate(() => window.finishSuspend());
  await expect.poll(() => states(page)).toEqual(['running']);
  await expectMix(page, 1);
});

test('only the fretboard goes idle after the last pluck and resumes on demand', async ({
  page,
}) => {
  const a = page.locator('#board [data-midi="57"]').first();
  const c = page.locator('#board [data-midi="60"]').first();
  await a.click();
  await expect(a).toHaveClass(/sounding/);
  await c.click();
  await expect(c).toHaveClass(/sounding/);
  await expect
    .poll(() => states(page), { timeout: 6500 })
    .toEqual(['running', 'suspended']);
  await expect(c).not.toHaveClass(/sounding/);
  await expectMix(page, 0);

  await a.click();
  await expect(a).toHaveClass(/sounding/);
  expect(await states(page)).toEqual(['running', 'running']);
});
