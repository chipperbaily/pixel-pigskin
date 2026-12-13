/* ---------- HQ 0.9 UNIFORMS, HQ 0.13 look-only. The phone's way: PRIMARY and SECONDARY build HOME, AWAY and (when neither color is white) WHITE; a team may also carry a
   wardrobe of its own (piece by piece, sleeves, uniforms of your own). The figures are drawn with the same shapes as the game's players (side view, "ready" and "3-point" stances).
   HQ shows every uniform a team has; it changes none (the phone edits them). ---------- */
var UF = (function(){
  function shade(h, k){ var n = parseInt(h.slice(1), 16), f = function(v){ return Math.max(0, Math.min(255, Math.round(v * k))); };
    return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map(function(v){ return v.toString(16).padStart(2, '0'); }).join(''); }
  function full(h){ h = String(h || ''); if (/^#[0-9a-fA-F]{3}$/.test(h)) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; return /^#[0-9a-fA-F]{6}$/.test(h) ? h.toLowerCase() : '#777777'; }
  function lum(h){ var n = parseInt(h.slice(1), 16), f = function(v){ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
    return .2126 * f((n >> 16) & 255) + .7152 * f((n >> 8) & 255) + .0722 * f(n & 255); }
  function contrast(a, b){ var x = lum(a), y = lum(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + .05) / (lo + .05); }
  function numCol(base, alt){ return contrast(base, alt) >= 3 ? alt : (lum(base) > .4 ? '#111827' : '#ffffff'); }
  function mk(base, trim, stripe){ return {helmet:{shell:base, stripe:stripe, mask:'#cfd6e4', logo:stripe}, jersey:{main:base, trim:trim, number:numCol(base, trim), sleeve:null},
    pants:{main:base, stripe:stripe}, socks:{main:base, stripe:stripe}, gloves:'#ffffff', shoes:'#15151a'}; }
  function mkHome(P, S){ return mk(P, S, S); }
  function mkAway(P, S){ return mk(S, P, P); }                      /* v2.52 of the game: AWAY is always the mirror (no white fallback) */
  function mkWhite(P){ return mk('#ffffff', P, P); }
  function isWhite(h){ return lum(h) >= .75; }
  function needWhite(P, S){ return !(isWhite(P) || isWhite(S)); }  /* WHITE whenever neither color is white-ish */
  /* the set a team gets from its two colors */
  function build(c, d){ c = full(c); d = full(d); return {home:mkHome(c, d), away:mkAway(c, d), white:needWhite(c, d) ? mkWhite(c) : null, close:contrast(c, d)}; }

  /* ----- skeleton (the game's, facing right) ----- */
  var L1 = 3.7, L2 = 3.5, TORSO = 4.4, UA = 2.9, FA = 2.6;
  var POSES = {ready:{lean:.55, hd:.30, tilt:0, legs:[[.85, 1.05], [.15, .55]], arms:[[.75, 1.35], [.45, 1.15]]}, p3:{lean:1.18, hd:.62, tilt:-.28, legs:[[.95, 1.18], [-.30, .32]], arms:[[.30, .70], [.15, 1.05]]}};
  function frac(a, b, t){ return {x:a.x + (b.x - a.x) * t, y:a.y + (b.y - a.y) * t}; }
  function solve(kind){
    var P = POSES[kind], hip = {x:0, y:0}, sh = {x:TORSO * Math.sin(P.lean), y:-TORSO * Math.cos(P.lean)}, hd = P.hd, head = {x:sh.x + 2.5 * Math.sin(hd), y:sh.y - 2.5 * Math.cos(hd)};
    var legs = P.legs.map(function(ab){ var a = ab[0], b = ab[1], k = {x:L1 * Math.sin(a), y:L1 * Math.cos(a)}, bb = a - b, an = {x:k.x + L2 * Math.sin(bb), y:k.y + L2 * Math.cos(bb)};
      var t = Math.max(-.2, Math.min(.75, -bb * .5)), heel = {x:an.x - .9 * Math.cos(t), y:an.y - .9 * Math.sin(t) + .2}, toe = {x:an.x + 1.9 * Math.cos(t), y:an.y + 1.9 * Math.sin(t) + .2};
      return {k:k, an:an, heel:heel, toe:toe, t:t}; });
    var arms = P.arms.map(function(uf){ var e = {x:sh.x + UA * Math.sin(uf[0]), y:sh.y + UA * Math.cos(uf[0])}; return {e:e, w:{x:e.x + FA * Math.sin(uf[1]), y:e.y + FA * Math.cos(uf[1])}}; });
    var low = -1e9, minx = 1e9, maxx = -1e9, pts = [hip, sh, head, {x:head.x + 3.4, y:head.y}, {x:head.x - 3.2, y:head.y}];
    legs.forEach(function(l){ pts.push(l.k, l.an, l.heel, l.toe); low = Math.max(low, l.heel.y + .5, l.toe.y + .5); });
    arms.forEach(function(a){ pts.push(a.e, a.w); }); pts.forEach(function(p){ minx = Math.min(minx, p.x); maxx = Math.max(maxx, p.x); });
    return {P:P, hip:hip, sh:sh, head:head, legs:legs, arms:arms, tx:-(minx + maxx) / 2, ty:-low, tilt:P.tilt || 0};
  }
  /* ----- drawing (the game's new natural body) ----- */
  function pal(u, tone){ var H = u.helmet.shell, J = u.jersey.main, SL = u.jersey.sleeve || J, P = u.pants.main, S = u.socks.main;
    return {H:H, hk:shade(H, .78), hl:shade(H, 1.16), hs:u.helmet.stripe, m:u.helmet.mask, lg:u.helmet.logo || u.helmet.stripe, J:J, jl:shade(J, 1.18), jk:shade(J, .78), t:u.jersey.trim, tk:shade(u.jersey.trim, .78), n:u.jersey.number,
      sl:SL, slk:shade(SL, .76), P:P, pk:shade(P, .74), q:u.pants.stripe, S:S, sk:shade(S, .78), c:u.socks.stripe, ck:shade(u.socks.stripe, .78), g:u.gloves, gk:shade(u.gloves, .78), b:u.shoes, bk:shade(u.shoes, .78),
      skin:tone, skd:shade(tone, .8), e:'#1a1a1a'}; }
  function circ(c, x, y, r, col, ol){ if (ol){ c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = ol.w * 2; c.strokeStyle = ol.col(col); c.stroke(); } c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); }
  function limb(c, a, b, wa, wb, col, ol){
    var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    function quad(){ c.beginPath(); c.moveTo(a.x + nx * wa / 2, a.y + ny * wa / 2); c.lineTo(b.x + nx * wb / 2, b.y + ny * wb / 2); c.lineTo(b.x - nx * wb / 2, b.y - ny * wb / 2); c.lineTo(a.x - nx * wa / 2, a.y - ny * wa / 2); c.closePath(); }
    if (ol){ c.strokeStyle = ol.col(col); c.lineWidth = ol.w * 2; c.lineJoin = 'round'; quad(); c.stroke(); c.beginPath(); c.arc(a.x, a.y, wa / 2, 0, 7); c.stroke(); c.beginPath(); c.arc(b.x, b.y, wb / 2, 0, 7); c.stroke(); }
    c.fillStyle = col; quad(); c.fill(); c.beginPath(); c.arc(a.x, a.y, wa / 2, 0, 7); c.fill(); c.beginPath(); c.arc(b.x, b.y, wb / 2, 0, 7); c.fill();
  }
  function poly(c, pts, col, ol, join){ c.beginPath(); pts.forEach(function(p, i){ if (i) c.lineTo(p.x, p.y); else c.moveTo(p.x, p.y); }); c.closePath();
    if (ol){ c.lineJoin = join || 'round'; c.miterLimit = 2.2; c.lineWidth = ol.w * 2; c.strokeStyle = ol.col(col); c.stroke(); } c.fillStyle = col; c.fill(); }
  function tap(a, b, wa, wb){ var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    return [{x:a.x + nx * wa / 2, y:a.y + ny * wa / 2}, {x:b.x + nx * wb / 2, y:b.y + ny * wb / 2}, {x:b.x - nx * wb / 2, y:b.y - ny * wb / 2}, {x:a.x - nx * wa / 2, y:a.y - ny * wa / 2}]; }
  function sm(c, pts){ var n = pts.length, mid = function(a, b){ return {x:(a.x + b.x) / 2, y:(a.y + b.y) / 2}; }; c.beginPath(); var m0 = mid(pts[n - 1], pts[0]); c.moveTo(m0.x, m0.y);
    for (var i = 0; i < n; i++){ var p = pts[i], m = mid(p, pts[(i + 1) % n]); c.quadraticCurveTo(p.x, p.y, m.x, m.y); } c.closePath(); }
  function sfill(c, pts, col, ol){ sm(c, pts); if (ol){ c.lineJoin = 'round'; c.lineWidth = ol.w * 2; c.strokeStyle = ol.col(col); c.stroke(); } c.fillStyle = col; c.fill(); }
  function head3(c, S, pl, ol){
    c.save(); c.translate(S.head.x, S.head.y); c.rotate(S.tilt); var H = pl.H;
    if (ol){ c.beginPath(); c.ellipse(0, 0, 3.0, 2.7, 0, 0, 7); c.lineWidth = ol.w * 2; c.strokeStyle = ol.col(H); c.stroke(); }
    c.beginPath(); c.ellipse(0, 0, 3.0, 2.7, 0, 0, 7); c.fillStyle = H; c.fill();
    c.beginPath(); c.ellipse(-.8, .55, 2.1, 1.9, 0, 0, 7); c.fillStyle = pl.hk; c.fill();
    c.beginPath(); c.ellipse(-.6, -1.1, 1.3, .8, 0, 0, 7); c.fillStyle = pl.hl; c.fill();
    c.beginPath(); c.ellipse(0, 0, 2.3, 2.0, 0, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = .7; c.strokeStyle = pl.hs; c.stroke();
    poly(c, [{x:.1, y:-1.55}, {x:.65, y:-1.0}, {x:.1, y:-.45}, {x:-.45, y:-1.0}], pl.lg, null);
    c.beginPath(); c.ellipse(1.55, .9, 1.3, 1.1, 0, 0, 7); c.fillStyle = pl.skin; c.fill();
    c.beginPath(); c.arc(1.75, .7, .32, 0, 7); c.fillStyle = pl.e; c.fill();
    c.beginPath(); c.moveTo(1.7, -.35); c.lineTo(3.1, .6); c.lineTo(3.0, 2.1); c.lineTo(1.4, 2.2); c.moveTo(1.5, 1.05); c.lineTo(3.05, 1.15); c.lineWidth = .7; c.strokeStyle = pl.m; c.stroke();
    c.beginPath(); c.arc(-.7, .5, .42, 0, 7); c.fillStyle = pl.e; c.fill(); c.restore();
  }
  function leg4(c, l, hip, pl, far, ol){
    var k = l.k, an = l.an, Sc = far ? pl.sk : pl.S, Pc = far ? pl.pk : pl.P, Cc = far ? pl.ck : pl.c, Bc = far ? pl.bk : pl.b, below = frac(k, an, .2);
    limb(c, an, frac(k, an, .1), 1.75, 2.0, Sc, ol);
    poly(c, tap(frac(k, an, .5), frac(k, an, .58), 1.94, 1.9), Cc, null); poly(c, tap(frac(k, an, .67), frac(k, an, .73), 1.9, 1.86), Cc, null);
    var t = l.t, d = {x:Math.cos(t), y:Math.sin(t)}, n = {x:-Math.sin(t), y:Math.cos(t)};
    var P = function(a2, b2){ return {x:an.x + d.x * a2 + n.x * b2, y:an.y + d.y * a2 + n.y * b2}; };
    sfill(c, [P(-.85, -.15), P(.3, -.3), P(1.3, .0), P(1.6, .45), P(1.45, .72), P(-.85, .72)], Bc, ol);
    poly(c, [P(-.8, .54), P(1.5, .54), P(1.42, .7), P(-.8, .7)], shade(Bc, 1.6), null);
    var nrm = function(a, b){ var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1; return {x:-dy / L, y:dx / L}; }, n1 = nrm(hip, k), n2 = nrm(k, below), nk = {x:(n1.x + n2.x) / 2, y:(n1.y + n2.y) / 2};
    var off = function(p, nn, w){ return {x:p.x + nn.x * w, y:p.y + nn.y * w}; };
    poly(c, [off(hip, n1, 1.65), off(k, nk, 1.3), off(below, n2, 1.15), off(below, n2, -1.15), off(k, nk, -1.3), off(hip, n1, -1.65)], Pc, ol, 'round');
    c.beginPath(); c.arc(hip.x, hip.y, 1.65, 0, 7); c.fillStyle = Pc; c.fill();
    poly(c, tap(frac(k, an, .14), below, 2.28, 2.26), shade(Pc, .82), null);
    if (!far) limb(c, frac(hip, k, .1), frac(k, an, .1), .7, .7, pl.q, null);
  }
  function arm4(c, sp, a, pl, far, ol){
    var sl = far ? pl.slk : pl.sl, tr = far ? pl.tk : pl.t, ol2 = ol && !far ? {w:ol.w, col:function(x){ return shade(x, .72); }} : ol;
    limb(c, sp, a.e, 2.05, 1.75, sl, ol2); limb(c, frac(sp, a.e, .66), frac(sp, a.e, .86), 1.86, 1.78, tr, null);
    limb(c, a.e, a.w, 1.4, 1.2, far ? pl.skd : pl.skin, ol); circ(c, a.w.x, a.w.y, .88, far ? pl.gk : pl.g, ol);
  }
  function drawFig(c, S, pl, ol){
    c.save(); c.translate(S.tx, S.ty); c.lineJoin = 'round';
    var hip = S.hip, sh = S.sh, L = TORSO, len = Math.hypot(sh.x - hip.x, sh.y - hip.y) || 1, u = {x:(sh.x - hip.x) / len, y:(sh.y - hip.y) / len}, f = {x:-u.y, y:u.x};
    var Q = function(a, b){ return {x:hip.x + u.x * a + f.x * b, y:hip.y + u.y * a + f.y * b}; };
    var sp = Q(L - .85, .25), drop = {x:sp.x - sh.x, y:sp.y - sh.y};
    var arms = S.arms.map(function(a){ return {e:{x:a.e.x + drop.x * .6, y:a.e.y + drop.y * .6}, w:a.w}; });
    arm4(c, Q(L - .85, -.3), arms[1], pl, true, ol); leg4(c, S.legs[1], hip, pl, true, ol);
    sfill(c, [Q(.9, 1.65), Q(.9, -1.65), Q(-.6, -2.0), Q(-1.4, -1.3), Q(-1.4, 1.3), Q(-.5, 1.85)], pl.P, ol);
    leg4(c, S.legs[0], hip, pl, false, ol);
    limb(c, Q(L - .6, .3), S.head, 1.7, 1.6, pl.skd, ol);
    sfill(c, [Q(-.3, 1.9), Q(1.4, 1.7), Q(2.9, 1.95), Q(L - .7, 2.05), Q(L + .05, 1.35), Q(L + .15, .2), Q(L - .1, -1.2), Q(L - .8, -2.05), Q(2.4, -1.95), Q(1.0, -1.75), Q(-.3, -2.0)], pl.J, ol);
    limb(c, Q(1.3, .25), Q(L - 1.1, .35), 1.0, 1.35, pl.jl, null);
    poly(c, tap(Q(-.1, 0), Q(.4, 0), 3.75, 3.85), pl.t, null);
    poly(c, tap(Q(1.6, .35), Q(3.1, .35), .55, .55), pl.n, null); poly(c, tap(Q(1.6, 1.2), Q(3.1, 1.2), .55, .55), pl.n, null);
    c.save(); c.translate(S.head.x, S.head.y); c.scale(.9, .9); c.translate(-S.head.x, -S.head.y); head3(c, S, pl, ol); c.restore();
    arm4(c, sp, arms[0], pl, false, ol); c.restore();
  }
  var OLS = {w:.45, col:function(c){ return shade(c, .5); }}, TONES = ['#d9a066', '#a8693a', '#d9a066', '#a8693a'], STANCES = ['ready', 'ready', 'p3', 'ready'];
  /* four players in one uniform on a canvas; z = pixels per unit. Safe where there is no canvas (it returns false). */
  function paint(canvas, u, z){
    z = z || 5; var W = 17 * 4 * z, H = 23 * z, x = null;
    try { canvas.width = W; canvas.height = H; canvas.style.width = '100%'; canvas.style.maxWidth = (W) + 'px'; canvas.style.height = 'auto'; x = canvas.getContext && canvas.getContext('2d'); } catch (e){ x = null; }
    if (!x || !x.ellipse) return false;
    try {
      x.clearRect(0, 0, W, H);
      for (var i = 0; i < 4; i++){ x.save(); x.translate((i * 17 + 8.5) * z, 21 * z); x.scale(z, z); x.fillStyle = 'rgba(0,0,0,.28)'; x.beginPath(); x.ellipse(0, .2, 5, 1.1, 0, 0, 7); x.fill();
        drawFig(x, solve(STANCES[i]), pal(u, TONES[i]), OLS); x.restore(); }
    } catch (e){ return false; }
    return true;
  }
  var PAL = ['#ffffff', '#e8e8e8', '#9aa3b2', '#4b5563', '#111827', '#000000', '#2b66ff', '#1d4ed8', '#0ea5e9', '#14b8a6', '#16a34a', '#84cc16', '#ffd400', '#f59e0b', '#f97316', '#e23b4a', '#b91c1c', '#7f1d1d', '#db2777', '#9333ea', '#6d28d9', '#78350f', '#c9a227', '#c0c0c0'];
  return {build:build, full:full, paint:paint, contrast:contrast, lum:lum, PAL:PAL};
})();

/* ---------- the team's personality, as the phone's scouting line (the phone's SCOUT_T, the same thresholds and order) ---------- */
var SCOUT = (function(){
  function num(x, d){ return typeof x === 'number' && x === x && isFinite(x) ? x : d; }
  function cl(v, a, b){ return v < a ? a : v > b ? b : v; }
  function norm(r){
    if (r == null || typeof r !== 'object' || Array.isArray(r)) return null;
    var tn = typeof r.tend === 'number' && isFinite(r.tend) ? cl(r.tend, .1, .9) : 'hash';
    return {v:1, pass:cl(num(r.pass, 0), -.4, .4), tend:tn, depth:cl(num(r.depth, 0), -1, 1), aggr:cl(num(r.aggr, .5), 0, 1), two:cl(num(r.two, 0), 0, 1), tempo:cl(num(r.tempo, 1), .5, 1.5), hurry:cl(num(r.hurry, 0), 0, 1), blitz:cl(num(r.blitz, 0), -1, 1)};
  }
  var DEF = JSON.stringify(norm({}));
  var T = [
    ['PASSES A LOT', function(r){ return r.pass >= .05 || (typeof r.tend === 'number' && r.tend >= .7); }],
    ['RUNS A LOT', function(r){ return r.pass <= -.05 || (typeof r.tend === 'number' && r.tend <= .3); }],
    ['GOES FOR TWO', function(r){ return r.two >= .3; }],
    ['BLITZES A LOT', function(r){ return r.blitz >= .3; }],
    ['GOES FOR IT ON 4TH', function(r){ return r.aggr >= .55; }],
    ['THROWS DEEP', function(r){ return r.depth >= .15; }],
    ['THROWS SHORT', function(r){ return r.depth <= -.15; }],
    ['FAST OFFENSE', function(r){ return r.tempo <= .92; }],
    ['SLOW OFFENSE', function(r){ return r.tempo >= 1.08; }],
    ['PLAYS IT SAFE ON 4TH', function(r){ return r.aggr <= .42; }],
    ['PLAYS SOFT COVERAGE', function(r){ return r.blitz <= -.15; }]];
  /* [] = no personality (the default); otherwise the two phrases that win, or BALANCED OFFENSE */
  function phrases(rec){
    var r = rec ? norm(rec) : null; if (!r || JSON.stringify(r) === DEF) return [];
    var o = []; for (var i = 0; i < T.length; i++){ if (T[i][1](r)){ o.push(T[i][0]); if (o.length === 2) break; } }
    return o.length ? o : ['BALANCED OFFENSE'];
  }
  return {phrases:phrases, norm:norm};
})();

/* ---------- the uniforms of a team: the wardrobe it carries (lo.wd), else HOME / AWAY / WHITE built from its two colors ---------- */
function lookSets(t){
  var wd = t.wd, out = [], c = UF.build(t.col.c, t.col.d);
  var hex = function(h, d){ return UF.full(typeof h === 'string' ? h : d); };
  function piece(k, i){ var a = wd[k]; if (!Array.isArray(a) || !a.length) return null; return a[Math.min(i, a.length - 1)] || null; }
  if (wd && typeof wd === 'object' && ['helmet', 'jersey', 'pants', 'socks'].every(function(k){ return Array.isArray(wd[k]) && wd[k].length; })){
    var N = Math.max.apply(null, ['helmet', 'jersey', 'pants', 'socks'].map(function(k){ return wd[k].length; })), sel = wd.sel || {};
    for (var i = 0; i < N; i++){
      var h = piece('helmet', i) || {}, j = piece('jersey', i) || {}, p = piece('pants', i) || {}, so = piece('socks', i) || {}, name = '', own = false, worn = [];
      [j, h, p, so].forEach(function(x){ if (!name && x.n) name = String(x.n); if (x.o) own = true; });
      ['helmet', 'jersey', 'pants', 'socks'].forEach(function(k){ if ((sel[k] | 0) === i) worn.push(k.toUpperCase()); });
      var u = {helmet:{shell:hex(h.shell, '#777777'), stripe:hex(h.stripe, '#ffffff'), mask:hex(h.mask, '#cfd6e4'), logo:hex(h.logo || h.stripe, '#ffffff')},
        jersey:{main:hex(j.main, '#777777'), trim:hex(j.trim, '#ffffff'), number:hex(j.number, '#ffffff'), sleeve:typeof j.sleeve === 'string' ? hex(j.sleeve) : null},
        pants:{main:hex(p.main, '#777777'), stripe:hex(p.stripe, '#ffffff')}, socks:{main:hex(so.main, '#777777'), stripe:hex(so.stripe, '#ffffff')},
        gloves:hex(wd.gloves, '#ffffff'), shoes:hex(wd.shoes, '#15151a')};
      out.push({n:name || String(i + 1), own:own, worn:worn, u:u, from:'wardrobe'});
    }
    return out;
  }
  [['HOME', c.home], ['AWAY', c.away]].concat(c.white ? [['WHITE', c.white]] : []).forEach(function(r){ out.push({n:r[0], own:false, worn:[], u:r[1], from:'colors'}); });
  return out;
}
function lookPieces(u){
  var sw = function(h){ return h; };
  return [['HELMET', 'shell ' + sw(u.helmet.shell) + ', stripe ' + sw(u.helmet.stripe) + ', mask ' + sw(u.helmet.mask) + ', logo ' + sw(u.helmet.logo)],
    ['JERSEY', 'main ' + sw(u.jersey.main) + ', trim ' + sw(u.jersey.trim) + ', number ' + sw(u.jersey.number) + ', sleeves ' + (u.jersey.sleeve ? sw(u.jersey.sleeve) : 'same as jersey')],
    ['PANTS', 'main ' + sw(u.pants.main) + ', stripe ' + sw(u.pants.stripe)], ['SOCKS', 'main ' + sw(u.socks.main) + ', stripe ' + sw(u.socks.stripe)],
    ['GLOVES', sw(u.gloves)], ['SHOES', sw(u.shoes)]];
}
/* the same pieces as lookPieces, as [piece, [[part, color], ...]] for the swatch block */
function lookSwatches(u){
  return [['HELMET', [['shell', u.helmet.shell], ['stripe', u.helmet.stripe], ['mask', u.helmet.mask], ['logo', u.helmet.logo]]],
    ['JERSEY', [['main', u.jersey.main], ['trim', u.jersey.trim], ['number', u.jersey.number], ['sleeves', u.jersey.sleeve || u.jersey.main]]],
    ['PANTS', [['main', u.pants.main], ['stripe', u.pants.stripe]]], ['SOCKS', [['main', u.socks.main], ['stripe', u.socks.stripe]]],
    ['GLOVES, SHOES', [['gloves', u.gloves], ['shoes', u.shoes]]]];
}
/* the UNIFORMS card on the team page: read only, every uniform the team has */
function lookCard(main, m, t){
  if (!t || !t.col) return;
  var sets = lookSets(t), card = el('div', {class:'panel', id:'lookCard'}, [el('h2', null, 'UNIFORMS')]);
  sets.forEach(function(r){
    var cv = el('canvas', {class:'uni', 'data-uni':r.n, 'aria-label':r.n + ' uniform of ' + t.name});
    /* HQ 0.31: the sprite on the left, ALL the colors in one small block on its right (swatches, not codes) */
    card.appendChild(el('div', {class:'pvrow', 'data-uniform':r.n}, [
      el('div', {class:'unil'}, [el('b', null, r.n + (r.own ? ' (YOURS)' : '')), cv]),
      el('div', {class:'unip'}, lookSwatches(r.u).map(function(x){
        return el('div', {class:'unr'}, [el('b', null, x[0]), el('span', {class:'unc'}, x[1].map(function(c){
          var s = el('span', {class:'unk', title:c[0]}, [el('i', {class:'unb'}), el('small', null, c[0])]); s.firstChild.style.background = c[1]; return s; }))]); })
        .concat(r.worn.length ? [el('div', {class:'unow'}, 'WORN: ' + r.worn.join(', '))] : []))]));
    setTimeout(function(){ UF.paint(cv, r.u, 5); }, 0);
  });
  var set = UF.build(t.col.c, t.col.d);
  card.appendChild(el('p', {class:'note', id:'lookNote'}, sets[0] && sets[0].from === 'wardrobe'
    ? 'This team has its own wardrobe, piece by piece, as the phone saved it.' + (sets.some(function(r){ return r.own; }) ? ' YOURS marks an uniform made by hand on the phone.' : '')
    : 'HOME is the primary color with secondary stripes; AWAY is the reverse' + (set.white ? '; neither color is white, so a third WHITE uniform is added, with the primary color as its trim.' : '.')));
  card.appendChild(el('p', {class:'note', id:'lookRO'}, 'HQ only shows the uniforms. Change the colors, the wardrobe and your own uniforms in the game on your phone.'));
  main.appendChild(card);
}
/* ---------- HQ 0.37: the team's DEFENSIVE STYLE (board #62, Build v4.12). The phone gives every league team one of six styles: its saved dsty if it has one, else a stable hash of the team NAME
   (not the id). Nothing is stored for it, so HQ works it out the same way. The hash, the six keys and their names and lines are copied from the phone's ds.js (v4.12: dsHash, DS_KEYS, DS_STY); if ds.js changes them, this must change too. ---------- */
var DSTY = (function(){
  var KEYS = ['blitz', 'bend', 'man', 'run', 'disg', 'bal'];
  var ST = {blitz:['BLITZ-HAPPY', 'They bring pressure, most of all on 3rd down.'], bend:["BEND-DON'T-BREAK", 'They keep everything in front of them and make you go the long way.'],
    man:['MAN PRESS', 'They press your receivers and play man all over the field.'], run:['RUN-STOPPER', 'They load the box to stop the run.'],
    disg:['DISGUISE-HEAVY', 'They show one thing and play another.'], bal:['BALANCED', 'They mix it up with no clear habit.']};
  function hash(s){ var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) h = (Math.imul(h ^ s.charCodeAt(i), 16777619)) >>> 0; return h; }
  /* t = {dsty (saved, if any), nmRaw / name}: the key, and where it came from */
  function of(t){
    if (!t) return {key:'bal', from:'none'};
    if (typeof t.dsty === 'string' && ST[t.dsty]) return {key:t.dsty, from:'saved'};
    var nm = typeof t.nmRaw === 'string' ? t.nmRaw : String(t.name == null ? '' : t.name);
    return {key:KEYS[hash(nm) % KEYS.length], from:'name'};
  }
  return {of:of, hash:hash, keys:KEYS, name:function(k){ return ST[k][0]; }, line:function(k){ return ST[k][1]; }};
})();

/* the rest of what the phone knows about a team: the personality line and, for a team a person owns, YOUR PLAYERS */
function teamExtrasCard(main, m, t){
  if (!t) return;
  var ph = SCOUT.phrases(t.sty);
  main.appendChild(el('p', {class:'note', id:'persLine'}, [el('b', null, 'PERSONALITY: '), ph.length ? ph.join(', ') : 'NO SPECIAL HABITS (THE DEFAULT)']));
  var ds = DSTY.of(t);
  main.appendChild(el('p', {class:'note', id:'dstyLine'}, [el('b', null, 'DEFENSIVE STYLE: '), DSTY.name(ds.key) + '. ' + DSTY.line(ds.key) + (ds.from === 'saved' ? ' (SAVED WITH THE LEAGUE)' : ' (WORKED OUT FROM THE TEAM NAME, THE SAME AS ON THE PHONE)')]));
  var y = t.x && t.x.yp;
  if (y && y.s < m.season){
    var cap = function(a, f){ return a.slice(0, 6).map(f).join(', ') + (a.length > 6 ? ' AND ' + (a.length - 6) + ' MORE' : ''); };
    var row = function(h, a, f){ return a.length ? el('div', {class:'rry'}, [el('b', {class:'rryh'}, h + ' '), cap(a, f)]) : null; };
    var nm = function(x){ return x[0] + ' ' + x[1]; };
    var kids = [el('h3', null, 'YOUR PLAYERS: WHAT THE OFFSEASON DID'), row('BETTER', y.up, function(x){ return nm(x) + ' +' + x[2].toFixed(1); }), row('WORSE', y.dn, function(x){ return nm(x) + ' -' + (-x[2]).toFixed(1); }),
      row('RETIRED', y.rt, function(x){ return nm(x) + ' (' + x[2] + ')'; }), row('ROOKIES', y.rk, function(x){ return nm(x) + ' ' + x[2] + '/5'; })].filter(Boolean);
    if (kids.length === 1) kids.push(el('p', {class:'note'}, 'NOBODY CHANGED MUCH THIS OFFSEASON.'));
    kids.push(el('p', {class:'note'}, 'SEASON ' + (y.s + 1) + '. The roster below has everyone.'));
    main.appendChild(el('div', {class:'panel', id:'yourPlayers'}, kids));
  }
}
