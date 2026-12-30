# Tukany · Guitar and bass scale explorer

Tukany is a free, open-source guitar and bass scale finder. See and hear notes on
an interactive fretboard, play along with a backing band, or download printable
PDF charts for your tuning and handedness. No account is required.

[**Open the explorer**](https://tukany.com/) · [Português (Brasil)](https://tukany.com/pt/) · [Español](https://tukany.com/es/) · [Italiano](https://tukany.com/it/) · [Français](https://tukany.com/fr/) · [Deutsch](https://tukany.com/de/) · [日本語](https://tukany.com/ja/) · [简体中文](https://tukany.com/zh/) · [한국어](https://tukany.com/ko/) · [Bahasa Indonesia](https://tukany.com/id/) · [Русский](https://tukany.com/ru/)

[Scale chart](https://tukany.com/scale-chart/) · [Tuning chart](https://tukany.com/tuning-chart/) · [PDF downloads](#printable-guitar-and-bass-guides) · [Backing tracks](docs/backing-tracks.md) · [Run locally](#run-locally)

[![Tests, formatting, and deployment](https://github.com/lucasmkrx/tukany/actions/workflows/pages.yml/badge.svg)](https://github.com/lucasmkrx/tukany/actions/workflows/pages.yml)
[![Code license: MPL 2.0](https://img.shields.io/badge/code-MPL--2.0-20343f)](LICENSE)

![C major on a 21-fret guitar, with its interactive formula, treble staff, and PDF downloads](docs/assets/desktop.png)

## Start with a scale

Try [A minor pentatonic](https://tukany.com/?key=A&scale=minor-pentatonic#fretboard).
Its notes are A, C, D, E and G. Play the fifth fret on the low E string to hear
A. Switch to **Degrees** to see that A is the root (1) and C is the minor
third (♭3). Select **Pattern 1** above the neck to practice the shape
between frets 5 and 8.

To compare scales, open the [scale chart](https://tukany.com/scale-chart/).
It starts on C. Change the root to transpose every row, then choose **Guitar**
or **Bass** beside a scale. To check the pitches of your open strings, use
the [tuning chart](https://tukany.com/tuning-chart/). For example,
[Drop D on guitar](https://tukany.com/tuning-chart/#guitar-drop-d) reads
D2 A2 D3 G3 B3 E4 from lowest to highest. Choose a tuning to open C major on
that instrument. Both tables are readable without JavaScript.

| Practice setup                                                                                                | What to try                                                                                 |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [C major, Pattern 1 on guitar](https://tukany.com/?key=C&pattern=caged-major-1#fretboard)                     | Start on C at fret 8 on the low E string and play up to the next C.                         |
| [C major on left-handed guitar](https://tukany.com/?key=C&hand=left)                                          | Play a fret to find the same pitch on the treble staff.                                     |
| [D natural minor on Drop C bass](https://tukany.com/?key=D&scale=natural-minor&instrument=bass&tuning=drop-c) | Switch the fret labels to degrees to find the root, minor third, and fifth across the neck. |

Choose **Copy practice link** to share the instrument, tuning, fingering,
labels and backing band settings. If the browser blocks
copying, select the link and copy it manually. Open **Favorites** to save
several [setups on this device](docs/assets/practice.png). Reopening a link leaves playback stopped.
The theme, PDF paper size, volume and mute setting stay on the device.

### Find notes and fingering patterns

Choose a root note on the circle of fifths, then pick a scale. Common scales appear
first on a fresh visit. Type `Dorian` or `1 2 b3 4 5 6 b7` in **Search** beside the scale family.
Use the arrow keys to browse and Enter to apply a result. You can also choose
**Major & modes** under **Scale family**. Browsing keeps the current scale on
the fretboard. The formula pairs each degree with its note name.
Select a pair to hear it and highlight the pitch on the neck. You can also open
a custom formula in a practice link, such as [A minor triad with degrees 1 ♭3 5](https://tukany.com/?key=A&formula=1+b3+5).

The button in the fretboard header shows your instrument and tuning. Open its
dropdown to change instrument, handedness, tuning, string count, or fret count. Your
orientation applies to both instruments. Each instrument recalls its string count
and last tuning, including custom pitches.

Choose **Customize tuning** to start from the current tuning. Use **−** or **+**
to move a string one semitone, or type a note and octave such as `E2`. Select
**Apply tuning** to update the fretboard and practice link.

The fretboard displays the full neck. On narrow screens it starts at the nut
when no pattern is selected. Selecting or opening a saved pattern brings its
frets into view. String names stay pinned as you scroll. The display controls
inside the fretboard let you switch between note names and degrees or show notes
outside the scale. Thin pattern brackets sit above the
frets they cover, labeled Pattern 1, Pattern 2, and so on.
Vertical lines connect each bracket to the neck. Click a bracket to highlight
the frets in that shape. Click it again to restore the full scale.
A compact caption gives the pattern, fret range and lowest note. Each bracket’s tooltip and accessible description include its fret range and shape or starting string.

Six-string guitar offers five compact CAGED positions for major and natural
minor, five two-notes-per-string shapes for major/minor pentatonic, and five
blues patterns with the extra blue notes. The other major-scale modes, harmonic
and melodic minor with their modes, and whole-tone scales use three notes per
string. Diminished scales use four notes per string. Seven-string guitar uses
three-notes-per-string routes for major/minor instead of extending the CAGED
templates. Patterns support standard tuning intervals and uniform detuning.
Bass offers generated compact octave routes. Other notes turn gray while a pattern is selected.

Only complete patterns that fit the instrument are offered. A whole pattern
can move by an octave to fit. The app remembers your selection, and copied
links reopen it. Unsupported scales or tunings keep a
note map with an explanation.

### Read and hear the notes

Tap a fret, staff note or formula degree to hear it. Try
[C major on guitar](https://tukany.com/?key=C#fretboard). Play fret 8 on
string 6. The staff shows **Written C4 · Sounds C3** and keeps the string
and fret below the music. Guitar uses treble clef and bass uses bass clef.
Both sound one octave lower than written.

Tap string 5 at fret 3 on the fretboard to play the same C.
The staff shows each pitch from the available patterns once, from low to
high. On a standard 21-fret guitar in C major, [Pattern 1](docs/assets/staff-pattern.png)
lights up 17 of the 23 notes. The others fade but stay in place as you
compare fingerings. If no pattern fits, the staff shows one playable octave
where possible.

Use the arrow keys to move between notes, Home or End to jump to either end,
and Enter or Space to play. On small screens, scroll sideways or use the
buttons below the music. Choose **Notes** or **Degrees** on the fretboard
to change the labels on both the neck and the staff.

Look beside the clef or above the music for the key signature. In D harmonic
minor, the signature supplies B♭ and the staff writes C♯ beside the raised seventh.
See the [staff notation conventions](docs/references.md#staff-notation).

Note names follow the scale’s written degrees. The circle of fifths offers 12
roots and shows alternate names on the same button. Tukany chooses a spelling
for the selected scale. Practice links can specify a spelling, as in
[F♯ major](https://tukany.com/?key=F%23) and [G♭ major](https://tukany.com/?key=Gb).

### Play along with the backing band

Below the fretboard, set **Style**, **Tempo** and **Volume** in the top row.
Use the three sliders below to choose **Groove**, **Intensity** and
**Progression**. Fixed-chord studies skip **Progression**. Stars in the scale
picker mark suggestions for your style. Press **Play** and follow each chord’s
root on the neck. A dashed outline marks a root outside your scale.

Try a [two-chord Funk jam](https://tukany.com/?key=C&scale=dorian&style=funk&jam=two#backing-tracks)
or a [dominant blues shuffle](https://tukany.com/?key=A&scale=minor-pentatonic&style=blues&jam=dominant#backing-tracks).
Opening a [jam link](docs/backing-tracks.md#find-a-jam) or resuming a saved jam
adds a **Harmony** switch for that session.

Open **Volume** to adjust the drums, bass and chords separately. Bass
players start with the bass line muted. Guitarists can turn **Chords**
down to zero to play rhythm with the bass and drums.
See [backing tracks](docs/backing-tracks.md) for more ways to improvise.

Collapse the scale picker or band to make room for the neck and staff.
The band's Play and Stop button remains available.

### Practice offline

Open **Offline practice** at the bottom of the page while connected. Wait for
confirmation that the explorer and charts are ready. To use PDFs offline,
export a chart online in each language you plan to use. Japanese, Simplified
Chinese and Korean have separate print fonts. To practice with any style, choose
**Save all backing sounds** (up to 57 MB). You can cancel and resume the
download. The app also offers installation where supported.

Favorites and offline content live in browser storage. Before a trip, reopen
the app offline and try the setup you plan to use. Clearing site data removes
local saves, so keep a copy of important practice links.

### Switch themes

Tukany opens in Light on first visit, even on a device set to dark mode. Use the
sun-and-moon button in the header to switch themes. Tukany remembers your choice
on this device. Selection and note animations respect the device's
reduced-motion setting.
Compare the [dark desktop view](docs/assets/desktop-dark.png) and the phone
layout in [Light](docs/assets/mobile.png) or [Dark](docs/assets/mobile-dark.png).

## Printable guitar and bass guides

Open [PDF downloads for C major](https://tukany.com/?key=C#pdf-export)
or choose your own setup above the fretboard. Check the instrument, tuning,
frets, handedness, labels and language shown above the downloads. Choose A4
or US Letter. Both print in landscape. Tukany creates each PDF in your browser.

| What you want to practice                                | Choose                                                     | Example with C major selected                                                             |
| -------------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| One scale in one key                                     | **Practice chart**                                         | C major on one page, including the selected pattern and your **Show other notes** setting |
| One scale in every key                                   | **Transposition guide**                                    | Major in all 12 keys, one chart per key, 14 pages including the cover and reading guide   |
| Related sounds on the same root                          | The selected family under **Compare scales and arpeggios** | **Major & modes** compares C major, C Dorian and the other modes on C                     |
| Every built-in scale, mode and arpeggio on the same root | **Full catalog**                                           | One chart per entry on C, with family bookmarks and an alphabetical index                 |

The guides show complete scales without a selected pattern or notes outside
the scale. A [custom formula](https://tukany.com/?key=A&formula=1+b3+5#pdf-export)
supports both the practice chart and the transposition guide. It has no family
and stays separate from the built-in catalog. The panel shows each file’s page
count before you download. Select **Cancel export** to stop a download in progress.

Each chart pairs note names with scale degrees. Find the starting string and
fret beside the staff, then follow the notes up to the octave.
If a scale or tuning has no verified pattern, the chart gives you a short
exercise with the fret numbers lined up under the staff. Follow **Play on
tukany.com** to reopen the chart's setup.

Use the linked contents to jump to a chart. The links at the bottom of the
page take you back to the contents or catalog index.

<details>
<summary>Printable output</summary>

![Left-handed C major guitar chart on A4 with the full neck, a starting fret, staff notation and five CAGED positions](docs/assets/pdf-reference.png)

</details>

## What you can explore

- **67 scales, modes, and chord arpeggios**, transposable to all 12 roots.
- **44 tuning presets** for 6- and 7-string guitar and 4-, 5-, and 6-string bass,
  plus custom tuning pitches.
- Left- and right-handed fretboards with 20, 21, 22, or 24 frets and note or degree labels.
- [11 languages](docs/discovery.md#language-editions) including American English,
  Brazilian Portuguese, Spanish, Italian, French, German, Japanese, Simplified
  Chinese, Korean, Indonesian and Russian.
- Remembered instrument setups, keyboard controls, and shareable URLs.
- Scale-derived fingering patterns that highlight exact string and fret positions,
  plus a note-map fallback for unsupported shapes.
- Interactive staff notation with written and sounding pitches, string and
  fret details, and pattern highlights.
- Individual guitar and bass notes synthesized locally.
- Backing tracks in seven styles. The band prepares [instrument sounds](docs/backing-tracks.md#sound-and-connection)
  for the selected chart as you interact with its controls. Playback starts on **Play**.
- Printable charts, 12-key transposition guides and single-root collections.

The [design notes](docs/design.md) explain the research and layout decisions.

## Engineering highlights

Lucas Marques explains how the fretboard, audio player, and printable guides
share a pitch model in the [Tukany case study](https://lucasgmarques.com/projects/tukany).

| Decision                       | Purpose                                                                  | Where to look                                                      |
| ------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| Shared pitch model             | Keep web and PDF notes consistent across tunings and handedness          | [Music engine](src/music.mjs)                                      |
| Separate drawing geometry      | Mirror coordinates while keeping text and string order readable          | [Web fretboard](src/board.mjs), [PDF layout](src/guide-layout.mjs) |
| Procedural plucked strings     | Play individual fretboard notes while the backing sounds download        | [Audio engine](src/string-audio.mjs)                               |
| Local backing tracks           | Use one progression for the live chord chart and the accompaniment       | [Backing tracks](docs/backing-tracks.md)                           |
| Validated URL and device state | Make links reproducible while remembering local setups                   | [Workspace state](src/workspace.mjs)                               |
| Lazy PDF dependencies          | Load PDF tooling when a download is requested                            | [App controller](src/app.mjs), [PDF generator](src/pdf.mjs)        |
| Static multilingual references | Publish readable questions, charts and Markdown from the same music data | [Discovery](docs/discovery.md), [build](scripts/build.mjs)         |
| Revisioned module graph        | Prevent a new entry point from loading stale JavaScript dependencies     | [Static build](scripts/build.mjs)                                  |

The app draws the fretboard with HTML and CSS, plays notes with Web Audio,
and serves Font Awesome Free icons locally.
Node.js provides the test runner, static build, preview server, and PDF CLI.
pdf-lib and fontkit are vendored with their license notices. Prettier, Playwright and axe-core
are development dependencies. See the [design tradeoffs](docs/architecture.md#decisions-and-tradeoffs)
and [project case study](docs/case-study.md) for the reasoning behind this approach.

## Run locally

Use **Node.js 22 or newer**. Build and serve the app with Node alone.

```sh
node scripts/build.mjs
node scripts/serve.mjs
```

Open [the local explorer](http://127.0.0.1:4173/). The preview server reads
`dist/`. Run the build again after editing source files, then refresh the page.
Relative asset paths support a GitHub Pages project path such as `/tukany/`.

## Reference pages and discovery files

Each language has an explorer, a scale chart and a tuning chart. Every page
includes a localized Markdown version at `index.md`, such as the
[English scale chart](https://tukany.com/scale-chart/index.md).

- [robots.txt](https://tukany.com/robots.txt) publishes the crawl rules and points
  to the [sitemap](https://tukany.com/sitemap.xml) of canonical HTML pages.
- [llms.txt](https://tukany.com/llms.txt) links to all 11 languages. Each
  explorer has a directory and a full catalog with note spellings, tunings
  and playable examples. Compare the [English catalog](https://tukany.com/llms-full.txt)
  with the [Japanese catalog](https://tukany.com/ja/llms-full.txt).

With the local preview running, `npm run check:discovery` compares the served
HTML, Markdown, directories, catalogs, sitemap and crawl rules with `dist/`.

The [discovery guide](docs/discovery.md) explains how search engines and
answer services can find the content, how to verify a build, and how to submit
the live sitemap. To share a specific fingering, use a
[practice link](#start-with-a-scale). PDF downloads are generated on demand.

## Validation

Run the Node tests without installing dependencies. They check every built-in
tuning, scale and root combination, shared state, PDF navigation and font
embedding, generated discovery files and synthesized pitch at two sample rates.

```sh
node --test tests/*.test.mjs
```

Install the pinned development tools and browser engines for the remaining checks.

```sh
npm ci
npm run format:check
npx playwright install chromium firefox webkit
npm run test:browser
```

Playwright builds the site and runs Chromium, Firefox and WebKit checks
for mobile layouts, pattern selection, spelling, saved settings, audio,
downloads, themes, reduced motion and pages with JavaScript disabled.
GitHub Actions runs these checks before publishing to GitHub Pages.

Browser flows and visual output receive separate manual checks. See
[testing and known limits](docs/testing.md) for the evidence, reproduction
commands, release checklist, and current limits.

## Generate a PDF

The [command-line exporter](scripts/generate.mjs) uses the same renderer as the
browser and reads the bundled fonts and artwork from disk. To create a one-page
chart of D natural minor on left-handed six-string bass, run

```sh
node scripts/generate.mjs --instrument=bass --strings=6 \
  --tuning=bass-6-standard --hand=left --lang=en --root=2 \
  --scale=natural-minor --output=work/d-minor-bass.pdf
```

To practice minor pentatonic in all 12 keys on guitar, run

```sh
node scripts/generate.mjs --scale=minor-pentatonic --allKeys=true \
  --paperSize=letter --output=work/minor-pentatonic-all-keys.pdf
```

The CLI uses numeric roots from `--root=0` (C) through `--root=11` (B) and
full [catalog IDs](src/catalog.mjs) for scales and tunings. A4 is the default.
Use `--scope=family` or `--scope=catalog` to compare scales on a single root.
For a custom formula, pass `--scale=custom --formula="1 b3 5"` with the
default scope. Add `--allKeys=true` for its transposition guide.

## Project notes

- [Case study: from learning PDFs to an interactive explorer](docs/case-study.md)
- [Desktop and mobile previews, printable output and archived walkthrough](docs/assets/README.md)
- [Architecture, data flow, and tradeoffs](docs/architecture.md)
- [Testing, release checks, and limitations](docs/testing.md)
- [Search and AI discovery, language editions and sitemap submission](docs/discovery.md)
- [Roadmap](docs/roadmap.md)
- [Contributing](CONTRIBUTING.md)
- [Musical and implementation references](docs/references.md)

Maintained by [Lucas Marques](https://github.com/lucasmkrx). The
[case study](docs/case-study.md#development-process) describes the project's
iterative development and AI assistance.

If Tukany helps you practice, you can [buy me a coffee](https://buymeacoffee.com/lucasmkrx) to support its development.

## Licenses

Copyright © 2026 Lucas Marques.

- The source code uses the [Mozilla Public License 2.0](LICENSE).
- The original educational content and guides use [CC BY 4.0](CONTENT-LICENSE.md).
- Instrument samples, icons, fonts, and vendored libraries have their own [third-party notices](THIRD-PARTY-NOTICES.md).
