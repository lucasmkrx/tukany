# Acoustic archtop guitar

These isolated plucks come from [Shinyguitar](https://github.com/sfzinstruments/karoryfer.shinyguitar)
by Karoryfer Lecolds (2015, 2018), played and mapped by D. Smolken.
The [original recordings](https://github.com/sfzinstruments/karoryfer.shinyguitar/tree/57243cca85277dbcc120ce17c6178032f93c80f3/Samples/acoustic)
and these edits are available under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
See the [upstream dedication](https://github.com/sfzinstruments/karoryfer.shinyguitar/blob/57243cca85277dbcc120ce17c6178032f93c80f3/LICENSE).

Each `<MIDI>-<touch><take>.wav` uses the microphone track
`Samples/acoustic/<note>_vl<layer>_rr<take>_1.wav`. The `soft` and `normal`
touches use layers 1 and 2 respectively. Both keep takes 1 and 2. For example,
`60-normal2.wav` comes from `c4_vl2_rr2_1.wav`.

| MIDI | Note  | MIDI | Note  | MIDI | Note  |
| ---- | ----- | ---- | ----- | ---- | ----- |
| 45   | `a2`  | 57   | `a3`  | 69   | `a4`  |
| 48   | `c3`  | 60   | `c4`  | 72   | `c5`  |
| 51   | `eb3` | 63   | `eb4` | 75   | `eb5` |
| 54   | `gb3` | 66   | `gb4` | 78   | `gb5` |

For the browser sampler, the recordings were high-passed at 63 Hz, low-passed
between 2.2 and 8.8 kHz to soften pick noise, tuned to A440 and resampled
to 32 kHz. Each pluck has a 1 ms fade-in and 300 ms fade-out. Files below
MIDI 63 last 1.56 seconds, and higher notes last 1.43 seconds. Levels were
matched over the first 180 ms with a peak ceiling, then dithered to mono
16-bit PCM WAV.
