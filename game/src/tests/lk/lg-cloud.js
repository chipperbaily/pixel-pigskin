/* ===== HQ CLOUD LAYER BEGIN =====
   lg-cloud.js - ONE shared file: HQ (hq.html) and the phone game embed it byte for byte. Version string just below.
   Plain JavaScript: no DOM, no SDK import. It needs these globals, set by the page (or by the emulator test):
   LGE (lg-engine.js), LGSTD (lg-std.js), STD = LGSTD.make(LGE), STD_RULES (the rules object the game embeds).
   1.2 (a linked FULL league) also needs FULL = LGFULL.make(LGSTD, LGE) (lg-full 1.4) for runFullStep; reading a Full league needs no lg-full.
   Three parts: (1) a thin ADAPTER over Firestore, (2) PURE functions that turn a Standard league into cloud documents and back,
   (3) the CLOUD OPERATIONS (create, resume, read) written against the adapter only. */

var LG_CLOUD_VERSION = 'lg-cloud 1.14 (a team somebody joined and left at once no longer comes back with its men of then; 1.13: other team on a player card in the account too; 1.12: A LEAGUE MOVES TO THE ACCOUNT also before its first playoff game, and a Full one again; 1.11: THE STORED TOP 25 STANDS when a league is opened; 1.10: NO FREE TRAINING for teams of people; 1.9: THE ORDER OF THE WEEKS: rules.sched and opts.sw; 1.8: A NEW 5-DIGIT CODE FOR AN OLD LEAGUE: renewCode, #616; 1.7: MOVE A PLAYED LEAGUE TO MY ACCOUNT: planPlayed + movePlayed write the league as it stands, its weeks and its history, all or nothing; THE SAVING VERSION: opts.av = ENV.av on every league-document write, and a newer opts.av refuses the write; 1.6 = v2.88 NO PLAYBOOK IN THE LEAGUE: the playbook encode/decode code and its limit are gone, humanExtras no longer returns plays/libv, an old pb in a team document is ignored and not carried over; v2.86 BOX SCORES: a sub document may carry bx = the box of the game as ONE JSON string, and the week document bx = a JSON string of the list of that week\'s boxes; old readers ignore it; 1.4 = HQ 0.17: college options: the Top 25 (pl) travels in the league document, conference playoffs add rounds; 1.3 = 5-digit league codes; 1.2 = linked FULL leagues; 1.1 = every field of a phone Standard league)';
var CLOUD_SDK_VERSION = '10.14.1';           /* the same Firebase web SDK version the game loads */
var CLOUD_FORMAT = 1;                        /* meta.v of the OLD layout (one document per team, 8 teams) */
var CLOUD_FORMAT_BIG = 2;                    /* meta.v of the NEW layout (meta.lay === 2): one league document + one document per HUMAN team */
/* the league code (HQ 0.16): NEW leagues get 5 digits, 10000 to 99999 (the same shape as an online room code). Leagues made before keep their 6
   characters [A-HJKMNP-Z2-9] (HQ's own draw also left out B, S and Z), and those codes work as before: reading, listing and opening accept BOTH shapes. */
var CODE_ALPHABET = 'ACDEFGHJKMNPQRTUVWXY23456789';      /* the OLD 6-character draw; kept for older callers, no longer used to make a code */
var CODE_RULE_OLD = /^[A-HJKMNP-Z2-9]{6}$/;
var CODE_RULE_NEW = /^[1-9][0-9]{4}$/;
var CODE_RULE = /^([A-HJKMNP-Z2-9]{6}|[1-9][0-9]{4})$/;
var CODE_HINT = 'A league code has 5 numbers (for example 48213).';
var LG_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
var NTEAMS = 8;                              /* the OLD layout's team count (and the default of a league without meta.n) */
var NG_OLD = 14;                             /* regular-season weeks of the 8-team league */

var ENV = {
  now: function(){ return Date.now(); },
  ints: function(n){ var a = new Uint32Array(n); globalThis.crypto.getRandomValues(a); return a; }
};
function randStr(alpha, n){
  var out = '', lim = 4294967296 - (4294967296 % alpha.length);
  while (out.length < n){ var a = ENV.ints(n); for (var i = 0; i < a.length && out.length < n; i++) if (a[i] < lim) out += alpha.charAt(a[i] % alpha.length); }
  return out;
}
ENV.code = function(){ return randStr('123456789', 1) + randStr('0123456789', 4); };      /* 5 digits, no leading 0: 90000 codes */
ENV.lg = function(){ return randStr(LG_ALPHABET, 20); };
ENV.rs = function(){ return ENV.ints(1)[0] >>> 0; };
/* 1.7: the version of the program that writes (the game sets LNC.ENV.av = APP_VERSION, e.g. '3.76' or '3.76-beta'; at most 12 characters). Empty (HQ, the tests) = no stamp and no check. */
ENV.av = '';

/* ---------- errors ---------- */
function CloudError(kind, text, cause){ var e = new Error(text); e.kind = kind; e.cause = cause || null; e.cloud = true; return e; }
function classify(e){
  if (e && e.cloud) return e.kind;
  var c = String((e && (e.code || e.name)) || ''), m = String((e && e.message) || '');
  if (/permission-denied|PERMISSION_DENIED/i.test(c + ' ' + m)) return 'denied';
  if (/resource-exhausted|quota/i.test(c + ' ' + m)) return 'quota';
  if (/already-exists/i.test(c)) return 'exists';
  if (/unauthenticated/i.test(c)) return 'denied';
  if (/unavailable|deadline-exceeded|network|offline|failed to fetch|timeout/i.test(c + ' ' + m)) return 'net';
  return 'other';
}
function kindText(kind){
  if (kind === 'denied') return 'The cloud refused this. Either you are not signed in the right way (the commissioner tools need a Google sign-in), or the rules for linked leagues are not published yet, or this change is not allowed.';
  if (kind === 'quota') return 'The free daily limit of the cloud was reached. Nothing is lost; try again tomorrow.';
  if (kind === 'net') return 'The connection to the cloud failed. Check the internet connection and try again.';
  return 'The cloud reported a problem.';
}
function cloudMsg(e){ return e && e.cloud && e.kind !== 'other' && e.message ? e.message : (kindText(classify(e)) + (e && e.message && classify(e) === 'other' ? ' (' + e.message + ')' : '')); }

/* ---------- (1) the adapter over the Firestore SDK (modular API: X = firebase-firestore) ---------- */
/* paths are plain strings 'lgs/ID/teams/3'. Every call returns plain data: { id, exists, data } and so on. */
function makeSdkAdapter(X, db){
  function ref(p){ return X.doc(db, p); }
  function snap(s){ var ex = s.exists(); return { id: s.id, exists: ex, data: ex ? s.data() : null }; }
  function applyOp(w, o){
    if (o.op === 'set') w.set(ref(o.path), o.data);
    else if (o.op === 'update') w.update(ref(o.path), o.data);
    else if (o.op === 'delete') w.delete(ref(o.path));
    else throw new Error('hq: unknown batch op ' + o.op);
    return w;
  }
  return {
    get: function(p){ return X.getDoc(ref(p)).then(snap); },
    list: function(p){ return X.getDocs(X.collection(db, p)).then(function(s){ return s.docs.map(function(d){ return { id: d.id, data: d.data() }; }); }); },
    listWhere: function(p, field, value){ return X.getDocs(X.query(X.collection(db, p), X.where(field, '==', value))).then(function(s){ return s.docs.map(function(d){ return { id: d.id, data: d.data() }; }); }); },
    set: function(p, data){ return X.setDoc(ref(p), data); },
    update: function(p, data){ return X.updateDoc(ref(p), data); },
    del: function(p){ return X.deleteDoc(ref(p)); },
    batch: function(ops){ var b = X.writeBatch(db); ops.forEach(function(o){ applyOp(b, o); }); return b.commit(); },
    transaction: function(fn){
      return X.runTransaction(db, function(t){
        return fn({
          get: function(p){ return t.get(ref(p)).then(snap); },
          set: function(p, data){ t.set(ref(p), data); },
          update: function(p, data){ t.update(ref(p), data); },
          del: function(p){ t.delete(ref(p)); }
        });
      });
    },
    onSnapshot: function(p, cb, errCb){ return X.onSnapshot(ref(p), function(s){ cb(snap(s)); }, errCb || function(){}); }
  };
}

/* ---------- (2) pure functions: Standard league <-> cloud documents ---------- */
function bad(msg){ return CloudError('data', 'hq: ' + msg); }
function cleanName(s){
  s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  if (!s) throw CloudError('bad', 'Give the league a name.');
  if (s.length > 40) throw CloudError('bad', 'A league name can have at most 40 characters.');
  return s;
}
/* a player in the cloud: the same fields, but the career lines `cr` are FLAT [season, games, season, games ...]
   (Firestore does not allow a list inside a list) */
function encPlayer(p){
  var cr = []; p.cr.forEach(function(x){ cr.push(x[0], x[1]); });
  var o = { id: p.id, nm: p.nm, ps: p.ps, sl: p.sl, rt: Object.assign({}, p.rt), ag: p.ag, pt: p.pt, xp: p.xp, st: p.st, cr: cr };
  if (p.tj > 0) o.tj = p.tj;      /* 1.13: his first season with this team (lg-full 1.10): without it his card showed MY records for the years he played elsewhere */
  return o;
}
function decPlayer(q, rules){
  var keys = rules.ratingKeys[q.ps];
  if (!keys || !q.rt || !Array.isArray(q.cr)) throw bad('a player record is damaged (' + q.id + ')');
  var rt = {};
  keys.forEach(function(k){ if (typeof q.rt[k] !== 'number') throw bad('a rating is missing (' + q.id + ' ' + k + ')'); rt[k] = q.rt[k]; });
  var cr = []; for (var i = 0; i + 1 < q.cr.length; i += 2) cr.push([q.cr[i], q.cr[i + 1]]);
  var o = { id: q.id, nm: q.nm, ps: q.ps, sl: q.sl, rt: rt, ag: q.ag, pt: q.pt, xp: q.xp, st: q.st, cr: cr };
  if (Number.isInteger(q.tj) && q.tj > 0) o.tj = q.tj;
  return o;
}
/* a team chunk. id is a STRING in the cloud (the candidate rules need it); rc is always the season-start zeros (the season's
   results come from the week documents); rtd = ["season:playerId", ...] the retired ids this chunk keeps for the league */
/* bl = the BASELINE ratings of every player as the commissioner wrote them: { playerId: [rating values in rules.ratingKeys order] }.
   The slot owner may change only ro, cr and up (candidate rules), so bl is what the audit compares the roster with. */
function blOf(ro, rules){
  var bl = {};
  ro.forEach(function(p){ bl[p.id] = rules.ratingKeys[p.ps].map(function(k){ return p.rt[k]; }); });
  return bl;
}
/* ---------- lg-cloud 1.1: the look and the personality of a team (every team), the playbook, YOUR PLAYERS, options (a human team) ----------
   sty = the team personality record (absent = the default). lo = { wd: wardrobe } (absent = the standard uniforms built from the colors).
   Both ride on the team record in the league document (computer teams) or in the team document (human teams). A league without them reads with today's defaults. */
function jcopy(x){ return x == null ? x : JSON.parse(JSON.stringify(x)); }
function lookOf(t){
  var o = {};
  if (t.sty && typeof t.sty === 'object' && !Array.isArray(t.sty)) o.sty = jcopy(t.sty);
  if (t.lo && t.lo.wd && typeof t.lo.wd === 'object') o.lo = { wd: jcopy(t.lo.wd) };
  return o;
}
function encTeam(t, rtd, up, rules){
  rules = rules || STD_RULES;
  var d = { id: String(t.id), nm: t.nm, cf: t.cf, dv: t.dv, ow: t.ow, lk: { c: t.lk.c, d: t.lk.d }, cr: t.cr, ed: t.ed,
    rc: [0, 0, 0, 0, 0], ro: t.ro.map(encPlayer), rtd: (rtd || []).slice(), bl: blOf(t.ro, rules) };
  if (up && up.length) d.up = up.slice();
  return Object.assign(d, lookOf(t));
}
/* ---------- the two layouts ----------
   LAYOUT 1 (old, never converted): lgs/{lg} = meta, lgs/{lg}/teams/0..7 = one chunk per team, 8 teams.
   LAYOUT 2 (every new league, any shape; meta.lay === 2): lgs/{lg} = the LEAGUE DOCUMENT: the meta plus ts = { "<idx>": team } for every team the computer runs,
   plus rtd (retired ids) and, for a shaped league, shape. lgs/{lg}/teams/{idx} exists only for a team a PERSON owns (written by that person; the commissioner
   rewrites it in the offseason). A team is human when its slot exists. meta.n is the team count (slots 0..n-1). */
function layoutOf(meta){ return meta && meta.lay === 2 ? 2 : 1; }
function teamCount(meta){ return layoutOf(meta) === 2 ? meta.n : NTEAMS; }
function weeksOf(meta){ return layoutOf(meta) === 2 && meta.shape ? meta.shape.games : NG_OLD; }
/* playoff rounds of a league: 2 for the 8-team league (semifinals, final); a shape: lg-std's own count (LGSTD.rounds, lg-std 1.6): the conference rounds (shape.cp) PLUS
   log2 of the bracket size, +1 when there are two brackets. The count of a league with conference playoffs is NOT log2 of the bracket size. */
function roundsOf(meta){
  var sh = layoutOf(meta) === 2 && meta.shape ? meta.shape : null;
  if (!sh) return 2;
  if (typeof LGSTD.rounds === 'function') return LGSTD.rounds(sh);
  var perB = sh.po / sh.br, P = 1, k = 0;                        /* an lg-std before 1.6 (no conference playoffs) */
  while (P < perB){ P *= 2; k++; }
  return k + (sh.br === 2 ? 1 : 0);
}
/* a computer-run team inside the league document: no baseline, no retired list, no audit list */
function encTeamLite(t){
  return Object.assign({ id: String(t.id), nm: t.nm, cf: t.cf, dv: t.dv, ow: t.ow, lk: { c: t.lk.c, d: t.lk.d }, cr: t.cr, ed: t.ed, rc: [0, 0, 0, 0, 0], ro: t.ro.map(encPlayer) }, lookOf(t));
}
/* the other way: a human team document back to the lite form (keeps the roster as the owner left it) */
function liteOfDoc(d){
  return Object.assign({ id: String(d.id), nm: d.nm, cf: d.cf, dv: d.dv, ow: d.ow, lk: { c: d.lk.c, d: d.lk.d }, cr: d.cr, ed: d.ed, rc: [0, 0, 0, 0, 0], ro: d.ro.map(function(q){ return Object.assign({}, q); }) }, lookOf(d));
}
/* a friend takes a computer team: his team document is a copy of the league document's team plus the audit baseline */
function humanDocOf(lite, rules){
  var d = Object.assign({}, lite, { rtd: [], bl: blOf(lite.ro, rules) });
  return d;
}
function decTeam(d, rules, idx){
  if (!d || String(d.id) !== String(idx) || !Array.isArray(d.ro) || !d.lk) throw bad('team chunk ' + idx + ' is damaged or missing');
  return Object.assign({ id: idx, nm: d.nm, cf: d.cf, dv: d.dv, ow: d.ow, lk: { c: d.lk.c, d: d.lk.d }, cr: d.cr, ed: d.ed, rc: [0, 0, 0, 0, 0],
    ro: d.ro.map(function(q){ return decPlayer(q, rules); }) }, lookOf(d));
}
/* ---------- the human team's own extras (lg-cloud 1.1) ----------
   (lg-cloud 1.6: the playbook pb is gone from the league. It lives in the account, users/{uid}/playbook/book. An old pb in a team document is ignored and the owner's phone removes it.)
   yp = YOUR PLAYERS after an offseason (rows as MAPS: Firestore has no list inside a list), pv = { playerId: last season's overall }
   stx = { relief, drv } the league options of the phone (S.stx) */
function encYp(y){
  if (!y || typeof y !== 'object') return null;
  var f = function(a, g){ return (a || []).map(g); };
  return { s: y.s | 0, up: f(y.up, function(x){ return { p: x[0], n: x[1], d: x[2] }; }), dn: f(y.dn, function(x){ return { p: x[0], n: x[1], d: x[2] }; }),
    rt: f(y.rt, function(x){ return x[5] ? { p: x[0], n: x[1], a: x[2], c: 1 } : { p: x[0], n: x[1], a: x[2] }; }), rk: f(y.rk, function(x){ return { p: x[0], n: x[1], g: x[2] }; }) };
}
function decYp(d){
  if (!d || typeof d !== 'object' || !Array.isArray(d.up)) return null;
  var f = function(a, g){ return (a || []).map(g); };
  return { s: d.s | 0, up: f(d.up, function(x){ return [x.p, x.n, x.d]; }), dn: f(d.dn, function(x){ return [x.p, x.n, x.d]; }),
    rt: f(d.rt, function(x){ return x.c ? [x.p, x.n, x.a, null, null, 1] : [x.p, x.n, x.a]; }), rk: f(d.rk, function(x){ return [x.p, x.n, x.g]; }) };
}
/* a human team document -> the extras the phone keeps next to the league (S.yp, S.pv, S.stx); every one may be null/absent */
function humanExtras(d){
  d = d || {};
  return { yp: decYp(d.yp), pv: d.pv && typeof d.pv === 'object' ? jcopy(d.pv) : null,
    stx: d.stx && typeof d.stx === 'object' ? jcopy(d.stx) : null };
}
/* YOUR PLAYERS (the phone's stdSnap / stdYourSet, the same arithmetic): snap = the roster BEFORE the offseason { id: [ps, nm, age, overall] } */
function stdStarsOf(pt){ return pt < 3.8 ? 1 : pt < 4.4 ? 2 : pt < 5.2 ? 3 : pt < 6 ? 4 : 5; }
function snapOf(t){
  var o = {}; t.ro.forEach(function(p){ o[p.id] = [p.ps, p.nm, p.ag | 0, Math.round(STD.overall(p) * 100) / 100]; }); return o;
}
function yourSet(snap, t, season){
  var up = [], dn = [], rk = [], pv = {}, ids = {};
  t.ro.forEach(function(p){ ids[p.id] = 1; });
  Object.keys(snap).forEach(function(id){ pv[id] = snap[id][3]; });
  t.ro.forEach(function(p){
    var o = snap[p.id];
    if (!o){ rk.push([p.ps, p.nm, stdStarsOf(p.pt)]); return; }
    var d = Math.round((STD.overall(p) - o[3]) * 10) / 10;
    if (d >= 0.1) up.push([p.ps, p.nm, d]); else if (d <= -0.1) dn.push([p.ps, p.nm, d]);
  });
  var rt = Object.keys(snap).filter(function(id){ return !ids[id]; }).map(function(id){ return [snap[id][0], snap[id][1], snap[id][2] + 1]; });      /* 1.9: his age when he retired (the snapshot is from before his birthday) */
  up.sort(function(a, b){ return b[2] - a[2]; }); dn.sort(function(a, b){ return a[2] - b[2]; });
  return { pv: pv, yp: { s: season, up: up, dn: dn, rt: rt, rk: rk } };
}
/* injuries: meta.inj = the setting ('LOW' | 'NORMAL'; absent = OFF), meta.hurt = { "<team idx>": { "<player id>": games still out } } at the stored week */
function hurtOf(L){
  var h = {};
  if (!L.inj) return h;
  L.teams.forEach(function(t, i){ t.ro.forEach(function(p){ if (p.ou > 0){ (h[String(i)] = h[String(i)] || {})[p.id] = p.ou | 0; } }); });
  return h;
}
function applyHurt(L, hurt){
  STD.healAll(L);
  Object.keys(hurt || {}).forEach(function(k){
    var t = L.teams[Number(k)]; if (!t || !hurt[k] || typeof hurt[k] !== 'object') return;
    t.ro.forEach(function(p){ var v = hurt[k][p.id]; if (Number.isInteger(v) && v >= 1 && v <= 4) p.ou = v; });
  });
}
function rtdStrings(pairs){ return pairs.map(function(x){ return x[0] + ':' + x[1]; }); }
function rulesOf(meta){
  var r = typeof meta.rules === 'string' ? JSON.parse(meta.rules) : meta.rules;
  if (!r || !r.ratingKeys) throw bad('the league rules are missing');
  return r;
}
function metaOf(L, uid, now){
  return { v: CLOUD_FORMAT, nm: L.nm, rs: L.rs, season: L.ssn, wk: L.wk, ph: L.ph, rules: JSON.stringify(L.rules), commish: uid,
    opts: avOpts({}), hold: false, ovr: [], updatedAt: now };
}
/* the league document of layout 2: the meta + every team (all of them are computer-run at creation) */
function metaOf2(L, uid, now){
  var ts = {}; L.teams.forEach(function(t, i){ ts[String(i)] = encTeamLite(t); });
  var m = { v: CLOUD_FORMAT_BIG, lay: 2, n: L.teams.length, nm: L.nm, rs: L.rs, season: L.ssn, wk: L.wk, ph: L.ph, rules: JSON.stringify(L.rules), commish: uid,
    opts: avOpts({}), hold: false, ovr: [], updatedAt: now, ts: ts, rtd: rtdStrings(L.rtd) };
  if (L.shape) m.shape = JSON.parse(JSON.stringify(L.shape));
  if (L.pl) m.pl = jcopy(L.pl);                       /* 1.4: the Top 25 (lg-std 1.6, leagues with no ties): { w: weeks counted, r: team ids best first, p: the list a week ago } */
  if (L.cx) m.cx = jcopy(L.cx);                       /* 1.1: renamed conference / division of the 8-team league */
  if (L.inj === 'LOW' || L.inj === 'NORMAL'){ m.inj = L.inj; m.hurt = hurtOf(L); }   /* 1.1: the injury setting and who is out */
  if (L.dp === 'full') Object.assign(m, fullFields(L));                              /* 1.2: dp, the free-agent pool, the draft */
  return m;
}
/* ---------- lg-cloud 1.2: a FULL league in the league document ----------
   dp = 'full'; fa = the pool (players, encPlayer); dr = the offseason record while ph is dr / fa / cut: { s: the season being closed, ord: draft order (team indexes),
   pk: ["team:playerId", ...] the picks so far (a list inside a list is not allowed in Firestore), dn: teams done in the current stage, cls: the prospects left }.
   Every team keeps its 40+ players in ts (computer) or in its team document (human). A human team document may carry of = his entries for THIS offseason:
   { s: season, dr: [prospect ids, best first] (a WISH LIST), fa: [pool player ids, best first] (a wish list), cut: [player ids] } (each key present = entry made). */
function drEnc(dr){
  return { s: dr.s, ord: dr.ord.slice(), pk: dr.pk.map(function(x){ return x[0] + ':' + x[1]; }), dn: dr.dn.slice(), cls: dr.cls.map(encPlayer) };
}
function drDec(d, rules){
  if (!d || !Array.isArray(d.ord) || !Array.isArray(d.pk) || !Array.isArray(d.cls)) throw bad('the draft record is damaged');
  return { s: d.s, ord: d.ord.slice(), pk: d.pk.map(function(x){ var j = String(x).indexOf(':'); return [Number(String(x).slice(0, j)), String(x).slice(j + 1)]; }),
    dn: (d.dn || []).slice(), cls: d.cls.map(function(q){ return decPlayer(q, rules); }) };
}
function fullFields(L){
  var o = { dp: 'full', fa: L.fa.map(encPlayer) };
  if (L.dr) o.dr = drEnc(L.dr);
  return o;
}
/* the phases of the Full offseason: the draft, free agency, the roster check (ph 'done' = the season is over, the offseason is not open yet) */
function isOffPhase(ph){ return ph === 'dr' || ph === 'fa' || ph === 'cut'; }
function inOffseason(meta){ return !!(meta && meta.dp === 'full' && isOffPhase(meta.ph)); }
/* the hist documents to read: the finished seasons, and in the Full offseason the season being closed too (its row is written when the offseason opens) */
function lastHist(meta){ return inOffseason(meta) ? meta.season : meta.season - 1; }
/* a short label for a screen: 8 TEAMS, 32 TEAMS (NFL), 60 TEAMS (COLLEGE), 12 TEAMS (CUSTOM) */
function sizeLabel(meta){
  var n = teamCount(meta), sh = layoutOf(meta) === 2 && meta.shape ? meta.shape : null;
  return n + ' TEAMS' + (sh && sh.k !== 'CUSTOM' ? ' (' + sh.k + ')' : (sh ? ' (CUSTOM)' : ''));
}
function weekKey(season, wk){ return season + '-' + wk; }
/* a finished week or playoff round as stored: rows are MAPS { a: home team, b: away team, pa: home points, pb: away points, src } */
function weekDocOf(rows, uid, now, bx){
  var d = { games: rows.map(function(r){ return { a: r.h, b: r.a, pa: r.sc[0], pb: r.sc[1], src: r.src }; }), by: uid, t: now };
  if (typeof bx === 'string' && bx) d.bx = bx;      /* v2.86: the boxes of the hand-played games of this week (one JSON string; the result rows keep their shape) */
  return d;
}
/* v2.86 BOX SCORES: the boxes (JSON strings, each a list [season, week, a, b, pa, pb, [Ta, Tb], [Pa, Pb]]) of the games whose result is used, joined into ONE JSON string for the week document.
   A box whose points differ from the result that is used is left out. At most BX_WEEK characters. Returns '' when there is nothing. */
var BX_WEEK = 39000;
function boxesOf(games){
  var out = [], len = 2;
  games.forEach(function(g){
    var u = g.use; if (!u || typeof u.bx !== 'string') return;
    var r; try { r = JSON.parse(u.bx); } catch (e) { return; }
    if (!Array.isArray(r) || r.length !== 8 || !Array.isArray(r[6]) || !Array.isArray(r[7])) return;
    var pa = (r[2] === g.h && r[3] === g.a) ? [r[4], r[5]] : (r[2] === g.a && r[3] === g.h) ? [r[5], r[4]] : null;
    if (!pa || pa[0] !== u.sc[0] || pa[1] !== u.sc[1]) return;
    if (len + u.bx.length + 1 > BX_WEEK) return;
    out.push(u.bx); len += u.bx.length + 1;
  });
  return out.length ? '[' + out.join(',') + ']' : '';
}
function gamesOfDoc(d){
  if (!d || !Array.isArray(d.games)) throw bad('a week document is damaged');
  return d.games.map(function(g){ return { h: g.a, a: g.b, sc: [g.pa, g.pb], src: g.src }; });
}
/* hist: one doc per finished season: { ch, ru, st: [ {w,l,t,pf,pa} x8 ], t } */
function histDocOf(row, now){
  return { ch: row.ch, ru: row.ru, st: row.st.map(function(x){ return { w: x[0], l: x[1], t: x[2], pf: x[3], pa: x[4] }; }), t: now };
}
function histRowOf(season, d){
  if (!d || !Array.isArray(d.st)) throw bad('a history document is damaged (season ' + season + ')');
  return { s: season, ch: d.ch, ru: d.ru, st: d.st.map(function(x){ return [x.w, x.l, x.t, x.pf, x.pa]; }) };
}

/* 1.9: a league played on the phone may have two weeks of its season changed round (a new season never opens against last season's first opponent, ssn.js).
   The schedule here is made again from the seed, so such a league could not be moved to an account (about 1 QUICK LEAGUE season in 6). opts.sw = [season, k]
   says so (opts is the league's free map): week 1 and week k + 1 of that season are changed round. Any other season ignores it. */
function swapWeeks(sch, sw, season){ if (Array.isArray(sw) && sw[0] === season && sw[1] > 0 && sw[1] < sch.length){ var t = sch[0]; sch[0] = sch[sw[1]]; sch[sw[1]] = t; } }
function weekSwapOf(L){
  var b = LGSTD.parts.scheduleFor(L.shape || null, STD.stream(L.rs, L.ssn, LGSTD.parts.K.SCHED), L.rules), w = L.sch.map(function(x){ return JSON.stringify(x); }), v = b.map(function(x){ return JSON.stringify(x); });
  if (w[0] === v[0]) return null;
  for (var k = 1; k < v.length; k++) if (w[0] === v[k] && w[k] === v[0]) return [L.ssn, k];
  return null;
}
/* Rebuild the league record L (the shape of lg-std 1.3) from the cloud documents. Nothing is simulated: the stored weeks are applied.
   meta = the meta doc (layout 1) or the league document (layout 2); teamDocs = the n team chunks (array, index = team); weekDocs = { 'season-week': doc };
   histDocs = { 'season': doc } */
function buildLeague(meta, teamDocs, weekDocs, histDocs){
  if (isMoving(meta)) throw CloudError('missing', MOVING_TEXT);      /* 1.7: a league whose move is not finished is not a league yet */
  var rules = rulesOf(meta), K = LGSTD.parts.K, season = meta.season, lay2 = layoutOf(meta) === 2, n = teamCount(meta), shape = lay2 && meta.shape ? meta.shape : null;
  weekDocs = weekDocs || {}; histDocs = histDocs || {};
  var teams = [], rtdAll = [];
  for (var i = 0; i < n; i++){
    var d = teamDocs[i];
    teams.push(decTeam(d, rules, i));
    if (!lay2) (d.rtd || []).forEach(function(s){ var j = s.indexOf(':'); rtdAll.push({ s: Number(s.slice(0, j)), id: s.slice(j + 1), ti: teams.length - 1, n: rtdAll.length }); });
  }
  if (lay2) (meta.rtd || []).forEach(function(s){ var j = s.indexOf(':'); rtdAll.push({ s: Number(s.slice(0, j)), id: s.slice(j + 1), ti: 0, n: rtdAll.length }); });
  rtdAll.sort(function(a, b){ return a.s - b.s || a.ti - b.ti || a.n - b.n; });
  var L = { v: 2, dp: 'std', fmt: 'p' + n, nm: meta.nm, id: 'L' + LGE.seedFor(meta.rs, 0, K.ID, 0).toString(36).slice(0, 5), cmr: null,
    ssn: season, wk: 0, ph: 'reg', burn: rules.league.burnIn,
    sch: shape ? LGSTD.parts.scheduleFor(shape, STD.stream(meta.rs, season, K.SCHED), rules) : LGSTD.parts.scheduleFor(null, STD.stream(meta.rs, season, K.SCHED), rules),
    po: null, hist: [], res: [], rs: meta.rs, rules: rules,
    rtd: rtdAll.map(function(x){ return [x.s, x.id]; }), teams: teams };
  swapWeeks(L.sch, meta.opts && meta.opts.sw, season);
  if (shape) L.shape = JSON.parse(JSON.stringify(shape));
  if (lay2 && meta.cx && typeof meta.cx === 'object') L.cx = jcopy(meta.cx);
  var savedPl = lay2 && meta.pl && typeof meta.pl === 'object' && Array.isArray(meta.pl.r) ? meta.pl : null;
  if (lay2 && (meta.inj === 'LOW' || meta.inj === 'NORMAL')) L.inj = meta.inj;          /* set BEFORE the weeks are applied: the engine's injury step runs with each week */
  var full = lay2 && meta.dp === 'full';
  if (full){ L.dp = 'full'; L.fa = (meta.fa || []).map(function(q){ return decPlayer(q, rules); }); L.dr = null; }
  Object.keys(histDocs).map(Number).sort(function(a, b){ return a - b; }).forEach(function(s){ L.hist.push(histRowOf(s, histDocs[s])); });
  if (savedPl && shape) L.plx = jcopy(savedPl);                /* 1.11: the stored Top 25 is there BEFORE the weeks are played again: worked out from today's rosters it broke a Full college league in its offseason (a team without a quarterback) and could change the field of a league with playoffs by rank */
  var nG = L.sch.length, w, applied = 0;
  for (w = 0; w < nG; w++){ var wd = weekDocs[weekKey(season, w)]; if (!wd) break; STD.applyWeek(L, gamesOfDoc(wd)); applied++; }
  for (w = applied; w < nG; w++) if (weekDocs[weekKey(season, w)]) throw bad('week ' + (applied + 1) + ' of season ' + season + ' is missing but a later week is stored');
  var r = 0;
  if (applied < nG) for (var q0 = 0; q0 < 8; q0++) if (weekDocs[weekKey(season, 100 + q0)]) throw bad('a playoff round is stored before the regular season is complete');
  while (weekDocs[weekKey(season, 100 + r)]){
    STD.applyPlayoffRound(L, gamesOfDoc(weekDocs[weekKey(season, 100 + r)]));
    r++;
  }
  for (var q = r + 1; q < r + 8; q++) if (weekDocs[weekKey(season, 100 + q)]) throw bad(q === 1 ? 'the final is stored without the semifinals' : 'a playoff round is stored without the one before it');
  if (L.inj && meta.hurt && typeof meta.hurt === 'object') applyHurt(L, meta.hurt);      /* what the commissioner stored is the truth (it also covers a setting changed mid-season) */
  delete L.plx;
  if (savedPl) L.pl = jcopy(savedPl);                          /* 1.4: the Top 25 as the commissioner stored it is the truth too (the replay worked it out from today's rosters; a league saved before lg-std 1.6 has none and keeps the worked-out one) */
  if (full && isOffPhase(meta.ph)){                                  /* 1.2: the offseason: the season's weeks are replayed (the season is over), then the stage and the draft record are set */
    if (L.ph !== 'done' || L.wk !== meta.wk) throw bad('the league says offseason ' + meta.ph + ' but the stored weeks give week ' + L.wk + ' (' + L.ph + ')');
    L.ph = meta.ph; L.dr = meta.dr ? drDec(meta.dr, rules) : null;
    if (!L.dr) throw bad('the draft record is missing');
    return L;
  }
  if (L.wk !== meta.wk || L.ph !== meta.ph) throw bad('the league says week ' + meta.wk + ' (' + meta.ph + ') but the stored weeks give week ' + L.wk + ' (' + L.ph + ')');
  return L;
}

/* ---------- (3) cloud operations ---------- */
var PATH = {
  meta: function(lg){ return 'lgs/' + lg; },
  team: function(lg, i){ return 'lgs/' + lg + '/teams/' + i; },
  teams: function(lg){ return 'lgs/' + lg + '/teams'; },
  slots: function(lg){ return 'lgs/' + lg + '/slots'; },
  slot: function(lg, i){ return 'lgs/' + lg + '/slots/' + i; },
  week: function(lg, season, wk){ return 'lgs/' + lg + '/weeks/' + weekKey(season, wk); },
  sub: function(lg, season, wk, team){ return 'lgs/' + lg + '/subs/' + season + '-' + wk + '-' + team; },
  hist: function(lg, season){ return 'lgs/' + lg + '/hist/' + season; },
  code: function(code){ return 'leagueCodes/' + code; }
};
function normCode(s){ return String(s == null ? '' : s).toUpperCase().replace(/[\s-]+/g, ''); }

/* a new league, planned but not written: a random rs, the league made by the shared lg-std (any shape: undefined = 8 teams, 'NFL', 'COLLEGE', a custom
   spec), then the documents. Every NEW league is layout 2 (opts.layout === 1 only makes the old layout, 8 teams, for the tests). */
function planCreate(name, uid, shapeSpec, opts){
  name = cleanName(name);
  var sh = STD.shapeOf(shapeSpec);
  if (!sh.ok) throw CloudError('bad', sh.msg || 'This league shape does not work.');
  var layout = opts && opts.layout === 1 ? 1 : 2;
  if (layout === 1 && sh.shape) throw CloudError('bad', 'The old layout only holds the 8-team league.');
  var rs = ENV.rs(), L = STD.makeLeague(rs, STD_RULES, STD.newCtx(), sh.shape);
  L.nm = name;
  return planOf(L, uid, ENV.lg(), ENV.now(), layout);
}
function planOf(L, uid, lg, now, layout){
  if (layout === 2) return { lg: lg, name: L.nm, rs: L.rs, uid: uid, code: null, done: false, layout: 2, nTeams: L.teams.length,
    meta: metaOf2(L, uid, now), chunks: [] };
  return { lg: lg, name: L.nm, rs: L.rs, uid: uid, code: null, done: false, layout: 1, nTeams: NTEAMS,
    meta: metaOf(L, uid, now),
    chunks: L.teams.map(function(t, i){ return encTeam(t, i === 0 ? rtdStrings(L.rtd) : [], null, L.rules); }) };
}
/* a plan for a league whose meta is already in the cloud (to finish an interrupted creation): the same league, made again from rs */
function planFromMeta(meta, lg, uid, code){
  var L;
  if (meta.dp === 'full'){                                          /* 1.2: a Full league is made again by lg-full (season 1, as at creation) */
    if (typeof FULL === 'undefined') throw CloudError('bad', 'This is a Full league: finishing its creation needs lg-full.');
    var fo = { rules: rulesOf(meta), shape: meta.shape || undefined };
    if (meta.inj === 'LOW' || meta.inj === 'NORMAL') fo.injuries = meta.inj;
    L = FULL.makeFullLeague(meta.rs, fo);
  } else L = STD.makeLeague(meta.rs, rulesOf(meta), STD.newCtx(), layoutOf(meta) === 2 && meta.shape ? meta.shape : null);
  L.nm = meta.nm;
  var p = planOf(L, uid, lg, meta.updatedAt, layoutOf(meta));
  p.meta = meta; p.code = code || null;
  return p;
}
function createOps(plan, withMeta, teamIdx, withCode){
  var ops = [];
  if (withMeta) ops.push({ op: 'set', path: PATH.meta(plan.lg), data: plan.meta });
  teamIdx.forEach(function(i){ ops.push({ op: 'set', path: PATH.team(plan.lg, i), data: plan.chunks[i] }); });
  if (withCode) ops.push({ op: 'set', path: PATH.code(plan.code), data: { lg: plan.lg, commish: plan.uid } });
  return ops;
}
function planTeamIdx(plan){ return plan.layout === 2 ? [] : [0, 1, 2, 3, 4, 5, 6, 7]; }
async function freeCode(ad){
  for (var i = 0; i < 12; i++){
    var c = ENV.code(), g = await ad.get(PATH.code(c));
    if (!g.exists) return c;
  }
  throw CloudError('exists', 'No free league code was found after 12 tries. Please try again.');
}
/* 1.8: A FREE 5-DIGIT CODE FOR AN OLD LEAGUE (#616). For the commissioner's own phone, when he opens or syncs a linked league whose code still has letters.
   One transaction, all or nothing: the new code is made, the league document says it (opts.cd, which a member's phone reads at its next sync), the old code goes.
   Returns { code, meta }, or null when there is nothing to do or the league is not his. On any failure nothing changed and the old code still works. */
async function renewCode(ad, lg, uid, old){
  old = normCode(old);
  if (!CODE_RULE_OLD.test(old)) return null;
  for (var i = 0; i < 6; i++){
    var c = await freeCode(ad), out = null, taken = false;
    await ad.transaction(async function(tx){
      out = null; taken = false;
      var g = await tx.get(PATH.meta(lg)), o = await tx.get(PATH.code(old)), n = await tx.get(PATH.code(c)), m = g.exists ? g.data : null;
      if (!m || m.commish !== uid || isMoving(m)) return;
      if (!o.exists){ if (m.opts && CODE_RULE_NEW.test(m.opts.cd)) out = { code: m.opts.cd, meta: m }; return; }      /* another phone of his did it already */
      if (o.data.lg !== lg || o.data.commish !== uid) return;
      checkNewer(m);
      if (n.exists){ taken = true; return; }
      var nm = stampAv(Object.assign({}, m, { opts: Object.assign({}, m.opts, { cd: c }), updatedAt: nextStamp(m.updatedAt) }));
      tx.set(PATH.code(c), { lg: lg, commish: uid }); tx.set(PATH.meta(lg), nm); tx.del(PATH.code(old));
      out = { code: c, meta: nm };
    });
    if (!taken) return out;
  }
  return null;
}
/* look at what already exists for this plan: { meta, teams:[bool x8], code, codeTaken } */
async function inspectCreate(ad, plan){
  var m = await ad.get(PATH.meta(plan.lg)), ts = [];
  if (plan.layout !== 2) for (var i = 0; i < NTEAMS; i++) ts.push(await ad.get(PATH.team(plan.lg, i)));
  var c = plan.code ? await ad.get(PATH.code(plan.code)) : { exists: false, data: null };
  return { meta: m.exists, teams: ts.map(function(t){ return t.exists; }), code: !!(c.exists && c.data && c.data.lg === plan.lg),
    codeTaken: !!(c.exists && c.data && c.data.lg !== plan.lg) };
}
function failed(plan, err, wrote){
  var e = CloudError(classify(err) === 'other' ? 'other' : classify(err), cloudMsg(err), err);
  e.plan = plan; e.wrote = wrote; return e;
}
/* ONE atomic batch. Layout 2: the league document + the code (2 writes). Layout 1: meta + 8 team chunks + the code (10 writes, 8 getAfter() calls in the rules).
   Either all of it is there or none.
   On a collision of the code (someone made the same code a moment ago) a new code is drawn and the batch is tried again. */
async function createLeague(ad, plan){
  var attempt = 0;
  for (;;){
    if (!plan.code){ try { plan.code = await freeCode(ad); } catch (e){ throw failed(plan, e, 'nothing'); } }
    try { await ad.batch(createOps(plan, true, planTeamIdx(plan), true)); plan.done = true; return plan; }
    catch (err){
      var c;
      try { c = await ad.get(PATH.code(plan.code)); } catch (e2){ throw failed(plan, err, 'unknown'); }
      if (c.exists && c.data && c.data.lg === plan.lg){ plan.done = true; return plan; }          /* it was written; only the answer was lost */
      if (c.exists && ++attempt < 6){ plan.code = null; continue; }                             /* the code was taken: draw another */
      throw failed(plan, err, 'nothing');
    }
  }
}
/* finish a league: write only what is missing (idempotent). Safe to press any number of times. */
async function resumeCreate(ad, plan){
  var attempt = 0;
  for (;;){
    var info = await inspectCreate(ad, plan);
    if (!plan.code || info.codeTaken){ plan.code = await freeCode(ad); info.code = false; }
    var missing = []; info.teams.forEach(function(ok, i){ if (!ok) missing.push(i); });
    var ops = createOps(plan, !info.meta, missing, !info.code);
    var total = 2 + planTeamIdx(plan).length;
    if (!ops.length){ plan.done = true; return { wrote: 0, already: total, plan: plan }; }
    try { await ad.batch(ops); plan.done = true; return { wrote: ops.length, already: total - ops.length, plan: plan }; }
    catch (err){
      var c; try { c = await ad.get(PATH.code(plan.code)); } catch (e2){ throw failed(plan, err, 'unknown'); }
      if (c.exists && c.data && c.data.lg !== plan.lg && ++attempt < 6){ plan.code = null; continue; }
      throw failed(plan, err, 'unknown');
    }
  }
}
/* a code -> { lg, commish } or null */
async function readCode(ad, code){
  code = normCode(code);
  if (!CODE_RULE.test(code)) throw CloudError('bad', CODE_HINT);
  var g = await ad.get(PATH.code(code));
  return g.exists ? { code: code, lg: g.data.lg, commish: g.data.commish } : null;
}
/* layout 2: the n teams in index order. A team with a slot is read from its own document; a computer team from the league document (ts); a team with
   neither a slot nor a ts entry is an ORPHAN (its owner left): its own document is used until the commissioner's next advance moves it back into ts. */
function composeTeams(meta, slots, hd){
  var n = meta.n, ts = meta.ts || {}, out = [];
  for (var i = 0; i < n; i++){
    var k = String(i), d = (slots[k] && hd[k]) ? hd[k] : (ts[k] || hd[k]);
    if (!d) throw CloudError('data', 'Team ' + (i + 1) + ' of this league is missing in the cloud. If you are the commissioner, the league may be damaged: ask for help before changing anything.');
    out.push(d);
  }
  return out;
}
/* layout 2, the tidy-up the commissioner's next write does: a team a person now owns leaves ts (its own document is the truth), an orphan goes back
   into ts and its document is deleted (a document that has no slot is never kept). Returns { ts, drop: [idx leaving ts], back: [idx put back into ts], del: [idx whose
   document is deleted], hd: the human documents read } */
function tidyTs(meta, slots, hd){
  var ts = Object.assign({}, meta.ts || {}), drop = [], back = [], del = [];
  for (var i = 0; i < meta.n; i++){
    var k = String(i);
    if (slots[k] && hd[k] && ts[k]){ delete ts[k]; drop.push(i); }
    else if (!slots[k] && hd[k]){ if (!ts[k]){ ts[k] = liteOfDoc(hd[k]); back.push(i); } del.push(i); }
  }
  return { ts: ts, drop: drop, back: back, del: del, hd: hd };
}
/* everything needed to rebuild the league after the meta doc is known. cache = { weeks, hist } keeps documents that never change. */
async function readParts(ad, lg, meta, cache){
  cache = cache || { weeks: {}, hist: {} };
  var lay2 = layoutOf(meta) === 2, n = teamCount(meta), nG = weeksOf(meta), season = meta.season, i, p = [];
  if (!lay2) for (i = 0; i < n; i++) p.push(ad.get(PATH.team(lg, i)));
  var humanP = lay2 ? ad.list(PATH.teams(lg)) : null;
  var slotsP = ad.list(PATH.slots(lg));
  function want(key, path){ if (cache.weeks[key]) return null; return ad.get(path).then(function(g){ if (g.exists) cache.weeks[key] = g.data; }); }
  var wp = [];
  for (i = 0; i < Math.min(meta.wk, nG); i++) wp.push(want(weekKey(season, i), PATH.week(lg, season, i)));
  if (lay2){ if (meta.wk >= nG) for (i = 0; i < roundsOf(meta); i++) wp.push(want(weekKey(season, 100 + i), PATH.week(lg, season, 100 + i))); }
  else {
    if (meta.wk >= nG) wp.push(want(weekKey(season, 100), PATH.week(lg, season, 100)));
    if (meta.wk >= nG + 2) wp.push(want(weekKey(season, 101), PATH.week(lg, season, 101)));
  }
  for (var s = 1; s <= lastHist(meta); s++) (function(s){
    if (!cache.hist[s]) wp.push(ad.get(PATH.hist(lg, s)).then(function(g){ if (g.exists) cache.hist[s] = g.data; }));
  })(s);
  var teamSnaps = await Promise.all(p), slotList = await slotsP, humanList = lay2 ? await humanP : [];
  await Promise.all(wp.filter(Boolean));
  var slots = {}; slotList.forEach(function(d){ slots[d.id] = d.data; });
  var teamDocs;
  if (lay2){ var hd = {}; humanList.forEach(function(d){ hd[d.id] = d.data; }); teamDocs = composeTeams(meta, slots, hd); }
  else teamDocs = teamSnaps.map(function(g, k){ if (!g.exists) throw CloudError('data', 'Team ' + (k + 1) + ' of this league is missing in the cloud. The creation of the league was probably interrupted: if you are the commissioner, press RESUME.'); return g.data; });
  return { teamDocs: teamDocs, slots: slots, weeks: cache.weeks, hist: cache.hist };
}

/* ===================================================================================================================
   MILESTONE 2: the week. Submissions, SIM marks, void, hold and ADVANCE (one transaction), and the AUDIT of rating changes.
   =================================================================================================================== */
/* the week number used in document keys: a regular week is its own number, a playoff round is 100 + round (semifinals 100, final 101) */
function planWeekNo(plan){ return plan.kind === 'reg' ? plan.week : (plan.kind === 'po' ? 100 + plan.round : null); }
function ovrKey(season, wkNo, gi){ return season + '-' + wkNo + '-' + gi; }
function nextStamp(old){ return Math.max(ENV.now(), (old || 0) + 1); }
function humansOf(slots){ return Object.keys(slots).map(Number).filter(function(i){ return i >= 0 && i < 64; }).sort(function(a, b){ return a - b; }); }
/* shape = L.shape (absent for the 8-team league): a shaped league names its own rounds */
function roundName(plan, shape){
  if (plan.kind === 'reg') return 'WEEK ' + (plan.week + 1) + ' OF ' + (shape ? shape.games : NG_OLD);
  if (plan.kind === 'po'){
    if (shape) return 'PLAYOFFS: ' + STD.roundName(shape, plan.round) + (plan.cons ? ' AND CONSOLATION' : '');
    return plan.round === 0 ? 'PLAYOFFS: SEMIFINALS' : 'PLAYOFFS: THE FINAL';
  }
  return 'SEASON OVER';
}
/* the submissions of one week or round: the sub documents of the teams that play in it (a read per team, at most 8).
   Layout 2 (humans given): only the games with a person in them are looked at, so a 60-team league reads a handful of documents. */
async function readSubs(g, lg, season, wkNo, plan, humans){
  var teams = [], hs = null;
  if (humans){ hs = {}; humans.forEach(function(i){ hs[i] = 1; }); }
  plan.pairs.forEach(function(p){ if (!hs || hs[p[0]] || hs[p[1]]) teams.push(p[0], p[1]); });
  var snaps = await Promise.all(teams.map(function(t){ return g.get(PATH.sub(lg, season, wkNo, t)); }));
  var out = []; snaps.forEach(function(sn, i){ if (sn.exists) out.push({ team: teams[i], data: sn.data }); });
  return out;
}
/* PURE: what is going on in this week. For every game: who is human, the valid submissions, the SIM mark, the result that will be used.
   picks = { gameIndex: teamIndexOfTheSubmitterTheCommissionerChose }.
   status: ai | played | conflict (two humans sent different scores and nothing is picked) | picked | missing | sim */
function weekSituation(L, plan, subs, humans, ovr, season, wkNo, picks){
  picks = picks || {};
  var marks = {}; (ovr || []).forEach(function(x){ marks[x] = 1; });
  var hs = {}; humans.forEach(function(i){ hs[i] = 1; });
  var out = { games: [], hum: [], missing: [], conflicts: [], ties: [], strays: [] };
  plan.pairs.forEach(function(pr, gi){
    var h = pr[0], a = pr[1];
    var g = { gi: gi, h: h, a: a, humanH: !!hs[h], humanA: !!hs[a], sim: !!marks[ovrKey(season, wkNo, gi)], subs: [], status: 'ai', use: null };
    subs.forEach(function(s){
      var d = s.data, fwd = d.a === h && d.b === a, rev = d.a === a && d.b === h;
      if (!fwd && !rev) return;
      g.subs.push({ team: s.team, uid: d.uid, t: d.t, sc: fwd ? [d.pa, d.pb] : [d.pb, d.pa], okGi: d.gi === gi, bx: typeof d.bx === 'string' ? d.bx : null });
    });
    var valid = g.subs.filter(function(x){ return x.okGi; });
    valid.sort(function(x, y){ return x.t - y.t || x.team - y.team; });
    g.valid = valid;
    if (!g.humanH && !g.humanA){ g.status = 'ai'; }
    else if (g.sim){ g.status = 'sim'; }
    else if (!valid.length){ g.status = 'missing'; out.missing.push(gi); }
    else {
      var diff = valid.some(function(x){ return x.sc[0] !== valid[0].sc[0] || x.sc[1] !== valid[0].sc[1]; });
      if (!diff){ g.status = 'played'; g.use = valid[0]; }
      else {
        var pick = valid.filter(function(x){ return x.team === picks[gi]; })[0];
        if (pick){ g.status = 'picked'; g.use = pick; } else { g.status = 'conflict'; out.conflicts.push(gi); }
      }
    }
    if (g.use){
      out.hum.push({ a: h, b: a, pa: g.use.sc[0], pb: g.use.sc[1], src: 'sub' });
      if (plan.kind === 'po' && g.use.sc[0] === g.use.sc[1]) out.ties.push(gi);
    }
    out.games.push(g);
  });
  subs.forEach(function(s){ if (!out.games.some(function(g){ return g.subs.some(function(x){ return x.team === s.team; }); })) out.strays.push(s.team); });
  return out;
}
/* 1.14: the teams that have a document of their own now. Somebody who joined and left before the next week left his document behind while the league document (ts) still had the
   team: nobody looked at it again, and whoever took the team seasons later got the men of back then. Every advance and offseason reads these too, so tidyTs deletes the forgotten ones. */
async function docIds(ad, lg){
  var o = {};
  try { (await ad.list(PATH.teams(lg))).forEach(function(d){ o[d.id] = 1; }); } catch (e){ return null; }      /* no list: as before */
  return o;
}
/* every document the advance needs, read through g.get (a transaction or the adapter); past weeks and history come from the cache.
   Layout 2 also returns tidy = what the next write must do with ts (see tidyTs) */
async function readForAdvance(g, lg, m, cache, noSlots, ids){
  cache = cache || { weeks: {}, hist: {} };
  var lay2 = layoutOf(m) === 2, n = teamCount(m), nG = weeksOf(m), season = m.season, i, tp = [], sp = [];
  if (!lay2) for (i = 0; i < n; i++){ tp.push(g.get(PATH.team(lg, i))); if (!noSlots) sp.push(g.get(PATH.slot(lg, i))); }
  if (lay2) for (i = 0; i < n; i++) sp.push(g.get(PATH.slot(lg, i)));
  var wp = [];
  function want(key, path){ if (!cache.weeks[key]) wp.push(g.get(path).then(function(x){ if (x.exists) cache.weeks[key] = x.data; })); }
  for (i = 0; i < Math.min(m.wk, nG); i++) want(weekKey(season, i), PATH.week(lg, season, i));
  if (lay2){ if (m.wk >= nG) for (i = 0; i < roundsOf(m); i++) want(weekKey(season, 100 + i), PATH.week(lg, season, 100 + i)); }
  else {
    if (m.wk >= nG) want(weekKey(season, 100), PATH.week(lg, season, 100));
    if (m.wk >= nG + 2) want(weekKey(season, 101), PATH.week(lg, season, 101));
  }
  for (var s = 1; s <= lastHist(m); s++) (function(s){ if (!cache.hist[s]) wp.push(g.get(PATH.hist(lg, s)).then(function(x){ if (x.exists) cache.hist[s] = x.data; })); })(s);
  var ts = await Promise.all(tp), ss = await Promise.all(sp);
  var slots = {}; ss.forEach(function(x, k){ if (x.exists) slots[String(k)] = x.data; });
  if (lay2){
    var need = [], tsm = m.ts || {};
    for (i = 0; i < n; i++) if (slots[String(i)] || !tsm[String(i)] || (ids && ids[String(i)])) need.push(i);
    var hs = await Promise.all(need.map(function(k){ return g.get(PATH.team(lg, k)); })), hd = {};
    hs.forEach(function(x, k){ if (x.exists) hd[String(need[k])] = x.data; });
    await Promise.all(wp);
    return { teamDocs: composeTeams(m, slots, hd), slots: slots, weeks: cache.weeks, hist: cache.hist, tidy: tidyTs(m, slots, hd) };
  }
  await Promise.all(wp);
  return { teamDocs: ts.map(function(x, k){ if (!x.exists) throw CloudError('data', 'Team ' + (k + 1) + ' is missing in the cloud.'); return x.data; }), slots: slots, weeks: cache.weeks, hist: cache.hist };
}
function staleMeta(m, e){ return !e || m.updatedAt !== e.updatedAt || m.wk !== e.wk || m.season !== e.season || m.ph !== e.ph; }
var STALE_TEXT = 'The league changed since this screen was loaded (another tab or window may have advanced it). Nothing was written. Press REFRESH NOW and look again.';
/* ADVANCE, HOLD or UNHOLD in ONE transaction.
   o = { uid, expect: {season, wk, ph, updatedAt}, picks, mode: 'sim' | 'hold' | 'unhold', cache }
   Inside the transaction: read the meta (and refuse if it is not the one the screen showed), re-read ALL 8 team chunks and the 8 slots, the
   week document (it must not exist yet) and the submissions, rebuild L, call playWeekWith / playoffRoundWith ONCE, then write the week document and
   the new meta in one commit (2 writes, 2 rule lookups). If another tab advanced first, the transaction sees the changed meta and writes nothing. */
async function advanceWeek(ad, lg, o){
  if (o && o.nobx) return advanceWeek0(ad, lg, o);
  var used = { bx: false };
  try { return await advanceWeek0(ad, lg, Object.assign({}, o, { _u: used })); }
  catch (e) { if (used.bx && classify(e) === 'denied') return advanceWeek0(ad, lg, Object.assign({}, o, { nobx: true })); throw e; }   /* rules without bx yet: the week goes on without the boxes */
}
async function advanceWeek0(ad, lg, o){
  var reads = 0, result = null, ids = await docIds(ad, lg);
  await ad.transaction(async function(tx){
    reads = 0; result = null;
    var g = { get: function(p){ reads++; return tx.get(p); } };
    var mg = await g.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    if (o.mode === 'unhold'){ var u = Object.assign({}, m, { hold: false, updatedAt: nextStamp(m.updatedAt) }); tx.set(PATH.meta(lg), u = stampAv(u)); result = { kind: 'unheld', meta: u, reads: reads }; return; }
    if (inOffseason(m)) throw CloudError('bad', 'The offseason is open. Use the offseason steps (DRAFT, FREE AGENCY, ROSTER CHECK).');
    var parts = await readForAdvance(g, lg, m, o.cache, false, ids);
    var L = buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    var plan = STD.nextGames(L);
    if (plan.kind === 'done') throw CloudError('bad', 'The season is over. The next step is the OFFSEASON.');
    var wkNo = planWeekNo(plan);
    var cur = await g.get(PATH.week(lg, m.season, wkNo));
    if (cur.exists) throw CloudError('stale', STALE_TEXT);
    var humans = humansOf(parts.slots);
    var subs = await readSubs(g, lg, m.season, wkNo, plan, layoutOf(m) === 2 ? humans : null);
    var sit = weekSituation(L, plan, subs, humans, m.ovr, m.season, wkNo, Object.assign({}, picksFromMeta(m, m.season, wkNo), o.picks || {}));
    if (sit.conflicts.length) throw CloudError('bad', 'Two players sent different scores for the same game. Choose which one counts (USE THIS ONE) or VOID one of them first.');
    if (sit.ties.length){ var tg = sit.games[sit.ties[0]]; throw CloudError('bad', 'A playoff game cannot end in a tie (' + L.teams[tg.h].nm + ' ' + tg.use.sc[0] + ' - ' + tg.use.sc[1] + ' ' + L.teams[tg.a].nm + '). Ask the players to check the score, or VOID that result.'); }
    var now = nextStamp(m.updatedAt);
    if (o.mode === 'hold'){ var hm = Object.assign({}, m, { hold: true, updatedAt: now }); tx.set(PATH.meta(lg), hm = stampAv(hm)); result = { kind: 'held', meta: hm, missing: sit.missing.slice(), reads: reads }; return; }
    if (sit.missing.length && o.mode !== 'sim') throw CloudError('bad', 'Some games with a person in them have not been played. Choose ADVANCE AND SIM THE MISSING GAMES or WAIT.');
    var res = plan.kind === 'reg' ? STD.playWeekWith(L, sit.hum, { humans: humans }) : STD.playoffRoundWith(L, sit.hum, { humans: humans });
    if (res.held) throw CloudError('bad', 'The engine held the week (unexpected).');
    var bxs = o.nobx ? '' : boxesOf(sit.games);
    if (bxs && o._u) o._u.bx = true;
    var wdoc = weekDocOf(res.games, o.uid, now, bxs);
    var nm = Object.assign({}, m, { wk: L.wk, ph: L.ph, season: L.ssn, hold: false, ovr: [], updatedAt: now }), writes = 2;
    if (L.inj) nm.hurt = hurtOf(L);
    if (L.pl) nm.pl = jcopy(L.pl);                                    /* 1.4: the Top 25 moves after every week and every conference round */
    delete nm.picks;                                                  /* a choice of a score is used once: the next week starts clean */
    if (parts.tidy){ nm.ts = parts.tidy.ts; parts.tidy.del.forEach(function(k){ tx.del(PATH.team(lg, k)); writes++; }); }
    tx.set(PATH.week(lg, m.season, wkNo), wdoc);
    tx.set(PATH.meta(lg), nm = stampAv(nm));
    result = { kind: 'advanced', meta: nm, week: wdoc, wkNo: wkNo, games: res.games, autoSim: res.autoSim || [], xp: res.xp, done: !!res.done, ch: res.ch == null ? null : res.ch, ru: res.ru == null ? null : res.ru, reads: reads, writes: writes, plan: plan };
  });
  return result;
}
/* turn the SIM mark of one game on or off (meta.ovr, at most 20 marks). Marks from other weeks are dropped. */
async function setSimMark(ad, lg, o){
  var out = null;
  await ad.transaction(async function(tx){
    var mg = await tx.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var key = ovrKey(m.season, o.wkNo, o.gi), pre = m.season + '-' + o.wkNo + '-';
    var ovr = (m.ovr || []).filter(function(x){ return x.indexOf(pre) === 0 && x !== key; });
    if (o.on) ovr.push(key);
    if (ovr.length > 20) throw CloudError('bad', 'At most 20 games can be marked SIM.');
    var nm = Object.assign({}, m, { ovr: ovr, updatedAt: nextStamp(m.updatedAt) });
    tx.set(PATH.meta(lg), nm = stampAv(nm)); out = nm;
  });
  return out;
}
/* PICK A SCORE (HQ 0.13): when two players sent different scores for one game, the commissioner chooses whose counts. The choice is kept in the league document
   (meta.picks = { "season-week-game": team index }, at most 20) so that the ADVANCE on the phone uses it. o.team = null clears the choice. The next advance drops all picks. */
function pickKey(season, wkNo, gi){ return season + '-' + wkNo + '-' + gi; }
function picksFromMeta(m, season, wkNo){
  var out = {}, pre = season + '-' + wkNo + '-', p = m && m.picks && typeof m.picks === 'object' ? m.picks : {};
  Object.keys(p).forEach(function(k){ if (k.indexOf(pre) === 0 && Number.isInteger(p[k])){ out[Number(k.slice(pre.length))] = p[k]; } });
  return out;
}
async function setPick(ad, lg, o){
  var out = null;
  await ad.transaction(async function(tx){
    var mg = await tx.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var key = pickKey(m.season, o.wkNo, o.gi), pre = m.season + '-' + o.wkNo + '-', picks = {};
    Object.keys(m.picks || {}).forEach(function(k){ if (k.indexOf(pre) === 0 && k !== key) picks[k] = m.picks[k]; });
    if (o.team != null) picks[key] = o.team;
    if (Object.keys(picks).length > 20) throw CloudError('bad', 'At most 20 scores can be chosen.');
    var nm = Object.assign({}, m, { picks: picks, updatedAt: nextStamp(m.updatedAt) });
    if (!Object.keys(picks).length) delete nm.picks;
    tx.set(PATH.meta(lg), nm = stampAv(nm)); out = nm;
  });
  return out;
}
/* VOID: the commissioner deletes a submission (the caller confirms first) */
function voidSub(ad, lg, season, wkNo, team){ return ad.del(PATH.sub(lg, season, wkNo, team)); }

/* ---------- AUDIT: the credit upgrades a friend wrote into his own chunk against the rating changes the chunk really shows ----------
   An `up` entry is a map { s: season, w: week, id: playerId, k: ratingKey, from: old value, to: new value }.
   This shape is HQ's proposal: the game build that lets friends upgrade must write exactly this. A rating that differs from the baseline
   (chunk.bl, written by the commissioner) is EXPLAINED when the entries for that player and rating chain from the baseline to the current value. */
function auditTeam(doc, rules, bl){
  var up = Array.isArray(doc.up) ? doc.up : [];
  var out = { entries: up.slice(), changes: [], noBaseline: !bl, unmatched: [] };
  var ro = Array.isArray(doc.ro) ? doc.ro : [];
  if (bl){
    ro.forEach(function(q){
      var keys = rules.ratingKeys[q.ps], b = bl[q.id];
      if (!keys || !q.rt) return;
      if (!b){ out.changes.push({ id: q.id, nm: q.nm, ps: q.ps, k: '(player not in the baseline)', from: null, to: null, explained: false }); return; }
      keys.forEach(function(k, i){
        if (q.rt[k] === b[i]) return;
        var ents = up.filter(function(e){ return e && e.id === q.id && e.k === k; }), ok = ents.length > 0, cur = b[i];
        ents.forEach(function(e){ if (e.from !== cur) ok = false; cur = e.to; });
        if (ok && cur !== q.rt[k]) ok = false;
        out.changes.push({ id: q.id, nm: q.nm, ps: q.ps, k: k, from: b[i], to: q.rt[k], explained: ok });
      });
    });
    Object.keys(bl).forEach(function(id){ if (!ro.some(function(q){ return q.id === id; })) out.changes.push({ id: id, nm: id, ps: '', k: '(player missing from the roster)', from: null, to: null, explained: false }); });
  }
  var last = {};
  up.forEach(function(e){ if (e) last[e.id + '|' + e.k] = e; });
  Object.keys(last).forEach(function(key){
    var e = last[key], q = ro.filter(function(x){ return x.id === e.id; })[0];
    if (!q || !q.rt || q.rt[e.k] !== e.to) out.unmatched.push(e);      /* an entry that says a rating was changed to a value the roster does not show */
  });
  return out;
}

/* ===================================================================================================================
   MILESTONE 3: the offseason, the people (slots), the name of the league.
   =================================================================================================================== */
/* The OFFSEASON, in ONE transaction: re-read the league (meta, 8 chunks, the season's weeks), refuse unless the playoffs are over, run
   STD.offseason(L, STD.newCtx()) on the rebuilt league, then write 8 chunks + the new meta + the season's hist document = 10 writes
   (9 rule lookups at commit, limit 20). The chunks are written whole, with a fresh baseline `bl` and without `up`.
   o = { uid, expect, cache } -> { kind: 'offseason', meta, report, retired, row, reads, writes } */
var HUM_TRAIN = false;                                                /* true = as before 1.10: the offseason of a STANDARD league trains the teams of people too */
async function runOffseason(ad, lg, o){
  var reads = 0, result = null, ids = await docIds(ad, lg);
  await ad.transaction(async function(tx){
    reads = 0; result = null;
    var g = { get: function(p){ reads++; return tx.get(p); } };
    var mg = await g.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    if (m.dp === 'full') throw CloudError('bad', 'This is a Full league: its offseason runs in steps (OPEN, DRAFT, FREE AGENCY, ROSTER CHECK).');
    var parts = await readForAdvance(g, lg, m, o.cache, true, ids);
    var L = buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    if (STD.nextGames(L).kind !== 'done') throw CloudError('bad', 'The season is not over yet: the playoffs must finish before the offseason.');
    var season = m.season, hg = await g.get(PATH.hist(lg, season));
    if (hg.exists) throw CloudError('stale', STALE_TEXT);
    var snaps = {};
    if (layoutOf(m) === 2) L.teams.forEach(function(t, i){ if (parts.slots[String(i)]) snaps[i] = snapOf(t); });
    var res = STD.offseason(L, STD.newCtx(), HUM_TRAIN ? {} : { humans: humansOf(parts.slots) });      /* 1.10: a team with a person gets no free training: he buys his own upgrades, as in a league on one phone and in a Full league */
    var now = nextStamp(m.updatedAt), row = L.hist[L.hist.length - 1], writes, nm;
    if (layoutOf(m) === 2){
      /* the league document gets every computer team (and the orphans); each human team gets its own document rewritten */
      var ts = {}, hum = parts.slots, nh = 0;
      L.teams.forEach(function(t, i){
        var k = String(i);
        if (hum[k]){
          var nd = encTeam(t, [], null, L.rules), od = parts.teamDocs[i] || {}, ys = yourSet(snaps[i], t, season);
          ['stx'].forEach(function(f){ if (od[f] != null) nd[f] = jcopy(od[f]); });      /* the owner's own extras stay */
          nd.yp = encYp(ys.yp); nd.pv = ys.pv;
          tx.set(PATH.team(lg, i), nd); nh++;
        }
        else ts[k] = encTeamLite(t);
      });
      parts.tidy.del.forEach(function(k){ tx.del(PATH.team(lg, k)); nh++; });
      tx.set(PATH.hist(lg, season), histDocOf(row, now));
      nm = Object.assign({}, m, { season: L.ssn, wk: 0, ph: 'reg', hold: false, ovr: [], updatedAt: now, ts: ts, rtd: rtdStrings(L.rtd) });
      if (L.inj) nm.hurt = {};                                                                       /* injuries do not carry into the next season */
      if (L.pl) nm.pl = jcopy(L.pl);                                                                 /* 1.4: the new season's preseason Top 25 */
      tx.set(PATH.meta(lg), nm = stampAv(nm));
      writes = nh + 2;
    } else {
      var docs = L.teams.map(function(t, i){ return encTeam(t, i === 0 ? rtdStrings(L.rtd) : [], null, L.rules); });
      docs.forEach(function(d, i){ tx.set(PATH.team(lg, i), d); });
      tx.set(PATH.hist(lg, season), histDocOf(row, now));
      nm = Object.assign({}, m, { season: L.ssn, wk: 0, ph: 'reg', hold: false, ovr: [], updatedAt: now });
      tx.set(PATH.meta(lg), nm = stampAv(nm));
      writes = 10;
    }
    result = { kind: 'offseason', meta: nm, report: res.report, retired: res.retired, row: row, season: season, reads: reads, writes: writes };
  });
  return result;
}
/* ===================================================================================================================
   lg-cloud 1.2: the FULL offseason in a linked league. Four commissioner steps, each like advancing a week (one transaction):
     OPEN         ph done -> dr   the season is over: growth, retirements, the draft class and order (FULL.openOffseason); the history row is written
     DRAFT        ph dr   -> fa   FULL.draftWith with every human's wish list
     FREE AGENCY  ph fa   -> cut  FULL.freeAgencyWith with every human's wish list
     ROSTER CHECK ph cut  -> reg  FULL.cutWith with every human's cuts; the new season starts (week 0)
   Before each step a human sets his entries on his own phone (saveEntries: of.dr, of.fa, of.cut in his team document). ADVANCE runs the step with the entries
   there are; a human with NO entry stops the step (held; what was done is kept and the next ADVANCE goes on from there). With o.auto (ADVANCE + AUTO FOR ANYONE WAITING)
   a human with no entry is picked for like a computer team. A present but empty wish list is an entry: draft = pick for me every turn, free agency = sign nobody.
   A bad cut entry (wrong number, a player at his position minimum) is ignored (reported in `ignored`), so it can never block the commissioner.
   =================================================================================================================== */
var OF_MAX = { dr: 200, fa: 30, cut: 20 };
function ofOfDoc(d, season){
  var o = d && d.of && typeof d.of === 'object' && !Array.isArray(d.of) ? d.of : null;
  return o && o.s === season ? o : {};
}
function idList(a, max){ return Array.isArray(a) ? a.filter(function(x){ return typeof x === 'string' && x.length >= 1 && x.length <= 24; }).slice(0, max) : null; }
/* a human's cut entry is usable when it names exactly the surplus, all on his roster, none at a position minimum. Returns { surplus, ok } */
function cutCheck(L, ti, ids){
  var t = L.teams[ti], m = FULL.minOf(L.rules), sur = -FULL.rosterSize(L.rules), left = {}, pos;
  for (pos in m){ var c = t.ro.filter(function(p){ return p.ps === pos; }).length; left[pos] = c; sur += Math.max(c, m[pos]); }
  var ok = sur > 0 && Array.isArray(ids) && ids.length === sur && new Set(ids).size === ids.length;
  if (ok) ids.forEach(function(id){
    var p = t.ro.filter(function(x){ return x.id === id; })[0];
    if (!p || left[p.ps] <= m[p.ps]) ok = false; else left[p.ps]--;
  });
  return { surplus: Math.max(0, sur), ok: ok };
}
/* PURE: who has made the entries the current step needs. rows = [{ t, nm, state: 'in' | 'waiting' | 'none' (nothing to do), n: how many ids }], waiting = how many wait.
   L = the rebuilt league (ph dr / fa / cut), teamDocs = the n team documents of parts (a human's own document carries his `of`), slots = parts.slots */
function entryStatus(meta, L, teamDocs, slots){
  var stage = meta && meta.dp === 'full' && isOffPhase(meta.ph) ? meta.ph : null;
  var out = { stage: stage, label: stage === 'dr' ? 'DRAFT' : stage === 'fa' ? 'FREE AGENCY' : stage === 'cut' ? 'ROSTER CHECK' : null, rows: [], waiting: 0 };
  if (!stage || !L) return out;
  humansOf(slots || {}).forEach(function(i){
    var d = teamDocs[i] || {}, of = ofOfDoc(d, meta.season), row = { t: i, nm: L.teams[i] ? L.teams[i].nm : String(i), state: 'waiting', n: 0 };
    if (stage === 'dr' || stage === 'fa'){ var a = of[stage]; if (Array.isArray(a)){ row.state = 'in'; row.n = a.length; } }
    else {
      var cc = cutCheck(L, i, of.cut), sur = cc.surplus;
      if (!sur){ row.state = 'none'; } else if (Array.isArray(of.cut)){ row.state = cc.ok ? 'in' : 'waiting'; row.n = of.cut.length; row.bad = !cc.ok; row.surplus = sur; }
      else row.surplus = sur;
    }
    if (row.state === 'waiting') out.waiting++;
    out.rows.push(row);
  });
  return out;
}
/* the owner's entries: ONE transaction on his own team document (only `of` changes, so the rules let him). patch = { dr: [ids] | null, fa: [ids] | null, cut: [ids] | null };
   null removes that entry. o = { idx, season } */
async function saveEntries(ad, lg, o, patch){
  var out = null;
  await ad.transaction(async function(tx){
    var tg = await tx.get(PATH.team(lg, o.idx));
    if (!tg.exists) throw CloudError('missing', 'Your team document was not found.');
    var of = Object.assign({}, ofOfDoc(tg.data, o.season));
    ['dr', 'fa', 'cut'].forEach(function(k){
      if (!(k in patch)) return;
      if (patch[k] === null){ delete of[k]; return; }
      var a = idList(patch[k], OF_MAX[k]); if (!a) throw CloudError('bad', 'An entry is a list of player ids.');
      of[k] = a;
    });
    of.s = o.season;
    var nd = Object.assign({}, tg.data); if (Object.keys(of).length > 1) nd.of = of; else delete nd.of;
    tx.set(PATH.team(lg, o.idx), nd); out = nd.of || null;
  });
  return out;
}
/* ONE step of the Full offseason. o = { uid, expect, cache, auto }.
   -> { kind: 'fullstep', stage: 'open' | 'dr' | 'fa' | 'cut', meta, held, done, res (what the engine returned), ignored: [{t, why}], entries (entryStatus of the stage that ran), reads, writes } */
async function runFullStep(ad, lg, o){
  if (typeof FULL === 'undefined') throw CloudError('bad', 'This page cannot run a Full league step (lg-full is missing).');
  var reads = 0, result = null, ids = await docIds(ad, lg);
  await ad.transaction(async function(tx){
    reads = 0; result = null;
    var g = { get: function(p){ reads++; return tx.get(p); } };
    var mg = await g.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    if (layoutOf(m) !== 2 || m.dp !== 'full') throw CloudError('bad', 'This is not a Full league.');
    var stage = m.ph === 'done' ? 'open' : (isOffPhase(m.ph) ? m.ph : null);
    if (!stage) throw CloudError('bad', 'The season is not over yet: the playoffs must finish before the offseason.');
    var parts = await readForAdvance(g, lg, m, o.cache, true, ids);
    var L = buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    var season = m.season, humans = humansOf(parts.slots), isH = {}, ctx = STD.newCtx(), ignored = [], res, snaps = {};
    humans.forEach(function(i){ isH[i] = true; });
    var entries = entryStatus(m, L, parts.teamDocs, parts.slots);
    var owSave = L.teams.map(function(t){ return t.ow; });
    L.teams.forEach(function(t, i){ if (!isH[i]) t.ow = 'ai'; });             /* a team nobody owns is the computer's, whatever its ow says */
    var opts = { humans: humans, hold: !o.auto, ctx: ctx };
    var ofs = function(i){ return ofOfDoc(parts.teamDocs[i], season); };
    var hg = null;
    if (stage === 'open'){
      hg = await g.get(PATH.hist(lg, season));
      if (hg.exists) throw CloudError('stale', STALE_TEXT);
      if (L.ph !== 'done') throw CloudError('bad', 'The season is not over yet: the playoffs must finish before the offseason.');
      humans.forEach(function(i){ snaps[i] = snapOf(L.teams[i]); });
      res = FULL.openOffseason(L, { ctx: ctx });
    } else if (stage === 'dr'){
      var de = []; humans.forEach(function(i){ var w = idList(ofs(i).dr, OF_MAX.dr); if (w) de.push({ t: i, wish: w }); });
      res = FULL.draftWith(L, de, opts);
    } else if (stage === 'fa'){
      var fe = []; humans.forEach(function(i){ var w = idList(ofs(i).fa, OF_MAX.fa); if (w) fe.push({ t: i, wish: w }); });
      res = FULL.freeAgencyWith(L, fe, opts);
    } else {
      var ce = [];
      humans.forEach(function(i){
        var cc = cutCheck(L, i, ofs(i).cut);
        if (cc.surplus && Array.isArray(ofs(i).cut)){ if (cc.ok) ce.push({ t: i, ids: ofs(i).cut.slice() }); else ignored.push({ t: i, why: 'the cut list does not fit (it must name exactly ' + cc.surplus + ' players, none at a position minimum)' }); }
      });
      res = FULL.cutWith(L, ce, opts);
    }
    L.teams.forEach(function(t, i){ t.ow = owSave[i]; });
    var now = nextStamp(m.updatedAt), ts = {}, nh = 0, closed = L.ph === 'reg', stageDone = stage === 'open' || L.ph !== m.ph, nd;
    L.teams.forEach(function(t, i){
      var k = String(i);
      if (parts.slots[k]){
        var od = parts.teamDocs[i] || {};
        nd = encTeam(t, [], null, L.rules);
        ['stx', 'yp', 'pv'].forEach(function(f){ if (od[f] != null) nd[f] = jcopy(od[f]); });
        if (stage === 'open'){ var ys = yourSet(snaps[i], t, season); nd.yp = encYp(ys.yp); nd.pv = ys.pv; }
        if (stage === 'cut' && nd.yp && nd.pv && res && res.cut){      /* 1.13: a man who was here last season and is cut now: under CUT, as on one phone (he was missing); he is not BETTER or WORSE any more */
          var yc = decYp(nd.yp), gone = res.cut.filter(function(c){ return c.t === i && c.id in nd.pv; });
          yc.rt = yc.rt.concat(gone.map(function(c){ return [c.ps, c.nm, 0, null, null, 1]; }));
          var here = function(x){ return t.ro.some(function(p){ return p.nm === x[1] && p.ps === x[0]; }); };
          yc.up = yc.up.filter(here); yc.dn = yc.dn.filter(here); nd.yp = encYp(yc);
        }
        if (closed && nd.yp && nd.pv){                         /* the new season: YOUR PLAYERS also lists the rookies and signings of this offseason */
          var yy = decYp(nd.yp); yy.rk = t.ro.filter(function(p){ return !(p.id in nd.pv); }).map(function(p){ return [p.ps, p.nm, stdStarsOf(p.pt)]; });
          nd.yp = encYp(yy);
        }
        if (!closed){                                          /* his entries stay until their step is done */
          var keep = {}, of = ofs(i); ['dr', 'fa', 'cut'].forEach(function(f){ if (of[f] != null && !(stageDone && f === stage)) keep[f] = of[f]; });
          if (Object.keys(keep).length){ keep.s = season; nd.of = keep; }
        }
        tx.set(PATH.team(lg, i), nd); nh++;
      }
      else ts[k] = encTeamLite(t);
    });
    parts.tidy.del.forEach(function(k){ tx.del(PATH.team(lg, k)); nh++; });
    var nm = Object.assign({}, m, { season: L.ssn, wk: L.wk, ph: L.ph, hold: false, ovr: [], updatedAt: now, ts: ts, rtd: rtdStrings(L.rtd) });
    delete nm.dr; delete nm.picks; Object.assign(nm, fullFields(L));
    if (L.inj) nm.hurt = {};
    if (L.pl) nm.pl = jcopy(L.pl);                                                            /* 1.4: a Full league keeps its Top 25 (a new season starts with the preseason list) */
    var writes = nh + 1;
    if (stage === 'open'){ tx.set(PATH.hist(lg, season), histDocOf(L.hist[L.hist.length - 1], now)); writes++; }
    tx.set(PATH.meta(lg), nm = stampAv(nm));
    result = { kind: 'fullstep', stage: stage, meta: nm, held: !!res.held, done: stage === 'open' ? true : !!res.done, res: res, ignored: ignored, entries: entries, reads: reads, writes: writes };
  });
  return result;
}

/* rename the league (meta.nm) */
async function renameLeague(ad, lg, o){
  var name = cleanName(o.name), out = null;
  await ad.transaction(async function(tx){
    var mg = await tx.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var nm = Object.assign({}, m, { nm: name, updatedAt: nextStamp(m.updatedAt) });
    tx.set(PATH.meta(lg), nm = stampAv(nm)); out = nm;
  });
  return out;
}
/* ---------- HQ 0.6: the commissioner's own leagues from the cloud, and closing / opening joining ---------- */
/* The rules (hq06 candidate) allow a LIST of leagueCodes only for a Google-signed-in person and only when the query carries
   where('commish','==',uid). The league's name is read from its meta (a plain get). With the OLD rules the query is refused: the caller shows a note. */
async function myCloudLeagues(ad, uid){
  if (!uid) throw CloudError('denied', 'Only a Google sign-in can list leagues.');
  var docs = await ad.listWhere('leagueCodes', 'commish', uid), out = [], seen = {};
  docs.forEach(function(d){
    var x = d.data || {};
    if (typeof x.lg === 'string' && /^[A-Za-z0-9]{20}$/.test(x.lg) && CODE_RULE.test(d.id) && x.commish === uid && !seen[x.lg]){ seen[x.lg] = 1; out.push({ code: d.id, lg: x.lg, nm: null }); }
  });
  out = out.slice(0, 30);
  await Promise.all(out.map(async function(r){
    try { var g = await ad.get(PATH.meta(r.lg)); if (g.exists && g.data && typeof g.data.nm === 'string') r.nm = g.data.nm; } catch (e){}
  }));
  return out;
}
/* merge: the local list first (as before), then the leagues that exist only in the cloud, tagged cloud:true. No duplicates by league id or by code. */
function mergeMine(local, cloud){
  var out = local.slice(), byLg = {}, byCode = {};
  local.forEach(function(r){ byLg[r.lg] = 1; if (r.code) byCode[r.code] = 1; });
  (cloud || []).forEach(function(c){
    if (byLg[c.lg] || byCode[c.code]) return;
    byLg[c.lg] = 1; byCode[c.code] = 1;
    out.push({ lg: c.lg, nm: c.nm || c.code, code: c.code, role: 'commissioner', t: null, cloud: true });
  });
  return out;
}
function isClosed(meta){ return !!(meta && meta.opts && meta.opts.closed === true); }
/* close or open joining: one meta update (opts.closed true / false), the commissioner only, with the stale check */
async function setJoining(ad, lg, o){
  var closed = o.closed === true, out = null;
  await ad.transaction(async function(tx){
    var mg = await tx.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    checkNewer(m);
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var nm = Object.assign({}, m, { opts: Object.assign({}, m.opts || {}, { closed: closed }), updatedAt: nextStamp(m.updatedAt) });
    tx.set(PATH.meta(lg), nm = stampAv(nm)); out = nm;
  });
  return out;
}
/* slots: the commissioner may rewrite a slot (change uid, name, g) or delete it (free the team). A new slot can only be made by the person
   who claims it (rules: uid must be the writer's own), so the commissioner can take an open team himself but cannot create one for a friend. */
function slotDoc(cur, patch){
  var d = { uid: patch.uid != null ? patch.uid : cur.uid, g: patch.g !== undefined ? patch.g : cur.g, nm: patch.nm != null ? patch.nm : cur.nm, since: cur.since };
  d.uid = String(d.uid).trim(); d.nm = String(d.nm).replace(/\s+/g, ' ').trim();
  d.g = d.g == null || String(d.g).trim() === '' ? null : String(d.g).trim().toLowerCase();
  if (!d.uid || d.uid.length > 128) throw CloudError('bad', 'The player id (uid) must be 1 to 128 characters.');
  if (!d.nm || d.nm.length > 40) throw CloudError('bad', 'The player name must be 1 to 40 characters.');
  if (d.g != null && (d.g.length < 3 || d.g.length > 100 || d.g.indexOf('@') < 1)) throw CloudError('bad', 'The Google email must look like name@example.com (or be empty).');
  return d;
}
async function saveSlot(ad, lg, idx, cur, patch){ var d = slotDoc(cur, patch); await ad.set(PATH.slot(lg, idx), d); return d; }
/* free a team (the commissioner). Layout 1: delete the slot. Layout 2: ONE transaction puts the person's team back into the league document (ts), deletes his
   team document and deletes the slot, so the computer runs the team again with the roster as he left it. */
async function freeSlot(ad, lg, idx){
  var mg = await ad.get(PATH.meta(lg));
  if (!mg.exists || layoutOf(mg.data) !== 2) return ad.del(PATH.slot(lg, idx));
  await ad.transaction(async function(tx){
    var m = (await tx.get(PATH.meta(lg))).data, td = await tx.get(PATH.team(lg, idx)), k = String(idx);
    if (td.exists){
      var ts = Object.assign({}, m.ts || {}); ts[k] = liteOfDoc(td.data);
      checkNewer(m); tx.set(PATH.meta(lg), stampAv(Object.assign({}, m, { ts: ts, updatedAt: nextStamp(m.updatedAt) })));
      tx.del(PATH.team(lg, idx));
    }
    tx.del(PATH.slot(lg, idx));
  });
}
/* a person takes a team. Layout 1: create the slot. Layout 2: ONE transaction creates the slot AND his team document, copied from the league document's
   team (ts) with the audit baseline added. The commissioner's next advance drops that team from ts. If the team has an orphan document (its last owner left),
   only the slot is created and the new owner takes the team as it stands. */
async function takeSlot(ad, lg, idx, uid, name){
  var d = slotDoc({ uid: uid, g: null, nm: name, since: ENV.now() }, {});
  var mg = await ad.get(PATH.meta(lg));
  if (!mg.exists || layoutOf(mg.data) !== 2){ await ad.set(PATH.slot(lg, idx), d); return d; }
  var k = String(idx), n = mg.data.n;
  if (!(Number.isInteger(Number(idx)) && idx >= 0 && idx < n)) throw CloudError('bad', 'This league has teams 1 to ' + n + ' only.');
  await ad.transaction(async function(tx){
    var m = (await tx.get(PATH.meta(lg))).data, td = await tx.get(PATH.team(lg, idx));
    if (td.exists){ tx.set(PATH.slot(lg, idx), d); return; }
    var lite = m.ts && m.ts[k];
    if (!lite) throw CloudError('exists', 'This team is not open any more. Refresh and look again.');
    tx.set(PATH.slot(lg, idx), d);
    tx.set(PATH.team(lg, idx), humanDocOf(lite, rulesOf(m)));
  });
  return d;
}
/* the history of a league as rows for the screens: [{ s, ch, ru, st }] from the hist documents */
function championsOf(L){
  var titles = {}, runner = {};
  L.hist.forEach(function(h){ titles[h.ch] = (titles[h.ch] || 0) + 1; runner[h.ru] = (runner[h.ru] || 0) + 1; });
  return { rows: L.hist.slice().sort(function(a, b){ return b.s - a.s; }), titles: titles, runner: runner };
}

/* ===================================================================================================================
   lg-cloud 1.7 (a) THE SAVING VERSION. Account and linked leagues had no record of the game version that wrote them, so the game's "saved by a newer version"
   check covered only the KEEP IT ONLINE copies. Now every write of the league document carries opts.av = ENV.av (opts is the league's free map: no rules change),
   and a program whose ENV.av is OLDER than the stored opts.av refuses to write the league document (CloudError kind 'newer'). Reading is never refused.
   The other writes (a friend's result, his team document, his slot) are the game's own code: it calls LNC.newerOf(meta) on the league document it has just
   read and does not send while that gives a text. HQ sets no ENV.av: it stamps nothing and checks nothing.
   =================================================================================================================== */
function avParts(v){
  var m = /^(\d+)(?:\.(\d+))?(?:\.(\d+))?/.exec(String(v || ''));
  return m ? [Number(m[1]), Number(m[2] || 0), Number(m[3] || 0)] : null;
}
function avOk(v){ return typeof v === 'string' && v.length >= 1 && v.length <= 12 && !!avParts(v); }
/* theirs newer than mine? Numbers only (3.76 > 3.75; 3.75-beta = 3.75). An unknown side = not newer. */
function avNewer(theirs, mine){
  var a = avParts(theirs), b = avParts(mine);
  if (!a || !b) return false;
  for (var i = 0; i < 3; i++){ if (a[i] !== b[i]) return a[i] > b[i]; }
  return false;
}
function avOf(meta){ return meta && meta.opts && typeof meta.opts.av === 'string' ? meta.opts.av : ''; }
function newerText(theirs){
  return /beta/i.test(theirs) && !/beta/i.test(ENV.av) ? 'THIS LEAGUE WAS SAVED BY A NEWER VERSION (BETA). OPEN IT IN BETA.'
    : 'THIS LEAGUE WAS SAVED BY A NEWER VERSION OF THE GAME. UPDATE THE GAME TO KEEP PLAYING IT.';
}
/* '' = fine to write; else the text to show (the league document was last written by a newer version than this program) */
function newerOf(meta){ var t = avOf(meta); return avOk(ENV.av) && avNewer(t, ENV.av) ? newerText(t) : ''; }
function checkNewer(meta){ var t = newerOf(meta); if (t) throw CloudError('newer', t); }
function avOpts(o){ var x = Object.assign({}, o || {}); if (avOk(ENV.av)) x.av = ENV.av; return x; }
function stampAv(m){ return avOk(ENV.av) ? Object.assign({}, m, { opts: avOpts(m.opts) }) : m; }

/* ===================================================================================================================
   lg-cloud 1.7 (b) MOVE A PLAYED LEAGUE TO MY ACCOUNT. A phone-only Standard or Full league in ANY week of ANY season becomes an account league:
   the league document as the league stands NOW (rosters, ratings, ages, XP, credits, season, week, injuries, the Top 25, a Full league's pool), every week and
   playoff round already played this season (lgs/{lg}/weeks, the same rows an advance writes), every finished season (lgs/{lg}/hist), then my team (slot + team
   document) and the league code. buildLeague() on those documents gives the same league record (planPlayed checks that BEFORE anything is written).
   ALL OR NOTHING (no rules change; the rules allow no delete of a league, a week or a history document):
     1. the league document is written with opts.mv = 1 (NOT ACTIVE: no code points to it, so nobody can find it; buildLeague and every advance refuse it);
     2. the weeks and the history, in batches of at most MV_BATCH writes;
     3. ONE batch makes it active: the league document without mv + my slot + my team document + the code. Until that batch commits, nothing is active.
   A failure in 1 to 3 leaves at most an inactive league with an unguessable 20-character id and no code (nobody can reach it). The phone copy is never touched
   here; the caller keeps it and shows MOVE_FAIL. If the answer to batch 3 is lost, the code document is read: if it points to this league, the move happened.
   Not allowed: a Full league in its offseason (draft, free agency, roster check; ph dr / fa / cut). The caller also blocks it during a game in progress.
   =================================================================================================================== */
var MV_BATCH = 8;
var MOVE_FAIL = "Couldn't move it to your account. Your league is unchanged.";
var MOVING_TEXT = 'This league is still being moved to an account. Try again in a moment.';
function isMoving(meta){ return !!(meta && meta.opts && meta.opts.mv === 1); }
/* why this league cannot be moved now ('' = it can) */
function moveBlock(L){
  if (!L || !Array.isArray(L.teams) || !L.teams.length) return 'This league cannot be read.';
  if (L.dp === 'full' && isOffPhase(L.ph)) return 'Finish the offseason first (' + (L.ph === 'dr' ? 'the draft' : L.ph === 'fa' ? 'free agency' : 'the roster check') + ').';
  return '';
}
/* the finished weeks and playoff rounds of the season, as { key: 'season-week', wkNo, rows } in play order (regular weeks first, then the rounds, 100 + round) */
function playedWeeks(L){
  var nG = L.sch.length, by = {}, order = [];
  (L.res || []).forEach(function(r){ if (!by[r.wk]){ by[r.wk] = []; order.push(r.wk); } by[r.wk].push(r); });
  var reg = order.filter(function(w){ return w < nG; }).sort(function(a, b){ return a - b; });
  var po = order.filter(function(w){ return w >= nG; }).sort(function(a, b){ return a - b; });
  return reg.map(function(w){ return { key: weekKey(L.ssn, w), wkNo: w, rows: by[w] }; })
    .concat(po.map(function(w, r){ return { key: weekKey(L.ssn, 100 + r), wkNo: 100 + r, rows: by[w] }; }));
}
/* the plan of a move. L = the phone's league record (lg-std / lg-full shape), pick = my team index. o.bx = optional { 'season-week': box JSON string } (the phone's
   boxes of its own games, the same string an advance writes; one that is too long is left out). Throws CloudError('bad', reason) when the league cannot be moved
   exactly (the reason names the field) - nothing has been written then. */
function planPlayed(L, uid, lg, now, pick, o){
  o = o || {};
  var why = moveBlock(L); if (why) throw CloudError('bad', why);
  if (!(Number.isInteger(pick) && pick >= 0 && pick < L.teams.length)) throw CloudError('bad', 'Pick your team first.');
  var plan = planOf(L, uid, lg, now, 2);
  plan.kind = 'move'; plan.pick = pick;
  plan.meta.opts = Object.assign({}, plan.meta.opts, { mv: 1 });
  var sw = weekSwapOf(L); if (sw) plan.meta.opts.sw = sw;      /* 1.9 */
  plan.weeks = playedWeeks(L).map(function(w){
    var bx = o.bx && typeof o.bx[w.key] === 'string' && o.bx[w.key].length <= BX_WEEK ? o.bx[w.key] : '';
    return { key: w.key, wkNo: w.wkNo, doc: weekDocOf(w.rows, uid, now, bx) };
  });
  plan.hist = (L.hist || []).filter(function(h){ return h.s >= 1; }).map(function(h){ return { s: h.s, doc: histDocOf(h, now) }; });
  plan.team = humanDocOf(plan.meta.ts[String(pick)], L.rules);
  /* the check: the documents give back this league */
  var back = rebuildPlan(plan), a = moveView(L), b = moveView(back), diff = firstDiff(a, b, '');
  if (diff) throw CloudError('bad', 'This league cannot be moved exactly yet (' + diff + '). It stays on this phone.');
  return plan;
}
/* the league the planned documents give (what a second device reads), with my team as a person's team */
function rebuildPlan(plan){
  var m = Object.assign({}, plan.meta, { opts: Object.assign({}, plan.meta.opts) }); delete m.opts.mv;
  var slots = {}, hd = {}; slots[String(plan.pick)] = { uid: plan.uid }; hd[String(plan.pick)] = plan.team;
  var weeks = {}, hist = {};
  plan.weeks.forEach(function(w){ weeks[w.key] = w.doc; });
  plan.hist.forEach(function(h){ hist[h.s] = h.doc; });
  return buildLeague(m, composeTeams(m, slots, hd), weeks, hist);
}
/* the parts of a league record a screen shows (and the next week needs); the rest (cmr, a phone's own labels) is not the cloud's */
function moveView(L){
  /* 1.12: before its first game the playoff field is only worked out (the phone writes it down at once, the cloud with the first round): compare the games it gives, not the note. A man of the pool is compared like a man of a team */
  var open = !(L.res || []).some(function(r){ return r.wk >= L.sch.length; }), nx = open && L.ph === 'reg' && L.wk >= L.sch.length ? STD.nextGames(L) : null;
  var man = function(p){ return { id: p.id, nm: p.nm, ps: p.ps, sl: p.sl, rt: p.rt, ag: p.ag, pt: p.pt, xp: p.xp, st: p.st, cr: p.cr, ou: p.ou || 0, tj: p.tj > 0 ? p.tj : 0 }; };
  var v = { nm: L.nm, rs: L.rs, ssn: L.ssn, wk: L.wk, ph: L.ph, sch: L.sch, po: open ? null : L.po || null, nx: nx ? [nx.seeds || null, nx.pairs] : null, hist: L.hist.filter(function(h){ return h.s >= 1; }), res: L.res, rtd: L.rtd,
    inj: L.inj || null, pl: L.pl || null, cx: L.cx || null, shape: L.shape || null, dp: L.dp, fa: L.dp === 'full' ? L.fa.map(man) : null,
    rules: L.rules, teams: L.teams.map(function(t){
      return { id: t.id, nm: t.nm, cf: t.cf, dv: t.dv, ow: t.ow, lk: t.lk, cr: t.cr, ed: t.ed, rc: t.rc, sty: t.sty || null, lo: t.lo || null,
        ro: t.ro.map(man) };
    }) };
  return JSON.parse(JSON.stringify(v));
}
function firstDiff(a, b, path){
  if (JSON.stringify(a) === JSON.stringify(b)) return '';
  if (a && b && typeof a === 'object' && typeof b === 'object'){
    var ks = Object.keys(Object.assign({}, a, b));
    for (var i = 0; i < ks.length; i++){ var d = firstDiff(a[ks[i]], b[ks[i]], path ? path + '.' + ks[i] : ks[i]); if (d) return d; }
  }
  return path || 'the league';
}
/* write the plan (steps 1 to 3 above). name = my name in the slot. Returns the plan with plan.code and plan.done. On a failure throws CloudError(kind, MOVE_FAIL)
   with e.why (the cloud's own message), e.plan and e.step (1, 2 or 3); the phone copy is not touched here. */
async function movePlayed(ad, plan, name){
  var step = 1;
  try {
    await ad.batch([{ op: 'set', path: PATH.meta(plan.lg), data: plan.meta }]);
    step = 2;
    var ops = plan.weeks.map(function(w){ return { op: 'set', path: 'lgs/' + plan.lg + '/weeks/' + w.key, data: w.doc }; })
      .concat(plan.hist.map(function(h){ return { op: 'set', path: PATH.hist(plan.lg, h.s), data: h.doc }; }));
    for (var i = 0; i < ops.length; i += MV_BATCH) await ad.batch(ops.slice(i, i + MV_BATCH));
    step = 3;
    var live = Object.assign({}, plan.meta, { opts: Object.assign({}, plan.meta.opts), updatedAt: nextStamp(plan.meta.updatedAt) }); delete live.opts.mv;
    var slot = slotDoc({ uid: plan.uid, g: null, nm: name, since: ENV.now() }, {});
    for (var attempt = 0; ; attempt++){
      if (!plan.code) plan.code = await freeCode(ad);
      try {
        await ad.batch([{ op: 'set', path: PATH.meta(plan.lg), data: live }, { op: 'set', path: PATH.slot(plan.lg, plan.pick), data: slot },
          { op: 'set', path: PATH.team(plan.lg, plan.pick), data: plan.team }, { op: 'set', path: PATH.code(plan.code), data: { lg: plan.lg, commish: plan.uid } }]);
        break;
      } catch (err){
        var c = await ad.get(PATH.code(plan.code));
        if (c.exists && c.data && c.data.lg === plan.lg) break;                 /* it committed; only the answer was lost */
        if (c.exists && attempt < 5){ plan.code = null; continue; }           /* the code was taken a moment ago: draw another */
        throw err;
      }
    }
    plan.meta = live; plan.done = true;
    return plan;
  } catch (err){
    var e = CloudError(classify(err) === 'other' ? 'other' : classify(err), MOVE_FAIL, err);
    e.why = cloudMsg(err); e.plan = plan; e.step = step; e.move = true;
    throw e;
  }
}
/* ===== HQ CLOUD LAYER END ===== */
