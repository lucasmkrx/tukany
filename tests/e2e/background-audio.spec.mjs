// SPDX-License-Identifier: MPL-2.0

import { expect, test } from '@playwright/test';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { samples } from '../../src/backing-band.mjs';

const setup = '/?key=A&scale=major-pentatonic&hand=left&pattern=two-per-string-3';
const cacheName = 'tukany:sounds:/sounds/';

function observeAudio(page) {
  return page.addInitScript(() => {
    const prepared = new WeakSet();
    window.audioContexts = 0;
    window.preparedSizes = [];
    window.reusedBuffers = 0;
    window.AudioContext = class extends AudioContext {
      constructor(options) {
        super(options);
        window.audioContexts++;
      }
    };
    const decode = OfflineAudioContext.prototype.decodeAudioData;
    OfflineAudioContext.prototype.decodeAudioData = async function (data, ...args) {
      const size = data.byteLength;
      const buffer = await decode.call(this, data, ...args);
      if (!window.audioContexts) {
        prepared.add(buffer);
        window.preparedSizes.push(size);
      }
      return buffer;
    };
    // A completed decode only helps if the player uses the same buffer.
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (prepared.has(this.buffer)) window.reusedBuffers++;
      return start.apply(this, args);
    };
  });
}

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

test('the opening sounds get priority before the last page image finishes', async ({
  page,
}) => {
  const image = Promise.withResolvers();
  await page.route('**/assets/tukany-logo.svg*', async (route) => {
    await image.promise;
    await route.continue();
  });
  // Hold the first wave before the browser applies its own connection limit.
  await page.addInitScript(() => {
    const fetch = window.fetch;
    window.openingRequests = new Set();
    window.fetch = (url, options) => {
      if (!String(url).includes('/sounds/')) return fetch(url, options);
      window.openingRequests.add(String(url));
      return new Promise(() => {});
    };
  });
  try {
    await page.goto(setup, { waitUntil: 'domcontentloaded' });
    await expect
      .poll(() => page.evaluate(() => window.openingRequests.size))
      .toBeGreaterThan(6);
    expect(await page.evaluate(() => document.readyState)).toBe('interactive');
  } finally {
    image.resolve();
    await page.waitForLoadState('load');
  }
});

test('the first visit saves every WAV without starting audio and reloads reuse the library', async ({
  page,
}) => {
  test.slow();
  const requests = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname.startsWith('/sounds/')) requests.push(url);
  });
  await observeAudio(page);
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
  const prepared = await page.evaluate(() => window.preparedSizes.length);
  expect(prepared).toBeGreaterThan(0);
  expect(prepared).toBeLessThan(samples.length);
  await expect(page.locator('#backing-play')).toHaveAccessibleName('Play backing track');
  await expect(page.locator('#backing-status')).toBeHidden();

  // Force an actual cache hit, even with no network available for audio.
  requests.length = 0;
  await page.route('**/sounds/**', (route) => route.abort());
  await page.reload();
  await expect
    .poll(() => page.evaluate(() => window.preparedSizes.length))
    .toBeGreaterThanOrEqual(prepared);
  await page.locator('#backing-play').click();
  await expect(page.locator('#board .current-note').first()).toBeVisible();
  expect(await page.evaluate(() => window.reusedBuffers)).toBeGreaterThan(0);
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

test('switching to Rock prepares its guitar and plays while Blues downloads are stalled', async ({
  page,
}) => {
  await observeAudio(page);
  const { promise, resolve } = Promise.withResolvers();
  const held = Promise.withResolvers();
  await page.route('**/sounds/drums/kick*.wav*', async (route) => {
    held.resolve();
    await promise;
    await route.continue();
  });
  try {
    await page.goto(setup);
    await held.promise;
    // Only the electric guitar picks have these WAV lengths. Cabinets are
    // prepared separately because they need the output device's sample rate.
    const pick = page.waitForResponse(/\/sounds\/guitar\/(?:a-|mute-)?\d+-\d\.wav/);
    await page.locator('#backing-style-trigger').click();
    await page.getByRole('option', { name: 'Rock', exact: true }).click();
    const size = (await (await pick).body()).byteLength;
    await expect.poll(() => page.evaluate(() => window.preparedSizes)).toContain(size);
    expect(await page.evaluate(() => window.audioContexts)).toBe(0);
    await page.locator('#backing-play').click();
    await expect(page.locator('#board .current-note').first()).toBeVisible();
    await page.locator('#backing-play').click();
  } finally {
    resolve();
  }
});
