// HQ 0.7, the cloud layer (the fake Firestore with a JavaScript copy of the hq07 rules): layout 2 = ONE league document + one document per HUMAN team,
// any league shape. Run: node tests/hq-v07-cloud.test.mjs   (the real rules are checked by hq-emulator.test.mjs, on the PC)
import { check, summary, loadCloud, newWorld, GOOGLE_A, GOOGLE_B } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH, STD = C.STD, J = JSON.stringify;
const sortKeys = (x) => Array.isArray(x) ? x.map(sortKeys) : (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])])) : x);
const same = (a, b) => J(sortKeys(a)) === J(sortKeys(b));
const ad = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
async function google(w, u) { const b = w.browser({ google: u }); await b.F.signInWithPopup(); return { ad: ad(b), uid: u.uid, b }; }
async function anon(w) { const b = w.browser(); await b.F.signInAnonymously(); return { ad: ad(b), uid: b.currentUser().uid, b }; }
const denied = async (f) => { try { await f(); return false; } catch (e) { return /permission|refused|denied/i.test(String(e.message) + String(e.cause && e.cause.message)) || e.kind === 'denied'; } };
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const SEED = 2468013579;

const SHAPES = [['8 TEAMS', null, 8], ['NFL 32', 'NFL', 32], ['COLLEGE 60', 'COLLEGE', 60], ['CUSTOM 12', { teams: 12, conferences: 2, divisions: 2, games: 10, playoff: 4 }, 12]];
for (const [label, spec, n] of SHAPES) {
  console.log('\n== ' + label + ': create, take a team, advance a season, offseason, free, leave');
  const w = newWorld(); w.store.rules = 'hq07';
  const cm = await google(w, GOOGLE_A), fr = await anon(w), fr2 = await anon(w);
  C.ENV.rs = () => SEED; const plan = C.planCreate('BIG ' + label, cm.uid, spec); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  const lg = plan.lg, t0 = Date.now();
  await C.createLeague(cm.ad, plan);
  const meta = w.store.docs.get(P.meta(lg)).data;
  check(label + ': a new league is TWO documents (league document + code), layout 2, n = ' + n, w.store.docs.size === 2 && meta.lay === 2 && meta.n === n && meta.v === 2 && Object.keys(meta.ts).length === n);
  const sz = J(meta).length;
  console.log('     league document ' + sz + ' bytes as JSON (Firestore limit 1,048,576); made and written in ' + (Date.now() - t0) + ' ms');
  check(label + ': the league document is far under the 1 MiB document limit', sz < 400000, sz);
  check(label + ': no team documents exist yet (nobody owns a team)', ![...w.store.docs.keys()].some((k) => k.includes('/teams/')));
  const Lref = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), spec ? STD.shapeOf(spec).shape : null); Lref.nm = 'BIG ' + label;
  let parts = await C.readParts(cm.ad, lg, meta, null);
  const L0 = C.buildLeague(meta, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': the league rebuilt from the league document equals lg-std makeLeague(seed, shape) exactly', same(L0, Lref));
  check(label + ': the shape is stored for a shaped league and absent for 8 teams', spec ? (meta.shape && meta.shape.n === n) : meta.shape === undefined);

  // the commissioner may open the league document; a friend may read it but not write it
  check(label + ': a friend cannot write the league document', await denied(() => fr.ad.update(P.meta(lg), { wk: 1 })) && await denied(() => fr.ad.set(P.meta(lg), meta)));
  check(label + ': a friend cannot write a team document of a team he does not own', await denied(() => fr.ad.set(P.team(lg, 0), C.humanDocOf(meta.ts['0'], C.rulesOf(meta)))));

  // a friend takes the LAST team: slot + his own team document in one transaction
  const last = n - 1, w0 = w.store.writes;
  await C.takeSlot(fr.ad, lg, last, fr.uid, 'MIKE');
  check(label + ': taking team ' + last + ' writes his slot and his team document (2 writes); the league document is NOT touched', w.store.writes - w0 === 2 && w.store.docs.has(P.slot(lg, last)) && w.store.docs.has(P.team(lg, last)) && same(w.store.docs.get(P.meta(lg)).data, meta));
  const mine = w.store.docs.get(P.team(lg, last)).data;
  check(label + ': his team document is the league document\'s copy plus the baseline bl', same(mine.ro, meta.ts[String(last)].ro) && !!mine.bl && mine.id === String(last));
  check(label + ': a second friend cannot take the same team, and cannot take a team past the count', await denied(() => C.takeSlot(fr2.ad, lg, last, fr2.uid, 'EVE')) && await (async () => { try { await C.takeSlot(fr2.ad, lg, n, fr2.uid, 'EVE'); return false; } catch (e) { return true; } })()
    && await denied(() => fr2.ad.set(P.slot(lg, n), { uid: fr2.uid, g: null, nm: 'EVE', since: Date.now() })));
  // he changes only his own team
  const ro2 = mine.ro.map((x, i) => i === 0 ? Object.assign({}, x, { rt: Object.assign({}, x.rt) }) : x);
  await fr.ad.update(P.team(lg, last), { ro: ro2, up: [] });
  check(label + ': he can change his own team document (ro, up) ...', true);
  check(label + ': ... but he cannot create another team\'s document, and cannot add an unknown field (zz) to his own', await denied(() => fr.ad.set(P.team(lg, 0), C.humanDocOf(meta.ts['0'], C.rulesOf(meta)))) && await denied(() => fr.ad.update(P.team(lg, last), { zz: 'HACK' })));

  // read side: the league shows the friend's team from his document
  const cache = { weeks: {}, hist: {} };
  let m = w.store.docs.get(P.meta(lg)).data; parts = await C.readParts(cm.ad, lg, m, cache);
  check(label + ': readParts gives n teams and one slot; buildLeague works with the team from its own document', parts.teamDocs.length === n && Object.keys(parts.slots).join() === String(last) && C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist).teams.length === n);

  // a whole season, the commissioner simming what the friend does not play
  let steps = 0, firstAdv = null;
  for (;;) {
    m = w.store.docs.get(P.meta(lg)).data;
    const r = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache });
    steps++; if (!firstAdv) firstAdv = r;
    if (r.done) break; if (steps > 40) break;
  }
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': the first advance wrote the week and the league document (+ dropped his team from ts): 2 writes', firstAdv.writes === 2 && firstAdv.kind === 'advanced');
  check(label + ': the team the friend took is gone from ts (his own document is the truth), every other team is still in ts', m.ts[String(last)] === undefined && Object.keys(m.ts).length === n - 1);
  const Lc = C.buildLeague(m, (await C.readParts(cm.ad, lg, m, cache)).teamDocs, cache.weeks, cache.hist);
  const Ll = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), spec ? STD.shapeOf(spec).shape : null);
  for (;;) { const pl = STD.nextGames(Ll); if (pl.kind === 'done') break; if (pl.kind === 'reg') STD.playWeekWith(Ll, [], {}); else STD.playoffRoundWith(Ll, [], {}); }
  check(label + ': the season took ' + steps + ' advances and ends with a champion', Lc.po && Lc.po.ch != null && m.ph === 'done' && steps === (spec ? STD.shapeOf(spec).shape.games : 14) + (C.roundsOf(m)));
  check(label + ': the cloud season (advances through the cloud) equals the same season played locally with lg-std: same results, same champion', same(Lc.res, Ll.res) && Lc.po.ch === Ll.po.ch && Lc.po.ru === Ll.po.ru);

  // the offseason: the league document gets every computer team, his document is rewritten
  const before = J(sortKeys(w.store.docs.get(P.team(lg, last)).data));
  const o = await C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  const m2 = w.store.docs.get(P.meta(lg)).data;
  check(label + ': OFFSEASON writes the league document, his team document and the history: 3 writes; season 2, week 0', o.writes === 3 && m2.season === 2 && m2.wk === 0 && m2.ph === 'reg' && w.store.docs.has(P.hist(lg, 1)));
  const Lloc = Ll; STD.offseason(Lloc, STD.newCtx());
  const parts2 = await C.readParts(cm.ad, lg, m2, { weeks: {}, hist: {} });
  const Lc2 = C.buildLeague(m2, parts2.teamDocs, parts2.weeks, parts2.hist);
  check(label + ': after the offseason every roster (computer teams and his team) equals the local lg-std offseason', same(Lc2.teams.map((t) => t.ro), Lloc.teams.map((t) => t.ro)) && same(Lc2.hist, Lloc.hist) && same(Lc2.rtd, Lloc.rtd));
  check(label + ': his team document changed (a year older), the league document holds the other n-1 teams again', J(sortKeys(w.store.docs.get(P.team(lg, last)).data)) !== before && Object.keys(m2.ts).length === n - 1 && m2.ts[String(last)] === undefined);
  check(label + ': the next season plays: week 1 advances', (await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m2), mode: 'sim', cache: { weeks: {}, hist: {} } })).kind === 'advanced');

  // free the team: it goes back to the computer, his document is deleted
  const ntd = [...w.store.docs.keys()].filter((k) => k.includes('/teams/')).length;
  await C.freeSlot(cm.ad, lg, last);
  const m3 = w.store.docs.get(P.meta(lg)).data;
  check(label + ': FREE puts the team back in ts, deletes his team document and his slot', ntd === 1 && !w.store.docs.has(P.team(lg, last)) && !w.store.docs.has(P.slot(lg, last)) && !!m3.ts[String(last)] && Object.keys(m3.ts).length === n);
  // take again, then LEAVE (the friend deletes only his slot): the document is an orphan until the next write of the commissioner
  await C.takeSlot(fr2.ad, lg, last, fr2.uid, 'EVE');
  m = w.store.docs.get(P.meta(lg)).data;
  const adv = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache: { weeks: {}, hist: {} } });
  await fr2.ad.del(P.slot(lg, last));
  m = w.store.docs.get(P.meta(lg)).data; parts = await C.readParts(cm.ad, lg, m, { weeks: {}, hist: {} });
  check(label + ': after he LEFT, the team still reads (from its orphan document) and nobody owns it', parts.teamDocs.length === n && !parts.slots[String(last)] && w.store.docs.has(P.team(lg, last)));
  await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache: { weeks: {}, hist: {} } });
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': the commissioner\'s next advance moves the orphan back into ts and deletes its document', !!m.ts[String(last)] && !w.store.docs.has(P.team(lg, last)) && Object.keys(m.ts).length === n);
  // layout and team count are for life
  check(label + ': the commissioner cannot convert the league (lay or n changed) ', await denied(() => cm.ad.update(P.meta(lg), { lay: 1 })) && await denied(() => cm.ad.update(P.meta(lg), { n: n + 2 })));
}

console.log('\n== old-layout leagues keep working next to layout 2');
{
  const w = newWorld(); w.store.rules = 'hq07';
  const cm = await google(w, GOOGLE_A), fr = await anon(w);
  const plan = C.planCreate('OLD ONE', cm.uid, null, { layout: 1 }); await C.createLeague(cm.ad, plan);
  const lg = plan.lg, meta = w.store.docs.get(P.meta(lg)).data;
  check('layout 1 is still 10 documents (meta, 8 chunks, code) and has no lay/n/ts', w.store.docs.size === 10 && meta.lay === undefined && meta.n === undefined && meta.ts === undefined && C.layoutOf(meta) === 1 && C.teamCount(meta) === 8);
  await C.takeSlot(fr.ad, lg, 3, fr.uid, 'OLDMIKE');
  check('taking a team in an old league writes only the slot (no team document)', w.store.docs.has(P.slot(lg, 3)) && w.store.docs.size === 11);
  check('slot 8 does not exist in an old league (refused)', await denied(() => fr.ad.set(P.slot(lg, 8), { uid: fr.uid, g: null, nm: 'X', since: Date.now() })));
  const r = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(meta), mode: 'sim', cache: null });
  check('an old league advances: 2 writes, as before', r.kind === 'advanced' && r.writes === 2);
  check('an old league cannot be changed into layout 2', await denied(() => cm.ad.update(P.meta(lg), { lay: 2, n: 8, ts: {}, rtd: [], v: 2 })));
}
process.exit(summary('HQ 0.7 cloud layer (layout 2)') ? 0 : 1);
