// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import { chartKinds, pageUrl, referencesUrl, siteOrigin } from '../src/site.mjs';
import { discoveryCopy } from '../src/discovery-copy.mjs';
import { SCALES, TUNINGS } from '../src/catalog.mjs';
import { readPracticeLink } from '../src/practice-link.mjs';
import { assistantDirectory, textCatalog } from '../scripts/llms.mjs';
import { robots, sitemap } from '../scripts/sitemap.mjs';
import { LANGUAGES } from '../src/locales.mjs';
import { copy } from '../src/i18n.mjs';
import { escape } from '../src/board.mjs';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
test('published assets use one revision across the entry point, module graph, and styles', async () => {
  await import('../scripts/build.mjs');
  const html = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
  assert.deepEqual(
    await readFile(new URL('../dist/LICENSE', import.meta.url)),
    await readFile(new URL('../LICENSE', import.meta.url)),
  );
  const version = html.match(/src\/app\.mjs\?v=([a-f0-9]{12})/)[1];
  assert.ok(html.includes(`styles.css?v=${version}`));
  assert.ok(html.includes(`theme.js?v=${version}`));
  assert.ok(html.includes(`site.webmanifest?v=${version}`));
  assert.doesNotMatch(html, /youtube|backing-track-catalog/i);
  assert.match(html, /id="backing-play"/);
  const app = await readFile(new URL('../dist/src/app.mjs', import.meta.url), 'utf8');
  assert.ok(app.includes(`./backing-player.mjs?v=${version}`));
  const assets = await readdir(new URL('../dist/src/', import.meta.url));
  assert.ok(!assets.includes('backing-track-catalog.mjs'));
  for (const path of ['drums/kick1', 'bass/28-1', 'keys/45-1', 'guitar/40-1']) {
    assert.deepEqual(
      await readFile(new URL(`../dist/sounds/${path}.wav`, import.meta.url)),
      await readFile(new URL(`../public/sounds/${path}.wav`, import.meta.url)),
    );
  }
  for (const [name, generate] of Object.entries({
    'robots.txt': robots,
    'sitemap.xml': sitemap,
    'llms.txt': assistantDirectory,
    'llms-full.txt': textCatalog,
  })) {
    assert.equal(
      await readFile(new URL(`../dist/${name}`, import.meta.url), 'utf8'),
      generate(),
    );
  }
  const manifest = JSON.parse(
    await readFile(new URL('../dist/site.webmanifest', import.meta.url), 'utf8'),
  );
  const css = await readFile(new URL('../dist/styles.css', import.meta.url), 'utf8');
  const pdf = await readFile(new URL('../dist/src/pdf.mjs', import.meta.url), 'utf8');
  for (const [path, source] of [
    ['favicon.ico', html],
    ['assets/favicon.svg', html],
    ['assets/pinned-tab.svg', html],
    ['assets/apple-touch-icon.png', html],
    ['assets/tukany-wordmark.svg', html],
    ['assets/tukany-logo.svg', html],
    ['assets/buy-me-a-coffee.svg', html],
    ['assets/flags/us.svg', html],
    ['assets/flags/br.svg', html],
    ['assets/flags/es.svg', html],
    ['assets/flags/it.svg', html],
    ['assets/flags/fr.svg', html],
    ['assets/flags/de.svg', html],
    ['assets/tukany-logo.svg', pdf],
    ['assets/tukany-wordmark.svg', pdf],
    ['assets/tukany-wordmark-dark.svg', css],
    ['assets/tukany-logo-dark.svg', css],
    ['assets/fonts/fa-solid-900.woff2', css],
    ['assets/fonts/cookie.woff2', css],
    ['assets/instruments/telecaster-headstock.png', css],
    ['assets/instruments/bass-headstock.png', css],
  ]) {
    assert.ok(source.includes(`${path}?v=${version}`), path);
    assert.deepEqual(
      await readFile(new URL(`../dist/${path}`, import.meta.url)),
      await readFile(new URL(`../public/${path}`, import.meta.url)),
    );
  }
  for (const [file, size] of [
    ['icon-192.png', 192],
    ['icon.png', 512],
  ]) {
    const icon = manifest.icons.find((entry) => entry.sizes === `${size}x${size}`);
    assert.equal(icon.src, `./assets/${file}?v=${version}`);
    const png = await readFile(new URL(`../dist/assets/${file}`, import.meta.url));
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
  }
  assert.ok(
    html.indexOf(`theme.js?v=${version}`) < html.indexOf(`styles.css?v=${version}`),
  );
  for (const name of await readdir(new URL('../dist/src/', import.meta.url))) {
    const source = await readFile(
      new URL(`../dist/src/${name}`, import.meta.url),
      'utf8',
    );
    for (const match of source.matchAll(/['"]\.\/[^'"]+\.mjs([^'"]*)['"]/g))
      assert.equal(match[1], `?v=${version}`, name);
  }
  const published = await import(`../dist/src/music.mjs?v=${version}`);
  assert.equal(published.normalizeState().frets, 21);
  assert.equal(published.normalizeState({ instrument: 'bass' }).frets, 20);
});

test('all explorers and charts ship localized, reciprocal, crawlable pages', async () => {
  await import('../scripts/build.mjs');
  const dist = new URL('../dist/', import.meta.url);
  const files = await readdir(dist, { recursive: true });
  const editions = Object.entries(LANGUAGES).flatMap(([lang, { tag }]) =>
    [undefined, ...chartKinds].map((kind) => {
      const url = pageUrl(lang, kind);
      return {
        lang,
        tag,
        kind,
        url,
        file: new URL(url).pathname.slice(1) + 'index.html',
      };
    }),
  );
  assert.deepEqual(
    files.filter((name) => name.endsWith('.html')).sort(),
    editions.map(({ file }) => file).sort(),
  );
  const titles = new Set();
  const descriptions = new Set();
  for (const { lang, tag, url, file, kind } of editions) {
    const alternates = Object.fromEntries(
      editions.filter((item) => item.kind === kind).map(({ lang, url }) => [lang, url]),
    );
    alternates['x-default'] = alternates.en;
    const html = await readFile(new URL(file, dist), 'utf8');
    const md = await readFile(new URL(file.replace('.html', '.md'), dist), 'utf8');
    assert.ok(
      html.includes(`rel="alternate" type="text/markdown" href="${url}index.md"`),
      file,
    );
    assert.ok(
      html.includes(`rel="describedby" type="text/plain" href="${siteOrigin}/llms.txt"`),
      file,
    );
    assert.ok(html.includes('name="robots" content="max-image-preview:large"'), file);
    assert.ok(
      md.startsWith('# [Tukany · ') && md.split('\n')[0].endsWith(`](${url})`),
      file,
    );
    assert.ok(html.includes(referencesUrl) && md.includes(referencesUrl), file);
    assert.doesNotMatch(md, /undefined|\{\w+\}/, file);
    assert.ok(html.includes(`<html lang="${tag}"`), file);
    assert.equal(html.match(/<h1\b/g)?.length, 1, file);
    const info = discoveryCopy[lang];
    const title = html.match(/<title>([^<]+)<\/title>/)[1];
    assert.ok(!titles.has(title), file);
    titles.add(title);
    if (!kind) {
      assert.ok(html.includes(`<title>${escape(copy[lang].pageTitle)}</title>`), file);
      assert.ok(
        html.includes(
          `name="description" content="${escape(copy[lang].metaDescription)}"`,
        ),
        file,
      );
      assert.ok(html.includes(escape(copy[lang].explorerTitle)), file);
      assert.ok(html.includes(escape(copy[lang].license)), file);
      assert.ok(html.includes(escape(info.overview)), file);
      const ids = info.questions.map(({ id }) => id);
      assert.deepEqual(
        ids,
        discoveryCopy.en.questions.map(({ id }) => id),
      );
      assert.equal(new Set(ids).size, ids.length);
      for (const { id, question, answer } of info.questions) {
        assert.ok(html.includes(`<details id="answer-${id}">`), file);
        assert.ok(html.includes(escape(question)), file);
        assert.ok(html.includes(escape(answer)), file);
        assert.ok(
          md.includes(`[${question}](${url}#answer-${id})`) && md.includes(answer),
          file,
        );
      }
      assert.ok(
        md.includes(copy[lang].transposeGuide) && md.includes('?key=C#pdf-export'),
        file,
      );
    } else {
      assert.ok(html.includes(`<h1>${escape(info[kind + 'Heading'])}</h1>`), file);
      assert.ok(title.includes(escape(info[kind + 'Heading'])), file);
      assert.doesNotMatch(html, /src\/app\.mjs/);
      const rows = new Map(
        [...html.matchAll(/<tr id="([^"]+)">([\s\S]*?)<\/tr>/g)].map(([, id, row]) => [
          id,
          row,
        ]),
      );
      const items = kind === 'scale' ? SCALES : TUNINGS;
      assert.equal(rows.size, items.length, file);
      const markdownRows = md.split('\n').filter((line) => line.startsWith('| ['));
      assert.equal(markdownRows.length, items.length, file);
      for (const [index, row] of [...rows.values()].entries()) {
        const markdown = markdownRows[index];
        const notes = row.match(/class="chart-notes"[^>]*>([^<]+)</)[1];
        assert.ok(markdown.includes(`| ${notes} |`), markdown);
        for (const [, href] of row.matchAll(/href="([^"]+)"/g)) {
          const target = new URL(href.replaceAll('&amp;', '&'), url);
          assert.ok(markdown.includes(`](${target.href})`), markdown);
        }
      }
      for (const { id } of items) {
        const row = rows.get(id);
        assert.ok(row, id);
        const states = [...row.matchAll(/href="([^"]+)"/g)].map(([, href]) => {
          const target = new URL(href.replaceAll('&amp;', '&'), url);
          assert.equal(target.origin + target.pathname, pageUrl(lang));
          assert.equal(target.searchParams.get('key'), 'C');
          return readPracticeLink(target.searchParams).state;
        });
        assert.deepEqual(
          states.map((s) => s[kind]),
          kind === 'scale' ? [id, id] : [id],
        );
        if (kind === 'scale')
          assert.deepEqual(
            states.map((s) => s.instrument),
            ['guitar', 'bass'],
          );
      }
    }
    assert.doesNotMatch(
      html,
      />undefined<|<!-- (page-metadata|about-tukany) -->|\{(scales|tunings|strings|instrument)\}/,
    );
    assert.doesNotMatch(
      html,
      /footer-resources|practice-example|practice-guides|edition-links/,
    );
    assert.deepEqual(
      [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(
        (match) => match[1],
      ),
      [url],
    );
    const alternateLinks = [
      ...html.matchAll(/<link\b[^>]*rel="alternate"[^>]*hreflang=[^>]*>/g),
    ].map(([link]) => [
      link.match(/hreflang="([^"]+)"/)[1],
      link.match(/href="([^"]+)"/)[1],
    ]);
    assert.equal(alternateLinks.length, Object.keys(alternates).length);
    assert.deepEqual(Object.fromEntries(alternateLinks), alternates);
    assert.ok(html.includes(`property="og:url" content="${url}"`));
    assert.ok(html.includes(`property="og:locale" content="${tag.replace('-', '_')}"`));
    const locales = [
      ...html.matchAll(/property="og:locale:alternate" content="([^"]+)"/g),
    ].map(([, locale]) => locale);
    assert.deepEqual(
      locales,
      Object.values(LANGUAGES)
        .filter((item) => item.tag !== tag)
        .map((item) => item.tag.replace('-', '_')),
    );
    assert.ok(html.includes('name="twitter:card" content="summary_large_image"'));
    const revision = html.match(/styles\.css\?v=([a-f0-9]{12})/)[1];
    if (kind) assert.ok(html.includes(`charts.css?v=${revision}`), file);
    if (kind === 'scale') assert.ok(html.includes(`scale-chart.mjs?v=${revision}`), file);
    const preview = `${siteOrigin}/assets/tukany-social.jpg?v=${revision}`;
    assert.ok(html.includes(`property="og:image" content="${preview}"`));
    assert.ok(html.includes(`name="twitter:image" content="${preview}"`));
    const schema = JSON.parse(html.match(/id="page-schema">([^<]+)<\/script>/)[1]);
    const page = schema['@graph'].find(
      (entity) => entity['@type'] === (kind ? 'CollectionPage' : 'WebPage'),
    );
    const app = schema['@graph'].find((entity) => entity['@type'] === 'WebApplication');
    assert.equal(page.primaryImageOfPage.url, preview);
    assert.equal(page.url, url);
    assert.equal(page.inLanguage, tag);
    assert.equal(escape(page.name), title);
    assert.ok(!descriptions.has(page.description), file);
    descriptions.add(page.description);
    assert.equal(page.isAccessibleForFree, true);
    assert.equal(page.relatedLink.length, chartKinds.length);
    if (kind) {
      assert.equal(app, undefined);
      assert.equal(page.license, 'https://creativecommons.org/licenses/by/4.0/');
      assert.equal(page.hasPart.length, html.match(/<table /g).length);
      for (const table of page.hasPart) {
        assert.equal(table['@type'], 'Table');
        assert.equal(table.inLanguage, tag);
        assert.ok(html.includes(`id="${new URL(table['@id']).hash.slice(1)}"`), file);
        assert.ok(md.includes(`[${table.name}](${table['@id']})`), file);
      }
    } else {
      assert.equal(page.mainEntity['@id'], app['@id']);
      assert.equal(app.image, `${siteOrigin}/assets/icon.png?v=${revision}`);
      assert.equal(app.offers.price, 0);
      assert.equal(app.isAccessibleForFree, true);
      assert.ok(app.featureList.includes(copy[lang].transposeGuide));
    }
    assert.ok(
      html.includes(`name="description" content="${escape(page.description)}"`),
      file,
    );
    const links = [...html.matchAll(/<a\s[^>]*?href="([^"]+)"/g)].map(
      ([, href]) => new URL(href.replaceAll('&amp;', '&'), url),
    );
    if (!kind) {
      for (const chart of chartKinds)
        assert.ok(
          links.some((link) => link.href === pageUrl(lang, chart)),
          file,
        );
    }
    for (const target of links.filter((target) => target.origin === siteOrigin)) {
      const path = target.pathname.slice(1);
      assert.ok(
        files.includes(target.pathname.endsWith('/') ? path + 'index.html' : path),
        target.href,
      );
    }
    assert.ok(links.some((link) => link.href === 'https://lucasgmarques.com/'));
  }
});

test('documentation and assistant links point to published pages and real sections', async () => {
  await import('../scripts/build.mjs');
  const root = new URL('../', import.meta.url);
  const dist = new URL('dist/', root);
  const files = await readdir(dist, { recursive: true });
  const docs = [
    ...(await readdir(root)).filter((name) => name.endsWith('.md')),
    ...(await readdir(new URL('docs/', root), { recursive: true }))
      .filter((name) => name.endsWith('.md'))
      .map((name) => 'docs/' + name),
    ...files
      .filter((name) => /(^|\/)index\.md$|^llms(-full)?\.txt$/.test(name))
      .map((name) => 'dist/' + name),
  ];
  const pages = new Map();
  for (const file of docs) {
    const source = await readFile(new URL(file, root), 'utf8');
    for (const [, href] of source.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
      const url = new URL(href);
      if (url.origin !== siteOrigin && url.origin !== 'http://127.0.0.1:4173') continue;
      const path =
        url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
      assert.ok(files.includes(path), `${file} links to a missing file at ${href}`);
      if (!url.hash) continue;
      if (!pages.has(path)) pages.set(path, await readFile(new URL(path, dist), 'utf8'));
      assert.ok(
        pages.get(path).includes(`id="${url.hash.slice(1)}"`),
        `${file} links to a missing section at ${href}`,
      );
    }
  }
});
