// SPDX-License-Identifier: MPL-2.0

import { copy } from '../src/i18n.mjs';
import { practiceCopy } from '../src/practice-ui.mjs';
import { LANGUAGES, languageFlag } from '../src/locales.mjs';
import {
  coffeeUrl,
  aboutMarkup,
  chartPath,
  explorerPath,
  pageAlternates,
  pageDetails,
  directoryUrl,
  socialImageUrl,
} from '../src/site.mjs';
import { escape } from '../src/board.mjs';

export function languageLinks(lang, kind) {
  const links = Object.entries(LANGUAGES).map(([code, { label, tag }]) => {
    const path = kind ? chartPath(code, kind) : explorerPath(code);
    return `<a href="${path}" hreflang="${code}" lang="${tag}"${code === lang ? ' aria-current="page"' : ''}>${label}</a>`;
  });
  return `<nav class="chart-links" aria-label="${escape(copy[lang].language)}">${links.join('')}</nav>`;
}

export function metadata(lang, kind, groups) {
  const { title, description, url, jsonLd, social, otherLocales } = pageDetails(
    lang,
    kind,
    groups,
  );
  const tags = {
    'og:type': 'website',
    'og:site_name': 'Tukany',
    'og:image': socialImageUrl,
    'og:image:type': 'image/jpeg',
    'og:image:width': '1200',
    'og:image:height': '630',
    'twitter:card': 'summary_large_image',
    'twitter:image': socialImageUrl,
    ...social,
  };
  return [
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width,initial-scale=1" />',
    '<meta name="theme-color" content="#ffffff" />',
    `<title>${escape(title)}</title>`,
    `<meta name="description" content="${escape(description)}" />`,
    '<meta name="robots" content="max-image-preview:large" />',
    `<link rel="canonical" href="${url}" />`,
    ...pageAlternates(kind).map(
      ([key, href]) => `<link rel="alternate" hreflang="${key}" href="${href}" />`,
    ),
    `<link rel="alternate" type="text/markdown" href="${url}index.md" />`,
    `<link rel="describedby" type="text/plain" href="${directoryUrl(lang)}" />`,
    ...otherLocales.map(
      (locale) => `<meta property="og:locale:alternate" content="${locale}" />`,
    ),
    ...Object.entries(tags).map(
      ([name, value]) =>
        `<meta ${name.startsWith('og:') ? 'property' : 'name'}="${name}" content="${escape(value)}" />`,
    ),
    `<script type="application/ld+json" id="page-schema">${JSON.stringify(jsonLd).replaceAll('<', '\\u003c')}</script>`,
    '<link rel="icon" href="./favicon.ico" type="image/x-icon" />',
    '<link rel="icon" href="./assets/favicon.svg" type="image/svg+xml" sizes="any" />',
    '<link rel="mask-icon" href="./assets/pinned-tab.svg" color="#D85A16" />',
    '<link rel="apple-touch-icon" href="./assets/apple-touch-icon.png" sizes="180x180" />',
    '<link rel="manifest" href="./site.webmanifest" />',
    '<script src="./theme.js"></script>',
    '<link rel="stylesheet" href="./styles.css" />',
  ].join('\n    ');
}

// The explorer's data-i18n attributes mark leaf text nodes, just as they do in the browser.
export function explorerPage(template, lang = 'en') {
  const practice = practiceCopy[lang];
  const t = {
    ...copy[lang],
    ...practice,
    collapseScale: practice.collapse + ' · ' + copy[lang].scaleSettings,
    collapseBacking: practice.collapse + ' · ' + copy[lang].backingTracks,
  };
  const translate = (_, tag, key) => tag + escape(t[key]);
  const themeLabel = t.themeLabel
    .replace('{current}', t.themeModes.light)
    .replace('{next}', t.themeModes.dark);
  return template
    .replace(
      'lang="en-US" data-page-language="en"',
      `lang="${LANGUAGES[lang].tag}" data-page-language="${lang}"`,
    )
    .replace(
      '<!-- language-options -->',
      Object.entries(LANGUAGES)
        .map(
          ([code, { tag, label }]) =>
            `<option${code === lang ? ' selected' : ''} value="${code}" lang="${tag}" data-flag="./${languageFlag(code)}">${label}</option>`,
        )
        .join(''),
    )
    .replaceAll('Theme: Light. Switch to Dark.', escape(themeLabel))
    .replace(coffeeUrl('en'), coffeeUrl(lang))
    .replace(
      /(<[\w-]+\b[^<>]*\bdata-(?:i18n|practice)="([^"]+)"[^<>]*>)[^<]*(?=<\/)/g,
      translate,
    )
    .replace(/<[^<>]*\bdata-(?:i18n|practice)-aria="([^"]+)"[^<>]*>/g, (tag, key) =>
      tag.replace(/aria-label="[^"]*"/, `aria-label="${escape(t[key])}"`),
    )
    .replace('<!-- page-metadata -->', metadata(lang))
    .replace('<!-- about-tukany -->', aboutMarkup(lang))
    .replace('<!-- fallback-languages -->', languageLinks(lang));
}
