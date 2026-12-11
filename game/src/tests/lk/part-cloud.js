/* ===== HQ CLOUD LAYER BEGIN =====
   Plain JavaScript: no DOM, no SDK import. It needs these globals, set by the page (or by the emulator test):
   LGE (lg-engine.js), LGSTD (lg-std.js), STD = LGSTD.make(LGE), STD_RULES (the rules object the game embeds).
   Three parts: (1) a thin ADAPTER over Firestore, (2) PURE functions that turn a Standard league into cloud documents and back,
   (3) the CLOUD OPERATIONS (create, resume, read) written against the adapter only. */

var CLOUD_SDK_VERSION = '10.14.1';           /* the same Firebase web SDK version the game loads */
var CLOUD_FORMAT = 1;                        /* meta.v: the format of the cloud documents written by HQ */
/* the league code: 6 characters. The rules accept [A-HJKMNP-Z2-9]; HQ also leaves out B, S and Z (look like 8, 5 and 2) */
var CODE_ALPHABET = 'ACDEFGHJKMNPQRTUVWXY23456789';
var CODE_RULE = /^[A-HJKMNP-Z2-9]{6}$/;
var LG_ALPHABET = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
var NTEAMS = 8;

var ENV = {
  now: function(){ return Date.now(); },
  ints: function(n){ var a = new Uint32Array(n); globalThis.crypto.getRandomValues(a); return a; }
};
function randStr(alpha, n){
  var out = '', lim = 4294967296 - (4294967296 % alpha.length);
  while (out.length < n){ var a = ENV.ints(n); for (var i = 0; i < a.length && out.length < n; i++) if (a[i] < lim) out += alpha.charAt(a[i] % alpha.length); }
  return out;
}
ENV.code = function(){ return randStr(CODE_ALPHABET, 6); };
ENV.lg = function(){ return randStr(LG_ALPHABET, 20); };
ENV.rs = function(){ return ENV.ints(1)[0] >>> 0; };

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
  return { id: p.id, nm: p.nm, ps: p.ps, sl: p.sl, rt: Object.assign({}, p.rt), ag: p.ag, pt: p.pt, xp: p.xp, st: p.st, cr: cr };
}
function decPlayer(q, rules){
  var keys = rules.ratingKeys[q.ps];
  if (!keys || !q.rt || !Array.isArray(q.cr)) throw bad('a player record is damaged (' + q.id + ')');
  var rt = {};
  keys.forEach(function(k){ if (typeof q.rt[k] !== 'number') throw bad('a rating is missing (' + q.id + ' ' + k + ')'); rt[k] = q.rt[k]; });
  var cr = []; for (var i = 0; i + 1 < q.cr.length; i += 2) cr.push([q.cr[i], q.cr[i + 1]]);
  return { id: q.id, nm: q.nm, ps: q.ps, sl: q.sl, rt: rt, ag: q.ag, pt: q.pt, xp: q.xp, st: q.st, cr: cr };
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
function encTeam(t, rtd, up, rules){
  rules = rules || STD_RULES;
  var d = { id: String(t.id), nm: t.nm, cf: t.cf, dv: t.dv, ow: t.ow, lk: { c: t.lk.c, d: t.lk.d }, cr: t.cr, ed: t.ed,
    rc: [0, 0, 0, 0, 0], ro: t.ro.map(encPlayer), rtd: (rtd || []).slice(), bl: blOf(t.ro, rules) };
  if (up && up.length) d.up = up.slice();
  return d;
}
function decTeam(d, rules, idx){
  if (!d || String(d.id) !== String(idx) || !Array.isArray(d.ro) || !d.lk) throw bad('team chunk ' + idx + ' is damaged or missing');
  return { id: idx, nm: d.nm, cf: d.cf, dv: d.dv, ow: d.ow, lk: { c: d.lk.c, d: d.lk.d }, cr: d.cr, ed: d.ed, rc: [0, 0, 0, 0, 0],
    ro: d.ro.map(function(q){ return decPlayer(q, rules); }) };
}
function rtdStrings(pairs){ return pairs.map(function(x){ return x[0] + ':' + x[1]; }); }
function rulesOf(meta){
  var r = typeof meta.rules === 'string' ? JSON.parse(meta.rules) : meta.rules;
  if (!r || !r.ratingKeys) throw bad('the league rules are missing');
  return r;
}
function metaOf(L, uid, now){
  return { v: CLOUD_FORMAT, nm: L.nm, rs: L.rs, season: L.ssn, wk: L.wk, ph: L.ph, rules: JSON.stringify(L.rules), commish: uid,
    opts: {}, hold: false, ovr: [], updatedAt: now };
}
function weekKey(season, wk){ return season + '-' + wk; }
/* a finished week or playoff round as stored: rows are MAPS { a: home team, b: away team, pa: home points, pb: away points, src } */
function weekDocOf(rows, uid, now){
  return { games: rows.map(function(r){ return { a: r.h, b: r.a, pa: r.sc[0], pb: r.sc[1], src: r.src }; }), by: uid, t: now };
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

/* Rebuild the league record L (the shape of lg-std 1.2) from the cloud documents. Nothing is simulated: the stored weeks are applied.
   meta = the meta doc; teamDocs = 8 chunks (array, index = team); weekDocs = { 'season-week': doc }; histDocs = { 'season': doc } */
function buildLeague(meta, teamDocs, weekDocs, histDocs){
  var rules = rulesOf(meta), K = LGSTD.parts.K, season = meta.season;
  weekDocs = weekDocs || {}; histDocs = histDocs || {};
  var teams = [], rtdAll = [];
  for (var i = 0; i < NTEAMS; i++){
    var d = teamDocs[i];
    teams.push(decTeam(d, rules, i));
    (d.rtd || []).forEach(function(s){ var j = s.indexOf(':'); rtdAll.push({ s: Number(s.slice(0, j)), id: s.slice(j + 1), ti: teams.length - 1, n: rtdAll.length }); });
  }
  rtdAll.sort(function(a, b){ return a.s - b.s || a.ti - b.ti || a.n - b.n; });
  var L = { v: 2, dp: 'std', fmt: 'p8', nm: meta.nm, id: 'L' + LGE.seedFor(meta.rs, 0, K.ID, 0).toString(36).slice(0, 5), cmr: null,
    ssn: season, wk: 0, ph: 'reg', burn: rules.league.burnIn,
    sch: LGSTD.parts.makeSchedule(STD.stream(meta.rs, season, K.SCHED)), po: null, hist: [], res: [], rs: meta.rs, rules: rules,
    rtd: rtdAll.map(function(x){ return [x.s, x.id]; }), teams: teams };
  Object.keys(histDocs).map(Number).sort(function(a, b){ return a - b; }).forEach(function(s){ L.hist.push(histRowOf(s, histDocs[s])); });
  var nG = L.sch.length, w, applied = 0;
  for (w = 0; w < nG; w++){ var wd = weekDocs[weekKey(season, w)]; if (!wd) break; STD.applyWeek(L, gamesOfDoc(wd)); applied++; }
  for (w = applied; w < nG; w++) if (weekDocs[weekKey(season, w)]) throw bad('week ' + (applied + 1) + ' of season ' + season + ' is missing but a later week is stored');
  var r0 = weekDocs[weekKey(season, 100)], r1 = weekDocs[weekKey(season, 101)];
  if ((r0 || r1) && applied < nG) throw bad('a playoff round is stored before the regular season is complete');
  if (r0) STD.applyPlayoffRound(L, gamesOfDoc(r0));
  if (r1 && !r0) throw bad('the final is stored without the semifinals');
  if (r1) STD.applyPlayoffRound(L, gamesOfDoc(r1));
  if (L.wk !== meta.wk || L.ph !== meta.ph) throw bad('the league says week ' + meta.wk + ' (' + meta.ph + ') but the stored weeks give week ' + L.wk + ' (' + L.ph + ')');
  return L;
}

/* ---------- (3) cloud operations ---------- */
var PATH = {
  meta: function(lg){ return 'lgs/' + lg; },
  team: function(lg, i){ return 'lgs/' + lg + '/teams/' + i; },
  slots: function(lg){ return 'lgs/' + lg + '/slots'; },
  slot: function(lg, i){ return 'lgs/' + lg + '/slots/' + i; },
  week: function(lg, season, wk){ return 'lgs/' + lg + '/weeks/' + weekKey(season, wk); },
  sub: function(lg, season, wk, team){ return 'lgs/' + lg + '/subs/' + season + '-' + wk + '-' + team; },
  hist: function(lg, season){ return 'lgs/' + lg + '/hist/' + season; },
  code: function(code){ return 'leagueCodes/' + code; }
};
function normCode(s){ return String(s == null ? '' : s).toUpperCase().replace(/[\s-]+/g, ''); }

/* a new league, planned but not written: a random rs, the league made by the shared lg-std, the meta and the 8 chunks */
function planCreate(name, uid){
  name = cleanName(name);
  var rs = ENV.rs(), L = STD.makeLeague(rs, STD_RULES);
  L.nm = name;
  return planOf(L, uid, ENV.lg(), ENV.now());
}
function planOf(L, uid, lg, now){
  return { lg: lg, name: L.nm, rs: L.rs, uid: uid, code: null, done: false,
    meta: metaOf(L, uid, now),
    chunks: L.teams.map(function(t, i){ return encTeam(t, i === 0 ? rtdStrings(L.rtd) : [], null, L.rules); }) };
}
/* a plan for a league whose meta is already in the cloud (to finish an interrupted creation): the same league, made again from rs */
function planFromMeta(meta, lg, uid, code){
  var L = STD.makeLeague(meta.rs, rulesOf(meta));
  L.nm = meta.nm;
  var p = planOf(L, uid, lg, meta.updatedAt);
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
async function freeCode(ad){
  for (var i = 0; i < 12; i++){
    var c = ENV.code(), g = await ad.get(PATH.code(c));
    if (!g.exists) return c;
  }
  throw CloudError('exists', 'No free league code was found after 12 tries. Please try again.');
}
/* look at what already exists for this plan: { meta, teams:[bool x8], code, codeTaken } */
async function inspectCreate(ad, plan){
  var m = await ad.get(PATH.meta(plan.lg)), ts = [];
  for (var i = 0; i < NTEAMS; i++) ts.push(await ad.get(PATH.team(plan.lg, i)));
  var c = plan.code ? await ad.get(PATH.code(plan.code)) : { exists: false, data: null };
  return { meta: m.exists, teams: ts.map(function(t){ return t.exists; }), code: !!(c.exists && c.data && c.data.lg === plan.lg),
    codeTaken: !!(c.exists && c.data && c.data.lg !== plan.lg) };
}
function failed(plan, err, wrote){
  var e = CloudError(classify(err) === 'other' ? 'other' : classify(err), cloudMsg(err), err);
  e.plan = plan; e.wrote = wrote; return e;
}
/* ONE atomic batch: meta + 8 team chunks + the code (10 writes, 8 getAfter() calls in the rules). Either all of it is there or none.
   On a collision of the code (someone made the same code a moment ago) a new code is drawn and the batch is tried again. */
async function createLeague(ad, plan){
  var attempt = 0;
  for (;;){
    if (!plan.code){ try { plan.code = await freeCode(ad); } catch (e){ throw failed(plan, e, 'nothing'); } }
    try { await ad.batch(createOps(plan, true, [0, 1, 2, 3, 4, 5, 6, 7], true)); plan.done = true; return plan; }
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
    if (!ops.length){ plan.done = true; return { wrote: 0, already: 2 + NTEAMS, plan: plan }; }
    try { await ad.batch(ops); plan.done = true; return { wrote: ops.length, already: 2 + NTEAMS - ops.length, plan: plan }; }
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
  if (!CODE_RULE.test(code)) throw CloudError('bad', 'A league code has 6 letters and digits (for example K7M2QX).');
  var g = await ad.get(PATH.code(code));
  return g.exists ? { code: code, lg: g.data.lg, commish: g.data.commish } : null;
}
/* everything needed to rebuild the league after the meta doc is known. cache = { weeks, hist } keeps documents that never change. */
async function readParts(ad, lg, meta, cache){
  cache = cache || { weeks: {}, hist: {} };
  var season = meta.season, i, p = [];
  for (i = 0; i < NTEAMS; i++) p.push(ad.get(PATH.team(lg, i)));
  var slotsP = ad.list(PATH.slots(lg));
  function want(key, path){ if (cache.weeks[key]) return null; return ad.get(path).then(function(g){ if (g.exists) cache.weeks[key] = g.data; }); }
  var wp = [], nG = 14;
  for (i = 0; i < Math.min(meta.wk, nG); i++) wp.push(want(weekKey(season, i), PATH.week(lg, season, i)));
  if (meta.wk >= nG) wp.push(want(weekKey(season, 100), PATH.week(lg, season, 100)));
  if (meta.wk >= nG + 2) wp.push(want(weekKey(season, 101), PATH.week(lg, season, 101)));
  for (var s = 1; s < season; s++) (function(s){
    if (!cache.hist[s]) wp.push(ad.get(PATH.hist(lg, s)).then(function(g){ if (g.exists) cache.hist[s] = g.data; }));
  })(s);
  var teamSnaps = await Promise.all(p), slotList = await slotsP;
  await Promise.all(wp.filter(Boolean));
  var teamDocs = teamSnaps.map(function(g, k){ if (!g.exists) throw CloudError('data', 'Team ' + (k + 1) + ' of this league is missing in the cloud. The creation of the league was probably interrupted: if you are the commissioner, press RESUME.'); return g.data; });
  var slots = {}; slotList.forEach(function(d){ slots[d.id] = d.data; });
  return { teamDocs: teamDocs, slots: slots, weeks: cache.weeks, hist: cache.hist };
}

/* ===================================================================================================================
   MILESTONE 2: the week. Submissions, SIM marks, void, hold and ADVANCE (one transaction), and the AUDIT of rating changes.
   =================================================================================================================== */
/* the week number used in document keys: a regular week is its own number, a playoff round is 100 + round (semifinals 100, final 101) */
function planWeekNo(plan){ return plan.kind === 'reg' ? plan.week : (plan.kind === 'po' ? 100 + plan.round : null); }
function ovrKey(season, wkNo, gi){ return season + '-' + wkNo + '-' + gi; }
function nextStamp(old){ return Math.max(ENV.now(), (old || 0) + 1); }
function humansOf(slots){ var h = []; for (var i = 0; i < NTEAMS; i++) if (slots[String(i)]) h.push(i); return h; }
function roundName(plan){
  if (plan.kind === 'reg') return 'WEEK ' + (plan.week + 1) + ' OF ' + 14;
  if (plan.kind === 'po') return plan.round === 0 ? 'PLAYOFFS: SEMIFINALS' : 'PLAYOFFS: THE FINAL';
  return 'SEASON OVER';
}
/* the submissions of one week or round: the sub documents of the teams that play in it (a read per team, at most 8) */
async function readSubs(g, lg, season, wkNo, plan){
  var teams = []; plan.pairs.forEach(function(p){ teams.push(p[0], p[1]); });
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
      g.subs.push({ team: s.team, uid: d.uid, t: d.t, sc: fwd ? [d.pa, d.pb] : [d.pb, d.pa], okGi: d.gi === gi });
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
/* every document the advance needs, read through g.get (a transaction or the adapter); past weeks and history come from the cache */
async function readForAdvance(g, lg, m, cache, noSlots){
  cache = cache || { weeks: {}, hist: {} };
  var season = m.season, i, tp = [], sp = [];
  for (i = 0; i < NTEAMS; i++){ tp.push(g.get(PATH.team(lg, i))); if (!noSlots) sp.push(g.get(PATH.slot(lg, i))); }
  var wp = [];
  function want(key, path){ if (!cache.weeks[key]) wp.push(g.get(path).then(function(x){ if (x.exists) cache.weeks[key] = x.data; })); }
  for (i = 0; i < Math.min(m.wk, 14); i++) want(weekKey(season, i), PATH.week(lg, season, i));
  if (m.wk >= 14) want(weekKey(season, 100), PATH.week(lg, season, 100));
  if (m.wk >= 16) want(weekKey(season, 101), PATH.week(lg, season, 101));
  for (var s = 1; s < season; s++) (function(s){ if (!cache.hist[s]) wp.push(g.get(PATH.hist(lg, s)).then(function(x){ if (x.exists) cache.hist[s] = x.data; })); })(s);
  var ts = await Promise.all(tp), ss = await Promise.all(sp); await Promise.all(wp);
  var slots = {}; ss.forEach(function(x, k){ if (x.exists) slots[String(k)] = x.data; });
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
  var reads = 0, result = null;
  await ad.transaction(async function(tx){
    reads = 0; result = null;
    var g = { get: function(p){ reads++; return tx.get(p); } };
    var mg = await g.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    if (o.mode === 'unhold'){ var u = Object.assign({}, m, { hold: false, updatedAt: nextStamp(m.updatedAt) }); tx.set(PATH.meta(lg), u); result = { kind: 'unheld', meta: u, reads: reads }; return; }
    var parts = await readForAdvance(g, lg, m, o.cache);
    var L = buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    var plan = STD.nextGames(L);
    if (plan.kind === 'done') throw CloudError('bad', 'The season is over. The next step is the OFFSEASON.');
    var wkNo = planWeekNo(plan);
    var cur = await g.get(PATH.week(lg, m.season, wkNo));
    if (cur.exists) throw CloudError('stale', STALE_TEXT);
    var subs = await readSubs(g, lg, m.season, wkNo, plan);
    var humans = humansOf(parts.slots);
    var sit = weekSituation(L, plan, subs, humans, m.ovr, m.season, wkNo, o.picks);
    if (sit.conflicts.length) throw CloudError('bad', 'Two players sent different scores for the same game. Choose which one counts (USE THIS ONE) or VOID one of them first.');
    if (sit.ties.length){ var tg = sit.games[sit.ties[0]]; throw CloudError('bad', 'A playoff game cannot end in a tie (' + L.teams[tg.h].nm + ' ' + tg.use.sc[0] + ' - ' + tg.use.sc[1] + ' ' + L.teams[tg.a].nm + '). Ask the players to check the score, or VOID that result.'); }
    var now = nextStamp(m.updatedAt);
    if (o.mode === 'hold'){ var hm = Object.assign({}, m, { hold: true, updatedAt: now }); tx.set(PATH.meta(lg), hm); result = { kind: 'held', meta: hm, missing: sit.missing.slice(), reads: reads }; return; }
    if (sit.missing.length && o.mode !== 'sim') throw CloudError('bad', 'Some games with a person in them have not been played. Choose ADVANCE AND SIM THE MISSING GAMES or WAIT.');
    var res = plan.kind === 'reg' ? STD.playWeekWith(L, sit.hum, { humans: humans }) : STD.playoffRoundWith(L, sit.hum, { humans: humans });
    if (res.held) throw CloudError('bad', 'The engine held the week (unexpected).');
    var wdoc = weekDocOf(res.games, o.uid, now);
    var nm = Object.assign({}, m, { wk: L.wk, ph: L.ph, season: L.ssn, hold: false, ovr: [], updatedAt: now });
    tx.set(PATH.week(lg, m.season, wkNo), wdoc);
    tx.set(PATH.meta(lg), nm);
    result = { kind: 'advanced', meta: nm, week: wdoc, wkNo: wkNo, games: res.games, autoSim: res.autoSim || [], xp: res.xp, done: !!res.done, ch: res.ch == null ? null : res.ch, ru: res.ru == null ? null : res.ru, reads: reads, writes: 2, plan: plan };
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
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var key = ovrKey(m.season, o.wkNo, o.gi), pre = m.season + '-' + o.wkNo + '-';
    var ovr = (m.ovr || []).filter(function(x){ return x.indexOf(pre) === 0 && x !== key; });
    if (o.on) ovr.push(key);
    if (ovr.length > 20) throw CloudError('bad', 'At most 20 games can be marked SIM.');
    var nm = Object.assign({}, m, { ovr: ovr, updatedAt: nextStamp(m.updatedAt) });
    tx.set(PATH.meta(lg), nm); out = nm;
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
async function runOffseason(ad, lg, o){
  var reads = 0, result = null;
  await ad.transaction(async function(tx){
    reads = 0; result = null;
    var g = { get: function(p){ reads++; return tx.get(p); } };
    var mg = await g.get(PATH.meta(lg));
    if (!mg.exists) throw CloudError('missing', 'This league does not exist in the cloud.');
    var m = mg.data;
    if (m.commish !== o.uid) throw CloudError('denied', 'Only the commissioner can do this.');
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var parts = await readForAdvance(g, lg, m, o.cache, true);
    var L = buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    if (STD.nextGames(L).kind !== 'done') throw CloudError('bad', 'The season is not over yet: the playoffs must finish before the offseason.');
    var season = m.season, hg = await g.get(PATH.hist(lg, season));
    if (hg.exists) throw CloudError('stale', STALE_TEXT);
    var res = STD.offseason(L, STD.newCtx());
    var now = nextStamp(m.updatedAt), row = L.hist[L.hist.length - 1];
    var docs = L.teams.map(function(t, i){ return encTeam(t, i === 0 ? rtdStrings(L.rtd) : [], null, L.rules); });
    docs.forEach(function(d, i){ tx.set(PATH.team(lg, i), d); });
    tx.set(PATH.hist(lg, season), histDocOf(row, now));
    var nm = Object.assign({}, m, { season: L.ssn, wk: 0, ph: 'reg', hold: false, ovr: [], updatedAt: now });
    tx.set(PATH.meta(lg), nm);
    result = { kind: 'offseason', meta: nm, report: res.report, retired: res.retired, row: row, season: season, reads: reads, writes: 10 };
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
    if (staleMeta(m, o.expect)) throw CloudError('stale', STALE_TEXT);
    var nm = Object.assign({}, m, { nm: name, updatedAt: nextStamp(m.updatedAt) });
    tx.set(PATH.meta(lg), nm); out = nm;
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
function freeSlot(ad, lg, idx){ return ad.del(PATH.slot(lg, idx)); }
async function takeSlot(ad, lg, idx, uid, name){
  var d = slotDoc({ uid: uid, g: null, nm: name, since: ENV.now() }, {});
  await ad.set(PATH.slot(lg, idx), d); return d;
}
/* the history of a league as rows for the screens: [{ s, ch, ru, st }] from the hist documents */
function championsOf(L){
  var titles = {}, runner = {};
  L.hist.forEach(function(h){ titles[h.ch] = (titles[h.ch] || 0) + 1; runner[h.ru] = (runner[h.ru] || 0) + 1; });
  return { rows: L.hist.slice().sort(function(a, b){ return b.s - a.s; }), titles: titles, runner: runner };
}
/* ===== HQ CLOUD LAYER END ===== */
