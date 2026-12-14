// ADMIN 0.35: the AUTO DATA box on the RECORDINGS tab (config/recs = {on, every, rep}, the page's one write), the report sections and the ALL REPORTS summary. Sandbox only (jsdom + the fake SDK, whose setDoc is a copy of the rule).
// Run: node tests/hq-v035-autodata.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const T0 = Date.UTC(2026, 11, 10, 20, 30);
const rec = (kb, t) => ({ z: 'eA==', t, v: '3.48', from: 'a@example.com', mode: 'quick', snaps: 3, flags: 0, kb });
const world = (withRecs = true) => { const w = makeWorld(ADMIN_USER.uid); if (withRecs) { w.put('adminReports/raaa', { txt: 'x', t: T0, v: '3.50', by: 'p', from: 'a@example.com' }); w.put('adminReports/rbbb', { txt: 'x', t: T0, v: '3.50', by: 'p', from: 'a@example.com' }); w.put('adminReports/rccc', { txt: 'x', t: T0, v: '3.50', by: 'p', from: 'a@example.com' }); w.put('gameRecs/gaaa', rec(91, T0)); w.put('gameRecs/gbbb', rec(1, T0 + 1000)); } return w; };
async function open(w, google = ADMIN_USER) {
  const p = openPage(w.sdk({ google, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  for (let i = 0; i < 200 && !p.$('[data-sec="recs"]'); i++) await sleep(10);
  await sleep(30); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const tab = async (p) => { await p.click('[data-sec="recs"]', false); await wait(() => p.$('#cfStored') && p.$('#cfStoredRep') && !/counting/.test(p.$('#cfStored').textContent) && !/counting/.test(p.$('#cfStoredRep').textContent) && p.$('#cfNow')); };
const set = (p, id, v) => { const e = p.$(id); e.value = v; e.dispatchEvent(new p.w.Event('input', { bubbles: true })); };

console.log('== the box');
const w1 = world(); const p = await open(w1); await tab(p);
const first = p.$('#main').children;
check('the box is titled AUTO DATA', /AUTO DATA/.test(p.$('#cfBox').textContent) && !/AUTO-RECORDING/.test(p.$('#cfBox').textContent));
check('reports stored: the count of adminReports', /REPORTS STORED: 3/.test(p.$('#cfStoredRep').textContent), p.$('#cfStoredRep').textContent);
check('the box is at the top of the tab, before the list', !!p.$('#cfBox') && p.$('#cfBox').compareDocumentPosition(p.$('#recList')) & 4, '');
check('no setting yet: shows OFF, every 5, rep 1', /NOT SET YET \(OFF, PLAY DATA EVERY 5, REPORT EVERY 1\)/.test(p.$('#cfNow').textContent) && p.$('#cfOn').checked === false && p.$('#cfEvery').value === '5' && p.$('#cfRep').value === '1');
check('the help line', p.$('#cfHelp').textContent === 'Phones read this when a game starts. Play data is about 150 KB a game; a report is a few KB.');
check('recordings stored: the count and the total size', /RECORDINGS STORED: 2, ABOUT 92 KB/.test(p.$('#cfStored').textContent), p.$('#cfStored').textContent);
check('the number box is 1 to 20 and there is a SAVE button', p.$('#cfEvery').min === '1' && p.$('#cfEvery').max === '20' && p.$('#btnCfSave').textContent === 'SAVE');
check('reading the setting did not write anything', w1.cfgSets.length === 0 && w1.writes === 0);

console.log('== save');
p.$('#cfOn').checked = true; p.$('#cfOn').dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(20);
set(p, '#cfEvery', '3'); set(p, '#cfRep', '4');
await p.click('#btnCfSave', false); await wait(() => p.$('#cfMsg'));
check('SAVE writes config/recs = {on: true, every: 3, rep: 4} and nothing else', w1.cfgSets.length === 1 && JSON.stringify(w1.cfgSets[0]) === '{"on":true,"every":3,"rep":4}' && JSON.stringify(Object.keys(w1.docs.get('config/recs')).sort()) === '["every","on","rep"]' && !w1.badWrites && w1.writes === 0, JSON.stringify(w1.cfgSets));
check('the page says SAVED and the new state', /SAVED: AUTO DATA IS ON\. PLAY DATA 1 GAME IN EVERY 3, BALANCE REPORT 1 EVERY 4 GAMES/.test(p.$('#cfMsg').textContent) && /ON\. PLAY DATA 1 GAME IN EVERY 3\. BALANCE REPORT 1 EVERY 4 GAMES/.test(p.$('#cfNow').textContent), p.$('#cfMsg').textContent);
check('the setting is in the document of the world, then a fresh page shows it when the tab opens', await (async () => { const q = await open(w1); await tab(q); return /PLAY DATA 1 GAME IN EVERY 3\./.test(q.$('#cfNow').textContent) && q.$('#cfOn').checked && q.$('#cfEvery').value === '3' && q.$('#cfRep').value === '4'; })());
p.$('#cfOn').checked = false; p.$('#cfOn').dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(20);
set(p, '#cfEvery', '20'); set(p, '#cfRep', '1'); await p.click('#btnCfSave', false); await wait(() => /OFF/.test((p.$('#cfMsg') || {}).textContent || ''));
check('OFF, every 20 and rep 1 are saved too', JSON.stringify(w1.cfgSets[1]) === '{"on":false,"every":20,"rep":1}', JSON.stringify(w1.cfgSets));
set(p, '#cfEvery', '1'); await p.click('#btnCfSave', false); await sleep(60);
check('every 1 is allowed', JSON.stringify(w1.cfgSets[2]) === '{"on":false,"every":1,"rep":1}');

console.log('== bad numbers');
const n0 = w1.cfgSets.length;
for (const bad of ['0', '21', '2.5', '', '-3', 'abc']) { set(p, '#cfEvery', bad); await p.click('#btnCfSave', false); await sleep(40); }
set(p, '#cfEvery', '5'); for (const bad of ['0', '21', '2.5', '', '-3', 'abc']) { set(p, '#cfRep', bad); await p.click('#btnCfSave', false); await sleep(40); }
check('0, 21, 2.5, blank, -3 and text are refused by the page, for every and for rep: nothing written, a note says why', w1.cfgSets.length === n0 && /WHOLE NUMBERS FROM 1 TO 20\. NOTHING WAS SAVED/.test(p.$('#cfMsg').textContent) && !w1.badWrites);

console.log('== states');
const w2 = world(); w2.cfgFail = true; const r = await open(w2); await tab(r);
set(r, '#cfEvery', '4'); await r.click('#btnCfSave', false); await wait(() => r.$('#cfMsg'));
check('a refused write says the rules may not be published, and the shown setting does not change', /THE CLOUD REFUSED THIS\. THE NEW RULES \(config\/recs\) MAY NOT BE PUBLISHED YET/.test(r.$('#cfMsg').textContent) && /NOT SET YET/.test(r.$('#cfNow').textContent) && w2.cfgSets.length === 0);
const w3 = world(); w3.put('config/recs', { on: 'yes', every: 99, extra: 1 }); const o = await open(w3); await tab(o);
check('a strange document is shown as OFF, every 5, rep 1', /OFF\. \(PLAY DATA EVERY 5, REPORT EVERY 1\.\)/.test(o.$('#cfNow').textContent) && o.$('#cfOn').checked === false);
const w4 = world(); w4.aggFail = true; const a = await open(w4); await wait(() => a.$('[data-sec="recs"]')); await a.click('[data-sec="recs"]', false); await wait(() => a.$('#cfStored') && /COULD NOT COUNT/.test(a.$('#cfStored').textContent));
check('if the count fails the box still works', /COULD NOT COUNT/.test(a.$('#cfStored').textContent) && !!a.$('#btnCfSave') && !!a.$('#cfNow'));
const w5 = world(); const x = await open(w5, { uid: 'uidOther', email: 'someone@example.com' });
await x.click('[data-sec="recs"]', false); await sleep(60);
check('another account: no box, no config read, no count', !x.$('#cfBox') && !!x.$('#recNotAdmin') && !w5.calls.some((c) => /config|aggregate/.test(c[0] + c[1])));
const w6 = world(); const y = await open(w6); await wait(() => y.$('[data-sec="recs"]'));
check('nothing about config is read until the tab is opened', !w6.calls.some((c) => c[1] === 'config/recs' || c[0] === 'aggregate'));
await tab(y); await y.click('#recList [data-rec="gbbb"]', false); await wait(() => y.$('#btnRecBack'));
check('the box is not shown on a single recording', !y.$('#cfBox'));


console.log('== the report sections');
const REP1 = [
 'PIXEL PIGSKIN REPORT', '',
 'WHAT HAPPENED: (AUTOMATIC BALANCE REPORT)',
 'PLAY CALLS SINCE THE LAST REPORT: 40 SNAPS, SUGGESTED PLAY TAKEN 10 (25%)',
 'MY CALLS (CALLS / YDS / 1ST DOWNS / TD / INT / SACKS / SUGGESTED):',
 ' CORNER POST: 12 / 150 / 6 / 2 / 1 / 0 / 4',
 ' DIVE: 8 / 20 / 2 / 0 / 0 / 0 / 1',
 ' OTHER (3 PLAYS): 2 / 5 / 0 / 0 / 0 / 1 / 0',
 'DEFENSES FACED (CALLS / YDS ALLOWED / SACKS / INT / SHOWN DISGUISED):',
 ' COVER 2: 20 / 100 / 1 / 1 / 5',
 ' BLITZ: 5 / 60 / 2 / 0 / 0',
 'RATINGS: TOO EASY 1, ABOUT RIGHT 2, TOO HARD 0, NOT RATED 1',
 'RATED GAMES (RATING, LEVEL, OPP OFF, OPP DEF): TOO EASY L2 5/5; ABOUT RIGHT L2 6/6',
 'USAGE SINCE THE LAST REPORT:',
 ' GAMES (STARTED / FINISHED / QUIT EARLY): league standard 3/2/1, quick 2/2/0',
 ' SETTINGS AT FINISHED GAMES: level 2 3, controls touch 4, defense calls basic 4, speed normal 4',
 ' LEAGUE: SEASONS FINISHED 1, WEEKS PLAYED 5, WEEKS SIMMED 3',
 ' UPGRADES (BOUGHT / CREDITS / RATING BEFORE / AFTER, SUMS): speed 2/6/10/12, passing 1/3/5/6',
 ' PLAYBOOK: DESIGNED 1, EDITS 2, PLAYS IN THE BOOK 70, SNAPS FROM OWN PLAYS 5 OF 40 (13%)',
 ' SCREENS OPENED: playbook 4, settings 2',
 ' SESSIONS: APP OPENS 3, MINUTES PLAYED 21.5',
 'ERRORS SINCE THE LAST REPORT: ',
 ' 3x TypeError: x is undefined (app.js:10:5) v3.50',
 ' 1x Script error v3.49',
 'DEVICE: 390x844, ratio 3, touch, installed app, iOS Safari',
 '', 'ONLINE LOG: none'].join('\n');
const REP2 = ['PIXEL PIGSKIN REPORT', '', 'WHAT HAPPENED: x',
 'PLAY CALLS SINCE THE LAST REPORT: 10 SNAPS, SUGGESTED PLAY TAKEN 5 (50%)',
 'MY CALLS (CALLS / YDS / 1ST DOWNS / TD / INT / SACKS / SUGGESTED):', ' CORNER POST: 3 / 30 / 1 / 0 / 0 / 0 / 1', ' SCREEN: 1 / 2 / 0 / 0 / 0 / 0 / 0',
 'DEFENSES FACED (CALLS / YDS ALLOWED / SACKS / INT / SHOWN DISGUISED):', ' COVER 2: 4 / 10 / 0 / 0 / 1',
 'RATINGS: TOO EASY 0, ABOUT RIGHT 0, TOO HARD 2, NOT RATED 0',
 'USAGE SINCE THE LAST REPORT:', ' GAMES (STARTED / FINISHED / QUIT EARLY): league standard 1/1/0, online 1/0/1', ' SETTINGS AT FINISHED GAMES: NONE',
 ' LEAGUE: SEASONS FINISHED 0, WEEKS PLAYED 1, WEEKS SIMMED 0', ' UPGRADES (BOUGHT / CREDITS / RATING BEFORE / AFTER, SUMS): NONE',
 ' PLAYBOOK: DESIGNED 0, EDITS 0, PLAYS IN THE BOOK 68, SNAPS FROM OWN PLAYS 0 OF 10', ' SCREENS OPENED: NONE', ' SESSIONS: APP OPENS 1, MINUTES PLAYED 4',
 'ERRORS SINCE THE LAST REPORT: ', ' 2x TypeError: x is undefined (app.js:10:5) v3.50', 'DEVICE: 1920x1080, ratio 1, no touch, browser, desktop Chrome'].join('\n');
const OLDREP = 'PIXEL PIGSKIN REPORT\n\nWHAT HAPPENED: before v3.48\nERRORS: NONE';
const w7 = makeWorld(ADMIN_USER.uid);
w7.put('adminReports/r1', { txt: REP1, t: T0, v: '3.50', by: 'ph1', from: 'a@example.com' });
w7.put('adminReports/r2', { txt: REP2, t: T0 - 5000, v: '3.50', by: 'ph2', from: 'b@example.com' });
w7.put('adminReports/r3', { txt: OLDREP, t: T0 - 9000, v: '3.47', by: 'ph3', from: 'c@example.com' });
const q = openPage(w7.sdk({ google: ADMIN_USER, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
for (let i = 0; i < 300 && !q.$('#repSummary'); i++) await sleep(10); await sleep(40);
const tx = (id) => ((q.$(id) || { innerHTML: '' }).innerHTML.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ')).trim();
check('REPORTS shows the ALL REPORTS summary above the list', !!q.$('#repSummary') && q.$('#repSummary').compareDocumentPosition(q.$('#repList')) & 4, '');
check('it says 2 of the 3 loaded reports have the new sections', /2 of the 3 loaded reports/.test(tx('#sumNote')), tx('#sumNote'));
check('ratings add up: easy 1, right 2, hard 2, not rated 1', /1 \(20%\) TOO EASY/.test(tx('#repSummary')) && /2 \(40%\) ABOUT RIGHT/.test(tx('#repSummary')) && /2 \(40%\) TOO HARD/.test(tx('#repSummary')) && /1 NOT RATED/.test(tx('#repSummary')), tx('#repSummary').slice(0, 400));
check('modes: league standard 4 started, quick 2, online 1; quit early 2 of 7', /league standard 4 3 1 25%/.test(tx('#sumModes')) && /quick 2 2 0/.test(tx('#sumModes')) && /online 1 0 1/.test(tx('#sumModes')) && /QUIT EARLY: 2 OF 7 STARTED \(28\.6%\)/.test(tx('#sumQuit')), tx('#sumModes') + tx('#sumQuit'));
check('suggested-play rate: 15 of 50 (30%)', /TAKEN 15 TIMES IN 50 SNAPS \(30%\)/.test(tx('#sumSug')), tx('#sumSug'));
check('top errors add up across reports by message and version: 5x first', /5x v3\.50 TypeError: x is undefined/.test(tx('#sumErrs')) && /1x v3\.49 Script error/.test(tx('#sumErrs')) && tx('#sumErrs').indexOf('5x') < tx('#sumErrs').indexOf('1x'), tx('#sumErrs'));
check('most called plays: CORNER POST 15 first, DIVE 8, SCREEN 1; least: SCREEN first', /CORNER POST 15/.test(tx('#sumCallMost')) && tx('#sumCallMost').indexOf('CORNER POST') < tx('#sumCallMost').indexOf('DIVE') && tx('#sumCallLeast').indexOf('SCREEN') < tx('#sumCallLeast').indexOf('DIVE'), tx('#sumCallMost') + '|' + tx('#sumCallLeast'));
check('defenses: COVER 2 24 most, BLITZ 5 least', /COVER 2 24/.test(tx('#sumDefMost')) && tx('#sumDefLeast').indexOf('BLITZ') < tx('#sumDefLeast').indexOf('COVER 2'), tx('#sumDefMost') + '|' + tx('#sumDefLeast'));
await q.click('#repList [data-rep="r1"]', false); await sleep(60);
check('opening a report shows the sections in tables, then the full text', !!q.$('#repSections') && !!q.$('#secCalls') && !!q.$('#secDefs') && !!q.$('#secModes') && !!q.$('#secErrs') && !!q.$('#secDev') && q.$('#repSections').compareDocumentPosition(q.$('#repText')) & 4);
check('calls table: CORNER POST 12 calls, 150 yds, and an OTHER line', /CORNER POST 12 150 6 2 1 0 4/.test(tx('#secCalls')) && /OTHER \(3 PLAYS\) 2 5/.test(tx('#secCalls')), tx('#secCalls'));
check('defenses, ratings, usage and device show', /COVER 2 20 100 1 1 5/.test(tx('#secDefs')) && /1 TOO EASY/.test(tx('#repSections')) && /league standard 3 2 1/.test(tx('#secModes')) && /level 2 3/.test(tx('#secSet')) && /speed 2 6 10 12/.test(tx('#secUp')) && /390x844, ratio 3, touch, installed app, iOS Safari/.test(tx('#secDev')) && /SEASONS FINISHED 1, WEEKS PLAYED 5, WEEKS SIMMED 3/.test(tx('#secFacts')) && /OWN PLAYS 5 OF 40 \(12\.5%\)/.test(tx('#secFacts')) && /playbook 4/.test(tx('#secScr')), tx('#repSections').slice(0, 300));
check('errors table has the counts and versions', /3x v3\.50 TypeError: x is undefined/.test(tx('#secErrs')) && /1x v3\.49 Script error/.test(tx('#secErrs')), tx('#secErrs'));
await q.click('#btnRepBack', false); await sleep(40); await q.click('#repList [data-rep="r3"]', false); await sleep(60);
check('an older report without the sections shows only its text', !q.$('#repSections') && /BEFORE V3\.48|before v3\.48/i.test(tx('#repText')));
check('reading reports wrote nothing', w7.writes === 0 && !w7.badWrites);

console.log('== the one write');
const src = fs.readFileSync(new URL('../hqsrc/admin.js', import.meta.url), 'utf8');
check('the source has exactly one write call, on config/recs, with only on, every, rep and (when true) part', (src.match(/\bsetDoc\(/g) || []).length === 1 && /var data = \{on:!!cf\.dOn, every:n, rep:rp\}; if \(cf\.dPart\) data\.part = true;/.test(src) && /setDoc\(X\.doc\(FB\.sdk\.db, CF_PATH\), data\)/.test(src) && /CF_PATH = 'config\/recs'/.test(src) && !/\b(addDoc|updateDoc|deleteDoc|writeBatch|runTransaction)\b/.test(src));
check('no other write in any run', [w1, w2, w3, w4, w5, w6, w7].every((w) => w.writes === 0 && !w.badWrites));
check('storage keys stay the two it had', p.log.storage.every((s) => s[1] === 'pp-admin-keep' || s[1] === 'pp-admin-recdl'));
process.exit(summary('hq-v035-autodata') ? 0 : 1);
