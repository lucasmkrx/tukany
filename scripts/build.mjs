// SPDX-License-Identifier: MPL-2.0

import { explorerPage } from './homepage.mjs';
import { chartGroups, chartPage } from './charts.mjs';
import { assistantDirectory, markdownPage, textCatalog } from './llms.mjs';
import { robots, sitemap } from './sitemap.mjs';
import { chartKinds, chartPath, explorerPath } from '../src/site.mjs';
import { LANGUAGES } from '../src/locales.mjs';
import { cp, mkdir, rm, writeFile, readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url),
  dist = new URL('dist/', root);
// Keep the historical video catalog available to the maintenance CLI only.
const archived = new Set([
  'backing-tracks.mjs',
  'backing-track-catalog.mjs',
  'guitar-practice-tracks.mjs',
  'bass-practice-tracks.mjs',
  'arpeggio-practice-tracks.mjs',
]);
const modules = await Promise.all(
  (await readdir(new URL('src/', root)))
    .filter((name) => name.endsWith('.mjs') && !archived.has(name))
    .sort()
    .map(async (name) => [name, await readFile(new URL(`src/${name}`, root), 'utf8')]),
);
const css = await readFile(new URL('public/styles.css', root), 'utf8');
const chartCss = await readFile(new URL('public/charts.css', root), 'utf8');
const theme = await readFile(new URL('public/theme.js', root), 'utf8');
const manifest = await readFile(new URL('public/site.webmanifest', root), 'utf8');
const visualAssets = [
  'assets/fonts/fa-solid-900.woff2',
  'assets/fonts/cookie.woff2',
  'assets/fonts/ibm-plex-sans.woff2',
  'assets/fonts/ibm-plex-mono.woff2',
  'assets/fonts/ibm-plex-mono-semibold.woff2',
  'assets/fonts/ibm-plex-mono-bold.woff2',
  'favicon.ico',
  'assets/favicon.svg',
  'assets/pinned-tab.svg',
  'assets/icon.png',
  'assets/icon-192.png',
  'assets/apple-touch-icon.png',
  'assets/tukany-wordmark.svg',
  'assets/tukany-logo.svg',
  'assets/tukany-wordmark-dark.svg',
  'assets/tukany-logo-dark.svg',
  'assets/buy-me-a-coffee.svg',
  'assets/flags/us.svg',
  'assets/flags/br.svg',
  'assets/flags/es.svg',
  'assets/flags/it.svg',
  'assets/flags/fr.svg',
  'assets/flags/de.svg',
  'assets/tukany-social.jpg',
  'assets/instruments/telecaster-headstock.png',
  'assets/instruments/bass-headstock.png',
];
const revisionHash = createHash('sha256')
  .update(JSON.stringify(modules))
  .update(css)
  .update(chartCss)
  .update(theme)
  .update(manifest);
for (const path of visualAssets) {
  revisionHash.update(await readFile(new URL(`public/${path}`, root)));
}
const sounds = new URL('public/sounds/', root);
const soundVersions = {};
for (const path of (await readdir(sounds, { recursive: true }))
  .filter((path) => path.endsWith('.wav'))
  .sort()) {
  const bytes = await readFile(new URL(path, sounds));
  revisionHash.update(path).update(bytes);
  soundVersions[path.slice(0, -4)] = createHash('sha256')
    .update(bytes)
    .digest('hex')
    .slice(0, 12);
}
const revision = revisionHash.digest('hex').slice(0, 12);
function versionVisualAssets(source) {
  for (const path of visualAssets)
    source = source.replaceAll(path, `${path}?v=${revision}`);
  return source;
}
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(new URL('public/', root), dist, { recursive: true });
await cp(new URL('LICENSE', root), new URL('LICENSE', dist));
await mkdir(new URL('src/', dist), { recursive: true });
// Version the whole module graph, so an updated entry point cannot load stale dependencies.
for (const [name, source] of modules) {
  const versioned = versionVisualAssets(source)
    .replace('/* WAV hashes */ {}', () => JSON.stringify(soundVersions))
    .replace(
      /(['"])(\.\/[^'"]+\.mjs)\1/g,
      (_, quote, path) => `${quote}${path}?v=${revision}${quote}`,
    );
  await writeFile(new URL(`src/${name}`, dist), versioned);
}
async function writePage(path, source, markdown) {
  const directory = new URL(path, dist);
  await mkdir(directory, { recursive: true });
  const depth = path.split('/').length - 2;
  const prefix = depth ? '../'.repeat(depth) : './';
  const html = versionVisualAssets(source)
    .replace(
      /(\.\/(?:src\/[\w-]+\.mjs|theme\.js|site\.webmanifest|styles\.css|charts\.css))"/g,
      `$1?v=${revision}"`,
    )
    .replace(/\b(href|src|data-flag)="\.\//g, `$1="${prefix}`);
  await writeFile(new URL('index.html', directory), html);
  await writeFile(new URL('index.md', directory), markdown);
}
const template = await readFile(new URL('public/index.html', root), 'utf8');
for (const lang of Object.keys(LANGUAGES)) {
  await writePage(explorerPath(lang), explorerPage(template, lang), markdownPage(lang));
  for (const kind of chartKinds) {
    const groups = chartGroups(lang, kind);
    await writePage(
      chartPath(lang, kind),
      chartPage(lang, kind, groups),
      markdownPage(lang, kind, groups),
    );
  }
}
await writeFile(new URL('site.webmanifest', dist), versionVisualAssets(manifest));
await writeFile(new URL('robots.txt', dist), robots());
await writeFile(new URL('sitemap.xml', dist), sitemap());
await writeFile(new URL('llms.txt', dist), assistantDirectory());
await writeFile(new URL('llms-full.txt', dist), textCatalog());
await writeFile(new URL('styles.css', dist), versionVisualAssets(css));
await writeFile(new URL('.nojekyll', dist), '');
console.log(
  `Built dist/ (${revision}; relative paths support GitHub Pages project sites).`,
);
