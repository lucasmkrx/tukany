// SPDX-License-Identifier: MPL-2.0

import { copy } from './i18n.mjs';
import { discoveryCopy } from './discovery-copy.mjs';
import { countLabel, LANGUAGES, normalizeLanguage, tuningName } from './locales.mjs';
import { rootName, selection } from './music.mjs';
import { practiceParams } from './practice-link.mjs';
import { scaleName } from './workspace.mjs';
import { escape } from './board.mjs';

export const siteOrigin = 'https://tukany.com';
export const socialImageUrl = siteOrigin + '/assets/tukany-social.jpg';
export const referencesUrl =
  'https://github.com/lucasmkrx/tukany/blob/main/docs/references.md';

// Resolve against the deployment root so project-path previews work as well.
export const explorerPath = (lang) => (lang === 'en' ? './' : `./${lang}/`);
const chartSlugs = { scale: 'scale-chart', tuning: 'tuning-chart' };
const slugs = {
  en: chartSlugs,
  pt: { scale: 'tabela-de-escalas', tuning: 'tabela-de-afinacoes' },
  es: { scale: 'tabla-de-escalas', tuning: 'tabla-de-afinaciones' },
  it: { scale: 'tabella-scale', tuning: 'tabella-accordature' },
  fr: { scale: 'tableau-des-gammes', tuning: 'tableau-des-accordages' },
  de: { scale: 'tonleitertabelle', tuning: 'stimmungen' },
  ja: chartSlugs,
  zh: chartSlugs,
  ko: chartSlugs,
  id: chartSlugs,
  ru: chartSlugs,
};
export const chartKinds = ['scale', 'tuning'];
export const chartPath = (lang, kind) => explorerPath(lang) + slugs[lang][kind] + '/';
export const pageUrl = (lang, kind) =>
  new URL(kind ? chartPath(lang, kind) : explorerPath(lang), siteOrigin).href;
export const directoryUrl = (lang) => pageUrl(lang) + 'llms.txt';

// HTML and XML must describe the same translations, including the current page.
export function pageAlternates(kind) {
  const editions = Object.keys(LANGUAGES).map((lang) => [lang, pageUrl(lang, kind)]);
  return [...editions, ['x-default', pageUrl('en', kind)]];
}

// The same examples appear on the page, in Markdown and in the text catalogs.
export function practiceExamples(lang) {
  const t = copy[lang];
  return [
    { root: 9, scale: 'minor-pentatonic', pattern: 'two-per-string-1' },
    { instrument: 'bass', strings: 5, hand: 'left' },
    { root: 2, scale: 'natural-minor', instrument: 'bass', tuning: 'bass-4-drop-c' },
  ].map(({ pattern, ...setup }) => {
    const s = selection(setup);
    const label = [
      `${rootName(s)} ${scaleName(s.scaleData, lang)}`,
      t[s.instrument],
      pattern && t.pattern + ' 1',
      s.instrument === 'bass' && countLabel(lang, t, 'strings', s.strings),
      setup.hand && t[setup.hand],
      setup.tuning && tuningName(s.tuningData, lang),
    ]
      .filter(Boolean)
      .join(' · ');
    const href = pageUrl(lang) + '?' + practiceParams(s, pattern) + '#fretboard';
    return { label, href };
  });
}

export function aboutMarkup(lang, base) {
  const info = discoveryCopy[lang];
  const links = chartKinds.map((kind) => {
    const path = chartPath(lang, kind);
    const href = base ? new URL(path, base).href : path;
    return `<a data-chart="${kind}" href="${escape(href)}">${escape(info[kind + 'Link'])}</a>`;
  });
  links.push(`<a href="${referencesUrl}" hreflang="en">${escape(info.references)}</a>`);
  const examples = practiceExamples(lang).map(({ label, href }) => {
    const { search, hash } = new URL(href);
    return `<li><a href="${escape(search + hash)}">${escape(label)}</a></li>`;
  });
  const answers = info.questions.map(
    ({ id, question, answer }) =>
      `<details id="answer-${id}"><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`,
  );
  return `<div><p>${escape(info.overview)}</p><div class="chart-links">${links.join('')}</div>
    <h2>${escape(info.examplesHeading)}</h2><ul>${examples.join('')}</ul></div>
    <div>${answers.join('\n')}</div>`;
}

// Buy Me a Coffee's creator pages currently fall back to English for Portuguese.
export function coffeeUrl(locale) {
  const lang = normalizeLanguage(locale);
  return 'https://buymeacoffee.com/lucasmkrx?l=' + (lang === 'pt' ? 'en' : lang);
}

export function pageDetails(lang, kind, groups = []) {
  const t = copy[lang];
  const info = discoveryCopy[lang];
  const { socialImageAlt } = t;
  const title = kind ? `${info[kind + 'Heading']} · Tukany` : t.pageTitle;
  const description = kind ? info[kind + 'Description'] : t.metaDescription;
  const url = pageUrl(lang, kind);
  const language = LANGUAGES[lang].tag;
  const author = {
    '@type': 'Person',
    '@id': 'https://lucasgmarques.com/#person',
    name: 'Lucas Marques',
    url: 'https://lucasgmarques.com/',
    sameAs: 'https://github.com/lucasmkrx',
  };
  const site = {
    '@type': 'WebSite',
    '@id': siteOrigin + '/#website',
    url: siteOrigin + '/',
    name: 'Tukany',
    inLanguage: Object.values(LANGUAGES).map(({ tag }) => tag),
    publisher: { '@id': author['@id'] },
  };
  const entity = {
    '@type': 'WebApplication',
    '@id': siteOrigin + '/#app',
    name: 'Tukany',
    url: site.url,
    image: siteOrigin + '/assets/icon.png',
    description: info.overview,
    applicationCategory: 'EducationalApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
    featureList: [
      t.scalesAndArpeggios,
      t.patterns,
      t.customTuning,
      t.backingTracks,
      t.pdfDownloads,
      t.practiceSheet,
      t.transposeGuide,
    ],
    license: 'https://www.mozilla.org/MPL/2.0/',
    inLanguage: site.inLanguage,
    author: { '@id': author['@id'] },
  };
  const page = {
    '@type': kind ? 'CollectionPage' : 'WebPage',
    '@id': url + '#webpage',
    url,
    name: title,
    description,
    inLanguage: language,
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: socialImageUrl,
      width: 1200,
      height: 630,
      caption: socialImageAlt,
    },
    isPartOf: { '@id': site['@id'] },
    ...(lang === 'en'
      ? {
          workTranslation: Object.keys(LANGUAGES)
            .filter((code) => code !== 'en')
            .map((code) => ({ '@id': pageUrl(code, kind) + '#webpage' })),
        }
      : { translationOfWork: { '@id': pageUrl('en', kind) + '#webpage' } }),
    isAccessibleForFree: true,
    author: { '@id': author['@id'] },
    relatedLink: [undefined, ...chartKinds]
      .filter((other) => other !== kind)
      .map((other) => pageUrl(lang, other)),
    ...(kind
      ? {
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Tukany', item: pageUrl(lang) },
              {
                '@type': 'ListItem',
                position: 2,
                name: info[kind + 'Heading'],
                item: url,
              },
            ],
          },
          hasPart: groups.map(({ id, name, rows }) => ({
            '@type': 'Table',
            '@id': url + '#group-' + id,
            name,
            inLanguage: language,
            // Row identities stay valid when the reader transposes the chart.
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: rows.length,
              itemListElement: rows.map((row, i) => ({
                '@type': 'ListItem',
                position: i + 1,
                name: row.name,
                url: url + '#' + row.id,
              })),
            },
          })),
          license: 'https://creativecommons.org/licenses/by/4.0/',
        }
      : {
          mainEntity: { '@id': entity['@id'] },
          hasPart: info.questions.map(({ id, question, answer }) => ({
            '@type': 'Question',
            '@id': url + '#answer-' + id,
            name: question,
            inLanguage: language,
            acceptedAnswer: { '@type': 'Answer', text: answer, inLanguage: language },
          })),
        }),
  };
  return {
    url,
    title,
    description,
    otherLocales: site.inLanguage
      .filter((tag) => tag !== LANGUAGES[lang].tag)
      .map((tag) => tag.replace('-', '_')),
    social: {
      'og:url': url,
      'og:title': title,
      'og:description': description,
      'og:locale': LANGUAGES[lang].tag.replace('-', '_'),
      'og:image:alt': socialImageAlt,
      'twitter:title': title,
      'twitter:description': description,
      'twitter:image:alt': socialImageAlt,
    },
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': kind ? [site, page, author] : [site, page, entity, author],
    },
  };
}

export function openLinkedAnswer() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('#about details')) target.open = true;
}

// Language can change without a navigation while a custom edit is open.
export function syncExplorerPage(lang) {
  const details = pageDetails(lang);
  if (document.documentElement.dataset.pageLanguage !== lang) {
    document.getElementById('about').innerHTML = aboutMarkup(
      lang,
      new URL('../', import.meta.url),
    );
  }
  document.documentElement.lang = LANGUAGES[lang].tag;
  document.documentElement.dataset.pageLanguage = lang;
  document.title = details.title;
  document.querySelector('meta[name=description]').content = details.description;
  document.querySelector('link[rel=canonical]').href = details.url;
  document.querySelector('link[type="text/markdown"]').href = details.url + 'index.md';
  document.querySelector('link[rel="describedby"]').href = directoryUrl(lang);
  document.getElementById('coffee-link').href = coffeeUrl(lang);
  const locales = document.querySelectorAll('meta[property="og:locale:alternate"]');
  locales.forEach((node, i) => (node.content = details.otherLocales[i]));
  for (const [name, value] of Object.entries(details.social))
    document.querySelector(`meta[property="${name}"], meta[name="${name}"]`).content =
      value;
  document.getElementById('page-schema').textContent = JSON.stringify(details.jsonLd);
  openLinkedAnswer();
}
