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
  let storage,
    writable = true;

  function address(id) {
    const url = new URL(id + '.wav', base);
    url.search = versions[id] ? '?v=' + versions[id] : revision;
    return url;
  }

  const cache = () => (storage ??= openLibrary(name));

  async function read(id, signal, background) {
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
    const response = await fetch(url, { signal, priority: background ? 'low' : 'auto' });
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

  function request(id, signal, background = false) {
    if (!pending.has(id)) {
      pending.set(
        id,
        read(id, signal, background).finally(() => pending.delete(id)),
      );
    }
    return pending.get(id);
  }

  async function bytes(id) {
    // A foreground request can join a background transfer just as the
    // player cancels the library. Retry only that interrupted recording.
    const data = await request(id).catch((error) => {
      if (error.name === 'AbortError') return request(id);
      throw error;
    });
    // decodeAudioData takes ownership of its buffer.
    return data.slice(0);
  }

  async function discard(id) {
    const store = await cache();
    if (store) await access(store, 'delete', address(id).href).catch(() => {});
  }

  async function inventory(ids, clean = false) {
    const store = await cache();
    if (!store) throw new Error('Sound storage unavailable');
    const missing = new Map(ids.map((id) => [address(id).href, id]));
    for (const key of await access(store, 'getAllKeys')) {
      if (!missing.delete(key) && clean) await access(store, 'delete', key);
    }
    return missing;
  }

  async function status(ids) {
    const missing = await inventory(ids);
    return { total: ids.length, stored: ids.length - missing.size };
  }

  async function fill(ids, { onProgress, signal }) {
    signal?.throwIfAborted();
    const missing = await inventory(ids, true);
    // Explicit retry after a full disk or quota error. The user may have
    // freed space since playback last tried to save a recording.
    writable = true;
    const total = ids.length;
    let stored = total - missing.size;
    let failed = false;
    onProgress?.({ total, stored });
    // Other tabs may already have saved some sounds. Check after obtaining
    // the lock, and verify the final count against committed transactions.
    const queue = missing.values();
    async function worker() {
      for (const id of queue) {
        if (failed) return;
        signal?.throwIfAborted();
        try {
          if (!writable) throw new Error('Sound storage unavailable');
          await request(id, signal, true);
          if (!writable) throw new Error('Sound storage full');
          signal?.throwIfAborted();
          if (!failed) onProgress?.({ total, stored: ++stored });
        } catch (error) {
          failed = true;
          throw error;
        }
      }
    }
    await Promise.all([worker(), worker()]);
    signal?.throwIfAborted();
    const result = await status(ids);
    if (result.stored !== total) throw new Error('Incomplete sound library');
    return result;
  }

  function download(ids, options = {}) {
    const run = () => fill(ids, options);
    if (!navigator.locks) return run();
    return navigator.locks.request(name, { signal: options.signal }, run);
  }

  async function prepareOpening(prepare) {
    if (!writable || !(await cache())) return;
    // No audio device is opened and no other style is fetched.
    if (navigator.locks) await navigator.locks.request(name + ':opening', prepare);
    else await prepare();
  }
  return { bytes, discard, status, download, prepareOpening };
}
