// SPDX-License-Identifier: MPL-2.0

// Compare the documents crawlers receive with a known build, without
// following redirects, executing the app or depending on a search API.
import { readFile } from 'node:fs/promises';
import { LANGUAGES } from '../src/locales.mjs';
import { chartKinds, chartPath, explorerPath } from '../src/site.mjs';

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:4173/');
if (!base.pathname.endsWith('/')) base.pathname += '/';
const dist = new URL('../dist/', import.meta.url);
const allowed = {
  html: ['text/html'],
  md: ['text/markdown', 'text/plain'],
  txt: ['text/plain'],
  xml: ['application/xml', 'text/xml'],
};
const documents = ['robots.txt', 'sitemap.xml'];
for (const lang of Object.keys(LANGUAGES)) {
  const home = explorerPath(lang);
  documents.push(home + 'llms.txt', home + 'llms-full.txt');
  for (const path of [home, ...chartKinds.map((kind) => chartPath(lang, kind))])
    documents.push(path, path + 'index.md');
}

async function check(path) {
  const file = path.endsWith('/') ? path + 'index.html' : path;
  const expected = await readFile(new URL(file, dist), 'utf8');
  const response = await fetch(new URL(path, base), {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
  });
  const body = await response.text();
  if (response.status !== 200) throw new Error('HTTP ' + response.status);
  const type = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (!allowed[file.split('.').at(-1)].includes(type))
    throw new Error('Unexpected content type ' + type);
  const robots = response.headers.get('x-robots-tag') ?? '';
  if (file.endsWith('.html') && /\b(?:noindex|none|nosnippet)\b/i.test(robots))
    throw new Error('Restricted HTML preview or indexing via X-Robots-Tag ' + robots);
  if (body.trim() !== expected.trim())
    throw new Error('Served content differs from dist/' + file.replace(/^\.\//, ''));
}

let failures = 0;
for (const path of documents) {
  try {
    await check(path);
  } catch (error) {
    // Stop early when the build or server is unavailable.
    if (error.code === 'ENOENT' || error.cause?.code || error.name === 'TimeoutError')
      throw error;
    console.error(new URL(path, base).href, error.message);
    failures++;
  }
}
console.log(
  `${documents.length - failures}/${documents.length} discovery documents match the build at ${base.href}`,
);
if (failures) process.exitCode = 1;
