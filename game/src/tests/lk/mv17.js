/* mv17.js - lg-cloud 1.7: MOVE A PLAYED LEAGUE TO MY ACCOUNT, and THE SAVING VERSION (opts.av).
   The cloud is the in-memory fake with the JavaScript copy of the rules (fake-firestore.mjs, rules 'college' = the live feature set); the real-rules check is
   D:\Pigskin\rules.move.test.mjs (run-emulator-move.cmd). Run: node mv17.js from src\tests\lk (it reads ..\..\lg-engine.js, lg-std.js, lg-full.js, std.js and the
   lg-cloud.js next to it). Nothing here needs a browser. */
const vm = require('vm'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const HERE = __dirname, SRC = path.resolve(HERE, '..', '..');
let pass = 0, fail = 0; const fails = [];
function check(name, ok, detail){ if (ok) pass++; else { fail++; fails.push(name); } console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail !== undefined && !ok ? '  [' + detail + ']' : '')); }
function cloud(av){
  const ctx = vm.createContext({ console }); ctx.globalThis = ctx; ctx.crypto = crypto.webcrypto;
  vm.runInContext(fs.readFileSync(path.join(SRC, 'lg-engine.js'), 'utf8') + '\n;this.LGE=LGE;', ctx);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'lg-std.js'), 'utf8') + '\n;this.LGSTD=LGSTD;', ctx);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'lg-full.js'), 'utf8') + '\n;this.LGFULL=LGFULL;', ctx);
  const stdjs = fs.readFileSync(path.join(SRC, 'std.js'), 'utf8'), m = stdjs.match(/const STD_RULES=(\{.*\});?\n/); ctx.STD_RULES = JSON.parse(m[1]);
  vm.runInContext(stdjs.match(/const FULL_RULES=.*\n/)[0].replace('const FULL_RULES=', 'this.FULL_RULES='), ctx);
  vm.runInContext('this.STD=LGSTD.make(LGE);this.FULL=LGFULL.make(LGSTD,LGE);', ctx);
  vm.runInContext(fs.readFileSync(path.join(HERE, 'lg-cloud.js'), 'utf8') + '\n;this.__ok=true;', ctx);
  if (av) ctx.ENV.av = av;
  return ctx;
}
const A = { uid: 'uidOwnerAAAAAAAAAAA1', email: 'owner@example.com', displayName: 'Owner' }, B = { uid: 'uidOtherBBBBBBBBBBB2', email: 'other@example.com', displayName: 'Other' };
async function device(F, store, user, av){
  const C = cloud(av), sdk = F.makeSdk(store, { google: user }); sdk.setGoogleUser(user); await sdk.F.signInWithPopup();
  const app = sdk.A.initializeApp({}, 'd' + Math.random()), db = sdk.X.getFirestore(app);
  return { C, ad: C.makeSdkAdapter(sdk.X, db), uid: sdk.currentUser().uid };
}
/* a phone league: season 1 played out (champion), offseason, then season 2 week 4 with one hand-played game of my team */
function phoneLeague(C, kind, rs, shape, inj){
  let L;
  if (kind === 'full') L = C.FULL.makeFullLeague(rs, { rules: C.FULL_RULES, shape, injuries: inj });
  else L = C.STD.makeLeague(rs, C.STD_RULES, C.STD.newCtx(), shape, { injuries: inj });
  L.nm = kind === 'full' ? 'VALLEY IBEX FULL' : 'VALLEY IBEX';
  C.STD.playSeason(L);
  if (kind === 'full'){ C.FULL.offseasonFull(L, {}); } else C.STD.offseason(L, C.STD.newCtx());
  for (let w = 0; w < 4; w++){
    const ng = C.STD.nextGames(L), gi = ng.pairs.findIndex((p) => p[0] === 0 || p[1] === 0);
    const hum = gi >= 0 ? [{ gi, a: ng.pairs[gi][0], b: ng.pairs[gi][1], pa: 24 + w, pb: 17, src: 'hand' }] : [];
    C.STD.playWeekWith(L, hum, {});
  }
  return L;
}
async function readBack(dev, code){
  const C = dev.C, r = await C.readCode(dev.ad, code), m = (await dev.ad.get(C.PATH.meta(r.lg))).data, parts = await C.readParts(dev.ad, r.lg, m, null);
  return { L: C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist), meta: m, parts, lg: r.lg };
}
(async () => {
  const F = await import(path.join(HERE, 'fake-firestore.mjs'));
  const newStore = () => { const s = F.createStore(); s.rules = 'college'; return s; };

  /* ---- 1 to 3: a Standard 8-team league (injuries LOW), an NFL-shape Standard league, a Full league: season 2 week 4, moved, read back on a second device ---- */
  for (const [label, kind, shape, inj] of [['Standard 8 teams', 'std', undefined, 'LOW'], ['Standard NFL 32 teams', 'std', 'NFL', undefined], ['Full 8 teams', 'full', undefined, 'NORMAL']]){
    const store = newStore(), d1 = await device(F, store, A, '3.76'), C = d1.C;
    const L = phoneLeague(C, kind, 918273, shape, inj), before = JSON.stringify(L);
    check(label + ': the phone league is at season 2, week 4, with a season 1 champion', L.ssn === 2 && L.wk === 4 && L.hist.some((h) => h.s === 1) && L.res.length > 0, L.ssn + ' ' + L.wk);
    let plan, err = null;
    try { plan = C.planPlayed(L, d1.uid, C.ENV.lg(), Date.now(), 0); await C.movePlayed(d1.ad, plan, 'OWNER'); } catch (e){ err = e; }
    check(label + ': moved (planPlayed + movePlayed)', !err && plan && plan.done && /^[1-9][0-9]{4}$/.test(plan.code), err && (err.why || err.message));
    if (err) continue;
    check(label + ': the phone record is not touched by the move', JSON.stringify(L) === before);
    check(label + ': it wrote ' + plan.weeks.length + ' weeks and ' + plan.hist.length + ' history document(s)', plan.weeks.length === 4 && plan.hist.length === 1);
    const d2 = await device(F, store, A, '3.76'), back = await readBack(d2, plan.code);
    const a = JSON.stringify(C.moveView(L)), b = JSON.stringify(d2.C.moveView(back.L));
    check(label + ': a second device signed in to the same account reads the same league (rosters, ratings, ages, XP, credits, standings, schedule, scores, history, injuries)', a === b, a.length + ' vs ' + b.length);
    const hub = (X) => ({ rec: X.teams[0].rc, std: C.STD.rank(X, 'hub'), next: C.STD.nextGames(X).pairs, champ: X.hist.map((h) => [h.s, h.ch, h.ru]) });
    check(label + ': hub, standings order, next game and the champions match', JSON.stringify(hub(L)) === JSON.stringify(hub(back.L)));
    check(label + ': my team is a person\'s team (slot + team document); the league is active (no mv) and stamped av 3.76', back.parts.slots['0'] && back.parts.slots['0'].uid === A.uid && !back.meta.opts.mv && back.meta.opts.av === '3.76');
    const list = await C.myCloudLeagues(d1.ad, d1.uid);
    check(label + ': it is in MY LEAGUES of the account', list.some((r) => r.lg === plan.lg && r.code === plan.code));
    /* the next week goes on in the cloud exactly as it would on the phone */
    const m = back.meta, L2 = JSON.parse(before);
    const adv = await C.advanceWeek(d1.ad, plan.lg, { uid: d1.uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } });
    C.STD.playWeekWith(L2, [], { humans: [0] });
    check(label + ': week 5 played in the cloud (simmed) = week 5 played on the phone', adv.kind === 'advanced' && JSON.stringify(adv.games.map((g) => [g.h, g.a, g.sc])) === JSON.stringify(L2.res.filter((r) => r.wk === 4).map((r) => [r.h, r.a, r.sc])));
    if (kind === 'full'){
      const Lo = phoneLeague(C, kind, 5150, shape, inj); while (C.STD.nextGames(Lo).kind !== 'done'){ if (C.STD.nextGames(Lo).kind === 'po') C.STD.playoffRoundWith(Lo, [], {}); else C.STD.playWeekWith(Lo, [], {}); }
      C.FULL.openOffseason(Lo, {});
      let e2 = null; try { C.planPlayed(Lo, d1.uid, C.ENV.lg(), Date.now(), 0); } catch (e){ e2 = e; }
      check(label + ': in the middle of the offseason (' + Lo.ph + ') it is refused with the reason', e2 && /Finish the offseason first \(the draft\)/.test(e2.message), e2 && e2.message);
    }
  }

  /* ---- 4: failures halfway: nothing active online, the phone league unchanged ---- */
  for (const [label, skip, when] of [['the first week batch refused', 1, 'before'], ['the activation batch refused', 2, 'before'], ['the league document refused', 0, 'before']]){
    const store = newStore(), d1 = await device(F, store, A, '3.76'), C = d1.C, L = phoneLeague(C, 'std', 424242, undefined, undefined), before = JSON.stringify(L);
    const plan = C.planPlayed(L, d1.uid, C.ENV.lg(), Date.now(), 0);
    let calls = 0; const ad = Object.assign({}, d1.ad, { batch: async (ops) => { if (calls++ === skip) throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }); return d1.ad.batch(ops); } });
    let err = null; try { await C.movePlayed(ad, plan, 'OWNER'); } catch (e){ err = e; }
    const codes = [...store.docs.keys()].filter((p) => p.startsWith('leagueCodes/')), meta = store.docs.get('lgs/' + plan.lg);
    check('failure (' + label + '): the message is "' + (err && err.message) + '"', err && err.message === "Couldn't move it to your account. Your league is unchanged." && err.move);
    check('failure (' + label + '): no code, nothing in MY LEAGUES, the league document (if any) is NOT ACTIVE', codes.length === 0 && (await C.myCloudLeagues(d1.ad, d1.uid)).length === 0 && (!meta || meta.data.opts.mv === 1), codes.length + ' ' + (meta && JSON.stringify(meta.data.opts)));
    let rb = null; try { if (meta) C.buildLeague(meta.data, [], {}, {}); } catch (e){ rb = e; }
    check('failure (' + label + '): an inactive league cannot be opened', !meta || (rb && /still being moved/.test(rb.message)));
    check('failure (' + label + '): the phone league is unchanged', JSON.stringify(L) === before);
    let again = null; try { const p2 = C.planPlayed(L, d1.uid, C.ENV.lg(), Date.now(), 0); await C.movePlayed(d1.ad, p2, 'OWNER'); again = p2; } catch (e){ again = e; }
    check('failure (' + label + '): MOVE again works (a new league id)', again && again.done && again.lg !== plan.lg);
  }
  { /* the answer to the activation batch is lost after it committed: the move counts */
    const store = newStore(), d1 = await device(F, store, A, '3.76'), C = d1.C, L = phoneLeague(C, 'std', 777, undefined, undefined);
    const plan = C.planPlayed(L, d1.uid, C.ENV.lg(), Date.now(), 0);
    let calls = 0; const ad = Object.assign({}, d1.ad, { batch: async (ops) => { const r = await d1.ad.batch(ops); if (calls++ === 2) throw Object.assign(new Error('network lost after commit'), { code: 'unavailable' }); return r; } });
    let err = null; try { await C.movePlayed(ad, plan, 'OWNER'); } catch (e){ err = e; }
    check('lost answer after the activation commit: the move is seen as done (code read back)', !err && plan.done && store.docs.get('leagueCodes/' + plan.code).data.lg === plan.lg, err && err.why);
  }

  /* ---- 5: what the rules copy refuses ---- */
  {
    const store = newStore(), d1 = await device(F, store, A, '3.76'), C = d1.C, L = phoneLeague(C, 'std', 99, undefined, undefined);
    const plan = C.planPlayed(L, d1.uid, C.ENV.lg(), Date.now(), 0); await C.movePlayed(d1.ad, plan, 'OWNER');
    const dB = await device(F, store, B, '3.76');
    let e1 = null; try { await dB.ad.batch([{ op: 'set', path: 'lgs/' + plan.lg + '/weeks/1-0', data: plan.weeks[0].doc }]); } catch (e){ e1 = e; }
    let e2 = null; try { await dB.ad.batch([{ op: 'set', path: C.PATH.hist(plan.lg, 1), data: plan.hist[0].doc }]); } catch (e){ e2 = e; }
    check('rules: someone else cannot write the moved league\'s weeks or history', e1 && e2 && dB.C.classify(e1) === 'denied' && dB.C.classify(e2) === 'denied');
    const plan2 = C.planPlayed(L, dB.uid, C.ENV.lg(), Date.now(), 0); plan2.lg = plan.lg;
    let e3 = null; try { await dB.C.movePlayed(dB.ad, plan2, 'OTHER'); } catch (e){ e3 = e; }
    check('rules: someone else cannot "move" a league over an existing league id', e3 && e3.move && dB.C.classify(e3.cause) === 'denied');
  }

  /* ---- 6: the saving version ---- */
  {
    const store = newStore(), d1 = await device(F, store, A, '3.76-beta'), C = d1.C, L = phoneLeague(C, 'std', 31415, undefined, undefined);
    const plan = C.planPlayed(L, d1.uid, C.ENV.lg(), Date.now(), 0); await C.movePlayed(d1.ad, plan, 'OWNER');
    const old = await device(F, store, A, '3.75');
    const m = (await old.ad.get(old.C.PATH.meta(plan.lg))).data;
    check('version: the league document says av 3.76-beta', m.opts.av === '3.76-beta');
    check('version: newerOf on 3.75 gives the BETA text', old.C.newerOf(m) === 'THIS LEAGUE WAS SAVED BY A NEWER VERSION (BETA). OPEN IT IN BETA.', old.C.newerOf(m));
    let e = null; try { await old.C.advanceWeek(old.ad, plan.lg, { uid: old.uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } }); } catch (x){ e = x; }
    check('version: 3.75 is refused the week advance (kind newer), nothing written', e && e.kind === 'newer' && JSON.stringify((await old.ad.get(old.C.PATH.meta(plan.lg))).data) === JSON.stringify(m), e && e.message);
    let e4 = null; try { await old.C.setJoining(old.ad, plan.lg, { uid: old.uid, closed: true, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt } }); } catch (x){ e4 = x; }
    check('version: 3.75 is refused CLOSE JOINING too', e4 && e4.kind === 'newer');
    const readOnly = await readBack(old, plan.code);
    check('version: 3.75 can still READ the league', readOnly.L.wk === 4);
    const nw = await device(F, store, A, '3.77');
    const r = await nw.C.advanceWeek(nw.ad, plan.lg, { uid: nw.uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } });
    const m2 = (await nw.ad.get(nw.C.PATH.meta(plan.lg))).data;
    check('version: 3.77 advances it and stamps av 3.77', r.kind === 'advanced' && m2.opts.av === '3.77');
    check('version: now 3.76-beta is refused with the plain update text', d1.C.newerOf(m2) === 'THIS LEAGUE WAS SAVED BY A NEWER VERSION OF THE GAME. UPDATE THE GAME TO KEEP PLAYING IT.');
    const hq = await device(F, store, A, '');
    check('version: HQ (no ENV.av) is never refused and stamps nothing', hq.C.newerOf(m2) === '' && hq.C.stampAv({ opts: {} }).opts.av === undefined);
    check('version: 3.75-beta equals 3.75; 3.10 is newer than 3.9', !C.avNewer('3.75-beta', '3.75') && !C.avNewer('3.75', '3.75-beta') && C.avNewer('3.10', '3.9') && !C.avNewer('', '3.75') && !C.avNewer('3.80', ''));
    /* a league made before 1.7 has no av: nothing is refused */
    const oldMeta = Object.assign({}, m2, { opts: {} });
    check('version: a league with no av (made before) is never refused', old.C.newerOf(oldMeta) === '');
    /* NEW LEAGUE (createLeague) stamps it too */
    const p3 = C.planOf(C.STD.makeLeague(5, C.STD_RULES), d1.uid, C.ENV.lg(), Date.now(), 2);
    check('version: a NEW account league (planOf / createLeague) carries av from the start', p3.meta.opts.av === '3.76-beta');
  }
  console.log('\nmv17: ' + pass + ' passed, ' + fail + ' failed' + (fail ? '\nFAILED: ' + fails.join(' | ') : ''));
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
