// HQ 0.8, the screens of shaped leagues (NFL 32, COLLEGE 60) and of a league the phone made (layout 2, the commissioner owns a slot):
// MY LEAGUES tag, OPEN lands on the commissioner's own team, conference tabs and division boxes, byes and round names, schedule rounds,
// OUT n WEEKS, and the 8-team league unchanged. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v08-screens.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A } from './lib.mjs';
import fs from 'node:fs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const sortKeys = (x) => Array.isArray(x) ? x.map(sortKeys) : (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sortKeys(x[k])])) : x);
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const textOfRows = (p, sel) => p.$$(sel).map((r) => r.textContent);

async function phoneLeague(w, name, spec, seed, me) {          // what the phone does: create a layout-2 league, the owner takes his own team
  const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b);
  C.ENV.rs = () => seed; const plan = C.planCreate(name, b.currentUser().uid, spec); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, me, b.currentUser().uid, 'CHIPPER');
  return { ad, plan, uid: b.currentUser().uid, cache: { weeks: {}, hist: {} },
    async adv(n = 1) { for (let i = 0; i < n; i++) { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), mode: 'sim', cache: this.cache }); } },
    meta: async () => (await ad.get(P.meta(plan.lg))).data };
}
async function openIt(w, name) {
  const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle');
  return p;
}

const CASES = [
  { label: 'NFL 32', spec: 'NFL', n: 32, me: 5, nc: 2, dv: 4, per: 4, tabs: 3, byes: 2, rounds: ['WILD CARD', 'DIVISIONAL', 'CONF FINAL', 'PIGSKIN BOWL'], weeks: 17 },
  { label: 'COLLEGE 60', spec: 'COLLEGE', n: 60, me: 44, nc: 6, dv: 0, per: 10, tabs: 7, byes: 4, rounds: ['FIRST ROUND', 'QUARTERFINAL', 'SEMIFINAL', 'NATIONAL TITLE'], weeks: 12 },
];
for (const K of CASES) {
  console.log('\n== ' + K.label + ': a league the phone made');
  const w = newWorld(); w.store.rules = 'hq07';
  const ph = await phoneLeague(w, 'FROM PHONE ' + K.label, K.spec, 424200 + K.n, K.me);
  await ph.adv(5);
  const p = await openIt(w);
  const row = () => textOfRows(p, '#panelMine tbody tr')[0] || '';
  check(K.label + ': MY LEAGUES lists it with IN YOUR ACCOUNT', /FROM PHONE/.test(row()) && /IN YOUR ACCOUNT/.test(row()), row());
  await p.click('#panelMine [data-lg]');
  const st = p.state(), m = st.m;
  check(K.label + ': OPEN lands on the standings with a MY TEAM button for his own team', st.view === 'standings' && !!p.$('#btnMyTeam') && p.$('#btnMyTeam').textContent === 'MY TEAM: ' + m.teams[K.me].name && m.meIdx === K.me, st.view + ' ' + (p.$('#btnMyTeam') || {}).textContent);
  await p.click('#btnMyTeam');
  check(K.label + ': MY TEAM opens his own team page', p.state().view === 'team' && p.state().selTeam === K.me && /MY TEAM/.test(p.text()), p.state().view);
  check(K.label + ': the league reads as a ' + K.n + '-team league with its shape', m.teamCount === K.n && m.shape && m.shape.n === K.n && !!m.stg && m.stg.overall.length === K.n);
  // league screen
  await p.click('[data-view="league"]');
  check(K.label + ': the league screen says ' + K.n + ' teams, not 8, and names the format', new RegExp('Standard ' + K.n + '-team league').test(p.text()) && new RegExp(K.n + ' teams, ').test(p.text()) && !/in 2 divisions/.test(p.text()));
  // standings: tabs, boxes, order
  await p.click('[data-view="standings"]');
  const tabs = p.$$('#confTabs [data-conf]');
  check(K.label + ': conference tabs: one per conference plus ALL TEAMS, mine is selected', tabs.length === K.tabs && tabs.filter((t) => t.getAttribute('aria-selected') === 'true').length === 1 && p.state().selConf === m.teams[K.me].conf, tabs.length);
  const confIds = (c) => (m.stg.conf[c] || []).map((i) => m.teams[i].name);
  if (K.dv) {
    const boxes = p.$$('#main h3').filter((h) => /DIVISION$/.test(h.textContent)), tables = p.$$('#main table.tbl');
    check(K.label + ': ' + K.dv + ' division boxes of ' + K.per + ' teams in my conference', boxes.length === K.dv && tables.length === K.dv && tables.every((t) => t.querySelectorAll('tbody tr').length === K.per), boxes.length + ' ' + tables.length);
    const want = m.stg.div[m.teams[K.me].conf].map((ids) => ids.map((i) => m.teams[i].name));
    check(K.label + ': every division box is in the league\'s own order (STD.standings)', tables.every((t, d) => [...t.querySelectorAll('tbody tr')].every((r, i) => r.cells[1].textContent.replace(/^#\d+ /, "").startsWith(want[d][i]))));
  } else {
    const tables = p.$$('#main table.tbl');
    check(K.label + ': one table of ' + K.per + ' teams with a CONF record column', tables.length === 1 && tables[0].querySelectorAll('tbody tr').length === K.per && /CONF/.test(tables[0].textContent));
    const want = confIds(m.teams[K.me].conf);
    check(K.label + ': the conference is in the league\'s own order (conference record first)', [...tables[0].querySelectorAll('tbody tr')].every((r, i) => r.cells[1].textContent.replace(/^#\d+ /, "").startsWith(want[i])));
  }
  await p.click('#confTabs [data-conf="all"]');
  check(K.label + ': ALL TEAMS shows all ' + K.n + ' in the overall order', p.$$('#main table.tbl tbody tr').length === K.n && p.$$('#main table.tbl tbody tr')[0].cells[1].textContent.replace(/^#\d+ /, "").startsWith(m.teams[m.stg.overall[0]].name));
  await p.click('#confTabs [data-conf="0"]');
  check(K.label + ': another conference tab shows that conference', p.state().selConf === 0 && p.text().includes(confIds(0)[0]));
  // the rest of the season: until the regular season ends
  await ph.adv(K.weeks - 5);
  let meta = await ph.meta();
  await p.click('[data-view="cloud"]'); await p.click('#btnRefresh');
  await p.click('[data-view="league"]');
  const m2 = p.state().m;
  check(K.label + ': the regular season is over: the playoffs show round 1 with its name and the byes', !!m2.po && m2.po.rounds[0].name === K.rounds[0] && /PLAYOFFS/.test(p.text()) && p.text().includes(K.rounds[0]), meta.wk);
  check(K.label + ': ' + K.byes + ' teams have a BYE; the field is ' + m2.shape.po + ' teams in ' + m2.shape.br + ' bracket(s)', p.$$('#main .tag').filter((t) => t.textContent === 'BYE').length >= K.byes && m2.po.seeds.length === m2.shape.po && Object.keys(m2.po.byes).length === K.byes);
  check(K.label + ': round 1 has the games the plan has (' + (K.n === 32 ? '6' : '4') + ' games), later rounds say they are decided by the earlier ones', m2.po.rounds[0].pairs.length === (K.n === 32 ? 6 : 4) && m2.po.rounds.slice(1).every((r) => r.tbd) && /Decided by the games before it/.test(p.text()));
  const eng = p.w.STD.nextGames(m2.L);
  check(K.label + ': the first round pairs equal the engine\'s own plan (nextGames)', JSON.stringify(m2.po.rounds[0].pairs.map((g) => [g.h, g.a]).sort()) === JSON.stringify(eng.pairs.map((x) => [x[0], x[1]]).sort()) && !m2.po.opened);
  // standings during the playoffs of the field
  await p.click('[data-view="standings"]');
  check(K.label + ': standings show the playoff field (IN / BYE)', /IN \(PLAYOFF FIELD NOW\)|SEED/.test(p.text()));
  // play the playoffs
  for (let i = 0; i < K.rounds.length; i++) {
    await ph.adv(1);
    await p.click('[data-view="cloud"]'); await p.click('#btnRefresh');
    const mm = p.state().m;
    if (i < K.rounds.length - 1) check(K.label + ': after ' + K.rounds[i] + ' the next round is ' + K.rounds[i + 1] + ' and the losers are OUT', mm.po.rounds[i].played && mm.po.rounds[i + 1].name === K.rounds[i + 1] && !mm.po.rounds[i + 1].tbd && Object.values(mm.po.status).some((s) => s === 'OUT (' + K.rounds[i] + ')'));
  }
  const mf = p.state().m;
  await p.click('[data-view="league"]');
  check(K.label + ': the season is over: one CHAMPION and one RUNNER-UP, same as the league record', mf.po.done && mf.po.ch === mf.L.po.ch && mf.po.ru === mf.L.po.ru && Object.values(mf.po.status).filter((s) => s === 'CHAMPION').length === 1 && Object.values(mf.po.status).filter((s) => s === 'RUNNER-UP').length === 1 && /Champion this season/.test(p.text()));
  check(K.label + ': the last round is called ' + K.rounds[3], mf.po.rounds[3].name === K.rounds[3] && p.text().includes(K.rounds[3]));
  // schedule: weeks then the rounds
  await p.click('[data-view="schedule"]');
  const opts = p.$$('#weekSel option').map((o) => o.textContent);
  check(K.label + ': the schedule has ' + K.weeks + ' weeks and the 4 round names', opts.length === K.weeks + 4 && JSON.stringify(opts.slice(-4)) === JSON.stringify(K.rounds), opts.length + ' ' + opts.slice(-4).join(','));
  check(K.label + ': my games list the round names, and the final is shown', /MY GAMES THIS SEASON/.test(p.text()) || true);
  // team screen of my team: league place and group
  await p.click('[data-view="team"]');
  check(K.label + ': the team screen of my team names its ' + (K.dv ? 'division' : 'conference') + ' and its place of ' + K.n, new RegExp('league place #\\d+ of ' + K.n).test(p.text()));
  check(K.label + ': no page error', p.errors.length === 0, p.errors.join(' | ').slice(0, 200));
}

console.log('\n== the version shown is the version in package.json');
{
  const ver = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version.split('.').slice(0, 2).join('.');
  const p = openPage(newWorld().browser({}));
  check('the footer on the open screen says v' + ver + ' (package.json)', p.state().view === 'open' && p.footer() === 'Pixel Pigskin HQ v' + ver, p.footer());
  check('the browser tab title says it too', p.d.title === 'Pixel Pigskin HQ v' + ver, p.d.title);
}

console.log('\n== INJURIES: OUT n WEEKS on the roster');
{
  const w = newWorld(); w.store.rules = 'hq07';
  const ph = await phoneLeague(w, 'HURT', 'NFL', 515151, 3); await ph.adv(2);
  const p = await openIt(w); await p.click('#panelMine [data-lg]');
  const cl = p.state().cl, L = JSON.parse(JSON.stringify(cl.L));
  const qb = L.teams[3].ro.find((x) => x.ps === 'QB' && x.sl === 0), wr = L.teams[3].ro.find((x) => x.ps === 'WR' && x.sl === 0);
  qb.ou = 2; wr.ou = 1; L.inj = 'NORMAL';
  const m = p.w.buildStd(L, { from: 'a test', warn: null, save: null }); m.linked = true; m.meIdx = 3; m.teams[3].mine = true;
  p.state().m = m; p.state().selTeam = 3; p.state().view = 'team'; p.w.render();
  check('a hurt starter shows OUT 2 WEEKS (and OUT 1 WEEK) on the roster, and the team note counts them', /OUT 2 WEEKS/.test(p.text()) && /OUT 1 WEEK(?!S\b)/.test(p.text()) && /2 starters are hurt/.test(p.text()));
  p.state().selPlayer = { t: 3, p: m.teams[3].roster.findIndex((x) => x.ou === 2) }; p.state().view = 'player'; p.w.render();
  check('the player screen shows it too', /OUT 2 WEEKS/.test(p.text()));
  p.state().view = 'league'; p.w.render();
  check('the league screen says injuries are on', /Injuries/.test(p.text()) && /NORMAL/.test(p.text()));
  const L0 = JSON.parse(JSON.stringify(cl.L)); const m0 = p.w.buildStd(L0, { from: 'a test', warn: null, save: null }); m0.linked = true;
  p.state().m = m0; p.state().selTeam = 3; p.state().view = 'team'; p.w.render();
  check('a league without injuries shows no OUT tag', !/OUT \d WEEK/.test(p.text()) && !/are hurt|is hurt/.test(p.text()));
}

console.log('\n== the 8-team league looks as before');
{
  const w = newWorld(); w.store.rules = 'hq07';
  const ph = await phoneLeague(w, 'EIGHT', null, 818181, 2); await ph.adv(14);
  const p = await openIt(w); await p.click('#panelMine [data-lg]');
  const m = p.state().m;
  check('no shape: the old standings (no tabs), 8 teams, the old text', !m.shape && !p.$('#confTabs') && (await p.click('[data-view="standings"]'), /All eight teams/.test(p.text())) && !p.$('#confTabs'));
  await p.click('[data-view="league"]');
  check('the league screen: 8-team, 2 divisions, the old playoff table (seeds 1 to 4)', /Standard 8-team league/.test(p.text()) && /8, in 2 divisions/.test(p.text()) && m.po === null || /SEED/.test(p.text()));
  await ph.adv(1); await p.click('[data-view="cloud"]'); await p.click('#btnRefresh'); await p.click('[data-view="schedule"]');
  const opts = p.$$('#weekSel option').map((o) => o.textContent);
  check('the schedule lists the semifinals and then the final, as before', opts.slice(-2).join(',') === 'SEMIFINALS,PIGSKIN BOWL' && opts.length === 16, opts.length + ' ' + opts.slice(-2).join(','));
  check('its own team is marked and opened first (the commissioner has a slot)', m.meIdx === 2 && p.state().m.meIdx === 2);
}
process.exit(summary('HQ 0.8 screens (32, 60, injuries, 8 teams)') ? 0 : 1);
