/* ---------- HQ 0.46 (board #593): MY TEAM on HQ, look only. The phone (v5.95, its mte.js) keeps a league team's new uniforms in ONE map of the wardrobe, wd.k:
   {u: the one worn, e: the third color, me: [season, rank] emblem at midfield, L: [uniform...], f: {lg logo (-1 = the wing), on: the field was picked, ez, mid, fl, em}}.
   One uniform: n name; helmet hc hs sp sn sc hm hl he; jersey jc js jt jn je; pants pc ps pt; socks kc kt; gloves gc; shoes zc.
   v6.29 on: h2 j2 p2 a pattern's own second color (helmet, jersey, pants), as and ks the stripes of sleeves and socks, ac the sleeve stripes' color. Every value comes from a friend's phone, so each is checked here.
   The art is src/teamart.js, a byte copy of the game's file (PPTEAM). A picture is always an <img> with an SVG in it: it runs no code. ---------- */
var KIT = (function(){
  var HEX = /^#[0-9a-f]{6}$/i, MAXU = 6, INK = '#17191f', WHITE = '#f4f4f8';
  var LOGOS = [['M', 'LETTER'], ['star', 'STAR'], ['ball', 'BALL'], ['dia', 'DIAMOND'], ['plus', 'PLUS'], ['peak', 'PEAK'], ['bolt', 'BOLT'], ['spark', 'SPARK'], ['shield', 'SHIELD'], ['burst', 'BURST'], ['crown', 'CROWN'], ['crest', 'CREST']];
  var MID = ['NONE', 'PANTHER', 'MONOGRAM', 'STAR', 'SHIELD'], EZ = ['STRIPES', 'SOLID', 'SLASHES', 'CHEVRONS', 'CHECKER', 'DIAMONDS'];
  var RANKS = ['COPPER', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'ALL-PRO', 'LEGEND', 'HALL OF FAME'];
  var LINES = [['none', 'NO STRIPE'], ['one', 'ONE STRIPE'], ['two', 'TWO STRIPES'], ['three', 'THREE STRIPES'], ['wide', 'WIDE STRIPE'], ['half', 'HALF AND HALF']];
  var P = {star:'M0 -10 L2.9 -3.1 L9.5 -3.1 L4.3 1.2 L5.9 8.1 L0 4.2 L-5.9 8.1 L-4.3 1.2 L-9.5 -3.1 L-2.9 -3.1 Z', dia:'M0 -10 L8 0 L0 10 L-8 0 Z', plus:'M-3 -10 H3 V-3 H10 V3 H3 V10 H-3 V3 H-10 V-3 H-3 Z', peak:'M-10 8 L0 -9 L10 8 Z',
    bolt:'M2 -10 L-7 2 H-1 L-3 10 L7 -3 H1 Z', spark:'M0 -10 L2.5 -2.5 L10 0 L2.5 2.5 L0 10 L-2.5 2.5 L-10 0 L-2.5 -2.5 Z', shield:'M0 -10 L8 -7 V0 C8 5 4 8 0 10 C-4 8 -8 5 -8 0 V-7 Z',
    burst:'M0 -10 L2 -4 L7 -7 L4 -2 L10 0 L4 2 L7 7 L2 4 L0 10 L-2 4 L-7 7 L-4 2 L-10 0 L-4 -2 L-7 -7 L-2 -4 Z', crown:'M-9 6 L-10 -6 L-5 -1 L0 -9 L5 -1 L10 -6 L9 6 Z'};
  function isMap(o){ return !!o && typeof o === 'object' && !Array.isArray(o); }
  function hx(v, d){ return typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : d; }
  function nameOf(list, id){ for (var i = 0; i < list.length; i++) if (list[i][0] === id) return list[i][1]; return null; }
  function pick(list, id, d){ return typeof id === 'string' && nameOf(list, id) ? id : d; }
  function whole(v, a, b, d){ return Number.isInteger(v) && v >= a && v <= b ? v : d; }
  function em(x){ return Array.isArray(x) && Number.isInteger(x[0]) && x[0] >= 0 && x[0] < 50 && Number.isInteger(x[1]) && x[1] >= 0 && x[1] < 10 ? [x[0], x[1]] : null; }
  function one(u, i){
    if (!isMap(u) || !hx(u.hc) || !hx(u.jc) || !hx(u.pc)) return null;
    var sc = Array.isArray(u.sc) ? u.sc : [];
    return {n:(typeof u.n === 'string' ? u.n : '').toUpperCase().replace(/[^A-Z0-9 ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 8) || 'ALT ' + (i + 1),
      hc:hx(u.hc), hs:pick(PPTEAM.STYLES, u.hs, 'solid'), sp:pick(PPTEAM.STRIPES, u.sp, 'none'), sn:whole(u.sn, 1, 3, 1), sc:[0, 1, 2].map(function(j){ return hx(sc[j], INK); }), hm:hx(u.hm, '#cfd3dc'), hl:hx(u.hl, WHITE), he:em(u.he),
      jc:hx(u.jc), js:pick(PPTEAM.STYLES, u.js, 'solid'), jt:hx(u.jt, WHITE), jn:hx(u.jn, WHITE), je:em(u.je),
      pc:hx(u.pc), ps:pick(PPTEAM.STYLES, u.ps, 'solid'), pt:hx(u.pt, hx(u.jc)), kc:hx(u.kc, hx(u.jc)), kt:hx(u.kt, WHITE), gc:hx(u.gc, WHITE), zc:hx(u.zc, INK),
      h2:hx(u.h2), j2:hx(u.j2), p2:hx(u.p2), ac:hx(u.ac), as:pick(LINES, u.as), ks:pick(LINES, u.ks)};
  }
  /* the checked look of a wardrobe, or null (no new look, or a broken one: the plain uniforms are shown as before) */
  function read(wd){
    var k = isMap(wd) ? wd.k : null; if (!isMap(k) || !Array.isArray(k.L)) return null;
    var L = [], at = {};
    k.L.slice(0, MAXU).forEach(function(u, i){ var x = one(u, i); if (x){ at[i] = L.length; L.push(x); } });
    if (!L.length) return null;
    /* which one is worn: the wardrobe's own choice wins (his own uniforms stand after the built ones, in the same order); it can also be a plain one, picked on the page before a game */
    var u = whole(k.u, 0, MAXU - 1, 0), sel = wd.sel, j = Array.isArray(wd.jersey) ? wd.jersey : [], own = -1;
    for (var i = 0; i < j.length && own < 0; i++) if (j[i] && j[i].o) own = i;
    if (isMap(sel) && own >= 0){ var s = ['helmet', 'jersey', 'pants', 'socks'].map(function(c){ return sel[c] | 0; }); u = s.every(function(v){ return v === s[0]; }) ? s[0] - own : -1; }
    var f = isMap(k.f) ? k.f : {}, o = {u:u in at ? at[u] : -1, e:hx(k.e, WHITE), me:em(k.me), L:L, lg:whole(f.lg, -1, LOGOS.length - 1, -1), field:null};
    if (f.on) o.field = {ez:isMap(f.x) && f.x.ez === 'none' ? 'NONE' : EZ[whole(f.ez, 0, 5, 0)],   /* HQ 0.48 (#661): NONE is saved as ez 0 with x.ez 'none' */
       mid:f.em === true && o.me ? null : MID[whole(f.mid, 0, 4, 3)]};
    return o;
  }
  function gap(a, b){ var l = function(h){ var n = parseInt(h.slice(1), 16); return ((n >> 16) & 255) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11; }; return Math.abs(l(a) - l(b)); }
  function logo(i, x, y, r, c, letter){
    var k = LOGOS[i][0], tr = 'transform="translate(' + x + ' ' + y + ') scale(' + r / 10 + ')"', g;
    if (k === 'M') g = '<text ' + tr + ' x="0" y="5" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="15" fill="' + c + '">' + (String(letter || '').toUpperCase().replace(/[^A-Z0-9]/g, '')[0] || 'M') + '</text>';
    else if (k === 'ball') g = '<g ' + tr + '><ellipse rx="10" ry="6.5" fill="' + c + '" transform="rotate(-25)"/><path d="M-4 2 L4 -2 M-2 -1.5 L-1 1.5 M1 -2.5 L2 .5" stroke="#000" stroke-opacity=".45" stroke-width="1.4" fill="none"/></g>';
    else if (k === 'crest') g = '<g ' + tr + '><circle r="10" fill="#f2c230" stroke="#7d5a05" stroke-width="1.5"/><polygon points="0,-7 6,-2 4,6 -4,6 -6,-2" fill="#e33333" stroke="#6e0f0f"/></g>';
    else g = '<path ' + tr + ' d="' + P[k] + '" fill="' + c + '"/>';
    return '<g stroke="#0b0b12" stroke-width="1.1" stroke-linejoin="round">' + g + '</g>';
  }
  /* ----- the ranked seasons' emblems: files beside the page (seasons/, the game's own); without them the words are enough ----- */
  var SEA = {tab:null, art:{}, wait:null};
  function get(f){ return fetch('seasons/' + f).then(function(r){ if (!r.ok) throw new Error('no file'); return r.json(); }); }
  function load(list){          /* list = emblems; resolves when what can be had is here; never rejects */
    if (typeof fetch !== 'function' || !/^https?:$/.test(location.protocol)) return Promise.resolve(false);
    SEA.wait = SEA.wait || get('current.json').then(function(o){ if (Array.isArray(o.seasons)) SEA.tab = o.seasons.slice(0, 50); }).catch(function(){ SEA.wait = null; });
    return Promise.resolve(SEA.wait).then(function(){ return Promise.all(list.map(function(m){ var f = fileOf(m[0]); if (!f || SEA.art[f]) return null;
      return get(f).then(function(o){ if (Array.isArray(o.ranks) && o.ranks.length === 10 && isMap(o.letters)) SEA.art[f] = o; }).catch(function(){}); })); }).then(function(){ return true; });
  }
  function fileOf(i){ if (!SEA.tab) return null; for (var k = Math.min(i, SEA.tab.length - 1); k >= 0; k--){ var f = SEA.tab[k] && SEA.tab[k].art; if (typeof f === 'string' && /^s\d\d(-[a-z0-9]{1,8})?\.json$/.test(f)) return f; } return null; }
  function emName(m){ var e = SEA.tab && SEA.tab[m[0]], nm = e && typeof e.name === 'string' ? ' ' + e.name.slice(0, 24) : ''; return RANKS[m[1]] + ', SEASON ' + (m[0] + 1) + nm; }
  /* the letters of an emblem are shapes in the art file (the game's sea.js seaText) */
  function letters(s, G){
    return s.replace(/<text([^>]*)>([^<]*)<\/text>/g, function(all, a, t){
      function at(k, d){ var q = a.match(new RegExp(' ' + k + '="([^"]*)"')); return q ? q[1] : d; }
      var T = G[at('f') ? 'R' : 'U'], z = +at('font-size') / 100, ls = +at('letter-spacing', 0), sw = +at('stroke-width', 0), w = 0, i, c, o = '';
      for (i = 0; i < t.length; i++) w += T[t[i]][0] * z + ls;
      var x = +at('x') - w / 2, y = +at('y');
      for (i = 0; i < t.length; i++){ c = T[t[i]]; if (c[1]) o += '<path transform="translate(' + x.toFixed(2) + ' ' + y + ') scale(' + z + ')" d="' + c[1] + '"/>'; x += c[0] * z + ls; }
      return '<g' + a.replace(/ (x|y|f|font-size|letter-spacing|stroke-width)="[^"]*"/g, '') + (sw ? ' stroke-width="' + (sw / z).toFixed(1) + '"' : '') + '>' + o + '</g>';
    });
  }
  function crest(m){
    var A = m && SEA.art[fileOf(m[0])]; if (!A) return null;
    try { var p = 'e' + m[0] + 'r' + m[1] + '_';
      return PPTEAM.crest(letters(A.ranks[m[1]], A.letters).replace(/ id="([^"]+)"/g, ' id="' + p + '$1"').replace(/url\(#([^)]+)\)/g, 'url(#' + p + '$1)').replace(/href="#([^"]+)"/g, 'href="#' + p + '$1"'), m[1]);
    } catch (e){ return null; }
  }
  /* what the art file wants to know about one uniform of a team t with the look k */
  function team(u, k, t){
    var b = crest(u.he), art = k.lg < 0 ? '' : logo(k.lg, 49, 46, b ? 14 : 16, u.sp === 'half' && gap(u.hl, u.sc[0]) < 40 ? k.e : u.hl, t.name);
    return {c:[UF.full(t.col.c), UF.full(t.col.d), k.e], num:12, badge:b, patch:crest(u.je), skin:'#f1c9a0', helm:{c:u.hc, st:u.hs, two:u.h2, stripe:{id:u.sp, n:u.sn, cs:u.sc}, mask:u.hm, logo:u.hl, art:art},
      jer:{c:u.jc, st:u.js, two:u.j2, lines:u.as, band:u.ac, trim:u.jt, num:u.jn}, pan:{c:u.pc, st:u.ps, two:u.p2, stripe:u.pt}, sock:{lines:u.ks, c:u.kc, stripe:u.kt}, glove:u.gc, cuff:u.jt, shoe:u.zc};
  }
  function src(u, k, t){ try { return 'data:image/svg+xml,' + encodeURIComponent(PPTEAM.player(team(u, k, t), 'b', 200).replace(' width="200"', ' width="400" height="600"')); } catch (e){ return ''; } }
  function emblems(k){ var o = k.me && k.field && !k.field.mid ? [k.me] : []; k.L.forEach(function(u){ if (u.he) o.push(u.he); if (u.je) o.push(u.je); }); return o; }
  return {read:read, src:src, load:load, emblems:emblems, emName:emName, LOGOS:LOGOS, lines:function(id){ return id ? ' ' + nameOf(LINES, id) : ''; }, style:function(id){ return nameOf(PPTEAM.STYLES, id); }, stripe:function(id){ return nameOf(PPTEAM.STRIPES, id); }};
})();

/* the uniforms a person made on his phone's MY TEAM screen: big players, the worn one marked */
function kitBlock(t, k){
  var names = [];
  function emWord(m){ var s = el('span', null, KIT.emName(m)); names.push([s, m]); return s; }
  function dot(c, w){ return el('span', {class:'kdot', style:'background:' + c, title:w + ' ' + c}); }
  function line(h, kids){ return el('div', null, [].concat.apply([el('b', null, h + ' ')], kids)); }
  function sty(id, two){ return id === 'solid' ? '' : [' ' + KIT.style(id) + ' ', two ? dot(two, 'second color') : '']; }
  var imgs = [], grid = el('div', {class:'kitg', id:'kitGrid'}, k.L.map(function(u, i){
    var im = el('img', {class:'kitp', src:KIT.src(u, k, t), width:'200', height:'300', alt:u.n + ' uniform of ' + t.name}); imgs.push([im, u]);
    return el('div', {class:'kit' + (i === k.u ? ' on' : ''), 'data-kit':u.n}, [im, el('b', {class:'kitn'}, u.n + (i === k.u ? ' (WORN)' : '')), el('div', {class:'note unip'}, [
      line('HELMET', [dot(u.hc, 'shell'), dot(u.hm, 'facemask'), sty(u.hs, u.h2), u.sp === 'none' ? '' : ' ' + KIT.stripe(u.sp) + (u.sp === 'half' || u.sp === 'split' ? '' : ' STRIPE')]),
      u.sp === 'none' ? null : line('HELMET STRIPE', u.sc.slice(0, u.sn).map(function(c){ return dot(c, 'stripe'); })),
      u.he ? line('ON THE HELMET', [emWord(u.he)]) : null,
      line('JERSEY', [dot(u.jc, 'main'), dot(u.jt, 'trim'), dot(u.jn, 'number'), sty(u.js, u.j2)]), u.as ? line('SLEEVES', [u.as === 'none' ? '' : dot(u.ac || u.jt, 'stripe'), KIT.lines(u.as)]) : null, u.je ? line('ON THE SLEEVE', [emWord(u.je)]) : null,
      line('PANTS', [dot(u.pc, 'main'), dot(u.pt, 'stripe'), sty(u.ps, u.p2)]), line('SOCKS', [dot(u.kc, 'main'), dot(u.kt, 'stripe'), KIT.lines(u.ks)]),
      line('GLOVES, SHOES', [dot(u.gc, 'gloves'), dot(u.zc, 'shoes')])])]);
  }));
  var f = k.field, out = [grid, el('div', {class:'note', id:'kitTeam'}, [line('TEAM COLORS', [dot(UF.full(t.col.c), 'main'), dot(UF.full(t.col.d), 'second'), dot(k.e, 'third')]), line('LOGO', [k.lg < 0 ? 'WING' : KIT.LOGOS[k.lg][1]]),
    f ? line('HOME FIELD', ['END ZONES ' + f.ez + ', MIDFIELD ', f.mid ? f.mid : emWord(k.me)]) : null])];
  var need = KIT.emblems(k);
  if (need.length) KIT.load(need).then(function(ok){ if (!ok) return; imgs.forEach(function(x){ if (x[1].he || x[1].je) x[0].setAttribute('src', KIT.src(x[1], k, t)); }); names.forEach(function(x){ x[0].textContent = KIT.emName(x[1]); }); });
  return out;
}
