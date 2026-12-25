// ADMIN 0.39: (1) the REPORTS tab can DOWNLOAD a report as a text file (one, or all the new ones in one file), with the NEW tag kept on this computer only;
// (2) the HEALTH box explains ERRORS: how many phones had each error, which version, newest or older, and says what the number is.
// Sandbox only (jsdom + the fake SDK). Run: node tests/hq-v039-reports-errors.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const T0 = Date.UTC(2026, 11, 13, 20, 30);          // 3:30 pm in New York
async function open(w, o = {}) {
  const p = openPage(w.sdk({ google: ADMIN_USER, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: Object.assign({ 'pp-admin-keep': '1' }, o.storage || {}) });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  p.saved = []; p.w.download = (name, text, type) => p.saved.push({ name, text, type });
  for (let i = 0; i < 200 && !p.$('[data-sec="reports"]'); i++) await sleep(10);
  await sleep(40); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const txt = (p, id) => ((p.$(id) || {}).textContent || '');
const newTags = (p) => p.$$('#repList .tag').filter((t) => t.textContent === 'NEW').length;

console.log('== downloading reports');
const tA = 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: first one\nERRORS: NONE\n', tB = 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: second, no sender\n', tC = 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: third\n';
const w1 = makeWorld(ADMIN_USER.uid);
w1.put('adminReports/ra', { txt: tA, t: T0, v: '4.38', by: 'ph1', from: 'amy@example.com' });
w1.put('adminReports/rb', { txt: tB, t: T0 + 3600000, v: '4.38', by: 'ph9', from: '-' });
w1.put('adminReports/rc', { txt: tC, t: T0 + 7200000, v: '4.40-beta', by: 'ph2', from: 'Bob.Smith@example.com' });
const p = await open(w1); await p.click('[data-sec="reports"]', false); await wait(() => p.$('#repList'));
check('every report starts with a NEW tag and the button counts them', newTags(p) === 3 && p.$('#btnRepAll').textContent === 'DOWNLOAD ALL NEW (3)' && !p.$('#btnRepAll').disabled, p.$('#btnRepAll').textContent);
check('each row has OPEN and DOWNLOAD', p.$$('#repList [data-rep]').length === 3 && p.$$('#repList [data-repdl]').length === 3);
check('the list text still names the NEW tag', /NEW = not yet saved on this computer/.test(txt(p, '#repCount')));
await p.click('#repList [data-repdl="rb"]', false); await wait(() => p.saved.length === 1);
check('DOWNLOAD saves exactly the text the phone sent', p.saved[0].text === tB && p.saved[0].type === 'text/plain', JSON.stringify(p.saved[0]));
check('file name pigskin-report-YYYYMMDD-HHMM-v<version>-<who>.txt (no sender: the phone id)', p.saved[0].name === 'pigskin-report-20261213-1630-v4.38-ph9.txt', p.saved[0].name);
check('that report lost its NEW tag; the id is remembered on this computer only', newTags(p) === 2 && p.$('#btnRepAll').textContent === 'DOWNLOAD ALL NEW (2)' && JSON.parse(p.w.localStorage.getItem('pp-admin-repdl')).join() === 'rb');
check('the note says what was saved', /SAVED pigskin-report-20261213-1630/.test(txt(p, '#repNote')), txt(p, '#repNote'));
await p.click('#btnRepAll', false); await wait(() => p.saved.length === 2);
const all = p.saved[1];
check('DOWNLOAD ALL NEW saves ONE file with the two new reports, newest first, a header line before each', /^pigskin-reports-\d{8}-\d{4}-2\.txt$/.test(all.name) && all.text.indexOf('===== REPORT rc | SENT ') === 0 && all.text.indexOf('===== REPORT ra | SENT ') > all.text.indexOf('===== REPORT rc') && all.text.indexOf(tC) > 0 && all.text.indexOf(tA) > 0 && all.text.indexOf('REPORT rb') < 0, all.name + ' | ' + all.text.slice(0, 120));
check('the header names the sender, the version and the phone', /\| FROM Bob\.Smith@example\.com \| V 4\.40-beta \| PHONE ph2 =====/.test(all.text) && /\| FROM amy@example\.com \| V 4\.38 \| PHONE ph1 =====/.test(all.text));
check('nothing is NEW now: the button is off and says how many were saved', newTags(p) === 0 && p.$('#btnRepAll').disabled && /2 REPORTS SAVED IN ONE FILE\./.test(txt(p, '#repNote')), txt(p, '#repNote'));
await p.click('#repList [data-rep="rc"]', false); await wait(() => p.$('#btnRepDl'));
await p.click('#btnRepDl', false); await sleep(30);
check('on an opened report, DOWNLOAD saves the same text', p.saved.length === 3 && p.saved[2].text === tC && /^pigskin-report-20261213-1730-v4\.40beta-bobsmith\.txt$/.test(p.saved[2].name), p.saved[2] && p.saved[2].name);
check('a fresh page that has seen ra shows the other two as NEW', await (async () => { const q = await open(world2(), { storage: { 'pp-admin-repdl': JSON.stringify(['ra']) } }); await q.click('[data-sec="reports"]', false); await wait(() => q.$('#repList')); return newTags(q) === 2; })());
function world2() { const w = makeWorld(ADMIN_USER.uid); w.put('adminReports/ra', { txt: tA, t: T0, v: '4.38', by: 'ph1', from: 'amy@example.com' }); w.put('adminReports/rb', { txt: tB, t: T0 + 3600000, v: '4.38', by: 'ph9', from: '-' }); w.put('adminReports/rc', { txt: tC, t: T0 + 7200000, v: '4.40', by: 'ph2', from: 'bob@example.com' }); return w; }
check('downloading wrote nothing to the cloud', w1.writes === 0 && !w1.badWrites && (w1.cfgSets || []).length === 0);
check('the only keys this page writes in the browser are its three', p.log.storage.every((s) => s[1] === 'pp-admin-keep' || s[1] === 'pp-admin-recdl' || s[1] === 'pp-admin-repdl'));

console.log('== the ERRORS explanation');
const DAY = 86400000, NOW = Date.now();
const body = (errs) => 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: (AUTOMATIC BALANCE REPORT)\nUSAGE SINCE THE LAST REPORT:\n GAMES (started/finished/quit): quick 1/1/0\n SESSIONS: APP OPENS 2, MINUTES PLAYED 14\nERRORS SINCE THE LAST REPORT:\n' + errs + '\nDEVICE: 390x844, ratio 3, touch, installed app, iOS Safari\n';
const w2 = makeWorld(ADMIN_USER.uid);
w2.put('adminReports/e1', { txt: body(' 3x TypeError: x is undefined v4.07\n 1x Failed to fetch v4.02'), t: NOW - 1 * DAY, v: '4.07', by: 'ph1', from: 'amy@example.com' });
w2.put('adminReports/e2', { txt: body(' 2x TypeError: x is undefined v4.07'), t: NOW - 2 * DAY, v: '4.07', by: 'ph1', from: 'Amy@Example.com' });
w2.put('adminReports/e3', { txt: body(' 4x TypeError: x is undefined v4.07'), t: NOW - 3 * DAY, v: '4.07-beta', by: 'ph2', from: 'bob@example.com' });
w2.put('adminReports/e4', { txt: body(' 5x Old problem v4.00'), t: NOW - 6 * DAY, v: '4.00', by: 'ph3', from: 'cy@example.com' });
w2.put('adminReports/e5', { txt: body(' 9x Too old v3.90'), t: NOW - 9 * DAY, v: '3.90', by: 'ph4', from: 'old@example.com' });
const q = await open(w2); await wait(() => q.$('#hvCards'));
const rows = [...q.$('#hvErrs').querySelectorAll('tbody tr')].map((r) => [...r.querySelectorAll('td')].map((c) => c.textContent.trim()));
const heads = [...q.$('#hvErrs').querySelectorAll('thead th')].map((c) => c.textContent.trim());
check('the table has TIMES, PHONES, VERSION, NEWEST?, LAST SENT, TOP ERRORS', JSON.stringify(heads) === JSON.stringify(['TIMES', 'PHONES', 'VERSION', 'NEWEST?', 'LAST SENT', 'TOP ERRORS']), JSON.stringify(heads));
check('the biggest error: 9x, on 2 phones (amy in two spellings counts once, plus bob), from the newest version', rows[0][0] === '9x' && rows[0][1] === '2' && /4\.07/.test(rows[0][2]) && rows[0][3] === 'NEWEST' && /TypeError: x is undefined/.test(rows[0][5]), JSON.stringify(rows[0]));
const old = rows.find((r) => /Old problem/.test(r[5])), ftc = rows.find((r) => /Failed to fetch/.test(r[5]));
check('an older version is marked OLDER, with its phone count', !!old && old[0] === '5x' && old[1] === '1' && old[3] === 'OLDER' && !!ftc && ftc[3] === 'OLDER', JSON.stringify(rows));
check('an error from outside the 7 days is left out', !rows.some((r) => /Too old/.test(r[5])));
check('"4.07" and "4.07-beta" count as the same version', rows[0][1] === '2');
const cards = txt(q, '#hvCards');
check('a card for the errors in the newest version: 9 of the 15', /9ERRORS IN THE NEWEST VERSION \(V4\.07\)/.test(cards), cards);
const note = txt(q, '#hvErrNote');
check('a plain-words note says what errors are, the total, the biggest and how many are newest', /WHAT ERRORS ARE/.test(note) && /THE 15 ABOVE ARE ADDED UP FROM THE 4 REPORTS OF THE LAST 7 DAYS/.test(note) && /THE BIGGEST IS 9 OF THEM, ON 2 PHONES/.test(note) && /9 ARE FROM THE NEWEST VERSION/.test(note) && /LOOK AT THE PHONES COLUMN/.test(note) && /MATTERS MOST WHEN IT IS IN THE NEWEST VERSION AND ON MORE THAN ONE PHONE/.test(note), note);
check('no "more" line when every error is shown', !q.$('#hvErrMore'));
const w3 = makeWorld(ADMIN_USER.uid);
w3.put('adminReports/m1', { txt: body([1, 2, 3, 4, 5, 6, 7].map((i) => ' ' + (10 - i) + 'x Problem number ' + i + ' v4.07').join('\n')), t: NOW - DAY, v: '4.07', by: 'ph1', from: 'amy@example.com' });
const m = await open(w3); await wait(() => m.$('#hvErrs'));
check('with 7 different errors the table shows the top 5 and says so', m.$('#hvErrs').querySelectorAll('tbody tr').length === 5 && /THE TOP 5 OF 7 DIFFERENT ERRORS/.test(txt(m, '#hvErrMore')), txt(m, '#hvErrMore'));
const w4 = makeWorld(ADMIN_USER.uid);
w4.put('adminReports/n1', { txt: 'WHAT HAPPENED: old style\nERRORS: 4. FIRST: boom', t: NOW - DAY, v: '3.40', by: 'ph5', from: '-' });
const n = await open(w4); await wait(() => n.$('#hvCards'));
check('only old-style reports (no named errors): no table, no explanation, no extra card, nothing broken', !n.$('#hvErrs') && !n.$('#hvErrNote') && !/NEWEST VERSION/.test(txt(n, '#hvCards')) && /4ERRORS/.test(txt(n, '#hvCards')), txt(n, '#hvCards'));
check('reading wrote nothing', [w2, w3, w4].every((w) => w.writes === 0 && !w.badWrites));
summary('hq-v039-reports-errors');
