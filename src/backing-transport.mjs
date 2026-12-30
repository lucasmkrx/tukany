// SPDX-License-Identifier: MPL-2.0
import { arrange } from './backing-grooves.mjs';

// Queue one beat at a time against the audio clock. Timer jitter must not move
// the notes, and an edit to the tempo must not wait for the entire chart.
export function backingTransport(
  context,
  band,
  {
    bars,
    groove,
    bpm,
    start,
    variant = 0,
    intensity = 1,
    take = 0,
    jam = 'song',
    pass = 0,
  },
) {
  let time = context.currentTime + 0.075;
  let step = start * 4;
  let tempo = bpm;
  const marks = [];
  let audible, queued;
  function schedule() {
    const now = context.currentTime;
    // Resume from the next beat after device sleep, without a burst of old notes.
    if (time < now - 0.04) time = now + 0.035;
    while (time < now + 0.14) {
      // A take can have a different chart length. Keep the same audio
      // clock and effects tails, then land the new tonic on beat one.
      if (queued && step % 4 === 0) {
        ({ bars, take, jam = 'song' } = queued);
        queued = null;
        step = pass = 0;
      }
      const bar = Math.floor(step / 4) % bars.length;
      const beat = step % 4;
      if (step && !bar && !beat) pass++;
      const seconds = 60 / tempo;
      const events = arrange({
        chord: bars[bar],
        nextChord: queued?.bars[0] ?? bars[(bar + 1) % bars.length],
        length: bars.length,
        take,
        groove,
        bar,
        pass,
        bpm: tempo,
        variant,
        intensity,
      });
      for (const event of events) {
        if (Math.floor(event.step / 4) !== beat) continue;
        const onset = time + event.offset - beat * seconds;
        band.play(event, onset);
      }
      // Only the audible beat changes the chart and fretboard. An offbeat
      // bass pickup belongs to the same chord as the preceding beat.
      if (marks.length === 48) marks.shift();
      marks.push({ time, seconds, bar, beat, pass, take, jam });
      time += seconds;
      step++;
    }
  }
  // Audio hardware may still be playing the previous beat at currentTime.
  function outputTime() {
    const now = context.currentTime;
    const stamp = context.getOutputTimestamp?.();
    // Some output devices return a zero position with a fresh timestamp,
    // or timestamps from another clock. Neither should freeze the chart.
    if (stamp?.performanceTime > 0 && stamp.contextTime > 0) {
      const heard =
        stamp.contextTime + (performance.now() - stamp.performanceTime) / 1000;
      if (Math.abs(heard - now) <= 1) return Math.min(now, heard);
    }
    const latency = context.outputLatency;
    return latency > 0 && latency <= 1 ? now - latency : now;
  }
  function position(heard = outputTime()) {
    let latest;
    while (marks.length && marks[0].time <= heard) latest = marks.shift();
    if (latest) audible = latest;
    return latest;
  }
  return {
    schedule,
    position,
    outputTime,
    beatProgress(heard = outputTime()) {
      // A tempo change only affects beats that haven't been scheduled yet.
      if (!audible) return 0;
      return Math.min(1, Math.max(0, (heard - audible.time) / audible.seconds));
    },
    queueTake(next) {
      queued = next;
    },
    cancelTake() {
      // A downbeat already scheduled in the audio lookahead still has to
      // play. A vamp and a song can share the same progression index.
      queued = null;
      return { take, jam };
    },
    setGroove(index, level) {
      // Keep the beat and bar in flight. The next unscheduled beat uses the new feel.
      variant = index;
      intensity = level;
    },
    setTempo(value) {
      tempo = value;
    },
  };
}

export function startBacking(context, band, settings, show, onFailure, drawMeter) {
  const clock = backingTransport(context, band, settings);
  let interval,
    frame,
    lastDraw = 0;
  function syncPosition(heard) {
    const mark = clock.position(heard);
    if (mark) show(mark.bar, mark.beat, mark.pass, mark);
  }
  function paint(now) {
    const heard = clock.outputTime();
    syncPosition(heard);
    if (drawMeter && now - lastDraw >= 50) {
      drawMeter(clock.beatProgress(heard));
      lastDraw = now;
    }
    frame = requestAnimationFrame(paint);
  }
  function tick() {
    try {
      clock.schedule();
      // Frames can be throttled independently of audio. Each mark is
      // consumed once, by whichever callback first sees the audible beat.
      syncPosition();
    } catch (error) {
      onFailure(error);
    }
  }
  clock.schedule();
  interval = setInterval(tick, 25);
  paint();
  return {
    queueTake: clock.queueTake,
    cancelTake: clock.cancelTake,
    setTempo: clock.setTempo,
    setGroove: clock.setGroove,
    stop() {
      clearInterval(interval);
      cancelAnimationFrame(frame);
      band.dispose();
    },
  };
}
