// HQ: STAY SIGNED IN (Google). Sandbox only. Run: node tests/hq-v032-keep.test.mjs   (HQ_HTML= points at the page)
process.env.TZ = 'America/New_York';
import { check, summary, openPage, newWorld, GOOGLE_A, sleep } from './lib.mjs';
const until = async (f) => { for (let i = 0; i < 400 && !f(); i++) await sleep(10); await sleep(30); };
const popups = (b) => { const o = b.F.signInWithPopup; b.pops = 0; b.F.signInWithPopup = function (...a) { b.pops++; return o.apply(this, a); }; return b; };

const w = newWorld();
console.log('\n== first visit: nothing loads; one sign-in leaves the mark');
const b1 = popups(w.browser({ google: GOOGLE_A })); const p = openPage(b1, {});
check('no cloud code before a click', p.log.imports.length === 0 && !!p.$('#btnGoogle'));
await p.click('#btnGoogle');
check('signed in with Google', p.state().auth.kind === 'google');
check('the mark was written once, nothing else stored by the sign-in', p.log.storage.filter((x) => x[1] === 'pp-hq-keep').length === 1 && p.log.storage.find((x) => x[1] === 'pp-hq-keep')[0] === 'set', JSON.stringify(p.log.storage));

console.log('\n== return visit: login and mark are both there');
const b2 = popups(w.browser({ google: GOOGLE_A })); await b2.F.signInWithPopup(); b2.pops = 0;
const q = openPage(b2, { storage: { 'pp-hq-keep': '1' } });
await until(() => q.state().auth.kind === 'google' && !q.state().busy);
check('signed in with no click', q.state().auth.kind === 'google' && !q.$('#btnGoogle'));
check('no pop-up', b2.pops === 0);
check('the page shows the signed-in state (SIGN OUT in the menu)', !!q.$('#btnSignOutMenu'));
q.log.clicked = true; q.$('#btnSignOutMenu').click(); await until(() => q.state().auth.kind === 'none');
check('SIGN OUT clears the mark', q.log.storage.some((x) => x[0] === 'remove' && x[1] === 'pp-hq-keep'), JSON.stringify(q.log.storage));

console.log('\n== mark, but the login is gone');
const b3 = popups(w.browser({ google: GOOGLE_A }));
const r = openPage(b3, { storage: { 'pp-hq-keep': '1' } });
await until(() => r.log.imports.length >= 3 && !r.state().busy);
check('stays signed out, no pop-up, mark cleared', r.state().auth.kind === 'none' && b3.pops === 0 && r.log.storage.some((x) => x[0] === 'remove' && x[1] === 'pp-hq-keep'), JSON.stringify(r.log.storage));
process.exit(summary('hq-v032-keep') ? 0 : 1);
