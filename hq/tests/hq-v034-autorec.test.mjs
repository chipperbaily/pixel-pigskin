// ADMIN 0.34: the AUTO-RECORDING box on the RECORDINGS tab (config/recs = {on, every}, the page's one write). Sandbox only (jsdom + the fake SDK, whose setDoc is a copy of the rule).
// Run: node tests/hq-v034-autorec.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const T0 = Date.UTC(2026, 11, 10, 20, 30);
const rec = (kb, t) => ({ z: 'eA==', t, v: '3.48', from: 'a@example.com', mode: 'quick', snaps: 3, flags: 0, kb });
const world = (withRecs = true) => { const w = makeWorld(ADMIN_USER.uid); if (withRecs) { w.put('gameRecs/gaaa', rec(91, T0)); w.put('gameRecs/gbbb', rec(1, T0 + 1000)); } return w; };
async function open(w, google = ADMIN_USER) {
  const p = openPage(w.sdk({ google, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  for (let i = 0; i < 200 && !p.$('[data-sec="recs"]'); i++) await sleep(10);
  await sleep(30); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const tab = async (p) => { await p.click('[data-sec="recs"]', false); await wait(() => p.$('#cfStored') && !/counting/.test(p.$('#cfStored').textContent) && p.$('#cfNow')); };
const set = (p, id, v) => { const e = p.$(id); e.value = v; e.dispatchEvent(new p.w.Event('input', { bubbles: true })); };

console.log('== the box');
const w1 = world(); const p = await open(w1); await tab(p);
const first = p.$('#main').children;
check('the box is at the top of the tab, before the list', !!p.$('#cfBox') && p.$('#cfBox').compareDocumentPosition(p.$('#recList')) & 4, '');
check('no setting yet: shows OFF and every 5', /NOT SET YET \(OFF, EVERY 5\)/.test(p.$('#cfNow').textContent) && p.$('#cfOn').checked === false && p.$('#cfEvery').value === '5');
check('the help line', p.$('#cfHelp').textContent === 'Phones read this when a game starts. Recordings are about 150 KB each.');
check('recordings stored: the count and the total size', /RECORDINGS STORED: 2, ABOUT 92 KB/.test(p.$('#cfStored').textContent), p.$('#cfStored').textContent);
check('the number box is 1 to 20 and there is a SAVE button', p.$('#cfEvery').min === '1' && p.$('#cfEvery').max === '20' && p.$('#btnCfSave').textContent === 'SAVE');
check('reading the setting did not write anything', w1.cfgSets.length === 0 && w1.writes === 0);

console.log('== save');
p.$('#cfOn').checked = true; p.$('#cfOn').dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(20);
set(p, '#cfEvery', '3');
await p.click('#btnCfSave', false); await wait(() => p.$('#cfMsg'));
check('SAVE writes config/recs = {on: true, every: 3} and nothing else', w1.cfgSets.length === 1 && JSON.stringify(w1.cfgSets[0]) === '{"on":true,"every":3}' && JSON.stringify(Object.keys(w1.docs.get('config/recs')).sort()) === '["every","on"]' && !w1.badWrites && w1.writes === 0, JSON.stringify(w1.cfgSets));
check('the page says SAVED and the new state', /SAVED: AUTO-RECORDING IS ON, 1 GAME IN EVERY 3/.test(p.$('#cfMsg').textContent) && /ON, 1 GAME IN EVERY 3/.test(p.$('#cfNow').textContent), p.$('#cfMsg').textContent);
check('the setting is in the document of the world, then a fresh page shows it when the tab opens', await (async () => { const q = await open(w1); await tab(q); return /ON, 1 GAME IN EVERY 3\./.test(q.$('#cfNow').textContent) && q.$('#cfOn').checked && q.$('#cfEvery').value === '3'; })());
p.$('#cfOn').checked = false; p.$('#cfOn').dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(20);
set(p, '#cfEvery', '20'); await p.click('#btnCfSave', false); await wait(() => /OFF/.test((p.$('#cfMsg') || {}).textContent || ''));
check('OFF and every 20 are saved too', JSON.stringify(w1.cfgSets[1]) === '{"on":false,"every":20}', JSON.stringify(w1.cfgSets));
set(p, '#cfEvery', '1'); await p.click('#btnCfSave', false); await sleep(60);
check('every 1 is allowed', JSON.stringify(w1.cfgSets[2]) === '{"on":false,"every":1}');

console.log('== bad numbers');
const n0 = w1.cfgSets.length;
for (const bad of ['0', '21', '2.5', '', '-3', 'abc']) { set(p, '#cfEvery', bad); await p.click('#btnCfSave', false); await sleep(40); }
check('0, 21, 2.5, blank, -3 and text are refused by the page: nothing written, a note says why', w1.cfgSets.length === n0 && /WHOLE NUMBER FROM 1 TO 20\. NOTHING WAS SAVED/.test(p.$('#cfMsg').textContent) && !w1.badWrites);

console.log('== states');
const w2 = world(); w2.cfgFail = true; const r = await open(w2); await tab(r);
set(r, '#cfEvery', '4'); await r.click('#btnCfSave', false); await wait(() => r.$('#cfMsg'));
check('a refused write says the rules may not be published, and the shown setting does not change', /THE CLOUD REFUSED THIS\. THE NEW RULES \(config\/recs\) MAY NOT BE PUBLISHED YET/.test(r.$('#cfMsg').textContent) && /NOT SET YET/.test(r.$('#cfNow').textContent) && w2.cfgSets.length === 0);
const w3 = world(); w3.put('config/recs', { on: 'yes', every: 99, extra: 1 }); const o = await open(w3); await tab(o);
check('a strange document is shown as OFF, every 5', /OFF, EVERY 5\./.test(o.$('#cfNow').textContent) && o.$('#cfOn').checked === false);
const w4 = world(); w4.aggFail = true; const a = await open(w4); await wait(() => a.$('[data-sec="recs"]')); await a.click('[data-sec="recs"]', false); await wait(() => a.$('#cfStored') && /COULD NOT COUNT/.test(a.$('#cfStored').textContent));
check('if the count fails the box still works', /COULD NOT COUNT/.test(a.$('#cfStored').textContent) && !!a.$('#btnCfSave') && !!a.$('#cfNow'));
const w5 = world(); const x = await open(w5, { uid: 'uidOther', email: 'someone@example.com' });
await x.click('[data-sec="recs"]', false); await sleep(60);
check('another account: no box, no config read, no count', !x.$('#cfBox') && !!x.$('#recNotAdmin') && !w5.calls.some((c) => /config|aggregate/.test(c[0] + c[1])));
const w6 = world(); const y = await open(w6); await wait(() => y.$('[data-sec="recs"]'));
check('nothing about config is read until the tab is opened', !w6.calls.some((c) => c[1] === 'config/recs' || c[0] === 'aggregate'));
await tab(y); await y.click('#recList [data-rec="gbbb"]', false); await wait(() => y.$('#btnRecBack'));
check('the box is not shown on a single recording', !y.$('#cfBox'));

console.log('== the one write');
const src = fs.readFileSync(new URL('../hqsrc/admin.js', import.meta.url), 'utf8');
check('the source has exactly one write call, on config/recs, with only on and every', (src.match(/\bsetDoc\(/g) || []).length === 1 && /setDoc\(X\.doc\(FB\.sdk\.db, CF_PATH\), \{on:!!cf\.dOn, every:n\}\)/.test(src) && /CF_PATH = 'config\/recs'/.test(src) && !/\b(addDoc|updateDoc|deleteDoc|writeBatch|runTransaction)\b/.test(src));
check('no other write in any run', [w1, w2, w3, w4, w5, w6].every((w) => w.writes === 0 && !w.badWrites));
check('storage keys stay the two it had', p.log.storage.every((s) => s[1] === 'pp-admin-keep' || s[1] === 'pp-admin-recdl'));
process.exit(summary('hq-v034-autorec') ? 0 : 1);
