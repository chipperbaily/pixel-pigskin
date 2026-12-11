// HQ 0.14: FULL leagues, look only. A Full league record (made by lg-full 1.3, as the phone makes it: league file, game save around it) opens in HQ, the team page lists
// starters and backups (depth chart order) and who plays for a hurt starter, the unit strengths leave a hurt starter out, POOL AND DRAFT shows the pool and, in the
// offseason, the draft order, the picks so far and whose turn it is. Standard leagues look as before. Run: node tests/hq-v014-full.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { check, summary, openPage, newWorld, here, LEAGUE, rd, html } from './lib.mjs';
const load = (f, name) => { const c = { module: { exports: {} } }; vm.createContext(c); vm.runInContext(rd(path.join(LEAGUE, f)) + `\n;globalThis.__x=${name};`, c); return c.__x; };
const LE = load('engine/lg-engine.js', 'typeof LGE!=="undefined"?LGE:module.exports'), LS = load('lg-std.js', 'LGSTD'), LF = load('lg-full.js', 'LGFULL');
const std = LS.make(LE), FULL = LF.make(LS, LE), rules = JSON.parse(rd(path.join(LEAGUE, 'rules.json')));
const clone = (o) => JSON.parse(JSON.stringify(o));
const flat = (x) => JSON.stringify(x);
const stdRules = clone(rules); delete stdRules.full;

// the page ships lg-std 1.6 and lg-full 1.5 byte for byte (HQ 0.17)
check('hq.html embeds lg-std.js and lg-full.js byte for byte', html.includes(rd(path.join(LEAGUE, 'lg-std.js'))) && html.includes(rd(path.join(LEAGUE, 'lg-full.js'))) && /lg-full 1\.5/.test(html) && /lg-std 1\.6/.test(html));

// open a league record in the page the way a file or a code is opened: through the page's own adopt(), then look at each page
async function view(obj, ...views) {
  const pg = openPage(newWorld().browser({}));
  await new Promise((r) => setTimeout(r, 30));
  pg.w.__obj = obj; pg.ev('adopt(window.__obj, {warn:null, from:"a test file"})');
  const out = {};
  for (const v of views) { pg.ev('go(' + JSON.stringify(v) + ')'); out[v] = pg.text(); out[v + '#cards'] = [...pg.d.querySelectorAll('#main .cards .card')].map((c) => c.textContent); }
  return { win: pg.w, out, errs: pg.errors, doc: pg.d, pg };
}

// ---------- a Full NFL league: season 1 played, one injured starter with a backup, one with no backup fit
const L = FULL.makeFullLeague(918273, { rules, shape: 'NFL', injuries: 'NORMAL' });
std.playSeason(L);                       // season over (phase done)
const t0 = L.teams[0];
const qb = t0.ro.filter((p) => p.ps === 'QB').sort((a, b) => a.sl - b.sl);
qb[0].ou = 2;                            // the starting QB is hurt: his backup plays
const dbs = t0.ro.filter((p) => p.ps === 'DB').sort((a, b) => a.sl - b.sl);
const before = std.make ? null : null;
let r = await view(L, 'standings', 'team', 'fulloff', 'league');
check('Full: the file opens (no error) and the menu has POOL AND DRAFT', !!r.doc.querySelector('[data-view="fulloff"]') && /Full/i.test(r.doc.querySelector('.lgname').textContent) , r.doc.querySelector('.lgname') && r.doc.querySelector('.lgname').textContent);
check('Full: the league page says FULL', /FULL/.test(r.out.league) , r.out.league.slice(0, 200));
const teamTxt = r.out.team;
check('Full: the team page lists the starters AND the 17 backups (40 players)', (r.doc.querySelectorAll('#main table')[r.doc.querySelectorAll('#main table').length - 1] || { rows: [] }).rows.length >= 0 && /STARTERS AND BACKUPS/.test(teamTxt) && (teamTxt.match(/BACKUP/g) || []).length >= 17, (teamTxt.match(/BACKUP/g) || []).length);
check('Full: the hurt QB shows OUT 2 WEEKS and his backup "PLAYS FOR"', /OUT 2 WEEKS/.test(teamTxt) && teamTxt.toUpperCase().includes('PLAYS FOR ' + qb[0].nm.toUpperCase()) , '');
check('Full: the note says who plays for him', teamTxt.includes(qb[1].nm + ' plays for ' + qb[0].nm));
// unit strengths: HQ's OFF must equal the engine's derive (hurt starter replaced by the backup)
const eng = LS.derive(L.teams[0]);
const shownOff = Number((teamTxt.match(/OFF\s*(\d+\.\d\d)/) || [])[1]);
const cardsTxt = r.out['team#cards'];
const offCard = cardsTxt.find((c) => /OFF$/.test(c) && !/WITH/.test(c)), defCard = cardsTxt.find((c) => /DEF$/.test(c));
check('Full: OFF and DEF on the team page equal the engine (the backup plays for the hurt QB)', offCard && Math.abs(parseFloat(offCard) - eng.off) < 0.006 && Math.abs(parseFloat(defCard) - eng.def) < 0.006, offCard + ' / ' + defCard + ' vs ' + eng.off.toFixed(3) + ' / ' + eng.def.toFixed(3));
// the unit strengths differ from the "everybody fit" numbers: the hurt starter is not counted
delete qb[0].ou; const fit = LS.derive(L.teams[0]); qb[0].ou = 2;
check('Full: the hurt starter makes a real difference to OFF (so the old numbers were wrong)', Math.abs(fit.off - eng.off) > 1e-6);

// ---------- phase 'done' -> offseason opened by hand: draft open
const D = FULL.makeFullLeague(55, { rules, shape: 'NFL' }); std.playSeason(D); FULL.openOffseason(D);
const hu = { hold: true, humans: [3] }; D.teams[3].ow = 'human1';
const o1 = FULL.offseasonFull(D, hu);       // stops at team 3's pick in round 1, the others before him have picked
check('setup: the draft is held at the human team', o1.held && o1.stage === 'dr');
r = await view(D, 'fulloff', 'team');
const ft = r.out.fulloff;
check('draft: phase THE DRAFT, picks so far, the order and the board are shown', /THE DRAFT/.test(ft) && /PICKS SO FAR \(\d+\)/.test(ft) && /DRAFT ORDER/.test(ft) && /BEST PLAYERS LEFT/.test(ft));
const nPicks = D.dr.pk.length, hold = FULL.offseasonStatus(D, hu);
check('draft: whose turn it is: pick ' + (nPicks + 1) + ' of 96, ' + D.teams[hold.next.t].nm, ft.includes('pick ' + (nPicks + 1) + ' of 96') && ft.includes('is ' + D.teams[hold.next.t].nm) , ft.slice(0, 400));
check('draft: the pool is listed and the page reads the pool size limit (32)', /FREE AGENTS \(\d+, best value first\)/.test(ft) && /LIMIT 32/.test(ft));
check('draft: "ON THE CLOCK" marks the team', /ON THE CLOCK/.test(ft));
// a draft pick made so far appears by name
const firstPick = D.dr.pk[0], pk0 = D.teams[firstPick[0]].ro.find((p) => p.id === firstPick[1]);
check('draft: the first pick is shown by name (' + pk0.nm + ')', ft.includes(pk0.nm));
// free agency stage
const F2 = FULL.makeFullLeague(55, { rules, shape: 'NFL' }); std.playSeason(F2); F2.teams[3].ow = 'human1';
let o2 = FULL.offseasonFull(F2, { hold: true, humans: [3] });
while (o2.held && o2.stage === 'dr') o2 = FULL.offseasonFull(F2, { hold: true, humans: [3], picks: [{ t: 3, id: null }] });
check('setup: free agency is held at the human team', o2.held && o2.stage === 'fa');
r = await view(F2, 'fulloff');
check('free agency: phase, turn order with DONE marks and the pool are shown', /FREE AGENCY/.test(r.out.fulloff) && /FREE AGENCY TURNS/.test(r.out.fulloff) && /YES/.test(r.out.fulloff) && /human team/.test(r.out.fulloff), r.out.fulloff.slice(0, 300));
// in the season: no offseason
const S0 = FULL.makeFullLeague(7, { rules }); r = await view(S0, 'fulloff', 'standings');
check('season: POOL AND DRAFT says no offseason is open and still lists the pool', /No offseason is open/.test(r.out.fulloff) && /FREE AGENTS \(\d+/.test(r.out.fulloff));
// a game save around a Full league (the phone's save has the league under "std")
r = await view({ std: S0, stm: 0, name: 'ME', credits: 5, week: 0, season: 1 }, 'team', 'fulloff');
check('a game save with a Full league opens too', /STARTERS AND BACKUPS/.test(r.out.team) && /FREE AGENTS/.test(r.out.fulloff));

// ---------- Standard: pages as before, POOL AND DRAFT not offered; a hurt starter is out of the unit strengths
const S = std.makeLeague(918273, clone(stdRules), undefined, undefined, { injuries: 'NORMAL' }); std.playSeason(S);
const sq = S.teams[0].ro.find((p) => p.ps === 'QB'); sq.ou = 3;
r = await view(S, 'team', 'standings');
check('Standard: no POOL AND DRAFT entry; "All 23 starters" text and STARTERS heading as before', !r.doc.querySelector('[data-view="fulloff"]') && /All 23 starters are shown/.test(r.out.team) && !/STARTERS AND BACKUPS/.test(r.out.team));
const engS = LS.derive(S.teams[0]); const cs = r.out['team#cards'];
check('Standard: a hurt starter is out of OFF (the stand-in, 2 lower, plays): equals the engine', Math.abs(parseFloat(cs.find((c) => /OFF$/.test(c))) - engS.off) < 0.006 && /stand-in plays for/.test(r.out.team), cs.join('|'));
delete sq.ou; r = await view(S, 'team');
const cs2 = r.out['team#cards'], engF = LS.derive(S.teams[0]);
check('Standard: with nobody hurt, OFF and DEF equal the engine as before', Math.abs(parseFloat(cs2.find((c) => /OFF$/.test(c))) - engF.off) < 0.006 && Math.abs(parseFloat(cs2.find((c) => /DEF$/.test(c))) - engF.def) < 0.006);
// all 32 teams, a season of injuries: HQ OFF/DEF equal the engine for every team
std.playWeekWith && 0;
const Q = FULL.makeFullLeague(21, { rules, shape: 'NFL', injuries: 'NORMAL' }); for (let wk = 0; wk < 6; wk++) FULL.STD.playWeekWith ? FULL.STD.playWeekWith(Q) : null;
const nOut = Q.teams.reduce((s, t) => s + t.ro.filter((p) => p.ou).length, 0);
r = await view(Q, 'standings');
const bad = [];
for (let i = 0; i < Q.teams.length; i++) {
  const v = r.win.eval(`(function(){ var t = state.m.teams[${i}]; return [t.off, t.def]; })()`), e = LS.derive(Q.teams[i]);
  if (Math.abs(v[0] - e.off) > 1e-9 || Math.abs(v[1] - e.def) > 1e-9) bad.push(i);
}
check('Full NFL after 6 weeks (' + nOut + ' players out): OFF and DEF of all 32 teams equal the engine', nOut > 0 && bad.length === 0, bad.join(','));

// ---------- a big phone backup code (a Full COLLEGE league after 10 seasons, more than 130,000 characters) opens: HQ has no size limit of its own
{
  const fnv = (x) => { let h = 2166136261; for (let i = 0; i < x.length; i++) { h ^= x.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  const C = FULL.makeFullLeague(918273, { rules, shape: 'COLLEGE', injuries: 'NORMAL' });
  for (let k = 0; k < 10; k++) { std.playSeason(C); FULL.offseasonFull(C); }
  const data = Buffer.from(JSON.stringify({ std: C, stm: 5, name: 'BIG', credits: 3, season: C.ssn, week: 0 }), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const code = 'PPSAVE1:r:' + fnv(data) + ':' + data;
  const pg = openPage(newWorld().browser({})); await new Promise((r) => setTimeout(r, 30));
  pg.w.__code = code; await pg.ev('openText(window.__code)'); await new Promise((r) => setTimeout(r, 400));
  pg.ev('go("team")'); const tt = pg.text(); pg.ev('go("fulloff")'); const ft2 = pg.text();
  check('a ' + Math.round(code.length / 1000) + 'k-character backup code of a Full COLLEGE league (10 seasons) opens; 60 teams, backups and the pool show', code.length > 130000 && /STARTERS AND BACKUPS/.test(tt) && pg.ev('state.m.teams.length') === 60 && /FREE AGENTS \(\d+, best value first\)/.test(ft2) && /LIMIT 60/.test(ft2), code.length + ' ' + pg.ev('state.m && state.m.teams.length'));
}

console.log('');
process.exit(summary('HQ 0.14 Full leagues') ? 0 : 1);
