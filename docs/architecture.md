# Architecture and engineering decisions

Tukany is a static browser application with a shared music model, an HTML fretboard,
Web Audio playback, and vector PDF export. Node.js is used for development,
testing, the static build, and an optional PDF command-line entry point.

## Data flow

```mermaid
flowchart TD
    URL[Shared URL] --> State[Workspace restoration and validation]
    Device[Device preferences] --> State
    UI[User controls] --> State
    Catalog[Scale intervals and tuning pitches] --> Music[Selected music and pitch model]
    State --> Music
    Music --> Board[Interactive HTML fretboard]
    Music --> Staff[Written pitch and fingering]
    Board --> Staff
    Music --> Formula[Individual formula notes]
    Music --> Layout[PDF geometry and contents plan]
    Layout --> PDF[Vector PDF chart or guide]
    Music --> Tables[Scale and tuning charts]
    Locale[Language and public copy] --> Tables
    Tables --> Reference[HTML and Markdown references]
    Locale --> Pages[Canonical page URLs]
    Pages --> Index[Sitemap and assistant directory]
    Pages --> Reference
    Board --> Synth[Plucked-string synthesis]
    Formula --> Synth
    Synth --> Audio[Web Audio]
    Music --> Chart[Backing progression]
    Chart --> Band[Instrument parts]
    Band --> Audio
    Chart --> Display[Chord chart]
    Audio -->|Playback time| Display
    State --> Saved[Updated URL and optional device storage]
```

The central invariant is `sounding MIDI pitch = open-string pitch + fret`.
A pitch class is that value modulo 12. Scale membership is checked relative to
the selected root. Display labels can change without changing the sounding pitch.

## Module boundaries

| Module                                              | Responsibility                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [catalog.mjs](../src/catalog.mjs)                   | Scale intervals, formulas, localized names, aliases, tuning pitches, and mode rotation           |
| [music.mjs](../src/music.mjs)                       | Validate selections and calculate notes, degrees, and fretboard coordinates                      |
| [practice-link.mjs](../src/practice-link.mjs)       | Encode portable practice links, read older links, and preserve the bare homepage                 |
| [practice-ui.mjs](../src/practice-ui.mjs)           | Copy practice links, manage local favorites and collapse the scale picker and band controls      |
| [explorer-catalog.mjs](../src/explorer-catalog.mjs) | Rank scale results by localized name, alias and formula                                          |
| [explorer-tools.mjs](../src/explorer-tools.mjs)     | Coordinate search results and keyboard navigation                                                |
| [pattern-ranges.mjs](../src/pattern-ranges.mjs)     | Align brackets to frets and let separated brackets share a row                                   |
| [pattern-summary.mjs](../src/pattern-summary.mjs)   | Describe the active pattern and identify its lowest note                                         |
| [patterns.mjs](../src/patterns.mjs)                 | Build complete string/fret fingering sets for supported setups                                   |
| [staff.mjs](../src/staff.mjs)                       | Lay out written notes for screen and print and draw the interactive staff                        |
| [staff-key.mjs](../src/staff-key.mjs)               | Choose key signatures and spellings for standard notation                                        |
| [intervals.mjs](../src/intervals.mjs)               | Name written intervals in all supported languages                                                |
| [workspace.mjs](../src/workspace.mjs)               | Restore preferences, recall instrument setups, resolve URL precedence, and estimate PDF pages    |
| [scale-picker.mjs](../src/scale-picker.mjs)         | Curate common choices and group the catalog by musical family                                    |
| [board.mjs](../src/board.mjs)                       | Place frets, strings, note controls, and pattern markers on a keyboard-accessible HTML fretboard |
| [guide-layout.mjs](../src/guide-layout.mjs)         | Compute tapered PDF geometry, bass octave routes, and paginated contents                         |
| [pdf.mjs](../src/pdf.mjs)                           | Draw PDF pages, embed local fonts and branding, and add internal links and outlines              |
| [string-audio.mjs](../src/string-audio.mjs)         | Synthesize plucked notes, manage cached buffers, and fade stopped sounds                         |
| [band-settings.mjs](../src/band-settings.mjs)       | Validate and serialize shared and saved band settings                                            |
| [backing-cache.mjs](../src/backing-cache.mjs)       | Cache individual recordings and resume a requested full library download                         |
| [offline.mjs](../src/offline.mjs)                   | Register the service worker and expose install and sound download controls                       |
| [service-worker.js](../scripts/service-worker.js)   | Keep an offline copy of the explorer, charts and their dependencies for each release             |
| [locales.mjs](../src/locales.mjs)                   | Regional language tags, locale normalization, and tuning names                                   |
| [i18n.mjs](../src/i18n.mjs)                         | Interface copy and educational descriptions in all supported languages                           |
| [discovery-copy.mjs](../src/discovery-copy.mjs)     | Localized questions, introductory text, and chart instructions                                   |
| [site.mjs](../src/site.mjs)                         | Language paths, canonical URLs, public answers, social previews and structured data              |
| [scale-chart.mjs](../src/scale-chart.mjs)           | Calculate transposed table rows and links back to the explorer                                   |
| [theme.js](../public/theme.js)                      | Apply the saved Light or Dark theme before paint, using Light on the first visit                 |
| [app.mjs](../src/app.mjs)                           | Coordinate inline controls, draft validation, rendering, playback, and downloads                 |

The pure model and layout functions can be tested without a browser. The DOM and
Web Audio integration remain in their respective controllers. See
[testing.md](testing.md) for what this separation currently verifies.

## Decisions and tradeoffs

### Native modules and static hosting

GitHub Pages serves the [Node build](../scripts/build.mjs) as static files.
Native ES modules run the interactive fretboard, audio and PDF generator in
the browser. The explorer coordinates DOM updates explicitly. Browser tests
exercise interactions that span several controllers, such as switching
languages with a selected scale and restoring a shared bass setup.

### Public pages and discovery

The build renders one explorer, one scale chart and one tuning chart per
language. [Site paths](../src/site.mjs) map a language and page type to a
relative route and its absolute production URL. This keeps links inside a
project-path preview while canonical metadata still identifies `tukany.com`.

| Source                                                                                    | Built output                                               | Shared behavior                                                                                                                                                |
| ----------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Explorer template](../public/index.html) and [homepage builder](../scripts/homepage.mjs) | Localized explorer HTML                                    | Readers can open the practice answers and chart links before JavaScript runs.                                                                                  |
| [Chart builder](../scripts/charts.mjs)                                                    | Tables of scale degrees, notes and open-string pitches     | The build and the browser use the same [row calculations](../src/scale-chart.mjs). Transposing the C chart updates its note names and practice links together. |
| [Text generator](../scripts/llms.mjs)                                                     | Localized `index.md` files, `llms.txt` and `llms-full.txt` | Each HTML page links to its Markdown version. Each language has its own directory and full catalog with the same practice links, pitches and tuning data.      |
| [Crawler files](../scripts/sitemap.mjs)                                                   | `robots.txt` and `sitemap.xml`                             | The sitemap lists canonical HTML pages. Language alternates connect explorers to explorers and each chart to its translations.                                 |

The page head sets the title, description, canonical and alternate links,
social metadata and JSON-LD. Explorers describe the free web application.
Charts identify their visible table groups and educational content license.
A language switch in the explorer updates the metadata and instructions
in place. The address bar follows the language path so that the next request
gets matching HTML without JavaScript. Relative resource URLs are resolved
before the path changes, keeping project previews and flag icons intact.
Stable answer IDs such as `#answer-downloads` let readers link
to a question across all editions.

The HTML and sitemap use the same language alternates, including each
page’s own URL and an English `x-default` for its page type. Practice queries,
table row fragments and generated PDFs stay outside the sitemap. See the
[discovery guide](discovery.md) for the release checks.

### One musical model, two renderers

Both renderers calculate from the same interval and tuning data. Changing tuning
changes each note and position. Handedness mirrors horizontal coordinates while
retaining string order and readable text. The HTML fretboard and PDF use different coordinate
systems and density constraints, so they have separate layout functions.

Each renderer needs its own visual checks. The PDF uses a continuous tapered neck.
Both renderers use the shared guitar pattern model. The homepage favors complete
first-octave instances where available, and the PDF uses the same choice.
Both renderers use exact pattern points and the same compact bass octave routes. Unavailable fingerings
retain an explicitly labeled note-map fallback.

### Sounding pitches, note labels, and degree formulas

Tunings store actual MIDI pitches including octave numbers, ordered from lowest
to highest. This distinguishes extended strings and octave-shifted custom tunings
that share the same note letters. The app supports 6- and 7-string guitar and
4-, 5-, and 6-string bass.

Key spelling derives each letter from the written degree formula, including E♯,
C♭, and double accidentals. The circle of fifths shows 12 pitches and groups
equivalent spellings on one button. For example, F♯ and G♭ share a button.
The music model keeps an explicit spelling from a link in its validated `tonic` field.
Without an explicit tonic, the model chooses the simpler spelling, favoring sharps
on a tie. Contextual MIDI labels retain written octaves, such as B♯3 for sounding C4.
The explorer uses key spelling and ignores the legacy `spelling` preference.

### Shareable state and device preferences

`?key=F&scale=minor-blues&hand=left` opens F minor blues on a left-handed
six-string guitar in standard tuning. The presence of `key` marks a complete
practice link. Omitted settings use application defaults for that instrument
and string count, regardless of what the recipient last played.

- `key` uses letter names. For example, `key=Gb` selects G♭ and `key=F%23`
  selects F♯. Accidentals pin that spelling by default. `spell=auto` preserves
  automatic spelling for an accidental key, and `spell=fixed` preserves an
  explicitly chosen natural. Major is the default scale. Other scales use
  their catalog ID in `scale`, and custom scales use `formula`.
- `instrument`, `strings`, `frets`, and `hand` describe the instrument setup.
  Preset names such as `tuning=drop-d` apply to the specified instrument and
  string count. Custom tunings use `pitches` with octave numbers in ascending order.
- `pattern` highlights a fingering. `labels=degrees` displays scale degrees and
  `notes=all` reveals pitches outside the scale. In a complete practice link,
  the path sets the language. An explicit legacy `lang` overrides it on entry and is then folded into the path.
- `style`, `groove`, `bpm`, `intensity` and `progression` reproduce the
  active backing setup. The numbered choices start at 1. Optional
  `jam=one`, `jam=two` or `jam=dominant` selects a different harmony.
  An omitted or unsupported option plays the regular song. Volume,
  mix, mute and playback state stay local. Opening a link never starts audio.

A bare URL resumes saved practice. A language path such as `/fr/` or an older
language-only link such as `/?lang=fr` opens that session in French. The root
path serves English HTML and honors a returning player's language preference in
the app. Older links with numeric `root`, full tuning IDs, or `range` still open.
Storage is optional.

**Copy practice link** builds the address from the current settings, including
the band, even when the browser still shows the bare homepage. If clipboard
access fails, the app selects the link for manual copying. Favorites use the
same query format in `tukany.favorites.v1`. They store parameters and resolve
links against the current deployment. Changes in other tabs refresh the list.

Handedness is a shared preference and defaults to right-handed.
Each instrument remembers its fret count and last string count.
Each string count remembers its tuning and custom pitches for that instrument.
Switching instruments keeps the musical selection and current orientation. New
setups start with 21 frets for guitar and 20 for bass. Custom tuning edits
commit after validation. Display changes retain the horizontal fretboard
position. A new setup opens at the selected pattern or the open strings.

The document head applies Light before paint unless the player has saved Dark
under `scales.theme` on this device. Both themes stay consistent across
operating-system appearance changes and shared musical links. When device storage
is unavailable, the button still switches themes for the current visit. A theme
change updates CSS variables while preserving the fretboard and playback state.

### Inline settings and focused interaction

The Scale card sits above the fretboard. Root-note radios transpose the current
music. Selecting a family changes the visible scale choices. Choosing a scale
updates the fretboard heading, diagram, and formula. The main heading is available
to screen readers.

Search ranks names in the selected language first and also matches other
translations, aliases and degree formulas. It normalizes Latin accents, Japanese
kana and accidental symbols. For example, `dorico` finds `Dórico` in Portuguese,
and `どりあん` finds `ドリアン` in Japanese. Typing updates the results in the
same keyboard-navigable list. Choosing a result applies the scale.
Collapsing the picker leaves the current root and scale visible. The band
can also collapse independently while its play and stop control stays visible.

The instrument button in the fretboard header displays the current instrument
and tuning. Its dropdown contains switches for instrument and handedness.
Choosing Guitar or Bass restores a compatible setup. Choosing Right-handed or
Left-handed updates the fretboard geometry, range labels, and PDF output.
Native radio groups expose the available string and fret counts directly.
The full-width tuning picker includes the open pitches from lowest to highest.
Choosing a custom tuning reveals its pitch fields in place.
One shared listbox serves tuning, language, scale family and backing style.
Keyboard, pointer and touch selections use the same change handlers.

The formula below the fretboard title pairs each degree with its spelled note in
a playable button.
Selecting a scale updates those degrees. Shared links and saved sessions can also
display a custom formula. Custom tuning validation appears next to its inputs.
Keyboard selection returns focus to the chosen result after its active state updates.

Clickable pattern ranges above the neck select exact string/fret point sets.
Their spans describe where a fingering lies. Each bracket carries a numbered label, such as
“Pattern 1.” Its accessible description and tooltip give the shape or starting
string, fret span, and lowest degree. Brackets can share a row when their spans and
labels fit side by side. They scroll horizontally with the frets. Both ends have vertical guides extending
through the neck behind the notes. Selection strengthens those guides. A marker
toggles on with a click, Enter, or Space, and toggles off when activated again. Pressed
state and keyboard focus survive the fretboard update.
An inline caption names the selected pattern, fret span, lowest note and degree.
The full toggle instructions remain accessible to screen readers.
Six-string guitars with standard tuning intervals (including uniform
transpositions) use verified five-position CAGED templates for major and natural
minor scales. Major position numbers follow E, D, C, A, G shape order. Minor
positions follow Em, Dm, Cm, Am, Gm. They are not scale-degree or mode numbers.
Templates preserve the exact extension notes shown by the reference diagrams.
C major Position 1, for example, has 17 points on frets 7–10, including high-E
fret 8 and no fret 12.

Major/minor pentatonic scales retain five two-notes-per-string shapes, including
supported seven-string extensions. Six-string blues uses five reference-checked
boxes for each blues scale, preserving the source's edge passing tones.
Seven-string blues adds intervening blue notes to generated pentatonic routes.
The remaining diatonic modes, harmonic and melodic minor with
their modes, and whole tone use generated three-notes-per-string routes. Seven-string
major/minor also use that system. Both
diminished scales use four notes per string. Symmetric scales have repeated
interval geometry across different starting degrees. Two numbered positions
can therefore have the same shape. Three- and four-note routes
can shift along the neck and span more frets than compact CAGED positions.
Other collections and unsupported tuning intervals retain the explicit note-map
fallback. Every fingering fits the configured instrument neck.

Bass patterns are generated compact root-to-octave routes, each beginning on an
available starting string. Their exact points follow the selected scale and sounding tuning.
The model avoids presenting a clipped or unreachable route as a complete pattern.

The homepage favors complete first-octave placements when available. The remaining
patterns use complete placements elsewhere on the configured neck. The printable
chart also covers the full neck.

Notes outside a selected pattern's point set turn gray, including notes at frets
that other strings use inside the pattern. Marker geometry and fret descriptions
follow handedness, while pattern identities stay musically stable. With all markers
cleared, the board shows the scale across the neck. The diagram's dimensions
depend on fret and string counts. Without a selection, narrow screens start at
the nut on the left for a right-handed setup or the right for a left-handed setup.
Selecting a bracket or restoring a pattern centers the fingering in the space
beside the pinned string names. Clearing it preserves the horizontal position.

Pattern IDs for CAGED, two-, three-, and four-notes-per-string systems, blues,
and bass routes survive device preferences and shared links. Old numeric-range
and region links clear the fingering selection. A 3NPS ID only restores for a scale/setup that uses
that system.

The root legend, Notes/Degrees switch and Show other notes checkbox sit
inside the diagram beneath the neck. Note feedback appears there after
inspection. The board has one note tab stop, with arrow keys moving along
strings and frets in the displayed orientation. The browser address updates
when a setting changes so a player can copy the current practice link.

The page groups these controls by their musical task and stacks the groups on
phones. The rationale and research sources are recorded in [design.md](design.md).
Assistive-technology compatibility still needs broader validation.

### Interactive staff

The staff collects every position in the available patterns, groups them
by sounding MIDI pitch and sorts the pitches from low to high. With no
patterns it shows a playable octave where possible. Inspecting a fret can
temporarily add a pitch.

The active pattern supplies a set of MIDI pitches to highlight. Notes in
that set take their fretboard colors. The others fade, keeping the range,
sequence and keyboard order intact. Matching the exact MIDI pitch keeps
different octaves of the same note separate. The fretboard’s **Notes** or
**Degrees** setting also controls the staff labels.

The [staff controller](../src/staff-controller.mjs) remembers the chosen
string and fret for each pitch and prefers a position in the active pattern
when choosing among alternatives. A single tab stop enters the score. The
[viewport](../src/staff-viewport.mjs) measures each note column against the
pinned clef. Paging keeps one note in common when possible.

### Individual note playback

The string model uses Karplus–Strong synthesis, an averaging loop, a fractional
delay correction, damping, and body coloration. A shaped harmonic pluck supplies
a stable fundamental, with filtered pick noise for attack texture and separate
guitar/bass harmonic balance and decay settings. The fractional correction avoids
rounding every note's delay to an integer number of samples.

An LRU cache holds up to 48 generated mono buffers. Plucked notes play through
a gain stage and compressor. Activating another note or changing the setup or
pattern fades the current pluck. A version token cancels pending audio starts
and prevents an older pluck from clearing the current note's highlight when it
ends.

The formula buttons in the fretboard header also control playback. Activating a
tone highlights matching pitches in the same octave across the neck and shows
the selected interval, string and fret.

Individual notes can play before the backing instruments load. The tests
measure pitch and envelope properties. Listening tests are still needed to
assess how natural the instruments sound. See [audio references](references.md#audio-synthesis).

### Backing band and chord chart

The [inline player](../src/backing-player.mjs) sits between the fretboard and
the staff. The selected root, scale and style determine the
[progression](../src/backing-chart.mjs). Its bars supply both the visible
chord symbols and the [instrumental parts](../src/backing-grooves.mjs).
The [mixer](../src/backing-mix.mjs) stores separate settings for guitar and bass.
Each slider attenuates a part from its original level. The bass part starts
at zero for bass players. The chord slider covers the keyboards, acoustic
and electric guitars. The [modal palettes](../src/backing-modes.mjs)
pair scale positions with specific chord qualities and a form for each style.
Arpeggios and custom formulas without a progression use a single harmony.
See [Playing with the backing band](backing-tracks.md).

The [style suggestions](../src/backing-styles.mjs) set the initial style
from the selected scale, arpeggio or custom intervals. The menu keeps all
seven styles in alphabetical order and shows them together when the
viewport allows. Changing scales preserves the active style. The scale
selector stars recommendations for that style and groups them under
**Best for…** in the family menu. Browsing the group leaves the active
scale intact.

Each style offers three grooves. [Starting settings](backing-research.md)
depend on the active scale when the style is first chosen. The player saves
the harmony, progression, groove and intensity for each style, plus a tempo for each
groove, in `tukany.band.v1`. A bare visit restores those preferences. Shared
setups use the values in the link and defaults for omitted musical choices.
Changing groove, tempo or intensity preserves the current playback position. The arranger
uses the groove to place accents and the intensity to vary playing dynamics
and note density. The volume control adjusts the master gain.

The [backing controls](../src/backing-controls.mjs) group **Style**, **Tempo**
and **Volume** in one row. On a normal start or a regular song link, three
draggable radio groups follow in consecutive rows for **Groove**, **Intensity**
and **Progression**. Fixed-chord studies omit **Progression**. Tempo and volume use
native range inputs with clickable marks. Pointer adjustments snap to nearby
marks. Keyboard changes retain single-unit precision. Both sliders share the
instrument editor’s [popover placement and keyboard handling](../src/dropdown.mjs).

The [phrase arranger](../src/backing-phrases.mjs) groups two laps of a
four-bar chart into one eight-bar section. Longer charts keep their full
eight or twelve bars. The verse, chorus and their reprises share a two-bar
turnaround at the end of each section. The [drums](../src/backing-percussion.mjs)
and [guitar riffs](../src/backing-riffs.mjs) follow those boundaries. Chord
inversions minimize voice movement around the whole chart, including the
last-to-first transition. The bass chooses a route to the next root using
the current chord tones. Walking and Bebop can use a final pickup from
the selected scale within two semitones of the next root. The chart lists
those candidates separately so the sample bank can prepare them without
changing the chord labels or root cues.

The segmented progress bar follows the audible beat through the verse,
build, turnaround, chorus and final turnaround. One cycle spans four passes
of a four-bar chart or two passes of an eight- or twelve-bar chart. The
chart wraps on each pass. The progress bar starts over when the band
returns to the verse with a variation. Each section button maps its first
bar to a chart position and pass within the current variation. This lets
the two turnarounds share the same chords and start on different passes.

Opening a supported `jam=one`, `jam=two` or `jam=dominant` link or resuming
one of those saved jams enables an extra **Harmony** switch under **Intensity**
for the session. It stays available after choosing **Song**. Fixed-chord
studies hide the switch. The planner chooses the scale degrees for four-bar
tonic and two-chord jams before calculating voicings
and bass pickups. **Dominant blues** borrows major thirds only for the
named minor pentatonic and minor blues scales in Blues.
The **Progression** switch offers three charts for **Song** and **Dominant blues**.
Each style remembers its selected position. Choosing a chart during playback
prepares the opening sounds while the current chart continues. A later
selection cancels an earlier one until its first beat is scheduled. The
[transport](../src/backing-transport.mjs) switches on a downbeat, keeping
the same audio clock and effects. The displayed chart and chord root follow
the audible beat. The fretboard matches each octave by pitch class.
The chart checks the root against the selected scale before drawing any
highlights. A root outside that scale gets a dashed outline, even when
**Show other notes** is on. A note missing only from the current fingering
keeps a solid outline. [Temporary fret markers](../src/board.mjs) identify
missing roots without changing the playable scale or keyboard order.
Backing playback leaves the interactive staff unchanged.

| Style          | Bass     | Chord instruments                               | Drum kit    |
| -------------- | -------- | ----------------------------------------------- | ----------- |
| Blues          | Electric | Grand piano and clean electric guitar           | Virtuosity  |
| Jazz swing     | Upright  | Grand piano                                     | Virtuosity  |
| Bossa nova     | Upright  | Acoustic archtop guitar                         | Virtuosity  |
| Funk and soul  | Electric | Rhodes electric piano and clean electric guitar | Virtuosity  |
| Rock and metal | Electric | Amplified electric guitar and optional Rhodes   | MuldjordKit |

Hovering over **Play**, pressing a playback control or focusing one starts
preparing the selected chart. It can request up to 24 opening files at once. If the browser
blocks storage or reports that Data Saver is on, this preparation waits for
**Play**. The [sample cache](../src/backing-cache.mjs) stores the original
WAV bytes in IndexedDB across visits. A progress indicator tracks the opening
sounds while the player waits for playback.

**Offline practice** in the footer offers a separate download of all backing
sounds. Two workers fetch the missing recordings at low priority. A browser
lock coordinates concurrent downloads where supported. The sample cache
verifies the stored files before reporting completion. Canceling retains
saved recordings for the next attempt. A player who has already used one
chart can replay it offline if its required recordings are still stored.

The [band](../src/backing-band.mjs) uses an offline audio context to decode
the opening sounds silently, including on return visits. A new selection
redirects this work. **Play** opens the live audio context, reuses prepared
buffers and finishes any missing sounds. Guitar cabinet impulse responses
must match the device sample rate, so the band decodes those two files in
the live context. The opening bank includes the first two bars and a
performance for each required pitch and drum articulation. During
playback it decodes the remaining variations. Until an alternate take is
ready, the band can use a matching pitch already in memory. Decoded buffers
stay in memory for the page session. A rock or metal chart made entirely of
power chords skips the electric piano. For more complex chords, the piano
can supply notes outside the guitar voicing.

- The [drum sampler](../src/backing-drums.mjs) chooses stereo recordings by
  strike strength and alternates takes. The rock and metal kit alternates
  left and right kick drums.
- The [pitched sampler](../src/backing-sampler.mjs) transposes nearby
  recordings to the chart pitches. Electric bass parts use soft, regular,
  strong and staccato plucks, with separate releases for held notes.
  Upright bass uses two plucks at each of three strengths. The Rhodes uses
  up to four strike strengths. Clean guitar answers use short amplified notes.
- The [grand piano](../src/backing-grand.mjs) selects one of three stereo
  strikes. The [archtop guitar](../src/backing-archtop.mjs) alternates takes
  at two pick strengths. Both instruments were recorded every minor third.
- The [rock and metal guitar](../src/backing-guitar.mjs) selects recordings
  by string, pitch and articulation. Each player has a consistent stereo
  position. Repeated strokes alternate frets and use recorded palm mutes.
  Connected strums ring up to the next pick. Each side passes through two
  oversampled drive stages and a measured speaker cabinet impulse response.

A small spectrum display reads the master output while the band plays.
It stays still when the listener prefers reduced motion.
The [transport](../src/backing-transport.mjs)
checks for upcoming beats every 25 ms. It schedules each beat within the next
140 ms against the Web Audio clock. That short window allows tempo adjustments
while the band plays. The chart uses the audio output timestamp when available
to account for the delay between scheduling a beat and hearing it.

The 455 WAV files in [`public/sounds`](../public/sounds) total 56,772,316
bytes. A thousand complete downloads from empty caches would transfer about
56.77 GB of audio before HTTP overhead and other site traffic. Account for
partial downloads, cache reuse and eviction when estimating bandwidth.
See [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

The build excludes the archived video catalog. The command
`npm run check:backing-tracks` checks those video links over the network.
For the current player, see the [test guide](testing.md).

### PDF layout and cancellation

The browser loads the renderer, pdf-lib and fontkit on demand. The
[CLI](../scripts/generate.mjs) reads the same fonts and vector artwork
from disk. Both call [`createAtlas`](../src/pdf.mjs). The
[page planner](../src/guide-layout.mjs) also powers the browser’s
[`exportPreview`](../src/workspace.mjs) page counts.

| Download            | Generator options                    | Selection                                                                                       |
| ------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Practice chart      | `scope: 'selected'`                  | One page with the selected scale or formula, root, valid fingering and outside-note preference  |
| Transposition guide | `scope: 'selected'`, `allKeys: true` | One chart for each of the 12 roots using the same scale or formula                              |
| Scale family        | `scope: 'family'`                    | Every built-in entry from the selected family on the same root. Custom formulas have no family. |
| Full catalog        | `scope: 'catalog'`                   | Every built-in entry on the selected root                                                       |

Books include linked contents, an illustrated reading guide and bookmarks.
The catalog adds an alphabetical index and groups bookmarks by family.
Single-root books preserve the root spelling across charts. Each book clears
pattern focus and hides pitches outside the scale. Each chart links to its
own playable setup using the same encoder as the explorer.

The [printed passage](../src/practice-exercise.mjs) starts at the root in
the selected pattern or the first available pattern. A starting cue gives
the string and fret. If no supported pattern fits, the planner looks for an
octave on one string, falling back to the first root on each string.
TAB numbers line up with the written
notes in playing order for either hand. For these exercises the staff keeps
repeated pitches so each tab position has a matching note.

Each export has a native landscape page box for the selected paper size. A4 is
the default. The browser remembers the paper preference separately from practice
links. It captures the selected setup, paper size, and export scope before awaiting
libraries or rendering. Progress and cancellation operate on that export, so a
later state change cannot silently rename a PDF generated from an earlier state.
Canceling immediately releases the controls, even if an export library is still
loading. The controller checks the current request before updating progress or
resetting the controls.
Larger guides still require more browser memory and time.

### Localized guide text and fonts

[Guide copy](../src/pdf-copy.mjs) supplies the instructions and navigation
labels for every edition. The web and PDF renderers share the same localized
catalog, note counts and fret positions. Japanese and Chinese instructions
can break between characters. Numbers, accidentals and note names stay together.

Japanese, Simplified Chinese and Korean each have a regional font subset.
The browser uses a WOFF2 face for those scripts. The PDF generator loads
regular and bold TrueType faces for the selected language and embeds them
directly. Subsetting these files a second time in fontkit can leave characters
invisible in PDF readers. The other languages use DejaVu Sans and Literata.

The static build uses the checked-in font files. To regenerate them after
changing translations, install the [Python dependencies](../scripts/requirements.txt).
Save the variable TrueType files from [Noto Sans JP](https://github.com/google/fonts/tree/main/ofl/notosansjp),
[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) and
[Noto Sans KR](https://github.com/google/fonts/tree/main/ofl/notosanskr) in
`work/fonts/` with their original names, such as `NotoSansJP[wght].ttf`.
Run `python scripts/subset-fonts.py work/fonts` and `npm test`. Check the
[printed pages](testing.md#printable-charts-and-guides) in a PDF reader.

### Cache-consistent releases

The build versions the scripts, stylesheets, icon font and relative module
imports together. Each WAV file gets its own revision, so an update to the
interface or another sound leaves its cached copy reusable. Local assets use
relative paths for project hosting. CI verifies the published
references and runs the tests and build before deployment.

### Installation and offline practice

The [web app manifest](../public/site.webmanifest) identifies the app, its
icons and the standalone launch URL. The [offline controller](../src/offline.mjs)
offers installation when the browser provides a prompt. Other browsers can
offer installation in their own menus. The explorer works in a regular tab
without installation. See [MDN’s installation guide](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable).

On the first online visit, the explorer registers a
[service worker](../scripts/service-worker.js) at the deployment root.
[Registration](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register)
requires HTTPS or a local development origin such as `127.0.0.1`.
Each build supplies an explicit list of the 33 localized HTML pages, modules,
styles and graphics to save. The worker verifies that each page references
the expected stylesheet revision before activating. The footer checks that the
current module is cached and prompts players to close their tabs if a new worker
is waiting for the old one to retire. Activation cleans up older app caches under
the same scope. See [the service worker lifecycle](https://web.dev/articles/service-worker-lifecycle).

The worker requests fresh HTML on navigation and falls back to a saved
page when disconnected. A single page per language route can open many
practice queries. The browser retains the full URL for the app to interpret.
Versioned assets come from Cache Storage. The worker saves the PDF tools and
print fonts on first use, so an online export after offline setup allows
further exports with the same fonts on that release without a connection. Backing samples stay
in IndexedDB. Browser storage limits, eviction or clearing site data can
require an online visit and another download.

## Licensing boundaries

Code uses MPL 2.0. Original educational content uses CC BY 4.0. The bass,
clean and acoustic guitars, FreePats bridge pickup, cabinet responses and
Virtuosity Drums use CC0. Guitar-TECHS, MuldjordKit and the Rhodes samples
use CC BY 4.0. The grand piano uses CC BY 3.0.
[Sample credits](../THIRD-PARTY-NOTICES.md#backing-track-samples) identify
the sources, edits and attribution for shared recordings.

## Extending the system

For a new tuning, provide exact sounding pitches including octaves. For a scale,
provide intervals, degrees, names in [each supported language](../src/locales.mjs)
and aliases. Add entries to `catalog.mjs`, run the tests and check the web and PDF
layouts. Existing shared links depend on stable IDs, so prefer adding aliases
over renaming identifiers.

A new instrument/string count requires validation, controls, audio-range, and
both renderer checks. It should not be implemented solely by adding an option to
a dropdown. See [Contributing](../CONTRIBUTING.md) and the [roadmap](roadmap.md).
