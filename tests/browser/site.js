'use strict';
/* Gives every test its own copy of the app, on its own address, in a folder like GitHub Pages uses.
   The copy can be changed while the app is open, which is how a published update looks to a phone. */
const base = require('@playwright/test'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { serve } = require('../../scripts/serve.js'), { readApp } = require('../../scripts/project.js');
const ROOT = path.join(__dirname, '..', '..'), APP = readApp(ROOT), FOLDER = 'needs-list';
const { NOON, data } = require('../samples.js');
const SKIP = /^(node_modules|\.git|test-results|playwright-report|docs)([\\/]|$)/;

const test = base.test.extend({
  // Every page is watched for errors and blocked content. A test that expects some can empty the list.
  errors: [async ({ context }, use) => {
    const errors = [];
    const watch = page => { page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); };
    context.on('page', watch);
    await use(errors);
    base.expect(errors, 'errors in the page').toEqual([]);
  }, { auto: true }],

  site: async ({ context, errors }, use) => {
    void errors;
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'pwa-site-')), broken = new Set(), outside = [];
    fs.cpSync(ROOT, root, { recursive: true, filter: from => !SKIP.test(path.relative(ROOT, from)) });
    const server = await serve({ getRoot: () => root, folder: FOLDER, answer: name => (broken.has(name) ? 500 : 0) });
    // Nothing in a test may reach the internet. Any attempt is written down.
    // The app's own security policy stops outside requests too, and a blocked one shows up as an error.
    await context.route(url => url.origin !== new URL(server.url).origin && /^https?:/.test(url.href), route => { outside.push({ url: route.request().url(), body: route.request().postData() }); return route.abort(); });

    const site = {
      url: server.url, root, broken, outside, app: APP,
      edit(name, from, to) { const file = path.join(root, name), text = fs.readFileSync(file, 'utf8'), next = text.replace(from, to); if (next === text) throw new Error(`Nothing changed in ${name}`); fs.writeFileSync(file, next); },
      // Publishes a new version, the way a release would.
      publish(version, main = 'Something new.') {
        site.edit('version.js', /\n {2}version: '[^']+'/, `\n  version: '${version}'`);
        site.edit('version.js', 'notes: [', `notes: [\n    { version: '${version}', date: 'January 1, 2027', main: '${main}', items: ['${main}'] },`);
      },
      // Opens the app at a fixed day and time, with information that was already saved. Use null for a brand new phone.
      async open(page, saved = data(), { at = NOON, more = {} } = {}) {
        await page.clock.install({ time: new Date(at) });
        await page.goto(`${server.url}icon-192.png`);
        const start = { ...(saved === null ? {} : { [`${APP.id}.data`]: typeof saved === 'string' ? saved : JSON.stringify(saved) }), ...more };
        await page.evaluate(all => { for (const [k, v] of Object.entries(all)) localStorage.setItem(k, v); }, start);
        await page.goto(server.url); await page.locator('main').waitFor({ state: 'attached' });
      },
      // Waits until the app is saved on the device and in charge of its own page.
      ready: page => page.evaluate(async () => { await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(done => navigator.serviceWorker.addEventListener('controllerchange', done, { once: true })); }),
      key: `${APP.id}.data`
    };
    await use(site);
    base.expect(outside, 'requests to other websites').toEqual([]);
    await server.close(); fs.rmSync(root, { recursive: true, force: true });
  }
});

const saved = (page, key = `${APP.id}.data`) => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
const sheet = page => page.locator('#sheet');
const feed = page => page.locator('#kfeed'); // Feedback has its own window, on top of any other
const tab = (page, name) => page.getByRole('navigation', { name: 'Main menu' }).getByRole('button', { name }).click();
const more = async (page, name) => { await tab(page, 'More'); await sheet(page).getByRole('button', { name }).click(); };
const setting = async (page, name) => { await more(page, 'Settings'); await page.locator('main').getByRole('button', { name }).click(); };
// Answers from outside services, made up here. Nothing in a test reaches the real ones.
const answer = async (page, address, reply) => { const got = []; await page.context().route(`${address}**`, route => { got.push({ url: route.request().url(), body: route.request().postData() }); const r = reply(got.length); return r === 'offline' ? route.abort() : route.fulfill({ json: r, headers: { 'Access-Control-Allow-Origin': '*' } }); }); return got; };

module.exports = { test, expect: base.expect, APP, ROOT, FOLDER, saved, sheet, feed, tab, more, setting, answer };
