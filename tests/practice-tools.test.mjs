// SPDX-License-Identifier: MPL-2.0
import test from 'node:test';
import assert from 'node:assert/strict';
import { practiceLink, practiceCopy } from '../src/practice-ui.mjs';
import { practiceParams } from '../src/practice-link.mjs';
import { LANGUAGES } from '../src/locales.mjs';

test('sharing uses the localized explorer under the current project and preserves link settings', () => {
  for (const lang of Object.keys(LANGUAGES)) {
    assert.deepEqual(Object.keys(practiceCopy[lang]), Object.keys(practiceCopy.en));
    const params = practiceParams(
      { lang, root: 9, hand: 'left', scale: 'natural-minor' },
      'caged-minor-1',
    );
    params.set('style', 'funk');
    params.set('bpm', '88');
    const url = new URL(practiceLink('https://example.org/tukany/', params));
    assert.equal(url.pathname, lang === 'en' ? '/tukany/' : '/tukany/' + lang + '/');
    assert.equal(url.hash, '#fretboard');
    assert.equal(params.get('lang'), lang === 'en' ? null : lang);
    params.delete('lang');
    assert.equal(url.searchParams.toString(), params.toString());
  }
});

test('links omit retired controls while preserving instrument, band and language fields', () => {
  const original = 'key=C&lang=fr&instrument=bass&style=rock&bpm=80';
  const query = new URLSearchParams(
    original + '&compare=dorian&loop=2-3&countIn=1&tones=1&speedup=2',
  );
  assert.equal(
    practiceLink('https://example.org/', query),
    'https://example.org/fr/?key=C&instrument=bass&style=rock&bpm=80#fretboard',
  );
  assert.equal(query.has('compare'), true);
});
