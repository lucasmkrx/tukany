# Electric piano

These single notes are based on [jRhodes3d](https://github.com/sfzinstruments/jlearman.jRhodes3d)
by Jeffrey Learman, recorded from his 1977 Rhodes Mark I Stage 73. The recordings
and these edits are available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
See the [upstream license](https://github.com/sfzinstruments/jlearman.jRhodes3d/blob/4508215a0ec6613a2af19d6f4dc7b329e0e7bba0/LICENSE).

The [original mono recordings](https://github.com/sfzinstruments/jlearman.jRhodes3d/tree/4508215a0ec6613a2af19d6f4dc7b329e0e7bba0/jRhodes3d-mono)
map to `<MIDI note>-1.wav` for softer strikes and `<MIDI note>-2.wav` for accents.

| MIDI note | Softer strike      | Accent             |
| --------- | ------------------ | ------------------ |
| 45        | `A_045__A2_4.flac` | `A_045__A2_2.flac` |
| 50        | `A_050__D3_4.flac` | `A_050__D3_2.flac` |
| 55        | `A_055__G3_4.flac` | `A_055__G3_2.flac` |
| 59        | `A_059__B3_4.flac` | `A_059__B3_2.flac` |
| 62        | `A_062__D4_4.flac` | `A_062__D4_2.flac` |
| 65        | `A_065__F4_4.flac` | `A_065__F4_2.flac` |
| 71        | `A_071__B4_4.flac` | `A_071__B4_2.flac` |
| 76        | `A_076__E5_4.flac` | `A_076__E5_2.flac` |
| 81        | `A_081__A5_4.flac` | `A_081__A5_2.flac` |

For browser playback, these two layers were resampled to 32 kHz, tuned to A440,
shortened to three seconds with a 350 ms fade-out, and peak-normalized.

Two more touch levels use the same recordings and license. For each row above,
`<MIDI note>-soft.wav` uses the corresponding file ending in `_5.flac`. From
MIDI 45 through 65, `<MIDI note>-medium.wav` uses the file ending in `_3.flac`.
For example, `62-soft.wav` and `62-medium.wav` use `A_062__D4_5.flac` and
`A_062__D4_3.flac`. The higher keys have three distinct dynamics in the player.

The additional takes were resampled to 32 kHz, tuned to A440, shortened to
2.9 seconds with a 320 ms fade-out, level matched over the first 200 ms with
a peak ceiling and dithered. All files are mono, 16-bit PCM WAV.
