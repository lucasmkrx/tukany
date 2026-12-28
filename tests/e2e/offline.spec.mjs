// SPDX-License-Identifier: MPL-2.0

import { createServer } from 'node:http';
import { test, expect } from './practice-test.mjs';

test('offline practice opens saved setups, new shared links and reference charts', async ({
  page,
  context,
}) => {
  await page.goto('/?key=C&pattern=caged-major-1');
  await page.locator('#offline-tools summary').click();
  await expect(page.locator('#offline-state')).toContainText('ready offline', {
    timeout: 15000,
  });
  const cached = await page.evaluate(async () => {
    const requests = await Promise.all(
      (await caches.keys()).map(async (name) => (await caches.open(name)).keys()),
    );
    return requests.flat().map(({ url }) => new URL(url).pathname);
  });
  expect(cached).toContain('/src/app.mjs');
  expect(cached).not.toContain('/src/pdf.mjs');
  expect(cached.some((path) => path.startsWith('/sounds/'))).toBe(false);

  await context.setOffline(true);
  await page.goto('/');
  await expect(page.locator('#board [data-pattern="caged-major-1"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await page.locator('#offline-tools summary').click();
  await expect(page.locator('#offline-download')).toBeDisabled();
  await page.goto('/fr/?key=D&scale=dorian&hand=left#instrument-staff');
  await expect(page.locator('#board')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('#fretboard-heading')).toHaveText(/D Dorien/);
  const pitch = page.locator('.staff-note').first();
  await pitch.click();
  await expect(pitch).toHaveClass(/sounding/);
  await page.goto('/fr/tableau-des-gammes/');
  await expect(page.locator('#dorian')).toContainText('Dorien');
});

test('offline actions fit on phones and cancellation keeps the download available', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 675 });
  await page.addInitScript(() => {
    const original = window.fetch;
    window.fetch = (url, options) => {
      if (!String(url).includes('/sounds/')) return original(url, options);
      return new Promise((resolve, reject) => {
        const { signal } = options;
        window.requestedSound = true;
        signal.addEventListener('abort', () => reject(signal.reason), { once: true });
      });
    };
  });
  await page.goto('/de/?key=C');
  await page.locator('#offline-tools summary').click();
  const download = page.locator('#offline-download');
  await expect(download).toContainText('speichern');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  await download.click();
  await page.waitForFunction(() => window.requestedSound);
  await expect(download).toHaveText('Download abbrechen');
  await expect(page.locator('#offline-progress')).toBeVisible();
  await download.click();
  await expect(page.locator('#offline-progress')).toBeHidden();
  await expect(download).toBeEnabled();
  await expect(download).toContainText('speichern');
});

for (const [path, ready] of [
  ['/', 'ready offline'],
  ['/ja/', 'オフラインで使えます'],
]) {
  test(`after an online export, another chart can be created offline at ${path}`, async ({
    page,
    context,
  }) => {
    await page.goto(path + '?key=C');
    await expect(page.locator('#offline-state')).toContainText(ready, {
      timeout: 15000,
    });
    const chart = page.locator('[data-export="selected"]');
    for (const key of ['C', 'G']) {
      if (key === 'G') {
        await context.setOffline(true);
        await page.goto(path + '?key=G');
      }
      const [file] = await Promise.all([page.waitForEvent('download'), chart.click()]);
      expect(file.suggestedFilename()).toContain('chart-major-' + key);
      expect(await file.failure()).toBeNull();
    }
  });
}

test('a release can install alongside the active app and take over after all tabs close', async ({
  baseURL,
  context,
  page,
}) => {
  // A second loopback origin can switch revisions without replacing dist/
  // or interfering with parallel workers. Let the real service workers race.
  const home = await (await fetch(baseURL)).text();
  const original = home.match(/styles\.css\?v=([a-f0-9]+)/)[1];
  let revision = original;
  const server = createServer(async (request, response) => {
    try {
      const file = await fetch(baseURL + request.url);
      const type = file.headers.get('content-type') || '';
      response.writeHead(file.status, {
        'content-type': type,
        'cache-control': 'no-store',
      });
      if (/text|javascript|manifest/.test(type))
        response.end((await file.text()).replaceAll(original, revision));
      else response.end(Buffer.from(await file.arrayBuffer()));
    } catch (error) {
      response.destroy(error);
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const root = 'http://127.0.0.1:' + server.address().port;
  try {
    await page.goto(root + '/?key=C');
    await expect(page.locator('#offline-state')).toContainText('ready offline', {
      timeout: 15000,
    });
    revision = '987655432105';
    const second = await context.newPage();
    await second.goto(root + '/?key=A');
    await expect(second.locator('#offline-state')).toContainText(
      'Close all Tukany tabs',
      { timeout: 15000 },
    );
    await page.close();
    await second.close();

    const next = await context.newPage();
    await context.setOffline(true);
    await next.goto(root + '/?key=B&scale=dorian');
    await expect(next.locator('#offline-state')).toContainText('ready offline');
    await expect(next.locator('#fretboard-heading')).toHaveText('B Dorian');
    await expect(next.locator('link[href*="/styles.css"]').first()).toHaveAttribute(
      'href',
      './styles.css?v=' + revision,
    );
  } finally {
    server.closeAllConnections();
    server.close();
  }
});

test('a previously played chart restarts with the network disconnected', async ({
  page,
  context,
}) => {
  await page.goto('/?key=C&style=rock');
  await expect(page.locator('#offline-state')).toContainText('ready offline', {
    timeout: 15000,
  });
  const play = page.locator('#backing-play');
  const panel = page.locator('#backing-tracks');
  await play.click();
  await expect(panel).toHaveClass(/playing/);
  await play.click();
  await expect(panel).not.toHaveClass(/playing/);
  await context.setOffline(true);
  await page.reload();
  await play.click();
  await expect(panel).toHaveClass(/playing/);
  await expect(page.locator('#backing-bars [aria-current="step"]')).toHaveCount(1);
  await play.click();
});
