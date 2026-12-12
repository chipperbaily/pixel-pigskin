// ADMIN 0.33: the RECORDINGS tab (gameRecs, read only). Sandbox only (jsdom + the fake SDK). Run: node tests/hq-v033-recs.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { check, summary, openPage, GOOGLE_A, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const gz = (o) => zlib.gzipSync(Buffer.from(typeof o === 'string' ? o : JSON.stringify(o), 'utf8')).toString('base64');

// two sample recordings: A (older, with a flag, a non-ASCII name) and B (newer, no flags)
const recA = { fmt: 1, app: '3.36', mode: 'quick', level: 5, speed: 2, dfx: 'advanced', me: { name: 'CAFÉ HAWKS' }, opp: { name: 'BOTS' }, snaps: [
  { n: 1, q: 1, down: 1, dist: 10, score: [0, 0], call: { name: 'SMASH' }, def: { id: 'c2', look: 'c3' }, ev: [{ t: 1.6, k: 'throw', to: 2 }, { t: 2.4, k: 'catch', by: 'r2' }], res: { k: 'comp', yds: 9 } },
  { n: 2, q: 1, down: 2, dist: 1, score: [0, 0], call: { name: 'DIVE' }, def: { id: 'c1' }, ev: [{ t: 0.7, k: 'handoff' }, { t: 3, k: 'tackle', by: 'd7' }], res: { k: 'run', yds: 3 } },
  { n: 3, q: 1, down: 1, dist: 10, score: [7, 0], call: { name: 'FOUR VERTS' }, def: { id: 'c2', look: 'c4' }, ev: [{ t: 2.1, k: 'sack', by: 'd3' }], res: { k: 'sack', yds: -7 }, flag: { why: 'sack', at: '2026-12-10T20:00:00Z' } },
  { n: 4, k: 'punt', result: 40 },
  { n: 5, q: 2, down: 3, dist: 7, score: [7, 3], call: { name: 'WHEEL' }, def: { id: 'c3' }, ev: [{ t: 1.5, k: 'throw', to: 1 }, { t: 2.2, k: 'int', by: 'd5' }], res: { k: 'int' }, flag: { why: 'open', at: '2026-12-10T20:05:00Z' } }], flags: [3, 5] };
const recB = { fmt: 1, app: '3.36', mode: 'league', snaps: [{ n: 1, call: { name: 'SMASH' }, ev: [], res: { k: 'inc' } }] };
const textA = JSON.stringify(recA), textB = JSON.stringify(recB);
const T0 = Date.UTC(2026, 11, 10, 20, 30);          // 3:30 pm in New York
const doc = (z, over) => Object.assign({ z, t: T0, v: '3.36', from: 'tester1@example.com', mode: 'quick', snaps: 4, flags: 2, kb: 91 }, over);

const world = () => { const w = makeWorld(ADMIN_USER.uid); w.put('gameRecs/gaaa', doc(gz(textA))); w.put('gameRecs/gbbb', doc(gz(textB), { t: T0 + 3600000, from: 'micahbennett@gmail.com', mode: 'league', snaps: 1, flags: 0, kb: 1 })); return w; };
async function open(w, o = {}) {
  const p = openPage(w.sdk({ google: ADMIN_USER, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: Object.assign({ 'pp-admin-keep': '1' }, o.storage || {}) });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  p.saved = []; p.w.download = (name, text, type) => p.saved.push({ name, text, type });
  for (let i = 0; i < 200 && !p.$('[data-sec="recs"]'); i++) await sleep(10);
  await sleep(40); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };

console.log('== the list');
const w1 = world(); const p = await open(w1);
check('a RECORDINGS tab is the second one', p.$$('.secb').map((b) => b.textContent)[1] === 'RECORDINGS');
check('nothing is read until the tab is opened', !w1.calls.some((c) => c[1] === 'gameRecs'));
await p.click('[data-sec="recs"]', false); await wait(() => p.$('#recList'));
const ids = () => p.$$('#recList [data-rec]').map((b) => b.dataset.rec);
check('newest first', JSON.stringify(ids()) === JSON.stringify(['gbbb', 'gaaa']), JSON.stringify(ids()));
const row = (id) => p.$('#recList [data-rec="' + id + '"]').closest('tr').textContent;
check('a row shows date and time in his zone, sender, version, mode, snaps, flags, size', /2026-12-10 15:30/.test(row('gaaa')) && /tester1@example.com/.test(row('gaaa')) && /3\.36/.test(row('gaaa')) && /quick/.test(row('gaaa')) && /91 KB/.test(row('gaaa')) && /4/.test(row('gaaa')), row('gaaa'));
check('both rows are tagged NEW', p.$$('#recList .tag').filter((t) => t.textContent === 'NEW').length === 2);
check('the footer counts the reads', /Reads by this page: [2-9]/.test(p.footer()), p.footer());

console.log('== download');
await p.click('#recList [data-recdl="gaaa"]', false); await wait(() => p.saved.length === 1);
check('DOWNLOAD saves exactly the original JSON', p.saved.length === 1 && p.saved[0].text === textA, p.saved[0] && p.saved[0].text.length);
check('file name pigskin-rec-YYYYMMDD-HHMM-v<version>-<tester>.json', p.saved[0].name === 'pigskin-rec-20261210-1530-v3.36-tester1.json', p.saved[0].name);
check('that row lost its NEW tag, the other kept it', p.$$('#recList .tag').filter((t) => t.textContent === 'NEW').length === 1 && !/NEW/.test(row('gaaa')) && /NEW/.test(row('gbbb')));
check('the downloaded id is remembered on this computer only', p.log.storage.some((x) => x[0] === 'set' && x[1] === 'pp-admin-recdl') && JSON.parse(p.w.localStorage.getItem('pp-admin-recdl')).join() === 'gaaa');
await p.click('#btnRecAll', false); await wait(() => p.saved.length === 2 && p.$('#btnRecAll') && p.$('#btnRecAll').disabled);
check('DOWNLOAD ALL NEW saves only the new one', p.saved.length === 2 && p.saved[1].text === textB && /-micahbennett\.json$/.test(p.saved[1].name), p.saved.map((s) => s.name).join(' '));
check('nothing is NEW any more and the button is off', p.$$('#recList .tag').length === 0 && p.$('#btnRecAll').disabled);
const q = await open(world(), { storage: { 'pp-admin-recdl': JSON.stringify(['gaaa']) } });
await q.click('[data-sec="recs"]', false); await wait(() => q.$('#recList'));
check('the NEW tag comes from this computer\'s list (a fresh page with gaaa seen)', q.$$('#recList .tag').length === 1 && /NEW/.test(q.$('#recList [data-rec="gbbb"]').closest('tr').textContent));

console.log('== the summary');
await p.click('#recList [data-rec="gaaa"]', false); await wait(() => p.$('#recCards'));
const cardTxt = p.$('#recCards').textContent;
check('score, snaps, passes, runs, completions, sacks, interceptions', /^7 - 3SCORE \(AT THE LAST SNAP\)4LIVE SNAPS3PASSES1RUNS1COMPLETIONS1SACKS1INTERCEPTIONS2FLAGGED$/.test(cardTxt), cardTxt);
const fl = p.$$('#recFlags tbody tr').map((r) => r.textContent);
check('the flagged plays show snap, down and distance, call, defense and reason', fl.length === 2 && /3.*1 & 10.*FOUR VERTS.*c2 \(SHOWED c4\).*UNFAIR SACK/.test(fl[0]) && /5.*3 & 7.*WHEEL.*c3.*TOO OPEN/.test(fl[1]), fl.join(' | '));
check('the head line names the teams', /CAFÉ HAWKS VS BOTS/.test(p.$('#recHead').textContent));
await p.click('#btnRecBack', false);
await p.click('#recList [data-rec="gbbb"]', false); await wait(() => p.$('#recNoFlags'));
check('a recording with no flag says so', !!p.$('#recNoFlags') && !p.$('#recFlags'));
check('a bad z gives a note, the page keeps working', await (async () => { const w = world(); w.put('gameRecs/gccc', doc('not base64 !!', { t: T0 + 7200000 })); const x = await open(w); await x.click('[data-sec="recs"]', false); await wait(() => x.$('#recList')); await x.click('#recList [data-rec="gccc"]', false); await wait(() => x.$('#recSumFail')); return !!x.$('#recSumFail') && !!x.$('#btnRecBack') && x.saved.length === 0; })());

console.log('== states');
const w2 = world(); w2.reportsRead = false; const r = await open(w2);
await r.click('[data-sec="recs"]', false); await wait(() => r.$('#recRefused'));
check('a refused read shows THE NEW RULES MAY NOT BE PUBLISHED YET', /THE NEW RULES MAY NOT BE PUBLISHED YET/.test(r.$('#recRefused').textContent));
const w3 = makeWorld(ADMIN_USER.uid); const e = await open(w3);
await e.click('[data-sec="recs"]', false); await wait(() => e.$('#recEmpty'));
check('empty state text', /^NO RECORDINGS YET\. IN THE GAME: SETTINGS > GAME > COLLECT PLAY DATA, PLAY, THEN SEND PLAY DATA\.$/.test(e.$('#recEmpty').textContent));
const w4 = world(); const o = openPage(w4.sdk({ google: { uid: 'uidOther', email: 'someone@example.com' }, restored: true }), { html, storage: { 'pp-admin-keep': '1' } });
for (let i = 0; i < 100 && !o.$('[data-sec="recs"]'); i++) await sleep(10);
await o.click('[data-sec="recs"]', false); await sleep(60);
check('another account: one line, no read of gameRecs', !!o.$('#recNotAdmin') && !w4.calls.some((c) => c[1] === 'gameRecs'));

console.log('== paging');
const w5 = makeWorld(ADMIN_USER.uid); for (let i = 0; i < 53; i++) w5.put('gameRecs/g' + String(i).padStart(3, '0'), doc(gz('{"a":' + i + '}'), { t: T0 + i * 1000, snaps: i }));
const m = await open(w5); await m.click('[data-sec="recs"]', false); await wait(() => m.$('#recList'));
check('50 rows and a MORE button', m.$$('#recList [data-rec]').length === 50 && !!m.$('#btnRecMore'));
await m.click('#btnRecMore', false); await wait(() => m.$$('#recList [data-rec]').length === 53);
check('MORE adds the last 3, still newest first, no MORE button', m.$$('#recList [data-rec]').length === 53 && m.$$('#recList [data-rec]')[52].dataset.rec === 'g000' && !m.$('#btnRecMore'));

console.log('== look only');
check('no Firestore write was called by any of it', [w1, w2, w3, w4, w5].every((w) => w.writes === 0 && !w.badWrites && w.cfgSets.length === 0));
const src = fs.readFileSync(new URL('../hqsrc/admin.js', import.meta.url), 'utf8');
check('no write function names (setDoc only for config/recs, tested in v034) and no innerHTML in admin.js', !/\b(addDoc|updateDoc|deleteDoc|writeBatch|runTransaction)\b/.test(src) && !/innerHTML/.test(src));
check('the only storage keys written are the sign-in mark and the downloaded ids', p.log.storage.every((x) => x[1] === 'pp-admin-keep' || x[1] === 'pp-admin-recdl'), JSON.stringify(p.log.storage));
process.exit(summary('hq-v033-recs') ? 0 : 1);
