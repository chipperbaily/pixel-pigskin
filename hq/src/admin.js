/* =====================================================================
   PIXEL PIGSKIN ADMIN (HQ 0.24): ONE page, ONE Google sign-in, four tabs: REPORTS | BALANCE | LEAGUES AND LOGINS | HEALTH.
   HQ 0.36 adds the HEALTH VIEW box (last 7 days: players, games, errors, versions) at the top of every tab, worked out only from what the page already reads.
   LOOK ONLY, with ONE exception (HQ 0.34): the AUTO DATA box on the RECORDINGS tab writes the one document config/recs = {on, every, rep, part (only when true)} (setDoc, nothing else). Every other call this page makes to the cloud is a READ (getDoc / getDocs / one count-and-sum). It has no delete or send call anywhere in it.
   Firebase is loaded ONLY after a button press (SIGN IN WITH GOOGLE). Nothing is stored in this browser.
   ===================================================================== */
@@CONFIG@@
var APP_NAME = 'hq-admin';
var ADMIN_VERSION = '@@VER@@';
var FREE = {reads:50000, writes:20000, deletes:20000, gib:1};       /* the Spark (free) plan, as assumed: the Firebase console Usage page has the real numbers */
var HV_DAYS = 7, REP_LIMIT = 50, BAL_CAP = 10000, PAGE = 500, QUIET_DAYS = 14, WEEK_BX_MAX = 39000, DOC_MAX = 1048576;
var LINKS = {
  usage: 'https://console.firebase.google.com/project/pixel-pigskin/usage',
  auth: 'https://console.firebase.google.com/project/pixel-pigskin/authentication/users',
  data: 'https://console.firebase.google.com/project/pixel-pigskin/firestore/data',
  rules: 'https://console.firebase.google.com/project/pixel-pigskin/firestore/rules'
};
var TABS = [['reports', 'REPORTS'], ['recs', 'RECORDINGS'], ['balance', 'BALANCE'], ['ranked', 'RANKED'], ['leagues', 'LEAGUES AND LOGINS'], ['health', 'HEALTH'], ['library', 'LIBRARY']];

/* ---------- small helpers (the page is built from text nodes only: a strange name in the cloud can never run as code) ---------- */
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
function cards(list){ return el('div', {class:'cards'}, list.map(function(c){ return el('div', {class:'card'}, [el('b', null, c[1]), el('span', null, c[0])]); })); }
function table(cols, rows, opt){
  opt = opt || {};
  var tb = el('table', {class:'tbl', id:opt.id || null}), tr = el('tr');
  cols.forEach(function(c){ tr.appendChild(el('th', {class:(c.n ? 'n' : '') + (c.hm ? ' hm' : '')}, c.h)); });
  tb.appendChild(el('thead', null, tr));
  var body = el('tbody');
  rows.forEach(function(r, i){
    var row = el('tr', {class:opt.click ? 'click' : null});
    if (opt.click) row.addEventListener('click', function(){ opt.click(r); });
    cols.forEach(function(c){ row.appendChild(el('td', {class:(c.n ? 'n' : '') + (c.hm ? ' hm' : '')}, c.v(r, i))); });
    body.appendChild(row);
  });
  tb.appendChild(body);
  return el('div', {class:'wrap'}, tb);
}
function brTabs(id, list, cur, pick){
  return el('div', {class:'tabs2', id:id, role:'tablist'}, list.map(function(x){
    return el('button', {type:'button', role:'tab', class:'t2' + (x[0] === cur ? ' on' : ''), 'data-tab':x[0], 'aria-selected':x[0] === cur ? 'true' : 'false', onclick:function(){ pick(x[0]); }}, x[1]);
  }));
}
function p2(n){ return (n < 10 ? '0' : '') + n; }
function when(t, secs){
  if (!isNum(t) || t <= 0) return '-';
  var d = new Date(t); if (isNaN(d.getTime())) return '-';
  var s = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  if (secs){ var o = -d.getTimezoneOffset(), a = Math.abs(o); s += ':' + p2(d.getSeconds()) + ' (UTC' + (o < 0 ? '-' : '+') + p2(Math.floor(a / 60)) + ':' + p2(a % 60) + ')'; }
  return s;
}
function dayOf(t){ var d = new Date(t); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
function cut(s, n){ s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '...' : s; }
function ago(t, now){
  if (!isNum(t) || t <= 0) return '-';
  var s = Math.max(0, Math.round(((now || Date.now()) - t) / 1000));
  if (s < 90) return s + ' SEC AGO'; if (s < 5400) return Math.round(s / 60) + ' MIN AGO';
  if (s < 129600) return Math.round(s / 3600) + ' HOURS AGO'; return Math.round(s / 86400) + ' DAYS AGO';
}
function classify(e){
  var c = String((e && (e.code || e.name)) || ''), m = String((e && e.message) || '');
  if (/permission-denied|PERMISSION_DENIED|unauthenticated/i.test(c + ' ' + m)) return 'denied';
  if (/resource-exhausted|quota/i.test(c + ' ' + m)) return 'quota';
  if (/unavailable|deadline-exceeded|network|offline|failed to fetch|timeout/i.test(c + ' ' + m)) return 'net';
  return 'other';
}
function errText(e){
  var k = classify(e);
  if (k === 'denied') return 'The cloud refused this read. Either this is not the right Google account, or the rules that allow it are not published yet.';
  if (k === 'quota') return 'The free daily limit of the cloud was reached. Nothing is lost; try again tomorrow.';
  if (k === 'net') return 'The connection to the cloud failed. Check the internet connection and try again.';
  return 'The cloud reported a problem.' + (e && e.message ? ' (' + cut(e.message, 160) + ')' : '');
}

/* ---------- the route tree, route drawing and the game's standard library (NFLC): copied from HQ's PLAYBOOK code (part-playbook.js), which copies the game's pd.js ---------- */
@@PB@@

var LIB_ONLY = @@LIBONLY@@; if (LIB_ONLY) document.body.className = 'libonly'; /* true only in the stand-alone pigskin-library.html (a working copy of the LIBRARY page: no tabs, no sign-in) */

/* ---------- state ---------- */
function fresh(){ return {
  auth:{kind:'none'}, tab:'reports', busy:null, msg:null, reads:0,
  rp:{status:'idle', rows:[], sel:null, note:null},
  cf:{status:'idle', on:false, every:5, rep:1, part:false, missing:true, dOn:false, dEvery:'5', dRep:'1', dPart:false, note:null, ok:null, st:null, busy:false},
  rc:{status:'idle', rows:[], sel:null, note:null, more:false, last:null, sum:null, msg:'', saving:false},
  bal:{status:'idle', note:null, src:null, rows:[], stats:null, progress:0, at:0},
  lg:{status:'idle', rows:[], note:null, at:0},
  hl:{status:'idle', rtt:[], probes:[], weeks:[], at:0, note:null}
}; }
var state = fresh();

/* ---------- Firebase: loaded on a button press only ---------- */
function sdkImport(url){ return (typeof window.__hqImport === 'function') ? window.__hqImport(url) : import(url); }
var FB = {sdk:null, loading:null, watch:false};
function loadSdk(){
  if (FB.sdk) return Promise.resolve(FB.sdk);
  if (!FB.loading) FB.loading = (async function(){
    var base = SDK_BASE + CLOUD_SDK_VERSION + '/';
    var mods = await Promise.all([sdkImport(base + 'firebase-app.js'), sdkImport(base + 'firebase-auth.js'), sdkImport(base + 'firebase-firestore.js')]);
    var A = mods[0], F = mods[1], X = mods[2];
    var app = A.initializeApp(CLOUD_CONFIG, APP_NAME), auth = F.getAuth(app), db = openDb(X, app);
    try { X.setLogLevel('silent'); } catch (e){}
    try {   /* local testing only: ?cloudemu=<firestore port>:<auth port>, honoured on localhost and nowhere else */
      var q = location.hostname === 'localhost' ? new URLSearchParams(location.search).get('cloudemu') : null;
      if (q){ var pp = q.split(':'); F.connectAuthEmulator(auth, 'http://127.0.0.1:' + (+pp[1] || 9099), {disableWarnings:true}); X.connectFirestoreEmulator(db, '127.0.0.1', +pp[0] || 8080); }
    } catch (e){}
    FB.sdk = {A:A, F:F, X:X, app:app, auth:auth, db:db};
    return FB.sdk;
  })().catch(function(e){ FB.loading = null; throw e; });
  return FB.loading;
}
function authFromUser(u){
  if (!u) return {kind:'none'};
  var g = !u.isAnonymous && (u.providerData || []).some(function(p){ return p && p.providerId === 'google.com'; });
  return {kind:u.isAnonymous ? 'anon' : (g ? 'google' : 'other'), uid:u.uid, email:u.email || null, name:u.displayName || null};
}
async function signIn(){
  var sdk = await loadSdk();
  if (sdk.auth.authStateReady) await sdk.auth.authStateReady();
  var u = sdk.auth.currentUser;
  if (!u || authFromUser(u).kind !== 'google'){
    var provider = new sdk.F.GoogleAuthProvider(); provider.setCustomParameters({prompt:'select_account'});
    u = (await sdk.F.signInWithPopup(sdk.auth, provider)).user;
  }
  var keep = state.reads; state = fresh(); state.reads = keep; state.auth = authFromUser(u);
  keepSignedIn(true); watchSignIn(sdk);
}
function watchSignIn(sdk){
  if (FB.watch) return; FB.watch = true;
  sdk.F.onAuthStateChanged(sdk.auth, function(u2){ if (!u2 && state.auth.kind !== 'none'){ keepSignedIn(false); state = fresh(); render(); } });
}
async function signOutNow(){
  keepSignedIn(false);
  if (FB.sdk){ try { await FB.sdk.F.signOut(FB.sdk.auth); } catch (e){} }
  state = fresh(); render();
}
/* 0.31: STAY SIGNED IN. Firebase already keeps the login in this browser; the page just never asked for it back, because it loads no cloud code until a button
   press. One small mark (this key) says "this browser signed in here": on the next visit the page quietly gets the saved login back, with no pop-up and no
   reads. Never signed in, or signed out on purpose: no mark, so nothing loads until the button is pressed, as before. */
var KEEP_KEY = 'pp-admin-keep';
function keepSignedIn(on){ try { if (on) localStorage.setItem(KEEP_KEY, '1'); else localStorage.removeItem(KEEP_KEY); } catch (e){} }
async function restoreSignIn(){
  var mark = null; try { mark = localStorage.getItem(KEEP_KEY); } catch (e){}
  if (mark !== '1' || LIB_ONLY) return;
  state.busy = 'Restoring your sign-in...'; render();
  try {
    var sdk = await loadSdk();
    if (sdk.auth.authStateReady) await sdk.auth.authStateReady();
    var u = sdk.auth.currentUser;
    if (u && authFromUser(u).kind === 'google'){ var rd = state.reads, tb = state.tab; state = fresh(); state.reads = rd; state.tab = tb; state.auth = authFromUser(u); watchSignIn(sdk); }
    else keepSignedIn(false);
  } catch (e){ /* offline or blocked: stay on the sign-in screen, keep the mark so the next visit tries again */ }
  state.busy = null; render();
}
async function runBusy(text, fn){
  if (state.busy) return;
  state.busy = text; state.msg = null; render();
  try { await fn(); } catch (e){ state.msg = {kind:'err', text:errText(e)}; } finally { state.busy = null; render(); }
}
/* the ONE way this page reads: every document it gets back is counted against this session's read total */
async function readDocs(q){
  var X = FB.sdk.X, snap = await X.getDocs(q);
  state.reads += Math.max(1, snap.docs.length);
  return snap;
}
async function readDoc(path){
  var X = FB.sdk.X, snap = await X.getDoc(X.doc(FB.sdk.db, path));
  state.reads += 1;
  return snap;
}

/* ===================== REPORTS ===================== */
function repParse(txt){
  var lines = String(txt || '').split(/\r?\n/), i = 1;
  while (i < lines.length && !lines[i].trim()) i++;
  var first = (lines[i] || '').trim().replace(/^WHAT HAPPENED:\s*/i, ''), errLine = null, n = 0, firstErr = '';
  lines.forEach(function(l){
    if (errLine === null && /^ERRORS:/.test(l)) errLine = l.trim();
    else { var m = /^ERROR (\d+):\s*(.*)$/.exec(l); if (m){ n++; if (!firstErr) firstErr = m[2]; } }
  });
  var errs = errLine || (n ? 'ERRORS: ' + n + '. FIRST: ' + firstErr : '');
  return {title:(lines[0] || '').trim(), first:cut(first, 140), errs:cut(errs, 100)};
}
/* ----- HQ 0.35: the new report sections (Build v3.48 play calls and ratings, v3.50 usage, errors, device). The text is read, never changed. ----- */
/* Every line is optional: an older report simply has no sections. Section lines start at the left edge; their rows start with one space. */
function secHead(l){
  if (/^PLAY CALLS SINCE THE LAST REPORT:/.test(l)) return 'pc';
  if (/^MY CALLS\b/.test(l)) return 'calls';
  if (/^DEFENSES FACED\b/.test(l)) return 'defs';
  if (/^RATINGS:/.test(l)) return 'rat';
  if (/^RATED GAMES\b/.test(l)) return 'rated';
  if (/^USAGE SINCE THE LAST REPORT:/.test(l)) return 'usage';
  if (/^ERRORS SINCE THE LAST REPORT:/.test(l)) return 'errs';
  if (/^DEVICE:/.test(l)) return 'dev';
  return null;
}
function secNums(s){ return String(s).split('/').map(function(x){ var n = Number(x.trim()); return isFinite(n) ? n : 0; }); }
function repSections(txt){
  var out = {has:false, pc:null, calls:[], other:null, defs:[], rat:null, usage:null, errs:null, dev:null}, cur = null, usage = null;
  String(txt || '').split(/\r?\n/).forEach(function(l){
    var h = /^\S/.test(l) ? secHead(l) : null, m;
    if (h){
      cur = h; out.has = true;
      if (h === 'pc'){ m = /(\d+)\s+SNAPS,\s*SUGGESTED PLAY TAKEN\s+(\d+)/.exec(l); out.pc = {sn:m ? +m[1] : 0, sg:m ? +m[2] : 0}; }
      else if (h === 'rat'){ m = /TOO EASY\s+(\d+),\s*ABOUT RIGHT\s+(\d+),\s*TOO HARD\s+(\d+),\s*NOT RATED\s+(\d+)/.exec(l); out.rat = m ? {easy:+m[1], right:+m[2], hard:+m[3], none:+m[4]} : null; }
      else if (h === 'usage') usage = out.usage = {games:[], set:[], lg:null, up:[], pb:null, scr:[], ses:null};
      else if (h === 'errs'){ out.errs = []; }
      else if (h === 'dev') out.dev = l.replace(/^DEVICE:\s*/, '').trim();
      return;
    }
    if (!/^\s+\S/.test(l)) return;
    var t = l.trim();
    if (cur === 'calls' || cur === 'defs'){
      m = /^(.*?):\s*([\d\s\/.\-]+)$/.exec(t); if (!m) return;
      var v = secNums(m[2]), o = /^OTHER \((\d+) PLAYS\)$/.exec(m[1]);
      if (cur === 'calls' && o) out.other = {plays:+o[1], v:v};
      else (cur === 'calls' ? out.calls : out.defs).push({n:m[1], v:v});
    } else if (cur === 'errs'){
      m = /^(\d+)x\s+(.*)$/.exec(t); if (!m) return;
      var mv = /^(.*) (v[\w.\-]+)$/.exec(m[2]);
      out.errs.push({c:+m[1], msg:mv ? mv[1] : m[2], v:mv ? mv[2] : '-'});
    } else if (cur === 'usage' && usage){
      var kv = /^([A-Z][A-Z ]*?)(?: \([^)]*\))?:\s*(.*)$/.exec(t); if (!kv) return;
      var key = kv[1], val = kv[2];
      if (key === 'GAMES') val.split(', ').forEach(function(p){ var g = /^(.*) (\d+)\/(\d+)\/(\d+)$/.exec(p.trim()); if (g) usage.games.push({mode:g[1], s:+g[2], f:+g[3], q:+g[4]}); });
      else if (key === 'SETTINGS AT FINISHED GAMES') val.split(', ').forEach(function(p){ var g = /^(level|speed|controls|defense calls|defense cards|default call) (.*) (\d+)$/.exec(p.trim()); if (g) usage.set.push({k:g[1], v:g[2], n:+g[3]}); });
      else if (key === 'LEAGUE'){ var a = /SEASONS FINISHED (\d+), WEEKS PLAYED (\d+), WEEKS SIMMED (\d+)/.exec(val); if (a) usage.lg = {se:+a[1], pl:+a[2], sim:+a[3]}; }
      else if (key === 'UPGRADES') { if (val !== 'NONE') val.split(', ').forEach(function(p){ var g = /^(.*) ([\d.\-]+(?:\/[\d.\-]+){3})$/.exec(p.trim()); if (g) usage.up.push({k:g[1], v:secNums(g[2])}); }); }
      else if (key === 'PLAYBOOK'){ var b = /DESIGNED (\d+), EDITS (\d+), PLAYS IN THE BOOK (\S+), SNAPS FROM OWN PLAYS (\d+) OF (\d+)/.exec(val); if (b) usage.pb = {nw:+b[1], ed:+b[2], book:b[3], own:+b[4], all:+b[5]}; }
      else if (key === 'SCREENS OPENED') { if (val !== 'NONE') val.split(', ').forEach(function(p){ var g = /^(.*) (\d+)$/.exec(p.trim()); if (g) usage.scr.push({k:g[1], n:+g[2]}); }); }
      else if (key === 'SESSIONS'){ var s = /APP OPENS (\d+), MINUTES PLAYED ([\d.]+)/.exec(val); if (s) usage.ses = {open:+s[1], min:+s[2]}; }
    }
  });
  return out;
}
function repSec(r){ if (!r.sec) r.sec = repSections(r.txt); return r.sec; }
/* the sums across the loaded reports (each report covers the games since the previous one, so they add up) */
function repSum(rows){
  var s = {n:0, rat:{easy:0, right:0, hard:0, none:0}, sn:0, sg:0, calls:{}, defs:{}, modes:{}, errs:{}, set:{}, up:{}, ses:{open:0, min:0}, lg:{se:0, pl:0, sim:0}, pb:{nw:0, ed:0, own:0, all:0}, scr:{}, devs:{}};
  rows.forEach(function(r){
    var x = repSec(r); if (!x.has) return; s.n++;
    if (x.rat){ s.rat.easy += x.rat.easy; s.rat.right += x.rat.right; s.rat.hard += x.rat.hard; s.rat.none += x.rat.none; }
    if (x.pc){ s.sn += x.pc.sn; s.sg += x.pc.sg; }
    x.calls.forEach(function(c){ s.calls[c.n] = (s.calls[c.n] || 0) + (c.v[0] || 0); });
    x.defs.forEach(function(c){ s.defs[c.n] = (s.defs[c.n] || 0) + (c.v[0] || 0); });
    (x.errs || []).forEach(function(e){ var k = e.msg + '\u0001' + e.v, o = s.errs[k] = s.errs[k] || {msg:e.msg, v:e.v, c:0}; o.c += e.c; });
    if (x.dev){ s.devs[x.dev] = (s.devs[x.dev] || 0) + 1; }
    var u = x.usage; if (!u) return;
    u.games.forEach(function(g){ var m = s.modes[g.mode] = s.modes[g.mode] || {mode:g.mode, s:0, f:0, q:0}; m.s += g.s; m.f += g.f; m.q += g.q; });
    u.set.forEach(function(g){ var k = g.k + '\u0001' + g.v, o = s.set[k] = s.set[k] || {k:g.k, v:g.v, n:0}; o.n += g.n; });
    u.up.forEach(function(g){ var o = s.up[g.k] = s.up[g.k] || {k:g.k, n:0, cr:0}; o.n += g.v[0]; o.cr += g.v[1]; });
    u.scr.forEach(function(g){ s.scr[g.k] = (s.scr[g.k] || 0) + g.n; });
    if (u.ses){ s.ses.open += u.ses.open; s.ses.min += u.ses.min; }
    if (u.lg){ s.lg.se += u.lg.se; s.lg.pl += u.lg.pl; s.lg.sim += u.lg.sim; }
    if (u.pb){ s.pb.nw += u.pb.nw; s.pb.ed += u.pb.ed; s.pb.own += u.pb.own; s.pb.all += u.pb.all; }
  });
  function arr(o, f){ return Object.keys(o).map(function(k){ return f ? f(k, o[k]) : o[k]; }); }
  s.topErrs = arr(s.errs).sort(function(a, b){ return b.c - a.c || (a.msg < b.msg ? -1 : 1); }).slice(0, 10);
  var cl = arr(s.calls, function(k, v){ return {n:k, c:v}; }).filter(function(x){ return x.c > 0; }), dl = arr(s.defs, function(k, v){ return {n:k, c:v}; }).filter(function(x){ return x.c > 0; });
  var most = function(a, b){ return b.c - a.c || (a.n < b.n ? -1 : 1); }, least = function(a, b){ return a.c - b.c || (a.n < b.n ? -1 : 1); };
  s.callMost = cl.slice().sort(most).slice(0, 10); s.callLeast = cl.slice().sort(least).slice(0, 10);
  s.defMost = dl.slice().sort(most).slice(0, 10); s.defLeast = dl.slice().sort(least).slice(0, 10);
  s.modeList = arr(s.modes).sort(function(a, b){ return b.s - a.s || (a.mode < b.mode ? -1 : 1); });
  return s;
}
function pctOf(a, b){ return b > 0 ? Math.round(a * 1000 / b) / 10 + '%' : '-'; }
/* HQ 0.31: the shared inbox adminReports/{id} = {txt, t, v, by, from}; only this account can read it (the rules check the verified Google e-mail) */
var ADMIN_EMAIL = 'micahbennett@gmail.com';
function isAdminEmail(e){ return typeof e === 'string' && e.trim().toLowerCase() === ADMIN_EMAIL; }
function repNorm(id, d, old){
  d = isObj(d) ? d : {};
  var txt = typeof d.txt === 'string' ? d.txt : '', p = repParse(txt);
  return {id:(old ? 'old-' : '') + id, old:!!old, t:isNum(d.t) ? d.t : 0, v:cut(str(d.v, '-'), 12), by:cut(str(d.by, '-'), 12), from:old ? 'OLD' : cut(str(d.from, '-'), 120), txt:txt, title:p.title, first:p.first, errs:p.errs};
}
function repErrCount(r){ var e = r.errs || '', m = /^ERRORS?:\s*(\d+)/i.exec(e); return m ? +m[1] : (!e || /^ERRORS?:\s*(NONE|0)\b/i.test(e) ? 0 : 1); }
async function loadReports(){
  var rp = state.rp, uid = state.auth.uid;
  if (rp.status === 'loading' || state.auth.kind !== 'google') return;
  rp.note = null;
  if (!isAdminEmail(state.auth.email)){ rp.rows = []; rp.status = 'notadmin'; return; }       /* not the admin account: one line, nothing is read */
  rp.status = 'loading';
  try {
    var X = FB.sdk.X;
    var snap = await readDocs(X.query(X.collection(FB.sdk.db, 'adminReports'), X.orderBy('t', 'desc'), X.limit(REP_LIMIT)));
    if (state.rp !== rp) return;
    var rows = snap.docs.map(function(d){ return repNorm(d.id, d.data(), false); });
    /* the older reports this account sent to itself (users/{uid}/reports): one more read, marked OLD; if the cloud refuses it, they are simply not shown */
    try { var os = await readDocs(X.query(X.collection(FB.sdk.db, 'users/' + uid + '/reports'), X.orderBy('t', 'desc'), X.limit(REP_LIMIT)));
      os.docs.forEach(function(d){ rows.push(repNorm(d.id, d.data(), true)); }); } catch (e2){}
    if (state.rp !== rp) return;
    rp.rows = rows.sort(function(a, b){ return (b.t - a.t) || (a.id < b.id ? 1 : (a.id > b.id ? -1 : 0)); }).slice(0, REP_LIMIT);
    rp.status = 'ok'; rp.at = Date.now();
  } catch (e){
    if (state.rp !== rp) return;
    var k = classify(e); rp.rows = []; rp.status = k === 'denied' ? 'refused' : (k === 'net' ? 'net' : 'other'); rp.note = errText(e);
  }
  render();
}
function repSelect(){ try { var b = document.getElementById('repText'), r = document.createRange(); r.selectNodeContents(b); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e){} }
/* COPY is a browser clipboard action only: it changes nothing in the cloud */
function repCopy(txt, note){
  function say(ok){ note.textContent = ok ? 'COPIED.' : 'COULD NOT COPY. THE TEXT IS SELECTED: PRESS CTRL+C.'; }
  try { if (navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(function(){ say(true); }, function(){ repSelect(); say(false); }); return; } } catch (e){}
  repSelect(); say(false);
}
/* DOWNLOAD (HQ 0.39): a report is saved as a text file on THIS computer, exactly as the phone sent it. The page remembers which ids were saved (a localStorage key, like the recordings; the NEW tag), nothing in the cloud. DOWNLOAD ALL NEW saves the new ones as ONE file (a header line before each report), so the browser asks for one download, not many. */
var REP_SEEN_KEY = 'pp-admin-repdl', REP_SEEN_MAX = 400;
function repSeen(){ try { var a = JSON.parse(localStorage.getItem(REP_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e){ return []; } }
function repMark(id){ try { var a = repSeen(); if (a.indexOf(id) < 0) a.push(id); if (a.length > REP_SEEN_MAX) a = a.slice(a.length - REP_SEEN_MAX); localStorage.setItem(REP_SEEN_KEY, JSON.stringify(a)); } catch (e){} }
function stamp(t){ var d = new Date(t); return d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()); }
function repName(r){
  var who = r.old ? 'old' : (String(r.from && r.from !== '-' ? r.from : r.by || '').split('@')[0].toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16) || 'x'), v = String(r.v || '').replace(/[^A-Za-z0-9.]/g, '') || 'x';
  return 'pigskin-report-' + stamp(r.t) + '-v' + v + '-' + who + '.txt';
}
function repSave(r){ download(repName(r), r.txt, 'text/plain'); repMark(r.id); }
function repAllText(list){
  return list.map(function(r){ return '===== REPORT ' + r.id + ' | SENT ' + when(r.t, true) + ' | FROM ' + r.from + ' | V ' + r.v + ' | PHONE ' + r.by + ' =====\n' + r.txt; }).join('\n\n') + '\n';
}
/* CLEARING (HQ 0.39). The ONLY place this page deletes anything in the cloud. It deletes one document at a time, only ids it is handed, only from adminReports or gameRecs, and stops at the first refusal (the rules must allow the admin to delete: a Build job). The caller passes only items already SAVED on this computer, after a two-step confirm. */
async function cloudDelete(coll, ids){
  var X = FB.sdk.X, done = [], err = null;
  if (coll !== 'adminReports' && coll !== 'gameRecs') return {done:done, err:'NOT A COLLECTION THIS PAGE MAY CLEAR'};
  for (var i = 0; i < ids.length; i++){
    try { await X.deleteDoc(X.doc(FB.sdk.db, coll, ids[i])); done.push(ids[i]); }
    catch (e){ err = classify(e) === 'denied' ? 'REFUSED' : errText(e); break; }
  }
  return {done:done, err:err};
}
/* the red two-step box shared by REPORTS and RECORDINGS; what = 'reports' | 'recordings'; st = the tab's state (rp or rc) holding .clr ('ask' | null) and .msg; ids = what would go */
function clearBox(st, what, ids, coll, afterFn){
  var n = ids.length, box = el('div', {id:'clrBox'});
  if (st.clr !== 'ask'){
    add(box, el('div', {class:'row'}, [el('button', {type:'button', class:'btn', id:'btnClear', disabled:!n || !!st.clearing, onclick:function(){ st.clr = 'ask'; render(); }}, 'CLEAR DOWNLOADED (' + n + ')'),
      el('span', {class:'note', id:'clrHint'}, n ? 'REMOVES FROM THE CLOUD ONLY THE ' + what.toUpperCase() + ' ALREADY SAVED ON THIS COMPUTER.' : 'NOTHING TO CLEAR: NO ' + what.toUpperCase() + ' HERE HAVE BEEN SAVED ON THIS COMPUTER YET.')]));
    return box;
  }
  add(box, el('div', {class:'msg err', id:'clrAsk', role:'alert'}, [
    el('b', null, 'DELETE ' + n + ' ' + what.toUpperCase() + ' FROM THE CLOUD?'),
    el('p', null, 'THIS CANNOT BE UNDONE. THESE ' + n + ' ARE THE ONES THIS BROWSER REMEMBERS SAVING. THE PAGE ONLY KEEPS THAT LIST IN THIS BROWSER, SO CHECK THAT THE FILES ARE IN YOUR DOWNLOADS FOLDER FIRST. ANYTHING NOT SAVED, AND ANYTHING NOT LISTED HERE, IS LEFT ALONE.'),
    el('div', {class:'row'}, [
      el('button', {type:'button', class:'btn pri', id:'btnClearYes', onclick:async function(){
        st.clr = null; st.clearing = true; st.msg = 'DELETING...'; render();
        var r = await cloudDelete(coll, ids);
        st.clearing = false; afterFn(r.done);
        st.msg = r.done.length + ' ' + what.toUpperCase() + ' DELETED.' + (r.err === 'REFUSED' ? ' THE CLOUD REFUSED THE REST: ITS RULES DO NOT ALLOW THE ADMIN TO DELETE YET (A BUILD JOB). NOTHING ELSE WAS DELETED.' : (r.err ? ' STOPPED: ' + cut(r.err, 120) + '. THE REST WAS NOT DELETED.' : ''));
        state.cf.status = 'idle'; render(); }}, 'YES, DELETE'),
      el('button', {type:'button', class:'btn', id:'btnClearNo', onclick:function(){ st.clr = null; render(); }}, 'NO')])]));
  return box;
}
/* the digest of the loaded reports: how the game is doing out in the field */
function repDigest(rows){
  var byV = {}, byBy = {}, byDay = {}, byFrom = {}, errAll = 0, withErr = 0, last = 0;
  rows.forEach(function(r){
    var n = repErrCount(r); errAll += n; if (n) withErr++;
    var v = byV[r.v] = byV[r.v] || {v:r.v, n:0, e:0, t:0}; v.n++; if (n) v.e++; if (r.t > v.t) v.t = r.t;
    byBy[r.by] = (byBy[r.by] || 0) + 1;
    var fm = byFrom[r.from] = byFrom[r.from] || {f:r.from, n:0, t:0}; fm.n++; if (r.t > fm.t) fm.t = r.t;
    if (r.t > 0){ var dd = dayOf(r.t), d = byDay[dd] = byDay[dd] || {d:dd, n:0, e:0}; d.n++; if (n) d.e++; if (r.t > last) last = r.t; }
  });
  var vs = Object.keys(byV).map(function(k){ return byV[k]; }).sort(function(a, b){ return b.t - a.t; });
  var days = Object.keys(byDay).sort().reverse().map(function(k){ return byDay[k]; }).slice(0, 10);
  var froms = Object.keys(byFrom).map(function(k){ return byFrom[k]; }).sort(function(a, b){ return b.n - a.n || b.t - a.t; });
  return {n:rows.length, withErr:withErr, errAll:errAll, last:last, phones:Object.keys(byBy).length, versions:vs, days:days, froms:froms};
}
/* ----- HQ 0.35: the section tables (plain tables, no charts) ----- */
function nStr(v, i){ var x = v && v[i]; return isNum(x) ? String(Math.round(x * 10) / 10) : '-'; }
function secTables(x){
  var kids = [];
  if (x.pc || x.calls.length || x.rat){
    kids.push(el('h2', null, 'PLAY CALLS AND RATINGS'));
    if (x.pc) kids.push(el('p', {class:'note', id:'secPc'}, x.pc.sn + ' SNAPS SINCE THE LAST REPORT. THE SUGGESTED PLAY WAS TAKEN ' + x.pc.sg + ' TIMES (' + pctOf(x.pc.sg, x.pc.sn) + ').'));
    if (x.rat) kids.push(cards([['TOO EASY', String(x.rat.easy)], ['ABOUT RIGHT', String(x.rat.right)], ['TOO HARD', String(x.rat.hard)], ['NOT RATED', String(x.rat.none)]]));
    if (x.calls.length || x.other) kids.push(table([{h:'MY CALLS', v:function(r){ return r.n; }}, {h:'CALLS', n:true, v:function(r){ return nStr(r.v, 0); }}, {h:'YDS', n:true, v:function(r){ return nStr(r.v, 1); }}, {h:'1ST DOWNS', n:true, hm:true, v:function(r){ return nStr(r.v, 2); }}, {h:'TD', n:true, v:function(r){ return nStr(r.v, 3); }}, {h:'INT', n:true, v:function(r){ return nStr(r.v, 4); }}, {h:'SACKS', n:true, v:function(r){ return nStr(r.v, 5); }}, {h:'SUGGESTED', n:true, hm:true, v:function(r){ return nStr(r.v, 6); }}],
      x.calls.concat(x.other ? [{n:'OTHER (' + x.other.plays + ' PLAYS)', v:x.other.v}] : []), {id:'secCalls'}));
    if (x.defs.length) kids.push(table([{h:'DEFENSES FACED', v:function(r){ return r.n; }}, {h:'CALLS', n:true, v:function(r){ return nStr(r.v, 0); }}, {h:'YDS ALLOWED', n:true, v:function(r){ return nStr(r.v, 1); }}, {h:'SACKS', n:true, v:function(r){ return nStr(r.v, 2); }}, {h:'INT', n:true, v:function(r){ return nStr(r.v, 3); }}, {h:'SHOWN DISGUISED', n:true, hm:true, v:function(r){ return nStr(r.v, 4); }}], x.defs, {id:'secDefs'}));
  }
  var u = x.usage;
  if (u){
    kids.push(el('h2', null, 'USAGE'));
    if (u.games.length) kids.push(table([{h:'GAMES BY MODE', v:function(r){ return r.mode; }}, {h:'STARTED', n:true, v:function(r){ return String(r.s); }}, {h:'FINISHED', n:true, v:function(r){ return String(r.f); }}, {h:'QUIT EARLY', n:true, v:function(r){ return String(r.q); }}], u.games, {id:'secModes'}));
    else kids.push(el('p', {class:'note'}, 'NO GAMES SINCE THE LAST REPORT.'));
    if (u.set.length) kids.push(table([{h:'SETTING AT FINISHED GAMES', v:function(r){ return r.k; }}, {h:'VALUE', v:function(r){ return r.v; }}, {h:'GAMES', n:true, v:function(r){ return String(r.n); }}], u.set, {id:'secSet'}));
    var facts = [];
    if (u.lg) facts.push(['LEAGUE', 'SEASONS FINISHED ' + u.lg.se + ', WEEKS PLAYED ' + u.lg.pl + ', WEEKS SIMMED ' + u.lg.sim]);
    if (u.pb) facts.push(['PLAYBOOK', 'DESIGNED ' + u.pb.nw + ', EDITS ' + u.pb.ed + ', PLAYS IN THE BOOK ' + u.pb.book + ', SNAPS FROM OWN PLAYS ' + u.pb.own + ' OF ' + u.pb.all + ' (' + pctOf(u.pb.own, u.pb.all) + ')']);
    if (u.ses) facts.push(['SESSIONS', 'APP OPENS ' + u.ses.open + ', MINUTES PLAYED ' + Math.round(u.ses.min * 10) / 10]);
    if (facts.length) kids.push(table([{h:'MORE', v:function(r){ return r[0]; }}, {h:'THIS REPORT', v:function(r){ return r[1]; }}], facts, {id:'secFacts'}));
    if (u.up.length) kids.push(table([{h:'UPGRADES', v:function(r){ return r.k; }}, {h:'BOUGHT', n:true, v:function(r){ return nStr(r.v, 0); }}, {h:'CREDITS', n:true, v:function(r){ return nStr(r.v, 1); }}, {h:'RATING BEFORE (SUM)', n:true, hm:true, v:function(r){ return nStr(r.v, 2); }}, {h:'RATING AFTER (SUM)', n:true, hm:true, v:function(r){ return nStr(r.v, 3); }}], u.up, {id:'secUp'}));
    if (u.scr.length) kids.push(table([{h:'SCREENS OPENED', v:function(r){ return r.k; }}, {h:'TIMES', n:true, v:function(r){ return String(r.n); }}], u.scr, {id:'secScr'}));
  }
  if (x.errs){
    kids.push(el('h2', null, 'ERRORS'));
    if (x.errs.length) kids.push(table([{h:'TIMES', n:true, v:function(r){ return r.c + 'x'; }}, {h:'VERSION', v:function(r){ return r.v; }}, {h:'MESSAGE', v:function(r){ return r.msg; }}], x.errs, {id:'secErrs'}));
    else kids.push(el('p', {class:'note', id:'secNoErr'}, 'NO ERRORS SINCE THE LAST REPORT.'));
  }
  if (x.dev) kids.push(el('h2', null, 'DEVICE'), table([{h:'SCREEN, RATIO, TOUCH, APP OR BROWSER, BROWSER', v:function(r){ return r; }}], [x.dev], {id:'secDev'}));
  return kids;
}
/* ----- HQ 0.45 (board #538, #528; Build v5.90): two lines in an automatic report are data for this page: 'SPEED {json}' and 'QUIET {json}'. Each holds only what came since the report before, so they add up.
   SPEED {v:1, ph:phone, d:[screen w, h, ratio], g:{engine:[frames, ms, over 25 ms, over 50 ms, quality step-downs, switches to SPRITES by itself]}}; the version is the report's own.
   QUIET {v:1, n:{version:{'file:function':count}}}. A line that is cut off or odd is skipped. The names come from phones: they are only ever shown as text. ----- */
var SPD_FEW = 600, QT_TOP = 12;      /* under 600 frames (about 10 seconds of play) says little; the first 12 labels of a version */
function repData(txt, word){
  var o = null;
  String(txt || '').split(/\r?\n/).forEach(function(l){ if (l.indexOf(word + ' {') !== 0) return; try { var x = JSON.parse(l.slice(word.length + 1)); if (isObj(x)) o = x; } catch (e){} });
  return o;
}
function cnt(x){ return isNum(x) && x > 0 ? x : 0; }
function speedRows(rows){
  var by = {}, n = 0;
  rows.forEach(function(r){
    var o = repData(r.txt, 'SPEED'); if (!o || !isObj(o.g)) return;
    var d = Array.isArray(o.d) ? o.d.map(cnt) : [], ph = cut(str(o.ph, 'unknown'), 40), had = false;
    var scr = d[0] && d[1] ? Math.min(d[0], d[1]) + 'x' + Math.max(d[0], d[1]) + (d[2] ? ' @' + d[2] : '') : '-';      /* the short side first: a phone on its side is the same phone */
    Object.keys(o.g).slice(0, 6).forEach(function(k){
      var a = o.g[k]; if (!Array.isArray(a) || !cnt(a[0]) || !cnt(a[1])) return; had = true;
      var key = [ph, scr, k, r.v].join('\u0001'), x = by[key] = by[key] || {ph:ph, scr:scr, eng:cut(k, 24), v:r.v, a:[0, 0, 0, 0, 0, 0], n:0};
      for (var i = 0; i < 6; i++) x.a[i] += cnt(a[i]); x.n++;
    });
    if (had) n++;
  });
  var list = Object.keys(by).map(function(k){ var x = by[k]; x.fps = x.a[0] * 1000 / x.a[1]; x.few = x.a[0] < SPD_FEW; return x; });
  list.sort(function(a, b){ return (a.few - b.few) || (a.fps - b.fps) || (b.a[0] - a.a[0]); });      /* worst first; too little play goes last */
  return {n:n, list:list};
}
function quietRows(rows){
  var by = {}, n = 0;
  rows.forEach(function(r){
    var o = repData(r.txt, 'QUIET'); if (!o || !isObj(o.n)) return; n++;
    Object.keys(o.n).slice(0, 6).forEach(function(v){
      var g = o.n[v]; if (!isObj(g)) return;
      var x = by['v' + v] = by['v' + v] || {v:cut(v, 12), all:0, l:{}};
      Object.keys(g).slice(0, 60).forEach(function(k){ var c = cnt(g[k]); if (!c) return; var y = x.l['l' + k] = x.l['l' + k] || {k:cut(k, 60), c:0, n:0}; y.c += c; y.n++; x.all += c; });
    });
  });
  var list = Object.keys(by).map(function(k){ var x = by[k]; x.rows = Object.keys(x.l).map(function(q){ return x.l[q]; }).sort(function(a, b){ return b.c - a.c || (a.k < b.k ? -1 : 1); }); return x; }).filter(function(x){ return x.all; });
  list.sort(function(a, b){ var p = hvVerKey(a.v) || [0, 0], q = hvVerKey(b.v) || [0, 0]; return hvVerCmp(q, p) || (a.v < b.v ? 1 : -1); });
  return {n:n, list:list};
}
function pct0(a, b){ return b > 0 ? Math.round(a * 100 / b) + '%' : '-'; }
function speedTable(list, id){
  return table([{h:'PHONE', v:function(r){ return r.ph; }}, {h:'SCREEN', hm:true, v:function(r){ return r.scr; }}, {h:'DRAWN BY', v:function(r){ return r.eng.replace(/STADIUM/g, 'GRIDIRON'); }}, {h:'VERSION', v:function(r){ return r.v; }},
    {h:'FPS', n:true, v:function(r){ return el('span', null, [String(Math.round(r.fps)), r.few ? ' ' : null, r.few ? tag('LITTLE PLAY') : (r.fps < 40 ? ' ' : null), !r.few && r.fps < 40 ? tag('SLOW', 'rd') : null]); }},
    {h:'SLOW FRAMES', n:true, v:function(r){ return pct0(r.a[2], r.a[0]); }}, {h:'VERY SLOW', n:true, hm:true, v:function(r){ return pct0(r.a[3], r.a[0]); }},
    {h:'EASED', n:true, hm:true, v:function(r){ return String(r.a[4]); }}, {h:'TO SPRITES', n:true, hm:true, v:function(r){ return String(r.a[5]); }},
    {h:'MINUTES', n:true, hm:true, v:function(r){ return String(Math.round(r.a[1] / 6000) / 10); }}, {h:'REPORTS', n:true, hm:true, v:function(r){ return String(r.n); }}], list, {id:id});
}
function vSpeed(rows){
  var s = speedRows(rows), kids = [el('h2', null, 'WHICH PHONES STRUGGLE')];
  if (!s.list.length) kids.push(el('p', {class:'note', id:'spdNone'}, 'NONE OF THE ' + rows.length + ' LOADED REPORTS HAS SPEED NUMBERS YET. PHONES SEND THEM FROM VERSION 5.90 ON.'));
  else kids.push(el('p', {class:'note', id:'spdNote'}, 'Added up from ' + s.n + ' of the ' + rows.length + ' loaded reports, worst first. FPS = frames a second; 60 is smooth. SLOW FRAMES took over 25 ms, VERY SLOW over 50 ms. EASED = times the game lowered its own picture quality, TO SPRITES = times it left 3D by itself. An iPhone never says which model it is, so its screen size is the only clue. LITTLE PLAY = under ' + SPD_FEW + ' frames, too few to judge.'), speedTable(s.list, 'spdTable'));
  return el('div', {id:'repSpeed'}, kids);
}
function vQuiet(rows){
  var s = quietRows(rows), kids = [el('h2', null, 'HIDDEN ERRORS BY VERSION')];
  if (!s.list.length) kids.push(el('p', {class:'note', id:'qtNone'}, s.n ? 'NO HIDDEN ERRORS IN THESE REPORTS.' : 'NO HIDDEN ERRORS IN THE ' + rows.length + ' LOADED REPORTS. PHONES COUNT THEM FROM VERSION 5.90 ON.'));
  else {
    kids.push(el('p', {class:'note', id:'qtNote'}, 'Failures the game caught and carried on from, so the player saw nothing. WHERE is the file and the function. Newest version first, at most ' + QT_TOP + ' places each.'));
    s.list.forEach(function(x){
      kids.push(el('h3', {'data-qv':x.v}, 'VERSION ' + x.v + ': ' + x.all + ' IN ' + x.rows.length + ' PLACE' + (x.rows.length === 1 ? '' : 'S')));
      kids.push(table([{h:'TIMES', n:true, v:function(r){ return r.c + 'x'; }}, {h:'WHERE', v:function(r){ return r.k; }}, {h:'REPORTS', n:true, v:function(r){ return String(r.n); }}], x.rows.slice(0, QT_TOP), {id:null}));
      if (x.rows.length > QT_TOP) kids.push(el('p', {class:'note'}, 'AND ' + (x.rows.length - QT_TOP) + ' MORE PLACES.'));
    });
  }
  return el('div', {id:'repQuiet'}, kids);
}
function vSummary(rows){
  var s = repSum(rows), kids = [el('h2', null, 'ALL REPORTS ADDED UP')];
  if (!s.n) return [el('p', {class:'note', id:'sumNone'}, 'NONE OF THE ' + rows.length + ' LOADED REPORTS HAS THE NEW SECTIONS YET (PLAY CALLS, RATINGS, USAGE, ERRORS, DEVICE).')];
  kids.push(el('p', {class:'note', id:'sumNote'}, 'Added up from the ' + s.n + ' of the ' + rows.length + ' loaded reports that have the new sections. Each report covers the games since the previous one. The top-40 cut on the phone means the least-called plays are only those that made a report\'s list.'));
  var rt = s.rat, rated = rt.easy + rt.right + rt.hard;
  kids.push(el('h3', null, 'RATINGS'), cards([['TOO EASY', String(rt.easy) + ' (' + pctOf(rt.easy, rated) + ')'], ['ABOUT RIGHT', String(rt.right) + ' (' + pctOf(rt.right, rated) + ')'], ['TOO HARD', String(rt.hard) + ' (' + pctOf(rt.hard, rated) + ')'], ['NOT RATED', String(rt.none)]]));
  var gs = 0, gf = 0, gq = 0; s.modeList.forEach(function(m){ gs += m.s; gf += m.f; gq += m.q; });
  kids.push(el('h3', null, 'MODES PLAYED'), el('p', {class:'note', id:'sumQuit'}, 'GAMES QUIT EARLY: ' + gq + ' OF ' + gs + ' STARTED (' + pctOf(gq, gs) + ').'),
    table([{h:'MODE', v:function(r){ return r.mode; }}, {h:'STARTED', n:true, v:function(r){ return String(r.s); }}, {h:'FINISHED', n:true, v:function(r){ return String(r.f); }}, {h:'QUIT EARLY', n:true, v:function(r){ return String(r.q); }}, {h:'QUIT SHARE', n:true, v:function(r){ return pctOf(r.q, r.s); }}], s.modeList, {id:'sumModes'}));
  kids.push(el('h3', null, 'SUGGESTED PLAY'), el('p', {class:'note', id:'sumSug'}, 'THE SUGGESTED PLAY WAS TAKEN ' + s.sg + ' TIMES IN ' + s.sn + ' SNAPS (' + pctOf(s.sg, s.sn) + ').'));
  kids.push(el('h3', null, 'TOP 10 ERRORS'));
  if (s.topErrs.length) kids.push(table([{h:'TIMES', n:true, v:function(r){ return r.c + 'x'; }}, {h:'VERSION', v:function(r){ return r.v; }}, {h:'MESSAGE', v:function(r){ return r.msg; }}], s.topErrs, {id:'sumErrs'}));
  else kids.push(el('p', {class:'note', id:'sumNoErr'}, 'NO ERRORS IN THESE REPORTS.'));
  function two(id, title, a, b){ return table([{h:title + ' (MOST CALLED)', v:function(r){ return r.n; }}, {h:'CALLS', n:true, v:function(r){ return String(r.c); }}], a, {id:id + 'Most'}); }
  function lst(id, title, a){ return table([{h:title, v:function(r){ return r.n; }}, {h:'CALLS', n:true, v:function(r){ return String(r.c); }}], a, {id:id}); }
  kids.push(el('h3', null, 'PLAYS'), lst('sumCallMost', 'MY PLAYS: MOST CALLED', s.callMost), lst('sumCallLeast', 'MY PLAYS: LEAST CALLED', s.callLeast));
  kids.push(el('h3', null, 'DEFENSES'), lst('sumDefMost', 'DEFENSES FACED: MOST', s.defMost), lst('sumDefLeast', 'DEFENSES FACED: LEAST', s.defLeast));
  return [el('div', {id:'repSummary'}, kids)];
}
function vReports(main){
  add(main, [el('h1', null, 'REPORTS'), el('p', {class:'sub'}, 'The reports the phones sent with SEND TO ADMIN (Settings > Device > SEND REPORT), from the shared inbox. Reports an account sent to itself earlier show as OLD. Look only, except CLEAR DOWNLOADED, which deletes (after a confirm) only reports already saved on this computer. DOWNLOAD saves a report as a text file on this computer.')]);
  var rp = state.rp;
  if (rp.status === 'idle') loadReports();
  var sel = null; if (rp.sel != null) rp.rows.forEach(function(r){ if (r.id === rp.sel) sel = r; }); if (!sel) rp.sel = null;
  if (sel) return vReportOne(main, sel);
  if (rp.status === 'notadmin') return add(main, el('div', {class:'msg warn', id:'repNotAdmin', role:'status'}, 'THIS IS NOT THE ADMIN ACCOUNT. The shared inbox can only be read by the owner account' + (state.auth.email ? ' (you are signed in as ' + state.auth.email + ')' : '') + '. Sign out and sign in with that account.'));
  var loading = rp.status === 'loading';
  add(main, el('div', {class:'row'}, el('button', {type:'button', class:'btn', id:'btnRepRefresh', disabled:loading, onclick:function(){ rp.status = 'idle'; rp.msg = ''; render(); }}, 'REFRESH LIST')));
  if (loading) return add(main, el('div', {class:'msg warn', id:'repBusy', role:'status'}, 'Reading the reports...'));
  if (rp.status === 'refused') return add(main, el('div', {class:'msg err', id:'repRefused', role:'alert'}, [el('b', null, 'THE NEW RULES MAY NOT BE PUBLISHED YET'),
    el('p', null, 'The cloud refused to show the shared inbox. Publish firestore.rules.admin-reports-candidate in the Firebase console (Firestore, Rules, replace all, Publish), then press REFRESH LIST. Also check that you are signed in with the owner account.')]));
  if (rp.status === 'net') return add(main, el('div', {class:'msg err', id:'repNet', role:'alert'}, 'The connection to the cloud failed. Check the internet connection and press REFRESH LIST.'));
  if (rp.status === 'other') return add(main, el('div', {class:'msg err', id:'repErr', role:'alert'}, 'The reports could not be read. ' + str(rp.note, '')));
  if (!rp.rows.length) return add(main, el('p', {class:'note', id:'repEmpty'}, 'No reports yet. Send one from the phone: Settings > Device > SEND REPORT > SEND TO ADMIN.'));
  var dg = repDigest(rp.rows);
  add(main, [el('h2', null, 'DIGEST'), el('p', {class:'note'}, 'Worked out from the ' + dg.n + ' newest reports below (at most ' + REP_LIMIT + ').'),
    el('div', {id:'repDigest'}, [cards([['REPORTS', String(dg.n)], ['WITH ERRORS', String(dg.withErr)], ['ERRORS IN ALL', String(dg.errAll)], ['PHONES', String(dg.phones)], ['LAST REPORT', when(dg.last, false)]]),
      table([{h:'GAME VERSION', v:function(r){ return r.v; }}, {h:'REPORTS', n:true, v:function(r){ return String(r.n); }}, {h:'WITH ERRORS', n:true, v:function(r){ return String(r.e); }}, {h:'LAST', hm:true, v:function(r){ return when(r.t, false); }}], dg.versions, {id:'repByVersion'}),
      table([{h:'FROM', v:function(r){ return r.f; }}, {h:'REPORTS', n:true, v:function(r){ return String(r.n); }}, {h:'LAST', hm:true, v:function(r){ return when(r.t, false); }}], dg.froms, {id:'repByFrom'}),
      table([{h:'DAY', v:function(r){ return r.d; }}, {h:'REPORTS', n:true, v:function(r){ return String(r.n); }}, {h:'WITH ERRORS', n:true, v:function(r){ return String(r.e); }}], dg.days, {id:'repByDay'})])]);
  add(main, [vSpeed(rp.rows), vQuiet(rp.rows)]);
  add(main, vSummary(rp.rows));
  add(main, [el('h2', null, 'REPORT LIST'), el('p', {class:'note', id:'repCount'}, rp.rows.length + ' report' + (rp.rows.length === 1 ? '' : 's') + ', newest first. Tap one to read it. NEW = not yet saved on this computer.')]);
  var seenR = repSeen(), isNewR = function(r){ return seenR.indexOf(r.id) < 0; }, nNewR = rp.rows.filter(isNewR).length;
  add(main, el('div', {class:'row'}, [
    el('button', {type:'button', class:'btn pri', id:'btnRepAll', disabled:!nNewR, onclick:function(){ var list = rp.rows.filter(isNewR); download('pigskin-reports-' + stamp(Date.now()) + '-' + list.length + '.txt', repAllText(list), 'text/plain'); list.forEach(function(r){ repMark(r.id); }); rp.msg = list.length + ' REPORT' + (list.length === 1 ? '' : 'S') + ' SAVED IN ONE FILE.'; render(); }}, 'DOWNLOAD ALL NEW (' + nNewR + ')'),
    el('span', {class:'note', id:'repNote', role:'status'}, rp.msg || '')]));
  add(main, clearBox(rp, 'reports', rp.rows.filter(function(r){ return !r.old && !isNewR(r); }).map(function(r){ return r.id; }), 'adminReports', function(done){ rp.rows = rp.rows.filter(function(r){ return done.indexOf(r.id) < 0; }); }));
  add(main, table([
    {h:'SENT', v:function(r){ return when(r.t, false); }},
    {h:'V', v:function(r){ return r.v; }},
    {h:'FROM', v:function(r){ return r.from; }},
    {h:'PHONE', hm:true, v:function(r){ return r.by; }},
    {h:'WHAT HAPPENED', v:function(r){ return r.first || '-'; }},
    {h:'ERRORS', v:function(r){ return r.errs || '-'; }},
    {h:'', v:function(r){ return el('span', {class:'row'}, [isNewR(r) ? tag('NEW', 'bk') : null,
      el('button', {type:'button', class:'btn', 'data-rep':r.id, onclick:function(e){ e.stopPropagation(); rp.sel = r.id; render(); window.scrollTo(0, 0); }}, 'OPEN'),
      el('button', {type:'button', class:'btn', 'data-repdl':r.id, onclick:function(e){ e.stopPropagation(); repSave(r); rp.msg = 'SAVED ' + repName(r); render(); }}, 'DOWNLOAD')]); }}
  ], rp.rows, {id:'repList', click:function(r){ rp.sel = r.id; render(); window.scrollTo(0, 0); }}));
}
function vReportOne(main, r){
  var rp = state.rp, note = el('span', {class:'note', id:'repCopyNote', role:'status'});
  add(main, el('div', {class:'row'}, [
    el('button', {type:'button', class:'btn', id:'btnRepBack', onclick:function(){ rp.sel = null; render(); window.scrollTo(0, 0); }}, 'BACK TO THE LIST'),
    el('button', {type:'button', class:'btn pri', id:'btnRepCopy', onclick:function(){ repCopy(r.txt, note); }}, 'COPY'),
    el('button', {type:'button', class:'btn', id:'btnRepDl', onclick:function(){ repSave(r); note.textContent = 'SAVED ' + repName(r); }}, 'DOWNLOAD'), note]));
  add(main, el('p', {class:'note', id:'repMeta'}, 'SENT ' + when(r.t, true) + '. FROM ' + (r.old ? 'OLD (SENT TO THE SAME ACCOUNT, NO SENDER)' : r.from) + '. APP VERSION ' + r.v + '. PHONE ' + r.by + '. ' + r.txt.length + ' CHARACTERS.'));
  var sx = repSec(r);
  if (sx.has) add(main, el('div', {id:'repSections'}, secTables(sx)));
  add(main, el('h2', null, 'THE FULL TEXT'));
  add(main, el('pre', {class:'repbox', id:'repText', tabindex:'0', 'aria-label':'The full report'}, r.txt || '(THIS REPORT HAS NO TEXT)'));
}

/* ===================== RECORDINGS (gameRecs: the game recordings the phones sent with SEND RECORDING; HQ 0.33) ===================== */
/* gameRecs/{id} = {z, t, v, from, mode, snaps, flags, kb}: z = base64 of the gzipped recording JSON (Build v3.36). Only the admin can read them (the same rule as adminReports).
   READ ONLY: the page lists, gunzips in the browser and saves the JSON as a file. The only thing it remembers is which ids were already saved on THIS computer (a localStorage key; the NEW tag), never anything in the cloud. */
var REC_PAGE = 50, REC_SEEN_KEY = 'pp-admin-recdl', REC_SEEN_MAX = 400;
var REC_WHY = {open:'TOO OPEN', sack:'UNFAIR SACK', dumb:'DEFENSE DID SOMETHING DUMB', mine:'MY PLAYER DID SOMETHING WRONG', bug:'LOOKED LIKE A BUG', other:'OTHER'};
function recSeen(){ try { var a = JSON.parse(localStorage.getItem(REC_SEEN_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e){ return []; } }
function recMark(id){ try { var a = recSeen(); if (a.indexOf(id) < 0) a.push(id); if (a.length > REC_SEEN_MAX) a = a.slice(a.length - REC_SEEN_MAX); localStorage.setItem(REC_SEEN_KEY, JSON.stringify(a)); } catch (e){} }
function recNorm(id, d){
  d = isObj(d) ? d : {};
  return {id:id, t:isNum(d.t) ? d.t : 0, v:cut(str(d.v, '-'), 12), from:cut(str(d.from, '-'), 120), mode:cut(str(d.mode, '-'), 8), snaps:isNum(d.snaps) ? d.snaps : 0, flags:isNum(d.flags) ? d.flags : 0, kb:isNum(d.kb) ? d.kb : 0, z:typeof d.z === 'string' ? d.z : ''};
}
async function loadRecs(more){
  var rc = state.rc;
  if (rc.status === 'loading' || state.auth.kind !== 'google') return;
  rc.note = null;
  if (!isAdminEmail(state.auth.email)){ rc.rows = []; rc.status = 'notadmin'; return; }
  rc.status = 'loading';
  try {
    var X = FB.sdk.X, cs = [X.collection(FB.sdk.db, 'gameRecs'), X.orderBy('t', 'desc')];
    if (more && rc.last) cs.push(X.startAfter(rc.last));
    cs.push(X.limit(REC_PAGE));
    var snap = await readDocs(X.query.apply(X, cs));
    if (state.rc !== rc) return;
    var rows = more ? rc.rows.slice() : [];
    snap.docs.forEach(function(d){ rows.push(recNorm(d.id, d.data())); });
    rc.rows = rows; rc.more = snap.docs.length >= REC_PAGE; rc.last = snap.docs.length ? snap.docs[snap.docs.length - 1] : rc.last;
    rc.status = 'ok'; rc.at = Date.now();
  } catch (e){
    if (state.rc !== rc) return;
    var k = classify(e); if (!more) rc.rows = []; rc.status = k === 'denied' ? 'refused' : (k === 'net' ? 'net' : 'other'); rc.note = errText(e);
  }
  if (state.tab === 'recs') render();
}
/* z -> the original JSON text, exactly: base64, then gunzip with the browser's DecompressionStream */
async function recText(r){
  if (typeof DecompressionStream !== 'function') throw new Error('This browser cannot unpack recordings (no DecompressionStream). Use a current Chrome, Edge or Safari.');
  var bin = atob(r.z), bytes = new Uint8Array(bin.length), i;
  for (i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  var ds = new DecompressionStream('gzip'), wr = ds.writable.getWriter(), rd = ds.readable.getReader(), parts = [], n = 0;
  wr.write(bytes).catch(function(){}); wr.close().catch(function(){});
  for (;;){ var c = await rd.read(); if (c.done) break; parts.push(c.value); n += c.value.length; }
  var all = new Uint8Array(n), o = 0; parts.forEach(function(p){ all.set(p, o); o += p.length; });
  return new TextDecoder('utf-8').decode(all);
}
/* HQ 0.43 (board #282, Build v5.24): SEND THIS GAME sends a REPLAY: gameRecs with the same eight keys, but z unzips to {fmt:'pp-replay', plays:[...]} (snaps = plays). recKinds remembers what each recording unpacked to ('replay', 'rec' = the old format, '?' = unreadable), so the list can tag it and the download can be named pigskin-replay-... */
var recKinds = {};
function recIsReplay(text){ return /^\s*\{\s*"fmt"\s*:\s*"pp-replay"/.test(String(text).slice(0, 80)); }
async function recPeek(){
  var rc = state.rc; if (rc.peeking) return; rc.peeking = true;
  try {
    for (var i = 0; i < rc.rows.length; i++){
      var r = rc.rows[i]; if (recKinds[r.id]) continue;
      try { recKinds[r.id] = recIsReplay(await recText(r)) ? 'replay' : 'rec'; } catch (e){ recKinds[r.id] = '?'; }
    }
  } finally { rc.peeking = false; }
  if (state.rc === rc && state.tab === 'recs' && !rc.sel && !rc.saving) render();
}
function recName(r){
  var d = new Date(r.t), who = String(r.from || '').split('@')[0].toLowerCase().replace(/[^a-z0-9]+/g, '').slice(0, 16) || 'x', v = String(r.v || '').replace(/[^A-Za-z0-9.]/g, '') || 'x';
  return (recKinds[r.id] === 'replay' ? 'pigskin-replay-' : 'pigskin-rec-') + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '-v' + v + '-' + who + '.json';
}
async function recSave(r){
  var text = await recText(r); JSON.parse(text);          /* a file that is not JSON is never saved */
  recKinds[r.id] = recIsReplay(text) ? 'replay' : 'rec';
  download(recName(r), text, 'application/json'); recMark(r.id);
  return text;
}
/* the short summary of one recording (read from the JSON) */
/* the summary of a REPLAY (rpf.js): {fmt, v, app, id, src, t0, level, style, flip, plays:[{h:{n, down, togo, los, clock, me, op, play, run, pa, def, level, kneel, pat, ot}, who, routes, f, ev, inp, end:{kind, gain, why, me, op}}], ev, end:{me, op, clock, over}} */
function rpSummary(o){
  var plays = (Array.isArray(o.plays) ? o.plays : []).filter(isObj), e0 = isObj(o.end) ? o.end : {};
  var s = {app:str(o.app, '-'), src:str(o.src, '-'), level:isNum(o.level) ? String(o.level) : str(o.level, '-'), style:str(o.style, '-'), id:cut(str(o.id, '-'), 40), n:plays.length, pass:0, run:0,
    score:isNum(e0.me) && isNum(e0.op) ? [e0.me, e0.op] : null, over:e0.over === true, rows:[]};
  plays.forEach(function(p, i){
    var h = isObj(p.h) ? p.h : {}, e = isObj(p.end) ? p.end : {}, name = str(h.play, '-'), special = h.pat === 1 || h.kneel === 1;
    if (!special){ if (h.run === 1) s.run++; else s.pass++; }
    s.rows.push({n:isNum(h.n) ? h.n : i + 1,
      dd:h.pat === 1 ? 'TRY' : (isNum(h.down) ? h.down + ' & ' + (isNum(h.togo) ? Math.round(h.togo) : '?') + (h.ot === 1 ? ' OT' : '') : '-'),
      play:h.kneel === 1 ? 'KNEEL' : (h.run === 1 ? 'RUN' + (name !== '-' && name !== 'RUN' ? ' (CALLED ' + cut(name, 16) + ')' : '') : cut(name, 24)),
      def:isObj(h.def) ? cut(str(h.def.name, str(h.def.id, '-')), 24) : '-',
      res:(e.kind ? String(e.kind).toUpperCase() : '-') + (isNum(e.gain) ? ' ' + (e.gain >= 0 ? '+' : '') + Math.round(e.gain) + ' YD' : '') + (e.why ? ' (' + cut(String(e.why).toUpperCase(), 20) + ')' : ''),
      score:isNum(e.me) && isNum(e.op) ? e.me + '-' + e.op : '-', ev:Array.isArray(p.ev) ? p.ev.length : 0, inp:Array.isArray(p.inp) ? p.inp.length : 0});
  });
  return s;
}
function recSummary(o){
  var s = {snaps:0, pass:0, run:0, comp:0, sack:0, int:0, score:null, flagged:[], head:{}};
  if (!isObj(o)) return s;
  s.unfin = o.done === false ? (isNum(o.part) ? o.part : 0) : null;   /* HQ 0.38 (Build v4.34): done:false inside the recording = a game left early; part = quarters played */
  s.head = {mode:str(o.mode, '-'), level:str(o.level, '-'), speed:str(o.speed, '-'), dfx:str(o.dfx, '-'), me:isObj(o.me) ? str(o.me.name, '-') : '-', opp:isObj(o.opp) ? str(o.opp.name, '-') : '-'};
  (Array.isArray(o.snaps) ? o.snaps : []).forEach(function(sn, i){
    if (!isObj(sn)) return;
    var ev = Array.isArray(sn.ev) ? sn.ev : [], has = function(k){ return ev.some(function(e){ return isObj(e) && e.k === k; }); }, rk = isObj(sn.res) ? sn.res.k : '';
    if (sn.call){ s.snaps++;
      var sack = has('sack') || rk === 'sack', thr = has('throw') || rk === 'comp' || rk === 'inc' || rk === 'int';
      if (sack) s.sack++; if (thr || sack) s.pass++; else if (has('handoff') || rk === 'run') s.run++;
      if (rk === 'comp') s.comp++; if (rk === 'int' || has('int')) s.int++;
      if (Array.isArray(sn.score)) s.score = sn.score; }
    if (isObj(sn.flag)){ var dn = isNum(sn.down) ? sn.down + ' & ' + (isNum(sn.dist) ? sn.dist : '?') : '-', k = sn.k && !sn.call ? String(sn.k).toUpperCase() : null;
      s.flagged.push({n:isNum(sn.n) ? sn.n : i + 1, dd:k || dn, call:isObj(sn.call) ? cut(str(sn.call.name, '-'), 20) : '-',
        def:isObj(sn.def) ? cut(str(sn.def.id, '-') + (sn.def.look && sn.def.look !== sn.def.id ? ' (SHOWED ' + str(sn.def.look, '') + ')' : ''), 24) : '-', why:REC_WHY[sn.flag.why] || cut(str(sn.flag.why, '-').toUpperCase(), 30), res:isObj(sn.res) ? cut(str(sn.res.k, '-') + (isNum(sn.res.yds) ? ' ' + sn.res.yds + ' YD' : ''), 20) : '-'}); }
  });
  return s;
}
/* ----- AUTO DATA (HQ 0.35, part added in 0.38): config/recs = {on: bool, every: int 1 to 20, rep: int 1 to 20, part: bool (optional; HQ 0.38, Build v4.34: a game left after at least one full quarter is sent too; missing = off, so the page writes part only when it is true)}. on = the master switch; every = play data, 1 game in every N (Build v3.48); rep = 1 balance report every N finished games (Build v3.50; a missing rep counts as 1 in the game). The phones read it when a game starts. The rules (Build's recs candidate) let anyone get it and only the admin write it, with the keys on, every and (optional) rep. ----- */
var CF_PATH = 'config/recs', CF_DEFAULT_EVERY = 5, CF_DEFAULT_REP = 1;
function cfInt(n, d){ return (isNum(n) && n === Math.floor(n) && n >= 1 && n <= 20) ? n : d; }
function cfOk(t){ var n = Number(t); return String(t).trim() !== '' && n === Math.floor(n) && n >= 1 && n <= 20; }
function cfNorm(d){
  if (!isObj(d)) return {on:false, every:CF_DEFAULT_EVERY, rep:CF_DEFAULT_REP, part:false, missing:true};
  return {on:d.on === true, every:cfInt(d.every, CF_DEFAULT_EVERY), rep:cfInt(d.rep, CF_DEFAULT_REP), part:d.part === true, missing:false};
}
function kbText(kb){ return kb >= 1024 ? (Math.round(kb / 102.4) / 10) + ' MB' : Math.round(kb) + ' KB'; }
async function loadConfig(){
  var cf = state.cf;
  if (cf.status === 'loading' || state.auth.kind !== 'google' || !isAdminEmail(state.auth.email)) return;
  cf.status = 'loading'; cf.note = null; cf.ok = null;
  try {
    var snap = await readDoc(CF_PATH);
    if (state.cf !== cf) return;
    var v = cfNorm(snap.exists() ? snap.data() : null);
    cf.on = v.on; cf.every = v.every; cf.rep = v.rep; cf.part = v.part; cf.missing = v.missing; cf.dOn = v.on; cf.dEvery = String(v.every); cf.dRep = String(v.rep); cf.dPart = v.part; cf.status = 'ok';
  } catch (e){
    if (state.cf !== cf) return;
    cf.status = 'fail'; cf.note = errText(e);
  }
  /* how full the recordings are: ONE count-and-sum query (the cloud adds it up; it is billed as a few reads, not one per recording) */
  try {
    var X = FB.sdk.X;
    if (typeof X.getAggregateFromServer === 'function' && typeof X.count === 'function' && typeof X.sum === 'function'){
      var ag = await X.getAggregateFromServer(X.query(X.collection(FB.sdk.db, 'gameRecs')), {n:X.count(), kb:X.sum('kb')});
      state.reads += 1;
      if (state.cf !== cf) return;
      var dd = ag.data(); cf.st = {n:isNum(dd.n) ? dd.n : 0, kb:isNum(dd.kb) ? dd.kb : 0};
    } else cf.st = {unsupported:true};
  } catch (e2){ if (state.cf === cf) cf.st = {failed:true}; }
  /* the reports in the shared inbox: one count (adminReports) */
  try {
    var X2 = FB.sdk.X;
    if (typeof X2.getAggregateFromServer === 'function' && typeof X2.count === 'function'){
      var ag2 = await X2.getAggregateFromServer(X2.query(X2.collection(FB.sdk.db, 'adminReports')), {n:X2.count()});
      state.reads += 1;
      if (state.cf !== cf) return;
      cf.rp = {n:isNum(ag2.data().n) ? ag2.data().n : 0};
    } else cf.rp = {unsupported:true};
  } catch (e3){ if (state.cf === cf) cf.rp = {failed:true}; }
  if (state.tab === 'recs') render();
}
async function saveConfig(){
  var cf = state.cf, n = Number(cf.dEvery), rp = Number(cf.dRep);
  if (!isAdminEmail(state.auth.email)) return;
  if (!cfOk(cf.dEvery) || !cfOk(cf.dRep)){ cf.ok = false; cf.note = 'BOTH NUMBERS MUST BE WHOLE NUMBERS FROM 1 TO 20. NOTHING WAS SAVED.'; render(); return; }
  cf.busy = true; cf.note = null; cf.ok = null; render();
  try {
    var X = FB.sdk.X;
    var data = {on:!!cf.dOn, every:n, rep:rp}; if (cf.dPart) data.part = true;          /* HQ 0.38: part only when true (a missing part means off, and the older rules still accept the write) */
    await X.setDoc(X.doc(FB.sdk.db, CF_PATH), data);          /* a whole-document write of exactly the fields the rules allow (no merge, so nothing else can be left in it, and turning part off removes it) */
    if (state.cf !== cf) return;
    cf.on = !!cf.dOn; cf.every = n; cf.rep = rp; cf.part = !!cf.dPart; cf.dEvery = String(n); cf.dRep = String(rp); cf.missing = false; cf.ok = true;
    cf.note = 'SAVED: AUTO DATA IS ' + (cf.on ? 'ON. PLAY DATA 1 GAME IN EVERY ' + n + ', BALANCE REPORT 1 EVERY ' + rp + ' GAME' + (rp === 1 ? '' : 'S') + (cf.part ? '. GAMES LEFT AFTER THE FIRST QUARTER ARE SENT TOO' : '') : 'OFF') + '. PHONES READ IT WHEN A GAME STARTS.';
  } catch (e){
    if (state.cf !== cf) return;
    cf.ok = false; cf.note = classify(e) === 'denied' ? 'THE CLOUD REFUSED THIS. THE NEW RULES (config/recs) MAY NOT BE PUBLISHED YET, OR THIS IS NOT THE ADMIN ACCOUNT. NOTHING WAS SAVED.' : 'NOT SAVED. ' + errText(e);
  }
  cf.busy = false; if (state.tab === 'recs') render();
}
function vConfig(main){
  var cf = state.cf;
  if (cf.status === 'idle') loadConfig();
  var box = el('div', {class:'hero', id:'cfBox'}, [el('h2', null, 'AUTO DATA')]);
  if (cf.status === 'loading' || cf.status === 'idle') add(box, el('p', {class:'note', id:'cfBusy', role:'status'}, 'Reading the setting...'));
  else {
    if (cf.status === 'fail') add(box, el('div', {class:'msg err', id:'cfFail', role:'alert'}, 'The setting could not be read. ' + str(cf.note, '') + ' It is shown as OFF, every 5, report 1, until it is read.'));
    else add(box, el('p', {class:'note', id:'cfNow'}, 'NOW: ' + (cf.missing ? 'NOT SET YET (OFF, PLAY DATA EVERY 5, REPORT EVERY 1).' : (cf.on ? 'ON. PLAY DATA 1 GAME IN EVERY ' + cf.every + '. BALANCE REPORT 1 EVERY ' + cf.rep + ' GAME' + (cf.rep === 1 ? '' : 'S') + '.' + (cf.part ? ' GAMES LEFT AFTER THE FIRST QUARTER ARE SENT TOO.' : '') : 'OFF. (PLAY DATA EVERY ' + cf.every + ', REPORT EVERY ' + cf.rep + '.)'))));
    var every = el('input', {type:'number', id:'cfEvery', min:'1', max:'20', step:'1', value:cf.dEvery, 'aria-label':'Record 1 game in every', style:'width:5em', oninput:function(e){ cf.dEvery = e.target.value; }});
    var repIn = el('input', {type:'number', id:'cfRep', min:'1', max:'20', step:'1', value:cf.dRep, 'aria-label':'Balance report: 1 report every N games', style:'width:5em', oninput:function(e){ cf.dRep = e.target.value; }});
    add(box, el('div', {class:'row'}, [
      el('label', {class:'btn', id:'lblCfOn'}, [el('input', {type:'checkbox', id:'cfOn', checked:cf.dOn ? true : null, onchange:function(e){ cf.dOn = e.target.checked; render(); }}), ' ' + (cf.dOn ? 'ON' : 'OFF') + ' (BOTH)']),
      el('label', null, ['PLAY DATA: 1 GAME IN EVERY ', every]),
      el('label', null, ['BALANCE REPORT: 1 REPORT EVERY ', repIn, ' GAMES']),
      el('label', {class:'btn', id:'lblCfPart'}, [el('input', {type:'checkbox', id:'cfPart', checked:cf.dPart ? true : null, onchange:function(e){ cf.dPart = e.target.checked; render(); }}), ' ' + (cf.dPart ? 'ALSO SEND GAMES LEFT EARLY: ON' : 'ALSO SEND GAMES LEFT EARLY: OFF')]),
      el('button', {type:'button', class:'btn pri', id:'btnCfSave', disabled:cf.busy || state.auth.kind !== 'google', onclick:saveConfig}, cf.busy ? 'SAVING...' : 'SAVE')]));
    if (cf.note) add(box, el('div', {class:'msg ' + (cf.ok === true ? 'ok' : 'err'), id:'cfMsg', role:'status'}, cf.note));
  }
  add(box, el('p', {class:'note', id:'cfHelp'}, 'Phones read this when a game starts. Play data is about 150 KB a game; a report is a few KB.'));
  add(box, el('p', {class:'note', id:'cfPartHelp'}, 'ALSO SEND GAMES LEFT EARLY: a game that was played for at least one full quarter is sent when the player leaves it, marked as not finished (Build v4.34; phones on an older version ignore this). Counts toward the 1-in-N play data and the balance report like a finished game.'));
  var st = cf.st, rp = cf.rp;
  add(box, el('p', {class:'note', id:'cfStoredRep'}, !rp ? 'REPORTS STORED: counting...' : (rp.failed ? 'REPORTS STORED: COULD NOT COUNT THEM.' : (rp.unsupported ? 'REPORTS STORED: THIS COPY OF THE CLOUD CODE CANNOT COUNT.' : 'REPORTS STORED: ' + rp.n + ' (THE SHARED ADMIN INBOX).'))));
  add(box, el('p', {class:'note', id:'cfStored'}, !st ? 'RECORDINGS STORED: counting...' : (st.failed ? 'RECORDINGS STORED: COULD NOT COUNT THEM.' : (st.unsupported ? 'RECORDINGS STORED: THIS BROWSER COPY OF THE CLOUD CODE CANNOT COUNT.' :
    'RECORDINGS STORED: ' + st.n + ', ABOUT ' + kbText(st.kb) + ' IN ALL (THE SUM OF THEIR KB FIELDS, AN ESTIMATE OF THE UNPACKED SIZE; WHAT THE CLOUD HOLDS IS SMALLER).'))));
  add(main, box);
}
function vRecs(main){
  add(main, [el('h1', null, 'RECORDINGS'), el('p', {class:'sub'}, 'The play data the phones sent (SEND PLAY DATA, or automatically; the gameRecs collection). Download one for the Bots chat, or all the new ones. Look only, except the AUTO DATA box below, which saves one setting (config/recs). CLEAR DOWNLOADED deletes (after a confirm) only recordings already saved on this computer. Each recording listed counts as one read.')]);
  var rc = state.rc;
  if (rc.status === 'idle') loadRecs(false);
  var sel = null; if (rc.sel != null) rc.rows.forEach(function(r){ if (r.id === rc.sel) sel = r; }); if (!sel) rc.sel = null;
  if (sel) return vRecOne(main, sel);
  if (isAdminEmail(state.auth.email)) vConfig(main);
  if (rc.status === 'notadmin') return add(main, el('div', {class:'msg warn', id:'recNotAdmin', role:'status'}, 'THIS IS NOT THE ADMIN ACCOUNT. Recordings can only be read by the owner account' + (state.auth.email ? ' (you are signed in as ' + state.auth.email + ')' : '') + '. Sign out and sign in with that account.'));
  var loading = rc.status === 'loading';
  if (loading && !rc.rows.length) return add(main, el('div', {class:'msg warn', id:'recBusy', role:'status'}, 'Reading the recordings...'));
  if (rc.status === 'refused') return add(main, el('div', {class:'msg err', id:'recRefused', role:'alert'}, [el('b', null, 'THE NEW RULES MAY NOT BE PUBLISHED YET'),
    el('p', null, 'The cloud refused to show the recordings. The rules that allow it are in firestore.rules.recs-candidate (Build chat). Check that you are signed in with the owner account, then press REFRESH LIST.'),
    el('button', {type:'button', class:'btn', id:'btnRecRetry', onclick:function(){ rc.status = 'idle'; render(); }}, 'REFRESH LIST')]));
  if (rc.status === 'net') return add(main, el('div', {class:'msg err', id:'recNet', role:'alert'}, 'The connection to the cloud failed. Check the internet connection and reload this tab.'));
  if (rc.status === 'other') return add(main, el('div', {class:'msg err', id:'recErr', role:'alert'}, 'The recordings could not be read. ' + str(rc.note, '')));
  if (!rc.rows.length) return add(main, el('p', {class:'note', id:'recEmpty'}, 'NO RECORDINGS YET. IN THE GAME: SETTINGS > GAME > COLLECT PLAY DATA, PLAY, THEN SEND PLAY DATA.'));
  var seen = recSeen(), isNew = function(r){ return seen.indexOf(r.id) < 0; }, nNew = rc.rows.filter(isNew).length;
  var note = el('span', {class:'note', id:'recNote', role:'status'}, rc.msg || '');
  add(main, el('div', {class:'row'}, [
    el('button', {type:'button', class:'btn pri', id:'btnRecAll', disabled:!nNew || !!rc.saving, onclick:async function(){
      rc.saving = true; var ok = 0, bad = 0;
      for (var i = 0; i < rc.rows.length; i++){ var r = rc.rows[i]; if (!isNew(r)) continue; try { await recSave(r); ok++; await new Promise(function(res){ setTimeout(res, 250); }); } catch (e){ bad++; } }
      rc.saving = false; rc.msg = ok + ' FILE' + (ok === 1 ? '' : 'S') + ' SAVED' + (bad ? '. ' + bad + ' COULD NOT BE UNPACKED.' : '.'); render(); }}, 'DOWNLOAD ALL NEW (' + nNew + ')'),
    el('button', {type:'button', class:'btn', id:'btnRecRefresh', disabled:loading, onclick:function(){ rc.status = 'idle'; rc.msg = ''; state.cf.status = 'idle'; render(); }}, 'REFRESH LIST'), note]));
  add(main, clearBox(rc, 'recordings', rc.rows.filter(function(r){ return !isNew(r); }).map(function(r){ return r.id; }), 'gameRecs', function(done){ rc.rows = rc.rows.filter(function(r){ return done.indexOf(r.id) < 0; }); }));
  if (rc.rows.some(function(r){ return !recKinds[r.id]; })) recPeek();
  if (rc.rows.some(function(r){ return recKinds[r.id] === 'replay'; })) add(main, el('p', {class:'note', id:'recReplayNote'}, 'REPLAY = a game sent with SEND THIS GAME (developer switch); its SNAPS are plays. DOWNLOAD saves it as pigskin-replay-...json for tools\\replay.html or analyze.js.'));
  add(main, el('p', {class:'note', id:'recCount'}, rc.rows.length + ' recording' + (rc.rows.length === 1 ? '' : 's') + ', newest first. NEW = not yet saved on this computer.'));
  add(main, table([
    {h:'SENT', v:function(r){ return when(r.t, false); }},
    {h:'', v:function(r){ return isNew(r) ? tag('NEW', 'bk') : ''; }},
    {h:'FROM', v:function(r){ return r.from; }},
    {h:'V', v:function(r){ return r.v; }},
    {h:'MODE', v:function(r){ return recKinds[r.id] === 'replay' ? [r.mode + ' ', tag('REPLAY', 'bk')] : r.mode; }},
    {h:'SNAPS', n:true, v:function(r){ return String(r.snaps); }},
    {h:'FLAGS', n:true, v:function(r){ return String(r.flags); }},
    {h:'SIZE', n:true, hm:true, v:function(r){ return r.kb + ' KB'; }},
    {h:'', v:function(r){ return el('span', {class:'row'}, [
      el('button', {type:'button', class:'btn', 'data-rec':r.id, onclick:function(e){ e.stopPropagation(); rc.sel = r.id; rc.sum = null; rc.msg = ''; render(); window.scrollTo(0, 0); }}, 'OPEN'),
      el('button', {type:'button', class:'btn', 'data-recdl':r.id, onclick:async function(e){ e.stopPropagation(); try { await recSave(r); rc.msg = 'SAVED ' + recName(r); } catch (er){ rc.msg = 'COULD NOT UNPACK THIS RECORDING. ' + cut(er && er.message, 120); } render(); }}, 'DOWNLOAD')]); }}
  ], rc.rows, {id:'recList', click:function(r){ rc.sel = r.id; rc.sum = null; rc.msg = ''; render(); window.scrollTo(0, 0); }}));
  if (rc.more) add(main, el('div', {class:'row'}, el('button', {type:'button', class:'btn', id:'btnRecMore', disabled:loading, onclick:function(){ loadRecs(true).then(function(){ render(); }); }}, loading ? 'READING...' : 'MORE')));
}
function vRecOne(main, r){
  var rc = state.rc, note = el('span', {class:'note', id:'recNote', role:'status'}, rc.msg || '');
  add(main, el('div', {class:'row'}, [
    el('button', {type:'button', class:'btn', id:'btnRecBack', onclick:function(){ rc.sel = null; rc.msg = ''; render(); window.scrollTo(0, 0); }}, 'BACK TO THE LIST'),
    el('button', {type:'button', class:'btn pri', id:'btnRecDl', onclick:async function(){ try { await recSave(r); rc.msg = 'SAVED ' + recName(r); } catch (er){ rc.msg = 'COULD NOT UNPACK THIS RECORDING. ' + cut(er && er.message, 120); } render(); }}, 'DOWNLOAD'), note]));
  add(main, el('p', {class:'note', id:'recMeta'}, 'SENT ' + when(r.t, true) + '. FROM ' + r.from + '. APP VERSION ' + r.v + '. MODE ' + r.mode + '. ' + r.snaps + ' SNAPS, ' + r.flags + ' FLAGGED, ' + r.kb + ' KB UNPACKED.'));
  if (!rc.sum || rc.sum.id !== r.id){
    var mine = rc.sum = {id:r.id, status:'loading'};
    recText(r).then(function(text){ var o = JSON.parse(text); if (isObj(o) && o.fmt === 'pp-replay'){ recKinds[r.id] = 'replay'; mine.rp = rpSummary(o); } else mine.s = recSummary(o); mine.status = 'ok'; }, function(er){ mine.status = 'fail'; mine.note = cut(er && er.message, 140); }).then(function(){ if (state.tab === 'recs' && rc.sum === mine) render(); });
  }
  var m = rc.sum;
  if (m.status === 'loading') return add(main, el('p', {class:'note', id:'recSumBusy', role:'status'}, 'Unpacking the recording...'));
  if (m.status === 'fail') return add(main, el('div', {class:'msg err', id:'recSumFail', role:'alert'}, 'The summary could not be made (the file is still there: use DOWNLOAD). ' + str(m.note, '')));
  if (m.rp){
    var q = m.rp;
    add(main, [el('h2', null, 'SUMMARY: A REPLAY'), el('p', {class:'note', id:'rpHead'}, 'THIS IS A REPLAY (SEND THIS GAME, DEVELOPER SWITCH), NOT THE OLD PLAY DATA. APP ' + q.app + '. SOURCE ' + q.src + '. LEVEL ' + q.level + '. STYLE ' + q.style + '. GAME ' + q.id + '. DOWNLOAD IT AND OPEN IT IN tools\\replay.html (IN D:\\PIGSKIN) OR RUN analyze.js. THIS PAGE ONLY LISTS THE PLAYS.'),
      el('div', {id:'rpCards'}, cards([['PLAYS', String(q.n)], ['PASS PLAYS', String(q.pass)], ['RUN PLAYS', String(q.run)], ['SCORE AT THE END', q.score ? q.score[0] + ' - ' + q.score[1] : '-'], ['GAME OVER', q.over ? 'YES' : 'NO']]))]);
    if (!q.rows.length) return add(main, el('p', {class:'note', id:'rpNone'}, 'THIS REPLAY HAS NO PLAYS.'));
    return add(main, table([{h:'PLAY', n:true, v:function(x){ return String(x.n); }}, {h:'DOWN & DIST', v:function(x){ return x.dd; }}, {h:'CALL', v:function(x){ return x.play; }}, {h:'DEFENSE', hm:true, v:function(x){ return x.def; }},
      {h:'RESULT', v:function(x){ return x.res; }}, {h:'SCORE', n:true, v:function(x){ return x.score; }}, {h:'EVENTS', n:true, hm:true, v:function(x){ return String(x.ev); }}, {h:'INPUTS', n:true, hm:true, v:function(x){ return String(x.inp); }}], q.rows, {id:'rpPlays'}));
  }
  var s = m.s;
  add(main, [el('h2', null, 'SUMMARY'), s.unfin !== null ? el('p', {class:'note', id:'recUnfin'}, 'NOT A FINISHED GAME: ' + (s.unfin >= 1 ? s.unfin + ' QUARTER' + (s.unfin === 1 ? '' : 'S') + ' PLAYED, THEN THE PLAYER LEFT.' : 'THE PLAYER LEFT BEFORE THE END.')) : null, el('p', {class:'note', id:'recHead'}, 'MODE ' + s.head.mode + '. LEVEL ' + s.head.level + '. SPEED ' + s.head.speed + '. DEFENSE ' + s.head.dfx + '. ' + s.head.me + ' VS ' + s.head.opp + '.'),
    el('div', {id:'recCards'}, cards([['SCORE (AT THE LAST SNAP)', s.score ? s.score[0] + ' - ' + s.score[1] : '-'], ['LIVE SNAPS', String(s.snaps)], ['PASSES', String(s.pass)], ['RUNS', String(s.run)], ['COMPLETIONS', String(s.comp)], ['SACKS', String(s.sack)], ['INTERCEPTIONS', String(s.int)], ['FLAGGED', String(s.flagged.length)]]))]);
  if (s.flagged.length) add(main, [el('h2', null, 'FLAGGED PLAYS'), table([
    {h:'SNAP', n:true, v:function(x){ return String(x.n); }}, {h:'DOWN & DIST', v:function(x){ return x.dd; }}, {h:'CALL', v:function(x){ return x.call; }}, {h:'DEFENSE', v:function(x){ return x.def; }}, {h:'REASON', v:function(x){ return x.why; }}, {h:'RESULT', v:function(x){ return x.res; }}
  ], s.flagged, {id:'recFlags'})]);
  else add(main, el('p', {class:'note', id:'recNoFlags'}, 'No play was flagged in this recording.'));
}

/* ===================== BALANCE (game-play balance numbers from the gameStats games) ===================== */
/* The same reading as tools/export-stats.mjs: the 31 numbers of r (s: 1) or d.g (s: 2), duplicates dropped, testers named T1, T2 ... (the uid never shown). */
var COLS = ['season', 'week', 'opp', 'home', 'pts_for', 'pts_against', 'overtime', 'level', 'speed_step', 'defense_on',
  'first_downs', 'turnovers', 'sacks', 'completions', 'attempts', 'pass_yds', 'pass_td', 'interceptions',
  'rush_att', 'rush_yds', 'rush_td', 'fg_made', 'fg_tried',
  'rusher_slot', 'rusher_att', 'rusher_yds', 'rusher_td', 'receiver_slot', 'catches', 'rec_yds', 'rec_td'];
var CI = {}; COLS.forEach(function(c, i){ CI[c] = i; });
function msOf(t){
  if (t == null) return null;
  if (typeof t.toMillis === 'function') return t.toMillis();
  if (t instanceof Date) return t.getTime();
  if (typeof t === 'number' && isFinite(t)) return t;
  var s = t.seconds != null ? t.seconds : t._seconds;
  if (typeof s === 'number') return s * 1000 + Math.floor(((t.nanoseconds != null ? t.nanoseconds : t._nanoseconds) || 0) / 1e6);
  return null;
}
function prepare(docs){
  var stats = {read:docs.length, malformed:0, dupSameLeague:0, dupOtherLeague:0, dSkipped:0}, ok = [];
  docs.forEach(function(d){
    var x = d.data || {}, t = msOf(x.t);
    var base = {id:d.id, t:t, u:x.u, l:typeof x.l === 'string' ? x.l : '', v:typeof x.v === 'string' ? x.v : '?', f:typeof x.f === 'string' ? x.f : '?'};
    if (x.s === 2 || typeof x.d === 'string'){
      if (typeof x.d !== 'string' || t == null || typeof x.u !== 'string'){ stats.malformed++; return; }
      var det = null; try { det = JSON.parse(x.d); } catch (e){ det = null; }
      if (!det || typeof det !== 'object' || Array.isArray(det)){ stats.dSkipped++; return; }
      var gx = det.g && typeof det.g === 'object' ? det.g : {}, r2 = COLS.map(function(c){ return gx[c]; });
      base.s = 2; base.d = det; base.key = 'd:' + x.d; base.r = r2.every(isNum) ? r2 : null; base.x = isNum(gx.credits_spent) ? Math.round(gx.credits_spent) : -1; ok.push(base); return;
    }
    var r = x.r;
    if (!Array.isArray(r) || r.length !== 31 || !r.every(isNum) || t == null || typeof x.u !== 'string'){ stats.malformed++; return; }
    base.s = 1; base.r = r; base.key = 'r:' + JSON.stringify(r); base.x = isNum(x.x) ? Math.round(x.x) : -1; ok.push(base);
  });
  ok.sort(function(a, b){ return (a.t - b.t) || (a.id < b.id ? -1 : (a.id > b.id ? 1 : 0)); });
  var seen = {}, rows = [];
  ok.forEach(function(g){
    var first = seen[g.key];
    if (first){ if (first.l === g.l) stats.dupSameLeague++; else stats.dupOtherLeague++; return; }
    seen[g.key] = g; rows.push(g);
  });
  var alias = {}, nAlias = 0;
  rows.forEach(function(g){ if (!(g.u in alias)) alias[g.u] = 'T' + (++nAlias); g.tester = alias[g.u]; });
  stats.kept = rows.length; stats.testers = nAlias; stats.s1 = rows.filter(function(g){ return g.s === 1; }).length; stats.s2 = rows.filter(function(g){ return g.s === 2; }).length;
  return {rows:rows, stats:stats};
}
function csvCell(v){
  var s = String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function toCsv(rows){
  var head = COLS.concat(['credits_spent', 'version', 'format', 'tester', 'time_utc']);
  return [head.join(',')].concat(rows.filter(function(g){ return g.r; }).map(function(g){
    return g.r.concat([g.x, g.v, g.f, g.tester, new Date(g.t).toISOString()]).map(csvCell).join(','); })).join('\n') + '\n';
}
function toJsonl(rows){
  return rows.map(function(g){ return JSON.stringify(g.s === 2 ? {s:2, tester:g.tester, time:new Date(g.t).toISOString(), v:g.v, f:g.f, d:g.d}
    : {s:1, tester:g.tester, time:new Date(g.t).toISOString(), v:g.v, f:g.f, r:g.r, x:g.x}); }).join('\n') + (rows.length ? '\n' : '');
}
var BANDS = ['under 20', '20 to 59', '60 and up', 'unknown (-1)'];
function bandOf(x){ return x < 0 ? 'unknown (-1)' : x < 20 ? 'under 20' : x < 60 ? '20 to 59' : '60 and up'; }
function fmtName(f){ return f === 'n' ? 'NFL' : f === 'c' ? 'college' : f === 'k' ? 'classic' : f === 's' ? 'Standard' : f; }
function agg(list){
  var n = list.length, sum = function(c){ return list.reduce(function(a, g){ return a + g.r[CI[c]]; }, 0); };
  var w = list.reduce(function(a, g){ return a + (g.r[CI.pts_for] > g.r[CI.pts_against] ? 1 : (g.r[CI.pts_for] === g.r[CI.pts_against] ? 0.5 : 0)); }, 0);
  return {n:n, pf:sum('pts_for') / n, pa:sum('pts_against') / n, py:sum('pass_yds') / n, ry:sum('rush_yds') / n, to:sum('turnovers') / n, win:100 * w / n};
}
function balKey(g){ return 'v' + g.v + '  level ' + g.r[CI.level] + '  ' + fmtName(g.f); }
function balGroups(rows){
  var keys = []; rows.forEach(function(g){ var k = balKey(g); if (keys.indexOf(k) < 0) keys.push(k); });
  keys.sort(function(a, b){ var A = rows.filter(function(g){ return balKey(g) === a; })[0], B = rows.filter(function(g){ return balKey(g) === b; })[0];
    return (A.v < B.v ? -1 : (A.v > B.v ? 1 : 0)) || (A.r[CI.level] - B.r[CI.level]) || (A.f < B.f ? -1 : (A.f > B.f ? 1 : 0)); });
  return keys;
}
function balTable(id, groups){
  var body = groups.filter(function(g){ return g[1].length; }).map(function(g){ var a = agg(g[1]); a.label = g[0]; return a; });
  return table([{h:'GROUP', v:function(a){ return a.label; }}, {h:'GAMES', n:true, v:function(a){ return String(a.n); }}, {h:'PTS FOR', n:true, v:function(a){ return a.pf.toFixed(1); }},
    {h:'PTS AGAINST', n:true, v:function(a){ return a.pa.toFixed(1); }}, {h:'PASS YDS', n:true, v:function(a){ return a.py.toFixed(1); }}, {h:'RUSH YDS', n:true, v:function(a){ return a.ry.toFixed(1); }},
    {h:'TURNOVERS', n:true, v:function(a){ return a.to.toFixed(2); }}, {h:'WIN %', n:true, v:function(a){ return a.win.toFixed(0); }}], body, {id:id});
}
function tpBand(v){ return v < 0 ? 'below 0' : v === 0 ? '0' : v <= 50 ? '1 to 50' : '51 or more'; }
async function loadBalanceLive(){
  var b = state.bal, X = FB.sdk.X, docs = [], last = null;
  b.status = 'loading'; b.note = null; b.progress = 0; b.src = 'cloud'; render();
  try {
    for (;;){
      var cs = [X.collection(FB.sdk.db, 'gameStats'), X.orderBy(X.documentId()), X.limit(PAGE)];
      if (last) cs.push(X.startAfter(last));
      var snap = await readDocs(X.query.apply(X, cs));
      snap.docs.forEach(function(d){ docs.push({id:d.id, data:d.data()}); });
      b.progress = docs.length; if (state.tab === 'balance' || state.tab === 'ranked') render();
      if (snap.docs.length < PAGE) break;
      last = snap.docs[snap.docs.length - 1];
      if (docs.length >= BAL_CAP){ b.capped = true; break; }
    }
    finishBalance(docs, false);
  } catch (e){
    var k = classify(e); b.status = k === 'denied' ? 'refused' : (k === 'net' ? 'net' : 'other'); b.note = errText(e); b.rows = []; b.stats = null;
  }
  if (state.tab === 'balance' || state.tab === 'ranked') render();
}
function finishBalance(docs, keepNames){
  var b = state.bal, pr = prepare(docs);
  if (keepNames) pr.rows.forEach(function(g){ g.tester = String(g.u); });
  b.rows = pr.rows; b.stats = pr.stats; b.status = 'ok'; b.at = Date.now();
}
/* a CSV (the export tool's pixel-pigskin-stats.csv) or a JSONL (pixel-pigskin-games.jsonl) opened from this computer: no cloud, no rules needed */
function csvLines(text){
  var out = [], cur = [], cell = '', q = false;
  for (var i = 0; i < text.length; i++){
    var ch = text[i];
    if (q){ if (ch === '"'){ if (text[i + 1] === '"'){ cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ','){ cur.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r'){ if (ch === '\r' && text[i + 1] === '\n') i++; cur.push(cell); cell = ''; if (cur.length > 1 || cur[0] !== '') out.push(cur); cur = []; }
    else cell += ch;
  }
  if (cell !== '' || cur.length){ cur.push(cell); out.push(cur); }
  return out;
}
function docsFromFile(name, text){
  var docs = [], bad = 0;
  if (/\.jsonl?$|\.txt$/i.test(name) && !/\.csv$/i.test(name)){
    text.split(/\r?\n/).forEach(function(line, i){
      if (!line.trim()) return;
      var o; try { o = JSON.parse(line); } catch (e){ bad++; return; }
      if (!isObj(o)){ bad++; return; }
      var t = Date.parse(o.time);
      if (o.s === 2 && isObj(o.d)) docs.push({id:'f' + i, data:{s:2, d:JSON.stringify(o.d), t:t, u:str(o.tester, '?'), l:'', v:str(o.v, '?'), f:str(o.f, '?')}});
      else docs.push({id:'f' + i, data:{s:1, r:o.r, x:o.x, t:t, u:str(o.tester, '?'), l:'', v:str(o.v, '?'), f:str(o.f, '?')}});
    });
  } else {
    var lines = csvLines(text), head = lines.shift() || [];
    var ix = {}; head.forEach(function(h, i){ ix[h] = i; });
    lines.forEach(function(c, i){
      var r = COLS.map(function(k){ return Number(c[ix[k]]); });
      docs.push({id:'f' + i, data:{s:1, r:r, x:ix.credits_spent != null ? Number(c[ix.credits_spent]) : -1, t:Date.parse(c[ix.time_utc]), u:str(c[ix.tester], '?'), l:'', v:str(c[ix.version], '?'), f:str(c[ix.format], '?')}});
    });
  }
  return {docs:docs, bad:bad};
}
function openBalanceFile(file){
  var b = state.bal, rd = new FileReader();
  b.status = 'loading'; b.note = null; b.src = 'file'; b.fileName = file.name; render();
  rd.onload = function(){
    try { var res = docsFromFile(file.name, String(rd.result || '')); finishBalance(res.docs, true); b.stats.unreadable = res.bad; }
    catch (e){ b.status = 'other'; b.note = 'That file could not be read as a stats CSV or JSONL.'; }
    render();
  };
  rd.onerror = function(){ b.status = 'other'; b.note = 'That file could not be read.'; render(); };
  rd.readAsText(file);
}
function download(name, text, type){
  try { var u = URL.createObjectURL(new Blob([text], {type:type})), a = el('a', {href:u, download:name}); document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 1000); } catch (e){}
}
function vBalance(main){
  var b = state.bal;
  add(main, [el('h1', null, 'BALANCE'), el('p', {class:'sub'}, 'Game-play balance numbers from the games the phones sent (the gameStats collection): points, yards and turnovers per game and the win rate, by game version, level and format, and by credits spent. Look only.')]);
  var loading = b.status === 'loading';
  add(main, el('div', {class:'row'}, [
    el('button', {type:'button', class:'btn pri', id:'btnBalLive', disabled:loading || !!state.busy, onclick:function(){ loadBalanceLive(); }}, 'READ FROM THE CLOUD'),
    el('label', {class:'btn', id:'lblBalFile'}, ['OPEN A FILE (CSV OR JSONL)', el('input', {type:'file', id:'inBalFile', accept:'.csv,.jsonl,.json,.txt', style:'display:none', onchange:function(e){ var f = e.target.files && e.target.files[0]; if (f) openBalanceFile(f); }})])]));
  add(main, el('p', {class:'note', id:'balCost'}, 'READ FROM THE CLOUD reads every game once (500 at a time, at most ' + BAL_CAP + '): each game counts as one read against the free daily limit. It works only once the owner-only read rule for gameStats is published (see the prompt for the Build chat). OPEN A FILE needs no rules and no reads: use the CSV or JSONL the export tool wrote.'));
  if (b.status === 'idle') return add(main, el('p', {class:'note', id:'balIdle'}, 'Nothing loaded yet. Pick a source above.'));
  if (loading) return add(main, el('div', {class:'msg warn', id:'balBusy', role:'status'}, b.src === 'cloud' ? 'Reading the games... ' + b.progress + ' so far.' : 'Reading the file...'));
  if (b.status === 'refused') return add(main, el('div', {class:'msg err', id:'balRefused', role:'alert'}, [el('b', null, 'THE CLOUD DOES NOT SHOW THE GAMES TO THIS ACCOUNT YET'),
    el('p', null, 'The gameStats collection can only be written by the phones; reading it needs an owner-only read rule, which is not published (or this is not the owner account). Until then use OPEN A FILE with the export tool\'s CSV or JSONL.'),
    el('p', null, ['If you are the owner: the rule names one account id. THE ID OF THE ACCOUNT SIGNED IN HERE IS ', el('b', {id:'balUid', style:'user-select:all;word-break:break-all'}, str(state.auth.uid, '?')), '. Put exactly this in statsOwnerUid() in the rules, publish, then press READ FROM THE CLOUD again.'])]));
  if (b.status === 'net' || b.status === 'other') return add(main, el('div', {class:'msg err', id:'balErr', role:'alert'}, str(b.note, 'The games could not be read.')));
  var st = b.stats, rows = b.rows.filter(function(g){ return g.r; });
  add(main, [el('h2', null, 'WHAT WAS READ'), el('div', {id:'balStats'}, cards([['READ', String(st.read)], ['KEPT', String(st.kept)], ['DUPLICATES DROPPED', String(st.dupSameLeague + st.dupOtherLeague)], ['UNREADABLE', String(st.malformed + st.dSkipped + (st.unreadable || 0))],
    ['OLD SHAPE (S 1)', String(st.s1)], ['NEW SHAPE (S 2)', String(st.s2)], ['TESTERS', String(st.testers)]])),
    el('p', {class:'note'}, (b.src === 'cloud' ? 'From the cloud' + (b.capped ? ' (stopped at ' + BAL_CAP + ' games: more exist)' : '') : 'From the file ' + str(b.fileName, '')) + ', ' + when(b.at, false) + '. Testers are named T1, T2 ...; no account id and no league key is shown.'),
    el('div', {class:'row'}, [
      el('button', {type:'button', class:'btn', id:'btnBalCsv', onclick:function(){ download('pixel-pigskin-stats.csv', toCsv(b.rows), 'text/csv'); }}, 'SAVE AS CSV'),
      el('button', {type:'button', class:'btn', id:'btnBalJsonl', onclick:function(){ download('pixel-pigskin-games.jsonl', toJsonl(b.rows), 'application/x-ndjson'); }}, 'SAVE AS JSONL')])]);
  if (!rows.length) return add(main, el('p', {class:'note', id:'balNone'}, 'No games to summarize.'));
  var keys = balGroups(rows);
  add(main, [el('h2', null, 'BY GAME VERSION, LEVEL AND FORMAT'), el('p', {class:'note'}, 'Points, yards and turnovers are averages per game. WIN % counts a tie as half a win.'),
    balTable('balMain', keys.map(function(k){ return [k, rows.filter(function(g){ return balKey(g) === k; })]; }).concat([['ALL GAMES', rows]]))]);
  BANDS.forEach(function(bd, i){
    var inB = rows.filter(function(g){ return bandOf(g.x) === bd; });
    if (!inB.length) return;
    add(main, [el('h2', null, 'CREDITS SPENT ON UPGRADES: ' + bd.toUpperCase()), balTable('balBand' + i, keys.map(function(k){ return [k, inB.filter(function(g){ return balKey(g) === k; })]; }).concat([['ALL IN THIS BAND', inB]]))]);
  });
  var std = b.rows.filter(function(g){ return g.s === 2 && g.d && g.d.lg && g.d.lg.type === 'standard'; });
  if (std.length){
    var rl = {on:0, off:0, none:0}, tp = {}; std.forEach(function(g){ var v = g.d.lg.relief; rl[v === 1 ? 'on' : (v === 0 ? 'off' : 'none')]++; var k = isNum(g.d.lg.team_power) ? tpBand(g.d.lg.team_power) : 'unknown'; tp[k] = (tp[k] || 0) + 1; });
    add(main, [el('h2', null, 'STANDARD LEAGUES'), el('p', {class:'note'}, 'In a Standard league credits spent is not what sets the difficulty: team power (against the league average) and the relief setting do.'),
      el('div', {id:'balStd'}, cards([['STANDARD GAMES', String(std.length)], ['RELIEF ON', String(rl.on)], ['RELIEF OFF', String(rl.off)], ['NO SETTING', String(rl.none)]]
        .concat(['below 0', '0', '1 to 50', '51 or more', 'unknown'].filter(function(k){ return tp[k]; }).map(function(k){ return ['TEAM POWER ' + k.toUpperCase(), String(tp[k])]; }))))]);
  }
}

/* ===================== RANKED (HQ 0.42, board #250): how ranked games went at each rank ===================== */
/* Same reading as BALANCE (state.bal: one READ FROM THE CLOUD feeds both tabs). A ranked game is a gameStats s:2 doc with d.lg.type 'ranked' and d.rk = {ranked, r0 (rating before, null for the placement game), r1, pl, ff (forfeit), lv, boost, margin, spd, ot} plus d.g = {pts_for, pts_against, overtime} (Build v5.16 item 6). The rank is the hundreds of r0. Read only. */
var RK_NAMES = ['COPPER', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND', 'ALL-PRO', 'LEGEND', 'HALL OF FAME'];
var RK_FEW = 10;
function rkRows(rows){ return rows.filter(function(g){ return g.s === 2 && g.d && g.d.lg && g.d.lg.type === 'ranked' && isObj(g.d.rk); }); }
function rkMargin(g){
  var rk = g.d.rk, gx = isObj(g.d.g) ? g.d.g : {};
  if (isNum(rk.margin)) return rk.margin;
  return isNum(gx.pts_for) && isNum(gx.pts_against) ? gx.pts_for - gx.pts_against : null;
}
function rkCalc(rows){
  var rr = rkRows(rows), groups = [], i;
  for (i = 0; i <= 10; i++) groups.push({label:i === 0 ? 'PLACEMENT (FIRST GAME)' : RK_NAMES[i - 1] + ' ' + (i * 100) + (i === 10 ? '+' : '-' + (i * 100 + 99)), games:[], ff:0, who:{}});
  var total = {games:rr.length, who:{}, ff:0, pl:0};
  rr.forEach(function(g){
    var rk = g.d.rk, pl = rk.pl === true || !isNum(rk.r0), k = pl ? 0 : Math.max(1, Math.min(10, Math.floor(rk.r0 / 100))), G = groups[k];
    total.who[g.tester] = 1; G.who[g.tester] = 1; if (pl) total.pl++;
    if (rk.ff === true || rk.ff === 1){ G.ff++; total.ff++; return; }
    G.games.push({m:rkMargin(g), chg:isNum(rk.r1) ? rk.r1 - (pl ? 200 : rk.r0) : null});
  });
  groups.forEach(function(G){
    var wm = G.games.filter(function(x){ return x.m != null && x.m !== 0; }), ch = G.games.filter(function(x){ return x.chg != null; });
    G.n = G.games.length; G.players = Object.keys(G.who).length;
    G.win = wm.length ? 100 * wm.filter(function(x){ return x.m > 0; }).length / wm.length : null;
    G.mar = wm.length ? wm.reduce(function(a, x){ return a + x.m; }, 0) / wm.length : null;
    G.chg = ch.length ? ch.reduce(function(a, x){ return a + x.chg; }, 0) / ch.length : null;
  });
  total.players = Object.keys(total.who).length;
  return {groups:groups, total:total};
}
function signed(v, d){ return v == null ? '-' : (v >= 0 ? '+' : '') + v.toFixed(d); }
function vRanked(main){
  var b = state.bal;
  add(main, [el('h1', null, 'RANKED'), el('p', {class:'sub'}, 'How ranked games went at each rank, from the games the phones sent (the gameStats collection), so you can see if a rank is too easy or too hard. Look only. It uses the same reading as the BALANCE tab: a read done there shows here too.')]);
  var loading = b.status === 'loading';
  add(main, el('div', {class:'row'}, el('button', {type:'button', class:'btn pri', id:'btnRkLive', disabled:loading || !!state.busy, onclick:function(){ loadBalanceLive(); }}, 'READ FROM THE CLOUD')));
  add(main, el('p', {class:'note', id:'rkCost'}, 'READ FROM THE CLOUD reads every game once (500 at a time, at most ' + BAL_CAP + '): each game counts as one read against the free daily limit. A JSONL file opened on the BALANCE tab works too; a CSV has no ranked games.'));
  if (b.status === 'idle') return add(main, el('p', {class:'note', id:'rkIdle'}, 'Nothing loaded yet. Press READ FROM THE CLOUD.'));
  if (loading) return add(main, el('div', {class:'msg warn', id:'rkBusy', role:'status'}, 'Reading the games... ' + b.progress + ' so far.'));
  if (b.status === 'refused') return add(main, el('div', {class:'msg err', id:'rkRefused', role:'alert'}, 'THE CLOUD DOES NOT SHOW THE GAMES TO THIS ACCOUNT YET. See the BALANCE tab for what that needs.'));
  if (b.status === 'net' || b.status === 'other') return add(main, el('div', {class:'msg err', id:'rkErr', role:'alert'}, str(b.note, 'The games could not be read.')));
  var c = rkCalc(b.rows), t = c.total;
  add(main, [el('div', {id:'rkCards'}, cards([['RANKED GAMES', String(t.games)], ['PLAYERS', String(t.players)], ['PLACEMENT GAMES', String(t.pl)], ['FORFEITS', String(t.ff)]])),
    el('p', {class:'note', id:'rkNote'}, (b.src === 'cloud' ? 'FROM THE CLOUD' + (b.capped ? ' (STOPPED AT ' + BAL_CAP + ' GAMES: MORE EXIST)' : '') : 'FROM THE FILE ' + str(b.fileName, '').toUpperCase()) + ', ' + when(b.at, false) + '. ONLY PHONES WITH SHARE GAME STATS ON SEND RANKED GAMES. A RANK IS THE HUNDREDS OF THE RATING BEFORE THE GAME. GAMES, WIN % AND AVERAGE MARGIN COUNT FINISHED GAMES ONLY; A FORFEIT (A LOSS BY 20) IS COUNTED IN ITS OWN COLUMN. THE MARGIN IS YOUR POINTS MINUS THE BOT\'S. A RATING CHANGE IS THE RATING AFTER MINUS BEFORE (FOR PLACEMENT: MINUS 200). A ROW WITH FEWER THAN ' + RK_FEW + ' GAMES IS MARKED FEW: TOO SMALL TO TRUST.')]);
  if (!t.games) return add(main, el('p', {class:'note', id:'rkNone'}, 'NO RANKED GAMES IN WHAT WAS READ. RANKED RESULTS COME FROM PHONES ON V5.16 OR NEWER.'));
  add(main, table([{h:'RANK', v:function(g){ return g.label; }}, {h:'GAMES', n:true, v:function(g){ return String(g.n); }},
    {h:'', v:function(g){ return g.n && g.n < RK_FEW ? tag('FEW', 'bk') : ''; }},
    {h:'WIN %', n:true, v:function(g){ return g.win == null ? '-' : g.win.toFixed(0) + '%'; }}, {h:'AVG MARGIN', n:true, v:function(g){ return signed(g.mar, 1); }},
    {h:'AVG RATING CHANGE', n:true, hm:true, v:function(g){ return signed(g.chg, 1); }}, {h:'FORFEITS', n:true, v:function(g){ return String(g.ff); }}, {h:'PLAYERS', n:true, hm:true, v:function(g){ return String(g.players); }}], c.groups, {id:'rkTable'}));
}

/* ===================== LEAGUES AND LOGINS (what this account can see) ===================== */
async function loadLeagues(){
  var lg = state.lg, X = FB.sdk.X, uid = state.auth.uid;
  if (lg.status === 'loading') return;
  lg.status = 'loading'; lg.note = null; lg.rows = [];
  try {
    var snap = await readDocs(X.query(X.collection(FB.sdk.db, 'leagueCodes'), X.where('commish', '==', uid))), seen = {}, list = [];
    snap.docs.forEach(function(d){ var x = d.data() || {}; if (typeof x.lg === 'string' && x.commish === uid && !seen[x.lg]){ seen[x.lg] = 1; list.push({code:d.id, lg:x.lg}); } });
    list = list.slice(0, 30);
    var out = await Promise.all(list.map(async function(r){
      var row = {code:r.code, lg:r.lg, nm:'?', season:null, wk:null, ph:'', n:null, at:0, hold:false, metaSize:0, slots:[], note:null};
      try {
        var m = await readDoc('lgs/' + r.lg), d = m.exists() ? m.data() : null;
        if (d){ row.nm = str(d.nm, '?'); row.season = isNum(d.season) ? d.season : null; row.wk = isNum(d.wk) ? d.wk : null; row.ph = str(d.ph, ''); row.n = isNum(d.n) ? d.n : 8; row.at = isNum(d.updatedAt) ? d.updatedAt : 0; row.hold = d.hold === true; try { row.metaSize = JSON.stringify(d).length; } catch (e){} }
        else row.note = 'NO LEAGUE DOCUMENT';
        var ss = await readDocs(X.collection(FB.sdk.db, 'lgs/' + r.lg + '/slots'));
        row.slots = ss.docs.map(function(s){ var x = s.data() || {}; return {i:s.id, uid:str(x.uid, ''), nm:str(x.nm, 'PLAYER'), g:typeof x.g === 'string' && x.g ? true : false, since:isNum(x.since) ? x.since : 0}; })
          .sort(function(a, b){ return (+a.i) - (+b.i); });
      } catch (e){ row.note = classify(e) === 'denied' ? 'REFUSED' : 'COULD NOT READ'; }
      return row;
    }));
    if (state.lg !== lg) return;
    lg.rows = out; lg.status = 'ok'; lg.at = Date.now();
  } catch (e){
    if (state.lg !== lg) return;
    lg.status = classify(e) === 'denied' ? 'refused' : 'other'; lg.note = errText(e);
  }
  if (state.tab === 'leagues') render();
}
function lgTotals(rows){
  var people = {}, slots = 0, google = 0;
  rows.forEach(function(r){ r.slots.forEach(function(s){ slots++; if (s.uid) people[s.uid] = 1; if (s.g) google++; }); });
  return {leagues:rows.length, slots:slots, people:Object.keys(people).length, google:google};
}
function vLeagues(main){
  add(main, [el('h1', null, 'LEAGUES AND LOGINS'), el('p', {class:'sub'}, 'The linked leagues this Google account started, and who holds a team in them. Look only.')]);
  var lg = state.lg;
  if (lg.status === 'idle') loadLeagues();
  var loading = lg.status === 'loading';
  add(main, el('div', {class:'row'}, el('button', {type:'button', class:'btn', id:'btnLgRefresh', disabled:loading, onclick:function(){ lg.status = 'idle'; render(); }}, 'REFRESH')));
  if (loading) return add(main, el('div', {class:'msg warn', id:'lgBusy', role:'status'}, 'Reading your leagues...'));
  if (lg.status === 'refused' || lg.status === 'other') return add(main, el('div', {class:'msg err', id:'lgErr', role:'alert'}, str(lg.note, 'The leagues could not be read.')));
  var t = lgTotals(lg.rows), now = Date.now();
  add(main, [el('div', {id:'lgTotals'}, cards([['LEAGUES', String(t.leagues)], ['TEAMS TAKEN', String(t.slots)], ['DIFFERENT PEOPLE', String(t.people)], ['TAKEN WITH A GOOGLE ADDRESS', String(t.google)]])),
    el('p', {class:'note', id:'lgNote'}, 'People are counted by the sign-in each team was taken with, across the leagues listed here. The total number of logins of the whole game (every phone, every account) cannot be read from a web page: only the Firebase console shows it. ')]);
  add(main, el('p', {class:'note'}, el('a', {href:LINKS.auth, target:'_blank', rel:'noopener', id:'lnkAuthUsers'}, 'OPEN THE FIREBASE CONSOLE: AUTHENTICATION > USERS')));
  if (!lg.rows.length) return add(main, el('p', {class:'note', id:'lgEmpty'}, 'No linked leagues were started with this account.'));
  add(main, [el('h2', null, 'MY LEAGUES'), table([
    {h:'LEAGUE', v:function(r){ return [r.nm, r.hold ? tag('HOLD', 'rt') : null]; }}, {h:'CODE', hm:true, v:function(r){ return r.code; }},
    {h:'SEASON', n:true, v:function(r){ return r.season == null ? '-' : String(r.season); }}, {h:'WEEK', n:true, v:function(r){ return r.wk == null ? '-' : String(r.wk + 1); }}, {h:'PHASE', hm:true, v:function(r){ return r.ph || '-'; }},
    {h:'TEAMS', n:true, v:function(r){ return r.n == null ? '-' : String(r.n); }}, {h:'TAKEN', n:true, v:function(r){ return String(r.slots.length); }},
    {h:'LAST UPDATE', v:function(r){ return r.note ? tag(r.note, 'rd') : ago(r.at, now); }}], lg.rows, {id:'lgTable'})]);
  var held = []; lg.rows.forEach(function(r){ r.slots.forEach(function(s){ held.push({lg:r.nm, i:s.i, nm:s.nm, g:s.g, since:s.since}); }); });
  if (held.length) add(main, [el('h2', null, 'WHO HOLDS A TEAM'), table([{h:'LEAGUE', v:function(r){ return r.lg; }}, {h:'TEAM #', n:true, v:function(r){ return String(+r.i + 1); }}, {h:'NAME', v:function(r){ return r.nm; }},
    {h:'GOOGLE', hm:true, v:function(r){ return r.g ? 'YES' : 'NO'; }}, {h:'TAKEN', hm:true, v:function(r){ return when(r.since, false); }}], held, {id:'lgHeld'})]);
}

/* ===================== HEALTH ===================== */
function median(a){ var s = a.slice().sort(function(x, y){ return x - y; }); return s.length ? s[Math.floor(s.length / 2)] : 0; }
async function probe(name, expect, q){
  var out = {name:name, expect:expect, got:'', ok:true};
  try { await readDocs(q); out.got = 'ALLOWED'; } catch (e){ out.got = classify(e) === 'denied' ? 'REFUSED' : 'ERROR'; }
  out.ok = out.got === 'ALLOWED' ? expect !== 'REFUSED' : (out.got === 'REFUSED' ? expect !== 'ALLOWED' : false);
  return out;
}
async function runHealth(){
  var hl = state.hl, X = FB.sdk.X, db = FB.sdk.db, uid = state.auth.uid;
  hl.status = 'loading'; hl.note = null; render();
  try {
    hl.rtt = [];
    for (var i = 0; i < 3; i++){ var t0 = Date.now(); await readDocs(X.query(X.collection(db, 'users/' + uid + '/reports'), X.limit(1))); hl.rtt.push(Date.now() - t0); }
    hl.probes = [];
    hl.probes.push(await probe('THE ADMIN INBOX (ADMINREPORTS)', isAdminEmail(state.auth.email) ? 'ALLOWED' : 'REFUSED', X.query(X.collection(db, 'adminReports'), X.limit(1))));
    hl.probes.push(await probe('YOUR OLD REPORTS', 'ALLOWED', X.query(X.collection(db, 'users/' + uid + '/reports'), X.limit(1))));
    hl.probes.push(await probe('SOMEONE ELSE\'S REPORTS', 'REFUSED', X.query(X.collection(db, 'users/health-probe-not-a-real-account/reports'), X.limit(1))));
    hl.probes.push(await probe('THE GAMES (GAMESTATS)', 'ALLOWED', X.query(X.collection(db, 'gameStats'), X.limit(1))));
    hl.probes.push(await probe('YOUR LEAGUE CODES', 'ALLOWED', X.query(X.collection(db, 'leagueCodes'), X.where('commish', '==', uid), X.limit(1))));
    hl.probes.push(await probe('EVERYONE\'S LEAGUE CODES', 'REFUSED', X.query(X.collection(db, 'leagueCodes'), X.limit(1))));
    if (state.lg.status !== 'ok'){ state.lg.status = 'idle'; await loadLeagues(); }
    hl.weeks = [];
    for (var j = 0; j < state.lg.rows.length; j++){
      var r = state.lg.rows[j], w = {nm:r.nm, bx:null, metaSize:r.metaSize, at:r.at, hold:r.hold, note:null};
      if (r.season != null && r.wk != null){
        try { var ws = await readDoc('lgs/' + r.lg + '/weeks/' + r.season + '-' + r.wk); if (ws.exists()){ var wd = ws.data() || {}; w.bx = typeof wd.bx === 'string' ? wd.bx.length : 0; } } catch (e){ w.note = 'COULD NOT READ'; }
      }
      hl.weeks.push(w);
    }
    hl.status = 'ok'; hl.at = Date.now();
  } catch (e){ hl.status = 'other'; hl.note = errText(e); }
  if (state.tab === 'health') render();
}
function vHealth(main){
  var hl = state.hl, loading = hl.status === 'loading';
  add(main, [el('h1', null, 'HEALTH'), el('p', {class:'sub'}, 'Is the cloud answering, are the free daily limits safe, are the rules doing their job, and are the leagues alive? Look only: the checks below are a few small reads, run when you press the button.')]);
  add(main, el('div', {class:'row'}, el('button', {type:'button', class:'btn pri', id:'btnHealth', disabled:loading || !!state.busy, onclick:function(){ runHealth(); }}, hl.status === 'ok' ? 'RUN THE CHECKS AGAIN' : 'RUN THE CHECKS')));
  var pct = Math.round(100 * state.reads / FREE.reads);
  add(main, [el('h2', null, 'THIS PAGE\'S READS'), el('div', {id:'hlReads'}, cards([['READS BY THIS PAGE SINCE YOU OPENED IT', String(state.reads)], ['OF THE ASSUMED FREE DAILY LIMIT (' + FREE.reads + ')', pct + '%']])),
    el('p', {class:'note', id:'hlLimits'}, 'The free (Spark) plan allows about ' + FREE.reads + ' reads, ' + FREE.writes + ' writes and ' + FREE.deletes + ' deletes a day and ' + FREE.gib + ' GiB stored. These are the limits as assumed here; the console shows your real plan and the real use of all phones together: ')]);
  add(main, el('p', {class:'note'}, [el('a', {href:LINKS.usage, target:'_blank', rel:'noopener', id:'lnkUsage'}, 'FIREBASE CONSOLE: USAGE'), '  ', el('a', {href:LINKS.data, target:'_blank', rel:'noopener', id:'lnkData'}, 'FIRESTORE DATA'),
    '  ', el('a', {href:LINKS.rules, target:'_blank', rel:'noopener', id:'lnkRules'}, 'RULES'), '  ', el('a', {href:LINKS.auth, target:'_blank', rel:'noopener', id:'lnkAuth'}, 'AUTHENTICATION: USERS')]));
  if (loading) return add(main, el('div', {class:'msg warn', id:'hlBusy', role:'status'}, 'Running the checks...'));
  if (hl.status === 'other') add(main, el('div', {class:'msg err', id:'hlErr', role:'alert'}, str(hl.note, 'The checks could not run.')));
  if (hl.status !== 'ok') return add(main, hl.status === 'idle' ? el('p', {class:'note', id:'hlIdle'}, 'No checks run yet.') : null);
  var mn = Math.min.apply(null, hl.rtt), md = median(hl.rtt), mx = Math.max.apply(null, hl.rtt);
  add(main, [el('h2', null, 'CONNECTION'), el('div', {id:'hlRtt'}, cards([['FASTEST ANSWER (MS)', String(mn)], ['MIDDLE (MS)', String(md)], ['SLOWEST (MS)', String(mx)]])),
    el('p', {class:'note'}, md > 1500 ? 'SLOW: the cloud or this connection is answering slowly.' : 'The cloud answers normally.')]);
  add(main, [el('h2', null, 'RULES: WHO MAY READ WHAT'), el('p', {class:'note'}, 'Each line tries one small read and says whether the cloud allowed it. The two that should be REFUSED are the ones that keep other people out.'),
    table([{h:'READ', v:function(p){ return p.name; }}, {h:'SHOULD BE', v:function(p){ return p.expect; }}, {h:'THE CLOUD SAID', v:function(p){ return p.got; }},
      {h:'', v:function(p){ return p.ok ? tag('OK', 'st') : tag(p.expect === 'ALLOWED' ? 'CHECK THE RULES' : 'TOO OPEN', 'rd'); }}], hl.probes, {id:'hlProbes'})]);
  var now = Date.now();
  add(main, [el('h2', null, 'LEAGUES: ALIVE AND NOT TOO BIG'), el('p', {class:'note'}, 'A league is QUIET when nothing was saved for ' + QUIET_DAYS + ' days. The size columns compare a document with the cloud\'s limit (a week\'s box scores 39,000 characters, a league document about 1 MiB).')]);
  if (!hl.weeks.length) add(main, el('p', {class:'note', id:'hlNoLg'}, 'No linked leagues to check.'));
  else add(main, table([{h:'LEAGUE', v:function(w){ return w.nm; }}, {h:'LAST UPDATE', v:function(w){ return ago(w.at, now); }},
    {h:'STATE', v:function(w){ return w.hold ? tag('HOLD', 'rt') : (w.at && now - w.at > QUIET_DAYS * 86400000 ? tag('QUIET', 'rt') : tag('ALIVE', 'st')); }},
    {h:'LEAGUE DOC', n:true, v:function(w){ return w.metaSize ? Math.round(100 * w.metaSize / DOC_MAX) + '%' : '-'; }},
    {h:'THIS WEEK\'S BOX SCORES', n:true, v:function(w){ return w.note ? w.note : (w.bx == null ? '-' : w.bx + ' / ' + WEEK_BX_MAX); }}], hl.weeks, {id:'hlLeagues'}));
  /* load: what the phones are sending, from what this page has already read */
  var rows = state.rp.rows, days = {}, vers = {};
  rows.forEach(function(r){ if (r.t > 0){ var d = dayOf(r.t); days[d] = (days[d] || 0) + 1; } vers[r.v] = 1; });
  state.bal.rows.forEach(function(g){ vers[g.v] = 1; });
  var dl = Object.keys(days).sort().reverse().slice(0, 7);
  add(main, [el('h2', null, 'WHAT THE PHONES SEND'), el('p', {class:'note'}, 'From the reports and games this page has loaded (open the REPORTS and BALANCE tabs first).'),
    el('div', {id:'hlLoad'}, cards([['REPORTS LOADED', String(rows.length)], ['GAMES LOADED', String(state.bal.rows.length)], ['GAME VERSIONS SEEN', Object.keys(vers).sort().join(' ') || '-']])),
    dl.length ? table([{h:'DAY', v:function(d){ return d; }}, {h:'REPORTS', n:true, v:function(d){ return String(days[d]); }}], dl, {id:'hlDays'}) : null]);
}

/* ===================== LIBRARY: the standard play library (offense), edited on this page and SAVED AS A FILE =====================
   This tab changes nothing in the cloud and nothing in the game. It works on a copy of the game's standard library (NFLC in pd.js) in this page;
   SAVE AS GAME CODE writes the NFLC block for the Build chat to put in pd.js (and raise libv); SAVE DRAFT keeps the work to open again later. */
var LIB = null, LIB_MAXP = 120, LIB_NAME = 14;
function libInit(){ if (LIB) return; LIB = {plays:JSON.parse(JSON.stringify(PB.lib)), orig:JSON.stringify(PB.lib), sel:0, hist:[], note:null}; }
function libSnap(){ LIB.hist.push(JSON.stringify(LIB.plays)); if (LIB.hist.length > 40) LIB.hist.shift(); }
function libUndo(){ if (!LIB.hist.length) return; LIB.plays = JSON.parse(LIB.hist.pop()); if (LIB.sel >= LIB.plays.length) LIB.sel = Math.max(0, LIB.plays.length - 1); LIB.note = null; render(); }
function libClean(n){ return String(n || '').toUpperCase().replace(/[^A-Z0-9 &-]/g, '').replace(/\s+/g, ' ').trim().slice(0, LIB_NAME); }
/* v2.89 file layout: the library is written out as FULL plays, one per line: {name:'SMASH',p:[{x,y,t,d,f} x5]} (key order x, y, t, d, f); no mkPlay in the file.
   v3.20 layout (libv 7): a run play is {name:'DIVE',run:{k:'dive',c:3,h:[1,-2.5]},p:[...]} and a play-action play {name:'PA POST',pa:1,p:[...]}; the run carrier's route is t:'run', d:0. */
function libEntry(sp){ return '{x:' + sp.x + ',y:' + sp.y + ",t:'" + sp.t + "',d:" + (sp.t === 'block' || sp.t === 'run' ? 0 : sp.d) + ',f:' + (sp.f ? 1 : 0) + (isNum(sp.b) ? ',b:' + sp.b : '') + '}'; }
function libStr(t){ return "'" + String(t).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/[\r\n]+/g, ' ') + "'"; }
/* v5.90 layout: scr, ds, nai, sit, pa, run, qp between the name and the routes, in the phone's order */
function libExtra(q){ return (q.scr ? 'scr:1,' : '') + (q.ds ? 'ds:' + libStr(q.ds) + ',' : '') + (q.nai ? 'nai:1,' : '') + (q.sit ? 'sit:' + libStr(q.sit) + ',' : '') + (q.pa ? 'pa:1,' : '') +
  (q.run ? "run:{k:'" + q.run.k + "',c:" + q.run.c + ',h:[' + q.run.h[0] + ',' + q.run.h[1] + ']},' : '') + (q.qp ? "qp:{k:'" + q.qp.k + "',s:" + q.qp.s + '},' : ''); }
function libCode(plays){ return 'const NFLC=[\n' + plays.map(function(q){ return "{name:'" + q.name + "'," + libExtra(q) + 'p:[' + q.p.map(libEntry).join(',') + ']}'; }).join(',\n') + '];\n'; }
function libDiff(){
  var o = JSON.parse(LIB.orig), om = {}, cm = {}, added = [], removed = [], changed = [];
  o.forEach(function(q){ om[q.name] = JSON.stringify(q); });
  LIB.plays.forEach(function(q){ cm[q.name] = JSON.stringify(q); if (!(q.name in om)) added.push(q.name); else if (om[q.name] !== cm[q.name]) changed.push(q.name); });
  o.forEach(function(q){ if (!(q.name in cm)) removed.push(q.name); });
  var common = LIB.plays.map(function(q){ return q.name; }).filter(function(n){ return n in om; }), oc = o.map(function(q){ return q.name; }).filter(function(n){ return n in cm; });
  return {added:added, removed:removed, changed:changed, reordered:common.join('|') !== oc.join('|')};
}
function libProblems(){
  var out = [], seen = {};
  if (!LIB.plays.length) out.push('The library has no plays.');
  if (LIB.plays.length > LIB_MAXP) out.push('More than ' + LIB_MAXP + ' plays: a playbook holds at most ' + LIB_MAXP + '.');
  LIB.plays.forEach(function(q, i){
    if (!q.name) out.push('Play ' + (i + 1) + ' has no name.');
    if (q.name in seen) out.push('Two plays are named ' + q.name + '.');
    seen[q.name] = 1;
  });
  return out;
}
function libSummaryText(d){
  var bits = []; if (d.added.length) bits.push('ADDED: ' + d.added.join(', ')); if (d.removed.length) bits.push('REMOVED: ' + d.removed.join(', ')); if (d.changed.length) bits.push('CHANGED: ' + d.changed.join(', ')); if (d.reordered) bits.push('ORDER CHANGED');
  return bits.length ? bits.join('. ') : 'No change from the game\'s library.';
}
function libFile(){
  var d = libDiff();
  return '/* Pixel Pigskin standard play library, saved from pigskin-admin.html (LIBRARY) on ' + new Date().toISOString().slice(0, 10) + '. ' + LIB.plays.length + ' plays.\n   ' + libSummaryText(d).replace(/\*\//g, '') + '\n   For the Build chat: replace the NFLC block in src\\pd.js with this one (full plays, one per line; the v5.90 layout: ds, scr, nai, sit, pa, run, qp) and do not raise libv unless you want old books to get new names (the phone adds library plays to a playbook once, by name). */\n' + libCode(LIB.plays);
}
function libDraftOpen(text){
  var o; try { o = JSON.parse(text); } catch (e){ return 'That file is not a draft saved from this page.'; }
  var list = PB.savePlays({plays:Array.isArray(o) ? o : (o && o.plays)});
  if (!list.length) return 'No play in that file could be read.';
  libSnap(); LIB.plays = list.slice(0, LIB_MAXP); LIB.sel = 0; return null;
}
function libMutate(fn){ libSnap(); fn(LIB.plays[LIB.sel]); LIB.note = null; render(); }
function vLibrary(main){
  libInit();
  var d = libDiff(), problems = libProblems(), cur = LIB.plays[LIB.sel] || null, changedSet = {};
  d.changed.concat(d.added).forEach(function(n){ changedSet[n] = 1; });
  var nChg = d.added.length + d.removed.length + d.changed.length + (d.reordered ? 1 : 0);
  function sb(id, label, fn, dis, cls){ return el('button', {type:'button', class:'btn sm' + (cls ? ' ' + cls : ''), id:id, disabled:dis ? true : null, onclick:fn}, label); }
  function names(){ var o = {}; LIB.plays.forEach(function(q){ o[q.name] = 1; }); return o; }
  var picker = el('input', {type:'file', id:'inLibDraft', accept:'.json,.txt', style:'display:none', onchange:function(e){
    var f = e.target.files && e.target.files[0]; if (!f) return; var rd = new FileReader();
    rd.onload = function(){ var err = libDraftOpen(String(rd.result || '')); LIB.note = err; render(); };
    rd.onerror = function(){ LIB.note = 'That file could not be read.'; render(); };
    rd.readAsText(f); }});
  /* one screen: a bar on top, then the play list | the play | the routes. Everything else is below the fold. */
  var bar = el('div', {class:'libbar'}, [
    el('b', {class:'libttl'}, 'LIBRARY'),
    sb('btnLibUndo', 'UNDO', libUndo, !LIB.hist.length),
    sb('btnLibNew', 'NEW', function(){ libSnap(); var n = 1, nm = names(); while (nm['NEW PLAY ' + n]) n++; LIB.plays.push(PB.mkPlay('NEW PLAY ' + n, ['go', 'go', 'go', 'flat', 'curl'])); LIB.sel = LIB.plays.length - 1; render(); }, LIB.plays.length >= LIB_MAXP),
    sb('btnLibDup', 'COPY', function(){ libSnap(); var c = JSON.parse(JSON.stringify(cur)), nm = names(); var n = 2, base = c.name.replace(/ \d+$/, ''); do { c.name = (base.slice(0, LIB_NAME - String(n).length - 1) + ' ' + n); n++; } while (nm[c.name]); LIB.plays.splice(LIB.sel + 1, 0, c); LIB.sel++; render(); }, !cur || LIB.plays.length >= LIB_MAXP),
    sb('btnLibDel', 'DELETE', function(){ libSnap(); LIB.plays.splice(LIB.sel, 1); if (LIB.sel >= LIB.plays.length) LIB.sel = Math.max(0, LIB.plays.length - 1); render(); }, !cur, 'danger'),
    sb('btnLibUp', 'UP', function(){ libSnap(); var t = LIB.plays[LIB.sel - 1]; LIB.plays[LIB.sel - 1] = LIB.plays[LIB.sel]; LIB.plays[LIB.sel] = t; LIB.sel--; render(); }, !cur || LIB.sel === 0),
    sb('btnLibDown', 'DOWN', function(){ libSnap(); var t = LIB.plays[LIB.sel + 1]; LIB.plays[LIB.sel + 1] = LIB.plays[LIB.sel]; LIB.plays[LIB.sel] = t; LIB.sel++; render(); }, !cur || LIB.sel >= LIB.plays.length - 1),
    el('span', {class:'libgap'}),
    el('span', {class:'libcount', id:'libCount', title:'Plays that differ from the game\'s library (see CHANGES below)'}, nChg ? nChg + ' CHANGED' : 'NO CHANGES'),
    sb('btnLibCode', 'SAVE AS GAME CODE', function(){ download('pixel-pigskin-library.js', libFile(), 'text/javascript'); }, problems.length > 0, 'pri'),
    sb('btnLibDraft', 'SAVE DRAFT', function(){ download('pixel-pigskin-library-draft.json', JSON.stringify({v:1, plays:LIB.plays}, null, 1), 'application/json'); }),
    el('label', {class:'btn sm', id:'lblLibDraft'}, ['OPEN DRAFT', picker]),
    sb('btnLibReset', 'RESET', function(){ libSnap(); LIB.plays = JSON.parse(LIB.orig); LIB.sel = 0; LIB.note = null; render(); })]);
  var scr = el('div', {class:'libscr'});
  scr.appendChild(bar);
  if (problems.length) scr.appendChild(el('div', {class:'msg err libmsg', id:'libProblems', role:'alert'}, problems.join(' ')));
  if (LIB.note) scr.appendChild(el('div', {class:'msg err libmsg', id:'libNote', role:'alert'}, LIB.note));
  var list = el('div', {class:'tlist liblist', role:'list', id:'libList'});
  LIB.plays.forEach(function(q, i){
    list.appendChild(el('button', {type:'button', class:i === LIB.sel ? 'on' : '', 'data-play':i, onclick:function(){ LIB.sel = i; render(); }}, [el('span', null, (changedSet[q.name] ? '* ' : '') + (q.name || '(NO NAME)')), el('span', null, PB.kind(q))]));
  });
  var mid = el('div', {class:'libmid', id:'libPane'}), side = el('div', {class:'libside', id:'libRoutes'});
  if (cur){
    mid.appendChild(el('div', {id:'libDia', class:'libdia'}, PB.diagram(cur, 560, 400, true)));
    side.appendChild(el('div', {class:'libname'}, [el('input', {type:'text', id:'libName', maxlength:LIB_NAME, value:cur.name, 'aria-label':'Play name', onchange:function(e){ var v = libClean(e.target.value); libMutate(function(q){ q.name = v; }); }}), tag(PB.kind(cur), 'bk')]));
    side.appendChild(el('div', {class:'librow libhead'}, [el('span', null, ''), el('span', null, 'ROUTE'), el('span', null, 'YARDS'), el('span', null, 'FLIP')]));
    if (cur.run || cur.pa) side.appendChild(el('p', {class:'note', id:'libRunNote'}, cur.run ? 'RUN PLAY (' + cur.run.k.toUpperCase() + '): the ball carrier is ' + PB.carrier(cur) + ', the hole is ' + cur.run.h[0] + ' yd past the line. The carrier and the hole cannot be edited here yet; the other receivers can.' : 'PLAY ACTION: the quarterback fakes the handoff first. Edit the routes as usual.'));
    cur.p.forEach(function(sp, i){
      var blk = sp.t === 'block' || sp.t === 'run', runc = sp.t === 'run';
      side.appendChild(el('div', {class:'librow', 'data-rcv':i}, [
        el('b', {class:'librcv', style:'color:' + PB.RC[i]}, PB.PL[i]),
        el('select', {'data-f':'t', disabled:runc ? true : null, 'aria-label':PB.PL[i] + ' route', onchange:function(e){ var t = e.target.value; libMutate(function(q){ var s = q.p[i]; if (s.t !== t){ s.t = t; s.d = PB.RTD[t].d; } }); }}, (runc ? [PB.RTD.run] : PB.RT).map(function(r){ return el('option', {value:r.t, selected:r.t === sp.t ? true : null}, r.l); })),
        el('input', {type:'number', 'data-f':'d', min:3, max:30, step:1, value:blk ? '' : sp.d, disabled:blk ? true : null, 'aria-label':PB.PL[i] + ' depth in yards', onchange:function(e){ var v = Math.max(3, Math.min(30, Math.round(+e.target.value || 0))); libMutate(function(q){ q.p[i].d = v; }); }}),
        el('input', {type:'checkbox', 'data-f':'f', checked:sp.f ? true : null, disabled:blk ? true : null, 'aria-label':PB.PL[i] + ' flip', onchange:function(e){ var v = e.target.checked ? 1 : 0; libMutate(function(q){ q.p[i].f = v; }); }})]));
    });
  } else mid.appendChild(el('p', {class:'note', id:'libNone'}, 'No play. Press NEW, or OPEN DRAFT, or RESET.'));
  scr.appendChild(el('div', {class:'libgrid'}, [list, mid, side]));
  add(main, scr);
  /* below the screen: what changed, and the long instructions */
  add(main, [el('h2', null, 'CHANGES FROM THE GAME\'S LIBRARY'), el('p', {class:'note', id:'libChanges'}, libSummaryText(d))]);
  add(main, el('details', {class:'libhelp', id:'libHelp'}, [el('summary', null, 'HOW THIS WORKS'),
    el('p', null, 'The game\'s standard offense library, ' + PB.lib.length + ' plays. Edit a copy here, then SAVE AS GAME CODE and give the file to the Build chat. This changes nothing in the cloud and nothing in the game. Plays already in players\' books do not change by themselves: the phone adds library plays once, by name. The library is also what the computer\'s RANDOM call picks from.'),
    el('p', null, 'The blue line is the line of scrimmage; the offense moves to the right. FLIP turns a route toward the other sideline. Yards are 3 to 30. A yellow arrow is a run play\'s ball carrier. A * in the list marks a play that is new or changed. Names are up to ' + LIB_NAME + ' characters (A to Z, 0 to 9, space, & and -) and must be different.'),
    el('p', null, 'SAVE DRAFT keeps your work in a file; OPEN DRAFT brings it back. Work in this page is lost when you close it. The starting library is the game\'s NFLC from pd.js v5.90 (HQ 0.45).')]));
}

/* ===================== menu, render, start ===================== */
function renderMenu(){
  var nav = document.getElementById('menu'); nav.textContent = '';
  if (LIB_ONLY){ nav.appendChild(el('div', {class:'topbar'}, el('div', {class:'brand'}, 'PIXEL PIGSKIN LIBRARY'))); return; }
  var top = el('div', {class:'topbar'}), secs = el('div', {class:'secs', role:'group', 'aria-label':'Sections'});
  TABS.forEach(function(x){
    secs.appendChild(el('button', {type:'button', class:'secb' + (state.tab === x[0] ? ' on' : ''), 'data-sec':x[0], 'aria-current':state.tab === x[0] ? 'page' : null, onclick:function(){ state.tab = x[0]; render(); window.scrollTo(0, 0); }}, x[1]));
  });
  var acct = el('div', {class:'acct', id:'whoBox'});
  if (state.auth.kind === 'google') add(acct, [el('span', null, el('b', null, state.auth.email || state.auth.name || 'Google account')), el('button', {type:'button', class:'lnkb', id:'btnSignOut', onclick:signOutNow}, 'SIGN OUT')]);
  add(top, [el('div', {class:'brand'}, 'PIXEL PIGSKIN ADMIN'), secs, acct]);
  nav.appendChild(top);
}
/* HQ 0.40: what each tab shows once you are signed in, said in one line on the signed-out card (LIBRARY works without signing in, so it has none) */
var TAB_WHAT = {reports:'REPORTS: the reports the phones sent, with a digest, errors and downloads.', recs:'RECORDINGS: the play data the phones sent, to download for the Bots chat, and the AUTO DATA setting.', balance:'BALANCE: game-play numbers from finished games, by version, level and format.', ranked:'RANKED: how ranked games went at each rank: games, win % and average margin.', leagues:'LEAGUES AND LOGINS: the linked leagues you started and who holds a team in them.', health:'HEALTH: whether the cloud is answering, the daily limits, the rules and the leagues.'};
function vSignIn(main){
  add(main, [el('h1', null, 'PIXEL PIGSKIN ADMIN'), el('p', {class:'sub'}, 'Reports, game-play balance, leagues and logins, and the health of the cloud. One page, one sign-in.')]);
  add(main, el('div', {class:'hero', id:'adminSignIn'}, [el('h2', null, 'SIGN IN WITH THE OWNER ACCOUNT'),
    el('p', null, 'Reads reports and stats. Deletes only items you have downloaded, after you confirm.'),
    TAB_WHAT[state.tab] ? el('p', {class:'note', id:'signInWhat'}, 'AFTER YOU SIGN IN, THIS TAB SHOWS ' + TAB_WHAT[state.tab].toUpperCase()) : null,
    el('button', {type:'button', class:'btn pri bigbtn', id:'btnAdminGoogle', disabled:!!state.busy, onclick:function(){ runBusy('Signing in with Google...', signIn); }}, 'SIGN IN WITH GOOGLE')]));
  if (state.busy) main.appendChild(el('div', {class:'msg warn', id:'busyMsg', role:'status'}, state.busy));
  if (state.msg) main.appendChild(el('div', {class:'msg ' + state.msg.kind, role:'alert'}, state.msg.text));
}
/* ===================== HEALTH VIEW (HQ 0.36): the small box at the top of every tab ===================== */
/* The last 7 days, worked out ONLY from what this page already reads: the shared admin inbox (reports) and, once the RECORDINGS tab has been opened, the play data it lists. Nothing new is read or written. */
function hvKey(from, by){ var f = String(from || '').trim().toLowerCase(); if (f && f !== '-') return f; var b = String(by || '').trim(); return b && b !== '-' ? 'phone:' + b : ''; }
/* HQ 0.39: which game version an error came from, so the box can say whether it is the newest one in use. '4.38', 'v4.38-beta' and '4.38' are the same version. */
function hvVerKey(v){ var m = /^v?(\d+)\.(\d+)/i.exec(String(v || '')); return m ? [+m[1], +m[2]] : null; }
function hvVerCmp(a, b){ return (a[0] - b[0]) || (a[1] - b[1]); }
function hvCalc(now){
  var cut = now - HV_DAYS * 86400000, all = state.rp.rows.filter(function(r){ return !r.old && r.t > 0; });
  var reps = all.filter(function(r){ return r.t >= cut; }), recs = state.rc.status === 'ok' ? state.rc.rows.filter(function(r){ return r.t >= cut; }) : [];
  var who = {};
  function see(key, v, t){ if (!key) return; var w = who[key]; if (!w || t > w.t) who[key] = {t:t, v:v}; }
  reps.forEach(function(r){ see(hvKey(r.from, r.by), r.v, r.t); });
  recs.forEach(function(r){ see(hvKey(r.from, ''), r.v, r.t); });
  var vc = {}; Object.keys(who).forEach(function(k){ var v = who[k].v; v = (!v || v === '-') ? '?' : v; vc[v] = (vc[v] || 0) + 1; });
  var vers = Object.keys(vc).map(function(v){ return {v:v, n:vc[v]}; }).sort(function(a, b){ return b.n - a.n || (a.v < b.v ? 1 : (a.v > b.v ? -1 : 0)); });
  var s = repSum(reps), gs = 0, gf = 0; s.modeList.forEach(function(m){ gs += m.s; gf += m.f; });
  var errN = 0; Object.keys(s.errs).forEach(function(k){ errN += s.errs[k].c; });
  reps.forEach(function(r){ if (!repSec(r).has) errN += repErrCount(r); });
  var oldest = 0; all.forEach(function(r){ if (!oldest || r.t < oldest) oldest = r.t; });
  /* every named error with how many times, on how many phones, the version it came from and when it was last sent; NEWEST = the same version as the newest one a player is on */
  var newest = null; vers.forEach(function(x){ var k = hvVerKey(x.v); if (k && (!newest || hvVerCmp(k, newest.k) > 0)) newest = {k:k, v:String(x.v).replace(/-beta$/i, '')}; });
  var em = {};
  reps.forEach(function(r){ var x = repSec(r); if (!x.has) return; var who1 = hvKey(r.from, r.by) || ('id:' + r.id);
    (x.errs || []).forEach(function(e){ var k = e.msg + '\u0001' + e.v, o = em[k] = em[k] || {msg:e.msg, v:e.v, c:0, ph:{}, t:0}; o.c += e.c; o.ph[who1] = 1; if (r.t > o.t) o.t = r.t; }); });
  var errList = Object.keys(em).map(function(k){ var o = em[k], kk = hvVerKey(o.v); o.phones = Object.keys(o.ph).length; o.cur = !!(newest && kk && hvVerCmp(kk, newest.k) === 0); return o; })
    .sort(function(a, b){ return b.c - a.c || (a.msg < b.msg ? -1 : (a.msg > b.msg ? 1 : 0)); });
  var errNew = 0; errList.forEach(function(o){ if (o.cur) errNew += o.c; });
  return {reps:reps.length, recs:recs.length, players:Object.keys(who).length, vers:vers, gs:gs, gf:gf, errN:errN, errs:errList.slice(0, 5), errKinds:errList.length, errNew:errNew, newestV:newest ? newest.v : null, capped:state.rp.rows.length >= REP_LIMIT && oldest > cut, oldest:oldest};
}
function vHealthView(main){
  if (state.auth.kind !== 'google' || !isAdminEmail(state.auth.email)) return;
  var rp = state.rp; if (rp.status === 'idle') loadReports();
  var box = el('div', {id:'healthView'}), head = [el('h2', null, 'THE LAST ' + HV_DAYS + ' DAYS')];
  if (rp.status === 'ok'){
    var h = hvCalc(Date.now());
    head.push(el('button', {type:'button', class:'btn', id:'btnHvRefresh', onclick:function(){ rp.status = 'idle'; render(); }}, 'REFRESH'));
    add(box, [el('div', {class:'hvhead'}, head),
      el('div', {id:'hvCards'}, cards([['PLAYERS (PHONES OR ACCOUNTS)', String(h.players)], ['GAMES FINISHED (OF ' + h.gs + ' STARTED)', String(h.gf)], ['ERRORS', String(h.errN)], ['REPORTS', String(h.reps)]].concat(h.newestV && h.errKinds ? [['ERRORS IN THE NEWEST VERSION (V' + h.newestV + ')', String(h.errNew)]] : []))),
      el('p', {class:'note', id:'hvVers'}, 'VERSIONS IN USE (PLAYERS ON EACH): ' + (h.vers.length ? h.vers.map(function(x){ return 'V' + x.v + ' x' + x.n; }).join(', ') : 'NONE YET') + '.')]);
    if (h.errs.length){
      var big = h.errs[0];
      add(box, el('p', {class:'note', id:'hvErrNote'}, 'WHAT ERRORS ARE: THINGS THE GAME CAUGHT GOING WRONG ON A PHONE (A SCRIPT ERROR, A FAILED LOAD). EACH PHONE COUNTS THEM BETWEEN REPORTS; THE ' + h.errN + ' ABOVE ARE ADDED UP FROM THE ' + h.reps + ' REPORTS OF THE LAST ' + HV_DAYS + ' DAYS. THE BIGGEST IS ' + big.c + ' OF THEM, ON ' + big.phones + ' PHONE' + (big.phones === 1 ? '' : 'S') + ', FROM V' + big.v + '. ' +
        (h.newestV ? h.errNew + ' ARE FROM THE NEWEST VERSION (V' + h.newestV + '); THE REST ARE FROM OLDER VERSIONS. ' : '') +
        'ONE ERROR THAT KEEPS REPEATING ON ONE PHONE CAN MAKE THE NUMBER HUGE, SO LOOK AT THE PHONES COLUMN. AN ERROR MATTERS MOST WHEN IT IS IN THE NEWEST VERSION AND ON MORE THAN ONE PHONE.'));
      add(box, table([{h:'TIMES', n:true, v:function(r){ return r.c + 'x'; }}, {h:'PHONES', n:true, v:function(r){ return String(r.phones); }}, {h:'VERSION', v:function(r){ return r.v; }}, {h:'NEWEST?', v:function(r){ return r.cur ? 'NEWEST' : 'OLDER'; }}, {h:'LAST SENT', hm:true, v:function(r){ return when(r.t, false); }}, {h:'TOP ERRORS', v:function(r){ return cut(r.msg, 160); }}], h.errs, {id:'hvErrs'}));
      if (h.errKinds > h.errs.length) add(box, el('p', {class:'note', id:'hvErrMore'}, 'THE TOP ' + h.errs.length + ' OF ' + h.errKinds + ' DIFFERENT ERRORS. THE REPORTS TAB SHOWS THE REST, ONE REPORT AT A TIME.'));
    }
    else add(box, el('p', {class:'note', id:'hvNoErr'}, h.reps ? 'NO ERRORS NAMED IN THE ' + h.reps + ' REPORTS.' : 'NO REPORTS IN THE LAST ' + HV_DAYS + ' DAYS.'));
    add(box, el('p', {class:'note', id:'hvNote'}, 'FROM THE ' + h.reps + ' REPORTS' + (state.rc.status === 'ok' ? ' AND ' + h.recs + ' PLAY DATA FILES' : '') + ' LOADED. ONLY PHONES THAT ARE SIGNED IN WITH SHARE PLAY DATA ON SEND ANYTHING, SO THESE ARE FLOORS.' +
      (h.capped ? ' CUT OFF: ONLY THE NEWEST ' + REP_LIMIT + ' REPORTS ARE LOADED (BACK TO ' + when(h.oldest, false) + '), SO THE WEEK MAY BE LARGER.' : '')));
  } else {
    add(box, [el('div', {class:'hvhead'}, head), el('p', {class:'note', id:'hvWait'}, rp.status === 'loading' || rp.status === 'idle' ? 'Reading the reports...' : 'THE REPORTS COULD NOT BE READ, SO THERE ARE NO NUMBERS HERE. SEE THE REPORTS TAB.')]);
  }
  main.appendChild(box);
}
function render(){
  renderMenu();
  var main = document.getElementById('main'); main.textContent = ''; main.className = (LIB_ONLY || state.tab === 'library') ? 'wide' : '';
  if (LIB_ONLY || state.tab === 'library') vLibrary(main);
  else if (state.auth.kind !== 'google') vSignIn(main);
  else {
    if (state.busy) main.appendChild(el('div', {class:'msg warn', id:'busyMsg', role:'status'}, state.busy));
    if (state.msg) main.appendChild(el('div', {class:'msg ' + state.msg.kind, role:'alert'}, state.msg.text));
    vHealthView(main);
    ({reports:vReports, recs:vRecs, balance:vBalance, ranked:vRanked, leagues:vLeagues, health:vHealth})[state.tab](main);
  }
  if (LIB_ONLY) document.getElementById('foot').textContent = 'Pixel Pigskin LIBRARY (working copy) v' + ADMIN_VERSION + '. Nothing is sent or saved except the files you save.';
  else document.getElementById('foot').textContent = 'Pixel Pigskin ADMIN v' + ADMIN_VERSION + '. Looks, downloads, and clears only what you confirm. Reads by this page: ' + state.reads + '.';
}
render();
restoreSignIn();
