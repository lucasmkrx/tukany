// SPDX-License-Identifier: MPL-2.0
import { expect, test } from './practice-test.mjs';

async function chooseJam(page, name) {
  await page.locator('#backing-jam').click();
  await page.getByRole('option', { name }).click();
}

test('a vamp keeps the selected progression for a return to the song, links and favorites', async ({
  page,
}) => {
  await page.goto('/?key=C&scale=dorian&style=funk&bpm=83#backing-tracks');
  const trigger = page.locator('#backing-jam');
  const bars = page.locator('#backing-bars button');
  const progressions = page.locator('#backing-progressions');
  await expect(trigger).toHaveAccessibleName('Harmony Song');
  await trigger.press('ArrowDown');
  const options = page.getByRole('listbox', { name: 'Harmony' }).getByRole('option');
  await expect(options).toHaveCount(3);
  await expect(options.first()).toContainText('Cm7 × 2 · F9 × 2');
  await expect(options.last()).toContainText('Cm7 × 3 · F9');
  await page.keyboard.press('Escape');
  const third = progressions.locator('input[value="2"]');
  await third.check();
  await expect(bars).toHaveCount(8);
  await chooseJam(page, '2 chords');
  await expect(trigger).toBeFocused();
  await expect(bars).toHaveText(['Cm7', 'Cm7', 'Cm7', 'F9']);
  await expect(progressions).toBeHidden();
  await expect(page.locator('#backing-tempo-trigger')).toHaveText('83 BPM');
  await expect(page).toHaveURL(/progression=3&jam=two/);
  await page.locator('#favorites-open').click();
  await page.locator('#favorite-save').click();
  const favorite = page.locator('#favorites-list a');
  await expect(favorite).toContainText('2 chords');
  await expect(favorite).toHaveAttribute('href', /jam=two/);
  await page.keyboard.press('Escape');
  await page.goto('/');
  await expect(trigger).toHaveText('2 chords');
  await chooseJam(page, '1 chord');
  await expect(bars).toHaveText(['Cm7', 'Cm7', 'Cm7', 'Cm7']);
  await page.reload();
  await expect(trigger).toHaveText('1 chord');
  await expect(page.locator('#backing-play')).toHaveAccessibleName('Play backing track');
  await chooseJam(page, 'Song');
  await expect(bars).toHaveCount(8);
  await expect(third).toBeChecked();
  expect(new URL(page.url()).searchParams.has('jam')).toBe(false);
});

test('dominant blues is optional and cannot override fixed chords or a custom scale', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-blues&style=blues&jam=dominant#backing-tracks');
  const trigger = page.locator('#backing-jam');
  const bars = page.locator('#backing-bars button');
  await expect(trigger).toHaveText('Dominant blues');
  await expect(bars).toHaveCount(12);
  await expect(bars.first()).toHaveText('A7');
  await expect(bars.nth(1)).toHaveText('D7');
  await page.locator('#backing-progressions input[value="1"]').check();
  await expect(bars.nth(1)).toHaveText('A7');
  await chooseJam(page, 'Song');
  await expect(bars.nth(1)).toHaveText('Am7');
  await page.goto('/?key=A&scale=natural-minor&style=blues&jam=dominant');
  await expect(trigger).toHaveText('Song');
  await expect(bars.first()).toHaveText('Am7');
  for (const [query, chord] of [
    ['scale=minor-7', 'Am7'],
    ['formula=1+b3+4+5+b7', 'A7sus'],
  ]) {
    await page.goto('/?key=A&style=blues&jam=dominant&' + query);
    await expect(trigger).toBeHidden();
    await expect(page.locator('#backing-progressions')).toBeHidden();
    await expect(bars).toHaveText(Array(4).fill(chord));
  }
});

test('changing harmony during playback waits for the downbeat even at the same progression index', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-pentatonic&instrument=bass&bpm=80#backing-tracks');
  const trigger = page.locator('#backing-jam');
  const bars = page.locator('#backing-bars button');
  const play = page.locator('#backing-play');
  const pitch = page.locator('#backing-pitch');
  await bars.nth(1).click();
  await play.click();
  await expect(pitch).toHaveText('D');
  await chooseJam(page, '1 chord');
  await expect(trigger).toHaveAttribute('aria-busy', 'true');
  await expect(bars).toHaveCount(12);
  await expect(pitch).toHaveText('D');
  await chooseJam(page, '2 chords');
  await expect(trigger).toHaveAttribute('aria-busy', 'false');
  await expect(pitch).toHaveText('A');
  await expect(bars).toHaveText(['Am7', 'Am7', 'Dm7', 'Dm7']);
  await expect(page.locator('#backing-tracks')).toHaveClass(/playing/);
  await chooseJam(page, 'Dominant blues');
  await play.click();
  await expect(trigger).toHaveText('Dominant blues');
  await expect(bars.first()).toHaveText('A7');
  await expect(bars).toHaveCount(12);
  await expect(pitch).toBeHidden();
});

test('a phone can switch jam types and keep the current one when changing languages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/?key=C&scale=dorian#backing-tracks');
  await chooseJam(page, '2 chords');
  await page.locator('#language').selectOption('pt');
  await expect(page.locator('#backing-jam')).toHaveAccessibleName('Harmonia 2 acordes');
  await chooseJam(page, '1 acorde');
  await expect(page.locator('#backing-bars button')).toHaveText([
    'Cm7',
    'Cm7',
    'Cm7',
    'Cm7',
  ]);
  const panel = page.locator('#backing-tracks');
  expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(
    true,
  );
});

test('transposing before a queued change uses the new root and requested harmony', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-pentatonic&style=blues&bpm=48#backing-tracks');
  const play = page.locator('#backing-play');
  const jam = page.locator('#backing-jam');
  await play.click();
  await expect(page.locator('#backing-pitch')).toHaveText('A');
  await chooseJam(page, '2 chords');
  await expect(jam).toHaveAttribute('aria-busy', 'true');
  await page.getByRole('radio', { name: 'D', exact: true }).check();
  await expect(jam).toHaveText('2 chords');
  await expect(jam).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#backing-bars button')).toHaveText([
    'Dm7',
    'Dm7',
    'Gm7',
    'Gm7',
  ]);
  await expect(page.locator('#backing-pitch')).toHaveText('D');
  await play.click();
});
