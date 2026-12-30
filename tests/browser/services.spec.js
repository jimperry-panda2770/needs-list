'use strict';
// The two outside services: weather and feedback. Both are pretend here. These tests also prove what is sent, and what isn't.
const { test, expect, saved, sheet, feed, setting, answer } = require('./site.js'), { data } = require('../samples.js');
const WEATHER = 'https://api.open-meteo.com/', INBOX = 'https://script.google.com/';
const hours = (temp, wet = 0) => { const time = [], t = [], p = []; for (const d of ['2027-01-06', '2027-01-07', '2027-01-08']) for (let h = 0; h < 24; h++) { time.push(`${d}T${String(h).padStart(2, '0')}:00`); t.push(temp); p.push(wet); } return { hourly: { time, apparent_temperature: t, precipitation_probability: p, snowfall: t.map(() => 0) } }; };
const at = { latitude: 10.04812, longitude: -30.14742 }; // open ocean
const allow = async context => { await context.grantPermissions(['geolocation']); await context.setGeolocation(at); };
const bag = page => page.locator('.face2', { hasText: 'Go Bag' });

test('the weather is off until it is turned on, and nothing is sent', async ({ page, context, site }) => { await allow(context); await site.open(page); await page.waitForTimeout(500); await expect(bag(page)).toContainText('0 of 3 done'); expect(site.outside).toEqual([]); });

test('the weather picks what the day calls for, and sends only a rounded area', async ({ page, context, site }) => {
  await allow(context); const got = await answer(page, WEATHER, () => hours(55)); await site.open(page); await setting(page, 'Weather'); await sheet(page).getByText('Use the weather').click(); await expect(page.locator('dialog.working')).toContainText('The weather check is on.'); expect(got).toHaveLength(1); const u = new URL(got[0].url); expect(u.searchParams.get('latitude')).toBe('10.0'); expect(u.searchParams.get('longitude')).toBe('-30.1'); expect(got[0].url).not.toMatch(/Zo|10\.04|30\.14/);
  await page.reload(); await expect(bag(page)).toContainText('0 of 2 done'); await expect(page.locator('.dayname')).toContainText('55°F'); expect(JSON.stringify(await page.evaluate(() => ({ ...localStorage })))).not.toMatch(/10\.0|30\.1/);
});

test('cold weather brings the gloves back', async ({ page, context, site }) => { await allow(context); await answer(page, WEATHER, () => hours(28)); await site.open(page, data({ settings: { ...data().settings, weather: true } })); await expect(page.locator('.dayname')).toContainText('28°F'); await expect(bag(page)).toContainText('0 of 3 done'); });

test('when the weather can’t be checked, everything shows', async ({ page, context, site, errors }) => { await allow(context); await answer(page, WEATHER, () => 'offline'); await site.open(page, data({ settings: { ...data().settings, weather: true } })); await expect(bag(page)).toContainText('0 of 3 done'); await bag(page).click(); await expect(sheet(page)).toContainText('If it\'s under 40°F'); errors.length = 0; });

test('blocking the location turns the weather off again', async ({ page, site }) => { await site.open(page); await setting(page, 'Weather'); await sheet(page).getByText('Use the weather').click(); await expect(page.locator('dialog.working')).toContainText('Location is blocked'); expect((await saved(page)).settings.weather).toBe(false); });

const write = async (page, words) => { await page.getByRole('button', { name: 'Feedback', exact: true }).click(); await feed(page).getByRole('radio', { name: 'Comment', exact: true }).check(); await feed(page).getByRole('textbox').fill(words); await feed(page).getByRole('button', { name: 'Send' }).click(); };

test('feedback sends what the form says, and no names or lists', async ({ page, site }) => {
  const got = await answer(page, INBOX, () => ({ ok: true })); await site.open(page); await page.getByRole('button', { name: 'Feedback', exact: true }).click(); await feed(page).getByRole('button', { name: 'Send' }).click(); await expect(feed(page).getByRole('alert')).toHaveText('Tap a star or write a comment.'); await expect(feed(page).locator('.seg span')).toHaveText(['Idea', 'Problem', 'Question', 'Comment']); await feed(page).getByRole('radio', { name: '5 stars: Love it' }).check(); await feed(page).getByRole('button', { name: 'Send' }).click(); await expect(page.locator('dialog.working')).toContainText('Sent. Thank you!');
  expect(got).toHaveLength(1); const m = JSON.parse(got[0].body); expect(Object.keys(m).sort()).toEqual(['admin', 'app', 'comment', 'details', 'id', 'kind', 'phone', 'stars', 'version']); expect(m).toMatchObject({ app: 'needs-list', version: site.app.version, stars: 5, kind: 'Rating', comment: '', admin: false, details: 'Screen: Today. Theme: Ocean, Light. Text: Normal, Standard. Weather off. Less movement on. Sound off.' }); expect(got[0].body).not.toMatch(/Zo|Library|scarf/);
});

test('feedback waits without a signal, and is sent once later', async ({ page, site, errors }) => {
  let signal = false; const got = await answer(page, INBOX, () => (signal ? { ok: true } : 'offline')); await site.open(page); await write(page, 'Later'); await expect(page.locator('dialog.working')).toContainText('It will be sent later'); const box = () => saved(page, 'needs-list.outbox'), [waiting] = await box(); expect(waiting).toMatchObject({ kind: 'Comment', comment: 'Later' }); const before = got.length;
  signal = true; await page.reload(); await expect.poll(box).toEqual([]); expect(got).toHaveLength(before + 1); expect(JSON.parse(got.at(-1).body)).toEqual(waiting); await page.reload(); await page.waitForTimeout(400); expect(got).toHaveLength(before + 1); errors.length = 0;
});
