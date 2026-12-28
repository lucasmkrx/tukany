// SPDX-License-Identifier: MPL-2.0

import { FAMILIES, SCALES, TUNINGS } from '../src/catalog.mjs';
import { discoveryCopy } from '../src/discovery-copy.mjs';
import { midiName, prettyDegree, spellScale } from '../src/music.mjs';
import { practiceParams } from '../src/practice-link.mjs';
import { pageUrl } from '../src/site.mjs';

// Keep the plain-text catalog and browser links on the same pitch and URL models.
export function textCatalog() {
  const info = discoveryCopy.en;
  const link = (state) => pageUrl('en') + '?' + practiceParams(state);
  const lines = [
    '# Tukany · Guitar and bass scale finder',
    '',
    info.overview,
    '',
    `[Interactive fretboard](${pageUrl('en')}) · [Scale chart](${pageUrl('en', 'scale')}) · [Tuning chart](${pageUrl('en', 'tuning')})`,
    '',
    '## Practice with Tukany',
    '',
    ...info.questions.flatMap(({ question, answer }) => [
      `### ${question}`,
      '',
      answer,
      '',
    ]),
    '## Practice links',
    '',
    'The catalog links use C as the root. Change key=C to key=A, key=Bb or key=F%23 for A, B flat or F sharp. Use the same query on a translated explorer, such as /pt/ for Brazilian Portuguese.',
    '',
    'To combine a tuning and a scale, start with the tuning link and add &scale= followed by the scale ID. Add &hand=left for a left-handed diagram or &labels=degrees to show intervals.',
    '',
    `[Example of D natural minor on four-string Drop C bass](${link({ root: 2, scale: 'natural-minor', instrument: 'bass', tuning: 'bass-4-drop-c' })})`,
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
    'Tukany by Lucas Marques · [Source code (MPL 2.0)](https://github.com/lucasmkrx/tukany) · [Educational content (CC BY 4.0)](https://github.com/lucasmkrx/tukany/blob/main/CONTENT-LICENSE.md)',
    '',
  );
  return lines.join('\n');
}
