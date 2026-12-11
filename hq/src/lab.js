/* =====================================================================
   PIXEL PIGSKIN LIBRARY, EXPERIMENTAL (HQ side, look only). A stand-alone page, no sign-in, no cloud, nothing stored in this browser.
   Edits a copy of the game's standard offense library as FULL PLAYS: where every receiver stands (drag them, or type X and Y), formation presets,
   and run plays (the RB carries the ball to a hole you can drag). The game cannot load any of this yet: the saved file is for trying ideas
   and for the Build chat. Route code (route tree, routePath, the 35-play library) is copied from HQ's PLAYBOOK block at build time.
   ===================================================================== */
var LAB_VERSION = '0.1';

/* ---------- small helpers (text nodes only) ---------- */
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
function el(tagName, attrs, kids){
  var n = document.createElement(tagName);
  if (attrs) Object.keys(attrs).forEach(function(k){
    var v = attrs[k];
    if (v == null || v === false) return;
    if (k === 'class') n.className = v;
    else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  });
  return add(n, kids);
}
function tag(text, cls){ return el('span', {class:'tag ' + (cls || '')}, text); }
function isNum(x){ return typeof x === 'number' && isFinite(x); }
function isObj(x){ return x && typeof x === 'object' && !Array.isArray(x); }
function str(x, d){ return (typeof x === 'string' && x) ? x : (isNum(x) ? String(x) : (d || '')); }
function download(name, text, type){
  try { var u = URL.createObjectURL(new Blob([text], {type:type})), a = el('a', {href:u, download:name}); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 1000); } catch (e){}
}

/* ---------- the route tree, route drawing and the game's standard library (NFLC): copied from HQ's PLAYBOOK code ---------- */
@@PB@@

/* ===================== the experimental editor ===================== */
var LAB_W = 560, LAB_H = 400, LAB_MAXP = 80, LAB_NAME = 14;
function lclamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
function snap(v){ return Math.round(v * 2) / 2; }
var QB = {x:-5, y:20};
/* formation presets: WR 1, WR 2, WR 3, RB, TE as [x, y] (x = yards behind the line, negative; y across the 40-yard field; the offense drives to the right) */
var FORMS = [
  {k:'STANDARD (THE GAME\'S)', pos:PB.BASE},
  {k:'TRIPS RIGHT', pos:[[-1, 5], [-1, 37], [-2, 33], [-5, 15.5], [-1, 29]]},
  {k:'BUNCH RIGHT', pos:[[-1, 5], [-1, 33.5], [-2.5, 31.5], [-5, 15.5], [-1, 29.5]]},
  {k:'2 BY 2', pos:[[-1, 3], [-1, 37], [-2, 32], [-5, 15.5], [-2, 8]]},
  {k:'EMPTY (NO BACK)', pos:[[-1, 3], [-1, 37], [-2, 31], [-2.5, 8], [-1, 12]]},
  {k:'I FORM', pos:[[-1, 5], [-1, 35], [-1, 28], [-7.5, 20], [-1, 11]]},
  {k:'2 TIGHT ENDS', pos:[[-1, 5], [-1, 36], [-1, 28.5], [-5, 15.5], [-1, 11]]},
  {k:'WIDE LEFT, SLOT RIGHT', pos:[[-1, 3], [-1, 37], [-2, 7], [-5, 24.5], [-1, 28.5]]}
];
/* run plays: the RB takes the ball and goes to a hole. hole.x = yards past the line of scrimmage, hole.y = across the field */
var RUNS = [
  {k:'DIVE', l:'DIVE (UP THE MIDDLE)', hole:{x:3, y:20}},
  {k:'OFF TACKLE LEFT', l:'OFF TACKLE LEFT', hole:{x:3, y:13}},
  {k:'OFF TACKLE RIGHT', l:'OFF TACKLE RIGHT', hole:{x:3, y:27}},
  {k:'SWEEP LEFT', l:'SWEEP LEFT', hole:{x:2, y:6}},
  {k:'SWEEP RIGHT', l:'SWEEP RIGHT', hole:{x:2, y:34}},
  {k:'DRAW', l:'DRAW (DELAYED)', hole:{x:4, y:20}}
];
var RUNK = {}; RUNS.forEach(function(r){ RUNK[r.k] = r; });
var LAB = null;
function labInit(){ if (LAB) return; LAB = {plays:JSON.parse(JSON.stringify(PB.lib)), orig:JSON.stringify(PB.lib), sel:0, hist:[], note:null, drag:null}; }
function labSnap(){ LAB.hist.push(JSON.stringify(LAB.plays)); if (LAB.hist.length > 40) LAB.hist.shift(); }
function labUndo(){ if (!LAB.hist.length) return; LAB.plays = JSON.parse(LAB.hist.pop()); if (LAB.sel >= LAB.plays.length) LAB.sel = Math.max(0, LAB.plays.length - 1); LAB.note = null; render(); }
function labClean(n){ return String(n || '').toUpperCase().replace(/[^A-Z0-9 &-]/g, '').replace(/\s+/g, ' ').trim().slice(0, LAB_NAME); }
function legalWhy(p, i, x, y){
  if (x > -1 || x < -9) return 'ONLY 1 TO 9 YARDS BEHIND THE LINE.';
  if (y < 2 || y > 38) return 'STAY BETWEEN 2 AND 38 ACROSS THE FIELD.';
  if (y >= 14 && y <= 26 && x > -2.5) return 'INSIDE THE LINE: AT LEAST 2.5 YARDS BEHIND IT.';
  if (Math.hypot(x - QB.x, y - QB.y) < 1.5) return 'ON TOP OF THE QB.';
  for (var j = 0; j < p.length; j++) if (j !== i && Math.hypot(x - p[j].x, y - p[j].y) < 1.5) return 'TOO CLOSE TO ' + PB.PL[j] + '.';
  return null;
}
function playWhy(q){
  for (var i = 0; i < 5; i++){ var w = legalWhy(q.p, i, q.p[i].x, q.p[i].y); if (w) return PB.PL[i] + ': ' + w; }
  if (q.run){ var h = q.run.hole; if (!(h.x >= 0 && h.x <= 12 && h.y >= 2 && h.y <= 38)) return 'THE HOLE IS OUT OF RANGE.'; }
  return null;
}
function labKind(q){ return q.run ? 'RUN' : PB.kind(q); }
function labDiff(){
  var o = JSON.parse(LAB.orig), om = {}, cm = {}, added = [], removed = [], changed = [];
  o.forEach(function(q){ om[q.name] = JSON.stringify(q); });
  LAB.plays.forEach(function(q){ cm[q.name] = JSON.stringify(q); if (!(q.name in om)) added.push(q.name); else if (om[q.name] !== cm[q.name]) changed.push(q.name); });
  o.forEach(function(q){ if (!(q.name in cm)) removed.push(q.name); });
  var common = LAB.plays.map(function(q){ return q.name; }).filter(function(n){ return n in om; }), oc = o.map(function(q){ return q.name; }).filter(function(n){ return n in cm; });
  return {added:added, removed:removed, changed:changed, reordered:common.join('|') !== oc.join('|')};
}
function labProblems(){
  var out = [], seen = {};
  if (!LAB.plays.length) out.push('The library has no plays.');
  if (LAB.plays.length > LAB_MAXP) out.push('More than ' + LAB_MAXP + ' plays.');
  LAB.plays.forEach(function(q, i){
    if (!q.name) out.push('Play ' + (i + 1) + ' has no name.');
    if (q.name in seen) out.push('Two plays are named ' + q.name + '.');
    seen[q.name] = 1;
    var w = playWhy(q); if (w) out.push((q.name || 'Play ' + (i + 1)) + ': ' + w);
  });
  return out;
}
function labSummaryText(d){
  var bits = []; if (d.added.length) bits.push('ADDED: ' + d.added.join(', ')); if (d.removed.length) bits.push('REMOVED: ' + d.removed.join(', ')); if (d.changed.length) bits.push('CHANGED: ' + d.changed.join(', ')); if (d.reordered) bits.push('ORDER CHANGED');
  return bits.length ? bits.join('. ') : 'No change from the game\'s library.';
}
function labSpec(s){ return '{x:' + s.x + ',y:' + s.y + ",t:'" + s.t + "',d:" + s.d + ',f:' + (s.f ? 1 : 0) + '}'; }
function labPlayCode(q){ return " {name:'" + q.name + "',p:[" + q.p.map(labSpec).join(',') + ']' + (q.run ? ",run:{k:'" + q.run.k + "',hole:{x:" + q.run.hole.x + ',y:' + q.run.hole.y + '}}' : '') + '}'; }
function labCode(plays){ return 'const NFLC=[\n' + plays.map(labPlayCode).join(',\n') + '\n];\n'; }
function labFile(){
  var d = labDiff();
  return '/* Pixel Pigskin standard play library, EXPERIMENTAL format, saved from pigskin-library-experimental.html on ' + new Date().toISOString().slice(0, 10) + '. ' + LAB.plays.length + ' plays.\n   ' + labSummaryText(d).replace(/\*\//g, '') + '\n   Every play is a FULL play: x = yards behind the line (negative), y = across the 40-yard field, t = route type, d = depth, f = flip (0 or 1). A play with run:{k,hole} is a RUN play:\n   the RB carries the ball to hole (hole.x = yards past the line of scrimmage, hole.y = across); the other four do what their routes say (block = stay and block).\n   The game cannot load this yet: it needs the Build chat (see claude/pixel-pigskin-prompt-library-full-plays.md). */\n' + labCode(LAB.plays);
}
function labCleanPlay(o){
  if (!isObj(o) || !Array.isArray(o.p) || o.p.length !== 5) return null;
  var name = labClean(o.name); if (!name) return null;
  var p = o.p.map(function(s, i){
    s = isObj(s) ? s : {}; var t = PB.RTD[s.t] ? s.t : 'flat';
    return {x:isNum(s.x) ? lclamp(Math.round(s.x * 2) / 2, -9, -1) : PB.BASE[i][0], y:isNum(s.y) ? lclamp(Math.round(s.y * 2) / 2, 2, 38) : PB.BASE[i][1], t:t, d:t === 'block' ? 0 : lclamp(Math.round(isNum(s.d) ? s.d : PB.RTD[t].d), 3, 30), f:s.f ? 1 : 0};
  });
  var q = {name:name, p:p};
  if (isObj(o.run) && isObj(o.run.hole) && isNum(o.run.hole.x) && isNum(o.run.hole.y)) q.run = {k:str(o.run.k, 'DIVE').slice(0, 30), hole:{x:lclamp(snap(o.run.hole.x), 0, 12), y:lclamp(snap(o.run.hole.y), 2, 38)}};
  return q;
}
function labDraftOpen(text){
  var o; try { o = JSON.parse(text); } catch (e){ return 'That file is not a draft saved from this page or from the LIBRARY page.'; }
  var arr = Array.isArray(o) ? o : (o && o.plays); if (!Array.isArray(arr)) return 'No plays in that file.';
  var seen = {}, list = [];
  arr.forEach(function(x){ var q = labCleanPlay(x); if (q && !(q.name in seen)){ seen[q.name] = 1; list.push(q); } });
  if (!list.length) return 'No play in that file could be read.';
  labSnap(); LAB.plays = list.slice(0, LAB_MAXP); LAB.sel = 0; return null;
}
function labMutate(fn){ labSnap(); fn(LAB.plays[LAB.sel]); LAB.note = null; render(); }
function applyForm(q, f){ f.pos.forEach(function(xy, i){ q.p[i].x = xy[0]; q.p[i].y = xy[1]; }); }
function mirrorPlay(q){ q.p.forEach(function(s){ s.y = 40 - s.y; }); if (q.run) q.run.hole.y = 40 - q.run.hole.y; }

/* ---------- the field ---------- */
function sv(t, attrs, kids){
  var n = document.createElementNS('http://www.w3.org/2000/svg', t);
  if (attrs) Object.keys(attrs).forEach(function(k){ n.setAttribute(k, attrs[k]); });
  if (kids) kids.forEach(function(c){ n.appendChild(c); });
  return n;
}
function labDiagram(play){
  var W = LAB_W, H = LAB_H, X = function(v){ return (v + 9.5) * W / 33; }, Y = function(v){ return v * H / 40; }, k = 2.2;
  var svg = sv('svg', {viewBox:'0 0 ' + W + ' ' + H, width:W, height:H, class:'pbdia', role:'img', 'aria-label':play.name});
  svg.appendChild(sv('rect', {x:0, y:0, width:W, height:H, fill:'#2e7d32'}));
  for (var j = 1; j < 7; j += 2) svg.appendChild(sv('rect', {x:X(-9.5 + j * 5), y:0, width:5 * W / 33, height:H, fill:'#2a7030'}));
  svg.appendChild(sv('rect', {x:X(0) - k / 2 - .5, y:0, width:k + 1, height:H, fill:'#4aa3ff'}));
  [14, 17, 20, 23, 26].forEach(function(y){ svg.appendChild(sv('rect', {x:X(-1) - 2.5 * k, y:Y(y) - 2.5 * k, width:5 * k, height:5 * k, fill:'#8a97c8'})); });
  svg.appendChild(sv('rect', {x:X(QB.x) - 2.5 * k, y:Y(QB.y) - 2.5 * k, width:5 * k, height:5 * k, fill:'#f4f4f8'}));
  var drag = [];
  play.p.forEach(function(s, i){
    var g = sv('g', {'data-rcv':i, stroke:PB.RC[i], fill:PB.RC[i]}), carrier = play.run && i === 3;
    var r = carrier ? {pts:[], cont:false} : PB.routePath(s, s.x, s.y);
    if (r.pts.length){
      var d = 'M' + X(s.x).toFixed(1) + ' ' + Y(s.y).toFixed(1), px = X(s.x), py = Y(s.y), lx = px, ly = py;
      r.pts.forEach(function(p){ px = lx; py = ly; lx = X(p.x); ly = Y(p.y); d += ' L' + lx.toFixed(1) + ' ' + ly.toFixed(1); });
      g.appendChild(sv('path', {d:d, fill:'none', 'stroke-width':1.6 * k, 'stroke-linejoin':'round'}));
      var a = Math.atan2(ly - py, lx - px), z = 4 * k;
      if (r.cont) g.appendChild(sv('polygon', {points:[[lx + Math.cos(a) * z, ly + Math.sin(a) * z], [lx + Math.cos(a + 2.5) * z, ly + Math.sin(a + 2.5) * z], [lx + Math.cos(a - 2.5) * z, ly + Math.sin(a - 2.5) * z]].map(function(q){ return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), stroke:'none'}));
      else g.appendChild(sv('line', {x1:(lx + Math.cos(a + 1.571) * 3.5 * k).toFixed(1), y1:(ly + Math.sin(a + 1.571) * 3.5 * k).toFixed(1), x2:(lx + Math.cos(a - 1.571) * 3.5 * k).toFixed(1), y2:(ly + Math.sin(a - 1.571) * 3.5 * k).toFixed(1), 'stroke-width':1.6 * k}));
    } else if (!carrier) g.appendChild(sv('rect', {x:(X(s.x) + 4 * k).toFixed(1), y:(Y(s.y) - 4 * k).toFixed(1), width:2 * k, height:8 * k, stroke:'none'}));
    g.appendChild(sv('rect', {x:(X(s.x) - 2.5 * k).toFixed(1), y:(Y(s.y) - 2.5 * k).toFixed(1), width:6 * k, height:6 * k, stroke:'none'}));
    var t = sv('text', {x:(X(s.x) - 2.5 * k).toFixed(1), y:(Y(s.y) - 7).toFixed(1), fill:PB.RC[i], stroke:'none', 'font-size':13, 'font-weight':700, 'text-anchor':'middle'}); t.textContent = String(i + 1); g.appendChild(t);
    svg.appendChild(g);
    drag.push(sv('circle', {cx:(X(s.x) + .5 * k).toFixed(1), cy:(Y(s.y) + .5 * k).toFixed(1), r:16, fill:'rgba(255,255,255,0.001)', stroke:'none', 'data-drag':'r' + i}));
  });
  if (play.run){
    var b = play.p[3], rx = X(b.x), ry = Y(b.y), hx = X(play.run.hole.x), hy = Y(play.run.hole.y), dx = hx - rx, dy = hy - ry, len = Math.hypot(dx, dy) || 1;
    var ex = hx + dx / len * 6 * W / 33, ey = hy + dy / len * 6 * W / 33, c = PB.RC[3];
    svg.appendChild(sv('path', {d:'M' + rx.toFixed(1) + ' ' + ry.toFixed(1) + ' L' + hx.toFixed(1) + ' ' + hy.toFixed(1) + ' L' + ex.toFixed(1) + ' ' + ey.toFixed(1), fill:'none', stroke:c, 'stroke-width':3.6, 'stroke-dasharray':'9 6', 'stroke-linejoin':'round', class:'labrunpath'}));
    var ang = Math.atan2(ey - hy, ex - hx), zz = 11;
    svg.appendChild(sv('polygon', {points:[[ex + Math.cos(ang) * zz, ey + Math.sin(ang) * zz], [ex + Math.cos(ang + 2.5) * zz, ey + Math.sin(ang + 2.5) * zz], [ex + Math.cos(ang - 2.5) * zz, ey + Math.sin(ang - 2.5) * zz]].map(function(q){ return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), fill:c, stroke:'none'}));
    svg.appendChild(sv('circle', {cx:hx.toFixed(1), cy:hy.toFixed(1), r:13, fill:'rgba(255,122,217,0.25)', stroke:c, 'stroke-width':3, class:'labhole'}));
    var ht = sv('text', {x:hx.toFixed(1), y:(hy - 18).toFixed(1), fill:'#fff', stroke:'none', 'font-size':12, 'font-weight':700, 'text-anchor':'middle'}); ht.textContent = 'HOLE'; svg.appendChild(ht);
    drag.push(sv('circle', {cx:hx.toFixed(1), cy:hy.toFixed(1), r:18, fill:'rgba(255,255,255,0.001)', stroke:'none', 'data-drag':'hole'}));
  }
  drag.forEach(function(n){ svg.appendChild(n); });
  svg.addEventListener('pointerdown', labStartDrag);
  return svg;
}
function labPt(svg, ev){
  var m = svg.getScreenCTM && svg.getScreenCTM(), vx, vy;
  if (m && svg.createSVGPoint){ var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; var q = pt.matrixTransform(m.inverse()); vx = q.x; vy = q.y; }
  else { var r = svg.getBoundingClientRect(); if (!r.width || !r.height) return null; vx = (ev.clientX - r.left) * LAB_W / r.width; vy = (ev.clientY - r.top) * LAB_H / r.height; }
  return {x:vx * 33 / LAB_W - 9.5, y:vy * 40 / LAB_H};
}
function labSetNote(t){ var n = document.getElementById('labNote'); if (n) n.textContent = t || ''; }
function labSyncInputs(){
  var q = LAB.plays[LAB.sel]; if (!q) return;
  q.p.forEach(function(s, i){
    var ix = document.querySelector('[data-pos="' + i + '"] input[data-f="x"]'), iy = document.querySelector('[data-pos="' + i + '"] input[data-f="y"]');
    if (ix) ix.value = s.x; if (iy) iy.value = s.y;
  });
  if (q.run){ var hx = document.getElementById('labHoleX'), hy = document.getElementById('labHoleY'); if (hx) hx.value = q.run.hole.x; if (hy) hy.value = q.run.hole.y; }
}
function labRedraw(){
  var q = LAB.plays[LAB.sel], box = document.getElementById('labDia'); if (!q || !box) return;
  box.textContent = ''; box.appendChild(labDiagram(q)); labSyncInputs();
}
function labStartDrag(ev){
  var t = ev.target && ev.target.closest ? ev.target.closest('[data-drag]') : null; if (!t) return;
  ev.preventDefault();
  LAB.drag = {id:t.getAttribute('data-drag'), moved:false};
  window.addEventListener('pointermove', labMove); window.addEventListener('pointerup', labEnd); window.addEventListener('pointercancel', labEnd);
}
function labMove(ev){
  var d = LAB.drag, svg = document.querySelector('#labDia svg'), q = LAB.plays[LAB.sel]; if (!d || !svg || !q) return;
  var pt = labPt(svg, ev); if (!pt) return;
  if (d.id === 'hole'){
    var hx = lclamp(snap(pt.x), 0, 12), hy = lclamp(snap(pt.y), 2, 38);
    if (hx === q.run.hole.x && hy === q.run.hole.y) return;
    if (!d.moved){ labSnap(); d.moved = true; }
    q.run.hole = {x:hx, y:hy}; labSetNote('');
  } else {
    var i = +d.id.slice(1), x = lclamp(snap(pt.x), -9, -1), y = lclamp(snap(pt.y), 2, 38);
    if (x === q.p[i].x && y === q.p[i].y) return;
    var why = legalWhy(q.p, i, x, y);
    if (why){ labSetNote(PB.PL[i] + ' CANNOT STAND THERE: ' + why); return; }
    if (!d.moved){ labSnap(); d.moved = true; }
    q.p[i].x = x; q.p[i].y = y; labSetNote('');
  }
  labRedraw();
}
function labEnd(){
  window.removeEventListener('pointermove', labMove); window.removeEventListener('pointerup', labEnd); window.removeEventListener('pointercancel', labEnd);
  var moved = LAB.drag && LAB.drag.moved; LAB.drag = null; if (moved) render();
}

/* ---------- the page ---------- */
function vLab(main){
  labInit();
  var d = labDiff(), problems = labProblems(), cur = LAB.plays[LAB.sel] || null, changedSet = {};
  d.changed.concat(d.added).forEach(function(n){ changedSet[n] = 1; });
  var nChg = d.added.length + d.removed.length + d.changed.length + (d.reordered ? 1 : 0);
  function sb(id, label, fn, dis, cls){ return el('button', {type:'button', class:'btn sm' + (cls ? ' ' + cls : ''), id:id, disabled:dis ? true : null, onclick:fn}, label); }
  function names(){ var o = {}; LAB.plays.forEach(function(q){ o[q.name] = 1; }); return o; }
  var picker = el('input', {type:'file', id:'inLabDraft', accept:'.json,.txt', style:'display:none', onchange:function(e){
    var f = e.target.files && e.target.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function(){ LAB.note = labDraftOpen(String(rd.result || '')); render(); };
    rd.onerror = function(){ LAB.note = 'That file could not be read.'; render(); };
    rd.readAsText(f); }});
  var bar = el('div', {class:'libbar'}, [
    el('b', {class:'libttl'}, 'EXPERIMENTAL'),
    sb('btnLabUndo', 'UNDO', labUndo, !LAB.hist.length),
    sb('btnLabNew', 'NEW', function(){ labSnap(); var n = 1, nm = names(); while (nm['NEW PLAY ' + n]) n++; LAB.plays.push(PB.mkPlay('NEW PLAY ' + n, ['go', 'go', 'go', 'flat', 'curl'])); LAB.sel = LAB.plays.length - 1; render(); }, LAB.plays.length >= LAB_MAXP),
    sb('btnLabDup', 'COPY', function(){ labSnap(); var c = JSON.parse(JSON.stringify(cur)), nm = names(); var n = 2, base = c.name.replace(/ \d+$/, ''); do { c.name = base.slice(0, LAB_NAME - String(n).length - 1) + ' ' + n; n++; } while (nm[c.name]); LAB.plays.splice(LAB.sel + 1, 0, c); LAB.sel++; render(); }, !cur || LAB.plays.length >= LAB_MAXP),
    sb('btnLabDel', 'DELETE', function(){ labSnap(); LAB.plays.splice(LAB.sel, 1); if (LAB.sel >= LAB.plays.length) LAB.sel = Math.max(0, LAB.plays.length - 1); render(); }, !cur, 'danger'),
    sb('btnLabUp', 'UP', function(){ labSnap(); var t = LAB.plays[LAB.sel - 1]; LAB.plays[LAB.sel - 1] = LAB.plays[LAB.sel]; LAB.plays[LAB.sel] = t; LAB.sel--; render(); }, !cur || LAB.sel === 0),
    sb('btnLabDown', 'DOWN', function(){ labSnap(); var t = LAB.plays[LAB.sel + 1]; LAB.plays[LAB.sel + 1] = LAB.plays[LAB.sel]; LAB.plays[LAB.sel] = t; LAB.sel++; render(); }, !cur || LAB.sel >= LAB.plays.length - 1),
    sb('btnLabMirror', 'MIRROR', function(){ labMutate(mirrorPlay); }, !cur),
    el('span', {class:'libgap'}),
    el('span', {class:'libcount', id:'labCount'}, nChg ? nChg + ' CHANGED' : 'NO CHANGES'),
    sb('btnLabCode', 'SAVE AS GAME CODE', function(){ download('pixel-pigskin-library-experimental.js', labFile(), 'text/javascript'); }, problems.length > 0, 'pri'),
    sb('btnLabDraft', 'SAVE DRAFT', function(){ download('pixel-pigskin-library-experimental-draft.json', JSON.stringify({v:2, plays:LAB.plays}, null, 1), 'application/json'); }),
    el('label', {class:'btn sm', id:'lblLabDraft'}, ['OPEN DRAFT', picker]),
    sb('btnLabReset', 'RESET', function(){ labSnap(); LAB.plays = JSON.parse(LAB.orig); LAB.sel = 0; LAB.note = null; render(); })]);
  var scr = el('div', {class:'labscr'});
  scr.appendChild(bar);
  if (problems.length) scr.appendChild(el('div', {class:'msg err libmsg', id:'labProblems', role:'alert'}, problems.join(' ')));
  if (LAB.note) scr.appendChild(el('div', {class:'msg err libmsg', id:'labFileNote', role:'alert'}, LAB.note));
  var list = el('div', {class:'tlist liblist', role:'list', id:'labList'});
  LAB.plays.forEach(function(q, i){
    list.appendChild(el('button', {type:'button', class:i === LAB.sel ? 'on' : '', 'data-play':i, onclick:function(){ LAB.sel = i; render(); }}, [el('span', null, (changedSet[q.name] ? '* ' : '') + (q.name || '(NO NAME)')), el('span', null, labKind(q))]));
  });
  var mid = el('div', {class:'libmid', id:'labPane'}), side = el('div', {class:'labside', id:'labSide'});
  if (cur){
    mid.appendChild(el('div', {id:'labDia', class:'labdia'}, labDiagram(cur)));
    side.appendChild(el('div', {class:'libname'}, [el('input', {type:'text', id:'labName', maxlength:LAB_NAME, value:cur.name, 'aria-label':'Play name', onchange:function(e){ var v = labClean(e.target.value); labMutate(function(q){ q.name = v; }); }}), tag(labKind(cur), cur.run ? 'labtag' : 'bk')]));
    side.appendChild(el('div', {class:'labsec'}, 'FORMATION (WHERE THE FIVE STAND)'));
    side.appendChild(el('select', {id:'labForm', 'aria-label':'Formation', onchange:function(e){ var f = FORMS[+e.target.value]; if (f) labMutate(function(q){ applyForm(q, f); }); }},
      [el('option', {value:''}, 'CHOOSE A FORMATION...')].concat(FORMS.map(function(f, i){ return el('option', {value:i}, f.k); }))));
    side.appendChild(el('div', {class:'labsec'}, 'RUN PLAY'));
    var rb = el('div', {class:'labrun'}, [el('label', null, [el('input', {type:'checkbox', id:'labRun', checked:cur.run ? true : null, onchange:function(e){
      var on = e.target.checked; labMutate(function(q){
        if (on){ q.run = {k:RUNS[0].k, hole:{x:RUNS[0].hole.x, y:RUNS[0].hole.y}}; q.p.forEach(function(s){ s.t = 'block'; s.d = 0; s.f = 0; }); }
        else { delete q.run; q.p[3].t = 'flat'; q.p[3].d = PB.RTD.flat.d; q.p[3].f = 0; }
      }); }}), ' THE RB CARRIES THE BALL (RECEIVERS BLOCK UNLESS YOU GIVE THEM A ROUTE)'])]);
    side.appendChild(rb);
    if (cur.run){
      side.appendChild(el('select', {id:'labRunKind', 'aria-label':'Kind of run', onchange:function(e){ var r = RUNK[e.target.value]; labMutate(function(q){ q.run = {k:r.k, hole:{x:r.hole.x, y:r.hole.y}}; }); }}, RUNS.map(function(r){ return el('option', {value:r.k, selected:r.k === cur.run.k ? true : null}, r.l); })));
      side.appendChild(el('div', {class:'labpos', style:'padding-left:0'}, [el('span', null, 'HOLE: YARDS PAST THE LINE'), el('input', {type:'number', id:'labHoleX', min:0, max:12, step:.5, value:cur.run.hole.x, onchange:function(e){ var v = lclamp(snap(+e.target.value || 0), 0, 12); labMutate(function(q){ q.run.hole.x = v; }); }}), el('span', null, 'ACROSS'), el('input', {type:'number', id:'labHoleY', min:2, max:38, step:.5, value:cur.run.hole.y, onchange:function(e){ var v = lclamp(snap(+e.target.value || 0), 2, 38); labMutate(function(q){ q.run.hole.y = v; }); }})]));
    }
    side.appendChild(el('div', {class:'labsec'}, 'THE FIVE (ROUTE, YARDS, FLIP; THEN WHERE HE STANDS)'));
    side.appendChild(el('div', {class:'librow libhead'}, [el('span', null, ''), el('span', null, 'ROUTE'), el('span', null, 'YARDS'), el('span', null, 'FLIP')]));
    cur.p.forEach(function(sp, i){
      var blk = sp.t === 'block', carrier = cur.run && i === 3;
      var first = carrier
        ? el('div', {class:'librow', 'data-rcv':i}, [el('b', {class:'librcv', style:'color:' + PB.RC[i]}, PB.PL[i]), el('span', {style:'grid-column:2 / span 3;font-weight:700'}, 'CARRIES THE BALL')])
        : el('div', {class:'librow', 'data-rcv':i}, [
          el('b', {class:'librcv', style:'color:' + PB.RC[i]}, PB.PL[i]),
          el('select', {'data-f':'t', 'aria-label':PB.PL[i] + ' route', onchange:function(e){ var t = e.target.value; labMutate(function(q){ var s = q.p[i]; if (s.t !== t){ s.t = t; s.d = PB.RTD[t].d; } }); }}, PB.RT.map(function(r){ return el('option', {value:r.t, selected:r.t === sp.t ? true : null}, r.l); })),
          el('input', {type:'number', 'data-f':'d', min:3, max:30, step:1, value:blk ? '' : sp.d, disabled:blk ? true : null, 'aria-label':PB.PL[i] + ' depth in yards', onchange:function(e){ var v = lclamp(Math.round(+e.target.value || 0), 3, 30); labMutate(function(q){ q.p[i].d = v; }); }}),
          el('input', {type:'checkbox', 'data-f':'f', checked:sp.f ? true : null, disabled:blk ? true : null, 'aria-label':PB.PL[i] + ' flip', onchange:function(e){ var v = e.target.checked ? 1 : 0; labMutate(function(q){ q.p[i].f = v; }); }})]);
      function posChange(axis){ return function(e){
        var v = +e.target.value, x = axis === 'x' ? v : cur.p[i].x, y = axis === 'y' ? v : cur.p[i].y;
        x = lclamp(snap(isNum(x) ? x : cur.p[i].x), -9, -1); y = lclamp(snap(isNum(y) ? y : cur.p[i].y), 2, 38);
        var why = legalWhy(cur.p, i, x, y);
        if (why){ labSetNote(PB.PL[i] + ' CANNOT STAND THERE: ' + why); e.target.value = cur.p[i][axis]; return; }
        labMutate(function(q){ q.p[i].x = x; q.p[i].y = y; });
      }; }
      var pos = el('div', {class:'labpos', 'data-pos':i}, [el('span', null, 'BEHIND LINE'), el('input', {type:'number', 'data-f':'x', min:-9, max:-1, step:.5, value:sp.x, 'aria-label':PB.PL[i] + ' yards behind the line (negative)', onchange:posChange('x')}), el('span', null, 'ACROSS'), el('input', {type:'number', 'data-f':'y', min:2, max:38, step:.5, value:sp.y, 'aria-label':PB.PL[i] + ' across the field', onchange:posChange('y')})]);
      side.appendChild(el('div', {class:'labrc'}, [first, pos]));
    });
    side.appendChild(el('div', {class:'labnote', id:'labNote', role:'status'}, ''));
  } else mid.appendChild(el('p', {class:'note', id:'labNone'}, 'No play. Press NEW, or OPEN DRAFT, or RESET.'));
  scr.appendChild(el('div', {class:'labgrid'}, [list, mid, side]));
  add(main, scr);
  add(main, [el('h2', null, 'CHANGES FROM THE GAME\'S LIBRARY'), el('p', {class:'note', id:'labChanges'}, labSummaryText(d))]);
  add(main, el('details', {class:'libhelp', id:'labHelp'}, [el('summary', null, 'HOW THIS WORKS'),
    el('p', null, 'This is the experimental copy of the library page. It starts from the game\'s ' + PB.lib.length + ' standard plays and adds three things the game cannot do yet: DRAG a receiver on the field (or type BEHIND LINE and ACROSS), pick a FORMATION preset, and make a RUN PLAY (the RB carries the ball to the HOLE; drag the HOLE circle).'),
    el('p', null, 'Where a receiver may stand follows the phone\'s designer: 1 to 9 yards behind the line, 2 to 38 across, not inside the line unless at least 2.5 yards behind it, not on the QB, at least 1.5 yards from another receiver. Moves are in half yards. A move that is not allowed does not happen and the reason shows under the five. MIRROR flips the play top to bottom.'),
    el('p', null, 'Routes bend toward the nearest sideline, so moving a receiver across the middle can turn an OUT into an IN-looking route: use FLIP to turn it back. The defense in the game was tuned for the standard alignment (WR 3\'s slot spot above all): new formations may need a balance check.'),
    el('p', null, 'SAVE AS GAME CODE writes full plays (x, y, route, depth, flip, and run:{k,hole} for a run play). SAVE DRAFT / OPEN DRAFT keep your work. Nothing here is sent or stored anywhere else, and the game cannot load these plays until the Build chat adds full plays, formations and run plays.')]));
}
function render(){
  var nav = document.getElementById('menu'); nav.textContent = '';
  nav.appendChild(el('div', {class:'topbar'}, el('div', {class:'brand'}, 'PIXEL PIGSKIN LIBRARY - EXPERIMENTAL')));
  var main = document.getElementById('main'); main.textContent = ''; main.className = 'wide';
  vLab(main);
  document.getElementById('foot').textContent = 'Pixel Pigskin LIBRARY EXPERIMENTAL v' + LAB_VERSION + '. Nothing is sent or saved except the files you save. The game cannot load these plays yet.';
}
document.body.className = 'libonly';
render();
