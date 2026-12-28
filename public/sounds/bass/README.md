# Fingerstyle bass

These individual plucks come from the black five-string hollowbody in
[Black And Blue Basses](https://shop.karoryfer.com/pages/free-black-and-blue-basses)
by Karoryfer Samples. The recordings are [CC0 1.0 Universal](CC0-1.0.txt).
The [source files](https://github.com/sfzinstruments/karoryfer.black-and-blue-basses/tree/6e7d674cdb41be7a54dbccb15472401ad01099b9/Samples/darkblack/reg)
are pinned to the revision used here.

Each regular pair uses takes 1 and 2. For example, `28-1.wav` comes from
`Samples/darkblack/reg/darkblack_e2_mf_rr1.wav`. The library names notes at
written pitch, an octave above sounding pitch.

| Sounding MIDI note | Original files (both 1 and 2 for N) |
| ------------------ | ----------------------------------- |
| 28                 | `darkblack_e2_mf_rrN.wav`           |
| 31                 | `darkblack_g2_mf_rrN.wav`           |
| 33                 | `darkblack_a2_mf_rrN.wav`           |
| 36                 | `darkblack_c3_mf_rrN.wav`           |
| 38                 | `darkblack_d3_mf_rrN.wav`           |
| 41                 | `darkblack_f3_mf_rrN.wav`           |
| 43                 | `darkblack_g3_mf_rrN.wav`           |
| 46                 | `darkblack_bb3_mf_rrN.wav`          |
| 48                 | `darkblack_c4_mf_rrN.wav`           |
| 51                 | `darkblack_eb4_mf_rrN.wav`          |
| 53                 | `darkblack_f4_mf_rrN.wav`           |

Conversion of these regular plucks retained about 2 ms of lead-in, corrected each take's average
pitch to A4 = 440 Hz, and resampled from 44.1 to 32 kHz with a windowed sinc
filter. Each 2.7-second mono recording has a 1.5 ms fade-in and a 500 ms
fade-out. Peaks were normalized to −1 dBFS before dithering to 16-bit PCM WAV.

## Articulation and touch

The additional takes are from the [same instrument and revision](https://github.com/sfzinstruments/karoryfer.black-and-blue-basses/tree/6e7d674cdb41be7a54dbccb15472401ad01099b9/Samples/darkblack).
In this table, M is the MIDI note and P is the corresponding written pitch above.
For example, M = 33 gives P = a2. N selects take 1 or 2.

| Local name    | Source under `Samples/darkblack/` | Playing technique |
| ------------- | --------------------------------- | ----------------- |
| `M-mpN.wav`   | `reg/darkblack_P_mp_rrN.wav`      | Soft pluck        |
| `M-fN.wav`    | `reg/darkblack_P_f_rrN.wav`       | Strong pluck      |
| `M-stacN.wav` | `stac/darkblack_P_stac_rrN.wav`   | Staccato          |
| `M-rel1.wav`  | `rel/darkblack_P_rel_rr1.wav`     | String release    |

All eleven pitches have staccato takes. The softer, stronger and release
samples use notes 28, 33, 38, 43, 48 and 53. These files were trimmed, resampled
to 32 kHz, level matched by attack RMS with a peak ceiling, faded and dithered
to mono 16-bit PCM. Pitched attacks were tuned to A440. Soft and strong plucks
last 2.3 seconds, staccato notes 425 ms and release sounds 225 ms.
