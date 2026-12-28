// SPDX-License-Identifier: MPL-2.0

// The build supplies only public, same-origin files under this deployment.
// The band stores its WAVs separately in IndexedDB, by individual file revision.
const build = /* offline build */ {};
const scope = self.registration.scope;
const prefix = 'tukany:offline:' + scope + ':';
const cacheName = prefix + build.revision;
const pages = new Set(build.pages.map((path) => new URL(path, scope).href));
const versioned = (path) => new URL(path + '?v=' + build.revision, scope).href;
const assets = build.assets.map(versioned);
const files = new Set([...assets, ...build.onDemand.map(versioned)]);

async function install() {
  const cache = await caches.open(cacheName);
  try {
    await cache.addAll([
      ...assets.map((url) => new Request(url, { cache: 'force-cache' })),
      ...Array.from(pages, (url) => new Request(url, { cache: 'no-cache' })),
    ]);
    // Never activate a mixed snapshot during a rolling deployment.
    for (const page of pages) {
      const html = await (await cache.match(page)).text();
      if (!html.includes('styles.css?v=' + build.revision))
        throw new Error('Inconsistent release');
    }
  } catch (error) {
    await caches.delete(cacheName);
    throw error;
  }
}
self.addEventListener('install', (event) => event.waitUntil(install()));

// Leave the previous worker in control until every tab using it closes.
async function activate() {
  for (const name of await caches.keys())
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  await self.clients.claim();
}
self.addEventListener('activate', (event) => event.waitUntil(activate()));

async function navigate(request, page) {
  // Fetch fresh HTML on a normal visit. Offline, all practice queries on a
  // route use the same document. The browser keeps the actual address intact.
  try {
    const response = await fetch(request);
    if (response.status < 500) return response;
    return (await caches.match(page, { cacheName })) ?? response;
  } catch {
    return (await caches.match(page, { cacheName })) ?? Response.error();
  }
}

async function asset(request) {
  const cached = await caches.match(request.url, { cacheName }).catch(() => null);
  if (cached) return cached;
  // The PDF generator, vendor scripts and print fonts are saved on first use.
  const response = await fetch(request);
  if (response.ok) {
    try {
      const cache = await caches.open(cacheName);
      await cache.put(request.url, response.clone());
    } catch {
      // Running out of storage must not interrupt an online export.
    }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    const page = url.origin + url.pathname.replace(/\/index\.html$/, '/');
    if (pages.has(page)) event.respondWith(navigate(request, page));
  } else if (files.has(request.url)) {
    event.respondWith(asset(request));
  }
});
