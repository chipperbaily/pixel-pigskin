// ADMIN 0.42 (board #250): the RANKED tab, win rate and margin by rank from the ranked games the phones sent (gameStats s:2, d.lg.type 'ranked', d.rk, d.g). Read only; shares the BALANCE reading.
// Sandbox only (jsdom + the fake SDK). Run: node tests/hq-v042-ranked.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const T0 = Date.UTC(2026, 11, 17, 20, 0);
let n = 0;
const rk = (u, r0, r1, margin, o = {}) => ({ s: 2, v: '5.16', f: 'k', u, l: '', t: T0 + (++n) * 1000,
  d: JSON.stringify({ st: { n: n }, lg: { type: 'ranked' }, rk: Object.assign({ ranked: true, r0, r1, pl: r0 == null, ff: false, lv: 4.4, boost: 0, margin, spd: 4.2, ot: false }, o.rk || {}), g: o.noG ? undefined : { pts_for: 20 + Math.max(0, margin), pts_against: 20 + Math.max(0, -margin), overtime: false } }) });
const world = () => {
  const w = makeWorld(ADMIN_USER.uid); let i = 0; const put = (d) => w.put('gameStats/g' + String(++i).padStart(3, '0'), d);
  [[437, 457, 10], [437, 447, 3], [437, 429, -7], [437, 463, 14]].forEach(([a, b, m], k) => put(rk(k % 2 ? 'uB' : 'uA', a, b, m)));   // GOLD: 4 finished, 75% wins, +5.0, +12.0 rating
  put(rk('uC', 437, 413, -20, { rk: { ff: true }, noG: true }));                         // a GOLD forfeit
  put(rk('uA', 350, 341, -3));                                                            // SILVER, one game
  put(rk('uA', null, 270, 14)); put(rk('uD', null, 160, -8));                             // PLACEMENT x2: 70 and -40
  put(rk('uE', 1250, 1262, 6));                                                           // HALL OF FAME
  put({ s: 2, v: '5.16', f: 's', u: 'uF', l: 'L', t: T0 + 999000, d: JSON.stringify({ lg: { type: 'standard' }, g: { pts_for: 21, pts_against: 14 } }) });   // not ranked: left out
  return w;
};
async function open(w) {
  const p = openPage(w.sdk({ google: ADMIN_USER, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  for (let i = 0; i < 200 && !p.$('[data-sec="ranked"]'); i++) await sleep(10);
  await sleep(40); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const txt = (p, id) => ((p.$(id) || {}).textContent || '');
const cardOf = (p, label) => { const c = [...p.$('#rkCards').querySelectorAll('.card')].find((x) => x.textContent.indexOf(label) >= 0); return c ? c.querySelector('b').textContent : null; };
const rowOf = (p, name) => { const r = [...p.$('#rkTable').querySelectorAll('tbody tr')].find((x) => x.querySelector('td').textContent.indexOf(name) === 0); return r ? [...r.querySelectorAll('td')].map((c) => c.textContent.trim()) : null; };

const w = world(); const p = await open(w);
check('RANKED is a tab, after BALANCE', JSON.stringify(p.$$('.secb').map((b) => b.textContent)) === JSON.stringify(['REPORTS', 'RECORDINGS', 'BALANCE', 'RANKED', 'LEAGUES AND LOGINS', 'HEALTH', 'LIBRARY']), JSON.stringify(p.$$('.secb').map((b) => b.textContent)));
await p.click('[data-sec="ranked"]', false); await sleep(40);
check('nothing is read until you press the button', !!p.$('#rkIdle') && !w.calls.some((c) => c[1] === 'gameStats'));
await p.click('#btnRkLive'); await wait(() => p.$('#rkTable'));
check('cards: 9 ranked games (the standard-league game is left out), 5 players, 2 placement, 1 forfeit', cardOf(p, 'RANKED GAMES') === '9' && cardOf(p, 'PLAYERS') === '5' && cardOf(p, 'PLACEMENT GAMES') === '2' && cardOf(p, 'FORFEITS') === '1', txt(p, '#rkCards'));
const rows = [...p.$('#rkTable').querySelectorAll('tbody tr')].map((r) => r.querySelector('td').textContent.trim());
check('eleven rows: placement first, then COPPER 100-199 up to HALL OF FAME 1000+', rows.length === 11 && rows[0] === 'PLACEMENT (FIRST GAME)' && rows[1] === 'COPPER 100-199' && rows[4] === 'GOLD 400-499' && rows[10] === 'HALL OF FAME 1000+', JSON.stringify(rows));
const gold = rowOf(p, 'GOLD');
check('GOLD: 4 games (FEW), 75% wins, +5.0 margin, +12.0 rating, 1 forfeit, 3 players (cols: RANK, GAMES, FEW, WIN, MARGIN, CHANGE, FORFEITS, PLAYERS)', JSON.stringify(gold) === JSON.stringify(['GOLD 400-499', '4', 'FEW', '75%', '+5.0', '+12.0', '1', '3']), JSON.stringify(gold));
check('SILVER: one game is marked FEW, 0% wins, -3.0, -9.0', JSON.stringify(rowOf(p, 'SILVER')) === JSON.stringify(['SILVER 300-399', '1', 'FEW', '0%', '-3.0', '-9.0', '0', '1']), JSON.stringify(rowOf(p, 'SILVER')));
check('PLACEMENT: 50% wins, +3.0 margin, +15.0 (placed minus 200)', JSON.stringify(rowOf(p, 'PLACEMENT')) === JSON.stringify(['PLACEMENT (FIRST GAME)', '2', 'FEW', '50%', '+3.0', '+15.0', '0', '2']), JSON.stringify(rowOf(p, 'PLACEMENT')));
check('HALL OF FAME 1250 lands in the 1000+ row', JSON.stringify(rowOf(p, 'HALL OF FAME')) === JSON.stringify(['HALL OF FAME 1000+', '1', 'FEW', '100%', '+6.0', '+12.0', '0', '1']), JSON.stringify(rowOf(p, 'HALL OF FAME')));
check('a rank nobody played shows dashes and 0', JSON.stringify(rowOf(p, 'EMERALD')) === JSON.stringify(['EMERALD 600-699', '0', '', '-', '-', '-', '0', '0']), JSON.stringify(rowOf(p, 'EMERALD')));
check('the note says what is counted, that forfeits are separate, and what FEW means', /FINISHED GAMES ONLY/.test(txt(p, '#rkNote')) && /FORFEIT/.test(txt(p, '#rkNote')) && /FEWER THAN 10 GAMES/.test(txt(p, '#rkNote')) && /SHARE GAME STATS/.test(txt(p, '#rkNote')), txt(p, '#rkNote'));
await p.click('[data-sec="balance"]', false); await sleep(40);
check('the BALANCE tab uses the same reading and leaves ranked games out of its tables', !!p.$('#balNone') && !p.$('#balMain'), txt(p, '#main').slice(0, 200));
check('no testers names, uids or leagues on the RANKED tab', !/uA|uB|rawUid/.test(await (async () => { await p.click('[data-sec="ranked"]', false); await sleep(30); return p.text(); })()));
check('only reads: no write, no delete', w.writes === 0 && !(w.deletes || []).length && !w.badWrites);

console.log('== other states');
const w2 = makeWorld(ADMIN_USER.uid); w2.put('gameStats/a1', { s: 2, v: '5.16', f: 's', u: 'uF', l: 'L', t: T0, d: JSON.stringify({ lg: { type: 'standard' }, g: { pts_for: 21, pts_against: 14 } }) });
const q = await open(w2); await q.click('[data-sec="ranked"]', false); await q.click('#btnRkLive'); await wait(() => q.$('#rkNone'));
check('no ranked games read: one plain line, no table', /NO RANKED GAMES IN WHAT WAS READ/.test(txt(q, '#rkNone')) && !q.$('#rkTable'));
const w3 = world(); w3.statsRead = false;
const r = await open(w3); await r.click('[data-sec="ranked"]', false); await r.click('#btnRkLive'); await wait(() => r.$('#rkRefused'));
check('the cloud refusing gives a plain note', /DOES NOT SHOW THE GAMES TO THIS ACCOUNT YET/.test(txt(r, '#rkRefused')) && !r.$('#rkTable'));
const w4 = world(); const s = await open(w4); await s.click('[data-sec="balance"]', false); await s.click('#btnBalLive'); await wait(() => s.$('#balNone') || s.$('#balMain'));
await s.click('[data-sec="ranked"]', false); await sleep(40);
check('a read made on BALANCE already fills RANKED (no second read)', !!s.$('#rkTable') && cardOf(s, 'RANKED GAMES') === '9' && w4.calls.filter((c) => c[1] === 'gameStats').length > 0);
const w5 = makeWorld(ADMIN_USER.uid); n = 0;
for (let i = 0; i < 10; i++) w5.put('gameStats/h' + i, rk('u' + (i % 3), 437, 440, i < 6 ? 5 : -5));
w5.put('gameStats/h10', rk('u0', 520, 530, 4)); w5.put('gameStats/h11', rk('u0', 520, 515, -4, { rk: { ff: true } }));
const t5 = await open(w5); await t5.click('[data-sec="ranked"]', false); await t5.click('#btnRkLive'); await wait(() => t5.$('#rkTable'));
check('exactly 10 finished games: no FEW tag; 60% wins, +1.0; a rank with one game and a forfeit is FEW', JSON.stringify(rowOf(t5, 'GOLD')) === JSON.stringify(['GOLD 400-499', '10', '', '60%', '+1.0', '+3.0', '0', '3']) && rowOf(t5, 'PLATINUM')[2] === 'FEW' && rowOf(t5, 'PLATINUM')[6] === '1', JSON.stringify([rowOf(t5, 'GOLD'), rowOf(t5, 'PLATINUM')]));
summary('hq-v042-ranked');
