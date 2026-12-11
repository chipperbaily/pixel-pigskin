/* ---------- HQ 0.14: FULL leagues, LOOK ONLY. A Full league (the league record with dp 'full', made and run on the phone) has 40 players a team (the starters and
   their backups), a free-agent pool (L.fa) and, in the offseason, a draft (L.dr: the order, the prospects left, the picks so far). HQ shows all of it; the phone
   makes every choice. The league tool's own lg-full.js (FULL) gives the value order of the pool and whose turn it is. ---------- */
var PHASE_WORDS = {reg:'THE SEASON', done:'SEASON OVER', dr:'THE DRAFT', fa:'FREE AGENCY', cut:'THE ROSTER CHECK'};
function fullRow(p){
  p = isObj(p) ? p : {};
  var rt = isObj(p.rt) ? p.rt : {}, ov = null;
  try { ov = FULL.STD.overall(p); } catch (e){ ov = null; }
  return {id:str(p.id, '?'), name:str(p.nm, 'Player'), pos:str(p.ps, '?'), age:p.ag, pot:p.pt, rt:rt, ov:ov, raw:p};
}
function fullValue(m, p){ try { return FULL.value(p, m.L.rules); } catch (e){ return 0; } }
function fullCols(){
  return [
    {h:'NAME', v:function(r){ return r.name; }}, {h:'POS', v:function(r){ return r.pos; }},
    {h:'AGE', v:function(r){ return str(r.age, '-'); }, n:true}, {h:'RATING', v:function(r){ return rd(r.ov); }, n:true},
    {h:'RATINGS', hm:true, v:function(r){ return ratingTextStd(r); }}, {h:'POT', v:function(r){ return rd(r.pot); }, n:true}
  ];
}
function fullTeam(m, i){ return m.teams[i] ? m.teams[i].name : 'Team ' + (i + 1); }
/* HQ 0.15: a LINKED Full league: who has made the entries the current step needs (lg-cloud 1.2 entryStatus). Look only: the entries are made on each person's phone. */
function fullEntries(main){
  var cl = state.cl; if (!cl || !cl.meta || cl.meta.dp !== 'full' || !cl.L) return;
  var es = entryStatus(cl.meta, cl.L, cl.teamDocs, cl.slots);
  if (!es.stage) return;
  main.appendChild(el('h3', {id:'fullEntriesH'}, 'ENTRIES FOR THE ' + es.label + ' (' + (es.waiting ? es.waiting + ' WAITING' : 'ALL IN') + ')'));
  if (!es.rows.length) main.appendChild(el('p', {class:'note', id:'fullEntriesNone'}, 'No team in this league belongs to a person yet: the computer runs every team, so nobody has to make an entry.'));
  else main.appendChild(table([{h:'PLAYER', v:function(r){ return str(who(cl, r.t), '-'); }}, {h:'TEAM', v:function(r){ return fullTeam(cl.m || state.m, r.t); }},
    {h:'ENTRIES', v:function(r){ return r.state === 'in' ? tag('IN', 'st') : r.state === 'none' ? tag('NOTHING TO DO', 'bk') : tag('WAITING', 'rt'); }},
    {h:'WHAT', v:function(r){
      if (es.stage === 'dr') return r.state === 'in' ? (r.n ? 'wish list of ' + r.n + (r.n === 1 ? ' prospect' : ' prospects') : 'pick for me every turn') : 'no wish list yet';
      if (es.stage === 'fa') return r.state === 'in' ? (r.n ? 'wish list of ' + r.n + (r.n === 1 ? ' player' : ' players') : 'signs nobody') : 'no wish list yet';
      if (r.state === 'none') return 'the roster is at its size';
      if (r.state === 'in') return 'cuts ' + r.n;
      return (r.bad ? 'the cut list does not fit; ' : '') + 'must cut ' + r.surplus;
    }}], es.rows));
  main.appendChild(el('p', {class:'note', id:'fullEntriesNote'}, 'Each person sets his entries on his own phone before the commissioner runs the step. ADVANCE runs the step with the entries there are and stops at a person with none; ADVANCE + AUTO FOR ANYONE WAITING picks for him like a computer team. HQ only looks.'));
}
function vFull(main){
  var m = state.m, L = m.L, D = m.dr, nT = m.teams.length, ph = str(m.phase, 'reg');
  add(main, [el('h1', null, 'POOL AND DRAFT'), el('p', {class:'sub'}, (state.m && state.m.linked ? 'The free agents and the offseason of a linked FULL league. HQ only looks: each person makes his entries on his own phone and the commissioner runs DRAFT, FREE AGENCY and ROSTER CHECK on his phone.' : 'The free agents and the offseason of a FULL league. HQ only looks: the draft, free agency and the roster check are made on the phone.'))]);
  var rules = L.rules || {}, F = rules.full || {}, poolMax = F.fa && isNum(F.fa.poolSize) ? F.fa.poolSize : null;
  var rounds = F.draft && isNum(F.draft.rounds) ? F.draft.rounds : 3, total = rounds * nT;
  var st = null; try { st = FULL.offseasonStatus(L, {}); } catch (e){ st = null; }
  var cs = [['PHASE', PHASE_WORDS[ph] || ph.toUpperCase()], ['SEASON', str(m.season, '-')], ['FREE AGENTS', String(m.fa.length) + (poolMax != null ? ' (LIMIT ' + poolMax + ')' : '')]];
  if (D && ph === 'dr') cs.push(['PICKS MADE', D.pk.length + ' OF ' + total]);
  main.appendChild(cards(cs));
  if (!D && ph === 'reg') main.appendChild(el('p', {class:'note'}, 'No offseason is open. The draft, free agency and the roster check open after the playoffs, on the phone.'));
  if (!D && ph === 'done') main.appendChild(el('p', {class:'note'}, 'The season is over. The offseason (retirements, the draft, free agency, the roster check) has not been opened yet' + (m.linked ? ': the commissioner opens it on the phone (OPEN THE OFFSEASON).' : '.')));
  if (m.linked) fullEntries(main);
  if (D && (ph === 'dr' || ph === 'fa' || ph === 'cut')){
    var turn = st && st.next ? st.next : null, who = turn ? fullTeam(m, turn.t) : null, human = !!(st && st.human);
    var line = ph === 'dr' ? ('Draft of season ' + D.s + ': ' + (turn ? 'pick ' + (turn.n + 1) + ' of ' + total + ' (round ' + (turn.round + 1) + ') is ' + who + '.' : 'all picks are made.'))
      : ph === 'fa' ? ('Free agency of season ' + D.s + ': ' + (turn ? who + ' is next.' : 'every team has had its turn.'))
      : ('Roster check of season ' + D.s + ': ' + (turn ? who + ' is next.' : 'every team is done.'));
    main.appendChild(el('div', {class:'msg ok', id:'fullTurn'}, [line, human ? ' It is a human team: the phone waits for its owner.' : (turn ? ' A computer team: it goes by itself.' : '')]));
    var onClock = turn ? turn.t : -1;
    if (ph === 'dr'){
      var found = {}; L.teams.forEach(function(t, ti){ (t.ro || []).forEach(function(p){ found[p.id] = {p:p, ti:ti}; }); });
      var picks = D.pk.map(function(x, n){ var f = found[x[1]]; return {n:n, round:Math.floor(n / nT) + 1, t:x[0], r:f ? fullRow(f.p) : {name:'?', pos:'?', age:null, pot:null, rt:{}, ov:null}}; });
      main.appendChild(el('h3', null, 'PICKS SO FAR (' + picks.length + ')'));
      if (picks.length) main.appendChild(table([{h:'PICK', v:function(x){ return String(x.n + 1); }, n:true}, {h:'RD', v:function(x){ return String(x.round); }, n:true},
        {h:'TEAM', v:function(x){ return fullTeam(m, x.t); }}].concat(fullCols().map(function(c){ return {h:c.h, hm:c.hm, n:c.n, v:function(x){ return c.v(x.r); }}; })), picks.slice().reverse()));
      else main.appendChild(el('p', {class:'note'}, 'No pick has been made yet.'));
      main.appendChild(el('h3', null, 'DRAFT ORDER (the same in each of the ' + rounds + ' rounds; the weakest record picks first)'));
      main.appendChild(table([{h:'#', v:function(x){ return String(x.k + 1); }, n:true}, {h:'TEAM', v:function(x){ return [x.name, x.mine ? tag('MY TEAM', 'me') : null, x.t === onClock ? tag('ON THE CLOCK', 'st') : null]; }},
        {h:'W-L-T', v:function(x){ return x.rec; }, n:true}], D.ord.map(function(ti, k){ var t = m.teams[ti]; return {k:k, t:ti, name:fullTeam(m, ti), mine:!!(t && t.mine), rec:t ? recStr(t.rec) : '-'}; })));
      var board = D.cls.map(fullRow).sort(function(a, b){ return fullValue(m, b.raw) - fullValue(m, a.raw); });
      main.appendChild(el('h3', null, 'BEST PLAYERS LEFT (' + Math.min(40, board.length) + ' of ' + board.length + ')'));
      main.appendChild(table(fullCols(), board.slice(0, 40)));
    } else {
      main.appendChild(el('h3', null, ph === 'fa' ? 'FREE AGENCY TURNS (the weakest record goes first)' : 'ROSTER CHECK TURNS'));
      var done = D.dn || [];
      main.appendChild(table([{h:'#', v:function(x){ return String(x.k + 1); }, n:true}, {h:'TEAM', v:function(x){ return [x.name, x.mine ? tag('MY TEAM', 'me') : null, x.t === onClock ? tag('ON THE CLOCK', 'st') : null]; }},
        {h:'DONE', v:function(x){ return x.done ? 'YES' : ''; }}], D.ord.map(function(ti, k){ var t = m.teams[ti]; return {k:k, t:ti, name:fullTeam(m, ti), mine:!!(t && t.mine), done:done.indexOf(ti) >= 0}; })));
    }
  }
  var pool = m.fa.map(fullRow).sort(function(a, b){ return fullValue(m, b.raw) - fullValue(m, a.raw); });
  main.appendChild(el('h3', null, 'FREE AGENTS (' + pool.length + ', best value first)'));
  if (pool.length) main.appendChild(table(fullCols(), pool));
  else main.appendChild(el('p', {class:'note'}, 'The pool is empty. Players a team cuts in the roster check, and the retired leave it, go through here.'));
  main.appendChild(el('p', {class:'note'}, 'Every player is on a team of 40: the starters first, then the backups. A backup plays when a starter is hurt (see the TEAM page). No money, no trades.'));
}
