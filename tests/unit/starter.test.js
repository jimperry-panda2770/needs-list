'use strict';
// The ready-made lists and example places that every new person starts with.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { ROOT, load } = require('./helpers.js'), { READY_LISTS: LISTS, EXAMPLE_PLACES: PLACES } = load('starter.js');
const app = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8'), names = items => [...items].map(i => (Array.isArray(i) ? i[0] : i));

test('every ready-made list has its own key and name, a time to show, and things on it', () => {
  assert.equal(new Set([...LISTS].map(l => l.key)).size, LISTS.length); assert.equal(new Set([...LISTS].map(l => l.name.toLowerCase())).size, LISTS.length);
  for (const l of LISTS) { assert.ok(['out', 'daily', 'last'].includes(l.when), l.name); assert.ok(l.items.length > 0 && l.items.length <= 60, l.name); assert.equal(new Set(names(l.items)).size, l.items.length, `${l.name} has something twice`); }
});
test('every list has a picture the app can draw', () => { const known = /const LIST_ICONS = \{([^}]+)\}/.exec(app)[1]; for (const l of LISTS) assert.match(known, new RegExp(`\\b${l.icon}:`), l.name); });
test('things use only weather the app understands', () => { for (const l of LISTS) for (const i of l.items) if (Array.isArray(i)) { assert.ok(['', 'warm', 'mild', 'cool', 'cold', 'wet'].includes(i[1]), i[0]); assert.ok(i[0].length <= 60); } });
test('new people start with a list for every day, for going out and for the last check', () => { for (const when of ['daily', 'out', 'last']) assert.ok([...LISTS].some(l => l.start && l.when === when), when); });
test('example places use real days', () => { assert.ok(PLACES.length > 0); for (const p of PLACES) for (const [day, extras] of Object.entries(p.days)) { assert.ok(Number(day) >= 0 && Number(day) <= 6, p.name); assert.ok(Array.isArray([...extras])); } });

test('each test gets its own copy of the made-up information', () => { const { data } = require('../samples.js'), before = JSON.stringify(data()), mine = data(); mine.settings.look = 'x'; delete mine.seen.places; mine.people[0].lists.length = 0; assert.equal(JSON.stringify(data()), before); });
