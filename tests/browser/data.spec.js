'use strict';
// People's saved information: it has to survive closing, damage, a full phone, backups and moving to another phone.
const fs = require('node:fs'), { test, expect, saved, sheet, tab, more, setting } = require('./site.js'), { person, data } = require('../samples.js');
const pick = (page, id, text, name = 'file.json') => page.locator(id).setInputFiles({ name, mimeType: 'application/json', buffer: Buffer.from(text) });
const download = async (page, click) => { const [file] = await Promise.all([page.waitForEvent('download'), click()]); return { name: file.suggestedFilename(), text: fs.readFileSync(await file.path(), 'utf8') }; };
const raw = page => page.evaluate(() => localStorage.getItem('needs-list.data'));

test('opening and changing the app keeps every part of what was saved', async ({ page, site }) => { await site.open(page); expect(await saved(page)).toEqual(data()); await tab(page, 'Bring home'); await page.getByLabel('Something to restock').fill('Tissues'); await page.getByLabel('Something to restock').press('Enter'); const now = await saved(page), added = now.people[0].low.pop(); expect(added.name).toBe('Tissues'); expect(now).toEqual(data()); });

test('information from the first version, with parts missing, opens with sensible choices', async ({ page, site }) => {
  const old = data(); delete old.settings; delete old.seen.places; const p = old.people[0]; delete p.temps; delete p.low; delete p.home; delete p.lists[0].icon; await site.open(page, old); await expect(page.locator('.cards .card b')).toHaveText(['Morning', 'Just for Library', 'Go Bag', 'Leaving House']); await tab(page, 'Bring home'); await page.getByLabel('Something to restock').fill('Tissues'); await page.getByLabel('Something to restock').press('Enter');
  const now = await saved(page); expect(now.people[0].lists.map(l => l.items)).toEqual(person().lists.map(l => l.items)); expect(now.people[0].week).toEqual(person().week); expect(now.people[0].temps).toEqual({ warm: 65, cool: 60, cold: 40 }); expect(now.settings.reset).toBe(4);
});

test('damaged information is put aside whole, and the person is told', async ({ page, site }) => { const bad = JSON.stringify(data()).slice(0, 400); await site.open(page, bad); await expect(page.locator('dialog.working')).toContainText('A copy of it was put aside'); expect(await page.evaluate(() => localStorage.getItem('needs-list.damaged'))).toBe(bad); });

test('a backup file brings everything back exactly', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Backup and erase'); const file = await download(page, () => sheet(page).getByRole('button', { name: 'Save a backup file' }).click()); expect(file.name).toBe('needs-list-backup-2027-01-06.json'); expect(JSON.parse(file.text)).toEqual({ app: 'needs-list', version: site.app.version, data: data() });
  await sheet(page).getByRole('button', { name: 'Erase everything' }).click(); await sheet(page).getByRole('button', { name: 'Go back' }).click(); expect(await saved(page)).toEqual(data()); await page.locator('main').getByRole('button', { name: 'Backup and erase' }).click(); await sheet(page).getByRole('button', { name: 'Erase everything' }).click(); await sheet(page).getByRole('button', { name: 'Erase everything' }).click(); await expect(page.locator('#sheet-title')).toHaveText('Welcome to Needs List'); expect((await saved(page)).people).toEqual([]);
  await sheet(page).getByRole('button', { name: 'Skip setup' }).click(); await page.locator('#tour').getByRole('button', { name: 'Close' }).click(); await sheet(page).getByRole('button', { name: 'Not now' }).click(); await setting(page, 'Backup and erase'); await pick(page, '#restore', file.text); await expect(sheet(page)).toContainText('It has Zoë.'); await sheet(page).getByRole('button', { name: 'Restore', exact: true }).click(); await expect(page.locator('.dayname p')).toHaveText('Zoë'); expect(await saved(page)).toEqual(data());
});

test('files that aren’t a backup are refused, and nothing changes', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Backup and erase'); const before = await raw(page), good = JSON.stringify({ app: 'needs-list', version: '1.0.0', data: data() });
  for (const bad of ['', 'hello', good.slice(0, 500), '{}', '{"app":"food-roulette","data":{"people":[{}]}}', '{"app":"needs-list","data":{"people":[]}}', '{"app":"needs-list","data":{"people":"x"}}']) { await sheet(page).locator('#shsay').evaluateAll(l => l.forEach(e => e.remove())); await pick(page, '#restore', bad); await expect(sheet(page)).toContainText('That isn\'t a Needs List backup file.'); expect(await raw(page)).toBe(before); }
});

test('a setup moves lists to another phone without checks or names', async ({ page, site }) => {
  await site.open(page); await more(page, 'Send a setup'); const file = await download(page, () => sheet(page).getByRole('button', { name: 'Save it as a file' }).click()), sent = JSON.parse(file.text); expect(Object.keys(sent.setup).sort()).toEqual(['lists', 'outings', 'temps', 'week']); expect(file.text).not.toContain('scarf');
  sent.setup.lists[0].name = 'From another phone'; await pick(page, '#setupfile', JSON.stringify(sent)); await expect(sheet(page)).toContainText('3 lists and 1 outing'); expect((await saved(page)).people[0].lists[0].name).toBe('Morning'); await sheet(page).getByRole('button', { name: 'Use it' }).click(); const p = (await saved(page)).people[0]; expect(p.lists[0].name).toBe('From another phone'); expect(p.name).toBe('Zoë'); expect(p.home).toEqual(person().home);
});

test('a harmful file can’t run code or break the app', async ({ page, site }) => {
  await site.open(page); await setting(page, 'Backup and erase'); const bad = data(), p = bad.people[0]; p.id = '"><img src=x onerror=alert(1)>'; bad.me = p.id; p.hue = 'constructor'; p.lists[0].icon = '__proto__'; p.lists[0].name = '<script>document.title=1</script>'; p.week[3][0].leave = '99:99'; bad.settings.look = 'toString'; await pick(page, '#restore', JSON.stringify({ app: 'needs-list', data: bad })); await sheet(page).getByRole('button', { name: 'Restore', exact: true }).click();
  await expect(page.locator('.cards .card b').first()).toHaveText('<script>document.title=1</script>'); await expect(page.locator('#app img, #app script')).toHaveCount(0); await expect(page).toHaveTitle('Needs List'); const now = await saved(page); expect(now.people[0].id).toMatch(/^[\w-]+$/); expect(now.people[0].hue).toBe('blue'); expect(now.settings.look).toBe('board'); expect(now.people[0].week[3][0].leave).toBe('');
});

test('two open windows stay in step', async ({ page, context, site }) => { await site.open(page); const other = await context.newPage(); await other.clock.install({ time: new Date('2027-01-06T08:00:00') }); await other.goto(site.url); await other.getByRole('switch', { name: 'All of Go Bag' }).click(); await expect(page.locator('.face2', { hasText: 'Go Bag' })).toContainText('Done'); await page.getByRole('switch', { name: 'All of Morning' }).click(); await expect(other.locator('.face2', { hasText: 'Go Bag' })).toContainText('Done'); });

test('a phone that won’t save says so', async ({ page, site }) => { await site.open(page); const before = await raw(page); await page.evaluate(() => { Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); }; }); await page.getByRole('switch', { name: 'All of Go Bag' }).click(); await expect(page.locator('.banner')).toContainText('isn\'t letting the app save'); expect(await raw(page)).toBe(before); });

test('erasing leaves our other apps alone', async ({ page, site }) => { await site.open(page, data(), { more: { 'food-roulette.data': 'keep me', 'needs-list-two.data': 'me too' } }); await setting(page, 'Backup and erase'); await sheet(page).getByRole('button', { name: 'Erase everything' }).click(); await sheet(page).getByRole('button', { name: 'Erase everything' }).click(); expect(await page.evaluate(() => [localStorage.getItem('food-roulette.data'), localStorage.getItem('needs-list-two.data')])).toEqual(['keep me', 'me too']); });
