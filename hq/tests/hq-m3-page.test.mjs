// HQ 0.5 milestone 3, the page: OFFSEASON, people, CHAMPIONS AND HISTORY, ABOUT. Run: node tests/hq-m3-page.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, sleep } from './lib.mjs';
const C = loadCloud(), P = C.PATH;
const waitFor = async (f, ms = 3000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(5); } return false; };
const week = async (p) => { await p.click('[data-view="week"]'); await waitFor(() => !p.$('#weekLoading')); await p.settle(); };
async function friend(w) { const b = w.browser(); await b.F.signInAnonymously(); const app = b.A.initializeApp({}, 'hq'); return { ad: C.makeSdkAdapter(b.X, b.X.getFirestore(app)), uid: b.currentUser().uid }; }

console.log('\n== the season ends on the phone; HQ shows the offseason result, people, history and about (through the page)');
const w = newWorld(); w.store.rules = 'hq09';
const mkb = w.browser({ google: GOOGLE_A }); await mkb.F.signInWithPopup(); const phone = C.makeSdkAdapter(mkb.X, mkb.X.getFirestore(mkb.A.initializeApp({}, 'hq')));
const plan = C.planCreate('THREE SEASONS', GOOGLE_A.uid, null, { layout: 2 }); await C.createLeague(phone, plan);   // the phone makes the league; HQ only looks
const phoneStep = async (fn) => { const m = (await phone.get(P.meta(plan.lg))).data; return fn({ uid: GOOGLE_A.uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt } }); };
const p = openPage(w.browser({ google: GOOGLE_A }));
await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
const cl = () => p.state().cl, lg = cl().lg;
check('the menu offers CHAMPIONS AND HISTORY and ABOUT THIS LEAGUE, and no CREATE', !!p.$('[data-view="champs"]') && !!p.$('[data-view="about"]') && !p.$('[data-view="create"]'));
await p.click('[data-view="champs"]');
check('before any season is finished the history says so', !!p.$('#noHistory'));
await week(p);
check('there is no OFFSEASON button in the middle of a season', !p.$('#btnOffseason'));
for (let k = 0; k < 16; k++) await phoneStep((o) => C.advanceWeek(phone, lg, o));
await p.click('[data-view="cloud"]'); await p.click('#btnRefresh'); await week(p);
check('after 16 advances on the phone the season is over: HQ shows the champion and says the OFFSEASON is run on the phone, with no button', !!p.$('#seasonOver') && /The season is over/.test(p.text()) && !p.$('#btnOffseason') && /on the phone/.test(p.text()) && cl().meta.ph === 'done');
const w0 = w.store.writes;
await phoneStep((o) => C.runOffseason(phone, lg, o));
await p.click('[data-view="cloud"]'); await p.click('#btnRefresh');
const md = w.store.docs.get('lgs/' + lg).data;
check('the phone\'s OFFSEASON (layout 2, nobody owns a team): season 2, week 0, phase reg, a history document', md.season === 2 && md.wk === 0 && md.ph === 'reg' && w.store.docs.has(P.hist(lg, 1)));
await week(p);
check('HQ is on week 1 of season 2', /WEEK 1 OF 14/.test(p.text()) && cl().L.ssn === 2);
await p.click('[data-view="champs"]');
check('CHAMPIONS shows season 1 with the champion and the runner-up, and the titles table', /CHAMPION/.test(p.text()) && p.$$('#main table tbody tr').length >= 9 && !p.$('#noHistory'));
check('exactly one team has the title in the titles table', p.$$('#main table')[1] && [...p.$$('#main table')[1].querySelectorAll('tbody tr')].filter((r) => r.cells[1].textContent === '1').length === 1);
await p.click('[data-view="about"]');
check('ABOUT THIS LEAGUE shows the code, what to do in the game (JOIN LEAGUE), that joining is open, and the honor system (0.6 text)', p.$('#aboutText').textContent.includes(cl().code) && /press JOIN LEAGUE/.test(p.text()) && /JOINING IS OPEN/.test(p.text()) && !/later version of the game/.test(p.text()) && /HONOR SYSTEM/.test(p.text()));

// the people
const f = await friend(w); await f.ad.set(P.slot(lg, 4), { uid: f.uid, g: null, nm: 'DANA', since: Date.now() });
await p.click('[data-view="cloud"]'); await p.click('#btnRefresh');
check('the slot table has EDIT and FREE THIS TEAM for a claimed team and TAKE THIS TEAM MYSELF for an open one', !!p.$('[data-edit="4"]') && !!p.$('[data-free="4"]') && !!p.$('[data-take="0"]'));
await p.click('[data-edit="4"]'); p.type('#seNm', 'DANA K'); p.type('#seG', 'Dana@Example.com'); await p.click('#btnSlotSave');
const sl = w.store.docs.get(P.slot(lg, 4)).data;
check('EDIT saves the name and the email (lower case) and keeps the owner', sl.nm === 'DANA K' && sl.g === 'dana@example.com' && sl.uid === f.uid && /DANA K/.test(p.text()));
await p.click('[data-edit="4"]'); p.type('#seG', 'oops'); await p.click('#btnSlotSave');
check('a wrong email is explained and nothing is written', /Google email/.test(p.text()) && w.store.docs.get(P.slot(lg, 4)).data.g === 'dana@example.com');
await p.click('[data-free="4"]');
check('FREE THIS TEAM asks first', !!p.$('[data-free-yes]') && w.store.docs.has(P.slot(lg, 4)));
await p.click('[data-free-yes]');
check('YES, FREE IT opens the team again', !w.store.docs.has(P.slot(lg, 4)) && !!p.$('[data-take="4"]'));
await p.click('[data-take="2"]');
check('TAKE THIS TEAM MYSELF claims an open team for the commissioner', w.store.docs.has(P.slot(lg, 2)) && w.store.docs.get(P.slot(lg, 2)).data.uid === cl().meta.commish);
p.type('#renameBox', 'RENAMED LEAGUE'); await p.click('#btnRename'); if (process.env.DBG) console.log(p.text().slice(0, 400));
{ const nm = w.store.docs.get('lgs/' + lg).data.nm, men = p.menuText(), lst = JSON.parse(p.w.localStorage.getItem('pphq.leagues.v1'))[0].nm; check('RENAME changes the league name everywhere (cloud, menu, local list)', nm === 'RENAMED LEAGUE' && /RENAMED LEAGUE/.test(men) && lst === 'RENAMED LEAGUE', nm + ' | ' + lst + ' | ' + men.slice(-80)); }
check('the joining panel offers CLOSE JOINING (a commissioner tool HQ keeps)', !!p.$('#btnJoining') && /CLOSE JOINING/.test(p.$('#btnJoining').textContent));

// a watcher
{
  const pw = openPage(w.browser()); pw.type('#codeInput', cl().code); await pw.click('#btnWatch');
  await pw.click('[data-view="cloud"]');
  check('a watcher sees no slot buttons, no rename, no joining tools', !pw.$('[data-edit]') && !pw.$('[data-take]') && !pw.$('#btnRename') && !pw.$('#joinPanel'));
  await pw.click('[data-view="champs"]');
  check('a watcher sees the champions', /CHAMPION/.test(pw.text()));
}
process.exit(summary('HQ 0.5 page') ? 0 : 1);
