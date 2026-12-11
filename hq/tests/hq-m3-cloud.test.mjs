// HQ 0.5 milestone 3, the cloud layer: offseason, history, slots, rename. Run: node tests/hq-m3-cloud.test.mjs
import { check, summary, loadCloud, newWorld, GOOGLE_A, GOOGLE_B } from './lib.mjs';
const C = loadCloud(); const STD = C.STD, P = C.PATH, J = JSON.stringify;
async function asGoogle(world, user = GOOGLE_A) { const b = world.browser({ google: user }); await b.F.signInWithPopup(); const app = b.A.initializeApp({}, 'hq'); const db = b.X.getFirestore(app); return { b, ad: C.makeSdkAdapter(b.X, db), uid: b.currentUser().uid }; }
async function asAnon(world) { const b = world.browser(); await b.F.signInAnonymously(); const app = b.A.initializeApp({}, 'hq'); return { b, ad: C.makeSdkAdapter(b.X, b.X.getFirestore(app)), uid: b.currentUser().uid }; }
const lcg = (n) => { let s = (n >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
async function setup(seed, humans) {
  const w = newWorld(); const cm = await asGoogle(w);
  C.ENV.rs = () => seed; const plan = C.planCreate('SEASONS ' + seed, cm.uid); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  await C.createLeague(cm.ad, plan);
  const local = STD.makeLeague(seed, C.STD_RULES); local.nm = 'SEASONS ' + seed;
  const friends = {};
  for (const t of humans) { const f = await asAnon(w); friends[t] = f; await f.ad.set(P.slot(plan.lg, t), { uid: f.uid, g: null, nm: 'F' + t, since: C.ENV.now() }); }
  return { w, cm, lg: plan.lg, local, humans, friends, cache: { weeks: {}, hist: {} } };
}
// play one whole season through the cloud (friends' hand results for some games) and the same season locally
async function season(S, rnd) {
  const { cm, lg, local, humans, friends } = S; const P_ = P;
  for (let k = 0; k < 20; k++) {
    const plan = STD.nextGames(local); if (plan.kind === 'done') return;
    const wk = C.planWeekNo(plan), hum = [], m = (await cm.ad.get(P_.meta(lg))).data;
    for (let gi = 0; gi < plan.pairs.length; gi++) {
      const [h, a] = plan.pairs[gi], mine = humans.find((x) => x === h || x === a);
      if (mine == null || rnd() < 0.25) continue;
      let pa = Math.floor(rnd() * 45), pb = Math.floor(rnd() * 45); if (plan.kind === 'po' && pa === pb) pb++;
      hum.push({ a: h, b: a, pa, pb, src: 'sub' });
      await friends[mine].ad.set(P_.sub(lg, m.season, wk, mine), { a: h, b: a, pa, pb, uid: friends[mine].uid, t: C.ENV.now(), gi });
    }
    await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), picks: {}, mode: 'sim', cache: S.cache });
    if (plan.kind === 'reg') STD.playWeekWith(local, hum, { humans }); else STD.playoffRoundWith(local, hum, { humans });
  }
}
async function cloudLeague(S) { const m = (await S.cm.ad.get(P.meta(S.lg))).data; const parts = await C.readParts(S.cm.ad, S.lg, m, { weeks: {}, hist: {} }); return { m, L: C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist), parts }; }

console.log('\n== A. 20 seeds x 3 seasons: the cloud offseason equals the lg-std offseason (byte compare)');
{
  let bad = [], n = 0, lastReport = null;
  for (let seed = 1; seed <= 20; seed++) {
    const sd = seed * 104729 + 7, humans = [seed % 8, (seed + 2) % 8, (seed + 5) % 8];
    const S = await setup(sd, humans), rnd = lcg(sd);
    for (let s = 1; s <= 3; s++) {
      // a friend upgrades a player this season (rating + an up line), in the cloud and in the local copy
      if (seed % 4 === 0 && s === 2) {
        const t = humans[0], d = (await S.cm.ad.get(P.team(S.lg, t))).data, q = d.ro[1], key = C.STD_RULES.ratingKeys[q.ps][0], to = Math.round((q.rt[key] + 0.4) * 10) / 10;
        await S.friends[t].ad.update(P.team(S.lg, t), { ro: d.ro.map((x, i) => i === 1 ? Object.assign({}, x, { rt: Object.assign({}, x.rt, { [key]: to }) }) : x), up: [{ s: 2, w: 0, id: q.id, k: key, from: q.rt[key], to }] });
        S.local.teams[t].ro[1].rt[key] = to;
      }
      await season(S, rnd);
      const m = (await S.cm.ad.get(P.meta(S.lg))).data, w0 = S.w.store.writes;
      const r = await C.runOffseason(S.cm.ad, S.lg, { uid: S.cm.uid, expect: expectOf(m), cache: S.cache });
      const lres = STD.offseason(S.local, STD.newCtx());
      const c = await cloudLeague(S); n++;
      if (J(c.L) !== J(S.local)) bad.push(seed + '/' + s);
      if (S.w.store.writes - w0 !== 10 || c.m.season !== s + 1 || c.m.wk !== 0 || c.m.ph !== 'reg' || c.m.ovr.length || c.m.hold) bad.push('meta ' + seed + '/' + s);
      if (J(r.report) !== J(lres.report) || r.retired !== lres.retired) bad.push('report ' + seed + '/' + s);
      lastReport = r;
    }
    const c = await cloudLeague(S);
    if (c.L.hist.length !== 3 || S.w.store.docs.size < 1) bad.push('hist ' + seed);
    for (let i = 0; i < 8; i++) { const d = S.w.store.docs.get(P.team(S.lg, i)).data; if ('up' in d || J(d.bl) !== J(C.blOf(c.L.teams[i].ro, c.L.rules))) bad.push('chunk ' + seed + '/' + i); }
  }
  check('20 seeds x 3 seasons (play, offseason, rebuild): the cloud league equals the local lg-std league byte for byte', bad.length === 0, bad.slice(0, 5).join(' '));
  check(n + ' offseasons: each wrote exactly 10 documents; season+1, week 0, phase reg, hold false, ovr cleared; the report equals the local one', bad.length === 0);
  check('after the offseason every chunk has a fresh baseline and no `up` lines', bad.length === 0);
  console.log('     last offseason report: ' + lastReport.retired + ' players retired and replaced; read ' + lastReport.reads + ' documents, wrote 10');
}

console.log('\n== B. the offseason: rules of the road');
{
  const S = await setup(555, [1, 4]); const { cm, lg } = S; const rnd = lcg(555);
  let m = (await cm.ad.get(P.meta(lg))).data, e = null;
  try { await C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache: S.cache }); } catch (x) { e = x; }
  check('before the playoffs end the offseason is refused with a clear message', e && /not over yet/.test(e.message), e && e.message);
  await season(S, rnd); m = (await cm.ad.get(P.meta(lg))).data;
  check('after the final: wk 16, ph done', m.wk === 16 && m.ph === 'done');
  const snap = J([...S.w.store.docs.entries()]);
  S.w.store.failNext = { when: 'before' }; e = null;
  try { await C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache: S.cache }); } catch (x) { e = x; }
  check('a failed commit of the offseason leaves nothing half written (10 documents, all or none)', !!e && C.classify(e) === 'net' && J([...S.w.store.docs.entries()]) === snap);
  const tab2 = await asGoogle(S.w);
  const R = await Promise.allSettled([C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache: S.cache }), C.runOffseason(tab2.ad, lg, { uid: cm.uid, expect: expectOf(m), cache: { weeks: {}, hist: {} } })]);
  check('two tabs press OFFSEASON together: exactly one runs it, the other is refused as stale', R.filter((r) => r.status === 'fulfilled').length === 1 && R.filter((r) => r.status === 'rejected')[0].reason.kind === 'stale', R.map((r) => r.status + (r.reason ? ':' + r.reason.kind : '')).join());
  check('the season advanced once only (season 2) and one hist document exists', (await cm.ad.get(P.meta(lg))).data.season === 2 && [...S.w.store.docs.keys()].filter((k) => /\/hist\//.test(k)).length === 1);
  e = null; try { await C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache: S.cache }); } catch (x) { e = x; }
  check('an old screen cannot run the offseason again', e && e.kind === 'stale');
  const other = await asGoogle(S.w, GOOGLE_B); e = null;
  try { await C.runOffseason(other.ad, lg, { uid: other.uid, expect: expectOf((await cm.ad.get(P.meta(lg))).data), cache: { weeks: {}, hist: {} } }); } catch (x) { e = x; }
  check('a different user cannot run the offseason', !!e);
  const hd = (await cm.ad.get(P.hist(lg, 1))).data;
  check('the hist document: champion, runner-up, 8 maps {w,l,t,pf,pa}, t', typeof hd.ch === 'number' && typeof hd.ru === 'number' && hd.st.length === 8 && Object.keys(hd.st[0]).sort().join() === 'l,pa,pf,t,w' && typeof hd.t === 'number');
  console.log('     hist document: ' + J(hd).length + ' characters; one chunk after the offseason: ' + J((await cm.ad.get(P.team(lg, 3))).data).length + ' characters');
  const c = await cloudLeague(S); const ch = C.championsOf(c.L);
  check('CHAMPIONS: one row for season 1, one title in total', ch.rows.length === 1 && ch.rows[0].s === 1 && Object.values(ch.titles).reduce((a, b) => a + b, 0) === 1);
}

console.log('\n== C. the people: slots and the name of the league');
{
  const S = await setup(808, [2, 3]); const { cm, lg, w } = S; const ad = cm.ad;
  const cur = (await ad.get(P.slot(lg, 2))).data;
  let d = await C.saveSlot(ad, lg, 2, cur, { nm: 'ANNE', g: 'Anne@Example.com' });
  check('the commissioner can rename a player and set the Google email (kept in lower case)', d.nm === 'ANNE' && d.g === 'anne@example.com' && (await ad.get(P.slot(lg, 2))).data.g === 'anne@example.com');
  // the friend signs in with that Google email on a new phone and takes the team over (rule c)
  const anne = await asGoogle(w, { uid: 'uidAnneNewPhoneAAAA3', email: 'anne@example.com', displayName: 'Anne' });
  await anne.ad.update(P.slot(lg, 2), { uid: anne.uid });
  check('a friend whose verified Google email matches takes the team over with his own uid', (await ad.get(P.slot(lg, 2))).data.uid === anne.uid);
  d = await C.saveSlot(ad, lg, 2, (await ad.get(P.slot(lg, 2))).data, { uid: 'someOtherUid1234' });
  check('the commissioner can change the owner (uid) of a team', (await ad.get(P.slot(lg, 2))).data.uid === 'someOtherUid1234');
  d = await C.saveSlot(ad, lg, 2, d, { g: '' });
  check('the commissioner can clear g', (await ad.get(P.slot(lg, 2))).data.g === null);
  let e = null; try { await C.saveSlot(ad, lg, 2, d, { g: 'not-an-email' }); } catch (x) { e = x; }
  check('a wrong email is refused before anything is written', e && e.kind === 'bad');
  e = null; try { await C.saveSlot(ad, lg, 2, d, { nm: '   ' }); } catch (x) { e = x; }
  check('an empty name is refused', e && e.kind === 'bad');
  await C.freeSlot(ad, lg, 3);
  check('FREE THIS TEAM deletes the slot: the team is OPEN again', !w.store.docs.has(P.slot(lg, 3)));
  const taker = await asAnon(w);
  await taker.ad.set(P.slot(lg, 3), { uid: taker.uid, g: null, nm: 'NEWBIE', since: C.ENV.now() });
  check('a new friend can claim the freed team', (await ad.get(P.slot(lg, 3))).data.nm === 'NEWBIE');
  e = null; try { await ad.set(P.slot(lg, 5), { uid: 'friendsUid', g: null, nm: 'GHOST', since: C.ENV.now() }); } catch (x) { e = x; }
  check('the commissioner cannot CREATE a slot for somebody else (the rules: uid must be the writer)', !!e && C.classify(e) === 'denied');
  d = await C.takeSlot(ad, lg, 5, cm.uid, 'COMMISH');
  check('the commissioner can take an open team himself', (await ad.get(P.slot(lg, 5))).data.uid === cm.uid && d.nm === 'COMMISH');
  // rename
  let m = (await ad.get(P.meta(lg))).data;
  const nm = await C.renameLeague(ad, lg, { uid: cm.uid, expect: expectOf(m), name: '  Sunday   Night League ' });
  check('RENAME writes meta.nm (spaces tidied) and nothing else changes', nm.nm === 'Sunday Night League' && nm.rs === m.rs && nm.wk === m.wk && nm.season === m.season && J(nm.rules) === J(m.rules));
  check('the rebuilt league has the new name and is otherwise the same', (await cloudLeague(S)).L.nm === 'Sunday Night League');
  e = null; try { await C.renameLeague(ad, lg, { uid: cm.uid, expect: expectOf(m), name: 'Again' }); } catch (x) { e = x; }
  check('an old screen cannot rename (stale)', e && e.kind === 'stale');
  e = null; try { await C.renameLeague(ad, lg, { uid: cm.uid, expect: expectOf(nm), name: 'X'.repeat(41) }); } catch (x) { e = x; }
  check('a name over 40 characters is refused', e && e.kind === 'bad');
  e = null; try { await C.renameLeague(ad, lg, { uid: cm.uid, expect: expectOf(nm), name: '' }); } catch (x) { e = x; }
  check('an empty name is refused', e && e.kind === 'bad');
  const other = await asGoogle(w, GOOGLE_B); e = null;
  try { await C.renameLeague(other.ad, lg, { uid: other.uid, expect: expectOf(nm), name: 'MINE NOW' }); } catch (x) { e = x; }
  check('another Google user cannot rename the league', !!e);
  // closing joining: the PUBLISHED (old) rules have no switch for it (the 0.6 candidate has: see hq-m4-*.test.mjs)
  const lateJoin = await asAnon(w);
  await lateJoin.ad.set(P.slot(lg, 6), { uid: lateJoin.uid, g: null, nm: 'LATE', since: C.ENV.now() });
  check('with the published (old) rules joining cannot be closed: anybody with the code can still claim an open team', (await ad.get(P.slot(lg, 6))).exists);
}
process.exit(summary('HQ 0.5 cloud layer') ? 0 : 1);
