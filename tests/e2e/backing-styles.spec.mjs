// SPDX-License-Identifier: MPL-2.0

import { expect, test } from './practice-test.mjs';

const styles = ['Blues', 'Bossa nova', 'Funk', 'Jazz swing', 'Metal', 'Rock', 'Soul'];

// Composite translucent controls over the panel before comparing their text.
function colors(element) {
  const ctx = document.createElement('canvas').getContext('2d');
  function luminance(color) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data, (channel) => {
      const s = channel / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const panel = element.closest('#backing-tracks');
  if (panel && panel !== element) luminance(getComputedStyle(panel).backgroundColor);
  const style = getComputedStyle(element);
  const background = luminance(style.backgroundColor);
  const text = luminance(style.color);
  const contrast =
    (Math.max(background, text) + 0.05) / (Math.min(background, text) + 0.05);
  return { background, contrast };
}

for (const theme of ['light', 'dark']) {
  test(`backing controls and chords stay readable across all seven styles in ${theme} mode`, async ({
    page,
  }) => {
    // Exercise every menu selection and sample the rendered contrast of each chart.
    test.slow();
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?key=A&scale=major-pentatonic#fretboard');
    const style = page.locator('#backing-style-trigger');
    const bars = page.locator('#backing-bars button');
    if (theme === 'dark') {
      await style.click();
      await page.getByRole('option', { name: 'Soul', exact: true }).click();
      await bars.nth(2).click();
      await page.locator('#theme-toggle').click();
      await expect(style).toHaveText('Soul');
      await expect(bars.nth(2)).toHaveAttribute('aria-current', 'step');
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    async function checkSurface(surface) {
      await expect(surface).toBeVisible();
      const { background, contrast } = await surface.evaluate(colors);
      if (theme === 'light') expect(background).toBeGreaterThan(0.5);
      else expect(background).toBeLessThan(0.2);
      expect(contrast).toBeGreaterThanOrEqual(4.5);
    }
    await checkSurface(page.locator('#backing-tracks'));
    for (const control of ['style', 'tempo', 'volume']) {
      await page.locator(`#backing-${control}-trigger`).click();
      await checkSurface(
        page.locator(control === 'style' ? '.choice-popup' : `#backing-${control}-popup`),
      );
      await page.keyboard.press('Escape');
    }
    for (const name of styles) {
      await style.click();
      await page.getByRole('option', { name, exact: true }).click();
      const chord = await page.locator('#backing-chord').evaluate(colors);
      expect(chord.contrast, `${theme} ${name} chord`).toBeGreaterThanOrEqual(3);
      for (const bar of [bars.first(), bars.last()]) {
        const { contrast } = await bar.evaluate(colors);
        expect(contrast, `${theme} ${name} bar`).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
}

test('the initial style fits the mode and changing modes preserves the edited preset', async ({
  page,
}) => {
  await page.goto('/?key=E&scale=phrygian#fretboard');
  const style = page.locator('#backing-style-trigger');
  const groove = page.locator('#backing-groove');
  const slow = groove.getByRole('radio', { name: 'Slow blues' });
  const light = page.locator('#backing-intensity').getByRole('radio', { name: 'Light' });
  const tempo = page.locator('#backing-tempo-trigger');
  const options = page.getByRole('listbox').getByRole('option');
  await expect(style).toHaveText('Metal');
  await expect(groove.getByRole('radio', { name: 'Gallop' })).toBeChecked();
  await expect(tempo).toHaveText('148 BPM');
  await style.click();
  await expect(options).toHaveText(styles);
  await expect(options.nth(4)).toBeFocused();
  await page.getByRole('option', { name: 'Blues', exact: true }).click();
  await slow.check();
  await light.check();
  await tempo.click();
  await page.locator('#backing-faster').click();
  await page.keyboard.press('Escape');
  const progression = page.locator('#backing-progressions input[value="1"]');
  await progression.check();
  await page.locator('#scale-results [data-scale="dorian"]').click();
  await expect(style).toHaveText('Blues');
  await expect(slow).toBeChecked();
  await expect(light).toBeChecked();
  await expect(tempo).toHaveText('67 BPM');
  await expect(progression).toBeChecked();
  await style.click();
  await expect(options).toHaveText(styles);
  await expect(options.first()).toHaveAttribute('aria-selected', 'true');
  await expect(options.first()).toBeFocused();
});

test('a shared custom formula opens with the same recommendation as its arpeggio', async ({
  page,
}) => {
  for (const scale of ['major-7', 'custom&formula=1+3+5+7']) {
    await page.goto('/?key=C&scale=' + scale + '#fretboard');
    await expect(page.locator('#backing-style-trigger')).toHaveText('Bossa nova');
    await expect(page.locator('#backing-tempo-trigger')).toHaveText('96 BPM');
    await expect(page.getByRole('radio', { name: 'Soft', exact: true })).toBeChecked();
    await expect(
      page.locator('#backing-intensity').getByRole('radio', { name: 'Light' }),
    ).toBeChecked();
    await expect(page.locator('#backing-progressions')).toBeHidden();
    await expect(page.locator('#backing-style option')).toHaveText(styles);
  }
});

test('the chart and opening settings follow bebop, symmetric and pentatonic scales', async ({
  page,
}) => {
  for (const [id, style, groove, bpm, first, last] of [
    ['bebop-major', 'Jazz swing', 'Bebop', 160, 'C6', 'G9'],
    ['whole-tone', 'Jazz swing', 'Two-feel', 116, 'Caug', 'B♭aug'],
    ['major-pentatonic', 'Blues', 'Shuffle', 88, 'C7', 'G7'],
  ]) {
    await page.goto('/?key=C&scale=' + id + '#fretboard');
    await expect(page.locator('#backing-style-trigger')).toHaveText(style);
    await expect(page.locator('#backing-tempo-trigger')).toHaveText(bpm + ' BPM');
    await expect(
      page.locator('#backing-groove').getByRole('radio', { name: groove }),
    ).toBeChecked();
    await expect(page.locator('#backing-progressions')).toBeVisible();
    const bars = page.locator('#backing-bars button');
    await expect(bars.first()).toHaveText(first);
    await expect(bars.last()).toHaveText(last);
  }
});

test('all seven styles fit together when there is room, even with the trigger mid-screen', async ({
  page,
}) => {
  for (const [width, height] of [
    [1360, 900],
    [375, 540],
    [568, 300],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto('/?scale=major-pentatonic#fretboard');
    const trigger = page.locator('#backing-style-trigger');
    await trigger.evaluate((el) =>
      el.scrollIntoView({ block: 'center', behavior: 'instant' }),
    );
    await trigger.click();
    const list = page.getByRole('listbox');
    const choices = list.getByRole('option');
    await expect(choices).toHaveText(styles);
    await expect(choices.first()).toBeFocused();
    await choices.last().click();
    await expect(trigger).toHaveText('Soul');
    await trigger.click();
    await expect(choices.last()).toBeFocused();
    await expect(list).toBeInViewport({ ratio: 0.99 });
    expect(await list.evaluate((box) => box.scrollHeight <= box.clientHeight + 1)).toBe(
      height >= 540,
    );
    if (height >= 540) {
      await expect(choices.first()).toBeInViewport({ ratio: 0.99 });
      await expect(choices.last()).toBeInViewport({ ratio: 0.99 });
    }
    await page.keyboard.press('Home');
    await expect(choices.first()).toBeInViewport({ ratio: 0.99 });
    await page.keyboard.press('Escape');
  }
});

test('stars follow the style across families without changing the selected scale', async ({
  page,
}) => {
  await page.goto('/?key=E&scale=natural-minor#fretboard');
  const results = page.locator('#scale-results');
  const chosen = results.locator('[aria-pressed="true"]');
  const style = page.locator('#backing-style-trigger');
  const family = page.locator('#scale-family-trigger');
  const picker = page.getByRole('listbox');
  const star = (id) => results.locator('[data-scale="' + id + '"] .fa-star');
  await expect(chosen).toHaveAccessibleName('Natural minor (Aeolian)');
  await expect(chosen).toHaveAccessibleDescription(/Best for Rock/);
  await expect(star('natural-minor')).toBeVisible();
  await expect(star('harmonic-minor')).toHaveCount(0);
  await style.click();
  await picker.getByRole('option', { name: 'Metal' }).click();
  await expect(star('harmonic-minor')).toBeVisible();
  await expect(star('major')).toHaveCount(0);
  await expect(chosen).toHaveAccessibleDescription(/Best for Metal/);
  await expect(chosen.locator('.scale-choice-check')).toBeVisible();
  await expect(page.locator('#scale-recommendation')).toHaveText('Best for Metal');
  await family.click();
  await picker.getByRole('option', { name: 'Best for Metal' }).click();
  await expect(results.locator('.fa-star')).toHaveCount(6);
  await expect(star('phrygian-dominant')).toBeVisible();
  await style.click();
  await picker.getByRole('option', { name: 'Funk' }).click();
  await expect(family).toHaveText('Best for Funk');
  await expect(star('phrygian-dominant')).toHaveCount(0);
  await expect(star('dorian')).toBeVisible();
  await expect(page.locator('#fretboard-heading')).toHaveText('E Natural minor');
  await results.getByRole('button', { name: 'Dorian' }).click();
  await expect(chosen).toHaveAccessibleName('Dorian');
  await expect(chosen).toHaveAccessibleDescription(/Best for Funk/);
  await expect(style).toHaveText('Funk');
  await page.locator('#language').selectOption('pt');
  await expect(family).toHaveText('Ideais para Funk');
  await expect(chosen).toHaveAccessibleDescription(/Ideais para Funk/);
  await expect(
    page.getByRole('group', { name: 'Progresso da música' }).locator('[aria-current]'),
  ).toHaveText('Verso');
});
