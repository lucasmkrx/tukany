// SPDX-License-Identifier: MPL-2.0

import { expect, test } from './practice-test.mjs';

test('search browses the full catalog and applies a match only when chosen', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=natural-minor');
  const field = page.getByRole('searchbox', { name: 'Search all scales' });
  const title = page.locator('#fretboard-heading');
  const results = page.locator('#scale-results');
  await field.fill('dorian');
  await expect(title).toHaveText('A Natural minor');
  await expect(
    results.getByRole('button', { name: 'Dorian', exact: true }),
  ).toBeVisible();
  await field.press('ArrowDown');
  await expect(results.locator('[data-scale="dorian"]')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  await field.fill('zzzz');
  await expect(page.locator('#scale-search-status')).toContainText('No matches');
  await field.press('Enter');
  await expect(title).toHaveText('A Natural minor');
  await field.fill('1 2 b3 4 5 6 b7');
  await field.press('Enter');
  await expect(title).toHaveText('A Dorian');
  await expect(field).toHaveValue('');
  await expect(results.locator('[aria-pressed="true"]')).toBeFocused();
  await expect(page.locator('#scale-family')).toHaveValue('major');
  await field.fill('pentatonic');
  await page.locator('#scale-family-trigger').click();
  await page.getByRole('option', { name: 'Common scales' }).click();
  await expect(field).toHaveValue('');
  await expect(results.getByRole('button')).toHaveCount(8);
  await expect(title).toHaveText('A Dorian');
});

test('compact search shares the family row on desktop and phone', async ({ page }) => {
  await page.goto('/?key=C&lang=pt');
  const field = page.getByRole('searchbox', { name: 'Buscar escalas' });
  const family = page.locator('#scale-family-trigger');
  await expect(field).toHaveAttribute('placeholder', 'Buscar');
  for (const width of [1360, 900, 390, 320]) {
    await page.setViewportSize({ width, height: 740 });
    const searchBox = await field.boundingBox();
    const familyBox = await family.boundingBox();
    expect(searchBox.x).toBeGreaterThanOrEqual(familyBox.x + familyBox.width);
    expect(searchBox.y + searchBox.height / 2).toBeCloseTo(
      familyBox.y + familyBox.height / 2,
      0,
    );
    expect(searchBox.x + searchBox.width).toBeLessThanOrEqual(width);
    expect(searchBox.width).toBeLessThanOrEqual(180);
    expect(searchBox.height).toBeGreaterThanOrEqual(40);
  }
  await field.fill('1 2 b3 4 5 6 b7');
  const active = await field.boundingBox();
  const menu = await family.boundingBox();
  expect(active.width).toBeGreaterThan(190);
  expect(active.x).toBeGreaterThan(menu.x + menu.width);
  await expect(family).toHaveAccessibleName(/Família/);
  await page.getByRole('button', { name: 'Limpar busca' }).click();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  await field.fill('dorico');
  await page.locator('#scale-results [data-scale="dorian"]').click();
  await expect(page.locator('#fretboard-heading')).toHaveText('C Dórico');
  await expect(field).toHaveValue('');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  ).toBe(true);
});

for (const [lang, query, name, favorites] of [
  ['ja', 'まいなーぺんた', 'マイナーペンタトニック', 'お気に入り'],
  ['zh', '小调五声', '小调五声音阶', '收藏夹'],
  ['ko', '마이너 펜타', '마이너 펜타토닉', '즐겨찾기'],
  ['id', 'pentatonik minor', 'Pentatonik minor', 'Favorit'],
  ['ru', 'МИНОРНАЯ ПЕНТА', 'Минорная пентатоника', 'Избранное'],
]) {
  test(`the ${lang} explorer searches in the local language and retains the selection on mobile`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/?key=A&scale=major&hand=left`);
    const field = page.locator('#scale-search');
    await expect(page.locator('#language')).toHaveValue(lang);
    await expect(page.locator('#favorites-open')).toHaveAccessibleName(favorites);
    await field.fill(query);
    const first = page.locator('#scale-results [data-scale]').first();
    await expect(first).toHaveText(name);
    // IME composition must not accidentally activate the first match.
    await field.dispatchEvent('keydown', { key: 'Enter', isComposing: true });
    await expect(field).toHaveValue(query);
    await field.press('Enter');
    const heading = page.locator('#fretboard-heading');
    await expect(heading).toHaveText('A ' + name);
    await page.setViewportSize({ width: 320, height: 740 });
    await page.reload();
    await expect(heading).toHaveText('A ' + name);
    await expect(page.locator('#staff-notation .staff-note').first()).toBeVisible();
    await page.locator('#offline-tools summary').click();
    await expect(page.locator('#offline-download')).not.toContainText(
      'Save all backing sounds',
    );
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(320);
    const sections = page.locator('#backing-progress button');
    await expect(sections).toHaveCount(5);
    const wrapped = await sections.evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const range = document.createRange();
          range.selectNodeContents(button);
          return (
            range.getBoundingClientRect().height >
            parseFloat(getComputedStyle(button).lineHeight) * 1.6
          );
        })
        .map((button) => button.textContent),
    );
    expect(wrapped).toEqual([]);
    expect(await page.locator('body').innerText()).not.toMatch(
      /undefined|\{(?:root|count|name|note|scale|strings)\}/,
    );
  });
}
