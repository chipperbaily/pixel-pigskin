// HQ 0.13 PARITY P1, THE PROOF: Standard leagues made by the REAL phone (v2.52, real Chrome, tests/gen-phone-fixtures.mjs) with everything on
// (NFL / COLLEGE / 8 teams; personalities, injuries NORMAL with players out, renamed teams and conferences, custom wardrobes with sleeves and an own uniform,
// a custom playbook, credits spent, a season ended so YOUR PLAYERS exists) go through lg-cloud 1.1 into the (fake) Firestore and back: field for field equal
// (the device-only fields excepted), and HQ's pages show each item. Run: node tests/hq-v013-parity.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, GOOGLE_B, here } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const fx = JSON.parse(fs.readFileSync(path.join(here, 'fixtures', 'phone-parity.json'), 'utf8'));
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const sortKeys = (x) => Array.isArray(x) ? x.map(sortKeys) : (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])])) : x);
const jj = (x) => JSON.stringify(sortKeys(x));
function firstDiff(a, b, pth = '') {
  if (!pth && a && b && typeof a === 'object' && a.pl === undefined && b.pl !== undefined) { b = Object.assign({}, b); delete b.pl; }   // HQ 0.17: a league the phone made before the Top 25 has no pl; the replay works one out
  if (jj(a) === jj(b)) return null;
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const d = firstDiff(a[k], b[k], pth + '/' + k); if (d) return d; }
  }
  return pth + ': ' + String(jj(a)).slice(0, 60) + ' vs ' + String(jj(b)).slice(0, 60);
}
// the fields the phone keeps on this device only (not in a league record): the league record L is compared whole, so nothing is excepted there;
// S.credits (credits left) and S.name/S.week/... are the game's own counters and are not part of L.
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

for (const F of fx.leagues) {
  console.log('\n== ' + F.name + ' (' + F.L0.teams.length + ' teams, phone ' + fx.phone + ')');
  const w = newWorld(); w.store.rules = 'hq09';
  const cb = w.browser({ google: GOOGLE_A }); await cb.F.signInWithPopup(); const cad = mkAd(cb), uid = GOOGLE_A.uid;
  const me = F.me, L0 = F.L0, now0 = Date.now() - 60000;
  const plan = C.planOf(L0, uid, 'x'.repeat(20).replace(/x/g, 'a'), now0, 2); plan.code = null;
  const code = await C.createLeague(cad, plan); const lg = plan.lg;
  const mb0 = JSON.stringify(plan.meta).length;
  check(F.name + ': the league document is made from the phone\'s league and stays under 900 KB (' + Math.round(mb0 / 1024) + ' KB)', !!w.store.docs.get(P.meta(lg)) && mb0 < 900000);
  // the owner of the human team takes his team and writes everything the phone knows about it
  const fb = w.browser({ google: GOOGLE_B }); await fb.F.signInWithPopup(); const fad = mkAd(fb);
  await C.takeSlot(fad, lg, me, GOOGLE_B.uid, 'CHIPPER');
  const T0 = L0.teams[me], enc = C.lookOf(T0);
  const upd0 = { ro: T0.ro.map(C.encPlayer), cr: T0.cr, up: [], pb: C.encPlaybook(F.extras0.plays, F.extras0.libv), stx: F.extras0.stx };
  if (enc.lo) upd0.lo = enc.lo;
  await fad.update(P.team(lg, me), upd0);
  check(F.name + ': the owner\'s phone wrote his roster (credits spent), wardrobe, playbook and options into HIS team document, and the rules took it', !!w.store.docs.get(P.team(lg, me)).data.pb && !!w.store.docs.get(P.team(lg, me)).data.stx);
  async function readBack() {
    const m = (await cad.get(P.meta(lg))).data, parts = await C.readParts(cad, lg, m);
    return { m, parts, L: C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist) };
  }
  let r = await readBack();
  check(F.name + ': WEEK 0: the league read from the cloud equals the phone\'s league, field for field' + (firstDiff(L0, r.L) ? ' [' + firstDiff(L0, r.L) + ']' : ''), !firstDiff(L0, r.L));
  const x0 = C.humanExtras(r.parts.teamDocs[me]);
  check(F.name + ': his playbook, options and wardrobe come back as the phone had them', jj(x0.plays) === jj(F.extras0.plays) && x0.libv === F.extras0.libv && jj(x0.stx) === jj(F.extras0.stx) && jj(r.L.teams[me].lo) === jj(T0.lo));
  check(F.name + ': every team\'s personality and every wardrobe with sleeves is there (' + r.L.teams.filter((t) => t.sty).length + ' personalities, ' + r.L.teams.filter((t) => t.lo).length + ' wardrobes)', r.L.teams.every((t, i) => jj(t.sty) === jj(L0.teams[i].sty) && jj(t.lo) === jj(L0.teams[i].lo)) && r.L.teams.some((t) => t.sty) && r.L.teams[me].lo.wd.jersey.some((j) => j.sleeve) && r.L.teams[me].lo.wd.jersey.some((j) => j.o));
  check(F.name + ': renamed teams, conferences and divisions and the injury setting are there', r.L.teams.every((t, i) => t.nm === L0.teams[i].nm) && jj(r.L.cx) === jj(L0.cx) && jj(r.L.shape) === jj(L0.shape) && r.L.inj === 'NORMAL');
  // a week at a time (the games as the phone played them), then the checkpoint A: players are out
  const byWk = {}; F.res.forEach((g) => { (byWk[g.wk] = byWk[g.wk] || []).push(g); });
  let meta = r.m, season = 1;
  async function commitWeeks(untilWk, L, noHurt) {
    for (const k of Object.keys(byWk).map(Number).sort((a, b) => a - b)) {
      if (k >= untilWk && k < 100) continue; if (k >= 100 && !(L.wk >= L.sch.length)) continue;
      if (w.store.docs.has(P.week(lg, season, k))) continue;
      await cad.set(P.week(lg, season, k), C.weekDocOf(byWk[k], uid, Date.now()));
    }
    const cur = (await cad.get(P.meta(lg))).data;
    const nm = Object.assign({}, cur, { wk: L.wk, ph: L.ph, updatedAt: Math.max(Date.now(), cur.updatedAt + 1) });
    if (L.inj && !noHurt) nm.hurt = C.hurtOf(L); else delete nm.hurt;
    if (L.pl) nm.pl = JSON.parse(JSON.stringify(L.pl));   // HQ 0.17: the phone saves the Top 25 with the league document
    await cad.set(P.meta(lg), nm);
  }
  const A = F.cps.A.L;
  await commitWeeks(A.wk, A);
  r = await readBack();
  const hurtN = r.L.teams.reduce((a, t) => a + t.ro.filter((q) => q.ou > 0).length, 0), hurtA = A.teams.reduce((a, t) => a + t.ro.filter((q) => q.ou > 0).length, 0);
  check(F.name + ': AFTER 6 WEEKS (players out: ' + hurtA + '): the league read from the cloud equals the phone\'s, field for field, injuries included' + (firstDiff(A, r.L) ? ' [' + firstDiff(A, r.L) + ']' : ''), hurtA > 0 && hurtN === hurtA && !firstDiff(A, r.L));
  { // the replay alone (no stored hurt list) gives the same injuries: the engine's injury step is deterministic
    const m2 = Object.assign({}, r.m); delete m2.hurt; const L2 = C.buildLeague(m2, r.parts.teamDocs, r.parts.weeks, r.parts.hist);
    check(F.name + ': the replay alone (without the stored list of who is out) gives the same league, so the stored list is only a safety net' + (firstDiff(A, L2) ? ' [' + firstDiff(A, L2) + ']' : ''), !firstDiff(A, L2));
  }
  // the season ends (playoffs included)
  const E = F.cps.END.L;
  await commitWeeks(E.sch.length, Object.assign({}, E, { wk: E.sch.length, ph: 'reg' }), true);       // the regular season as the phone played it (my games by hand) ...
  for (let g = 0; g < 9; g++) {                                                                 // ... then the commissioner's advance plays the playoff rounds (the engine's own streams, as the phone's SIM did)
    const m = (await cad.get(P.meta(lg))).data; if (m.ph === 'done') break;
    await C.advanceWeek(cad, lg, { uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, mode: 'sim' });
  }
  r = await readBack();
  check(F.name + ': SEASON OVER (champion decided): equals the phone\'s league' + (firstDiff(E, r.L) ? ' [' + firstDiff(E, r.L) + ']' : ''), !firstDiff(E, r.L) && r.L.po && r.L.po.ch != null);
  // YOUR PLAYERS: the same arithmetic as the phone's (the phone's own before/after of the offseason)
  const POST = F.cps.POST, yp = C.yourSet(C.snapOf(F.pre), POST.L.teams[me], POST.season === 2 ? 1 : POST.season - 1);
  check(F.name + ': YOUR PLAYERS computed by lg-cloud equals what the phone computed (better, worse, retired, rookies, previous overalls)' + (firstDiff(POST.yp, yp.yp) ? ' [' + firstDiff(POST.yp, yp.yp) + ']' : ''), !firstDiff(POST.yp, yp.yp) && !firstDiff(POST.pv, yp.pv));
  // the commissioner's phone commits the offseason (the league document, the human team's document with yp and pv, the history document)
  {
    const cur = (await cad.get(P.meta(lg))).data, PL = POST.L, ts = {};
    PL.teams.forEach((t, i) => { if (i !== me) ts[String(i)] = C.encTeamLite(t); });
    const hist = PL.hist[0], old = w.store.docs.get(P.team(lg, me)).data;
    const humanDoc = Object.assign({}, old, C.encTeam(PL.teams[me], [], null, PL.rules), { yp: C.encYp(yp.yp), pv: yp.pv });
    delete humanDoc.up;
    await cad.set(P.hist(lg, 1), C.histDocOf(hist, Date.now()));
    await cad.set(P.team(lg, me), humanDoc);
    await cad.set(P.meta(lg), Object.assign({}, cur, { season: PL.ssn, wk: PL.wk, ph: PL.ph, ts: ts, rtd: PL.rtd.map((x) => x[0] + ':' + x[1]), hurt: {}, updatedAt: Math.max(Date.now(), cur.updatedAt + 1) }));
  }
  r = await readBack();
  check(F.name + ': AFTER THE OFFSEASON (season 2): the league read from the cloud equals the phone\'s, field for field' + (firstDiff(POST.L, r.L) ? ' [' + firstDiff(POST.L, r.L) + ']' : ''), !firstDiff(POST.L, r.L));
  const x1 = C.humanExtras(r.parts.teamDocs[me]);
  check(F.name + ': his YOUR PLAYERS and the previous overalls come back from his team document, row for row', jj(x1.yp) === jj(POST.yp) && jj(x1.pv) === jj(POST.pv) && x1.plays.length === 3);
  const mb1 = JSON.stringify((await cad.get(P.meta(lg))).data).length;
  check(F.name + ': the league document after a season is ' + Math.round(mb1 / 1024) + ' KB (under 900 KB)', mb1 < 900000);
  F._world = { w, lg, code, me, POST, A };
}

// ---------- HQ's pages show each item (the 8-team league and the NFL league, opened as the commissioner and as a watcher) ----------
console.log('\n== HQ shows it all (pages)');
for (const F of fx.leagues.filter((x) => x.name !== 'COLLEGE LEAGUE')) {
  const { w, lg, me, POST } = F._world;
  const p = openPage(w.browser({ google: GOOGLE_A }));
  p.w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = typeof k === 'string' && /^(fillStyle|strokeStyle|lineWidth)$/.test(k) ? '' : function () {})), set: (t, k, v) => { t[k] = v; return true; } }); };
  await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
  const m = p.state().m;
  await p.click('[data-view="standings"]');
  check(F.name + ': STANDINGS lists the renamed teams, the renamed conference and the renamed division', m.teams.some((t) => /^REN /.test(t.name)) && /EAST STARS/.test(p.text()) && /UPPER/.test(p.text()), p.text().slice(0, 160));
  p.state().selTeam = me; await p.click('[data-view="team"]');
  const sc = F.cps.POST.L.teams[me];
  check(F.name + ': the team page shows the PERSONALITY line in the phone\'s scouting words', !!p.$('#persLine') && /PERSONALITY: /.test(p.$('#persLine').textContent) && p.$('#persLine').textContent.length > 20);
  check(F.name + ': YOUR PLAYERS: what the offseason did (better, worse, retired, rookies) is on his team page', !!p.$('#yourPlayers') && /BETTER/.test(p.$('#yourPlayers').textContent) && /ROOKIES/.test(p.$('#yourPlayers').textContent) && POST.yp.up.length > 0 && p.$('#yourPlayers').textContent.includes(POST.yp.up[0][1]));
  const uni = p.$$('#lookCard .pvrow').map((x) => x.textContent);
  check(F.name + ': UNIFORMS shows every piece, the sleeve and his own uniform (YOURS)', uni.length >= 3 && uni.some((x) => /THROWBACK/.test(x) && /YOURS/.test(x)) && /sleeve/i.test(uni.join(' ')), uni.map((x) => x.slice(0, 60)).join(' | '));
  await p.click('[data-view="playbook"]');
  check(F.name + ': the PLAYBOOK has THIS LEAGUE\'S PLAYBOOK with his custom plays', /THIS LEAGUE'S PLAYBOOK/.test(p.text()) && /MY DEEP ONE/.test(p.text()), p.text().slice(0, 100));
  check(F.name + ': no page error, no red message', p.errors.length === 0 && !p.$('.msg.err'), p.errors.join(' | ').slice(0, 200));
  check(F.name + ': the commissioner tools stay (CODE AND ADMIN) and there is no CREATE, ADVANCE or OFFSEASON', !!p.$('[data-view="cloud"]') && !!p.$('[data-view="week"]') && !p.$('[data-view="create"]') && !p.$('#btnAdvance') && !p.$('#btnOffseason'));
}
{ // injuries on a mid-season state, as the page shows them
  const F = fx.leagues[2], A = F.cps.A.L, me = F.me;
  const w = newWorld(); w.store.rules = 'hq09';
  const cb = w.browser({ google: GOOGLE_A }); await cb.F.signInWithPopup(); const cad = mkAd(cb);
  const plan = C.planOf(F.L0, GOOGLE_A.uid, 'b'.repeat(20), Date.now() - 60000, 2); await C.createLeague(cad, plan); const lg = plan.lg;
  const byWk = {}; F.res.forEach((g) => { (byWk[g.wk] = byWk[g.wk] || []).push(g); });
  for (let k = 0; k < A.wk; k++) await cad.set(P.week(lg, 1, k), C.weekDocOf(byWk[k], GOOGLE_A.uid, Date.now()));
  const cur = (await cad.get(P.meta(lg))).data; await cad.set(P.meta(lg), Object.assign({}, cur, { wk: A.wk, ph: A.ph, hurt: C.hurtOf(A), updatedAt: cur.updatedAt + 1 }));
  const p = openPage(w.browser({ google: GOOGLE_A })); p.w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => (k in t ? t[k] : (t[k] = function () {})), set: (t, k, v) => { t[k] = v; return true; } }); };
  await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
  const hurtTeam = A.teams.findIndex((t) => t.ro.some((q) => q.ou > 0)), q = A.teams[hurtTeam].ro.find((x) => x.ou > 0);
  p.state().selTeam = hurtTeam; await p.click('[data-view="team"]');
  check('INJURIES: a hurt player shows OUT n WEEKS on the team page (' + q.nm + ', ' + q.ou + ')', new RegExp('OUT ' + q.ou + (q.ou === 1 ? ' WEEK' : ' WEEKS')).test(p.text()));
  await p.click('[data-view="league"]');
  check('INJURIES: the LEAGUE page shows the setting (NORMAL)', /Injuries/.test(p.text()) && /NORMAL/.test(p.text()));
}
{ // look only: THE WEEK keeps VOID and USE THIS ONE (and the phone's advance honors the choice); nothing else changes the league
  console.log('\n== HQ is look only: THE WEEK (layout 2): USE THIS ONE and VOID are kept, ADVANCE and OFFSEASON are gone');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const w = newWorld(); w.store.rules = 'hq09';
  const cb = w.browser({ google: GOOGLE_A }); await cb.F.signInWithPopup(); const cad = mkAd(cb);
  const plan = C.planCreate('LOOK ONLY', GOOGLE_A.uid, null, { layout: 2 }); await C.createLeague(cad, plan); const lg = plan.lg;
  const pr = (await (async () => { const m = (await cad.get(P.meta(lg))).data, parts = await C.readParts(cad, lg, m); return C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist).sch[0]; })());
  const [h1, h2] = pr[0];
  const mkF = async (t, nm, g) => { const b = w.browser(); await b.F.signInAnonymously(); const ad = mkAd(b); await C.takeSlot(ad, lg, t, b.currentUser().uid, nm); return { ad, uid: b.currentUser().uid }; };
  const f1 = await mkF(h1, 'ANN'), f2 = await mkF(h2, 'BOB');
  await f1.ad.set(P.sub(lg, 1, 0, h1), { a: h1, b: h2, pa: 21, pb: 14, uid: f1.uid, t: Date.now() - 2000, gi: 0 });
  await f2.ad.set(P.sub(lg, 1, 0, h2), { a: h2, b: h1, pa: 20, pb: 28, uid: f2.uid, t: Date.now() - 1000, gi: 0 });
  const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
  await p.click('[data-view="week"]'); await sleep(50); await p.settle();
  check('THE WEEK: a conflict shows both scores and USE THIS ONE / VOID; no ADVANCE, WAIT, SIM, OFFSEASON, and the line about the phone', /CONFLICT/.test(p.text()) && !!p.$('[data-use]') && !!p.$('[data-void]') && !p.$('#btnAdvance') && !p.$('#btnAdvanceSim') && !p.$('#btnWait') && !p.$('[data-sim]') && !p.$('#btnOffseason') && /Create and run leagues in the game on your phone/.test(p.text()));
  await p.click('[data-use="0:' + h1 + '"]'); await sleep(50); await p.settle();
  const md = w.store.docs.get(P.meta(lg)).data;
  check('USE THIS ONE is saved in the league document (picks) and the game shows PLAYED (CHOSEN)', Object.values(md.picks || {}).join() === String(h1) && /PLAYED \(CHOSEN\)/.test(p.text()));
  const m1 = (await cad.get(P.meta(lg))).data, r1 = await C.advanceWeek(cad, lg, { uid: GOOGLE_A.uid, expect: { season: m1.season, wk: m1.wk, ph: m1.ph, updatedAt: m1.updatedAt }, mode: 'sim' });
  const wd = w.store.docs.get(P.week(lg, 1, 0)).data, g0 = wd.games.find((g) => g.a === h1);
  check('the phone\'s advance counts the chosen score (' + g0.pa + ' - ' + g0.pb + ' for the team that was chosen)', g0.pa === 21 && g0.pb === 14 && g0.src !== 'sim');
  // the four commissioner tools of CODE AND ADMIN are still there
  await p.click('[data-view="cloud"]');
  check('the four commissioner tools remain: reassign (EDIT / FREE / TAKE), void (THE WEEK), pick a score (THE WEEK), close joining', !!p.$('[data-edit]') && !!p.$('[data-free]') && !!p.$('#btnJoining') && !!p.$('#btnRename'));
  check('no CREATE A LEAGUE button and no OFFSEASON, ADVANCE or MARK SIM anywhere', !p.$('#btnCreateGo') && !p.$('#btnOffseason') && !p.$('#btnAdvance') && !p.$('[data-sim]'));
}
process.exit(summary('HQ 0.13 round trip (phone v2.52 leagues, lg-cloud 1.1)') ? 0 : 1);
