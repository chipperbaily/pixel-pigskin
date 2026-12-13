'use strict';
/* =====================================================================
   Pixel Pigskin HQ  (v0.5: viewer + commissioner tools for linked leagues: create, the week, audit, offseason, people, history)
   One file. No libraries; the Firebase SDK is loaded from the official CDN ONLY
   after the person presses SIGN IN WITH GOOGLE or WATCH A LEAGUE. Until then the
   page makes no network request of any kind. It opens PPSAVE1 backup codes and
   Standard league files as before (read only), and linked leagues from the cloud.
   ===================================================================== */
var HQ_VERSION = '@@HQ_VERSION@@';   /* filled in by build.mjs from package.json "version" (major.minor): the ONE place to bump it */

/* ---------- small helpers (build page parts without innerHTML, so a
   strange name inside a save can never run as code) ---------- */
function add(n, kids){
  if (kids == null || kids === false) return n;
  if (!Array.isArray(kids)) kids = [kids];
  kids.forEach(function(c){
    if (c == null || c === false) return;
    if (Array.isArray(c)) add(n, c);
    else n.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c)));
  });
  return n;
}
function el(tag, attrs, kids){
  var n = document.createElement(tag);
  if (attrs) Object.keys(attrs).forEach(function(k){
    var v = attrs[k];
    if (v == null || v === false) return;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.slice(0,2) === 'on') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  });
  return add(n, kids);
}
function isNum(x){ return typeof x === 'number' && isFinite(x); }
function num(x){ x = Number(x); return isFinite(x) ? x : 0; }
function f1(x){ return isNum(x) ? (Math.round(x*10)/10).toFixed(1) : '-'; }
function f2(x){ return isNum(x) ? x.toFixed(2) : '-'; }
function rv(x){ return isNum(x) ? (Number.isInteger(x) ? String(x) : f1(x)) : '-'; }   // a stored rating
function str(x, d){ return (typeof x === 'string' && x) ? x : (isNum(x) ? String(x) : (d || '')); }
function okColor(c){ return (typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c)) ? c : '#777777'; }
function recStr(r){ return r.w + '-' + r.l + '-' + r.t; }
function pct(r){ var g = r.w + r.l + r.t; return g ? (r.w + 0.5*r.t) / g : 0; }
function pctStr(r){ var g = r.w + r.l + r.t; return g ? pct(r).toFixed(3).replace(/^0/, '') : '.000'; }
function sgn(x){ return x > 0 ? '+' + x : String(x); }
function swatch(c){ var s = el('span', {class:'sw', title:str(c)}); s.style.background = okColor(c); return s; }
function tag(text, cls){ return el('span', {class:'tag ' + (cls || '')}, text); }

/* A table from a list of columns and rows.
   col = {h:'HEADER', v:function(row,i){...}, n:true (number column)} */
function table(cols, rows, opt){
  opt = opt || {};
  var tb = el('table', {class:'tbl' + (opt.fixed ? ' fixed' : '')});
  var cc = function(c){ return (c.n ? 'n' : '') + (c.hm ? ' hm' : ''); };   /* hm = hidden on a phone */
  if (opt.fixed){ var cg = el('colgroup'); cols.forEach(function(c){ var k = el('col'); if (c.w) k.style.width = c.w; cg.appendChild(k); }); tb.appendChild(cg); }
  var tr = el('tr');
  cols.forEach(function(c){ tr.appendChild(el('th', {class:cc(c)}, c.h)); });
  tb.appendChild(el('thead', null, tr));
  var body = el('tbody');
  rows.forEach(function(r, i){
    if (r && r.__section){
      body.appendChild(el('tr', {class:'sec'}, el('td', {colspan:cols.length}, r.__section)));
      return;
    }
    var cls = [];
    if (opt.rowClass) { var rc = opt.rowClass(r); if (rc) cls.push(rc); }
    if (opt.click) cls.push('click');
    var row = el('tr', {class:cls.join(' ')});
    if (opt.click) row.addEventListener('click', function(){ opt.click(r); });
    cols.forEach(function(c){
      row.appendChild(el('td', {class:cc(c)}, c.v(r, i)));
    });
    body.appendChild(row);
  });
  tb.appendChild(body);
  return el('div', {class:'wrap'}, tb);
}
function kv(pairs){
  var dl = el('dl', {class:'kv'});
  pairs.forEach(function(p){ if (p[1] == null || p[1] === '') return; dl.appendChild(el('dt', null, p[0])); dl.appendChild(el('dd', null, p[1])); });
  return dl;
}
/* HQ 0.12: the file details nobody needs on a normal day: one closed section at the bottom of a page */
function connText(){ return state.auth.kind === 'none' ? 'Offline: no network connection is made until you sign in or watch a league.' : 'Online (named app "' + APP_NAME + '"): the game\'s own sign-in is not touched.'; }
function techBox(main, pairs, extra){
  var d = el('details', {class:'key tech', id:'techDetails'}, el('summary', null, 'TECH DETAILS'));
  if (pairs && pairs.length) d.appendChild(kv(pairs));
  if (extra) add(d, extra);
  main.appendChild(d);
  return d;
}
function cards(list){
  return el('div', {class:'cards'}, list.map(function(c){ return el('div', {class:'card'}, [el('b', null, c[1]), el('span', null, c[0])]); }));
}

/* The abbreviation key (UI rules, section 4), offered on demand */
function keyEl(){
  var items = [
    ['W-L-T','wins, losses, ties'], ['PCT','win percentage (ties count half)'], ['PF','points for'], ['PA','points against'],
    ['DIF','points difference (PF minus PA)'], ['OFF / DEF','offense and defense strength, 1 to 10'], ['CR','credits'],
    ['WK','week'], ['CONF / DIV','conference, division'],
    ['QB RB WR TE OL DL LB DB K','positions'],
    ['ARM ACC SPD CAT RNG','arm, accuracy, speed, catching, range'], ['RUN BLK','running, blocking (Standard leagues)'],
    ['CMP ATT YDS TD INT','completions, attempts, yards, touchdowns, interceptions'],
    ['POT / XP','potential ceiling / experience points (Standard leagues)'], ['STAR','potential 7.5 or more (Standard leagues)'],
    ['EDGE','a team\'s own bonus, added to OFF and DEF in the sim (Standard leagues)'], ['SEED','playoff seed, 1 to 4'],
    ['H','a game I played by hand'], ['DRAW','level teams: the league\'s seeded draw decides'], ['OT','overtime']
  ];
  var dl = el('dl');
  items.forEach(function(i){ dl.appendChild(el('dt', null, i[0])); dl.appendChild(el('dd', null, i[1])); });
  return el('details', {class:'key'}, [el('summary', null, 'KEY: what the short words mean'), dl]);
}

/* =====================================================================
   1. OPENING A BACKUP CODE (PPSAVE1)
   ===================================================================== */
function HQError(kind, text){ var e = new Error(text); e.kind = kind; return e; }

/* FNV-1a 32-bit hash of the data text, in base 36 (exactly as the game does it) */
function fnv(s){
  var h = 2166136261;
  for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
/* URL-safe base64 without padding -> bytes */
function b64urlBytes(s){
  if (!/^[A-Za-z0-9_-]*$/.test(s)) throw new Error('bad characters');
  if (s.length % 4 === 1) throw new Error('bad length');
  s = s.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  var bin = atob(s), out = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
/* gunzip with the browser's own DecompressionStream */
async function gunzip(bytes){
  if (typeof DecompressionStream === 'undefined') throw new Error('This browser cannot unpack compressed codes.');
  var ds = new DecompressionStream('gzip');
  var w = ds.writable.getWriter();
  w.write(bytes).catch(function(){});
  w.close().catch(function(){});
  var rd = ds.readable.getReader(), chunks = [], total = 0;
  for (;;){
    var r = await rd.read();
    if (r.done) break;
    chunks.push(r.value); total += r.value.length;
  }
  var out = new Uint8Array(total), p = 0;
  chunks.forEach(function(c){ out.set(c, p); p += c.length; });
  return out;
}
/* Take the PPSAVE1 code out of any text and return {obj, warn} */
async function unpackCode(text){
  var i = text.indexOf('PPSAVE1:');
  if (i < 0) throw HQError('notcode', 'That is not a PPSAVE1 backup code. A code starts with PPSAVE1: (copy the whole line from the game).');
  var tok = text.slice(i).split(/\s/)[0];
  var c1 = tok.indexOf(':'), c2 = tok.indexOf(':', c1 + 1), c3 = tok.indexOf(':', c2 + 1);
  if (c3 < 0) throw HQError('incomplete', 'This code is incomplete: it is missing parts. Copy the whole code again, from PPSAVE1: to the very end.');
  var flag = tok.slice(c1 + 1, c2), hash = tok.slice(c2 + 1, c3), data = tok.slice(c3 + 1);
  if (!data) throw HQError('incomplete', 'This code is incomplete: there is no data after the checksum. Copy the whole code again.');
  var bad = (fnv(data) !== hash.toLowerCase());
  var warn = bad ? 'The checksum does not match (the code says "' + hash + '", the data works out to "' + fnv(data) + '"). The code may be cut off or damaged. Opened anyway; check the numbers before trusting them.' : null;
  var obj;
  try{
    if (flag !== 'g' && flag !== 'r') throw new Error('unknown flag');
    var bytes = b64urlBytes(data);
    if (flag === 'g') bytes = await gunzip(bytes);
    var txt = new TextDecoder('utf-8').decode(bytes);
    obj = JSON.parse(txt);
  } catch (e){
    if (bad) throw HQError('incomplete', 'This code looks incomplete or damaged: the checksum does not match and the data cannot be decoded. Copy the whole code again.');
    throw HQError('decode', 'This code cannot be decoded (' + (e && e.message ? e.message : 'unknown problem') + '). The checksum matched, so it may be a code from a different version.');
  }
  return {obj: obj, warn: warn};
}

/* =====================================================================
   2. WHAT KIND OF SAVE IS IT?
   ===================================================================== */
function isObj(x){ return x && typeof x === 'object' && !Array.isArray(x); }
/* a Standard league FILE (the tool's league record) */
function isStd(o){ return isObj(o) && (o.dp === 'std' || o.dp === 'full' || (o.fmt === 'p8' && (o.teams || o.tm))); }      /* HQ 0.14: a FULL league (dp 'full') is read like a Standard one, with backups, a pool and the offseason */
/* a GAME save of a Standard league: the league record sits inside as `std`, my team index as `stm` */
function isStdSave(o){ return isObj(o) && isObj(o.std) && Array.isArray(o.std.teams); }
function isSimple(o){ return !isStdSave(o) && isObj(o) && (isObj(o.lg) || (('season' in o) && (('w' in o) || ('r' in o)))); }

var GL = { SEASON:0, WEEK:1, OPP:2, HOME:3, PF:4, PA:5, OT:6, LVL:7, SPD:8, CYD:9, FD:10, TO:11, SACK:12,
  CMP:13, ATT:14, PYD:15, PTD:16, INT:17, RATT:18, RYD:19, RTD:20, FGM:21, FGA:22,
  RSLOT:23, RRATT:24, RRYD:25, RRTD:26, CSLOT:27, CCAT:28, CCYD:29, CCTD:30 };
var SLOT_POS = ['QB','RB','WR1','WR2','WR3','TE','K'];

/* ---------- SIMPLE league (today's game) ---------- */
/* My seven named players and my derived team strength (the game's formula). */
function simplePlayers(S, key){
  var r = S.r || {}, ro = S.ro || null, nm = S.names || {}, list = [];
  function P(slot, pos, name, rat){ list.push({slot:slot, pos:pos, name:str(name, pos), id:key + '-' + pos, ratings:rat}); }
  var q = ro && ro.qb ? ro.qb : null;
  P(0, 'QB', nm.qb, q ? [['ARM', q.arm], ['ACC', q.acc]] : [['QB', r.qb]]);
  P(1, 'RB', nm.rb, [['RUN', r.rb]]);
  var wr = (ro && Array.isArray(ro.wr)) ? ro.wr : [];
  for (var i = 0; i < 3; i++){
    var w = wr[i];
    P(2 + i, 'WR' + (i + 1), nm.wr && nm.wr[i], w ? [['SPD', w.spd], ['CAT', w.cat]] : [['WR', r.wr]]);
  }
  var te = ro && ro.te ? ro.te : null;
  P(5, 'TE', nm.te, te ? [['SPD', te.spd], ['CAT', te.cat]] : []);
  var k = ro && ro.k ? ro.k : null;
  P(6, 'K', nm.k, k ? [['ACC', k.acc], ['RNG', k.rng]] : [['K', r.k]]);
  /* derived strength: q = (arm+acc)/2; rc = (spd+cat of WR1-3 and TE)/8; off = (q+rc+RB+OL)/4; def = r.def */
  var approx = false, qv, rc;
  if (q && isNum(q.arm) && isNum(q.acc)) qv = (q.arm + q.acc) / 2; else { qv = r.qb; approx = true; }
  if (wr.length >= 3 && te && wr.slice(0,3).every(function(x){ return x && isNum(x.spd) && isNum(x.cat); }) && isNum(te.spd) && isNum(te.cat)){
    rc = (wr[0].spd + wr[0].cat + wr[1].spd + wr[1].cat + wr[2].spd + wr[2].cat + te.spd + te.cat) / 8;
  } else { rc = r.wr; approx = true; }
  var off = (isNum(qv) && isNum(rc) && isNum(r.rb) && isNum(r.ol)) ? (qv + rc + r.rb + r.ol) / 4 : null;
  var def = isNum(r.def) ? r.def : null;
  return {list:list, off:off, def:def, approx:approx, rb:r.rb, ol:r.ol};
}

function buildSimple(S, info){
  var L = (isObj(S.lg) && Array.isArray(S.lg.teams) && S.lg.teams.length) ? S.lg : null;
  var key = (L && (L.id != null ? 'L' + L.id : (L.seed != null ? 'L' + L.seed : null))) || (S.id != null ? 'L' + S.id : 'L0');
  var mine = simplePlayers(S, key);
  var m = {depth:'SIMPLE', S:S, L:L, classic:!L, warn:info.warn, from:info.from, teams:[], idMap:{},
    mine:mine, players:mine.list, key:key};
  m.name = str(L && L.name, str(S.name, 'League'));
  m.myTeamName = str(S.name, '');
  m.fmt = L ? str(L.fmt, '?') : 'CLASSIC';
  m.season = S.season; m.week = S.week; m.phase = S.phase;
  var gl = Array.isArray(S.gl) ? S.gl.filter(Array.isArray) : [];
  m.gl = gl;
  if (L){
    m.meIdx = (isNum(L.me) && L.teams[L.me]) ? L.me : 0;
    L.teams.forEach(function(t, i){
      t = isObj(t) ? t : {};
      var rc = (Array.isArray(L.rec) && isObj(L.rec[i])) ? L.rec[i] : {};
      var team = {idx:i, id:(t.id != null ? t.id : i), name:str(t.name, 'Team ' + (i + 1)), conf:num(t.conf), div:num(t.div),
        col:{c:t.col && t.col.c, d:t.col && t.col.d},
        rec:{w:num(rc.w), l:num(rc.l), t:num(rc.t), pf:num(rc.pf), pa:num(rc.pa)},
        mine:(i === m.meIdx), off:isNum(t.off) ? t.off : null, def:isNum(t.def) ? t.def : null, roster:null};
      if (team.mine){ team.off = mine.off; team.def = mine.def; }
      m.teams.push(team);
      m.idMap[team.id] = i;
    });
    var nc = Array.isArray(L.conf) ? L.conf.length : 0, nd = Array.isArray(L.div) ? L.div.length : 0;
    m.byDiv = (L.fmt !== 'COL') && nd > nc && nc > 0;
    m.confNames = Array.isArray(L.conf) ? L.conf : []; m.divNames = Array.isArray(L.div) ? L.div : [];
    m.sched = Array.isArray(L.sched) ? L.sched : [];
    m.res = Array.isArray(L.res) ? L.res : [];
    m.scoresWeek = null; m.scoreMap = {};
    if (isObj(L.scores) && Array.isArray(L.scores.games)){
      var cands = [L.scores.w, L.scores.w - 1], best = -1, bestN = 0;
      cands.forEach(function(w){
        if (!isNum(w) || !Array.isArray(m.sched[w])) return;
        var n = 0;
        L.scores.games.forEach(function(g){ if (!Array.isArray(g)) return;
          m.sched[w].forEach(function(p){ if (Array.isArray(p) && ((p[0] === g[0] && p[1] === g[1]) || (p[0] === g[1] && p[1] === g[0]))) n++; }); });
        if (n > bestN){ bestN = n; best = w; }
      });
      if (best >= 0){
        m.scoresWeek = best;
        L.scores.games.forEach(function(g){ if (Array.isArray(g)) m.scoreMap[Math.min(g[0], g[1]) + '-' + Math.max(g[0], g[1])] = g; });
      }
    }
    m.phaseRound = L.po;
  } else {
    /* old CLASSIC 8-game season: my team only */
    var pf = 0, pa = 0;
    gl.forEach(function(g){ if (g[GL.SEASON] === S.season){ pf += num(g[GL.PF]); pa += num(g[GL.PA]); } });
    m.meIdx = 0; m.byDiv = false; m.confNames = []; m.divNames = []; m.sched = []; m.res = [];
    m.teams.push({idx:0, id:0, name:str(S.name, 'My team'), conf:0, div:0, col:{c:S.uni && S.uni.c, d:S.uni && S.uni.d},
      rec:{w:num(S.w), l:num(S.l), t:num(S.t), pf:pf, pa:pa}, mine:true, off:mine.off, def:mine.def, roster:null});
  }
  m.teamCount = m.teams.length;
  return m;
}

/* ---------- the league's own tie-break draw (read only) ----------
   The Standard league orders teams by win share, then points difference, then a seeded draw. The draw is
   lgMulberry32(lgSeedFor(rs, season, 1006, 0)), one number per team in team order. Both functions are copied
   character for character from the game's lg-engine.js (v2.22); selftest values: seedFor(1,2,3,4) = 3875807029. */
function lgMulberry32(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function lgSeedFor(leagueSeed,season,week,gameIndex){
 let h=(leagueSeed>>>0)^0x9E3779B9;
 for(const v of[season,week,gameIndex]){h^=(v|0)+0x7F4A7C15;h=Math.imul(h^(h>>>16),0x85EBCA6B);h=Math.imul(h^(h>>>13),0xC2B2AE35);h^=h>>>16}
 return h>>>0}
var TIEBREAK_KIND = 1006;
/* recs = [{w,l,t,pf,pa}] by team position. Returns {order:[team positions, best first], keys:[[share, diff, draw]], tied:[true when the draw had to decide]} */
function stdRank(rs, season, recs){
  var draw = [];
  if (isNum(rs)){ var rg = lgMulberry32(lgSeedFor(rs, season, TIEBREAK_KIND, 0)); recs.forEach(function(){ draw.push(rg()); }); }
  else recs.forEach(function(x, i){ draw.push(-i); });
  var keys = recs.map(function(r, i){ var g = r.w + r.l + r.t; return [(r.w + 0.5 * r.t) / Math.max(1, g), r.pf - r.pa, draw[i]]; });
  var order = recs.map(function(x, i){ return i; }).sort(function(a, b){ var A = keys[a], B = keys[b]; return (B[0] - A[0]) || (B[1] - A[1]) || (B[2] - A[2]); });
  var tied = order.map(function(x, i){
    var n = order[i + 1], p = order[i - 1];
    return (n != null && keys[x][0] === keys[n][0] && keys[x][1] === keys[n][1]) || (p != null && keys[x][0] === keys[p][0] && keys[x][1] === keys[p][1]);
  });
  return {order:order, keys:keys, tied:tied};
}
/* a rating shown exactly as stored: one decimal (3 is shown as 3.0, 3.9 as 3.9); anything with more decimals is shown as is */
function rd(x){ if (!isNum(x)) return '-'; var t = x * 10; return Math.abs(t - Math.round(t)) < 1e-9 ? x.toFixed(1) : String(x); }

/* ---------- STANDARD league (the real shape: league record `std` of the league tool, v2) ---------- */
var STARTERS = {QB:1, RB:1, WR:3, TE:1, OL:5, DL:4, LB:3, DB:4, K:1};
var POS_ORDER = ['QB','RB','WR','TE','OL','DL','LB','DB','K'];
var RT_ORDER = ['arm','acc','spd','cat','run','blk','def','rng'];
var STD_DIV_NAMES = ['EAST','WEST'];       /* the game's own names for the two divisions; the file stores only 0 and 1 */

/* the game's own strength formula applied to the starters; each part is null when a starter is missing */
/* HQ 0.14: who really plays. A hurt starter is replaced by the next FIT man behind him on the depth chart (in a Full league a real backup, with his own
   ratings), else by a stand-in (his ratings 2 lower, never below 1): the same rule as lg-std's derive. The unit strengths count the men who play. */
function lineupOf(team){
  var lu = {};
  Object.keys(STARTERS).forEach(function(pos){
    var list = team.roster.filter(function(p){ return p.pos === pos; }).sort(function(a,b){ return a.sl - b.sl; }), n = STARTERS[pos];
    var bench = list.slice(n).filter(function(p){ return !p.ou; });
    lu[pos] = list.slice(0, n).map(function(p){
      if (!p.ou) return {p:p, rt:p.rt, by:null};
      var b = bench.shift();
      if (b){ b.fillFor = p; p.fillBy = b; return {p:b, rt:b.rt, by:p}; }
      var rt = {}; Object.keys(p.rt).forEach(function(k){ rt[k] = isNum(p.rt[k]) ? Math.max(1, Math.round((p.rt[k] - 2) * 10) / 10) : p.rt[k]; });
      p.standIn = true; return {p:null, rt:rt, by:p};
    });
  });
  return lu;
}
function stdStrength(team){
  var lu = team.lineup || lineupOf(team);
  function pick(pos){ return (lu[pos] || []).map(function(x){ return {rt:x.rt}; }); }
  var qb = pick('QB')[0], rb = pick('RB')[0], wr = pick('WR'), te = pick('TE')[0], ol = pick('OL'), dl = pick('DL'), lb = pick('LB'), db = pick('DB');
  function g(p, k){ return p && isNum(p.rt[k]) ? p.rt[k] : null; }
  var out = {off:null, def:null, q:null, rc:null, rb:null, ol:null};
  if (qb && isNum(g(qb,'arm')) && isNum(g(qb,'acc'))) out.q = (g(qb,'arm') + g(qb,'acc')) / 2;
  if (te && wr.length === 3){
    var rv8 = [g(te,'spd'), g(te,'cat')]; wr.forEach(function(w){ rv8.push(g(w,'spd'), g(w,'cat')); });
    if (rv8.every(isNum)) out.rc = rv8.reduce(function(s, x){ return s + x; }, 0) / 8;
  }
  if (rb && isNum(g(rb,'run'))) out.rb = g(rb,'run');
  if (ol.length === 5 && ol.every(function(o){ return isNum(g(o,'blk')); })) out.ol = ol.reduce(function(s, o){ return s + g(o,'blk'); }, 0) / 5;
  if (out.q != null && out.rc != null && out.rb != null && out.ol != null) out.off = (out.q + out.rc + out.rb + out.ol) / 4;
  var d = dl.concat(lb, db);
  if (dl.length === 4 && lb.length === 3 && db.length === 4 && d.every(function(p){ return isNum(p.rt.def); }))
    out.def = d.reduce(function(s, p){ return s + p.rt.def; }, 0) / 11;
  return out;
}

/* J = the league record. info.save = the game save around it (stm, name, credits, champs...) or null for a plain league file */
function buildStd(J, info){
  var save = info.save || null;
  var arr = J.teams || J.tm || J.t || [];
  if (isObj(arr)) arr = Object.keys(arr).sort(function(a,b){ return a - b; }).map(function(k){ return arr[k]; });
  var rules = isObj(J.rules) ? J.rules : {};
  var star = rules.potential && rules.potential.star && isNum(rules.potential.star.min) ? rules.potential.star.min : 7.5;
  var m = {depth:'STANDARD', S:save, save:save, L:J, classic:false, warn:info.warn, from:info.from, teams:[], idMap:{}, std:true,
    rules:rules, starMin:star, gl:[], players:[]};
  m.name = str(J.nm, 'League'); m.fmt = str(J.fmt, '?'); m.season = J.ssn; m.week = J.wk; m.phase = J.ph;
  m.full = J.dp === 'full';                              /* HQ 0.14: a FULL league: 40 players a team, a pool, a draft */
  if (m.full){ m.depth = 'FULL'; m.fa = Array.isArray(J.fa) ? J.fa.filter(isObj) : []; m.dr = isObj(J.dr) ? J.dr : null; }
  m.shape = isObj(J.shape) ? J.shape : null;             /* HQ 0.8: a shaped league (NFL 32, COLLEGE 60, custom); null = the 8-team league, shown as before */
  m.inj = (J.inj === 'LOW' || J.inj === 'NORMAL') ? J.inj : null;
  m.sched = Array.isArray(J.sch) ? J.sch : []; m.stdRes = Array.isArray(J.res) ? J.res.filter(function(r){ return isObj(r) && Array.isArray(r.sc); }) : [];
  m.hist = Array.isArray(J.hist) ? J.hist.filter(isObj) : [];
  m.nPo = m.shape && isNum(m.shape.po) ? m.shape.po : ((rules.league && isNum(rules.league.playoffTeams)) ? rules.league.playoffTeams : 4);
  var maxDv = 0, maxCf = 0;
  arr.forEach(function(t, i){
    t = isObj(t) ? t : {};
    var rc = Array.isArray(t.rc) ? t.rc : [];
    var team = {idx:i, id:(t.id != null ? t.id : i), name:str(t.nm, 'Team ' + (i + 1)), conf:num(t.cf), div:num(t.dv),
      col:{c:t.lk && t.lk.c, d:t.lk && t.lk.d}, rec:{w:num(rc[0]), l:num(rc[1]), t:num(rc[2]), pf:num(rc[3]), pa:num(rc[4])},
      mine:false, owner:t.ow, credits:t.cr, edge:(isNum(t.ed) ? t.ed : null), off:null, def:null, roster:[],
      sty:(isObj(t.sty) ? t.sty : null), dsty:(typeof t.dsty === 'string' ? t.dsty : null), nmRaw:(typeof t.nm === 'string' ? t.nm : (t.nm == null ? '' : String(t.nm))), wd:(isObj(t.lo) && isObj(t.lo.wd) ? t.lo.wd : null), x:null};      /* 0.13: the personality, the wardrobe, and (a human team of a cloud league) his playbook / YOUR PLAYERS */
    (Array.isArray(t.ro) ? t.ro : []).forEach(function(p, k){
      p = isObj(p) ? p : {};
      var rt = isObj(p.rt) ? p.rt : {}, vals = Object.keys(rt).map(function(x){ return rt[x]; }).filter(isNum);
      team.roster.push({key:k, id:str(p.id, '?'), name:str(p.nm, 'Player ' + (k + 1)), pos:str(p.ps, '?'), sl:num(p.sl), ou:(isNum(p.ou) && p.ou > 0 ? p.ou : 0),
        rt:rt, age:p.ag, pot:p.pt, xp:p.xp, cr:Array.isArray(p.cr) ? p.cr : [], cs:Array.isArray(p.cs) ? p.cs : null,
        avg:vals.length ? vals.reduce(function(s, x){ return s + x; }, 0) / vals.length : null,
        star:(isNum(p.pt) && p.pt >= star)});
    });
    /* starters: the first N players by depth slot at each position (a real Standard roster is exactly the 23 starters) */
    Object.keys(STARTERS).forEach(function(pos){
      team.roster.filter(function(p){ return p.pos === pos; }).sort(function(a,b){ return a.sl - b.sl; })
        .forEach(function(p, j){ p.starter = j < STARTERS[pos]; });
    });
    team.lineup = lineupOf(team);                                              /* 0.14: a hurt starter is out of the unit strengths */
    team.str = stdStrength(team); team.off = team.str.off; team.def = team.str.def;
    maxDv = Math.max(maxDv, team.div); maxCf = Math.max(maxCf, team.conf);
    m.teams.push(team); m.idMap[team.id] = i;
  });
  m.meIdx = -1;
  if (save && isNum(save.stm) && m.teams[save.stm | 0]){ m.meIdx = save.stm | 0; m.teams[m.meIdx].mine = true; }
  m.myTeamName = m.meIdx >= 0 ? m.teams[m.meIdx].name : '';
  m.byDiv = maxDv > 0 || !!(m.shape && m.shape.dv > 0);
  var cx = isObj(J.cx) ? J.cx : null;                    /* 0.13: renamed conference and divisions of an 8-team league (the phone's L.cx) */
  m.confNames = Array.isArray(J.cn) ? J.cn : (m.shape && Array.isArray(m.shape.cn) ? m.shape.cn : (cx && Array.isArray(cx.cn) ? cx.cn : []));
  m.divNames = Array.isArray(J.dn) ? J.dn : (m.shape && Array.isArray(m.shape.dn) ? m.shape.dn : (cx && Array.isArray(cx.dn) ? cx.dn : STD_DIV_NAMES)); m.divAssumed = !Array.isArray(J.dn) && !m.shape && !(cx && Array.isArray(cx.dn));
  m.multiConf = maxCf > 0;
  m.teamCount = m.teams.length;
  m.gl = (save && Array.isArray(save.gl)) ? save.gl.filter(Array.isArray) : [];
  if (save && (isObj(save.r) || isObj(save.ro))){ m.mine = simplePlayers(save, 'L' + str(J.id, '0')); m.players = m.mine.list; }
  /* standings order exactly as the league makes it (record, points difference, the seeded draw) */
  m.played = m.teams.reduce(function(s, t){ return s + t.rec.w + t.rec.l + t.rec.t; }, 0);
  m.rank = stdRank(J.rs, J.ssn, m.teams.map(function(t){ return t.rec; }));
  m.place = {}; m.rank.order.forEach(function(ti, i){ m.place[ti] = i + 1; });
  addPlayoffRec(m);                                     /* HQ 0.31: the record shown also counts playoff games; the order above stays the regular season */
  m.stg = m.shape ? stdGroups(m) : null;
  m.po = m.shape ? poShaped(m) : poState(m);
  m.poll = pollOf(m);                                   /* HQ 0.17: the Top 25 of a college (no-tie) league */
  return m;
}

/* HQ 0.31 (phone v2.91): the record you SEE counts playoff games too. The league's own record (t.rec) stays the regular season and still decides order, seeds and tie-breaks.
   t.rx = {w,l,t,pf,pa} = t.rec plus every result row at or after the schedule length (conference rounds, national rounds, the consolation); null until such a row exists. Never stored. */
function addPlayoffRec(m){
  var nG = m.sched.length, any = false;
  m.teams.forEach(function(t){ t.rx = null; });
  m.stdRes.forEach(function(r){
    if (!isNum(r.wk) || r.wk < nG) return;
    var h = m.teams[r.h], a = m.teams[r.a]; if (!h || !a || !isNum(r.sc[0]) || !isNum(r.sc[1])) return;
    [h, a].forEach(function(t){ if (!t.rx){ t.rx = {w:t.rec.w, l:t.rec.l, t:t.rec.t, pf:t.rec.pf, pa:t.rec.pa}; } });
    h.rx.pf += r.sc[0]; h.rx.pa += r.sc[1]; a.rx.pf += r.sc[1]; a.rx.pa += r.sc[0];
    if (r.sc[0] > r.sc[1]){ h.rx.w++; a.rx.l++; } else if (r.sc[0] < r.sc[1]){ a.rx.w++; h.rx.l++; } else { h.rx.t++; a.rx.t++; }
    any = true;
  });
  if (any) m.teams.forEach(function(t){ if (!t.rx) t.rx = {w:t.rec.w, l:t.rec.l, t:t.rec.t, pf:t.rec.pf, pa:t.rec.pa}; });
  m.hasPoRec = any;
}
function shownRec(t){ return t.rx || t.rec; }
function poRecNote(m){ return m.hasPoRec ? el('p', {class:'note', id:'poRecNote'}, 'W-L-T, PF, PA and DIF include the playoff games. The order and the playoff seeds go by the regular season, and CONF is the regular season.') : null; }

/* HQ 0.8: the order of a shaped league, as the league makes it: { overall:[team index], conf:[[index]], div:[[[index]]] }, best first.
   From the engine's own STD.standings when it can run on this record; else worked out here from the same keys (conference record first only with no divisions). */
function stdGroups(m){
  try { if (typeof STD !== 'undefined' && STD.standings){ var g = STD.standings(m.L); if (g && Array.isArray(g.overall) && g.overall.length === m.teams.length) return g; } } catch (e){}
  var S = m.shape, nc = S.nc || 1, dv = S.dv || 0, conf = [], div = [], cw = confRecs(m);
  for (var c = 0; c < nc; c++){
    var ids = m.rank.order.filter(function(i){ return m.teams[i].conf === c; });
    conf.push(dv || nc === 1 ? ids : ids.slice().sort(function(a, b){ return (cw[b].pct - cw[a].pct) || (m.place[a] - m.place[b]); }));
    var dd = []; for (var d = 0; d < Math.max(1, dv); d++) dd.push(ids.filter(function(i){ return !dv || m.teams[i].div === d; }));
    div.push(dd);
  }
  return {overall:m.rank.order.slice(), conf:conf, div:div};
}
/* regular-season record against the team's own conference, by team index: {w, l, t, pct} (the order of a conference with no divisions) */
function confRecs(m){
  var nG = m.sched.length, out = m.teams.map(function(){ return {w:0, l:0, t:0, pct:0}; });
  m.stdRes.forEach(function(r){
    if (r.wk >= nG) return;
    var h = m.teams[r.h], a = m.teams[r.a]; if (!h || !a || h.conf !== a.conf) return;
    if (r.sc[0] > r.sc[1]){ out[r.h].w++; out[r.a].l++; } else if (r.sc[0] < r.sc[1]){ out[r.a].w++; out[r.h].l++; } else { out[r.h].t++; out[r.a].t++; }
  });
  out.forEach(function(x){ var g = x.w + x.l + x.t; x.pct = g ? (x.w + 0.5 * x.t) / g : 0; });
  return out;
}
function pow2up(x){ var p = 1; while (p < x) p *= 2; return p; }
function log2i(p){ var r = 0; while ((1 << r) < p) r++; return r; }
function roundTitle(m, r){ try { if (typeof STD !== 'undefined' && STD.roundName) return STD.roundName(m.shape, r) || ('ROUND ' + (r + 1)); } catch (e){} return 'ROUND ' + (r + 1); }
/* HQ 0.8: the playoffs of a shaped league, rebuilt from the seeds (a list of brackets, best seed first) and the playoff results (week = schedule length + round),
   the same way the league plans them: the top seeds of a bracket skip round 0 (byes), the later rounds pair the best left with the worst left, and the last round
   of a two-bracket league is the cross-conference final. Rounds that cannot be known yet are listed with no games (TBD). Null before the regular season ends. */
function poShaped(m){
  var S = m.shape, L = m.L, nG = m.sched.length, po = isObj(L.po) ? L.po : null, brs = null, cs = null;
  var rc = S.cp ? log2i(pow2up(S.cp)) : 0;                              /* HQ 0.17: conference rounds come first (shape.cp teams per conference) */
  if (po && Array.isArray(po.seeds) && Array.isArray(po.seeds[0])) brs = po.seeds;
  if (rc && po && Array.isArray(po.cs) && Array.isArray(po.cs[0])) cs = po.cs;
  if (!po && num(L.wk) >= nG && nG){ try { var pl = STD.nextGames(L);
    if (pl && Array.isArray(pl.seeds) && Array.isArray(pl.seeds[0])) brs = pl.seeds;
    if (rc && pl && Array.isArray(pl.cs) && Array.isArray(pl.cs[0])) cs = pl.cs; } catch (e){} }
  if (!brs && !cs) return null;
  var perB = S.po / S.br, P2 = pow2up(perB), nbr = log2i(P2), b = P2 - perB, total = rc + nbr + (S.br === 2 ? 1 : 0);
  var cp = S.cp || 0, cb = cp ? pow2up(cp) - cp : 0;
  var alive = brs ? brs.map(function(x){ return x.slice(); }) : null, aliveC = cs ? cs.map(function(x){ return x.slice(); }) : null;
  var rounds = [], status = {}, byes = {}, seeds = [], seedNo = {}, bracketOf = {}, cseedNo = {}, cbracketOf = {}, cbyes = {}, registered = false;
  if (cs) cs.forEach(function(x, bi){ x.forEach(function(id, i){ status[id] = 'ALIVE'; cseedNo[id] = i + 1; cbracketOf[id] = bi; if (cb > 0 && i < cb) cbyes[id] = true; }); });
  function register(){        /* the national field: its teams are alive; a conference bracket team that is not in it is out */
    registered = true;
    if (cs) Object.keys(cseedNo).forEach(function(id){ if (status[id] === 'ALIVE') status[id] = 'OUT (NOT IN THE NATIONAL FIELD)'; });
    brs.forEach(function(x, bi){ x.forEach(function(id, i){ seeds.push(id); status[id] = 'ALIVE'; seedNo[id] = i + 1; bracketOf[id] = bi; if (b > 0 && i < b) byes[id] = true; }); });
  }
  function win(r){ return r.sc[0] > r.sc[1] ? r.h : r.a; }
  function lose(r){ return r.sc[0] > r.sc[1] ? r.a : r.h; }
  var open = false, current = total - 1, done = false, cc = null;
  for (var r = 0; r < total; r++){
    var conf = r < rc, rr = r - rc, rows = m.stdRes.filter(function(x){ return x.wk === nG + r; }), pairs = [], name = roundTitle(m, r);
    if (!conf && !registered && brs) register();
    if (!open && (conf ? !aliveC : !alive)){ open = true; current = r; }
    if (open){ rounds.push({r:r, name:name, pairs:[], rows:[], played:false, tbd:true, hfa:null, conf:conf}); continue; }
    if (conf){
      aliveC.forEach(function(x){
        if (r === 0){ for (var i = 0; i < (cp - cb) / 2; i++) pairs.push([x[cb + i], x[cp - 1 - i]]); }
        else for (var j = 0; j < x.length / 2; j++) pairs.push([x[j], x[x.length - 1 - j]]); });
    } else if (rr < nbr){ alive.forEach(function(x){
      if (rr === 0){ for (var i = 0; i < (perB - b) / 2; i++) pairs.push([x[b + i], x[perB - 1 - i]]); }
      else for (var j = 0; j < x.length / 2; j++) pairs.push([x[j], x[x.length - 1 - j]]); }); }
    else pairs.push([alive[0][0], alive[1][0]]);
    var games = pairs.map(function(pr){
      var row = rows.filter(function(x){ return (x.h === pr[0] && x.a === pr[1]) || (x.h === pr[1] && x.a === pr[0]); })[0];
      return {h:row ? row.h : pr[0], a:row ? row.a : pr[1], r:row || null};
    });
    var played = rows.length >= pairs.length;
    rounds.push({r:r, name:name, pairs:games, rows:rows, played:played, tbd:false, conf:conf, hfa:conf ? true : rr < S.hr,
      byeIds:conf ? ((r === 0 && cb > 0) ? Object.keys(cbyes).map(Number) : []) : ((rr === 0 && b > 0) ? seeds.filter(function(id){ return byes[id]; }) : [])});
    rows.forEach(function(x){ status[lose(x)] = 'OUT (' + name + ')'; });
    if (!played){ open = true; current = r; continue; }
    var won = {}; rows.forEach(function(x){ won[win(x)] = true; });
    if (conf){
      for (var c = 0; c < aliveC.length; c++) aliveC[c] = aliveC[c].filter(function(id, ix){ return won[id] || (r === 0 && ix < cb); });
      if (r === rc - 1) cc = aliveC.map(function(x){ return x[0]; });
    } else {
      if (rr < nbr) for (var c2 = 0; c2 < alive.length; c2++) alive[c2] = alive[c2].filter(function(id, ix){ return won[id] || (rr === 0 && ix < b); });
      if (r === total - 1){ done = true; rows.forEach(function(x){ status[win(x)] = 'CHAMPION'; status[lose(x)] = 'RUNNER-UP'; }); }
    }
  }
  if (po && Array.isArray(po.cc)) cc = po.cc;
  var ch = po && po.ch != null ? po.ch : null, ru = po && po.ru != null ? po.ru : null;
  if (ch != null){ status[ch] = 'CHAMPION'; if (ru != null) status[ru] = 'RUNNER-UP'; current = total - 1; }
  return {shaped:true, seeds:seeds, brackets:brs || [], rounds:rounds, total:total, status:status, byes:byes, seedNo:seedNo, bracketOf:bracketOf, round:current, ch:ch, ru:ru, done:done || ch != null, opened:!!po,
    rc:rc, cs:cs, cseedNo:cseedNo, cbracketOf:cbracketOf, cbyes:cbyes, cc:cc, fieldSet:!!brs};
}
/* HQ 0.17: the Top 25 poll of a no-tie shaped league: the saved one (L.pl = {w, r, p}) or, for a league saved before it, the engine's own poll of the games so far */
function pollOf(m){
  var S = m.shape; if (!S || !S.noTie) return null;
  var L = m.L, n = m.teams.length, pl = (isObj(L.pl) && Array.isArray(L.pl.r)) ? L.pl : null, saved = !!pl;
  if (!pl){ try { pl = STD.poll(L); } catch (e){ pl = null; } }
  if (!pl || !Array.isArray(pl.r)) return null;
  return {w:num(pl.w), r:pl.r.filter(function(i){ return isNum(i) && i >= 0 && i < n; }), p:Array.isArray(pl.p) ? pl.p : [], saved:saved};
}
function pollWhen(m, w){
  var nG = m.sched.length;
  if (!w) return 'PRESEASON';
  if (w <= nG) return 'AFTER WEEK ' + w + ' OF ' + nG;
  return 'AFTER ' + roundTitle(m, w - nG - 1);
}
/* the move since the list a week earlier: +3, -2, NEW (not in it), or blank (no list to compare with) */
function pollMove(po, id, i){
  if (!po.p.length) return '';
  var j = po.p.indexOf(id); if (j < 0) return 'NEW';
  return j === i ? '-' : (j > i ? '+' + (j - i) : '-' + (i - j));
}
function pollPanel(main, m){
  var po = m.poll; if (!po || !po.r.length) return;
  main.appendChild(el('h2', null, rankName(m).toUpperCase()));
  main.appendChild(el('p', {class:'note'}, pollWhen(m, po.w) + (m.shape.pr ? '. This ranking picks the national playoff field.' : '.') + (po.saved ? '' : ' (worked out here from the games played; this league file has no saved list.)')));
  main.appendChild(table([
    {h:'#', w:'44px', v:function(id, i){ return String(i + 1); }, n:true},
    {h:'TEAM', v:function(id){ var t = teamById(m, id); return [t ? t.name : '?', (t && t.mine) ? tag('MY TEAM', 'me') : null]; }},
    {h:(m.shape.nc > 1 ? 'CONF' : ''), hm:true, v:function(id){ var t = teamById(m, id); return t && m.shape.nc > 1 ? confLabel(m, t.conf) : ''; }},
    {h:'W-L', w:'84px', v:function(id){ var t = teamById(m, id); return t ? shownRec(t).w + '-' + shownRec(t).l : ''; }, n:true},
    {h:'MOVE', w:'70px', v:function(id, i){ return pollMove(po, id, i); }, n:true}
  ], po.r, {rowClass:function(id){ var t = teamById(m, id); return t && t.mine ? 'me' : ''; }, click:function(id){ var t = teamById(m, id); if (t){ state.selTeam = t.idx; go('team'); } }}));
  if (m.hasPoRec) main.appendChild(el('p', {class:'note', id:'poPollNote'}, 'W-L includes the playoff games.'));
}
function seedOf(P, id){ return P.shaped ? (P.seedNo[id] || 0) : P.seeds.indexOf(id) + 1; }
/* the seed shown beside a team in one round: its conference seed in a conference round, else its national seed */
function roundSeed(P, rd, id){ return rd && rd.conf ? (P.cseedNo[id] || 0) : seedOf(P, id); }

/* where the playoffs stand, from `po` and the playoff rows of `res` (week numbers at or above the schedule length) */
function poState(m){
  var po = isObj(m.L.po) ? m.L.po : null;
  if (!po) return null;
  var nG = m.sched.length, sd = Array.isArray(po.seeds) ? po.seeds : [], r0 = [], r1 = [];
  m.stdRes.forEach(function(r){ if (r.wk === nG) r0.push(r); else if (r.wk === nG + 1) r1.push(r); });
  function win(r){ return r.sc[0] > r.sc[1] ? r.h : r.a; }
  function lose(r){ return r.sc[0] > r.sc[1] ? r.a : r.h; }
  var status = {};
  sd.forEach(function(id){ status[id] = 'ALIVE'; });
  r0.forEach(function(r){ status[lose(r)] = 'OUT (SEMIFINAL)'; });
  r1.forEach(function(r){ status[win(r)] = 'CHAMPION'; status[lose(r)] = 'RUNNER-UP'; });
  if (po.ch != null){ status[po.ch] = 'CHAMPION'; if (po.ru != null) status[po.ru] = 'RUNNER-UP'; }
  var round = po.ch != null ? 2 : (r1.length ? 2 : (r0.length >= 2 ? 1 : 0));
  return {seeds:sd, r0:r0, r1:r1, ch:po.ch, ru:po.ru, status:status, round:round, win:win};
}
/* the games of one playoff round, home (better seed) first; played ones carry their row */
function poPairs(m, round){
  var P = m.po; if (!P) return [];
  var sd = P.seeds, rows = round === 0 ? P.r0 : P.r1;
  if (rows.length) return rows.map(function(r){ return {h:r.h, a:r.a, r:r}; });
  if (round === 0 && sd.length >= 4) return [{h:sd[0], a:sd[3]}, {h:sd[1], a:sd[2]}];
  if (round === 1 && P.r0.length >= 2){
    var w = P.r0.map(P.win).sort(function(x, y){ return sd.indexOf(x) - sd.indexOf(y); });
    return [{h:w[0], a:w[1]}];
  }
  return [];
}

/* group label and order for a team (division when a conference has more than one, else conference) */
function groupOf(m, t){
  var cn = m.confNames[t.conf], dn = m.divNames[t.div];
  var cLabel = str(cn, m.multiConf || m.confNames.length > 1 ? 'Conference ' + (t.conf + 1) : 'Conference');
  var dLabel = str(dn, 'Division ' + (m.std ? String.fromCharCode(65 + (t.div % 26)) : (t.div + 1)));
  if (!m.byDiv) return {key:'c' + t.conf, label:cLabel, order:t.conf * 1000};
  var label = (dn && cn && String(dn).indexOf(String(cn)) === 0) ? dLabel : cLabel + ' ' + dLabel;
  if (!(m.multiConf || m.confNames.length > 1) && !cn) label = dLabel;
  return {key:'c' + t.conf + 'd' + t.div, label:label, order:t.conf * 1000 + t.div};
}
function teamById(m, id){ return (m.idMap[id] != null) ? m.teams[m.idMap[id]] : m.teams[id]; }
function teamName(m, id){ var t = teamById(m, id); return t ? t.name : ('Team ' + id); }
function sortStandings(a, b){
  var pa = pct(a.rec), pb = pct(b.rec);
  if (pb !== pa) return pb - pa;
  var da = a.rec.pf - a.rec.pa, db = b.rec.pf - b.rec.pa;
  if (db !== da) return db - da;
  return a.name < b.name ? -1 : 1;
}

/* =====================================================================
   3. GAME LOG MATH (Simple leagues)
   ===================================================================== */
function seasonsIn(gl){
  var s = {}; gl.forEach(function(g){ s[g[GL.SEASON]] = 1; });
  return Object.keys(s).map(Number).sort(function(a,b){ return b - a; });
}
function teamTotals(rows){
  var t = {g:0, w:0, l:0, t:0, pf:0, pa:0, fd:0, to:0, sack:0, cmp:0, att:0, pyd:0, ptd:0, int:0, ratt:0, ryd:0, rtd:0, fgm:0, fga:0};
  rows.forEach(function(g){
    t.g++;
    var a = num(g[GL.PF]), b = num(g[GL.PA]); t.pf += a; t.pa += b;
    if (a > b) t.w++; else if (a < b) t.l++; else t.t++;
    t.fd += num(g[GL.FD]); t.to += num(g[GL.TO]); t.sack += num(g[GL.SACK]);
    t.cmp += num(g[GL.CMP]); t.att += num(g[GL.ATT]); t.pyd += num(g[GL.PYD]); t.ptd += num(g[GL.PTD]); t.int += num(g[GL.INT]);
    t.ratt += num(g[GL.RATT]); t.ryd += num(g[GL.RYD]); t.rtd += num(g[GL.RTD]);
    t.fgm += num(g[GL.FGM]); t.fga += num(g[GL.FGA]);
  });
  return t;
}
/* one slot's line: passing (QB slot only), top-rusher lines, top-receiver lines, kicking (K slot only) */
function slotLine(rows, slot){
  var o = {games:rows.length, cmp:0, att:0, pyd:0, ptd:0, int:0, rg:0, ratt:0, ryd:0, rtd:0, cg:0, cat:0, cyd:0, ctd:0, fgm:0, fga:0};
  rows.forEach(function(g){
    if (slot === 0){ o.cmp += num(g[GL.CMP]); o.att += num(g[GL.ATT]); o.pyd += num(g[GL.PYD]); o.ptd += num(g[GL.PTD]); o.int += num(g[GL.INT]); }
    if (slot === 6){ o.fgm += num(g[GL.FGM]); o.fga += num(g[GL.FGA]); }
    if (num(g[GL.RSLOT]) === slot && num(g[GL.RRATT]) + num(g[GL.RRYD]) + num(g[GL.RRTD]) > 0){ o.rg++; o.ratt += num(g[GL.RRATT]); o.ryd += num(g[GL.RRYD]); o.rtd += num(g[GL.RRTD]); }
    if (num(g[GL.CSLOT]) === slot && num(g[GL.CCAT]) + num(g[GL.CCYD]) + num(g[GL.CCTD]) > 0){ o.cg++; o.cat += num(g[GL.CCAT]); o.cyd += num(g[GL.CCYD]); o.ctd += num(g[GL.CCTD]); }
  });
  return o;
}
function weekLabel(w){ w = num(w); return w >= 1 ? 'Week ' + w : (w <= -1 ? 'Playoff round ' + (-w) : String(w)); }
function slotName(m, slot){ var p = m.players[slot]; return p ? p.name : SLOT_POS[slot]; }

/* =====================================================================
   4. APP STATE AND SCREENS
   ===================================================================== */
var state = {m:null, look:null, view:'open', msg:null, pending:null, selTeam:null, selPlayer:null, selSeason:null, selWeek:null, groupFilter:'all', histSeason:null,
  auth:{kind:'none'}, cl:null, create:null, busy:null, list:[], mine:{status:'none', rows:[]}, mt:{status:'idle', rows:[], note:null, uid:null}, pbAcct:{status:'idle', plays:[], t:0}, lastLg:'standings'};
/*@@MENU_AND_RENDER@@*/

/* ---------- OPEN A LEAGUE (start screen) ---------- */
function setMsg(kind, text){ state.msg = text ? {kind:kind, text:text} : null; }

async function openText(text){
  setMsg(null, null); state.pending = null;
  text = String(text || '').replace(/^﻿/, '');
  try{
    var obj, warn = null, from = 'a backup code';
    if (text.indexOf('PPSAVE1:') >= 0){ var r = await unpackCode(text); obj = r.obj; warn = r.warn; }
    else {
      var t = text.trim();
      if (t.charAt(0) === '{'){
        from = 'a JSON file';
        try { obj = JSON.parse(t); } catch (e){ throw HQError('decode', 'This looks like a JSON file but it cannot be read (' + e.message + ').'); }
      } else throw HQError('notcode', 'That is not a PPSAVE1 backup code, and not a league JSON file. A code starts with PPSAVE1: (copy the whole line from the game).');
    }
    if (isObj(obj) && obj.ppBackup === 'all' && Array.isArray(obj.slots)){
      var slots = [];
      obj.slots.forEach(function(s, i){ if (isObj(s) && (isStdSave(s) || isSimple(s) || isStd(s))) slots.push({i:i, s:s}); });
      if (!slots.length) throw HQError('notsave', 'This all-leagues backup holds no Pixel Pigskin leagues I can read.');
      state.pending = {slots:slots, warn:warn, total:obj.slots.length};
      if (warn) setMsg('warn', warn);
      render(); return;
    }
    adopt(obj, {warn:warn, from:from});
  } catch (e){
    setMsg('err', e && e.kind ? e.message : 'Something went wrong while opening this: ' + (e && e.message ? e.message : e));
    render();
  }
}
function adopt(obj, info){
  var m;
  try{
    if (isStdSave(obj)) m = buildStd(obj.std, {warn:info.warn, from:info.from, save:obj});
    else if (isStd(obj)) m = buildStd(obj, info);
    else if (isSimple(obj)) m = buildSimple(obj, info);
    else { setMsg('err', 'This is readable, but it is not a Pixel Pigskin save (no league or season data found).'); render(); return; }
    if (!m.teams.length) throw new Error('no teams in the league');
  } catch (e){
    setMsg('err', 'This looks like a Pixel Pigskin save but it could not be read as a league (' + (e && e.message ? e.message : e) + ').'); render(); return;
  }
  leaveLinked(); state.m = m; state.pending = null; state.selTeam = null; state.selPlayer = null; state.selSeason = null; state.selWeek = null; state.groupFilter = 'all'; state.histSeason = null;
  setMsg(null, null);
  go(m.classic ? 'league' : 'standings');
}
function readFile(file){
  return new Promise(function(res, rej){
    if (file.size > 30 * 1024 * 1024) return rej(new Error('That file is too big to be a save.'));
    var fr = new FileReader();
    fr.onload = function(){ res(String(fr.result)); };
    fr.onerror = function(){ rej(fr.error || new Error('Cannot read that file.')); };
    fr.readAsText(file);
  });
}
async function openFile(file){
  if (!file) return;
  try { await openText(await readFile(file)); }
  catch (e){ setMsg('err', e.message || 'Cannot read that file.'); render(); }
}

/* a small built-in sample so the Standard screens can be tried before the real file exists */
function sampleStd(){
  var names = ['A. Reed','B. Cole','C. Moss','D. Vega','E. Hart','F. Lund','G. Ortiz','H. Park','J. Dunn','K. Frey','L. Shaw','M. Ito','N. Bell','P. Cruz','Q. Wade','R. Voss','S. Nash','T. Pike','U. Grau','V. Roth','W. Kane','X. Mara','Y. Lowe','Z. Birch'];
  var layout = [['QB',1,{arm:7.1,acc:6.4}],['RB',1,{run:6.2}],['WR',3,{spd:6.4,cat:5.8}],['TE',1,{spd:5.5,cat:6.0}],['OL',5,{blk:5.9}],
    ['DL',4,{def:6.0}],['LB',3,{def:5.6}],['DB',4,{def:6.1}],['K',1,{acc:6.5,rng:6.2}]];
  var n = 0;
  function team(id, nm, cf, dv, c, d, bump, rc){
    var ro = [];
    layout.forEach(function(L){
      for (var i = 0; i < L[1]; i++){
        var rt = {}; Object.keys(L[2]).forEach(function(k){ rt[k] = Math.round((L[2][k] + bump + i*0.1) * 10) / 10; });
        n++;
        ro.push({id:'p' + (1000 + n).toString(36), nm:names[n % names.length].toUpperCase(), ps:L[0], sl:i, rt:rt, ag:21 + (n % 12), pt:Math.round((7 + (n % 20)/10) * 10)/10,
          xp:(n * 7) % 90, st:0, cr:(n % 3 === 0) ? [[2025, 14, 3 + n % 5, 40 + n, n % 4]] : []});
      }
    });
    ro.push({id:'p' + (2000 + id).toString(36), nm:'BACKUP QB', ps:'QB', sl:1, rt:{arm:4.2, acc:4.0}, ag:22, pt:6.5, xp:5, st:0, cr:[]});
    return {id:id, nm:nm, cf:cf, dv:dv, ow:'ai', lk:{c:c, d:d}, cr:0, ed:(id ? -0.1 : 0.062), rc:rc, ro:ro};
  }
  return {v:2, dp:'std', fmt:'p8', nm:'SAMPLE 2-TEAM LEAGUE', id:'Lsample', cmr:null, ssn:1, wk:1, ph:'reg',
    sch:[[[0,1]], [[1,0]]], po:null, hist:[], res:[{wk:0, h:0, a:1, sc:[24,17], src:'sim'}], rs:1,
    teams:[team(0, 'HARBOR HAWKS', 0, 0, '#cc3333', '#222222', 0.3, [1,0,0,24,17]), team(1, 'RIVER RAMS', 0, 1, '#2255cc', '#dddddd', 0, [0,1,0,17,24])]};
}

function vOpen(main){
  add(main, [el('h1', null, 'YOUR LEAGUES'),
    el('p', {class:'sub'}, 'Tap a league to open it.')]);
  if (state.msg) main.appendChild(el('div', {class:'msg ' + state.msg.kind, role:'alert'}, state.msg.text));

  /* A. backup code */
  var box = el('textarea', {id:'codeBox', placeholder:'Paste a PPSAVE1: backup code here', 'aria-label':'Backup code', spellcheck:'false'});
  var txtIn = el('input', {type:'file', id:'fileTxt', accept:'.txt,text/plain', style:'display:none'});
  txtIn.addEventListener('change', function(){ openFile(txtIn.files[0]); txtIn.value = ''; });
  var panelA = el('div', {class:'panel'}, [
    el('h2', null, 'A. BACKUP CODE'),
    el('p', {class:'note'}, 'The code from the game (starts with PPSAVE1:). It may sit inside other text. A backup of all leagues lets you pick one.'),
    box,
    el('div', {class:'row'}, [
      el('button', {type:'button', class:'btn', id:'btnCode', onclick:function(){ openText(box.value); }}, 'OPEN CODE'),
      el('button', {type:'button', class:'btn', id:'btnTxt', onclick:function(){ txtIn.click(); }}, 'LOAD A .TXT FILE'), txtIn])
  ]);
  /* B. Standard league file */
  var jsIn = el('input', {type:'file', id:'fileJson', accept:'.json,application/json', style:'display:none'});
  jsIn.addEventListener('change', function(){ openFile(jsIn.files[0]); jsIn.value = ''; });
  var drop = el('div', {class:'drop', id:'dropZone'}, 'or drop a file here (a .txt backup or a .json league)');
  ['dragenter','dragover'].forEach(function(ev){ drop.addEventListener(ev, function(e){ e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave','drop'].forEach(function(ev){ drop.addEventListener(ev, function(){ drop.classList.remove('over'); }); });
  var panelB = el('div', {class:'panel'}, [
    el('h2', null, 'B. STANDARD LEAGUE FILE'),
    el('p', {class:'note'}, 'A Standard league .json file (teams with full rosters).'),
    el('div', {class:'row'}, [
      el('button', {type:'button', class:'btn', id:'btnJson', onclick:function(){ jsIn.click(); }}, 'LOAD LEAGUE .JSON FILE'), jsIn,
      el('button', {type:'button', class:'btn', id:'btnSample', onclick:function(){ adopt(sampleStd(), {warn:null, from:'the built-in sample'}); }}, 'OPEN BUILT-IN SAMPLE')]),
    el('p', {class:'note'}, 'The sample is a tiny 2-team Standard league made by hand, only for trying the screens.'),
    drop
  ]);
  leaguesHome(main);
  var more = el('details', {id:'moreWays', class:'more'}, [el('summary', null, 'OTHER WAYS TO OPEN A LEAGUE (BACKUP CODE, LEAGUE FILE, BUILT-IN SAMPLE)'),
    el('p', {class:'note'}, 'Backup codes and files are read in this browser tab only: nothing is uploaded and no network request is made.'),
    el('div', {class:'panels'}, [panelA, panelB])]);
  if (state.pending) more.open = true;

  /* picking one league out of an all-leagues backup */
  if (state.pending){
    var rows = state.pending.slots.map(function(x){
      var s = x.s, sv = isStdSave(s), std = sv || isStd(s), L = isObj(s.lg) ? s.lg : null, J = sv ? s.std : s;
      var kind = std ? 'STANDARD LEAGUE' : (L ? (L.fmt === 'COL' ? 'COLLEGE' : 'NFL') : 'CLASSIC');
      return {i:x.i, s:s, name:std ? str(J.nm, 'League') : str(L && L.name, str(s.name, 'League')),
        team:sv ? str(s.name, '') : (std ? '' : str(s.name, '')), season:std ? (sv ? s.season : J.ssn) : s.season,
        rec:sv ? (num(s.w) + '-' + num(s.l) + '-' + num(s.t)) : (std ? '' : (num(s.w) + '-' + num(s.l) + '-' + num(s.t))), kind:kind};
    });
    main.appendChild(el('h2', null, 'THIS BACKUP HOLDS ' + rows.length + ' LEAGUE' + (rows.length === 1 ? '' : 'S') + '. PICK ONE'));
    main.appendChild(table([
      {h:'SLOT', v:function(r){ return String(r.i + 1); }, n:true}, {h:'LEAGUE', v:function(r){ return r.name; }}, {h:'MY TEAM', v:function(r){ return r.team; }},
      {h:'SEASON', v:function(r){ return str(r.season, '-'); }, n:true}, {h:'W-L-T', v:function(r){ return r.rec; }}, {h:'TYPE', v:function(r){ return r.kind; }},
      {h:'', v:function(r){ return el('button', {type:'button', class:'btn', 'data-slot':r.i, onclick:function(){ adopt(r.s, {warn:state.pending.warn, from:'a backup of all leagues (slot ' + (r.i + 1) + ')'}); }}, 'OPEN'); }}
    ], rows));
  }
  main.appendChild(more);
}

/* ---------- LEAGUE ---------- */
function vLeague(main){
  if (state.m.std) return vLeagueStd(main);
  var m = state.m, S = m.S, L = m.L;
  add(main, el('h1', null, m.name));
  main.appendChild(el('p', {class:'sub'}, 'League overview. Opened from ' + m.from + '.'));
  if (m.warn) main.appendChild(el('div', {class:'msg warn', role:'alert'}, m.warn));
  if (m.classic) main.appendChild(el('div', {class:'msg warn'}, 'This is an old CLASSIC 8-game season (my team only, no league). I can show my team, my players and my game log; there are no other teams, standings or schedule.'));
  var champ = null;
  if (L && L.champ != null && L.champ !== ''){ champ = isNum(L.champ) ? (teamById(m, L.champ) ? teamById(m, L.champ).name : String(L.champ)) : (isObj(L.champ) ? JSON.stringify(L.champ) : String(L.champ)); }
  var phase = str(m.phase, '-');
  if (m.phase === 'playoff' && S) phase += ', round ' + str(S.round, '?');
  if (S && S.over) phase += ' (season over)';
  var pairs = [
    ['League name', m.name], ['Depth', m.depth],
    ['Format', m.std ? m.fmt : (m.classic ? 'CLASSIC (8 games, no league)' : m.fmt)],
    ['Teams', String(m.teamCount)],
    ['Season', str(m.season, '-')], ['Week', (m.std ? 'WK ' : 'WK ') + str(m.week, '-') + ' (as stored)'],
    ['Phase', phase]
  ];
  if (m.sched.length) pairs.push(['Weeks in schedule', String(m.sched.length)]);
  if (!m.std){
    pairs.push(['My team', m.myTeamName || m.teams[m.meIdx].name]);
    var mt = m.teams[m.meIdx]; pairs.push(['My record (W-L-T)', recStr(mt.rec)]);
    if (S && isNum(S.credits)) pairs.push(['Credits (CR)', String(S.credits)]);
    if (S && isNum(S.champs)) pairs.push(['My championships', String(S.champs)]);
  }
  if (champ) pairs.push(['Champion on record', champ]);
  if (m.std){ pairs.push(['League id', str(m.L.id, '-')]); pairs.push(['Contract version', str(m.L.v, '-')]); }
  var hist = L && Array.isArray(L.hist) ? L.hist : null;
  if (hist) pairs.push(['Past seasons on record', String(hist.length)]);
  main.appendChild(kv(pairs));
  if (hist && hist.length){
    main.appendChild(el('details', {class:'key'}, [el('summary', null, 'Past seasons (raw)'),
      el('pre', null, JSON.stringify(hist, null, 1).slice(0, 4000))]));
  }
  main.appendChild(el('p', {class:'note'}, m.std
    ? 'A Standard league has real rosters for every team. Use TEAM and PLAYER to look at them.'
    : 'A Simple league has individual players only for my team; the other teams are just an offense and a defense number.'));
}

/* ---------- STANDINGS ---------- */
function vStandings(main){
  if (state.m.std) return vStandingsStd(main);
  var m = state.m;
  add(main, [el('h1', null, 'STANDINGS'), el('p', {class:'sub'}, 'Grouped by ' + (m.byDiv ? 'division' : 'conference') + '. Click a team to open it.')]);
  if (m.classic){ main.appendChild(el('div', {class:'msg warn'}, 'Classic season: there is only my team. Record: ' + recStr(m.teams[0].rec) + '.')); main.appendChild(keyEl()); return; }
  var groups = {}, order = [];
  m.teams.forEach(function(t){
    var g = groupOf(m, t);
    if (!groups[g.key]){ groups[g.key] = {label:g.label, order:g.order, teams:[]}; order.push(g.key); }
    groups[g.key].teams.push(t);
  });
  order.sort(function(a, b){ return groups[a].order - groups[b].order; });
  if (order.length > 1){
    var sel = el('select', {id:'groupSel', 'aria-label':'Show group'}, [el('option', {value:'all'}, 'Show all groups')].concat(order.map(function(k){ return el('option', {value:k}, groups[k].label); })));
    sel.value = order.indexOf(state.groupFilter) >= 0 ? state.groupFilter : 'all';
    sel.addEventListener('change', function(){ state.groupFilter = sel.value; render(); });
    main.appendChild(el('div', {class:'row'}, sel));
  }
  order.forEach(function(k){
    if (state.groupFilter !== 'all' && state.groupFilter !== k && order.indexOf(state.groupFilter) >= 0) return;
    var g = groups[k]; g.teams.sort(sortStandings);
    main.appendChild(el('h2', null, g.label));
    main.appendChild(table([
      {h:'#', v:function(t, i){ return String(i + 1); }, n:true},
      {h:'TEAM', v:function(t){ return [t.name, t.mine ? tag('MY TEAM', 'me') : null]; }},
      {h:'W-L-T', v:function(t){ return recStr(t.rec); }, n:true},
      {h:'PCT', v:function(t){ return pctStr(t.rec); }, n:true},
      {h:'PF', v:function(t){ return String(t.rec.pf); }, n:true},
      {h:'PA', v:function(t){ return String(t.rec.pa); }, n:true},
      {h:'DIF', v:function(t){ return sgn(t.rec.pf - t.rec.pa); }, n:true}
    ], g.teams, {rowClass:function(t){ return t.mine ? 'me' : ''; }, click:function(t){ state.selTeam = t.idx; go('team'); }}));
  });
  main.appendChild(el('p', {class:'note'}, 'Order: win percentage, then points difference, then name. The game\'s own tie-breaks may differ.'));
  main.appendChild(keyEl());
}

/* ---------- TEAM ---------- */
function ratingText(p){
  if (p.ratings) return p.ratings.map(function(r){ return r[0] + ' ' + rv(r[1]); }).join('   ') || '-';
  var keys = Object.keys(p.rt).sort(function(a, b){ var x = RT_ORDER.indexOf(a), y = RT_ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
  return keys.map(function(k){ return k.toUpperCase() + ' ' + rv(p.rt[k]); }).join('   ') || '-';
}
function vTeam(main){
  if (state.m.std) return vTeamStd(main);
  var m = state.m;
  if (state.selTeam == null || !m.teams[state.selTeam]) state.selTeam = m.meIdx >= 0 ? m.meIdx : 0;
  var t = m.teams[state.selTeam];
  add(main, [el('h1', null, 'TEAM'), el('p', {class:'sub'}, 'Pick a team from the list.')]);
  /* list, in group order */
  var list = el('div', {class:'tlist', role:'list'}), lastG = null;
  m.teams.slice().sort(function(a, b){ var x = groupOf(m, a).order - groupOf(m, b).order; return x || a.idx - b.idx; }).forEach(function(x){
    var g = groupOf(m, x);
    if (m.teams.length > 1 && g.label !== lastG){ list.appendChild(el('div', {class:'gh'}, g.label.toUpperCase())); lastG = g.label; }
    list.appendChild(el('button', {type:'button', class:x.idx === state.selTeam ? 'on' : '', 'data-team':x.idx,
      onclick:function(){ state.selTeam = x.idx; render(); }}, [el('span', null, (x.mine ? '* ' : '') + x.name), el('span', null, recStr(x.rec))]));
  });
  /* detail */
  var d = el('div');
  d.appendChild(el('h2', {style:'margin-top:0'}, [swatch(t.col.c), swatch(t.col.d), t.name, t.mine ? tag('MY TEAM', 'me') : null]));
  d.appendChild(cards([['W-L-T', recStr(t.rec)], ['PF', String(t.rec.pf)], ['PA', String(t.rec.pa)], ['DIF', sgn(t.rec.pf - t.rec.pa)],
    ['OFF', f2(t.off)], ['DEF', f2(t.def)]]));
  d.appendChild(el('p', {class:'note'}, 'Look colors: ' + okColor(t.col.c) + ' and ' + okColor(t.col.d) + '. ' + groupOf(m, t).label + '.'));
  if (m.std){
    if (t.owner && t.owner !== 'ai') d.appendChild(el('p', {class:'note'}, 'Owner: a human team.'));
    d.appendChild(el('p', {class:'note'}, 'OFF and DEF are worked out from the starters with the game\'s own formula (not stored in the file).'));
    var rows = [], miss = [];
    var positions = POS_ORDER.concat(Array.from(new Set(t.roster.map(function(p){ return p.pos; }))).filter(function(p){ return POS_ORDER.indexOf(p) < 0; }));
    positions.forEach(function(pos){
      var ps = t.roster.filter(function(p){ return p.pos === pos; }).sort(function(a, b){ return a.sl - b.sl; });
      var need = STARTERS[pos];
      var have = ps.filter(function(p){ return p.starter; }).length;
      if (need && have < need) miss.push(pos + ' ' + have + '/' + need);
      if (ps.length){ rows.push({__section:pos + (need ? '  (starters: ' + need + ')' : '')}); ps.forEach(function(p){ rows.push(p); }); }
    });
    d.appendChild(table([
      {h:'DEPTH', v:function(p){ return String(p.sl + 1); }, n:true},
      {h:'NAME', v:function(p){ return [p.name, p.st === 1 ? tag('RETIRED', 'rt') : (p.starter ? tag('STARTER', 'st') : tag('BACKUP', 'bk'))]; }},
      {h:'ID', v:function(p){ return p.id; }}, {h:'AGE', v:function(p){ return str(p.age, '-'); }, n:true},
      {h:'POT', v:function(p){ return rv(p.pot); }, n:true}, {h:'XP', v:function(p){ return str(p.xp, '-'); }, n:true},
      {h:'RATINGS', v:function(p){ return ratingText(p); }}
    ], rows, {click:function(p){ state.selPlayer = {t:t.idx, p:p.key}; go('player'); }}));
    if (miss.length) d.appendChild(el('p', {class:'note'}, 'Missing starters: ' + miss.join(', ') + '.'));
  } else if (t.mine){
    d.appendChild(el('h3', null, 'MY PLAYERS'));
    d.appendChild(table([
      {h:'POSITION', v:function(p){ return p.pos; }}, {h:'NAME', v:function(p){ return p.name; }}, {h:'ID (made up here)', v:function(p){ return p.id; }},
      {h:'RATINGS', v:function(p){ return ratingText(p); }}
    ], m.players, {click:function(p){ state.selPlayer = {t:t.idx, p:p.slot}; go('player'); }}));
    d.appendChild(el('h3', null, 'UNIT RATINGS'));
    d.appendChild(cards([['RUNNING BACK (RB)', rv(m.mine.rb)], ['OFFENSIVE LINE', rv(m.mine.ol)], ['DEFENSE', rv(m.mine.def)]]));
    if (m.S && isNum(m.S.credits)) d.appendChild(el('p', {class:'note'}, 'Credits (CR): ' + m.S.credits));
    d.appendChild(el('p', {class:'note'}, 'OFF = (QB + receivers + RB + O-line) / 4, worked out from my ratings with the game\'s formula.' + (m.mine.approx ? ' This save has no individual ratings for some players, so OFF uses the team-wide numbers (approximate).' : '')));
  } else {
    d.appendChild(el('div', {class:'msg ok'}, 'AI teams have no individual players today: a team is just an offense number and a defense number (1 to 10).'));
  }
  d.appendChild(keyEl());
  main.appendChild(el('div', {class:'split'}, [list, d]));
}

/* ---------- PLAYER ---------- */
function vPlayer(main){
  if (state.m.std) return vPlayerStd(main);
  var m = state.m;
  add(main, [el('h1', null, 'PLAYER'), el('p', {class:'sub'}, 'Click a player on the TEAM screen, or pick one here.')]);
  var sp = state.selPlayer;
  /* pickers */
  var tsel = el('select', {id:'pTeam', 'aria-label':'Team'}), psel = el('select', {id:'pPlayer', 'aria-label':'Player'});
  var teams = m.std ? m.teams : [m.teams[m.meIdx]];
  teams.forEach(function(t){ tsel.appendChild(el('option', {value:t.idx}, t.name)); });
  if (!sp || !m.teams[sp.t] || (!m.std && sp.t !== m.meIdx)) sp = state.selPlayer = {t:teams[0].idx, p:null};
  tsel.value = String(sp.t);
  var team = m.teams[sp.t];
  var plist = m.std ? team.roster.slice().sort(function(a, b){ return POS_ORDER.indexOf(a.pos) - POS_ORDER.indexOf(b.pos) || a.sl - b.sl; }) : m.players;
  plist.forEach(function(p){ psel.appendChild(el('option', {value:m.std ? p.key : p.slot}, p.pos + '  ' + p.name)); });
  if (!plist.length){ main.appendChild(el('div', {class:'msg warn'}, 'This team has no players to show.')); return; }
  var cur = plist.filter(function(p){ return (m.std ? p.key : p.slot) === sp.p; })[0] || plist[0];
  psel.value = String(m.std ? cur.key : cur.slot);
  tsel.addEventListener('change', function(){ state.selPlayer = {t:Number(tsel.value), p:null}; render(); });
  psel.addEventListener('change', function(){ state.selPlayer = {t:sp.t, p:Number(psel.value)}; render(); });
  main.appendChild(el('div', {class:'row'}, m.std ? [tsel, psel] : [psel]));

  if (m.std) return playerStd(main, m, team, cur);
  playerSimple(main, m, cur);
}
function playerStd(main, m, team, p){
  main.appendChild(el('h2', null, [p.name, p.st === 1 ? tag('RETIRED', 'rt') : (p.starter ? tag('STARTER', 'st') : tag('BACKUP', 'bk'))]));
  main.appendChild(el('p', {class:'note'}, [p.pos + ' for ', el('button', {type:'button', class:'lnk', onclick:function(){ state.selTeam = team.idx; go('team'); }}, team.name), '.']));
  main.appendChild(cards([['AGE', str(p.age, '-')], ['POTENTIAL (POT)', rv(p.pot)], ['XP', str(p.xp, '-')], ['DEPTH', String(p.sl + 1)]]));
  main.appendChild(kv([['Player id', p.id]]));
  var keys = Object.keys(p.rt).sort(function(a, b){ var x = RT_ORDER.indexOf(a), y = RT_ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
  main.appendChild(el('h3', null, 'RATINGS'));
  main.appendChild(keys.length ? cards(keys.map(function(k){ return [k.toUpperCase(), rv(p.rt[k])]; })) : el('p', {class:'note'}, 'No ratings stored.'));
  main.appendChild(el('h3', null, 'CAREER LINES'));
  var cr = p.cr.filter(Array.isArray);
  if (!cr.length) main.appendChild(el('p', {class:'note'}, 'No career lines yet.'));
  else {
    var w = cr.reduce(function(a, r){ return Math.max(a, r.length); }, 0), cols = [{h:'SEASON', v:function(r){ return str(r[0], '-'); }, n:true}, {h:'GAMES', v:function(r){ return str(r[1], '-'); }, n:true}];
    for (var i = 2; i < w; i++) (function(i){ cols.push({h:'STAT ' + (i - 1), v:function(r){ return str(r[i], '-'); }, n:true}); })(i);
    main.appendChild(table(cols, cr));
    main.appendChild(el('p', {class:'note'}, 'The stat columns are shown as stored (season, games, then compact numbers); the data-model draft does not name them yet.'));
  }
  main.appendChild(keyEl());
}
function lineCols(slot, any){
  /* which stat blocks matter for a slot (blocks with any numbers always show) */
  var show = {pass:slot === 0 || any.pass, rush:(slot >= 0 && slot <= 5) || any.rush, rec:(slot >= 1 && slot <= 5) || any.rec, fg:slot === 6 || any.fg};
  var cols = [{h:'GAMES LOGGED', v:function(l){ return String(l.games); }, n:true}];
  if (show.pass) cols.push({h:'CMP', v:function(l){ return String(l.cmp); }, n:true}, {h:'ATT', v:function(l){ return String(l.att); }, n:true},
    {h:'PASS YDS', v:function(l){ return String(l.pyd); }, n:true}, {h:'PASS TD', v:function(l){ return String(l.ptd); }, n:true}, {h:'INT', v:function(l){ return String(l.int); }, n:true});
  if (show.rush) cols.push({h:'GAMES AS TOP RUSHER', v:function(l){ return String(l.rg); }, n:true}, {h:'RUSH ATT', v:function(l){ return String(l.ratt); }, n:true},
    {h:'RUSH YDS', v:function(l){ return String(l.ryd); }, n:true}, {h:'RUSH TD', v:function(l){ return String(l.rtd); }, n:true});
  if (show.rec) cols.push({h:'GAMES AS TOP RECEIVER', v:function(l){ return String(l.cg); }, n:true}, {h:'CATCHES', v:function(l){ return String(l.cat); }, n:true},
    {h:'REC YDS', v:function(l){ return String(l.cyd); }, n:true}, {h:'REC TD', v:function(l){ return String(l.ctd); }, n:true});
  if (show.fg) cols.push({h:'FG MADE', v:function(l){ return String(l.fgm); }, n:true}, {h:'FG TRIED', v:function(l){ return String(l.fga); }, n:true});
  return cols;
}
function playerSimple(main, m, p){
  main.appendChild(el('h2', null, [p.name, tag(p.pos, 'st')]));
  main.appendChild(kv([['Player id (made up here, never saved)', p.id], ['Team', m.myTeamName || m.teams[m.meIdx].name]]));
  main.appendChild(el('h3', null, 'RATINGS'));
  main.appendChild(p.ratings.length ? cards(p.ratings.map(function(r){ return [r[0], rv(r[1])]; })) : el('p', {class:'note'}, 'No ratings stored for this slot.'));
  main.appendChild(el('h3', null, 'FROM MY GAME LOG (hand-played games only)'));
  var gl = m.gl;
  if (!gl.length){ main.appendChild(el('p', {class:'note'}, 'The game log is empty.')); return; }
  var any = {pass:false, rush:false, rec:false, fg:false}, lines = [];
  seasonsIn(gl).forEach(function(s){
    var l = slotLine(gl.filter(function(g){ return g[GL.SEASON] === s; }), p.slot); l.label = 'Season ' + s; lines.push(l);
  });
  var career = slotLine(gl, p.slot); career.label = 'CAREER (log)'; lines.push(career);
  any.rush = career.ratt + career.ryd + career.rtd > 0; any.rec = career.cat + career.cyd + career.ctd > 0;
  var cols = [{h:'', v:function(l){ return l.label; }}].concat(lineCols(p.slot, any));
  main.appendChild(table(cols, lines));
  main.appendChild(el('p', {class:'note'}, 'Stats are kept by slot (' + p.pos + '), not by player, and only hand-played games are logged (up to 60). Rushing and receiving lines exist only for the game\'s top rusher and top receiver. In real data the top-receiver slot is sometimes the QB; shown as it is.'));
  main.appendChild(keyEl());
}

/* ---------- SCHEDULE AND RESULTS ---------- */
function vSchedule(main){
  if (state.m.std) return vScheduleStd(main);
  var m = state.m;
  add(main, [el('h1', null, 'SCHEDULE AND RESULTS'), el('p', {class:'sub'}, 'Week by week. The first team listed is the first team in the schedule data.')]);
  if (m.classic || !m.sched.length){ main.appendChild(el('div', {class:'msg warn'}, m.classic ? 'Classic season: there is no league schedule in this save. See MY STATS for the games I played.' : 'This league has no schedule stored.')); return; }
  var nW = m.sched.length;
  if (state.selWeek == null || state.selWeek >= nW){
    var w0 = 0;
    if (m.std){ m.stdRes.forEach(function(r){ if (isNum(r.wk) && r.wk < nW) w0 = Math.max(w0, r.wk); }); }
    else if (m.scoresWeek != null) w0 = m.scoresWeek;
    else m.res.forEach(function(r, i){ if (r) w0 = Math.max(w0, i); });
    state.selWeek = w0;
  }
  var w = state.selWeek;
  var sel = el('select', {id:'weekSel', 'aria-label':'Week'});
  for (var i = 0; i < nW; i++) sel.appendChild(el('option', {value:i}, 'Week ' + (i + 1)));
  sel.value = String(w);
  sel.addEventListener('change', function(){ state.selWeek = Number(sel.value); render(); });
  main.appendChild(el('div', {class:'row'}, [
    el('button', {type:'button', class:'btn', disabled:w <= 0, onclick:function(){ state.selWeek = w - 1; render(); }}, 'PREVIOUS WEEK'), sel,
    el('button', {type:'button', class:'btn', disabled:w >= nW - 1, onclick:function(){ state.selWeek = w + 1; render(); }}, 'NEXT WEEK'),
    el('span', {class:'note'}, 'Week ' + (w + 1) + ' of ' + nW)]));
  var rows = [];
  (m.sched[w] || []).forEach(function(p){
    if (!Array.isArray(p)) return;
    var a = teamById(m, p[0]), b = teamById(m, p[1]), row = {a:a, b:b, score:'', note:'', mine:!!((a && a.mine) || (b && b.mine))};
    if (m.std){
      var r = m.stdRes.filter(function(x){ return x.wk === w && x.h === p[0] && x.a === p[1]; })[0];
      if (r && Array.isArray(r.sc)) { row.score = r.sc[0] + ' - ' + r.sc[1]; row.note = str(r.src, ''); }
    } else {
      if (m.scoresWeek === w){
        var g = m.scoreMap[Math.min(p[0], p[1]) + '-' + Math.max(p[0], p[1])];
        if (g) row.score = (g[0] === p[0]) ? (g[2] + ' - ' + g[3]) : (g[3] + ' - ' + g[2]);
      }
      if (row.mine && m.res[w]) row.note = 'My result: ' + str(m.res[w]);
      if (row.mine && !row.score && m.res[w]) row.score = '(see note)';
    }
    rows.push(row);
  });
  main.appendChild(el('h2', null, 'WEEK ' + (w + 1) + ': ALL GAMES'));
  main.appendChild(rows.length ? table([
    {h:'TEAM', v:function(r){ return r.a ? r.a.name : '?'; }}, {h:'TEAM', v:function(r){ return r.b ? r.b.name : '?'; }},
    {h:'SCORE', v:function(r){ return r.score || 'not played or not known'; }, n:true},
    {h:'NOTE', v:function(r){ return [r.mine ? tag('MY GAME', 'me') : null, r.note]; }}
  ], rows, {rowClass:function(r){ return r.mine ? 'me' : ''; }}) : el('p', {class:'note'}, 'No games listed this week.'));
  if (!m.std){
    main.appendChild(el('p', {class:'note'}, 'Simple leagues keep scores only for the last week played, plus the text result of my own games. Other weeks show no score.'));
    /* my season in one list */
    var mine = [];
    m.sched.forEach(function(wk, i){
      (wk || []).forEach(function(p){ if (Array.isArray(p) && (p[0] === m.teams[m.meIdx].id || p[1] === m.teams[m.meIdx].id)){
        var opp = teamById(m, p[0] === m.teams[m.meIdx].id ? p[1] : p[0]);
        mine.push({w:i, opp:opp ? opp.name : '?', res:m.res[i] ? str(m.res[i]) : ''});
      } });
    });
    if (mine.length){
      main.appendChild(el('h2', null, 'MY GAMES THIS SEASON'));
      main.appendChild(table([{h:'WEEK', v:function(r){ return String(r.w + 1); }, n:true}, {h:'OPPONENT', v:function(r){ return r.opp; }}, {h:'RESULT', v:function(r){ return r.res || 'not played yet'; }}],
        mine, {click:function(r){ state.selWeek = r.w; render(); }}));
    }
  }
  var po = m.std ? m.L.po : m.phaseRound;
  if (po != null){
    main.appendChild(el('details', {class:'key'}, [el('summary', null, 'Playoff state (raw, as stored)'), el('pre', null, JSON.stringify(po, null, 1).slice(0, 4000))]));
  }
}

/* ---------- MY STATS (Simple leagues) ---------- */
function vStatsOld(main){
  var m = state.m;
  add(main, [el('h1', null, 'MY STATS'), el('p', {class:'sub'}, 'From my game log. Only hand-played games are logged (up to 60, newest last).')]);
  if (m.std && !(m.save && m.gl.length)){ main.appendChild(el('div', {class:'msg warn'}, m.save ? 'No hand-played games are logged in this save yet. (Games I play by hand are logged; AI-simulated games are not.) Open PLAYER for career lines.' : 'My stats come from a game save. A league file has no game log; open PLAYER to see career lines.')); return; }
  var gl = m.gl;
  if (!gl.length){ main.appendChild(el('div', {class:'msg warn'}, 'The game log is empty: no hand-played games are logged yet.')); return; }
  var seasons = seasonsIn(gl);
  if (state.selSeason == null || seasons.indexOf(state.selSeason) < 0) state.selSeason = seasons.indexOf(m.season) >= 0 ? m.season : seasons[0];
  var s = state.selSeason;
  var sel = el('select', {id:'seasonSel', 'aria-label':'Season'}, seasons.map(function(x){ return el('option', {value:x}, 'Season ' + x); }));
  sel.value = String(s);
  sel.addEventListener('change', function(){ state.selSeason = Number(sel.value); render(); });
  main.appendChild(el('div', {class:'row'}, [sel, el('span', {class:'note'}, 'Logged games: ' + gl.length)]));
  var rows = gl.filter(function(g){ return g[GL.SEASON] === s; });
  var T = teamTotals(rows);
  main.appendChild(el('h2', null, 'SEASON ' + s + ' TOTALS'));
  main.appendChild(cards([['GAMES', String(T.g)], ['W-L-T', T.w + '-' + T.l + '-' + T.t], ['PF', String(T.pf)], ['PA', String(T.pa)], ['DIF', sgn(T.pf - T.pa)],
    ['FIRST DOWNS', String(T.fd)], ['TURNOVERS', String(T.to)], ['SACKS TAKEN', String(T.sack)]]));
  main.appendChild(el('h2', null, 'PASSER'));
  main.appendChild(table([
    {h:'SLOT', v:function(){ return 'QB'; }}, {h:'NAME', v:function(){ return slotName(m, 0); }}, {h:'CMP', v:function(){ return String(T.cmp); }, n:true}, {h:'ATT', v:function(){ return String(T.att); }, n:true},
    {h:'CMP %', v:function(){ return T.att ? (100 * T.cmp / T.att).toFixed(1) : '-'; }, n:true}, {h:'YDS', v:function(){ return String(T.pyd); }, n:true},
    {h:'TD', v:function(){ return String(T.ptd); }, n:true}, {h:'INT', v:function(){ return String(T.int); }, n:true}, {h:'FG MADE-TRIED (K)', v:function(){ return T.fgm + '-' + T.fga; }, n:true}
  ], [1]));
  var rush = [], rec = [];
  for (var sl = 0; sl < 7; sl++){
    var l = slotLine(rows, sl); l.slot = sl;
    if (l.rg) rush.push(l); if (l.cg) rec.push(l);
  }
  main.appendChild(el('h2', null, 'RUSHERS (game top rusher, by slot)'));
  main.appendChild(rush.length ? table([
    {h:'SLOT', v:function(l){ return SLOT_POS[l.slot]; }}, {h:'NAME', v:function(l){ return slotName(m, l.slot); }}, {h:'GAMES AS TOP', v:function(l){ return String(l.rg); }, n:true},
    {h:'ATT', v:function(l){ return String(l.ratt); }, n:true}, {h:'YDS', v:function(l){ return String(l.ryd); }, n:true}, {h:'AVG', v:function(l){ return l.ratt ? (l.ryd / l.ratt).toFixed(1) : '-'; }, n:true}, {h:'TD', v:function(l){ return String(l.rtd); }, n:true}
  ], rush) : el('p', {class:'note'}, 'No rusher lines this season.'));
  main.appendChild(el('h2', null, 'RECEIVERS (game top receiver, by slot)'));
  main.appendChild(rec.length ? table([
    {h:'SLOT', v:function(l){ return SLOT_POS[l.slot]; }}, {h:'NAME', v:function(l){ return slotName(m, l.slot); }}, {h:'GAMES AS TOP', v:function(l){ return String(l.cg); }, n:true},
    {h:'CATCHES', v:function(l){ return String(l.cat); }, n:true}, {h:'YDS', v:function(l){ return String(l.cyd); }, n:true}, {h:'TD', v:function(l){ return String(l.ctd); }, n:true}
  ], rec) : el('p', {class:'note'}, 'No receiver lines this season.'));
  main.appendChild(el('h2', null, 'GAME BY GAME'));
  function who(g, s0, a, b, c){ if (!num(g[a]) && !num(g[b]) && !num(g[c])) return '-'; var sl = num(g[s0]); return (SLOT_POS[sl] || '?') + ' ' + num(g[a]) + '-' + num(g[b]) + '-' + num(g[c]); }
  main.appendChild(table([
    {h:'WEEK', v:function(g){ return weekLabel(g[GL.WEEK]); }},
    {h:'OPPONENT', v:function(g){ var o = g[GL.OPP]; return m.L ? teamName(m, o) : (o == null ? '-' : 'Opp ' + o); }},
    {h:'SITE', v:function(g){ var h = num(g[GL.HOME]); return h === 1 ? 'Home' : (h === 0 ? 'Away' : 'Neutral'); }},
    {h:'RESULT', v:function(g){ var a = num(g[GL.PF]), b = num(g[GL.PA]); return (a > b ? 'W ' : (a < b ? 'L ' : 'T ')) + a + '-' + b + (num(g[GL.OT]) ? ' OT' : ''); }},
    {h:'CMP-ATT', v:function(g){ return num(g[GL.CMP]) + '-' + num(g[GL.ATT]); }, n:true},
    {h:'PASS YDS', v:function(g){ return String(num(g[GL.PYD])); }, n:true}, {h:'PASS TD', v:function(g){ return String(num(g[GL.PTD])); }, n:true}, {h:'INT', v:function(g){ return String(num(g[GL.INT])); }, n:true},
    {h:'RUSH ATT-YDS-TD', v:function(g){ return num(g[GL.RATT]) + '-' + num(g[GL.RYD]) + '-' + num(g[GL.RTD]); }, n:true},
    {h:'FG', v:function(g){ return num(g[GL.FGM]) + '-' + num(g[GL.FGA]); }, n:true},
    {h:'1ST DOWNS', v:function(g){ return String(num(g[GL.FD])); }, n:true}, {h:'TURNOVERS', v:function(g){ return String(num(g[GL.TO])); }, n:true}, {h:'SACKS', v:function(g){ return String(num(g[GL.SACK])); }, n:true},
    {h:'TOP RUSHER (ATT-YDS-TD)', v:function(g){ return who(g, GL.RSLOT, GL.RRATT, GL.RRYD, GL.RRTD); }},
    {h:'TOP RECEIVER (CATCHES-YDS-TD)', v:function(g){ return who(g, GL.CSLOT, GL.CCAT, GL.CCYD, GL.CCTD); }}
  ], rows));
  main.appendChild(el('p', {class:'note'}, 'Difficulty level, game speed and call-your-defense are in the log but not shown here. The top-receiver slot is sometimes the QB in real data; shown as it is.'));
  main.appendChild(keyEl());
}

/* =====================================================================
   STANDARD LEAGUE SCREENS (v0.2): league, standings, team, player, schedule
   ===================================================================== */
function bar(pctv){
  var w = Math.max(0, Math.min(100, pctv));
  return el('span', {class:'bar', title:Math.round(w) + '%'}, el('i', {style:'width:' + w + '%'}));
}
function srcTag(src){
  if (src === 'hand') return el('span', {class:'tag hs', title:'hand-played by me'}, 'H');
  if (src === 'pc') return el('span', {class:'tag hs', title:'played by the PC'}, 'PC');
  if (src && src !== 'sim') return el('span', {class:'tag hs', title:'source: ' + src}, String(src));
  return null;
}
function resLine(r, tid){          /* 'W 24-17' or 'L 17-24' for team tid in result row r (scores are home first) */
  var mine = r.h === tid ? r.sc[0] : r.sc[1], opp = r.h === tid ? r.sc[1] : r.sc[0];
  return (mine > opp ? 'W ' : (mine < opp ? 'L ' : 'T ')) + mine + '-' + opp;
}
function stdPhaseText(m){
  var nG = m.sched.length, P = m.po, wp = Math.max(0, num(m.L.wk));
  if (P && P.ch != null) return 'Season complete (the champion is decided)';
  if (P && P.shaped) return 'Playoffs in progress: ' + (P.rounds[P.round] ? P.rounds[P.round].name.toLowerCase() : 'the final');
  if (P) return 'Playoffs in progress: ' + (P.round === 0 ? 'semifinals' : 'the final');
  if (!m.played) return 'Regular season not started (week 1 is next)';
  if (wp >= nG) return 'Regular season finished, playoffs not started';
  return 'Regular season: ' + Math.min(wp, nG) + ' of ' + nG + ' weeks played';
}
function myOverText(o){ return o === 'champ' ? 'CHAMPIONS' : (o === 'elim' ? 'OUT IN THE PLAYOFFS' : (o === 'missed' ? 'MISSED THE PLAYOFFS' : 'IN PROGRESS')); }
/* HQ 0.18: the rank number (#n) beside a team's name in a league with a ranking (the phone shows it on NEXT GAME, standings, schedule, playoffs, scores) */
function rankOf(m, id){ if (!m || !m.poll) return 0; var i = m.poll.r.indexOf(id); return i < 0 ? 0 : i + 1; }
function rkEl(m, id){ var n = rankOf(m, id); return n ? el('span', {class:'rk', title:'rank in the ' + rankName(m)}, '#' + n + ' ') : null; }
function rankName(m){ return m.shape && m.shape.k === 'COLLEGE' ? 'Top 25' : 'Ranking'; }
function rankPhrase(m){ return m.shape && m.shape.k === 'COLLEGE' ? 'Top 25 ranking' : 'ranking'; }
function teamLabel(m, id){ var t = teamById(m, id); return t ? [rkEl(m, t.id), t.name, t.mine ? tag('MY TEAM', 'me') : null] : 'Team ' + id; }
function teamBtn(m, id){
  var t = teamById(m, id); if (!t) return 'Team ' + id;
  return el('button', {type:'button', class:'lnk', onclick:function(){ state.selTeam = t.idx; go('team'); }}, t.name);
}

/* ---------- LEAGUE ---------- */
function vLeagueStd(main){
  var m = state.m, L = m.L, S = m.save, nG = m.sched.length, P = m.po;
  add(main, [el('h1', null, m.name), el('p', {class:'sub'}, 'Standard ' + (m.shape ? m.teamCount : 8) + '-team league' + (m.shape && m.shape.k !== 'CUSTOM' ? ' (' + m.shape.k + ')' : '') + '. Opened from ' + m.from + '.')]);
  if (m.warn) main.appendChild(el('div', {class:'msg warn', role:'alert'}, m.warn));
  if (S && m.meIdx < 0) main.appendChild(el('div', {class:'msg warn'}, 'This game save does not say which team is mine (stm is missing), so no team is marked.'));
  if (S && m.meIdx >= 0){
    var me = m.teams[m.meIdx];
    var cs = [['MY TEAM', me.name], ['MY RECORD', recStr(me.rec)]];
    if (m.played) cs.push(['MY PLACE', '#' + m.place[m.meIdx] + ' OF ' + m.teamCount]);
    if (isNum(S.credits)) cs.push(['CREDITS (CR)', String(S.credits)]);
    if (isNum(S.champs)) cs.push(['MY CHAMPIONSHIPS', String(S.champs)]);
    cs.push(['MY SEASON', myOverText(S.over)]);
    main.appendChild(cards(cs));
  }
  var rules = m.rules, pairs = [
    ['Type', 'Standard league' + (m.shape && m.shape.k && m.shape.k !== 'CUSTOM' ? ': ' + m.shape.k + ', ' + m.teamCount + ' teams' : '')], ['Teams', m.shape ? shapeText(m) : String(m.teamCount) + ', in 2 divisions'],
    ['Season', str(m.season, '-')], ['Phase', stdPhaseText(m)],
    ['Weeks played', Math.min(num(L.wk), nG) + ' of ' + nG]
  ];
  if (P && P.ch != null) pairs.push(['Champion this season', teamLabel(m, P.ch)]);
  if (P && P.ru != null && P.ch != null) pairs.push(['Runner-up this season', teamLabel(m, P.ru)]);
  pairs.push(['Injuries', m.inj ? m.inj + ' (a hurt starter shows OUT n WEEKS on the team page)' : 'OFF']);
  pairs.push(['Past seasons on record', String(m.hist.length)]);
  main.appendChild(kv(pairs));
  var tech = [['League id', str(L.id, '-')], ['Random seed (rs)', str(L.rs, '-')], ['Rules version', str(rules.version, '-')], ['League file format (fmt)', str(m.fmt, '-')]];
  if (rules.edge) tech.push(['Team edge', (isNum(rules.edge.scale) && rules.edge.scale > 0) ? 'on (scale ' + rules.edge.scale + ')' : 'off']);
  if (isNum(L.burn)) tech.push(['Hidden burn-in seasons', String(L.burn)]);
  tech.push(['Engine version', str(STD.version, '-')]);

  /* the Top 25 (a college league) */
  pollPanel(main, m);
  /* playoffs */
  if (P && P.shaped){ main.appendChild(el('h2', null, 'PLAYOFFS')); main.appendChild(pvToggle()); if (pvGet() === 'b'){ main.appendChild(bracketBoard(m)); if (!P.done) main.appendChild(el('p', {class:'note'}, 'The playoffs are not finished: the champion and runner-up are not decided yet.')); } else bracketView(main, m); }
  else if (P && pvGet() === 'b' && P.seeds && P.seeds.length >= 4){ main.appendChild(el('h2', null, 'PLAYOFFS')); main.appendChild(pvToggle()); main.appendChild(bracketBoard(m)); if (P.ch == null) main.appendChild(el('p', {class:'note'}, 'The playoffs are not finished: the champion and runner-up are not decided yet.')); }
  else if (P){
    main.appendChild(el('h2', null, 'PLAYOFFS'));
    main.appendChild(pvToggle());
    var prow = P.seeds.map(function(id, i){
      var parts = [];
      P.r0.forEach(function(r){ if (r.h === id || r.a === id) parts.push('Semifinal ' + resLine(r, id)); });
      P.r1.forEach(function(r){ if (r.h === id || r.a === id) parts.push('Final ' + resLine(r, id)); });
      return {seed:i + 1, id:id, status:P.status[id] || '', games:parts.join('   ')};
    });
    main.appendChild(table([
      {h:'SEED', v:function(r){ return String(r.seed); }, n:true}, {h:'TEAM', v:function(r){ return teamLabel(m, r.id); }},
      {h:'STATUS', v:function(r){ return r.status; }}, {h:'GAMES', v:function(r){ return r.games || 'not played yet'; }}
    ], prow, {rowClass:function(r){ var t = teamById(m, r.id); return t && t.mine ? 'me' : ''; }}));
    if (P.ch == null) main.appendChild(el('p', {class:'note'}, 'The playoffs are not finished: the champion and runner-up are not decided yet. The league record still says phase "' + str(m.phase, '-') + '" until the season ends; HQ reads the state from the playoff seeds and the playoff results.'));
  }

  /* champions */
  var rows = m.hist.map(function(h){ return {s:h.s, ch:h.ch, ru:h.ru, st:Array.isArray(h.st) ? h.st : []}; });
  if (P && P.ch != null && !rows.some(function(r){ return r.s === L.ssn; }))
    rows.push({s:L.ssn, ch:P.ch, ru:P.ru, st:m.teams.map(function(t){ return [t.rec.w, t.rec.l, t.rec.t, t.rec.pf, t.rec.pa]; }), cur:true});
  if (rows.length){
    main.appendChild(el('h2', null, 'CHAMPIONS, SEASON BY SEASON'));
    var titles = {};
    rows.forEach(function(r){
      if (r.ch != null){ (titles[r.ch] = titles[r.ch] || {t:0, f:0, last:null}).t++; titles[r.ch].last = Math.max(titles[r.ch].last == null ? -1e9 : titles[r.ch].last, r.s); }
      if (r.ru != null) (titles[r.ru] = titles[r.ru] || {t:0, f:0, last:null}).f++;
    });
    var trows = Object.keys(titles).map(function(id){ return {id:Number(id), t:titles[id].t, f:titles[id].f, last:titles[id].last}; })
      .sort(function(a, b){ return b.t - a.t || b.f - a.f || a.id - b.id; });
    main.appendChild(table([
      {h:'TEAM', v:function(r){ return teamLabel(m, r.id); }}, {h:'TITLES', v:function(r){ return String(r.t); }, n:true},
      {h:'LOST THE FINAL', v:function(r){ return String(r.f); }, n:true}, {h:'LAST TITLE', v:function(r){ return r.t ? 'Season ' + r.last : '-'; }, n:true}
    ], trows, {rowClass:function(r){ var t = teamById(m, r.id); return t && t.mine ? 'me' : ''; }}));
    function recOf(r, id){ var x = r.st[id]; return Array.isArray(x) ? x[0] + '-' + x[1] + '-' + x[2] : '-'; }
    function pfOf(r, id){ var x = r.st[id]; return Array.isArray(x) ? x[3] + '-' + x[4] : '-'; }
    main.appendChild(el('h3', null, 'EVERY SEASON (NEWEST FIRST)'));
    main.appendChild(table([
      {h:'SEASON', v:function(r){ return [String(r.s), r.cur ? tag('THIS SEASON', 'st') : null]; }, n:true},
      {h:'CHAMPION', v:function(r){ return r.ch != null ? teamLabel(m, r.ch) : '-'; }},
      {h:'RECORD', v:function(r){ return r.ch != null ? recOf(r, r.ch) : '-'; }, n:true},
      {h:'PF-PA', v:function(r){ return r.ch != null ? pfOf(r, r.ch) : '-'; }, n:true},
      {h:'RUNNER-UP', v:function(r){ return r.ru != null ? teamLabel(m, r.ru) : '-'; }},
      {h:'RECORD', v:function(r){ return r.ru != null ? recOf(r, r.ru) : '-'; }, n:true}
    ], rows.slice().sort(function(a, b){ return b.s - a.s; }), {rowClass:function(r){ var a = teamById(m, r.ch), b = teamById(m, r.ru); return (a && a.mine) || (b && b.mine) ? 'me' : ''; }}));

    /* standings of a finished season (records are kept, game scores are not) */
    var seasons = rows.map(function(r){ return r.s; }).sort(function(a, b){ return b - a; });
    if (state.histSeason == null || seasons.indexOf(state.histSeason) < 0) state.histSeason = seasons[0];
    var hs = state.histSeason, hr = rows.filter(function(r){ return r.s === hs; })[0];
    main.appendChild(el('h2', null, 'STANDINGS OF A PAST SEASON'));
    var sel = el('select', {id:'histSel', 'aria-label':'Season'}, seasons.map(function(s){ return el('option', {value:s}, 'Season ' + s); }));
    sel.value = String(hs);
    sel.addEventListener('change', function(){ state.histSeason = Number(sel.value); render(); });
    main.appendChild(el('div', {class:'row'}, sel));
    if (hr && hr.st.length === m.teams.length){
      var recs = hr.st.map(function(x){ x = Array.isArray(x) ? x : []; return {w:num(x[0]), l:num(x[1]), t:num(x[2]), pf:num(x[3]), pa:num(x[4])}; });
      var rk = stdRank(L.rs, hs, recs);
      main.appendChild(table([
        {h:'#', v:function(i){ return String(rk.order.indexOf(i) + 1); }, n:true},
        {h:'TEAM', v:function(i){ return [m.teams[i].name, m.teams[i].mine ? tag('MY TEAM', 'me') : null, hr.ch === i ? tag('CHAMPION', 'st') : (hr.ru === i ? tag('RUNNER-UP', 'rt') : null)]; }},
        {h:'W-L-T', v:function(i){ return recStr(recs[i]); }, n:true}, {h:'PCT', v:function(i){ return pctStr(recs[i]); }, n:true},
        {h:'PF', v:function(i){ return String(recs[i].pf); }, n:true}, {h:'PA', v:function(i){ return String(recs[i].pa); }, n:true},
        {h:'DIF', v:function(i){ return sgn(recs[i].pf - recs[i].pa); }, n:true}
      ], rk.order, {rowClass:function(i){ return m.teams[i].mine ? 'me' : ''; }, click:function(i){ state.selTeam = i; go('team'); }}));
      main.appendChild(el('p', {class:'note'}, 'Only records are kept for finished seasons (no game scores). Same order as the league: win percentage, points difference, then the seeded draw.'));
    } else main.appendChild(el('p', {class:'note'}, 'No records stored for that season.'));
    if (typeof brPastLeaders === 'function') brPastLeaders(main, m, hs);
  } else {
    main.appendChild(el('p', {class:'note'}, 'No finished seasons on record yet: the history of champions starts after the first offseason.'));
  }
  main.appendChild(el('p', {class:'note'}, 'Use STANDINGS, TEAM, PLAYER and SCHEDULE AND RESULTS for the details. A Standard league has real rosters for every team.'));
  techBox(main, tech, el('p', {class:'note'}, connText()));
}

/* ---------- STANDINGS ---------- */
/* HQ 0.9: a button to your own team under the STANDINGS title, when this account (or the save) has one */
function myTeamLink(main){
  var m = state.m;
  if (!m || m.meIdx == null || m.meIdx < 0 || !m.teams[m.meIdx] || m.classic) return;
  main.appendChild(el('div', {class:'row'}, el('button', {type:'button', class:'btn', id:'btnMyTeam', 'data-team':m.meIdx, onclick:function(){ state.selTeam = m.meIdx; state.selPlayer = null; go('team'); }}, 'MY TEAM: ' + m.teams[m.meIdx].name)));
}
function vStandingsStd(main){
  if (state.m.shape) return vStandingsShaped(main);
  var m = state.m, P = m.po, nPo = m.nPo;
  add(main, [el('h1', null, 'STANDINGS'), el('p', {class:'sub'}, 'All eight teams in the order the league uses. Click a team to open it.')]);
  myTeamLink(main);
  var order = m.played ? m.rank.order : m.teams.map(function(t){ return t.idx; });
  if (!m.played) main.appendChild(el('div', {class:'msg warn'}, 'No games have been played this season yet, so there is no order: teams are listed by team number.'));
  var tiedAt = {}; m.rank.order.forEach(function(ti, i){ tiedAt[ti] = m.rank.tied[i]; });
  function playoffText(t){
    if (P){ var s = P.seeds.indexOf(t.id); return s >= 0 ? ['SEED ' + (s + 1) + ' ', P.status[t.id] ? el('span', {class:'note'}, P.status[t.id]) : null] : 'did not qualify'; }
    return m.played && m.place[t.idx] <= nPo ? 'IN (TOP ' + nPo + ' NOW)' : '';
  }
  main.appendChild(el('h2', null, 'LEAGUE TABLE (PLAYOFF ORDER)'));
  main.appendChild(table([
    {h:'#', v:function(t){ return m.played ? String(m.place[t.idx]) : '-'; }, n:true},
    {h:'TEAM', v:function(t){ return [t.name, t.mine ? tag('MY TEAM', 'me') : null]; }},
    {h:'DIV', hm:true, v:function(t){ return str(m.divNames[t.div], 'Division ' + (t.div + 1)); }},
    {h:'W-L-T', v:function(t){ return recStr(shownRec(t)); }, n:true}, {h:'PCT', hm:true, v:function(t){ return pctStr(shownRec(t)); }, n:true},
    {h:'PF', hm:true, v:function(t){ return String(shownRec(t).pf); }, n:true}, {h:'PA', hm:true, v:function(t){ return String(shownRec(t).pa); }, n:true},
    {h:'DIF', hm:true, v:function(t){ return sgn(shownRec(t).pf - shownRec(t).pa); }, n:true},
    {h:'PLAYOFFS', v:playoffText},
    {h:'', v:function(t){ return (m.played && tiedAt[t.idx]) ? el('span', {class:'tag hs', title:'level on win percentage and points difference: the seeded draw decides'}, 'DRAW') : null; }}
  ], order.map(function(i){ return m.teams[i]; }), {rowClass:function(t){ return t.mine ? 'me' : ''; }, click:function(t){ state.selTeam = t.idx; go('team'); }}));

  /* by division, same order */
  var groups = {}, gorder = [];
  m.teams.forEach(function(t){
    var g = groupOf(m, t);
    if (!groups[g.key]){ groups[g.key] = {label:g.label, order:g.order, teams:[]}; gorder.push(g.key); }
    groups[g.key].teams.push(t);
  });
  gorder.sort(function(a, b){ return groups[a].order - groups[b].order; });
  if (gorder.length > 1) gorder.forEach(function(k){
    var g = groups[k];
    g.teams.sort(function(a, b){ return m.played ? m.place[a.idx] - m.place[b.idx] : a.idx - b.idx; });
    main.appendChild(el('h2', null, g.label + ' DIVISION'));
    main.appendChild(table([
      {h:'#', v:function(t, i){ return m.played ? String(i + 1) : '-'; }, n:true},
      {h:'TEAM', v:function(t){ return [t.name, t.mine ? tag('MY TEAM', 'me') : null]; }},
      {h:'W-L-T', v:function(t){ return recStr(shownRec(t)); }, n:true}, {h:'PCT', hm:true, v:function(t){ return pctStr(shownRec(t)); }, n:true},
      {h:'PF', hm:true, v:function(t){ return String(shownRec(t).pf); }, n:true}, {h:'PA', hm:true, v:function(t){ return String(shownRec(t).pa); }, n:true},
      {h:'DIF', hm:true, v:function(t){ return sgn(shownRec(t).pf - shownRec(t).pa); }, n:true},
      {h:'LEAGUE #', v:function(t){ return m.played ? String(m.place[t.idx]) : '-'; }, n:true}
    ], g.teams, {rowClass:function(t){ return t.mine ? 'me' : ''; }, click:function(t){ state.selTeam = t.idx; go('team'); }}));
  });
  var pn = poRecNote(m); if (pn) main.appendChild(pn);
  main.appendChild(el('p', {class:'note'}, 'Order (the league\'s own): win share (a tie counts half), then points difference, then a seeded draw worked out from the league seed' + (isNum(m.L.rs) ? '' : ' (this file has no rs, so equal teams are shown in team order)') + '. DRAW marks a team level with its neighbour on both, so the draw decided. The top ' + nPo + ' make the playoffs: 1 plays 4 and 2 plays 3, then the final at the better seed. Division tables use the same order; divisions do not change who qualifies.'));
  if (m.divAssumed) main.appendChild(el('p', {class:'note'}, 'The file stores only division numbers (0 and 1); EAST and WEST are the game\'s names for them.'));
  main.appendChild(keyEl());
}

/* ---------- HQ 0.8: standings and playoffs of a shaped league (NFL 32, COLLEGE 60, custom) ---------- */
function shapeText(m){
  var S = m.shape, nc = S.nc || 1;
  return m.teamCount + ' teams, ' + (nc > 1 ? nc + ' conferences' : 'one league') + (S.dv ? ' of ' + S.dv + ' divisions' : '') + ', ' + S.games + ' games each, ' + S.po + ' make the playoffs' + (S.noTie ? ', no ties' : '')
    + (S.pr ? ', playoffs by rank' : '') + (S.cp ? ', conference playoffs (best ' + S.cp + ' of each conference)' : '');
}
function confLabel(m, c){ return str(m.confNames[c], (m.shape && m.shape.nc > 1) ? 'Conference ' + (c + 1) : 'League'); }
function divLabel(m, d){ return str(m.divNames[d], 'Division ' + String.fromCharCode(65 + (d % 26))); }
function formatText(m){
  var S = m.shape, per = S.po / S.br, byes = S.by || 0;
  var t = S.po + ' teams make the playoffs' + (S.br === 2 ? ': ' + per + ' from each conference, then the two conference winners meet in the final.' : ' in one bracket' + (S.cp ? ' (after the conference brackets).' : '.'));
  if (S.cp) t += ' First, the best ' + S.cp + ' teams of each conference (by conference record) play a conference bracket; the conference champions come out of it.';
  if (S.pr) t += ' The national field is the top ' + S.po + ' of the ' + rankPhrase(m) + ', in rank order, not by record.';
  else if (S.dv) t += ' A conference sends its ' + S.dv + ' division winners first (best record first), then the best of the rest as wild cards.';
  else if (S.nc > 1) t += ' The ' + S.nc + ' conference champions (best record inside the conference) go in first, the rest are the best other records.';
  else t += ' The best records go in.';
  if (byes) t += (byes === 1 ? ' The top seed' : ' The top ' + byes + ' seeds') + (S.br === 2 ? ' of each conference' : '') + (byes === 1 ? ' skips' : ' skip') + ' the first round (BYE).';
  t += ' Home advantage goes to the better seed' + (S.hr < log2i(pow2up(per)) + (S.br === 2 ? 1 : 0) ? ' until the late rounds, which are played at a neutral park.' : '.');
  return t;
}
/* HQ 0.12: the PLAYOFFS column says the seed and how: "1 DIV" (division winner), "5 WC" (wild card); with no divisions "1 CONF" (conference champion) or "5 AT LARGE". The order is STD's own seeding. */
function seedHow(m, n){
  var S = m.shape, nc = S.nc || 1, per = nc / (S.br || 1), lead = S.dv ? S.dv : (nc > 1 ? per : 0);
  if (S.pr) return 'RANK';                       /* HQ 0.17: playoffs by rank: the seed is the place in the Top 25 */
  if (!lead) return '';
  return n <= lead ? (S.dv ? 'DIV' : 'CONF') : (S.dv ? 'WC' : 'AT LARGE');
}
function winShare(r){ return pct(r); }
function seedText(m, t){
  var P = m.po, S = m.shape;
  if (P){
    var n = seedOf(P, t.id);
    if (n) return [n + ' ' + seedHow(m, n) + ' ', (P.brackets.length > 1 ? el('span', {class:'note'}, confLabel(m, P.bracketOf[t.id]) + ' ') : null), P.byes[t.id] ? tag('BYE', 'st') : null, P.status[t.id] ? el('span', {class:'note'}, ' ' + P.status[t.id]) : null];
    var cn = P.cseedNo && P.cseedNo[t.id];     /* HQ 0.17: in a conference bracket (not in the national field) */
    if (cn) return ['CONF SEED ' + cn + ' ', P.cbyes[t.id] ? tag('BYE', 'st') : null, P.status[t.id] ? el('span', {class:'note'}, ' ' + P.status[t.id]) : null];
    if (P.rc && !P.fieldSet) return '';       /* the national field is not set yet: a team outside the conference brackets may still be in it */
    return P.opened || P.done ? 'did not qualify' : '';
  }
  var pr = m.projSeed && m.projSeed[t.id];
  if (pr) return pr.conf ? 'CONF SEED ' + pr.n + ' (NOW)' : pr.n + ' ' + seedHow(m, pr.n) + (m.shape.pr ? ' (NOW)' : '');
  if (m.projSeed && m.played && !S.pr && !S.cp){
    /* out, but level with a team that is in (same win share and points difference, same bracket): the tiebreak decided */
    var per = (S.nc || 1) / (S.br || 1), bi = Math.floor(t.conf / per), lvl = false;
    m.teams.forEach(function(o){ var q = m.projSeed[o.id]; if (q && q.bi === bi && winShare(o.rec) === winShare(t.rec) && o.rec.pf - o.rec.pa === t.rec.pf - t.rec.pa) lvl = true; });
    if (lvl) return 'OUT, TIEBREAK';
  }
  return '';
}
/* ---------- HQ 0.18: the BRACKET view (rounds as columns, byes, scores, the winner in bold), look-only; the same model as the tables ---------- */
var PV_KEY = 'pixelPigskinHQ.pv';
function pvGet(){ try { if (state.pv == null) state.pv = (window.localStorage && localStorage.getItem(PV_KEY) === 'b') ? 'b' : 't'; } catch (e){ state.pv = 't'; } return state.pv === 'b' ? 'b' : 't'; }
function pvSet(v){ state.pv = v === 'b' ? 'b' : 't'; try { if (window.localStorage) localStorage.setItem(PV_KEY, state.pv); } catch (e){} }
/* the groups of the board: [{title, hot, cols:[{name, boxes:[{kind:'game'|'bye'|'tbd', h, a, r, sd, id, seed}]}]}] */
function bracketGroups(m){
  var P = m.po, S = m.shape, groups = [];
  if (!P) return groups;
  function mine(ids){ return ids.some(function(id){ var t = teamById(m, id); return t && t.mine; }); }
  function grp(sd, round0, title, rname, gamesOf){
    var n = sd.length; if (n < 2) return;
    var Pn = pow2up(n), by = Pn - n, nr = log2i(Pn), cols = [], t = n;
    for (var k = 0; k < nr; k++){
      var r = round0 + k, cnt = k === 0 ? (n - by) / 2 : t / 2; t = k === 0 ? cnt + by : cnt;
      var gs = gamesOf(r).filter(function(g){ return sd.indexOf(g.h) >= 0 && sd.indexOf(g.a) >= 0; }), boxes = [];
      if (k === 0) sd.slice(0, by).forEach(function(id, i){ boxes.push({kind:'bye', id:id, seed:i + 1}); });
      gs.forEach(function(g){ boxes.push({kind:'game', h:g.h, a:g.a, r:g.r || null, sd:sd}); });
      for (var i = gs.length; i < cnt; i++) boxes.push({kind:'tbd'});
      cols.push({name:rname(r), boxes:boxes});
    }
    groups.push({title:title, hot:mine(sd), cols:cols});
  }
  if (P.shaped){
    var rc = P.rc || 0, nbr = log2i(pow2up((S.po || 2) / (S.br || 1)));
    var gamesOf = function(r){ var rd = P.rounds[r]; return rd && !rd.tbd ? rd.pairs : []; };
    var rname = function(r){ return P.rounds[r] ? P.rounds[r].name : 'ROUND ' + (r + 1); };
    (P.cs || []).forEach(function(sd, c){ grp(sd, 0, confLabel(m, c) + ' CONFERENCE PLAYOFF', rname, gamesOf); });
    (P.brackets || []).forEach(function(sd, c){
      var many = P.brackets.length > 1;
      grp(sd, rc, rc ? 'NATIONAL PLAYOFF' + (many ? ': ' + confLabel(m, c) : '') : (many ? confLabel(m, c) + ' PLAYOFF' : S.po + ' TEAM PLAYOFF'), rname, gamesOf);
    });
    var endR = rc + nbr;
    if (P.total > endR){
      var cols = [];
      for (var r = endR; r < P.total; r++){
        var gs = gamesOf(r), bx = gs.map(function(g){ return {kind:'game', h:g.h, a:g.a, r:g.r || null, sd:null}; });
        if (!gs.length) bx.push({kind:'tbd'});
        cols.push({name:rname(r), boxes:bx});
      }
      groups.push({title:'CHAMPIONSHIP', hot:false, cols:cols});
    }
  } else if (P.seeds && P.seeds.length >= 4){
    var mk = function(round){ return poPairs(m, round).map(function(g){ return {kind:'game', h:g.h, a:g.a, r:g.r || null, sd:P.seeds}; }); };
    var c0 = mk(0), c1 = mk(1);
    if (!c1.length) c1.push({kind:'tbd'});
    groups.push({title:'PLAYOFF', hot:mine(P.seeds), cols:[{name:PO_NAMES[0], boxes:c0}, {name:PO_NAMES[1], boxes:c1}]});
  }
  return groups;
}
function bracketBoard(m){
  var wrap = el('div', {class:'bkboard'}), gps = bracketGroups(m), P = m.po;
  function line(id, seedTxt, sc, win){
    var t = teamById(m, id), rk = rankOf(m, id);
    return el('div', {class:'bkt' + (win ? ' w' : '') + ((t && t.mine) ? ' me' : '')}, [
      el('span', {class:'bks'}, seedTxt), el('span', {class:'bkn'}, [rk ? '#' + rk + ' ' : '', t ? t.name : 'Team ' + id]), el('span', {class:'bksc'}, sc == null ? '' : String(sc))]);
  }
  gps.forEach(function(g){
    var sec = el('section', {class:'bksec' + (g.hot ? ' hot' : '')}, [el('h3', null, g.title)]), row = el('div', {class:'bkw'});
    g.cols.forEach(function(c){
      var col = el('div', {class:'bkc'}, [el('div', {class:'bkh'}, c.name)]);
      c.boxes.forEach(function(b){
        if (b.kind === 'tbd') col.appendChild(el('div', {class:'bkg tbd'}, el('div', {class:'bkt'}, el('span', {class:'bkn'}, 'TO BE DECIDED'))));
        else if (b.kind === 'bye') col.appendChild(el('div', {class:'bkg bye'}, line(b.id, String(b.seed), 'BYE', false)));
        else {
          var pl = !!b.r, hs = pl ? b.r.sc[0] : null, as = pl ? b.r.sc[1] : null;
          col.appendChild(el('div', {class:'bkg'}, [line(b.h, b.sd ? String(b.sd.indexOf(b.h) + 1) : '', hs, pl && hs > as), line(b.a, b.sd ? String(b.sd.indexOf(b.a) + 1) : '', as, pl && as > hs)]));
        }
      });
      row.appendChild(col);
    });
    sec.appendChild(row); wrap.appendChild(sec);
  });
  if (P && P.rc && !P.fieldSet) wrap.appendChild(el('p', {class:'note'}, 'The national field is set when the conference rounds are over.'));
  if (!gps.length) wrap.appendChild(el('p', {class:'note'}, 'No bracket yet.'));
  return wrap;
}
function pvToggle(){
  var v = pvGet();
  function b(k, t){ return el('button', {type:'button', class:'btn', 'data-pv':k, 'aria-pressed':v === k ? 'true' : 'false', onclick:function(){ pvSet(k); render(); }}, t); }
  return el('div', {class:'row', id:'pvTabs'}, [b('t', 'TABLE'), b('b', 'BRACKET')]);
}
/* the playoff rounds of a shaped league as the phone shows them: round by round, with the byes and the seeds */
function bracketView(main, m){
  var P = m.po;
  if (!P.opened && !P.done) main.appendChild(el('p', {class:'note'}, 'The regular season is over. These are the first games the final standings give; the playoffs open when the next week is played.'));
  var byeNames = Object.keys(P.byes).map(function(id){ var t = teamById(m, Number(id)); return t ? t.name : id; });
  if (byeNames.length) main.appendChild(el('p', {class:'note'}, [tag('BYE', 'st'), ' ' + byeNames.join(', ') + ' skip the first round' + (P.rc ? ' of the national playoffs' : '') + '.']));
  var cByeNames = Object.keys(P.cbyes || {}).map(function(id){ var t = teamById(m, Number(id)); return t ? t.name : id; });
  if (cByeNames.length) main.appendChild(el('p', {class:'note'}, [tag('BYE', 'st'), ' ' + cByeNames.join(', ') + ' skip the first conference round.']));
  if (P.rc && P.cc && P.cc.length) main.appendChild(el('p', {class:'note'}, 'Conference champions: ' + P.cc.map(function(id, ci){ return confLabel(m, ci) + ' ' + teamName(m, id); }).join(', ') + '.'));
  if (P.rc && !P.fieldSet) main.appendChild(el('p', {class:'note'}, 'The national field is set when the conference rounds are over' + (m.shape.pr ? ' (the ' + rankPhrase(m) + ' then).' : ' (the conference champions first, then the best of the rest).')));
  P.rounds.forEach(function(rd){
    main.appendChild(el('h3', null, rd.name + (rd.tbd ? '' : (rd.hfa ? '  (better seed at home)' : '  (neutral park)'))));
    if (rd.tbd){ main.appendChild(el('p', {class:'note'}, 'Decided by the games before it.')); return; }
    main.appendChild(table([
      {h:'HOME', v:function(g){ return ['(' + (roundSeed(P, rd, g.h) || '-') + ') ', teamLabel(m, g.h)]; }},
      {h:'AWAY', v:function(g){ return ['(' + (roundSeed(P, rd, g.a) || '-') + ') ', teamLabel(m, g.a)]; }},
      {h:'SCORE', v:function(g){ return g.r ? g.r.sc[0] + ' - ' + g.r.sc[1] : 'not played yet'; }, n:true},
      {h:'WINNER', v:function(g){ return g.r ? teamName(m, g.r.sc[0] > g.r.sc[1] ? g.r.h : g.r.a) : ''; }}
    ], rd.pairs, {rowClass:function(g){ var a = teamById(m, g.h), b = teamById(m, g.a); return (a && a.mine) || (b && b.mine) ? 'me' : ''; }}));
  });
  (P.cs || []).forEach(function(br, bi){
    main.appendChild(el('h3', null, confLabel(m, bi) + ': CONFERENCE BRACKET'));
    main.appendChild(table([
      {h:'SEED', v:function(id, i){ return String(i + 1); }, n:true}, {h:'TEAM', v:function(id){ return teamLabel(m, id); }},
      {h:'', v:function(id){ return P.cbyes[id] ? tag('BYE', 'st') : null; }}, {h:'STATUS', v:function(id){ return P.status[id] || ''; }}
    ], br, {rowClass:function(id){ var t = teamById(m, id); return t && t.mine ? 'me' : ''; }}));
  });
  P.brackets.forEach(function(br, bi){
    main.appendChild(el('h3', null, (P.brackets.length > 1 ? confLabel(m, bi) + ': ' : '') + (P.rc ? 'NATIONAL FIELD' : 'THE FIELD')));
    main.appendChild(table([
      {h:'SEED', v:function(id, i){ return String(i + 1); }, n:true}, {h:'TEAM', v:function(id){ return teamLabel(m, id); }},
      {h:'', v:function(id){ return P.byes[id] ? tag('BYE', 'st') : null; }}, {h:'STATUS', v:function(id){ return P.status[id] || ''; }}
    ], br, {rowClass:function(id){ var t = teamById(m, id); return t && t.mine ? 'me' : ''; }}));
  });
  if (!P.done) main.appendChild(el('p', {class:'note'}, 'The playoffs are not finished: the champion and runner-up are not decided yet.'));
}
function vStandingsShaped(main){
  var m = state.m, S = m.shape, P = m.po, g = m.stg, nc = S.nc || 1;
  add(main, [el('h1', null, 'STANDINGS'), el('p', {class:'sub'}, 'All ' + m.teamCount + ' teams in the order the league uses. ' + (nc > 1 ? 'Pick a conference. ' : '') + 'Click a team to open it.')]);
  myTeamLink(main);
  if (!m.played) main.appendChild(el('div', {class:'msg warn'}, 'No games have been played this season yet, so there is no order: teams are listed by team number.'));
  if (!P && m.played){ try { var f = {}, ps = {};
    if (S.pr){ var pk = pollOf(m); (pk ? pk.r : []).slice(0, S.po).forEach(function(id, k){ f[id] = true; ps[id] = {n:k + 1, bi:0}; }); }       /* HQ 0.17: playoffs by rank: the Top 25 */
    else if (S.cp){ if (!S.dv) (g.conf || []).forEach(function(ids, ci){ ids.slice(0, S.cp).forEach(function(id, k){ f[id] = true; ps[id] = {n:k + 1, bi:ci, conf:true}; }); }); }   /* conference playoffs: the best of each conference now */
    else STD.seedBrackets(m.L, 0).forEach(function(b, bi){ b.forEach(function(id, k){ f[id] = true; ps[id] = {n:k + 1, bi:bi}; }); });
    m.projIds = f; m.projSeed = ps; } catch (e){ m.projIds = null; m.projSeed = null; } }
  var tiedAt = {}; m.rank.order.forEach(function(ti, i){ tiedAt[ti] = m.rank.tied[i]; });
  var cw = confRecs(m);
  var sel = state.selConf;
  if (sel !== 'all' && !(isNum(sel) && sel >= 0 && sel < nc)) sel = (m.meIdx >= 0 && nc > 1) ? m.teams[m.meIdx].conf : (nc > 1 ? 0 : 'all');
  state.selConf = sel;
  if (nc > 1){
    var row = el('div', {class:'row', id:'confTabs', role:'tablist'});
    for (var c = 0; c < nc; c++) (function(c){ row.appendChild(el('button', {type:'button', role:'tab', class:'btn', 'data-conf':c, 'aria-selected':sel === c ? 'true' : 'false',
      onclick:function(){ state.selConf = c; render(); }}, confLabel(m, c))); })(c);
    row.appendChild(el('button', {type:'button', role:'tab', class:'btn', 'data-conf':'all', 'aria-selected':sel === 'all' ? 'true' : 'false',
      onclick:function(){ state.selConf = 'all'; render(); }}, 'ALL TEAMS'));
    main.appendChild(row);
  }
  function cols(rank, withConf){
    var c = [{h:'#', w:'44px', v:function(t, i){ return m.played ? String(rank === 'overall' ? m.place[t.idx] : i + 1) : '-'; }, n:true},
      {h:'TEAM', w:'210px', v:function(t){ return [rkEl(m, t.id), t.name, t.mine ? tag('MY TEAM', 'me') : null]; }}];
    if (rank === 'overall') c.push({h:nc > 1 ? 'CONF' : '', w:'150px', hm:true, v:function(t){ return nc > 1 ? confLabel(m, t.conf) + (S.dv ? ' ' + divLabel(m, t.div) : '') : ''; }});
    c.push({h:'W-L-T', w:'84px', v:function(t){ return recStr(shownRec(t)); }, n:true}, {h:'PCT', w:'64px', hm:true, v:function(t){ return pctStr(shownRec(t)); }, n:true});
    if (withConf) c.push({h:'CONF', w:'70px', hm:true, v:function(t){ var x = cw[t.idx]; return x.w + '-' + x.l + (x.t ? '-' + x.t : ''); }, n:true});
    c.push({h:'PF', w:'56px', hm:true, v:function(t){ return String(shownRec(t).pf); }, n:true}, {h:'PA', w:'56px', hm:true, v:function(t){ return String(shownRec(t).pa); }, n:true},
      {h:'DIF', w:'64px', hm:true, v:function(t){ return sgn(shownRec(t).pf - shownRec(t).pa); }, n:true}, {h:'PLAYOFFS', w:'200px', v:function(t){ return seedText(m, t); }});
    if (rank === 'overall') c.push({h:'', w:'70px', hm:true, v:function(t){ return (m.played && tiedAt[t.idx]) ? el('span', {class:'tag hs', title:'level on win percentage and points difference: the seeded draw decides'}, 'DRAW') : null; }});
    return c;
  }
  var opt = {fixed:true, rowClass:function(t){ return t.mine ? 'me' : ''; }, click:function(t){ state.selTeam = t.idx; go('team'); }};
  function teamsOf(ids){ return ids.map(function(i){ return m.teams[i]; }); }
  if (sel === 'all'){
    main.appendChild(el('h2', null, 'ALL TEAMS (LEAGUE ORDER)'));
    main.appendChild(table(cols('overall', false), teamsOf(g.overall), opt));
  } else {
    main.appendChild(el('h2', null, confLabel(m, sel).toUpperCase()));
    if (S.dv){
      (g.div[sel] || []).forEach(function(ids, d){
        main.appendChild(el('h3', null, divLabel(m, d).toUpperCase() + ' DIVISION'));
        main.appendChild(table(cols('group', false), teamsOf(ids), opt));
      });
    } else {
      main.appendChild(table(cols('group', nc > 1), teamsOf(g.conf[sel] || []), opt));
    }
  }
  main.appendChild(el('p', {class:'note'}, 'Order (the league\'s own): win share (a tie counts half), then points difference, then a seeded draw worked out from the league seed' + (isNum(m.L.rs) ? '' : ' (this file has no rs, so equal teams are shown in team order)') + '. ' + (!S.dv && nc > 1 ? 'Inside a conference (no divisions) the conference record comes first (CONF column). ' : '') + 'DRAW marks a team level with its neighbour on both, so the draw decided.'));
  var pn2 = poRecNote(m); if (pn2) main.appendChild(pn2);
  main.appendChild(el('p', {class:'note'}, formatText(m)));
  main.appendChild(keyEl());
}


function ratingTextStd(p){
  var keys = Object.keys(p.rt).sort(function(a, b){ var x = RT_ORDER.indexOf(a), y = RT_ORDER.indexOf(b); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); });
  return keys.map(function(k){ return k.toUpperCase() + ' ' + rd(p.rt[k]); }).join('   ') || '-';
}
function outText(p){ return 'OUT ' + p.ou + (p.ou === 1 ? ' WEEK' : ' WEEKS'); }
function progressOf(p){ return (isNum(p.avg) && isNum(p.pot) && p.pot > 0) ? 100 * p.avg / p.pot : null; }
/* ---------- SCHEDULE AND RESULTS ---------- */
var PO_NAMES = ['SEMIFINALS', 'PIGSKIN BOWL'];       /* the game's own round names (the 8-team league) */
function poName(m, r){ return m.shape ? roundTitle(m, r) : (PO_NAMES[r] || ('Round ' + (r + 1))); }
/* ---------- start ---------- */
document.addEventListener('dragover', function(e){ e.preventDefault(); });
document.addEventListener('drop', function(e){
  e.preventDefault();
  var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (f) openFile(f);
});
/*@@START@@*/
