// SPDX-License-Identifier: MPL-2.0

// scripts/build.mjs fills this table from the recordings. An unrelated site
// update should never invalidate the entire sound library.
const versions = /* WAV hashes */ {};

// Keep the original bytes in IndexedDB. Some WebKit sessions retain the
// Cache Storage container across a reload but lose all of its responses.
function openLibrary(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('wav');
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  }).catch(() => undefined);
}

function access(db, action, ...args) {
  return new Promise((resolve, reject) => {
    const write = action === 'put' || action === 'delete';
    const tx = db.transaction('wav', write ? 'readwrite' : 'readonly');
    const request = tx.objectStore('wav')[action](...args);
    // Quota failures can abort the transaction after a successful put.
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

export function createSampleStore(source) {
  const base = new URL('../sounds/', source);
  const revision = new URL(source).search;
  const name = 'tukany:sounds:' + base.pathname;
  const pending = new Map();
  const foreground = new Set();
  let storage,
    writable = true;

  function address(id) {
    const url = new URL(id + '.wav', base);
    url.search = versions[id] ? '?v=' + versions[id] : revision;
    return url;
  }

  const cache = () => (storage ??= openLibrary(name));

  async function read(id, background) {
    const url = address(id);
    const store = await cache();
    if (store) {
      try {
        const hit = await access(store, 'get', url.href);
        if (hit) return hit;
      } catch {
        writable = false;
      }
    }
    const response = await fetch(url, { priority: background ? 'low' : 'auto' });
    if (!response.ok) throw new Error('Missing sample ' + id);
    const bytes = await response.arrayBuffer();
    if (store && writable) {
      try {
        await access(store, 'put', bytes, url.href);
      } catch {
        // Keep playing the downloaded sound even when storage is full.
        writable = false;
      }
    }
    return bytes;
  }

  function request(id, background = false) {
    if (!pending.has(id)) {
      pending.set(
        id,
        read(id, background).finally(() => pending.delete(id)),
      );
    }
    return pending.get(id);
  }

  async function bytes(id) {
    const data = request(id);
    foreground.add(data);
    try {
      // decodeAudioData takes ownership of its buffer. A concurrent consumer
      // of the same request needs its own copy.
      return (await data).slice(0);
    } finally {
      foreground.delete(data);
    }
  }

  async function discard(id) {
    const store = await cache();
    if (store) await access(store, 'delete', address(id).href).catch(() => {});
  }

  async function fill(ids, prepare) {
    const store = await cache();
    if (!store || !writable) return;
    // Prepare the selected chart inside the same cross-tab lock, even when
    // every file is already stored. Only the raw bytes persist across visits.
    await prepare();
    const missing = new Map([...ids].map((id) => [address(id).href, id]));
    for (const key of await access(store, 'getAllKeys')) {
      if (!missing.delete(key)) await access(store, 'delete', key);
    }

    // Keep the connection available for Play and for the rest of the page.
    const queue = missing.values();
    let failures = 0;
    async function worker() {
      for (const id of queue) {
        while (foreground.size) await Promise.allSettled(foreground);
        if (!writable || failures >= 3 || navigator.onLine === false) break;
        try {
          await request(id, true);
          failures = 0;
        } catch {
          // A failed file remains eligible for Play or the next visit.
          failures++;
        }
      }
    }
    await Promise.all([worker(), worker()]);
  }

  async function preload(ids, prepare) {
    // A second tab can check what remains when the first tab finishes or closes.
    if (navigator.locks) await navigator.locks.request(name, () => fill(ids, prepare));
    else await fill(ids, prepare);
  }
  return { bytes, discard, preload };
}
