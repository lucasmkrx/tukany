// SPDX-License-Identifier: MPL-2.0

import { test, expect } from './practice-test.mjs';

const view = (page, name) => page.getByRole('radio', { name, exact: true });
const steps = (page) => page.locator('#staff-notation [data-staff-midi]');
const frets = (page) => page.locator('#staff-notation .staff-tab-fret');

async function expectPitches(page, pitches) {
  await expect(steps(page)).toHaveCount(pitches.length);
  expect(
    await steps(page).evaluateAll((notes) =>
      notes.map((note) => Number(note.dataset.staffMidi)),
    ),
  ).toEqual(pitches);
}

test('C major exercise uses the printed first pattern without changing the overview or download setup', async ({
  page,
}) => {
  const pdfRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/src/pdf.mjs')
      pdfRequests.push(request.url());
  });
  await page.goto('/?key=C');
  await expect(view(page, 'Overview')).toBeChecked();
  await expect(steps(page)).toHaveCount(23);
  const range = page.locator('#staff-range');
  const details = page.locator('#staff-details');
  const chart = page.locator('[data-export="selected"]');
  const link = page.url();
  const setup = await page.locator('#export-setup').innerText();
  await expect(range).toHaveText('E3 – F6');
  await page.locator('[data-staff-midi="48"] .staff-notehead').click();
  await expect(details).toContainText('String 5 · Fret 3');
  await view(page, 'Exercise').check();
  await expectPitches(page, [48, 50, 52, 53, 55, 57, 59, 60]);
  await steps(page).first().press('Enter');
  await expect(details).toContainText('Written C4');
  await expect(details).toContainText('Sounds C3');
  await expect(details).toContainText('String 6 · Fret 8');
  await expect(range).toHaveText('C4 – C5');
  await expect(page).toHaveURL(link);
  await expect(page.locator('#board [data-pattern][aria-pressed="true"]')).toHaveCount(0);
  await expect(page.locator('#export-setup')).toHaveText(setup);
  await expect(chart).not.toContainText('Pattern');
  await view(page, 'Overview').check();
  await expect(steps(page)).toHaveCount(23);
  await expect(range).toHaveText('E3 – F6');
  await expect(details).toContainText('String 5 · Fret 3');
  await expect(page).toHaveURL(link);
  expect(pdfRequests).toHaveLength(0);
});

test('a selected left-handed pattern controls the exercise and TAB reads left to right', async ({
  page,
}) => {
  await page.goto('/?key=C&hand=left&pattern=caged-major-2');
  const link = page.url();
  const chart = page.locator('[data-export="selected"]');
  const tab = page.locator('#staff-tab');
  await expect(view(page, 'Overview')).toBeChecked();
  await expect(steps(page)).toHaveCount(17);
  await expect(chart).toContainText('Pattern 2');
  await expect(tab).toBeHidden();
  await view(page, 'Exercise').check();
  await expectPitches(page, [60, 62, 64, 65, 67, 69, 71, 72]);
  await expect(tab).toHaveAccessibleName('Hide TAB');
  await expect(frets(page)).toHaveText(['10', '12', '9', '10', '12', '10', '12', '13']);
  const centers = (elements) =>
    elements.map((element) => {
      const { x, width } = element.getBoundingClientRect();
      return x + width / 2;
    });
  const notes = await steps(page).locator('.staff-notehead').evaluateAll(centers);
  const numbers = await frets(page).evaluateAll(centers);
  for (const [i, x] of numbers.entries()) {
    if (i) expect(x).toBeGreaterThan(numbers[i - 1]);
    expect(Math.abs(x - notes[i])).toBeLessThan(1);
  }
  await tab.click();
  await expect(frets(page)).toHaveCount(0);
  await expect(tab).toHaveAccessibleName('Show TAB');
  await tab.click();
  await expect(frets(page)).toHaveCount(8);
  await expect(chart).toContainText('Pattern 2');
  await expect(page).toHaveURL(link);
  await view(page, 'Overview').check();
  await expect(steps(page)).toHaveCount(17);
});

test('the two C major bass routes use different strings for identical pitches', async ({
  page,
}) => {
  await page.goto('/?key=C&instrument=bass');
  await view(page, 'Exercise').check();
  for (const [id, position] of [
    ['octave-3', 'String 4 · Fret 8'],
    ['octave-2', 'String 3 · Fret 3'],
  ]) {
    await page.locator(`#board [data-pattern="${id}"]`).click();
    await expect(view(page, 'Exercise')).toBeChecked();
    await expectPitches(page, [36, 38, 40, 41, 43, 45, 47, 48]);
    await steps(page).first().press('Enter');
    await expect(page.locator('#staff-details')).toContainText(position);
    await expect(page.locator('#staff-range')).toHaveText('C3 – C4');
  }
});

test('each repeated B in the roots exercise has its own TAB position and keyboard stop', async ({
  page,
}) => {
  const query = new URLSearchParams({
    key: 'B',
    frets: '20',
    pitches: 'C2 C#2 D2 C3 C#3 D3',
  });
  await page.goto(`/?${query}`);
  await view(page, 'Exercise').check();
  await expectPitches(page, [47, 47, 47, 59, 59, 59]);
  const positions = ['11', '10', '9', '11', '10', '9'];
  await expect(frets(page)).toHaveText(positions);
  await steps(page).first().focus();
  for (const [i, fret] of positions.entries()) {
    if (i) await page.keyboard.press('ArrowRight');
    const current = steps(page).nth(i);
    await expect(current).toBeFocused();
    await expect(current).toHaveAttribute('data-staff-index', String(i));
    await expect(current).toHaveAttribute('tabindex', '0');
    await expect(
      page.locator('#staff-notation [data-staff-midi][tabindex="0"]'),
    ).toHaveCount(1);
    await expect(
      page.locator('#staff-notation [data-staff-midi].is-selected'),
    ).toHaveCount(1);
    await expect(current).toHaveClass(/\bis-selected\b/);
    await expect(page.locator('#staff-details')).toContainText(
      `String ${6 - i} · Fret ${fret}`,
    );
  }
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('Enter');
  await expect(steps(page).nth(4)).toBeFocused();
  await expect(steps(page).locator('.staff-tab-fret')).toHaveCount(6);
  await expect(page.locator('#staff-details')).toContainText('String 2 · Fret 10');
  await steps(page).nth(1).focus();
  await page.locator('#formula-degrees [data-pitch="11"]').click();
  await expect(steps(page).nth(1)).toHaveClass(/is-selected/);
  await expect(page.locator('#staff-details')).toContainText('String 5 · Fret 10');
});

test('A minor blues Pattern 3 plays the written A4–A5 passage without adding the absent E-flat', async ({
  page,
}) => {
  await page.goto('/?key=A&scale=minor-blues&pattern=blues-3');
  await view(page, 'Exercise').check();
  await expectPitches(page, [57, 60, 62, 64, 67, 69]);
  await expect(page.locator('#staff-range')).toHaveText('A4 – A5');
  await expect(frets(page)).toHaveText(['12', '10', '12', '9', '12', '10']);
  await steps(page).first().press('Enter');
  await expect(page.locator('#staff-details')).toContainText('String 5 · Fret 12');
});

test('exploring the same pitch on a different string keeps the printed TAB intact', async ({
  page,
}) => {
  await page.goto('/?key=C');
  await view(page, 'Exercise').check();
  const details = page.locator('#staff-details');
  const line = await frets(page).allTextContents();
  await page.locator('#board [data-row="4"][data-fret="3"]').click();
  await expect(details).toContainText('String 5 · Fret 3');
  await expect(details).toContainText('Outside exercise');
  await expect(page.locator('.staff-note.is-selected')).toHaveCount(0);
  await expect(frets(page)).toHaveText(line);
  await frets(page).first().click();
  await expect(details).toContainText('String 6 · Fret 8');
  await expect(steps(page).first()).toHaveClass(/is-selected/);
  await expect(page.locator('#board .is-inspected')).toHaveAttribute('data-fret', '8');
  await expect(page.locator('#staff-alternates')).toBeHidden();
});
