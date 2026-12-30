// SPDX-License-Identifier: MPL-2.0

import { createRequire } from 'node:module';
import { test, expect } from './practice-test.mjs';

const axePath = createRequire(import.meta.url).resolve('axe-core/axe.min.js');

async function checkAccessibility(page) {
  await page.evaluate(() => document.fonts.ready);
  const issues = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: {
        type: 'tag',
        values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'],
      },
    });
    return violations.map(({ id, nodes }) => ({
      id,
      examples: nodes
        .slice(0, 3)
        .map(({ target, failureSummary }) => [target, failureSummary]),
    }));
  });
  expect(issues).toEqual([]);
}

test.use({ reducedMotion: 'reduce' });

test('axe checks the explorer with a selected left-handed pattern', async ({ page }) => {
  await page.goto('/?key=C&hand=left&pattern=caged-major-1');
  await expect(page.locator('#pattern-summary')).toContainText('Frets 7–10');
  await page.addScriptTag({ path: axePath });
  await checkAccessibility(page);
});

test('the harmony switch and live mixer have accessible names and controls', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-pentatonic&style=blues&jam=two#backing-tracks');
  await page.addScriptTag({ path: axePath });
  const harmony = page.getByRole('radiogroup', { name: 'Harmony' });
  const dominant = harmony.getByRole('radio', { name: 'Dominant blues' });
  await dominant.check();
  await expect(dominant).toBeChecked();
  await checkAccessibility(page);
  const volume = page.locator('#backing-volume-trigger');
  await volume.click();
  await expect(volume).toHaveAttribute('aria-expanded', 'true');
  await checkAccessibility(page);
  await page.keyboard.press('Escape');
});

test.describe('touch controls', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('fretboard label controls stay tappable in each language on a small phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto('/?key=A&scale=minor-pentatonic');
    const labels = page.locator('#labels label');
    for (const language of ['de', 'es', 'fr', 'it', 'pt', 'en']) {
      await page.locator('#language').selectOption(language);
      for (const value of ['degrees', 'notes']) {
        const label = labels.filter({
          has: page.locator('input[value="' + value + '"]'),
        });
        await label.tap();
        await expect(label.locator('input')).toBeChecked();
      }
      await page.locator('.fretboard-options label:has(#allNotes)').tap();
      await expect(page.locator('#allNotes')).toBeChecked();
      await page.locator('.fretboard-options label:has(#allNotes)').tap();
      await expect(page.locator('#allNotes')).not.toBeChecked();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(320);
    }
  });

  test('axe checks dark search results and the favorites dialog', async ({ page }) => {
    await page.goto('/?key=A&scale=natural-minor');
    await page.locator('#theme-toggle').tap();
    await page.locator('#scale-search').fill('dorian');
    await expect(page.locator('[data-scale="dorian"]')).toBeVisible();
    await page.addScriptTag({ path: axePath });
    await checkAccessibility(page);
    await page.locator('#favorites-open').tap();
    await page.locator('#favorite-save').tap();
    await expect(page.locator('#favorites-list a')).toBeFocused();
    await checkAccessibility(page);
    await page.keyboard.press('Escape');
    await expect(page.locator('#favorites')).not.toBeVisible();
  });
});
