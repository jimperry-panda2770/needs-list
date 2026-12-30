'use strict';
// Script and HTML injection: words from people, files and other services must be shown as words. They may never become part of the page.
const { test, expect, saved, sheet, tab, more, setting, answer } = require('./site.js'), { DAY, person, data, ideas } = require('../samples.js');
const WEATHER = 'https://api.open-meteo.com/', INBOX = 'https://script.google.com/';
// Each one would leave "data-evil" behind. The last two are short, because a person's name is cut off after 20 letters.
const TAG = '<img src=x data-evil onerror="window.evil=1">', SHORT = '<i data-evil>x</i>', QUOTE = '" data-evil x="';
const AWFUL = { 'a picture that runs code': TAG, 'a short tag': SHORT, 'breaking out of a label': QUOTE, 'breaking out of a label with the other quote': "' data-evil x='" };
const harmless = async (page, where) => { expect(await page.evaluate(() => [...document.querySelectorAll('[data-evil], #app script, dialog script, iframe, object, embed')].map(e => e.outerHTML)), where).toEqual([]); expect(await page.evaluate(() => window.evil), where).toBeUndefined(); };

// Harmful words in every place that holds words.
const poison = bad => {
  const p = person({ name: bad }); for (const l of p.lists) { l.name = bad; for (const i of l.items) i.name = bad; } p.outings[0].name = bad; p.outings[0].items = [{ id: 'i-own', name: bad, wx: '', home: true }]; p.week[3][0].extras[0].name = bad;
  for (const x of [...p.home, ...p.low]) { x.name = bad; x.from = bad; } return p;
};
async function everyScreen(page) {
  for (const name of ['Today', 'Week', 'Lists', 'Bring home']) { await tab(page, name); await harmless(page, name); const rows = page.locator('main .dayrow, main .face2, main .tripname, main .dots'); for (let i = 0, n = Math.min(await rows.count(), 12); i < n; i++) { await rows.nth(i).click(); await harmless(page, `${name}, row ${i + 1}`); await page.keyboard.press('Escape'); await expect(sheet(page)).toBeHidden(); } }
  await tab(page, 'Today'); await page.getByRole('button', { name: 'One thing at a time' }).click(); await harmless(page, 'one thing at a time'); await page.keyboard.press('Escape'); await page.locator('[data-do=leave]').first().click(); await harmless(page, 'leaving'); await page.keyboard.press('Escape');
  await tab(page, 'Week'); await page.locator('main .dayrow').first().click(); await sheet(page).locator('[data-do=move]').first().click(); await harmless(page, 'moving'); await sheet(page).locator('[data-do=moveto]').first().click(); await harmless(page, 'moved'); await sheet(page).getByRole('button', { name: 'Undo' }).click();
  await tab(page, 'Week'); await page.getByRole('button', { name: 'Reminders' }).click(); await harmless(page, 'reminders'); await page.keyboard.press('Escape'); await more(page, 'Send a setup'); await harmless(page, 'send a setup'); await page.keyboard.press('Escape'); await setting(page, /Name and color|People/); await harmless(page, 'people'); await page.keyboard.press('Escape');
}

for (const [how, bad] of Object.entries(AWFUL)) test(`harmful words are only words on every screen (${how})`, async ({ page, site }) => {
  await site.open(page, data({ people: [poison(bad), { ...poison(bad), id: 'p2' }] })); await expect(page.locator('.cards .card b').first()).toHaveText(bad.trim()); await everyScreen(page);
});

for (const [how, bad] of Object.entries(AWFUL)) test(`a harmful setup file from another phone does nothing (${how})`, async ({ page, site }) => {
  const p = poison(bad), setup = { lists: p.lists, outings: p.outings, week: p.week, temps: { warm: bad, cool: bad, cold: bad } }; p.lists[0].id = bad; p.lists[0].icon = bad; p.lists[0].when = bad; p.week[3][0].leave = bad; await site.open(page); await more(page, 'Send a setup');
  await page.locator('#setupfile').setInputFiles({ name: 'setup.txt', mimeType: 'text/plain', buffer: Buffer.from(JSON.stringify({ app: 'needs-list', kind: 'setup', name: bad, setup })) }); await expect(sheet(page).getByRole('button', { name: 'Use it' })).toBeVisible(); await harmless(page, 'the question before using it'); await sheet(page).getByRole('button', { name: 'Use it' }).click(); await harmless(page, 'after using it');
  const now = (await saved(page)).people[0]; expect(now.lists[0].id).toMatch(/^[\w-]+$/); expect(['daily', 'out', 'last']).toContain(now.lists[0].when); expect(now.lists[0].icon).toMatch(/^\w+$/); expect(now.week[3][0].leave).toBe(''); expect(now.temps).toEqual({ warm: 65, cool: 60, cold: 40 }); await page.reload(); await everyScreen(page);
});

test('a harmful weather answer does nothing', async ({ page, context, site }) => {
  await context.grantPermissions(['geolocation']); await context.setGeolocation({ latitude: 10.04812, longitude: -30.14742 }); const on = data({ settings: { ...data().settings, weather: true } }), time = Array.from({ length: 24 }, (_, h) => `${DAY}T${String(h).padStart(2, '0')}:00`), all = x => time.map(() => x);
  let reply = {}; const got = await answer(page, WEATHER, () => reply); await site.open(page, on);
  for (const r of [{ hourly: { time, apparent_temperature: all(TAG), precipitation_probability: all(TAG), snowfall: all(TAG) } }, { hourly: { time: all(TAG), apparent_temperature: all(50) } }, { hourly: { time, apparent_temperature: all(50), precipitation_probability: all(TAG), snowfall: all(TAG) } }, { hourly: TAG }, { reason: TAG, error: true }, TAG]) {
    reply = r; const before = got.length; await page.evaluate(() => localStorage.removeItem('needs-list.sky')); await page.reload(); await expect.poll(() => got.length).toBeGreaterThan(before); await expect(page.locator('.cards .card b').first()).toBeVisible(); await harmless(page, JSON.stringify(r).slice(0, 80)); expect(JSON.stringify(await saved(page, 'needs-list.sky'))).not.toContain('evil');
  }
});

test('a harmful message from the voting script does nothing', async ({ page, site }) => { await answer(page, INBOX, n => (n === 1 ? ideas() : { ok: false, error: TAG })); await site.open(page); await more(page, 'Vote on ideas'); await sheet(page).getByRole('button', { name: 'Thumbs up' }).first().click(); await sheet(page).getByRole('button', { name: 'Send my votes' }).click(); await expect(page.locator('dialog.working')).toContainText(TAG); await harmless(page, 'the message'); });

test('the address can’t add anything to the page', async ({ page, site }) => { await site.open(page); await page.goto(`${site.url}?from=${encodeURIComponent(TAG)}#${encodeURIComponent(QUOTE)}`); await expect(page.locator('main h1')).toBeVisible(); await harmless(page, 'the address'); });

// The second safety net. If a screen ever forgets to protect its words, the policy in index.html still has to stop the code.
test('code that gets onto the page anyway is blocked from running', async ({ page, site, errors }) => {
  await site.open(page); const blocked = await page.evaluate(async () => {
    const seen = []; document.addEventListener('securitypolicyviolation', e => seen.push(e.effectiveDirective)); const add = make => { const e = make(); document.body.append(e); };
    document.body.insertAdjacentHTML('beforeend', '<img src="data:," onerror="window.evil=1"><button id="t" onclick="window.evil=1">x</button><a id="j" href="javascript:window.evil=1">x</a>'); document.querySelector('#t').click(); document.querySelector('#j').click();
    add(() => Object.assign(document.createElement('script'), { textContent: 'window.evil = 1' })); add(() => Object.assign(document.createElement('script'), { src: 'https://example.com/x.js' })); add(() => Object.assign(document.createElement('iframe'), { src: 'https://example.com/' }));
    await fetch('https://example.com/', { method: 'POST', body: 'x' }).catch(() => {}); await new Promise(done => setTimeout(done, 300)); return { evil: window.evil, seen };
  }); expect(blocked.evil).toBeUndefined(); for (const rule of ['script-src-attr', 'script-src-elem', 'connect-src', 'frame-src']) expect(blocked.seen, rule).toContain(rule); expect(site.outside).toEqual([]); errors.length = 0; // the browser reports each one it blocks as an error
});
