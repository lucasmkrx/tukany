# Testing and known limits

Tukany separates automated model checks from browser interaction and visual review.

## Run the checks

Use Node.js 22 or newer. The Node suite includes a build test that replaces
`dist/`. The standalone build command prepares a fresh local preview.

```sh
node --test tests/*.test.mjs
node scripts/build.mjs
```

Install the pinned development dependencies for formatting and browser checks.

```sh
npm ci
npm run format:check
npx playwright install chromium firefox webkit
npm run test:browser
```

Playwright builds and serves `dist/` on port 4187. Run it after the Node
suite finishes so the two builds do not replace each other’s files.
The [GitHub Pages workflow](../.github/workflows/pages.yml) runs checks on
pull requests, pushes to `main` and manual runs. Chromium, Firefox and
WebKit run in parallel jobs. Deployment on pushes and manual runs waits
for the build and all three browsers to pass. Each browser job retains
traces, screenshots and an HTML report on failure.

On macOS 27, if Playwright's Firefox exits with `Could not find profile folder`
before opening the page, give the test run a temporary application data
directory. [Playwright issue 42768](https://github.com/microsoft/playwright/issues/42768)

```sh
CFFIXED_USER_HOME="$(mktemp -d)" npm run test:browser
```

### Focused checks

For localized copy, routes, SEO, Markdown or crawler changes, run

```sh
node --test tests/locales.test.mjs tests/practice-link.test.mjs tests/discovery-files.test.mjs tests/build.test.mjs
npm run test:browser -- tests/e2e/discovery.spec.mjs
```

For print layout, page counts, downloads and cancellation, run

```sh
node --test tests/guide-layout.test.mjs tests/workspace.test.mjs tests/pdf.test.mjs
npm run test:browser -- tests/e2e/workspace.spec.mjs --grep "PDF downloads"
```

For staff notation, pattern highlights and position selection, run

```sh
node --test tests/staff.test.mjs tests/staff-key.test.mjs tests/practice-exercise.test.mjs
npm run test:browser -- tests/e2e/staff.spec.mjs tests/e2e/staff-patterns.spec.mjs
```

For practice links, scale search, accessibility, band controls and offline use, run

```sh
npm run test:browser -- tests/e2e/practice-tools.spec.mjs tests/e2e/explorer-tools.spec.mjs tests/e2e/accessibility.spec.mjs tests/e2e/band-settings.spec.mjs tests/e2e/offline.spec.mjs
```

The [practice fixture](../tests/e2e/practice-test.mjs) sets the browser’s
Data Saver flag to defer sound requests until playback. The dedicated loading
tests exercise the normal download path. For manual checks, use a fresh
browser profile and inspect the network panel.

## What the automated tests establish

| Area                          | Evidence                                                                                                                                              | Test source                                                                                        |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Catalog and formulas          | Unique ascending pitch collections agree with their degree formulas. Mode rotation matches expected intervals.                                        | [music.test.mjs](../tests/music.test.mjs)                                                          |
| Pitch calculation             | Across every tuning, catalog entry and root, each point agrees with the open-string pitch plus fret.                                                  | [music.test.mjs](../tests/music.test.mjs)                                                          |
| Handedness                    | Coordinates reverse horizontally while row order and sounding pitches remain consistent                                                               | [music.test.mjs](../tests/music.test.mjs), [guide-layout.test.mjs](../tests/guide-layout.test.mjs) |
| Custom input and URLs         | Validate notes, pitch order and formulas. Reopen compact links, custom states and older links with saved preferences.                                 | [Music](../tests/music.test.mjs), [practice links](../tests/practice-link.test.mjs)                |
| Enharmonic labels             | Both names refer to the same pitch, and label choices preserve pitch, colors, and geometry                                                            | [music.test.mjs](../tests/music.test.mjs), [scale-picker.test.mjs](../tests/scale-picker.test.mjs) |
| Key spelling                  | Written-degree spellings, explicit enharmonic tonics, double accidentals, and correct notated octaves across the catalog                              | [spelling.test.mjs](../tests/spelling.test.mjs)                                                    |
| Pattern explanations          | Compact captions identify the lowest note and follow key spelling and language settings                                                               | [pattern-summary.test.mjs](../tests/pattern-summary.test.mjs)                                      |
| Scale selector                | Common scales open on a fresh visit and every named scale and arpeggio is reachable through its family                                                | [scale-picker.test.mjs](../tests/scale-picker.test.mjs)                                            |
| Regional localization         | Matching translation keys, catalog coverage, regional tags, saved preferences, and custom shared URLs                                                 | [locales.test.mjs](../tests/locales.test.mjs)                                                      |
| Handedness interaction        | Radio selection by pointer and keyboard, mirrored geometry, unchanged fingering points, and saved preferences                                         | [handedness.spec.mjs](../tests/e2e/handedness.spec.mjs)                                            |
| Fretboard keyboard navigation | One tab stop, directional movement for both hands, and localized note labels                                                                          | [board-navigation.test.mjs](../tests/board-navigation.test.mjs)                                    |
| Scale patterns                | Exact string/fret membership, reference fixtures, main-scale coverage, complete routes, tuning restrictions, and honest map fallback                  | [patterns.test.mjs](../tests/patterns.test.mjs)                                                    |
| Pattern range markers         | Shared bracket rows, overlap handling, mirrored fret alignment, localized labels, and bounded hit areas                                               | [pattern-ranges.test.mjs](../tests/pattern-ranges.test.mjs)                                        |
| Interval names                | Written intervals have localized names in every language                                                                                              | [intervals.test.mjs](../tests/intervals.test.mjs)                                                  |
| Staff notation                | Check written octaves, key signatures, inline accidentals and ledger lines.                                                                           | [Notation](../tests/staff.test.mjs), [Keys](../tests/staff-key.test.mjs)                           |
| Interactive staff             | Check keyboard and pointer selection, pitch synchronization and pattern highlighting across the full staff.                                           | [Staff](../tests/e2e/staff.spec.mjs), [Patterns](../tests/e2e/staff-patterns.spec.mjs)             |
| Printed exercises             | Compare string and fret choices, bass routes and repeated pitches for both hands.                                                                     | [Passages](../tests/practice-exercise.test.mjs)                                                    |
| Workspace preferences         | Recall instrument setups and custom tunings, check URL precedence and estimate PDF page counts.                                                       | [workspace.test.mjs](../tests/workspace.test.mjs)                                                  |
| PDF layout                    | Check mirrored fretboards, octave routes, position grids, staff and TAB alignment, artwork, fonts and paper sizes.                                    | [Layout](../tests/guide-layout.test.mjs), [PDFs](../tests/pdf.test.mjs)                            |
| PDF navigation                | Verify internal destinations, a selected pattern link, all 12 keys for a custom formula and a fixed tonic across family charts.                       | [pdf.test.mjs](../tests/pdf.test.mjs)                                                              |
| Audio                         | Tune seven pitches at 44.1 and 48 kHz within 3 cents and check harmonic balance, decay, caching, and pluck stopping                                   | [string-audio.test.mjs](../tests/string-audio.test.mjs)                                            |
| Backing tracks                | Verify chord spelling and voicings for every root, scale and style, plus bar timing, rhythmic variation and sample paths                              | [Charts](../tests/backing-chart.test.mjs), [Grooves](../tests/backing-grooves.test.mjs)            |
| Drums, bass and piano         | Check stereo drum hits, alternate takes, response to strike strength, pitch mapping and bass articulation                                             | [Drums](../tests/backing-drums.test.mjs), [Sampler](../tests/backing-sampler.test.mjs)             |
| Guitar and sample loading     | Check picking, palm muting, cabinet files, reuse of decoded samples and retry after a failed fetch                                                    | [Guitar](../tests/backing-guitar.test.mjs), [Band](../tests/backing-band.test.mjs)                 |
| Acoustic instruments          | Check stereo grand piano tuning, microphone balance and archtop pick layers                                                                           | [Grand](../tests/backing-grand.test.mjs), [Archtop](../tests/backing-archtop.test.mjs)             |
| Browser audio                 | Render each part and all seven styles at 48 kHz, check stereo output and peaks, and verify silent bass releases during bass practice                  | [Audio renders](../tests/e2e/backing-audio.spec.mjs)                                               |
| Backing playback              | Check beat scheduling and the inline player controls                                                                                                  | [Clock](../tests/backing-transport.test.mjs), [Player](../tests/e2e/backing-tracks.spec.mjs)       |
| Browser flows                 | Check exact patterns, mobile layouts, keyboard focus, drafts and saved preferences, spelling, audio and PDF cancellation and download.                | [workspace.spec.mjs](../tests/e2e/workspace.spec.mjs)                                              |
| Appearance preferences        | Light on first visit, saved themes, independence from OS appearance, unavailable storage, keyboard switching, dark mobile layouts, and reduced motion | [appearance.spec.mjs](../tests/e2e/appearance.spec.mjs)                                            |
| Published assets              | Check that the entry point, appearance bootstrap, icon font, stylesheet, and module imports use one revision                                          | [build.test.mjs](../tests/build.test.mjs)                                                          |
| Search discovery              | Compare localized HTML and Markdown, practice links, canonical URLs, language alternates, JSON-LD, robots rules, sitemap and assistant references.    | [Discovery](../tests/discovery-files.test.mjs), [build](../tests/build.test.mjs)                   |
| Reference charts              | Check transposition, preset spellings, language switching, practice links and content without JavaScript                                              | [discovery.spec.mjs](../tests/e2e/discovery.spec.mjs)                                              |

Some checks enumerate the full catalog. Others use representative cases.
The bracket tests cover every named scale and arpeggio on all five supported guitar
and bass string counts. They check the fret endpoints, minimum row count, and matching
row assignments in both orientations for first-octave and full-neck pattern placements.
The tests do not independently certify the cultural naming of every scale
or every possible custom tuning. Judging how natural the individual notes
and backing band sound still requires listening.

## Manual release checklist

Run `node scripts/build.mjs` followed by `node scripts/serve.mjs`. Open
[the preview](http://127.0.0.1:4173/) and run the checks for the affected areas.

### Practice on a phone

The [axe checks](../tests/e2e/accessibility.spec.mjs) cover the light explorer,
dark search results and the Favorites dialog.
Complete the following checks on physical devices. See Playwright’s guidance on
[automated accessibility checks](https://playwright.dev/docs/accessibility-testing)
and [device emulation](https://playwright.dev/docs/emulation).

- On iOS with VoiceOver and Android with TalkBack, find Dorian by name and
  formula. Listen for the scale name, its degree formula and the selected state.
  Close the search keyboard. Confirm the selected scale remains visible.
- Play a formula note and find it on the fretboard and staff. Repeat with a
  left-handed bass pattern. Confirm the staff stays readable.
- Set a style and tempo. Save the setup, reopen it from Favorites and verify that playback is stopped.
  Test link copying in another browser profile and with clipboard access blocked.
- Open **Offline practice**, wait for the ready message and export a PDF once.
  Use the browser’s install option if available. After saving the sounds, close
  all tabs, enable airplane mode and reopen Tukany. Try the chart, band, staff,
  a second PDF and a reference table. Test an upgrade with an older tab open,
  then close all tabs and verify the new version offline.

The [offline tests](../tests/e2e/offline.spec.mjs) use a temporary loopback
server to switch build revisions while the first tab is still open. They
exercise installation, the update prompt, activation and an offline restart
without changing the files used by the other tests.

### Setup, navigation and appearance

- Open and dismiss the instrument dropdown at desktop and phone widths. Check that
  the button shows the active instrument and tuning, and that opening the dropdown
  keeps the fretboard in position. Verify the display controls sit inside the diagram
  and the PDF downloads sit below the playing surface.
- Switch between guitar and bass and every supported string count. Confirm available tunings
  and fret defaults, then confirm a previous setup can be recalled.
- Open the tuning picker by pointer and keyboard. Check that long pitch names
  wrap within the list on phones. Choose a preset and
  confirm the button shows its name and open-string pitches. Reopen the list and
  press Escape to dismiss it while keeping that tuning.
- Choose **Customize tuning** from a preset. Step a string by a semitone and type
  a pitch with an octave. Check that errors appear beside the affected string and
  that **Cancel edit** restores the instrument settings. Apply a tuning and reopen
  its practice link to verify the pitches.
- Check that the instrument and handedness choices are visible on phones in all
  11 languages. Select Guitar, Bass, Right-handed, and Left-handed by pointer
  and by keyboard. Tap and drag each switch. Check that the filled pill and checkmark move to the selected
  label in both themes and that keyboard focus is visible. Select the numeric string and fret
  counts, then confirm the tuning picker shows the matching open pitches. Changing handedness
  should mirror the board and range labels while keeping the same fingering points.
  On a fresh visit, verify Right-handed is first and selected. Choose Left-handed,
  switch to bass, and reload. Confirm the bass stays left-handed. Choose Right-handed
  on bass and switch back to guitar. Confirm the guitar is right-handed. Open a
  shared link with an explicit orientation and verify the diagram matches it.
- Choose a root note, browse scale families in every language, and select a
  scale or arpeggio with the pointer or keyboard. Browsing retains the selection.
  Choosing a result updates the fretboard heading, checkmark, and formula degrees.
  After selection, check that keyboard focus stays on the chosen result. Arrow
  keys should follow the visible rows and columns after the catalog reflows.
- Select a scale and play a formula degree. Check that its spelled pitch matches
  the highlighted notes. Open a saved custom-formula link and confirm its degrees
  still display after switching languages.
- Tap the 12 roots on a phone and use the arrow keys on a desktop. Check that
  focus moves in circle-of-fifths order and that the ring center and fretboard
  show the same root. Open an older link to G♭ major with `spelling=both` and
  confirm that the F♯ / G♭ button stays selected and the fourth degree is C♭.
  Switch between notes and degrees, then toggle Show other notes. Check that the
  fretboard retains its horizontal scroll position and that the formula continues
  to show each degree with its spelled note.
- On a device set to dark mode, open a fresh session and confirm the page starts
  in Light. Switch to Dark, reload, and open a shared musical link to check the
  saved choice. Changing the OS appearance should preserve the selected theme.
  Switch back to Light and check it persists. Repeat the toggle with storage
  unavailable. Confirm focused notes, selected patterns, and playback survive
  each switch.
- Inspect dark controls, note labels, root rings, pattern guides, and keyboard
  focus. Icons should reinforce action labels. Emulate reduced motion and confirm
  motion stops while selection and sounding notes remain visible. Downloaded
  PDFs should retain their light reference palette.

### Interactive staff

- Open [C major](http://127.0.0.1:4173/?key=C#fretboard). Play string 6,
  fret 8 and select C4 on the staff. Expect **Written C4 · Sounds C3** and
  the same position. Let the note fade, move focus away and check the
  underline. Select string 5, fret 3 on the fretboard and replay C4 on
  the staff. The new string and fret should stay selected.
- On standard 21-fret guitar in C major, select Pattern 1. Expect 17 of 23
  notes in color, from B3 to D6. Check that the other notes fade and remain
  playable. Switch to Pattern 2. C4 should fade while C5 stays in color.
  Clear the selection. At each step all 23 notes should keep their order
  from E3 to F6. Repeat with left-handed orientation.
- Switch between **Notes** and **Degrees** on the fretboard. Check that
  labels on both the neck and staff change together.
- At 320 CSS px open [C♯ major pentatonic](http://127.0.0.1:4173/?key=C%23&scale=major-pentatonic#instrument-staff).
  Start Blues on bar two. Check the seven sharps and at least three
  complete note targets. The player and neck should mark F♯. Check that
  the staff keeps its own selection and shows no chord markers. Page to
  the last note and check that chord changes leave it in place. Use Home,
  End and the arrow keys at different widths. The focused note and its
  accidental should stay visible.
- With a screen reader, check the written and sounding pitches, degree,
  string and fret. Check for a single tab stop inside the score.
  Repeat with a second language, dark theme and reduced motion.

### Notes and backing tracks

- In Safari on Mac, play a fretboard note over the band. Stop the band,
  let the note finish, switch tabs for a minute and return. Listen for both
  the band and another note on replay. Repeat with a quick Stop and Play.
  The [browser tests](../tests/e2e/audio-idle.spec.mjs) check the audio
  contexts and band signal, but only listening confirms speaker output.
- Play formula buttons and fretboard notes by pointer and keyboard. Check the
  inspected string and fret. Check for a black ring on the fretboard and
  a tilted oval in the staff ink around each sounding notehead. Check
  both colored and white notes. Let the sound end
  without moving focus. The ring should clear while the pitch readout stays.
  Changing the pattern should stop the current note.
- Open C Dorian on guitar. Between the fretboard and staff, select Funk and
  press Play. Listen through a complete repeat and compare the chord changes
  with the highlighted bars and beats. Check that the note names above the
  chart change with the chord. The chart should sit beside the settings on
  desktop and below them on phones. Check that the outline around C
  on the fretboard stays through both Cm7 bars and moves to F on beat one
  of F9. The staff, note colors, rims and pattern dimming should remain
  unchanged in both themes.
- Switch between light and dark themes during playback. The backing
  panel, chord grid, style menu and tempo and volume sliders should
  follow the theme without resetting the bar or the settings.
- On a fresh start and on a [regular song link](https://tukany.com/?key=C&scale=dorian&style=funk#backing-tracks),
  verify that **Style**, **Tempo** and **Volume** share a row. Check the
  next three rows in order for **Groove**, **Intensity** and **Progression**.
  Check that **Harmony** and **Feel** are absent. Open a fixed-chord
  study and confirm that **Progression** disappears.
- Open [C Dorian Funk with two chords](https://tukany.com/?key=C&scale=dorian&style=funk&progression=3&jam=two#backing-tracks).
  Check for three Cm7 bars and one F9. Slide **Harmony** to **1 chord**
  and check the preview for four Cm7 bars before releasing. Choose **Song**
  and verify that the third progression returns and **Harmony** stays visible.
- Open [A minor pentatonic with Dominant blues](https://tukany.com/?key=A&scale=minor-pentatonic&style=blues&jam=dominant#backing-tracks).
  Check for A7, D7 and E7. Save a favorite and verify that both the favorite
  and a return to the homepage restore the jam and **Harmony**. Open the
  regular song link again and confirm that **Harmony** disappears.
- Open E Phrygian on a fresh page and check that Metal is selected. On a
  desktop, open **Style** and verify that all seven options fit without
  scrolling in alphabetical order from Blues to Soul. Choose Blues and
  change to Dorian. Check that the order stays fixed and Blues keeps its
  tempo and groove. On a short screen, check that every option is reachable.
- Choose Funk and check that Dorian has both a star and the selection
  checkmark. Browse **Best for Funk** in **Scale family**. Change styles
  and verify that the recommendations update while the fretboard still
  shows E Dorian. Choose another scale and check that the style stays put.
- Open C bebop major on a fresh page and check that Jazz swing starts on
  Bebop at 160 BPM. Open C whole tone and check that Two-feel starts at
  116 BPM and all three progressions are available. On C major seventh
  arpeggio, check for Soft Bossa nova at 96 BPM with Light intensity and
  one fixed harmony. See the [listening checks for each style](backing-research.md).
- Try Jazz swing and confirm the chord root stays steady as the bass
  walks. Switch to Bass and check that the root cues remain. Try A minor
  pentatonic in Rock. In bar two, check for dashed F markers on the neck
  and an F cue in the player. With **Show other notes** enabled, F should stay
  fully visible until the next chord and return to its faded state on stop.
- Choose **Chorus** before pressing **Play**. Jump to each **Turnaround**
  while playing, once with the pointer and once with the keyboard. The
  first should lead into the chorus and the second into the verse.
- Play a four-bar chart for four passes. Follow the progress bar through
  the verse, build, two-bar turnaround, chorus and final two-bar turnaround.
  The chorus should start on pass three. Check that the bar returns to the
  verse on pass five as the band varies the accompaniment. For eight- and
  twelve-bar charts, check that the chorus starts on pass two and the verse
  returns on pass three.
- In C major with Rock, slide **Progression** from the first to the third
  position. Listen for uninterrupted playback as
  the chart grows to eight bars on a downbeat. Check that the new root appears
  with it and the tempo is unchanged. Use the left arrow twice to switch back.
- Open A minor blues with Blues. Check that **Classic** holds Am7 for four
  bars, **Quick change** moves to Dm7 in bar two, and **Turnaround** ends
  with Em7 and Am7. Switch to an arpeggio and verify that the switch hides.
- While playing, slide Funk from Pocket to Sparse. Tap the BPM value and
  drag near 120. Check that the slider snaps to 120 and the right arrow
  moves it to 121. Switch between all three intensity levels. Check that the
  tempo and position hold as the density and accents change.
- Tap the volume percentage and drag near 25%. Verify that the slider snaps
  to 25% and the rhythm continues. Use the speaker to mute and restore the mix. Press Escape
  to return to the volume button. At 320 px, check both popups fit and the
  top string stays visible when the player is at the bottom of the screen.
- Switch back to Pocket and check its previous tempo. Choose a different
  intensity, try the other six styles and return to Funk. Confirm that Pocket,
  its tempo and the selected intensity return. Check the groove and intensity
  labels at phone width in every language.
- Start with **Reset mix** in **Volume** for each instrument. In guitar mode
  turn **Chords** down to zero. Listen for bass and drums. Switch to bass
  and check that the bass line drops out and the chords return. Turn
  **Chords** down again for drums alone. Restore the default bass mix,
  then switch back to guitar and check that you still hear bass and drums.
  Change the root and scale, then open a custom
  formula. Check that the progression follows the selection and the player
  works in a translated edition. Verify that the sound files come from Tukany.
- In a fresh browser profile, open the explorer and watch the network panel.
  Play individual notes and collapse the band. Expect zero WAV requests.
  Hover over **Play** or focus a playback control. Check that only the
  opening sounds of the selected chart load and the page stays silent.
  Start playback, switch styles and verify that the band keeps playing.
- Under **Offline practice**, choose **Save all backing sounds**. Cancel
  partway through, then resume. Once the download has finished, reload
  the page and switch styles. Check that cached sounds play without another
  network transfer. Clear site data and repeat with Data Saver enabled in a
  browser that reports the setting. Choose C major and Rock. Requests should
  start on **Play** and skip piano samples for this power-chord chart. Check
  the same behavior with browser storage blocked.
- Listen on headphones and a phone speaker. Compare the attack and decay of
  ringing and palm-muted guitar notes in Metal. Try Light and Full in Funk
  and listen for changes in drum strikes, bass plucks and piano accents.
  Check for clicks, abrupt changes in volume and audible gaps at the repeat.

### Public pages, practice links and crawler access

- Disable JavaScript and open [the Portuguese explorer](http://127.0.0.1:4173/pt/).
  Read the download instructions and follow both chart links. Check that
  the scale chart opens on C and the six-string guitar Drop D row shows
  D2 A2 D3 G3 B3 E4. Enable JavaScript, transpose the scale chart to A
  and open minor pentatonic on bass. Confirm A, C, D, E and G.
- Compare the explorer and each chart with its `index.md` version. Check a
  practice example and a row with an accidental. Each HTML source should
  identify its language, canonical URL, translated equivalents, social
  preview, structured data and corresponding Markdown file.
- Enable JavaScript and open [the French download question](http://127.0.0.1:4173/fr/#answer-downloads).
  Check that the matching answer opens. Switch languages and check the
  address, title, canonical URL, social preview, Markdown and directory
  links for the new edition. Reload the page and confirm it retains the
  same language and practice setup.
- Follow the sitemap address in `robots.txt`. During local checks, open
  [the built sitemap](http://127.0.0.1:4173/sitemap.xml) and resolve its
  paths against the local server. Confirm that each page points back to
  the others in its language group. Verify the [directory](http://127.0.0.1:4173/llms.txt)
  and [catalog](http://127.0.0.1:4173/llms-full.txt) match the published
  feature names, scales and tuning pitches.
- Run `npm run check:discovery` while the local preview is running. After
  publishing that build, run `npm run check:discovery -- https://tukany.com/`
  to compare all language editions over HTTPS with the same `dist/` files.
  Use the [discovery guide](discovery.md) to verify coverage and review
  sitemap submissions. Local tests cannot confirm indexing or citations.
- On a narrow screen, start at the nut in both orientations and scroll to the
  last fret. Check that the open-string names stay pinned. Select a fingering
  and check that its notes come into view. Save a bass setup with a selected
  pattern and reopen the bare URL,
  then `/fr/` and the older `/?lang=fr`, and confirm all three resume that setup.
  Open `?key=F&scale=minor-blues&hand=left` and check for a left-handed six-string
  guitar in standard tuning, English labels, and the full fretboard. Open a
  legacy link with numeric `root` and `neck=octave`, then copy its link and
  check that the compact URL reopens the same selection on a second device.

### Printable charts and guides

- Export the Japanese, Simplified Chinese and Korean catalogs in F♯.
  Read the cover, index, instructions and first diagram in a PDF reader.
  Check the musical symbols and both font weights. Compare the printed
  text with the on-screen scale names. Missing glyphs can still appear
  in extracted text even when a reader fails to draw them.

- Open [C major with Pattern 1 selected](http://127.0.0.1:4173/?key=C&pattern=caged-major-1#pdf-export).
  Enable **Show other notes**. Download the practice chart, transposition
  guide, family and full catalog. Compare each page count with its estimate.
  Only the one-page chart should preserve the selected pattern and outside notes.
- Follow the one-page chart’s practice link. Check that the original setup
  reopens. Open two different keys in the 14-page transposition guide.
  Compare the linked diagrams with their printed roots. The family and
  catalog should keep C throughout. Check a family bookmark, an alphabetical
  index link and the return links in the catalog.
- Open a [custom formula on bass](http://127.0.0.1:4173/?key=A&formula=1+b3+5&instrument=bass#pdf-export).
  Check that a chart, transposition guide and built-in catalog are available.
  The family option should be hidden.
- Switch from A4 to US Letter and verify landscape dimensions and the
  remembered choice. Inspect a long translated title and both handedness
  settings at print size. Check the logo, headings, string numbers, starting
  fret, staff, pattern captions and footer for overlap or clipping. On
  [C major triad on guitar](http://127.0.0.1:4173/?key=C&scale=major-triad#pdf-export),
  check that each TAB fret lines up with the corresponding staff note.
- Cancel an export. Start another, then change the musical setup while it
  runs. Confirm that the file name and chart reflect the initial setup.

### Fingering patterns and layout

- Compare all five major and natural-minor CAGED positions and the pentatonic
  shapes with the original teaching diagrams. Confirm C major Position 1 contains
  exactly 17 points at frets 7–10, including high-E fret 8 and no fret 12.
  Choose every offered pattern. Notes at the same fret on different strings
  must be emphasized independently.
  Change root and tuning and confirm the shape is recalculated or an explicit
  unsupported-pattern explanation appears. Test six- and seven-string guitar,
  uniform detuning, altered tuning intervals, uncommon scales, and generated bass
  routes. Seven-string major/minor should use the labeled three-notes-per-string
  system. Check all major-scale modes, harmonic and melodic minor with their
  modes, both blues scales, whole tone, and both diminished scales. Three- and
  four-note routes can shift along the neck. Check the fingering system label.
  Unsupported collections and altered tuning intervals should explain their
  note-map fallback.
- Confirm each offered fingering fits within the instrument’s fret count.
  Compare the staff with the union of pitches across all patterns.
  Select each pattern and check that only its exact pitches are in color.
  Clear the pattern and verify the staff keeps the same sequence.
  Try an unsupported tuning and inspect a fret outside the displayed octave.
- Check old numeric-range links clear the pattern selection, and new pattern links
  and saved preferences restore valid selections on the full neck. Click a
  selected pattern bracket again to clear it and restore visible scale notes to color
  without resetting horizontal scroll. No separate pattern or half-neck buttons
  should remain. Check that separated brackets can share a row and that overlapping
  ones sit at different heights. Each bracket must show a localized label such as
  “Pattern 1”, align with its frets in either handedness, and scroll with the diagram.
  Both ends must have vertical guides continuing through
  the neck behind notes. The selected guides should be stronger. Test Enter and
  Space and confirm focus stays on the activated range after the board updates.
  The neck should keep its dimensions across pattern selections. Navigate
  muted and highlighted notes by keyboard and confirm pattern brackets retain access.
- Check 320, 390, 720, 860, and 1280 CSS-pixel layouts. The fretboard and staff should
  scroll within their own surfaces. The page, inline controls, and scale results
  should stay within the viewport width.

The permanent suite runs workspace and appearance flows in Chromium, Firefox, and
WebKit. It includes phone-width checks, language changes, both instruments,
and both handedness settings. Additional visual checks inspect the homepage
and generated PDFs. The layout measurement approach is recorded in
[design.md](design.md#layout-measurement).

## Known limits

- **Browser coverage** — CI covers Chromium, Firefox, and WebKit. WebKit coverage
  does not replace physical Safari/iPhone, Android, mobile-keyboard, and screen-reader
  testing. Native modules, Web Audio, and modern CSS are required.
- **Accessibility** — The app implements keyboard controls, labels, focus
  management and reduced motion. A formal accessibility audit is pending.
- **Music scope** — The catalog uses 12-tone collections.
  Pelog is explicitly a 12-tone approximation.
  Melodic minor uses its ascending/jazz form in both directions.
- **Spelling** — Note names follow the written degree formula. An explicit tonic
  spelling takes priority over the automatic enharmonic choice.
- **Practice guidance** — Each backing progression is a practice example.
  Some scales and custom formulas use a simpler repeating vamp. The same
  scale can fit other chord sequences.
- **Patterns** — Compact major/minor positions match the chosen CAGED reference.
  Numbering conventions can differ between teaching systems. These note sets do
  not prescribe which finger every player must use. Unsupported scale/tuning
  combinations and unreachable bass routes keep an explicit note-map fallback.
- **Audio** — The browser synthesizes individual fretboard notes. The explorer
  can download backing samples in advance. Playback needs a user gesture.
  Browser restrictions, device sleep and background tabs can interrupt it.
- **PDFs** — Large catalogs use more time and memory. Players can cancel
  generation. Automated checks cover selected structures and examples.
  Inspect actual printed pages for layout and legibility.
- **State and privacy** — Preferences stay on the device when storage is
  available. Shared URLs include the musical configuration. The app has no
  application backend or analytics. Backing tracks play in the browser using
  sound files from the same site. Hosting and repository services have their
  own policies.
- **Outcomes** — There are no published adoption, usability-study, learning-gain,
  or performance benchmark results.
