// HQ 0.4 milestone 2, the page (jsdom + the fake Firestore): THE WEEK and AUDIT screens. Run: node tests/hq-m2-page.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';
const C = loadCloud(), P = C.PATH;
const waitFor = async (f, ms = 3000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (f()) return true; await sleep(5); } return false; };
async function friend(w) { const b = w.browser(); await b.F.signInAnonymously(); const app = b.A.initializeApp({}, 'hq'); return { ad: C.makeSdkAdapter(b.X, b.X.getFirestore(app)), uid: b.currentUser().uid }; }
async function claim(w, lg, t, nm) { const f = await friend(w); await f.ad.set(P.slot(lg, t), { uid: f.uid, g: null, nm, since: Date.now() }); return f; }
const sub = (f, a, b, pa, pb, gi, t) => ({ a, b, pa, pb, uid: f.uid, t: t || Date.now(), gi });
const week = async (p) => { await p.click('[data-view="week"]'); await waitFor(() => !p.$('#weekLoading')); await p.settle(); };
async function phoneAdvance(w, lg, mode) { const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq'))); const m = (await ad.get(P.meta(lg))).data; return C.advanceWeek(ad, lg, { uid: GOOGLE_A.uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, mode: mode || 'sim' }); }
const rows = (p) => p.$$('#main table.tbl tbody tr');

console.log('\n== THE WEEK and AUDIT screens');
const w = newWorld(); w.store.rules = 'hq09'; const p = openPage(w.browser({ google: GOOGLE_A }));
check('before sign-in the menu has no THE WEEK or AUDIT', !p.$('[data-view="week"]') && !p.$('[data-view="audit"]'));
// HQ 0.7: the page creates layout-2 leagues; this suite tests the OLD layout (one document per team), so the league is made in layout 1 by the cloud code
// (as a phone of the old kind would) and opened from MY LEAGUES. The layout-2 page is covered by hq-v07-cloud.test.mjs and hq-v07-page.test.mjs.
{ const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const mk = C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq'))); await C.createLeague(mk, C.planCreate('WEEKLY', b.currentUser().uid, null, { layout: 1 })); }
await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
const cl = () => p.state().cl, lg = cl().lg, L0 = cl().L, pr = L0.sch[0];
check('the menu now offers THE WEEK and AUDIT', !!p.$('[data-view="week"]') && !!p.$('[data-view="audit"]'));
const [h1, h2] = [pr[0][0], pr[0][1]], h3 = pr[1][0];            // game 1: person v person; game 2: person v engine
const f1 = await claim(w, lg, h1, 'ANN'), f2 = await claim(w, lg, h2, 'BOB'), f3 = await claim(w, lg, h3, 'CY');
await week(p);
check('the week screen shows 4 games and says which week it is', rows(p).length === 4 && /WEEK 1 OF 14/.test(p.text()));
check('teams with a person are tagged with the person\'s name', /PERSON: ANN/.test(p.text()) && /PERSON: BOB/.test(p.text()) && /PERSON: CY/.test(p.text()));
check('nothing is played yet: the games with a person are NOT PLAYED; HQ 0.13 is look only: no ADVANCE, WAIT, SIM or OFFSEASON button, and the line about the phone', /NOT PLAYED/.test(p.text()) && !p.$('#btnAdvanceSim') && !p.$('#btnWait') && !p.$('#btnAdvance') && !p.$('[data-sim]') && !p.$('#btnOffseason') && !!p.$('#phoneNote') && /Create and run leagues in the game on your phone/.test(p.text()));
check('the screen lists who has not played (pendingGames)', p.$$('#pendingList li').length === 2 && /ANN and BOB/.test(p.$('#pendingList').textContent));

// a conflict between the two people of game 1
await f1.ad.set(P.sub(lg, 1, 0, h1), sub(f1, h1, h2, 21, 14, 0, 1000)); await f2.ad.set(P.sub(lg, 1, 0, h2), sub(f2, h2, h1, 20, 28, 0, 2000));
await f3.ad.set(P.sub(lg, 1, 0, h3), sub(f3, h3, pr[1][1], 17, 10, 1, 3000));
await p.click('#btnWeekRefresh'); await waitFor(() => !p.$('#weekLoading')); await p.settle();
check('two different scores show BOTH submissions and the CONFLICT tag, earlier one marked', /CONFLICT/.test(p.text()) && p.$$('.subline').length >= 3 && /EARLIER/.test(p.text()));
check('the conflict is explained, with the reason (the phone cannot advance until it is resolved)', !!p.$('#advBlock') && /different scores/.test(p.$('#advBlock').textContent));
check('an older (layout 1) league offers VOID but not USE THIS ONE, and says so', !p.$('[data-use]') && /VOID one of the results/.test(p.$('#advBlock').textContent));
await p.click('[data-void="' + h2 + '"]'); await p.click('[data-void-yes]'); await waitFor(() => !p.$('#weekLoading')); await p.settle();
check('VOID of the later score resolves the conflict: game 1 is PLAYED with the first score and the block is gone', /PLAYED/.test(p.text()) && !/CONFLICT/.test(p.text()) && !p.$('#advBlock') && !w.store.docs.has(P.sub(lg, 1, 0, h2)));

// VOID needs a confirm
await p.click('[data-void="' + h3 + '"]');
check('VOID asks first (YES, VOID IT / KEEP) and deletes nothing yet', !!p.$('[data-void-yes]') && w.store.docs.has(P.sub(lg, 1, 0, h3)));
await p.click('.subline .btn:not(.danger):not([data-void]):not([data-use])');
check('KEEP cancels the void', !p.$('[data-void-yes]') && w.store.docs.has(P.sub(lg, 1, 0, h3)));
await p.click('[data-void="' + h3 + '"]'); await p.click('[data-void-yes]'); await waitFor(() => !p.$('#weekLoading')); await p.settle();
check('YES, VOID IT deletes the sub document and the game is NOT PLAYED again', !w.store.docs.has(P.sub(lg, 1, 0, h3)) && /NOT PLAYED/.test(p.text()));

// the commissioner's phone advances the week (the cloud layer, as the phone does): the chosen score counts, week 1 is in
{
  const r = await phoneAdvance(w, lg, 'sim');
  await p.click('[data-view="cloud"]'); await p.click('#btnRefresh'); await week(p);
  const md = w.store.docs.get('lgs/' + lg).data;
  check('the phone advanced: week 1 done, a week document exists, and the chosen score of game 1 is the one that counted', md.wk === 1 && w.store.docs.has(P.week(lg, 1, 0)) && r.kind !== 'held');
  check('the page is on week 2 and shows it, still without any ADVANCE button', /WEEK 2 OF 14/.test(p.text()) && !p.$('#btnAdvance') && cl().meta.wk === 1);
}

// AUDIT
await p.click('[data-view="audit"]');
check('AUDIT lists 8 teams and says no change is flagged yet', p.$$('[data-audit]').length === 8 && /NO CHANGES/.test(p.text()) && /RATING CHANGES NO LINE EXPLAINS/.test(p.text()));
{
  const d = w.store.docs.get(P.team(lg, h1)).data, q = d.ro[2], key = C.STD_RULES.ratingKeys[q.ps][0];
  const ro = d.ro.map((x, i) => i === 2 ? Object.assign({}, x, { rt: Object.assign({}, x.rt, { [key]: x.rt[key] + 0.5 }) }) : x);
  await f1.ad.update(P.team(lg, h1), { ro });
  await p.click('#btnRefresh').catch(() => {}); await p.click('[data-view="cloud"]'); await p.click('#btnRefresh'); await p.click('[data-view="audit"]');
  check('a rating change with no up line is shown as NOT EXPLAINED on that team', /NOT EXPLAINED/.test(p.$('[data-audit="' + h1 + '"]').textContent) && /1 TO CHECK/.test(p.$('[data-audit="' + h1 + '"]').textContent), p.$('[data-audit="' + h1 + '"]').textContent.slice(0, 200));
  await f1.ad.update(P.team(lg, h1), { up: [{ s: 1, w: 1, id: q.id, k: key, from: q.rt[key], to: q.rt[key] + 0.5 }] });
  await p.click('[data-view="cloud"]'); await p.click('#btnRefresh'); await p.click('[data-view="audit"]');
  check('after a matching up line the change is EXPLAINED', /ALL EXPLAINED/.test(p.$('[data-audit="' + h1 + '"]').textContent) && !/NOT EXPLAINED/.test(p.$('[data-audit="' + h1 + '"]').textContent));
}

// a watcher: sees the week, no buttons
{
  const pw = openPage(w.browser()); pw.type('#codeInput', cl().code); await pw.click('#btnWatch'); await week(pw);
  check('a watcher sees THE WEEK read only (no ADVANCE, WAIT, SIM, VOID, USE THIS ONE)', rows(pw).length === 4 && !pw.$('[data-use]') && !pw.$('#btnAdvance') && !pw.$('#btnAdvanceSim') && !pw.$('#btnWait') && !pw.$('[data-sim]') && !pw.$('[data-void]'), pw.text().slice(0, 150));
}
process.exit(summary('HQ 0.4 page') ? 0 : 1);
