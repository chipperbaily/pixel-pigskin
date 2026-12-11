// Admin 0.31: STAY SIGNED IN. Sandbox only. Run: node tests/hq-v031-keep.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, GOOGLE_A, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';
const html = fs.readFileSync(process.env.ADMIN_HTML, 'utf8');
const ADMIN = { ...GOOGLE_A, email: 'micahbennett@gmail.com', displayName: 'Micah' };
const URL_ = 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html';
const open = (w, opts, storage) => openPage(w.sdk(opts), { html, url: URL_, storage });
const until = async (p, f) => { for (let i = 0; i < 300 && !f(); i++) await sleep(10); };

const w = makeWorld(ADMIN.uid);
console.log('\n== first visit: nothing loads, then one sign-in leaves the mark');
const p = open(w, { google: ADMIN }, {});
check('never signed in: no cloud code, sign-in box shows', p.log.imports.length === 0 && !!p.$('#btnAdminGoogle'));
p.log.clicked = true; p.$('#btnAdminGoogle').click(); await until(p, () => p.$('#btnSignOut'));
check('signed in', !!p.$('#btnSignOut') && /micahbennett@gmail\.com/.test(p.$('#whoBox').textContent));
check('the mark was written once, and nothing else', p.log.storage.length === 1 && p.log.storage[0][0] === 'set' && p.log.storage[0][1] === 'pp-admin-keep', JSON.stringify(p.log.storage));

console.log('\n== return visit: the browser holds the login and the mark');
const q = open(w, { google: ADMIN, restored: true }, { 'pp-admin-keep': '1' });
await until(q, () => q.$('#btnSignOut'));
check('signed in with no click and no pop-up', !!q.$('#btnSignOut') && !q.$('#adminSignIn') && /micahbennett@gmail\.com/.test(q.$('#whoBox').textContent));
await until(q, () => /^Pixel Pigskin ADMIN/.test(q.footer()) && !q.state().busy && q.state().rp.status !== 'loading');
check('REPORTS loads as after a fresh sign-in: same reads, nothing extra', q.footer() === p.footer(), q.footer() + ' vs ' + p.footer());
check('no storage write on the restore', q.log.storage.length === 0, JSON.stringify(q.log.storage));
q.log.clicked = true; q.$('#btnSignOut').click(); await until(q, () => q.$('#btnAdminGoogle'));
check('SIGN OUT clears the mark', q.log.storage.some((x) => x[0] === 'remove' && x[1] === 'pp-admin-keep'), JSON.stringify(q.log.storage));

console.log('\n== mark but the login is gone (cleared browser data)');
const r = open(w, { google: ADMIN }, { 'pp-admin-keep': '1' });
await until(r, () => r.log.imports.length >= 3 && !r.state().busy);
check('falls back to the sign-in box and clears the mark', !!r.$('#btnAdminGoogle') && r.log.storage.some((x) => x[0] === 'remove'), JSON.stringify(r.log.storage));

process.exit(summary('hq-v031-keep') ? 0 : 1);
