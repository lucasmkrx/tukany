# Third-party notices

All browser assets are served locally; no CDN or account is needed to use Tukany.

| Component                      | Version / source                                                                         | License / notice                                                                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| pdf-lib                        | 1.17.1, https://github.com/Hopding/pdf-lib                                               | MIT, `public/vendor/LICENSE-pdf-lib.md`                                                                                                      |
| @pdf-lib/fontkit               | 1.1.1, https://github.com/Hopding/fontkit                                                | MIT, `public/vendor/LICENSE-fontkit.txt`                                                                                                     |
| Font Awesome Free Solid        | [6.7.2, Fonticons, Inc.](https://github.com/FortAwesome/Font-Awesome/releases/tag/6.7.2) | Webfont under SIL OFL 1.1, icon rules in [styles.css](public/styles.css) under MIT. [Bundled license](public/vendor/LICENSE-fontawesome.txt) |
| IBM Plex Sans and Mono         | [Google Fonts](https://github.com/google/fonts), Latin WOFF2 subsets                     | SIL Open Font License 1.1, [bundled license](public/assets/fonts/OFL-IBM-Plex.txt)                                                           |
| Bravura clef outlines          | [Bravura 1.482](https://github.com/steinbergmedia/bravura/releases/tag/bravura-1.482)    | SIL Open Font License 1.1, [bundled license](public/assets/fonts/OFL-Bravura.txt)                                                            |
| Literata                       | supplied font files; https://github.com/googlefonts/literata                             | SIL Open Font License 1.1, `public/assets/fonts/OFL-Literata.txt`                                                                            |
| DejaVu Sans (regular and bold) | supplied font files; https://dejavu-fonts.github.io/                                     | Bitstream Vera / DejaVu notices, `public/assets/fonts/LICENSE-DejaVu.txt`                                                                    |
| axe-core (development only)    | [4.14.1](https://github.com/dequelabs/axe-core)                                          | MPL-2.0, installed package `LICENSE` and `LICENSE-3RD-PARTY.txt`                                                                             |
| Playwright (development only)  | [1.65.1](https://github.com/microsoft/playwright)                                        | Apache-2.0, installed package `LICENSE` and `NOTICE`                                                                                         |
| Prettier (development only)    | 3.9.10, https://github.com/prettier/prettier                                             | MIT; installed package `LICENSE`                                                                                                             |

The favicons and home-screen icons use the supplied [Tukany toucan](public/assets/tukany-logo.svg).

The support button uses the [official Buy Me a Coffee cup](public/assets/buy-me-a-coffee.svg) from its [website button embed](https://cdnjs.buymeacoffee.com/1.0.0/button.prod.min.js). Its lettering uses [Cookie by Ania Kruk](https://fonts.google.com/specimen/Cookie), distributed under the [SIL Open Font License 1.1](public/assets/fonts/OFL-Cookie.txt).

## Backing track samples

The backing band uses individual notes, drum hits and measured guitar cabinet
responses. The linked notes identify the original files and the edits made
for browser playback. When sharing a rendered track, include the credits below
for any Guitar-TECHS, MuldjordKit or Salamander Grand Piano recordings in the mix.

### Drums

- [Rock and metal kit](public/sounds/drums/README.md#rock-and-metal) from [MuldjordKit](https://github.com/sfzinstruments/DrumGizmo.MuldjordKit) by Lars Muldjord. [Drum samples provided by DrumGizmo.org](https://drumgizmo.org/). The SFZ edition uses FLAC conversions by kinwie. Tukany mixed the microphone channels to stereo, adjusted tuning and dynamics, trimmed and faded the hits. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- [Acoustic kit for the other styles](public/sounds/drums/README.md#blues-swing-funk-soul-and-bossa) from [Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums) by Versilian Studios and Karoryfer Samples, performed by Austin McMahon. The stereo mixes combine overhead and room microphones with close microphones for kick and snare. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

### Bass and guitar

- [Fingerstyle bass](public/sounds/bass/README.md) from [Black And Blue Basses](https://github.com/sfzinstruments/karoryfer.black-and-blue-basses) by Karoryfer Samples. The plucks, staccato notes and string releases come from the black five-string hollowbody. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Upright bass](public/sounds/upright/README.md) from [Meatbass](https://shop.karoryfer.com/pages/free-meatbass) by Karoryfer Samples. The plucked notes of a 1958 Otto Rubner double bass were tuned, filtered, resampled and level matched. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Acoustic archtop guitar](public/sounds/archtop/README.md) from [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar) by Karoryfer Lecolds, played by D. Smolken. Two takes at each of two pick strengths were filtered, tuned, resampled and faded. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Clean electric guitar](public/sounds/clean/README.md) from [FreePats Electric Guitar FSBS (clean)](https://github.com/freepats/electric-guitar-FSBS-clean). The amplified notes were trimmed, filtered, tuned, resampled and level matched. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Fretted electric guitar and palm mutes](public/sounds/guitar/README.md#fretted-notes-and-palm-mutes) from [Guitar-TECHS v1](https://zenodo.org/records/14963133) by Hegel Emmanuel Pedroza Villalobos, Termeh Taheri, Wallace Abreu, Ryan Corey and Iran R. Roman. Tukany isolated, filtered, tuned, balanced, layered and faded direct-input notes from players P1 and P2. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [Pedroza et al., Guitar-TECHS, ICASSP 2025](https://guitar-techs.github.io/).
- [Bridge pickup layer and low C](public/sounds/guitar/README.md#bridge-pickup) from [FreePats Electric Guitar FSBS (direct)](https://github.com/freepats/electric-guitar-FSBS-direct). Two takes per note were trimmed, tuned, filtered and level matched. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- [Cabinet impulse responses](public/sounds/guitar/README.md#cabinet-impulse-responses) from the [Emerald](https://www.jester-dyne-productions.com/emerald-ir-pack/) and [Brutal](https://www.jester-dyne-productions.com/brutal-ir-pack/) packs by Bastian Karschewski of Jester Dyne Productions. Four measurements were shortened, faded and matched for polarity and level. [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).

### Keyboards

- [Acoustic grand piano](public/sounds/grand/README.md) based on [Salamander Grand Piano V3](https://sfzinstruments.github.io/pianos/salamander/) by Alexander Holm. The Yamaha C5 stereo recordings were trimmed, retuned, resampled and faded with adjustments to microphone timing and balance. [CC BY 3.0 Unported](https://creativecommons.org/licenses/by/3.0/).
- [Electric piano](public/sounds/keys/README.md) based on [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d) by Jeffrey Learman, recorded on his 1977 Rhodes Mark I Stage 73. The samples were trimmed, tuned, resampled, faded and adjusted for level. The recordings and these edits are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [source license](https://github.com/sfzinstruments/jlearman.jRhodes3d/blob/4508215a0ec6613a2af19d6f4dc7b329e0e7bba0/LICENSE) permits using the instrument to make music under CC0.

## East Asian typefaces

The Tukany Sans JP, SC and KR subsets are derived from Google Fonts'
[Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp),
[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) and
[Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr).
Copyright 2014-2021 Adobe. The [SIL Open Font License 1.1](public/assets/fonts/OFL-NotoSansCJK.txt)
applies to each subset. The browser uses WOFF2 files and PDF exports embed
TrueType outlines. `scripts/subset-fonts.py` regenerates them from the variable fonts.

## Language selector flags

The language selector’s flag SVGs come from
[flag-icons 7.3.2](https://github.com/lipis/flag-icons/tree/v7.3.2/flags/4x3).
Each file includes the MIT license and the copyright notice for Panayiotis Lipiridis.

## Instrument selector icons

Both headstock icons are by Studio TROISQUATRE, from Noun Project, and are
licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

- Guitar uses [Fender Telecaster Headstock, icon 511263](https://thenounproject.com/icon/fender-telecaster-headstock-511263/).
- Bass uses [Fender Bass Headstock, icon 154940](https://thenounproject.com/icon/fender-bass-headstock-154940/).

Tukany crops the artwork to the headstocks and uses transparent PNG masks to
match the switch labels in both themes.

## Sharing image

The [guitar photograph](public/assets/guitar-banner.webp) was generated for Tukany using the built-in OpenAI image generation tool and encoded locally as WebP. It is distributed with the project under its [MIT license](public/assets/LICENSE-guitar-banner.txt). The [sharing image](public/assets/tukany-social.jpg) pairs a crop of that photograph with the supplied Tukany toucan and wordmark.

<details>
<summary>Image prompt</summary>

Photorealistic editorial product photograph for a wide banner in a guitar practice application. Close-up of the rosewood fretboard, upper horn and shoulder of a vintage cream solid-body electric guitar. Neck extends diagonally from lower left to upper right. The fret wires, pearlescent dot inlays and steel strings catch soft warm sidelight against a matte very dark forest-green studio backdrop. Crop tightly, with the guitar concentrated in the right half and the left half empty deep evergreen. Wide landscape composition. No text, logo, or graphics.

</details>
