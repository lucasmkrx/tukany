// SPDX-License-Identifier: MPL-2.0

import { escape } from '../src/board.mjs';
import { FAMILIES, SCALES, TUNINGS } from '../src/catalog.mjs';
import { discoveryCopy } from '../src/discovery-copy.mjs';
import { copy } from '../src/i18n.mjs';
import { LANGUAGES, tuningName } from '../src/locales.mjs';
import {
  midiName,
  noteName,
  prettyDegree,
  SHARPS,
  STRING_COUNTS,
} from '../src/music.mjs';
import { diagramLink, scaleRow } from '../src/scale-chart.mjs';
import { chartPath, explorerPath, referencesUrl } from '../src/site.mjs';
import { languageLinks, metadata } from './homepage.mjs';

function scaleGroups(lang) {
  const t = copy[lang];
  return Object.entries(FAMILIES).map(([family, names]) => ({
    id: family,
    name: names[lang],
    headers: [t.scale, t.formula, t.notes, t.fretboard],
    rows: SCALES.filter((scale) => scale.family === family).map(
      ({ id, name, formula }) => ({
        id,
        name: name[lang],
        formula: formula.map(prettyDegree).join(' '),
        ...scaleRow(id),
      }),
    ),
  }));
}

function tuningGroups(lang) {
  const t = copy[lang];
  return Object.entries(STRING_COUNTS).flatMap(([instrument, counts]) =>
    counts.map((strings) => {
      const tunings = TUNINGS.filter(
        (item) => item.instrument === instrument && item.strings === strings,
      );
      const name = discoveryCopy[lang].stringGroup
        .replace('{instrument}', t[instrument])
        .replace('{strings}', strings);
      return {
        id: instrument + '-' + strings,
        name,
        headers: [t.tuning, t.openStrings],
        rows: tunings.map((tuning) => ({
          id: tuning.id,
          name: tuningName(tuning, lang),
          href: diagramLink({ instrument, strings, tuning: tuning.id }),
          notes: tuning.notes.map((midi) => midiName(midi, tuning.preferred)).join(' '),
        })),
      };
    }),
  );
}

// The HTML and Markdown tables share wording, row order, pitches and practice URLs.
export function chartGroups(lang, kind) {
  return kind === 'scale' ? scaleGroups(lang) : tuningGroups(lang);
}

function tableRow(row, group, t) {
  const label = escape(row.name);
  if (row.href) {
    return `<tr id="${row.id}">
      <th scope="row"><a href="${escape(row.href)}" aria-label="${label} · ${escape(group)}">${label}</a></th>
      <td class="chart-notes">${row.notes}</td>
    </tr>`;
  }
  const links = ['guitar', 'bass'].map(
    (instrument) =>
      `<a data-instrument="${instrument}" href="${escape(row[instrument])}"
        aria-label="${escape(t[instrument])} · ${label}">${escape(t[instrument])}</a>`,
  );
  return `<tr id="${row.id}">
    <th scope="row">${label}</th>
    <td class="chart-formula" data-label="${escape(t.formula)}">${row.formula}</td>
    <td class="chart-notes" data-label="${escape(t.notes)}">${row.notes}</td>
    <td><div class="chart-links">${links.join('')}</div></td>
  </tr>`;
}

function table({ id, name, headers, rows }, t) {
  return `<section id="group-${id}" class="panel chart-group">
    <h2 id="heading-${id}">${escape(name)}</h2>
    <table aria-labelledby="heading-${id}">
      <thead><tr>${headers.map((label) => `<th scope="col">${escape(label)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((row) => tableRow(row, name, t)).join('\n')}</tbody>
    </table>
  </section>`;
}

function rootPicker(t) {
  const options = SHARPS.map(
    (_, i) =>
      `<option value="${i}"${i === 0 ? ' selected' : ''}>${noteName(i, 'both')}</option>`,
  );
  return `<label>${escape(t.root)} <select id="chart-root" disabled>${options.join('')}</select></label>`;
}

export function chartPage(lang, kind, groups) {
  const t = copy[lang];
  const info = discoveryCopy[lang];
  const scale = kind === 'scale';
  const other = scale ? 'tuning' : 'scale';
  const jumpLinks = groups.map(
    ({ id, name }) => `<a href="#group-${id}">${escape(name)}</a>`,
  );
  return `<!doctype html>
<html lang="${LANGUAGES[lang].tag}">
  <head>
    ${metadata(lang, kind, groups)}
    <link rel="stylesheet" href="./charts.css" />
  </head>
  <body id="top" class="chart-page ${kind}-chart">
    <header class="site-header">
      <div class="masthead">
        <a class="brand" href="${explorerPath(lang)}">
          <img class="brand-icon" src="./assets/tukany-logo.svg" alt="" width="879" height="705" />
          <img class="brand-wordmark" src="./assets/tukany-wordmark.svg" alt="Tukany" width="1359" height="619" />
        </a>
        <a class="chart-home" href="${explorerPath(lang)}">${escape(t.fretboard)} <i class="icon fa-solid fa-music" aria-hidden="true"></i></a>
      </div>
    </header>
    <main>
      <h1>${escape(info[kind + 'Heading'])}</h1>
      <p>${escape(info[kind + 'Description'])}</p>
      <p>${escape(info[kind + 'Tip'])}${scale ? '' : ' ' + escape(info.tuningAction)}</p>
      <nav class="chart-index" aria-label="${escape(scale ? t.scaleFamily : t.instrument)}">${jumpLinks.join('')}</nav>
      <div class="chart-tools">
        ${scale ? rootPicker(t) : `<span>${escape(t.openStrings)}</span>`}
        <a href="#top">${escape(t.backToTop)} <i class="icon fa-solid fa-arrow-up" aria-hidden="true"></i></a>
      </div>
      ${groups.map((group) => table(group, t)).join('\n')}
      <div class="chart-links">
        <a href="${explorerPath(lang)}">${escape(t.explorerTitle)}</a>
        <a href="${chartPath(lang, other)}">${escape(info[other + 'Link'])}</a>
        <a href="${referencesUrl}" hreflang="en">${escape(info.references)}</a>
      </div>
    </main>
    <footer class="site-footer">
      <div class="footer-inner">
        ${languageLinks(lang, kind)}
        <div class="footer-meta">
          <a href="https://lucasgmarques.com/">${escape(t.credits)}</a>
          <a href="https://github.com/lucasmkrx/tukany/blob/main/CONTENT-LICENSE.md">CC BY 4.0</a>
        </div>
      </div>
    </footer>
    ${scale ? '<script type="module" src="./src/scale-chart.mjs"></script>' : ''}
  </body>
</html>`;
}
