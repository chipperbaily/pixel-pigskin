// ADMIN 0.43 (board #282, Build v5.24): the RECORDINGS tab reads a REPLAY (SEND THIS GAME, fmt 'pp-replay') as well as the old REC format. Sandbox only. Run: node tests/hq-v043-replay.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const gz = (o) => zlib.gzipSync(Buffer.from(typeof o === 'string' ? o : JSON.stringify(o), 'utf8')).toString('base64');

// a replay in the rpf.js layout (src/rpf.js): fmt first, plays with h / who / routes / f / ev / inp / end
const hd = (n, o) => Object.assign({ n, down: 1, togo: 10, los: 25, fd: 35, clock: 600, qLen: 5, me: 0, op: 0, poss: 'me', play: 'TE SEAM', run: 0, pa: 0, def: { id: 'c2', name: 'COVER 2', fam: 'zone' }, level: 5, bq: 0, kneel: 0, pat: 0, ot: 0, in0: { dir: 0, ptr: 0, sv: 0, aim: 0, down: 0 } }, o);
const play = (n, h, end, nev = 3, ninp = 2) => ({ h: hd(n, h), who: [{ id: 'QB', side: 'O', pos: 'QB', route: null }], routes: {}, f: [[0, [100, 200], [100, 200, 0, 0, 0], [0, null, 0, 0], null]], ev: Array.from({ length: nev }, (_, i) => [i, 'SNAP', {}]), inp: Array.from({ length: ninp }, (_, i) => [i, 'snap', []]), end });
const replay = { fmt: 'pp-replay', v: 1, app: '5.24', id: 'xk-lq3', src: 'phone', t0: 1797000000000, level: 5, style: 'casual', flip: false, ev: [], end: { me: 17, op: 10, clock: 0, over: true }, plays: [
  play(1, {}, { t: 4.2, kind: 'comp', gain: 12, why: null, clock: 590, me: 0, op: 0 }),
  play(2, { down: 2, togo: 3, play: 'TE SEAM', run: 1 }, { t: 3.1, kind: 'run', gain: 2, why: null, clock: 580, me: 0, op: 0 }, 5, 4),
  play(3, { down: 1, togo: 10, play: 'FOUR VERTS' }, { t: 2.9, kind: 'sack', gain: -7, why: 'sack', clock: 570, me: 7, op: 0 }),
  play(4, { pat: 1, down: null, togo: null, play: 'XP' }, { t: 1, kind: 'td', gain: null, why: null, clock: 565, me: 8, op: 3 }),
  play(5, { kneel: 1, play: 'KNEEL', run: 1 }, { t: 1, kind: 'kneel', gain: -1, why: null, clock: 20, me: 17, op: 10 })] };
const oldRec = { fmt: 1, app: '3.36', mode: 'league', snaps: [{ n: 1, call: { name: 'SMASH' }, ev: [], res: { k: 'inc' } }] };
const textR = JSON.stringify(replay), textO = JSON.stringify(oldRec);
const T0 = Date.UTC(2026, 11, 18, 20, 30);
const doc = (z, over) => Object.assign({ z, t: T0, v: '5.24', from: 'micahbennett@gmail.com', mode: 'quick', snaps: 5, flags: 0, kb: 40 }, over);
const world = () => { const w = makeWorld(ADMIN_USER.uid); w.put('gameRecs/grep', doc(gz(textR))); w.put('gameRecs/gold', doc(gz(textO), { t: T0 - 3600000, v: '3.36', from: 'tester1@example.com', mode: 'league', snaps: 1, kb: 1 })); return w; };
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
await p.click('[data-sec="recs"]', false); await wait(() => p.$('#recList'));
const row = (id) => p.$('#recList [data-rec="' + id + '"]').closest('tr').textContent;
await wait(() => /REPLAY/.test(row('grep')));
check('the replay row carries a REPLAY tag', /REPLAY/.test(row('grep')), row('grep'));
check('the old-format row does not', !/REPLAY/.test(row('gold')), row('gold'));
check('a note explains REPLAY once', !!p.$('#recReplayNote') && /plays/.test(p.$('#recReplayNote').textContent) && /replay\.html/.test(p.$('#recReplayNote').textContent));
check('the list still shows the date, sender and size of the replay', /2026-12-18 15:30/.test(row('grep')) && /micahbennett@gmail.com/.test(row('grep')) && /40 KB/.test(row('grep')), row('grep'));

console.log('== download');
await p.click('#recList [data-recdl="grep"]', false); await wait(() => p.saved.length === 1);
check('DOWNLOAD saves exactly the replay JSON', p.saved[0].text === textR, p.saved[0] && p.saved[0].text.length);
check('a replay is named pigskin-replay-...', p.saved[0].name === 'pigskin-replay-20261218-1530-v5.24-micahbennett.json', p.saved[0].name);
await p.click('#recList [data-recdl="gold"]', false); await wait(() => p.saved.length === 2);
check('the old format keeps pigskin-rec-...', p.saved[1].text === textO && /^pigskin-rec-20261218-1430-v3\.36-tester1\.json$/.test(p.saved[1].name), p.saved[1].name);

console.log('== the summary of a replay');
await p.click('#recList [data-rec="grep"]', false); await wait(() => p.$('#rpCards'));
const cards = p.$('#rpCards').textContent;
check('plays, pass plays, run plays, score, game over (a try and a kneel are neither a pass nor a run)', /^5PLAYS2PASS PLAYS1RUN PLAYS17 - 10SCORE AT THE ENDYESGAME OVER$/.test(cards), cards);
check('the head line says it is a replay and names the tools', /A REPLAY/.test(p.$('h2:not(:empty)') ? p.$$('h2').map((h) => h.textContent).join('|') : '') && /replay\.html/.test(p.$('#rpHead').textContent) && /analyze\.js/.test(p.$('#rpHead').textContent) && /APP 5\.24/.test(p.$('#rpHead').textContent) && /STYLE casual/i.test(p.$('#rpHead').textContent), p.$('#rpHead').textContent);
const pr = p.$$('#rpPlays tbody tr').map((r) => r.textContent);
check('one row per play', pr.length === 5, pr.length);
check('a pass shows down and distance, call, defense, result', /1 & 10.*TE SEAM.*COVER 2.*COMP \+12 YD/.test(pr[0]), pr[0]);
check('a run snap names the run and the play that was called', /2 & 3.*RUN \(CALLED TE SEAM\).*RUN \+2 YD/.test(pr[1]), pr[1]);
check('a sack shows a negative gain, its reason and the score', /FOUR VERTS.*SACK -7 YD \(SACK\).*7-0/.test(pr[2]), pr[2]);
check('a try says TRY, a kneel says KNEEL', /TRY/.test(pr[3]) && /KNEEL/.test(pr[4]), pr[3] + ' | ' + pr[4]);
check('events and inputs are counted', /5.*4/.test(pr[1].replace(/.*YD/, '')), pr[1]);
check('nothing was written or deleted by reading and downloading', (w1.deletes || []).length === 0 && (w1.badDeletes || []).length === 0);

console.log('== the old summary is unchanged');
await p.click('#btnRecBack', false);
await p.click('#recList [data-rec="gold"]', false); await wait(() => p.$('#recNoFlags'));
check('an old recording still gets the old summary and no replay table', !!p.$('#recCards') && !p.$('#rpCards') && !p.$('#rpPlays'));

console.log('== odd replays');
const w3 = world();
w3.put('gameRecs/gnoplay', doc(gz({ fmt: 'pp-replay', v: 1, plays: [] }), { t: T0 + 1000, snaps: 0 }));
w3.put('gameRecs/gjunk', doc(gz({ fmt: 'pp-replay', plays: [null, 7, { h: 5 }, { h: {}, end: 'x' }], end: 3 }), { t: T0 + 2000, snaps: 4 }));
const x = await open(w3); await x.click('[data-sec="recs"]', false); await wait(() => x.$('#recList'));
await x.click('#recList [data-rec="gnoplay"]', false); await wait(() => x.$('#rpNone'));
check('a replay with no plays says so', /NO PLAYS/.test(x.$('#rpNone').textContent) && /^0PLAYS/.test(x.$('#rpCards').textContent));
await x.click('#btnRecBack', false); await x.click('#recList [data-rec="gjunk"]', false); await wait(() => x.$('#rpCards'));
check('a replay with junk inside does not break the page', !!x.$('#rpPlays') && x.$$('#rpPlays tbody tr').length === 2 && !x.$('#recSumFail'), x.$$('#rpPlays tbody tr').length);
check('footer and version are 0.43', /ADMIN v0\.43/.test(x.footer()), x.footer());

summary();
