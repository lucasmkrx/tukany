# Acoustic drum kits

The [sampler](../../../src/backing-drums.mjs) selects an isolated recording for
each strike according to the style, velocity and stroke number. Both kits use
stereo, 16-bit PCM WAV. Cymbals and hi-hats run at 44.1 kHz and drum shells at
32 kHz. Processing includes microphone balancing, filtering, soft saturation,
trimming, fades and peak normalization to −1.25 dB with 4× oversampling.

## Rock and metal

Drum samples provided by [DrumGizmo.org](https://drumgizmo.org/).

Lars Muldjord recorded the Tama Superstar kit for
[MuldjordKit](https://github.com/sfzinstruments/DrumGizmo.MuldjordKit/tree/fc165714974aa843125ce88597f341b31376e1d5).
The DrumGizmo team's v1.0 samples were converted to FLAC by kinwie for the SFZ
edition. The [source license](https://github.com/sfzinstruments/DrumGizmo.MuldjordKit/blob/fc165714974aa843125ce88597f341b31376e1d5/LICENSE)
and the stereo adaptations here use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The 47 `tama-` files combine matching overhead and room pairs with the close
microphones listed below. The kick mix brings out the beater and compresses
the low end. The left and right kicks alternate on consecutive strokes.
The snare mix reverses the polarity of the bottom microphone and lowers
the pitch by stretching the sample by a factor of 1.055. Rock playback lowers
the snare further. Metal playback raises the kick slightly. The loosely
closed hi-hat uses quieter open performances with a shorter decay.

Each source path follows
`DrumGizmo/MuldjordKit/Samples/{piece}/{take}-{piece}-{mic}.flac`.
The numbers in each row correspond in order to the numbered output files.
Every row includes the `OHL`, `OHR`, `AmbL` and `AmbR` channels.
For example, the right kick close microphone for `tama-kick1.wav` is
`DrumGizmo/MuldjordKit/Samples/KdrumR/5-KdrumR-KdrumR.flac`.

| Output files                           | Piece         | Takes                              | Additional channels         |
| -------------------------------------- | ------------- | ---------------------------------- | --------------------------- |
| `tama-kick` 1, 3, 5, 7, 9, 11          | `KdrumR`      | 5, 14, 17, 20, 24, 26              | `KdrumR`                    |
| `tama-kick` 2, 4, 6, 8, 10, 12         | `KdrumL`      | 9, 13, 16, 19, 23, 25              | `KdrumL`                    |
| `tama-snare` 1, 2, 3, 4, 5, 6, 7, 8, 9 | `Snare`       | 21, 27, 32, 36, 42, 47, 51, 53, 56 | `Snare_top`, `Snare_bottom` |
| `tama-ghost` 1, 2, 3                   | `Snare`       | 8, 12, 18                          | `Snare_top`, `Snare_bottom` |
| `tama-rack` 1, 2                       | `Tom1`        | 6, 9                               | `Tom1`                      |
| `tama-floor` 1, 2                      | `Tom4`        | 7, 10                              | `Tom4`                      |
| `tama-hat` 1, 2, 3, 4, 5, 6            | `HihatClosed` | 4, 8, 11, 14, 17, 21               | `Hihat`                     |
| `tama-open` 1, 2                       | `HihatOpen`   | 12, 16                             | `Hihat`                     |
| `tama-loose` 1, 2                      | `HihatOpen`   | 4, 7                               | `Hihat`                     |
| `tama-ride` 1, 2, 3, 4                 | `RideR`       | 3, 4, 6, 8                         | `RideR`                     |
| `tama-bell` 1, 2                       | `RideRBell`   | 4, 7                               | `RideR`                     |
| `tama-crash` 1                         | `CrashL`      | 8                                  | None                        |
| `tama-crash` 2                         | `CrashR`      | 10                                 | None                        |
| `tama-china` 1                         | `China`       | 9                                  | None                        |

## Blues, swing, funk, soul and bossa

These 56 recordings come from
[Virtuosity Drums](https://github.com/sfzinstruments/virtuosity_drums/tree/9f04cf9a734527edfbb0a4eee1f674e45bbf71bc)
by Versilian Studios and Karoryfer Samples. Austin McMahon played the house
kit at Virtuosity Musical Instruments in Boston. The source library is
released under [CC0 1.0 Universal](https://github.com/sfzinstruments/virtuosity_drums/blob/9f04cf9a734527edfbb0a4eee1f674e45bbf71bc/LICENSE).

Each hit preserves the timing between the overheads and room microphones,
oriented from the drummer's seat. The kick and snare use their respective
close microphones. The kick was lowered by 4.75 semitones, the snare except
cross-stick by 1.25, and the toms by 2. Swing and bossa playback raises the
kick closer to its original tuning. The loose hi-hat uses half-open hits
with a shorter decay and the open articulation uses three-quarter-open hits.

The upstream path for each microphone is
`Samples/{mic}/{instrument}/{mic}_{stem}.flac`. The instrument is the first
part of the stem, before the first underscore. For example, the room pair for
`kick1.wav` is `Samples/room/kick/room_kick_snon_vl4_rr2.flac`.

| Hit           | Source stem             | Microphones              |
| ------------- | ----------------------- | ------------------------ |
| `kick1.wav`   | `kick_snon_vl4_rr2`     | `oh`, `room`, `kickmic`  |
| `kick2.wav`   | `kick_snon_vl4_rr4`     | `oh`, `room`, `kickmic`  |
| `kick3.wav`   | `kick_snon_vl4_rr1`     | `oh`, `room`, `kickmic`  |
| `kick4.wav`   | `kick_snon_vl3_rr1`     | `oh`, `room`, `kickmic`  |
| `kick5.wav`   | `kick_snon_vl3_rr2`     | `oh`, `room`, `kickmic`  |
| `kick6.wav`   | `kick_snon_vl3_rr3`     | `oh`, `room`, `kickmic`  |
| `kick7.wav`   | `kick_snon_vl2_rr1`     | `oh`, `room`, `kickmic`  |
| `kick8.wav`   | `kick_snon_vl2_rr3`     | `oh`, `room`, `kickmic`  |
| `snare1.wav`  | `snare_center_vl27`     | `oh`, `room`, `snaremic` |
| `snare2.wav`  | `snare_center_vl29`     | `oh`, `room`, `snaremic` |
| `snare3.wav`  | `snare_center_vl25`     | `oh`, `room`, `snaremic` |
| `snare4.wav`  | `snare_center_vl15`     | `oh`, `room`, `snaremic` |
| `snare5.wav`  | `snare_center_vl17`     | `oh`, `room`, `snaremic` |
| `snare6.wav`  | `snare_center_vl20`     | `oh`, `room`, `snaremic` |
| `snare7.wav`  | `snare_center_vl31`     | `oh`, `room`, `snaremic` |
| `snare8.wav`  | `snare_center_vl33`     | `oh`, `room`, `snaremic` |
| `snare9.wav`  | `snare_center_vl35`     | `oh`, `room`, `snaremic` |
| `snare10.wav` | `snare_rimshot_vl8`     | `oh`, `room`, `snaremic` |
| `snare11.wav` | `snare_rimshot_vl10`    | `oh`, `room`, `snaremic` |
| `snare12.wav` | `snare_rimshot_vl11`    | `oh`, `room`, `snaremic` |
| `ghost1.wav`  | `snare_center_vl8`      | `oh`, `room`, `snaremic` |
| `ghost2.wav`  | `snare_center_vl10`     | `oh`, `room`, `snaremic` |
| `ghost3.wav`  | `snare_center_vl6`      | `oh`, `room`, `snaremic` |
| `rim.wav`     | `snare_crossstick_vl12` | `oh`, `room`, `snaremic` |
| `rim2.wav`    | `snare_crossstick_vl13` | `oh`, `room`, `snaremic` |
| `rim3.wav`    | `snare_crossstick_vl9`  | `oh`, `room`, `snaremic` |
| `rim4.wav`    | `snare_crossstick_vl7`  | `oh`, `room`, `snaremic` |
| `hat1.wav`    | `hh_closed_vl2_rr1`     | `oh`, `room`             |
| `hat2.wav`    | `hh_closed_vl2_rr2`     | `oh`, `room`             |
| `hat3.wav`    | `hh_closed_vl2_rr3`     | `oh`, `room`             |
| `hat4.wav`    | `hh_closed_vl1_rr1`     | `oh`, `room`             |
| `hat5.wav`    | `hh_closed_vl1_rr2`     | `oh`, `room`             |
| `hat6.wav`    | `hh_closed_vl1_rr3`     | `oh`, `room`             |
| `hat7.wav`    | `hh_closed_vl3_rr1`     | `oh`, `room`             |
| `hat8.wav`    | `hh_closed_vl3_rr2`     | `oh`, `room`             |
| `hat9.wav`    | `hh_closed_vl3_rr3`     | `oh`, `room`             |
| `hat10.wav`   | `hh_closed_vl4_rr1`     | `oh`, `room`             |
| `hat11.wav`   | `hh_closed_vl4_rr2`     | `oh`, `room`             |
| `hat12.wav`   | `hh_closed_vl4_rr3`     | `oh`, `room`             |
| `pedal.wav`   | `hh_pedal_vl2_rr2`      | `oh`, `room`             |
| `pedal2.wav`  | `hh_pedal_vl2_rr3`      | `oh`, `room`             |
| `loose1.wav`  | `hh_half_vl3_rr1`       | `oh`, `room`             |
| `loose2.wav`  | `hh_half_vl2_rr2`       | `oh`, `room`             |
| `tom1.wav`    | `htom_center_vl11`      | `oh`, `room`             |
| `tom2.wav`    | `ltom_center_vl11`      | `oh`, `room`             |
| `ride1.wav`   | `ride_ride_vl2_rr1`     | `oh`, `room`             |
| `ride2.wav`   | `ride_ride_vl2_rr3`     | `oh`, `room`             |
| `ride3.wav`   | `ride_ride_vl1_rr1`     | `oh`, `room`             |
| `ride4.wav`   | `ride_ride_vl1_rr3`     | `oh`, `room`             |
| `ride5.wav`   | `ride_ride_vl3_rr1`     | `oh`, `room`             |
| `ride6.wav`   | `ride_ride_vl3_rr3`     | `oh`, `room`             |
| `crash.wav`   | `crash_crash_vl2_rr2`   | `oh`, `room`             |
| `bell1.wav`   | `ride_bell_vl2_rr1`     | `oh`, `room`             |
| `bell2.wav`   | `ride_bell_vl2_rr3`     | `oh`, `room`             |
| `open.wav`    | `hh_34_vl2_rr1`         | `oh`, `room`             |
| `open2.wav`   | `hh_34_vl3_rr2`         | `oh`, `room`             |
