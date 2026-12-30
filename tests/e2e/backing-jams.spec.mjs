// SPDX-License-Identifier: MPL-2.0
import { expect, test } from './practice-test.mjs';

function jamOption(page, name) {
  return page.locator('#backing-harmony').getByRole('radio', { name, exact: true });
}

test('songs keep three controls above three switches across styles and screen sizes', async ({
  page,
  browserName,
}) => {
  await page.goto('/?key=A&scale=minor-pentatonic&style=blues&bpm=220#backing-tracks');
  const settings = page.locator('#backing-options');
  const style = settings.locator('#backing-style-trigger');
  const tempo = settings.locator('#backing-tempo-trigger');
  const volume = settings.locator('#backing-volume-trigger');
  const switches = page.locator('#backing-switches');
  const rows = switches.getByRole('radiogroup');
  const next =
    browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  const selected = (name) => switches.locator(`#backing-${name} input:checked`);
  const order = [
    style,
    tempo,
    volume,
    selected('groove'),
    selected('intensity'),
    selected('progressions'),
  ];
  for (let i = 1; i < order.length; i++) {
    await order[i - 1].press(next);
    await expect(order[i]).toBeFocused();
  }
  for (const [width, genre] of [
    [1360, 'Blues'],
    [390, 'Jazz swing'],
    [320, 'Rock'],
  ]) {
    await page.setViewportSize({ width, height: 800 });
    await style.click();
    await page.getByRole('option', { name: genre, exact: true }).click();
    await expect(style).toHaveText(genre);
    await expect(page.locator('#backing-harmony')).toBeHidden();
    await expect(rows).toHaveCount(3);
    const [genreBox, speed, level] = await Promise.all(
      [style, tempo, volume].map((control) => control.boundingBox()),
    );
    expect(speed.y).toBeCloseTo(genreBox.y, 0);
    expect(speed.x).toBeGreaterThan(genreBox.x + genreBox.width);
    expect(level.y).toBeCloseTo(speed.y, 0);
    expect(level.x).toBeGreaterThan(speed.x + speed.width);
    let bottom = level.y + level.height;
    for (const [index, name] of ['Groove', 'Intensity', 'Progression'].entries()) {
      const row = rows.nth(index);
      await expect(row).toHaveAccessibleName(name);
      const { y, height } = await row.boundingBox();
      expect(y).toBeGreaterThanOrEqual(bottom);
      bottom = y + height;
    }
    for (const section of [settings, switches]) {
      expect(await section.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(
        true,
      );
    }
  }
  await page.goto('/?key=A&scale=minor-blues&style=blues&jam=song');
  await expect(page.locator('#backing-harmony')).toBeHidden();
  await expect(rows).toHaveCount(3);
  await page.goto('/?key=A&scale=minor-7');
  await expect(rows).toHaveCount(2);
  await expect(rows.first()).toHaveAccessibleName('Groove');
  await expect(rows.last()).toHaveAccessibleName('Intensity');
});

test('dominant blues links keep Harmony between Intensity and Progression', async ({
  page,
  browserName,
}) => {
  await page.goto('/?key=A&scale=minor-pentatonic&style=blues&jam=dominant&bpm=220');
  const settings = page.locator('#backing-options');
  const style = settings.locator('#backing-style-trigger');
  const tempo = settings.locator('#backing-tempo-trigger');
  const volume = settings.locator('#backing-volume-trigger');
  const intensity = page.locator('#backing-intensity');
  const harmony = page.getByRole('radiogroup', { name: 'Harmony' });
  const progressions = page.locator('#backing-progressions');
  const dominant = jamOption(page, 'Dominant blues');
  await expect(page.locator('#backing-harmony-label')).toBeVisible();
  await expect(harmony.getByRole('radio')).toHaveCount(4);
  await expect(dominant).toBeChecked();
  // macOS WebKit includes buttons in keyboard navigation with Option-Tab.
  const next =
    browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab';
  await style.press(next);
  await expect(tempo).toBeFocused();
  await tempo.press(next);
  await expect(volume).toBeFocused();
  await intensity.locator('input:checked').press(next);
  await expect(dominant).toBeFocused();
  await dominant.press(next);
  await expect(progressions.locator('input:checked')).toBeFocused();
  for (const width of [1360, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const [genre, speed, level, dynamics, jam, progression] = await Promise.all(
      [style, tempo, volume, intensity, harmony, progressions].map((field) =>
        field.boundingBox(),
      ),
    );
    expect(speed.y).toBeCloseTo(genre.y, 0);
    expect(speed.x).toBeGreaterThan(genre.x + genre.width);
    expect(level.y).toBeCloseTo(speed.y, 0);
    expect(level.x).toBeGreaterThan(speed.x + speed.width);
    expect(jam.y).toBeGreaterThanOrEqual(dynamics.y + dynamics.height);
    expect(progression.y).toBeGreaterThanOrEqual(jam.y + jam.height);
    for (const row of [settings, harmony]) {
      expect(await row.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
    }
  }
});

test('a vamp keeps the selected progression for a return to the song, links and favorites', async ({
  page,
}) => {
  await page.goto('/?key=C&scale=dorian&style=funk&bpm=83&jam=one#backing-tracks');
  const harmony = page.getByRole('radiogroup', { name: 'Harmony' });
  const song = jamOption(page, 'Song');
  const one = jamOption(page, '1 chord');
  const two = jamOption(page, '2 chords');
  const bars = page.locator('#backing-bars button');
  const progressions = page.locator('#backing-progressions');
  await expect(harmony.getByRole('radio')).toHaveCount(3);
  await expect(one).toBeChecked();
  await song.check();
  await expect(song).toBeChecked();
  await expect(song).toHaveAttribute('title', 'Cm7 × 2 · F9 × 2');
  await expect(two).toHaveAttribute('title', 'Cm7 × 3 · F9');
  const third = progressions.locator('input[value="2"]');
  await third.check();
  await expect(bars).toHaveCount(8);
  await two.check();
  await expect(two).toBeFocused();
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
  await expect(two).toBeChecked();
  await two.press('ArrowLeft');
  await expect(one).toBeFocused();
  await expect(one).toBeChecked();
  await expect(bars).toHaveText(['Cm7', 'Cm7', 'Cm7', 'Cm7']);
  await page.reload();
  await expect(one).toBeChecked();
  await expect(page.locator('#backing-play')).toHaveAccessibleName('Play backing track');
  await one.press('ArrowLeft');
  await expect(song).toBeFocused();
  await expect(song).toBeChecked();
  await expect(bars).toHaveCount(8);
  await expect(third).toBeChecked();
  expect(new URL(page.url()).searchParams.has('jam')).toBe(false);
  await page.reload();
  await expect(page.locator('#backing-harmony')).toBeHidden();
  await expect(third).toBeChecked();
});

test('dominant blues is optional and cannot override fixed chords or a custom scale', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-blues&style=blues&jam=dominant#backing-tracks');
  const harmony = page.locator('#backing-harmony');
  const dominant = harmony.locator('input[value="dominant"]');
  const bars = page.locator('#backing-bars button');
  await expect(dominant).toBeChecked();
  await expect(bars).toHaveCount(12);
  await expect(bars.first()).toHaveText('A7');
  await expect(bars.nth(1)).toHaveText('D7');
  await page.locator('#backing-progressions input[value="1"]').check();
  await expect(bars.nth(1)).toHaveText('A7');
  await jamOption(page, 'Song').check();
  await expect(bars.nth(1)).toHaveText('Am7');
  await page.goto('/?key=A&scale=natural-minor&style=blues&jam=dominant');
  await expect(harmony).toBeHidden();
  await expect(harmony.locator('input[value="song"]')).toBeChecked();
  await expect(dominant).toBeHidden();
  await expect(dominant).toBeDisabled();
  await expect(bars.first()).toHaveText('Am7');
  for (const [query, chord] of [
    ['scale=minor-7', 'Am7'],
    ['formula=1+b3+4+5+b7', 'A7sus'],
  ]) {
    await page.goto('/?key=A&style=blues&jam=dominant&' + query);
    await expect(harmony).toBeHidden();
    await expect(page.locator('#backing-harmony-label')).toBeHidden();
    await expect(page.locator('#backing-progressions')).toBeHidden();
    await expect(bars).toHaveText(Array(4).fill(chord));
  }
});

test('changing harmony during playback waits for the downbeat even at the same progression index', async ({
  page,
}) => {
  await page.goto(
    '/?key=A&scale=minor-pentatonic&instrument=bass&bpm=80&jam=two#backing-tracks',
  );
  await jamOption(page, 'Song').check();
  const harmony = page.locator('#backing-harmony');
  const bars = page.locator('#backing-bars button');
  const play = page.locator('#backing-play');
  const pitch = page.locator('#backing-pitch');
  await bars.nth(1).click();
  await play.click();
  await expect(pitch).toHaveText('D');
  await jamOption(page, '1 chord').check();
  await expect(harmony).toHaveAttribute('aria-busy', 'true');
  await expect(bars).toHaveCount(12);
  await expect(pitch).toHaveText('D');
  await jamOption(page, '2 chords').check();
  await expect(harmony).toHaveAttribute('aria-busy', 'false');
  await expect(jamOption(page, '2 chords')).toBeChecked();
  await expect(pitch).toHaveText('A');
  await expect(bars).toHaveText(['Am7', 'Am7', 'Dm7', 'Dm7']);
  await expect(page.locator('#backing-tracks')).toHaveClass(/playing/);
  await jamOption(page, 'Dominant blues').check();
  await play.click();
  await expect(jamOption(page, 'Dominant blues')).toBeChecked();
  await expect(bars.first()).toHaveText('A7');
  await expect(bars).toHaveCount(12);
  await expect(pitch).toBeHidden();
});

test('a phone can switch jam types and keep the current one when changing languages', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/?key=C&scale=dorian&jam=one#backing-tracks');
  await jamOption(page, '2 chords').check();
  await page.locator('#language').selectOption('pt');
  await expect(page.locator('#backing-harmony')).toHaveAccessibleName('Harmonia');
  await expect(jamOption(page, '2 acordes')).toBeChecked();
  await jamOption(page, '1 acorde').check();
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
  await page.goto(
    '/?key=A&scale=minor-pentatonic&style=blues&bpm=48&jam=one#backing-tracks',
  );
  await jamOption(page, 'Song').check();
  const play = page.locator('#backing-play');
  const harmony = page.locator('#backing-harmony');
  await play.click();
  await expect(page.locator('#backing-pitch')).toHaveText('A');
  await jamOption(page, '2 chords').check();
  await expect(harmony).toHaveAttribute('aria-busy', 'true');
  await page.getByRole('radio', { name: 'D', exact: true }).check();
  await expect(jamOption(page, '2 chords')).toBeChecked();
  await expect(harmony).toHaveAttribute('aria-busy', 'false');
  await expect(page.locator('#backing-bars button')).toHaveText([
    'Dm7',
    'Dm7',
    'Gm7',
    'Gm7',
  ]);
  await expect(page.locator('#backing-pitch')).toHaveText('D');
  await play.click();
});
