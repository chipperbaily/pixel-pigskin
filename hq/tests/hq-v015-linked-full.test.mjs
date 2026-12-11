// HQ 0.15 / lg-cloud 1.2: a LINKED Full league through one offseason, two humans (the commissioner's team with entries, a friend's team with none then AUTO).
// The fake Firestore carries a JavaScript copy of the full2 rules (the real rules: hq-emulator-full2.test.mjs on the PC). Run: node tests/hq-v015-linked-full.test.mjs
import { check, summary, loadCloud, newWorld, openPage, GOOGLE_A } from './lib.mjs';
const C = loadCloud({}, { newLayout: true, full: true, src: process.env.CLOUD_SRC || undefined }), P = C.PATH, STD = C.STD, FULL = C.FULL, J = JSON.stringify;
const sortKeys = (x) => Array.isArray(x) ? x.map(sortKeys) : (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])])) : x);
const same = (a, b) => J(sortKeys(a)) === J(sortKeys(b));
const ad = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
async function google(w, u) { const b = w.browser({ google: u }); await b.F.signInWithPopup(); return { ad: ad(b), uid: u.uid, b }; }
async function anon(w) { const b = w.browser(); await b.F.signInAnonymously(); return { ad: ad(b), uid: b.currentUser().uid, b }; }
const denied = async (f) => { try { await f(); return false; } catch (e) { return /permission|refused|denied/i.test(String(e.message) + String(e.cause && e.cause.message)) || e.kind === 'denied'; } };
const failsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String(e.message)); } };
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const SEED = 1357924680;
const rules = C.FULL_RULES;
const NEW = { cache: null };
const SHAPES = [['8 TEAMS (injuries NORMAL)', undefined, 8, 'NORMAL'], ['NFL 32', 'NFL', 32, undefined]];

for (const [label, shape, n, inj] of SHAPES) {
  console.log('\n== ' + label + ': a Full linked league through one offseason');
  const w = newWorld(); w.store.rules = 'full2';
  const cm = await google(w, GOOGLE_A), fr = await anon(w);
  const mk = () => FULL.makeFullLeague(SEED, { rules, shape, injuries: inj });
  const L0 = mk(); L0.nm = 'FULL ' + label;
  const lg = C.ENV.lg(), plan = C.planOf(L0, cm.uid, lg, C.ENV.now(), 2);
  await C.createLeague(cm.ad, plan);
  let m = w.store.docs.get(P.meta(lg)).data, cache = { weeks: {}, hist: {} };
  check(label + ': the league document says dp full, carries the pool (' + m.fa.length + ') and no draft', m.dp === 'full' && Array.isArray(m.fa) && m.fa.length === L0.fa.length && m.dr === undefined && m.v === 2 && m.lay === 2);
  const sz = J(m).length; console.log('     league document ' + sz + ' bytes as JSON');
  let parts = await C.readParts(cm.ad, lg, m, cache), Lb = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': the Full league rebuilt from the cloud = the one that was made (every roster, the pool, dp, rules)', Lb.dp === 'full' && same(Lb.teams.map((t) => t.ro), L0.teams.map((t) => t.ro)) && same(Lb.fa, L0.fa) && same(Lb.rules, L0.rules) && Lb.dr === null && FULL.checkFull(Lb).length === 0);
  // resume of an interrupted creation makes the same Full league again
  const rp = C.planFromMeta(m, lg, cm.uid, plan.code);
  check(label + ': planFromMeta of a Full league = the league that was written', same(rp.meta.ts, m.ts) && same(rp.meta.fa, m.fa) && rp.meta.dp === 'full');

  await C.takeSlot(cm.ad, lg, 0, cm.uid, 'CHIPPER'); await C.takeSlot(fr.ad, lg, 1, fr.uid, 'MIKE');
  check(label + ': two humans (teams 1 and 2) have a slot and a team document of ' + L0.teams[0].ro.length + ' players', w.store.docs.get(P.team(lg, 0)).data.ro.length === 40 && w.store.docs.get(P.team(lg, 1)).data.ro.length === 40);

  // the season (every human game simmed by the commissioner), against the same season played locally
  let steps = 0, r;
  for (;;) { m = w.store.docs.get(P.meta(lg)).data; r = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache }); steps++; if (r.done || steps > 60) break; }
  m = w.store.docs.get(P.meta(lg)).data;
  const Ll = mk(); STD.playSeason(Ll);
  parts = await C.readParts(cm.ad, lg, m, cache); const Lc = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': the Full season through the cloud (' + steps + ' advances) equals the local Full season; the meta still carries dp and the pool', m.ph === 'done' && m.dp === 'full' && m.fa.length === L0.fa.length && same(Lc.res, Ll.res) && Lc.po.ch === Ll.po.ch);
  check(label + ': the old offseason button refuses a Full league; ADVANCE is not needed any more', await failsWith(() => C.runOffseason(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache }), /Full league/));

  // 1. OPEN
  const o1 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  m = w.store.docs.get(P.meta(lg)).data;
  FULL.openOffseason(Ll, { ctx: STD.newCtx() });
  check(label + ': OPEN: ph dr, the history row of season 1 written, the draft class (' + m.dr.cls.length + ') and the order stored', o1.kind === 'fullstep' && o1.stage === 'open' && m.ph === 'dr' && m.season === 1 && w.store.docs.has(P.hist(lg, 1)) && m.dr.cls.length === Ll.dr.cls.length && same(m.dr.ord, Ll.dr.ord) && m.dr.pk.length === 0);
  parts = await C.readParts(cm.ad, lg, m, cache); let Lo = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': OPEN: rebuilt, every roster, the pool, the class and the history equal the local open', same(Lo.teams.map((t) => t.ro), Ll.teams.map((t) => t.ro)) && same(Lo.fa, Ll.fa) && same(Lo.dr, Ll.dr) && same(Lo.hist, Ll.hist) && Lo.ph === 'dr');
  const h0 = w.store.docs.get(P.team(lg, 0)).data;
  check(label + ': OPEN: his team document has YOUR PLAYERS (yp, pv) and no entries yet', !!h0.yp && !!h0.pv && h0.of === undefined);
  check(label + ': the old advance refuses during the offseason', await failsWith(() => C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache }), /offseason is open/));
  // the entry status: both wait
  let st = C.entryStatus(m, Lo, parts.teamDocs, parts.slots);
  check(label + ': entry status (DRAFT): both humans are waiting', st.label === 'DRAFT' && st.rows.length === 2 && st.waiting === 2 && st.rows.every((x) => x.state === 'waiting'));

  // entries: the commissioner's own team: a draft wish list (the 6 best by gain), a free-agency wish list, nothing for the cuts
  const gainOrder = Lo.dr.cls.slice().sort((a, b) => FULL.gain(Lo, 0, b) - FULL.gain(Lo, 0, a)).map((p) => p.id);
  const wishDr = [gainOrder[2], 'NOPE', gainOrder[0], gainOrder[1], ...gainOrder.slice(5, 14)];
  const poolIds = Lo.fa.map((p) => p.id), wishFa = [poolIds[0], poolIds[1]];
  await C.saveEntries(cm.ad, lg, { idx: 0, season: 1 }, { dr: wishDr, fa: wishFa });
  const me = w.store.docs.get(P.team(lg, 0)).data;
  check(label + ': his entries are in his own team document (of.s = 1, dr, fa)', me.of && me.of.s === 1 && same(me.of.dr, wishDr) && same(me.of.fa, wishFa) && me.ro.length === Lo.teams[0].ro.length);
  check(label + ': the friend cannot write the commissioner\'s entries, an unknown key, or a list that is too long', await denied(() => fr.ad.set(P.team(lg, 0), Object.assign({}, me, { of: { s: 1, dr: ['X'] } }))) && await denied(() => fr.ad.set(P.team(lg, 1), Object.assign({}, w.store.docs.get(P.team(lg, 1)).data, { of: { s: 1, zz: [] } })))
    && await denied(() => fr.ad.set(P.team(lg, 1), Object.assign({}, w.store.docs.get(P.team(lg, 1)).data, { of: { s: 1, dr: Array(201).fill('p') } }))));
  check(label + ': the friend cannot change the league document or the draft record', await denied(() => fr.ad.update(P.meta(lg), { dr: {} })));
  parts = await C.readParts(cm.ad, lg, m, cache);
  st = C.entryStatus(m, Lo, parts.teamDocs, parts.slots);
  check(label + ': entry status: the commissioner\'s team is IN (' + st.rows[0].n + ' names), the friend WAITING', st.rows[0].t === 0 && st.rows[0].state === 'in' && st.rows[0].n === wishDr.length && st.rows[1].state === 'waiting' && st.waiting === 1);

  // 2. DRAFT, plain ADVANCE: stops at the friend's first turn; asking again changes nothing
  const d1 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': DRAFT with an entry for one human: the step stops at the friend (held, turn of team 2), the picks so far are kept', d1.held && !d1.done && d1.res.pending[0].t === 1 && m.ph === 'dr' && m.dr.pk.length === d1.res.picks.length && m.dr.pk.length > 0);
  const mBefore = J(sortKeys(Object.assign({}, m, { updatedAt: 0 }))), d1b = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': asking again with the same entries changes nothing but the stamp', d1b.held && d1b.res.picks.length === 0 && J(sortKeys(Object.assign({}, m, { updatedAt: 0 }))) === mBefore);
  const d2 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache, auto: true });
  m = w.store.docs.get(P.meta(lg)).data;
  const total = 3 * n, mine = [...d1.res.picks, ...d2.res.picks].filter((p) => p.t === 0), his = [...d1.res.picks, ...d2.res.picks].filter((p) => p.t === 1);
  check(label + ': AUTO FOR ANYONE WAITING finishes the draft (' + total + ' picks), ph fa, the draft record keeps the order and all ' + total + ' picks, no prospects left', d2.done && m.ph === 'fa' && m.dr && m.dr.cls.length === 0 && m.dr.pk.length === total && d1.res.picks.length + d2.res.picks.length === total);
  check(label + ': his 3 picks come from his wish list (src wish) or pick-for-me (src auto), the friend\'s are auto', mine.length === 3 && mine.every((p) => p.src === 'wish' || p.src === 'auto') && mine.some((p) => p.src === 'wish') && his.length === 3 && his.every((p) => p.src === 'auto'));
  FULL.draftWith(Ll, [{ t: 0, wish: wishDr }], { humans: [0, 1] });
  parts = await C.readParts(cm.ad, lg, m, cache); let Lf = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': after the draft every roster and the pool equal the local draft with the same wish list (both human teams grew by 3)', same(Lf.teams.map((t) => t.ro), Ll.teams.map((t) => t.ro)) && same(Lf.fa, Ll.fa) && Lf.teams[0].ro.length === Lo.teams[0].ro.length + 3 && Lf.teams[1].ro.length === Lo.teams[1].ro.length + 3 && Lf.ph === 'fa' && FULL.checkFull(Lf).length === 0);
  const me2 = w.store.docs.get(P.team(lg, 0)).data;
  check(label + ': his draft entry is used up (of.dr gone), his free-agency entry stays', me2.of && me2.of.dr === undefined && same(me2.of.fa, wishFa) && me2.of.s === 1);
  st = C.entryStatus(m, Lf, parts.teamDocs, parts.slots);
  check(label + ': entry status (FREE AGENCY): he is in, the friend waits', st.label === 'FREE AGENCY' && st.rows[0].state === 'in' && st.rows[1].state === 'waiting');

  // 3. FREE AGENCY: plain ADVANCE holds at the friend, AUTO signs for him
  const f1 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  m = w.store.docs.get(P.meta(lg)).data;
  check(label + ': FREE AGENCY: the step stops at the friend (held); the commissioner team (turn order permitting) already signed from his wish list', f1.held && f1.res.pending[0].t === 1 && m.ph === 'fa');
  const f2 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache, auto: true });
  m = w.store.docs.get(P.meta(lg)).data;
  const signedMine = [...f1.res.signed, ...f2.res.signed].filter((s) => s.t === 0);
  check(label + ': AUTO finishes free agency: ph cut; his signings are wish-list players (src wish) from the pool', f2.done && m.ph === 'cut' && signedMine.length >= 1 && signedMine.every((s) => s.src === 'wish' && wishFa.includes(s.id)));
  FULL.freeAgencyWith(Ll, [{ t: 0, wish: wishFa }], { humans: [0, 1] });
  parts = await C.readParts(cm.ad, lg, m, cache); Lf = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': after free agency every roster and the pool equal the local run', same(Lf.teams.map((t) => t.ro), Ll.teams.map((t) => t.ro)) && same(Lf.fa, Ll.fa) && Lf.ph === 'cut');

  // 4. ROSTER CHECK: a wrong cut entry is ignored (his team then WAITS), the right one is used
  const sur = (i) => Lf.teams[i].ro.length - 40, over = (i) => { const t = Lf.teams[i], mn = FULL.minOf(Lf.rules), left = {}; for (const p of t.ro) left[p.ps] = (left[p.ps] || 0) + 1; return sur(i); };
  const s0 = FULL.rosterSize ? sur(0) : 0;
  console.log('     roster check: surplus of team 1 = ' + s0 + ', of team 2 = ' + sur(1));
  const cutIds = (i) => { const t = Lf.teams[i], mn = FULL.minOf(Lf.rules), left = {}, out = []; for (const p of t.ro) left[p.ps] = (left[p.ps] || 0) + 1;
    for (const p of t.ro.slice().sort((a, b) => FULL.value(a, Lf.rules) - FULL.value(b, Lf.rules))) { if (out.length >= sur(i)) break; if (left[p.ps] > mn[p.ps]) { out.push(p.id); left[p.ps]--; } } return out; };
  if (s0 > 0) {
    await C.saveEntries(cm.ad, lg, { idx: 0, season: 1 }, { cut: cutIds(0).slice(1) });                   // one too few
    parts = await C.readParts(cm.ad, lg, m, cache); st = C.entryStatus(m, Lf, parts.teamDocs, parts.slots);
    check(label + ': entry status (ROSTER CHECK): a cut list of the wrong size does not count (waiting, flagged)', st.label === 'ROSTER CHECK' && st.rows[0].state === 'waiting' && st.rows[0].bad === true);
    const cbad = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
    m = w.store.docs.get(P.meta(lg)).data;
    check(label + ': ROSTER CHECK with a bad cut entry: it is ignored (reported), the step holds at his team, nothing breaks', cbad.held && cbad.ignored.length === 1 && cbad.ignored[0].t === 0 && cbad.res.pending[0].t === 0 && m.ph === 'cut');
    await C.saveEntries(cm.ad, lg, { idx: 0, season: 1 }, { cut: cutIds(0) });
    parts = await C.readParts(cm.ad, lg, m, cache); st = C.entryStatus(m, Lf, parts.teamDocs, parts.slots);
    check(label + ': a cut list of the right size is IN', st.rows[0].state === 'in' && st.rows[0].n === s0);
  }
  const lastEntries = w.store.docs.get(P.team(lg, 0)).data.of;
  const c1 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache });
  m = w.store.docs.get(P.meta(lg)).data;
  if (sur(1) > 0) check(label + ': ROSTER CHECK: stops at the friend (he has to cut ' + sur(1) + ' and made no entry)', c1.held && c1.res.pending[0].t === 1 && m.ph === 'cut');
  let c2 = c1; if (c1.held) { c2 = await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache, auto: true }); m = w.store.docs.get(P.meta(lg)).data; }
  FULL.cutWith(Ll, s0 > 0 ? [{ t: 0, ids: cutIds(0) }] : [], { humans: [0, 1] });
  check(label + ': AUTO finishes the roster check: season 2, ph reg, week 0, no draft record, rosters of 40', c2.done && m.season === 2 && m.ph === 'reg' && m.wk === 0 && m.dr === undefined && Ll.ssn === 2);
  parts = await C.readParts(cm.ad, lg, m, { weeks: {}, hist: {} }); const Ln = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
  check(label + ': the new season equals the local Full league (rosters, pool, history, retired list, schedule)', same(Ln.teams.map((t) => t.ro), Ll.teams.map((t) => t.ro)) && same(Ln.fa, Ll.fa) && same(Ln.hist, Ll.hist) && same(Ln.rtd, Ll.rtd) && same(Ln.sch, Ll.sch) && Ln.teams.every((t) => t.ro.length === 40) && FULL.checkFull(Ln).length === 0);
  const d0 = w.store.docs.get(P.team(lg, 0)).data;
  check(label + ': both team documents are clean for the new season (no entries), his YOUR PLAYERS lists the new players', d0.of === undefined && w.store.docs.get(P.team(lg, 1)).data.of === undefined && d0.yp.rk.length >= 3 && d0.ro.length === 40 && Object.keys(m.ts).length === n - 2);
  // the depth chart: he sets his own before game 1 (only ro changes, same size), the friend cannot set it for him
  const qbs = d0.ro.filter((p) => p.ps === 'QB');
  if (qbs.length >= 2) {
    const ro3 = d0.ro.map((p) => p.id === qbs[0].id ? Object.assign({}, p, { sl: qbs[1].sl }) : p.id === qbs[1].id ? Object.assign({}, p, { sl: qbs[0].sl }) : p);
    await cm.ad.update(P.team(lg, 0), { ro: ro3 });
    check(label + ': his depth chart: the owner swaps his two QBs by writing ro (same size): allowed; the friend cannot write it', await denied(() => fr.ad.update(P.team(lg, 0), { ro: ro3 })) && w.store.docs.get(P.team(lg, 0)).data.ro.find((p) => p.id === qbs[0].id).sl === qbs[1].sl);
    const fd = w.store.docs.get(P.team(lg, 1)).data;
    check(label + ': ... and the friend cannot add or drop a player of his own team', await denied(() => fr.ad.update(P.team(lg, 1), { ro: fd.ro.slice(1) })) && await denied(() => fr.ad.update(P.team(lg, 1), { ro: fd.ro.concat([fd.ro[0]]) })));
  }
  check(label + ': the next season plays: week 1 advances', (await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache: { weeks: {}, hist: {} } })).kind === 'advanced');
  console.log('     league document at the end ' + J(w.store.docs.get(P.meta(lg)).data).length + ' bytes; one human team document ' + J(w.store.docs.get(P.team(lg, 0)).data).length + ' bytes');
}

// ---------- the HQ page reads the linked Full league in every phase and shows who has made his entries ----------
console.log('\n== the page: POOL AND DRAFT of a linked Full league, phase by phase');
{
  const w = newWorld(); w.store.rules = 'full2';
  const cm = await google(w, GOOGLE_A), fr = await anon(w);
  const L0 = FULL.makeFullLeague(SEED, { rules, injuries: 'NORMAL' }); L0.nm = 'PAGE FULL';
  const lg = C.ENV.lg(), plan = C.planOf(L0, cm.uid, lg, C.ENV.now(), 2); await C.createLeague(cm.ad, plan);
  await C.takeSlot(cm.ad, lg, 0, cm.uid, 'CHIPPER'); await C.takeSlot(fr.ad, lg, 1, fr.uid, 'MIKE');
  const cache = { weeks: {}, hist: {} }; let m;
  const open = async () => {
    const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
    p.w.HTMLCanvasElement.prototype.getContext = () => null; await p.click('[data-view="fulloff"]'); return p;
  };
  for (;;) { m = w.store.docs.get(P.meta(lg)).data; const r = await C.advanceWeek(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), mode: 'sim', cache }); if (r.done) break; }
  let p = await open();
  check('page, season over: a linked Full league opens, POOL AND DRAFT says the commissioner opens the offseason on the phone; no entries table yet', p.state().m.linked && p.state().m.full && /OPEN THE OFFSEASON/.test(p.text()) && !p.$('#fullEntriesH') && p.errors.length === 0, p.errors.join('|'));
  await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(w.store.docs.get(P.meta(lg)).data), cache });
  p = await open(); const d0 = p.text();
  check('page, draft open: ENTRIES FOR THE DRAFT (2 WAITING), both players named, no entry yet; the draft order and the prospects show', !!p.$('#fullEntriesH') && /ENTRIES FOR THE DRAFT \(2 WAITING\)/.test(d0) && /CHIPPER/.test(d0) && /MIKE/.test(d0) && /no wish list yet/.test(d0) && /BEST PLAYERS LEFT/.test(d0), d0.slice(0, 200));
  const cls = w.store.docs.get(P.meta(lg)).data.dr.cls.map((x) => x.id);
  await C.saveEntries(fr.ad, lg, { idx: 1, season: 1 }, { dr: cls.slice(0, 4) });
  p = await open();
  check('page: after the friend saves a wish list, the page shows him IN (wish list of 4 prospects) and one WAITING', /ENTRIES FOR THE DRAFT \(1 WAITING\)/.test(p.text()) && /wish list of 4 prospects/.test(p.text()));
  m = w.store.docs.get(P.meta(lg)).data; await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache, auto: true });
  p = await open();
  check('page, free agency: ENTRIES FOR THE FREE AGENCY, both WAITING, the turns table and the pool show; the draft record stays (all picks made)', /ENTRIES FOR THE FREE AGENCY \(2 WAITING\)/.test(p.text()) && /FREE AGENCY TURNS/.test(p.text()) && /FREE AGENTS \(/.test(p.text()));
  m = w.store.docs.get(P.meta(lg)).data; await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache, auto: true });
  p = await open();
  check('page, roster check: ENTRIES FOR THE ROSTER CHECK shows who must cut and how many', /ENTRIES FOR THE ROSTER CHECK/.test(p.text()) && /must cut \d/.test(p.text()) && /ROSTER CHECK TURNS/.test(p.text()));
  m = w.store.docs.get(P.meta(lg)).data; await C.runFullStep(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), cache, auto: true });
  p = await open();
  check('page, new season: no entries table, "No offseason is open"; no page error; the TEAM page lists 40 players', !p.$('#fullEntriesH') && /No offseason is open/.test(p.text()) && p.errors.length === 0, p.errors.join('|'));
  await p.click('[data-view="standings"]'); p.state().selTeam = 0; await p.click('[data-view="team"]');
  check('page: the commissioner\'s team page (his own document: 40 players) opens without error', p.errors.length === 0 && /STARTERS AND BACKUPS/.test(p.text()));
}
process.exit(summary('HQ 0.15 linked Full leagues') ? 0 : 1);
