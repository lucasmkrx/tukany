# Roadmap

These are proposed checks and experiments for future releases.

## Next priorities

- Maintain the browser regression suite as controls evolve. Extend coverage when
  new user flows or reproduced browser failures justify it.
- Run structured usability sessions with players who know TAB but little theory.
  Ask them to find A minor pentatonic on the [scale chart](https://tukany.com/scale-chart/),
  open it on bass and print a chart with one position highlighted. Then ask
  for the same scale in all 12 keys and a comparison of several scales on A.
  Record which download they choose and where the wording slows them down.
- Test printed charts at actual size in grayscale on A4 and US Letter. Include
  a left-handed bass route, a seven-string guitar position and a tuning that
  needs the TAB exercise. Check that players can identify the root, find the
  starting fret and follow the exercise without the screen.
- After a release, follow the [discovery checks](discovery.md) across all six
  languages. Review the questions that bring players to each chart. When
  players repeatedly need a missing detail, add a worked example and a
  practice link, then check the translated versions.
- Broaden physical-device checks beyond the automated Chromium, Firefox, and WebKit
  engines, including mobile keyboards and screen readers,
  and address findings from a formal accessibility audit.
- Measure startup, note-generation latency, and larger PDF exports on documented
  hardware before setting or advertising performance targets.

## Possible extensions

- Add reviewed contextual explanations and chord-tone practice workflows without
  implying that a root/scale label alone determines what fits a backing track.
- Have players compare the backing styles and individual fretboard sounds on
  phone speakers, headphones and external speakers. Measure the delay from the
  first press of Play to the first audible beat on mobile connections.

New catalog entries and tunings should include exact intervals or sounding pitches
and a reliable source. See [Contributing](../CONTRIBUTING.md).
