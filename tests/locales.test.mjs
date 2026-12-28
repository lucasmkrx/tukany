// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { copy } from '../src/i18n.mjs';
import {
  LANGUAGES,
  normalizeLanguage,
  tuningName,
  countLabel,
  positionLabel,
} from '../src/locales.mjs';
import { SCALES, TUNINGS, FAMILIES } from '../src/catalog.mjs';
import { normalizeState, selection, sharedState } from '../src/music.mjs';
import { restoreWorkspace, rememberWorkspace } from '../src/workspace.mjs';
import { boardMarkup } from '../src/board.mjs';

function textEntries(value, prefix = '') {
  return Object.entries(value)
    .flatMap(([key, item]) => {
      const path = `${prefix}${key}`;
      return typeof item === 'string'
        ? [[path, (item.match(/\{\w+\}/g) ?? []).sort()]]
        : textEntries(item, `${path}.`);
    })
    .sort();
}

test('each supported locale covers the interface, musical catalog, families, and tuning names', () => {
  for (const lang of Object.keys(LANGUAGES)) {
    assert.deepEqual(textEntries(copy[lang]), textEntries(copy.en), lang);
    assert.match(copy[lang].pageTitle, /^Tukany · /);
    const values = [
      ...SCALES.map((scale) => scale.name[lang]),
      ...Object.values(FAMILIES).map((family) => family[lang]),
      ...TUNINGS.map((tuning) => tuningName(tuning, lang)),
    ];
    assert.ok(
      values.every((value) => typeof value === 'string' && value.trim()),
      lang,
    );
    assert.ok(
      selection({ lang, scale: 'custom', formula: '1 b3 5' }).scaleData.name[lang],
    );
  }
});

test('regional locale aliases survive custom shared links and device preferences', () => {
  for (const [tag, lang] of [
    ['en-US', 'en'],
    ['pt-BR', 'pt'],
    ['es-ES', 'es'],
    ['es-419', 'es'],
    ['es-MX', 'es'],
    ['it-IT', 'it'],
    ['fr-CA', 'fr'],
    ['de-AT', 'de'],
    ['ja-JP', 'ja'],
    ['zh-Hans-CN', 'zh'],
    ['zh_CN', 'zh'],
    ['ko-KR', 'ko'],
    ['id-ID', 'id'],
    ['in-ID', 'id'],
    ['ru-RU', 'ru'],
  ]) {
    assert.equal(normalizeLanguage(tag), lang);
    const state = normalizeState({
      lang: tag,
      instrument: 'bass',
      strings: 5,
      tuning: 'custom',
      customTuning: 'B0 E1 A1 D2 G2',
      scale: 'custom',
      formula: '1 b3 5',
    });
    const restored = restoreWorkspace(
      Object.fromEntries(new URLSearchParams(sharedState(state))),
    );
    assert.equal(restored.lang, lang);
    assert.equal(restored.formula, state.formula);
    assert.equal(restored.customTuning, state.customTuning);
    const saved = rememberWorkspace({}, restored);
    assert.equal(restoreWorkspace({}, saved).lang, lang);
    assert.equal(restoreWorkspace({ lang: 'es-419' }, saved).lang, 'es');
  }
  assert.equal(normalizeLanguage('invalid'), 'en');
});

test('localized fretboard controls name the tonic, chord root, string and fret', () => {
  for (const lang of Object.keys(LANGUAGES)) {
    const t = copy[lang];
    const scale = boardMarkup({ lang, root: 0, scale: 'major' });
    const chord = boardMarkup({ lang, root: 0, scale: 'major-triad' });
    assert.ok(scale.includes(t.root));
    assert.ok(chord.includes(t.chordRoot));
    assert.ok(chord.includes(positionLabel(lang, t, 'fret', 1)));
    assert.ok(chord.includes(positionLabel(lang, t, 'string', 1)));
    assert.doesNotMatch(chord, /undefined/);
    if (['es', 'it', 'fr', 'de', 'ja', 'zh', 'ko', 'ru'].includes(lang))
      assert.doesNotMatch(chord, /Fret|String/);
  }
});

test('alternate tuning labels use the selected regional terminology', () => {
  const highC = TUNINGS.find((tuning) => tuning.name === 'High C / EADGC');
  const openD = TUNINGS.find((tuning) => tuning.name === 'Open D');
  for (const [lang, high, open] of [
    ['en', 'High C', 'Open D'],
    ['pt', 'C agudo', 'D aberta'],
    ['es', 'C agudo', 'Abierta en D'],
    ['it', 'C acuto', 'Aperta in D'],
    ['fr', 'C aigu', 'Ouvert en D'],
    ['de', 'Hohes C', 'Offene D-Stimmung'],
    ['ja', 'ハイC', 'オープンD'],
    ['zh', '高音 C', '开放式 D'],
    ['ko', '하이 C', '오픈 D'],
    ['id', 'C tinggi', 'D terbuka'],
    ['ru', 'Высокая C', 'Открытый D'],
  ]) {
    assert.equal(tuningName(highC, lang), `${high} / EADGC`);
    assert.equal(tuningName(openD, lang), open);
  }
});

test('positions and quantities follow local word order and Russian number agreement', () => {
  for (const [lang, string, fret, notes] of [
    ['ja', '第5弦', '3フレット', '7音'],
    ['zh', '5 弦', '3 品', '7个音'],
    ['ko', '5번 줄', '3프렛', '7음'],
  ]) {
    assert.equal(positionLabel(lang, copy[lang], 'string', 5), string);
    assert.equal(positionLabel(lang, copy[lang], 'fret', 3), fret);
    assert.equal(countLabel(lang, copy[lang], 'noteCount', 7), notes);
  }
  for (const [key, n, label] of [
    ['noteCount', 1, '1 нота'],
    ['noteCount', 4, '4 ноты'],
    ['noteCount', 7, '7 нот'],
    ['noteCount', 12, '12 нот'],
    ['strings', 4, '4 струны'],
    ['strings', 6, '6 струн'],
    ['frets', 21, '21 лад'],
    ['frets', 24, '24 лада'],
    ['pages', 11, '11 страниц'],
    ['scaleMaps', 22, '22 схемы'],
  ])
    assert.equal(countLabel('ru', copy.ru, key, n), label);
});
