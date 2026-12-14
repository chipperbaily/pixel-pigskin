// ADMIN 0.38 (board #87, Build v4.34): the AUTO DATA box gets ALSO SEND GAMES LEFT EARLY (config/recs.part, written only when true), and an opened recording says when it is an unfinished game.
// Sandbox only (jsdom + the fake SDK, whose setDoc is a copy of the part-candidate rule block). Run: node tests/hq-v038-part.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const T0 = Date.UTC(2026, 11, 13, 20, 30);
const gz = (o) => zlib.gzipSync(Buffer.from(JSON.stringify(o), 'utf8')).toString('base64');
const snap = { n: 1, q: 1, down: 1, dist: 10, score: [0, 0], call: { name: 'SMASH' }, ev: [], res: { k: 'comp', yds: 9 } };
const recDone = { fmt: 1, app: '4.34', mode: 'league', done: true, snaps: [snap], flags: [] };
const recQ2 = { fmt: 1, app: '4.34', mode: 'league', done: false, part: 2, rate: 0, snaps: [snap], flags: [] };
const recQ1 = { fmt: 1, app: '4.34', mode: 'quick', done: false, snaps: [snap], flags: [] };
const recOld = { fmt: 1, app: '3.54', mode: 'league', snaps: [snap], flags: [] };
const dd = (o, over) => Object.assign({ z: gz(o), t: T0, v: '4.34', from: 'a@example.com', mode: 'league', snaps: 1, flags: 0, kb: 5 }, over);
const world = () => { const w = makeWorld(ADMIN_USER.uid); w.put('gameRecs/gdone', dd(recDone, { t: T0 + 1000 })); w.put('gameRecs/gqtwo', dd(recQ2, { t: T0 + 2000 })); w.put('gameRecs/gqone', dd(recQ1, { t: T0 + 3000 })); w.put('gameRecs/gold', dd(recOld, { t: T0 + 4000, v: '3.54' })); return w; };
async function open(w) {
  const p = openPage(w.sdk({ google: ADMIN_USER, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  for (let i = 0; i < 200 && !p.$('[data-sec="recs"]'); i++) await sleep(10);
  await sleep(30); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const tab = async (p) => { await p.click('[data-sec="recs"]', false); await wait(() => p.$('#cfStored') && p.$('#cfStoredRep') && !/counting/.test(p.$('#cfStored').textContent) && p.$('#cfNow')); };
const flip = async (p, id, on) => { p.$(id).checked = on; p.$(id).dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(20); };
const save = async (p, w, n) => { await p.click('#btnCfSave', false); await wait(() => w.cfgSets.length === n && p.$('#cfMsg')); };

console.log('== the checkbox');
const w1 = world(); const p = await open(w1); await tab(p);
check('the box has the new checkbox, off at first, with its help line', !!p.$('#cfPart') && p.$('#cfPart').checked === false && /ALSO SEND GAMES LEFT EARLY: OFF/.test(p.$('#lblCfPart').textContent) && /at least one full quarter/.test(p.$('#cfPartHelp').textContent), p.$('#lblCfPart') && p.$('#lblCfPart').textContent);
check('the old help line is unchanged', p.$('#cfHelp').textContent === 'Phones read this when a game starts. Play data is about 150 KB a game; a report is a few KB.');
check('no setting yet: nothing about unfinished games in the NOW line', !/FIRST QUARTER/.test(p.$('#cfNow').textContent));
await flip(p, '#cfOn', true);
await save(p, w1, 1);
check('SAVE with the checkbox off writes {on, every, rep} and no part (the current rules accept it)', JSON.stringify(w1.cfgSets[0]) === '{"on":true,"every":5,"rep":1}' && !('part' in w1.docs.get('config/recs')) && !w1.badWrites, JSON.stringify(w1.cfgSets));
await flip(p, '#cfPart', true);
check('the label follows the box before saving', /ALSO SEND GAMES LEFT EARLY: ON/.test(p.$('#lblCfPart').textContent));
await save(p, w1, 2);
check('SAVE with the checkbox on writes part: true, and only those four fields', JSON.stringify(w1.cfgSets[1]) === '{"on":true,"every":5,"rep":1,"part":true}' && JSON.stringify(Object.keys(w1.docs.get('config/recs')).sort()) === '["every","on","part","rep"]' && !w1.badWrites && w1.writes === 0, JSON.stringify(w1.cfgSets));
check('the page says so in the SAVED note and the NOW line', /GAMES LEFT AFTER THE FIRST QUARTER ARE SENT TOO/.test(p.$('#cfMsg').textContent) && /GAMES LEFT AFTER THE FIRST QUARTER ARE SENT TOO\./.test(p.$('#cfNow').textContent), p.$('#cfMsg').textContent);
const q = await open(w1); await tab(q);
check('a fresh page shows the stored part as ticked', q.$('#cfPart').checked === true && /FIRST QUARTER ARE SENT TOO/.test(q.$('#cfNow').textContent));
await flip(p, '#cfPart', false);
await save(p, w1, 3);
check('turning it off writes the document without part (a whole-document write, so the field is gone)', JSON.stringify(w1.cfgSets[2]) === '{"on":true,"every":5,"rep":1}' && !('part' in w1.docs.get('config/recs')), JSON.stringify(w1.cfgSets));
check('part is not changed by anything but SAVE: ticking the box alone writes nothing', await (async () => { const n = w1.cfgSets.length; await flip(p, '#cfPart', true); return w1.cfgSets.length === n; })());

console.log('== a document with part, as Build wrote it');
const w2 = world(); w2.docs.set('config/recs', { on: true, every: 2, rep: 1, part: true });
const a = await open(w2); await tab(a);
check('the box opens ticked, every 2, ON', a.$('#cfPart').checked === true && a.$('#cfOn').checked === true && a.$('#cfEvery').value === '2');
const w3 = world(); w3.docs.set('config/recs', { on: true, every: 2, rep: 1, part: 'yes' });
const b = await open(w3); await tab(b);
check('a part that is not a bool counts as off', b.$('#cfPart').checked === false);
const w4 = world(); w4.docs.set('config/recs', { on: false, every: 3, rep: 2, part: true });
const c = await open(w4); await tab(c);
check('with AUTO DATA off the NOW line stays the OFF line, the checkbox still shows what is stored', /^NOW: OFF\./.test(c.$('#cfNow').textContent) && c.$('#cfPart').checked === true, c.$('#cfNow').textContent);
const w5 = world(); w5.cfgFail = true; const d = await open(w5); await tab(d);
await flip(d, '#cfPart', true); await d.click('#btnCfSave', false); await wait(() => d.$('#cfMsg'));
check('a refused write says the rules may not be published and nothing changes on screen', /THE CLOUD REFUSED THIS/.test(d.$('#cfMsg').textContent) && !/FIRST QUARTER ARE SENT TOO/.test(d.$('#cfNow').textContent), d.$('#cfMsg').textContent);

console.log('== an unfinished recording');
const w6 = world(); const e = await open(w6); await tab(e); await e.click('#btnRecRefresh', false).catch(() => {}); await wait(() => e.$('#recList'));
const openRec = async (id) => { await e.click('#recList [data-rec="' + id + '"]', false); await wait(() => e.$('#recCards')); };
await openRec('gqtwo');
check('a recording with done false and part 2 says 2 QUARTERS PLAYED, THEN THE PLAYER LEFT', /NOT A FINISHED GAME: 2 QUARTERS PLAYED, THEN THE PLAYER LEFT\./.test(e.$('#recUnfin').textContent), e.$('#recUnfin') && e.$('#recUnfin').textContent);
check('the head line is the same as always', /MODE league/.test(e.$('#recHead').textContent) && /SUMMARY/.test(e.$('#main').textContent));
const back = async () => { if (!e.$('#btnRecBack')) throw new Error('no BACK TO THE LIST button'); await e.click('#btnRecBack', false); await sleep(60); };
await back(); await wait(() => e.$('#recList') || e.$('#cfBox'));
await openRec('gdone');
check('a finished recording (done true) has no such line', !e.$('#recUnfin'));
await back(); await wait(() => e.$('#recList'));
await openRec('gold');
check('an older recording with no done field has no such line', !e.$('#recUnfin'));
await back(); await wait(() => e.$('#recList'));
await openRec('gqone');
check('done false with no part says THE PLAYER LEFT BEFORE THE END', /NOT A FINISHED GAME: THE PLAYER LEFT BEFORE THE END\./.test(e.$('#recUnfin').textContent), e.$('#recUnfin') && e.$('#recUnfin').textContent);

console.log('== the source');
const src = fs.readFileSync(new URL('../src/admin.js', import.meta.url).pathname, 'utf8');
check('still exactly one write call, on config/recs, and part only when true', (src.match(/\bsetDoc\(/g) || []).length === 1 && /if \(cf\.dPart\) data\.part = true;/.test(src) && /CF_PATH = 'config\/recs'/.test(src) && !/\b(addDoc|updateDoc|deleteDoc|writeBatch|runTransaction)\(/.test(src));
check('no other write in any run', [w2, w3, w4, w6].every((w) => w.writes === 0 && !w.badWrites));
summary('hq-v038-part');
