# Electric guitar

## Fretted notes and palm mutes

The left and right guitar parts use individual direct-input notes from players
P1 and P2 of [Guitar-TECHS, version 1](https://zenodo.org/records/14963133).
Hegel Emmanuel Pedroza Villalobos, Termeh Taheri, Wallace Abreu, Ryan Corey
and Iran R. Roman released these recordings under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The source paper is Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman,
[Guitar-TECHS: An Electric Guitar Dataset Covering Techniques, Musical Excerpts,
Chords and Scales Using a Diverse Array of Hardware](https://guitar-techs.github.io/),
IEEE ICASSP 2025, pp. 1–5.

For each player, the sustained samples use `directinput_allsinglenotes.wav`
from the corresponding `singlenotes` archive. The muted samples come from
`directinput_PalmMute.wav` in the `techniques` archive. Each filename ends in
the MIDI pitch and player number. The source exercises start at the open low
E, with a separate four-second slot per fret and 23 slots per string.

| Local filename pattern      | String            | MIDI notes                     |
| --------------------------- | ----------------- | ------------------------------ |
| `<pitch>-<player>.wav`      | Low E             | 40, 41, 43, 45, 47, 48, 50     |
| `a-<pitch>-<player>.wav`    | A                 | 45, 47, 49, 51, 53, 55, 57, 59 |
| `<pitch>-<player>.wav`      | D                 | 51, 52, 54, 55, 57, 59, 61, 64 |
| `mute-<pitch>-<player>.wav` | Low E, palm muted | 40 through 52                  |

Tukany isolated each attack, removed sub-bass, corrected pitch and adjusted
tone, sustain and level. Each note includes a quiet layer of filtered bridge
pickup sound from the closest FreePats pitch below. The tails fade out.
The 46 ringing notes last 2.15 seconds and the 26 mutes last 360 ms.
These edits are distributed under CC BY 4.0. All notes are mono 16-bit PCM
WAV files at 32 kHz. The player applies the amp and speaker processing live.

## Bridge pickup

The two takes of each note come from [FreePats Electric Guitar FSBS (direct)](https://github.com/freepats/electric-guitar-FSBS-direct/tree/4c1d54601836c3e1a262b0bb0f3dea0c0a881ad3), version 2022-09-11. FreePats recorded the bridge pickup of a Fender electric guitar directly into an audio interface and released the recordings under [CC0 1.0 Universal](https://github.com/freepats/electric-guitar-FSBS-direct/blob/4c1d54601836c3e1a262b0bb0f3dea0c0a881ad3/LICENSE.txt).

The separate low C alternates, `36-1.wav` and `36-2.wav`, use FreePats alone.
For the other notes the bridge layer adds pick detail between 1.1 and 5.9 kHz.
The table lists the pitch references and source takes from the
[samples/bridge folder](https://github.com/freepats/electric-guitar-FSBS-direct/tree/4c1d54601836c3e1a262b0bb0f3dea0c0a881ad3/samples/bridge).

| MIDI pitch | FreePats files                    |
| ---------- | --------------------------------- |
| 36         | `C2_s1_01.wav`, `C2_s1_02.wav`    |
| 40         | `E2_s1_01.wav`, `E2_s1_02.wav`    |
| 41         | `F2_s1_01.wav`, `F2_s1_02.wav`    |
| 45         | `A2_s2_01.wav`, `A2_s2_02.wav`    |
| 48         | `C3_s2_01.wav`, `C3_s2_02.wav`    |
| 50         | `D3_s3_01.wav`, `D3_s3_02.wav`    |
| 52         | `E3_s3_01.wav`, `E3_s3_02.wav`    |
| 55         | `G3_s4_01.wav`, `G3_s4_02.wav`    |
| 59         | `B3_s5_01.wav`, `B3_s5_02.wav`    |
| 64         | `E4_s6_01.wav`, `E4_s6_02.wav`    |
| rock       | Jesters Emerald Pack 1.0, patch 2 |
| rock       | Jesters Emerald Pack 1.0, patch 3 |
| metal      | Jesters Brutal Pack 1.0, patch 1  |
| metal      | Jesters Brutal Pack 1.0, patch 6  |

## Cabinet impulse responses

Bastian Karschewski of Jester Dyne Productions measured two 4×12 guitar cabinets. Rock uses the Marshall 1960AX from the [Emerald pack](https://www.jester-dyne-productions.com/emerald-ir-pack/). Metal uses the modified Behringer BG412S from the [Brutal pack](https://www.jester-dyne-productions.com/brutal-ir-pack/). These speaker and microphone responses are dedicated to the public domain under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The [BellyDSP manifest](https://github.com/SeanSnaider/BellyDSP/blob/6100f85509d9cb4f4e352b0f6551c9857bd09c85/content/manifest.json) identifies the original patches and records the dedication from the included handbooks.

The local filters use the first 95 ms of each 48 kHz response. They have matched polarity and levels with a 25 ms taper at the end. Each is a mono 16-bit PCM WAV.

| Local filter      | Jester Dyne source                | Archived recording                                                                                                                                                                                                                       |
| ----------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `rock-left.wav`   | Jesters Emerald Pack 1.0, patch 2 | [Vintage 4x12, dynamic, upper, var. 2.wav](https://github.com/SeanSnaider/BellyDSP/blob/6100f85509d9cb4f4e352b0f6551c9857bd09c85/content/irs/Vintage%204x12/Vintage%204x12%2C%20dynamic%2C%20upper%2C%20var.%202.wav)                    |
| `rock-right.wav`  | Jesters Emerald Pack 1.0, patch 3 | [Vintage 4x12, dynamic, upper, var. 3.wav](https://github.com/SeanSnaider/BellyDSP/blob/6100f85509d9cb4f4e352b0f6551c9857bd09c85/content/irs/Vintage%204x12/Vintage%204x12%2C%20dynamic%2C%20upper%2C%20var.%203.wav)                    |
| `metal-left.wav`  | Jesters Brutal Pack 1.0, patch 1  | [Modern 4x12, dynamic, bright 60 W, var. 1.wav](https://github.com/SeanSnaider/BellyDSP/blob/6100f85509d9cb4f4e352b0f6551c9857bd09c85/content/irs/Modern%204x12/Modern%204x12%2C%20dynamic%2C%20bright%2060%20W%2C%20var.%201.wav)       |
| `metal-right.wav` | Jesters Brutal Pack 1.0, patch 6  | [Modern 4x12, blend, 75 W + bright 60 W, 1.wav](https://github.com/SeanSnaider/BellyDSP/blob/6100f85509d9cb4f4e352b0f6551c9857bd09c85/content/irs/Modern%204x12/Modern%204x12%2C%20blend%2C%2075%20W%20%2B%20bright%2060%20W%2C%201.wav) |
