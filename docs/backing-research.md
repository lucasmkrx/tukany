# How the backing band chooses what to play

The goal is a clear beat, a recognizable home chord and room to improvise.
The [presets](../src/backing-styles.mjs) are starting points for practice.
The tempos, recommended scales, variations and voicings are musical choices.
The references below explain the techniques that informed them. For a
short listening exercise, [compare C Dorian and C natural minor](backing-tracks.md#compare-two-scales-on-the-same-root)
over the first Funk progression.

## Choosing an improvisation setup

Three questions guided the review. Can the player settle into a groove
without chasing changes? Can they hear which note makes the next chord
different? Can they take over a part without stopping the band?

- [StudyBass Jam](https://www.studybass.com/tools/jam-tracks/) offers individual
  chords, progressions and drum grooves. [Marc Schonbrun’s one-chord lesson](https://www.premierguitar.com/lessons/kick-out-the-jams-one-chord-monte)
  explores how different scales sound over a fixed chord. Tukany's **1 chord**
  keeps the home harmony while the drummer, bass and chord parts vary over
  four bars. Try leaving the second and fourth bars empty.
- [Ted Pease on modal harmony](https://online.berklee.edu/takenote/harmonic-considerations-modal-harmony/)
  describes the notes that distinguish a mode. **2 chords** pairs the
  tonic with a contrasting chord. Try E Phrygian in Metal for E5 and F5,
  or C Dorian in Funk for Cm7 and F9. Most pairs split four bars evenly.
  If the first song already does that, the jam gives the tonic three bars
  and the reply one.
- [Pat Smith’s blues jam lesson](https://www.premierguitar.com/goin-to-the-blues-jam-part-2)
  covers minor pentatonic over both minor and dominant harmony.
  [JustinGuitar](https://www.justinguitar.com/guitar-lessons/arpeggios-why-how-which-when-ar-101)
  connects the A7, D7 and E7 arpeggios to pentatonic improvisation.
  **Dominant blues** lets a player hear that change of thirds while
  keeping the twelve-bar form and the same scale on the neck.
- [iReal Pro’s mixer guide](https://www.irealpro.com/learn/customize-your-backing-tracks/)
  shows how to take over a chord or bass part. [StudyBass on the kick and backbeat](https://www.studybass.com/lessons/meter/common-beat-terms/)
  explains the rhythmic relationship between bass and drums. In Tukany,
  lower **Chords** in **Volume** to practice rhythm guitar with bass and
  drums, or play bass against just the kit.

The example tempos and chord pairings are starting points. The quickest
comparison is to play one phrase, change just the harmony or mix and play
it again. See [Find a jam](backing-tracks.md#find-a-jam) for playable setups.

## Starting tempos

Each cell gives the groove name and beats per minute. When a style opens
for the first time, the usual starting point is the first groove at **Steady**
intensity. The [preset tests](../tests/backing-styles.test.mjs) cover the
exceptions below.

| Style      | First groove | Second groove | Third groove    |
| ---------- | ------------ | ------------- | --------------- |
| Blues      | Shuffle 88   | Slow blues 66 | Boogie 132      |
| Bossa nova | Classic 128  | Soft 96       | Samba 145       |
| Funk       | Pocket 96    | Sparse 86     | Syncopated 112  |
| Jazz swing | Walking 132  | Two-feel 116  | Bebop 176       |
| Metal      | Gallop 148   | Breakdown 85  | Double kick 164 |
| Rock       | Classic 112  | Half-time 92  | Driving 142     |
| Soul       | Classic 76   | Half-time 68  | Uptown 112      |

- A [bebop scale](https://tukany.com/?key=C&scale=bebop-major#backing-tracks)
  opens Jazz swing with **Bebop at 160 BPM**. The slower start gives players
  time to place the extra passing note. The tempo control goes down to 40.
- Symmetric scales and scales lacking a perfect fifth open with the second
  groove. A slower pulse gives the ear more time to locate the tonic.
- Arpeggios and unmatched custom formulas open with the second groove at
  **Light**. A custom formula with the same intervals as a catalog entry
  shares its opening settings. The [chord planner](../src/backing-chart.mjs)
  keeps a custom formula's harmony within its selected pitches, even when
  a named pentatonic or blues scale would use extra chord tones.
- The band chooses these defaults on the first visit to a style. The player
  remembers changes per style and tempo per groove on this device.
  Volume starts at 100%. Intensity changes the playing, leaving BPM alone.

## Harmony and phrasing

- **Scale selection.** Each style suggests six starting scales. Picking a
  scale builds a new accompaniment. Listen for the notes of each chord when
  deciding where to land. A blues note or bebop passing note can work well
  in motion even when the band leaves it out of a sustained chord.
  [University of Puget Sound on jazz scales](https://musictheory.pugetsound.edu/mt21c/JazzScales.html)
  and [chord-scale relationships](https://musictheory.pugetsound.edu/mt21c/HowToDetermineChord-ScaleRelationships.html).
- **Modes.** Frequent returns to the tonic and short moves to a chord
  containing a characteristic pitch help establish the mode. In C Dorian,
  F9 supplies A natural. The [additional scale palettes](../src/backing-modes.mjs)
  use positions in the selected collection, so the approach also works with
  five or eight notes. These are original practice harmonizations, including
  for scales with names borrowed from other musical traditions.
  [Ted Pease on modal harmony](https://online.berklee.edu/takenote/harmonic-considerations-modal-harmony/)
  and [melodic minor modes](https://www.learnjazzstandards.com/blog/learning-jazz/jazz-theory/play-modes-melodic-minor-scale/).
- **Symmetric scales.** C whole–half diminished starts on Cdim7 and C
  half–whole starts on C7♭9. Both chords fit their own collections. C whole
  tone uses an augmented tonic and a contrasting dominant with a lowered
  fifth. [Berklee on diminished and whole-tone scales](https://online.berklee.edu/takenote/jazz-improvisation-10-scales/).
- **Voice leading.** The [chart](../src/backing-chart.mjs) compares inversions
  over the complete loop, including the return to bar one. It favors common
  tones, smaller movements of the outer voices and space between lower notes.
  A fuller ninth chord can leave the fifth out of the keyboard part.
  [Berklee on piano voicing](https://online.berklee.edu/takenote/basic-piano-voicing-techniques/).

## What to listen for

| Style      | A practice example          | Listening cue and reference                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Blues      | A minor blues, Slow blues   | Count three subdivisions to each beat. The chart keeps the full twelve bars, with a choice of opening and turnaround. [Drumeo on slow blues](https://www.drumeo.com/beat/?p=24956) and [minor blues forms](https://www.jazzguitar.be/blog/minor-blues/).                                                                                                                               |
| Bossa nova | A harmonic minor, Classic   | The cross-stick completes a two-bar pattern under the guitar. Bm7♭5 and E7♭9 lead back to AmΔ7. Compare the second-beat accents in Samba. [Liberty Park Music on bossa drumming](https://www.libertyparkmusic.com/guide-drum-kit-notation-latin-music-bossa-nova/) and [bossa accompaniment](https://www.thejazzpianosite.com/jazz-piano-lessons/jazz-genres/how-to-play-bossa-nova/). |
| Funk       | C Dorian, Pocket            | The kick and bass share accents. Try Sparse for longer gaps, or Syncopated for more offbeats. [Berklee on funk and rock rhythms](https://online.berklee.edu/takenote/basic-funk-for-drums/).                                                                                                                                                                                           |
| Jazz swing | C bebop major, Bebop        | The last bass note can approach the next root by a scale step, including A♭ into G. Two-feel sticks to chord tones. [Walking bass approaches](https://www.learnjazzstandards.com/blog/learning-jazz/bass/write-walking-bass-line/).                                                                                                                                                    |
| Metal      | E Phrygian, Double kick     | E5 against F5 brings out the flat second. Short palm mutes give the alternating kick strokes room. [Open Music Theory on power chords](https://openmusictheory.github.io/popRockHarmony-EverettSystem5.html) and [Drumeo on metal](https://www.drumeo.com/beat/a-drummers-guide-to-metal/).                                                                                            |
| Rock       | A natural minor, Classic    | Listen for the move through F and G, and for shorter upstrokes answering the sustained chords. [Open Music Theory on modal rock](https://openmusictheory.github.io/popRockHarmony-EverettSystem2.html).                                                                                                                                                                                |
| Soul       | C major pentatonic, Classic | C6/9 contains the five scale pitches. Dm9 leads to G9sus, where F, A and C over a G bass prepare the return to C. [Eric Wortham on R&B extensions](https://www.pianote.com/blog/rnb-piano-101-eric-wortham/) and [Fink on soul dominants](https://www.mtosmt.org/issues/mto.26.32.2/mto.26.32.2.fink.html).                                                                            |

The drummer shortens the long side of a swung pair as the tempo rises.
The model uses a short note near 100 ms at faster speeds, with a cap on
the ratio at slower speeds. The piano delays some on-beat answers and
catches up on the offbeat. Slow blues keeps a triplet grid throughout.
[Friberg and Sundström on tempo and swing ratios](https://online.ucpress.edu/mp/article-abstract/19/3/333/61900/Swing-Ratios-and-Ensemble-Timing-in-Jazz)
and [Max Planck on swing timing](https://www.ds.mpg.de/3975086/221006_swing).

## Sound and checks

Two different recorded guitar takes feed separate amps and cabinets. Lower
drive per side and damping the previous chord at the next pick help keep
the attack clear. A fast series of kicks gets less gain per hit. The mix
keeps the backbeat and the alternating feet audible.
[Mike Senior on double-tracked guitars](https://www.soundonsound.com/sound-advice/q-how-do-make-guitars-sound-more-epic)
and [Sound On Sound on kick and bass](https://www.soundonsound.com/techniques/mix-tips-kick-bass).

- The [chart tests](../tests/backing-chart.test.mjs) cover all 12 roots,
  seven styles and 67 catalog entries. Each of the 55 scales offers three
  song progressions and two short jams. The 12 arpeggios hold one harmony each.
- Over 32 bars, the six Rock and Metal grooves at Light use 19–32% fewer
  rhythm guitar attacks than Steady. Count a simultaneous strum as one
  attack. The [groove tests](../tests/backing-grooves.test.mjs) check the
  downbeats, final sustained chord and relative attack counts.
- In a 48 kHz stereo browser render of all 21 grooves, each example played
  eight bars or a full twelve-bar blues. The guitar and bass practice
  mixes produced 42 excerpts. The highest sample peak before AAC encoding
  was −3.53 dBFS, in the bass practice mix of E Mixolydian Boogie at 132 BPM.
  These checks used the starting tempos and a mix of Light and Steady settings.
- In a previous 48 kHz stereo browser render, the opening two bars of each of the
  469 style and scale combinations in C produced audio. The highest sample
  peak was −4.1 dBFS at the starting settings.
- For a separate matched comparison, the band played the first four bars
  of A minor blues at Steady intensity for all 21 grooves. Each pair used
  the same tempo, including 94 BPM for the previous Sparse setting. The
  difference between the loudest and quietest examples went from about
  6.7 to 4.4 LU using a [BS.1770-based loudness estimate](https://www.itu.int/rec/R-REC-BS.1770-5-202311-I/).
  These figures describe those excerpts. Sample peaks do not measure
  intersample peaks. Listen to the transitions and the space for your own
  instrument at a comfortable level on your usual speakers or headphones.
