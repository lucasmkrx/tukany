// SPDX-License-Identifier: MPL-2.0

import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { samples } from '../../src/backing-band.mjs';

const setup = '/?key=A&scale=major-pentatonic&hand=left&pattern=two-per-string-3';
const cacheName = 'tukany:sounds:/sounds/';

function library(page, remove) {
  return page.evaluate(
    ({ name, remove }) =>
      new Promise((resolve, reject) => {
        const request = indexedDB.open(name);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const db = request.result;
          const tx = db.transaction('wav', remove ? 'readwrite' : 'readonly');
          const store = tx.objectStore('wav');
          const result = remove ? store.delete(remove) : store.getAllKeys();
          tx.oncomplete = () => resolve(result.result);
          tx.onabort = () => reject(tx.error);
          db.close();
        };
      }),
    { name: cacheName, remove },
  );
}

test('the first visit saves every WAV without starting audio and reloads reuse the library', async ({
  page,
}) => {
  test.slow();
  const requests = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/sounds/')) requests.push(url);
  });
  await page.addInitScript(() => {
    window.audioContexts = 0;
    window.AudioContext = class extends AudioContext {
      constructor(options) {
        super(options);
        window.audioContexts++;
      }
    };
  });
  const complete = () =>
    expect.poll(() => library(page), { timeout: 45000 }).toHaveLength(samples.length);
  const first = page.waitForRequest('**/sounds/**');
  await page.goto(setup);
  await first;
  await complete();
  expect(requests.map((url) => url.pathname).sort()).toEqual(
    samples.map((id) => '/sounds/' + id + '.wav').sort(),
  );
  expect(requests.every((url) => /^\?v=[0-9a-f]{12}$/.test(url.search))).toBe(true);
  const kick = await readFile(
    new URL('../../public/sounds/drums/kick1.wav', import.meta.url),
  );
  const fingerprint = createHash('sha256').update(kick).digest('hex').slice(0, 12);
  expect(requests.find((url) => url.pathname === '/sounds/drums/kick1.wav').search).toBe(
    '?v=' + fingerprint,
  );
  expect(await page.evaluate(() => window.audioContexts)).toBe(0);
  await expect(page.locator('#backing-play')).toHaveAccessibleName('Play backing track');
  await expect(page.locator('#backing-status')).toBeHidden();

  // Force an actual cache hit, even with no network available for audio.
  requests.length = 0;
  await page.route('**/sounds/**', (route) => route.abort());
  await page.reload();
  await page.locator('#backing-play').click();
  await expect(page.locator('#board .current-note').first()).toBeVisible();
  await page.locator('#backing-play').click();
  expect(requests).toHaveLength(0);
  expect(await page.evaluate(() => window.audioContexts)).toBe(1);
  await page.unroute('**/sounds/**');

  // A partial download or eviction should only cost the missing file.
  const [removed] = await library(page);
  await library(page, removed);
  await page.goto('/pt' + setup);
  await complete();
  expect(requests.map((url) => url.href)).toEqual([removed]);
});

test('denied storage leaves the page silent and playback available on demand', async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', {
      get() {
        window.storageAttempted = true;
        throw new DOMException('Storage blocked', 'SecurityError');
      },
    });
  });
  const sounds = [];
  page.on('request', (request) => {
    if (request.url().includes('/sounds/')) sounds.push(request.url());
  });
  await page.goto(setup);
  await page.waitForFunction(() => window.storageAttempted);
  expect(sounds).toHaveLength(0);
  await page.locator('#backing-play').click();
  await expect(page.locator('#board .current-note').first()).toBeVisible();
  expect(sounds.length).toBeGreaterThan(0);
  await page.locator('#backing-play').click();
});

test('Play can start while the unrelated background requests are still pending', async ({
  page,
}) => {
  const { promise, resolve } = Promise.withResolvers();
  let held = 0;
  await page.route('**/sounds/drums/kick*.wav*', async (route) => {
    held++;
    await promise;
    await route.continue();
  });
  try {
    await page.goto(setup);
    await expect.poll(() => held).toBe(2);
    await page.locator('#backing-style-trigger').click();
    await page.getByRole('option', { name: 'Rock', exact: true }).click();
    await page.locator('#backing-play').click();
    await expect(page.locator('#board .current-note').first()).toBeVisible();
    await page.locator('#backing-play').click();
    expect(held).toBe(2);
  } finally {
    resolve();
  }
});
