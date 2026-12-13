// ADMIN 0.36: the HEALTH VIEW box at the top of every tab (last 7 days: players, games finished, errors with the top 3, versions in use). Read only, from reports (and play data once loaded).
// Run: node tests/hq-v036-health.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const DAY = 86400000, NOW = Date.now();
const body = (games, errs) => 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: (AUTOMATIC BALANCE REPORT)\nUSAGE SINCE THE LAST REPORT:\n GAMES (started/finished/quit): ' + games + '\n SESSIONS: APP OPENS 2, MINUTES PLAYED 14\n' + (errs ? 'ERRORS SINCE THE LAST REPORT:\n' + errs + '\n' : '') + 'DEVICE: 390x844, ratio 3, touch, installed app, iOS Safari\n';
const world = () => {
  const w = makeWorld(ADMIN_USER.uid);
  w.put('adminReports/r1', { txt: body('league 2/1/1, quick 1/1/0', ' 3x TypeError: x is undefined v4.07\n 1x Failed to fetch v4.02'), t: NOW - 1 * DAY, v: '4.07', by: 'ph1', from: 'amy@example.com' });
  w.put('adminReports/r2', { txt: body('quick 1/1/0', ' 2x TypeError: x is undefined v4.07'), t: NOW - 2 * DAY, v: '4.07', by: 'ph1', from: 'Amy@Example.com' });   // same player, other case
  w.put('adminReports/r3', { txt: body('exhibition 3/2/1', ''), t: NOW - 3 * DAY, v: '4.02', by: 'ph2', from: 'bob@example.com' });
  w.put('adminReports/r4', { txt: body('quick 1/1/0', ' 5x Old problem v4.00'), t: NOW - 6 * DAY, v: '4.00', by: 'ph3', from: 'cy@example.com' });
  w.put('adminReports/r5', { txt: body('quick 9/9/0', ' 9x Too old v3.90'), t: NOW - 9 * DAY, v: '3.90', by: 'ph4', from: 'old@example.com' });          // outside the 7 days
  w.put('adminReports/r6', { txt: 'WHAT HAPPENED: old style\nERRORS: 4. FIRST: boom', t: NOW - 1 * DAY, v: '3.40', by: 'ph5', from: '-' });                  // no sections, no sender: phone ph5
  return w;
};
async function open(w, google = ADMIN_USER) {
  const p = openPage(w.sdk({ google, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  for (let i = 0; i < 200 && !p.$('[data-sec="recs"]'); i++) await sleep(10);
  await sleep(30); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const txt = (p, id) => ((p.$(id) || {}).textContent || '');
const cardOf = (p, label) => { const c = [...p.$('#hvCards').querySelectorAll('.card')].find((x) => x.textContent.indexOf(label) >= 0); return c ? c.querySelector('b').textContent : null; };

console.log('== the box');
const w = world(); const p = await open(w); await wait(() => p.$('#hvCards'));
check('the box is at the top of the page, before the tab content', !!p.$('#healthView') && !!p.$('#repDigest') && (p.$('#healthView').compareDocumentPosition(p.$('#repDigest')) & 4) === 4, '');
check('titled THE LAST 7 DAYS', /THE LAST 7 DAYS/.test(txt(p, '#healthView')));
check('players: amy (two spellings), bob, cy, and the phone ph5 = 4; the old report is left out', cardOf(p, 'PLAYERS') === '4', cardOf(p, 'PLAYERS'));
check('games finished 6 of 8 started (r1 3/2, r2 1/1, r3 3/2, r4 1/1; r5 is too old)', cardOf(p, 'GAMES FINISHED') === '6' && /OF 8 STARTED/.test(txt(p, '#hvCards')), txt(p, '#hvCards'));
check('errors: 3+1+2+5 from the sections, plus 4 from the old-style report = 15', cardOf(p, 'ERRORS') === '15', cardOf(p, 'ERRORS'));
check('reports: 5 (r5 is outside the 7 days)', cardOf(p, 'REPORTS') === '5', cardOf(p, 'REPORTS'));
check('versions: each player counted once on the latest version he sent (V4.07 x1, V4.02 x1, V4.00 x1, V3.40 x1)', /V4\.07 x1/.test(txt(p, '#hvVers')) && /V4\.02 x1/.test(txt(p, '#hvVers')) && /V4\.00 x1/.test(txt(p, '#hvVers')) && /V3\.40 x1/.test(txt(p, '#hvVers')) && !/3\.90/.test(txt(p, '#hvVers')), txt(p, '#hvVers'));
const rows = [...p.$('#hvErrs').querySelectorAll('tbody tr')].map((r) => r.textContent.replace(/\s+/g, ' ').trim());
check('top 3 error lines by count: 5x Old problem, 5x TypeError (3+2), then 1x Failed to fetch', rows.length === 3 && /^5x/.test(rows[0]) && /^5x/.test(rows[1]) && /Failed to fetch/.test(rows[2]) && !/Too old/.test(rows.join('|')), JSON.stringify(rows));
check('it says what it counts, and that these are floors', /FROM THE 5 REPORTS LOADED/.test(txt(p, '#hvNote')) && /FLOORS/.test(txt(p, '#hvNote')) && !/CUT OFF/.test(txt(p, '#hvNote')), txt(p, '#hvNote'));
check('it follows to the other tabs', await (async () => { await p.click('[data-sec="balance"]', false); await sleep(40); return !!p.$('#healthView') && !!p.$('#hvCards'); })());
check('and is not on the LIBRARY tab', await (async () => { await p.click('[data-sec="library"]', false); await sleep(40); return !p.$('#healthView'); })());

console.log('== recordings once loaded add players');
const w2 = world(); w2.put('gameRecs/g1', { z: 'eA==', t: NOW - 1 * DAY, v: '4.07', from: 'dee@example.com', mode: 'quick', snaps: 3, flags: 0, kb: 10 }); w2.put('gameRecs/g2', { z: 'eA==', t: NOW - 20 * DAY, v: '3.00', from: 'gone@example.com', mode: 'quick', snaps: 3, flags: 0, kb: 10 });
const q = await open(w2); await wait(() => q.$('#hvCards'));
check('before the RECORDINGS tab is opened: 4 players, the note names reports only', cardOf(q, 'PLAYERS') === '4' && !/PLAY DATA FILES/.test(txt(q, '#hvNote')));
await q.click('[data-sec="recs"]', false); await wait(() => q.$('#recList') || q.$('#recEmpty'));
await q.click('[data-sec="reports"]', false); await sleep(60);
check('after it: dee joins (5 players, V4.07 x2), the 20-day-old file does not', cardOf(q, 'PLAYERS') === '5' && /V4\.07 x2/.test(txt(q, '#hvVers')) && !/gone/.test(txt(q, '#healthView')) && /1 PLAY DATA FILES/.test(txt(q, '#hvNote')), txt(q, '#hvVers') + ' | ' + txt(q, '#hvNote'));

console.log('== cut off, empty, wrong account, refused');
const w3 = makeWorld(ADMIN_USER.uid); for (let i = 0; i < 50; i++) w3.put('adminReports/z' + String(i).padStart(2, '0'), { txt: body('quick 1/1/0', ''), t: NOW - 1000 * (i + 1) * 60, v: '4.07', by: 'p' + i, from: 'p' + i + '@example.com' });
for (let i = 0; i < 5; i++) w3.put('adminReports/old' + i, { txt: 'x', t: NOW - 30 * DAY, v: '3.0', by: 'o', from: 'o@example.com' });
const c = await open(w3); await wait(() => c.$('#hvCards'));
check('50 reports loaded and all inside the 7 days: a CUT OFF line says so', /CUT OFF: ONLY THE NEWEST 50 REPORTS/.test(txt(c, '#hvNote')) && cardOf(c, 'REPORTS') === '50', txt(c, '#hvNote'));
const w4 = makeWorld(ADMIN_USER.uid); const e = await open(w4); await wait(() => e.$('#hvNoErr'));
check('no reports at all: zero numbers and a plain line, no error', cardOf(e, 'REPORTS') === '0' && /NO REPORTS IN THE LAST 7 DAYS/.test(txt(e, '#hvNoErr')) && cardOf(e, 'PLAYERS') === '0');
const w5 = world(); const o = await open(w5, { uid: 'someoneElse', email: 'friend@example.com', displayName: 'F' }); await sleep(120);
check('a different account: no box and no read of the inbox', !o.$('#healthView') && !w5.calls.some((x) => x[1] === 'adminReports'));
const w6 = world(); w6.reportsRead = false; const f = await open(w6); await wait(() => f.$('#hvWait') && /COULD NOT BE READ/.test(f.$('#hvWait').textContent));
check('refused reads: one line, no numbers', /THE REPORTS COULD NOT BE READ/.test(txt(f, '#hvWait')) && !f.$('#hvCards'));

console.log('== look only');
check('only reads were made (no writes), the box adds no call of its own', w.writes === 0 && !w.badWrites && w.calls.every((x) => /^(initializeApp|getDoc|getDocs|aggregate)$/.test(x[0])), JSON.stringify([...new Set(w.calls.map((x) => x[0]))]));
check('REFRESH reads the reports again', await (async () => { const n = w.calls.filter((x) => x[0] === 'getDocs' && x[1] === 'adminReports').length; await p.click('[data-sec="reports"]', false); await sleep(40); await p.click('#btnHvRefresh', false); await wait(() => p.$('#hvCards')); return w.calls.filter((x) => x[0] === 'getDocs' && x[1] === 'adminReports').length === n + 1; })());
summary();
