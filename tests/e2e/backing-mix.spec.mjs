// SPDX-License-Identifier: MPL-2.0
import { expect, test } from './practice-test.mjs';

test('guitar and bass remember independent local mixes across instrument changes and shared links', async ({
  page,
}) => {
  const trigger = page.locator('#backing-volume-trigger');
  const context = page.locator('#backing-context');
  const bass = page.getByRole('slider', { name: 'Bass', exact: true });
  await page.goto('/?key=C&scale=dorian&instrument=guitar#backing-tracks');
  const link = page.url();
  await trigger.click();
  await expect(bass).toHaveValue('100');
  await bass.press('ArrowLeft');
  await expect(bass).toHaveAttribute('aria-valuetext', '99%');
  await page.getByRole('slider', { name: 'Chords' }).press('Home');
  await expect(context).toContainText('Drums + Bass');
  await expect(page).toHaveURL(link);

  await page.keyboard.press('Escape');
  await page.locator('#instrument-toggle').click();
  await page.getByRole('radio', { name: 'Bass', exact: true }).check();
  await page.keyboard.press('Escape');
  await expect(context).toHaveText('C Dorian · No bass');
  await trigger.click();
  await expect(bass).toHaveValue('0');
  await bass.press('End');
  await expect(context).toHaveText('C Dorian');
  await page.goto('/?instrument=bass&key=D&scale=dorian&style=funk#backing-tracks');
  await trigger.click();
  await expect(bass).toHaveValue('100');
  await page.getByRole('button', { name: 'Reset mix' }).click();
  await expect(bass).toHaveValue('0');
  await page.goto(link);
  await trigger.click();
  await expect(bass).toHaveValue('99');
  await expect(page.getByRole('slider', { name: 'Chords' })).toHaveValue('0');
});

test('live part changes and reset reach the audio output without restarting playback', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.meters = [];
    window.AudioContext = class extends AudioContext {
      createAnalyser() {
        const meter = super.createAnalyser();
        window.meters.push(meter);
        return meter;
      }
    };
  });
  const peak = () =>
    page.evaluate(() => {
      const meter = window.meters[0];
      if (!meter) return 0;
      const samples = new Float32Array(meter.fftSize);
      meter.getFloatTimeDomainData(samples);
      return Math.max(...samples.map(Math.abs));
    });
  await page.goto(
    '/?key=E&scale=natural-minor&instrument=bass&style=rock#backing-tracks',
  );
  const play = page.locator('#backing-play');
  const trigger = page.locator('#backing-volume-trigger');
  const popup = page.locator('#backing-volume-popup');
  const context = page.locator('#backing-context');
  await play.click();
  await expect.poll(peak, { timeout: 10000 }).toBeGreaterThan(0.001);
  await trigger.click();
  await popup.locator('[data-step="50"]').click();
  await popup.getByRole('slider', { name: 'Chords' }).press('Home');
  await expect(context).toContainText('Drums only');
  await popup.getByRole('slider', { name: 'Drums' }).press('Home');
  await expect(popup.getByRole('status')).toHaveText('All parts muted');
  await expect(trigger).toHaveText('0%');
  await expect.poll(peak).toBeLessThan(0.00001);
  await popup.getByRole('button', { name: 'Reset mix' }).click();
  await expect.poll(peak).toBeGreaterThan(0.001);
  await expect(trigger).toHaveText('50%');
  await expect(context).toContainText('No bass');
  expect(await page.evaluate(() => window.meters.length)).toBe(1);
  await play.click();
});

test('the localized mixer and its silence message fit a narrow screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/pt/?instrument=bass&scale=dorian#backing-tracks');
  await page.locator('#backing-volume-trigger').click();
  const popup = page.locator('#backing-volume-popup');
  await popup.getByRole('slider', { name: 'Acordes' }).press('Home');
  await popup.getByRole('slider', { name: 'Bateria' }).press('Home');
  await expect(popup.getByRole('status')).toHaveText('Todos os instrumentos silenciados');
  await expect(popup).toBeInViewport({ ratio: 1 });
  expect(await popup.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(
    true,
  );
  await popup.getByRole('button', { name: 'Redefinir mix' }).click();
  await expect(popup.getByRole('slider', { name: 'Baixo', exact: true })).toHaveValue(
    '0',
  );
});
