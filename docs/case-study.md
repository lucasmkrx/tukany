# From fretboard PDFs to Tukany

[Live app](https://tukany.com/) · [Screenshots](assets/README.md) · [Architecture](architecture.md) · [Validation](testing.md)

## The problem

A player can learn songs from TAB for years without knowing how the notes on the
neck relate to scales or chords. A static diagram helps until the player changes
tuning, switches instruments, or needs a left-handed version. How can a player
find a useful starting point in a large catalog before learning all the theory
terms?

Tukany began as guitar and bass learning PDFs. The brief expanded to multiple
tunings, orientations, string counts, and languages. Maintaining a separate
hand-edited drawing for every combination would make corrections difficult to
keep consistent.

## Product constraints

- Support guitar and bass, including extended string counts and altered tunings.
- Keep both handedness options and all supported languages equally usable.
- Preserve the light fretboard design and pitch colors in printable output.
- Serve the tool directly from a public GitHub repository with no application server.
- Keep detailed theory available while making root and scale easy to choose.

## How the solution developed

The tool calculates each note as `open-string MIDI pitch + fret`. The web
drawing and PDF generator use that calculation with the same scales and
tunings listed in the reference tables. A new tuning changes the sounding
notes and the fingerings that fit on the neck.

The initial interface collected setup, scale browsing, display settings, and PDF
export in one sidebar. The homepage now places the scale catalog above the board.
Each formula button pairs a scale degree with its playable note. The fretboard
header opens an instrument settings dropdown, and compact display controls sit inside the diagram.
The full neck scrolls from its nut on smaller screens. Players can select a pattern
bracket to highlight that fingering on the neck and color its pitches on
the staff. The other pitches stay in place for comparison.
Browsing retains the current musical selection until the player chooses a result.

### From a question to a playable example

Someone looking for the notes of a [minor pentatonic scale](https://tukany.com/scale-chart/#minor-pentatonic)
can read the formula immediately. Choosing A and following the guitar link opens
[A minor pentatonic](https://tukany.com/?key=A&scale=minor-pentatonic#fretboard).
The tuning chart offers a second route for players who start with an instrument
setup such as [six-string Drop D](https://tukany.com/tuning-chart/#guitar-drop-d).
The build publishes both tables and short practice answers in [11 languages](discovery.md#language-editions).
The [discovery guide](discovery.md) explains how the public pages link to
individual setups.

### From the screen to the music stand

Players can print a single chart with the selected fingering or take the same
scale through all 12 keys. To compare the sounds of C major and C Dorian, they
can keep C fixed and choose **Major & modes**. The full catalog keeps the same
root and adds family bookmarks and an alphabetical index.

Each option supports A4 and US Letter. A [sample chart](assets/pdf-reference.png)
shows the full neck, compact positions and a practice cue that starts at C on
the sixth string. Each chart links back to its interactive setup. The browser
builds the PDF when requested, so a teacher can share a reusable practice link
while each student chooses a paper size and orientation for the fretboard.

### Hearing the changes

Individual notes use a procedural plucked-string model with different guitar and bass
settings. The [backing band](backing-tracks.md) arranges individual instrument
sounds in the browser. Its chord chart highlights each bar and beat so players
can anticipate a change while improvising. Switching to bass leaves the bass line
open for the player.

## Challenges and decisions

| Challenge                                | Implementation                                                            | Tradeoff                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Altered and extended-range tunings       | Store sounding pitches including octaves, then derive each fret           | Custom input must include octave numbers and ascending pitches   |
| Left-handed diagrams                     | Mirror horizontal geometry while retaining text and string order          | Requires geometry checks beyond checking note names              |
| Pitch names versus scale degrees         | Spell notes by degree and preserve the tonic written in a practice link   | Explicit enharmonic tonic choices add state-validation cases     |
| Web and print consistency                | Share the music model and keep separate rendering geometry                | The two drawing systems still need their own layout checks       |
| Reproducible links and remembered setups | Validate URL state and let explicit fields override local preferences     | Persistent state has more edge cases than a fresh-page-only tool |
| Accurate synthesized pitch               | Use fractional delay instead of rounding the string loop to whole samples | More DSP complexity than a basic oscillator                      |
| Reliable static releases                 | Version stylesheet and the entire module graph together                   | Formatting changes also produce a new content revision           |

The [architecture document](architecture.md) explains these choices in more detail.

## Evidence and remaining work

The automated pitch-model loop checks
35,376 tuning/scale/root combinations, while targeted tests cover geometry,
state restoration, actual bass octaves, PDF links, and generated audio pitch.
The permanent Playwright suite covers patterns, keyboard navigation, mobile
layouts, saved settings, key spelling, audio controls, and PDF cancellation/download
across Chromium, Firefox, and WebKit. Visual reviews inspect full pages and PDFs.

Validation to date focuses on musical correctness, implemented behavior, and
browser flows. Structured usability sessions with the intended players,
broader physical-device testing, and reproducible performance
measurements remain on the [roadmap](roadmap.md).

## Development process

Lucas Marques defined the product requirements and iterated on tuning choices,
handedness, language, visual design, and the learning workflow. OpenAI Codex
assisted with implementation, refactoring, tests, documentation, and browser
verification. The repository records the resulting behavior, implementation decisions, and
reproducible checks.

The project is maintained as a personal open-source tool.
