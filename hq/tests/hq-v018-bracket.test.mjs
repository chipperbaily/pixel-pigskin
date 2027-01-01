// HQ 0.18 (phone v2.67 parity): the BRACKET view of the playoffs (TABLE | BRACKET), the #rank numbers beside team names, custom no-ties leagues (TIES OFF:
// RANKING, playoffs by rank, conference playoffs). Look-only. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v018-bracket.test.mjs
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
    async finish() { for (let i = 0; i < 40; i++) { const m = (await ad.get(P.meta(plan.lg))).data; if (m.ph === 'done') return; await this.adv(1); } },
    async adv(n = 1) { for (let i = 0; i < n; i++) { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), mode: 'sim', cache: this.cache }); } },
    meta: async () => (await ad.get(P.meta(plan.lg))).data };
}
async function openIt(w) { const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#lgGrid [data-lg]'); return p; }
async function refresh(p, view) { await p.click('[data-view="open"]'); await p.click('#lgGrid [data-lg]'); await p.click('[data-view="' + view + '"]'); }
const stripRk = (t) => t.replace(/^#\d+ /, '');

const CASES = [
  { label: 'COLLEGE conf playoffs 4', spec: { preset: 'COLLEGE', confPlayoffs: 4 }, n: 60, me: 44, weeks: 12, confRounds: 2, ranking: 'TOP 25', groups: { conf: 6 } },
  { label: 'CUSTOM 24 TIES OFF, 4 conf, conf playoffs 4', spec: { teams: 24, conferences: 4, divisions: 0, games: 10, playoff: 8, noTie: true, confPlayoffs: 4 }, n: 24, me: 3, weeks: 10, confRounds: 2, ranking: 'RANKING', groups: { conf: 4 } },
  { label: 'CUSTOM 12 TIES OFF, by rank, 2x2 divisions', spec: { teams: 12, conferences: 2, divisions: 2, games: 8, playoff: 6, noTie: true, rankPlayoffs: true }, n: 12, me: 5, weeks: 8, confRounds: 0, ranking: 'RANKING', groups: { conf: 0 } },
  { label: 'CUSTOM 8 TIES OFF, one conference', spec: { teams: 8, conferences: 1, divisions: 0, games: 7, playoff: 4, noTie: true }, n: 8, me: 2, weeks: 7, confRounds: 0, ranking: 'RANKING', groups: { conf: 0 } },
  { label: 'CUSTOM 16 TIES ON', spec: { teams: 16, conferences: 2, divisions: 0, games: 8, playoff: 4 }, n: 16, me: 2, weeks: 8, confRounds: 0, ranking: null, groups: { conf: 0 } },
];
for (const K of CASES) {
  console.log('\n== ' + K.label);
  const w = newWorld(); w.store.rules = 'college';
  const ph = await phoneLeague(w, 'PH ' + K.label.slice(0, 30), K.spec, 424700 + K.n + K.me, K.me);
  const p = await openIt(w);
  await p.click('[data-view="league"]');
  let m = p.state().m;
  check(K.label + ': the ranking is ' + (K.ranking || 'absent (ties on)'), K.ranking ? (!!m.poll && p.$$('#main h2').some((h) => h.textContent === K.ranking)) : !m.poll && !/RANKING|TOP 25/.test(p.text()));
  await ph.adv(4);
  await refresh(p, 'standings'); m = p.state().m;
  if (K.ranking) {
    if (p.$$('#confTabs [data-conf="all"]').length) await p.click('#confTabs [data-conf="all"]');
    const top = m.poll.r[0];
    const rows = [...p.$$('#main table.tbl tbody tr')];
    const hit = rows.find((r) => /^#1 /.test(r.cells[1].textContent));
    check(K.label + ': standings: the best team of the ranking has "#1 " beside its name; names come after the number', !!hit && stripRk(hit.cells[1].textContent).startsWith(m.teams.find((t) => t.id === top).name));
    const nr = rows.filter((r) => /^#\d+ /.test(r.cells[1].textContent)).length;
    check(K.label + ': standings: only ranked teams carry a number (' + nr + ' of at most ' + Math.min(25, K.n) + ')', nr >= 1 && nr <= Math.min(25, K.n));
  } else check(K.label + ': standings: no rank numbers at all', !/^#\d+ /m.test([...p.$$('#main table.tbl tbody tr')].map((r) => r.cells[1].textContent).join('\n')));
  await p.click('[data-view="schedule"]');
  check(K.label + ': the schedule ' + (K.ranking ? 'has rank numbers in its team cells' : 'has none'), K.ranking ? [...p.$$('#main .gcard .gn')].some((c) => /#\d+ /.test(c.textContent)) : ![...p.$$('#main .gcard .gn')].some((c) => /^#\d+ /.test(c.textContent)));
  await ph.adv(K.weeks - 4);
  await refresh(p, 'league'); m = p.state().m;
  const P0 = m.po;
  check(K.label + ': the season is over: playoffs exist', !!P0);
  // default is TABLE
  check(K.label + ': TABLE is the default (no bracket board), both buttons exist', p.$$('#pvTabs button').length === 2 && p.$$('.bkboard').length === 0 && p.$$('#pvTabs [data-pv="t"][aria-pressed="true"]').length === 1);
  await p.click('#pvTabs [data-pv="b"]');
  let board = p.$$('.bkboard');
  check(K.label + ': BRACKET shows the board and keeps the choice', board.length === 1 && p.state().pv === 'b' && p.$$('#pvTabs [data-pv="b"][aria-pressed="true"]').length === 1);
  const groups = [...p.$$('.bksec')];
  const gt = groups.map((g) => g.querySelector('h3').textContent);
  if (K.confRounds) {
    check(K.label + ': conference brackets are shown, one per conference (' + K.groups.conf + '), each with ' + K.confRounds + ' round columns', gt.filter((t) => /CONFERENCE PLAYOFF$/.test(t)).length === K.groups.conf && groups.filter((g) => /CONFERENCE PLAYOFF$/.test(g.querySelector('h3').textContent)).every((g) => g.querySelectorAll('.bkc').length === K.confRounds));
    check(K.label + ': the national field is not set yet and the page says so', /The national field is set when the conference rounds are over/.test(p.text()));
  } else {
    check(K.label + ': one playoff section, first round columns present', groups.length >= 1 && groups[0].querySelectorAll('.bkc').length >= 1);
  }
  // first round is open: games are TO BE DECIDED or real teams; no scores yet
  check(K.label + ': nothing is played yet: no winner is marked', p.$$('.bkt.w').length === 0);
  // play everything
  if (K.confRounds) { await ph.adv(K.confRounds); await refresh(p, 'league'); await p.click('#pvTabs [data-pv="b"]'); m = p.state().m;
    check(K.label + ': after the conference rounds: winners are bold and have scores', p.$$('.bkt.w').length >= K.groups.conf && [...p.$$('.bkt.w .bksc')].every((s) => /^\d+$/.test(s.textContent)));
    check(K.label + ': the national playoff and the championship appear', [...p.$$('.bksec h3')].some((h) => /NATIONAL PLAYOFF|TEAM PLAYOFF/.test(h.textContent)) && [...p.$$('.bksec h3')].some((h) => h.textContent === 'CHAMPIONSHIP' || /NATIONAL/.test(h.textContent)));
  }
  await ph.finish();
  await refresh(p, 'league'); m = p.state().m; await p.click('#pvTabs [data-pv="b"]');
  const P2 = m.po;
  if (K.ranking) check(K.label + ': after the final the list says FINAL RANKING and the champion is number 1 (0.52, #987)', /FINAL RANKING\. The champion is number 1\./.test(p.text()) && m.poll.r[0] === P2.ch && !/picks the national playoff field/.test(p.text()), m.poll.w + ' ' + m.poll.r[0] + ' ' + P2.ch);
  check(K.label + ': the season is done: champion known', P2.done && P2.ch != null);
  const winners = [...p.$$('.bkt.w')];
  const final = P2.rounds[P2.total - 1];
  const fg = final.pairs[0], fr = fg.r;
  check(K.label + ': every played game has exactly one bold winner box (games with scores = winners)', [...p.$$('.bkg')].filter((g) => g.querySelector('.bksc') && /\d/.test(g.textContent.replace(/[^\d]/g, '')) && g.querySelectorAll('.bksc').length === 2 && [...g.querySelectorAll('.bksc')].every((x) => x.textContent !== '' && x.textContent !== 'BYE')).every((g) => g.querySelectorAll('.bkt.w').length === 1));
  const champName = m.teams.find((t) => t.id === P2.ch).name;
  check(K.label + ': the champion is bold in the last round column', winners.some((x) => x.textContent.includes(champName)) && fr && (fr.sc[0] > fr.sc[1] ? fg.h : fg.a) === P2.ch);
  const nTbd = p.$$('.bkg.tbd').length;
  check(K.label + ': nothing is left TO BE DECIDED when the season is done', nTbd === 0);
  const byes = P2.byes ? Object.keys(P2.byes).length : 0, cby = P2.cbyes ? Object.keys(P2.cbyes).length : 0;
  check(K.label + ': bye boxes shown = byes in the model (' + (byes + cby) + ')', p.$$('.bkg.bye').length === byes + cby);
  if (K.ranking) check(K.label + ': ranked teams carry #n in the bracket boxes too', [...p.$$('.bkn')].some((x) => /^#\d+ /.test(x.textContent)));
  else check(K.label + ': no # in the bracket boxes (no ranking)', ![...p.$$('.bkn')].some((x) => /^#\d+ /.test(x.textContent)));
  // back to TABLE: the old tables are there; the choice is remembered across a reload of the view
  await p.click('#pvTabs [data-pv="t"]');
  check(K.label + ': TABLE again: board gone, the round tables are back', p.$$('.bkboard').length === 0 && /SCORE/.test(p.text()) && p.state().pv === 't');
  await p.click('#pvTabs [data-pv="b"]'); await p.click('[data-view="team"]'); await p.click('[data-view="league"]');
  check(K.label + ': the choice stays BRACKET when you leave the league page and come back', p.$$('.bkboard').length === 1);
  if (K.ranking) { await p.click('[data-view="team"]'); check(K.label + ': a team page names the ranking (' + K.ranking + ')', new RegExp((K.ranking === 'TOP 25' ? 'Top 25' : 'Ranking') + ': #\\d+').test(p.text()) || m.poll.r.indexOf(p.state().selTeam) < 0); }
}

// the 8-team standard league: the old playoff (semifinals, final) as a board
console.log('\n== an 8-team league');
{
  const w = newWorld(); w.store.rules = 'college';
  const ph = await phoneLeague(w, 'PH EIGHT', null, 424801, 5);
  await ph.adv(2);
  const p = await openIt(w); await p.click('[data-view="league"]');
  await ph.finish(); await refresh(p, 'league');
  const m = p.state().m, P0 = m.po;
  check('8-team: the toggle exists and the old table is the default', p.$$('#pvTabs button').length === 2 && p.$$('.bkboard').length === 0);
  await p.click('#pvTabs [data-pv="b"]');
  const secs = [...p.$$('.bksec')];
  check('8-team: one PLAYOFF group with SEMIFINALS and PIGSKIN BOWL columns', secs.length === 1 && /SEMIFINALS/.test(secs[0].textContent) && /PIGSKIN BOWL/.test(secs[0].textContent) && secs[0].querySelectorAll('.bkc').length === 2);
  check('8-team: two semifinal boxes and one final box, winners bold', P0 && P0.ch != null && secs[0].querySelectorAll('.bkc')[0].querySelectorAll('.bkg').length === 2 && secs[0].querySelectorAll('.bkc')[1].querySelectorAll('.bkg').length === 1 && p.$$('.bkt.w').length === 3);
  check('8-team: no rank numbers (no ranking)', !m.poll && ![...p.$$('.bkn')].some((x) => /^#\d+ /.test(x.textContent)));
}
summary('HQ 0.18 bracket view, rank numbers, custom no-ties pages');
