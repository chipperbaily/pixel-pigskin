// HQ 0.17 / lg-cloud 1.4 / lg-std 1.6 / lg-full 1.5: COLLEGE OPTIONS through the cloud: the Top 25 (pl) in the league document, PLAYOFFS BY RANK (shape.pr),
// CONFERENCE PLAYOFFS (shape.cp: more rounds, the conference brackets po.cs and champions po.cc). The fake Firestore carries a JavaScript copy of the college rules.
// Run: node tests/hq-v017-college.test.mjs
import { check, summary, loadCloud, newWorld, GOOGLE_A } from './lib.mjs';
const C = loadCloud({}, { newLayout: true, full: true, src: process.env.CLOUD_SRC || undefined }), P = C.PATH, STD = C.STD, FULL = C.FULL, J = JSON.stringify;
const ad = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
async function google(w, u) { const b = w.browser({ google: u }); await b.F.signInWithPopup(); return { ad: ad(b), uid: u.uid, b }; }
const denied = async (f) => { try { await f(); return false; } catch (e) { return /permission|refused|denied/i.test(String(e.message) + String(e.cause && e.cause.message)) || e.kind === 'denied'; } };
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const clone = (x) => JSON.parse(J(x));
const SEED = 424242;
const MIXES = [
  ['COLLEGE, playoffs by rank', { preset: 'COLLEGE', rankPlayoffs: true }, 0],
  ['COLLEGE, conference playoffs 4', { preset: 'COLLEGE', confPlayoffs: 4 }, 3],
  ['COLLEGE, by rank + conference playoffs 2', { preset: 'COLLEGE', rankPlayoffs: true, confPlayoffs: 2 }, 2],
  ['COLLEGE, no options (the poll only)', 'COLLEGE', 0],
  ['CUSTOM 12, no ties, conf playoffs 3', { teams: 12, conferences: 2, divisions: 0, games: 10, playoff: 6, noTie: true, confPlayoffs: 3 }, 3],
  // HQ 0.18: custom leagues with TIES OFF (no ties unlocks the ranking and its options): small, divisions, many conferences, the biggest
  ['CUSTOM 4, no ties only', { teams: 4, conferences: 1, divisions: 0, games: 6, playoff: 2, noTie: true }, 0],
  ['CUSTOM 8, no ties, playoffs by rank', { teams: 8, conferences: 1, divisions: 0, games: 7, playoff: 4, noTie: true, rankPlayoffs: true }, 0],
  ['CUSTOM 20, 2 conf x 2 div, by rank', { teams: 20, conferences: 2, divisions: 2, games: 9, playoff: 8, noTie: true, rankPlayoffs: true }, 0],
  ['CUSTOM 24, 4 conf, cp 4', { teams: 24, conferences: 4, divisions: 0, games: 10, playoff: 8, noTie: true, confPlayoffs: 4 }, 2],
  ['CUSTOM 30, 3 conf, cp 2, 12 in', { teams: 30, conferences: 3, divisions: 0, games: 10, playoff: 12, noTie: true, confPlayoffs: 2 }, 1],
  ['CUSTOM 64, 8 conf, rank + cp 4', { teams: 64, conferences: 8, divisions: 0, games: 12, playoff: 16, noTie: true, rankPlayoffs: true, confPlayoffs: 4 }, 2],
];

console.log('rounds: LGSTD.rounds is the count the cloud uses');
check('lg-std is 1.6 and lg-cloud is 1.4', /^lg-std 1\.6/.test(STD.version || C.LGSTD.version) && /^lg-cloud 1\.4/.test(C.LG_CLOUD_VERSION));

for (const [label, spec, nConfRounds] of MIXES) {
  console.log('\n== ' + label);
  const sh = STD.shapeOf(spec); if (!sh.ok) { check(label + ': the shape works: ' + sh.msg, false); continue; }
  const S = sh.shape, nTeams = S.n;
  const w = newWorld(); w.store.rules = 'college';
  const cm = await google(w, GOOGLE_A);
  const L0 = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), S); L0.nm = label;
  const lg = C.ENV.lg(), plan = C.planOf(L0, cm.uid, lg, C.ENV.now(), 2);
  await C.createLeague(cm.ad, plan);
  let m = w.store.docs.get(P.meta(lg)).data, cache = { weeks: {}, hist: {} };
  check(label + ': the league document carries the Top 25 (pl = {w:0, r:[' + (m.pl ? m.pl.r.length : '?') + ' teams], p:[]}) and the options in shape', !!m.pl && m.pl.w === 0 && m.pl.r.length === Math.min(25, nTeams) && J(m.pl) === J(L0.pl) && (m.shape.pr === 1) === !!spec.rankPlayoffs && (m.shape.cp || 0) === (nConfRounds ? (spec.confPlayoffs || 0) : 0));
  const rounds = C.LGSTD.rounds(S), cr = C.LGSTD.confRounds(S);
  check(label + ': the playoff round count the cloud uses is the league\'s own (' + rounds + ' rounds, ' + cr + ' of them conference rounds)', C.roundsOf(m) === rounds && cr === (S.cp ? Math.ceil(Math.log2(S.cp)) : 0));
  let parts = await C.readParts(cm.ad, lg, m, cache), Lb = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': rebuilt from the cloud, the preseason Top 25 is the stored one', J(Lb.pl) === J(L0.pl) && Lb.teams.length === nTeams);

  // the season through the cloud against the same season played locally, step by step
  const Lr = clone(L0); let steps = 0, r, okPl = true, okPo = true, saw = { conf: false, cs: false, cc: false, nat: false };
  for (;;) {
    m = w.store.docs.get(P.meta(lg)).data;
    r = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache }); steps++;
    const plan2 = STD.nextGames(Lr); const stepRes = plan2.kind === 'reg' ? STD.playWeekWith(Lr, [], {}) : STD.playoffRoundWith(Lr, [], {});
    m = w.store.docs.get(P.meta(lg)).data;
    if (J(m.pl) !== J(Lr.pl)) okPl = false;
    parts = await C.readParts(cm.ad, lg, m, cache); Lb = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    if (J(Lb.pl) !== J(Lr.pl) || J(Lb.po) !== J(Lr.po) || Lb.wk !== Lr.wk || Lb.ph !== Lr.ph) okPo = false;
    if (Lb.po) { if (Lb.po.cs) saw.cs = true; if (Lb.po.cc) saw.cc = true; if (Lb.po.seeds && Lb.po.seeds.length) saw.nat = true; }
    if (plan2.kind === 'po' && plan2.stage === 'conf') saw.conf = true;
    if (r.done || steps > 60) break;
  }
  check(label + ': after every one of ' + steps + ' advances the saved Top 25 (meta.pl) equals the local league\'s', okPl);
  check(label + ': after every advance the rebuilt league (pl, po, week, phase) equals the local one', okPo);
  m = w.store.docs.get(P.meta(lg)).data;
  const weeksStored = [...w.store.docs.keys()].filter((k) => k.startsWith('lgs/' + lg + '/weeks/' + m.season + '-1')).length;
  check(label + ': ' + rounds + ' playoff round documents were stored and the season is done (champion ' + (Lb.po && Lb.po.ch) + ')', weeksStored >= rounds && m.ph === 'done' && Lb.po.ch != null && m.wk === Lb.sch.length + rounds);
  check(label + ': the season through the cloud equals the local season (results, champion, runner-up)', J(Lb.res) === J(Lr.res) && Lb.po.ch === Lr.po.ch && Lb.po.ru === Lr.po.ru);
  if (nConfRounds) {
    check(label + ': the conference brackets (po.cs: ' + (Lb.po.cs || []).length + ') and the conference champions (po.cc: ' + (Lb.po.cc || []).filter((x) => x != null).length + ') came back from the cloud', saw.conf && saw.cs && saw.cc && J(Lb.po.cs) === J(Lr.po.cs) && J(Lb.po.cc) === J(Lr.po.cc) && Lb.po.cs.length === S.nc && Lb.po.cc.filter((x) => x != null).length === S.nc);
    check(label + ': the national field is set after the conference rounds (' + Lb.po.seeds.length + ' bracket' + (Lb.po.seeds.length === 1 ? '' : 's') + ', ' + Lb.po.seeds.reduce((a, b) => a + b.length, 0) + ' teams)', saw.nat && Lb.po.seeds.length === S.br);
  }
  // the offseason
  const o = await C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  STD.offseason(Lr, STD.newCtx());
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': after the offseason the new preseason Top 25 is saved (w ' + (m.pl && m.pl.w) + ', ' + (m.pl && m.pl.r.length) + ' teams) and equals the local one', m.season === 2 && m.wk === 0 && !!m.pl && m.pl.w === 0 && J(m.pl) === J(Lr.pl));
  parts = await C.readParts(cm.ad, lg, m, cache); Lb = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': season 2 rebuilt: the Top 25 is the preseason list, no playoff record', J(Lb.pl) === J(Lr.pl) && Lb.po === null && Lb.wk === 0);
  r = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache }); STD.playWeekWith(Lr, [], {});
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': season 2, week 1: the Top 25 moved (w 1) and the previous list is kept for the arrows', m.pl.w === 1 && J(m.pl) === J(Lr.pl) && m.pl.p.length > 0);

  // a league saved before lg-std 1.6 (no pl in the document): rebuilt, it works; the page shows the list worked out from the games
  const w2 = newWorld(); w2.store.rules = 'college'; const c2 = await google(w2, GOOGLE_A);
  const Lq = STD.makeLeague(SEED + 1, C.STD_RULES, STD.newCtx(), S); const lg2 = C.ENV.lg(), pl2 = C.planOf(Lq, c2.uid, lg2, C.ENV.now(), 2); delete pl2.meta.pl;
  await C.createLeague(c2.ad, pl2); let m2 = w2.store.docs.get(P.meta(lg2)).data, ca2 = { weeks: {}, hist: {} };
  let r2 = await C.advanceWeek(c2.ad, lg2, { uid: c2.uid, expect: expectOf(m2), mode: 'sim', cache: ca2 }); m2 = w2.store.docs.get(P.meta(lg2)).data;
  const p2 = await C.readParts(c2.ad, lg2, m2, ca2), L2 = C.buildLeague(m2, p2.teamDocs, p2.weeks, p2.hist);
  check(label + ': a league with no pl in its document opens, and the Top 25 is worked out from the games (STD.poll)', !!STD.poll(L2) && STD.poll(L2).r.length === Math.min(25, nTeams) && (!!m2.pl));   /* the first week the cloud writes one */
}

console.log('\n== the rules copy (college candidate)');
{
  const w = newWorld(); w.store.rules = 'college'; const cm = await google(w, GOOGLE_A);
  const L0 = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), STD.shapeOf('COLLEGE').shape), lg = C.ENV.lg(), plan = C.planOf(L0, cm.uid, lg, C.ENV.now(), 2);
  await C.createLeague(cm.ad, plan);
  const m = w.store.docs.get(P.meta(lg)).data, upd = (patch) => cm.ad.set(P.meta(lg), Object.assign({}, m, patch, { updatedAt: m.updatedAt + 1 }));
  check('the league document with a Top 25 is accepted (a COLLEGE league was just created with one)', !!m.pl);
  for (const [what, pl] of [['26 teams in r', { w: 1, r: Array(26).fill(1), p: [] }], ['26 teams in p', { w: 1, r: [1], p: Array(26).fill(1) }], ['an extra key', { w: 1, r: [1], p: [], x: 1 }], ['no p', { w: 1, r: [1] }], ['w is text', { w: '1', r: [1], p: [] }], ['w over 99', { w: 100, r: [1], p: [] }], ['pl is a list', [1, 2]], ['r is not a list', { w: 1, r: 'a', p: [] }]])
    check('pl refused: ' + what, await denied(() => upd({ pl })));
  check('pl with 25 teams in r and p is accepted', !(await denied(() => upd({ pl: { w: 3, r: Array.from({ length: 25 }, (_, i) => i), p: Array.from({ length: 25 }, (_, i) => i) } }))));
  // the rules as they were before this round refuse the field: that is why the rules go up BEFORE a phone makes a college league
  const w0 = newWorld(); w0.store.rules = 'codes5'; w0.store.nopl = true; const c0 = await google(w0, GOOGLE_A);
  const L1 = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), STD.shapeOf('COLLEGE').shape), pl1 = C.planOf(L1, c0.uid, C.ENV.lg(), C.ENV.now(), 2);
  check('the OLD rules (codes5) refuse a COLLEGE league document with pl', await denied(() => C.createLeague(c0.ad, pl1)));
  const L8 = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), undefined), pl8 = C.planOf(L8, c0.uid, C.ENV.lg(), C.ENV.now(), 2);
  check('...and accept a league without pl (8 TEAMS: no poll, no new field)', !!(pl8.meta && !('pl' in pl8.meta)) && !(await denied(() => C.createLeague(c0.ad, pl8))));
}
process.exit(summary('HQ 0.17 college options through the cloud') ? 0 : 1);
