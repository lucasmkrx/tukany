// SPDX-License-Identifier: MPL-2.0

import { FAMILIES, SCALES, TUNINGS } from '../src/catalog.mjs';
import { discoveryCopy } from '../src/discovery-copy.mjs';
import { copy } from '../src/i18n.mjs';
import { LANGUAGES } from '../src/locales.mjs';
import { midiName, prettyDegree, spellScale } from '../src/music.mjs';
import { practiceParams } from '../src/practice-link.mjs';
import { chartKinds, pageUrl, referencesUrl, siteOrigin } from '../src/site.mjs';
import { exportPreview } from '../src/workspace.mjs';

const repository = 'https://github.com/lucasmkrx/tukany';
const raw = 'https://raw.githubusercontent.com/lucasmkrx/tukany/main';
const link = (state, lang = 'en') => pageUrl(lang) + '?' + practiceParams(state);
const examples = [
  ['A minor pentatonic on guitar', { root: 9, scale: 'minor-pentatonic' }],
  [
    'Left-handed C major on five-string bass',
    { instrument: 'bass', strings: 5, hand: 'left' },
  ],
  [
    'D natural minor on four-string Drop C bass',
    { root: 2, scale: 'natural-minor', instrument: 'bass', tuning: 'bass-4-drop-c' },
  ],
];
const practiceLinks = examples.map(([title, state]) => `- [${title}](${link(state)})`);

export function assistantDirectory() {
  const pages = Object.entries(LANGUAGES).flatMap(([lang, { label }]) =>
    [undefined, ...chartKinds].map((kind) => ({
      title: `${label} · ${kind ? discoveryCopy[lang][kind + 'Link'] : copy[lang].fretboard}`,
      url: pageUrl(lang, kind),
    })),
  );
  return [
    '# Tukany',
    '',
    '> Tukany is a free, open-source guitar and bass scale finder by Lucas Marques. Players can hear notes, practice with backing tracks and download PDF charts without an account.',
    '',
    `The explorer covers ${SCALES.length} named scales, modes and arpeggios in all 12 keys. It supports 6- and 7-string guitars, 4-, 5- and 6-string basses, ${TUNINGS.length} tuning presets, custom tunings and either hand.`,
    '',
    'The reference charts work without JavaScript. The interactive fretboard, audio and PDF generator run in the browser. Each PDF is built for the player’s setup. Share the practice link to reproduce it.',
    '',
    '## Practice and downloads',
    '',
    `- [Full English catalog, note spellings, tuning pitches and link format](${siteOrigin}/llms-full.txt)`,
    `- [Choosing a practice chart, a 12-key guide, a family or the full catalog](${pageUrl('en')}#answer-downloads)`,
    `- [PDF options for C major on guitar](${link({})}#pdf-export)`,
    ...practiceLinks,
    `- [Using the explorer and printing charts](${raw}/README.md)`,
    `- [Practicing with the backing band](${raw}/docs/backing-tracks.md)`,
    '',
    '## Markdown guides and tables',
    '',
    ...pages.map(({ title, url }) => `- [${title}](${url}index.md)`),
    '',
    '## Interactive pages',
    '',
    ...pages.map(({ title, url }) => `- [${title}](${url})`),
    '',
    '## Optional',
    '',
    `- [Musical references and notation conventions](${raw}/docs/references.md)`,
    `- [Source, issues and contributions](${repository})`,
    `- [Software license (MPL 2.0)](${raw}/LICENSE)`,
    `- [Educational content and attribution (CC BY 4.0)](${raw}/CONTENT-LICENSE.md)`,
    `- [Audio, fonts, icons and other third-party credits](${raw}/THIRD-PARTY-NOTICES.md)`,
    '',
  ].join('\n');
}

function explorerText(lang) {
  const t = copy[lang];
  const info = discoveryCopy[lang];
  const major = SCALES.find(({ id }) => id === 'major');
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
      return `- ${label} · ${pages} ${pages === 1 ? t.page : t.pages}`;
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
  lines.push(`[${t.explorerTitle}](${pageUrl(lang)})`, '');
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

// Keep the plain-text catalog and browser links on the same pitch and URL models.
export function textCatalog() {
  const lines = [
    '# Tukany · Guitar and bass scale finder',
    '',
    `[Interactive fretboard](${pageUrl('en')})`,
    '',
    ...explorerText('en'),
    '## Practice links',
    '',
    'The catalog links use C as the root. Change key=C to key=A, key=Bb or key=F%23 for A, B flat or F sharp. Use the same query on a translated explorer, such as /pt/ for Brazilian Portuguese.',
    '',
    'To combine a tuning and a scale, start with the tuning link and add &scale= followed by the scale ID. Add &hand=left for a left-handed diagram or &labels=degrees to show intervals.',
    '',
    'The browser generates the PDF after the player chooses A4 or US Letter and a download option. Append #pdf-export to open those controls. Custom formulas support the one-page chart and 12-key guide. The full catalog always uses the built-in entries.',
    '',
    ...practiceLinks,
    `- [Custom pentatonic formula on A](${link({ root: 9, scale: 'custom', formula: '1 b3 4 5 b7' })}#pdf-export)`,
    '',
    `## ${SCALES.length} scales, modes and chord arpeggios`,
    '',
    'Select a name to open its guitar diagram. Each entry lists the scale ID, degrees and notes on C.',
    '',
  ];
  for (const [family, names] of Object.entries(FAMILIES)) {
    lines.push(`### ${names.en}`, '');
    for (const scale of SCALES.filter((item) => item.family === family)) {
      const degrees = scale.formula.map(prettyDegree).join(' ');
      const notes = spellScale({ scale: scale.id }).join(' ');
      lines.push(
        `- [${scale.name.en}](${link({ scale: scale.id })}) · ${scale.id} · ${degrees} · ${notes}`,
      );
    }
    lines.push('');
  }
  lines.push(
    `## ${TUNINGS.length} tuning presets`,
    '',
    'Sounding pitches from lowest to highest, with octave numbers.',
    '',
  );
  for (const { id, instrument, strings, name, notes, preferred } of TUNINGS) {
    const pitches = notes.map((midi) => midiName(midi, preferred)).join(' ');
    const href = link({ instrument, strings, tuning: id });
    lines.push(`- [${strings}-string ${instrument} · ${name}](${href}) · ${pitches}`);
  }
  lines.push(
    '',
    `[Musical references](${raw}/docs/references.md) · [Audio and asset credits](${raw}/THIRD-PARTY-NOTICES.md)`,
    '',
    `Tukany by Lucas Marques · [Source code (MPL 2.0)](${repository}) · [Educational content (CC BY 4.0)](${repository}/blob/main/CONTENT-LICENSE.md)`,
    '',
  );
  return lines.join('\n');
}
