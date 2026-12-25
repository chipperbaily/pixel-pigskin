// ADMIN 0.40: the signed-out card. Says what the page does (reads, deletes only what you confirm), does not show the admin address, and each tab says what it shows after sign-in. LIBRARY needs no sign-in.
// Sandbox only. Run: node tests/hq-v040-signin.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const html = fs.readFileSync(ADMIN, 'utf8');
const w = makeWorld('uidAdminAAAA1');
const p = openPage(w.sdk({ google: { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com' }, restored: false }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: {} });
for (let i = 0; i < 100 && !p.$('#adminSignIn'); i++) await sleep(10);
const card = () => ((p.$('#adminSignIn') || {}).textContent || '');
const WHAT = { reports: 'REPORTS:', recs: 'RECORDINGS:', balance: 'BALANCE:', ranked: 'RANKED:', leagues: 'LEAGUES AND LOGINS:', health: 'HEALTH:' };
check('signed out: the sign-in card shows', !!p.$('#adminSignIn') && !!p.$('#btnAdminGoogle'));
check('it says what the page does now', /Reads reports and stats\. Deletes only items you have downloaded, after you confirm\./.test(card()), card());
check('no "look only" and no "never changes, deletes" anywhere on the signed-out page', !/look only|never changes|only reads/i.test(p.text()), p.text().slice(0, 300));
check('the admin address is not on the page (card, header, text)', !/micahbennett|gmail\.com/i.test(p.text()) && !/micahbennett/.test(p.$('#main').innerHTML), '');
const seen = new Set();
for (const [tab, label] of Object.entries(WHAT)) {
  await p.click('[data-sec="' + tab + '"]', false); await sleep(30);
  seen.add((p.$('#signInWhat') || {}).textContent);
  check('tab ' + tab + ': one line says what it shows after sign-in', !!p.$('#adminSignIn') && !!p.$('#signInWhat') && p.$('#signInWhat').textContent.indexOf('AFTER YOU SIGN IN, THIS TAB SHOWS ' + label) === 0, (p.$('#signInWhat') || {}).textContent);
}
check('the six lines are different from each other', seen.size === 6, String(seen.size));
await p.click('[data-sec="library"]', false); await sleep(40);
check('LIBRARY works without signing in: no sign-in card, no "after you sign in" line', !p.$('#adminSignIn') && !p.$('#signInWhat'));
check('nothing was read or written signed out', w.reads === 0 && w.writes === 0 && !(w.deletes || []).length);
// 0.41: a Google account that is not the owner's sees the notes without the admin address
{
  const w2 = makeWorld('uidSomeoneElse'); w2.put('adminReports/r1', { txt: 'x', t: Date.now(), v: '4.1', by: 'ph', from: 'a@b.c' });
  const q = openPage(w2.sdk({ google: { uid: 'uidSomeoneElse', email: 'someone@example.com' }, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  for (let i = 0; i < 200 && !q.$('[data-sec="reports"]'); i++) await sleep(10); await sleep(60);
  for (const [tab, id] of [['reports', '#repNotAdmin'], ['recs', '#recNotAdmin']]) {
    await q.click('[data-sec="' + tab + '"]', false); await sleep(60);
    check('another account, ' + tab + ': the note says the owner account, shows the user\'s own address, never the admin address', !!q.$(id) && /owner account/.test(q.$(id).textContent) && /someone@example\.com/.test(q.$(id).textContent) && !/micahbennett/.test(q.$('#main').innerHTML), (q.$(id) || {}).textContent);
  }
}
summary('hq-v040-signin');
