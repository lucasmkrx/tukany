// SPDX-License-Identifier: MPL-2.0
import { test, expect } from './practice-test.mjs';

test('legacy practice links keep every bar available and start at the first chord', async ({
  page,
}) => {
  await page.goto(
    '/?key=A&scale=minor-pentatonic&style=blues&bpm=180&loop=2-2&tones=1&countIn=1&speedup=5#backing-tracks',
  );
  const bars = page.locator('#backing-bars button');
  await expect(page.locator('#band-tools, #backing-countdown')).toHaveCount(0);
  await expect(bars.first()).toHaveAttribute('aria-current', 'step');
  await expect(page.locator('#backing-bars button:disabled')).toHaveCount(0);
  await expect(page.locator('#backing-progress')).toBeVisible();
  await expect(page.locator('#backing-tempo-value')).toHaveText('180 BPM');
  await bars.last().click();
  await expect(bars.last()).toHaveAttribute('aria-current', 'step');
  await page.locator('#backing-play').click();
  await expect(page.locator('#board .current-note').first()).toBeVisible();
  await expect(page.locator('#board .chord-tone')).toHaveCount(0);
  await page.locator('#backing-play').click();
  await expect(bars.first()).toHaveAttribute('aria-current', 'step');
});

test('band controls save music edits and reopen stopped on the home page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/?key=C#backing-tracks');
  await page.locator('#backing-style-trigger').click();
  await page.getByRole('option', { name: 'Funk', exact: true }).click();
  await page.locator('#backing-groove input[value="2"]').check();
  await page.locator('#backing-intensity input[value="0"]').check();
  await page.locator('#backing-progressions input[value="1"]').check();
  const params = new URL(page.url()).searchParams;
  expect(Object.fromEntries(params)).toMatchObject({
    style: 'funk',
    groove: '3',
    bpm: '112',
    intensity: '1',
    progression: '2',
  });
  await page.goto('/');
  await expect(page.locator('#backing-style-trigger')).toHaveText('Funk');
  await expect(page.locator('#backing-tempo-value')).toHaveText('112 BPM');
  await expect(page.locator('#backing-play')).toHaveAccessibleName('Play backing track');
  await expect(page.locator('#backing-groove input[value="2"]')).toBeChecked();
  await expect(page.locator('#backing-intensity input[value="0"]')).toBeChecked();
  await expect(page.locator('#backing-progressions input[value="1"]')).toBeChecked();
  await expect(page.locator('#backing-progress')).toBeVisible();
  await expect(page.locator('#backing-bars button:disabled')).toHaveCount(0);
});

test('a partial band link and a change of scale both retain the audible settings on reload', async ({
  page,
}) => {
  await page.goto('/?key=C&bpm=90');
  await page.locator('[data-pattern="caged-major-1"]').click();
  await page.reload();
  await expect(page.locator('#backing-bpm')).toHaveValue('90');
  await page.goto('/?key=C');
  const style = page.locator('#backing-style');
  await expect(style).toHaveValue('rock');
  await page.locator('#scale-results [data-scale="minor-pentatonic"]').click();
  await expect(page.locator('#fretboard-heading')).toHaveText('C Minor pentatonic');
  await expect(style).toHaveValue('rock');
  await page.reload();
  await expect(style).toHaveValue('rock');
});
