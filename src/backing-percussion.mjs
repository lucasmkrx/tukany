// SPDX-License-Identifier: MPL-2.0

// Keep both halves of the cross-stick figure intact. The foot closes the
// hats on two and four, freeing the stick for a light pickup.
function bossa(drum, variant, odd, phrase, light, strong, motif) {
  const samba = variant === 2;
  const sticks = samba
    ? [
        [0, 3, 6, 10, 13],
        [3, 7, 10, 12],
      ]
    : [
        [0, 6, 12],
        [4, 10],
      ];
  for (const s of sticks[odd]) {
    const accent = s === 6 || s === 10;
    drum(s, 'rim', (variant === 1 ? 0.42 : 0.55) * (accent ? 1.08 : 0.94), 0.009);
  }
  const pickup = (samba ? [9, 5, 13, 1] : [11, 7, 13, 3])[motif];
  for (let s = 0; s < 16; s += 2) {
    if (light && s % 8 === 6) continue;
    if (!light && s === 14 && phrase.end) {
      drum(s, phrase.lift && samba ? 'bell' : 'loose', 0.21);
      continue;
    }
    const accent = s % 4 ? 0.18 : 0.27;
    if (!light && s % 8 === 4) drum(s, 'pedal', variant === 1 ? 0.33 : 0.42, 0.002);
    else drum(s, 'hat', accent * (variant === 1 ? 0.84 : 1), 0.003, 3);
    if (
      !light &&
      ((samba && s % 4) ||
        (strong && !(s % 4)) ||
        (phrase.response && odd && s + 1 === pickup))
    )
      drum(s + 1, 'hat', 0.13, 0.003, 3);
  }
}

// Shape the kick against each style's bass line. The bass guitar can drop
// out for a bass player, so keep its pulse audible even with a light touch.
function kickLevel(groove, variant, step) {
  if (groove === 'swing' && variant === 0) {
    // Feather the walking quarters underneath the ride.
    return step === 0 ? 0.36 : step === 8 ? 0.32 : 0.27;
  }
  if (groove === 'bossa') {
    // Samba spans two duple figures per bar. Give the open surdo accent
    // to their second beats. The slower bossa pulse is gentler and wider.
    if (variant === 2) return step % 4 ? 0.32 : step % 8 ? 0.62 : 0.46;
    return (variant === 1 ? 0.84 : 1) * (step === 8 ? 0.56 : step ? 0.38 : 0.5);
  }
  if (groove === 'metal' && variant === 2) {
    // Equal weight from both feet with a slight quarter-note accent.
    return step % 2 ? 0.68 : step % 4 ? 0.73 : 0.79;
  }
  const weight = { swing: 0.54, soul: 0.85, metal: 0.9 }[groove] ?? 1;
  return weight * (step === 0 ? 1 : step % 2 ? 0.68 : step % 4 ? 0.79 : 0.93);
}

// Leave beats two and four to the foot. The left hand plays a short
// syncopated answer against the ride's skip beat.
function swing(drum, variant, odd, phrase, light, strong, motif) {
  const ride = variant === 1 ? [0, 4, 8, 12, 14] : [0, 4, 6, 8, 12, 14];
  for (const s of ride) {
    if (phrase.end && !light && s === 14) continue;
    if (phrase.lift && phrase.response && !light && s === 8) drum(s, 'bell', 0.34);
    else drum(s, 'ride', s % 4 ? 0.29 : s % 8 ? 0.49 : 0.42, 0, 2);
  }
  for (const s of [4, 12]) drum(s, 'pedal', 0.48);
  const comp = [
    [6, 10, 2, 6],
    [10, 2, 6, 2],
    [2, 6, 2, 10],
    [6, 2, 10, 6],
  ][motif][odd + (phrase.response ? 2 : 0)];
  drum(comp, 'snare', phrase.response ? 0.39 : 0.33, 0.008, 2);
  if (light) return;
  drum(odd ? 8 : 4, 'ghost', 0.21, 0.009, 2);
  if (variant === 2 && phrase.response) drum(5, 'ghost', 0.17, 0.004, 2);
  if (strong) drum(comp === 2 ? 10 : 2, 'ghost', 0.24, 0.004, 2);
  if (phrase.end) {
    if (motif % 2) drum(13, 'ghost', 0.21, 0.003, 2);
    if (phrase.lift) drum(14, 'tom2', 0.39);
    else drum(14, 'snare', 0.46, 0.005, 2);
  }
}

// Short pickups after the last backbeat of a complete form. The drummer
// leaves the cymbal to reach the toms, and never subdivides a shuffled
// upbeat into straight sixteenths.
function pickup(drum, groove, motif, shuffle) {
  if (shuffle) {
    if (motif % 2) drum(13, 'ghost', 0.26, 0.004, 2);
    if (motif < 2) drum(14, 'snare', 0.57, 0.005, 2);
    else drum(14, 'tom2', 0.59);
  } else if (groove === 'soul') {
    if (motif % 2) drum(13, 'ghost', 0.17, 0.008, 2);
    drum(14, motif < 2 ? 'tom2' : 'loose', motif < 2 ? 0.4 : 0.21, 0.008);
  } else if (groove === 'funk') {
    drum(13, 'ghost', 0.19, 0.004, 2);
    if (motif % 2) drum(14, 'open', 0.22, 0.003);
    else drum(14, 'snare', 0.49, 0.006, 2);
    if (motif >= 2) drum(15, 'ghost', 0.24, 0.005, 2);
  } else {
    const power = groove === 'metal' ? 1 : 0.89;
    if (motif % 2) drum(13, 'snare', 0.48 * power, 0.002, 2);
    if (motif < 2) drum(14, 'tom1', 0.63 * power);
    else drum(14, 'snare', 0.69 * power, 0.002, 2);
    if (motif !== 2) drum(15, 'tom2', 0.76 * power);
  }
}

export function playDrums({
  drum,
  groove,
  bar,
  pass,
  take,
  variant,
  intensity,
  kickSteps,
  shuffle,
  phrase,
}) {
  const light = intensity === 0,
    strong = intensity === 2;
  const blues = groove === 'blues',
    funk = groove === 'funk',
    soul = groove === 'soul';
  const metal = groove === 'metal',
    heavy = metal || groove === 'rock';
  const odd = bar % 2;
  const motif = (phrase.cycle + take) % 4;
  for (const s of kickSteps) drum(s, 'kick', kickLevel(groove, variant, s), 0, 2);
  if (groove === 'bossa') return bossa(drum, variant, odd, phrase, light, strong, motif);
  if (groove === 'swing') return swing(drum, variant, odd, phrase, light, strong, motif);

  // Only the player's variant can change the location of the backbeat.
  const half = variant === 1 && (heavy || soul);
  for (const s of half ? [8] : [4, 12]) {
    if (soul && variant !== 2) drum(s, 'rim', s === 4 ? 0.61 : 0.69, 0.017);
    else drum(s, 'snare', s === 12 ? 0.9 : 0.94, heavy ? 0.004 : 0.012, 2);
  }

  const fill = !light && phrase.end;
  const answer = odd && phrase.response;
  const build = phrase.section === 1 || phrase.turnaround;
  const ride = !light && (metal || (phrase.lift && (blues || heavy)));
  const sparse = (metal && variant !== 2) || (funk && variant === 1);
  const accent = [6, 10, 14, 2][motif];
  const skip = [3, 9, 5, 7][(motif + odd + pass) % 4];
  // Open the hat with the last syncopated kick of a funk answer. A rock
  // drummer can set up the fill one bar early without moving the backbeat.
  const opening = funk ? (kickSteps.findLast((s) => s % 4 === 2) ?? accent) : 14;
  const swell = groove === 'rock' && phrase.turnaround && !phrase.end;
  for (let s = 0; s < 16; s++) {
    if (fill && s > 12) break;
    if (s % 2) {
      if (light) continue;
      if (blues && variant === 1 && s % 4 === 1) {
        if (ride) drum(s, 'ride', 0.17, 0, 2);
        else drum(s, 'hat', 0.14, 0.003, 3);
      }
      if (funk && variant !== 1 && (s === skip || (variant === 2 && s === skip + 6)))
        drum(s, 'hat', 0.14, 0.005, 3);
      continue;
    }
    if (s % 4 && (light || (sparse && s !== (funk ? opening : accent)))) continue;
    if (!s && phrase.start && phrase.lift && !light && (heavy || blues)) {
      if (heavy) drum(s, metal ? 'china' : 'crash', 0.26);
      else drum(s, 'crash', 0.18);
    } else if (ride) {
      if (s === 8 && answer && !fill) drum(s, 'bell', heavy ? 0.42 : 0.33);
      else drum(s, 'ride', s % 4 ? 0.25 : 0.45, 0, 2);
    } else if (!light && !fill && (answer || swell) && s === opening) {
      drum(s, soul || build ? 'loose' : 'open', 0.22, 0.003);
    } else {
      const level = s % 4 ? 0.22 : s % 8 ? 0.28 : 0.36;
      const push = s === accent && phrase.response ? 1.23 : 1;
      drum(s, 'hat', level * push * (soul ? 0.98 : 1.15), 0.003, 3);
    }
  }

  if (light) return;
  // A quiet reply moves around the fixed backbeats. In the blues this
  // sits on a triplet, in funk it falls on a slipped sixteenth.
  if (blues) {
    const step = phrase.response ? [9, 2, 10, 5][motif] : odd ? 2 : 10;
    drum(step, 'ghost', 0.18, 0.006, 2);
  } else if (funk || soul) {
    // Slip ghost notes into the gaps in the kick pattern. Leave beat four
    // clear for a pickup or a quiet answer to the last backbeat.
    const reply = funk ? [5, 7, 9, 3] : [9, 3, 5, 7];
    const step = phrase.response ? reply[(motif + odd) % 4] : odd ? 9 : 3;
    const first = [step, 5, 9, 3, 1].find((s) => !kickSteps.includes(s));
    drum(first, 'ghost', 0.17, 0.006, 2);
    if (strong) {
      const next = [half ? 7 : 11, 9, 7, 3, 1].find(
        (s) => s !== first && !kickSteps.includes(s),
      );
      drum(next, 'ghost', 0.21, 0.003, 2);
    }
    if (funk && variant !== 1 && answer && !fill) drum(15, 'ghost', 0.2, 0.005, 2);
  } else if (phrase.response && !fill && (odd || build)) {
    drum(half ? 6 : accent, 'ghost', 0.25, 0.003, 2);
  }
  if (strong && !funk && !soul)
    drum(half ? 7 : blues ? 6 : 11, 'ghost', heavy ? 0.27 : 0.21, 0.003, 2);
  if (fill) pickup(drum, groove, motif, shuffle);
}
