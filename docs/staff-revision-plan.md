# Tukany staff revision plan

> The baseline below describes revision `b22af9a`. The revised explorer
> includes [Overview and Exercise](../README.md#read-and-hear-the-notes),
> [optional TAB](assets/staff-exercise.png) and a [compact phone layout](assets/staff-mobile.png).
> See the [release checks](testing.md#staff-and-tab) for the implemented controls.
> The player study remains a proposal.

**Recommendation** — Keep the current pitch overview as the default. First make
it easy to find a note, see where to play it and keep it in view on a phone.
Then offer an **Exercise** view that follows the fingering in the one-page
practice chart. Both views should use the existing notation and audio engines.

The first release should pass one simple test. A player taps string 6, fret 8
on a standard guitar in C major. The staff shows **Written C4 · Sounds C3 ·
Root (1) · String 6 · Fret 8**. The player can look away, come back, find the
same note and play it again without losing that position.

| Milestone                                                        | What ships                                                                                                         | Decision to check                                                            |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [First release](#1-make-every-selection-understandable)          | Persistent selection, local note details, contrast and [mobile navigation](#2-protect-the-reading-space-on-phones) | Can players return to the same fret and read the staff while the band plays? |
| [Second release](#3-connect-the-staff-to-the-practice-chart)     | Optional exercise using the printed chart's positions                                                              | Do players start on the correct string as well as the correct pitch?         |
| [Reading trials](#4-refine-the-engraving-and-test-learning-aids) | Test optional labels and TAB before choosing defaults                                                              | Can players still read an unfamiliar passage after hiding the aids?          |

## Baseline observations

### The same pitch can point to two places

Open [C major on guitar](https://tukany.com/?key=C#fretboard). Select string 6,
fret 8, then select the corresponding C4 on the staff. I reproduced the
readout switching to string 5, fret 3. Both sound C3. The staff looks up the
first eligible fret for that pitch, even when the player just chose a different
one. [Selection logic](../src/app.mjs#L812)

The staff also changes what it represents without a visible explanation.

| Standard six-string guitar in C major                                         | Written range | Notes | What the player sees                                                     |
| ----------------------------------------------------------------------------- | ------------- | ----: | ------------------------------------------------------------------------ |
| [Overview](https://tukany.com/?key=C#instrument-staff)                        | E3–F6         |    23 | Each distinct pitch across the available fingerings                      |
| [Pattern 1](https://tukany.com/?key=C&pattern=caged-major-1#instrument-staff) | B3–D6         |    17 | The full shape, including notes below and above the exercise             |
| [One-page practice chart](https://tukany.com/?key=C#pdf-export)               | C4–C5         |     8 | A passage from the first root of Pattern 1, starting on string 6, fret 8 |

These are useful, intentional differences. On standard four-string bass the
opposite happens. Both C major routes have the **same eight pitches**, yet one
starts on string 4, fret 8 and the other on string 3, fret 3. An accurate
practice view must match the position as well as the pitch.

### The smallest screen can show just one playable note

![Earlier staff at 320 CSS pixels. A seven-sharp signature and a dashed F-sharp chord cue leave one complete note target at the right.](assets/staff-mobile-baseline.png)

In Chromium at **320 CSS px**, open [C♯ major pentatonic](https://tukany.com/?key=C%23&scale=major-pentatonic#instrument-staff),
select bar 2 of Blues, then press Play. The staff viewport is 258 px wide.
The pinned clef and seven sharps use 157.5 px. Space reserved for the backing
cue increases that to 216 px, leaving **42 px** for 16 notes. The dashed F♯
is a non-interactive chord cue. Only the note to its right has a fully visible
target. [Score construction](../src/staff.mjs#L273) · [Backing cue](../src/app.mjs#L248)

Even with no key signature, the 871.5 px C major overview fits seven of its
23 note targets at 390 px. The fretboard has a scroll hint. The staff has
only the scrollbar. The backing player and other content separate the bottom
of the board from the top of the notation by 519 px in this example.
Moving the staff above the band would disrupt the existing
[phone layout for playing along](../tests/e2e/backing-tracks.spec.mjs#L488).
Keep the order for the first release and put the selected note's details
beside the staff.

### The selection outlasts its visual cue

The written range becomes a single pitch when a note is selected. Once the
pluck ring fades and keyboard focus moves away, the staff has no dedicated
visual marker for the selected note. A held chord root and a pluck also share
the same oval. An inspected pitch added to the overview can look like a
member of the scale. [State handling](../src/app.mjs#L271) ·
[Staff styling](../public/styles.css#L1570) · [Fade behavior](../public/styles.css#L2862)

In a selected pattern, the D and E notehead fills have contrast ratios of
about **2.49∶1** and **1.45∶1** against the light paper. The current
[browser checks](../tests/e2e/staff.spec.mjs#L64) measure letter contrast and
expect natural notes to have no outline. The boundary of the note deserves
its own test. This measurement alone does not establish a WCAG failure.

### How often the differences occur in the catalog

| Model check at default fret counts, with no pattern selected                          | Setups out of 35,376 |
| ------------------------------------------------------------------------------------- | -------------------: |
| Overview wider than the 328 px staff viewport measured on a 390 px phone              |       29,074 (82.2%) |
| Overview and one-page chart have different pitch sequences                            |       14,944 (42.2%) |
| Selecting the first printed pitch in the overview chooses a different string and fret |       16,320 (46.1%) |
| At least one formula button plays a pitch outside the initial overview                |           414 (1.2%) |

These counts overlap. Each setup receives equal weight. Measuring player
behavior and error rates would require usability sessions.

<details>
<summary>How to reproduce the baseline</summary>

The local audit used the source in revision `b22af9a`. For every combination of
44 tuning presets, 67 catalog entries and 12 numeric roots, set the preset's
instrument, string count and tuning ID. Use automatic spelling, 21 guitar
frets or 20 bass frets, and the default scale-only board.

1. Build [boardModel](../src/music.mjs#L262) and [practicePatterns](../src/patterns.mjs#L411).
   Pass the full pattern list to [practiceStaffPoints](../src/staff.mjs#L64)
   and compare `staffLayout.width × 1.5` with 328. Exclude the backing cue.
2. Reproduce [the PDF passage](../src/pdf.mjs#L1510) using the first pattern's
   first root through 12 semitones above it, inclusive. With no pattern, use
   [singleStringPractice](../src/guide-layout.mjs#L173). Compare the ordered
   MIDI arrays, retaining repeated TAB pitches.
3. Find the first board point matching the passage's first sounding MIDI,
   as a fresh overview selection would. Compare its string and fret with the
   printed start. Check [formulaPlaybackPitches](../src/music.mjs#L305)
   against the distinct overview MIDI values.

The sweep compared model outputs. It did not render 35,376 PDF files.
Browser measurements used the local build at 1× pixel density, counting full
target rectangles between the pinned column's right edge and the viewport edge.

</details>

## What the research changes

| Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                       | Decision for Tukany                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Berklee's guitar reading lesson](https://www.berklee.edu/news/reading-skills-guitarists-nemesis) separates recognizing a pitch from deciding where to play it. [Soundslice](https://www.soundslice.com/help/en/player/advanced/21/visual-fretboard/) shows the active string, fret and pitch together.                                                                                                                                        | Remember the player's location. Show alternatives on demand and distinguish the chosen position from other places that sound the same.                         |
| [LilyPond's fretted string reference](https://lilypond.org/doc/v2.27/Documentation/notation/common-notation-for-fretted-strings) explains octave transposition and string-specific TAB. [MuseScore's linked staves](https://handbook.musescore.org/idiomatic-notation/guitar/creating-a-tablature-staff) illustrate keeping two representations in sync.                                                                                       | Keep treble for guitar and bass clef for bass. State that both sound one octave lower. Generate notation and any TAB from one ordered list of positions.       |
| [Soundslice's pitch names](https://www.soundslice.com/help/en/player/advanced/226/showing-pitch-names/) are optional. Its [fit-to-screen notation](https://www.soundslice.com/help/en/player/basic/101/resizing-notation/) can change layout with available space.                                                                                                                                                                             | Test a removable row of full note names or degrees. Adapt the space taken by fixed elements before reducing note size.                                         |
| [SMuFL registration](https://smufl.formats.music/latest/specification/scoring-metrics-glyph-registration.html) specifies where symbols sit relative to a staff position.                                                                                                                                                                                                                                                                       | Preserve the existing Bravura clefs. Use common placement rules for accidentals, stem attachments and ledger lines in SVG and print.                           |
| [WAI toolbar guidance](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/), WCAG guidance on [targets](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), [visible focus](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) and [graphical contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html) | Retain one keyboard entry point. Use shape and text alongside color. Check the actual clickable area, the visible boundary and the focused note independently. |

The product references are design precedents. The proposed controls and
success thresholds below still need testing with guitarists and bassists.

## Build in four steps

### 1. Make every selection understandable

**First release, highest priority.** Update [the staff panel](../public/index.html#L637),
[controller](../src/app.mjs#L242), [SVG](../src/staff.mjs) and [styles](../public/styles.css#L1570).

- Keep the clef heading and written range visible. Show the context beside
  them, for example **All patterns**, **Pattern 1**, **One octave** or
  **Available notes** for a restricted tuning. An overview can begin below
  the tonic. Mark the tonic with a small shape in the label row and identify
  it in text. Use the chord root for arpeggios.
- Reserve a short line under the music. Before selection, show **Select a note
  to hear it. Guitar sounds one octave lower than written.** After selection,
  show the written and sounding names, degree and exact string/fret together.
  Wrap the readout on phones. Keep the board's own readout available.
- A fret click always keeps that exact coordinate. When returning to the same
  pitch from the staff or formula, retain the last compatible position. Otherwise
  prefer a point in the selected pattern, then the current deterministic
  fallback. Offer **Other positions** only when useful. Choosing one changes
  the active fret without changing octave, pattern or tuning.
- Keep the chosen coordinate separate from the sounding pitch and the band's
  chord root. Revalidate it when the setup changes. Preserve it across theme
  changes and mirroring. Use the same note details for the visible readout
  and accessible description. Put each new label in [the six language editions](../src/i18n.mjs),
  including the separate French, German and Italian files.
- Use a persistent underline in the selected column, a separate keyboard focus
  outline and a brief pluck indicator. Keep the band's solid or dashed root
  oval and its text label. A pluck on a held root must still be perceptible.
  In reduced motion, show the states without animation.
- Label temporary notes **Outside scale**, **Outside pattern** or **Outside
  exercise** as appropriate. Keep them out of the base range and note count.
  Remove them on the next compatible selection when focus can be retained.
  Preserve natural signs and restore the following accidental when needed.

**Done when** the string 6, fret 8 round trip works by pointer and keyboard,
the selected pitch remains visible after audio ends and focus leaves, and a
temporary F♮ in G major cannot be mistaken for the following F♯.

### 2. Protect the reading space on phones

**First release, highest priority.** Use the measured container width and
actual glyph bounds. A device breakpoint alone misses long signatures.

1. Preserve the pinned clef and full signature where they fit. Move the
   non-interactive backing cue to its own labeled space above the score when
   it would crowd the notes. Reserve that space for the progression so a
   chord change never moves a touch target.
2. If the signature still leaves too little room, keep a compact clef pinned,
   let the full signature scroll with the opening notes and retain a visible
   signature summary, such as **7 sharps**, expandable to the spelled list.
   Keep the full list in the accessible description. Verify this compromise
   with readers of standard notation.
3. Offer **Earlier notes** and **Later notes** only when there is overflow,
   alongside native horizontal scrolling. Show the visible interval, such as
   **1–7 of 23**. Advance by complete columns with one column of overlap.
   A deliberate pan or keyboard inspection takes precedence over following
   the band. Never scroll the whole page on a chord change.
4. Recheck visibility on resize, zoom, orientation, pattern and cue changes.
   Keep the entire focused note, its accidental and focus outline clear of
   the pinned area. Keep notation left to right for either hand.

**Done when** the 320 px C♯ example shows at least three complete note targets
at rest and during playback, and the last note is reachable without dragging.
Keep the current 33 × 36 CSS px note targets or larger, aim for 44 × 44 on
coarse pointers where space permits, and avoid overlaps. These are product
targets. WCAG 2.2 AA specifies 24 × 24 CSS px with exceptions.

### 3. Connect the staff to the practice chart

**Second release.** Add one compact **Overview / Exercise** switch. Keep
Overview as the default for existing links. Exercise is a local view of the
current setup. Switching views leaves the fretboard selection, URL, backing
transport and export settings intact.

- Extract the passage choice from [the PDF renderer](../src/pdf.mjs#L1510)
  into a pure function shared by the web and PDF. Keep PDF libraries lazy.
  Return the exercise type, pattern, start and ordered steps. Each step needs
  its own identity, sounding MIDI, string, fret and degree. Derive written
  names from the existing spelling rules.
- Prefer the selected pattern, otherwise the first available one. Name that
  pattern explicitly. With no pattern, follow the single-string octave or the
  roots-on-each-string fallback. Keep repeated pitches as distinct actions.
  Use the printed position for each step. An exploratory fret choice outside
  that path must leave the exercise intact.
- Keep Overview's distinct pitches. Returning to it restores its prior
  selection and scroll position when still valid. Suppress redundant controls
  only if the pitches, positions and instructional cues truly coincide.
- Preserve the snapshot taken at download time. The single practice chart
  honors the chosen pattern. Books keep their current independent pattern
  rules. Previewing an exercise must never alter the exported setup.

**Done when** the exercise and practice chart agree step by step on written
pitch, sounding pitch, string, fret and order for both hands. Compare
implementations with independently specified fixtures as well as each other.

### 4. Refine the engraving and test learning aids

**Include essential contrast fixes in step 1.** Give pale noteheads a thin
contrasting edge. Avoid lowering the opacity of an entire playable note,
including its accidental. Check meaningful boundaries at 3∶1 against adjacent
colors and [normal-size labels at 4.5∶1](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
Check both themes and forced colors.

Use shared staff-space measurements for glyph placement in
[SVG](../src/staff.mjs#L79) and [print](../src/pdf.mjs#L1322), while allowing
different spacing for page and screen. Check ledger lines, double accidentals,
clef seams, high frets and simultaneous selection and chord marks at actual size.

Try full spellings such as **F♯** or **B♭** beneath the notes in place of
small letters inside colored heads. Let the existing Notes/Degrees preference
guide the labels when enabled. Compare with plain notation. Pilot optional
aligned TAB only in Exercise, where each position is known. Defer automatic
scale playback, looping, scoring and a new rendering library until a player
task justifies them.

## Release checks

The baseline passed 15 staff and key tests, 20 guide layout and PDF tests,
18 staff browser cases and 18 focused backing browser cases across Chromium,
Firefox and WebKit. These checks cover the current behavior. Update assertions
that deliberately expect the range to disappear or natural heads to lack an
outline. Keep checks for correct pitch, independent sound decay and key spelling.

| Case                                                                                    | Acceptance check                                                                                                                                      |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Standard guitar and bass in C major                                                     | Reproduce the positions above. Switching bass routes must change the start even when every pitch stays the same.                                      |
| D harmonic minor, Drop D guitar                                                         | B♭ in the signature, raised C♯ inline, single-string exercise from open string 6 to fret 12.                                                          |
| A minor blues, Pattern 3                                                                | The A4–A5 passage lacks E♭5 in this shape. Keep the available notes and mark formula notes outside the shape.                                         |
| B major, 20 frets, custom tuning `C2 C#2 D2 C3 C#3 D3`                                  | Six root steps, frets 11, 10, 9, 11, 10, 9 on strings 6 through 1. Keep three written B3s and three B4s aligned to TAB.                               |
| C♯ and G♭ major, diminished seventh, custom formulas, 7-string guitar and 6-string bass | Check B♯ and C♭ across octave boundaries, double flats, ledger lines and translated labels. Reconstruct pitches from the visible signs in both clefs. |
| Band playing, stopped or changing chords                                                | Pluck and band states clear independently. No extra cue becomes a button. Focus, manual scrolling and selected position survive bar changes.          |

Run [the existing suites](testing.md) plus these cases. Cover 320, 390, 720,
860 and 1280 px, 200% zoom, both themes, both hands, all six languages and
reduced motion. Verify one Tab stop into the notes, arrows and Home/End for
silent inspection, Enter/Space or tap for one pluck, and Tab to exit.
Use localized spoken accidentals and octave names. Check VoiceOver on iOS and
NVDA on Windows for duplicate announcements, especially during chord changes.
Check one chart, a transposition guide and both collections on A4 and US Letter,
including grayscale at actual size. Update [player instructions](../README.md),
[localized explanations](../src/discovery-copy.mjs), [notation references](references.md#staff-notation)
and [screenshots](assets/README.md) when the behavior ships.

### Test the recommendation with players

Run a formative comparison with six players across guitar and bass, including
TAB-first learners and fluent staff readers. Alternate which version they see
first. Ask them to locate and replay the same C on the same string, explain
the two octave labels, reach the highest note with the band playing and start
the printed exercise. Record wrong positions, missed taps, requests for help
and time to the first correct note. Include an unlabelled example to check
whether optional labels help players read independently.

Set a provisional goal of five of six completing each task unaided, with no
blocked keyboard path or incorrect pitch. Investigate every wrong-string
selection. If players still scroll back and forth to relate neck and staff,
test placing the score directly beneath the neck with a compact band control.
Compare that layout against the existing phone play-along task before moving
the section for everyone.
