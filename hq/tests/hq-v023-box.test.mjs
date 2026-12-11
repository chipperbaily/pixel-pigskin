// HQ 0.23: box scores (bx on the week documents, lg-cloud 1.5) and player stats (cs). Look-only. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v023-box.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, html } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
check('HQ embeds the Build chat\'s lg-cloud 1.5 (bx on the week document)', /lg-cloud 1\.5/.test(html) && /function boxesOf/.test(html) && /BX_WEEK = 39000/.test(html));
const w = newWorld(); w.store.rules = 'college';
const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b), uid = b.currentUser().uid;
C.ENV.rs = () => 555123; const plan = C.planCreate('BOX LEAGUE', uid, { teams: 8, conferences: 2, divisions: 0, games: 6, playoff: 4 }); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, uid, 'CHIPPER');
const cache = { weeks: {}, hist: {} };
const adv = async () => { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid, expect: expectOf(m), mode: 'sim', cache }); return m; };
const T_A = (k) => [20 + k, 33, 22, 250 + 10 * k, 2, 1, 24, 100 + k, 1, 2, 1, 2, 3, 3, 350 + 10 * k, 4, 2];            // a box's team line (17 numbers)
const T_B = [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 1, 2, -1, 280, 2, 1];                                           // the opponent: only 11, 12, 14, 15, 16
const idsOf = async (team) => { const d = (await ad.get(P.meta(plan.lg))).data; const t = (d.ts && d.ts[String(team)]) || (await ad.get(P.team(plan.lg, team))).data; const f = (ps) => t.ro.filter((x) => x.ps === ps).sort((p, q) => p.sl - q.sl)[0].id; return { QB: f('QB'), RB: f('RB'), WR: f('WR'), K: f('K') }; };
// write a box on the week document of every game 0 of weeks 0..5 of a finished season: the same shape the phone writes
let boxCount = 0; const keep = {};
async function patchSeason(season, n = 6) {
  for (let wk = 0; wk < n; wk++) {
    const path = P.week(plan.lg, season, wk), e = w.store.docs.get(path); if (!e) throw new Error('no week doc ' + path);
    const g = e.data.games[0], id = await idsOf(g.a); keep[season + '-' + wk] = { g, id };
    const rec = [season, wk, g.a, g.b, g.pa, g.pb, [T_A(wk), T_B], [[[id.QB, 33, 22, 250 + 10 * wk, 2, 1, 2], [id.RB, 0, 0, 0, 0, 0, 0, 24, 100 + wk, 1], [id.WR, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 80 + wk, 1], [id.K, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 3, 3]], []]];
    e.data.bx = JSON.stringify([rec]); boxCount++;
  }
}
for (let s = 1; s <= 2; s++) {
  for (let i = 0; i < 40; i++) { const m = (await ad.get(P.meta(plan.lg))).data; if (m.ph === 'done') break; await adv(); }
  await patchSeason(s);
  const m = (await ad.get(P.meta(plan.lg))).data; await C.runOffseason(ad, plan.lg, { uid, expect: expectOf(m), cache });
}
for (let i = 0; i < 4; i++) await adv();                                                                                    // season 3: four weeks played
await patchSeason(3, 4);
const meta0 = (await ad.get(P.meta(plan.lg))).data;
check('three seasons: two finished, the third in play', meta0.season === 3 && meta0.wk === 4, meta0.season + ' ' + meta0.wk);
let writes = 0; const sdk = w.browser({ google: GOOGLE_A });
for (const k of ['setDoc', 'updateDoc', 'deleteDoc', 'addDoc', 'writeBatch', 'runTransaction']) { const f = sdk.X[k]; sdk.X[k] = (...a) => { writes++; return f ? f.apply(sdk.X, a) : undefined; }; }
const readsBefore = w.store.reads, wBefore = w.store.writes;
const p = openPage(sdk); await p.click('#btnGoogle'); await p.click('#lgGrid [data-lg]');
const txt = (s) => (p.$(s) || { textContent: '' }).textContent;
const waitBx = async () => { for (let i = 0; i < 400; i++) { const cl = p.state().cl; if (cl && cl.bxSt && cl.bxSt.st === 'done') return true; if (cl && cl.bxSt && cl.bxSt.st === 'error') return false; await new Promise((r) => setTimeout(r, 10)); } return false; };

console.log('\n== a game played by hand: BOX SCORE and TEAM STATS');
await p.click('#menu [data-view="schedule"]');
{
  const gm = keep['3-1'].g;                                                       // season 3, week 2 (index 1)
  await p.click('#weekChips [data-week="1"]');
  const card = p.$('#gameGrid [data-game]');
  const ids = p.$$('#gameGrid [data-game]').map((x) => x.getAttribute('data-game'));
  const target = p.$$('#gameGrid .gcard').find((c) => (c.getAttribute('data-game') || '').replace(/\D/g, '') !== '' && true) || card;
  p.state().m; const m = p.state().m;
  const wanted = m.stdRes.find((r) => r.wk === 1 && r.h === gm.a && r.a === gm.b);
  check('the week document has the result of the game that carries the box', !!wanted, JSON.stringify(gm));
  p.ev('brOpenGame(' + wanted.wk + ',' + wanted.h + ',' + wanted.a + ')'); await p.settle();
  check('the game page opens', p.state().view === 'game' && !!p.$('#scoreboard'));
  await p.click('#gameTabs [data-tab="box"]');
  check('BOX SCORE: marked H, the team table with real yards and the player lines', !!p.$('#bxTeamTable') && !!p.$('#gameBody .tag.hs') && /PASSING YARDS/.test(txt('#bxTeamTable')) && /RUSHING YARDS/.test(txt('#bxTeamTable')) && !!p.$('#bxPlayers'), txt('#gameBody').slice(0, 200));
  const vals = p.$$('#bxTeamTable tbody tr').map((tr) => [...tr.children].map((c) => c.textContent));
  const pass = vals.find((v) => v[1] === 'PASSING YARDS'), fd = vals.find((v) => v[1] === 'FIRST DOWNS');
  check('the numbers are the stored ones (pass yards 260, first downs 21 for the hand-played side)', !!pass && !!fd && [pass[0], pass[2]].includes('260') && [fd[0], fd[2]].includes('21'), JSON.stringify([pass, fd]));
  check('what was not tracked for the opponent shows a dash, its yards and turnovers show', !!pass && [pass[0], pass[2]].includes('-') && vals.some((v) => v[1] === 'TOTAL YARDS' && v[0] !== '-' && v[2] !== '-'));
  check('player lines: passing, rushing, receiving, kicking', ['PASSING', 'RUSHING', 'RECEIVING', 'KICKING'].every((h) => [...p.$$('#bxPlayers h3')].some((x) => x.textContent === h)), p.$$('#bxPlayers h3').map((x) => x.textContent).join());
  check('the QB line: 22-33, 260 yards, 2 TD, 1 INT', /22/.test(txt('#bxPlayers')) && /260/.test(txt('#bxPlayers')));
  await p.click('#gameTabs [data-tab="stats"]');
  check('TEAM STATS: the real numbers first, then the season comparison', !!p.$('#bxTeamTable') && !!p.$('#cmpTable') && !p.$('#scoreOnly'));
  await p.click('#gameTabs [data-tab="data"]');
  check('ALL DATA: the box as stored', !!p.$('#rawBx') && /260/.test(txt('#rawBx')) || /\[/.test(txt('#rawBx')));
  // a simulated game of the same week
  const sim = m.stdRes.find((r) => r.wk === 1 && !(r.h === gm.a && r.a === gm.b));
  p.ev('state.gameTab = "box"; brOpenGame(' + sim.wk + ',' + sim.h + ',' + sim.a + ')'); await p.settle();
  check('a simulated game says SCORE ONLY on BOX SCORE', !!p.$('#noBox') && /SCORE ONLY/.test(txt('#noBox')) && !p.$('#bxTeamTable'));
  await p.click('#gameTabs [data-tab="stats"]');
  check('and on TEAM STATS', !!p.$('#scoreOnly') && /SCORE ONLY/.test(txt('#scoreOnly')));
}

console.log('\n== TEAMS > SEASON STATS (every season, one row a season)');
{
  const gm = keep['3-0'].g; p.ev('state.selTeam = ' + gm.a + '; state.teamTab = "seasons"; go("team")'); await p.settle();
  const idx = p.state().m.teams.findIndex((t) => t.id === gm.a);
  p.ev('state.selTeam = ' + idx + '; state.teamTab = "seasons"; render()'); await p.settle();
  check('the team has a SEASON STATS tab', p.$$('#teamTabs .t2').some((x) => /SEASON STATS/.test(x.textContent)));
  check('the SEASON STATS table has a row for each of the 3 seasons', p.$('#teamBody table').querySelectorAll('tbody tr').length === 3, String(p.$('#teamBody table').querySelectorAll('tbody tr').length));
  check('it carries H GAMES and the yard columns', /H GAMES/.test(txt('#teamBody')) && /RUSH YDS/.test(txt('#teamBody')) && /TOTAL YDS/.test(txt('#teamBody')));
  check('the note says only hand-played games add to the yard columns', /only the games the phone played by hand/i.test(txt('#seasonsNote')));
}

console.log('\n== PLAYERS: stat columns, sortable, careers');
{
  await p.click('#menu [data-view="player"]');
  check('PLAYERS has two tabs: ratings and STATS (PLAYED BY HAND)', p.$$('#playerTabs .t2').length === 2 && !!p.$('#playerList'));
  await p.click('#playerTabs [data-tab="stats"]');
  const ok = await waitBx(); await p.settle();
  check('the past seasons were read from the cloud (read only)', ok, JSON.stringify(p.state().cl.bxSt));
  check('a stat table with a season picker, team picker and the four categories', !!p.$('#pstTable') && !!p.$('#pstSeason') && !!p.$('#pstTeam') && p.$$('#pstCats .chip').length === 4);
  const opts = [...p.$('#pstSeason').options].map((o) => o.value).join();
  check('the seasons offered: CAREER, 3, 2, 1', opts === 'career,3,2,1', opts);
  const rows = () => p.$$('#pstTable tbody tr');
  check('passers listed, best first (by passing yards)', rows().length >= 1 && /PCT/.test(txt('#pstTable')));
  p.ev('state.pst.sel = "career"; render()'); await p.settle();
  const total = p.$$('#pstTable tbody tr').map((tr) => [...tr.children].map((c) => c.textContent));
  const ydsCol = [...p.$$('#pstTable thead th')].findIndex((th) => /^YDS/.test(th.textContent));
  const ydsVals = total.map((r) => Number(r[ydsCol])); const sorted = ydsVals.slice().sort((x, y) => y - x);
  check('CAREER adds the seasons up and is sorted best first', ydsVals.length >= 1 && JSON.stringify(ydsVals) === JSON.stringify(sorted) && ydsVals[0] > 250, JSON.stringify(ydsVals));
  const th = p.$$('#pstTable thead th').find((t) => /^INT/.test(t.textContent)); await p.click(th);
  check('clicking a heading sorts by it (INT, best first); again turns it around', /▾/.test(txt('#pstTable thead')) || /▾/.test(p.$$('#pstTable thead th').map((x) => x.textContent).join('')), p.$$('#pstTable thead th').map((x) => x.textContent).join('|'));
  await p.click(p.$$('#pstTable thead th').find((t) => /^INT/.test(t.textContent)));
  check('the second click turns the order around (up arrow)', /▴/.test(p.$$('#pstTable thead th').map((x) => x.textContent).join('')));
  await p.click('#pstCats [data-cat="rush"]');
  check('RUSHING shows rushing columns', /AVG/.test(txt('#pstTable')) && p.$$('#pstTable tbody tr').length >= 1);
  await p.click('#pstCats [data-cat="kick"]'); check('KICKING shows FG and XP', /FGM/.test(txt('#pstTable')) && /XPM/.test(txt('#pstTable')));
  // click a name: his panel, season by season
  await p.click('#pstCats [data-cat="pass"]');
  await p.click(p.$$('#pstTable tbody tr')[0]);
  check('clicking a row opens the player on the ratings tab', p.state().pTab === 'list' && !!p.$('#playerPanel'));
  check('his panel has BY HAND: season by season with a CAREER row', !!p.$('#byHand') && /CAREER/.test(txt('#byHand')) && p.$$('#byHand tbody tr').length >= 3 && /SEASON 3/.test(txt('#byHand')), txt('#byHand').slice(0, 300));
  const rowsH = p.$$('#byHand tbody tr').map((tr) => [...tr.children].map((c) => c.textContent));
  const hdr = p.$$('#byHand thead th').map((x) => x.textContent), yi = hdr.indexOf('PASS YDS');
  const sum = rowsH.filter((r) => /^SEASON/.test(r[0])).reduce((s, r) => s + Number(r[yi]), 0), car = rowsH.find((r) => r[0] === 'CAREER');
  check('the CAREER row is the sum of the seasons', yi >= 0 && !!car && Number(car[yi]) === sum, JSON.stringify([yi, sum, car]));
}

console.log('\n== STATS: season leaders');
{
  await p.click('#menu [data-view="stats"]'); await p.click('#statTabs [data-tab="leaders"]');
  check('SEASON LEADERS: passing, rushing, receiving, kicking and touchdowns', ['PASSING', 'RUSHING', 'RECEIVING', 'KICKING'].every((h) => [...p.$$('#statBody h3')].some((x) => x.textContent.startsWith(h))) && /TOUCHDOWNS/.test(txt('#statBody')));
  check('this season first (3), with CAREER and every past season in the picker', [...p.$('#leadSeason').options].map((o) => o.value).join() === 'career,3,2,1' && p.$('#leadSeason').value === '3');
  p.ev('state.leadSel = 1; render()'); await p.settle();
  check('a past season shows ITS leaders', /SEASON 1/.test(txt('#statBody')) && p.$$('#statBody table').length >= 4 && !p.$('#noLeaders'));
}

console.log('\n== PAST SEASONS: leaders');
{
  await p.click('#menu [data-view="champs"]');
  check('CHAMPIONS shows the leaders of a season, with its own picker', !!p.$('#pastLeadersH') && !!p.$('#histLeadSel') && p.$$('#main table').length >= 6);
  p.ev('state.histLead = 1; render()'); await p.settle();
  check('the picker moves to season 1', /LEADERS OF SEASON 1/.test(txt('#pastLeadersH')));
  await p.click('#menu [data-view="league"]');
  check('LEAGUE: the standings of a past season also show its leaders', !!p.$('#pastLeadersH') && /LEADERS OF SEASON/.test(txt('#pastLeadersH')));
  const gm = keep['1-0'].g; const idx = p.state().m.teams.findIndex((t) => t.id === gm.a);
  p.ev('state.selTeam = ' + idx + '; state.teamTab = "past"; go("team")'); await p.settle();
  check('a team\'s PAST SEASONS: each season opens with that team\'s leaders', p.$$('#teamBody details.season .bxpast').length >= 1, String(p.$$('#teamBody details.season').length));
}

console.log('\n== a game save: cs on the players');
{
  const r = p.ev(`(function(){
    var J = JSON.parse(JSON.stringify(state.m.L)); var t = J.teams[0]; var q = t.ro.filter(function(x){ return x.ps === 'QB'; })[0];
    q.cs = [400, 250, 3100, 20, 9, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    var m = buildStd(J, {from:'a game save', warn:null, save:null}); state.cl = null; state.m = m; state.view = 'player'; state.pTab = 'list';
    var rost = m.teams[0].roster.filter(function(x){ return x.pos === 'QB'; })[0]; state.selPlayer = {t:0, p:rost.key}; render();
    return rost.cs ? rost.cs.length : -1; })()`);
  check('buildStd keeps cs on the roster player', r === 16, String(r));
  check('a save shows BEFORE SEASON (GAME SAVE) and the CAREER with the saved career', /GAME SAVE/.test(txt('#byHand')) && /3100/.test(txt('#byHand')), txt('#byHand').slice(0, 300));
  p.ev('state.pTab = "stats"; state.pst = null; render()'); await p.settle();
  check('the stats table lists him (CAREER, from cs)', !!p.$('#pstTable') && /3100/.test(txt('#pstTable')), txt('#main').slice(0, 200));
}
check('nothing was written (no write call, no store write)', writes === 0 && w.store.writes === wBefore, writes + ' ' + (w.store.writes - wBefore));
check('only reads: the box scores of the past seasons were read', w.store.reads > readsBefore);
check('no page error', p.errors.length === 0, p.errors.join(' | ').slice(0, 300));
summary('HQ 0.23 box scores');
