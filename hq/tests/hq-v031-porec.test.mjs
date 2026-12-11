// HQ 0.31 (phone v2.91 parity): the W-L-T, PF, PA and DIF HQ shows include playoff games; order, seeds and CONF stay the regular season. Look-only.
// Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v031-porec.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
async function phoneLeague(w, name, spec, seed, me) {
  const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b);
  C.ENV.rs = () => seed; const plan = C.planCreate(name, b.currentUser().uid, spec); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, me, b.currentUser().uid, 'CHIPPER');
  const cache = { weeks: {}, hist: {} };
  return { ad, plan,
    async adv(n = 1) { for (let i = 0; i < n; i++) { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), mode: 'sim', cache }); } },
    meta: async () => (await ad.get(P.meta(plan.lg))).data };
}
async function openIt(w) { const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#lgGrid [data-lg]'); return p; }
async function refresh(p, view) { await p.click('[data-view="open"]'); await p.click('#lgGrid [data-lg]'); await p.click('[data-view="' + view + '"]'); }
const CASES = [
  { label: 'COLLEGE conf playoffs 4', spec: { preset: 'COLLEGE', confPlayoffs: 4 }, n: 60, me: 44, weeks: 12, poll: true },
  { label: 'CUSTOM 16 TIES ON', spec: { teams: 16, conferences: 2, divisions: 0, games: 8, playoff: 4 }, n: 16, me: 2, weeks: 8, poll: false },
  { label: '8 team league', spec: { teams: 8, conferences: 1, divisions: 0, games: 7, playoff: 4 }, n: 8, me: 2, weeks: 7, poll: false },
];
for (const K of CASES) {
  console.log('\n== ' + K.label);
  const w = newWorld(); w.store.rules = 'college';
  const ph = await phoneLeague(w, 'PH ' + K.label.slice(0, 30), K.spec, 913100 + K.n + K.me, K.me);
  await ph.adv(K.weeks - 1);
  const p = await openIt(w);
  await p.click('[data-view="standings"]');
  let m = p.state().m;
  check(K.label + ': before any playoff game: no extra record and no note', !m.hasPoRec && m.teams.every((t) => !t.rx) && !p.$('#poRecNote'));
  await ph.adv(1);
  await refresh(p, 'standings'); m = p.state().m;
  const base = m.stdRes.every((r) => r.wk < m.sched.length) ? { o: m.rank.order.join(','), pl: JSON.stringify(m.place) } : null;   /* regular season over, no playoff game yet */
  for (let i = 0; i < 3; i++) { try { await ph.adv(1); } catch (e) { break; } }       /* a few playoff steps (stops when the season is over) */
  await refresh(p, 'standings'); m = p.state().m;
  const nG = m.sched.length, po = m.stdRes.filter((r) => r.wk >= nG);
  check(K.label + ': there are playoff games in the results (' + po.length + ')', po.length >= 1);
  let ok = true, why = '';
  m.teams.forEach((t) => {
    const e = { w: t.rec.w, l: t.rec.l, t: t.rec.t, pf: t.rec.pf, pa: t.rec.pa };
    po.forEach((r) => { if (r.h === t.idx || r.a === t.idx) { const my = r.h === t.idx ? r.sc[0] : r.sc[1], th = r.h === t.idx ? r.sc[1] : r.sc[0]; e.pf += my; e.pa += th; if (my > th) e.w++; else if (my < th) e.l++; else e.t++; } });
    const g = t.rx; if (!g || g.w !== e.w || g.l !== e.l || g.t !== e.t || g.pf !== e.pf || g.pa !== e.pa) { ok = false; why = t.name + ' ' + JSON.stringify(g) + ' vs ' + JSON.stringify(e); }
  });
  check(K.label + ': every team: regular season + playoff games', ok, why);
  check(K.label + ': the note is on the page', !!p.$('#poRecNote') && /regular season/.test(p.$('#poRecNote').textContent));
  // the table shows the extended record; the league's own order is unchanged
  if (p.$$('#confTabs [data-conf="all"]').length) await p.click('#confTabs [data-conf="all"]');
  const rows = [...p.$$('#main table.tbl tbody tr')];
  let shown = 0, bad = '';
  rows.forEach((r) => { const nm = m.teams.find((t) => r.cells[1] && r.cells[1].textContent.replace(/^#\d+ /, '').startsWith(t.name)); if (!nm) return; const txt = [...r.cells].map((c) => c.textContent); const x = nm.rx; if (txt.includes(x.w + '-' + x.l + '-' + x.t)) shown++; else bad = nm.name + ' ' + txt.join('|'); });
  check(K.label + ': the table rows show the extended W-L-T (' + shown + ' of ' + rows.length + ')', shown > 0 && shown === rows.filter((r) => m.teams.some((t) => r.cells[1] && r.cells[1].textContent.replace(/^#\d+ /, '').startsWith(t.name))).length, bad);
  check(K.label + ': the order and place numbers are exactly what they were before the playoffs (regular season)', !base || (m.rank.order.join(',') === base.o && JSON.stringify(m.place) === base.pl));
  check(K.label + ': (a baseline was taken before the first playoff game: ' + (base ? 'yes' : 'no, playoffs had begun') + ')', true);
  const ex = m.teams.filter((t) => t.rx.pf !== t.rec.pf || t.rx.pa !== t.rec.pa).length;
  check(K.label + ': the league record t.rec is still the regular season (' + ex + ' teams differ from the extended one)', ex >= 2);
  if (K.poll) {
    await p.click('[data-view="league"]');
    const polltab = p.$('#poPollNote') || null;
    check(K.label + ': Top 25 says W-L includes the playoff games', !!polltab || /W-L includes the playoff games/.test(p.text()));
  }
}
summary('HQ 0.31 playoff games in the record');
