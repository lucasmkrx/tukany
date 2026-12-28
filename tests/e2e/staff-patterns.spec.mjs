// SPDX-License-Identifier: MPL-2.0

import { test, expect } from './practice-test.mjs';

const staffNote = (page, midi) => page.locator(`.staff-note[data-staff-midi="${midi}"]`);
const shape = (page, id) => page.locator(`#board [data-pattern="${id}"]`);

test('C major shows one staff with the full range and no exercise, label toggle or chord cue', async ({
  page,
}) => {
  const pdfRequests = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/src/pdf.mjs')
      pdfRequests.push(request.url());
  });
  await page.goto('/?key=C');
  const staff = page.locator('#instrument-staff');
  const inspector = staff.locator('#staff-details');
  await expect(inspector).toBeHidden();
  await expect(inspector).toBeEmpty();
  await expect(staff.getByRole('toolbar')).toHaveCount(1);
  await expect(
    staff.locator(
      'input, #staff-view, #staff-tab, .staff-tab-fret, #staff-chord, .staff-root-cue',
    ),
  ).toHaveCount(0);
  await expect(staff.locator('#staff-scope')).toHaveText('All patterns · 23 notes');
  await expect(staff.locator('#staff-range')).toHaveText('E3 – F6');
  await shape(page, 'caged-major-1').click();
  await expect(staff.locator('#staff-scope')).toHaveText('Pattern 1 · 17 / 23 notes');
  await expect(staff.locator('#staff-range')).toHaveText('E3 – F6');
  await expect(staff.locator('.is-in-pattern')).toHaveCount(17);
  await expect(staff.locator('.is-muted')).toHaveCount(6);
  await expect(staff.locator('.staff-label')).toHaveCount(23);
  await expect(page.locator('[data-export="selected"]')).toContainText('Pattern 1');
  await expect(inspector).toBeHidden();
  await staffNote(page, 48).click();
  await expect(inspector).toBeVisible();
  await expect(inspector).toContainText('Written C4');
  await page.getByRole('radio', { name: 'G', exact: true }).check();
  await expect(inspector).toBeHidden();
  await expect(inspector).toBeEmpty();
  expect(pdfRequests).toEqual([]);
});

test('a shared left-handed pattern highlights exact octaves and keeps faded notes playable', async ({
  page,
}) => {
  await page.goto('/?key=C&hand=left&pattern=caged-major-2');
  const c4 = staffNote(page, 48),
    c5 = staffNote(page, 60);
  const details = page.locator('#staff-details');
  await expect(c4).toHaveClass(/is-muted/);
  await expect(c4).toHaveAccessibleDescription(/Outside pattern/);
  await expect(c5).toHaveClass(/is-in-pattern/);
  await expect(c5).not.toHaveAccessibleDescription(/Outside pattern/);
  expect((await c4.boundingBox()).x).toBeLessThan((await c5.boundingBox()).x);
  const link = page.url();
  await c4.locator('.staff-notehead').click();
  await expect(c4).toHaveClass(/sounding/);
  await expect(details).toContainText('Outside pattern');
  await c4.press('ArrowRight');
  const d4 = staffNote(page, 50);
  await expect(d4).toBeFocused();
  await expect(d4).toHaveClass(/is-in-pattern/);
  await expect(details).not.toContainText('Outside pattern');
  await expect(page.locator('#board .is-inspected')).not.toHaveClass(/muted/);
  await expect(page).toHaveURL(link);
  await expect(page.locator('.staff-note[tabindex="0"]')).toHaveCount(1);
});

test('switching between two bass routes follows the active string while all pitches stay put', async ({
  page,
}) => {
  await page.goto('/?key=C&instrument=bass');
  await staffNote(page, 36).click();
  for (const [route, position] of [
    ['octave-3', 'String 4 · Fret 8'],
    ['octave-2', 'String 3 · Fret 3'],
  ]) {
    await shape(page, route).click();
    await expect(page.locator('.staff-note.is-in-pattern')).toHaveCount(8);
    await expect(page.locator('#staff-range')).toHaveText('C3 – C4');
    await expect(page.locator('#staff-details')).toContainText(position);
    await expect(staffNote(page, 36)).toHaveClass(/is-selected/);
    await expect(page.locator('#board .is-inspected')).not.toHaveClass(/muted/);
  }
});

test('a pattern prefers its own fingering and restores the exact fret when cleared', async ({
  page,
}) => {
  await page.goto('/?key=C');
  await page.locator('#board [data-row="4"][data-fret="3"]').click();
  const details = page.locator('#staff-details');
  const first = shape(page, 'caged-major-1');
  await expect(details).toContainText('String 5 · Fret 3');
  await first.click();
  await expect(details).toContainText('String 6 · Fret 8');
  await expect(staffNote(page, 48)).toHaveClass(/is-selected/);
  await first.click();
  await expect(details).toContainText('String 5 · Fret 3');
  await expect(page.locator('.staff-note.is-muted')).toHaveCount(0);
});

test('arpeggio notes display pitches and degrees without a special chord root marker', async ({
  page,
}) => {
  await page.goto('/?key=C&scale=major-triad');
  await expect(
    page.locator('#instrument-staff .staff-root-pill, #instrument-staff .is-root'),
  ).toHaveCount(0);
  await page.locator('.staff-note[data-pitch="0"]').first().click();
  await expect(page.locator('#staff-details')).toContainText('Degree 1');
  await expect(page.locator('#staff-details')).not.toContainText('Chord root');
});

test('a phone reveals a fully offscreen fingering without dropping earlier notes', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/?key=C');
  const score = page.locator('#staff-notation');
  const second = shape(page, 'caged-major-2');
  await second.click();
  const active = score.locator('.staff-note.is-in-pattern').first();
  await expect(active).toHaveAttribute('tabindex', '0');
  const clef = await score.locator('.staff-clef-column').boundingBox();
  const rect = await active.boundingBox();
  const box = await score.boundingBox();
  expect(rect.x).toBeGreaterThanOrEqual(clef.x + clef.width);
  expect(rect.x + rect.width).toBeLessThanOrEqual(box.x + box.width);
  await expect(score.locator('.staff-note')).toHaveCount(23);
  await active.press('Home');
  await expect(staffNote(page, 40)).toBeFocused();
  await expect(staffNote(page, 40)).toHaveClass(/is-muted/);
});
