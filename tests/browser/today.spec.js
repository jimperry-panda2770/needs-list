'use strict';
// Getting ready: Today, one thing at a time, leaving, bringing things home and clearing overnight.
const { test, expect, saved, sheet, tab } = require('./site.js'), { DAY, person, data } = require('../samples.js');
const cards = page => page.locator('.cards .card b'), checks = async page => (await saved(page)).people[0].days[DAY].c;
const card = (page, name) => page.locator('.face2', { hasText: name });

test('Today shows only what the day needs', async ({ page, site }) => {
  await site.open(page); await expect(page.getByRole('heading', { name: 'Wednesday' })).toBeVisible(); await expect(cards(page)).toHaveText(['Morning', 'Just for Library', 'Go Bag', 'Leaving House']);
  await expect(page.locator('.trips')).toContainText('Leave in 1 hour 30 min, at 9:30 AM'); await expect(card(page, 'Morning')).toContainText('1 of 2 done');
  await page.clock.setFixedTime(new Date('2027-01-07T08:00:00')); await page.reload(); await expect(cards(page)).toHaveText(['Morning']); await expect(page.locator('.trips')).toContainText('No outing today.');
});

test('a check is still there after closing the app', async ({ page, site }) => {
  await site.open(page); await card(page, 'Go Bag').click(); await sheet(page).getByRole('switch', { name: /Water cup/ }).click(); await expect(sheet(page).getByRole('switch', { name: /Water cup/ })).toHaveAttribute('aria-checked', 'true');
  await page.reload(); await expect(card(page, 'Go Bag')).toContainText('1 of 3 done'); expect(await checks(page)).toEqual({ 'l-daily.i-teeth': 1, 'l-bag.i-cup': 1 });
});

test('the switch marks a whole card, and undoing it keeps what was checked before', async ({ page, site }) => {
  await site.open(page); const all = page.getByRole('switch', { name: 'All of Morning' }); await all.click(); await expect(all).toHaveAttribute('aria-checked', 'true'); await expect(card(page, 'Morning')).toContainText('Done');
  await all.click(); await expect(card(page, 'Morning')).toContainText('1 of 2 done'); expect(await checks(page)).toEqual({ 'l-daily.i-teeth': 1 });
});

test('one thing at a time leads through everything, the last check, leaving and bringing home', async ({ page, site }) => {
  await site.open(page); await page.getByRole('button', { name: 'One thing at a time' }).click(); const now = sheet(page).locator('.stp p'), press = name => sheet(page).getByRole('button', { name, exact: true }).click();
  await expect(now).toHaveText('Wash face'); await press('Later'); await expect(now).toHaveText('Library books'); await press('Done'); await expect(now).toHaveText('Snacks & "treats"'); await press('Done'); await expect(now).toHaveText('Water cup'); await press('Done'); await expect(now).toHaveText('Gloves'); await press('Not needed today');
  await expect(now).toHaveText('Wash face'); await press('Done'); await expect(sheet(page)).toContainText('Everything is packed'); await press('Start the last check'); await expect(now).toHaveText('Shoes'); await press('Done');
  await expect(sheet(page)).toContainText('Huzzah! Ready to go'); await expect(sheet(page)).toContainText('To bring home: Library books and Water cup.'); await press('I\'m leaving'); await expect(page.locator('.trips')).toContainText('Left at');
  expect((await checks(page))['l-bag.i-gloves']).toBe(2); await tab(page, 'Bring home'); await expect(page.locator('main h3')).toHaveText(['Blue scarf', 'Library books', 'Water cup', 'Snacks']);
  await page.getByRole('button', { name: 'Got it back: Water cup' }).click(); await page.reload(); await tab(page, 'Bring home'); await expect(page.locator('main h3')).toHaveText(['Blue scarf', 'Library books', 'Snacks']);
});

test('leaving early shows what was missed, and can be taken back', async ({ page, site }) => {
  await site.open(page); await page.getByRole('button', { name: 'Leave for Library' }).click(); await expect(sheet(page)).toContainText('Wait, check these first'); await expect(sheet(page).locator('.miss')).toContainText('Water cup'); await sheet(page).getByRole('button', { name: 'Leave anyway' }).click();
  await expect(page.locator('.cards.final')).toHaveCount(0); expect((await saved(page)).people[0].home).toHaveLength(1); await page.locator('.tripname').click(); await sheet(page).getByRole('button', { name: 'Not gone yet' }).click(); await expect(page.getByRole('button', { name: 'Leave for Library' })).toBeVisible();
});

test('checks clear at 4 AM and not before. Things to bring home stay', async ({ page, site }) => {
  await site.open(page, data(), { at: '2027-01-07T03:58:30' }); await expect(page.getByRole('heading', { name: 'Wednesday' })).toBeVisible(); await expect(card(page, 'Morning')).toContainText('1 of 2 done');
  await page.clock.runFor(120_000); await expect(page.getByRole('heading', { name: 'Thursday' })).toBeVisible(); await expect(card(page, 'Morning')).toContainText('0 of 2 done'); const p = (await saved(page)).people[0]; expect(p.days[DAY]).toBeUndefined(); expect(p.home.map(h => h.name)).toEqual(['Blue scarf']);
});

test('packing for tomorrow leaves out what belongs to the day itself, and is kept for the morning', async ({ page, site }) => {
  await site.open(page, data(), { at: '2027-01-05T19:00:00' }); await page.getByRole('button', { name: 'Tomorrow' }).click(); await expect(page.getByRole('heading', { name: 'Pack for Wednesday' })).toBeVisible(); await expect(cards(page)).toHaveText(['Just for Library', 'Go Bag']);
  await page.getByRole('switch', { name: 'All of Go Bag' }).click(); await page.clock.setFixedTime(new Date('2027-01-06T07:00:00')); await page.reload(); await expect(card(page, 'Go Bag')).toContainText('Done');
});

test('a heads-up comes 15 minutes before leaving', async ({ page, site }) => { await site.open(page, data(), { at: '2027-01-06T09:14:30' }); await page.clock.runFor(32_000); await expect(page.locator('#toast')).toContainText('15 minutes until it\'s time to leave for Library.'); });

test('names with symbols are shown as words and never run', async ({ page, site }) => {
  const nasty = '<img src=x onerror="document.title=1">', p = person(); p.lists[0].items[0].name = nasty; p.outings[0].name = nasty; p.name = '<b>Zoë</b>'; await site.open(page, data({ people: [p] })); await expect(page.locator('.tripname b')).toHaveText(nasty); await expect(page.locator('.dayname p')).toHaveText('<b>Zoë</b>');
  await card(page, 'Morning').click(); await expect(sheet(page).locator('.ticks b').first()).toHaveText(nasty); await page.keyboard.press('Escape'); await page.locator('.tripname').click(); await expect(page.locator('#sheet-title')).toHaveText(nasty); await expect(page.locator('#app img, #sheet img')).toHaveCount(0); await expect(page).toHaveTitle('Needs List');
});

test('it works from the keyboard', async ({ page, site }) => {
  await site.open(page); await card(page, 'Morning').focus(); await page.keyboard.press('Enter'); await expect(page.locator('#sheet-title')).toBeFocused(); await page.keyboard.press('Escape'); await expect(sheet(page)).toBeHidden(); await expect(card(page, 'Morning')).toBeFocused();
});

test('it works by touch', async ({ page, site, hasTouch }) => { test.skip(!hasTouch, 'Only on the phone size.'); await site.open(page); await page.getByRole('switch', { name: 'All of Go Bag' }).tap(); await expect(card(page, 'Go Bag')).toContainText('Done'); await card(page, 'Morning').tap(); await sheet(page).getByRole('switch', { name: /Wash face/ }).tap(); await expect(card(page, 'Morning')).toContainText('Done'); });
