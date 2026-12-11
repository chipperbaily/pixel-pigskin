// HQ 0.4 milestone 2, the cloud layer (no page): the week, submissions, conflict, void, SIM marks, hold, advance, race, audit.
// Runs the cloud text of hq.html against the in-memory fake Firestore. Run: node tests/hq-m2-cloud.test.mjs
import { check, summary, loadCloud, newWorld, GOOGLE_A, GOOGLE_B } from './lib.mjs';
const C = loadCloud(); const STD = C.STD, P = C.PATH;
const J = JSON.stringify;
async function asGoogle(world, user = GOOGLE_A) { const b = world.browser({ google: user }); await b.F.signInWithPopup(); const app = b.A.initializeApp({}, 'hq'); const db = b.X.getFirestore(app); b.F.getAuth(app); return { b, ad: C.makeSdkAdapter(b.X, db), uid: b.currentUser().uid }; }
async function asAnon(world) { const b = world.browser(); await b.F.signInAnonymously(); const app = b.A.initializeApp({}, 'hq'); const db = b.X.getFirestore(app); return { b, ad: C.makeSdkAdapter(b.X, db), uid: b.currentUser().uid }; }
const lcg = (n) => { let s = (n >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };

// a league in the fake: commissioner, friends who own the given teams
async function setup(seed, humanOf) {
  const w = newWorld(); const cm = await asGoogle(w);
  C.ENV.rs = () => seed; const plan = C.planCreate('SCRIPT ' + seed, cm.uid); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  await C.createLeague(cm.ad, plan);
  const L0 = C.STD.makeLeague(seed, C.STD_RULES); L0.nm = 'SCRIPT ' + seed;
  const humans = humanOf(L0), friends = {};
  for (const t of humans) { const f = await asAnon(w); friends[t] = f; await f.ad.set(P.slot(plan.lg, t), { uid: f.uid, g: null, nm: 'FRIEND' + t, since: C.ENV.now() }); }
  return { w, cm, plan, lg: plan.lg, L: L0, humans, friends };
}
const sub = (f, a, b, pa, pb, gi, t) => ({ a, b, pa, pb, uid: f.uid, t: t || C.ENV.now(), gi });
async function cloudL(S, cache) { const m = (await S.cm.ad.get(P.meta(S.lg))).data; const parts = await C.readParts(S.cm.ad, S.lg, m, cache || { weeks: {}, hist: {} }); return { m, L: C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist) }; }
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });

// ------------------------------------------------------------------ A. a scripted season: 3 human slots, hand results, SIM marks, a conflict, a void, hold
console.log('\n== A. scripted season (8 teams, 3 human slots) against a local lg-std season');
{
  const seed = 424242;
  const S = await setup(seed, (L) => [L.sch[0][0][0], L.sch[0][0][1], L.sch[0][1][0]]);
  const [h1, h2, h3] = S.humans, ad = S.cm.ad, lg = S.lg, cache = { weeks: {}, hist: {} };
  const local = C.STD.makeLeague(seed, C.STD_RULES); local.nm = 'SCRIPT ' + seed;
  const rnd = lcg(seed);
  const score = () => [Math.floor(rnd() * 40) + 3, Math.floor(rnd() * 40) + 3];
  const same = async (what) => { const c = await cloudL(S); return check('cloud rebuild equals the local season: ' + what, J(c.L) === J(local)); };
  const get = async (p) => (await ad.get(p)).data;
  let m = await get(P.meta(lg));
  check('three slots are claimed', C.humansOf(S.cm && (await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ad.get(P.slot(lg, i))))).reduce((o, g, i) => { if (g.exists) o[i] = g.data; return o; }, {})).length === 3);

  // ---- week 0: game 0 is human v human
  const wkNo = 0;
  await S.friends[h1].ad.set(P.sub(lg, 1, wkNo, h1), sub(S.friends[h1], h1, h2, 21, 14, 0, 1000));
  await S.friends[h2].ad.set(P.sub(lg, 1, wkNo, h2), sub(S.friends[h2], h2, h1, 20, 28, 0, 2000));   // the other side's own view: h2 20, h1 28 -> a different score
  let L = (await cloudL(S)).L, plan = STD.nextGames(L);
  let subs = await C.readSubs(ad, lg, 1, wkNo, plan);
  let sit = C.weekSituation(L, plan, subs, S.humans, [], 1, wkNo, {});
  check('two different scores for one game are a CONFLICT and show both submissions', sit.games[0].status === 'conflict' && sit.games[0].valid.length === 2 && sit.conflicts.length === 1);
  check('the earlier submission is the first in the list (the default pick)', sit.games[0].valid[0].team === h1);
  check('game 1 (human v AI) has no result yet: missing', sit.games[1].status === 'missing' && sit.missing.join() === '1');
  const before = J([...S.w.store.docs.entries()]);
  let err = null; try { await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache }); } catch (e) { err = e; }
  check('advance is REFUSED while a conflict is not resolved, with a clear message', err && err.kind === 'bad' && /different scores/.test(err.message), err && err.message);
  check('a refused advance writes nothing', J([...S.w.store.docs.entries()]) === before);
  err = null; try { await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: { 0: h1 }, mode: 'advance', cache }); } catch (e) { err = e; }
  check('advance is refused while a game with a person in it is not played (no choice made yet)', err && err.kind === 'bad' && /not been played/.test(err.message), err && err.message);
  // WAIT: hold true
  const hr = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: { 0: h1 }, mode: 'hold', cache });
  m = await get(P.meta(lg));
  check('WAIT sets hold true and changes nothing else', hr.kind === 'held' && m.hold === true && m.wk === 0 && hr.missing.join() === '1' && !S.w.store.docs.has(P.week(lg, 1, 0)));
  // a friend plays the missing game, the commissioner takes the first submission of the conflict
  await S.friends[h3].ad.set(P.sub(lg, 1, wkNo, h3), sub(S.friends[h3], h3, L.sch[0][1][1], 17, 10, 1, 3000));
  const r0 = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: { 0: h1 }, mode: 'advance', cache });
  m = await get(P.meta(lg));
  const wd = await get(P.week(lg, 1, 0));
  check('ADVANCE wrote the week document and the new meta (hold false, ovr cleared, wk 1) in one commit', r0.kind === 'advanced' && m.wk === 1 && m.hold === false && m.ovr.length === 0 && wd.games.length === 4 && r0.writes === 2);
  check('the picked score and the friend\'s score are in the week as src sub; the others are sim', wd.games[0].src === 'sub' && wd.games[0].pa === 21 && wd.games[0].pb === 14 && wd.games[1].src === 'sub' && wd.games[2].src === 'sim' && wd.games[3].src === 'sim');
  console.log('     advance used ' + r0.reads + ' reads inside the transaction (1 meta + 8 chunks + 8 slots + 1 week + up to 8 subs) and 2 writes');
  local; { const hum = [{ a: h1, b: h2, pa: 21, pb: 14, src: 'sub' }, { a: h3, b: L.sch[0][1][1], pa: 17, pb: 10, src: 'sub' }]; STD.playWeekWith(local, hum, { humans: S.humans }); }
  await same('week 1 (conflict picked, hold, advance)');

  // ---- week 1: a friend submits, the commissioner VOIDS it, marks the game SIM and advances
  L = (await cloudL(S)).L; plan = STD.nextGames(L);
  const g1 = plan.pairs.findIndex((p) => p.includes(h1)), opp1 = plan.pairs[g1][0] === h1 ? plan.pairs[g1][1] : plan.pairs[g1][0];
  await S.friends[h1].ad.set(P.sub(lg, 1, 1, h1), sub(S.friends[h1], plan.pairs[g1][0], plan.pairs[g1][1], 30, 0, g1));
  subs = await C.readSubs(ad, lg, 1, 1, plan);
  check('a submission shows as PLAYED', C.weekSituation(L, plan, subs, S.humans, [], 1, 1, {}).games[g1].status === 'played');
  await C.voidSub(ad, lg, 1, 1, h1);
  check('VOID deletes the sub document', !S.w.store.docs.has(P.sub(lg, 1, 1, h1)));
  m = await get(P.meta(lg));
  m = await C.setSimMark(ad, lg, { uid: S.cm.uid, expect: expectOf(m), gi: g1, wkNo: 1, on: true });
  check('SIM mark writes meta.ovr "season-week-gameIndex"', J(m.ovr) === J(['1-1-' + g1]));
  subs = await C.readSubs(ad, lg, 1, 1, plan);
  sit = C.weekSituation(L, plan, subs, S.humans, m.ovr, 1, 1, {});
  check('a SIM-marked game is not "missing" any more', sit.games[g1].status === 'sim' && !sit.missing.includes(g1));
  // the other human games of this week: leave them to the engine too
  const others = sit.missing.length;
  const r1 = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache });
  check('ADVANCE AND SIM THE MISSING GAMES simulates every unplayed human game (src sim)', r1.kind === 'advanced' && r1.games.filter((x) => x.src === 'sim').length === 4 - (sit.hum.length), others + ' missing');
  STD.playWeekWith(local, sit.hum, { humans: S.humans });
  await same('week 2 (void + SIM mark + auto-sim of the missing)');

  // ---- week 2: a submission for a SIM-marked game is ignored (kept for audit)
  L = (await cloudL(S)).L; plan = STD.nextGames(L); m = await get(P.meta(lg));
  const g2 = plan.pairs.findIndex((p) => p.includes(h2));
  await S.friends[h2].ad.set(P.sub(lg, 1, 2, h2), sub(S.friends[h2], plan.pairs[g2][0], plan.pairs[g2][1], 44, 1, g2));
  m = await C.setSimMark(ad, lg, { uid: S.cm.uid, expect: expectOf(m), gi: g2, wkNo: 2, on: true });
  subs = await C.readSubs(ad, lg, 1, 2, plan); sit = C.weekSituation(L, plan, subs, S.humans, m.ovr, 1, 2, {});
  check('a player\'s result for a SIM-marked game is shown but not used', sit.games[g2].status === 'sim' && sit.games[g2].subs.length === 1 && sit.games[g2].use === null);
  m = await C.setSimMark(ad, lg, { uid: S.cm.uid, expect: expectOf(m), gi: g2, wkNo: 2, on: false });
  check('the SIM mark can be turned off again', m.ovr.length === 0);
  m = await C.setSimMark(ad, lg, { uid: S.cm.uid, expect: expectOf(m), gi: g2, wkNo: 2, on: true });
  const r2 = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache });
  STD.playWeekWith(local, sit.hum, { humans: S.humans });
  await same('week 3 (a result for a SIM-marked game is ignored)');
  check('the ignored result did not reach the week document', (await get(P.week(lg, 1, 2))).games.every((g) => !(g.pa === 44 && g.pb === 1)));

  // ---- the rest of the regular season and the playoffs: friends play by hand every game, with a few missing ones simmed
  let weeks = 3;
  for (;;) {
    const c = await cloudL(S); m = c.m; L = c.L; plan = STD.nextGames(L);
    if (plan.kind === 'done') break;
    const wk = C.planWeekNo(plan), hum = [];
    for (let gi = 0; gi < plan.pairs.length; gi++) {
      const [h, a] = plan.pairs[gi];
      const mine = S.humans.find((x) => x === h || x === a);
      if (mine == null) continue;
      if (rnd() < 0.15) continue;                                   // this friend does not play: the engine does
      let [pa, pb] = score(); if (plan.kind === 'po' && pa === pb) pb++;
      await S.friends[mine].ad.set(P.sub(lg, 1, wk, mine), sub(S.friends[mine], h, a, pa, pb, gi));
    }
    subs = await C.readSubs(ad, lg, 1, wk, plan); sit = C.weekSituation(L, plan, subs, S.humans, m.ovr, 1, wk, {});
    const r = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache });
    if (plan.kind === 'reg') STD.playWeekWith(local, sit.hum, { humans: S.humans }); else STD.playoffRoundWith(local, sit.hum, { humans: S.humans });
    weeks++;
    if (weeks % 5 === 0 || plan.kind === 'po') await same('after ' + (plan.kind === 'reg' ? 'week ' + (plan.week + 1) : 'playoff round ' + (plan.round + 1)));
  }
  await same('the finished season, champion known');
  const fin = (await cloudL(S)).L;
  check('the season reached ph done with a champion', fin.ph === 'done' && fin.po && fin.po.ch != null && weeks === 16, weeks + ' advances');
  const m2 = await get(P.meta(lg));
  check('meta says wk 16 and ph done', m2.wk === 16 && m2.ph === 'done');
  let e3 = null; try { await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m2), picks: {}, mode: 'sim', cache }); } catch (e) { e3 = e; }
  check('after the final, advance says the season is over', e3 && /OFFSEASON/.test(e3.message));
  // XP is not stored: every chunk is as it was at the start of the season
  const start = C.planCreate; const regen = C.STD.makeLeague(seed, C.STD_RULES);
  let same0 = true;
  for (let i = 0; i < 8; i++) { const d = await get(P.team(lg, i)); const e = C.encTeam(regen.teams[i], i === 0 ? C.rtdStrings(regen.rtd) : [], null, regen.rules); if (J(d) !== J(e)) same0 = false; }
  check('XP is not stored: all 8 team chunks are still exactly as created after the whole season', same0);
  check('the XP of the season is worked out from the results', STD.xpSoFar(fin).some((x) => x > 0));
  check('the stored week documents are only maps with a, b, pa, pb, src (no lists inside lists)', [...S.w.store.docs.keys()].filter((k) => /\/weeks\//.test(k)).every((k) => S.w.store.docs.get(k).data.games.every((g) => Object.keys(g).sort().join() === 'a,b,pa,pb,src')));
}

// ------------------------------------------------------------------ B. 20 seeds, a full season with playoffs, 3 human slots
console.log('\n== B. 20 seeds: cloud season equals a local lg-std season (byte compare)');
{
  let bad = [], games = 0;
  for (let seed = 1; seed <= 20; seed++) {
    const S = await setup(seed * 7919 + 13, (L) => [seed % 8, (seed + 3) % 8, (seed + 5) % 8]);
    const ad = S.cm.ad, lg = S.lg, cache = { weeks: {}, hist: {} }, rnd = lcg(seed);
    const local = C.STD.makeLeague(seed * 7919 + 13, C.STD_RULES); local.nm = 'SCRIPT ' + (seed * 7919 + 13);
    let ok = true;
    for (let k = 0; k < 20; k++) {
      const c = await cloudL(S, cache); const L = c.L, plan = STD.nextGames(L);
      if (plan.kind === 'done') break;
      const wk = C.planWeekNo(plan), hum = [];
      plan.pairs.forEach(([h, a], gi) => {
        const mine = S.humans.find((x) => x === h || x === a);
        if (mine == null) return; if (rnd() < 0.2) return;
        let pa = Math.floor(rnd() * 45), pb = Math.floor(rnd() * 45); if (plan.kind === 'po' && pa === pb) pb++;
        hum.push({ a: h, b: a, pa, pb, src: 'sub', gi, mine });
      });
      // two friends can own both teams of one game: then both may have submitted. Only the owner of the home team submits here.
      for (const x of hum) { const f = S.friends[x.mine]; await f.ad.set(P.sub(lg, 1, wk, x.mine), sub(f, x.a, x.b, x.pa, x.pb, x.gi)); }
      await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(c.m), picks: {}, mode: 'sim', cache });
      const hm = hum.map(({ a, b, pa, pb, src }) => ({ a, b, pa, pb, src }));
      // when the other human of the same game also had a result entered above, the first one entered wins: mimic with the cloud's rule (earlier t, then lower team)
      if (plan.kind === 'reg') STD.playWeekWith(local, hm.filter((x, i, arr) => arr.findIndex((y) => (y.a === x.a && y.b === x.b)) === i), { humans: S.humans }); else STD.playoffRoundWith(local, hm, { humans: S.humans });
      games += 4;
    }
    const f = (await cloudL(S)).L;
    if (J(f) !== J(local)) { ok = false; bad.push(seed); }
  }
  check('20 seeds x a full season incl. playoffs: the cloud league equals the local lg-std league byte for byte', bad.length === 0, bad.join());
  console.log('     ' + games + ' games played through the cloud layer');
}

// ------------------------------------------------------------------ C. the race: two tabs advance at the same moment
console.log('\n== C. race: two tabs, one week');
{
  const S = await setup(777, (L) => [0, 1]);
  const lg = S.lg, ad = S.cm.ad; const tab2 = await asGoogle(S.w);       // the same commissioner in a second tab
  check('the second tab is the same commissioner account', tab2.uid === S.cm.uid);
  const m = (await ad.get(P.meta(lg))).data, ex = expectOf(m);
  const R = await Promise.allSettled([C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: ex, picks: {}, mode: 'sim' }), C.advanceWeek(tab2.ad, lg, { uid: S.cm.uid, expect: ex, picks: {}, mode: 'sim' })]);
  const ok = R.filter((r) => r.status === 'fulfilled').length, no = R.filter((r) => r.status === 'rejected');
  const m2 = (await ad.get(P.meta(lg))).data;
  check('exactly one tab advanced the week', ok === 1 && no.length === 1, R.map((r) => r.status).join());
  check('the other tab was refused as STALE and wrote nothing', no[0] && no[0].reason.kind === 'stale', no[0] && no[0].reason.message);
  check('the league advanced by ONE week only (wk 1), one week document', m2.wk === 1 && [...S.w.store.docs.keys()].filter((k) => /\/weeks\//.test(k)).length === 1);
  // a screen that was loaded before the advance cannot advance again
  let e = null; try { await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: ex, picks: {}, mode: 'sim' }); } catch (x) { e = x; }
  check('an old screen cannot advance again (stale)', e && e.kind === 'stale');
  e = null; try { await C.setSimMark(ad, lg, { uid: S.cm.uid, expect: ex, gi: 0, wkNo: 0, on: true }); } catch (x) { e = x; }
  check('an old screen cannot set a SIM mark either', e && e.kind === 'stale');
  console.log('     transaction retries seen by the fake store: ' + (S.w.store.txRetries || 0));
  // a failed commit leaves nothing half written
  const m3 = (await ad.get(P.meta(lg))).data, snap = J([...S.w.store.docs.entries()]);
  S.w.store.failNext = { when: 'before' };
  let e2 = null; try { await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m3), picks: {}, mode: 'sim' }); } catch (x) { e2 = x; }
  check('a failed commit is reported as a connection problem', !!e2 && C.classify(e2) === 'net', e2 && (e2.kind + ' ' + e2.message));
  check('after a failed commit nothing is half written', J([...S.w.store.docs.entries()]) === snap);
  const ok2 = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m3), picks: {}, mode: 'sim' });
  check('pressing ADVANCE again after the failure works', ok2.kind === 'advanced' && (await ad.get(P.meta(lg))).data.wk === 2);
  // somebody else is not the commissioner
  const other = await asGoogle(S.w, GOOGLE_B); e = null;
  try { await C.advanceWeek(other.ad, lg, { uid: other.uid, expect: expectOf((await ad.get(P.meta(lg))).data), picks: {}, mode: 'sim' }); } catch (x) { e = x; }
  check('a different Google user cannot advance (refused)', !!e);
  const fr = await asAnon(S.w); e = null;
  try { await C.advanceWeek(fr.ad, lg, { uid: fr.uid, expect: expectOf((await ad.get(P.meta(lg))).data), picks: {}, mode: 'sim' }); } catch (x) { e = x; }
  check('a watcher (anonymous) cannot advance', !!e);
}

// ------------------------------------------------------------------ D. playoffs: a human tie is refused
console.log('\n== D. playoffs');
{
  const S = await setup(31337, (L) => [0, 1, 2, 3]);
  const lg = S.lg, ad = S.cm.ad, cache = { weeks: {}, hist: {} };
  for (let k = 0; k < 14; k++) { const m = (await ad.get(P.meta(lg))).data; await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache }); }
  let c = await cloudL(S), plan = STD.nextGames(c.L);
  check('after 14 weeks the semifinals are next', plan.kind === 'po' && plan.round === 0);
  const hg = plan.pairs.findIndex(([h, a]) => S.humans.includes(h) || S.humans.includes(a));
  const [h, a] = plan.pairs[hg], mine = S.humans.find((x) => x === h || x === a);
  await S.friends[mine].ad.set(P.sub(lg, 1, 100, mine), sub(S.friends[mine], h, a, 20, 20, hg));
  let e = null; try { await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(c.m), picks: {}, mode: 'sim', cache }); } catch (x) { e = x; }
  check('a tied human playoff result is refused with a clear message', e && /cannot end in a tie/.test(e.message), e && e.message);
  check('the message names both teams and the score', e && e.message.includes(c.L.teams[h].nm) && e.message.includes('20 - 20'));
  await C.voidSub(ad, lg, 1, 100, mine);
  await S.friends[mine].ad.set(P.sub(lg, 1, 100, mine), sub(S.friends[mine], h, a, 27, 24, hg));
  const r = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(c.m), picks: {}, mode: 'sim', cache });
  check('after the result is corrected the semifinals advance (week key season-100)', r.kind === 'advanced' && S.w.store.docs.has(P.week(lg, 1, 100)) && r.wkNo === 100);
  c = await cloudL(S); const m = c.m;
  const r2 = await C.advanceWeek(ad, lg, { uid: S.cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache });
  check('the final advances (week key season-101) and sets the champion', r2.done === true && r2.ch != null && S.w.store.docs.has(P.week(lg, 1, 101)));
  check('ph done, wk 16', (await ad.get(P.meta(lg))).data.ph === 'done' && (await ad.get(P.meta(lg))).data.wk === 16);
}

// ------------------------------------------------------------------ E. audit
console.log('\n== E. AUDIT of rating changes against the `up` list');
{
  const S = await setup(99, (L) => [2]);
  const lg = S.lg, ad = S.cm.ad, f = S.friends[2];
  const doc = (await ad.get(P.team(lg, 2))).data;
  check('every team chunk carries a baseline `bl` written by the commissioner', Object.keys(doc.bl).length === doc.ro.length && Object.keys(doc.bl).length > 0);
  let au = C.auditTeam(doc, C.STD_RULES, doc.bl);
  check('an untouched chunk has no changes and no entries', au.changes.length === 0 && au.entries.length === 0 && au.unmatched.length === 0);
  // the friend upgrades one rating and writes a matching up entry
  const q = doc.ro[0], key = C.STD_RULES.ratingKeys[q.ps][0], old = q.rt[key];
  const ro1 = doc.ro.map((p, i) => i === 0 ? Object.assign({}, p, { rt: Object.assign({}, p.rt, { [key]: Math.round((old + 0.3) * 10) / 10 }) }) : p);
  await f.ad.update(P.team(lg, 2), { ro: ro1, up: [{ s: 1, w: 0, id: q.id, k: key, from: old, to: Math.round((old + 0.3) * 10) / 10 }] });
  let d2 = (await ad.get(P.team(lg, 2))).data; au = C.auditTeam(d2, C.STD_RULES, d2.bl);
  check('a rating change with a matching up entry is EXPLAINED', au.changes.length === 1 && au.changes[0].explained === true && au.entries.length === 1);
  // a second player is changed with no entry
  const q2 = doc.ro[1], key2 = C.STD_RULES.ratingKeys[q2.ps][0];
  const ro2 = ro1.map((p, i) => i === 1 ? Object.assign({}, p, { rt: Object.assign({}, p.rt, { [key2]: p.rt[key2] + 1 }) }) : p);
  await f.ad.update(P.team(lg, 2), { ro: ro2 });
  d2 = (await ad.get(P.team(lg, 2))).data; au = C.auditTeam(d2, C.STD_RULES, d2.bl);
  const bad = au.changes.filter((c) => !c.explained);
  check('a rating change with no up entry is FLAGGED (player, rating, old and new value)', bad.length === 1 && bad[0].id === q2.id && bad[0].k === key2 && bad[0].to === bad[0].from + 1);
  // an up entry that claims a change the roster does not show
  await f.ad.update(P.team(lg, 2), { up: [{ s: 1, w: 0, id: q.id, k: key, from: old, to: Math.round((old + 0.3) * 10) / 10 }, { s: 1, w: 1, id: doc.ro[3].id, k: C.STD_RULES.ratingKeys[doc.ro[3].ps][0], from: 5, to: 6 }] });
  d2 = (await ad.get(P.team(lg, 2))).data; au = C.auditTeam(d2, C.STD_RULES, d2.bl);
  check('an up entry whose change is not in the roster is listed as UNMATCHED', au.unmatched.length === 1);
  // a chain of two entries for the same rating is explained
  const v1 = Math.round((old + 0.3) * 10) / 10, v2 = Math.round((old + 0.7) * 10) / 10;
  const ro3 = doc.ro.map((p, i) => i === 0 ? Object.assign({}, p, { rt: Object.assign({}, p.rt, { [key]: v2 }) }) : p);
  await f.ad.update(P.team(lg, 2), { ro: ro3, up: [{ s: 1, w: 0, id: q.id, k: key, from: old, to: v1 }, { s: 1, w: 2, id: q.id, k: key, from: v1, to: v2 }] });
  d2 = (await ad.get(P.team(lg, 2))).data; au = C.auditTeam(d2, C.STD_RULES, d2.bl);
  check('two chained entries for one rating are explained', au.changes.length === 1 && au.changes[0].explained && au.unmatched.length === 0);
  // the friend cannot rewrite the baseline (the rules allow ro, cr, up only)
  let e = null; try { await f.ad.update(P.team(lg, 2), { bl: {} }); } catch (x) { e = x; }
  check('a friend cannot change the baseline `bl` (rules: ro, cr, up only)', !!e && C.classify(e) === 'denied');
  // a league written by HQ 0.3 has no bl: no baseline
  const dOld = Object.assign({}, doc); delete dOld.bl;
  check('a chunk without a baseline says so (no verdicts)', C.auditTeam(dOld, C.STD_RULES, null).noBaseline === true);
}
process.exit(summary('HQ 0.4 cloud layer') ? 0 : 1);
