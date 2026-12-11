/* ---------- HQ 0.23: BOX SCORES AND PLAYER STATS (lg-cloud 1.5, phone v2.86). Look-only: this file only READS.
   A game the phone played by hand saves its box (bx): ONE JSON string of a list of records [season, week, a, b, pa, pb, [Ta, Tb], [Pa, Pb]] on the week document
   (week = the cloud week: 0.. regular, 100 + round in the playoffs; a = the team that played by hand, b = the opponent, pa and pb = their points).
   T = 17 numbers, -1 = not tracked: 0 first downs, 1 pass att, 2 cmp, 3 pass yds, 4 pass TD, 5 INT thrown, 6 rush att, 7 rush yds, 8 rush TD, 9 sacked, 10 fumbles lost,
   11 FG made, 12 FG tried, 13 XP made, 14 total yds, 15 total TDs, 16 turnovers. Ta is counted; Tb (the opponent drives are simulated) fills only 11, 14, 15, 16.
   P = lines of the players of team a ([] for team b): [id, passAtt, passCmp, passYds, passTD, passInt, sacked, rushAtt, rushYds, rushTD, rec, recYds, recTD, fgMade, fgTried, xpMade, xpTried],
   trailing zeros trimmed. A player record of a game save has cs = the same 16 numbers without the id: his career before the season in play.
   A simulated game keeps only its score: those games say "score only". ---------- */

var BX_TEAM = ['FIRST DOWNS', 'PASSES TRIED', 'PASSES CAUGHT', 'PASSING YARDS', 'PASSING TOUCHDOWNS', 'INTERCEPTIONS THROWN', 'RUSHES', 'RUSHING YARDS', 'RUSHING TOUCHDOWNS', 'TIMES SACKED',
  'FUMBLES LOST', 'FIELD GOALS MADE', 'FIELD GOALS TRIED', 'EXTRA POINTS MADE', 'TOTAL YARDS', 'TOTAL TOUCHDOWNS', 'TURNOVERS'];
var BX_VIEWS = ['game', 'team', 'teampage', 'player', 'stats', 'champs', 'league'];

function brBxVec(arr, n, off){ var v = []; for (var i = 0; i < n; i++){ var x = Array.isArray(arr) ? arr[i + off] : 0; v.push(isNum(x) ? x : 0); } return v; }
function brBxRec(r){
  if (!Array.isArray(r) || r.length < 8 || !isNum(r[0]) || !isNum(r[1]) || !Array.isArray(r[6]) || !Array.isArray(r[7])) return null;
  function team(t){ return Array.isArray(t) && t.length ? brBxVec(t, 17, 0).map(function(x, i){ return isNum(t[i]) ? t[i] : -1; }) : null; }
  function lines(a){ return (Array.isArray(a) ? a : []).filter(Array.isArray).map(function(l){ return {id:String(l[0]), v:brBxVec(l, 16, 1)}; }); }
  return {s:r[0], wk:r[1], a:r[2], b:r[3], pa:r[4], pb:r[5], Ta:team(r[6][0]), Tb:team(r[6][1]), Pa:lines(r[7][0]), Pb:lines(r[7][1])};
}
function brBxGk(s, wk, a, b){ a = Number(a); b = Number(b); return s + '|' + wk + '|' + Math.min(a, b) + '|' + Math.max(a, b); }
function brBxSig(m){
  var cl = state.cl;
  return (m.linked && cl && cl.cache) ? 'c' + (cl.loadedAt || 0) + ':' + Object.keys(cl.cache.weeks).length + ':' + Object.keys(cl.bxPast || {}).length : 's';
}
/* every box record the page can see: the week documents of the cloud (this season from the cache, past seasons read by brBxKick), or a game save that carries a bx */
function brBx(m){
  var sig = brBxSig(m);
  if (m._bx && m._bx.sig === sig) return m._bx;
  var X = {sig:sig, list:[], byGame:{}, seasons:{}, agg:null}, seen = {}, cl = state.cl;
  function addRec(r){
    var x = brBxRec(r); if (!x) return;
    var k = brBxGk(x.s, x.wk, x.a, x.b); if (seen[k]) return; seen[k] = 1;
    X.list.push(x); X.byGame[k] = x; X.seasons[x.s] = (X.seasons[x.s] || 0) + 1;
  }
  function addAny(x){
    if (typeof x === 'string'){ try { x = JSON.parse(x); } catch (e){ return; } }
    if (Array.isArray(x)){ if (x.length >= 8 && isNum(x[0]) && isNum(x[1]) && Array.isArray(x[6])) addRec(x); else x.forEach(addAny); }
    else if (isObj(x)) Object.keys(x).forEach(function(k){ addAny(x[k]); });
  }
  if (m.linked && cl && cl.cache){
    Object.keys(cl.cache.weeks).forEach(function(k){ var d = cl.cache.weeks[k]; if (d && typeof d.bx === 'string' && d.bx) addAny(d.bx); });
    Object.keys(cl.bxPast || {}).forEach(function(k){ if (cl.bxPast[k]) addAny(cl.bxPast[k]); });
  }
  if (m.save && m.save.bx != null) addAny(m.save.bx);
  X.list.sort(function(p, q){ return p.s - q.s || p.wk - q.wk; });
  m._bx = X; return X;
}
function brBxCloudWk(m, wk){ var nW = m.sched.length; return wk < nW ? wk : 100 + (wk - nW); }
function brBoxOf(m, G){ if (!G || !G.h || !G.a) return null; return brBx(m).byGame[brBxGk(m.season, brBxCloudWk(m, G.wk), G.h.id, G.a.id)] || null; }

/* ---- the loader: the week documents of the PAST seasons (read only; the current season is already in the cache) ---- */
function brBxMissing(cl){
  var meta = cl.meta, out = [], seasons = {};
  if (!meta || !cl.L) return out;
  (cl.L.hist || []).forEach(function(h){ if (h && isNum(h.s)) seasons[h.s] = 1; });
  var nG = weeksOf(meta), nR = roundsOf(meta);
  Object.keys(seasons).forEach(function(s){
    s = Number(s);
    for (var w = 0; w < nG; w++) out.push([s, w]);
    for (var r = 0; r < nR; r++) out.push([s, 100 + r]);
  });
  return out.filter(function(x){ var k = weekKey(x[0], x[1]); return !cl.cache.weeks[k] && !(cl.bxPast && (k in cl.bxPast)); });
}
function brBxKick(){
  var cl = state.cl, m = state.m;
  if (!cl || !m || !m.linked || !cl.meta || !cl.L || !cl.cache || BX_VIEWS.indexOf(state.view) < 0) return;
  if (cl.bxSt && cl.bxSt.st === 'loading') return;
  var miss = brBxMissing(cl); if (!miss.length) return;
  var sig = miss.length + ':' + cl.meta.updatedAt;
  if (cl.bxSt && cl.bxSt.st === 'error' && cl.bxSt.sig === sig) return;
  cl.bxPast = cl.bxPast || {};
  cl.bxSt = {st:'loading', done:0, total:miss.length, sig:sig};
  (async function(){
    try {
      for (var i = 0; i < miss.length; i += 16){
        await Promise.all(miss.slice(i, i + 16).map(async function(x){
          var g = await FB.ad.get(PATH.week(cl.lg, x[0], x[1])); cl.reads++;
          cl.bxPast[weekKey(x[0], x[1])] = (g && g.exists && g.data && typeof g.data.bx === 'string') ? g.data.bx : '';
        }));
        cl.bxSt.done = Math.min(miss.length, i + 16);
      }
      cl.bxSt = {st:'done', done:miss.length, total:miss.length, sig:sig};
    } catch (e){ cl.bxSt = {st:'error', done:0, total:miss.length, sig:sig, err:errText(e)}; }
    if (state.cl === cl) render();
  })();
}
function brBxNote(m){
  var cl = state.cl, s = m.linked && cl ? cl.bxSt : null;
  if (!s) return null;
  if (s.st === 'loading') return el('p', {class:'note', id:'bxLoading'}, 'Reading the box scores of past seasons from the cloud (' + s.done + ' of ' + s.total + ' week documents)...');
  if (s.st === 'error') return el('div', {class:'msg warn', id:'bxError'}, 'The box scores of past seasons could not be read: ' + s.err + ' Open the page again to retry.');
  return null;
}

/* ---- players: every line, added up per player and season ---- */
function brPid(m){
  if (m._pid) return m._pid;
  var o = {}; m.teams.forEach(function(t){ t.roster.forEach(function(p){ o[p.id] = {t:t, p:p}; }); });
  return (m._pid = o);
}
function brAgg(m){
  var X = brBx(m); if (X.agg) return X.agg;
  var rows = {}, order = [];
  function row(id){ if (!rows[id]){ rows[id] = {id:id, by:{}, cs:null}; order.push(rows[id]); } return rows[id]; }
  X.list.forEach(function(r){
    [[r.Pa, r.a], [r.Pb, r.b]].forEach(function(sd){
      sd[0].forEach(function(l){
        var o = row(l.id), s = o.by[r.s] || (o.by[r.s] = {g:0, v:brBxVec(null, 16, 0), team:sd[1]});
        s.g++; l.v.forEach(function(x, i){ s.v[i] += x; });
      });
    });
  });
  m.teams.forEach(function(t){ t.roster.forEach(function(p){
    if (Array.isArray(p.cs) && p.cs.some(function(x){ return isNum(x) && x; })) row(p.id).cs = brBxVec(p.cs, 16, 0);
  }); });
  var P = brPid(m);
  order.forEach(function(o){ o.ref = P[o.id] || null; });
  return (X.agg = {rows:order, seasons:Object.keys(X.seasons).map(Number).sort(function(a, b){ return a - b; })});
}
/* the numbers of one player for a season (a number) or his career ('career'): { g, v } or null.
   A game save carries cs = his career BEFORE the season in play: the career is that plus the boxes of this season and later (so nothing is counted twice). */
function brTot(m, o, sel){
  if (sel !== 'career') return o.by[sel] ? {g:o.by[sel].g, v:o.by[sel].v} : null;
  var v = brBxVec(null, 16, 0), g = 0, any = false, unk = false;
  if (o.cs){ o.cs.forEach(function(x, i){ v[i] += x; }); any = true; unk = true; }
  Object.keys(o.by).forEach(function(s){ if (o.cs && Number(s) < m.season) return; var b = o.by[s]; b.v.forEach(function(x, i){ v[i] += x; }); g += b.g; any = true; });
  return any ? {g:unk ? null : g, v:v} : null;
}
function brPts(v){ return 6 * (v[8] + v[11]) + 3 * v[12] + v[14]; }
function brDiv(a, b, d){ return b ? (a / b).toFixed(d == null ? 1 : d) : '-'; }

/* the stat columns (index into the 16 numbers) */
var BX_COLS = {
  pass: [['CMP', function(v){ return v[1]; }], ['ATT', function(v){ return v[0]; }], ['PCT', function(v){ return v[0] ? v[1] / v[0] * 100 : -1; }, function(v){ return brDiv(v[1] * 100, v[0], 0) + (v[0] ? '%' : ''); }],
    ['YDS', function(v){ return v[2]; }], ['TD', function(v){ return v[3]; }], ['INT', function(v){ return v[4]; }], ['SCK', function(v){ return v[5]; }]],
  rush: [['ATT', function(v){ return v[6]; }], ['YDS', function(v){ return v[7]; }], ['AVG', function(v){ return v[6] ? v[7] / v[6] : -1; }, function(v){ return brDiv(v[7], v[6]); }], ['TD', function(v){ return v[8]; }]],
  rec: [['REC', function(v){ return v[9]; }], ['YDS', function(v){ return v[10]; }], ['AVG', function(v){ return v[9] ? v[10] / v[9] : -1; }, function(v){ return brDiv(v[10], v[9]); }], ['TD', function(v){ return v[11]; }]],
  kick: [['FGM', function(v){ return v[12]; }], ['FGA', function(v){ return v[13]; }], ['FG%', function(v){ return v[13] ? v[12] / v[13] * 100 : -1; }, function(v){ return brDiv(v[12] * 100, v[13], 0) + (v[13] ? '%' : ''); }],
    ['XPM', function(v){ return v[14]; }], ['XPA', function(v){ return v[15]; }]]
};
var BX_CATS = [['pass', 'PASSING'], ['rush', 'RUSHING'], ['rec', 'RECEIVING'], ['kick', 'KICKING']];
var BX_MAIN = {pass:function(v){ return v[2]; }, rush:function(v){ return v[7]; }, rec:function(v){ return v[10]; }, kick:function(v){ return brPts([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, v[12], 0, v[14]]); }};
function brSeasonLabel(sel){ return sel === 'career' ? 'CAREER' : 'SEASON ' + sel; }
function brPlayerLink(m, ref, label){
  if (!ref) return label;
  return el('button', {type:'button', class:'lnk', onclick:function(){ state.selPlayer = {t:ref.t.idx, p:ref.p.key}; state.pTab = 'list'; state.pf = {team:'all', pos:'ALL', sort:'avg', q:''}; go('player'); }}, label);
}
function brPName(m, o){ return o.ref ? o.ref.p.name : 'Player ' + o.id + ' (not on a roster now)'; }

/* the leaders of a season (or the career): the four categories, the best few of each. teamId limits it to one team (a season only). */
function brLeadersEl(m, sel, teamId, n){
  var A = brAgg(m), box = el('div', {class:'leaders', id:'leaders'}), shown = 0; n = n || 5;
  var pool = A.rows.map(function(o){ return {o:o, t:brTot(m, o, sel)}; }).filter(function(x){ return x.t && (teamId == null || (sel !== 'career' && x.o.by[sel] && Number(x.o.by[sel].team) === Number(teamId))); });
  BX_CATS.forEach(function(c){
    var rows = pool.filter(function(x){ return BX_MAIN[c[0]](x.t.v) > 0; }).sort(function(a, b){ return BX_MAIN[c[0]](b.t.v) - BX_MAIN[c[0]](a.t.v); }).slice(0, n);
    if (!rows.length) return; shown++;
    var cols = [{h:'#', v:function(x, i){ return String(i + 1); }, n:true}, {h:c[1], v:function(x){ return brPlayerLink(m, x.o.ref, brPName(m, x.o)); }},
      {h:'TEAM', hm:true, v:function(x){ var tid = x.o.by[sel] ? x.o.by[sel].team : (x.o.ref ? x.o.ref.t.id : null); var t = tid == null ? null : teamById(m, tid); return t ? t.name : (x.o.ref ? x.o.ref.t.name : '-'); }}];
    BX_COLS[c[0]].forEach(function(k){ cols.push({h:k[0], n:true, v:function(x){ return k[2] ? k[2](x.t.v) : String(k[1](x.t.v)); }}); });
    box.appendChild(el('h3', null, c[1] + (c[0] === 'kick' ? '  (BY POINTS)' : '')));
    box.appendChild(table(cols, rows));
  });
  var tds = pool.map(function(x){ return {x:x, v:x.t.v[8] + x.t.v[11]}; }).filter(function(y){ return y.v > 0; }).sort(function(a, b){ return b.v - a.v; }).slice(0, n);
  if (tds.length){ shown++; box.appendChild(el('h3', null, 'TOUCHDOWNS (RUSHING AND RECEIVING)')); box.appendChild(table([{h:'#', v:function(y, i){ return String(i + 1); }, n:true}, {h:'PLAYER', v:function(y){ return brPlayerLink(m, y.x.o.ref, brPName(m, y.x.o)); }},
    {h:'RUSH TD', n:true, v:function(y){ return String(y.x.t.v[8]); }}, {h:'REC TD', n:true, v:function(y){ return String(y.x.t.v[11]); }}, {h:'TOTAL', n:true, v:function(y){ return String(y.v); }}], tds)); }
  if (!shown) box.appendChild(el('p', {class:'note', id:'noLeaders'}, 'No box scores were saved for ' + brSeasonLabel(sel).toLowerCase() + (teamId != null ? ' for this team' : '') + '. Only the games the phone played by hand have player stats; a simulated game keeps its score only.'));
  return box;
}
function brSeasonPick(m, id, cur, pick, withCareer){
  var A = brAgg(m), opts = [];
  if (withCareer) opts.push(['career', 'CAREER']);
  A.seasons.slice().reverse().forEach(function(s){ opts.push([String(s), 'SEASON ' + s]); });
  var sel = el('select', {id:id, 'aria-label':'Season'}, opts.map(function(x){ return el('option', {value:x[0]}, x[1]); }));
  sel.value = String(cur);
  sel.addEventListener('change', function(){ pick(sel.value === 'career' ? 'career' : Number(sel.value)); });
  return sel;
}
/* the season that opens first: this one when it has boxes, else the newest that has */
function brSeasonDefault(m, cur){
  var A = brAgg(m);
  if (cur === 'career' || (cur != null && A.seasons.indexOf(cur) >= 0)) return cur;
  if (A.seasons.indexOf(m.season) >= 0) return m.season;
  return A.seasons.length ? A.seasons[A.seasons.length - 1] : (A.rows.some(function(o){ return o.cs; }) ? 'career' : m.season);
}

/* ---- a game ---- */
function brBoxTeamTable(m, H, A, bx){
  var th = bx.a === H.id ? bx.Ta : bx.Tb, ta = bx.a === A.id ? bx.Ta : bx.Tb;
  function cell(t, i){ return t && t[i] >= 0 ? String(t[i]) : '-'; }
  var rows = BX_TEAM.map(function(l, i){ return {l:l, h:cell(th, i), a:cell(ta, i), tracked:(th && th[i] >= 0) || (ta && ta[i] >= 0)}; });
  rows.push({l:'FIELD GOALS (MADE-TRIED)', h:th && th[11] >= 0 && th[12] >= 0 ? th[11] + '-' + th[12] : '-', a:ta && ta[11] >= 0 && ta[12] >= 0 ? ta[11] + '-' + ta[12] : '-', tracked:true});
  rows = rows.filter(function(x){ return x.tracked; });
  return el('div', {class:'wrap'}, el('table', {class:'tbl cmp', id:'bxTeamTable'}, [
    el('thead', null, el('tr', null, [el('th', {class:'n'}, H.name), el('th', {class:'mid'}, 'TEAM STAT'), el('th', {class:'n'}, A.name)])),
    el('tbody', null, rows.map(function(x){ return el('tr', null, [el('td', {class:'n'}, x.h), el('td', {class:'mid'}, x.l), el('td', {class:'n'}, x.a)]); }))]));
}
function brBoxPlayers(m, bx){
  var box = el('div', {id:'bxPlayers'}), P = brPid(m), all = bx.Pa.map(function(l){ return {l:l, tid:bx.a}; }).concat(bx.Pb.map(function(l){ return {l:l, tid:bx.b}; }));
  function nameOf(x){ var ref = P[x.l.id]; return brPlayerLink(m, ref, ref ? ref.p.name : 'Player ' + x.l.id); }
  BX_CATS.forEach(function(c){
    var rows = all.filter(function(x){ return BX_MAIN[c[0]](x.l.v) > 0 || (c[0] === 'kick' && (x.l.v[13] > 0 || x.l.v[15] > 0)) || (c[0] === 'pass' && x.l.v[0] > 0) || (c[0] === 'rush' && x.l.v[6] > 0) || (c[0] === 'rec' && x.l.v[9] > 0); });
    if (!rows.length) return;
    var cols = [{h:c[1], v:nameOf}, {h:'POS', hm:true, v:function(x){ var r = P[x.l.id]; return r ? r.p.pos : '-'; }}];
    BX_COLS[c[0]].forEach(function(k){ cols.push({h:k[0], n:true, v:function(x){ return k[2] ? k[2](x.l.v) : String(k[1](x.l.v)); }}); });
    box.appendChild(el('h3', null, c[1]));
    box.appendChild(table(cols, rows));
  });
  if (!all.length) box.appendChild(el('p', {class:'note'}, 'This box has no player lines.'));
  return box;
}
/* the whole BOX SCORE tab for a game that has a box */
function brBoxFull(body, m, H, A, bx){
  var hand = teamById(m, bx.a);
  body.appendChild(el('h3', null, [tag('H', 'hs'), ' ' + (hand ? hand.name.toUpperCase() : 'THE HAND-PLAYED TEAM') + ' PLAYED THIS GAME BY HAND: THE BOX SCORE']));
  body.appendChild(brBoxTeamTable(m, H, A, bx));
  body.appendChild(el('p', {class:'note'}, 'A dash means the number was not tracked: the other team\'s drives are simulated, so only its field goals, yards, touchdowns and turnovers are counted.'));
  body.appendChild(brBoxPlayers(m, bx));
  body.appendChild(el('p', {class:'note'}, 'Only the team played by hand has player lines. Tackles, sacks and interceptions made are not counted.'));
}

/* ---- a team: the season numbers, one row a season ---- */
function brTeamSeasons(m, t){
  var X = brBx(m), rows = [], seen = {};
  function recOf(s, x){ return Array.isArray(x) ? {w:x[0], l:x[1], t:x[2], pf:x[3], pa:x[4]} : null; }
  m.hist.forEach(function(h){ rows.push({s:h.s, r:recOf(h.s, Array.isArray(h.st) ? h.st[t.idx] : null), ch:h.ch === t.id, ru:h.ru === t.id}); seen[h.s] = 1; });
  if (!seen[m.season]) rows.push({s:m.season, r:{w:t.rec.w, l:t.rec.l, t:t.rec.t, pf:t.rec.pf, pa:t.rec.pa}, cur:true});
  rows.sort(function(a, b){ return b.s - a.s; });
  rows.forEach(function(x){
    var T = brBxVec(null, 17, 0), n = 0, c = brBxVec(null, 17, 0);
    X.list.forEach(function(b){
      if (b.s !== x.s) return;
      var mine = Number(b.a) === Number(t.id) ? b.Ta : (Number(b.b) === Number(t.id) ? b.Tb : null); if (!mine) return;
      n++; mine.forEach(function(v, i){ if (v >= 0){ T[i] += v; c[i]++; } });
    });
    x.n = n; x.T = T; x.c = c;
  });
  return rows;
}

/* ---- PLAYERS: the stat table (sortable), the season by season career of one player ---- */
function brPlayerStatsTab(main, m){
  var F = state.pst = state.pst || {sel:null, cat:'pass', sort:null, dir:-1, team:'all', pos:'ALL'}, A = brAgg(m);
  F.sel = brSeasonDefault(m, F.sel);
  var bn = brBxNote(m); if (bn) main.appendChild(bn);
  if (!A.rows.length){
    main.appendChild(el('div', {class:'msg warn', id:'noPlayerStats'}, 'No player stats yet. The phone saves a box score only for a game played by hand (phone v2.86 and later), and a simulated game keeps its score only. The stats appear here when the league has such games.'));
    return;
  }
  var seasonSel = brSeasonPick(m, 'pstSeason', F.sel, function(v){ F.sel = v; F.sort = null; render(); }, true);
  var tsel = el('select', {id:'pstTeam', 'aria-label':'Team'}, [el('option', {value:'all'}, 'ALL TEAMS')].concat(m.teams.map(function(t){ return el('option', {value:t.idx}, t.name + (t.mine ? '  (MY TEAM)' : '')); })));
  tsel.value = String(F.team);
  tsel.addEventListener('change', function(){ F.team = tsel.value === 'all' ? 'all' : Number(tsel.value); render(); });
  main.appendChild(el('div', {class:'row'}, [seasonSel, tsel]));
  main.appendChild(el('div', {class:'chips', id:'pstCats'}, BX_CATS.map(function(c){ return el('button', {type:'button', class:'chip' + (c[0] === F.cat ? ' on' : ''), 'data-cat':c[0], onclick:function(){ F.cat = c[0]; F.sort = null; render(); }}, c[1]); })));
  var cd = BX_COLS[F.cat], sort = F.sort && cd.some(function(k){ return k[0] === F.sort; }) ? F.sort : null;
  var rows = A.rows.map(function(o){ return {o:o, t:brTot(m, o, F.sel)}; }).filter(function(x){
    if (!x.t) return false;
    if (BX_MAIN[F.cat](x.t.v) <= 0 && !(F.cat === 'pass' && x.t.v[0] > 0) && !(F.cat === 'rush' && x.t.v[6] > 0) && !(F.cat === 'rec' && x.t.v[9] > 0) && !(F.cat === 'kick' && (x.t.v[13] > 0 || x.t.v[15] > 0))) return false;
    var tid = x.o.by[F.sel] ? x.o.by[F.sel].team : (x.o.ref ? x.o.ref.t.id : null), t = tid == null ? null : teamById(m, tid);
    x.team = t;
    return F.team === 'all' || (t && t.idx === F.team);
  });
  var key = sort ? cd.filter(function(k){ return k[0] === sort; })[0][1] : BX_MAIN[F.cat];
  rows.sort(function(a, b){ return F.sort ? F.dir * (key(a.t.v) - key(b.t.v)) : key(b.t.v) - key(a.t.v); });
  var cols = [{h:'#', v:function(x, i){ return String(i + 1); }, n:true}, {h:'PLAYER', v:function(x){ return brPlayerLink(m, x.o.ref, brPName(m, x.o)); }},
    {h:'POS', hm:true, v:function(x){ return x.o.ref ? x.o.ref.p.pos : '-'; }}, {h:'TEAM', hm:true, v:function(x){ return x.team ? x.team.name : '-'; }},
    {h:'G', n:true, v:function(x){ return x.t.g == null ? '-' : String(x.t.g); }}];
  cd.forEach(function(k){ cols.push({h:k[0] + (sort === k[0] ? (F.dir < 0 ? ' ▾' : ' ▴') : ''), n:true, v:function(x){ return k[2] ? k[2](x.t.v) : String(k[1](x.t.v)); }}); });
  cols.push({h:'PTS', n:true, hm:true, v:function(x){ return String(brPts(x.t.v)); }});
  var tb = table(cols, rows.slice(0, 200), {click:function(x){ if (x.o.ref){ state.selPlayer = {t:x.o.ref.t.idx, p:x.o.ref.p.key}; state.pTab = 'list'; state.pf = {team:'all', pos:'ALL', sort:'avg', q:''}; render(); } }});
  tb.id = 'pstTable';
  Array.prototype.forEach.call(tb.querySelectorAll('th'), function(th, i){
    if (i < 5) return; var k = cd[i - 5]; if (!k) return;
    th.classList.add('sortable'); th.setAttribute('title', 'Sort by ' + k[0]);
    th.addEventListener('click', function(){ if (F.sort === k[0]) F.dir = -F.dir; else { F.sort = k[0]; F.dir = -1; } render(); });
  });
  main.appendChild(tb);
  main.appendChild(el('p', {class:'note', id:'pstNote'}, rows.length + ' player' + (rows.length === 1 ? '' : 's') + ' with ' + BX_CATS.filter(function(c){ return c[0] === F.cat; })[0][1].toLowerCase() + ' numbers in ' + brSeasonLabel(F.sel).toLowerCase() + '. Click a heading to sort (again to turn it around), click a name to open him. ' +
    'Only the games the phone played by hand count; a simulated game keeps its score only. G = games with a line.' + (F.sel === 'career' && A.rows.some(function(o){ return o.cs; }) ? ' A game save adds the career before this season (G is then not known).' : '')));
}
function brPlayerCareerEl(m, p){
  var A = brAgg(m), o = A.rows.filter(function(x){ return x.id === p.id; })[0];
  if (!o){
    if (!A.rows.length) return el('p', {class:'note', id:'noByHand'}, 'BY HAND: no player stats yet (the phone saves a box score only for a game played by hand).');
    return null;
  }
  var d = el('div', {class:'byhand', id:'byHand'});
  d.appendChild(el('h3', null, [tag('H', 'hs'), ' BY HAND: SEASON BY SEASON']));
  var rows = [];
  if (o.cs) rows.push({label:'BEFORE SEASON ' + m.season + ' (GAME SAVE)', g:null, v:o.cs, cs:true});
  Object.keys(o.by).map(Number).sort(function(a, b){ return a - b; }).forEach(function(s){ if (o.cs && s < m.season) return; rows.push({label:'SEASON ' + s, g:o.by[s].g, v:o.by[s].v, team:o.by[s].team}); });
  var tot = brTot(m, o, 'career');
  if (tot) rows.push({label:'CAREER', g:tot.g, v:tot.v, total:true});
  function any(f){ return rows.some(function(x){ return f(x.v); }); }
  var cols = [{h:'WHEN', v:function(x){ return x.label; }}, {h:'TEAM', hm:true, v:function(x){ var t = x.team == null ? null : teamById(m, x.team); return t ? t.name : ''; }}, {h:'G', n:true, v:function(x){ return x.g == null ? '-' : String(x.g); }}];
  if (any(function(v){ return v[0] > 0; })) cols.push({h:'CMP-ATT', n:true, v:function(x){ return x.v[1] + '-' + x.v[0]; }}, {h:'PASS YDS', n:true, v:function(x){ return String(x.v[2]); }}, {h:'PASS TD', n:true, v:function(x){ return String(x.v[3]); }}, {h:'INT', n:true, v:function(x){ return String(x.v[4]); }});
  if (any(function(v){ return v[6] > 0; })) cols.push({h:'RUSH ATT', n:true, v:function(x){ return String(x.v[6]); }}, {h:'RUSH YDS', n:true, v:function(x){ return String(x.v[7]); }}, {h:'RUSH TD', n:true, v:function(x){ return String(x.v[8]); }});
  if (any(function(v){ return v[9] > 0; })) cols.push({h:'REC', n:true, v:function(x){ return String(x.v[9]); }}, {h:'REC YDS', n:true, v:function(x){ return String(x.v[10]); }}, {h:'REC TD', n:true, v:function(x){ return String(x.v[11]); }});
  if (any(function(v){ return v[13] > 0 || v[15] > 0; })) cols.push({h:'FG', n:true, v:function(x){ return x.v[12] + '-' + x.v[13]; }}, {h:'XP', n:true, v:function(x){ return x.v[14] + '-' + x.v[15]; }});
  cols.push({h:'PTS', n:true, hm:true, v:function(x){ return String(brPts(x.v)); }});
  d.appendChild(table(cols, rows, {rowClass:function(x){ return x.total ? 'me' : ''; }}));
  d.appendChild(el('p', {class:'note'}, 'From the box scores of the games played by hand (the other games have no player lines). PTS = 6 for a rushing or receiving touchdown, 3 for a field goal, 1 for an extra point.'));
  return d;
}

/* ---- STATS > SEASON LEADERS, and the leaders of the past seasons ---- */
function brLeadersTab(body, m){
  var A = brAgg(m), bn = brBxNote(m); if (bn) body.appendChild(bn);
  if (!A.rows.length){
    body.appendChild(el('div', {class:'msg warn', id:'noLeaderData'}, 'No box scores yet. The phone saves a box score for a game played by hand (phone v2.86 and later); a simulated game keeps its score only. Season leaders appear when the league has such games.'));
    return;
  }
  var sel = state.leadSel = brSeasonDefault(m, state.leadSel);
  body.appendChild(el('div', {class:'row'}, [brSeasonPick(m, 'leadSeason', sel, function(v){ state.leadSel = v; render(); }, true)]));
  body.appendChild(brLeadersEl(m, sel, null, 10));
  body.appendChild(el('p', {class:'note'}, 'The best players of ' + brSeasonLabel(sel).toLowerCase() + ' in the games played by hand. A simulated game keeps its score only, so a team that was never played by hand has no leaders.'));
}
function brPastLeaders(main, m, season){
  var A = brAgg(m); if (!A.seasons.length && season == null) return;
  var sel = season != null ? season : (state.histLead != null && A.seasons.indexOf(state.histLead) >= 0 ? state.histLead : A.seasons[A.seasons.length - 1]);
  main.appendChild(el('h2', {id:'pastLeadersH'}, 'LEADERS OF ' + brSeasonLabel(sel) + ' (GAMES PLAYED BY HAND)'));
  if (season == null) main.appendChild(el('div', {class:'row'}, [brSeasonPick(m, 'histLeadSel', sel, function(v){ state.histLead = v; render(); }, false)]));
  main.appendChild(brLeadersEl(m, sel, null, 5));
}
