// SPDX-License-Identifier: MPL-2.0

import { SCALES } from './catalog.mjs';

function normalized(value) {
  return (
    value
      .normalize('NFKC')
      .toLowerCase()
      // Fold Latin accents without losing voiced kana, Cyrillic letters or Hangul.
      .normalize('NFD')
      .replace(/(\p{Script=Latin})\p{M}+/gu, '$1')
      .normalize('NFC')
      .replace(/[ぁ-ゖ]/g, (char) => String.fromCodePoint(char.codePointAt(0) + 0x60))
      .replaceAll('ё', 'е')
      .replaceAll('ß', 'ss')
      .replaceAll('♯', '#')
      .replaceAll('♭', 'b')
      .replace(/\bsharp\s*(?=\d)/g, '#')
      .replace(/\bflat\s*(?=\d)/g, 'b')
      .replace(/[^\p{L}\p{N}#]+/gu, ' ')
      .trim()
  );
}

// Prefer the name displayed in the active language. Musicians also search
// for alternate names, translations and interval patterns.
const index = SCALES.map((scale) => ({
  scale,
  aliases: [
    ...new Set(
      [...Object.values(scale.name), ...scale.aliases, scale.id].map(normalized),
    ),
  ],
  formula: scale.formula.join(' '),
}));

export function searchScales(text, lang = 'en') {
  const query = normalized(text);
  if (!query) return [];
  const tokens = query.split(' ');
  const rank = (name) => {
    if (name === query) return 0;
    if (name.startsWith(query)) return 1;
    if (name.includes(query)) return 2;
    if (tokens.every((word) => name.includes(word))) return 3;
    return Infinity;
  };
  const matches = [];
  for (const { scale, aliases, formula } of index) {
    const score = Math.min(
      rank(normalized(scale.name[lang])),
      ...aliases.map((name) => rank(name) + 0.25),
      formula === query ? 0 : ` ${formula} `.includes(` ${query} `) ? 4 : Infinity,
    );
    if (Number.isFinite(score)) matches.push({ score, scale });
  }
  return matches.sort((a, b) => a.score - b.score).map(({ scale }) => scale);
}
