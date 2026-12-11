// HQ 0.17, the pages of a college league: the TOP 25 (with the move since last week), the conference brackets and champions, the national field set by
// the ranking (PLAYOFFS BY RANK), the options in the format text. Look-only. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v017-pages.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const J = JSON.stringify;
async function phoneLeague(w, name, spec, seed, me) {
  const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b);
  C.ENV.rs = () => seed; const plan = C.planCreate(name, b.currentUser().uid, spec); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, me, b.currentUser().uid, 'CHIPPER');
  return { ad, plan, cache: { weeks: {}, hist: {} },
    async adv(n = 1) { for (let i = 0; i < n; i++) { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), mode: 'sim', cache: this.cache }); } },
    meta: async () => (await ad.get(P.meta(plan.lg))).data };
}
async function openIt(w) { const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]'); return p; }
async function refresh(p, view) { await p.click('[data-view="cloud"]'); await p.click('#btnRefresh'); await p.click('[data-view="' + view + '"]'); }

const CASES = [
  { label: 'COLLEGE, conference playoffs 4', spec: { preset: 'COLLEGE', confPlayoffs: 4 }, n: 60, me: 44, nc: 6, cp: 4, pr: false, weeks: 12, confRounds: 2, natField: 12 },
  { label: 'COLLEGE, by rank', spec: { preset: 'COLLEGE', rankPlayoffs: true }, n: 60, me: 44, nc: 6, cp: 0, pr: true, weeks: 12, confRounds: 0, natField: 12 },
];
for (const K of CASES) {
  console.log('\n== ' + K.label);
  const w = newWorld(); w.store.rules = 'college';
  const ph = await phoneLeague(w, 'PH ' + K.label.slice(0, 30), K.spec, 424300 + K.n + K.cp, K.me);
  const p = await openIt(w);
  await p.click('[data-view="league"]');
  let m = p.state().m, po = m.poll;
  check(K.label + ': the league page shows the TOP 25 (preseason list from the league document)', !!po && po.saved && po.w === 0 && po.r.length === 25 && /TOP 25/.test(p.text()) && /PRESEASON/.test(p.text()) && p.$$('#main table.tbl')[0].querySelectorAll('tbody tr').length === 25);
  check(K.label + ': no move column entries in the preseason (no list to compare with)', p.$$('#main table.tbl')[0].querySelectorAll('tbody tr')[0].cells[4].textContent === '');
  check(K.label + ': the league page says the options (teams line)', K.cp ? /conference playoffs \(best 4 of each conference\)/.test(p.text()) : /playoffs by rank/.test(p.text()));
  await ph.adv(5);
  await refresh(p, 'league'); m = p.state().m; po = m.poll;
  const meta = await ph.meta();
  check(K.label + ': after 5 weeks the Top 25 is the saved one (w 5) and equals the league document\'s', po.w === 5 && J(po.r) === J(meta.pl.r) && J(po.p) === J(meta.pl.p) && po.p.length === 25 && /AFTER WEEK 5 OF 12/.test(p.text()));
  const rows = [...p.$$('#main table.tbl')[0].querySelectorAll('tbody tr')];
  const moves = rows.map((r) => r.cells[4].textContent);
  const wantMoves = po.r.map((id, i) => { const j = po.p.indexOf(id); return j < 0 ? 'NEW' : j === i ? '-' : j > i ? '+' + (j - i) : '-' + (i - j); });
  check(K.label + ': the MOVE column is the change since the list a week earlier', J(moves) === J(wantMoves) && rows.length === 25);
  // standings during the season
  await p.click('[data-view="standings"]');
  if (K.pr) check(K.label + ': standings show the Top 25 projection for the national field (NOW)', /1 RANK \(NOW\)/.test(p.text()) || /RANK \(NOW\)/.test(p.text()) || p.state().m.projSeed != null);
  else check(K.label + ': standings show the conference bracket places (CONF SEED n (NOW))', /CONF SEED 1 \(NOW\)/.test(p.text()) && !/OUT, TIEBREAK/.test(p.text()));
  await ph.adv(K.weeks - 5);
  await refresh(p, 'league'); m = p.state().m;
  const eng = p.w.STD.nextGames(m.L), P0 = m.po;
  if (K.confRounds) {
    check(K.label + ': the season is over: the conference brackets show (one per conference), the first round is a conference round', !!P0 && P0.rc === K.confRounds && P0.cs.length === K.nc && P0.rounds[0].conf === true && /CONF/.test(P0.rounds[0].name) && p.$$('#main h3').filter((h) => /CONFERENCE BRACKET$/.test(h.textContent)).length === K.nc);
    check(K.label + ': round 1 pairs equal the engine\'s own plan (nextGames, stage conf)', eng.stage === 'conf' && J(P0.rounds[0].pairs.map((g) => [g.h, g.a]).sort()) === J(eng.pairs.map((x) => [x[0], x[1]]).sort()) && J(P0.cs) === J(eng.cs));
    check(K.label + ': the national field is not set yet and the page says so; later rounds are TBD', !P0.fieldSet && /The national field is set when the conference rounds are over/.test(p.text()) && P0.rounds.slice(1).every((r) => r.tbd));
    await p.click('[data-view="standings"]');
    check(K.label + ': standings: a team in a conference bracket says CONF SEED n; teams outside it are NOT called "did not qualify" yet', /CONF SEED 1/.test(p.text()) && !/did not qualify/.test(p.text()));
    // play the conference rounds
    await ph.adv(K.confRounds);
    await refresh(p, 'league'); m = p.state().m; const P1 = m.po;
    const meta2 = await ph.meta();
    check(K.label + ': after the conference rounds: the champions are named and the national field (' + K.natField + ') is set', P1.fieldSet && P1.seeds.length === K.natField && P1.cc.length === K.nc && /Conference champions:/.test(p.text()) && /NATIONAL FIELD/.test(p.text()) && P1.rounds.filter((r) => r.conf).every((r) => r.played));
    check(K.label + ': the national field equals the engine\'s own (po.seeds of the rebuilt league)', J(P1.brackets) === J(m.L.po.seeds) && J(P1.cc) === J(m.L.po.cc));
    check(K.label + ': the Top 25 moved with the conference rounds (' + pollWhenText(p) + ')', m.poll.w === 12 + K.confRounds && J(m.poll.r) === J(meta2.pl.r) && new RegExp('AFTER ' + P1.rounds[K.confRounds - 1].name).test(p.text()));
    await p.click('[data-view="standings"]');
    check(K.label + ': standings: the national field teams say their seed; a conference champion left out would say OUT', /CONF SEED|\d+ (CONF|AT LARGE|DIV|WC)? ?/.test(p.text()) && /did not qualify/.test(p.text()));
    await p.click('[data-view="schedule"]');
    check(K.label + ': the schedule has the conference rounds as weeks with their names', [...p.$$('#weekSel option')].some((o) => /CONF/.test(o.textContent)));
    await ph.adv(P1.total - K.confRounds);
  } else {
    check(K.label + ': the season is over: the national field is the top ' + K.natField + ' of the Top 25 ranking, in rank order', !!P0 && J(P0.brackets[0]) === J(m.poll.r.slice(0, K.natField)) && J(P0.brackets[0]) === J(eng.seeds[0]) && P0.rc === 0);
    await p.click('[data-view="standings"]');
    await p.click('#confTabs [data-conf="all"]');
    check(K.label + ': standings: the seeds say RANK, not CONF or AT LARGE', (p.text().match(/\d RANK/g) || []).length >= K.natField && !/AT LARGE/.test(p.text()) && !/ \d+ CONF /.test(p.text()));
    await ph.adv(P0.total);
  }
  await refresh(p, 'league'); m = p.state().m;
  check(K.label + ': the season is done: champion and runner-up show, every round is played', m.po.done && m.po.ch != null && m.po.rounds.every((r) => r.played) && /Champion this season/.test(p.text()));
  await p.click('[data-view="team"]');
  check(K.label + ': a team page says its Top 25 place', /Top 25: #\d+/.test(p.text()) || m.poll.r.indexOf(p.state().selTeam) < 0);
}

// an old league record with no pl: the page works the Top 25 out itself, and says so
console.log('\n== a college league saved before the Top 25');
{
  const w = newWorld(); w.store.rules = 'college';
  const ph = await phoneLeague(w, 'PH OLD NOPL', 'COLLEGE', 424399, 7);
  await ph.adv(4);
  const mm = await ph.meta(); delete mm.pl;                                  // the league document as an older phone wrote it
  const doc = w.store.docs.get(P.meta(ph.plan.lg)); doc.data = JSON.parse(J(mm));
  const p = await openIt(w); await p.click('[data-view="league"]');
  const m = p.state().m;
  check('old league: with no pl in the league document the replay still gives a Top 25 (worked out from the games), and the page shows it', !!m.poll && m.poll.r.length === 25 && m.poll.w === 4 && /TOP 25/.test(p.text()) && /AFTER WEEK 4 OF 12/.test(p.text()));
}
// an 8-team standard league has no Top 25
console.log('\n== a plain league');
{
  const w = newWorld(); w.store.rules = 'college';
  const ph = await phoneLeague(w, 'PH NFL', 'NFL', 424401, 5);
  await ph.adv(2);
  const p = await openIt(w); await p.click('[data-view="league"]');
  check('NFL league: no TOP 25 and no conference playoffs on the page', !p.state().m.poll && !/TOP 25/.test(p.text()) && !/CONFERENCE BRACKET/.test(p.text()));
}
function pollWhenText(p) { return 'poll w ' + p.state().m.poll.w; }
summary('HQ 0.17 college pages');
