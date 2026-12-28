// SPDX-License-Identifier: MPL-2.0

import { FAMILIES, SCALES } from '../src/catalog.mjs';
import { discoveryCopy } from '../src/discovery-copy.mjs';
import { copy } from '../src/i18n.mjs';
import { countLabel, LANGUAGES } from '../src/locales.mjs';
import { practiceParams } from '../src/practice-link.mjs';
import {
  chartKinds,
  directoryUrl,
  pageUrl,
  practiceExamples,
  referencesUrl,
} from '../src/site.mjs';
import { exportPreview } from '../src/workspace.mjs';
import { chartGroups } from './charts.mjs';
import { assistantCopy } from './llms-copy.mjs';

const repository = 'https://github.com/lucasmkrx/tukany';
const raw = 'https://raw.githubusercontent.com/lucasmkrx/tukany/main';
const link = (state, lang = 'en') => pageUrl(lang) + '?' + practiceParams(state);
const major = SCALES.find(({ id }) => id === 'major');
const practiceLinks = (lang) =>
  practiceExamples(lang).map(({ label, href }) => `- [${label}](${href})`);

// The root file indexes all editions. A language directory only lists resources
// from its own edition so that a practice link stays in the reader’s language.
export function assistantDirectory(lang = 'en') {
  const t = copy[lang];
  const info = discoveryCopy[lang];
  const guide = assistantCopy[lang];
  const home = pageUrl(lang);
  const editions = lang === 'en' ? Object.keys(LANGUAGES) : [lang];
  const pages = editions.flatMap((code) =>
    [undefined, ...chartKinds].map((kind) => ({
      title: `${LANGUAGES[code].label} · ${kind ? discoveryCopy[code][kind + 'Heading'] : copy[code].explorerTitle}`,
      url: pageUrl(code, kind),
    })),
  );
  const downloads = info.questions.find(({ id }) => id === 'downloads');
  const lines = [
    '# Tukany',
    '',
    `> ${guide.summary}`,
    '',
    guide.coverage,
    '',
    guide.usage,
    '',
    `## ${info.examplesHeading}`,
    '',
    `- [${t.catalogScope} · ${t.scalesAndArpeggios} · ${t.tuning}](${home}llms-full.txt)`,
    `- [${downloads.question}](${home}#answer-downloads)`,
    `- [${t.pdfDownloads} · C ${major.name[lang]}](${link({}, lang)}#pdf-export)`,
    ...practiceLinks(lang),
    '',
    '## Markdown',
    '',
    ...pages.map(({ title, url }) => `- [${title}](${url}index.md)`),
    '',
    `## ${guide.pages}`,
    '',
    ...pages.map(({ title, url }) => `- [${title}](${url})`),
    '',
  ];
  if (lang === 'en') {
    lines.push(
      '## Local directories and full catalogs',
      '',
      ...editions
        .filter((code) => code !== 'en')
        .flatMap((code) => [
          `- [${LANGUAGES[code].label} · llms.txt](${directoryUrl(code)})`,
          `- [${LANGUAGES[code].label} · ${copy[code].catalogScope}](${pageUrl(code)}llms-full.txt)`,
        ]),
      '',
      '## Optional',
      '',
    );
  } else lines.push(`## ${t.source}`, '');
  lines.push(
    `- [${info.references}](${raw}/docs/references.md)`,
    `- [${t.credits}](https://lucasgmarques.com/)`,
    `- [${t.source}](${repository})`,
    `- [${t.explorerTitle}](${raw}/README.md)`,
    `- [${t.backingTracks}](${raw}/docs/backing-tracks.md)`,
    `- [MPL 2.0](${raw}/LICENSE)`,
    `- [CC BY 4.0](${raw}/CONTENT-LICENSE.md)`,
    `- [${t.soundCredits} · ${t.iconCredits}](${raw}/THIRD-PARTY-NOTICES.md)`,
    '',
  );
  return lines.join('\n');
}

function explorerText(lang) {
  const t = copy[lang];
  const info = discoveryCopy[lang];
  const downloads = [
    [t.practiceSheet, {}],
    [t.transposeGuide, { allKeys: true }],
    [FAMILIES[major.family][lang], { scope: 'family' }],
    [t.catalogScope, { scope: 'catalog' }],
  ];
  const setup = { scale: major.id };
  return [
    info.overview,
    '',
    `## ${info.examplesHeading}`,
    '',
    ...practiceLinks(lang),
    '',
    ...info.questions.flatMap(({ id, question, answer }) => [
      `## [${question}](${pageUrl(lang)}#answer-${id})`,
      '',
      answer,
      '',
    ]),
    `## [${t.pdfDownloads} · C ${major.name[lang]}](${link(setup, lang)}#pdf-export)`,
    '',
    ...downloads.map(([label, options]) => {
      const { pages } = exportPreview(setup, options);
      return `- ${label} · ${countLabel(lang, t, 'pages', pages)}`;
    }),
    '',
    chartKinds
      .map((kind) => `[${info[kind + 'Link']}](${pageUrl(lang, kind)})`)
      .join(' · '),
    '',
  ];
}

function chartText(lang, kind, groups) {
  const t = copy[lang];
  const info = discoveryCopy[lang];
  const url = pageUrl(lang, kind);
  const target = (href) => new URL(href, url).href;
  const tableLine = (cells) => `| ${cells.join(' | ')} |`;
  const lines = [
    info[kind + 'Description'],
    '',
    info[kind + 'Tip'] + (kind === 'tuning' ? ' ' + info.tuningAction : ''),
    '',
  ];
  for (const { id, name, headers, rows } of groups) {
    lines.push(
      `## [${name}](${url}#group-${id})`,
      '',
      tableLine(headers),
      tableLine(headers.map(() => '---')),
    );
    for (const row of rows) {
      if (kind === 'scale') {
        const diagrams = ['guitar', 'bass'].map(
          (instrument) => `[${t[instrument]}](${target(row[instrument])})`,
        );
        lines.push(
          tableLine([
            `[${row.name}](${url}#${row.id})`,
            row.formula,
            row.notes,
            diagrams.join(' · '),
          ]),
        );
      } else {
        lines.push(tableLine([`[${row.name}](${target(row.href)})`, row.notes]));
      }
    }
    lines.push('');
  }
  const other = kind === 'scale' ? 'tuning' : 'scale';
  lines.push(
    `[${t.explorerTitle}](${pageUrl(lang)}) · [${info[other + 'Link']}](${pageUrl(lang, other)})`,
    '',
  );
  return lines;
}

export function markdownPage(lang, kind, groups) {
  const t = copy[lang];
  const heading = kind ? discoveryCopy[lang][kind + 'Heading'] : t.explorerTitle;
  return [
    `# [Tukany · ${heading}](${pageUrl(lang, kind)})`,
    '',
    ...(kind ? chartText(lang, kind, groups) : explorerText(lang)),
    `[${discoveryCopy[lang].references}](${referencesUrl}) · [${t.credits}](https://lucasgmarques.com/) · [CC BY 4.0](${repository}/blob/main/CONTENT-LICENSE.md)`,
    '',
  ].join('\n');
}

// Reuse the chart rows so names, pitches, IDs and playable links stay in sync
// with the HTML and Markdown tables, including locale-specific tuning names.
function catalogSection(lang, kind) {
  const info = discoveryCopy[lang];
  const t = copy[lang];
  const url = pageUrl(lang, kind);
  const scale = kind === 'scale';
  const lines = [
    `## [${info[kind + 'Heading']}](${url})`,
    '',
    info[kind + 'Description'],
    '',
    scale
      ? `${t.scale} · ID · ${t.formula} · ${t.notes}`
      : `${t.tuning} · ID · ${t.openStrings}`,
    '',
  ];
  for (const { id, name, rows } of chartGroups(lang, kind)) {
    lines.push(`### [${name}](${url}#group-${id})`, '');
    for (const row of rows) {
      const href = new URL(scale ? row.guitar : row.href, url).href;
      const label = scale ? row.name : `${name} · ${row.name}`;
      const fields = [`- [${label}](${href})`, row.id];
      if (scale) fields.push(row.formula);
      fields.push(row.notes);
      lines.push(fields.join(' · '));
    }
    lines.push('');
  }
  return lines;
}

export function textCatalog(lang = 'en') {
  const t = copy[lang];
  const guide = assistantCopy[lang];
  const formula = link({ root: 9, scale: 'custom', formula: '1 b3 4 5 b7' }, lang);
  return [
    `# Tukany · ${t.explorerTitle}`,
    '',
    `[${t.fretboard}](${pageUrl(lang)}) · [${t.credits}](https://lucasgmarques.com/)`,
    '',
    ...explorerText(lang),
    `## ${guide.links}`,
    '',
    guide.keys,
    '',
    guide.settings,
    '',
    `- [${guide.custom}](${formula}#pdf-export)`,
    '',
    ...chartKinds.flatMap((kind) => catalogSection(lang, kind)),
    `[${discoveryCopy[lang].references}](${referencesUrl}) · [${t.soundCredits} · ${t.iconCredits}](${raw}/THIRD-PARTY-NOTICES.md)`,
    '',
    `[${t.source}](${repository}) · [MPL 2.0](${raw}/LICENSE) · [CC BY 4.0](${raw}/CONTENT-LICENSE.md)`,
    '',
  ].join('\n');
}
