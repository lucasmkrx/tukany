# SPDX-License-Identifier: MPL-2.0
"""Regenerate the bundled Japanese, Simplified Chinese and Korean font subsets.

Run python scripts/subset-fonts.py <source-directory> after changing CJK text.
Use the upstream NotoSans{JP,SC,KR}[wght].ttf files from Google Fonts. The
project's normal build uses the checked-in results and needs no Python or network.
"""
import argparse
from copy import deepcopy
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / 'public/assets/fonts'


def generate(directory, locale, region):
    source = directory / f'NotoSans{region}[wght].ttf'
    font = TTFont(source, recalcTimestamp=False)
    # Include shared catalog, tuning and guide strings, plus the relevant UI.
    text = ''.join(
        path.read_text(encoding='utf-8')
        for path in (ROOT / 'src').glob('*.mjs')
        if not path.stem.startswith('i18n-') or path.stem == 'i18n-' + locale
    )
    characters = {ord(ch) for ch in text + text.upper() + text.lower()}
    characters.update(range(32, 127))
    characters.intersection_update(font.getBestCmap())
    if locale == 'ko':
        characters.difference_update(range(0x4E00, 0xA000))
    else:
        characters.difference_update(range(0xAC00, 0xD7A4))

    options = subset.Options()
    options.layout_features = []
    options.hinting = False
    options.drop_tables += ['vhea', 'vmtx', 'VORG', 'BASE', 'GPOS', 'GSUB', 'GDEF']
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=characters)
    subsetter.subset(font)

    # Static TrueType outlines are compatible with the in-browser PDF engine.
    for style, weight in [('Regular', 400), ('Bold', 700)]:
        face = instantiateVariableFont(deepcopy(font), {'wght': weight}, inplace=True)
        family = f'Tukany Sans {region}'
        name = family.replace(' ', '') + '-' + style
        for index, value in [(1, family), (2, style), (4, family + ' ' + style), (6, name)]:
            face['name'].setName(value, index, 3, 1, 0x409)
        face.save(OUTPUT / (name + '.ttf'))
        if weight == 400:
            face.flavor = 'woff2'
            face.save(OUTPUT / (name + '.woff2'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path)
    args = parser.parse_args()
    for locale, region in [('ja', 'JP'), ('zh', 'SC'), ('ko', 'KR')]:
        generate(args.directory, locale, region)
