// SPDX-License-Identifier: MPL-2.0
import { test, expect } from './practice-test.mjs';

test('a resumed homepage copies a complete practice setup, including the backing style', async ({
  page,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (value) => {
          window.copiedLink = value;
        },
      },
    }),
  );
  await page.goto('/?key=A&scale=natural-minor&pattern=caged-minor-1&hand=left');
  await page.locator('#backing-style').selectOption('funk');
  await page.goto('/');
  await expect(page.locator('#fretboard-heading')).toHaveText('A Natural minor');
  expect(new URL(page.url()).search).toBe('');
  const copy = page.locator('#copy-practice');
  await copy.click();
  await expect(page.locator('#copy-status')).toHaveText('Practice link copied');
  const info = new URL(await page.evaluate(() => window.copiedLink));
  expect(Object.fromEntries(info.searchParams)).toMatchObject({
    key: 'A',
    scale: 'natural-minor',
    pattern: 'caged-minor-1',
    hand: 'left',
    style: 'funk',
  });
  await page.goto('/?key=C');
  await page.goto(info.href);
  await expect(page.locator('#fretboard-heading')).toHaveText('A Natural minor');
  await expect(page.locator('#backing-style')).toHaveValue('funk');
  await expect(page.locator('#backing-play')).toHaveAccessibleName('Play backing track');
});

test('manual copying and local favorites work on a narrow screen with clipboard access denied', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', { value: undefined }),
  );
  await page.goto('/fr/?key=G&instrument=bass&style=funk&bpm=102&pattern=octave-3');
  await page.locator('#copy-practice').click();
  const link = page.locator('#manual-link');
  await expect(link).toBeVisible();
  const url = new URL(await link.inputValue());
  expect(url.pathname).toBe('/fr/');
  expect(url.searchParams.get('bpm')).toBe('102');
  await page.locator('#copy-close').click();
  const open = page.locator('#favorites-open');
  await open.click();
  await page.locator('#favorite-save').click();
  const saved = page.locator('#favorites-list a');
  await expect(saved).toHaveAttribute('href', url.href);
  await expect(saved).toContainText('102 BPM');
  await page.keyboard.press('Escape');
  await expect(page.locator('#favorites')).not.toBeVisible();
  await expect(open).toHaveClass(/bookmarked/);
  await page.goto('/?key=D');
  await open.click();
  await saved.click();
  await expect(page).toHaveURL(url.href);
  await expect(page.locator('#backing-bpm')).toHaveValue('102');
  await expect(open).toHaveClass(/bookmarked/);
  await open.click();
  await page.locator('#favorites-list button').click();
  await expect(saved).toHaveCount(0);
  await expect(page.locator('#favorite-save')).toBeEnabled();
});

test('a page with blocked storage has useful favorites feedback and a usable copy fallback', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('denied', 'SecurityError');
      },
    });
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.goto('/?key=C');
  await page.locator('#favorites-open').click();
  await page.locator('#favorite-save').click();
  await expect(page.locator('#favorites-status')).toContainText('Copy a practice link');
  await page.locator('#favorites-close').click();
  await page.locator('#copy-practice').click();
  await expect(page.locator('#manual-link')).toHaveValue(/key=C/);
});

test('the backing track toggle stays in the top right corner when expanded and collapsed', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-blues&style=blues');
  const panel = page.locator('#backing-tracks');
  const toggle = page.locator('#backing-collapse');
  for (const width of [1360, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    for (const expanded of [true, false]) {
      await expect(toggle).toHaveAttribute('aria-expanded', String(expanded));
      const frame = await panel.boundingBox();
      const button = await toggle.boundingBox();
      const right = frame.x + frame.width - button.x - button.width;
      expect(right).toBeGreaterThanOrEqual(0);
      expect(right).toBeLessThanOrEqual(12);
      expect(button.y - frame.y).toBeGreaterThanOrEqual(0);
      expect(button.y - frame.y).toBeLessThanOrEqual(12);
      for (const label of await panel
        .locator('#backing-count:visible, #backing-heading')
        .all()) {
        const box = await label.boundingBox();
        if (box.y < button.y + button.height)
          expect(box.x + box.width).toBeLessThanOrEqual(button.x);
      }
      await toggle.click();
    }
  }
});

test('collapse controls keep the selected music and a working compact transport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/?key=C&hand=left&pattern=caged-major-1');
  await page.locator('#scale-collapse').press('Enter');
  await expect(page.locator('#scale-catalog')).toBeHidden();
  await expect(page.locator('#collapsed-scale')).toHaveText('C Major');
  await page.locator('#backing-collapse').click();
  await expect(page.locator('#backing-chart')).toBeHidden();
  await expect(page.locator('#backing-play')).toBeVisible();
  await page.locator('#labels label:has(input[value="degrees"])').click();
  await expect(page.locator('#backing-chart')).toBeHidden();
  await expect(page.locator('#pattern-summary')).toContainText('Frets 7–10');
  await page.locator('#scale-collapse').press('Space');
  await expect(page.locator('#scale-search')).toBeVisible();
  await page.locator('#backing-collapse').click();
  await expect(page.locator('#backing-chart')).toBeVisible();
});

test('an old link and favorites keep the scale and band settings without retired controls', async ({
  page,
}) => {
  const setup =
    'key=A&scale=minor-blues&style=blues&groove=1&bpm=88&intensity=2&progression=1';
  const legacy = setup + '&compare=major&loop=2-3&countIn=1&speedup=2&tones=1';
  await page.addInitScript(
    ({ setup, legacy }) => {
      localStorage.setItem('tukany.favorites.v1', JSON.stringify([legacy, setup]));
    },
    { setup, legacy },
  );
  await page.goto('/?' + legacy + '#fretboard');
  await expect(page.locator('#fretboard-heading')).toHaveText('A Minor blues');
  expect(new URL(page.url()).search).toBe('?' + setup);
  await expect(
    page.locator(
      '#scale-play, #scale-direction, #compare-toggle, #scale-comparison, #band-tools, [data-compare]',
    ),
  ).toHaveCount(0);
  await expect(page.locator('#backing-bpm')).toHaveValue('88');
  await expect(page.locator('#backing-progress')).toBeVisible();
  await expect(page.locator('#backing-bars button:disabled')).toHaveCount(0);
  await page.locator('#formula-degrees button').first().click();
  await expect(page.locator('#staff-notation .sounding')).toHaveCount(1);
  await page.locator('#favorites-open').click();
  const saved = page.locator('#favorites-list a');
  await expect(saved).toHaveCount(1);
  await expect(saved).toHaveAttribute('aria-current', 'true');
  expect(new URL(await saved.getAttribute('href')).search).toBe('?' + setup);
});
