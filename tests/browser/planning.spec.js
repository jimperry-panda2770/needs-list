'use strict';
// Setting up: a new phone, lists, places, the week, reminders, and settings.
const fs = require('node:fs'), { test, expect, saved, sheet, tab, more, setting } = require('./site.js');
const me = async page => (await saved(page)).people[0];

test('a new phone goes through setup, then a walkthrough, and starts with examples', async ({ page, site }) => {
  await site.open(page, null); const next = name => sheet(page).getByRole('button', { name, exact: true }).click(); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Needs List'); await next('Set it up'); await sheet(page).getByLabel('Name').fill('Zoë'); await next('Next');
  await expect(page.locator('#sheet-title')).toHaveText('Pick your lists'); await sheet(page).getByRole('checkbox', { name: 'Lunch', exact: true }).check(); await next('Next'); await expect(sheet(page)).toContainText('Grandma'); await next('Next'); await next('Next'); await next('Finish');
  const tour = page.locator('#tour'); await expect(tour).toContainText('1 of 9'); await tour.getByRole('button', { name: 'Close' }).click(); await expect(page.locator('#sheet-title')).toHaveText('Put it on your phone'); await sheet(page).getByRole('button', { name: 'Not now' }).click();
  await expect(page.locator('.dayname p')).toHaveText('Zoë'); const p = await me(page); expect(p.lists.map(l => l.name)).toContain('Lunch'); expect(p.outings.map(o => o.name)).toEqual(['Grandma', 'Day program', 'Social club']); await page.reload(); await expect(sheet(page)).toBeHidden(); await expect(tour).toBeHidden();
});

test('skipping setup still gives a working app, and asks about the examples', async ({ page, site }) => { await site.open(page, null); await sheet(page).getByRole('button', { name: 'Skip setup' }).click(); await page.locator('#tour').getByRole('button', { name: 'Close' }).click(); await sheet(page).getByRole('button', { name: 'Not now' }).click(); await expect(page.locator('main')).toContainText('The places here are examples.'); await expect(page.locator('.cards .card').first()).toBeVisible(); });

test('add, change and remove a thing on a list', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Lists'); await page.locator('.dayrow', { hasText: 'Go Bag' }).click(); await sheet(page).getByLabel('Add something').fill('  Headphones '); await sheet(page).getByRole('button', { name: 'Add', exact: true }).click(); await expect(sheet(page)).toContainText('Headphones added.');
  await sheet(page).getByLabel('Add something').fill('headphones'); await sheet(page).getByRole('button', { name: 'Add', exact: true }).click(); await expect(sheet(page)).toContainText('already here'); await sheet(page).getByRole('button', { name: 'Edit Headphones' }).click(); await sheet(page).getByLabel('When it\'s needed').selectOption('wet'); await sheet(page).getByText('Bring it home', { exact: false }).first().click(); await sheet(page).getByRole('button', { name: 'Save' }).click();
  expect((await me(page)).lists[1].items.at(-1)).toMatchObject({ name: 'Headphones', wx: 'wet', home: true }); await sheet(page).getByRole('button', { name: 'Edit Gloves' }).click(); await sheet(page).getByRole('button', { name: /Remove|Take/ }).first().click(); expect((await me(page)).lists[1].items.map(i => i.name)).toEqual(['Snacks & "treats"', 'Water cup', 'Headphones']);
});

test('removing a list asks first, and takes it off every place', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Lists'); const go = async () => { await page.locator('.dayrow', { hasText: 'Go Bag' }).click(); await sheet(page).getByRole('button', { name: 'Remove this list' }).click(); };
  await go(); await sheet(page).getByRole('button', { name: 'Go back' }).click(); expect((await me(page)).lists).toHaveLength(3); await go(); await sheet(page).getByRole('button', { name: 'Remove', exact: true }).click(); const p = await me(page); expect(p.lists.map(l => l.id)).toEqual(['l-daily', 'l-last']); expect(p.outings[0].lists).toEqual(['l-last']);
});

test('search finds a thing on any list', async ({ page, site }) => {
  const { person, data } = require('../samples.js'), p = person(); p.lists.push({ id: 'l-x', name: 'Swim bag', icon: 'swim', when: 'out', items: [{ id: 'i-g', name: 'Goggles', wx: '', home: true }] }); await site.open(page, data({ people: [p] })); await tab(page, 'Lists'); await page.getByRole('searchbox').fill('goggles'); await expect(page.locator('main .dayrow')).toHaveCount(1); await expect(page.locator('main .dayrow')).toContainText('Swim bag'); await expect(page.getByRole('searchbox')).toBeFocused();
});

test('add a place with its days, time and extra things', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Lists'); await page.locator('main .sub').getByRole('button', { name: 'Add' }).click(); await sheet(page).getByRole('button', { name: 'Save' }).click(); await sheet(page).getByLabel('Place', { exact: true }).fill('Art class'); await sheet(page).getByRole('button', { name: 'Save' }).click(); await expect(sheet(page).getByRole('alert')).toHaveText('Pick at least one day.');
  await sheet(page).getByRole('checkbox', { name: 'Fri', exact: true }).check(); await sheet(page).getByLabel(/Time to leave/).fill('15:15'); await sheet(page).getByLabel(/Extra things on Friday/).fill('Paint\nApron\nPaint'); await sheet(page).getByRole('button', { name: 'Save' }).click(); await expect(sheet(page)).toBeHidden();
  const p = await me(page), o = p.outings.find(x => x.name === 'Art class'); expect(o.lists).toEqual(['l-bag', 'l-last']); expect(p.week[5]).toHaveLength(1); expect(p.week[5][0]).toMatchObject({ outing: o.id, leave: '15:15' }); expect(p.week[5][0].extras.map(x => x.name)).toEqual(['Paint', 'Apron']); await tab(page, 'Week'); await expect(page.locator('.days')).toContainText('Art class, 3:15 PM');
});

test('changing just one day leaves every other week alone', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Week'); const day = page.locator('.days .dayrow').first(); await day.click(); await sheet(page).getByRole('radio', { name: 'Just Jan 6', exact: true }).check(); await sheet(page).getByRole('button', { name: 'Take Library off' }).click(); await sheet(page).getByRole('button', { name: 'Done' }).click(); await expect(day).toContainText('Different'); let p = await me(page); expect(p.week[3]).toHaveLength(1); expect(p.days['2027-01-06'].swap).toEqual([]);
  await day.click(); await sheet(page).getByRole('button', { name: 'Back to the usual Wednesday' }).click(); await sheet(page).getByRole('button', { name: 'Done' }).click(); p = await me(page); expect(p.days['2027-01-06'].swap).toBeUndefined(); await expect(day).toContainText('Library, 9:30 AM');
});

test('an outing moves to another day just once, can be undone, and can be moved back', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Week'); const before = await saved(page), days = page.locator('main .days .dayrow'), btn = name => sheet(page).getByRole('button', { name, exact: true }).click(); await days.first().click(); await btn('Move Library to another day');
  await expect(page.locator('#sheet-title')).toHaveText('Move Library'); await expect(sheet(page).locator('.dayrow')).toHaveCount(6); await sheet(page).locator('.dayrow', { hasText: 'Fri' }).click(); await expect(sheet(page)).toContainText('Library is now on Friday, Jan 8, just this once.');
  let p = await me(page); expect(p.week).toEqual(before.people[0].week); expect(p.days['2027-01-06']).toEqual({ c: { 'l-daily.i-teeth': 1 }, left: {}, swap: [] }); expect(p.days['2027-01-08'].swap).toMatchObject([{ outing: 'o-lib', leave: '09:30', extras: [{ name: 'Library books', home: true }] }]); await expect(days.nth(2)).toContainText('Library, 9:30 AM'); await expect(days.nth(2)).toContainText('Different'); await expect(days.first()).toContainText('No outing');
  await btn('Undo'); p = await me(page); expect(p.days['2027-01-06']).toEqual(before.people[0].days['2027-01-06']); expect(p.days['2027-01-08'].swap).toBeUndefined(); await expect(days.first()).toContainText('Library, 9:30 AM');
  await days.first().click(); await btn('Move Library to another day'); await sheet(page).locator('.dayrow', { hasText: 'Fri' }).click(); await btn('Done'); await page.reload(); await tab(page, 'Week'); await days.nth(2).click(); await btn('Move Library to another day'); await sheet(page).locator('.dayrow', { hasText: 'Today' }).click(); await btn('Done'); await expect(page.locator('main .days')).not.toContainText('Different'); expect((await me(page)).days['2027-01-06']).toEqual(before.people[0].days['2027-01-06']);
});

test('moving to a day that already has the place asks first, and keeps times in order', async ({ page, site }) => {
  const { person, data } = require('../samples.js'), p = person(); p.week[4] = [{ id: 'e-thu', outing: 'o-lib', leave: '14:00', extras: [] }]; await site.open(page, data({ people: [p] })); await tab(page, 'Week'); const btn = name => sheet(page).getByRole('button', { name, exact: true }).click(), go = async () => { await page.locator('main .dayrow').first().click(); await btn('Move Library to another day'); await sheet(page).locator('.dayrow', { hasText: 'Thu' }).click(); };
  await go(); await expect(sheet(page)).toContainText('Library is already planned for Thursday, Jan 7.'); await btn('Go back'); expect((await me(page)).days).toEqual(p.days); await go(); await btn('Add it'); expect((await me(page)).days['2027-01-07'].swap.map(e => e.leave)).toEqual(['09:30', '14:00']); expect((await me(page)).week).toEqual(p.week);
});

test('an outing someone already left for can’t be moved', async ({ page, site }) => {
  const { person, data, DAY } = require('../samples.js'), p = person(); p.days[DAY].left = { 'e-wed': 1 }; await site.open(page, data({ people: [p] })); await tab(page, 'Week'); await page.locator('main .dayrow').first().click(); await expect(sheet(page).getByRole('button', { name: 'Edit Library' })).toBeVisible(); await expect(sheet(page).getByRole('button', { name: /^Move/ })).toHaveCount(0);
});

test('reminders hold the right day, time and link', async ({ page, site }) => {
  await site.open(page); await tab(page, 'Week'); await page.getByRole('button', { name: 'Reminders' }).click(); await expect(sheet(page)).toContainText('Reminds you at 8:45 AM'); const link = new URL(await sheet(page).getByRole('link', { name: /Add Library on Wednesday/ }).getAttribute('href')); expect(link.origin).toBe('https://calendar.google.com'); expect(link.searchParams.get('text')).toBe('Get ready: Library'); expect(link.searchParams.get('dates')).toBe('20270106T084500/20270106T093000'); expect(link.searchParams.get('recur')).toBe('RRULE:FREQ=WEEKLY;BYDAY=WE');
  const [file] = await Promise.all([page.waitForEvent('download'), sheet(page).getByRole('button', { name: 'Use a different calendar' }).click()]), text = fs.readFileSync(await file.path(), 'utf8'); expect(text).toContain('SUMMARY:Get ready: Library'); expect(text).toContain('DTSTART:20270106T084500'); expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(1);
});

test('colors, text size and contrast are remembered', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Colors'); await sheet(page).getByRole('radio', { name: 'Fantastic' }).check(); await sheet(page).getByRole('radio', { name: 'Dark', exact: true }).check(); await sheet(page).getByText('High contrast').click(); await sheet(page).getByRole('button', { name: 'Done' }).click(); await page.locator('main').getByRole('button', { name: /^Text/ }).click(); await sheet(page).getByRole('radio', { name: 'Largest', exact: true }).check(); await page.reload();
  for (const [k, v] of Object.entries({ look: 'fantastic', mode: 'dark', contrast: 'high', text: 'xxl' })) await expect(page.locator('html')).toHaveAttribute(`data-${k}`, v);
});

test('Help shows the version first, and can be searched', async ({ page, site }) => {
  await site.open(page); await page.getByRole('button', { name: 'Help', exact: true }).click(); await expect(sheet(page).locator('p').first()).toHaveText(`Version ${site.app.version}`); await page.getByRole('searchbox').fill('backup'); await expect(page.locator('#hl h3').first()).toBeVisible(); await page.getByRole('searchbox').fill('zebra'); await expect(page.locator('#hl')).toContainText('Nothing found');
});

test('credit, sharing and the list of our apps', async ({ page, site }) => {
  await site.open(page); await more(page, 'About this app'); await expect(sheet(page).locator('dt')).toHaveText(['Jim Perry', 'Claude']); await expect(sheet(page).getByRole('link', { name: 'See all our apps' })).toHaveAttribute('href', site.app.more); await sheet(page).getByRole('button', { name: 'Close' }).click(); await more(page, 'Share this app'); const code = page.getByRole('img', { name: /QR code/ }); await expect(code).toBeVisible(); expect(await code.evaluate(i => i.naturalWidth)).toBeGreaterThan(0);
});
