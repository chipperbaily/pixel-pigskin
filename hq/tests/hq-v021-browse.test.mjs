// HQ 0.21: click a game / team / player and see its stats, in tabs. Look-only. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v021-browse.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, html } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const w = newWorld(); w.store.rules = 'college';
const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b);
C.ENV.rs = () => 777001; const plan = C.planCreate('STUDY LEAGUE', b.currentUser().uid, { teams: 16, conferences: 2, divisions: 0, games: 8, playoff: 4 }); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, b.currentUser().uid, 'CHIPPER');
const cache = { weeks: {}, hist: {} };
const adv = async (n) => { for (let i = 0; i < n; i++) { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), mode: 'sim', cache }); } };
await adv(5);
let writes = 0; const sdk = w.browser({ google: GOOGLE_A });
for (const k of ['setDoc', 'updateDoc', 'deleteDoc', 'addDoc', 'writeBatch', 'runTransaction']) { const f = sdk.X[k]; sdk.X[k] = (...a) => { writes++; return f ? f.apply(sdk.X, a) : undefined; }; }
const p = openPage(sdk); await p.click('#btnGoogle'); await p.click('#lgGrid [data-lg]');
const txt = (s) => (p.$(s) || { textContent: '' }).textContent;

console.log('\n== the tabs of a league');
{
  const tabs = p.$$('#menu .subnav .tab').map((x) => x.textContent.trim());
  check('tabs: ALL LEAGUES, STANDINGS, SCHEDULE, TEAMS, PLAYERS, STATS, LEAGUE, CHAMPIONS', tabs.join() === 'ALL LEAGUES,STANDINGS,SCHEDULE,TEAMS,PLAYERS,STATS,LEAGUE,CHAMPIONS', tabs.join());
  check('pages are not wider than 1180px', /main\{flex:1;padding:22px 28px 30px;max-width:1180px/.test(html));
}
console.log('\n== SCHEDULE: weeks and clickable games');
await p.click('#menu [data-view="schedule"]');
{
  check('week chips (not a slider) and game cards', p.$$('#weekChips .chip').length >= 8 && p.$$('#gameGrid .gcard').length >= 4 && !p.$('#weekSel'), p.$$('#weekChips .chip').length + ' ' + p.$$('#gameGrid .gcard').length);
  await p.click('#weekChips [data-week="1"]');
  check('a chip opens that week', /WEEK 2/.test(txt('#main h2')), txt('#main h2'));
  const card = p.$$('#gameGrid .gcard').find((c) => /FINAL/.test(c.textContent)); const id = card.getAttribute('data-game');
  await p.click('#gameGrid [data-game="' + id + '"]');
  check('clicking a game opens the game page with a scoreboard', p.state().view === 'game' && !!p.$('#scoreboard') && /FINAL/.test(txt('#scoreboard')) && p.$$('#scoreboard .sbscore').length === 2, p.state().view);
  check('the schedule tab stays lit while on a game', p.$('#menu .subnav .tab.on').getAttribute('data-view') === 'schedule');
  const tabs = p.$$('#gameTabs .t2').map((x) => x.textContent.trim());
  check('game tabs: SUMMARY, TEAM STATS, MATCHUP, HEAD TO HEAD, BOX SCORE, ALL DATA', tabs.join() === 'SUMMARY,TEAM STATS,MATCHUP,HEAD TO HEAD,BOX SCORE,ALL DATA', tabs.join());
  check('summary names the margin and total points', /MARGIN/.test(txt('#gameBody')) && /TOTAL POINTS/.test(txt('#gameBody')));
  await p.click('#gameTabs [data-tab="stats"]');
  check('TEAM STATS: a two-team comparison (points per game, home, away, last 5, OFF, DEF)', p.$$('#cmpTable tbody tr').length >= 14 && /POINTS PER GAME/.test(txt('#cmpTable')) && /LAST 5/.test(txt('#cmpTable')) && /OFFENSE/.test(txt('#cmpTable')), p.$$('#cmpTable tbody tr').length);
  await p.click('#gameTabs [data-tab="match"]');
  check('MATCHUP: unit against unit and the starters side by side', /UNIT AGAINST UNIT/.test(txt('#gameBody')) && p.$$('#gameBody table').length === 2 && p.$$('#gameBody table')[1].querySelectorAll('tbody tr').length >= 11);
  await p.click('#gameTabs [data-tab="h2h"]');
  check('HEAD TO HEAD: wins of each side and the meetings', /MEETINGS THIS SEASON/.test(txt('#gameBody')) && p.$$('#gameBody details').length === 2);
  await p.click('#gameTabs [data-tab="box"]');
  check('BOX SCORE: the final score, and plain words about why there are no yards', /TOTAL/.test(txt('#gameBody')) && !!p.$('#noBox') && /final score/i.test(txt('#noBox')));
  await p.click('#gameTabs [data-tab="data"]');
  check('ALL DATA: the raw stored result and schedule entry', /"sc"/.test(txt('#rawResult')) && !!p.$('#rawSched') && !!p.$('#rawGl'));
  await p.click('#btnGameBack');
  check('BACK returns to the schedule', p.state().view === 'schedule');
  // a team's whole season, and an unplayed game
  const sel = p.$('#schedTeam'); sel.value = '2'; sel.dispatchEvent(new p.w.Event('change')); await p.click('#menu [data-view="schedule"]');
  check('SHOW team: that team\'s every game as a table, clickable', p.$$('#main table tbody tr').length >= 8 && !!p.$('#main table tbody tr.click'), p.$$('#main table tbody tr').length);
}
console.log('\n== TEAMS: tabs');
await p.click('#menu [data-view="team"]');
{
  const tabs = p.$$('#teamTabs .t2').map((x) => x.textContent.trim());
  check('team tabs: OVERVIEW, ROSTER, GAMES, SEASON STATS, UNIFORMS, TECH DETAILS, PAST SEASONS, ALL DATA', tabs.join() === 'OVERVIEW,ROSTER,GAMES,SEASON STATS,UNIFORMS,TECH DETAILS,PAST SEASONS,ALL DATA', tabs.join());
  check('overview: record, PF/PA per game, home, away, last 5, streak', /PF \/ GAME/.test(txt('#teamBody')) && /LAST 5/.test(txt('#teamBody')) && /STREAK/.test(txt('#teamBody')));
  await p.click('#teamTabs [data-tab="roster"]');
  const n0 = p.$$('#rosterList .prow').length;
  check('ROSTER: a scrolling list of players with a detail panel beside it', n0 >= 23 && !!p.$('#playerPanel') && /RATINGS/.test(txt('#playerPanel')), n0);
  const second = p.$$('#rosterList .prow')[3]; const nm = second.querySelector('.pn').childNodes[0].textContent.replace(/^\d+\. /, '');
  await p.click('#rosterList [data-player="' + second.getAttribute('data-player') + '"]');
  check('clicking a player shows his details (ratings, career, raw data)', txt('#playerPanel h2').indexOf(nm) >= 0 && !!p.$('#rawPlayer') && /CAREER/.test(txt('#playerPanel')), nm + ' / ' + txt('#playerPanel h2'));
  await p.click('#rosChips [data-pos="QB"]');
  check('a position chip filters the list', p.$$('#rosterList .prow').length >= 1 && p.$$('#rosterList .prow').length < n0 && p.$$('#rosterList .gh').length === 1);
  await p.click('#teamTabs [data-tab="games"]');
  check('GAMES: the team\'s game log, rows open the game', p.$$('#teamBody table tbody tr.click').length >= 5);
  await p.click('#teamBody table tbody tr.click');
  check('clicking a row of the game log opens that game', p.state().view === 'game');
  await p.click('#btnGameBack');
  await p.click('#teamTabs [data-tab="uniforms"]');
  check('UNIFORMS: the uniforms card', !!p.$('#lookCard') && p.$$('#lookCard canvas').length >= 2);
  await p.click('#teamTabs [data-tab="tech"]');
  check('TECH DETAILS: unit strengths and the file\'s fields', /UNIT STRENGTHS/.test(txt('#teamBody')) && /Team id/.test(txt('#teamBody')) && p.$$('#teamBody table').length >= 1);
  await p.click('#teamTabs [data-tab="past"]');
  check('PAST SEASONS: a plain note when none yet', !!p.$('#noPast') || p.$$('details.season').length > 0);
  await p.click('#teamTabs [data-tab="data"]');
  check('ALL DATA: team, all players, history, games as stored', ['rawTeam', 'rawRoster', 'rawHist', 'rawGames'].every((i) => !!p.$('#' + i)) && /"nm"/.test(txt('#rawTeam')));
}
console.log('\n== PLAYERS: the whole league');
await p.click('#menu [data-view="player"]');
{
  check('a long list with a detail panel, filters for team, position and sort, and a name box', /\d+ players/.test(txt('#pCount')) && !!p.$('#pTeam') && !!p.$('#pPos') && !!p.$('#pSort') && !!p.$('#pFind') && !!p.$('#playerPanel'), txt('#pCount'));
  const all = p.$$('#playerList .prow').length;
  const ts = p.$('#pTeam'); ts.value = '3'; ts.dispatchEvent(new p.w.Event('change'));
  check('one team: its players only', p.$$('#playerList .prow').length > 0 && p.$$('#playerList .prow').length < all, p.$$('#playerList .prow').length + ' of ' + all);
  const q = p.$('#pFind'); q.value = 'zzzzzz'; q.dispatchEvent(new p.w.Event('input'));
  check('typing in the name box filters without a reload', p.$$('#playerList .prow').length === 0 && /^0 players/.test(txt('#pCount')));
  q.value = ''; q.dispatchEvent(new p.w.Event('input'));
  const first = p.$$('#playerList .prow')[0]; await p.click('#playerList [data-player="' + first.getAttribute('data-player') + '"]');
  check('clicking a player fills the panel', !!p.$('#playerPanel') && /RATINGS/.test(txt('#playerPanel')));
}
console.log('\n== STATS: teams, notes, units, game log');
await p.click('#menu [data-view="stats"]');
{
  check('stats tabs: TEAMS, SEASON LEADERS, LEAGUE NOTES, UNITS, GAME LOG', p.$$('#statTabs .t2').map((x) => x.textContent.trim()).join() === 'TEAMS,SEASON LEADERS,LEAGUE NOTES,UNITS,GAME LOG');
  const head = p.$$('#statBody th').map((x) => x.textContent.replace(/[^A-Z\/\-]/g, ''));
  check('TEAMS: sortable table of 16 teams with PF/G, PA/G, home, away, last 5, streak, OFF, DEF', p.$$('#statBody tbody tr').length === 16 && ['PF/G', 'PA/G', 'HOME', 'AWAY', 'STRK', 'OFF', 'DEF'].every((h) => head.indexOf(h) >= 0), head.join());
  await p.click('#statBody th.sortable:nth-child(4)');
  check('clicking a heading sorts by it', p.state().tsort === 'pf');
  await p.click('#statTabs [data-tab="notes"]');
  check('LEAGUE NOTES: biggest win, most points, best offense and defense, each clickable', p.$$('#statBody .gbtn').length >= 6 && /BIGGEST WIN/.test(txt('#statBody')) && /BEST OFFENSE/.test(txt('#statBody')));
  await p.click('#statBody .gbtn');
  check('a note opens its game', p.state().view === 'game');
  await p.click('#menu [data-view="stats"]');
  await p.click('#statTabs [data-tab="units"]'); await p.click('#unitChips [data-pos="DL"]');
  check('UNITS: best players of a position', /BEST DL/.test(txt('#statBody')) && p.$$('#statBody tbody tr').length === 15);
  await p.click('#statTabs [data-tab="log"]');
  check('GAME LOG: every game with score, margin and running record, and an honest note on yards', p.$$('#statBody table tbody tr').length >= 5 && /MARGIN/.test(txt('#statBody')) && /no yards or touchdowns/.test(txt('#logNote')));
}
console.log('\n== after a season: past seasons expand');
for (let i = 0; i < 30; i++) { const m = (await ad.get(P.meta(plan.lg))).data; if (m.ph === 'done') break; await adv(1); }
{ const m = (await ad.get(P.meta(plan.lg))).data; await C.runOffseason(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), cache }); }
{
  await p.click('#menu [data-view="open"]'); await p.click('#lgGrid [data-lg]'); await p.click('#menu [data-view="team"]'); await p.click('#teamTabs [data-tab="past"]');
  const m = p.state().m;
  check('the league has history now (' + m.hist.length + ' season)', m.hist.length >= 1);
  if (m.hist.length) { check('PAST SEASONS: one expandable row per season with place, champion, runner-up and the league table', p.$$('details.season').length === m.hist.length && /Place in the league/.test(txt('details.season')) && /Champion/.test(txt('details.season')) && p.$$('details.season table tbody tr').length === 16); }
}
check('no page error anywhere', p.errors.length === 0, p.errors.join(' | ').slice(0, 300));
check('nothing was written (0 write calls)', writes === 0, String(writes));
summary('HQ 0.21 browsing');
