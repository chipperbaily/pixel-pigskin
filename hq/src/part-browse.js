/* ---------- HQ 0.21: BROWSING. Games, teams and players you can click into, in tabs, with the numbers worked out from what the league stores.
   Look-only: nothing here writes anything. The league keeps the SCORE of every game (and whether it was played by hand) and nothing else about a simulated game,
   so the game, team and player stats below are worked out here from those scores and from the ratings; a hand-played game in a game save also has its stat line.
   Every page ends with ALL DATA: the raw stored record, so nothing the file holds is hidden. ---------- */

function brTabs(id, list, cur, pick){
  return el('div', {class:'tabs2', id:id, role:'tablist'}, list.map(function(x){
    return el('button', {type:'button', role:'tab', class:'t2' + (x[0] === cur ? ' on' : ''), 'data-tab':x[0], 'aria-selected':x[0] === cur ? 'true' : 'false', onclick:function(){ pick(x[0]); }}, x[1]);
  }));
}
function brRaw(title, obj, id){
  var txt; try { txt = JSON.stringify(obj, null, 1); } catch (e){ txt = String(obj); }
  if (txt && txt.length > 30000) txt = txt.slice(0, 30000) + '\n... (cut: ' + txt.length + ' characters in all)';
  return el('details', {class:'key rawbox', id:id || null}, [el('summary', null, title), el('pre', null, txt || '(nothing stored)')]);
}
function weekName(m, i){ var nW = m.sched.length; return i < nW ? 'Week ' + (i + 1) : poName(m, i - nW); }
/* HQ 0.22: lg-std 1.7 adds a CONSOLATION game (the two semifinal losers) next to the final in a 4-team playoff; it is a played game of the last round, not a pair of the bracket */
function brIsCons(m, wk, h, a){
  var P = m.po, nW = m.sched.length; if (!P || !P.shaped || wk < nW) return false;
  var rdx = wk - nW, rd = P.rounds[rdx]; if (!rd || rdx !== P.rounds.length - 1) return false;
  return !(rd.pairs || []).some(function(p){ return p.h === h && p.a === a; });
}
function brSite(g){ return g.home ? 'Home' : 'Away'; }
function brPct(w, l, t){ var g = w + l + t; return g ? ((w + 0.5 * t) / g) : 0; }
function brRecTxt(a){ return a[0] + '-' + a[1] + '-' + a[2]; }

/* one team's games, in week order: played ones from the results, the rest from the schedule */
function brGames(m, t){
  var nW = m.sched.length, out = [], seen = {};
  function mk(wk, h, a, r){
    var home = h === t.id, oid = home ? a : h, pf = r ? (home ? r.sc[0] : r.sc[1]) : null, pa = r ? (home ? r.sc[1] : r.sc[0]) : null;
    return {wk:wk, label:weekName(m, wk) + (brIsCons(m, wk, h, a) ? ' (CONSOLATION)' : ''), h:h, a:a, r:r, home:home, opp:teamById(m, oid), oid:oid, pf:pf, pa:pa, played:!!r, po:wk >= nW,
      res:r ? (pf > pa ? 'W' : (pf < pa ? 'L' : 'T')) : '', mine:false};
  }
  m.stdRes.forEach(function(r){ if (r.h === t.id || r.a === t.id){ seen[r.wk] = true; out.push(mk(r.wk, r.h, r.a, r)); } });
  m.sched.forEach(function(g, wk){
    if (seen[wk] || !Array.isArray(g)) return;
    g.forEach(function(p){ if (Array.isArray(p) && !seen[wk] && (p[0] === t.id || p[1] === t.id)){ seen[wk] = true; out.push(mk(wk, p[0], p[1], null)); } });
  });
  out.sort(function(a, b){ return a.wk - b.wk; });
  var w = 0, l = 0, tt = 0, strk = 0, strT = '';
  out.forEach(function(g){
    g.mine = !!((teamById(m, g.h) || {}).mine || (teamById(m, g.a) || {}).mine);
    if (!g.played) return;
    if (!g.po){ if (g.res === 'W') w++; else if (g.res === 'L') l++; else tt++; g.rec = w + '-' + l + '-' + tt; } else g.rec = '';
    if (g.res === strT) strk++; else { strT = g.res; strk = 1; }
    g.streak = strT + strk;
  });
  return out;
}
/* totals and splits of a game list (regular season only, or all played games when `all`) */
function brSum(list, all){
  var S = {g:0, w:0, l:0, t:0, pf:0, pa:0, hw:[0, 0, 0], aw:[0, 0, 0], last:[], best:null, worst:null, hi:null, strk:'-', close:0, blow:0};
  var played = list.filter(function(g){ return g.played && (all || !g.po); });
  played.forEach(function(g){
    S.g++; S.pf += g.pf; S.pa += g.pa;
    var k = g.res === 'W' ? 0 : (g.res === 'L' ? 1 : 2); if (k === 0) S.w++; else if (k === 1) S.l++; else S.t++;
    (g.home ? S.hw : S.aw)[k]++;
    var d = g.pf - g.pa; if (!S.best || d > S.best.pf - S.best.pa) S.best = g; if (!S.worst || d < S.worst.pf - S.worst.pa) S.worst = g;
    if (!S.hi || g.pf + g.pa > S.hi.pf + S.hi.pa) S.hi = g;
    if (Math.abs(d) <= 7) S.close++; if (Math.abs(d) >= 21) S.blow++;
  });
  var l5 = played.slice(-5), c = [0, 0, 0]; l5.forEach(function(g){ c[g.res === 'W' ? 0 : (g.res === 'L' ? 1 : 2)]++; }); S.l5 = brRecTxt(c); S.last = l5;
  var p = list.filter(function(g){ return g.played; }); S.strk = p.length ? p[p.length - 1].streak : '-';
  S.ppg = S.g ? S.pf / S.g : null; S.papg = S.g ? S.pa / S.g : null;
  S.pct = brPct(S.w, S.l, S.t); S.home = brRecTxt(S.hw); S.away = brRecTxt(S.aw);
  return S;
}
function brAvg(x){ return isNum(x) ? x.toFixed(1) : '-'; }
/* HQ 0.30: on the full-screen team page a link to a team stays on that page; everywhere else it opens the league's TEAMS page */
function goTeam(){ go(state.view === 'teampage' ? 'teampage' : 'team'); }
function openTeamPage(idx, tab, from){ state.selTeam = idx; state.teamTab = tab || 'overview'; state.tpFrom = from || 'team'; go('teampage'); }
function brTeamLink(m, t){ return el('button', {type:'button', class:'lnk', onclick:function(){ state.selTeam = t.idx; state.teamTab = 'overview'; goTeam(); }}, t.name); }
function brOpenGame(wk, h, a){ if (state.view !== 'game') state.gameFrom = state.view; state.selGame = {wk:wk, h:h, a:a}; state.gameTab = state.gameTab || 'summary'; go('game'); }
function brOpenTeam(t, tab){ state.selTeam = t.idx; state.teamTab = tab || 'overview'; goTeam(); }

/* the game log of one team: a clickable table */
function brGameLog(m, t, extra){
  var list = brGames(m, t), cols = [
    {h:'WHEN', v:function(g){ return g.label; }}, {h:'OPPONENT', v:function(g){ return [g.opp ? rkEl(m, g.opp.id) : null, g.opp ? g.opp.name : '?']; }},
    {h:'SITE', hm:true, v:function(g){ return brSite(g); }},
    {h:'RESULT', v:function(g){ return g.played ? g.res + ' ' + g.pf + '-' + g.pa : 'not played'; }, n:true},
    {h:'MARGIN', hm:true, v:function(g){ return g.played ? sgn(g.pf - g.pa) : ''; }, n:true},
    {h:'TOTAL PTS', hm:true, v:function(g){ return g.played ? String(g.pf + g.pa) : ''; }, n:true},
    {h:'RECORD', hm:true, v:function(g){ return g.rec || ''; }, n:true}, {h:'STREAK', hm:true, v:function(g){ return g.streak || ''; }, n:true},
    {h:'', v:function(g){ return g.r ? srcTag(g.r.src) : null; }}
  ];
  return table(cols, list, {click:function(g){ brOpenGame(g.wk, g.h, g.a); }, rowClass:function(g){ return g.played ? (g.res === 'W' ? 'gw' : (g.res === 'L' ? 'gl' : '')) : 'gu'; }});
}

/* ---------------- one game ---------------- */
function brFindGame(m, sg){
  if (!sg) return null;
  var r = m.stdRes.filter(function(x){ return x.wk === sg.wk && x.h === sg.h && x.a === sg.a; })[0] || null;
  return {wk:sg.wk, h:teamById(m, sg.h), a:teamById(m, sg.a), r:r};
}
function brGlRow(m, G){          /* the hand-played stat line of MY team in a game save, when this is that game */
  if (!m.save || !m.gl || !m.gl.length || m.meIdx < 0 || !G.r) return null;
  var me = m.teams[m.meIdx]; if (G.h.idx !== me.idx && G.a.idx !== me.idx) return null;
  var nW = m.sched.length, wkn = G.wk < nW ? G.wk + 1 : -(G.wk - nW + 1), opp = G.h.idx === me.idx ? G.a : G.h;
  return m.gl.filter(function(g){ return num(g[GL.SEASON]) === num(m.season) && num(g[GL.WEEK]) === wkn && num(g[GL.OPP]) === opp.idx; })[0] || null;
}
function vGame(main){
  var m = state.m, G = brFindGame(m, state.selGame);
  if (!G || !G.h || !G.a){ main.appendChild(el('div', {class:'msg warn'}, 'No game is picked. Open the SCHEDULE and click a game.')); main.appendChild(el('button', {type:'button', class:'btn', onclick:function(){ go('schedule'); }}, 'GO TO SCHEDULE')); return; }
  var H = G.h, A = G.a, r = G.r, lh = brGames(m, H), la = brGames(m, A), tab = state.gameTab || 'summary';
  var gh = lh.filter(function(g){ return g.wk === G.wk; })[0], ga = la.filter(function(g){ return g.wk === G.wk; })[0];
  function before(list){ return brSum(list.filter(function(g){ return g.wk < G.wk; }), true); }
  var bh = before(lh), ba = before(la), nowH = brSum(lh), nowA = brSum(la);
  main.appendChild(el('button', {type:'button', class:'btn back2', id:'btnGameBack', onclick:function(){ go(state.gameFrom && state.gameFrom !== 'game' ? state.gameFrom : 'schedule'); }}, 'BACK'));
  var winH = r && r.sc[0] > r.sc[1], winA = r && r.sc[1] > r.sc[0];
  function side(t, sc, win, rec, home){
    return el('div', {class:'sbteam' + (win ? ' win' : '')}, [
      el('div', {class:'sbname'}, [swatch(t.col.c), swatch(t.col.d), el('span', null, [rkEl(m, t.id), t.name]), t.mine ? tag('MY TEAM', 'me') : null]),
      el('div', {class:'sbsub'}, (home ? 'HOME' : 'AWAY') + '  |  going in ' + rec),
      el('div', {class:'sbscore'}, r ? String(sc) : '-')]);
  }
  var po = G.wk >= m.sched.length;
  main.appendChild(el('div', {class:'scoreboard', id:'scoreboard'}, [
    side(H, r && r.sc[0], winH, po ? 'the playoffs' : brRecTxt([bh.w, bh.l, bh.t]), true),
    el('div', {class:'sbmid'}, [el('b', null, r ? (r.sc[0] === r.sc[1] ? 'FINAL (TIE)' : 'FINAL') : 'NOT PLAYED YET'), el('span', null, weekName(m, G.wk) + (brIsCons(m, G.wk, H.id, A.id) ? ' (CONSOLATION)' : '')), r ? srcTag(r.src) : null]),
    side(A, r && r.sc[1], winA, po ? 'the playoffs' : brRecTxt([ba.w, ba.l, ba.t]), false)]));
  main.appendChild(el('p', {class:'note'}, [brTeamLink(m, H), ' vs ', brTeamLink(m, A), '. The first team is the home team.']));
  var box = brGlRow(m, G), bx = brBoxOf(m, G);
  var tabs = [['summary', 'SUMMARY'], ['stats', 'TEAM STATS'], ['match', 'MATCHUP'], ['h2h', 'HEAD TO HEAD'], ['box', 'BOX SCORE'], ['data', 'ALL DATA']];
  main.appendChild(brTabs('gameTabs', tabs, tab, function(k){ state.gameTab = k; render(); }));
  var body = el('div', {class:'tabbody', id:'gameBody'}); main.appendChild(body);

  if (tab === 'summary'){
    var cs = [['WEEK', weekName(m, G.wk)], ['HOME', H.name], ['AWAY', A.name]];
    if (r){ cs.push(['SCORE', r.sc[0] + ' - ' + r.sc[1]], ['MARGIN', String(Math.abs(r.sc[0] - r.sc[1]))], ['TOTAL POINTS', String(r.sc[0] + r.sc[1])], ['WINNER', r.sc[0] === r.sc[1] ? 'TIE' : (winH ? H.name : A.name)]); }
    body.appendChild(cards(cs));
    var sH = H.off != null && H.def != null ? H.off + H.def : null, sA = A.off != null && A.def != null ? A.off + A.def : null;
    var lines = [];
    if (r){
      var d = Math.abs(r.sc[0] - r.sc[1]);
      lines.push(d === 0 ? 'A tie.' : (d <= 7 ? 'A one-score game (' + d + ' points).' : (d >= 21 ? 'A blowout (' + d + ' points).' : 'A ' + d + '-point game.')));
      if (isNum(sH) && isNum(sA) && sH !== sA && r.sc[0] !== r.sc[1]){
        var fav = sH > sA ? H : A, won = winH ? H : A;
        lines.push(fav === won ? fav.name + ' was the stronger team on paper (OFF + DEF ' + f2(Math.max(sH, sA)) + ' to ' + f2(Math.min(sH, sA)) + ') and won.' : 'AN UPSET BY THE NUMBERS: ' + won.name + ' (OFF + DEF ' + f2(Math.min(sH, sA)) + ') beat ' + fav.name + ' (' + f2(Math.max(sH, sA)) + ').');
      }
      lines.push(H.name + ' scored ' + r.sc[0] + ' (their average this season: ' + brAvg(nowH.ppg) + '); ' + A.name + ' scored ' + r.sc[1] + ' (their average: ' + brAvg(nowA.ppg) + ').');
      lines.push(bx ? 'H: played by hand. The box score has the real team stats and the player lines (BOX SCORE and TEAM STATS).' : (r.src === 'hand' ? 'Played by hand, but no box score was saved for it (score only).' : 'Score only: a simulated game keeps no box score.'));
    } else lines.push('This game has not been played. The matchup tabs show how the two teams compare now.');
    body.appendChild(el('ul', {class:'bul'}, lines.map(function(x){ return el('li', null, x); })));
    body.appendChild(el('p', {class:'note'}, 'The league stores the score of a game and whether it was played by hand or simulated, and nothing else about a simulated game. TEAM STATS, MATCHUP and HEAD TO HEAD are worked out here from the scores and the ratings.'));
  }

  if (tab === 'stats'){
    if (bx){ body.appendChild(el('h3', null, [tag('H', 'hs'), ' THE GAME: TEAM STATS FROM THE BOX SCORE'])); body.appendChild(brBoxTeamTable(m, H, A, bx)); body.appendChild(el('p', {class:'note'}, 'A dash means the number was not tracked (the opponent\'s drives are simulated).')); }
    else if (r) body.appendChild(el('div', {class:'msg warn', id:'scoreOnly'}, 'SCORE ONLY. ' + (r.src === 'hand' ? 'This game was played by hand, but no box score was saved for it.' : 'This game was simulated: the league keeps its score and nothing else.') + ' The season numbers below are worked out from the scores.'));
    body.appendChild(el('h3', null, 'THE TWO TEAMS THIS SEASON'));
    var rows = [], now0 = brSum(lh, true), now1 = brSum(la, true);
    function row(label, a, b, better){            /* better: 'hi' = bigger wins, 'lo' = smaller wins, null = no judgment */
      var x = typeof a === 'number' ? a : parseFloat(a), y = typeof b === 'number' ? b : parseFloat(b), ca = '', cb = '';
      if (better && isNum(x) && isNum(y) && x !== y){ var aw = better === 'hi' ? x > y : x < y; ca = aw ? 'bet' : ''; cb = aw ? '' : 'bet'; }
      rows.push({l:label, a:a, b:b, ca:ca, cb:cb});
    }
    row('RECORD (ALL GAMES TO DATE)', recStr(H.rec), recStr(A.rec), null);
    row('WIN PCT', pctStr(H.rec), pctStr(A.rec), 'hi');
    row('POINTS FOR', H.rec.pf, A.rec.pf, 'hi'); row('POINTS AGAINST', H.rec.pa, A.rec.pa, 'lo'); row('POINT DIFFERENCE', sgn(H.rec.pf - H.rec.pa), sgn(A.rec.pf - A.rec.pa), null);
    row('POINTS PER GAME', brAvg(nowH.ppg), brAvg(nowA.ppg), 'hi'); row('ALLOWED PER GAME', brAvg(nowH.papg), brAvg(nowA.papg), 'lo');
    row('HOME RECORD', nowH.home, nowA.home, null); row('AWAY RECORD', nowH.away, nowA.away, null);
    row('LAST 5', nowH.l5, nowA.l5, null); row('STREAK', nowH.strk, nowA.strk, null);
    row('CLOSE GAMES (7 OR LESS)', nowH.close, nowA.close, null); row('BLOWOUTS (21 OR MORE)', nowH.blow, nowA.blow, null);
    row('OFFENSE (OFF)', f2(H.off), f2(A.off), 'hi'); row('DEFENSE (DEF)', f2(H.def), f2(A.def), 'hi');
    row('EDGE', H.edge == null ? '-' : H.edge, A.edge == null ? '-' : A.edge, 'hi');
    if (m.played) row('LEAGUE PLACE', '#' + m.place[H.idx], '#' + m.place[A.idx], null);
    if (m.poll) row('RANKING', rankOf(m, H.id) ? '#' + rankOf(m, H.id) : '-', rankOf(m, A.id) ? '#' + rankOf(m, A.id) : '-', null);
    body.appendChild(el('div', {class:'wrap'}, el('table', {class:'tbl cmp', id:'cmpTable'}, [
      el('thead', null, el('tr', null, [el('th', {class:'n'}, H.name), el('th', {class:'mid'}, 'STAT'), el('th', {class:'n'}, A.name)])),
      el('tbody', null, rows.map(function(x){ return el('tr', null, [el('td', {class:'n ' + x.ca}, String(x.a)), el('td', {class:'mid'}, x.l), el('td', {class:'n ' + x.cb}, String(x.b))]); }))])));
    body.appendChild(el('p', {class:'note'}, 'Worked out from this season\'s scores (to date, not only up to this game). The bigger OFF and DEF is the better one; for ALLOWED PER GAME the smaller is.'));
  }

  if (tab === 'match'){
    var mrows = [];
    POS_ORDER.forEach(function(pos){
      var pa = H.roster.filter(function(p){ return p.pos === pos && p.starter; }).sort(function(a, b){ return a.sl - b.sl; });
      var pb = A.roster.filter(function(p){ return p.pos === pos && p.starter; }).sort(function(a, b){ return a.sl - b.sl; });
      var n = Math.max(pa.length, pb.length);
      for (var i = 0; i < n; i++) mrows.push({pos:pos + (n > 1 ? ' ' + (i + 1) : ''), a:pa[i], b:pb[i]});
    });
    function pcell(p, t){ return p ? el('button', {type:'button', class:'lnk', onclick:function(){ state.selPlayer = {t:t.idx, p:p.key}; state.teamTab = 'roster'; state.selTeam = t.idx; goTeam(); }}, p.name + '  ' + f1(p.avg) + (p.ou ? '  (OUT)' : '')) : '-'; }
    body.appendChild(el('h3', null, 'UNIT AGAINST UNIT'));
    body.appendChild(table([{h:'MATCHUP', v:function(x){ return x[0]; }}, {h:'THEIRS', v:function(x){ return x[1]; }, n:true}, {h:'OURS', v:function(x){ return x[2]; }, n:true}, {h:'GAP', v:function(x){ return x[3]; }, n:true}], [
      [H.name + ' offense vs ' + A.name + ' defense', f2(H.off), f2(A.def), isNum(H.off) && isNum(A.def) ? sgn(Math.round((H.off - A.def) * 100) / 100) : '-'],
      [A.name + ' offense vs ' + H.name + ' defense', f2(A.off), f2(H.def), isNum(A.off) && isNum(H.def) ? sgn(Math.round((A.off - H.def) * 100) / 100) : '-']]));
    body.appendChild(el('p', {class:'note'}, 'THEIRS is the attacking unit, OURS the defending one; GAP is attack minus defense. Worked out here from the starters\' ratings (the game\'s formula).'));
    body.appendChild(el('h3', null, 'THE STARTERS, POSITION BY POSITION (AVERAGE RATING)'));
    body.appendChild(table([{h:'POS', v:function(x){ return x.pos; }}, {h:H.name, v:function(x){ return pcell(x.a, H); }}, {h:A.name, v:function(x){ return pcell(x.b, A); }}], mrows));
  }

  if (tab === 'h2h'){
    var mt = [];
    m.stdRes.forEach(function(x){ if ((x.h === H.id && x.a === A.id) || (x.h === A.id && x.a === H.id)) mt.push({wk:x.wk, h:x.h, a:x.a, r:x}); });
    m.sched.forEach(function(g, wk){ if (!Array.isArray(g)) return; g.forEach(function(p){ if (Array.isArray(p) && ((p[0] === H.id && p[1] === A.id) || (p[0] === A.id && p[1] === H.id)) && !mt.some(function(y){ return y.wk === wk; })) mt.push({wk:wk, h:p[0], a:p[1], r:null}); }); });
    mt.sort(function(x, y){ return x.wk - y.wk; });
    var hw = 0, aw = 0, ti = 0; mt.forEach(function(x){ if (!x.r) return; var hs = x.h === H.id ? x.r.sc[0] : x.r.sc[1], as = x.h === H.id ? x.r.sc[1] : x.r.sc[0]; if (hs > as) hw++; else if (hs < as) aw++; else ti++; });
    body.appendChild(cards([[H.name + ' WINS', String(hw)], [A.name + ' WINS', String(aw)], ['TIES', String(ti)], ['MEETINGS THIS SEASON', String(mt.length)]]));
    body.appendChild(table([{h:'WHEN', v:function(x){ return weekName(m, x.wk); }}, {h:'HOME', v:function(x){ return teamName(m, x.h); }}, {h:'AWAY', v:function(x){ return teamName(m, x.a); }},
      {h:'SCORE', v:function(x){ return x.r ? x.r.sc[0] + ' - ' + x.r.sc[1] : 'not played yet'; }, n:true}], mt, {click:function(x){ state.gameTab = 'summary'; brOpenGame(x.wk, x.h, x.a); }, rowClass:function(x){ return x.wk === G.wk ? 'me' : ''; }}));
    body.appendChild(el('p', {class:'note'}, 'Only this season\'s scores are kept by the league, so earlier years are not listed.'));
    ['team', 'team2'].forEach(function(w, i){
      var t = i ? A : H, lst = i ? la : lh;
      body.appendChild(el('details', {class:'key'}, [el('summary', null, t.name + ': EVERY GAME THIS SEASON'), brGameLog(m, t)]));
    });
  }

  if (tab === 'box'){
    if (!r) body.appendChild(el('div', {class:'msg warn'}, 'This game has not been played, so there is no box score.'));
    else {
      var tot = r.sc[0] + r.sc[1];
      body.appendChild(table([{h:'', v:function(x){ return x[0]; }}, {h:'FINAL', v:function(x){ return x[1]; }, n:true}], [[H.name + ' (HOME)', String(r.sc[0])], [A.name + ' (AWAY)', String(r.sc[1])], ['TOTAL', String(tot)]]));
      if (bx) brBoxFull(body, m, H, A, bx);
      else if (box){
        function who(g, s0, a, b, c){ if (!num(g[a]) && !num(g[b]) && !num(g[c])) return '-'; return (SLOT_POS[num(g[s0])] || '?') + ' ' + num(g[a]) + '-' + num(g[b]) + '-' + num(g[c]); }
        var mine = m.teams[m.meIdx];
        body.appendChild(el('h3', null, mine.name.toUpperCase() + ': THE STAT LINE OF THIS GAME (PLAYED BY HAND)'));
        body.appendChild(kv([['Passing (completions-attempts)', num(box[GL.CMP]) + '-' + num(box[GL.ATT])], ['Passing yards', String(num(box[GL.PYD]))], ['Passing touchdowns', String(num(box[GL.PTD]))], ['Interceptions thrown', String(num(box[GL.INT]))],
          ['Rushing (attempts-yards-touchdowns)', num(box[GL.RATT]) + '-' + num(box[GL.RYD]) + '-' + num(box[GL.RTD])], ['Field goals (made-tried)', num(box[GL.FGM]) + '-' + num(box[GL.FGA])],
          ['First downs', String(num(box[GL.FD]))], ['Turnovers', String(num(box[GL.TO]))], ['Sacks taken', String(num(box[GL.SACK]))], ['Overtime', num(box[GL.OT]) ? 'Yes' : 'No'],
          ['Top rusher (att-yds-td)', who(box, GL.RSLOT, GL.RRATT, GL.RRYD, GL.RRTD)], ['Top receiver (catches-yds-td)', who(box, GL.CSLOT, GL.CCAT, GL.CCYD, GL.CCTD)]]));
        body.appendChild(el('p', {class:'note'}, 'From the game log of my game save. The other team\'s line is not logged.'));
      } else body.appendChild(el('div', {class:'msg warn', id:'noBox'}, 'SCORE ONLY. ' + (r.src === 'hand' ? 'This game was played by hand, but no box score was saved for it (it was played before the phone saved box scores, or the box did not match the result).' : 'This game was simulated: the league keeps its final score and nothing else, so there are no yards or touchdowns.') + ' The numbers HQ can work out are on TEAM STATS and MATCHUP.'));
      var bn = brBxNote(m); if (bn) body.appendChild(bn);
    }
  }

  if (tab === 'data'){
    body.appendChild(brRaw('THE RESULT, AS STORED', r ? r : {note:'not played yet'}, 'rawResult'));
    var pair = null; m.sched.forEach(function(g, wk){ if (wk === G.wk && Array.isArray(g)) g.forEach(function(p){ if (Array.isArray(p) && p[0] === H.id && p[1] === A.id) pair = {week:wk, home:p[0], away:p[1]}; }); });
    body.appendChild(brRaw('THE SCHEDULE ENTRY, AS STORED', pair || {note:'not on the regular schedule (a playoff game)'}, 'rawSched'));
    body.appendChild(brRaw('THE BOX SCORE, AS STORED (bx on the week document)', bx ? [bx.s, bx.wk, bx.a, bx.b, bx.pa, bx.pb, [bx.Ta, bx.Tb], [bx.Pa.map(function(l){ return [l.id].concat(l.v); }), bx.Pb.map(function(l){ return [l.id].concat(l.v); })]] : {note:'none for this game'}, 'rawBx'));
    body.appendChild(brRaw('GAME LOG ROW OF MY GAME SAVE', box || {note:'none for this game'}, 'rawGl'));
    body.appendChild(kv([['Week index', String(G.wk)], ['Home team id', String(H.id)], ['Away team id', String(A.id)], ['Source', r ? str(r.src, 'sim') : '-'], ['Season', str(m.season, '-')]]));
  }
}

/* ---------------- the schedule: weeks and games ---------------- */
function vScheduleStd(main){
  var m = state.m, P = m.po, nW = m.sched.length;
  add(main, [el('h1', null, 'SCHEDULE AND RESULTS'), el('p', {class:'sub'}, 'Pick a week. Click a game to open its page.')]);
  if (!nW){ main.appendChild(el('div', {class:'msg warn'}, 'This league has no schedule stored.')); return; }
  var nAll = nW + (P ? (P.shaped ? P.rounds.filter(function(x){ return !x.tbd; }).length : (P.round >= 1 ? 2 : 1)) : 0);
  if (state.selWeek == null || state.selWeek >= nAll){
    var w0 = 0;
    if (P) w0 = nAll - 1; else { var wp = Math.max(0, num(m.L.wk)); w0 = Math.max(0, Math.min(nW - 1, m.played ? wp - 1 : 0)); }
    state.selWeek = w0;
  }
  var w = state.selWeek, f = state.schedTeam == null ? 'all' : state.schedTeam;
  var tsel = el('select', {id:'schedTeam', 'aria-label':'Team'}, [el('option', {value:'all'}, 'ALL TEAMS')].concat(m.teams.map(function(t){ return el('option', {value:t.idx}, t.name + (t.mine ? '  (MY TEAM)' : '')); })));
  tsel.value = String(f);
  tsel.addEventListener('change', function(){ state.schedTeam = tsel.value === 'all' ? 'all' : Number(tsel.value); render(); });
  var top = [el('label', {class:'note'}, 'SHOW '), tsel];
  if (m.meIdx >= 0) top.push(el('button', {type:'button', class:'btn', id:'btnMineOnly', onclick:function(){ state.schedTeam = m.meIdx; render(); }}, 'MY TEAM'));
  main.appendChild(el('div', {class:'row'}, top));
  if (f !== 'all' && m.teams[f]){
    var t = m.teams[f], sm = brSum(brGames(m, t));
    main.appendChild(el('h2', null, [swatch(t.col.c), swatch(t.col.d), t.name + ': EVERY GAME']));
    main.appendChild(cards([['W-L-T', recStr(t.rec)], ['PF / GAME', brAvg(sm.ppg)], ['PA / GAME', brAvg(sm.papg)], ['HOME', sm.home], ['AWAY', sm.away], ['LAST 5', sm.l5], ['STREAK', sm.strk]]));
    main.appendChild(brGameLog(m, t));
    return;
  }
  var chips = el('div', {class:'chips', id:'weekChips', role:'group', 'aria-label':'Weeks'});
  for (var i = 0; i < nAll; i++) (function(i){
    var played = m.stdRes.some(function(r){ return r.wk === i; });
    chips.appendChild(el('button', {type:'button', class:'chip' + (i === w ? ' on' : '') + (played ? '' : ' dim') + (i >= nW ? ' po' : ''), 'data-week':i, title:weekName(m, i), onclick:function(){ state.selWeek = i; render(); }}, i < nW ? String(i + 1) : 'P' + (i - nW + 1)));
  })(i);
  main.appendChild(el('div', {class:'chiprow'}, [el('span', {class:'note'}, 'WEEK'), chips]));
  var rows = [];
  function addRow(h, a, r, sn){ rows.push({h:teamById(m, h), a:teamById(m, a), hid:h, aid:a, r:r, hs:sn ? sn[0] : '', as:sn ? sn[1] : ''}); }
  if (w < nW) (m.sched[w] || []).forEach(function(p){ if (!Array.isArray(p)) return; addRow(p[0], p[1], m.stdRes.filter(function(x){ return x.wk === w && x.h === p[0] && x.a === p[1]; })[0]); });
  else {
    var prd = P.shaped ? P.rounds[w - nW] : null;
    (P.shaped ? (prd ? prd.pairs : []) : poPairs(m, w - nW)).forEach(function(pr){ addRow(pr.h, pr.a, pr.r, ['(' + (P.shaped ? roundSeed(P, prd, pr.h) : seedOf(P, pr.h)) + ') ', '(' + (P.shaped ? roundSeed(P, prd, pr.a) : seedOf(P, pr.a)) + ') ']); });
  }
  if (w >= nW) m.stdRes.forEach(function(x){ if (x.wk === w && !rows.some(function(y){ return y.hid === x.h && y.aid === x.a; })) addRow(x.h, x.a, x); });       /* the consolation game */
  var pl = rows.filter(function(x){ return x.r; });
  main.appendChild(el('h2', null, weekName(m, w).toUpperCase()));
  if (pl.length) main.appendChild(el('p', {class:'note'}, pl.length + ' of ' + rows.length + ' played. Points per game: ' + brAvg(pl.reduce(function(s, x){ return s + x.r.sc[0] + x.r.sc[1]; }, 0) / pl.length / 2) + ' a team. Home teams won ' + pl.filter(function(x){ return x.r.sc[0] > x.r.sc[1]; }).length + '.'));
  if (!rows.length) main.appendChild(el('p', {class:'note'}, 'No games listed for this round yet.'));
  var grid = el('div', {class:'ggrid', id:'gameGrid'});
  rows.forEach(function(x){
    var r = x.r, hw = r && r.sc[0] > r.sc[1], aw = r && r.sc[1] > r.sc[0], mine = (x.h && x.h.mine) || (x.a && x.a.mine);
    function line(t, id, sn, sc, win){ return el('div', {class:'gt' + (win ? ' win' : '')}, [el('span', {class:'gn'}, [sn, t ? rkEl(m, t.id) : null, t ? t.name : '?', (t && t.mine) ? tag('MY TEAM', 'me') : null]), el('b', null, r ? String(sc) : '')]); }
    grid.appendChild(el('button', {type:'button', class:'gcard' + (mine ? ' me' : ''), 'data-game':w + ':' + x.hid + ':' + x.aid, onclick:function(){ brOpenGame(w, x.hid, x.aid); }}, [
      line(x.h, x.hid, x.hs, r && r.sc[0], hw), line(x.a, x.aid, x.as, r && r.sc[1], aw),
      el('div', {class:'gfoot'}, [(brIsCons(m, w, x.hid, x.aid) ? 'CONSOLATION  ' : '') + (r ? (r.sc[0] === r.sc[1] ? 'FINAL (TIE)' : 'FINAL') : 'NOT PLAYED'), r ? srcTag(r.src) : null, el('span', {class:'gopen'}, 'OPEN')])]));
  });
  main.appendChild(grid);
}

/* ---------------- a player's detail panel (shared by TEAM and PLAYERS) ---------------- */
function brPlayerPanel(m, t, p){
  var d = el('div', {class:'pdetail', id:'playerPanel'}), g = progressOf(p), raw = (m.L.teams[t.idx] && Array.isArray(m.L.teams[t.idx].ro)) ? m.L.teams[t.idx].ro[p.key] : null;
  d.appendChild(el('h2', {style:'margin-top:0'}, [p.name, p.star ? tag('STAR', 'star') : null, p.starter ? tag('STARTER', 'st') : tag('BACKUP', 'bk'), p.ou ? tag(outText(p), 'rt') : null]));
  d.appendChild(el('p', {class:'note'}, [p.pos + ' for ', brTeamLink(m, t), t.mine ? ' (my team)' : '', '. ', el('button', {type:'button', class:'lnk', onclick:function(){ state.selPlayer = {t:t.idx, p:p.key}; state.teamTab = 'roster'; brOpenTeam(t, 'roster'); }}, 'OPEN ON THE ROSTER')]));
  d.appendChild(cards([['AGE', str(p.age, '-')], ['RATING (AVG)', f1(p.avg)], ['POTENTIAL', rd(p.pot)], ['XP', str(p.xp, '-')], ['DEPTH SLOT', String(p.sl + 1)], ['AT POTENTIAL', g == null ? '-' : Math.round(g) + '%']]));
  var keys = Object.keys(p.rt).sort(function(a, b){ var x = RT_ORDER.indexOf(a), y = RT_ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
  d.appendChild(el('h3', null, 'RATINGS'));
  if (!keys.length) d.appendChild(el('p', {class:'note'}, 'No ratings stored.'));
  else d.appendChild(table([{h:'RATING', v:function(k){ return k.toUpperCase(); }}, {h:'NOW', v:function(k){ return rd(p.rt[k]); }, n:true}, {h:'POT', v:function(k){ return rd(p.pot); }, n:true},
    {h:'ROOM', v:function(k){ return (isNum(p.pot) && isNum(p.rt[k])) ? (Math.round((p.pot - p.rt[k]) * 10) / 10).toFixed(1) : '-'; }, n:true},
    {h:'PROGRESS', v:function(k){ return (isNum(p.pot) && p.pot > 0 && isNum(p.rt[k])) ? [bar(100 * p.rt[k] / p.pot), ' ' + Math.round(100 * p.rt[k] / p.pot) + '%'] : '-'; }}], keys));
  /* where he stands: his place among the league's players at his position, by average rating */
  var peers = []; m.teams.forEach(function(x){ x.roster.forEach(function(q){ if (q.pos === p.pos && isNum(q.avg)) peers.push(q.avg); }); });
  if (isNum(p.avg) && peers.length > 1){
    var better = peers.filter(function(v){ return v > p.avg; }).length;
    d.appendChild(el('p', {class:'note'}, '#' + (better + 1) + ' of ' + peers.length + ' ' + p.pos + ' in the league by average rating (league average ' + f1(peers.reduce(function(s, v){ return s + v; }, 0) / peers.length) + ').'));
  }
  d.appendChild(el('h3', null, 'CAREER'));
  var cr = p.cr.filter(Array.isArray);
  if (!cr.length) d.appendChild(el('p', {class:'note'}, 'No career lines yet: a line [season, games] is added at the end of each season.'));
  else {
    var tot = cr.reduce(function(s, r){ return s + num(r[1]); }, 0), rows = cr.slice().sort(function(a, b){ return num(a[0]) - num(b[0]); }).map(function(r){ return {s:str(r[0], '-'), g:str(r[1], '-')}; });
    rows.push({s:'CAREER', g:String(tot), total:true});
    d.appendChild(table([{h:'SEASON', v:function(r){ return r.s; }, n:true}, {h:'GAMES', v:function(r){ return r.g; }, n:true}], rows, {rowClass:function(r){ return r.total ? 'me' : ''; }}));
  }
  var byHand = brPlayerCareerEl(m, p); if (byHand) d.appendChild(byHand);
  d.appendChild(el('p', {class:'note'}, 'Yards and touchdowns exist only for the games the phone played by hand (BY HAND above). AVG, ROOM, PROGRESS and the place among the league\'s players are worked out here.'));
  d.appendChild(brRaw('ALL DATA: THIS PLAYER, AS STORED', raw || {name:p.name}, 'rawPlayer'));
  return d;
}

/* ---------------- TEAM: a list on the left, tabs on the right ---------------- */
function vTeamStd(main){
  var m = state.m;
  if (state.selTeam == null || !m.teams[state.selTeam]) state.selTeam = m.meIdx >= 0 ? m.meIdx : 0;
  var full = state.view === 'teampage';
  var t = m.teams[state.selTeam], P = m.po, tab = state.teamTab || 'overview', S = t.str, edge = t.edge, list2 = brGames(m, t), sm = brSum(list2);
  if (!full) add(main, [el('h1', null, 'TEAMS'), el('p', {class:'sub'}, 'Pick a team on the left; its tabs are on the right. Press OPEN beside a team name for its own full-screen page.')]);
  var list = el('div', {class:'tlist', role:'list', id:'teamList'}), lastG = null;
  m.teams.slice().sort(function(a, b){ var x = groupOf(m, a).order - groupOf(m, b).order; if (x) return x; return m.played ? m.place[a.idx] - m.place[b.idx] : a.idx - b.idx; }).forEach(function(x){
    var g = groupOf(m, x);
    if (g.label !== lastG){ list.appendChild(el('div', {class:'gh'}, g.label.toUpperCase())); lastG = g.label; }
    list.appendChild(el('div', {class:'trw'}, [
      el('button', {type:'button', class:x.idx === state.selTeam ? 'on' : '', 'data-team':x.idx, onclick:function(){ state.selTeam = x.idx; render(); }}, [el('span', null, (x.mine ? '* ' : '') + x.name), el('span', null, recStr(x.rec))]),
      el('button', {type:'button', class:'tfull', 'data-tfull':x.idx, title:'Open ' + x.name + ' full screen', 'aria-label':'Open ' + x.name + ' full screen', onclick:function(){ openTeamPage(x.idx, 'overview', 'team'); }}, 'OPEN')]));
  });
  var d = el('div', {class:'teampane' + (full ? ' full' : '')});
  if (full){
    var bar = el('div', {class:'tpbar', id:'tpBar'}), pick = el('select', {id:'tpPick', 'aria-label':'Team', onchange:function(e){ state.selTeam = +e.target.value; render(); }});
    m.teams.slice().sort(function(a, b){ var x = groupOf(m, a).order - groupOf(m, b).order; return x || a.idx - b.idx; }).forEach(function(x){ pick.appendChild(el('option', {value:x.idx, selected:x.idx === t.idx ? true : null}, (x.mine ? '* ' : '') + x.name)); });
    d.appendChild(bar);
  }
  var where = groupOf(m, t).label + (m.byDiv ? ' division' : '') + (m.played ? '  |  league place #' + m.place[t.idx] + ' of ' + m.teamCount : '');
  if (P && seedOf(P, t.id) > 0) where += '  |  playoff seed ' + seedOf(P, t.id) + (P.shaped && P.byes[t.id] ? ' (BYE)' : '') + ': ' + P.status[t.id];
  else if (P && P.cseedNo && P.cseedNo[t.id]) where += '  |  conference playoff seed ' + P.cseedNo[t.id] + (P.cbyes[t.id] ? ' (BYE)' : '') + ': ' + P.status[t.id];
  else if (P && !(P.rc && !P.fieldSet)) where += '  |  did not make the playoffs';
  if (m.poll){ var pk = m.poll.r.indexOf(t.id); if (pk >= 0) where += '  |  ' + rankName(m) + ': #' + (pk + 1); }
  if (full){
    /* HQ 0.31: ONE top line: the buttons, the team (colors, name, MY TEAM), its conference and standing, then the league name and the team picker on the right */
    add(bar, [el('button', {type:'button', class:'btn sm', id:'btnTpLeague', onclick:function(){ go('team'); }}, '< BACK TO THE LEAGUE'),
      state.tpFrom === 'myteams' ? el('button', {type:'button', class:'btn sm', id:'btnTpMine', onclick:function(){ go('myteams'); }}, '< MY TEAMS') : null,
      el('h2', {class:'tph'}, [swatch(t.col.c), swatch(t.col.d), t.name, t.mine ? tag('MY TEAM', 'me') : null]),
      el('span', {class:'note tpw', id:'teamWhere'}, where),
      el('span', {class:'lgn', id:'tpLeague'}, m.name), pick]);
  } else {
    d.appendChild(el('h2', {style:'margin-top:0'}, [swatch(t.col.c), swatch(t.col.d), t.name, t.mine ? tag('MY TEAM', 'me') : null, el('button', {type:'button', class:'lnk tpopen', id:'btnTpOpen', onclick:function(){ openTeamPage(t.idx, state.teamTab || 'overview', 'team'); }}, 'OPEN FULL SCREEN')]));
    d.appendChild(el('p', {class:'note', id:'teamWhere'}, where));
  }
  var tabs = [['overview', 'OVERVIEW'], ['roster', 'ROSTER'], ['games', 'GAMES'], ['seasons', 'SEASON STATS'], ['uniforms', 'UNIFORMS'], ['tech', 'TECH DETAILS'], ['past', 'PAST SEASONS'], ['data', 'ALL DATA']];
  d.appendChild(brTabs('teamTabs', tabs, tab, function(k){ state.teamTab = k; render(); }));
  var body = el('div', {class:'tabbody', id:'teamBody'}); d.appendChild(body);

  if (tab === 'overview'){
    body.appendChild(cards([['W-L-T', recStr(t.rec)], ['PCT', pctStr(t.rec)], ['PF', String(t.rec.pf)], ['PA', String(t.rec.pa)], ['DIF', sgn(t.rec.pf - t.rec.pa)], ['PF / GAME', brAvg(sm.ppg)], ['PA / GAME', brAvg(sm.papg)]]));
    body.appendChild(cards([['HOME', sm.home], ['AWAY', sm.away], ['LAST 5', sm.l5], ['STREAK', sm.strk], ['OFF', f2(t.off)], ['DEF', f2(t.def)], ['EDGE', edge == null ? '-' : String(edge)]]));
    var lastG2 = list2.filter(function(g){ return g.played; }).slice(-1)[0], nextG = list2.filter(function(g){ return !g.played; })[0], gb = [];
    function gbtn(label, g){ return el('button', {type:'button', class:'gbtn', onclick:function(){ brOpenGame(g.wk, g.h, g.a); }}, [el('b', null, label), el('span', null, g.label + ' ' + (g.home ? 'vs' : 'at') + ' ' + (g.opp ? g.opp.name : '?') + (g.played ? ':  ' + g.res + ' ' + g.pf + '-' + g.pa : ''))]); }
    if (lastG2) gb.push(gbtn('LAST GAME', lastG2)); if (nextG) gb.push(gbtn('NEXT GAME', nextG));
    if (sm.best) gb.push(gbtn('BEST WIN', sm.best)); if (sm.worst && sm.worst.res === 'L') gb.push(gbtn('WORST LOSS', sm.worst));
    if (gb.length) body.appendChild(el('div', {class:'gbtns'}, gb));
    if (t.owner && t.owner !== 'ai') body.appendChild(el('p', {class:'note'}, 'Owner: a human team.'));
    var hurt = t.roster.filter(function(p){ return p.ou; });
    if (hurt.length) body.appendChild(el('p', {class:'note', id:'hurtNote'}, hurt.length + ' starter' + (hurt.length === 1 ? ' is' : 's are') + ' hurt (' + hurt.map(function(p){ return p.pos + ' ' + p.name + ' ' + outText(p).toLowerCase(); }).join(', ') + ').'));
    if (typeof teamExtrasCard === 'function') teamExtrasCard(body, m, t);
    var stars = t.roster.filter(function(p){ return p.star; }).sort(function(a, b){ return num(b.pot) - num(a.pot); }).slice(0, 5);
    if (stars.length){ body.appendChild(el('h3', null, 'STARS')); body.appendChild(table([{h:'NAME', v:function(p){ return p.name; }}, {h:'POS', v:function(p){ return p.pos; }}, {h:'AVG', v:function(p){ return f1(p.avg); }, n:true}, {h:'POT', v:function(p){ return rd(p.pot); }, n:true}],
      stars, {click:function(p){ state.selPlayer = {t:t.idx, p:p.key}; state.teamTab = 'roster'; render(); }})); }
    body.appendChild(el('h3', null, 'THE LAST FIVE GAMES'));
    body.appendChild(sm.last.length ? table([{h:'WHEN', v:function(g){ return g.label; }}, {h:'OPPONENT', v:function(g){ return g.opp ? g.opp.name : '?'; }}, {h:'RESULT', v:function(g){ return g.res + ' ' + g.pf + '-' + g.pa; }, n:true}], sm.last, {click:function(g){ brOpenGame(g.wk, g.h, g.a); }}) : el('p', {class:'note'}, 'No games played yet.'));
  }

  if (tab === 'roster'){
    var positions = POS_ORDER.concat(Array.from(new Set(t.roster.map(function(p){ return p.pos; }))).filter(function(p){ return POS_ORDER.indexOf(p) < 0; })).filter(function(pos){ return t.roster.some(function(p){ return p.pos === pos; }); });
    var fpos = state.rosPos && positions.indexOf(state.rosPos) >= 0 ? state.rosPos : 'ALL';
    var chips = el('div', {class:'chips', id:'rosChips'}, [el('button', {type:'button', class:'chip' + (fpos === 'ALL' ? ' on' : ''), 'data-pos':'ALL', onclick:function(){ state.rosPos = 'ALL'; render(); }}, 'ALL')].concat(positions.map(function(pos){
      return el('button', {type:'button', class:'chip' + (fpos === pos ? ' on' : ''), 'data-pos':pos, onclick:function(){ state.rosPos = pos; render(); }}, pos); })));
    body.appendChild(chips);
    var sp = state.selPlayer, vis = t.roster.filter(function(p){ return fpos === 'ALL' || p.pos === fpos; });
    var cur = (sp && sp.t === t.idx) ? t.roster.filter(function(p){ return p.key === sp.p; })[0] : null;
    if (!cur || (fpos !== 'ALL' && cur.pos !== fpos)) cur = vis.slice().sort(function(a, b){ return POS_ORDER.indexOf(a.pos) - POS_ORDER.indexOf(b.pos) || a.sl - b.sl; })[0];
    var plist = el('div', {class:'plist', role:'list', id:'rosterList'});
    positions.forEach(function(pos){
      if (fpos !== 'ALL' && fpos !== pos) return;
      var ps = t.roster.filter(function(p){ return p.pos === pos; }).sort(function(a, b){ return a.sl - b.sl; }), need = STARTERS[pos];
      plist.appendChild(el('div', {class:'gh'}, pos + (need ? '  (starters: ' + need + ')' : '')));
      ps.forEach(function(p){
        plist.appendChild(el('button', {type:'button', class:'prow' + (cur && p.key === cur.key ? ' on' : ''), 'data-player':p.key, onclick:function(){ state.selPlayer = {t:t.idx, p:p.key}; render(); }}, [
          el('span', {class:'pn'}, [(state.m.full ? (p.sl + 1) + '. ' : '') + p.name, p.star ? tag('STAR', 'star') : null, p.starter ? null : tag('BACKUP', 'bk'), p.ou ? tag(outText(p), 'rt') : null]),
          el('span', {class:'pv'}, f1(p.avg))]));
      });
    });
    body.appendChild(el('div', {class:'split2'}, [plist, cur ? brPlayerPanel(m, t, cur) : el('p', {class:'note'}, 'No players.')]));
    var miss = [];
    positions.forEach(function(pos){ var need = STARTERS[pos], have = t.roster.filter(function(p){ return p.pos === pos && p.starter; }).length; if (need && have < need) miss.push(pos + ' ' + have + '/' + need); });
    if (miss.length) body.appendChild(el('p', {class:'note'}, 'Missing starters: ' + miss.join(', ') + '.'));
    body.appendChild(el('p', {class:'note'}, 'The number on the right is the player\'s average rating. STAR = potential ' + rd(m.starMin) + ' or more (the file has no star flag of its own).'));
  }

  if (tab === 'games'){
    body.appendChild(cards([['PLAYED', String(sm.g)], ['W-L-T', recStr(t.rec)], ['PF / GAME', brAvg(sm.ppg)], ['PA / GAME', brAvg(sm.papg)], ['CLOSE GAMES', String(sm.close)], ['BLOWOUTS', String(sm.blow)]]));
    body.appendChild(brGameLog(m, t));
    body.appendChild(el('p', {class:'note'}, 'Click a game to open it. Green rows are wins, red rows losses.'));
    if (m.save && m.gl.length && t.mine){
      var det = el('details', {class:'key', id:'handStats'}, [el('summary', null, 'STAT LINES OF MY HAND-PLAYED GAMES (FROM MY GAME SAVE)')]); var inner = el('div'); vStatsOld(inner); det.appendChild(inner); body.appendChild(det);
    }
  }

  if (tab === 'seasons'){
    var tsn = brTeamSeasons(m, t), Xb = brBx(m);
    if (!tsn.length) body.appendChild(el('p', {class:'note'}, 'No seasons yet.'));
    else {
      function tsum(x, i){ return x.c[i] ? String(x.T[i]) : '-'; }
      body.appendChild(cards([['SEASONS ON RECORD', String(tsn.length)], ['TITLES', String(tsn.filter(function(x){ return x.ch; }).length)], ['GAMES PLAYED BY HAND (BOX SCORES)', String(tsn.reduce(function(a, x){ return a + x.n; }, 0))]]));
      body.appendChild(table([
        {h:'SEASON', v:function(x){ return [String(x.s), x.cur ? tag('NOW', 'st') : null, x.ch ? tag('CHAMPION', 'st') : (x.ru ? tag('RUNNER-UP', 'rt') : null)]; }, n:true},
        {h:'W-L-T', v:function(x){ return x.r ? x.r.w + '-' + x.r.l + '-' + x.r.t : '-'; }, n:true},
        {h:'PCT', hm:true, v:function(x){ return x.r ? pctStr(x.r) : '-'; }, n:true},
        {h:'PF', v:function(x){ return x.r ? String(x.r.pf) : '-'; }, n:true}, {h:'PA', v:function(x){ return x.r ? String(x.r.pa) : '-'; }, n:true},
        {h:'DIF', v:function(x){ return x.r ? sgn(x.r.pf - x.r.pa) : '-'; }, n:true},
        {h:'PF/G', hm:true, v:function(x){ return x.r ? brDiv(x.r.pf, x.r.w + x.r.l + x.r.t) : '-'; }, n:true}, {h:'PA/G', hm:true, v:function(x){ return x.r ? brDiv(x.r.pa, x.r.w + x.r.l + x.r.t) : '-'; }, n:true},
        {h:'H GAMES', v:function(x){ return x.n ? String(x.n) : '-'; }, n:true},
        {h:'PASS YDS', hm:true, v:function(x){ return tsum(x, 3); }, n:true}, {h:'PASS TD', hm:true, v:function(x){ return tsum(x, 4); }, n:true}, {h:'INT', hm:true, v:function(x){ return tsum(x, 5); }, n:true},
        {h:'RUSH YDS', hm:true, v:function(x){ return tsum(x, 7); }, n:true}, {h:'RUSH TD', hm:true, v:function(x){ return tsum(x, 8); }, n:true},
        {h:'TOTAL YDS', hm:true, v:function(x){ return tsum(x, 14); }, n:true}, {h:'TD', hm:true, v:function(x){ return tsum(x, 15); }, n:true}, {h:'TURNOVERS', hm:true, v:function(x){ return tsum(x, 16); }, n:true}
      ], tsn, {rowClass:function(x){ return x.cur ? 'me' : ''; }}));
      body.appendChild(el('p', {class:'note', id:'seasonsNote'}, 'W-L-T, PF and PA are the whole season (the league record). The yard and touchdown columns add up only the games the phone played by hand (H GAMES); a simulated game keeps its score only. A dash: no box score for that season.'));
      var bnx = brBxNote(m); if (bnx) body.appendChild(bnx);
      var hb = tsn.filter(function(x){ return Xb.seasons[x.s]; });
      if (hb.length){ body.appendChild(el('h3', null, 'THIS TEAM\'S PLAYER LEADERS, SEASON BY SEASON (HAND-PLAYED GAMES)')); hb.forEach(function(x){ body.appendChild(el('details', {class:'key season', 'data-bxseason':x.s}, [el('summary', null, 'Season ' + x.s), brLeadersEl(m, x.s, t.id, 3)])); }); }
    }
  }

  if (tab === 'uniforms'){ if (typeof lookCard === 'function') lookCard(body, m, t); }

  if (tab === 'tech'){
    function eff(x){ return (x != null && edge != null) ? f2(x + edge) : '-'; }
    body.appendChild(el('h3', null, 'UNIT STRENGTHS (THE GAME\'S FORMULA, WORKED OUT HERE; NOT STORED IN THE FILE)'));
    body.appendChild(table([{h:'UNIT', v:function(r){ return r[0]; }}, {h:'VALUE', v:function(r){ return r[1]; }, n:true}, {h:'HOW', v:function(r){ return r[2]; }}], [
      ['QB (q)', f2(S.q), '(arm + accuracy) / 2'], ['RECEIVERS (rc)', f2(S.rc), '(speed + catching of WR1, WR2, WR3 and the TE) / 8'], ['RUNNING BACK', f2(S.rb), 'the RB\'s run rating'], ['O-LINE', f2(S.ol), 'average blocking of the 5 linemen'],
      ['OFF', f2(S.off), '(q + rc + RB + O-line) / 4'], ['DEF', f2(S.def), 'average of the 11 defenders (4 DL, 3 LB, 4 DB)'], ['EDGE', edge == null ? '-' : String(edge), 'the team\'s own bonus, as stored; added to OFF and DEF in the sim'],
      ['OFF WITH EDGE', eff(S.off), 'what the sim uses for offense'], ['DEF WITH EDGE', eff(S.def), 'what the sim uses for defense']]));
    if (S.off == null || S.def == null) body.appendChild(el('p', {class:'note'}, 'A unit could not be worked out because a starter or a rating is missing.'));
    var raw = m.L.teams[t.idx] || {};
    body.appendChild(el('h3', null, 'THE FILE\'S FIELDS FOR THIS TEAM'));
    body.appendChild(kv([['Team id', str(t.id, '-')], ['Position in the file', String(t.idx)], ['Conference / division index', t.conf + ' / ' + t.div], ['Owner', str(t.owner, '-')], ['Credits', str(t.credits, '-')], ['Edge', edge == null ? '-' : String(edge)],
      ['Primary color', str(t.col.c, '-')], ['Secondary color', str(t.col.d, '-')], ['Players stored', String(t.roster.length)], ['Record stored (w, l, t, pf, pa)', Array.isArray(raw.rc) ? raw.rc.join(', ') : '-'], ['Own wardrobe', t.wd ? 'Yes' : 'No'], ['Personality', t.sty ? JSON.stringify(t.sty) : 'default']]));
  }

  if (tab === 'past'){
    var seasons = m.hist.map(function(h){ var x = Array.isArray(h.st) ? h.st[t.idx] : null; return {s:h.s, x:Array.isArray(x) ? x : null, ch:h.ch === t.id, ru:h.ru === t.id, h:h}; }).sort(function(a, b){ return b.s - a.s; });
    if (!seasons.length) body.appendChild(el('p', {class:'note', id:'noPast'}, 'No past seasons yet: the league writes one at the end of each season.'));
    else {
      var titles = seasons.filter(function(r){ return r.ch; }).length;
      body.appendChild(cards([['SEASONS ON RECORD', String(seasons.length)], ['TITLES', String(titles)], ['RUNNER-UP', String(seasons.filter(function(r){ return r.ru; }).length)]]));
      seasons.forEach(function(r){
        var x = r.x, res = r.ch ? 'CHAMPIONS' : (r.ru ? 'RUNNER-UP' : '');
        var all = (r.h.st || []).map(function(y, i){ return {i:i, y:y}; }).filter(function(o){ return Array.isArray(o.y); }).sort(function(a, b){ return brPct(b.y[0], b.y[1], b.y[2]) - brPct(a.y[0], a.y[1], a.y[2]) || (b.y[3] - b.y[4]) - (a.y[3] - a.y[4]); });
        var place = x ? all.map(function(o){ return o.i; }).indexOf(t.idx) + 1 : 0;
        var ch = teamById(m, r.h.ch), ru = teamById(m, r.h.ru);
        body.appendChild(el('details', {class:'key season', 'data-season':r.s}, [
          el('summary', null, 'Season ' + r.s + (x ? ':  ' + x[0] + '-' + x[1] + '-' + x[2] + '  (PF ' + x[3] + ', PA ' + x[4] + ')' : '') + (res ? '  -  ' + res : '')),
          kv([['Record', x ? x[0] + '-' + x[1] + '-' + x[2] : '-'], ['Points for / against', x ? x[3] + ' / ' + x[4] : '-'], ['Point difference', x ? sgn(x[3] - x[4]) : '-'], ['Win percentage', x ? pctStr({w:x[0], l:x[1], t:x[2]}) : '-'],
            ['Place in the league (by record, then points difference)', place ? '#' + place + ' of ' + all.length : '-'], ['Champion', ch ? ch.name : '-'], ['Runner-up', ru ? ru.name : '-']]),
          brBx(m).seasons[r.s] ? el('div', {class:'bxpast'}, [el('h3', null, 'THIS TEAM\'S LEADERS (HAND-PLAYED GAMES)'), brLeadersEl(m, r.s, t.id, 3)]) : null,
          table([{h:'#', v:function(o, i){ return String(i + 1); }, n:true}, {h:'TEAM', v:function(o){ return m.teams[o.i] ? m.teams[o.i].name : '?'; }}, {h:'W-L-T', v:function(o){ return o.y[0] + '-' + o.y[1] + '-' + o.y[2]; }, n:true}, {h:'PF-PA', v:function(o){ return o.y[3] + '-' + o.y[4]; }, n:true}],
            all, {rowClass:function(o){ return o.i === t.idx ? 'me' : ''; }})]));
      });
      body.appendChild(el('p', {class:'note'}, 'Click a season to open it. Only the final record of each past season is kept (no game scores).'));
    }
  }

  if (tab === 'data'){
    var tr = m.L.teams[t.idx] || {}, cp = {}; Object.keys(tr).forEach(function(k){ if (k !== 'ro') cp[k] = tr[k]; });
    body.appendChild(brRaw('THIS TEAM, AS STORED (WITHOUT THE PLAYERS)', cp, 'rawTeam'));
    body.appendChild(brRaw('ALL ' + (tr.ro ? tr.ro.length : 0) + ' PLAYERS, AS STORED', tr.ro || [], 'rawRoster'));
    body.appendChild(brRaw('THIS TEAM\'S PAST SEASON RECORDS', m.hist.map(function(h){ return {season:h.s, record:Array.isArray(h.st) ? h.st[t.idx] : null, champion:h.ch === t.id, runnerUp:h.ru === t.id}; }), 'rawHist'));
    body.appendChild(brRaw('THIS TEAM\'S GAMES, AS STORED', list2.map(function(g){ return {wk:g.wk, h:g.h, a:g.a, result:g.r}; }), 'rawGames'));
  }
  if (full) main.appendChild(d); else main.appendChild(el('div', {class:'split'}, [list, d]));
}

/* ---------------- PLAYERS: the whole league, filters and sorting ---------------- */
function vPlayerStd(main){
  var m = state.m, F = state.pf = state.pf || {team:'all', pos:'ALL', sort:'avg', q:''};
  add(main, [el('h1', null, 'PLAYERS'), el('p', {class:'sub'}, 'Every player in the league. Filter, sort, click a name for the details.')]);
  var pTab = state.pTab || 'list';
  main.appendChild(brTabs('playerTabs', [['list', 'PLAYERS AND RATINGS'], ['stats', 'STATS (PLAYED BY HAND)']], pTab, function(k){ state.pTab = k; render(); }));
  if (pTab === 'stats') return brPlayerStatsTab(main, m);
  var tsel = el('select', {id:'pTeam', 'aria-label':'Team'}, [el('option', {value:'all'}, 'ALL TEAMS')].concat(m.teams.map(function(t){ return el('option', {value:t.idx}, t.name + (t.mine ? '  (MY TEAM)' : '')); })));
  var posList = POS_ORDER.slice(), all = []; m.teams.forEach(function(t){ t.roster.forEach(function(p){ all.push({t:t, p:p}); if (posList.indexOf(p.pos) < 0) posList.push(p.pos); }); });
  var psel = el('select', {id:'pPos', 'aria-label':'Position'}, [el('option', {value:'ALL'}, 'ALL POSITIONS')].concat(posList.map(function(x){ return el('option', {value:x}, x); })));
  var SORTS = [['avg', 'RATING (AVG), BEST FIRST'], ['pot', 'POTENTIAL, BEST FIRST'], ['age', 'AGE, YOUNGEST FIRST'], ['agedn', 'AGE, OLDEST FIRST'], ['xp', 'XP, MOST FIRST'], ['prog', 'CLOSEST TO POTENTIAL'], ['name', 'NAME, A TO Z']];
  var ssel = el('select', {id:'pSort', 'aria-label':'Sort'}, SORTS.map(function(x){ return el('option', {value:x[0]}, x[1]); }));
  var qin = el('input', {type:'text', id:'pFind', placeholder:'FIND A NAME', 'aria-label':'Find a name', value:F.q, autocomplete:'off'});
  tsel.value = String(F.team); psel.value = F.pos; ssel.value = F.sort;
  [tsel, psel, ssel].forEach(function(s){ s.addEventListener('change', function(){ F.team = tsel.value === 'all' ? 'all' : Number(tsel.value); F.pos = psel.value; F.sort = ssel.value; render(); }); });
  main.appendChild(el('div', {class:'row'}, [tsel, psel, ssel, qin]));
  var lst = el('div', {class:'plist tall', id:'playerList', role:'list'}), count = el('p', {class:'note', id:'pCount'}), panel = el('div', {id:'pPanelBox'});
  function key(o){
    var p = o.p, k = F.sort;
    return k === 'avg' ? -num(p.avg) : (k === 'pot' ? -num(p.pot) : (k === 'age' ? num(p.age) : (k === 'agedn' ? -num(p.age) : (k === 'xp' ? -num(p.xp) : (k === 'prog' ? -(progressOf(p) || 0) : 0)))));
  }
  function fill(){
    var q = (qin.value || '').toLowerCase(); F.q = qin.value;
    var rows = all.filter(function(o){ return (F.team === 'all' || o.t.idx === F.team) && (F.pos === 'ALL' || o.p.pos === F.pos) && (!q || o.p.name.toLowerCase().indexOf(q) >= 0); });
    rows.sort(function(a, b){ return F.sort === 'name' ? (a.p.name < b.p.name ? -1 : 1) : key(a) - key(b); });
    count.textContent = rows.length + ' player' + (rows.length === 1 ? '' : 's') + (rows.length > 150 ? ' (the first 150 are listed: narrow it with the filters)' : '') + '.';
    lst.textContent = '';
    rows.slice(0, 150).forEach(function(o){
      var on = state.selPlayer && state.selPlayer.t === o.t.idx && state.selPlayer.p === o.p.key;
      lst.appendChild(el('button', {type:'button', class:'prow' + (on ? ' on' : ''), 'data-player':o.p.key, 'data-team':o.t.idx, onclick:function(){ state.selPlayer = {t:o.t.idx, p:o.p.key}; render(); }}, [
        el('span', {class:'pn'}, [o.p.name, el('small', null, o.p.pos + '  |  ' + o.t.name + '  |  age ' + str(o.p.age, '-') + '  |  pot ' + rd(o.p.pot)), o.p.star ? tag('STAR', 'star') : null, o.p.ou ? tag(outText(o.p), 'rt') : null]),
        el('span', {class:'pv'}, f1(o.p.avg))]));
    });
    return rows;
  }
  qin.addEventListener('input', fill);
  var rows = fill(), sp = state.selPlayer, cur = null;
  if (sp && m.teams[sp.t]) { var tt = m.teams[sp.t]; var pp = tt.roster.filter(function(x){ return x.key === sp.p; })[0]; if (pp) cur = {t:tt, p:pp}; }
  if (!cur && rows.length) cur = rows[0];
  if (cur) panel.appendChild(brPlayerPanel(m, cur.t, cur.p)); else panel.appendChild(el('p', {class:'note'}, 'Nobody matches.'));
  main.appendChild(count);
  main.appendChild(el('div', {class:'split2'}, [lst, panel]));
}

/* ---------------- STATS: teams, league notes, game log ---------------- */
function brLeagueTable(m){
  return m.teams.map(function(t){
    var gl = brGames(m, t), s = brSum(gl); s.t0 = t; s.games = gl; return s;
  });
}
function vStats(main){
  var m = state.m;
  if (!m.std) return vStatsOld(main);
  var tab = state.statTab || 'teams';
  add(main, [el('h1', null, 'STATS'), el('p', {class:'sub'}, 'Teams, league notes and every game. Worked out from the scores and ratings the league stores.')]);
  main.appendChild(brTabs('statTabs', [['teams', 'TEAMS'], ['leaders', 'SEASON LEADERS'], ['notes', 'LEAGUE NOTES'], ['units', 'UNITS'], ['log', 'GAME LOG']], tab, function(k){ state.statTab = k; render(); }));
  var body = el('div', {class:'tabbody', id:'statBody'}); main.appendChild(body);
  var T = brLeagueTable(m);
  if (tab === 'teams'){
    var cols = [
      {k:'name', h:'TEAM', v:function(s){ return [swatch(s.t0.col.c), ' ', rkEl(m, s.t0.id), s.t0.name, s.t0.mine ? tag('MY', 'me') : null]; }, s:function(s){ return s.t0.name; }},
      {k:'w', h:'W-L-T', n:true, v:function(s){ return s.w + '-' + s.l + '-' + s.t; }, s:function(s){ return -s.pct; }},
      {k:'pct', h:'PCT', n:true, hm:true, v:function(s){ return pctStr({w:s.w, l:s.l, t:s.t}); }, s:function(s){ return -s.pct; }},
      {k:'pf', h:'PF', n:true, v:function(s){ return String(s.pf); }, s:function(s){ return -s.pf; }}, {k:'pa', h:'PA', n:true, v:function(s){ return String(s.pa); }, s:function(s){ return s.pa; }},
      {k:'dif', h:'DIF', n:true, v:function(s){ return sgn(s.pf - s.pa); }, s:function(s){ return -(s.pf - s.pa); }},
      {k:'ppg', h:'PF/G', n:true, hm:true, v:function(s){ return brAvg(s.ppg); }, s:function(s){ return -num(s.ppg); }}, {k:'papg', h:'PA/G', n:true, hm:true, v:function(s){ return brAvg(s.papg); }, s:function(s){ return num(s.papg); }},
      {k:'home', h:'HOME', n:true, hm:true, v:function(s){ return s.home; }, s:function(s){ return -(s.hw[0] - s.hw[1]); }}, {k:'away', h:'AWAY', n:true, hm:true, v:function(s){ return s.away; }, s:function(s){ return -(s.aw[0] - s.aw[1]); }},
      {k:'l5', h:'LAST 5', n:true, hm:true, v:function(s){ return s.l5; }, s:function(s){ return -parseInt(s.l5, 10); }}, {k:'strk', h:'STRK', n:true, hm:true, v:function(s){ return s.strk; }, s:function(s){ return s.strk; }},
      {k:'off', h:'OFF', n:true, hm:true, v:function(s){ return f2(s.t0.off); }, s:function(s){ return -num(s.t0.off); }}, {k:'def', h:'DEF', n:true, hm:true, v:function(s){ return f2(s.t0.def); }, s:function(s){ return -num(s.t0.def); }}
    ];
    var sk = state.tsort || 'w', col = cols.filter(function(c){ return c.k === sk; })[0] || cols[1];
    T.sort(function(a, b){ var x = col.s(a), y = col.s(b); return x < y ? -1 : (x > y ? 1 : (b.pf - b.pa) - (a.pf - a.pa)); });
    var tb = table(cols.map(function(c){ return {h:c.h + (c.k === sk ? ' ▾' : ''), n:c.n, hm:c.hm, v:c.v}; }), T, {click:function(s){ brOpenTeam(s.t0, 'overview'); }, rowClass:function(s){ return s.t0.mine ? 'me' : ''; }});
    Array.prototype.forEach.call(tb.querySelectorAll('th'), function(th, i){ th.classList.add('sortable'); th.setAttribute('title', 'Sort by ' + cols[i].h); th.addEventListener('click', function(){ state.tsort = cols[i].k; render(); }); });
    body.appendChild(tb);
    body.appendChild(el('p', {class:'note'}, 'Click a heading to sort. Click a team to open it. Regular season only. OFF and DEF are the strengths worked out from the starters\' ratings.'));
  }
  if (tab === 'leaders') brLeadersTab(body, m);
  if (tab === 'notes'){
    var cards2 = [], played = m.stdRes.slice();
    function gcard(label, r, text){ if (!r) return; cards2.push(el('button', {type:'button', class:'gbtn', onclick:function(){ brOpenGame(r.wk, r.h, r.a); }}, [el('b', null, label), el('span', null, text)])); }
    function nm(id){ return teamName(m, id); }
    if (played.length){
      var big = played.slice().sort(function(a, b){ return Math.abs(b.sc[0] - b.sc[1]) - Math.abs(a.sc[0] - a.sc[1]); })[0];
      var hi = played.slice().sort(function(a, b){ return (b.sc[0] + b.sc[1]) - (a.sc[0] + a.sc[1]); })[0];
      var lo = played.slice().sort(function(a, b){ return (a.sc[0] + a.sc[1]) - (b.sc[0] + b.sc[1]); })[0];
      var cl = played.slice().sort(function(a, b){ return Math.abs(a.sc[0] - a.sc[1]) - Math.abs(b.sc[0] - b.sc[1]); })[0];
      gcard('BIGGEST WIN', big, weekName(m, big.wk) + ': ' + nm(big.h) + ' ' + big.sc[0] + ', ' + nm(big.a) + ' ' + big.sc[1]);
      gcard('MOST POINTS IN A GAME', hi, weekName(m, hi.wk) + ': ' + nm(hi.h) + ' ' + hi.sc[0] + ', ' + nm(hi.a) + ' ' + hi.sc[1] + ' (' + (hi.sc[0] + hi.sc[1]) + ')');
      gcard('FEWEST POINTS IN A GAME', lo, weekName(m, lo.wk) + ': ' + nm(lo.h) + ' ' + lo.sc[0] + ', ' + nm(lo.a) + ' ' + lo.sc[1] + ' (' + (lo.sc[0] + lo.sc[1]) + ')');
      gcard('CLOSEST GAME', cl, weekName(m, cl.wk) + ': ' + nm(cl.h) + ' ' + cl.sc[0] + ', ' + nm(cl.a) + ' ' + cl.sc[1]);
    }
    function best(f, hiWins, label, fmt){ var b = T.filter(function(s){ return s.g; }).sort(function(a, b2){ return hiWins ? f(b2) - f(a) : f(a) - f(b2); })[0]; if (b) cards2.push(el('button', {type:'button', class:'gbtn', onclick:function(){ brOpenTeam(b.t0, 'overview'); }}, [el('b', null, label), el('span', null, b.t0.name + ': ' + fmt(b))])); }
    best(function(s){ return num(s.ppg); }, true, 'BEST OFFENSE', function(s){ return brAvg(s.ppg) + ' points a game'; });
    best(function(s){ return num(s.papg); }, false, 'BEST DEFENSE', function(s){ return brAvg(s.papg) + ' allowed a game'; });
    best(function(s){ return s.pf - s.pa; }, true, 'BEST DIFFERENCE', function(s){ return sgn(s.pf - s.pa); });
    best(function(s){ return s.pf - s.pa; }, false, 'WORST DIFFERENCE', function(s){ return sgn(s.pf - s.pa); });
    best(function(s){ return s.close; }, true, 'MOST CLOSE GAMES', function(s){ return s.close + ' of ' + s.g; });
    best(function(s){ return s.t0.off; }, true, 'STRONGEST OFFENSE (RATINGS)', function(s){ return 'OFF ' + f2(s.t0.off); });
    best(function(s){ return s.t0.def; }, true, 'STRONGEST DEFENSE (RATINGS)', function(s){ return 'DEF ' + f2(s.t0.def); });
    var tot = T.reduce(function(a, s){ return {g:a.g + s.g, pf:a.pf + s.pf}; }, {g:0, pf:0}), hg = m.stdRes.filter(function(r){ return r.wk < m.sched.length; });
    body.appendChild(cards([['GAMES PLAYED', String(m.stdRes.length)], ['POINTS A TEAM-GAME', tot.g ? (tot.pf / tot.g).toFixed(1) : '-'], ['HOME TEAM WINS', hg.length ? hg.filter(function(r){ return r.sc[0] > r.sc[1]; }).length + ' of ' + hg.length : '-'], ['PLAYED BY HAND', String(m.stdRes.filter(function(r){ return r.src === 'hand'; }).length)]]));
    body.appendChild(el('div', {class:'gbtns'}, cards2));
    if (!played.length) body.appendChild(el('p', {class:'note'}, 'No games have been played yet.'));
  }
  if (tab === 'units'){
    var pos = state.unitPos || 'QB', plist = POS_ORDER.slice();
    body.appendChild(el('div', {class:'chips', id:'unitChips'}, plist.map(function(x){ return el('button', {type:'button', class:'chip' + (x === pos ? ' on' : ''), 'data-pos':x, onclick:function(){ state.unitPos = x; render(); }}, x); })));
    var ps = []; m.teams.forEach(function(t){ t.roster.forEach(function(p){ if (p.pos === pos && isNum(p.avg)) ps.push({t:t, p:p}); }); });
    ps.sort(function(a, b){ return b.p.avg - a.p.avg; });
    body.appendChild(el('h3', null, 'BEST ' + pos + ' IN THE LEAGUE (AVERAGE RATING)'));
    body.appendChild(table([{h:'#', v:function(o, i){ return String(i + 1); }, n:true}, {h:'NAME', v:function(o){ return o.p.name; }}, {h:'TEAM', v:function(o){ return o.t.name; }}, {h:'AGE', hm:true, v:function(o){ return str(o.p.age, '-'); }, n:true},
      {h:'AVG', v:function(o){ return f1(o.p.avg); }, n:true}, {h:'POT', v:function(o){ return rd(o.p.pot); }, n:true}], ps.slice(0, 15), {click:function(o){ state.selPlayer = {t:o.t.idx, p:o.p.key}; go('player'); }}));
  }
  if (tab === 'log'){
    var ti = state.logTeam != null && m.teams[state.logTeam] ? state.logTeam : (m.meIdx >= 0 ? m.meIdx : 0), t0 = m.teams[ti];
    var sel = el('select', {id:'logTeam', 'aria-label':'Team'}, m.teams.map(function(t){ return el('option', {value:t.idx}, t.name + (t.mine ? '  (MY TEAM)' : '')); })); sel.value = String(ti);
    sel.addEventListener('change', function(){ state.logTeam = Number(sel.value); render(); });
    body.appendChild(el('div', {class:'row'}, [sel]));
    var s0 = brSum(brGames(m, t0));
    body.appendChild(cards([['W-L-T', recStr(t0.rec)], ['PF / GAME', brAvg(s0.ppg)], ['PA / GAME', brAvg(s0.papg)], ['CLOSE GAMES', String(s0.close)], ['BLOWOUTS', String(s0.blow)], ['LAST 5', s0.l5], ['STREAK', s0.strk]]));
    body.appendChild(brGameLog(m, t0));
    body.appendChild(el('p', {class:'note', id:'logNote'}, 'Every game of the season with its score, margin and running record. The league stores no yards or touchdowns for a simulated game, so those columns do not exist; click a game for the team comparison.'));
    if (m.save && m.gl.length && t0.mine){ var det = el('details', {class:'key', open:'open'}, [el('summary', null, 'STAT LINES OF MY HAND-PLAYED GAMES (FROM MY GAME SAVE)')]); var inner = el('div'); vStatsOld(inner); det.appendChild(inner); body.appendChild(det); }
    else if (t0.mine) body.appendChild(el('p', {class:'note'}, 'HQ opened from your account has the league record, which holds scores. The stat line of a game you play by hand (passing, rushing, field goals) is kept in the phone\'s game save: open that save file in HQ and it shows here.'));
  }
}
