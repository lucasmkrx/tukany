// SPDX-License-Identifier: MPL-2.0

import test from 'node:test';
import assert from 'node:assert/strict';
import { SCALES } from '../src/catalog.mjs';
import { searchScales } from '../src/explorer-catalog.mjs';

test('every localized catalog name and alternate name leads to its own scale', () => {
  for (const scale of SCALES) {
    for (const [lang, name] of Object.entries(scale.name)) {
      assert.equal(searchScales(name, lang)[0]?.id, scale.id);
      for (const alias of scale.aliases)
        assert.equal(searchScales(alias, lang)[0]?.id, scale.id);
    }
  }
});

test('search understands accents, degree symbols and reordered names', () => {
  assert.equal(searchScales('DORICO', 'pt')[0].id, 'dorian');
  assert.equal(searchScales('  dórico ', 'es')[0].id, 'dorian');
  assert.equal(searchScales('Dorico', 'en')[0].id, 'dorian');
  assert.equal(searchScales('Ubermassige', 'de')[0].id, 'augmented');
  assert.equal(searchScales('dorian ♯4')[0].id, 'dorian-sharp-4');
  assert.equal(searchScales('pentatonic minor')[0].id, 'minor-pentatonic');
  assert.equal(searchScales('1, 2, ♭3, 4, 5, 6, ♭7')[0].id, 'dorian');
  assert.deepEqual(searchScales('abcdef'), []);
  assert.deepEqual(searchScales(' '), []);
});

test('search accepts native keyboards, compatibility forms and cross-language input', () => {
  for (const [query, lang] of [
    ['ﾏｲﾅｰﾍﾟﾝﾀﾄﾆｯｸ', 'ja'],
    ['まいなーぺんたとにっく', 'ja'],
    ['小调五声', 'en'],
    ['마이너 펜타토닉'.normalize('NFD'), 'ko'],
    ['PENTATONIK MINOR', 'id'],
    ['МИНОРНАЯ ПЕНТАТОНИКА', 'ru'],
  ])
    assert.equal(searchScales(query, lang)[0]?.id, 'minor-pentatonic', query);
  assert.equal(searchScales('１ ２ ♭３ ４ ５ ６ ♭７', 'zh')[0]?.id, 'dorian');
});
