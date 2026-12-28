// SPDX-License-Identifier: MPL-2.0

import { test, expect } from './practice-test.mjs';
import {
  chartKinds,
  chartPath,
  pageUrl,
  practiceExamples,
  siteOrigin,
} from '../../src/site.mjs';
import { copy } from '../../src/i18n.mjs';
import { LANGUAGES } from '../../src/locales.mjs';

async function expectChartLinks(page, lang, prefix = '/') {
  const root = new URL(prefix, page.url());
  for (const kind of ['scale', 'tuning']) {
    const link = page.locator(`#about a[data-chart="${kind}"]`);
    await expect(link).toBeVisible();
    const target = new URL(await link.getAttribute('href'), page.url());
    expect(target.href).toBe(new URL(chartPath(lang, kind), root).href);
  }
}

test('a crawler can fetch every sitemap entry and the assistant directory', async ({
  request,
}) => {
  const robots = await request.get('/robots.txt');
  expect(robots.headers()['content-type']).toContain('text/plain');
  expect(await robots.text()).toContain(`Sitemap: ${siteOrigin}/sitemap.xml`);
  for (const lang of Object.keys(LANGUAGES)) {
    const path = new URL(pageUrl(lang)).pathname;
    const directory = await request.get(path + 'llms.txt', { maxRedirects: 0 });
    expect(directory.ok()).toBe(true);
    expect(directory.headers()['content-type']).toContain('text/plain');
    expect(await directory.text()).toContain(pageUrl(lang) + 'llms-full.txt');
    const catalog = await request.get(path + 'llms-full.txt', { maxRedirects: 0 });
    expect(catalog.ok()).toBe(true);
    expect(catalog.headers()['content-type']).toContain('text/plain');
    expect(await catalog.text()).toContain('D2 A2 D3 G3 B3 E4');
  }
  const index = await request.get('/sitemap.xml');
  expect(index.ok()).toBe(true);
  expect(index.headers()['content-type']).toContain('application/xml');
  const entries = [...(await index.text()).matchAll(/<loc>([^<]+)<\/loc>/g)];
  expect(entries).toHaveLength(Object.keys(LANGUAGES).length * (chartKinds.length + 1));
  for (const [, location] of entries) {
    const url = new URL(location);
    expect(url.origin).toBe(siteOrigin);
    const response = await request.get(url.pathname, { maxRedirects: 0 });
    expect(response.status(), location).toBe(200);
    expect(response.headers()['content-type']).toContain('text/html');
    expect(await response.text()).toContain(`rel="canonical" href="${url.href}"`);
    const markdown = await request.get(url.pathname + 'index.md', { maxRedirects: 0 });
    expect(markdown.status(), location).toBe(200);
    expect(markdown.headers()['content-type']).toContain('text/markdown');
    expect((await markdown.text()).split('\n')[0]).toContain(`](${url.href})`);
  }
});

test('linked practice answers stay open and metadata follows the selected edition', async ({
  page,
}) => {
  await page.goto('/fr/#answer-downloads');
  const answer = page.locator('#answer-downloads p');
  await expect(answer).toBeVisible();
  await expect(answer).toContainText(copy.fr.transposeGuide);
  const alternates = page.locator('meta[property="og:locale:alternate"]');
  for (const lang of ['de', 'ja', 'zh', 'ko', 'id', 'ru']) {
    const { tag } = LANGUAGES[lang];
    const canonical = `${siteOrigin}/${lang}/`;
    await page.locator('#language').selectOption(lang);
    await expect(answer).toContainText(copy[lang].transposeGuide);
    await expect(answer).toBeVisible();
    await expectChartLinks(page, lang);
    await expect(page).toHaveTitle(copy[lang].pageTitle);
    await expect(page.locator('link[rel="describedby"]')).toHaveAttribute(
      'href',
      pageUrl(lang) + 'llms.txt',
    );
    await expect(page.locator('link[type="text/markdown"]')).toHaveAttribute(
      'href',
      canonical + 'index.md',
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      canonical,
    );
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      'content',
      tag.replace('-', '_'),
    );
    expect(
      await alternates.evaluateAll((nodes) => nodes.map((node) => node.content)),
    ).toEqual(
      Object.values(LANGUAGES)
        .filter((item) => item.tag !== tag)
        .map((item) => item.tag.replace('-', '_')),
    );
    const schema = JSON.parse(await page.locator('#page-schema').textContent());
    const webPage = schema['@graph'].find((node) => node['@type'] === 'WebPage');
    expect(webPage.url).toBe(canonical);
    expect(webPage.inLanguage).toBe(tag);
  }
  await page.evaluate(() => {
    location.hash = 'answer-backing';
  });
  await expect(page.locator('#answer-backing p')).toBeVisible();
});

test.describe('static explorer', () => {
  test.use({ javaScriptEnabled: false });

  for (const [lang, { tag }] of Object.entries(LANGUAGES)) {
    test(`${tag} displays its title and instructions without JavaScript`, async ({
      page,
    }) => {
      const path = lang === 'en' ? '/' : `/${lang}/`;
      const response = await page.goto(path);
      expect(response.ok()).toBe(true);
      await expect(page.locator('html')).toHaveAttribute('lang', tag);
      await expect(page).toHaveTitle(copy[lang].pageTitle);
      await expect(page.locator('link[rel="describedby"]')).toHaveAttribute(
        'href',
        pageUrl(lang) + 'llms.txt',
      );
      await expect(
        page.getByRole('heading', { name: copy[lang].explorerTitle }),
      ).toBeVisible();
      await expect(page.getByText(copy[lang].noScript)).toBeVisible();
      await expect(page.locator('.workspace')).toBeHidden();
      await expect(page.locator('#about details > summary').first()).toBeVisible();
      const links = page.locator('#about li a');
      await expect(links).toHaveText(practiceExamples(lang).map((item) => item.label));
      for (const [i, example] of practiceExamples(lang).entries()) {
        const target = new URL(await links.nth(i).getAttribute('href'), page.url());
        expect(target.pathname + target.search + target.hash).toBe(
          example.href.slice(siteOrigin.length),
        );
      }
      await expectChartLinks(page, lang);
    });
  }

  test('the tuning chart lists open pitches and links to Drop D without JavaScript', async ({
    page,
  }) => {
    await page.goto('/de/');
    await page.locator('#about a[data-chart="tuning"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de-DE');
    const row = page.locator('tr#guitar-drop-d');
    await expect(row).toContainText('D2 A2 D3 G3 B3 E4');
    await row.locator('a').click();
    await expect(page).toHaveURL(
      (url) =>
        url.pathname === '/de/' &&
        url.searchParams.get('key') === 'C' &&
        (url.searchParams.get('scale') ?? 'major') === 'major' &&
        (url.searchParams.get('instrument') ?? 'guitar') === 'guitar' &&
        url.searchParams.get('tuning') === 'drop-d',
    );
  });
});

test('a tuning link preserves the flat spelling shown in the chart', async ({ page }) => {
  await page.goto(chartPath('en', 'tuning'));
  const row = page.locator('tr#guitar-eb-standard');
  const notes = await row.locator('.chart-notes').textContent();
  await row.getByRole('link', { name: 'E♭ standard · Guitar · 6 strings' }).click();
  await page.locator('#instrument-toggle').click();
  await expect(page.locator('#open-string-pitches')).toHaveText(notes);
});

test('a transposed scale chart opens the matching bass fretboard in the same language', async ({
  page,
}) => {
  await page.goto('/pt/');
  await page.locator('#about a[data-chart="scale"]').click();
  await expect(page.locator('#chart-root')).toHaveValue('0');
  const row = page.locator('tr#minor-pentatonic');
  await expect(row.locator('.chart-notes')).toHaveText('C E♭ F G B♭');
  await page.locator('#chart-root').selectOption('9');
  await expect(row.locator('.chart-notes')).toHaveText('A C D E G');
  await row.locator('a[data-instrument="bass"]').click();
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/pt/' &&
      url.searchParams.get('key') === 'A' &&
      url.searchParams.get('scale') === 'minor-pentatonic' &&
      url.searchParams.get('instrument') === 'bass' &&
      url.hash === '#fretboard',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.locator('#board .board-string')).toHaveCount(4);
  await expect(page.locator('#formula-degrees .formula-note')).toHaveText([
    'A',
    'C',
    'D',
    'E',
    'G',
  ]);
});

test('language changes retain the practice session on the homepage', async ({ page }) => {
  await page.goto('/?lang=pt#fretboard');
  await expect(page.locator('#board .fretboard-map')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page).toHaveURL(
    (url) => url.pathname === '/pt/' && !url.search && url.hash === '#fretboard',
  );
  await page.getByRole('radio', { name: 'A', exact: true }).check();
  const pitches = await page.locator('#formula-degrees .formula-note').allTextContents();
  await page.locator('#language').selectOption('es');
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/es/' &&
      !url.searchParams.has('lang') &&
      url.hash === '#fretboard',
  );
  await expect(page.locator('#formula-degrees .formula-note')).toHaveText(pitches);
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
  await expect(page.locator('#keyboard-notes')).toContainText(
    'Pulsa Intro o la barra espaciadora',
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    siteOrigin + '/es/',
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    'content',
    siteOrigin + '/es/',
  );
  await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
    'content',
    'es_ES',
  );

  await page.goto('/?utm_source=lesson');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');
  await expect(page).toHaveURL(
    (url) => url.pathname === '/es/' && url.search === '?utm_source=lesson',
  );
  await expect(page.getByRole('radio', { name: 'A', exact: true })).toBeChecked();
  await page.goto('/?lang=pt');
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await page.getByRole('radio', { name: 'G', exact: true }).check();
  await expect(page).toHaveURL(
    (url) => url.pathname === '/pt/' && url.search === '?key=G',
  );
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
  await expect(page.getByRole('radio', { name: 'G', exact: true })).toBeChecked();
});

test('an old practice link becomes a compact setup and restores across preferences', async ({
  page,
}) => {
  await page.goto(
    '/?instrument=guitar&strings=6&tuning=guitar-standard&hand=left&lang=en&root=5&scale=minor-blues&frets=21&labels=notes&allNotes=false&range=full#top',
  );
  const compact = '?key=F&scale=minor-blues&hand=left';
  await expect(page).toHaveURL((url) => url.search === compact && url.hash === '#top');
  const shared = page.url();

  await page.goto('/?key=D&instrument=bass&strings=5&frets=24&notes=all&lang=pt');
  await expect(page.locator('#board .board-string')).toHaveCount(5);
  await expect(page.locator('#allNotes')).toBeChecked();
  await page.goto(shared);
  await expect(page.locator('#fretboard-heading')).toHaveText('F Minor blues');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await expect(page.locator('#setup-summary')).toHaveText('Guitar · E standard');
  await expect(page.locator('#board')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('#board .board-string')).toHaveCount(6);
  await expect(page.locator('#board .fret-label').last()).toHaveText('21');
  await expect(page.locator('#allNotes')).not.toBeChecked();
});

test('a project-path deployment retains its prefix when switching language', async ({
  page,
}) => {
  // Mount the build below /tukany/, matching a GitHub Pages project URL.
  await page.route('**/tukany/**', async (route) => {
    const url = new URL(route.request().url());
    url.pathname = url.pathname.slice('/tukany'.length);
    await route.fulfill({ response: await route.fetch({ url: url.href }) });
  });
  await page.goto('/tukany/?instrument=bass&lang=pt');
  await expect(page.locator('#board .fretboard-map')).toBeVisible();
  await expect(page.locator('input[name="instrument"][value="bass"]')).toBeChecked();
  await page.locator('#language').selectOption('es');
  await expect(page).toHaveURL(
    (url) => url.pathname === '/tukany/es/' && !url.searchParams.has('lang'),
  );
  await expectChartLinks(page, 'es', '/tukany/');
  for (const target of await page
    .locator('link[rel="stylesheet"],img,option[data-flag]')
    .evaluateAll((nodes) =>
      nodes.map((node) => node.href || node.src || node.dataset.flag),
    )) {
    const url = new URL(target, page.url());
    expect(url.pathname).toMatch(/^\/tukany\/(?:assets\/|[^/]+\.css$)/);
  }
  await page.reload();
  await expect(page.locator('#board .fretboard-map')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'es-ES');

  await page.goto('/tukany/fr/?key=G&instrument=bass#fretboard');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr-FR');
  await expect(page.getByRole('radio', { name: 'G', exact: true })).toBeChecked();
  await expect(page.locator('#board .board-string')).toHaveCount(4);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    siteOrigin + '/fr/',
  );
  await page.locator('#language').selectOption('en');
  await expectChartLinks(page, 'en', '/tukany/');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  await expect(page.locator('#board .board-string')).toHaveCount(4);
  await expect(page.getByRole('radio', { name: 'G', exact: true })).toBeChecked();
});

test('a legacy language override resolves to the matching HTML and opens the example in that edition', async ({
  page,
  request,
}) => {
  await page.goto(
    '/ja/?key=A&scale=minor-blues&hand=left&lang=ru#answer-minor-pentatonic',
  );
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/ru/' &&
      url.search === '?key=A&scale=minor-blues&hand=left' &&
      url.hash === '#answer-minor-pentatonic',
  );
  const documentResponse = await request.get(page.url());
  const html = await documentResponse.text();
  expect(html).toContain('<html lang="ru-RU"');
  expect(html).toContain('rel="canonical" href="' + pageUrl('ru') + '"');
  await page.locator('#about li a').first().click();
  await expect(page.locator('#board [data-pattern="two-per-string-1"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru-RU');
  await expect(page.locator('#formula-degrees .formula-note')).toHaveText([
    'A',
    'C',
    'D',
    'E',
    'G',
  ]);
  await page.locator('#language').selectOption('en');
  await expect(page).toHaveURL(
    (url) =>
      url.pathname === '/' && !url.searchParams.has('lang') && url.hash === '#fretboard',
  );
  await page.locator('.footer-top').click();
  await expect(page).toHaveURL((url) => url.pathname === '/' && url.hash === '#top');
});
