(() => {
'use strict';
const APP = window.APP, VERSION = APP.version, READY = window.READY_LISTS, PLACES = window.EXAMPLE_PLACES; // the version and its notes live in version.js
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app'), sheet = $('#sheet'), tour = $('#tour');

/* ---------- Small helpers ---------- */
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newId = () => crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const iso = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const noon = d => new Date(d + 'T12:00:00');
const plusDays = (d, n) => { const x = noon(d); x.setDate(x.getDate() + n); return iso(x); };
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const dow = d => noon(d).getDay(), dayName = d => DAYS[dow(d)], shortDate = d => noon(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const store = { get(k) { try { return JSON.parse(localStorage.getItem(APP.id + '.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(APP.id + '.' + k, JSON.stringify(v)); return true; } catch { return false; } } };
const ICONS = { close: 'M6 6l12 12M18 6L6 18', apps: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', info: 'M12 2.8a9.2 9.2 0 1 0 0 18.4a9.2 9.2 0 1 0 0-18.4M12 11v6M12 7.2v.1', today: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13.500 16.500l2.500 2.500l4.500-5', week: 'M4 6h16v14H4zM4 10.500h16M8 3.500v4M16 3.500v4M8 14.500h.1M12 14.500h.1M16 14.500h.1', list: 'M4 5h4v4H4zM11 7h9M4 11.500h4v4H4zM11 13.500h9M4 18h4v2.500H4zM11 19.300h9', home: 'M3.5 11.500L12 4l8.5 7.500M6 10v10h12V10M10 20v-6h4v6', more: 'M5 12h.1M12 12h.1M19 12h.1', dots: 'M12 5h.1M12 12h.1M12 19h.1', plus: 'M12 5v14M5 12h14',
  help: 'M12 2.8a9.2 9.2 0 1 0 0 18.4a9.2 9.2 0 1 0 0-18.4M9.3 9.4a2.8 2.8 0 1 1 4.1 2.500c-.9.5-1.4 1-1.4 2M12 17v.1', feedback: 'M4 4h16v12h-9l-5 4v-4h-2z', pen: 'M4 20l1-5L16 4l4 4L9 19z', star: 'M12 3l2.7 5.8l6.3.8l-4.6 4.300l1.2 6.300L12 17l-5.6 3.200l1.2-6.300L3 9.600l6.3-.8z', gear: 'M12 8.500a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  news: 'M5 4h14v16H5zM8 8h8M8 12h8M8 16h5', phone: 'M7 2h10v20H7zM11 18.500h2', heart: 'M12 20C2 13 5 5 9 5q2 0 3 2q1-2 3-2c4 0 7 8-3 15z', play: 'M7 4l13 8l-13 8z', check: 'M4 12l6 6L20 6', trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', note: 'M9 18V5h9v3H9M6.5 15.500a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5', share: 'M12 15V3m0 0L8 7m4-4l4 4M7 11H5v10h14V11h-2',
  aloud: 'M14.6 2.08a1 1 0 0 1 1.32-.49c.26.14 0 0 0 0h.01l.02.02.3.16q.31.15.8.49c.65.43 1.5 1.1 2.32 2.01A10.8 10.8 0 0 1 22 13.13a1 1 0 0 1-1.98-.26 8.8 8.8 0 0 0-2.13-7.27 10 10 0 0 0-2.8-2.19 1 1 0 0 1-.49-1.33M9.92 4.63a1 1 0 0 0-1.86 0l-5.5 14a1 1 0 0 0 1.86.74L6.15 15h5.7l1.72 4.37a1 1 0 0 0 1.86-.74zM11.07 13H6.93L9 7.73zm4.38-7.4a1 1 0 0 0-.9 1.8c.3.14.8.57 1.23 1.26.42.67.72 1.48.72 2.34a1 1 0 0 0 2 0c0-1.31-.45-2.5-1.03-3.41a5.6 5.6 0 0 0-2.02-1.98', speak: 'M4 9.500v5h3.500L12 18.500v-13L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a7.5 7.5 0 0 1 0 11', stop: 'M7 7h10v10H7z', cloud: 'M7 15.500a4 4 0 0 1 .3-8a5.5 5.5 0 0 1 10.5 1.300a3.4 3.4 0 0 1-.3 6.700M8.5 18.500l-1 2.500M12.5 18.500l-1 2.500M16.5 18.500l-1 2.5', clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l3.5 2', people: 'M9 4a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M2.500 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 4.500a3.200 3.200 0 0 1 0 6M18 14.300c2.200.8 3.500 2.700 3.500 5.700', up: 'M12 20V5M6 11l6-6l6 6', low: 'M5 9h14l-1.500 11h-11zM8 9l2-5M16 9l-2-5M9 16h6', undo: 'M8 5L4 9l4 4M4 9h10a5.500 5.500 0 0 1 0 11H8',
  // One for each kind of list
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z', shirt: 'M8.500 4L3 7.500l2 4l2-1V20h10v-9.500l2 1l2-4L15.500 4a3.500 3.500 0 0 1-7 0z', bag: 'M6 8h12a2 2 0 0 1 2 2v10H4V10a2 2 0 0 1 2-2zM9 8V6a3 3 0 0 1 6 0v2M8 14h8v3H8z', door: 'M6 21V3h12v18M3 21h18M14.500 12.500h.1', food: 'M6 3v6a2.500 2.500 0 0 0 5 0V3M8.500 11.500V21M17 21v-7h-3c0-6 1-10 3-11z', book: 'M4 5c3-1 6-1 8 1c2-2 5-2 8-1v14c-3-1-6-1-8 1c-2-2-5-2-8-1zM12 6v14', moon: 'M19 14.500A8 8 0 0 1 9.500 5a8 8 0 1 0 9.500 9.500z', swim: 'M3 17c2-1.500 4-1.500 6 0s4 1.500 6 0s4-1.500 6 0M3 21c2-1.500 4-1.500 6 0s4 1.500 6 0s4-1.500 6 0M7 13l5-4l-3-3l4-2M17 7.500a1.500 1.500 0 1 0 0 3a1.500 1.500 0 1 0 0-3', paw: 'M12 12c-3 0-5 3-5 5s2 3 5 2c3 1 5 0 5-2s-2-5-5-5M6 9.500v.6M10 6v.6M14 6v.6M18 9.500v.6' };
const LIST_ICONS = { list: 'List', drop: 'Washing', shirt: 'Clothes', bag: 'Bag', cloud: 'Weather', phone: 'Phone', door: 'Door', food: 'Food', book: 'Books', heart: 'Care', moon: 'Night', swim: 'Swim', paw: 'Pet', star: 'Star' };
const guessIcon = n => { const s = same(n), w = [['shirt', /cloth|dress|wear|laundry/], ['drop', /hygien|bath|wash|shower|teeth/], ['cloud', /weather/], ['phone', /phone|device|charg|tech/], ['door', /leav|last|door|before/], ['swim', /swim|pool|beach/], ['food', /lunch|food|snack|meal|kitchen/], ['book', /school|class|book|homework/], ['moon', /night|bed|sleep/], ['paw', /pet|dog|cat/], ['bag', /bag|pack|gym/], ['heart', /care|health|calm/]].find(x => x[1].test(s)); return w ? w[0] : 'list'; };
// The read aloud icon is from Fluent System Icons, copyright (c) Microsoft Corporation, used under the MIT License: https://github.com/microsoft/fluentui-system-icons
const icon = n => `<svg class="ico${n === 'more' || n === 'dots' ? ' fat' : ''}" viewBox="0 0 24 24" aria-hidden="true" data-safe><path${n === 'aloud' ? ' fill="currentColor" stroke="none"' : ''} d="${ICONS[n]}"/></svg>`;
const line = (ico, text, act, id = '', now = '', more = '') => `<button class="ln" type="button" data-do="${act}" ${id ? `data-id="${esc(id)}"` : ''} ${more}>${icon(ico)}<span data-safe>${text}</span>${now ? `<small>${now}</small>` : ''}</button>`;
const same = s => String(s).trim().toLowerCase();
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
const say = t => { $('#say').textContent = ''; setTimeout(() => { $('#say').textContent = t; }, 60); };
// A short message. It goes where it covers no button, closes with a tap or Escape, and can be read aloud.
function toast(t) { if (Working.on) { Working.done(t); return; } toastOff(); const el = $('#toast'); el.innerHTML = `<p>${esc(t)}</p>${speakBtn()}`; place(el); requestAnimationFrame(() => place(el)); toastSoon(5000); }
function toastOff() { clearTimeout(toast.t); if ($('#toast .speak.on')) hush(); $('#toast').replaceChildren(); }
// It stays while it is read aloud, or while its button has the focus.
function toastSoon(ms) { clearTimeout(toast.t); toast.t = setTimeout(() => { if ($('#toast :is(.on, :focus-visible)')) toastSoon(1000); else toastOff(); }, ms); }
// Looks upward from the menu for a place without buttons. Where there is none, it takes the place that covers the least.
function place(el) {
  const { left, right, height } = el.getBoundingClientRect(); if (!height) return;
  const floor = ($('nav.tabs')?.getBoundingClientRect().top ?? innerHeight) - 10, roof = ($('header.top')?.getBoundingClientRect().bottom ?? 0) + 6;
  const taps = [...document.querySelectorAll(':is(main, #timer, #update) :is(button, a, input, select, textarea, summary, label)')].map(x => [x.getBoundingClientRect(), x.matches('.btn.main') ? 99 : 1]).filter(([b]) => b.width && b.right > left && b.left < right); // the main button counts most
  let best = floor, least = Infinity;
  for (let low = floor; low - height >= roof && least; low -= 6) { const hidden = taps.reduce((n, [b, much]) => n + much * Math.max(0, Math.min(low, b.bottom - 2) - Math.max(low - height, b.top + 2)) * (Math.min(right, b.right) - Math.max(left, b.left)), 0); if (hidden < least) { least = hidden; best = low; } }
  el.style.bottom = `${Math.round(innerHeight - best)}px`;
}
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const minText = n => n < 60 ? plural(n, 'minute') : plural(Math.floor(n / 60), 'hour') + (n % 60 ? ' ' + n % 60 + ' min' : '');
const clock = t => { const [h, m] = t.split(':').map(Number); return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
const andList = a => a.length < 2 ? String(a[0] ?? '') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

/* ---------- What is saved on this phone ---------- */
const HUES = { red: ['Red', '#b3261e'], orange: ['Orange', '#a84300'], green: ['Green', '#1f6b3a'], teal: ['Teal', '#0b6470'], blue: ['Blue', '#1a56b0'], purple: ['Purple', '#6a2bb0'], pink: ['Pink', '#a81e6a'], brown: ['Brown', '#6b4230'] };
const TEXTS = { normal: 'Normal', large: 'Large', xl: 'Larger', xxl: 'Largest' };
const WHEN = { out: 'With outings', daily: 'Every day', last: 'Last check' };
const TEMPS = { warm: 65, cool: 60, cold: 40 };
const wxName = (k, t) => ({ warm: `If it's ${t.warm}°F or more`, mild: `If it's under ${t.warm}°F`, cool: `If it's under ${t.cool}°F`, cold: `If it's under ${t.cold}°F`, wet: 'If rain or snow is likely' }[k] || '');
const WX = ['', 'warm', 'mild', 'cool', 'cold', 'wet'];
const fresh = () => ({ v: 1, me: '', people: [], seen: {}, settings: { weather: false, warn: true, sound: false, calm: false, lead: 45, reset: 4, text: 'normal', look: 'board', mode: 'phone', font: 'plain', contrast: false } });
// The colors in each theme's round sample, and in the confetti. The rest are in styles.css.
const LOOKS = { board: ['Board', ['#5a3d31', '#f2e6d8']], ocean: ['Ocean', ['#0b5c86', '#bfe9f2']], garden: ['Garden', ['#2f6b3a', '#f3e08a']], berry: ['Berry', ['#8a1d5c', '#ffd0e4']], stone: ['Stone', ['#4d5358', '#e3e1dc']],
  fantastic: ['Fantastic', ['#e40303', '#ffffff', '#ff8c00', '#ffafc8', '#ffed00', '#74d7ee', '#008026', '#613915', '#004dff', '#000000', '#750787', '#ffffff']] };
const okId = v => String(v ?? '').replace(/[^\w-]/g, '').slice(0, 60), okName = (v, n = 60) => String(v ?? '').trim().slice(0, n), okTime = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '';
const arr = v => (Array.isArray(v) ? v : []).filter(x => x && typeof x === 'object');
const okItem = x => ({ id: okId(x.id) || newId(), name: okName(x.name), wx: WX.includes(x.wx) ? x.wx : '', home: x.home === true });
const okItems = v => arr(v).map(okItem).filter(x => x.name).slice(0, 60);
const okEntry = x => ({ id: okId(x.id) || newId(), outing: okId(x.outing), leave: okTime(x.leave), extras: okItems(x.extras) });
function okSetup(x) { // lists, outings and the week: what a setup file holds
  const lists = arr(x.lists).map(l => ({ id: okId(l.id) || newId(), name: okName(l.name) || 'List', icon: Object.hasOwn(LIST_ICONS, l.icon) ? l.icon : guessIcon(l.name || ''), when: Object.hasOwn(WHEN, l.when) ? l.when : 'out', items: okItems(l.items) })).slice(0, 40), has = new Set(lists.map(l => l.id));
  const outings = arr(x.outings).map(o => ({ id: okId(o.id) || newId(), name: okName(o.name) || 'Outing', lists: (Array.isArray(o.lists) ? o.lists : []).map(okId).filter(i => has.has(i)), items: okItems(o.items) })).slice(0, 40), out = new Set(outings.map(o => o.id));
  const week = Array.from({ length: 7 }, (_, i) => arr(x.week?.[i]).map(okEntry).filter(e => out.has(e.outing)).slice(0, 8)), temps = { ...TEMPS };
  for (const k in TEMPS) { const n = Math.round(+x.temps?.[k]); if (n >= -40 && n <= 120) temps[k] = n; }
  return { lists, outings, week, temps };
}
function okPerson(x) {
  const s = okSetup(x), out = new Set(s.outings.map(o => o.id)), days = {};
  for (const [d, r] of Object.entries(x.days && typeof x.days === 'object' ? x.days : {})) if (/^\d{4}-\d\d-\d\d$/.test(d) && r && typeof r === 'object') days[d] = { c: Object.fromEntries(Object.entries(r.c || {}).filter(([k, v]) => /^[\w.!-]+$/.test(k) && (v === 1 || v === 2))), left: Object.fromEntries(Object.entries(r.left || {}).filter(([k, v]) => /^[\w-]+$/.test(k) && +v)), ...(Array.isArray(r.swap) ? { swap: arr(r.swap).map(okEntry).filter(e => out.has(e.outing)) } : {}) };
  const keep = v => arr(v).map(i => ({ id: okId(i.id) || newId(), name: okName(i.name), from: okName(i.from), on: /^\d{4}-\d\d-\d\d$/.test(i.on) ? i.on : iso() })).filter(i => i.name);
  return { id: okId(x.id) || newId(), name: okName(x.name, 20) || 'Me', hue: Object.hasOwn(HUES, x.hue) ? x.hue : 'blue', ...s, days, home: keep(x.home), low: keep(x.low) };
}
function tidy(x) {
  const f = fresh(), d = { v: 1, me: okId(x.me), people: arr(x.people).map(okPerson).slice(0, 12), seen: x.seen && typeof x.seen === 'object' ? x.seen : {}, settings: Object.assign(f.settings, x.settings) }, s = d.settings, one = (o, v, or) => Object.hasOwn(o, v) ? v : or;
  s.look = one(LOOKS, s.look, 'board'); s.text = one(TEXTS, s.text, 'normal'); s.mode = ['phone', 'light', 'dark'].includes(s.mode) ? s.mode : 'phone'; s.font = ['plain', 'atkinson', 'lexend'].includes(s.font) ? s.font : 'plain';
  s.lead = [15, 30, 45, 60, 90].includes(+s.lead) ? +s.lead : 45; s.reset = clamp(Math.round(+s.reset) || 0, 0, 8);
  if (!d.people.some(p => p.id === d.me)) d.me = d.people[0]?.id || '';
  return d;
}
let canSave = true, D = read();
function read() { try { localStorage.getItem('x'); } catch { canSave = false; } const x = Saves.read(APP.id + '.data', undefined, APP.id + '.damaged'); if (!x) return fresh(); try { return tidy(x); } catch { store.set('damaged', x); return fresh(); } }
function save() { canSave = store.set('data', D); }
function applyLook() {
  const h = document.documentElement, s = D.settings;
  Object.assign(h.dataset, { text: s.text, look: s.look, mode: s.mode, font: s.font, contrast: s.contrast ? 'high' : 'normal', calm: s.calm ? 'on' : 'off' });
  $('meta[name=theme-color]').content = getComputedStyle(h).getPropertyValue('--bar').trim() || '#3d281f';
}

/* ---------- People, days and what is needed ---------- */
const many = () => D.people.length > 1; // one person on each phone. The controls for more only show where someone already added them.
const me = () => D.people.find(p => p.id === D.me) || D.people[0];
const listOf = (id, p = me()) => p.lists.find(l => l.id === id), outingOf = (id, p = me()) => p.outings.find(o => o.id === id);
// A new day starts at 4 AM unless Settings says otherwise, so a late night keeps its checks.
const today = () => { const d = new Date(); if (d.getHours() < D.settings.reset) d.setDate(d.getDate() - 1); return iso(d); };
const dayOf = (p, d) => p.days[d] ||= { c: {}, left: {} };
const entries = (p, d) => p.days[d]?.swap || p.week[dow(d)];
function clearOld() { const t = today(); let any = false; for (const p of D.people) for (const d of Object.keys(p.days)) if (d < t) { delete p.days[d]; any = true; } if (any) save(); }
const sample = o => ({ id: newId(), name: o[0], wx: o[1] || '', home: o[2] === true });
const readyList = k => { const r = READY.find(x => x.key === k); return { id: newId(), name: r.name, icon: r.icon, when: r.when, items: r.items.map(i => sample(Array.isArray(i) ? i : [i])) }; };
const newPerson = (name, hue, keys) => okPerson({ id: newId(), name, hue, lists: keys.map(readyList), outings: [], week: [] });
const STARTERS = READY.filter(r => r.start);
const readyIn = (p, r) => p.lists.find(l => same(l.name) === same(r.name) || r.was && same(l.name) === same(r.was));
const placeIn = (p, x) => p.outings.find(o => same(o.name) === same(x.name));
const outLists = p => p.lists.filter(l => l.when !== 'daily').map(l => l.id);
// Puts in every example that isn't there yet. Nothing the person added or changed is taken away.
function addExamples(p) {
  for (const r of STARTERS) { const l = readyIn(p, r), x = readyList(r.key); if (l) l.items.push(...x.items.filter(i => !l.items.some(o => same(o.name) === same(i.name)))); else { p.lists.push(x); if (x.when !== 'daily') p.outings.forEach(o => o.lists.push(x.id)); } }
  for (const x of PLACES) {
    let o = placeIn(p, x); if (!o) p.outings.push(o = { id: newId(), name: x.name, lists: outLists(p), items: [] });
    for (const [d, extras] of Object.entries(x.days)) { let e = p.week[d].find(e => e.outing === o.id); if (!e) p.week[d].push(e = { id: newId(), outing: o.id, leave: '', extras: [] }); extras.filter(n => !e.extras.some(i => same(i.name) === same(n))).forEach(n => e.extras.push(sample([n, '', true]))); }
  }
}
function dropOuting(p, id) { p.outings = p.outings.filter(o => o.id !== id); p.week = p.week.map(l => l.filter(e => e.outing !== id)); Object.values(p.days).forEach(d => { if (d.swap) d.swap = d.swap.filter(e => e.outing !== id); }); }
function dropList(p, id) { p.lists = p.lists.filter(l => l.id !== id); p.outings.forEach(o => { o.lists = o.lists.filter(i => i !== id); }); }
const examplePlaces = p => PLACES.map(x => placeIn(p, x)).filter(Boolean), exampleLists = p => STARTERS.map(x => readyIn(p, x)).filter(Boolean);
// The cards for one day. Tomorrow leaves out the every-day lists and the last check, because those can't be done ahead.
function cards(p, d) {
  const out = [], used = new Set(), es = entries(p, d), ahead = d > today();
  const put = (key, name, ico, kind, items, more = {}) => { const l = items.filter(i => needed(p, i, d)); if (l.length) out.push({ key, name, icon: ico, kind, items: l, ...more }); };
  const fromList = (l, kind, key = l.id, more = {}) => put(key, l.name, l.icon, kind, l.items.map(i => ({ ...i, k: key + '.' + i.id, list: l.id })), more);
  if (!ahead) p.lists.filter(l => l.when === 'daily').forEach(l => { used.add(l.id); fromList(l, 'daily'); });
  for (const e of es) {
    const o = outingOf(e.outing, p); if (!o) continue;
    put(e.id, 'Just for ' + o.name, 'star', 'extra', [...e.extras.map(i => ({ ...i, k: e.id + '.' + i.id })), ...o.items.map(i => ({ ...i, k: o.id + '.' + i.id }))], { entry: e.id });
  }
  p.lists.filter(l => l.when === 'out' && !used.has(l.id) && es.some(e => outingOf(e.outing, p)?.lists.includes(l.id))).forEach(l => fromList(l, 'pack', l.id, { entries: es.filter(e => outingOf(e.outing, p)?.lists.includes(l.id)).map(e => e.id) }));
  if (!ahead) for (const e of es) for (const id of outingOf(e.outing, p)?.lists || []) { const l = listOf(id, p); if (l?.when === 'last') fromList(l, 'last', e.id + '!' + l.id, { entry: e.id, place: outingOf(e.outing, p).name }); }
  return out;
}
const state = (p, d, k) => p.days[d]?.c[k] || 0;
const undone = (p, d, c) => c.items.filter(i => !state(p, d, i.k));
const forEntry = (c, e) => c.kind === 'daily' || c.entry === e.id || c.entries?.includes(e.id);

/* ---------- Weather: off until someone turns it on ---------- */
let SKY = store.get('sky'), skySay = '', skyBusy = false; // only the weather is kept, never the place
const skyFor = d => { const w = D.settings.weather && SKY && Date.now() - SKY.at < 432e5 ? SKY.days?.[d] : null; return w && [w.hi, w.lo].every(Number.isFinite) ? w : null; };
function needed(p, i, d) {
  const w = i.wx && skyFor(d), t = p.temps; if (!w) return true; // with no weather, everything shows, with a note about when it's needed
  return { warm: w.hi >= t.warm, mild: w.hi < t.warm, cool: w.lo < t.cool, cold: w.lo < t.cold, wet: w.wet >= 40 }[i.wx];
}
const hintOf = (p, i, d) => i.wx && !skyFor(d) ? wxName(i.wx, p.temps) : '';
const skyText = d => { const w = skyFor(d); return w ? `${w.lo === w.hi ? w.hi : w.lo + ' to ' + w.hi}°F${w.wet >= 40 ? w.snow ? ', snow' : ', rain' : ''}` : ''; };
async function checkSky(asked) {
  if (!D.settings.weather || skyBusy || (!asked && SKY && Date.now() - SKY.at < 36e5)) return;
  if (asked) Working.show('Checking the weather…');
  skyBusy = true; skySay = 'Checking the weather…'; showSky();
  try {
    if (!navigator.geolocation) throw { code: 9 };
    const at = (await new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no, { maximumAge: 36e5, timeout: 15000 }))).coords;
    // Rounded to about 7 miles, so it gives the area and not the address.
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${at.latitude.toFixed(1)}&longitude=${at.longitude.toFixed(1)}&hourly=apparent_temperature,precipitation_probability,snowfall&forecast_days=3&timezone=auto&temperature_unit=fahrenheit`, { credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(12000) });
    SKY = { at: Date.now(), days: skyDays((await r.json()).hourly) }; store.set('sky', SKY); skySay = '';
  } catch (e) {
    if (e.code === 1) { D.settings.weather = false; save(); }
    skySay = e.code === 1 ? 'Location is blocked, so the weather is off. You can allow it in your browser\'s site settings.' : 'Couldn\'t get the weather right now, so all the weather items are showing.';
  }
  skyBusy = false; showSky(); if (asked) skySay ? Working.fail(skySay) : Working.done('The weather check is on.');
}
// The part of each day people are usually out, 7 AM to 9 PM, leaving out hours that have passed.
function skyDays(h) {
  const now = iso() + 'T' + String(new Date().getHours()).padStart(2, '0'), g = {};
  h.time.forEach((t, i) => { const d = t.slice(0, 10), hr = +t.slice(11, 13), f = +h.apparent_temperature[i]; if (t < now || (d !== iso() || hr <= 21 && +now.slice(11) <= 21) && (hr < 7 || hr > 21) || h.apparent_temperature[i] === null || !Number.isFinite(f)) return; const x = g[d] ||= { hi: -200, lo: 200, wet: 0, snow: false }; x.hi = Math.max(x.hi, Math.round(f)); x.lo = Math.min(x.lo, Math.round(f)); x.wet = Math.max(x.wet, +h.precipitation_probability?.[i] || 0); if (+h.snowfall?.[i] > 0) x.snow = true; });
  if (!Object.keys(g).length) throw { code: 8 }; return g;
}
function showSky() { if (!sheet.open && !tour.open) draw(); else if (tab === 'today') draw(); const el = $('#sky'); if (el) el.textContent = skySay || skyText(today()); const b = $('[data-set=weather]', sheet); if (b) b.checked = D.settings.weather; }

/* ---------- Screens ---------- */
const TABS = [['today', 'Today'], ['week', 'Week'], ['lists', 'Lists', 'list'], ['home', 'Bring home'], ['more', 'More']];
let tab = 'today', viewing = '', seek = ''; // viewing is tomorrow's date while packing ahead
const view = () => viewing > today() ? viewing : today();
const title = (t, more = '') => `<div class="hd"><h1 tabindex="-1" data-safe>${t}</h1>${speakBtn()}${more}</div>`;
const topBtn = (act, name, ico, more = '') => `<button ${more} data-do="${act}" aria-label="${name}">${ico}</button>`;
const face = p => `<i class="face" style="background:${HUES[p.hue][1]}" aria-hidden="true">${esc([...p.name][0]?.toUpperCase() || '?')}</i>`;
function draw(focus) {
  if (tab === 'today') trail.length = 0; Back.need(depth());
  applyLook(); document.documentElement.dataset.tab = tab;
  const here = tab === 'settings' ? 'more' : tab, p = me();
  app.innerHTML = `<header class="top" data-safe><b>Needs List</b><span class="tools">${topBtn('sound', 'Sound', `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS.note}${D.settings.sound ? '' : 'M3 3l18 18'}"/></svg>`, `id="sound" aria-pressed="${D.settings.sound}"`)}${topBtn('feedback', 'Feedback', icon('feedback'))}${topBtn('help', 'Help', icon('help'))}</span></header>
  ${canSave ? '' : '<p class="banner">This browser isn\'t letting the app save. Your lists will be gone when you close it.</p>'}
  <main class="${tab}">${p ? SCREENS[tab](p) : ''}</main>
  <nav class="tabs" data-safe aria-label="Main menu">${TABS.map(([k, t, ico]) => { const n = k === 'home' && p ? p.home.length : 0; return `<button data-do="${k === 'more' ? 'moresheet' : 'tab'}" data-id="${k}" class="${n ? 'has' : ''}" ${k === here ? 'aria-current="page"' : ''} ${k === 'more' ? 'aria-haspopup="dialog"' : ''}><span class="pill">${icon(ico || k)}${n ? '<i></i>' : ''}</span><span>${t}${n ? `<span class="sr">, ${plural(n, 'thing')}</span>` : ''}</span></button>`; }).join('')}</nav>`;
  if (focus) (app.querySelector(focus) || app.querySelector('h1'))?.focus({ preventScroll: true });
}
// The phone's Back button. Today is the first screen. trail holds the screens passed on the way to this one.
const trail = [], ahead = () => viewing > today();
const depth = () => tab === 'today' ? (ahead() ? 2 : 1) : 2 + trail.length;
function stepBack() {
  if (tab === 'today' && !ahead()) return false;
  hush(); if (tab !== 'today') { tab = trail.pop() || 'today'; seek = ''; } viewing = '';
  lastTap = 'h1'; draw('h1'); scrollTo(0, 0); return true;
}
const goBack = () => { if (Back.dirty(app)) { Back.ask(stepBack); return true; } return stepBack(); };
const go = t => { hush(); if (t !== tab) { const i = trail.indexOf(t); if (i >= 0) trail.length = i; else if (tab !== 'today') trail.push(tab); } tab = t; seek = ''; viewing = ''; lastTap = 'h1'; close(); draw('h1'); scrollTo(0, 0); };
const seg = (name, list, now) => `<div class="seg">${Object.entries(list).map(([v, t]) => `<label><input type="radio" name="${name}" value="${esc(v)}" ${v === String(now) ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const radios = (name, list, now) => `<div class="choices">${Object.entries(list).map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${v === now ? 'checked' : ''}>${t}</label>`).join('')}</div>`;
const chips = (name, list, on = []) => `<div class="chips">${list.map(([v, t]) => `<label><input type="checkbox" name="${name}" value="${esc(v)}" ${on.includes(v) ? 'checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
const picks = (id, name, list, now) => `<select id="${id}" name="${name}">${Object.entries(list).map(([v, t]) => `<option value="${esc(v)}" ${v === String(now) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const swatch = k => { const c = LOOKS[k][1], n = c.length > 2 ? c : [...c, ...c, ...c, ...c]; return `<i class="swatch" style="background:conic-gradient(${n.map((x, i) => `${x} ${i * 360 / n.length}deg ${(i + 1) * 360 / n.length}deg`).join(',')})"></i>`; };
const themePick = p => `<fieldset><legend>Color theme</legend><div class="looks">${radios(p + 'look', Object.fromEntries(Object.keys(LOOKS).map(k => [k, swatch(k) + LOOKS[k][0]])), D.settings.look)}</div></fieldset><fieldset><legend>Light or dark</legend>${seg(p + 'mode', { phone: 'System', light: 'Light', dark: 'Dark' }, D.settings.mode)}</fieldset>`;
const textPick = p => `<fieldset><legend>Text size</legend>${seg(p + 'text', TEXTS, D.settings.text)}</fieldset><fieldset><legend>Lettering</legend>${seg(p + 'font', { plain: 'Standard', atkinson: 'Atkinson', lexend: 'Lexend' }, D.settings.font)}<span class="hint">Atkinson is made for low vision. Lexend is made for easier reading.</span></fieldset>`;
const huePick = now => `<fieldset><legend>Color</legend><div class="hues">${Object.entries(HUES).map(([k, [n, c]]) => `<label><input type="radio" name="hue" value="${k}" ${k === now ? 'checked' : ''}><i style="background:${c}"></i><span>${n}</span></label>`).join('')}</div></fieldset>`;
const dots = (act, id, name) => `<button class="dots" type="button" data-do="${act}" data-id="${esc(id)}" aria-haspopup="dialog" aria-label="More for ${esc(name)}">${icon('dots')}</button>`;
const slider = on => `<span class="sw ${on ? 'on' : ''}" aria-hidden="true"><i>${on ? icon('check') : ''}</i></span>`;

// Minutes until it's time to leave, or null when there's no time or it's another day.
const minsTo = (e, d) => { if (!e.leave || d !== today()) return null; const [h, m] = e.leave.split(':').map(Number), t = noon(d); t.setHours(h, m, 0, 0); if (h < D.settings.reset) t.setDate(t.getDate() + 1); return Math.ceil((t - Date.now()) / 6e4); };
const leaveText = (e, d) => { const n = minsTo(e, d); return !e.leave ? 'No set time' : n === null || n > 240 ? 'Leave at ' + clock(e.leave) : n > 0 ? `Leave in ${minText(n)}, at ${clock(e.leave)}` : n > -60 ? 'Time to leave' : 'Leave time was ' + clock(e.leave); };
function tripBar(p, e, d) {
  const o = outingOf(e.outing, p), left = p.days[d]?.left[e.id], n = minsTo(e, d), lead = D.settings.lead, wide = n === null || left ? 0 : clamp(100 * n / lead, 0, 100);
  return `<li class="trip${!left && n !== null && n <= 15 && n > -60 ? ' near' : ''}"><button class="tripname" data-do="trip" data-id="${e.id}" aria-haspopup="dialog"><b>${esc(o.name)}</b><span class="lt" data-e="${e.id}">${left ? 'Left at ' + new Date(left).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : leaveText(e, d)}</span></button>${d !== today() ? '' : left ? (p.home.length ? '<button data-safe class="btn" data-do="tab" data-id="home">Bring home</button>' : '') : `<button data-safe class="btn" data-do="leave" data-id="${e.id}" aria-label="Leave for ${esc(o.name)}">Leave</button>`}${n !== null && !left && n <= lead && n > 0 ? `<i class="fuse" aria-hidden="true"><i style="width:${wide}%"></i></i>` : ''}</li>`;
}
function cardHtml(p, d, c, out) {
  const left = undone(p, d, c).length, n = c.items.length, ok = !left;
  return `<li class="card ${c.kind}${ok ? ' done' : ''}${c.kind === 'daily' && out ? ' first' : ''}"><button class="all" role="switch" aria-checked="${ok}" data-do="${c.kind === 'last' ? 'card' : 'all'}" data-id="${c.key}" aria-label="${c.kind === 'last' ? 'Open' : 'All of'} ${esc(c.name)}">${slider(ok)}</button><button class="face2" data-do="card" data-id="${c.key}" aria-haspopup="dialog">${icon(c.icon)}<span><b>${esc(c.name)}</b><small>${ok ? 'Done' : `${n - left} of ${n} done`}${c.kind === 'last' ? `. Last check for ${esc(c.place)}` : c.kind === 'daily' && out && !ok ? '. Before you go' : ''}</small></span></button></li>`;
}
const SCREENS = {
  today(p) {
    const d = view(), ahead = d > today(), es = entries(p, d).filter(e => outingOf(e.outing, p)), all = cards(p, d), main = all.filter(c => c.kind !== 'last'), last = all.filter(c => c.kind === 'last' && !p.days[d]?.left[c.entry]), left = main.reduce((a, c) => a + undone(p, d, c).length, 0), lastLeft = last.reduce((a, c) => a + undone(p, d, c).length, 0);
    const wx = skyText(d), hasWx = p.lists.some(l => l.items.some(i => i.wx));
    return `<div class="hd"><button class="who1" data-do="${many() ? 'people' : 'person'}" data-id="${p.id}" aria-haspopup="dialog" aria-label="${esc(p.name)}. ${many() ? 'Switch person' : 'Change name or color'}">${face(p)}</button><div class="dayname"><h1 tabindex="-1" data-safe>${ahead ? 'Pack for ' : ''}${dayName(d)}</h1><p>${esc(p.name)}${wx ? ', ' + wx : ''}</p></div>${speakBtn()}<button class="chip" data-safe data-do="ahead">${ahead ? 'Today' : 'Tomorrow'}</button></div>
    ${hasWx && !D.settings.weather && !D.seen.wx && !D.seen.askex && es.length ? '<div class="once"><p>Want the <b>weather</b> to pick coats and gloves?</p><button data-safe class="btn" data-do="wxon">Yes</button><button data-safe class="btn" data-do="wxoff">No</button></div>' : ''}
    ${D.seen.askex && examplePlaces(p).length ? '<div class="once"><p>The places here are <b>examples</b>.</p><button data-safe class="btn" data-do="exkeep">Keep</button><button data-safe class="btn" data-do="examples">Change</button></div>' : ''}
    ${es.length ? `<ul class="trips" aria-label="Outings">${es.map(e => tripBar(p, e, d)).join('')}</ul>` : `<div class="trips"><p class="trip none">${ahead ? 'No outing planned.' : 'No outing today.'} <button class="link inline" data-do="day" data-id="${d}">Add one</button></p></div>`}
    ${main.length ? `<ul class="cards">${main.map(c => cardHtml(p, d, c, es.length > 0)).join('')}</ul>` : `<p class="empty">${p.lists.length ? ahead ? 'Nothing to pack ahead.' : 'Nothing needed right now.' : 'No lists yet. Open Lists to add some.'}</p>`}
    ${last.length ? `<ul class="cards final">${last.map(c => cardHtml(p, d, c)).join('')}</ul>` : ''}
    ${left ? '<button data-safe class="btn main big" data-do="oneby">One thing at a time</button>' : lastLeft ? '<button data-safe class="btn main big" data-do="oneby">Start the last check</button>' : all.length ? `<p class="ready" role="status">${icon('check')}${ahead ? 'Packed for tomorrow' : 'All set'}</p>` : ''}`;
  },
  week(p) {
    const t = today();
    return `${title('Week', `<button class="chip" data-safe data-do="remind" aria-haspopup="dialog">${icon('clock')}Reminders</button>`)}<ul class="ledger rows days">${Array.from({ length: 7 }, (_, i) => plusDays(t, i)).map((d, i) => { const swap = !!p.days[d]?.swap;
      return `<li><button class="dayrow" data-do="day" data-id="${d}" aria-haspopup="dialog"><span class="dd"><b>${dayName(d).slice(0, 3)}</b><small>${i ? shortDate(d) : 'Today'}</small></span>${plansOn(p, d)}${swap ? '<span class="tag soon">Different</span>' : ''}${icon('pen')}</button></li>`; }).join('')}</ul>`;
  },
  lists(p) {
    const q = same(seek), used = l => l.when !== 'out' ? '' : (n => n.length ? andList(n) : 'not used yet')(p.outings.filter(o => o.lists.includes(l.id)).map(o => o.name));
    const L = p.lists.filter(l => !q || same(l.name + ' ' + l.items.map(i => i.name).join(' ')).includes(q)), O = p.outings.filter(o => !q || same(o.name + ' ' + o.items.map(i => i.name).join(' ')).includes(q));
    const hit = x => q ? x.items.filter(i => same(i.name).includes(q)).map(i => i.name) : [];
    const row = (x, act, ico, sub) => `<li><button class="dayrow" data-do="${act}" data-id="${x.id}" aria-haspopup="dialog"><span class="thumb">${icon(ico)}</span><span class="who"><b>${esc(x.name)}</b><small>${esc(hit(x).length ? 'Has ' + hit(x).join(', ') : sub)}</small></span>${icon('pen')}</button></li>`;
    return `${title('Lists', `<button class="chip" data-safe data-do="newlist" aria-haspopup="dialog">${icon('plus')}Add</button>`)}
    ${p.lists.length + p.outings.length > 4 || seek ? `<label class="sr" for="seek">Search lists and things</label><input id="seek" type="search" autocomplete="off" placeholder="Search lists and things" value="${esc(seek)}">` : ''}
    ${L.length ? `<ul class="ledger rows">${L.map(l => row(l, 'list', l.icon, [plural(l.items.length, 'thing'), l.when === 'out' ? used(l) : WHEN[l.when]].join(' · '))).join('')}</ul>` : `<p class="empty">${q ? 'No lists match that.' : 'No lists yet. Tap Add.'}</p>`}
    ${O.length || !q ? `<div class="hd sub"><h2>Places you go</h2><button class="chip" data-safe data-do="place" aria-haspopup="dialog">${icon('plus')}Add</button></div>${O.length ? `<ul class="ledger rows">${O.map(o => row(o, 'outing', 'door', placeDays(p, o) || 'Not in the week yet')).join('')}</ul>` : '<p class="empty">None yet. Tap Add.</p>'}` : ''}`;
  },
  home(p) {
    const rows = (l, k) => `<ul class="ledger rows">${l.map(i => `<li><div class="who"><h3>${esc(i.name)}</h3>${i.from ? `<p>${k === 'home' ? 'Went to ' : 'From '}${esc(i.from)}${i.on < today() ? ', ' + shortDate(i.on) : ''}</p>` : ''}</div><button data-safe class="btn" data-do="got" data-id="${i.id}" data-kind="${k}" aria-label="${k === 'home' ? 'Got it back' : 'Restocked'}: ${esc(i.name)}">${k === 'home' ? 'Got it' : 'Restocked'}</button></li>`).join('')}</ul>`;
    const add = (k, t) => `<form class="inline" data-add="${k}"><label class="sr" for="add-${k}">${t}</label><input id="add-${k}" name="name" maxlength="60" autocomplete="off" placeholder="${t}" required><button data-safe class="btn" type="submit">Add</button></form>`;
    return `${title('Bring home')}${p.home.length ? rows(p.home, 'home') : '<p class="empty">Nothing to bring back right now. Things you mark to bring home show here after you leave.</p>'}${add('home', 'Something to bring home')}
    <h2>Running low</h2>${p.low.length ? rows(p.low, 'low') : '<p class="soft">Nothing to restock.</p>'}${add('low', 'Something to restock')}`;
  },
  settings() { return `${title('Settings')}<div class="lines">${Object.entries(SET).map(([k, x]) => line(x.icon, x.name, 'set', k, x.now())).join('')}</div>`; }
};

/* ---------- Checking things off ---------- */
const findCard = (k, p = me(), d = view()) => cards(p, d).find(c => c.key === k);
const itemRows = (p, d, c) => c.items.map(i => { const s = state(p, d, i.k), h = [hintOf(p, i, d), i.home ? 'Bring it home' : '', p.low.some(x => same(x.name) === same(i.name)) ? 'Running low' : ''].filter(Boolean).join(' · '); return `<li><button class="tick ${s ? 'on' : ''}" type="button" role="switch" aria-checked="${!!s}" data-do="tick" data-id="${i.k}">${slider(s)}<span><b>${esc(i.name)}</b>${s === 2 ? '<small>Not needed today</small>' : h ? `<small>${h}</small>` : ''}</span></button>${dots('itemday', i.k, i.name)}</li>`; }).join('');
let openCard = '';
function cardSheet(k) {
  const p = me(), d = view(), c = findCard(k); if (!c) return close();
  open(c.name, `${c.kind === 'last' ? `<p>Right before you go to ${esc(c.place)}. Look or touch each thing, even if you checked it before.</p>` : ''}<ul class="ticks" id="ticks">${itemRows(p, d, c)}</ul>`, null, 'Close'); openCard = k; personal('A card on Today');
}
function refresh() { const c = openCard && findCard(openCard), u = $('#ticks'); if (c && u) u.innerHTML = itemRows(me(), view(), c); }
function mark(k, v) { const p = me(), day = dayOf(p, view()); if (v) day.c[k] = v; else delete day.c[k]; save(); }
// What to say after a check: a card finished, everything packed, or ready to go.
function after(c) {
  const p = me(), d = view(); draw(); if (undone(p, d, c).length) return tap();
  ding(); navigator.vibrate?.(40);
  if (c.kind === 'last') return readySheet(entries(p, d).find(e => e.id === c.entry));
  const all = cards(p, d), rest = all.filter(x => x.kind !== 'last').reduce((a, x) => a + undone(p, d, x).length, 0);
  toast(rest ? `${c.name} is done.` : d > today() ? 'Packed for tomorrow.' : all.some(x => x.kind === 'last' && !p.days[d]?.left[x.entry]) ? 'Everything is packed. Do the last check right before you leave.' : 'All set.');
}
const before = {}; // what a card looked like before its slider marked everything
function allOf(k) {
  const p = me(), d = view(), c = findCard(k), day = dayOf(p, d), id = p.id + d + k, left = undone(p, d, c);
  if (left.length) { before[id] = left.map(i => i.k); left.forEach(i => { day.c[i.k] = 1; }); save(); after(c); say(c.name + ' is done'); }
  else { (before[id] || c.items.map(i => i.k)).forEach(x => delete day.c[x]); delete before[id]; save(); draw(); toast(`${c.name} is back to not done.`); }
}
// One thing at a time: a single big thing, then the next.
let skips = new Set();
function oneBy() {
  const p = me(), d = view(), all = cards(p, d), main = all.filter(c => c.kind !== 'last').flatMap(c => c.items.map(i => ({ ...i, c }))), last = all.filter(c => c.kind === 'last' && !p.days[d]?.left[c.entry]).flatMap(c => c.items.map(i => ({ ...i, c })));
  const todo = l => l.filter(i => !state(p, d, i.k)), inLast = !todo(main).length, list = inLast ? last : main, left = todo(list);
  if (!left.length) return close();
  if (!left.some(i => !skips.has(i.k))) skips = new Set();
  const i = left.find(x => !skips.has(x.k)), n = list.length - left.length;
  open(i.c.name, `<div id="how"><p class="soft">${n} of ${list.length} done${inLast ? `. Last check for ${esc(i.c.place)}` : ''}</p><progress max="${list.length}" value="${n}" aria-hidden="true"></progress><div class="stp one" tabindex="-1">${icon(i.c.icon)}<p>${esc(i.name)}</p>${hintOf(p, i, d) ? `<small>${hintOf(p, i, d)}</small>` : ''}</div><button data-safe class="btn main big" data-do="onedone" data-id="${i.k}" data-card="${i.c.key}">Done</button><div class="pair"><button data-safe class="btn" data-do="oneskip" data-id="${i.k}">Later</button><button data-safe class="btn" data-do="onenot" data-id="${i.k}" data-card="${i.c.key}">Not needed today</button></div></div>`, null, 'Stop for now', 'tall'); personal('One thing at a time');
  say(`${i.name}. ${n} of ${list.length} done`); $('.stp').focus({ preventScroll: true });
}
function oneNext(k, v, key) {
  const c = findCard(key), was = undone(me(), view(), c).length; mark(k, v); skips.delete(k);
  const lastOne = was === 1, wasMain = c.kind !== 'last'; if (lastOne) after(c); else { draw(); tap(); }
  if (lastOne && !wasMain) return; // the ready sheet is showing
  const p = me(), d = view(), rest = cards(p, d).filter(x => x.kind !== 'last').some(x => undone(p, d, x).length);
  if (rest || !wasMain) return oneBy();
  const last = cards(p, d).some(x => x.kind === 'last' && !p.days[d]?.left[x.entry]);
  open(d > today() ? 'Packed for tomorrow' : last ? 'Everything is packed' : 'All set', `<div class="party" aria-hidden="true"></div><p>${last ? 'Take a break if you have time. Do the last check right before you go out the door.' : 'Nice work. That\'s everything.'}</p>${last ? '<button data-safe class="btn main big" data-foot data-do="oneby">Start the last check</button>' : ''}`, null, 'Done'); party();
}

/* ---------- Leaving, and what comes home ---------- */
const tripOf = (id, d = view()) => entries(me(), d).find(e => e.id === id);
function readySheet(e) {
  open('Huzzah! Ready to go', `<div class="party" aria-hidden="true"></div><p class="long">You have everything for ${esc(outingOf(e.outing).name)}.</p>${homeNote(e)}<button data-safe class="btn main big" data-foot data-do="leavenow" data-id="${e.id}">I'm leaving</button>`, null, 'Not yet'); party(); say('Huzzah! Ready to go');
}
const taking = e => { const p = me(), d = view(); return cards(p, d).filter(c => c.kind !== 'last' && c.kind !== 'daily' && forEntry(c, e)).flatMap(c => c.items).filter(i => i.home && state(p, d, i.k) === 1); };
const homeNote = e => { const l = taking(e).map(i => esc(i.name)); return l.length ? `<p>To bring home: <b>${andList(l)}</b>.</p>` : ''; };
function leaveSheet(e) {
  const p = me(), d = view(), miss = cards(p, d).filter(c => forEntry(c, e)).map(c => [c, undone(p, d, c)]).filter(x => x[1].length);
  if (!miss.length) return readySheet(e);
  open('Wait, check these first', `<ul class="ledger miss">${miss.map(([c, l]) => `<li><h3>${esc(c.name)}</h3><p>${esc(l.map(i => i.name).join(', '))}</p></li>`).join('')}</ul><button data-safe class="btn main big" data-foot data-do="oneby">Go through them</button><button data-safe class="btn" data-do="leavenow" data-id="${e.id}">Leave anyway</button>`, null, 'Go back');
}
function leaveNow(e) {
  const p = me(), d = view(), o = outingOf(e.outing), l = taking(e);
  dayOf(p, d).left[e.id] = Date.now(); l.forEach(i => { if (!p.home.some(h => same(h.name) === same(i.name))) p.home.push({ id: newId(), name: i.name, from: o.name, on: d }); });
  save(); close(); draw('h1'); toast(l.length ? `Have a good time. ${plural(l.length, 'thing')} to bring home.` : 'Have a good time.');
}
function tripSheet(e) {
  const p = me(), d = view(), o = outingOf(e.outing), left = p.days[d]?.left[e.id];
  open(o.name, `<p>${left ? 'You already left.' : leaveText(e, d) + '.'}</p>${e.extras.length ? `<p>Extra this time: ${esc(andList(e.extras.map(x => x.name)))}.</p>` : ''}<div class="lines">${left ? line('undo', 'Not gone yet', 'unleave', e.id) : ''}${line('week', 'Change just this day', 'dayone', d)}${line('pen', 'Edit what it always needs', 'outing', o.id)}</div>`); personal('An outing');
}

/* ---------- The week ---------- */
let edited = null; // { d, one, id }
const which = () => { const p = me(), { d, one } = edited; return one ? entries(p, d) : p.week[dow(d)]; };
const editable = () => { const p = me(), { d, one } = edited; if (!one) return p.week[dow(d)]; const day = dayOf(p, d); return day.swap ||= structuredClone(p.week[dow(d)]); };
const plansOn = (p, d) => { const es = entries(p, d).filter(e => outingOf(e.outing, p)); return `<span class="who">${es.length ? es.map(e => `<b>${esc(outingOf(e.outing, p).name)}${e.leave ? ', ' + clock(e.leave) : ''}</b>${e.extras.length ? `<small>+ ${esc(e.extras.map(x => x.name).join(', '))}</small>` : ''}`).join('') : '<span class="soft">No outing</span>'}</span>`; };

// Moving an outing changes only the two dates, in the same way as Just this date. The weekly plan is never touched.
// It works on what is really planned for that date, and not on one someone already left for.
const canMove = (p, d, id) => d >= today() && !p.days[d]?.left[id] && entries(p, d).some(e => e.id === id && outingOf(e.outing, p));
let moving = null, undoMove = null;
function moveSheet(id) {
  const p = me(), { d } = edited; if (!canMove(p, d, id)) return daySheet(d, edited.one); const e = entries(p, d).find(x => x.id === id), t = today(); moving = { d, id };
  open('Move ' + outingOf(e.outing).name, `<p>From ${dayName(d)}, ${shortDate(d)}. Just this once.</p><h3 data-safe>Pick the new day</h3><ul class="ledger rows days">${Array.from({ length: 7 }, (_, i) => plusDays(t, i)).filter(x => x !== d).map(x => `<li><button class="dayrow" data-do="moveto" data-id="${x}"><span class="dd"><b>${dayName(x).slice(0, 3)}</b><small>${x === t ? 'Today' : shortDate(x)}</small></span>${plansOn(p, x)}</button></li>`).join('')}</ul>`, null, 'Cancel');
  personal('Move to another day'); $('.foot', sheet).insertAdjacentHTML('afterbegin', '<button data-safe class="btn" type="button" data-do="backday">Go back</button>');
}
function moveTo(to, sure) {
  const p = me(), { d, id } = moving; if (!canMove(p, d, id)) return close();
  const e = entries(p, d).find(x => x.id === id), name = outingOf(e.outing).name, when = `${dayName(to)}, ${shortDate(to)}`;
  if (!sure && entries(p, to).some(x => x.outing === e.outing)) { ask('Already on that day', `${esc(name)} is already planned for ${when}. Add a second one?`, 'Add it', () => moveTo(to, true)); return; }
  undoMove = { p: p.id, days: [d, to].map(x => [x, structuredClone(p.days[x]?.swap)]) };
  const plain = l => JSON.stringify(l.map(x => [x.outing, x.leave, x.extras.map(i => [i.name, i.wx, i.home])]));
  const set = (x, l) => { const day = dayOf(p, x); if (plain(l) === plain(p.week[dow(x)])) delete day.swap; else day.swap = l; };
  const there = structuredClone(entries(p, to)), at = e.leave ? there.findIndex(x => x.leave > e.leave) : -1; there.splice(at < 0 ? there.length : at, 0, { ...structuredClone(e), id: newId() });
  set(d, structuredClone(entries(p, d)).filter(x => x.id !== id)); set(to, there); save(); draw();
  open('Moved', `<p class="good" role="status">${esc(name)} is now on ${when}, just this once.</p><p>Your usual week hasn't changed. If you added a reminder to your phone's calendar, it stays on ${dayName(d)}.</p><button data-safe class="btn" data-do="undomove">Undo</button>`, null, 'Done'); personal('An outing was moved');
}
function undoTheMove() {
  const p = D.people.find(x => x.id === undoMove?.p); if (p) for (const [x, l] of undoMove.days) { if (l) dayOf(p, x).swap = l; else if (p.days[x]) delete p.days[x].swap; }
  undoMove = null; save(); close(); draw(); later('h1'); toast('Moved back.');
}
function daySheet(d, one = !!me().days[d]?.swap) {
  edited = { d, one }; const p = me(), es = which().filter(e => outingOf(e.outing));
  open(dayName(d), `<fieldset><legend>Change</legend>${seg('scope', { every: `Every ${dayName(d)}`, one: `Just ${shortDate(d)}` }, one ? 'one' : 'every')}</fieldset>${!one && p.days[d]?.swap ? `<p class="good">${shortDate(d)} is set differently, so changes here start the ${dayName(d)} after.</p>` : ''}
  ${es.length ? `<ul class="ledger rows">${es.map(e => `<li><div class="who"><h3>${esc(outingOf(e.outing).name)}</h3><p>${e.leave ? 'Leave at ' + clock(e.leave) : 'No set time'}${e.extras.length ? '. ' + esc(e.extras.map(x => x.name).join(', ')) : ''}</p>${canMove(p, d, e.id) ? `<button class="link move" data-do="move" data-id="${e.id}" aria-label="Move ${esc(outingOf(e.outing).name)} to another day"><span data-safe>Move to another day</span></button>` : ''}</div><button data-safe class="btn" data-do="entry" data-id="${e.id}" aria-label="Edit ${esc(outingOf(e.outing).name)}">Edit</button><button class="dots" data-do="unentry" data-id="${e.id}" aria-label="Take ${esc(outingOf(e.outing).name)} off">${icon('trash')}</button></li>`).join('')}</ul>` : '<p class="empty">No outing. Every-day lists still show.</p>'}
  <button data-safe class="btn" data-do="entry">Add an outing</button>${one && p.days[d]?.swap ? `<button data-safe class="btn" data-do="usual" data-id="${d}">Back to the usual ${dayName(d)}</button>` : ''}`, null, 'Done');
  personal('One day');
}
const lines = (t, old = [], home = false) => [...new Set(t.split('\n').map(x => okName(x)).filter(Boolean))].map(n => { const had = old.find(o => same(o.name) === same(n)); return { id: had?.id || newId(), name: n, wx: had?.wx || '', home }; });
const extraFields = (l, a, b) => `<div><label for="ex">${a} <span class="hint">One on each line</span></label><textarea id="ex" name="ex" rows="2">${esc(l.filter(i => !i.home).map(i => i.name).join('\n'))}</textarea></div><div><label for="exh">${b} <span class="hint">These go on Bring home after you leave</span></label><textarea id="exh" name="exh" rows="2">${esc(l.filter(i => i.home).map(i => i.name).join('\n'))}</textarea></div>`;
const bothLines = (d, old) => { const h = lines(d.get('exh'), old, true); return [...lines(d.get('ex'), old).filter(i => !h.some(x => same(x.name) === same(i.name))), ...h].slice(0, 60); };
function entrySheet(id) {
  const p = me(), { d, one } = edited, e = which().find(x => x.id === id), back = () => daySheet(d, one);
  open(e ? 'Edit ' + outingOf(e.outing).name : 'Add an outing', `<p class="soft">${one ? 'Just ' + shortDate(d) : 'Every ' + dayName(d)}</p><form>${p.outings.length ? `<div><label for="where">Where</label>${picks('where', 'where', { ...Object.fromEntries(p.outings.map(o => [o.id, o.name])), '+': 'Somewhere new' }, e?.outing || p.outings[0].id)}</div>` : ''}<div id="newplace" ${p.outings.length ? 'hidden' : ''}><label for="place">Name of the place</label><input id="place" name="place" maxlength="60" autocomplete="off"></div><div><label for="leaveat">Time to leave <span class="soft">(optional)</span></label><input id="leaveat" name="leave" type="time" value="${e?.leave || ''}"></div>${extraFields(e?.extras || [], 'Extra things', 'Extra things to bring home')}<p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form>`, f => {
    let w = f.get('where') || '+'; const name = okName(f.get('place'));
    if (w === '+') { if (!name) throw 'Type a name for the place.'; const twin = p.outings.find(o => same(o.name) === same(name)); if (twin) w = twin.id; else { w = newId(); p.outings.push({ id: w, name, lists: p.lists.filter(l => l.when !== 'daily').map(l => l.id), items: [] }); } }
    const l = editable(), now = { outing: w, leave: okTime(f.get('leave')), extras: bothLines(f, e?.extras) }, old = l.find(x => x.id === id);
    if (old) Object.assign(old, now); else l.push({ id: newId(), ...now });
    save(); draw(); back(); toast('Saved.');
  }, null); onClose = null; $('.foot', sheet).insertAdjacentHTML('afterbegin', '<button data-safe class="btn" type="button" data-do="backday">Go back</button>');
}
function outingSheet(id) {
  const p = me(), o = outingOf(id);
  open(o.name, `<form><div><label for="name">Name</label><input id="name" name="name" maxlength="60" autocomplete="off" value="${esc(o.name)}" required></div><fieldset><legend>Lists it needs</legend>${chips('l', p.lists.filter(l => l.when !== 'daily').map(l => [l.id, l.name]), o.lists)}<span class="hint">Every-day lists always show.</span></fieldset>${extraFields(o.items, 'Always bring', 'Always bring, and bring home')}<p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form><div class="lines">${line('week', 'Days, time and extra things', 'place', o.id)}${line('trash', 'Remove this place', 'delouting', o.id)}</div>`, f => {
    const n = okName(f.get('name')); if (!n) throw 'Type a name.'; if (p.outings.some(x => x !== o && same(x.name) === same(n))) throw `You already have ${n}.`;
    Object.assign(o, { name: n, lists: f.getAll('l'), items: bothLines(f, o.items) }); save(); close(); draw(); toast('Saved.');
  }, 'Cancel');
  personal('A place');
}

// One form for a place: its days, its time to leave, and the extra things for each day.
function placeSheet(id, from) {
  const p = me(), o = outingOf(id), at = DAYS.map((_, i) => o && p.week[i].find(e => e.outing === o.id)), time = at.find(e => e?.leave)?.leave || '', wasHome = at.map(e => !e || !e.extras.length || e.extras.every(i => i.home));
  open(o ? 'Edit ' + o.name : 'Add a place', `<form><div><label for="name">Place</label><input id="name" name="name" maxlength="60" autocomplete="off" placeholder="Like school, work or the library" value="${esc(o?.name || '')}" required></div><fieldset><legend>Which days?</legend>${chips('d', DAYS.map((d, i) => [String(i), d.slice(0, 3)]), at.flatMap((e, i) => e ? [String(i)] : []))}</fieldset><div><label for="leaveat">Time to leave <span class="soft">(optional)</span></label><input id="leaveat" name="leave" type="time" value="${time}"></div>
  ${DAYS.map((d, i) => `<div class="dayx" data-day="${i}" ${at[i] ? '' : 'hidden'}><label for="x${i}">Extra things on ${d} <span class="hint">One on each line. Leave it empty if there aren't any.</span></label><textarea id="x${i}" name="x${i}" rows="2">${esc((at[i]?.extras || []).map(x => x.name).join('\n'))}</textarea><label class="check"><input type="checkbox" name="h${i}" ${wasHome[i] ? 'checked' : ''}><span>Remind me to bring these home</span></label></div>`).join('')}
  <p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form>`, f => {
    const n = okName(f.get('name')), days = f.getAll('d').map(Number), leave = okTime(f.get('leave')); if (!n) throw 'Type a name for the place.'; if (p.outings.some(x => x !== o && same(x.name) === same(n))) throw `You already have ${n}.`; if (!days.length) throw 'Pick at least one day.';
    let x = o; if (x) x.name = n; else p.outings.push(x = { id: newId(), name: n, lists: outLists(p), items: [] });
    DAYS.forEach((_, i) => {
      if (!days.includes(i)) { p.week[i] = p.week[i].filter(e => e.outing !== x.id); return; }
      let e = at[i]; const old = e?.extras || [], home = !!f.get('h' + i), flip = home !== wasHome[i];
      if (!e) p.week[i].push(e = { id: newId(), outing: x.id, leave, extras: [] }); else if (leave !== time) e.leave = leave;
      e.extras = lines(f.get('x' + i), old, home).map(y => { const had = old.find(z => z.id === y.id); return had && !flip ? { ...y, home: had.home } : y; });
    });
    save(); draw(); if (from === 'wiz') wizard(3); else { close(); toast('Saved.'); }
  }, from === 'wiz' ? null : 'Cancel');
  if (from === 'wiz') { onClose = () => wizard(3); // closing it goes back to the places, not out of setup
     $('.foot', sheet).insertAdjacentHTML('afterbegin', '<button data-safe class="btn" type="button" data-do="placeback">Go back</button>'); }
}
const placeDays = (p, o) => andList(DAYS.filter((_, i) => p.week[i].some(e => e.outing === o.id)).map(x => x.slice(0, 3)));
const placeExtras = (p, o) => p.week.flatMap((l, i) => l.filter(e => e.outing === o.id && e.extras.length).map(e => `${DAYS[i].slice(0, 3)}: ${e.extras.map(x => x.name).join(', ')}`)).join('. ');
const missing = p => PLACES.some(x => !placeIn(p, x)) || STARTERS.some(x => !readyIn(p, x));
function exampleSheet() {
  const p = me(), l = examplePlaces(p), k = exampleLists(p);
  open('Examples', `<p>The app comes with example lists and places. Keep what helps and take off what doesn't.</p>${l.length ? `<p><b>Places:</b> ${esc(andList(l.map(x => x.name)))}</p>` : ''}${k.length ? `<p><b>Lists:</b> ${esc(andList(k.map(x => x.name)))}</p>` : ''}<p class="small soft">To take off just one, open Lists, tap it, then Remove.</p><div class="lines">${line('plus', 'Put back any that are missing', 'exadd')}${l.length ? line('trash', 'Clear the example places', 'explaces') : ''}${l.length || k.length ? line('trash', 'Clear all the examples', 'exall') : ''}</div>`, null, 'Close');
}

/* ---------- Phone reminders: repeating events in the person's own calendar ---------- */
const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], two = n => String(n).padStart(2, '0');
const stamp = d => `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}T${two(d.getHours())}${two(d.getMinutes())}00`;
const alarms = p => p.week.flatMap((l, w) => l.filter(e => e.leave && outingOf(e.outing, p)).map(e => { const t = today(), end = noon(plusDays(t, (w - dow(t) + 7) % 7)), [h, m] = e.leave.split(':').map(Number); end.setHours(h, m, 0, 0); if (end < Date.now()) end.setDate(end.getDate() + 7); const start = new Date(end - D.settings.lead * 6e4); return { id: e.id, w, start, end, rule: 'FREQ=WEEKLY;BYDAY=' + BY[start.getDay()], text: `Get ready: ${outingOf(e.outing, p).name}`, leave: e.leave }; }));
const calLink = a => 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: a.text, dates: stamp(a.start) + '/' + stamp(a.end), recur: 'RRULE:' + a.rule, details: 'Open Needs List: ' + APP.url });
function remindSheet() {
  const p = me(), l = alarms(p).sort((a, b) => (a.w + 6) % 7 - (b.w + 6) % 7);
  open('Reminders', `<p>The app can't ring while it's closed, but your phone's calendar can. Add each one once and it repeats every week.</p><div><label for="lead">Start getting ready</label>${picks('lead', 'lead', { 15: '15 minutes before', 30: '30 minutes before', 45: '45 minutes before', 60: '1 hour before', 90: '1 hour 30 minutes before' }, D.settings.lead)}</div>
  ${l.length ? `<ul class="ledger rows">${l.map(a => `<li><div class="who"><h3>${esc(a.text.slice(11))}, ${DAYS[a.w]}</h3><p>Reminds you at ${a.start.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p></div><a data-safe class="btn" href="${esc(calLink(a))}" target="_blank" rel="noopener" aria-label="Add ${esc(a.text.slice(11))} on ${DAYS[a.w]} to Google Calendar">Add</a></li>`).join('')}</ul><p class="small soft">Add opens Google Calendar with the name, time and app link filled in. Set the alert to "at time of event" there. If the time changes later, change it in the calendar too.</p><button data-safe class="btn" data-do="icsfile">Use a different calendar</button>` : '<p class="empty">Give an outing a time to leave first. Open Week, tap a day, then Edit.</p>'}`, null, 'Done');
}
function icsFile() {
  const e = s => s.replace(/[\\;,]/g, '\\$&'), out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Needs List//EN', ...alarms(me()).flatMap(a => ['BEGIN:VEVENT', 'UID:' + me().id + '-' + a.id + '@needs-list', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART:' + stamp(a.start), 'DTEND:' + stamp(a.end), 'RRULE:' + a.rule, 'SUMMARY:' + e(a.text), 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + e(a.text), 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT']), 'END:VCALENDAR'];
  saveFile(out.join('\r\n'), 'needs-list-reminders.ics', 'text/calendar'); toast('Saved to your downloads. Open the file to add the reminders.');
}
function saveFile(text, name, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); }

/* ---------- Editing lists ---------- */
function listSheet(id, good = '') {
  const l = listOf(id);
  open(l.name, `<p class="soft">${l.when === 'daily' ? 'Shows every day.' : l.when === 'last' ? 'A second check, right before leaving.' : 'Shows on days with an outing that uses it.'}</p>${good ? `<p class="good" role="status">${esc(good)}</p>` : ''}<form class="inline" id="additem" data-list="${l.id}"><label class="sr" for="newitem">Add something</label><input id="newitem" name="name" maxlength="60" autocomplete="off" placeholder="Add something" required><button data-safe class="btn main" type="submit">Add</button></form>
  ${l.items.length ? `<ul class="ledger rows">${l.items.map(i => `<li><div class="who"><h3>${esc(i.name)}</h3>${i.wx || i.home ? `<p>${[wxName(i.wx, me().temps), i.home ? 'Bring it home' : ''].filter(Boolean).join(' · ')}</p>` : ''}</div><button data-safe class="btn" data-do="item" data-id="${i.id}" data-list="${l.id}" aria-label="Edit ${esc(i.name)}">Edit</button></li>`).join('')}</ul>` : '<p class="empty">Nothing on this list yet.</p>'}
  <div class="lines">${line('pen', 'Name, picture and when it shows', 'listform', l.id)}${me().lists[0] === l ? '' : line('up', 'Move this list up', 'listup', l.id)}${line('trash', 'Remove this list', 'dellist', l.id)}</div>`, null, 'Done');
  personal('A list');
}
function itemSheet(lid, id) {
  const l = listOf(lid), i = l.items.find(x => x.id === id), t = me().temps;
  open('Edit ' + i.name, `<form><div><label for="name">Name</label><input id="name" name="name" maxlength="60" autocomplete="off" value="${esc(i.name)}" required></div><div><label for="wx">When it's needed</label>${picks('wx', 'wx', Object.fromEntries(WX.map(k => [k, wxName(k, t) || 'Always'])), i.wx)}</div><label class="check"><input type="checkbox" name="home" ${i.home ? 'checked' : ''}><span>Bring it home<span class="hint">After you leave, it goes on the Bring home list.</span></span></label><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form><div class="lines">${l.items[0] === i ? '' : line('up', 'Move up', 'itemup', i.id, '', `data-list="${l.id}"`)}${line('trash', 'Remove', 'delitem', i.id, '', `data-list="${l.id}"`)}</div>`, f => {
    const n = okName(f.get('name')); if (!n) throw 'Type a name.'; Object.assign(i, { name: n, wx: f.get('wx'), home: !!f.get('home') }); save(); draw(); listSheet(lid);
  }, null); $('.foot', sheet).insertAdjacentHTML('afterbegin', `<button data-safe class="btn" type="button" data-do="list" data-id="${l.id}">Go back</button>`);
}
function listForm(id) {
  const p = me(), l = listOf(id) || { name: '', icon: '', when: 'out' };
  open(id ? 'Edit ' + l.name : 'Make a list', `<form><div><label for="name">Name</label><input id="name" name="name" maxlength="60" autocomplete="off" value="${esc(l.name)}" required></div><fieldset><legend>When it shows</legend><div class="choices wide">${Object.entries({ out: 'With outings that use it', daily: 'Every day', last: 'As a last check, right before leaving' }).map(([v, t]) => `<label><input type="radio" name="when" value="${v}" ${v === l.when ? 'checked' : ''}>${t}</label>`).join('')}</div></fieldset><fieldset><legend>Picture</legend><div class="icons">${Object.entries(LIST_ICONS).map(([k, t]) => `<label><input type="radio" name="icon" value="${k}" ${k === l.icon ? 'checked' : ''}><span>${icon(k)}<span class="sr">${t}</span></span></label>`).join('')}</div></fieldset><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form>`, f => {
    const n = okName(f.get('name')); if (!n) throw 'Type a name.'; if (p.lists.some(x => x.id !== id && same(x.name) === same(n))) throw `You already have ${n}.`;
    let x = listOf(id); const now = { name: n, when: f.get('when'), icon: f.get('icon') || guessIcon(n) };
    if (x) Object.assign(x, now); else { x = { id: newId(), items: [], ...now }; p.lists.push(x); if (x.when !== 'daily') p.outings.forEach(o => o.lists.push(x.id)); }
    save(); draw(); listSheet(x.id);
  }, 'Cancel');
}
function newList() {
  const have = new Set(me().lists.map(l => same(l.name))), l = READY.filter(r => !have.has(same(r.name)));
  open('Add lists', `${l.length ? `<form><fieldset><legend>Ready-made</legend>${chips('k', l.map(r => [r.key, r.name]))}<span class="hint">Tap any, then change what's on them. Lists for going out are added to all your outings.</span></fieldset><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Add these</button></form>` : ''}<button data-safe class="btn" data-do="listform">Make my own</button>`, f => {
    const k = f.getAll('k'), p = me(); if (!k.length) throw 'Tap at least one first.';
    k.map(readyList).forEach(x => { p.lists.push(x); if (x.when !== 'daily') p.outings.forEach(o => o.lists.push(x.id)); }); save(); close(); draw(); toast(plural(k.length, 'list') + ' added.');
  }, 'Cancel');
}

/* ---------- People, and sending a setup ---------- */
const progress = p => { const d = today(), l = cards(p, d).flatMap(c => c.items), n = l.filter(i => state(p, d, i.k)).length; return l.length ? n === l.length ? 'All done' : `${n} of ${l.length} done` : 'Nothing today'; };
const peopleSheet = () => open('Who\'s getting ready?', `<ul class="ledger rows">${D.people.map(p => `<li><button class="dayrow" data-do="switch" data-id="${p.id}" ${p.id === D.me ? 'aria-current="true"' : ''}>${face(p)}<span class="who"><b>${esc(p.name)}</b><small>${progress(p)}${p.id === D.me && D.people.length > 1 ? ' · Showing now' : ''}</small></span></button>${dots('person', p.id, p.name)}</li>`).join('')}</ul><button data-safe class="btn" data-do="person">Add a person</button>`, null, 'Close');
function personSheet(id) {
  const p = D.people.find(x => x.id === id), free = Object.keys(HUES).find(h => !D.people.some(x => x.hue === h)) || 'blue';
  open(p ? p.name : 'Add a person', `<form><div><label for="name">Name</label><input id="name" name="name" maxlength="20" autocomplete="off" value="${esc(p?.name || '')}" required></div>${huePick(p?.hue || free)}${p ? '' : `<div><label for="from">Start with</label>${picks('from', 'from', { ready: 'Ready-made lists', ...Object.fromEntries(D.people.map(x => [x.id, `The same lists and week as ${x.name}`])), none: 'Nothing yet' }, D.people[0]?.id || 'ready')}</div>`}<p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Save</button></form>${p && D.people.length > 1 ? `<button class="link" data-do="delperson" data-id="${p.id}">Remove ${esc(p.name)}</button>` : ''}`, f => {
    const n = okName(f.get('name'), 20); if (!n) throw 'Type a name.'; if (D.people.some(x => x !== p && same(x.name) === same(n))) throw `${n} is already here.`; if (!p && D.people.length >= 12) throw 'This phone can hold 12 people.';
    if (p) { p.name = n; p.hue = f.get('hue'); } else { const w = f.get('from'), src = D.people.find(x => x.id === w), x = src ? okPerson({ ...setupOf(src), id: newId(), name: n, hue: f.get('hue') }) : newPerson(n, f.get('hue'), w === 'ready' ? READY.filter(r => r.start).map(r => r.key) : []); D.people.push(x); D.me = x.id; viewing = ''; }
    save(); draw(); close(); toast('Saved.');
  }, 'Cancel');
  if (p) personal('Name and color');
}
const setupOf = p => structuredClone({ lists: p.lists, outings: p.outings, week: p.week, temps: p.temps });
const setupText = p => JSON.stringify({ app: APP.id, kind: 'setup', version: VERSION, name: p.name, setup: setupOf(p) });
const setupSheet = () => open('Send a setup', `<p>Copies <b>${esc(me().name)}</b>'s lists, outings and week to another phone. Checks and the Bring home list aren't included.</p><button data-safe class="btn main big" data-do="sendsetup">Send it</button><button data-safe class="btn" data-do="savesetup">Save it as a file</button><div><label for="setupfile">Open a setup someone sent you</label><input type="file" id="setupfile" accept=".txt,.json,text/plain,application/json"></div>`);
async function sendSetup() {
  const f = new File([setupText(me())], 'needs-list-setup.txt', { type: 'text/plain' });
  if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f], title: 'Needs List setup' }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  DO.savesetup();
}
async function readSetup(file) {
  let s; try { if (file.size > 2e6) throw 0; const x = JSON.parse(await file.text()); if (x?.app !== APP.id || x.kind !== 'setup' || !Array.isArray(x.setup?.lists)) throw 0; s = okSetup(x.setup); } catch { return toast2('That isn\'t a Needs List setup file.'); }
  const p = me(), sum = `${plural(s.lists.length, 'list')} and ${plural(s.outings.length, 'outing')}`;
  open('Use this setup?', `<form><p>It has ${sum}.</p>${many() ? '' : '<p>It takes the place of the lists and week you have now.</p>'}<fieldset ${many() ? '' : 'hidden'}><legend>Who is it for?</legend><div class="choices wide"><label><input type="radio" name="to" value="me" checked>${esc(p.name)}, instead of what's there now</label><label><input type="radio" name="to" value="new">Someone new on this phone</label></div></fieldset><div ${many() ? '' : 'hidden'}><label for="name">Name, if it's someone new</label><input id="name" name="name" maxlength="20" autocomplete="off"></div><p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">Use it</button></form>`, f => {
    if (f.get('to') === 'new') { const n = okName(f.get('name'), 20); if (!n) throw 'Type their name.'; if (D.people.some(x => same(x.name) === same(n))) throw `${n} is already here.`; const x = okPerson({ ...s, id: newId(), name: n, hue: Object.keys(HUES).find(h => !D.people.some(q => q.hue === h)) }); D.people.push(x); D.me = x.id; }
    else Object.assign(p, s, { days: {} });
    viewing = ''; save(); tab = 'today'; close(); draw('h1'); toast('The setup is ready.');
  }, 'Cancel');
}

/* ---------- Settings ---------- */
const check = (k, t, h) => `<label class="check"><input type="checkbox" data-set="${k}" ${D.settings[k] ? 'checked' : ''}><span>${t}${h ? `<span class="hint">${h}</span>` : ''}</span></label>`;
const WXTEXT = '<p class="small soft">Your phone asks before sharing your location. Only your general area, rounded to about 7 miles, is sent to Open-Meteo to get the weather. The app doesn\'t keep it.</p>';
// Each setting opens in its own panel. now() is the short answer shown beside its name.
const SET = {
  look: { icon: 'star', name: 'Colors', now: () => LOOKS[D.settings.look][0], html: () => themePick('set-') + check('contrast', 'High contrast', 'Black, white and strong outlines.') + '<p class="small soft">Red always means not done, and green means done.</p>' },
  text: { icon: 'pen', name: 'Text', now: () => TEXTS[D.settings.text], html: () => textPick('set-') },
  sound: { icon: 'note', name: 'Sound and motion', now: () => D.settings.sound ? 'Sound on' : 'Sound off', html: () => check('sound', 'Sound', 'A click for each check and a ding when a list is done.') + check('calm', 'Less movement', 'No confetti or sliding.') },
  time: { icon: 'clock', name: 'Leaving', now: () => D.settings.warn ? 'Heads-up on' : 'Heads-up off', html: () => `${check('warn', 'Give me a heads-up', 'A soft ding 15 and 5 minutes before it\'s time to leave, while the app is open.')}<div><label for="lead2">Start the countdown bar</label>${picks('lead2', 'lead2', { 15: '15 minutes before', 30: '30 minutes before', 45: '45 minutes before', 60: '1 hour before', 90: '1 hour 30 minutes before' }, D.settings.lead)}</div>` },
  weather: { icon: 'cloud', name: 'Weather', now: () => D.settings.weather ? skyText(today()) || 'On' : 'Off', html: () => { const t = me().temps, n = (k, l) => `<div><label for="t-${k}">${l}</label><input id="t-${k}" data-temp="${k}" type="number" inputmode="numeric" min="-40" max="120" value="${t[k]}"></div>`; return `${check('weather', 'Use the weather', 'Shows only the clothes the day calls for. It uses how the day feels between 7 AM and 9 PM.')}<p id="sky" role="status">${esc(skySay || skyText(today()))}</p><fieldset><legend>${many() ? esc(me().name) + '\'s temperatures' : 'Temperatures'}, in °F</legend><div class="three" data-saved>${n('warm', 'Shorts from')}${n('cool', 'Sweater under')}${n('cold', 'Gloves under')}</div></fieldset>${WXTEXT}`; } },
  day: { icon: 'moon', name: 'New day', now: () => clock(two(D.settings.reset) + ':00'), html: () => `<div><label for="reset">Clear the checks at</label>${picks('reset', 'reset', Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i, clock(two(i) + ':00')])), D.settings.reset)}</div><p class="soft">Things to bring home stay until you check them off.</p>` },
  people: { icon: 'people', get name() { return many() ? 'People' : 'Name and color'; }, now: () => many() ? plural(D.people.length, 'person', 'people') : esc(me().name), html: () => '' },
  ex: { icon: 'list', name: 'Examples', now: () => '', html: () => '' },
  setup: { icon: 'share', name: 'Send a setup', now: () => '', html: () => '' },
  tour: { icon: 'play', name: 'Setup and walkthroughs', now: () => '', html: () => `<div class="lines">${line('gear', 'Setup wizard', 'wizard')}${Object.keys(TOURS).map(k => line('play', TOURS[k].name, 'tour', k)).join('')}</div>` },
  back: { icon: 'phone', name: 'Backup and erase', now: () => '', html: () => `<p>Your lists are only on this phone. Save a backup now and then, or to move to a new phone.</p><button data-safe class="btn" data-do="backup">Save a backup file</button><div><label for="restore">Restore from a backup file</label><input type="file" id="restore" accept=".json,application/json"></div><h3>Start over</h3><p>Removes every list and setting from this phone.</p><button data-safe class="btn danger" data-do="erase">Erase everything</button>` }
};
const setSheet = k => k === 'people' ? many() ? peopleSheet() : personSheet(D.me) : k === 'ex' ? exampleSheet() : k === 'setup' ? setupSheet() : plainSet(k);
const plainSet = k => { open(SET[k].name, SET[k].html(), null, 'Done'); sheet.dataset.what = 'Settings, ' + SET[k].name; if (k !== 'weather') allSafe(); };
const moreSheet = () => open('More', `<div class="lines">${line('gear', 'Settings', 'tab', 'settings')}${many() ? line('people', 'People', 'people') : ''}${line('share', 'Send a setup', 'setupsheet')}${line('play', 'Walkthrough', 'tour', 'all')}${line('news', 'What\'s new', 'news', '', 'Version ' + VERSION)}${line('share', 'Share this app', 'share')}${installed() ? '' : line('phone', 'Put it on your phone', 'setup')}${line('feedback', 'Feedback and rating', 'feedback')}${Vote.mark(line('feedback', 'Vote on ideas', 'vote'))}${line('apps', 'More of our apps', 'apps')}${line('info', 'About this app', 'credits')}</div>`);

/* ---------- Sounds and confetti ---------- */
let audio = null;
const wakeAudio = () => { try { audio ||= new AudioContext(); audio.resume(); } catch { /* it will only show */ } };
function tone(f, at, long, loud) { try { const t = audio.currentTime + at, o = audio.createOscillator(), g = audio.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.001, t + long); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + long); } catch { /* no sound here */ } }
const tap = () => { if (D.settings.sound) { wakeAudio(); tone(320, 0, .07, .12); } };
function ding(always, loud = .25) { if (!D.settings.sound && !always) return; wakeAudio(); tone(660, 0, .5, loud); tone(990, .13, .7, loud); }
function party() {
  if (D.settings.sound) { wakeAudio(); [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .14, .5, .22)); }
  const p = $('.party', sheet), c = LOOKS[D.settings.look][1]; if (!p || D.settings.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 36; i++) { const d = document.createElement('i'); d.style.left = Math.random() * 100 + '%'; d.style.animationDelay = Math.random() * .7 + 's'; d.style.background = c.length > 2 ? c[i % c.length] : ['#e0a526', '#1f7a3d', c[0], '#d9583b'][i % 4]; p.append(d); }
}
// Every 10 seconds: move the countdown, give a heads-up, and start a new day at 4 AM.
let shownDay = today(); const warned = new Set();
function beat() {
  if (shownDay !== today()) { shownDay = today(); viewing = ''; skips = new Set(); clearOld(); if (sheet.open && (openCard || $('.stp', sheet) || $('#ticks'))) close(); if (!tour.open) draw(); checkSky(); return; }
  const p = me(); if (!p || document.hidden) return; let near = false;
  for (const e of entries(p, today())) {
    const n = minsTo(e, today()), o = outingOf(e.outing, p); if (n === null || !o || p.days[today()]?.left[e.id]) continue; near ||= n <= 240 && n > -61;
    if (D.settings.warn) for (const at of [15, 5]) if (n === at && !warned.has(today() + e.id + at)) { warned.add(today() + e.id + at); ding(true, .15); toast(`${at} minutes until it's time to leave for ${o.name}.`); say(`${at} minutes until it's time to leave for ${o.name}`); }
  }
  if (near && tab === 'today' && !viewing) { const u = $('.trips'), a = document.activeElement, key = u?.contains(a) ? `[data-do="${a.dataset.do}"][data-id="${a.dataset.id}"]` : ''; if (u?.tagName === 'UL') { u.innerHTML = entries(p, today()).filter(e => outingOf(e.outing, p)).map(e => tripBar(p, e, today())).join(''); if (key) $(key, u)?.focus({ preventScroll: true }); } }
}
setInterval(beat, 10000);

/* ---------- Sheets ---------- */
// A picture for feedback covers every word and photo, except parts marked data-safe. Mark only words the app wrote itself, never anything people type.
// SAFE: pop-ups with nothing personal in them. PLAIN: only the title is safe to show.
const SAFE = new Set(['More', 'Help', 'What\'s new', 'About this app', 'Put it on your phone', 'Share this app', 'Erase everything?', 'Packed for tomorrow', 'Everything is packed', 'All set']);
const PLAIN = new Set(['Vote on ideas', 'Huzzah! Ready to go', 'Wait, check these first', 'Reminders', 'Add lists', 'Make a list', 'Add an outing', 'Add a place', 'Examples', 'Who\'s getting ready?', 'Send a setup', 'Use this setup?', 'Add a person', 'Restore this backup?', 'Clear the example places?', 'Clear all the examples?']);
const allSafe = () => sheet.setAttribute('data-safe', '');
// For a pop-up whose title is something a person typed. A list called Help would otherwise look like the app's own Help.
const personal = what => { sheet.removeAttribute('data-safe'); $('#sheet-title').removeAttribute('data-safe'); sheet.dataset.what = what; };
let submit = null, onClose = null;
function open(t, html, onSubmit, closeText = 'Close', size = '') {
  hush(); onClose = null; openCard = ''; sheet.className = size; sheet.toggleAttribute('data-safe', SAFE.has(t)); sheet.dataset.what = SAFE.has(t) || PLAIN.has(t) ? t : 'Editing';
  sheet.innerHTML = `<div class="shead"><h2 id="sheet-title" tabindex="-1" ${PLAIN.has(t) ? 'data-safe' : ''}>${esc(t)}</h2>${speakBtn()}${talkBtn()}</div>${html}<div class="foot" data-safe>${closeText ? `<button data-safe class="btn" type="button" data-do="close">${closeText}</button>` : ''}</div>`;
  const form = sheet.querySelector('form'), main = form?.querySelector('.btn.big[type=submit]') || sheet.querySelector(':scope > .btn[data-foot]');
  if (main) { if (form?.contains(main)) { form.id ||= 'sheetform'; main.setAttribute('form', form.id); } main.classList.remove('big'); sheet.querySelector('.foot').append(main); }
  submit = onSubmit || null;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0; $('#sheet-title').focus({ preventScroll: true });
}
const close = () => { if (sheet.open) sheet.close(); };
Vote.host({ open: (t, html) => open(t, html), toast });
let lastTap = null;
sheet.addEventListener('close', () => { if (sheet.open) return; /* already showing the next thing */ hush(); openCard = ''; sheet.innerHTML = ''; submit = null; const f = onClose; onClose = null; f?.();
  if (lastTap && !tour.open && !sheet.open) (app.querySelector(lastTap) || app.querySelector('h1'))?.focus({ preventScroll: true }); });
const ask = (t, text, yes, go, cls = 'main', no = 'Go back') => open(t.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), `<form><p>${text}</p><button data-safe class="btn ${cls} big" type="submit">${yes}</button></form>`, () => { close(); go(); }, no);

/* ---------- Read aloud, with the phone's own voices ---------- */
const voice = window.speechSynthesis; let reading = 0;
const talkBtn = () => `<button class="speak" type="button" data-do="feedback" aria-label="Feedback">${icon('feedback')}</button>`;
const speakBtn = () => voice ? `<button class="speak" type="button" data-do="aloud" aria-label="Read this aloud">${icon('aloud')}</button>` : '';
function hush() { reading++; try { voice?.cancel(); } catch { /* nothing to stop */ } document.querySelectorAll('.now-reading').forEach(x => x.classList.remove('now-reading')); const b = $('.speak.on'); if (b) { b.classList.remove('on'); b.innerHTML = icon('aloud'); b.setAttribute('aria-label', 'Read this aloud'); } }
function aloud(b) {
  if (b.classList.contains('on')) return hush();
  hush(); const run = reading, box = b.closest('dialog, #toast') || $('main');
  const parts = [...box.querySelectorAll('h1,h2,h3,p,li,summary,dt,dd,legend,label,.ln')].filter(x => x.offsetParent && !x.classList.contains('sr') && !x.closest('.foot,.tfoot,.tbar,[aria-hidden=true]') && !x.parentElement.closest('p,label,legend,summary') && !(x.tagName === 'LI' && x.querySelector('h2,h3')));
  b.classList.add('on'); b.innerHTML = icon('stop'); b.setAttribute('aria-label', 'Stop reading');
  let i = 0; const next = () => {
    if (run !== reading) return; parts[i - 1]?.classList.remove('now-reading'); const p = parts[i++]; if (!p) return hush();
    const t = p.innerText.trim(); if (!t) return next();
    p.classList.add('now-reading'); p.scrollIntoView({ block: 'nearest' });
    const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.onend = next; u.onerror = () => { if (run === reading) hush(); }; voice.speak(u);
  }; next();
}

/* ---------- Setup wizard ---------- */
let wiz = 0;
function wizard(n = 0) {
  wiz = n;
  const end = 5, p = me(), bar = `<p class="soft small">Step ${n + 1} of ${end + 1}${n ? ' <button class="link inline wback" type="button" data-do="wizback">Back</button>' : ''}</p><progress max="${end + 1}" value="${n + 1}" aria-hidden="true"></progress>`;
  const P = [
    ['Welcome to Needs List', '<p>It keeps track of what you need each day, so you don\'t have to hold it all in your head.</p><ul class="tips"><li>See only what today calls for.</li><li>Check things off. They clear by themselves overnight.</li><li>Do one last check right before you leave.</li></ul>', 'Set it up'],
    ['What\'s your name?', `<div><label for="name">Name</label><input id="name" name="name" maxlength="20" autocomplete="off" value="${esc(p && !D.seen.auto ? p.name : '')}" required></div>${huePick(p?.hue || 'blue')}`, 'Next'],
    ['Pick your lists', `<p>The ones with color are on. Tap to change them. You can edit what's on each one later.</p><fieldset><legend class="sr">Ready-made lists</legend>${chips('k', READY.map(r => [r.key, r.name]), READY.filter(r => p && readyIn(p, r)).map(r => r.key))}</fieldset><button class="link" type="button" data-do="clearchips">Clear all of them</button>`, 'Next'],
    ['Where do you go?', p ? `<p>${p.outings.length ? examplePlaces(p).length ? 'These come with the app as examples. Keep them, edit them, or take them off.' : 'Your places so far.' : 'No places yet. Add one now, or later in Lists.'}</p>${p.outings.length ? `<ul class="ledger rows">${p.outings.map(o => `<li><div class="who"><h3>${esc(o.name)}</h3><p>${[placeDays(p, o), esc(placeExtras(p, o))].filter(Boolean).join('<br>') || 'No days yet'}</p></div><button data-safe class="btn" type="button" data-do="place" data-from="wiz" data-id="${o.id}" aria-label="Edit ${esc(o.name)}">Edit</button><button class="dots" type="button" data-do="delplace" data-id="${o.id}" aria-label="Remove ${esc(o.name)}">${icon('trash')}</button></li>`).join('')}</ul>` : ''}<button data-safe class="btn" type="button" data-do="place" data-from="wiz">${p.outings.length ? 'Add another place' : 'Add a place'}</button><div class="pair">${p.outings.length ? '<button class="link" type="button" data-do="clearplaces">Clear all the places</button>' : ''}${missing(p) ? '<button class="link" type="button" data-do="putback">Put the examples back</button>' : ''}</div>` : '', 'Next'],
    ['Weather', `<p>The app can show a sweater, gloves or an umbrella only when the day calls for them.</p>${check('weather', 'Use the weather', '')}<p id="sky" role="status"></p>${WXTEXT}`, 'Next'],
    ['Make it comfortable', `${themePick('set-')}${textPick('set-')}`, 'Finish']][n];
  open(P[0], `${bar}<form>${P[1]}<p class="error" role="alert"></p><button data-safe class="btn main big" type="submit">${P[2]}</button></form>`, f => {
    if (n === 1) { const name = okName(f.get('name'), 20); if (!name) throw 'Type a name.'; if (D.people.some(x => x !== p && same(x.name) === same(name))) throw `${name} is already here.`; if (p) { p.name = name; p.hue = f.get('hue'); } else { const x = newPerson(name, f.get('hue'), []); addExamples(x); D.people.push(x); D.me = x.id; } D.seen.auto = false; }
    if (n === 2) { const k = f.getAll('k'); READY.forEach(r => { const l = readyIn(p, r), on = k.includes(r.key); if (l && !on) dropList(p, l.id); else if (!l && on) { const x = readyList(r.key); p.lists.push(x); if (x.when !== 'daily') p.outings.forEach(o => o.lists.push(x.id)); } }); }
    if (n === 3) D.seen.places = true;
    save(); if (n < end) return wizard(n + 1);
    close();
  }, n ? 'Finish later' : 'Skip setup');
  sheet.removeAttribute('data-safe'); if ([0, 1, 5].includes(n)) allSafe(); sheet.dataset.what = 'Setup'; // the other steps show the person's lists, places or weather
  onClose = wizDone;
}
// Closing setup early keeps what was done so far. Someone who never saw the places is asked about the examples on Today.
function wizDone() {
  if (!D.people.length) { const x = newPerson('Me', 'blue', []); addExamples(x); D.people.push(x); D.me = x.id; D.seen.auto = true; }
  if (!D.seen.wizard && !D.seen.places) D.seen.askex = true;
  D.seen.wizard = true; save(); tab = 'today'; draw('h1'); maybeTour();
}

/* ---------- Walkthroughs ---------- */
const TOURS = {
  all: { name: 'The whole app', steps: [
    ['h1', 'Just what today needs', 'You only see lists for today and where you\'re going, so there\'s less to think about.', 'today'],
    ['.cards .card, .empty', 'Red to green', 'Tap a card to check things off. Slide the red switch to mark the whole card done. Tap it again if you slid it by mistake.', 'today'],
    ['main > .btn.big, .ready, h1', 'Feeling stuck?', 'One thing at a time shows a single thing, then the next. You never have to decide what to do first.', 'today'],
    ['.trips', 'Time to go', 'See how long until you leave. Tap Leave and the app catches anything you missed.', 'today'],
    ['main .chip', 'Pack the night before', 'Tomorrow shows what you can pack tonight, for an easier morning.', 'today'],
    ['.days > :first-child', 'Plan your week', 'Tap a day to add an outing. You can change every week, or just one day.', 'week'],
    ['.ledger > :first-child, .empty', 'Change a list once', 'Every outing that uses the list gets the change.', 'lists'],
    ['.home h1', 'Get your things back', 'Things you mark to bring home wait here until you have them, even the next day.', 'home'],
    ['header .tools', 'Help is always here', 'The question mark has Help. The speech bubble is for feedback, and the music note turns sound on. More has a vote on new ideas.', 'today']] },
  today: { name: 'Today', steps: [
    ['h1', 'Less to remember', 'The app remembers what today needs. Checks clear by themselves overnight.'],
    ['.cards .card', 'Tap a card', 'Check things off one by one, or slide the switch for the whole card.'],
    ['.cards.final', 'The last check', 'It\'s separate on purpose. Do it right before you go out the door.'],
    ['main > .btn.big', 'One thing at a time', 'A calm screen with one thing on it. Later puts something at the end.']] },
  week: { name: 'Week', steps: [
    ['h1', 'Set it once', 'Put your outings on days, and the right lists show up by themselves.'],
    ['.days > :first-child', 'Plans change', 'Tap a day, then choose Every week or just that one day.'],
    ['main .chip', 'A nudge from your phone', 'Reminders go in your calendar, so your phone can tell you when to start getting ready.']] },
  lists: { name: 'Lists', steps: [
    ['h1', 'Your lists, your way', 'Use the ready-made ones or make your own.'],
    ['.ledger > :first-child', 'Open a list', 'Add things, choose the weather they\'re for, or mark them to bring home.'],
    ['main .chip', 'Add more', 'There are ready-made lists for lunch, swimming, bedtime and more.']] },
  home: { name: 'Bring home', steps: [
    ['h1', 'Nothing left behind', 'After you leave, the things you took and need back show here.'],
    ['form', 'Add anything', 'Someone lent you a book? Type it here so it isn\'t forgotten.'],
    ['h2', 'Running low', 'Keep a short list of what to restock, like snacks or gloves.']] }
};
let T = null;
function tourTab(t) { if (tab !== t || viewing) { tab = t; viewing = ''; draw(); } }
function startTour(k) { close(); tourTab(TOURS[k].steps[0][3] || k); T = { k, i: 0 }; showTour(); }
function maybeTour() { if (sheet.open || tour.open || !D.seen.wizard) return; if (!D.seen.all) startTour('all'); }
function showTour() {
  hush();
  const whole = T.k === 'all', list = whole ? TOURS.all.steps : TOURS[T.k].steps.filter(s => app.querySelector(s[0])), s = list[T.i];
  if (whole) tourTab(s[3]);
  document.querySelectorAll('.spot').forEach(e => e.classList.remove('spot'));
  const el = app.querySelector(s[0]) || app.querySelector('h1'); el.classList.add('spot');
  scrollTo(0, el.closest('nav, header') ? 0 : Math.max(0, el.getBoundingClientRect().top + scrollY - 90));
  tour.className = el.getBoundingClientRect().top > innerHeight * .45 ? 'up' : ''; // never cover what it's pointing at
  const last = T.i === list.length - 1;
  tour.innerHTML = `<div class="tbar" data-safe><h2>Walkthrough</h2>${speakBtn()}${talkBtn()}<button class="speak" type="button" data-do="tourend" aria-label="Close">${icon('close')}</button></div><progress max="${list.length}" value="${T.i + 1}" aria-hidden="true"></progress><div class="tstep"><h3 id="tour-title" tabindex="-1">${s[1]}</h3><p id="tour-text">${s[2]}</p></div><div class="tfoot" data-safe><button class="btn" type="button" data-do="tourback" ${T.i ? '' : 'disabled'}>Back</button><p>${T.i + 1} of ${list.length}</p><button class="btn main" type="button" data-do="tournext">${last ? 'Finish' : 'Next'}</button></div>`;
  if (!tour.open) tour.showModal(); $('#tour-title').focus(); T.last = last;
}
// A tap on a short message closes it, and never reaches what is behind it. So does Escape.
$('#toast').addEventListener('click', e => { if (!e.target.closest('button')) { e.stopPropagation(); toastOff(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) toastOff(); });
// "Press back again to leave" finds its place the same way. back.js makes it the first time it is needed.
const noteWatch = new MutationObserver(() => { const note = $('#backnote'); if (!note) return; noteWatch.disconnect(); const put = () => { if (note.className) place(note); }; new MutationObserver(put).observe(note, { attributeFilter: ['class'] }); put(); });
noteWatch.observe(document.body, { childList: true });
tour.addEventListener('close', () => { hush(); const whole = T?.k === 'all'; if (T) { D.seen[T.k] = true; save(); T = null; } document.querySelectorAll('.spot').forEach(e => e.classList.remove('spot')); if (whole) tourTab('today'); scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true });
  if (whole && !D.seen.setup && !installed() ) { D.seen.setup = true; save(); installSheet(); } });

/* ---------- Help ---------- */
const HELP = {
  today: ['Today', ['Each card is a list. <b>Red</b> means not done and <b>green</b> means done. The words say it too.', 'Tap a card to check things off. Slide its switch to mark everything on it done. Tap the switch again to undo that.', '<b>One thing at a time</b> shows a single thing. Tap <b>Done</b>, <b>Later</b> or <b>Not needed today</b>.', 'The <b>three dots</b> beside a thing can set it aside for today or say it\'s running low.', 'Every-day lists move to the front with a bold outline on days you\'re going out.', 'All checks clear at 4 AM. You can change the time in Settings, under New day. Nothing counts what you missed.']],
  leaving: ['Leaving', ['Give an outing a time and a bar shrinks as it gets close. You get a soft ding 15 and 5 minutes before, while the app is open.', 'The <b>last check</b> is separate from the other lists, so you look again even if you checked something earlier.', 'Tap <b>Leave</b> and the app shows anything you missed. You can leave anyway.', 'Tapped Leave too soon? Tap the outing\'s name, then <b>Not gone yet</b>.']],
  ahead: ['Packing the night before', ['Tap <b>Tomorrow</b> to see what you can pack ahead. Those checks are kept for the morning.', 'Every-day lists and the last check aren\'t there, because they belong to the day itself.']],
  week: ['Week', ['Tap a day to add, change or take off an outing.', 'Choose <b>Every</b> to change every week, or <b>Just</b> for one date, like a holiday.', 'Plans changed? Tap the day, then <b>Move to another day</b>. It moves that outing just once, with its time and extra things. Things you already checked off need checking again on the new day.', '<b>Extra things</b> are for that day only, like a cup you need on Tuesdays.', 'To set a place on several days at once, use <b>Places you go</b> in Lists.', 'Going to two places in one day? Add both. A list they share shows once.', '<b>Reminders</b> adds repeating events to your phone\'s calendar, because this app can\'t ring while it\'s closed.']],
  lists: ['Lists', ['A list can show <b>with outings</b>, <b>every day</b>, or as a <b>last check</b>.', 'Change a list once and every outing that uses it gets the change.', 'Tap <b>Edit</b> beside a thing to choose the weather it\'s for, or to bring it home.', '<b>Places you go</b> is at the bottom. Tap one to choose its lists, days and extra things.', 'The app comes with <b>examples</b>. To clear them or put them back, open Settings, then Examples.', 'Search finds things on every list.']],
  home: ['Bring home', ['Mark a thing <b>Bring it home</b> on its list, or type it under Extra things to bring home.', 'If you took it, it shows here when you tap <b>Leave</b>. It stays until you tap <b>Got it</b>, even after the checks clear.', '<b>Running low</b> is a list of what to restock.']],
  weather: ['Weather', ['Turn it on in Settings. It\'s off until you do.', 'It shows shorts, pants, a sweater, gloves or an umbrella only when the day calls for them. You can change the temperatures.', 'It uses how the day will feel between 7 AM and 9 PM. Look outside before you go.', 'With no weather, everything shows, with a note about when it\'s needed.']],
  people: ['Another phone', ['Each person puts the app on their own phone, with their own lists, week and checks.', '<b>Send a setup</b>, under More, copies your lists and week to another phone, so you don\'t have to type them again. Checks aren\'t shared.', 'Tap the round letter on Today to change your name or color.']],
  settings: ['Settings', ['Tap a setting to open it. The words beside it show how it\'s set now.', '<b>Colors</b> has six themes, light and dark, and high contrast. <b>System</b> follows your phone. <b>Text</b> has four sizes and three kinds of lettering.', 'The <b>letter A with sound waves</b> reads a screen aloud in your phone\'s own voice. Tap it again to stop.', '<b>Backup and erase</b> saves everything to a file. Clearing your browser\'s data erases what isn\'t backed up.']],
  vote: Vote.topic('Open <b>More</b>, then <b>Vote on ideas</b>.'),
  back: ['The Back button', ['Your phone\'s <b>Back</b> button closes what\'s open, or goes back one screen. If you typed something, it asks first. On Today, press it twice to leave.']],
  feedback: ['Feedback', ['Tap the <b>speech bubble</b> on any screen or pop-up. It opens on top, so you don\'t lose your place.', 'It can say which screen you were on, and include a picture of it. Tap the picture to see all of it first. Words and photos are covered, and it goes only if you tick its box.']],
  privacy: ['Privacy', ['Names, lists and checks stay on this phone. There are no accounts, ads or tracking.', 'If you turn on the weather, your general area, rounded to about 7 miles, is sent to Open-Meteo. The app doesn\'t keep it.', 'If you add a reminder, the outing\'s name and time go to the calendar you choose.', 'If you send feedback, it includes your stars, your comment, the app\'s version and a random number that stays the same for this app on this phone. It also says which screen you were on and your colors, text, weather, motion and sound settings, unless you untick that. A picture of the screen goes only if you tick its box, with words and photos covered. Feedback doesn\'t include your name or email.', Vote.privacy]],
  updates: ['Installing and updates', ['Open <b>More</b>, then <b>Put it on your phone</b>. It then works without a signal.', 'When there\'s an update, a message shows your version, the new one and the main change. It installs when you tap <b>Update now</b>, and your lists stay as they are.']]
};
function helpSheet() {
  const first = HELP[tab] ? tab : 'today', topics = [first, ...Object.keys(HELP).filter(x => x !== first)];
  const list = topics.map((x, i) => `<details name="help"><summary>${HELP[x][0]}${i ? '' : ' (this screen)'}</summary><div class="in">${helpList(HELP[x][1])}${TOURS[x] ? `<button data-safe class="btn" data-do="tour" data-id="${x}">Walk me through it</button>` : ''}</div></details>`).join('');
  open('Help', `<p class="soft">Version ${VERSION}</p><button data-safe class="btn main big" data-do="tour" data-id="all">Show me around</button><label class="sr" for="hs">Search Help</label><input id="hs" type="search" autocomplete="off" placeholder="Search Help"><div id="hl">${list}</div><div class="menu" id="hm"><button data-safe class="btn" data-do="news">What's new</button><button data-safe class="btn" data-do="setup">Put it on your phone</button><button data-safe class="btn" data-do="feedback">Feedback</button><button data-safe class="btn" data-do="credits">About this app</button></div>`);
  const plain = t => t.replace(/<[^>]+>/g, '').toLowerCase();
  $('#hs').oninput = e => {
    const q = same(e.target.value); $('#hm').hidden = !!q; if (!q) { $('#hl').innerHTML = list; return; }
    const hits = [...topics.map(x => [HELP[x][0], HELP[x][1].filter(t => plain(HELP[x][0] + ' ' + t).includes(q))]), ...APP.notes.map(n => ['Version ' + n.version, n.items.filter(t => plain(t).includes(q)).map(esc)])].filter(h => h[1].length);
    $('#hl').innerHTML = hits.map(h => `<h3>${h[0]}</h3>${helpList(h[1])}`).join('') || '<p>Nothing found. Try a different word.</p>'; say(hits.length ? 'Results shown' : 'Nothing found');
  };
}
const helpList = l => `<ul class="tips">${l.map(t => `<li>${t}</li>`).join('')}</ul>`;
const creditsSheet = () => open('About this app', `<p style="font-size:1.15rem"><b>Made by Jim Perry and Claude.</b></p><dl class="facts"><div><dt>Jim Perry</dt><dd>The idea, the decisions and the testing</dd></div><div><dt>Claude</dt><dd>The design, code and writing. Claude is an AI made by Anthropic.</dd></div></dl>
  <p class="small">With thanks to <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> for weather data, shared under CC BY 4.0, and the makers of the Atkinson Hyperlegible and Lexend fonts. Read aloud icon by Microsoft, from Fluent System Icons.</p>${APP.more ? `<p><a data-safe class="btn" href="${esc(APP.more)}" target="_blank" rel="noopener">See all our apps</a></p>` : ''}<p class="soft small">Needs List, version ${VERSION}</p>`);

/* ---------- Feedback and ratings: kept on the phone until they have been received ---------- */
const phoneId = () => { let p = store.get('phone'); if (!p) store.set('phone', p = newId()); return p; };
const WORDS5 = ['', 'Not good', 'Could be better', 'It’s okay', 'Good', 'Love it'];
// It has a window of its own, on top of everything, so nothing half typed underneath is lost.
const feed = $('#kfeed'), LEFT_OUT = '#update, #toast, #say, #kfeed, #leave, #backnote, .working, .sr';
let about = '', shot = ''; // from the screen Feedback was opened on, and kept for Send another
// Words about the app, never about the person: no names and nothing people typed.
function whereText() {
  const s = D.settings, at = tour.open ? 'Walkthrough' : sheet.open ? sheet.dataset.what : tab === 'today' && ahead() ? 'Tomorrow' : { week: 'Week', lists: 'Lists', home: 'Bring home', settings: 'Settings' }[tab] || 'Today';
  return `Screen: ${at}. Theme: ${LOOKS[s.look][0]}, ${{ phone: 'System', light: 'Light', dark: 'Dark' }[s.mode]}${s.contrast ? ', high contrast' : ''}. Text: ${TEXTS[s.text]}, ${{ plain: 'Standard', atkinson: 'Atkinson', lexend: 'Lexend' }[s.font]}. Weather ${s.weather ? 'on' : 'off'}. Less movement ${s.calm ? 'on' : 'off'}. Sound ${s.sound ? 'on' : 'off'}.`;
}
function fillFeed(html, closeText, extra = '') {
  feed.innerHTML = `<div class="shead"><h2 id="kfeed-title" tabindex="-1">Feedback</h2>${speakBtn()}</div>${html}<div class="foot"><button class="btn" type="button" data-do="feedclose">${closeText}</button>${extra}</div>`;
  if (!feed.open) feed.showModal(); feed.scrollTop = 0; $('#kfeed-title').focus({ preventScroll: true });
}
function feedbackSheet() {
  if (Working.on) return; hush();
  if (!feed.open) { about = whereText(); shot = Snapshot.take(LEFT_OUT) ? Snapshot.data() : ''; }
  const had = store.get('stars') || 0, waiting = (store.get('outbox') || []).length;
  fillFeed(`<form id="fb"><fieldset class="stars"><legend>How do you like it?</legend>${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="stars" value="${n}" ${n === had ? 'checked' : ''}><span class="sr">${n} ${n === 1 ? 'star' : 'stars'}: ${WORDS5[n]}</span>${icon('star')}</label>`).join('')}<output>${had ? WORDS5[had] : 'Tap a star'}</output></fieldset>
    <fieldset><legend>What would you like to tell us?</legend>${seg('kind', { Idea: 'Idea', Problem: 'Problem', Question: 'Question', Comment: 'Comment' }, 'Idea')}</fieldset>
    <label>Comment <span class="soft">(optional)</span><textarea name="comment" rows="3" maxlength="1000"></textarea></label>
    <label class="check"><input type="checkbox" name="about" checked><span>Include where I was in the app<span class="hint">${esc(about)}</span></span></label>
    ${shot ? `<div class="snapped"><label class="check"><input type="checkbox" name="picture"><span>Add this picture of the screen<span class="hint">Tap the picture to see all of it. Words and photos are covered.</span></span></label><button class="peek" type="button" aria-label="Show the whole picture" aria-expanded="false"><img src="${shot}" alt="The screen you were on"></button></div><p class="soft small">Add the picture only if it helps show what you’re telling us about.</p>` : ''}
    <p class="error" role="alert"></p><p class="soft small">Sends your stars, comment, the app’s version and a random number for this phone. No name or email.${waiting ? ` ${waiting} waiting to be sent.` : ''}</p></form>`, 'Cancel', '<button class="btn main" type="submit" form="fb">Send</button>');
  const peek = $('.peek', feed); peek?.addEventListener('click', () => { const big = peek.classList.toggle('big'); feed.scrollTop = 0; peek.setAttribute('aria-expanded', big); peek.setAttribute('aria-label', big ? 'Make the picture small again' : 'Show the whole picture'); });
}
feed.addEventListener('close', () => { if (!feed.open) { hush(); feed.innerHTML = ''; } });
feed.addEventListener('input', e => { if (e.target.name === 'stars') $('output', feed).textContent = WORDS5[e.target.value]; });
feed.addEventListener('submit', async e => {
  e.preventDefault(); e.stopPropagation(); // the listener for the other forms isn't for this one
  const d = new FormData(e.target), tell = t => { const p = $('.error', feed); p.textContent = t; p.scrollIntoView({ block: 'nearest' }); }, had = store.get('stars') || 0, stars = +d.get('stars') || 0, comment = d.get('comment').trim();
  if (!comment && (!stars || stars === had)) return tell(stars ? 'Change your stars or add a comment.' : 'Tap a star or write a comment.');
  const m = { app: APP.id, id: newId(), phone: phoneId(), version: APP.version, stars: stars === had ? 0 : stars, kind: comment ? d.get('kind') : 'Rating', comment, admin: false, ...(d.get('about') ? { details: about } : {}) };
  const box = store.get('outbox') || [], keep = x => store.set('outbox', [...box, x].slice(-20)), wants = shot && d.get('picture'), whole = wants && keep({ ...m, picture: shot });
  if (!whole && !keep(m)) return tell('This phone wouldn’t save it. Check that private browsing is off.'); // when space is low, the words are kept without the picture
  if (stars) store.set('stars', stars);
  Working.show('Sending…'); const left = await sendBox();
  fillFeed('<p>Is there anything else you’d like to tell us?</p><button class="btn main big" type="button" data-do="feedback">Send another</button>', 'Done');
  Working.done(left ? 'Saved. It will be sent later, by itself.' : wants && !whole ? 'Sent, but without the picture. This phone is low on space.' : 'Sent. Thank you!');
});
let sending = null;
const sendBox = () => sending ||= (async () => {
  let box = store.get('outbox') || [];
  while (APP.inbox && box.length) {
    let ok = false, reply = null; try { const r = await fetch(APP.inbox, { method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(box[0]), signal: AbortSignal.timeout(20000) }); reply = await r.json(); ok = reply.ok === true; } catch { /* no signal */ }
    if (!ok && box[0].picture && /too long/i.test(reply?.error || '')) { delete box[0].picture; store.set('outbox', box); continue; } // the words matter more than the picture
    if (!ok) break; const id = box[0].id; box = (store.get('outbox') || []).filter(m => m.id !== id); store.set('outbox', box);
  }
  return box.length;
})().finally(() => { sending = null; });
addEventListener('online', () => sendBox());

/* ---------- Installing, sharing and backup ---------- */
let offerInstall = null;
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function installHtml() {
  if (installed()) return '<p>It\'s already installed. You\'re using it now.</p>';
  const ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const W = [['Android phone', ['Open this page in Chrome.', 'Tap the three dots at the top right.', 'Tap <b>Add to Home screen</b> or <b>Install app</b>.', 'Tap <b>Install</b>.'], android], ['iPhone or iPad', ['Open this page in Safari.', 'Tap the Share button, the square with an arrow pointing up.', 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>.'], ios], ['Computer', ['Open this page in Chrome or Edge.', 'Click the install icon at the right end of the address bar.', 'Click <b>Install</b>.'], !ios && !android]];
  return `<p>It opens from its own icon and works without a signal.${ios ? ' Do this before you set up your lists, because the installed app keeps its own lists.' : ''}</p>${offerInstall ? '<button data-safe class="btn main big" data-do="install">Install now</button>' : ''}${W.sort((a, b) => b[2] - a[2]).map(w => `<h2>${w[0]}</h2><ol class="tips">${w[1].map(t => `<li>${t}</li>`).join('')}</ol>`).join('')}`;
}
async function install() { const o = offerInstall; if (!o) return; offerInstall = null; o.prompt(); try { await o.userChoice; } catch { /* closed */ } draw('h1'); }
addEventListener('beforeinstallprompt', e => { e.preventDefault(); offerInstall = e; });
addEventListener('appinstalled', () => { offerInstall = null; toast('Installed. Look for Needs List on your Home Screen.'); });
function installSheet() { open('Put it on your phone', installHtml().replace(/<(\/?)h2>/g, '<$1h3>'), null, installed() ? 'Close' : 'Not now'); }
async function send(t, text) {
  if (navigator.share) { try { await navigator.share({ title: t, text, url: APP.url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text + ' ' + APP.url); toast('Copied. Paste it into a message.'); } catch { toast(APP.url); }
}
const shareSheet = () => open('Share this app', '<img class="qr" src="qr.svg" alt="QR code that opens Needs List" width="230" height="230"><p class="center">Someone nearby can point their camera at this. Your lists aren\'t shared.</p><button data-safe class="btn main big" data-foot data-do="sharelink">Send the link</button>');
function backup() { saveFile(JSON.stringify({ app: APP.id, version: VERSION, data: D }), `needs-list-backup-${iso()}.json`, 'application/json'); toast('Backup saved to your downloads.'); }
async function restore(file) {
  try {
    const x = JSON.parse(await file.text()); if (x?.app !== APP.id || !Array.isArray(x.data?.people) || !x.data.people.length) throw 0;
    const d = tidy(x.data); ask('Restore this backup?', `It has ${esc(andList(d.people.map(p => p.name)))}. It replaces everything on this phone now.`, 'Restore', () => { D = d; D.seen.wizard = true; clearOld(); save(); tab = 'today'; viewing = ''; draw('h1'); toast('Restored.'); });
  } catch { toast2('That isn\'t a Needs List backup file.'); }
}

/* ---------- Taps ---------- */
const later = f => { save(); draw(f); };
const toast2 = t => { let e = $('#shsay'); if (!e) { e = document.createElement('p'); e.id = 'shsay'; e.className = 'error'; e.setAttribute('role', 'alert'); $('.foot', sheet).before(e); } e.textContent = t; }; // a message inside an open sheet
const findItem = k => { for (const c of cards(me(), view())) for (const i of c.items) if (i.k === k) return { c, i }; };
const swapUp = (l, x) => { const i = l.indexOf(x); if (i > 0) [l[i - 1], l[i]] = [l[i], l[i - 1]]; };
const DO = {
  tab: b => go(b.dataset.id), ahead: () => { viewing = viewing > today() ? '' : plusDays(today(), 1); draw('h1'); scrollTo(0, 0); say(viewing ? 'Showing tomorrow' : 'Showing today'); },
  wxon: () => { D.seen.wx = true; D.settings.weather = true; later('h1'); checkSky(true); }, wxoff: () => { D.seen.wx = true; later('h1'); toast('You can turn it on later in Settings.'); },
  card: b => cardSheet(b.dataset.id), all: b => { allOf(b.dataset.id); app.querySelector(`[data-do=all][data-id="${CSS.escape(b.dataset.id)}"]`)?.focus({ preventScroll: true }); },
  tick: b => { const k = b.dataset.id, f = findItem(k); if (!f) return close(); mark(k, state(me(), view(), k) ? 0 : 1); refresh(); $(`[data-do=tick][data-id="${CSS.escape(k)}"]`, sheet)?.focus({ preventScroll: true }); if (state(me(), view(), k)) after(f.c); else draw(); },
  itemday: b => { const { c, i } = findItem(b.dataset.id), s = state(me(), view(), i.k), low = me().low.some(x => same(x.name) === same(i.name)); open(i.name, `<div class="lines">${s === 2 ? line('undo', 'It\'s needed after all', 'need', i.k) : line('check', 'Not needed today', 'notneed', i.k)}${line('low', low ? 'Not running low' : 'Running low', 'lowitem', i.k)}${i.list ? line('pen', 'Edit this list', 'list', i.list) : ''}</div>`, null, null); personal('One thing on a card'); $('.foot', sheet).innerHTML = `<button data-safe class="btn" type="button" data-do="card" data-id="${c.key}">Go back</button>`; },
  notneed: b => { const { c } = findItem(b.dataset.id); mark(b.dataset.id, 2); cardSheet(c.key); after(c); }, need: b => { const { c } = findItem(b.dataset.id); mark(b.dataset.id, 0); draw(); cardSheet(c.key); },
  lowitem: b => { const { c, i } = findItem(b.dataset.id), p = me(), had = p.low.some(x => same(x.name) === same(i.name)); if (had) p.low = p.low.filter(x => same(x.name) !== same(i.name)); else p.low.push({ id: newId(), name: i.name, from: c.name, on: today() }); save(); draw(); cardSheet(c.key); toast(had ? i.name + ' is off the Running low list.' : i.name + ' is on the Running low list.'); },
  oneby: oneBy, onedone: b => oneNext(b.dataset.id, 1, b.dataset.card), onenot: b => oneNext(b.dataset.id, 2, b.dataset.card), oneskip: b => { skips.add(b.dataset.id); oneBy(); },
  leave: b => leaveSheet(tripOf(b.dataset.id)), leavenow: b => leaveNow(tripOf(b.dataset.id)), trip: b => tripSheet(tripOf(b.dataset.id)),
  unleave: b => { const p = me(), e = tripOf(b.dataset.id), n = outingOf(e.outing).name; delete dayOf(p, view()).left[e.id]; p.home = p.home.filter(h => !(h.from === n && h.on === view())); close(); later('h1'); },
  day: b => daySheet(b.dataset.id), dayone: b => daySheet(b.dataset.id, true), backday: () => daySheet(edited.d, edited.one), entry: b => entrySheet(b.dataset.id),
  move: b => moveSheet(b.dataset.id), moveto: b => moveTo(b.dataset.id), undomove: undoTheMove,
  unentry: b => { const l = editable(), i = l.findIndex(e => e.id === b.dataset.id); if (i >= 0) l.splice(i, 1); save(); draw(); daySheet(edited.d, edited.one); toast('Taken off.'); },
  usual: b => { delete me().days[b.dataset.id].swap; save(); draw(); daySheet(b.dataset.id, false); toast('Back to the usual.'); },
  outing: b => outingSheet(b.dataset.id), delouting: b => { const p = me(), o = outingOf(b.dataset.id); ask(`Remove ${esc(o.name)}?`, 'It comes off every day in the week. Its lists stay.', 'Remove', () => { dropOuting(p, o.id); later('h1'); }, 'danger'); },
  place: b => placeSheet(b.dataset.id, b.dataset.from), placeback: () => wizard(3), delplace: b => { const n = outingOf(b.dataset.id).name; dropOuting(me(), b.dataset.id); save(); draw(); wizard(3); say(n + ' removed'); },
  clearplaces: () => { const p = me(); p.outings.map(o => o.id).forEach(i => dropOuting(p, i)); save(); draw(); wizard(3); say('All the places are cleared'); }, putback: () => { addExamples(me()); save(); draw(); wizard(3); say('The examples are back'); },
  clearchips: () => { sheet.querySelectorAll('[name=k]').forEach(x => { x.checked = false; }); say('All the lists are cleared'); },
  examples: exampleSheet, exkeep: () => { D.seen.askex = false; later('h1'); },
  exadd: () => { addExamples(me()); D.seen.askex = false; close(); later('h1'); toast('The examples are in.'); },
  explaces: () => { const p = me(), l = examplePlaces(p); ask('Clear the example places?', `${esc(andList(l.map(o => o.name)))} will come off your week. Your lists stay.`, 'Clear them', () => { l.forEach(o => dropOuting(p, o.id)); D.seen.askex = false; later('h1'); toast('The example places are gone.'); }, 'danger'); },
  exall: () => { const p = me(), l = examplePlaces(p), k = exampleLists(p); ask('Clear all the examples?', `This takes off ${esc(andList([...l, ...k].map(x => x.name)))}, with anything you added to them.`, 'Clear them all', () => { l.forEach(o => dropOuting(p, o.id)); k.forEach(x => dropList(p, x.id)); D.seen.askex = false; later('h1'); toast('The examples are gone.'); }, 'danger'); },
  remind: remindSheet, icsfile: icsFile, newlist: newList, list: b => listSheet(b.dataset.id), listform: b => listForm(b.dataset.id), item: b => itemSheet(b.dataset.list, b.dataset.id),
  listup: b => { swapUp(me().lists, listOf(b.dataset.id)); save(); draw(); listSheet(b.dataset.id, 'Moved up.'); }, itemup: b => { const l = listOf(b.dataset.list); swapUp(l.items, l.items.find(i => i.id === b.dataset.id)); save(); draw(); listSheet(l.id, 'Moved up.'); },
  delitem: b => { const l = listOf(b.dataset.list), i = l.items.find(x => x.id === b.dataset.id); l.items = l.items.filter(x => x !== i); save(); draw(); listSheet(l.id, i.name + ' removed.'); },
  dellist: b => { const p = me(), l = listOf(b.dataset.id); ask(`Remove ${esc(l.name)}?`, `The list and its ${plural(l.items.length, 'thing')} go away, for every outing.`, 'Remove', () => { dropList(p, l.id); later('h1'); }, 'danger'); },
  got: b => { const p = me(), k = b.dataset.kind, x = p[k].find(i => i.id === b.dataset.id); p[k] = p[k].filter(i => i !== x); later('h1'); ding(); toast(k === 'home' ? `${x.name} is back.` : `${x.name} is restocked.`); },
  people: peopleSheet, person: b => personSheet(b.dataset.id), switch: b => { D.me = b.dataset.id; viewing = ''; skips = new Set(); close(); later('h1'); say(me().name); },
  delperson: b => { const p = D.people.find(x => x.id === b.dataset.id); ask(`Remove ${esc(p.name)}?`, 'Their lists, week and checks go away. This can\'t be undone unless you saved a backup.', 'Remove', () => { D.people = D.people.filter(x => x !== p); if (D.me === p.id) D.me = D.people[0].id; later('h1'); }, 'danger'); },
  setupsheet: setupSheet, sendsetup: sendSetup, savesetup: () => { saveFile(setupText(me()), 'needs-list-setup.txt', 'text/plain'); toast('Saved to your downloads.'); },
  help: helpSheet, news: () => newsSheet(), setup: installSheet, credits: creditsSheet, apps: () => { const a = document.createElement('a'); a.href = APP.more; a.target = '_blank'; a.rel = 'noopener'; a.click(); }, feedback: feedbackSheet, feedclose: () => feed.close(), vote: () => Vote.show(), share: shareSheet, sharelink: () => send('Needs List', 'What do I need today? This keeps track:'),
  moresheet: moreSheet, set: b => setSheet(b.dataset.id),
  tour: b => startTour(b.dataset.id), tournext: () => { if (T.last) tour.close(); else { T.i++; showTour(); } }, tourback: () => { T.i--; showTour(); }, tourend: () => tour.close(),
  aloud, install,
  sound: () => { const s = D.settings; s.sound = !s.sound; save(); const y = scrollY; draw('#sound'); scrollTo(0, y); if (s.sound) ding(); toast(s.sound ? 'Sound is on.' : 'Sound is off.'); },
  wizard: () => wizard(0), wizback: () => wizard(wiz - 1), close, backup, checkupdate: () => checkUpdate(true), update: applyUpdate, later: () => { $('#update').innerHTML = ''; },
  erase: () => ask('Erase everything?', 'Every list and setting on this phone will be gone. This can\'t be undone unless you saved a backup.', 'Erase everything', () => { SKY = null; store.set('sky', null); store.set('damaged', null); D = fresh(); save(); tab = 'today'; draw(); wizard(0); }, 'danger')
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-do]'); if (!b || b.disabled) return;
  if (app.contains(b)) lastTap = `[data-do="${b.dataset.do}"]` + (b.dataset.id ? `[data-id="${CSS.escape(b.dataset.id)}"]` : '');
  DO[b.dataset.do](b);
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, d = new FormData(f);
  if (f.id === 'additem') { const n = okName(d.get('name')), l = listOf(f.dataset.list); if (!n) return; const twin = l.items.some(i => same(i.name) === same(n)); if (!twin) l.items.push({ id: newId(), name: n, wx: '', home: false }); save(); draw(); listSheet(l.id, twin ? `${n} is already here.` : `${n} added.`); $('#newitem').focus(); return; }
  if (f.dataset.add) { const p = me(), n = okName(d.get('name')), k = f.dataset.add; if (!n) return; if (!p[k].some(i => same(i.name) === same(n))) p[k].push({ id: newId(), name: n, from: '', on: today() }); later('#add-' + k); say(n + ' added'); return; }
  if (!submit) return;
  const er = $('.error', f); if (er) er.textContent = '';
  try { await Working.run('Saving…', () => submit(d, f), 120); } catch (x) { if (typeof x !== 'string') throw x; er.textContent = x; }
});
document.addEventListener('change', e => {
  const t = e.target, s = D.settings;
  if (/^set-/.test(t.name)) { s[t.name.slice(4)] = t.value; save(); applyLook(); if (sheet.open) draw(); }
  else if (t.name === 'scope') { daySheet(edited.d, t.value === 'one'); $('[name=scope]:checked')?.focus(); }
  else if (t.name === 'd' && $('.dayx', sheet)) $(`.dayx[data-day="${t.value}"]`, sheet).hidden = !t.checked;
  else if (t.name === 'where') { $('#newplace').hidden = t.value !== '+'; if (t.value === '+') $('#place').focus(); }
  else if (t.name === 'lead' || t.name === 'lead2') { s.lead = +t.value; save(); draw(); if (t.name === 'lead') { remindSheet(); $('#lead').focus(); } }
  else if (t.name === 'reset') { s.reset = +t.value; save(); shownDay = today(); draw(); }
  else if (t.dataset.temp) { const n = Math.round(+t.value); if (t.value !== '' && n >= -40 && n <= 120) { me().temps[t.dataset.temp] = n; save(); draw(); } else t.value = me().temps[t.dataset.temp]; }
  else if (t.dataset.set) { s[t.dataset.set] = t.checked; save(); draw(); if (t.dataset.set === 'sound') ding(); if (t.dataset.set === 'weather') { D.seen.wx = true; skySay = ''; t.checked ? checkSky(true) : showSky(); } }
  else if (t.id === 'setupfile' && t.files[0]) { readSetup(t.files[0]); t.value = ''; }
  else if (t.id === 'restore' && t.files[0]) { restore(t.files[0]); t.value = ''; }
});
document.addEventListener('input', e => { const k = e.target.dataset.temp, n = Math.round(+e.target.value); if (k && e.target.value !== '' && n >= -40 && n <= 120) { me().temps[k] = n; save(); } if (e.target.id !== 'seek') return; seek = e.target.value; const at = e.target.selectionStart; draw('#seek'); try { $('#seek').setSelectionRange(at, at); } catch { /* fine */ } });
// Another tab changed something, or the app was left open overnight.
addEventListener('storage', e => { if (e.key === APP.id + '.data' && !sheet.open) { D = read(); draw(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; beat(); checkSky(); if (!sheet.open && !tour.open) draw(); checkUpdate(); });

/* ---------- App updates: a new version downloads quietly, then waits for a yes ---------- */
const SW = navigator.serviceWorker;
let reg = null, checkedAt = 0, updating = false, waiting = null, cameFrom = null;
const newer = (a, b) => { const x = String(a).split('.'), y = String(b).split('.'); for (let i = 0; i < 3; i++) if ((+x[i] || 0) !== (+y[i] || 0)) return (+x[i] || 0) > (+y[i] || 0); return false; };
const notesHtml = (list, from) => list.map(n => `<details ${n === list[0] || (from && newer(n.version, from)) ? 'open' : ''}><summary>Version ${esc(n.version)}, ${esc(n.date)}${from && newer(n.version, from) ? ' <span class="tag soon">New</span>' : ''}</summary><div class="in">${helpList(n.items.map(esc))}</div></details>`).join('');
function newsSheet() {
  const next = waiting ? waiting.notes.filter(n => newer(n.version, VERSION)) : [];
  open('What\'s new', `<p>You have version ${VERSION}.</p>${waiting ? `<h3>Ready to install</h3><div>${notesHtml(next, VERSION)}</div><h3>Already installed</h3>` : ''}<div>${notesHtml(APP.notes, cameFrom)}</div><button data-safe class="btn main big" data-foot data-do="${waiting ? 'update' : 'checkupdate'}">${waiting ? 'Update now' : 'Check for updates'}</button>`);
}
const banner = (html, btns) => { $('#update').innerHTML = `<p>${html}</p><div class="row">${btns}<button data-safe class="btn" data-do="news">What's new</button><button data-safe class="btn" data-do="later">${waiting ? 'Later' : 'OK'}</button></div>`; };
async function offerUpdate() {
  const w = reg?.waiting; if (!w || !SW.controller || waiting?.w === w) return;
  const about = await new Promise(ok => { const c = new MessageChannel(); c.port1.onmessage = e => ok(e.data); w.postMessage('about', [c.port2]); setTimeout(() => ok(null), 3000); });
  if (!about) return; if (about.version === VERSION) { w.postMessage('update'); return; }
  waiting = { w, version: about.version, notes: about.notes || [] };
  banner(`<b>Update ready: ${VERSION} to ${esc(about.version)}</b><br>${esc(waiting.notes[0]?.main || 'Small fixes.')}`, '<button data-safe class="btn" data-do="update">Update now</button>');
}
async function startUpdates() {
  const last = store.get('version'); if (last && newer(VERSION, last)) { cameFrom = last; banner(`<b>Updated to version ${VERSION}</b>`, ''); }
  store.set('version', VERSION); sendBox();
  if (!SW) return;
  SW.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  try {
    reg = await SW.register('sw.js', { updateViaCache: 'none' }); checkedAt = Date.now(); offerUpdate();
    const watch = w => w?.addEventListener('statechange', () => { if (w.state === 'installed') offerUpdate(); });
    watch(reg.installing); reg.addEventListener('updatefound', () => watch(reg.installing));
  } catch { /* the app still works without a saved copy */ }
}
async function checkUpdate(asked) {
  if (!reg) { if (asked) toast('Updates work once the app is on its own web address.'); return; }
  if (!asked && Date.now() - checkedAt < 60000) return;
  checkedAt = Date.now(); sendBox();
  if (asked) Working.show('Checking for updates…');
  try { await reg.update(); if (asked) Working.done(reg.installing || reg.waiting ? 'An update is on its way. Watch for the message at the top.' : 'You have the newest version.'); offerUpdate(); }
  catch { if (asked) Working.fail('Can\'t check right now. Try again when you\'re online.'); }
}
function applyUpdate(b) { updating = true; b.disabled = true; Working.show('Updating…'); if (reg?.waiting) reg.waiting.postMessage('update'); else location.reload(); setTimeout(() => location.reload(), 6000); }

/* ---------- Start ---------- */
navigator.storage?.persist?.().catch(() => {});
clearOld(); draw(); startUpdates();
if (!D.seen.wizard || !D.people.length) wizard(0); else maybeTour();
checkSky(); beat();
if (location.hash) try { history.replaceState(history.state, '', location.pathname); } catch { /* fine */ }
Back.start({ back: goBack, depth });
})();
