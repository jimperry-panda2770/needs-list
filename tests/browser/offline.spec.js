'use strict';
// Offline use, the service worker and installing.
const fs = require('node:fs'), { test, expect, FOLDER, saved, sheet, tab, more, setting } = require('./site.js'), { data } = require('../samples.js'), { offlineFiles } = require('../../scripts/project.js');

test('every file is kept on the device, in this app’s own folder', async ({ page, site }) => {
  await site.open(page); await site.ready(page); const state = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready, names = await caches.keys(), kept = []; for (const n of names) for (const q of await (await caches.open(n)).keys()) kept.push(new URL(q.url).pathname); return { scope: new URL(r.scope).pathname, names, kept: kept.sort() }; });
  expect(state.scope).toBe(`/${FOLDER}/`); expect(state.names).toEqual([`needs-list-${site.app.version}`]); expect(state.kept).toEqual(offlineFiles(fs.readFileSync(`${site.root}/sw.js`, 'utf8')).map(f => `/${FOLDER}/${f === './' ? '' : f}`).sort());
});

test('without a signal it opens, saves, and shows every screen', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await page.getByRole('switch', { name: 'All of Go Bag' }).click(); await page.reload(); await expect(page.locator('.face2', { hasText: 'Go Bag' })).toContainText('Done');
  for (const name of ['Week', 'Lists', 'Bring home', 'Today']) { await tab(page, name); await expect(page.locator('main h1')).toBeVisible(); } for (const name of ['What\'s new', 'Share this app', 'Feedback and rating', 'About this app']) { await more(page, name); await expect(page.locator(name === 'Feedback and rating' ? '#kfeed-title' : '#sheet-title')).toBeVisible(); await page.keyboard.press('Escape'); if (name === 'Feedback and rating') await page.keyboard.press('Escape'); }
  const second = await context.newPage(); await second.goto(`${site.url}?from=home`); await expect(second.locator('main h1')).toBeVisible(); expect(await page.evaluate(async () => { await document.fonts.load('16px Lexend'); return (await Promise.all(['qr.svg', 'icon-512.png', 'font-lexend.woff2'].map(f => fetch(f)))).every(r => r.ok); })).toBe(true);
});

test('a backup can be saved and brought back without a signal', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await setting(page, 'Backup and erase'); const [file] = await Promise.all([page.waitForEvent('download'), sheet(page).getByRole('button', { name: 'Save a backup file' }).click()]), text = fs.readFileSync(await file.path()); await page.keyboard.press('Escape');
  await tab(page, 'Today'); await page.getByRole('switch', { name: 'All of Go Bag' }).click(); await setting(page, 'Backup and erase'); await page.locator('#restore').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: text }); await sheet(page).getByRole('button', { name: 'Restore', exact: true }).click(); await expect.poll(() => saved(page)).toEqual(data());
});

test('Chromium says the app can be installed', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); const tools = await context.newCDPSession(page), { errors, data: text } = await tools.send('Page.getAppManifest'); expect(errors).toEqual([]); expect(JSON.parse(text).name).toBe('Needs List');
  const { installabilityErrors } = await tools.send('Page.getInstallabilityErrors'); expect(installabilityErrors.map(e => e.errorId).filter(id => id !== 'in-incognito')).toEqual([]); // tests always run in a private window
});

test('nothing is loaded from outside the app’s folder', async ({ page, site }) => { const asked = []; page.on('request', r => { if (r.url().startsWith('http')) asked.push(new URL(r.url()).pathname); }); await site.open(page); await site.ready(page); expect(asked.length).toBeGreaterThan(5); expect(asked.filter(p => !p.startsWith(`/${FOLDER}/`))).toEqual([]); });
