# Musical and implementation references

Use the [scale chart](https://tukany.com/scale-chart/) to check formulas and
note names and the [tuning chart](https://tukany.com/tuning-chart/) to check
open-string pitches. Both tables and the [plain-text catalog](https://tukany.com/llms-full.txt)
draw from the [same catalog entries](../src/catalog.mjs). The sources below
explain the conventions behind those entries. Tukany's explanatory copy and
implementation are original.

## Tunings and sounding pitches

The tuning chart lists pitches from low to high. The octave numbers distinguish
strings with the same note name. In [Drop D](https://tukany.com/tuning-chart/#guitar-drop-d),
for instance, the lowest string sounds D2 and the fourth string sounds D3.
The PDF header and full-neck diagram use these sounding pitches. The guitar
and bass staves show written pitches one octave higher.

- Fender covers [standard guitar tuning and its intervals](https://www.fender.com/articles/setup/standard-tuning-how-eadgbe-came-to-be)
  and [common alternate tunings](https://www.fender.com/articles/setup/alternate-guitar-tuning).
- The [Ibanez maintenance manual](https://files.kraftmusic.com/media/ownersmanual/Ibanez_Guitar_Maintenance_Manual.pdf)
  lists seven-string standard tuning from string 1 to 7. SIT Strings describes
  [Drop A on seven-string guitar](https://sitstrings.com/pages/help-center/what-is-drop-tuning-on-a-7-string-guitar).
- StudyBass gives [standard pitches for four-, five- and six-string basses](https://www.studybass.com/gear/bass-tuning/bass-guitar-tunings/).

## Scale formulas and harmony

Scale names can vary across sources and traditions. Compare the written
degrees when a name is ambiguous. Tukany uses the ascending jazz form of
melodic minor in both directions.

- [Open Music Theory on modes](https://viva.pressbooks.pub/openmusictheory/chapter/diatonic-modes/)
  and [Ian Ring's scale reference](https://ianring.com/musictheory/scales/)
  cover scale structures and names.
- [Fender's harmonic minor lesson](https://www.fender.com/articles/scales/harmonic-minor-guitar-scale)
  explains the raised seventh in E harmonic minor.
- StudyBass covers [diatonic chords and Roman numerals](https://www.studybass.com/lessons/harmony/what-are-major-scale-diatonic-chords/)
  and [chord tones in bass lines](https://www.studybass.com/lessons/harmony/chord-tones-in-basslines/).
  See [how the backing band chooses what to play](backing-research.md)
  for sources on harmony, phrasing, rhythm, guitar tone and loudness.

## Printable practice charts

- [Fretwork’s pentatonic chart](https://guitarfretwork.com/printables/minor-pentatonic-scale-chart/)
  puts the full neck and individual positions on one page. Players can see
  where a shape fits without turning the page.
- [Applied Guitar Theory’s C major lesson](https://appliedguitartheory.com/lessons/c-major-scale-on-guitar/)
  connects notes to intervals. Tukany pairs each note with its degree so
  players can read the diagram with either set of labels.
- [StudyBass](https://www.studybass.com/lessons/bass-scales/one-octave-major-scale/)
  identifies the starting string for a bass route up to the octave and back.
  When no position fits, a [single-string exercise](https://appliedguitartheory.com/lessons/how-to-practice-guitar-scales/)
  lets players follow the same intervals along the neck.
- Rings mark tonics and chord roots even in grayscale, following
  [W3C guidance on color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).
  Longer guides use [linked contents and bookmarks](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF2)
  so players can jump straight to a chart.

## Guitar fingering systems

- Applied Guitar Theory illustrates compact six-string CAGED positions for
  [major](https://appliedguitartheory.com/lessons/major-scale/) and
  [natural minor](https://appliedguitartheory.com/lessons/natural-minor-scale/).
- Its [minor blues](https://appliedguitartheory.com/lessons/blues-scale/)
  and [major blues](https://appliedguitartheory.com/lessons/major-blues-scale/)
  lessons show how the blue notes fit into five pentatonic shapes.
- Examples of three notes per string include
  [diatonic modes](https://www.anyonecanplayguitar.co.uk/three-note-per-string-scales/),
  [harmonic minor](https://jenslarsen.nl/harmonic-minor-scale-3-notes-per-string/),
  [melodic minor](https://www.jazz-guitar-licks.com/pages/guitar-scales-modes/modes-of-the-melodic-minor-scale/melodic-minor-scale-guitar-positions.html)
  and [whole tone](https://www.renhimself.com/technique/the-whole-tone-scale/).
- [Rob Silver's diminished-scale lesson](https://www.rob-silver.com/2012/05/diminished-scale-wholehalf.html)
  shows four notes per string. For the three-fret repetition, see
  [Ted Greene's diminished sounds](https://tedgreene.com/images/lessons/singlenote/Diminished7thSounds_1976-1977-1978_1.pdf).

Pattern numbers depend on the [selected system](design.md#musical-pattern-decisions).
CAGED numbers identify chord-form positions. Generated three- and four-note
routes identify their starting degree. Symmetric scales repeat interval shapes
in different places. Only complete paths are offered, and unsupported setups
retain their note maps.

## Audio synthesis

Tukany synthesizes the individual notes played from the fretboard, formula
and staff. The backing band also uses [recorded instrument samples](../THIRD-PARTY-NOTICES.md#backing-track-samples).

- [Jaffe and Smith on the Karplus–Strong plucked-string algorithm](https://musicweb.ucsd.edu/~trsmyth/papers/KSExtensions.pdf)
  and the [Stanford explanation of fractional tuning and damping](https://theory.stanford.edu/~blynn/sound/karplusstrong.html)
  inform the note synthesis model.
- Julius O. Smith covers [string excitation](https://dsprelated.com/freebooks/pasp/String_Excitation.html)
  and [virtual musical instruments](https://dsprelated.com/freebooks/pasp/Virtual_Musical_Instruments.html).
- The [Web Audio specification](https://www.w3.org/TR/webaudio/) defines buffer
  playback, gain automation and scheduled sources.
- [Web Audio scheduling](https://web.dev/articles/audio-scheduling) explains how
  to queue notes just ahead of playback while preserving live tempo changes.
- [AudioContext.getOutputTimestamp](https://developer.mozilla.org/en-US/docs/Web/API/AudioContext/getOutputTimestamp)
  relates audio playback to the display clock for the bar and beat indicators.
- [AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode)
  describes replaying decoded samples with a new source for each note.

## Backing arrangements and visual timing

- [Band-in-a-Box part markers](https://www.pgmusic.com/manuals/bbw2024full/chapter6.htm)
  illustrate how a drummer can lead into a new section and how the rhythm
  section can vary over repeated chords.
- [Logic Pro Session Players](https://support.apple.com/en-asia/guide/logicpro/lgcp74b34026/mac)
  separate fill density and dynamics from tempo. Tukany combines these
  performance choices into its intensity and section changes.
- [W3C guidance on the use of color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
  informs the choice to name the chord root in the player alongside the
  fretboard rings.
  The chord root changes with the audible bar on the audio output clock.

## Written note spelling

[Ableton's major scale lesson](https://learningmusic.ableton.com/advanced-topics/building-major-scales.html)
illustrates letter-per-degree spelling and common enharmonic key choices.
The explorer applies the selected formula to the tonic's letter spelling.
An explicit enharmonic tonic takes precedence over the automatic choice and
preserves the same underlying equal-tempered pitches.

## Staff notation

The explorer uses treble clef for guitar and bass clef for bass. Both write
notes one octave above sounding pitch. For example, a fret that sounds C3
appears as C4. The clefs are Bravura outlines, positioned
using the [SMuFL scoring metrics](https://smufl.formats.music/latest/specification/scoring-metrics-glyph-registration.html).

The interactive staff shows each sounding pitch used by the available
patterns once, in ascending order. Selecting a pattern colors its pitches
and fades the others. The same note in another octave gets its own
highlight only if that pitch also occurs in the pattern. With no patterns,
the staff shows one playable octave where possible.
Inspecting a fret outside that set temporarily includes its exact pitch.
The caption keeps the original range and note count.

The one-page practice chart gives a starting string and fret. In the
[left-handed C major chart](assets/pdf-reference.png), string 6 at fret 8
sounds C3. The exercise starts on written C4. Where no pattern fits, the PDF
includes tablature (TAB). It reads left to right for either hand. The top line
represents string 1. Each number gives the fret to play, with 0 for an open
string. Two strings can produce the same pitch, so the printed exercise keeps
a separate notehead for each position.

The key signature uses the lines and spaces for the active clef. A signature
alters a letter in every octave. An inline accidental changes that letter at
one written octave. For example, if G major includes both F♮4 and F♯4, the
second F needs its sharp restored. [Music Theory for the 21st-Century Classroom on key signatures](https://musictheory.pugetsound.edu/mt21c/MajorKeySignatures.html)
and [accidentals](https://musictheory.pugetsound.edu/mt21c/Accidentals.html).

- **Major, minor, and modes.** For a scale exercise, Tukany uses the signature
  of the parent diatonic collection. D Dorian shares C major’s empty signature.
  D harmonic minor keeps D minor’s B♭ signature and writes C♯ inline. D ascending
  melodic minor adds B♮ and C♯ inline. Modes of an altered parent scale inherit
  its signature. [Open Music Theory on diatonic modes](https://viva.pressbooks.pub/openmusictheory/chapter/intro-to-diatonic-modes-and-the-chromatic-scale/)
  and [minor scales](https://viva.pressbooks.pub/openmusictheory/chapter/minor-scales/).
- **Pentatonic, blues, and bebop scales.** For the named major and minor pentatonic
  and blues scales, Tukany uses the corresponding major or minor signature.
  Bebop scales use the catalog’s underlying major, Mixolydian, or Dorian collection
  with the passing tone written inline. These are conventions for displaying
  individual scales. [Open Music Theory on blues scales](https://viva.pressbooks.pub/openmusictheory/chapter/blues-melodies-and-the-blues-scale/).
- **Other collections.** Standalone arpeggios, symmetric scales, and collections
  without a specified parent use an open signature and explicit accidentals.
  A custom formula inherits a catalog entry’s convention when its written degrees
  uniquely match. Theoretical signatures beyond seven sharps or flats also use
  inline accidentals to preserve the chosen spelling.

The staff spells each scale tone from its degree. For instance, the seventh of
C♯ major is B♯, and sounding C3 is written B♯3 in that scale. The staff uses
the tonic spelling selected in the explorer.

## Appearance and interaction

- [MDN on color-scheme](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/color-scheme)
  explains how native controls follow the selected theme.
- [MDN on prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
  and [W3C technique C39](https://www.w3.org/WAI/WCAG22/Techniques/css/C39.html).
- The [W3C button pattern](https://www.w3.org/WAI/ARIA/apg/patterns/button/)
  covers accessible names and the pressed state of toggle buttons.
- [W3C non-text contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
  covers visual cues for controls and their states.
- The [W3C disclosure pattern](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
  explains how the scale picker and backing band expose their expanded state.
- [MDN on clipboard writes](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)
  describes the conditions under which automatic copying can fail. The share
  control also offers a selectable URL.
- [Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
  and [scheduled playback](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/start)
  inform the user-initiated playback and timing of individual notes and the backing band.
- [MDN on service workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)
  and [the service worker lifecycle](https://web.dev/articles/service-worker-lifecycle)
  explain installation, activation and offline requests across releases.

## Regional languages and musical terminology

The interface, reference tables and PDF guides share [11 language editions](discovery.md#language-editions).
English lives at the root. Each other edition uses a short language path, such
as `/zh/` for Simplified Chinese. Shared links also accept `lang` with a short
code or a regional tag. For example, `ja` and `ja-JP` both select Japanese.
Earlier `es-419` links and preferences open the Spanish edition for Spain.

The terminology review covers the interface, all 67 named scales and arpeggios,
all collection families, tuning labels, and generated PDF instructions. It
preserves each collection's intervals and stable identifier across languages.

- Language tags pair the language with its region when identifying a regional edition.
  [W3C language-tag guidance](https://www.w3.org/International/articles/language-tags/).
- [Berklee PULSE scales and arpeggios](https://pulse.berklee.edu/content/practice/pdfs/PR_All_Scales_Arp_Treble%20Clef.pdf)
  supports the American English scale, mode, and arpeggio terminology.
- [José Rodríguez Alvira's seventh-chord reference](https://www.teoria.com/es/referencia/s/septima-acordes.php)
  and [minor-scale lesson](https://www.teoria.com/es/aprendizaje/escalas/04-menores.php)
  support Spanish chord qualities and the distinction between natural, harmonic,
  and melodic minor.
- Spain’s secondary music curriculum uses `intervalos`, `escalas musicales`,
  `armadura`, and `acordes` for intervals, scales, key signatures, and chords.
  [Ministerio de Educación, Formación Profesional y Deportes](https://educagob.educacionfpydeportes.gob.es/curriculo/curriculo-lomloe/menu-curriculos-basicos/ed-secundaria-obligatoria/materias/musica/criterios-eval-primer-tercer-curso.html).
- [INBAL harmony study guide](https://sgeia.inba.gob.mx/archivos/escuelas/musica/2024/esm_guia-armonia-sup-1_2024.pdf)
  supports the distinction between a tonal tonic and a chord's fundamental.
- [Sonicware's Japanese scale table](https://www.sonicware.co.jp/DL/Lofi-12XT/DOC/Lofi-12XT_v1_5_manual_rev5_jp.pdf#page=38)
  pairs Hirajoshi, In sen, Iwato and Kumoi with their Japanese names and pitches.
- The [Guangdong music exam guide](https://eea.gd.gov.cn/attachment/0/563/563048/4512755.pdf#page=9)
  gives Simplified Chinese names for the Dorian, Phrygian and Mixolydian modes.
- [Ableton's Korean lesson on modes](https://learningmusic.ableton.com/ko/advanced-topics/modes.html)
  identifies the seven modes of the major scale.
- [Pengenalan Solfegio](https://lppm.uhn.ac.id/wp-content/uploads/2020/11/solfegio-full.pdf#page=9)
  uses `lebih` for augmented intervals and `kurang` for diminished intervals in Indonesian.
- [N. A. Berger's harmony textbook](https://library.conservatory.ru/fulltext/Berger/Berger_Garmoniya.pdf#page=68)
  explains how Russian seventh-chord names describe both the seventh and the underlying triad.
- [Sumarsam's introduction to Javanese gamelan](https://sumarsam.faculty.wesleyan.edu/files/2023/01/1_Introduction_to_Javanese_Gamelan.pdf)
  explains pelog tuning and five-note subsets. The app explicitly labels its
  pentatonic collection as an approximation in twelve-tone equal temperament.

Portuguese and Spanish distinguish the scale tonic (`tônica`, `tónica`) from the
chord root (`fundamental`). The interface uses that distinction when selecting
arpeggios, and the diagrams and PDF guides use the matching marker. The
melodic minor entry explicitly uses the ascending/jazz form in both directions.
Diminished seventh retains `1 ♭3 ♭5 ♭♭7`, including the interval spelling of its
seventh. A–G note letters and scientific pitch notation remain consistent across
languages. The PDF reading guide gives solfège equivalents in Portuguese,
Spanish, Italian and French. The German guide explains that international
B corresponds to German H and B♭ to German B. The degree formulas preserve
interval spellings, including double flats.
