// SPDX-License-Identifier: MPL-2.0

import { chartKinds, pageAlternates, pageUrl, siteOrigin } from '../src/site.mjs';
import { LANGUAGES } from '../src/locales.mjs';

export function robots() {
  return [
    '# All editions, reference charts, Markdown and rendering assets are public.',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${siteOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function sitemap() {
  const entries = Object.keys(LANGUAGES).flatMap((lang) =>
    [undefined, ...chartKinds].flatMap((kind) => [
      '  <url>',
      `    <loc>${pageUrl(lang, kind)}</loc>`,
      ...pageAlternates(kind).map(
        ([code, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${code}" href="${href}" />`,
      ),
      '  </url>',
    ]),
  );
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}
