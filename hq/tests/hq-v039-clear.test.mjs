// ADMIN 0.39: CLEAR DOWNLOADED on REPORTS and RECORDINGS. Deletes only items already saved on this computer, only after a two-step confirm, one document at a time, and stops when the cloud refuses.
// Sandbox only (jsdom + the fake SDK, which allows deleteDoc for the admin on adminReports/gameRecs only). Run: node tests/hq-v039-clear.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const src = fs.readFileSync(new URL('../src/admin.js', import.meta.url), 'utf8');
const ADMIN_USER = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' };
const OTHER = { uid: 'uidSomeoneElse', email: 'someone@example.com', displayName: 'S' };
const T0 = Date.UTC(2026, 11, 13, 20, 30);
const gz = async (o) => { const cs = new CompressionStream('gzip'); const wr = cs.writable.getWriter(); wr.write(new TextEncoder().encode(JSON.stringify(o))); wr.close(); return Buffer.from(await new Response(cs.readable).arrayBuffer()).toString('base64'); };
async function open(w, storage = {}, user = ADMIN_USER) {
  const p = openPage(w.sdk({ google: user, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: Object.assign({ 'pp-admin-keep': '1' }, storage) });
  p.w.DecompressionStream = globalThis.DecompressionStream; p.w.TextDecoder = globalThis.TextDecoder;
  p.saved = []; p.w.download = (name, text, type) => p.saved.push({ name, text, type });
  for (let i = 0; i < 200 && !p.$('[data-sec="reports"]'); i++) await sleep(10);
  await sleep(40); return p;
}
const wait = async (f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); await sleep(20); };
const txt = (p, id) => ((p.$(id) || {}).textContent || '');
const ids = (p, sel, attr) => p.$$(sel).map((e) => e.getAttribute(attr)).sort();
const world = async () => {
  const w = makeWorld(ADMIN_USER.uid);
  for (const [id, h] of [['ra', 0], ['rb', 1], ['rc', 2]]) w.put('adminReports/' + id, { txt: 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: ' + id + '\n', t: T0 + h * 3600000, v: '4.38', by: 'ph' + id, from: id + '@example.com' });
  const z = await gz({ v: 1, snaps: [] });
  for (const [id, h] of [['ga', 0], ['gb', 1], ['gc', 2]]) w.put('gameRecs/' + id, { z, t: T0 + h * 3600000, v: '4.38', from: id + '@example.com', mode: 'quick', snaps: 10, flags: 0, kb: 5 });
  return w;
};

console.log('== reports');
const w = await world();
let p = await open(w, { 'pp-admin-repdl': JSON.stringify(['ra', 'rb']) }); await p.click('[data-sec="reports"]', false); await wait(() => p.$('#repList'));
check('the button counts the saved reports: 2 of 3', p.$('#btnClear').textContent === 'CLEAR DOWNLOADED (2)' && !p.$('#btnClear').disabled, p.$('#btnClear').textContent);
check('pressing it deletes nothing yet: it asks, in red, that it cannot be undone and that the list is kept in this browser', await (async () => { await p.click('#btnClear', false); return !!p.$('#clrAsk') && /DELETE 2 REPORTS FROM THE CLOUD\?/.test(txt(p, '#clrAsk')) && /CANNOT BE UNDONE/.test(txt(p, '#clrAsk')) && /KEEPS THAT LIST IN THIS BROWSER/.test(txt(p, '#clrAsk')) && /DOWNLOADS FOLDER/.test(txt(p, '#clrAsk')) && !(w.deletes || []).length; })());
check('NO cancels, still nothing deleted, the button is back', await (async () => { await p.click('#btnClearNo', false); return !p.$('#clrAsk') && !!p.$('#btnClear') && !(w.deletes || []).length && w.docs.has('adminReports/ra'); })());
await p.click('#btnClear', false); await p.click('#btnClearYes', false); await wait(() => (w.deletes || []).length >= 2);
check('YES deletes exactly the two saved reports, nothing else', JSON.stringify([...w.deletes].sort()) === JSON.stringify(['adminReports/ra', 'adminReports/rb']) && w.docs.has('adminReports/rc') && !w.docs.has('adminReports/ra'), JSON.stringify(w.deletes));
check('the list now shows only the one unsaved report, and says what happened', JSON.stringify(ids(p, '#repList [data-rep]', 'data-rep')) === '["rc"]' && /2 REPORTS DELETED\./.test(txt(p, '#repNote')), txt(p, '#repNote'));
check('with none saved left the button is off and says why', p.$('#btnClear').disabled && /NOTHING TO CLEAR/.test(txt(p, '#clrHint')) && p.$('#btnClear').textContent === 'CLEAR DOWNLOADED (0)');
check('nothing but deletes happened: no other write, no refused delete', w.writes === 0 && !w.badWrites && !w.badDeletes);

console.log('== reports: the cloud refuses');
const w2 = await world(); w2.adminDelete = false;
p = await open(w2, { 'pp-admin-repdl': JSON.stringify(['ra', 'rb', 'rc']) }); await p.click('[data-sec="reports"]', false); await wait(() => p.$('#repList'));
await p.click('#btnClear', false); await p.click('#btnClearYes', false); await wait(() => /REFUSED/.test(txt(p, '#repNote')));
check('a refused delete deletes nothing, tries once, says the rules may not allow it yet, and the list is unchanged', (w2.deletes || []).length === 0 && w2.badDeletes === 1 && /0 REPORTS DELETED\./.test(txt(p, '#repNote')) && /RULES DO NOT ALLOW THE ADMIN TO DELETE YET/.test(txt(p, '#repNote')) && p.$$('#repList [data-rep]').length === 3, txt(p, '#repNote'));

console.log('== recordings');
const w3 = await world();
p = await open(w3, { 'pp-admin-recdl': JSON.stringify(['ga', 'gc']) }); await p.click('[data-sec="recs"]', false); await wait(() => p.$('#recList'));
check('2 of 3 recordings are saved: CLEAR DOWNLOADED (2)', p.$('#btnClear').textContent === 'CLEAR DOWNLOADED (2)', p.$('#btnClear') && p.$('#btnClear').textContent);
await p.click('#btnClear', false); check('it asks first', /DELETE 2 RECORDINGS FROM THE CLOUD\?/.test(txt(p, '#clrAsk')) && !(w3.deletes || []).length);
await p.click('#btnClearYes', false); await wait(() => (w3.deletes || []).length >= 2);
check('YES deletes the two saved recordings only', JSON.stringify([...w3.deletes].sort()) === JSON.stringify(['gameRecs/ga', 'gameRecs/gc']) && w3.docs.has('gameRecs/gb'), JSON.stringify(w3.deletes));
check('the list shows the one left and the count is re-read from the cloud', JSON.stringify(ids(p, '#recList [data-rec]', 'data-rec')) === '["gb"]' && /2 RECORDINGS DELETED\./.test(txt(p, '#recNote')) && /1 recording,/.test(txt(p, '#recCount')), txt(p, '#recCount'));
check('the AUTO DATA box still shows (it saves its one setting only)', !!p.$('#cfOn') || !!p.$('#cfEvery') || /AUTO/i.test(txt(p, 'main') || ''));

console.log('== safety');
check('deleteDoc appears exactly once in the page source, inside cloudDelete', (src.match(/deleteDoc\(/g) || []).length === 1 && /async function cloudDelete[\s\S]{0,420}X\.deleteDoc\(/.test(src));
check('cloudDelete refuses any collection but adminReports and gameRecs', /coll !== 'adminReports' && coll !== 'gameRecs'/.test(src));
check('no updateDoc, addDoc, writeBatch or runTransaction anywhere', !/updateDoc|addDoc|writeBatch|runTransaction/.test(src));
const w4 = await world(); const q = await open(w4, { 'pp-admin-repdl': JSON.stringify(['ra']) }, OTHER); await q.click('[data-sec="reports"]', false); await sleep(60);
check('a signed-in non-admin sees no clear button and nothing is deleted', !q.$('#btnClear') && !(w4.deletes || []).length);
check('the footer is honest about it', /Looks, downloads, and clears only what you confirm\./.test(p.$('#foot').textContent), p.$('#foot').textContent);
summary('hq-v039-clear');
