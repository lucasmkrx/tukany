// SPDX-License-Identifier: MPL-2.0

import { expect, test } from './practice-test.mjs';

const workspace = '/?instrument=guitar&key=A&scale=minor-pentatonic#fretboard';
const kick = '**/sounds/drums/kick1.wav*';
const black = 'rgb(0, 0, 0)';

async function chooseStyle(page, name) {
  await page.locator('#backing-style-trigger').click();
  await page.getByRole('option', { name, exact: true }).click();
}

function noteAppearance(notes) {
  return notes.evaluateAll((nodes) =>
    nodes.map((n) => {
      const { backgroundColor, color, opacity, boxShadow } = getComputedStyle(n);
      return { backgroundColor, color, opacity, boxShadow };
    }),
  );
}

async function expectFretRing(note, active = true) {
  const ring = await note.evaluate((node) => {
    const { borderTopStyle, borderTopColor, borderTopWidth, boxShadow } =
      getComputedStyle(node, '::before');
    return { borderTopStyle, borderTopColor, borderTopWidth, boxShadow };
  });
  expect(ring.boxShadow).toBe('none');
  expect(ring.borderTopStyle).toBe(active ? 'solid' : 'none');
  if (active) {
    expect(ring.borderTopColor).toBe(black);
    expect(parseFloat(ring.borderTopWidth)).toBeGreaterThan(0);
  }
}

async function expectNoStaffChord(page) {
  await expect(
    page.locator(
      '#instrument-staff .current-note, #instrument-staff .borrowed-root, #staff-chord, .staff-root-cue',
    ),
  ).toHaveCount(0);
}

test('desktop keeps the settings left of the chord grid at each chart length', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto(workspace);
  const chart = page.locator('#backing-bars');
  const bars = chart.getByRole('button');
  for (const [style, length, columns] of [
    ['Blues', 12, 4],
    ['Bossa nova', 8, 4],
    ['Rock', 4, 2],
  ]) {
    await chooseStyle(page, style);
    await expect(bars).toHaveCount(length);
    const grid = await chart.boundingBox();
    for (const name of ['groove', 'tempo-trigger']) {
      const control = await page.locator(`#backing-${name}`).boundingBox();
      expect(control.x + control.width).toBeLessThanOrEqual(grid.x);
    }
    const count = await bars.evaluateAll(
      (nodes) => new Set(nodes.map((node) => node.offsetLeft)).size,
    );
    expect(count).toBe(columns);
  }
});

test('Data Saver waits for Play and loads only the selected chart’s sounds from this site', async ({
  page,
  baseURL,
}) => {
  const external = [];
  const sounds = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.origin !== new URL(baseURL).origin) external.push(url.href);
    if (url.pathname.startsWith('/sounds/')) sounds.push(url);
  });
  await page.goto(workspace);
  const panel = page.getByRole('region', { name: 'Backing track' });
  const play = panel.locator('#backing-play');
  const bars = panel
    .getByRole('group', { name: 'Chord progression' })
    .getByRole('button');
  const active = panel.locator('#backing-bars [aria-current="step"]');
  const roots = page.locator('#board .current-note');
  await expect(page.locator('iframe, a[href*="youtube.com"]')).toHaveCount(0);
  await expect(page.locator('#backing-context')).toHaveText('A Minor pentatonic');
  await expect(bars).toHaveCount(12);
  await expect(bars.nth(1)).toHaveAccessibleName('Bar 2 · Dm7');
  await expect(bars.nth(1)).toHaveAttribute('title', /D F A C/);
  await bars.nth(1).click();
  await expect(active).toHaveText('Dm7');
  await expect(panel.locator('#backing-chord')).toHaveText('Dm7');
  await expect(panel.locator('#backing-notes')).toHaveText('D F A C');
  await expect(panel.locator('#backing-count')).toHaveText('Bar 2 / 12');
  await expect(roots).toHaveCount(0);
  expect(sounds).toHaveLength(0);
  await play.press('Enter');
  await expect(play).toHaveAccessibleName('Stop backing track');
  await expect(roots.first()).toBeVisible();
  await expect(page.locator('#backing-pitch')).toHaveText('D');
  await expect(active).toHaveAttribute('style', /--played: (25|50|75|100)%/);
  expect(sounds.some((url) => url.pathname.includes('/grand/'))).toBe(true);
  expect(sounds.some((url) => url.pathname.includes('/clean/'))).toBe(true);
  expect(sounds.some((url) => url.pathname.includes('/bass/'))).toBe(true);
  expect(sounds.some((url) => url.pathname.includes('/drums/'))).toBe(true);
  expect(sounds.some((url) => url.pathname.includes('/guitar/'))).toBe(false);
  await expect(bars.nth(2)).toHaveAttribute('aria-current', 'step');
  await expect(panel.locator('#backing-notes')).toHaveText('A C E G');
  await bars.nth(8).click();
  await expect(active).toHaveText('Em7');
  await expect(page.locator('#backing-pitch')).toHaveText('E');
  await page.getByRole('radio', { name: 'Degrees', exact: true }).check();
  await expect(roots.first()).toBeVisible();
  await chooseStyle(page, 'Metal');
  await expect(bars).toHaveText(['A5', 'G5', 'F5', 'G5']);
  await page.getByRole('radio', { name: 'D', exact: true }).check();
  await expect(bars.first()).toHaveText('D5');
  await page.locator('#instrument-toggle').click();
  await page.getByRole('radio', { name: 'Bass', exact: true }).check();
  await expect(page.locator('#backing-context')).toHaveText(
    'D Minor pentatonic · No bass',
  );
  await expect(roots.first()).toBeVisible();
  await expect(page.locator('#backing-pitch')).toHaveText('D');
  const d = page.locator('#staff-notation [data-staff-midi="38"]');
  await expect(d).toHaveAccessibleName('D3');
  await expect(d.locator('.staff-note-ring')).toHaveCSS('stroke', 'none');
  await expectNoStaffChord(page);
  await expect(play).toHaveAccessibleName('Stop backing track');
  await play.press('Space');
  await expect(play).toHaveAccessibleName('Play backing track');
  await expect(play).toBeFocused();
  await expect(roots).toHaveCount(0);
  await expect(bars.first()).toHaveAttribute('aria-current', 'step');
  const paths = sounds.map((url) => url.pathname);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toContain('/sounds/guitar/metal-left.wav');
  expect(paths).toContain('/sounds/guitar/metal-right.wav');
  expect(paths).not.toContain('/sounds/guitar/rock-left.wav');
  expect(sounds.every((url) => url.searchParams.has('v'))).toBe(true);
  expect(external).toEqual([]);
});

test('song progress follows bar jumps and the audible chorus across the end of the chart', async ({
  page,
}) => {
  await page.goto(workspace);
  const sections = page.getByRole('group', { name: 'Song progress' });
  const progress = page.getByRole('progressbar', { name: 'Song progress' });
  const active = sections.locator('[aria-current]');
  const play = page.locator('#backing-play');
  const bars = page.locator('#backing-bars button');
  const sectionLabel = page.locator('#backing-section');
  await expect(sectionLabel).toBeHidden();
  await expect(sections.getByRole('button')).toHaveText([
    'Verse',
    'Build',
    'Turnaround',
    'Chorus',
    'Turnaround',
  ]);
  await expect(progress).toHaveAttribute('aria-valuemax', '96');
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await bars.nth(5).click();
  await expect(progress).toHaveAttribute('aria-valuetext', 'Build · Bar 2 / 6');
  await expect(progress).toHaveAttribute('aria-valuenow', '20');
  await expect(sections.locator('.past')).toHaveCount(1);
  await bars.last().click();
  await expect(active).toHaveText('Turnaround');
  await expect(progress).toHaveAttribute('aria-valuenow', '44');
  await play.click();
  await expect
    .poll(() =>
      active.evaluate((node) => parseFloat(node.style.getPropertyValue('--progress'))),
    )
    .toBeGreaterThan(50);
  await expect(active).toHaveText('Chorus');
  await expect(sections.locator('.past')).toHaveCount(3);
  await expect(bars.first()).toHaveAttribute('aria-current', 'step');
  await expect(sectionLabel).toBeHidden();
  await expect(progress).toHaveAttribute('aria-valuetext', /^Chorus · Bar /);
  await bars.last().click();
  await expect(sections.locator('.past')).toHaveCount(4);
  await expect(active).toHaveText('Turnaround');
  await play.click();
  await expect(active).toHaveText('Verse');
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
  await chooseStyle(page, 'Rock');
  await expect(progress).toHaveAttribute('aria-valuemax', '64');
  await expect(bars).toHaveCount(4);
  await bars.last().click();
  await play.click();
  await expect(active).toHaveText('Build');
  await expect(progress).toHaveAttribute('aria-valuetext', 'Build · Bar 1 / 2');
  await play.click();
});

test('the compact player shows the live section only while the timeline is hidden', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-pentatonic&style=blues&bpm=60#backing-tracks');
  const collapse = page.locator('#backing-collapse');
  const timeline = page.locator('#backing-progress');
  const label = page.locator('#backing-section');
  const play = page.locator('#backing-play');
  await timeline.getByRole('button', { name: 'Chorus' }).click();
  await play.click();
  await expect(page.locator('#backing-pitch')).toBeVisible();
  for (const width of [1360, 390]) {
    await page.setViewportSize({ width, height: 850 });
    await expect(timeline.locator('[aria-current]')).toHaveText('Chorus');
    await expect(label).toBeHidden();
    await collapse.click();
    await expect(timeline).toBeHidden();
    await expect(label).toBeVisible();
    await expect(label).toHaveText('Chorus');
    await collapse.click();
    await expect(timeline).toBeVisible();
    await expect(label).toBeHidden();
  }
  await collapse.click();
  await play.click();
  await expect(label).toBeHidden();
  await expect(page.locator('#backing-context')).toBeVisible();
});

test('section buttons cue and seek the correct chart pass, including both turnarounds', async ({
  page,
}) => {
  await page.goto(workspace);
  const sections = page.getByRole('group', { name: 'Song progress' });
  const button = (name) => sections.getByRole('button', { name, exact: true });
  const progress = sections.getByRole('progressbar');
  const bars = page.locator('#backing-bars button');
  const play = page.locator('#backing-play');
  for (const [style, length] of [
    ['Blues', 12],
    ['Bossa nova', 8],
    ['Rock', 4],
  ]) {
    await chooseStyle(page, style);
    const span = Math.max(8, length);
    await button('Turnaround 1').click();
    await expect(progress).toHaveAttribute('aria-valuenow', String((span - 2) * 4));
    await expect(bars.nth(length - 2)).toHaveAttribute('aria-current', 'step');
    await button('Turnaround 2').click();
    await expect(progress).toHaveAttribute('aria-valuenow', String((2 * span - 2) * 4));
    await expect(bars.nth(length - 2)).toHaveAttribute('aria-current', 'step');
    await button('Chorus').press('Enter');
    await expect(button('Chorus')).toBeFocused();
    await expect(progress).toHaveAttribute('aria-valuenow', String(span * 4));
    await expect(bars.first()).toHaveAttribute('aria-current', 'step');
    await expect(play).toHaveAccessibleName('Play backing track');
  }
  await play.click();
  await expect(progress).toHaveAttribute('aria-valuenow', /^3[3-5]$/);
  await expect(button('Chorus')).toHaveAttribute('aria-current', 'step');
  await button('Build').click();
  await expect(progress).toHaveAttribute('aria-valuenow', /^1[7-9]$/);
  await expect(button('Build')).toHaveAttribute('aria-current', 'step');
  await expect(bars.first()).toHaveAttribute('aria-current', 'step');
  await play.click();
});

test('style presets remember edits and volume is independent of tempo', async ({
  page,
}) => {
  await page.goto(workspace);
  const tempo = page.locator('#backing-tempo-trigger');
  const level = page.locator('#backing-volume-trigger');
  const bpm = page.locator('#backing-bpm');
  const mute = page.locator('#backing-mute');
  const volume = page.locator('#backing-volume');
  await expect(tempo).toHaveText('88 BPM');
  await expect(level).toHaveText('100%');
  await tempo.click();
  await expect(bpm).toHaveValue('88');
  await page.locator('#backing-faster').click();
  await expect(bpm).toHaveValue('89');
  await page.keyboard.press('Escape');
  await chooseStyle(page, 'Rock');
  await tempo.click();
  await expect(bpm).toHaveValue('112');
  await bpm.fill('235');
  await bpm.press('Enter');
  await expect(bpm).toHaveValue('220');
  await expect(page.locator('#backing-tempo-slider')).toHaveValue('220');
  await expect(page.locator('#backing-faster')).toBeDisabled();
  await bpm.fill('25');
  await bpm.press('Tab');
  await expect(bpm).toHaveValue('40');
  await expect(tempo).toHaveText('40 BPM');
  await expect(page.locator('#backing-slower')).toBeDisabled();
  await level.click();
  await mute.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await expect(volume).toHaveValue('100');
  await expect(level).toHaveText('0%');
  await page.keyboard.press('Escape');
  await chooseStyle(page, 'Blues');
  await expect(tempo).toHaveText('89 BPM');
  await level.click();
  await expect(mute).toHaveAttribute('aria-pressed', 'true');
  await volume.press('ArrowLeft');
  await expect(mute).toHaveAttribute('aria-pressed', 'false');
  await expect(volume).toHaveValue('99');
  await expect(level).toHaveText('99%');
  await volume.press('Home');
  await expect(level).toHaveText('0%');
  await mute.click();
  await expect(level).toHaveText('100%');
});

// Stop several units off the mark. Its center accounts for the thumb width.
async function dragNearTick(page, slider, tick, direction) {
  await slider.focus();
  const track = await slider.boundingBox();
  const mark = await tick.boundingBox();
  const y = track.y + track.height / 2;
  const target = mark.x + mark.width / 2 + direction * track.width * 0.023;
  await page.mouse.move(track.x + track.width * (direction > 0 ? 0.1 : 0.9), y);
  await page.mouse.down();
  await page.mouse.move(target, y, { steps: 8 });
  await page.mouse.up();
}

test('tempo and volume snap to nearby ticks while arrow keys still adjust by one', async ({
  page,
}) => {
  await page.goto(workspace);
  const tempo = page.locator('#backing-tempo-trigger');
  const level = page.locator('#backing-volume-trigger');
  const tempoPopup = page.locator('#backing-tempo-popup');
  const volumePopup = page.locator('#backing-volume-popup');
  const slider = page.locator('#backing-tempo-slider');
  const volume = page.locator('#backing-volume');
  await tempo.press('Enter');
  await expect(tempo).toHaveAttribute('aria-expanded', 'true');
  await expect(slider).toBeFocused();
  await expect(slider).toHaveValue('88');
  await tempoPopup.locator('[data-step="90"]').click();
  await expect(slider).toHaveValue('90');
  await dragNearTick(page, slider, tempoPopup.locator('[data-step="120"]'), 1);
  await expect(slider).toHaveValue('120');
  await expect(tempo).toHaveText('120 BPM');
  await slider.press('ArrowRight');
  await expect(page.locator('#backing-bpm')).toHaveValue('121');
  await expect(tempo).toHaveText('121 BPM');
  await level.click();
  await expect(tempoPopup).toBeHidden();
  await expect(tempo).toHaveAttribute('aria-expanded', 'false');
  await expect(level).toHaveAttribute('aria-expanded', 'true');
  await expect(volume).toBeFocused();
  await volumePopup.locator('[data-step="50"]').click();
  await expect(volume).toHaveValue('50');
  await dragNearTick(page, volume, volumePopup.locator('[data-step="25"]'), -1);
  await expect(volume).toHaveValue('25');
  await expect(level).toHaveText('25%');
  await volume.press('ArrowLeft');
  await expect(level).toHaveText('24%');
  await page.keyboard.press('Escape');
  await expect(volumePopup).toBeHidden();
  await expect(level).toHaveAttribute('aria-expanded', 'false');
  await expect(level).toBeFocused();
  await tempo.click();
  await expect(slider).toHaveValue('121');
  await page.locator('#fretboard-heading').click();
  await expect(tempoPopup).toBeHidden();
  await expect(tempo).toHaveAttribute('aria-expanded', 'false');
});

test('grooves and dynamics follow each style, preserving the active bar and custom tempo', async ({
  page,
}) => {
  await page.goto(workspace);
  const groove = page.getByRole('radiogroup', { name: 'Groove' });
  const intensity = page.getByRole('radiogroup', { name: 'Intensity' });
  const shuffle = groove.getByRole('radio', { name: 'Shuffle' });
  const slow = groove.getByRole('radio', { name: 'Slow blues' });
  const steady = intensity.getByRole('radio', { name: 'Steady' });
  const light = intensity.getByRole('radio', { name: 'Light' });
  const tempo = page.locator('#backing-tempo-trigger');
  const play = page.locator('#backing-play');
  const active = page.locator('#backing-bars [aria-current]');
  const meter = page.locator('#backing-meter span').first();
  await expect(shuffle).toBeChecked();
  await expect(steady).toBeChecked();
  await page.locator('#backing-bars button').nth(4).click();
  await play.click();
  await expect(meter).toHaveAttribute('style', /scaleY/);
  // Switch within the same bar, without waiting for pointer stability
  // across several rendered frames while the audio clock keeps running.
  await shuffle.press('ArrowRight');
  await expect(slow).toBeChecked();
  await expect(tempo).toHaveText('66 BPM');
  await steady.press('ArrowLeft');
  await expect(light).toBeChecked();
  await expect(active).toHaveAttribute('data-bar', '4');
  await tempo.click();
  await page.locator('#backing-faster').click();
  await expect(tempo).toHaveText('67 BPM');
  await page.keyboard.press('Escape');
  await chooseStyle(page, 'Funk');
  const pocket = groove.getByRole('radio', { name: 'Pocket' });
  await expect(pocket).toBeChecked();
  await expect(steady).toBeChecked();
  await pocket.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await expect(groove.getByRole('radio', { name: 'Syncopated' })).toBeChecked();
  await expect(tempo).toHaveText('112 BPM');
  await chooseStyle(page, 'Blues');
  await expect(slow).toBeChecked();
  await expect(light).toBeChecked();
  await expect(tempo).toHaveText('67 BPM');
  await expect(slow).toHaveAttribute('title', /67 BPM/);
  await shuffle.check();
  await expect(tempo).toHaveText('88 BPM');
  await expect(play).toHaveAccessibleName('Stop backing track');
  await play.click();
  await expect(meter).not.toHaveAttribute('style', /scaleY/);
});

// Keep requests visible to the route interceptors used in these three tests.
const routeTest = test.extend({ serviceWorkers: 'block' });
routeTest(
  'changing styles during an on-demand guitar download keeps the latest style active',
  async ({ page }) => {
    let release;
    const gate = new Promise((resolve) => {
      release = resolve;
    });
    let hits = 0;
    const keyboard = [];
    page.on('request', (request) => {
      if (request.url().includes('/sounds/keys/')) keyboard.push(request.url());
    });
    await page.route('**/sounds/guitar/40-1.wav*', async (route) => {
      hits++;
      await gate;
      await route.continue();
    });
    await page.goto(workspace);
    const play = page.locator('#backing-play');
    await chooseStyle(page, 'Rock');
    await play.click();
    await expect.poll(() => hits).toBe(1);
    expect(keyboard).toHaveLength(0);
    await chooseStyle(page, 'Bossa nova');
    await expect(page.locator('#board .current-note').first()).toBeVisible();
    await play.click();
    release();
    await chooseStyle(page, 'Metal');
    await play.click();
    await expect(page.locator('#board .current-note').first()).toBeVisible();
    await expect(page.getByRole('radio', { name: 'Gallop' })).toBeChecked();
    await play.click();
    expect(hits).toBe(1);
  },
);

routeTest('stop and replay while loading share the same sounds', async ({ page }) => {
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  let hits = 0;
  await page.route(kick, async (route) => {
    hits++;
    await gate;
    await route.continue();
  });
  await page.goto(workspace);
  const play = page.locator('#backing-play');
  const status = page.locator('#backing-status');
  await play.click();
  await expect.poll(() => hits).toBe(1);
  await expect(status).toHaveText('Loading sounds…');
  await expect(page.locator('#backing-load')).toBeVisible();
  await expect(page.locator('#backing-load')).toHaveAttribute('value', /[1-9]/);
  await play.click();
  await expect(status).toBeHidden();
  await expect(play).toHaveAccessibleName('Play backing track');
  await play.click();
  await expect(status).toBeVisible();
  release();
  await expect(page.locator('#board .current-note').first()).toBeVisible();
  await play.click();
  expect(hits).toBe(1);
  await expect(status).toBeHidden();
});

routeTest(
  'a failed on-demand sample download offers a retry in place',
  async ({ page }) => {
    await page.route(kick, (route) => route.abort(), { times: 1 });
    await page.goto(workspace);
    const play = page.locator('#backing-play');
    await play.click();
    await expect(page.locator('#backing-status')).toContainText('try again');
    await expect(play).toHaveAccessibleName('Play backing track');
    await play.click();
    await expect(page.locator('#board .current-note').first()).toBeVisible();
    await expect(page.locator('#backing-status')).toBeHidden();
    await play.click();
  },
);

test.describe('touch practice', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 740 } });
  test('playing and seeking do not scroll the staff to an offscreen chord root', async ({
    page,
  }) => {
    await page.goto('/?key=C#fretboard');
    const score = page.locator('#staff-notation');
    const play = page.locator('#backing-play');
    const root = page.locator('#backing-pitch');
    const position = () => score.evaluate((element) => element.scrollLeft);
    const c = score.locator('[data-staff-midi="48"]');
    await expect(c).toHaveAccessibleName('C4');
    const bounds = await score.boundingBox();
    expect((await c.boundingBox()).x).toBeGreaterThan(bounds.x + bounds.width);
    const before = await position();
    await play.tap();
    await expect(root).toHaveText('C');
    await expectNoStaffChord(page);
    expect(await position()).toBe(before);
    await page.locator('#backing-bars button').nth(1).tap();
    await expect(root).toHaveText('F');
    await expectNoStaffChord(page);
    expect(await position()).toBe(before);
    await play.tap();
    expect(await position()).toBe(before);
  });

  test('the outside label fits beside a flat and the track itself accepts taps', async ({
    page,
  }) => {
    await page.goto('/?key=Db&scale=major-pentatonic#fretboard');
    const play = page.locator('#backing-play');
    await page.locator('#backing-bars button').nth(1).tap();
    await play.tap();
    const label = page.locator('#backing-root-label');
    await expect(label).toHaveText('Outside the scale');
    await expect(page.locator('#backing-pitch')).toHaveText('G♭');
    expect(await label.evaluate((node) => node.offsetWidth >= node.scrollWidth)).toBe(
      true,
    );
    const last = page.getByRole('button', { name: 'Turnaround 2' });
    const { width, height } = await last.boundingBox();
    await last.tap({ position: { x: width / 2, y: height - 4 } });
    await expect(last).toHaveAttribute('aria-current', 'step');
    await expect(label).toHaveText('Chord root');
    await expect(page.locator('#board .borrowed-root')).toHaveCount(0);
    await play.tap();
  });

  test('a localized player and the neck fit on a phone together', async ({ page }) => {
    await page.goto('/pt' + workspace);
    const panel = page.locator('#backing-tracks');
    await expect(page.locator('#backing-context')).toHaveText('A Pentatônica menor');
    await panel.evaluate((element) => element.scrollIntoView({ block: 'end' }));
    await expect(page.locator('#board .note').first()).toBeInViewport({ ratio: 0.99 });
    await expect(panel).toBeInViewport({ ratio: 0.99 });
    const chart = await panel.locator('#backing-bars').boundingBox();
    for (const name of ['groove', 'tempo-trigger']) {
      const control = await panel.locator(`#backing-${name}`).boundingBox();
      expect(control.y + control.height).toBeLessThanOrEqual(chart.y);
    }
    const positions = panel.locator('#backing-progressions input');
    await positions.nth(1).tap();
    await expect(positions.nth(1)).toBeChecked();
    await expect(page.locator('#backing-bars button').nth(1)).toHaveText('Am7');
    await page.locator('#backing-style-trigger').tap();
    await page.getByRole('option', { name: 'Bossa nova' }).tap();
    await expect(page.locator('#backing-bars button')).toHaveCount(8);
    await panel.getByRole('radio', { name: 'Samba' }).tap();
    await expect(page.locator('#backing-tempo-trigger')).toHaveText('145 BPM');
    await panel.getByRole('radio', { name: 'Leve' }).tap();
    await expect(panel.getByRole('radio', { name: 'Leve' })).toBeChecked();
    const play = page.locator('#backing-play');
    await play.tap();
    await expect(page.locator('#board .current-note').first()).toBeVisible();
    await expect(page.locator('#backing-line')).toContainText('Fundamental');
    await expect(play).toHaveAccessibleName('Parar acompanhamento');
    expect(await panel.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(
      true,
    );
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    ).toBe(true);
    await play.tap();
  });

  test('touch targets and open sliders fit a 320px screen', async ({ page }) => {
    await page.goto('/pt' + workspace);
    await expect(page.locator('#backing-harmony')).toBeHidden();
    const targets = page.locator(
      '#backing-switches input:visible, #backing-style-trigger, #backing-tempo-trigger, #backing-volume-trigger',
    );
    await expect(targets).toHaveCount(12);
    for (const target of await targets.all()) {
      const { width, height } = await target.boundingBox();
      expect(width).toBeGreaterThanOrEqual(44);
      expect(height).toBeGreaterThanOrEqual(32);
    }
    for (const name of ['groove', 'intensity', 'progressions']) {
      const option = page.locator(`#backing-${name} input[value="2"]`);
      await option.tap();
      await expect(option).toBeChecked();
    }
    await expect(page.locator('#backing-bars button').nth(10)).toHaveText('Em7');
    for (const [name, step] of [
      ['tempo', 120],
      ['volume', 25],
    ]) {
      const trigger = page.locator(`#backing-${name}-trigger`);
      const popup = page.locator(`#backing-${name}-popup`);
      await trigger.tap();
      await expect(popup).toBeInViewport({ ratio: 1 });
      expect(
        await popup.evaluate((node) => node.scrollWidth <= node.clientWidth + 1),
      ).toBe(true);
      await popup.locator(`[data-step="${step}"]`).tap();
      await expect(trigger).toContainText(String(step));
      await trigger.tap();
      await expect(popup).toBeHidden();
    }
  });
});

test('progressions can be selected directly or with the arrow keys', async ({ page }) => {
  await page.goto('/?key=A&scale=minor-blues#fretboard');
  const group = page.locator('#backing-progressions');
  const quick = group.getByRole('radio', { name: 'Quick change' });
  const classic = group.getByRole('radio', { name: 'Classic' });
  const turnaround = group.getByRole('radio', { name: 'Turnaround' });
  const bars = page.locator('#backing-bars button');
  await expect(quick).toBeChecked();
  await turnaround.click();
  await expect(bars.nth(10)).toHaveText('Em7');
  await quick.click();
  await expect(bars.nth(10)).toHaveText('Am7');
  await quick.press('ArrowRight');
  await expect(classic).toBeChecked();
  await expect(classic).toBeFocused();
  await expect(bars.nth(1)).toHaveText('Am7');
  await classic.press('ArrowLeft');
  await expect(quick).toBeChecked();
  await expect(bars.nth(1)).toHaveText('Dm7');
});

async function dragSwitch(page, name, preview) {
  const control = page.locator(`#backing-${name} .switch-control`);
  await control.scrollIntoViewIfNeeded();
  const radios = control.getByRole('radio');
  const count = await radios.count();
  const { x, y, width, height } = await control.boundingBox();
  const slide = (position) =>
    page.mouse.move(x + (width * (position + 0.5)) / count, y + height / 2);
  await slide(0);
  await page.mouse.down();
  for (let i = 1; i < count; i++) {
    await slide(i);
    await expect(control).toHaveAttribute('data-preview', String(i));
  }
  await expect(radios.first()).toBeChecked();
  await preview?.();
  await page.mouse.up();
  await expect(radios.last()).toBeChecked();
  await expect(control).not.toHaveAttribute('data-preview');
}

test('dragging previews each switch position and commits only on release', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-blues#fretboard');
  const bar = page.locator('#backing-bars button').nth(10);
  const tempo = page.locator('#backing-tempo-trigger');
  await dragSwitch(page, 'progressions', () => expect(bar).toHaveText('Am7'));
  await expect(page.getByRole('radio', { name: 'Turnaround' })).toBeChecked();
  await expect(bar).toHaveText('Em7');
  await dragSwitch(page, 'groove', () => expect(tempo).toHaveText('88 BPM'));
  await expect(tempo).toHaveText('132 BPM');
  await page.locator('#backing-intensity input[value="0"]').check();
  await dragSwitch(page, 'intensity');
  await expect(
    page.locator('#backing-intensity').getByRole('radio', { name: 'Full' }),
  ).toBeChecked();
});

test('a jam link allows Harmony drags across styles and remembers each selection', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-blues&style=blues&jam=one#backing-tracks');
  const harmony = page.locator('#backing-harmony');
  await harmony.getByRole('radio', { name: 'Song' }).check();
  const radios = harmony.getByRole('radio');
  const bars = page.locator('#backing-bars button');
  await expect(radios).toHaveCount(4);
  const control = harmony.locator('.switch-control');
  await dragSwitch(page, 'harmony', async () => {
    await expect(bars.first()).toHaveText('Am7');
    await expect(control).toHaveAttribute('data-preview-hint', 'A7 · D7 · E7');
  });
  await expect(control).not.toHaveAttribute('data-preview-hint');
  await expect(harmony.locator('input[value="dominant"]')).toBeChecked();
  await expect(bars.first()).toHaveText('A7');
  await chooseStyle(page, 'Funk');
  await expect(radios).toHaveCount(3);
  await dragSwitch(page, 'harmony', () => expect(bars.last()).toHaveText('G7'));
  await expect(harmony.locator('input[value="two"]')).toBeChecked();
  await expect(bars.last()).toHaveText('Dm9');
  await chooseStyle(page, 'Blues');
  await expect(radios).toHaveCount(4);
  await expect(harmony.locator('input[value="dominant"]')).toBeChecked();
  await expect(bars.first()).toHaveText('A7');
});

test('chord roots cross fretboard pattern boundaries while the staff stays unchanged', async ({
  page,
}) => {
  await page.goto(
    '/?instrument=guitar&key=A&scale=minor-blues&pattern=blues-1#fretboard',
  );
  const play = page.locator('#backing-play');
  const marker = page.locator('#board .current-note');
  const root = page.locator('#backing-pitch');
  await expect(page.locator('#backing-repeat')).toHaveCount(0);
  const progressions = page.locator('#backing-progressions');
  const bars = page.locator('#backing-bars button');
  await expect(bars.nth(1)).toHaveText('Dm7');
  await progressions.locator('input[value="1"]').check();
  await expect(bars.nth(1)).toHaveText('Am7');
  await expect(marker).toHaveCount(0);
  const notes = page.locator('#board button.note');
  const original = await noteAppearance(notes);
  const staff = page.locator('#staff-notation [data-staff-midi]');
  // Bar 5 moves to D. The D in the shape and the muted D two octaves
  // higher should both keep their original notation and appearance.
  await expect(page.locator('[data-staff-midi="50"].is-in-pattern')).toHaveAccessibleName(
    'D4',
  );
  await expect(page.locator('[data-staff-midi="74"].is-muted')).toHaveAccessibleName(
    'D6',
  );
  const staffState = () =>
    staff.evaluateAll((nodes) =>
      nodes.map((note) => ({
        midi: Number(note.dataset.staffMidi),
        name: note.getAttribute('aria-label'),
        fill: getComputedStyle(note.querySelector('.staff-notehead')).fill,
        muted: note.classList.contains('is-muted'),
        opacity: getComputedStyle(note).opacity,
        selected: note.classList.contains('is-selected'),
        pressed: note.getAttribute('aria-pressed'),
        ring: getComputedStyle(note.querySelector('.staff-note-ring')).stroke,
      })),
    );
  const originalStaff = await staffState();
  await play.click();
  await expect(marker.first()).toBeVisible();
  await expect(page.locator('#backing-line')).toContainText('Chord root');
  await expect(root).toHaveText('A');
  await expect(page.locator('#board .current-note.muted').first()).toBeVisible();
  await expect(page.locator('#board .current-note:not(.muted)').first()).toBeVisible();
  await expect(page.locator('#board .chord-tone')).toHaveCount(0);
  async function checkPositions(pitch) {
    const correct = await notes.evaluateAll(
      (nodes, pc) =>
        nodes.every((n) => {
          const isRoot = Number(n.dataset.midi) % 12 === pc;
          const ring = getComputedStyle(n, '::before');
          return (
            n.classList.contains('current-note') === isRoot &&
            ring.borderTopStyle === (isRoot ? 'solid' : 'none') &&
            ring.boxShadow === 'none'
          );
        }),
      pitch,
    );
    expect(correct).toBe(true);
    expect(await noteAppearance(notes)).toEqual(original);
    await expectNoStaffChord(page);
    expect(await staffState()).toEqual(originalStaff);
  }
  await checkPositions(9);
  // The bass walks away from A during this bar. The root stays on A.
  await expect(bars.first()).toHaveAttribute('style', /--played: (75|100)%/);
  await expect(root).toHaveText('A');
  await checkPositions(9);
  await bars.nth(4).click();
  await expect(root).toHaveText('D');
  await checkPositions(2);
  await progressions.locator('input[value="2"]').check();
  await expect(bars.nth(10)).toHaveText('Em7');
  await expect(page.locator('#backing-tempo-trigger')).toHaveText('88 BPM');
  await expect(marker.first()).toBeVisible();
  await play.click();
  await expect(marker).toHaveCount(0);
  await checkPositions(null);
  await expect(root).toBeHidden();
});

test('the board marks the chord root while the staff rings only the plucked pitch', async ({
  page,
}) => {
  await page.goto('/?key=G&scale=minor-pentatonic#fretboard');
  const play = page.locator('#backing-play');
  const g = page.locator('#board [data-midi="55"]').first();
  const bb = page.locator('#board [data-midi="58"]').first();
  const staffG = page.locator('[data-staff-midi="55"]');
  const staffBb = page.locator('[data-staff-midi="58"]');
  await expect(staffG).toHaveAccessibleName('G4');
  await expect(staffBb).toHaveAccessibleName('B♭4');
  const color = await g.evaluate((n) => getComputedStyle(n).backgroundColor);
  await play.click();
  await expect(g).toHaveClass(/current-note/);
  await bb.click();
  await expect(bb).toHaveClass(/sounding/);
  await expect(bb).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expectFretRing(bb);
  await expect(staffBb).toHaveClass(/sounding/);
  await expect(staffBb.locator('.staff-note-ring')).toHaveCSS('stroke', black);
  await expect(g).toHaveCSS('background-color', color);
  await expectFretRing(g);
  await expect(staffG.locator('.staff-note-ring')).toHaveCSS('stroke', 'none');
  await expectNoStaffChord(page);
  await play.click();
  await expectFretRing(g, false);
  await expect(staffG.locator('.staff-note-ring')).toHaveCSS('stroke', 'none');
  await expect(bb).not.toHaveClass(/sounding/, { timeout: 7000 });
  await expectFretRing(bb, false);
  await expect(staffBb.locator('.staff-note-ring')).toHaveCSS('stroke', 'none');
  await expect(staffBb).toHaveClass(/is-selected/);
});

test('a root missing from the scale appears only for its chord and never adds playable notes', async ({
  page,
}) => {
  // Includes repeated seeks and two complete fretboard and staff rebuilds.
  test.slow();
  await page.goto(workspace);
  await page.locator('#theme-toggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await chooseStyle(page, 'Rock');
  await page.locator('#backing-tempo-trigger').click();
  await page.locator('#backing-bpm').fill('40');
  await page.locator('#backing-bpm').press('Enter');
  await page.keyboard.press('Escape');
  const bars = page.locator('#backing-bars button');
  const play = page.locator('#backing-play');
  const all = page.locator('#allNotes');
  const borrowed = page.locator('#board .borrowed-root');
  const written = page.locator('#staff-notation [data-staff-midi]');
  const originalCount = await written.count();
  const firstNote = await written.first().boundingBox();
  const buttons = page.locator('#board button.note');
  const count = await buttons.count();
  await expect(all).not.toBeChecked();
  await expect(bars.nth(1)).toHaveText('F5');
  await bars.nth(1).click();
  await play.click();
  await expect(borrowed.first()).toBeVisible();
  await expectNoStaffChord(page);
  const label = page.locator('#backing-root-label');
  await expect(label).toHaveText('Outside the scale');
  await expect(page.locator('#backing-pitch')).toHaveCSS('outline-style', 'dashed');
  await expect(written).toHaveCount(originalCount);
  expect((await written.first().boundingBox()).x).toBeCloseTo(firstNote.x);
  await expect(page.locator('#backing-pitch')).toHaveText('F');
  await expect(buttons).toHaveCount(count);
  await expect(page.locator('#board button.current-note')).toHaveCount(0);
  await expect(borrowed.first()).toHaveText('F');
  await expect(borrowed.first()).toHaveAttribute('aria-hidden', 'true');
  await expect(borrowed.first()).toHaveCSS('pointer-events', 'none');
  const outsideStyle = (note) =>
    note.evaluate((node) => {
      const { backgroundColor, color, opacity, borderRadius } = getComputedStyle(node);
      const ring = getComputedStyle(node, '::before');
      return {
        backgroundColor,
        color,
        opacity,
        borderRadius,
        style: ring.borderTopStyle,
      };
    });
  const marker = await outsideStyle(borrowed.first());
  expect(marker.style).toBe('dashed');
  expect(marker.opacity).toBe('1');
  expect(marker.borderRadius).not.toBe('50%');
  await expect(page.locator('#backing-pitch')).toHaveCSS(
    'background-color',
    marker.backgroundColor,
  );
  await expect(page.locator('#backing-pitch')).toHaveCSS('color', marker.color);
  const positions = (nodes) => nodes.map((n) => [n.style.left, n.style.top]);
  const locations = await borrowed.evaluateAll(positions);
  await all.check();
  await expect(borrowed).toHaveCount(0);
  const frets = page.locator('#board button.current-note.outside');
  expect(await frets.evaluateAll(positions)).toEqual(locations);
  expect(await outsideStyle(frets.first())).toEqual(marker);
  const firstF = page.locator('#board button[data-midi="65"]').first();
  await expect(firstF).toHaveCSS('opacity', '1');
  await bars.first().click();
  await expect(frets).toHaveCount(0);
  await expectNoStaffChord(page);
  expect((await written.first().boundingBox()).x).toBeCloseTo(firstNote.x);
  await expect(label).toHaveText('Chord root');
  await expect(firstF).toHaveCSS('opacity', '0.38');
  await expect(firstF).toHaveCSS('border-radius', '50%');
  await expectFretRing(firstF, false);
  await bars.nth(1).click();
  await all.uncheck();
  await expect(borrowed).toHaveCount(locations.length);
  await bars.first().click();
  await expect(borrowed).toHaveCount(0);
  await expect(page.locator('#backing-pitch')).toHaveText('A');
  await bars.nth(1).click();
  await expect(borrowed).toHaveCount(locations.length);
  await play.click();
  await expect(page.locator('#board .current-note')).toHaveCount(0);
  await expectNoStaffChord(page);
  await expect(borrowed).toHaveCount(0);
  await expect(all).not.toBeChecked();
});

test('a left-handed pattern shows an outside root in degrees without changing the inspected staff note', async ({
  page,
}) => {
  await page.goto(
    '/?key=A&scale=major-pentatonic&hand=left&pattern=two-per-string-3&labels=degrees&notes=all#fretboard',
  );
  const bars = page.locator('#backing-bars button');
  const play = page.locator('#backing-play');
  const d = page.locator('#board [data-midi="62"]').first();
  await expect(d).toHaveText('');
  const normal = await noteAppearance(d);
  await d.click();
  const staff = page.locator('[data-staff-midi="62"].is-outside');
  await expect(staff).toHaveCount(1);
  await expect(staff).toHaveAccessibleName('D5');
  await expect(staff).toHaveClass(/is-selected/);
  await bars.nth(1).click();
  await play.click();
  await expect(d).toHaveText('D');
  await expect(d).toHaveCSS('opacity', '1');
  await expectNoStaffChord(page);
  await expect(staff).toHaveClass(/is-selected/);
  await expect(staff.locator('.staff-note-ring')).toHaveCSS('stroke-dasharray', 'none');
  await bars.first().click();
  await expect(d).toHaveText('');
  await expect(staff.locator('.staff-note-ring')).toHaveCSS('stroke-dasharray', 'none');
  await play.click();
  await expect(d).not.toHaveClass(/sounding/);
  expect(await noteAppearance(d)).toEqual(normal);
  await expect(staff).toHaveClass(/is-selected/);
  await expect(staff.locator('.staff-note-ring')).toHaveCSS('stroke', 'none');
});

test('the latest queued progression wins when the next downbeat is heard', async ({
  page,
}) => {
  await page.goto('/?key=C%23&scale=harmonic-minor#fretboard');
  await chooseStyle(page, 'Rock');
  const panel = page.locator('#backing-tracks');
  const bars = panel.locator('#backing-bars button');
  const play = panel.locator('#backing-play');
  const group = panel.locator('#backing-progressions');
  const second = group.locator('input[value="1"]');
  const third = group.locator('input[value="2"]');
  const status = panel.locator('#backing-status');
  await expect(bars).toHaveCount(4);
  await bars.nth(1).click();
  await play.click();
  await expect(bars.nth(1)).toHaveAttribute('style', /--played: 25%/);
  // Send the four choices in quick succession before the next downbeat.
  await second.press('Space');
  await expect(group).toHaveAttribute('aria-busy', 'true');
  await expect(status).toBeVisible();
  await expect(status).toHaveText('Next bar…');
  await second.press('ArrowLeft');
  await expect(group).toHaveAttribute('aria-busy', 'false');
  await expect(status).toBeHidden();
  await second.press('Space');
  await second.press('ArrowRight');
  await expect(group).toHaveAttribute('aria-busy', 'true');
  await expect(bars).toHaveCount(4);
  await expect(panel).toHaveClass(/playing/);
  await expect(panel.locator('#backing-pitch')).toHaveText('A');
  await expect(group).toHaveAttribute('aria-busy', 'false');
  await expect(status).toBeHidden();
  await expect(third).toBeChecked();
  await expect(bars).toHaveCount(8);
  await expect(bars.nth(1)).toHaveText('F♯5');
  await expect(bars.first()).toHaveAttribute('aria-current', 'step');
  await expect(panel.locator('#backing-count')).toHaveText('Bar 1 / 8');
  await expect(panel.locator('#backing-notes')).toHaveText('C♯ G♯');
  await expect(panel.locator('#backing-pitch')).toHaveText('C♯');
  await play.click();
});
