// HQ 0.44 (board #309): hq.html built from the League home (lg-std 1.12, lg-full 1.8, lg-cloud 1.7); the LEAGUE page says AGING and GAME ENGINE. Sandbox only. Run: node tests/hq-v044-league.test.mjs
process.env.TZ = 'America/New_York';
import path from 'node:path';
import { check, summary, html, rd, LEAGUE, loadCloud, openPage, newWorld, GOOGLE_A } from './lib.mjs';
for (const f of ['engine/lg-engine.js', 'lg-std.js', 'lg-full.js', 'cloud/lg-cloud.js']) check('hq.html holds the home\'s ' + f + ' byte for byte', html.includes(rd(path.join(LEAGUE, f))));
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
async function league(change, weeks, spec) {
  const w = newWorld(); w.store.rules = 'college';
  const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const uid = b.currentUser().uid;
  const ad = C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
  C.ENV.rs = () => 909090; const plan = C.planCreate('L44', uid, spec || { teams: 8, conferences: 2, divisions: 0, games: 6, playoff: 4 });
  await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, uid, 'CHIPPER');
  const cache = { weeks: {}, hist: {} };
  for (let i = 0; i < weeks; i++) { const m = (await ad.get(P.meta(plan.lg))).data; if (m.ph === 'done') break; await C.advanceWeek(ad, plan.lg, { uid, expect: { season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt }, mode: 'sim', cache }); }
  const d = w.store.docs.get(P.meta(plan.lg)); if (change) change(d.data);
  const before = JSON.stringify([...w.store.docs]);
  const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); if (p.$('#lgGrid [data-lg]')) await p.click('#lgGrid [data-lg]');
  return { p, w, before };
}
const ruled = (f) => (m) => { const r = JSON.parse(m.rules); f(r); m.rules = JSON.stringify(r); };
const lines = async (p) => { await p.click('[data-view="league"]'); return p.text(); };
{ const { p, w, before } = await league(null, 3); const t = await lines(p);
  check('a plain league: Aging ON, Game engine PIXEL', /Aging\s*ON/.test(t) && /Game engine\s*PIXEL/.test(t));
  check('looking wrote nothing', JSON.stringify([...w.store.docs]) === before); check('no page error', !p.errors.length, p.errors.join('|').slice(0, 200)); }
{ const { p } = await league((m) => { ruled((r) => { r.age = false; })(m); m.opts = Object.assign({}, m.opts, { eng: 'new', av: '5.81' }); }, 3); const t = await lines(p);
  check('aging off and GRIDIRON shows', /Aging\s*OFF/.test(t) && /Game engine\s*GRIDIRON/.test(t)); check('no page error (off, GRIDIRON)', !p.errors.length, p.errors.join('|').slice(0, 200)); }
{ const { p } = await league(ruled((r) => { delete r.aging; }), 3); const t = await lines(p);
  check('a league saved with the older rules still opens', !!p.state().m && /Aging\s*ON/.test(t) && !p.errors.length, p.errors.join('|').slice(0, 200)); }
{ const { p } = await league(null, 40, { teams: 24, conferences: 4, divisions: 0, games: 10, playoff: 8, noTie: true, confPlayoffs: 4 }); const m = p.state().m;
  check('a finished by-rank league opens with a champion', !!m && m.po && m.po.ch != null && !p.errors.length, p.errors.join('|').slice(0, 200)); }
{ const { p } = await league((m) => { m.opts = Object.assign({}, m.opts, { mv: 1 }); }, 2);
  check('a league still being moved to the account does not open, and nothing breaks', !p.state().m && !p.errors.length, p.errors.join('|').slice(0, 200)); }
process.exit(summary('HQ 0.44 league files') ? 0 : 1);
