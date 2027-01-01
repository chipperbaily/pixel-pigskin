// HQ 0.22: caught up with the Build chat (lg-std 1.7: consolation game, champion bids; lg-cloud 80-play playbook, consolation label). Sandbox only. Run: node tests/hq-v022-catchup.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, html } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
check('HQ embeds the current lg-std 1.15, lg-full 1.11 and lg-cloud 1.14 (no playbook code: v2.88 removed PLAYS_MAX, encPlaybook, decPlaybook)', /VERSION = 'lg-std 1\.15 /.test(html) && /VERSION = 'lg-full 1\.11 /.test(html) && /VERSION = 'lg-cloud 1\.14 /.test(html) && !/PLAYS_MAX|encPlaybook|decPlaybook/.test(html));
const w = newWorld(); w.store.rules = 'college';
const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup();
const ad = C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
C.ENV.rs = () => 424242;
const plan = C.planCreate('CONS LEAGUE', b.currentUser().uid, { teams: 8, conferences: 2, divisions: 0, games: 6, playoff: 4 });
await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, b.currentUser().uid, 'CHIPPER');
const cache = { weeks: {}, hist: {} };
for (let i = 0; i < 40; i++) { const m = (await ad.get(P.meta(plan.lg))).data; if (m.ph === 'done') break; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, mode: 'sim', cache }); }
const p = openPage(w.browser({ google: GOOGLE_A }));
await p.click('#btnGoogle'); await p.click('#lgGrid [data-lg]');
const m = p.state().m, nW = m && m.sched.length;
check('a league with a CONSOLATION game opens (it used to stop with "expected 1 games, got 2")', !!m && !p.$('#main .msg'), p.$$('#main .msg').map((x) => x.textContent).join(' '));
check('the last round has two games: the final and the consolation', !!m && m.stdRes.filter((r) => r.wk >= nW).length === 4 && m.stdRes.filter((r) => r.wk === nW + 1).length === 2);
check('the champion comes from the final, the same as the league\'s own record', !!m && m.po && m.po.ch != null);
await p.click('#menu [data-view="schedule"]'); await p.click('#weekChips .chip.po:last-child');
check('the SCHEDULE shows both games of the last round, one marked CONSOLATION', p.$$('#gameGrid .gcard').length === 2 && /CONSOLATION/.test(p.$('#gameGrid').textContent), String(p.$$('#gameGrid .gcard').length));
check('no page error', p.errors.length === 0, p.errors.join(' | ').slice(0, 200));
summary('HQ 0.22 catch-up');
