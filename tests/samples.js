'use strict';
/* Realistic saved information, in the exact shape Needs List 1.2.0 stores it. All of it is made up.
   When the saved shape changes, add a new sample. Never edit an old one: it stands for what is already on people's phones. */
const thing = (id, name, wx = '', home = false) => ({ id, name, wx, home });
const SEEN = { wizard: true, places: true, all: true, setup: true, wx: true };

// Wednesday, January 6, 2027. One outing at 9:30, with an extra thing that comes home.
const DAY = '2027-01-06', NOON = '2027-01-06T08:00:00';
const person = (over = {}) => ({
  id: 'p1', name: 'Zoë', hue: 'teal',
  lists: [
    { id: 'l-daily', name: 'Morning', icon: 'drop', when: 'daily', items: [thing('i-teeth', 'Brush teeth'), thing('i-face', 'Wash face')] },
    { id: 'l-bag', name: 'Go Bag', icon: 'bag', when: 'out', items: [thing('i-snack', 'Snacks & "treats"'), thing('i-cup', 'Water cup', '', true), thing('i-gloves', 'Gloves', 'cold')] },
    { id: 'l-last', name: 'Leaving House', icon: 'door', when: 'last', items: [thing('i-shoes', 'Shoes')] }
  ],
  outings: [{ id: 'o-lib', name: 'Library', lists: ['l-bag', 'l-last'], items: [] }],
  week: [[], [], [], [{ id: 'e-wed', outing: 'o-lib', leave: '09:30', extras: [thing('x-book', 'Library books', '', true)] }], [], [], []],
  temps: { warm: 65, cool: 60, cold: 40 },
  days: { [DAY]: { c: { 'l-daily.i-teeth': 1 }, left: {} } },
  home: [{ id: 'h1', name: 'Blue scarf', from: 'Grandma', on: '2027-01-04' }],
  low: [{ id: 'w1', name: 'Snacks', from: 'Go Bag', on: '2027-01-05' }],
  ...over
});
const settings = { weather: false, warn: true, sound: false, calm: true, lead: 45, reset: 4, text: 'normal', look: 'ocean', mode: 'light', font: 'plain', contrast: false };
// Always a separate copy, so that a test that changes its own can't change the next one's.
const data = (over = {}) => structuredClone({ v: 1, me: 'p1', people: [person()], seen: SEEN, settings, ...over });

// A pretend answer to "which ideas can I vote on?"
const ideas = () => ({ ok: true, ideas: { limit: 2, now: [{ id: 'a', idea: 'A louder chime', group: 'Sounds' }, { id: 'b', idea: 'A bigger clock', group: 'Today', more: 'Shown at the top.' }, { id: 'c', idea: 'More pictures', group: 'Today' }], planned: [{ id: 'd', idea: 'A weekly look back', version: '9.0.0' }], live: [{ id: 'e', idea: 'A plain comment choice', version: '1.2.0' }] } });

module.exports = { ideas, SEEN, DAY, NOON, person, data };
