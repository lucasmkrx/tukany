# Design decisions for the explorer, charts and PDFs

Players can start with a scale, a tuning or a sound they want to practice.
The [explorer](https://tukany.com/) keeps the scale, instrument settings,
playable fretboard, backing band, staff and downloads on one page. The
[screenshots](assets/README.md) show how the same setup works on a phone,
on a desktop and in print.

## Evidence

### Design principles

- Nielsen Norman Group describes visual hierarchy through scale, contrast, and
  grouping. Proximity and whitespace communicate relationships. Adding a
  boundary around every group can introduce clutter.
  [Visual hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/)
- Its minimalist-design heuristic emphasizes necessary information and useful
  controls. Redundant or decorative content competes with the player's task.
  [Aesthetic and minimalist design](https://www.nngroup.com/articles/aesthetic-minimalist-design/)
- WCAG's target-size guidance specifies 24 × 24 CSS-pixel targets or qualifying
  spacing/exceptions and explains why larger targets can improve activation.
  [Target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- Color must have another visible means of conveying meaning.
  [Use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)

### Comparable tools

These observations describe the interfaces of published tools. Assessing
usability would require watching players use them.

- [All Guitar Chords](https://www.all-guitar-chords.com/scales) explains scale
  selection as root, category, scale, then shape.
- [Fretastic](https://fretastic.com/guitar) presents the selected scale and its
  constituent notes alongside playback.
- [FretMap](https://fretmap.app/) centers fretboard exploration and associates
  position selection, tuning, note information, and playback with that surface.

## Design interpretation

### Finding a diagram

Each language edition includes short practice answers and two reference
tables. The [scale chart](https://tukany.com/scale-chart/) groups formulas
by family. The [tuning chart](https://tukany.com/tuning-chart/) groups
open pitches by instrument and string count. A player can read the tables
and follow their links without waiting for the interactive controls. Each
diagram link specifies a key so a previous practice session on the same
device cannot change the example. See [public discovery](discovery.md).

### Working with the fretboard

The scale browser leads into the fretboard. A prominent button in the fretboard
header shows the current instrument and tuning. It opens a settings dropdown
over the diagram so the neck stays in position.

The Scale card has a music note icon. The PDF downloads card uses the same
heading style with a PDF icon. The larger fretboard heading shows the selected
root and scale name. Players can transpose the diagram using 12 buttons arranged
in a circle of fifths. The center shows the current root and scale. Accidentals
show both names on one button, such as F♯ and G♭. Common scales are
available on a fresh visit. A family menu brings related choices such as blues
scales or arpeggios into view. Each name has its degree formula underneath.
Selecting a name applies it to the fretboard. A solid fill and a checkmark
identify the selection in both themes. A star marks suggestions for the current
[backing style](backing-tracks.md#which-notes-fit). Names occupy two columns on
wide screens and one on phones.

The compact search field sits beside the family menu. Its border appears on focus or while a query is present. Search spans the full catalog even when a family is selected. Arrow keys move
through the matches. The player can clear the query with Escape and return to
the previous family. Each formula is the accessible description of its scale
button, so voice commands can use the scale name alone.

Below the fretboard title, each formula button pairs a degree with its spelled
note. The buttons play in ascending pitch order from the root and highlight the
corresponding pitch on the fretboard. The scale picker and band collapse separately.

On phones, the instrument and tuning appear in a compact control, and the
formula buttons use a four-column grid. A caption identifies the selected
pattern, its fret span and its lowest note and degree.
The fretboard and circle center use the tonic spelling chosen for the scale
formula or supplied by a practice link.
The Notes/Degrees switch and Show other notes checkbox sit alongside the root legend
at the foot of the fretboard. They control the diagram labels and visibility
of pitches outside the scale.

The instrument and orientation switches each show two labeled positions. A filled pill slides behind the selected label, which also shows a checkmark.
Players can tap a label, drag to either side, or use the arrow keys. Guitar shows a Telecaster headstock with six tuning pegs.
Bass shows a Fender bass headstock with four. Both headstocks mirror horizontally
for left-handed playing and follow their labels’ color in light and dark themes. The available string and fret
counts appear as numeric choices that players can select directly. The tuning
picker is a full-width rounded rectangle that shows the open strings from lowest
to highest. Its 14px corner radius leaves room for the pitch labels. All dropdown
menus have 20px outer corners. Option rows keep 12px corners even when a label
wraps or a tuning shows its pitches on a second line. A check marks the current
choice, and long lists scroll within the menu.
Choosing a custom tuning reveals individual pitch fields.

### Appearance and feedback

Controls pair their labels with solid icons from the locally served Font Awesome
Free webfont. The icons inherit the control's text color and are hidden from
screen readers. The appearance switch shows a sun and a moon together. A filled
background marks the active theme. Its tooltip
and accessible name identify the current theme and the next action in the
selected language. Light is the default in
every operating-system theme. Choosing Dark keeps it active on future visits until
the player switches back to Light.

Both themes use IBM Plex Sans for headings and interface copy, and IBM Plex Mono
for diagram labels. Light mode pairs charcoal controls with off-white panels
and fretboards. Dark mode uses warm stone controls against charcoal.
The formula dots, fret markers, backing track root and colored staff notes
share a pitch palette. C through B follow red, orange, yellow, green, blue,
violet and magenta. Accidentals use a neutral fill. The dark theme uses
lighter colors with dark lettering. Printable references use the light
theme’s pitch colors. Changing themes preserves position, selection and audio.

During playback, the fretboard marks the chord root with a solid ring when
it belongs to the scale. A root outside the scale keeps its color and gets a rounded
square with a dashed outline. The player spells out **Outside the scale**.

Motion is brief feedback for selection, button activation, and sounding notes.
It does not stretch or move the neck. Reduced-motion preferences disable those
animations and transitions while retaining the same visible states.

### Reading the staff

A player can find the same C on string 6 at fret 8 or string 5 at fret 3.
Selecting either fret updates the position below the staff.
The underlined selection and its written pitch, sounding pitch and location
stay together after the sound fades. **Notes** and **Degrees** change the
labels on the fretboard and staff together.

Selecting a pattern colors its pitches and fades the others. The full range
and note order stay the same, so a player can compare two patterns at the
same octave. The staff stays in place as the band changes chords.

The clef stays visible while the notes scroll. A long key signature can
collapse into a button above the music. Paging buttons let players reach
the rest of the notes without dragging.

### Choosing a download

The two main choices keep the player's scale. **Practice chart** fits one
setup on a single page, including any selected pattern and the **Show other
notes** setting. **Transposition guide** takes the same formula through all
12 keys, starting on C. Each chart in a book starts with the full scale so
the reader can choose a new fingering for that key.

Two smaller rows group comparisons by root. For example, **Major & modes**
compares C major, C Dorian and five other modes on C. **Full catalog**
includes all built-in scales, modes and arpeggios on C. The family comes from
the selected scale, even if the player found it through a style suggestion.
A custom formula works with both main choices and has no family row.

The setup summary and shared paper selector apply to every choice. Page totals
include the cover, reading guide and index where applicable. On narrow screens
the main choices stack. Comparison rows keep their titles and counts beside a
download icon, with the action name available to screen readers.

### Printed charts

One landscape page keeps the neck, staff, and available fingerings together.
The guitar layout follows the whole-neck and position views used in
[Fretwork’s one-page chart](https://guitarfretwork.com/printables/minor-pentatonic-scale-chart/).
The bass layout pairs the instrument diagram with staff notation, as in
[Better Bass Lessons’ printable chart](https://blog.betterbasslessons.com/bass-scale-chart/).

The [A4 and Letter page sizes](https://www.w3.org/TR/css-page-3/#page-size)
keep the main neck at full width. The string number and open pitch sit
beside each string. Fingering diagrams share equal columns in up to two
rows, with the last row centered. Each diagram scales its fretted intervals
together to preserve their equal-tempered proportions. The open lane has
enough room for a labeled note even on a seven-string diminished pattern.

The upper right of every page carries the original [Tukany artwork](../BRANDING.md).
The wordmark is 44 points high on charts and interior pages and 68 points on
covers. The charcoal type, cream paper accents and orange rules echo the
logo and leave the pitch colors for the notes. Long title qualifiers can
move to a separate line so the scale name stays prominent.

The legend pairs each note with its degree. The main neck uses the chosen
labels, and smaller positions use degrees. Rings identify the tonic or chord root
in grayscale. The practice prompt gives the string and fret of the first
root in the selected pattern, or in the first pattern if none is selected.
Its staff starts at that pitch and shows the notes available in the
pattern up to the octave.
When no complete fingering fits, the page offers an exercise with staff and TAB.
When no string can play a complete octave from the root, the exercise locates
the root on each string. The diagrams mirror for left-handed players, while
staff and TAB always read from left to right.

Longer books offer linked contents. The catalog adds an alphabetical index and
bookmarks grouped by family so readers can look up a chart by name or browse
related sounds. Chart footers link back to the contents, the catalog index
when available, and the interactive setup. See the
[printable chart references](references.md#printable-practice-charts).

## Constraints

- Settings remain on the homepage, including the expanded tuning list.
- Scale selection stays above the fretboard. The PDF downloads sit below it.
- The fretboard spans the configured number of frets at a fixed scale. Narrow
  screens open at the nut or center a selected pattern. String names stay
  pinned while the player scrolls horizontally. Pattern selection grays out
  notes outside the chosen string/fret point set.
- Thin pattern brackets sit above the frets they describe, each with a centered label such as “Pattern 1”. The brackets mirror for
  handedness. Click once to select and again to clear. Selection must also work
  by keyboard and expose its pressed state.
- Use the musical terminology of each language in labels, scale names and PDF guides.
- Preserve custom-input validation, draft values, keyboard operation, note audio,
  remembered setup and shared links. A PDF in progress must keep the setup
  selected when the player started the download.

## Verification

Compare the board's position before and after opening the instrument settings.
Check 320, 390, 720, and 1280 CSS-pixel layouts in every language, including
long names, East Asian scripts and custom tuning. Verify choosing A minor
pentatonic, selecting a pattern, playing notes, changing handedness, and
downloading each PDF by keyboard and pointer. Check focus continuity, touch spacing,
validation, fixed board size and horizontal page containment. Compare the printed
pattern, labels and instrument with the practice link in the footer. See the
[test plan](testing.md) and [usability tasks](roadmap.md).

## Musical pattern decisions

The [pattern model](../src/patterns.mjs) stores each fingering as a set of
string and fret coordinates. The explorer and the PDF highlight those same
points. Two notes between the same pair of fret markers can belong to
different patterns.

### Accuracy audit and chosen system

For six-string major and natural minor, the earlier diagonal three-notes-per-string
patterns agree with
[Fret Science's 3NPS diagrams](https://fretscience.com/2022/10/09/3nps-one-pattern-to-rule-them-all).
Tukany also needs compact major and minor positions. Since pattern numbers
depend on the fingering system, both the explorer and the printed chart name
the system in use.

Six-string guitar in standard tuning uses the five compact CAGED positions from
[Applied Guitar Theory's major-scale diagrams](https://appliedguitartheory.com/lessons/major-scale/)
and its [natural-minor diagrams](https://appliedguitartheory.com/lessons/natural-minor-scale/).
Major positions follow E, D, C, A, G shape order. The corresponding minor shapes
are Em, Dm, Cm, Am, Gm. Numbers identify those position templates. Tukany
transposes each template as a unit, including its lower and upper extensions.

[C major Position 1](https://appliedguitartheory.com/lessons/c-major-scale-on-guitar/)
has 17 notes on frets 7–10, including C at fret 8 of the high E string.
From low E to high E, the frets are
`7 8 10 / 7 8 10 / 7 9 10 / 7 9 10 / 8 10 / 7 8 10`.
[Open this E-shape position](https://tukany.com/?key=C&pattern=caged-major-1#fretboard)
to compare it with a printed practice chart.

Major and minor pentatonic shapes use two notes per string, as in the
[major pentatonic reference](https://appliedguitartheory.com/scale/a-major-pentatonic-scale/)
and [minor pentatonic reference](https://appliedguitartheory.com/lessons/a-minor-pentatonic-scale/).
Standard tuning intervals and uniform transpositions are supported, including
seven-string pentatonic extensions. Six-string blues preserves the exact five
boxes in the [minor-blues lesson](https://appliedguitartheory.com/lessons/blues-scale/)
and [major-blues lesson](https://appliedguitartheory.com/lessons/major-blues-scale/),
including their edge passing tones. Seven-string blues adds intervening blue
notes to generated pentatonic routes.

The other major-scale modes and harmonic/melodic-minor families use a labeled
three-notes-per-string system. This follows the approach in
[Anyone Can Play Guitar's 3NPS lesson](https://www.anyonecanplayguitar.co.uk/three-note-per-string-scales/),
[Jens Larsen's harmonic-minor patterns](https://jenslarsen.nl/harmonic-minor-scale-3-notes-per-string/),
and [Jazz Guitar Licks' melodic-minor positions](https://www.jazz-guitar-licks.com/pages/guitar-scales-modes/modes-of-the-melodic-minor-scale/melodic-minor-scale-guitar-positions.html).
Seven-string major and natural minor use these generated routes too.
Notes follow consecutive scale tones across each string change. Each
fingering has a defined starting degree. The positions can involve shifts
and wider reaches than the compact CAGED templates.

Whole tone also uses three notes per string. Both diminished scales use four.
Their symmetric interval cycles repeat, so numbered positions can share a shape.
When a scale or altered tuning has no supported pattern, the full neck remains
available. The PDF adds an exercise with TAB.

Bass uses compact root-to-octave routes. The
[StudyBass one-octave major lesson](https://www.studybass.com/lessons/bass-scales/one-octave-major-scale/)
illustrates a route with a defined starting string and hand position. Tukany
checks each possible starting string in the selected tuning. It offers a
complete route when it uses at least two strings and the highest and lowest
frets are at most five frets apart.

Pattern brackets show the occupied frets before selection. Shape and fret
details are available on hover and to assistive technology. Overlapping
brackets sit at different heights so each label stays readable. Vertical
lines extend from both ends behind the notes. The selected pattern uses
stronger guides. Clearing a selection keeps the current scroll position.

Complete fingerings use their lower-octave placements when they fit within the
first twelve frets. Other patterns appear at their playable positions farther
along the neck. Each bracket and its notes scroll together.

## Layout measurement

Measure the fretboard's position after fonts load at desktop and phone widths.
Record the scale, tuning, and selected pattern. Confirm that the neck stays in
position when the instrument dropdown opens. Check that both themes place the card and neck at the same
coordinates and that the fretboard and staff scroll within the page.
