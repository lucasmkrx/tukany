// SPDX-License-Identifier: MPL-2.0

import { test, expect } from './practice-test.mjs';

const url =
  '/?instrument=guitar&strings=6&tuning=guitar-standard&frets=24&root=0&scale=major&range=full';
const black = 'rgb(0, 0, 0)';
const white = 'rgb(255, 255, 255)';
const boardPitches = (page, filter = '') =>
  page
    .locator(`#board .note${filter}`)
    .evaluateAll((notes) =>
      [...new Set(notes.map((note) => Number(note.dataset.midi)))].sort((a, b) => a - b),
    );
const staffPitches = (page, filter = '') =>
  page
    .locator(`#staff-notation [data-staff-midi]${filter}`)
    .evaluateAll((notes) => notes.map((note) => Number(note.dataset.staffMidi)));

function luminance(rgb) {
  const [r, g, b] = rgb.match(/[\d.]+/g).map((channel) => {
    const s = Number(channel) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

async function expectStaffColors(page, monochromeInk) {
  const dark = (await page.locator('html').getAttribute('data-theme')) === 'dark';
  const staffInk = await page
    .locator('.staff-score')
    .evaluate((score) => getComputedStyle(score).color);
  const paper = await page
    .locator('.staff-clef-column')
    .evaluate((svg) => getComputedStyle(svg).backgroundColor);
  const contrast = (color) => {
    const a = luminance(color) + 0.05;
    const b = luminance(paper) + 0.05;
    return Math.max(a, b) / Math.min(a, b);
  };
  const pitches = await page
    .locator('#staff-notation [data-staff-midi]')
    .evaluateAll((notes) =>
      notes.map((note) => {
        const midi = note.dataset.staffMidi;
        const head = getComputedStyle(note.querySelector('.staff-notehead'));
        const stem = getComputedStyle(note.querySelector('.staff-stem'));
        const letters = [...note.querySelectorAll('.staff-label')];
        const fret = document.querySelector(
          `#board [data-midi="${midi}"]:not(.muted):not(.outside)`,
        );
        return {
          midi,
          fill: head.fill,
          headStroke: head.stroke,
          accidental: note
            .querySelector('.staff-notehead')
            .classList.contains('accidental-pitch'),
          stemColor: stem.fill,
          stemStroke: stem.stroke,
          writtenLetter: note.querySelector('title').textContent,
          letters: letters.map((letter) => letter.textContent),
          letterColor: letters.length ? getComputedStyle(letters[0]).fill : null,
          opacity:
            Number(head.fillOpacity) *
            Number(head.opacity) *
            Number(getComputedStyle(note).opacity),
          fretColor: fret && getComputedStyle(fret).backgroundColor,
        };
      }),
    );
  for (const pitch of pitches) {
    const active = !monochromeInk && pitch.fretColor;
    const expectedInk = monochromeInk ?? pitch.fretColor;
    expect(pitch.headStroke, `notehead border at MIDI ${pitch.midi}`).toBe(
      active
        ? pitch.accidental
          ? dark
            ? 'rgb(34, 33, 36)'
            : black
          : staffInk
        : 'none',
    );
    expect(pitch.letters, `pitch label at MIDI ${pitch.midi}`).toEqual([
      pitch.writtenLetter,
    ]);
    if (expectedInk) {
      expect(pitch.fill, `notehead color at MIDI ${pitch.midi}`).toBe(expectedInk);
      expect(pitch.stemColor, `neutral stem at MIDI ${pitch.midi}`).toBe(staffInk);
      expect(['none', staffInk], `neutral stem stroke at MIDI ${pitch.midi}`).toContain(
        pitch.stemStroke,
      );
      expect(pitch.opacity, `full opacity at MIDI ${pitch.midi}`).toBe(1);
    } else {
      expect(
        pitch.opacity,
        `inactive MIDI ${pitch.midi} remains visible`,
      ).toBeGreaterThan(0);
      expect(pitch.opacity, `inactive MIDI ${pitch.midi} is faded`).toBeLessThan(1);
    }
    expect(
      contrast(pitch.letterColor),
      `label contrast at MIDI ${pitch.midi}`,
    ).toBeGreaterThanOrEqual(4.5);
    const outline = pitch.headStroke === 'none' ? 0 : contrast(pitch.headStroke);
    expect(
      Math.max(contrast(pitch.fill), outline),
      `note boundary at MIDI ${pitch.midi}`,
    ).toBeGreaterThanOrEqual(3);
  }
}

test('staff keeps every pitch in place and highlights only the selected fingering', async ({
  page,
}) => {
  await page.goto(url);
  await expect(page.locator('#staff-notation').getByRole('toolbar')).toBeVisible();
  const overview = await staffPitches(page);
  expect(overview.length).toBeLessThan((await boardPitches(page)).length);
  await expectStaffColors(page, black);

  const geometry = () =>
    page
      .locator('.staff-note')
      .evaluateAll((nodes) =>
        nodes.map((n) => [
          n.getAttribute('transform'),
          n.querySelector('.staff-label').textContent,
          n.querySelector('.staff-note-target').getAttribute('width'),
        ]),
      );
  const initial = await geometry();
  const union = new Set();
  const brackets = page.locator('#board [data-pattern]');
  for (let i = 0; i < (await brackets.count()); i++) {
    await brackets.nth(i).click();
    const pitches = await boardPitches(page, ':not(.muted)');
    expect(await staffPitches(page)).toEqual(overview);
    expect(await geometry()).toEqual(initial);
    expect(await staffPitches(page, '.is-muted')).toEqual(
      overview.filter((midi) => !pitches.includes(midi)),
    );
    expect(await staffPitches(page, '.is-in-pattern')).toEqual(pitches);
    pitches.forEach((midi) => union.add(midi));
    await expectStaffColors(page);
    await brackets.nth(i).click();
  }
  expect(overview).toEqual([...union].sort((a, b) => a - b));
  expect(await staffPitches(page)).toEqual(overview);

  await expect(
    page.locator('.staff-note.is-muted, .staff-note.is-in-pattern'),
  ).toHaveCount(0);
  await page.locator('#allNotes').check();
  expect(await staffPitches(page)).toEqual(overview);
  const extra = page.locator('#board [data-midi="42"]').first();
  await extra.click();
  expect(await staffPitches(page, '.is-outside.is-selected')).toEqual([42]);
  expect(await staffPitches(page)).toHaveLength(overview.length + 1);
  await page.locator('#board [data-midi="43"]').first().click();
  expect(await staffPitches(page)).toEqual(overview);
});

test('selected patterns outline white notes and keep stems neutral in either theme', async ({
  page,
}) => {
  await page.goto(url);
  await page.getByRole('radio', { name: 'G', exact: true }).check();
  await page.locator('#allNotes').check();
  const bracket = page.locator('#board [data-pattern="caged-major-1"]');
  const sharpNote = page.locator('#staff-notation [data-staff-midi="42"]');
  const sharp = sharpNote.locator('.staff-notehead');
  const sharpFret = page.locator('#board [data-midi="42"]:not(.muted)').first();
  const sharpDot = page.locator('#formula-degrees [data-pitch="6"] .color-dot');
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const ink =
      theme === 'light'
        ? black
        : await page
            .locator('.staff-lines')
            .first()
            .evaluate((lines) => getComputedStyle(lines).stroke);
    await expectStaffColors(page, ink);
    await bracket.click();
    const sharpColor = theme === 'light' ? white : 'rgb(238, 234, 228)';
    await expect(sharp).toHaveCSS('fill', sharpColor);
    await expect(sharpFret).toHaveCSS('background-color', sharpColor);
    await expect(sharpDot).toHaveCSS('background-color', sharpColor);
    if (theme === 'light') {
      await expect(sharpFret).toHaveCSS('color', 'rgb(37, 35, 35)');
      await expect(sharpFret).toHaveCSS('--rim-color', '#000');
      await expect(sharpFret).toHaveCSS('--rim-width', '1px');
      await expect(sharpDot).toHaveCSS('box-shadow', /rgb\(0, 0, 0\).*1px.*inset/);
      await expect(sharpNote.locator('.staff-label')).toHaveCSS('fill', ink);
    }
    await expect(sharpNote.locator('.staff-label')).toHaveText('F♯3');
    await expect(sharpNote.locator('.staff-accidental')).toHaveCount(0);
    await expect(page.locator('#staff-notation [data-staff-midi="40"]')).toHaveCount(0);
    await expectStaffColors(page);
    await bracket.click();
    await expectStaffColors(page, ink);
  }
});

test('the instrument clef aligns with its written pitch and carries the key signature', async ({
  page,
}) => {
  await page.goto(url);
  const staff = page.locator('#staff-notation');
  async function expectSignature(pitch, clef = 'treble') {
    await expect(staff.locator('.staff-key-signature')).toHaveCount(1);
    const sign = staff.locator(`.staff-key-signature[data-clef="${clef}"] [data-pitch]`);
    await expect(sign).toHaveCount(1);
    await expect(sign).toHaveAttribute('data-pitch', pitch);
    await expect(sign).toBeVisible();
  }
  async function expectClef(clef, anchorMidi) {
    const glyph = staff.locator('.staff-clef');
    await expect(glyph).toHaveCount(1);
    await expect(glyph).toHaveAttribute('data-clef', clef);
    const alignment = await staff.evaluate((element, midi) => {
      const screenY = (shape, point) => point.matrixTransform(shape.getScreenCTM()).y;
      const originY = (selector) =>
        screenY(element.querySelector(selector), new DOMPoint(0, 0));
      const headerLines = element.querySelector('.staff-clef-column .staff-lines');
      const noteLines = element.querySelector('.staff-notes-svg .staff-lines');
      return {
        lineCount: headerLines.getAttribute('d').match(/M/g).length,
        clef: originY('.staff-clef') - originY(`[data-staff-midi="${midi}"]`),
        seam:
          screenY(noteLines, noteLines.getPointAtLength(0)) -
          screenY(headerLines, headerLines.getPointAtLength(0)),
      };
    }, anchorMidi);
    expect(alignment.lineCount).toBe(5);
    expect(alignment.clef).toBeCloseTo(0, 0);
    expect(alignment.seam).toBeCloseTo(0, 0);
  }
  const inline = (midi) => staff.locator(`[data-staff-midi="${midi}"] .staff-accidental`);
  await expect(staff.locator('.staff-key-signature [data-pitch]')).toHaveCount(0);
  await expectClef('treble', 55); // Sounding G3 is written on the G4 line.
  await page.getByRole('radio', { name: 'G', exact: true }).check();
  await expectSignature('F♯');
  await expect(inline(42)).toHaveCount(0);
  await page.locator('#allNotes').check();
  await page.locator('#board [data-midi="41"]').first().click();
  await expect(inline(41)).toHaveAttribute('data-sign', '♮');
  await expect(inline(42)).toHaveAttribute('data-sign', '♯');

  await page.locator('#allNotes').uncheck();
  await page.getByRole('radio', { name: 'D', exact: true }).check();
  await page.locator('#scale-results [data-scale="harmonic-minor"]').click();
  await expectSignature('B♭');
  await expect(inline(46)).toHaveCount(0);
  await expect(inline(49)).toHaveAttribute('data-sign', '♯');
  await page.locator('#language').selectOption('es');
  await page.reload();
  await expect(staff.getByRole('toolbar')).toHaveAccessibleName(
    /Pentagrama en clave de sol/,
  );
  await expectSignature('B♭');
  await expect(inline(49)).toHaveAttribute('data-sign', '♯');
  await page.locator('#instrument-toggle').click();
  await page.locator('#instrument label:has(input[value="bass"])').click();
  await expect(staff.getByRole('toolbar')).toHaveAccessibleName(
    /Pentagrama en clave de fa/,
  );
  await expectClef('bass', 41); // Sounding F2 is written on the F3 line.
  await expectSignature('B♭', 'bass');
});

test('the exact octave stays selected after the staff and fretboard rings fade', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(url);
  const selected = page.locator('#staff-notation .is-selected');
  const target = selected.locator('.staff-note-target');
  const ring = selected.locator('.staff-note-ring');
  const clear = 'rgba(0, 0, 0, 0)';
  const range = await page.locator('#staff-range').innerText();
  await expect(selected).toHaveCount(0);
  await page.locator('#board [data-midi="48"]').first().click();
  await expect(selected).toHaveAttribute('data-staff-midi', '48');
  await expect(selected.locator('title')).toHaveText('C4');
  await expect(page.locator('#staff-details')).toContainText('Written C4');
  const highE = page.locator('#board [data-row="0"][data-fret="0"]');
  const original = await highE.evaluate((note) => getComputedStyle(note).backgroundColor);
  await highE.click();
  await expect(selected).toHaveAttribute('data-staff-midi', '64');
  await expect(selected).toHaveClass(/\bsounding\b/);
  await expect(target).not.toHaveCSS('fill', clear);
  await expect(selected.locator('.staff-underline')).toHaveCSS('fill', black);
  await expect(page.locator('#staff-range')).toHaveText(range);
  await expect(ring).toHaveCSS('stroke', black);
  await expect(highE).toHaveClass(/\bsounding\b/);
  await expect(highE).toHaveCSS('background-color', original);
  const fretRing = () =>
    highE.evaluate((note) => {
      const style = getComputedStyle(note, '::before');
      return {
        border: style.borderTopStyle,
        color: style.borderTopColor,
        shadows: [style.boxShadow, getComputedStyle(note, '::after').boxShadow],
      };
    });
  expect(await fretRing()).toEqual({
    border: 'solid',
    color: black,
    shadows: ['none', 'none'],
  });
  await expect(page.locator('#staff-details')).toContainText('Written E5');
  await expectStaffColors(page, black);

  // A second pluck during the quiet tail must restart both rings.
  const ringOpacities = () =>
    highE.evaluate((note) => [
      Number(getComputedStyle(note, '::before').opacity),
      Number(
        getComputedStyle(
          document.querySelector('.staff-note.is-selected .staff-note-ring'),
        ).opacity,
      ),
    ]);
  await expect.poll(ringOpacities, { intervals: [100] }).toEqual([0, 0]);
  await highE.click();
  await expect
    .poll(async () => Math.min(...(await ringOpacities())))
    .toBeGreaterThan(0.5);

  // Let the pluck decay naturally, without moving focus or selecting another pitch.
  await expect(highE).not.toHaveClass(/\bsounding\b/, { timeout: 7000 });
  await expect(selected).toHaveAttribute('data-staff-midi', '64');
  await expect(selected).toHaveAttribute('aria-pressed', 'true');
  await expect(selected).not.toHaveClass(/\bsounding\b/);
  await expect(target).not.toHaveCSS('fill', clear);
  await expect(selected.locator('.staff-underline')).toHaveCSS('fill', black);
  await expect(page.locator('#staff-range')).toHaveText(range);
  await expect(ring).toHaveCSS('stroke', 'none');
  expect((await fretRing()).border).toBe('none');

  await highE.press('ArrowRight');
  await expect(selected).toHaveAttribute('data-staff-midi', '65');
  await expect(target).not.toHaveCSS('fill', clear);
  await expect(selected.locator('.staff-underline')).toHaveCSS('fill', black);
  await expect(page.locator('#staff-range')).toHaveText(range);
  await expect(ring).toHaveCSS('stroke', 'none');
  await expect(page.locator('#staff-details')).toContainText('Written F5');

  await page.locator('#formula-degrees [data-pitch="4"]').click();
  await expect(selected).toHaveAttribute('data-staff-midi', '52');
  await expect(ring).toHaveCSS('stroke', black);
  await expect(page.locator('#staff-details')).toContainText('Written E4');
});

test('the staff follows bass tuning and scrolls within a phone viewport', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(url);
  await page.locator('#instrument-toggle').click();
  await page.locator('#instrument label:has(input[value="bass"])').click();
  expect(await staffPitches(page)).toEqual([36, 38, 40, 41, 43, 45, 47, 48]);
  await expect(page.locator('#staff-heading')).toHaveText('Bass staff');
  await expect(page.locator('[data-staff-midi="36"] title')).toHaveText('C3');
  await page.keyboard.press('Escape');
  await page.locator('#allNotes').check();
  await expect(page.locator('#staff-notation')).toBeVisible();
  expect(
    await page
      .locator('#staff-notation')
      .evaluate(
        (staff) =>
          staff.scrollWidth > staff.clientWidth &&
          document.documentElement.scrollWidth <= innerWidth,
      ),
  ).toBe(true);
  const clefs = page.locator('#staff-notation .staff-clef-column');
  const left = (await clefs.boundingBox()).x;
  await page.locator('#board [data-row="0"][data-fret="12"]').focus();
  const staff = page.locator('#staff-notation');
  expect(await staff.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  expect((await clefs.boundingBox()).x).toBeCloseTo(left, 0);
  const selected = await staff.locator('.is-selected').boundingBox();
  const viewport = await staff.boundingBox();
  expect(selected.x).toBeGreaterThanOrEqual(left + (await clefs.boundingBox()).width);
  expect(selected.x + selected.width).toBeLessThanOrEqual(viewport.x + viewport.width);
  const before = await staff.evaluate((el) => el.scrollLeft);
  await page.locator('#board [data-pattern]').first().click();
  expect(await staff.evaluate((el) => el.scrollLeft)).toBeCloseTo(before, 0);
  await expect(staff.locator('.is-in-pattern')).toHaveCount(8);
  await expect(staff.locator('.is-extra.is-selected')).toHaveCount(1);
});

test('staff notes play their sounding octave and sync the fretboard with pointer and keyboard', async ({
  page,
}) => {
  await page.goto(url);
  const staff = page.locator('#staff-notation').getByRole('toolbar');
  const c4 = staff.getByRole('button', { name: 'C4', exact: true });
  const d4 = staff.getByRole('button', { name: 'D4', exact: true });
  await expect(staff.locator('[tabindex="0"]')).toHaveCount(1);
  await c4.locator('.staff-notehead').click();
  await expect(c4).toBeFocused();
  await expect(c4).toHaveCSS('outline-style', 'none');
  await expect(c4.locator('.staff-note-target')).toHaveCSS('stroke', 'none');
  await expect(c4).toHaveAttribute('aria-pressed', 'true');
  await expect(c4).toHaveClass(/\bsounding\b/);
  await expect(page.locator('#board [data-midi="48"].sounding').first()).toBeVisible();
  await expect(page.locator('#board [data-midi="60"].sounding')).toHaveCount(0);
  await expect(page.locator('#formula-degrees [data-pitch="0"]')).toHaveAttribute(
    'aria-pressed',
    'true',
  );

  await c4.press('ArrowRight');
  await expect(d4).toBeFocused();
  await expect(d4.locator('.staff-note-target')).not.toHaveCSS('stroke', 'none');
  await expect(d4).toHaveAttribute('tabindex', '0');
  await expect(c4).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#staff-details')).toContainText('Written D4');
  await expect(d4).not.toHaveClass(/\bsounding\b/);
  await d4.press('Enter');
  await expect(d4).toHaveClass(/\bsounding\b/);
  await expect(page.locator('#board [data-midi="50"].sounding').first()).toBeVisible();

  await d4.press('ArrowLeft');
  await expect(c4).toBeFocused();
  await c4.press('Space');
  await expect(c4).toHaveClass(/\bsounding\b/);
  await expect(staff.locator('[tabindex="0"]')).toHaveCount(1);
});

test('the staff remembers the exact C4 position across the board, staff, formula and display controls', async ({
  page,
}) => {
  await page.goto('/?key=C');
  const details = page.locator('#staff-details');
  const c = page.locator('[data-staff-midi="48"]');
  const chosen = page.locator('#board [data-row="5"][data-fret="8"]');
  await chosen.click();
  await c.click();
  await expect(details).toContainText('Written C4');
  await expect(details).toContainText('Sounds C3');
  await expect(details).toContainText('Root (1)');
  await expect(details).toContainText('String 6 · Fret 8');
  await expect(c).toHaveAccessibleDescription(/Sounds C3.*String 6 · Fret 8/);
  await c.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Space');
  await expect(chosen).toHaveClass(/is-inspected/);
  await page.locator('#formula-degrees [data-pitch="0"]').click();
  await expect(page.locator('#note-readout-text')).toContainText('string 6 · fret 8');
  await page.locator('#instrument-toggle').click();
  await page.locator('#hand label:has(input[value="left"])').click();
  await page.keyboard.press('Escape');
  await page.locator('#theme-toggle').click();
  await expect(chosen).toHaveClass(/is-inspected/);
  await expect(page.locator('#staff-alternates, #staff-positions')).toHaveCount(0);
  await page.locator('#board [data-row="4"][data-fret="3"]').click();
  await c.click();
  await expect(details).toContainText('String 5 · Fret 3');
  await expect(page.locator('#board .is-inspected')).toHaveAttribute('data-fret', '3');
  await expect(c).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#labels label:has(input[value="degrees"])').click();
  await expect(c.locator('.staff-label')).toHaveText('1');
  await page.locator('#labels label:has(input[value="notes"])').click();
  await expect(c.locator('.staff-label')).toHaveText('C4');
  await expect(c).toHaveAccessibleName('C4');
  await expect(details).toContainText('String 5 · Fret 3');
});

test('temporary F natural leaves the base range and count unchanged and retires on the next pluck', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/?key=G&notes=all');
  const range = page.locator('#staff-range');
  const original = await range.textContent();
  const count = await page.locator('.staff-note').count();
  await page.locator('#board [data-midi="41"]').first().click();
  await expect(range).toHaveText(original);
  await expect(page.locator('#staff-visible')).toContainText('of ' + count);
  await expect(page.locator('#staff-details')).toContainText('Outside the scale');
  await expect(page.locator('.staff-note.is-extra .staff-accidental')).toHaveAttribute(
    'data-sign',
    '♮',
  );
  const sharp = page.locator('[data-staff-midi="42"]');
  await expect(sharp.locator('.staff-accidental')).toHaveAttribute('data-sign', '♯');
  await sharp.locator('.staff-notehead').click();
  await expect(sharp).toBeFocused();
  await expect(sharp).toHaveClass(/sounding/);
  await expect(page.locator('.staff-note.is-extra')).toHaveCount(0);
  await expect(sharp.locator('.staff-accidental')).toHaveCount(0);
});

test('paging in both directions keeps a note in common and stays put through pattern changes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/?key=C');
  const viewport = page.locator('#staff-notation');
  const earlier = page.locator('#staff-earlier');
  const later = page.locator('#staff-later');
  const range = async () =>
    (await page.locator('#staff-visible').textContent()).match(/\d+/g).map(Number);
  await expect(earlier).toBeDisabled();
  let [first, last, total] = await range();
  expect(first).toBe(1);
  for (let pageIndex = 0; pageIndex < 12 && (await later.isEnabled()); pageIndex++) {
    await later.click();
    const [start, end] = await range();
    expect(start).toBeLessThanOrEqual(last);
    expect(end).toBeGreaterThan(last);
    first = start;
    last = end;
  }
  expect(last).toBe(total);
  await expect(later).toBeDisabled();
  const scroll = await viewport.evaluate((el) => el.scrollLeft);
  const shape = page.locator('#board [data-pattern="caged-major-1"]');
  await shape.click();
  expect(await viewport.evaluate((el) => el.scrollLeft)).toBeCloseTo(scroll, 0);
  await shape.click();
  expect(await viewport.evaluate((el) => el.scrollLeft)).toBeCloseTo(scroll, 0);
  for (let pageIndex = 0; pageIndex < 12 && (await earlier.isEnabled()); pageIndex++) {
    await earlier.click();
    const [start, end] = await range();
    expect(end).toBeGreaterThanOrEqual(first);
    expect(start).toBeLessThan(first);
    first = start;
  }
  expect(first).toBe(1);
  await expect(earlier).toBeDisabled();
});

test.describe('a narrow touch screen', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 844 } });
  test('seven sharps leave three complete targets during Blues, and the band respects a manual pan', async ({
    page,
  }) => {
    await page.goto('/?key=C%23&scale=major-pentatonic');
    const staff = page.locator('#staff-notation');
    const shown = () =>
      staff.evaluate((el) => {
        const { right } = el.getBoundingClientRect();
        const left = el.querySelector('.staff-clef-column').getBoundingClientRect().right;
        return [...el.querySelectorAll('.staff-note-target')].filter((note) => {
          const rect = note.getBoundingClientRect();
          return (
            rect.left >= left &&
            rect.right <= right &&
            rect.width >= 44 &&
            rect.height >= 44
          );
        }).length;
      });
    const signature = page.locator('#staff-signature');
    await expect(signature).toHaveText('7 sharps');
    expect(await shown()).toBeGreaterThanOrEqual(3);
    await signature.tap();
    await expect(page.locator('#staff-signs')).toHaveText('F♯ C♯ G♯ D♯ A♯ E♯ B♯');
    await expect(staff.locator('.staff-notes-svg .staff-key-signature path')).toHaveCount(
      7,
    );
    await signature.tap();
    const bars = page.locator('#backing-bars button');
    await bars.nth(1).tap();
    const play = page.locator('#backing-play');
    await play.tap();
    await expect(page.locator('#backing-pitch')).toHaveText('F♯');
    await expect(page.locator('#staff-chord, #staff-notation .current-note')).toHaveCount(
      0,
    );
    await expect(staff.locator('.borrowed-root')).toHaveCount(0);
    expect(await shown()).toBeGreaterThanOrEqual(3);
    await page.locator('#staff-later').tap();
    const offset = await staff.evaluate((el) => el.scrollLeft);
    expect(offset).toBeGreaterThan(0);
    await bars.first().tap();
    await expect(page.locator('#backing-pitch')).toHaveText('C♯');
    await expect(page.locator('#staff-chord, #staff-notation .current-note')).toHaveCount(
      0,
    );
    expect(await staff.evaluate((el) => el.scrollLeft)).toBe(offset);
    await play.tap();
    const notes = staff.locator('.staff-note');
    await notes.first().press('End');
    await expect(notes.last()).toBeFocused();
    const box = await staff.boundingBox();
    const target = await notes.last().boundingBox();
    expect(target.x + target.width).toBeLessThanOrEqual(box.x + box.width);
    await page.keyboard.press('Home');
    await expect(notes.first()).toBeFocused();
    await page.setViewportSize({ width: 720, height: 844 });
    await expect(signature).toBeHidden();
    await expect(
      staff.locator('.staff-clef-column .staff-key-signature path'),
    ).toHaveCount(7);
    await expect(notes.first()).toBeFocused();
  });
});

test('only a pluck adds a ring to the staff while the band plays in reduced motion', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?key=C');
  const play = page.locator('#backing-play');
  await play.click();
  await expect(page.locator('#backing-pitch')).toHaveText('C');
  const root = page.locator('[data-staff-midi="48"]');
  const ring = root.locator('.staff-note-ring');
  await expect(ring).toHaveCSS('stroke', 'none');
  await root.click();
  await expect(ring).toHaveCSS('animation-name', 'none');
  await expect(ring).toHaveCSS('stroke', black);
  await expect(page.locator('.staff-note.current-note, .staff-root-cue')).toHaveCount(0);
  await play.click();
  await expect(root.locator('.staff-underline')).toHaveCSS('fill', black);
});
