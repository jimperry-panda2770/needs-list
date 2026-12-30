'use strict';
// Fits every screen, and can be used by everyone. The automatic check finds many problems, but not all of them.
const { AxeBuilder } = require('@axe-core/playwright'), { test, expect, tab, more, sheet, answer } = require('./site.js'), { data, ideas } = require('../samples.js');
const SCREENS = [[320, 568, 'small phone'], [390, 844, 'phone'], [844, 390, 'phone on its side'], [820, 1180, 'tablet'], [1440, 900, 'computer']];
const TABS = ['Today', 'Week', 'Lists', 'Bring home'], SHEETS = ['Send a setup', 'What\'s new', 'Share this app', 'Put it on your phone', 'Feedback and rating', 'Vote on ideas', 'About this app'], SETTINGS = ['Colors', 'Text', 'Sound and motion', 'Leaving', 'Weather', 'New day', 'Backup and erase'];
const looks = change => data({ settings: { ...data().settings, ...change } });
const tooWide = page => page.evaluate(() => { const box = [...document.querySelectorAll('dialog[open]')].pop() || document.documentElement; return [...box.querySelectorAll('*')].filter(e => !e.closest('.sr') && !e.closest('svg') && e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1)).map(e => e.outerHTML.slice(0, 90)).concat(box.scrollWidth > box.clientWidth + 1 ? ['sideways scrolling'] : []); });
// A row can be half hidden behind a pop-up's bottom bar just because of where the list is scrolled. Those are scrolled into view and measured again. One that is really too small still fails.
async function axe(page) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze(), left = [], line = (v, nodes) => `${v.id}: ${nodes.map(n => `${n.target} ${n.any[0]?.message ?? ''}`).join(' | ')}`;
  for (const v of violations) {
    if (v.id !== 'target-size') { left.push(line(v, v.nodes)); continue; }
    for (const n of v.nodes) { const spot = String(n.target[0]); await page.locator(spot).first().evaluate(e => e.scrollIntoView({ block: 'center' })); const again = await new AxeBuilder({ page }).include(spot).withRules(['target-size']).analyze(); for (const a of again.violations) left.push(line(a, a.nodes)); }
  }
  return left;
}
// Visits every screen and sheet, and runs a check on each.
async function everywhere(page, check) {
  await answer(page, 'https://script.google.com/', () => ideas()); for (const name of TABS) { await tab(page, name); await check(name); } await tab(page, 'Today'); await page.locator('.face2').first().click(); await check('a card'); await page.keyboard.press('Escape'); await page.getByRole('button', { name: 'One thing at a time' }).click(); await check('one thing'); await page.keyboard.press('Escape');
  await tab(page, 'More'); await check('More'); await page.keyboard.press('Escape'); for (const name of SHEETS) { await more(page, name); if (name === 'Vote on ideas') await expect(page.locator('.idea')).toHaveCount(3); await check(name); await page.keyboard.press('Escape'); if (name === 'Feedback and rating') await page.keyboard.press('Escape'); }
  await more(page, 'Settings'); await check('Settings'); for (const name of SETTINGS) { await page.locator('main .ln', { hasText: name }).first().click(); await check(name); await page.keyboard.press('Escape'); } await page.getByRole('button', { name: 'Help', exact: true }).click(); await check('Help');
}

// The two letterings that come with the app, because they look the same on every computer. Standard uses whatever font the device has.
for (const [width, height, name] of SCREENS) for (const text of ['normal', 'xxl']) for (const font of ['atkinson', 'lexend']) test(`nothing is cut off on a ${name}, with ${text === 'xxl' ? 'the largest' : 'standard'} text in ${font}`, async ({ page, site }) => { await page.setViewportSize({ width, height }); await site.open(page, looks({ text, font })); await everywhere(page, async where => { expect(await tooWide(page), where).toEqual([]); }); });

for (const mode of ['light', 'dark']) for (const theme of ['board', 'ocean', 'garden', 'berry', 'stone', 'fantastic', 'high contrast']) test(`accessibility: ${theme}, ${mode}`, async ({ page, site }) => { test.setTimeout(120_000); await page.emulateMedia({ reducedMotion: 'reduce' }); await site.open(page, looks({ mode, look: theme === 'high contrast' ? 'board' : theme, contrast: theme === 'high contrast' })); await everywhere(page, async where => { expect(await axe(page), where).toEqual([]); }); });

// Known and not fixed yet: the "All of" switch on each Today card is 39 pixels tall. It passes the accessibility rule (24) but not our own goal (44).
// Once the app is fixed, take this line out. Nothing else may be added here without Jim's yes.
const KNOWN_SMALL = ['button.all'];

test('buttons are big enough for a finger', async ({ page, site }) => {
  await site.open(page); const small = () => page.evaluate(known => [...([...document.querySelectorAll('dialog[open]')].pop() || document).querySelectorAll('button:not(.link), .btn, select, input:not([type=radio],[type=checkbox])')].filter(e => { const r = e.getBoundingClientRect(), least = known.some(k => e.matches(k)) ? 24 : 43.5; return e.getClientRects().length && (r.height < least || r.width < least); }).map(e => `${e.outerHTML.slice(0, 70)} ${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`), KNOWN_SMALL); await everywhere(page, async where => { expect(await small(), where).toEqual([]); });
  await page.keyboard.press('Escape'); await expect(sheet(page)).toBeHidden();
});
