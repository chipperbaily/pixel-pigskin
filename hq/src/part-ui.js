/* =====================================================================
   5. LINKED LEAGUES: sign-in, the list of my leagues, the screens
   Firebase is loaded ONLY inside loadSdk(), which only a button press can reach.
   ===================================================================== */
var CLOUD_CONFIG = {apiKey:"AIzaSyAp3vPyxdsRs7LRcc_iPQRQVNDXJ9W6GUI",authDomain:"pixel-pigskin.firebaseapp.com",projectId:"pixel-pigskin",storageBucket:"pixel-pigskin.firebasestorage.app",messagingSenderId:"1094292197633",appId:"1:1094292197633:web:bb836df9bd720f33140b00"};
var SDK_BASE = 'https://www.gstatic.com/firebasejs/';
var APP_NAME = 'hq';             /* the NAMED app: the game's own anonymous sign-in (the default app) is never touched */
var LIST_KEY = 'pphq.leagues.v1';
var FB = {sdk:null, loading:null, ad:null, authWatch:false};

function sdkImport(url){ return (typeof window.__hqImport === 'function') ? window.__hqImport(url) : import(url); }
/* one named Firebase app = one sign-in ('hq': LEAGUES and PLAYBOOK) */
async function buildSdk(name){
  var base = SDK_BASE + CLOUD_SDK_VERSION + '/';
  var mods = await Promise.all([sdkImport(base + 'firebase-app.js'), sdkImport(base + 'firebase-auth.js'), sdkImport(base + 'firebase-firestore.js')]);
  var A = mods[0], F = mods[1], X = mods[2];
  var app = A.initializeApp(CLOUD_CONFIG, name), auth = F.getAuth(app), db = X.getFirestore(app);
  try { X.setLogLevel('silent'); } catch (e){}
  try {   /* local testing only: ?cloudemu=<firestore port>:<auth port>, honoured on localhost and nowhere else */
    var q = location.hostname === 'localhost' ? new URLSearchParams(location.search).get('cloudemu') : null;
    if (q){ var p = q.split(':'); F.connectAuthEmulator(auth, 'http://127.0.0.1:' + (+p[1] || 9099), {disableWarnings:true}); X.connectFirestoreEmulator(db, '127.0.0.1', +p[0] || 8080); }
  } catch (e){}
  return {A:A, F:F, X:X, app:app, auth:auth, db:db};
}
function loadSdk(){
  if (FB.sdk) return Promise.resolve(FB.sdk);
  if (!FB.loading) FB.loading = (async function(){
    var sdk = await buildSdk(APP_NAME);
    FB.sdk = sdk; FB.ad = makeSdkAdapter(sdk.X, sdk.db);
    return sdk;
  })().catch(function(e){ FB.loading = null; throw e; });
  return FB.loading;
}
function authFromUser(u){
  if (!u) return {kind:'none'};
  var g = !u.isAnonymous && (u.providerData || []).some(function(p){ return p && p.providerId === 'google.com'; });
  return {kind:u.isAnonymous ? 'anon' : (g ? 'google' : 'other'), uid:u.uid, email:u.email || null, name:u.displayName || null};
}
function setAuth(u){
  state.auth = authFromUser(u);
  if (state.cl && state.cl.meta){ state.cl.role = roleOf(state.cl.meta); }
}
function watchAuth(sdk){
  if (FB.authWatch) return; FB.authWatch = true;
  sdk.F.onAuthStateChanged(sdk.auth, function(u){
    var a = authFromUser(u);
    if (a.kind === 'none' && state.auth.kind !== 'none'){ keepSignedIn(false); leaveLinked(); state.auth = a; state.pbAcct = pbFresh(); state.view = 'open'; render(); }
  });
}
async function signInGoogle(){
  var sdk = await loadSdk();
  if (sdk.auth.authStateReady) await sdk.auth.authStateReady();
  var u = sdk.auth.currentUser;
  if (!u || authFromUser(u).kind !== 'google'){
    var provider = new sdk.F.GoogleAuthProvider(); provider.setCustomParameters({prompt:'select_account'});
    u = (await sdk.F.signInWithPopup(sdk.auth, provider)).user;
  }
  setAuth(u); keepSignedIn(true); watchAuth(sdk); state.list = listRead();
  state.mt = {status:'idle', rows:[], note:null, uid:null};
  await loadMine();
}
/* STAY SIGNED IN (Google). Firebase already keeps the login in this browser, but HQ loads no cloud code until a button press, so it never asked for it
   back and opened signed out every visit. One small mark (this key) says "this browser signed in with Google here": on the next visit HQ quietly gets the saved
   login back, with no pop-up. Never signed in, or signed out on purpose: no mark, nothing loads until a button press, as before. */
var KEEP_KEY = 'pp-hq-keep';
function keepSignedIn(on){ try { if (on) localStorage.setItem(KEEP_KEY, '1'); else localStorage.removeItem(KEEP_KEY); } catch (e){} }
async function restoreSignIn(){
  var mark = null; try { mark = localStorage.getItem(KEEP_KEY); } catch (e){}
  if (mark !== '1' || state.busy) return;
  state.busy = 'Restoring your sign-in...'; render();
  try {
    var sdk = await loadSdk();
    if (sdk.auth.authStateReady) await sdk.auth.authStateReady();
    var u = sdk.auth.currentUser;
    if (u && authFromUser(u).kind === 'google') await signInGoogle(); else keepSignedIn(false);
  } catch (e){ /* offline or blocked: stay as opened, keep the mark so the next visit tries again */ }
  state.busy = null; render();
}
/* HQ 0.6: the commissioner's own leagues from the cloud (query leagueCodes where commish == uid). Never throws: with the OLD rules the query is
   refused and HQ works as 0.5 (status 'refused'). status: none | ok | refused | net. 'ok' also tells HQ that the new rules are published. */
async function loadMine(){
  var uid = state.auth.uid;
  state.mine = {status:'none', rows:[]};
  if (state.auth.kind !== 'google' || !FB.ad) return;
  try { state.mine = {status:'ok', rows:await myCloudLeagues(FB.ad, uid)}; }
  catch (e){ state.mine = {status:(classify(e) === 'net' ? 'net' : 'refused'), rows:[]}; }
}
function mineRows(){ return mergeMine(state.list, state.mine.rows); }
async function signInAnon(){
  var sdk = await loadSdk();
  if (sdk.auth.authStateReady) await sdk.auth.authStateReady();
  if (!sdk.auth.currentUser) await sdk.F.signInAnonymously(sdk.auth);
  setAuth(sdk.auth.currentUser); watchAuth(sdk); state.list = listRead();
}
function authErrText(e){
  var c = String(e && e.code || '');
  if (c === 'auth/popup-blocked') return 'The browser blocked the sign-in window. Allow pop-ups for this page and press the button again.';
  if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return 'The sign-in window was closed before it finished. Press the button to try again.';
  if (c === 'auth/unauthorized-domain') return 'Firebase does not accept sign-in from this web address yet. The owner must add this site\'s domain under Authentication, Settings, Authorized domains.';
  if (c === 'auth/operation-not-allowed') return 'Google sign-in is not switched on in the Firebase console yet (Authentication, Sign-in method, Google).';
  if (c === 'auth/network-request-failed') return 'The connection failed. Check the internet connection and try again.';
  return null;
}
function errText(e){ return authErrText(e) || (e && e.cloud ? e.message : cloudMsg(e)); }
function roleOf(meta){ return (state.auth.kind === 'google' && meta && meta.commish === state.auth.uid) ? 'commissioner' : 'spectator'; }

/* ---------- the short list of leagues this browser opened (localStorage; written only after a sign-in) ---------- */
function listEntryOK(x){ return x && typeof x === 'object' && typeof x.lg === 'string' && /^[A-Za-z0-9]{20}$/.test(x.lg) && typeof x.nm === 'string' && (x.role === 'commissioner' || x.role === 'spectator'); }
function listRead(){
  try { var a = JSON.parse(localStorage.getItem(LIST_KEY) || '[]'); return Array.isArray(a) ? a.filter(listEntryOK).slice(0, 30) : []; } catch (e){ return []; }
}
function listWrite(a){ a = a.slice(0, 30); try { localStorage.setItem(LIST_KEY, JSON.stringify(a)); } catch (e){} state.list = a; }
function listTouch(e){
  var a = listRead().filter(function(x){ return x.lg !== e.lg; });
  var o = {lg:e.lg, nm:e.nm, code:e.code || null, role:e.role, t:ENV.now()}; if (e.pending) o.pending = true;
  a.unshift(o); listWrite(a);
}
function listRemove(lg){ listWrite(listRead().filter(function(x){ return x.lg !== lg; })); }
function listClear(){ try { localStorage.removeItem(LIST_KEY); } catch (e){} state.list = []; state.mine = {status:'none', rows:[]}; }

/* ---------- opening a linked league ---------- */
function leaveLinked(){
  var cl = state.cl; state.cl = null; state.wk = null; state.wkReport = null; state.offReport = null; state.slotEdit = null;
  if (cl && cl.unsub){ try { cl.unsub(); } catch (e){} cl.unsub = null; }
  if (state.m && state.m.linked) state.m = null;
}
/* the meta document is listened to (one read per change); everything else is read when the meta changes */
async function openLeague(lg, code){
  var ad = FB.ad;
  leaveLinked();
  var cl = {lg:lg, code:code || null, meta:null, slots:{}, cache:{weeks:{}, hist:{}}, unsub:null, live:false, role:'spectator', L:null, teamDocs:null, busy:false, again:null, err:null, loadedAt:0, reads:0};
  state.cl = cl;
  var first = true, snap;
  try {
    snap = await new Promise(function(resolve, reject){
      cl.unsub = ad.onSnapshot(PATH.meta(lg), function(s){ if (first){ first = false; resolve(s); } else onMeta(cl, s); },
        function(e){ if (first){ first = false; reject(e); } else { cl.live = false; cl.err = 'The live connection stopped: ' + cloudMsg(e); if (state.cl === cl) render(); } });
    });
    if (!snap.exists) throw CloudError('missing', 'This league does not exist in the cloud (or it was removed).');
    cl.live = true;
    await applyMeta(cl, snap.data);
  } catch (e){ if (state.cl === cl) leaveLinked(); else if (cl.unsub){ try { cl.unsub(); } catch (e2){} } throw e; }
  listTouch({lg:lg, nm:cl.meta.nm, code:cl.code, role:cl.role});
  return cl;
}
function myTeamIx(slots){
  var uid = state.auth && state.auth.uid; if (!uid) return -1;
  var ks = Object.keys(slots || {}); for (var i = 0; i < ks.length; i++) if (slots[ks[i]] && slots[ks[i]].uid === uid) return Number(ks[i]);
  return -1;
}
/* HQ 0.9: every league opens on the STANDINGS (click a team to see it; your own team is marked). The code and the slots live under CODE AND SLOTS. */
function openedView(){
  state.selTeam = null; state.selPlayer = null; go('standings');
}
async function applyMeta(cl, meta){
  var parts = await readParts(FB.ad, cl.lg, meta, cl.cache);
  var L = buildLeague(meta, parts.teamDocs, parts.weeks, parts.hist);
  cl.meta = meta; cl.slots = parts.slots; cl.teamDocs = parts.teamDocs; cl.L = L; cl.loadedAt = ENV.now(); cl.err = null;
  cl.role = roleOf(meta);
  var m = buildStd(L, {from:'a linked league', warn:null, save:null}); m.linked = true;
  m.teams.forEach(function(t, i){ if (parts.slots[String(i)]) t.x = humanExtras(parts.teamDocs[i]); });      /* 0.13: his playbook, YOUR PLAYERS, options */
  var mi = myTeamIx(parts.slots);                        /* HQ 0.8: the team this account owns (a league made on the phone has the commissioner's own slot) */
  if (mi >= 0){ m.meIdx = mi; m.teams[mi].mine = true; m.myTeamName = m.teams[mi].name; }
  if (state.cl === cl){ var keepTeam = state.selTeam; state.m = m; state.selTeam = (keepTeam != null && m.teams[keepTeam]) ? keepTeam : null; if (state.selTeam == null) state.selPlayer = null; }
}
function onMeta(cl, snap){
  if (state.cl !== cl) return;
  if (!snap.exists){ cl.live = false; cl.err = 'This league was removed from the cloud.'; render(); return; }
  var a = cl.meta, b = snap.data;
  if (a && a.updatedAt === b.updatedAt && a.wk === b.wk && a.season === b.season && a.ph === b.ph && a.hold === b.hold) return;
  refreshLeague(cl, b);
}
async function refreshLeague(cl, meta){
  if (cl.busy){ cl.again = meta || true; return; }
  cl.busy = true;
  try {
    var mm = meta && meta !== true ? meta : (await FB.ad.get(PATH.meta(cl.lg))).data;
    if (!mm) throw CloudError('missing', 'This league was removed from the cloud.');
    await applyMeta(cl, mm);
  } catch (e){ cl.err = 'Could not refresh: ' + errText(e); }
  cl.busy = false;
  var again = cl.again; cl.again = null;
  if (again && again !== true && cl.meta && cl.meta.updatedAt === again.updatedAt && cl.meta.wk === again.wk) again = null;     /* already read: do not pay for it twice */
  if (again && state.cl === cl) return refreshLeague(cl, again === true ? null : again);
  if (state.cl === cl) render();
}
async function openByCode(codeText){
  var rec = await readCode(FB.ad, codeText);
  if (!rec) throw CloudError('missing', 'No league with that code. Check the code and try again.');
  var cl = await openLeague(rec.lg, rec.code);
  state.selTeam = null; state.selPlayer = null; state.msg = null;
  openedView();
  return cl;
}
async function openListed(e){
  if (state.auth.kind === 'none'){ if (e.role === 'commissioner') await signInGoogle(); else await signInAnon(); }
  await openLeague(e.lg, e.code);
  state.selTeam = null; state.selPlayer = null;
  openedView();
}
async function signOutNow(){
  keepSignedIn(false); leaveLinked(); listClear();
  if (FB.sdk){ try { await FB.sdk.F.signOut(FB.sdk.auth); } catch (e){} }
  state.auth = {kind:'none'}; state.pbAcct = pbFresh(); state.mt = {status:'idle', rows:[], note:null, uid:null}; state.create = null; state.view = 'open'; state.m = (state.m && state.m.linked) ? null : state.m;
  setMsg('ok', 'Signed out. The list of leagues kept in this browser was cleared.');
  render();
}
async function runBusy(text, fn){
  if (state.busy) return;
  state.busy = text; setMsg(null, null); render();
  try { await fn(); } catch (e){ setMsg('err', errText(e)); } finally { state.busy = null; render(); }
}
function fmtDate(t){ try { return new Date(t).toISOString().slice(0, 10); } catch (e){ return '-'; } }

/* ---------- menu and render ---------- */
var LEAGUE_VIEWS = ['standings', 'schedule', 'team', 'player', 'stats', 'fulloff', 'league', 'champs'];
function navOf(v){ return v === 'game' ? 'schedule' : v; }      /* HQ 0.21: a game page belongs to SCHEDULE */
function sectionOf(v){ return v === 'playbook' ? 'playbook' : ((v === 'myteams' || (v === 'teampage' && state.tpFrom === 'myteams')) ? 'myteams' : 'leagues'); }
function viewOK(id){
  if (id === 'open' || id === 'playbook' || id === 'myteams') return true;
  if (id === 'champs') return !!state.cl && !!state.m;
  if (id === 'fulloff') return !!state.m && !!state.m.full;
  if (id === 'game' || id === 'teampage') return !!state.m && !!state.m.std;
  return !!state.m;
}
var VIEWS = [['open', 'ALL LEAGUES'], ['standings', 'STANDINGS'], ['schedule', 'SCHEDULE'], ['team', 'TEAMS'], ['teampage', 'TEAM'], ['player', 'PLAYERS'], ['stats', 'STATS'], ['fulloff', 'POOL AND DRAFT'], ['game', 'GAME'], ['league', 'LEAGUE'], ['champs', 'CHAMPIONS'], ['playbook', 'PLAYBOOK']];
function go(v){ if (LEAGUE_VIEWS.indexOf(v) >= 0 || v === 'open') state.lastLg = v; state.view = v; render(); window.scrollTo(0, 0); }
/* HQ 0.20: a bright bar across the top. Three sections: LEAGUES, MY TEAMS, PLAYBOOK. With a league open, its pages are a second row of tabs. */
var SECTIONS = [['leagues', 'LEAGUES'], ['myteams', 'MY TEAMS'], ['playbook', 'PLAYBOOK']];
function renderMenu(){
  var nav = document.getElementById('menu'); nav.textContent = '';
  var sec = sectionOf(state.view), top = el('div', {class:'topbar'}), secs = el('div', {class:'secs', role:'group', 'aria-label':'Sections'});
  SECTIONS.forEach(function(x){
    secs.appendChild(el('button', {type:'button', class:'secb' + (sec === x[0] ? ' on' : ''), 'data-sec':x[0], 'aria-current':sec === x[0] ? 'page' : null, onclick:function(){
      if (x[0] === 'leagues') go(sec === 'leagues' || !state.m ? 'open' : (viewOK(state.lastLg) ? state.lastLg : 'standings'));      /* from another section: back where you were */
      else go(x[0]); }}, x[1]));
  });
  var a = state.auth, acct = el('div', {class:'acct', id:'whoBox'});
  if (a.kind !== 'none'){
    var who = a.kind === 'google' ? (a.email || a.name || 'Google account') : (a.kind === 'anon' ? 'watching' : 'signed in');
    add(acct, [el('span', null, el('b', null, who)),
      el('button', {type:'button', class:'lnkb', id:'btnSignOutMenu', onclick:function(){ signOutNow(); }}, 'SIGN OUT')]);
  }
  add(top, [el('div', {class:'brand'}, 'PIXEL PIGSKIN HQ'), secs, acct]);
  nav.appendChild(top);
  if (sec === 'leagues' && state.m && state.view !== 'open' && state.view !== 'teampage'){
    var sub = el('div', {class:'subnav', role:'group', 'aria-label':'League pages'});
    sub.appendChild(el('button', {type:'button', class:'tab back', 'data-view':'open', onclick:function(){ go('open'); }}, 'ALL LEAGUES'));
    sub.appendChild(el('span', {class:'lgn'}, state.m.name));
    var label = {}; VIEWS.forEach(function(v){ label[v[0]] = v[1]; });
    LEAGUE_VIEWS.forEach(function(id){
      if (!viewOK(id)) return;
      sub.appendChild(el('button', {type:'button', class:'tab' + (navOf(state.view) === id ? ' on' : ''), 'data-view':id, 'aria-current':navOf(state.view) === id ? 'page' : null, onclick:function(){ go(id); }}, label[id]));
    });
    nav.appendChild(sub);
    try { var cur = sub.querySelector('button.on'); if (cur && sub.scrollWidth > sub.clientWidth) sub.scrollLeft = Math.max(0, cur.offsetLeft - 40); } catch (e){}
  }
}
/* HQ 0.31: no big page title; the page's instruction line moves to the bottom of the page */
function pageTitles(main){
  var home = state.view === 'open';      /* the leagues page keeps a SMALL title and no instruction line */
  [].slice.call(main.children).forEach(function(c){
    if (c.tagName === 'H1') c.className = 'pgsm';      /* every page: a small title */
    else if (home && c.tagName === 'P' && /(^|\s)sub(\s|$)/.test(c.className)) main.removeChild(c);
    else if (c.tagName === 'P' && /(^|\s)sub(\s|$)/.test(c.className)){ c.className += ' pgfoot'; main.appendChild(c); }
  });
}
function render(){
  renderMenu();
  var main = document.getElementById('main'); main.textContent = ''; main.className = state.view === 'teampage' ? 'wide' : '';
  var fn = {open:vOpen, champs:vChamps, league:vLeague, standings:vStandings, team:vTeam, teampage:vTeam, player:vPlayer, schedule:vSchedule, stats:vStats, game:vGame, playbook:vPlaybook, fulloff:vFull, myteams:vMyTeams}[state.view];
  if (!viewOK(state.view)) fn = vOpen;
  fn(main);
  pageTitles(main);
  if (typeof brBxKick === 'function') brBxKick();            /* HQ 0.23: reads the box scores of past seasons (read only) */
  document.getElementById('foot').textContent = 'Pixel Pigskin HQ v' + HQ_VERSION;
}

/* ---------- start screen: panels C and D ---------- */
/* HQ 0.16: the number keyboard first (a new code is 5 digits); the small ABC / 123 button switches to the letter keyboard for an old 6-character code */
function codeBox(){
  return [el('input', {type:'text', id:'codeInput', class:'code-in', maxlength:'9', autocomplete:'off', spellcheck:'false', 'aria-label':'League code (5 digits)', placeholder:'LEAGUE CODE',
    inputmode:state.codeText ? 'text' : 'numeric', value:state.codeInput || '', oninput:function(e){ state.codeInput = e.target.value; }}),
    el('button', {type:'button', class:'btn alt', id:'btnCodeKb', title:state.codeText ? 'Number keyboard' : 'Letter keyboard (older leagues have a code with letters)', onclick:function(){
      var i = document.getElementById('codeInput'); if (i) state.codeInput = i.value; state.codeText = !state.codeText; render();
      var j = document.getElementById('codeInput'); if (j) try { j.focus(); } catch (e){} }}, state.codeText ? '123' : 'ABC')];
}
/* HQ 0.20: the leagues home. One card per league: tap a card, the league opens on its standings. No roles, codes, slots or tools. */
function leaguesHome(main){
  var a = state.auth, busy = !!state.busy, rows = mineRows(), ms = state.mine.status, inAccount = {};
  (state.mine.rows || []).forEach(function(x){ inAccount[x.lg] = true; });
  if (state.busy) main.appendChild(el('div', {class:'msg warn', id:'busyMsg', role:'status'}, state.busy));
  if (a.kind === 'none'){
    main.appendChild(el('div', {class:'hero', id:'panelCloud'}, [el('h2', null, 'SEE YOUR LEAGUES'),
      el('p', null, 'Sign in with the Google account your phone game uses. Your leagues show up here as cards: tap one to open it.'),
      el('button', {type:'button', class:'btn pri bigbtn', id:'btnGoogle', disabled:busy, onclick:function(){ runBusy('Signing in with Google...', async function(){ await signInGoogle(); }); }}, 'SIGN IN WITH GOOGLE')]));
  }
  if (ms === 'refused') main.appendChild(el('p', {class:'note', id:'mineNote'}, 'The list of your account\'s leagues could not be read (the newest rules may not be published yet): only the leagues this browser opened are shown.'));
  else if (ms === 'net') main.appendChild(el('p', {class:'note', id:'mineNote'}, 'The list of your account\'s leagues could not be read (connection). Only the leagues this browser opened are shown. Sign in again to retry.'));
  if (rows.length){
    var grid = el('div', {class:'lgGrid', id:'lgGrid'});
    rows.forEach(function(r){
      var mine = r.cloud || inAccount[r.lg], nm = str(r.nm, 'League');
      grid.appendChild(el('div', {class:'lgwrap'}, [
        el('button', {type:'button', class:'lgcard', 'data-lg':r.lg, disabled:busy, onclick:function(){ runBusy('Opening the league...', async function(){ await openListed(r); }); }}, [
          el('span', {class:'lgball', 'aria-hidden':'true'}, nm.charAt(0).toUpperCase()),
          el('span', {class:'lgtxt'}, [el('span', {class:'lgnm'}, nm), el('span', {class:'lgsub'}, (mine ? 'IN YOUR ACCOUNT' : 'WATCHING') + (r.t ? ' - OPENED ' + fmtDate(r.t) : ''))]),
          el('span', {class:'lgopen', 'aria-hidden':'true'}, 'OPEN')]),
        mine ? null : el('button', {type:'button', class:'lnkb', 'data-rm':r.lg, disabled:busy, onclick:function(){ listRemove(r.lg); render(); }}, 'REMOVE FROM THIS LIST')]));
    });
    main.appendChild(grid);
  } else if (a.kind !== 'none') main.appendChild(el('p', {class:'note', id:'noLeagues'}, 'No leagues in your account yet. Make one in the game on your phone (HOME > NEW LEAGUE > SAVE TO MY ACCOUNT ON).'));
  /* watch a friend's league with its code: read only */
  main.appendChild(el('details', {class:'more', id:'watchBox'}, [el('summary', null, 'OPEN A FRIEND\'S LEAGUE WITH ITS CODE'),
    el('div', {class:'row'}, codeBox().concat([el('button', {type:'button', class:'btn', id:'btnWatch', disabled:busy, onclick:function(){
      var code = normCode(state.codeInput);
      if (!CODE_RULE.test(code)){ setMsg('err', CODE_HINT); render(); return; }
      runBusy('Opening the league...', async function(){ if (state.auth.kind === 'none') await signInAnon(); await openByCode(code); }); }}, 'OPEN')]))]));
}

/* ===== HQ MY TEAMS (HQ 0.25) =====
   A second way in: the teams YOU hold, from every league in your list, in one list; tap one and its page opens (the league opens behind it).
   LOOK ONLY: it reads each league's meta and its slots (and the team document of each of your teams, for its name). It writes nothing.
   A team is yours when its slot holds your sign-in, or holds your Google address. */
function mtFresh(){ return {status:'idle', rows:[], note:null, uid:null}; }
async function loadMyTeams(){
  var mt = state.mt, a = state.auth;
  if (mt.status === 'loading' || a.kind !== 'google' || !FB.ad) return;
  mt.status = 'loading'; mt.uid = a.uid; mt.note = null; mt.rows = [];
  var leagues = mineRows().slice(0, 30), out = [], failed = 0;
  await Promise.all(leagues.map(async function(r){
    try {
      var mg = await FB.ad.get(PATH.meta(r.lg));
      if (!mg.exists || !mg.data) return;
      var meta = mg.data, slots = await FB.ad.list(PATH.slots(r.lg));
      var mine = slots.filter(function(s){ var x = s.data || {}; return x.uid === a.uid || (a.email && typeof x.g === 'string' && x.g === a.email); });
      await Promise.all(mine.map(async function(s){
        var idx = +s.id, nm = 'Team ' + (idx + 1);
        try { var tg = await FB.ad.get(PATH.team(r.lg, idx)); if (tg.exists && tg.data && typeof tg.data.nm === 'string' && tg.data.nm) nm = tg.data.nm; } catch (e){}
        out.push({entry:r, idx:idx, team:nm, lgName:str(meta.nm, 'League'), season:isNum(meta.season) ? meta.season : null, wk:isNum(meta.wk) ? meta.wk : null});
      }));
    } catch (e){ failed++; }
  }));
  if (state.mt !== mt) return;
  out.sort(function(x, y){ return x.lgName < y.lgName ? -1 : (x.lgName > y.lgName ? 1 : x.idx - y.idx); });
  mt.rows = out; mt.status = 'ok'; mt.note = failed ? failed + ' league' + (failed === 1 ? '' : 's') + ' could not be read.' : null;
  if (state.view === 'myteams') render();
}
function vMyTeams(main){
  var a = state.auth, busy = !!state.busy;
  add(main, [el('h1', null, 'MY TEAMS'), el('p', {class:'sub'}, 'The teams you run, from all your leagues, in one list. Tap a team to go straight to its page. Look only.')]);
  if (state.busy) main.appendChild(el('div', {class:'msg warn', id:'busyMsg', role:'status'}, state.busy));
  if (a.kind !== 'google'){
    return add(main, el('div', {class:'hero', id:'mtSignIn'}, [el('h2', null, 'SIGN IN TO SEE YOUR TEAMS'),
      el('p', null, 'Sign in with the Google account your phone game uses. Your teams are listed here, across all your leagues.'),
      el('button', {type:'button', class:'btn pri bigbtn', id:'btnGoogle', disabled:busy, onclick:function(){ runBusy('Signing in with Google...', async function(){ await signInGoogle(); }); }}, 'SIGN IN WITH GOOGLE')]));
  }
  if (state.mt.uid !== a.uid && state.mt.status !== 'loading') state.mt = mtFresh();
  var mt = state.mt;
  if (mt.status === 'idle') loadMyTeams();
  var loading = mt.status === 'loading';
  add(main, el('div', {class:'row'}, el('button', {type:'button', class:'btn', id:'btnMtRefresh', disabled:loading || busy, onclick:function(){ mt.status = 'idle'; loadMine().then(function(){ render(); }); }}, 'REFRESH')));
  if (loading || mt.status === 'idle') return add(main, el('div', {class:'msg warn', id:'mtBusy', role:'status'}, 'Looking for your teams...'));
  if (mt.note) add(main, el('p', {class:'note', id:'mtNote'}, mt.note));
  if (!mt.rows.length) return add(main, el('p', {class:'note', id:'mtEmpty'}, 'No team of yours was found in your leagues. Take a team in a linked league on the phone, then press REFRESH.'));
  var grid = el('div', {class:'lgGrid', id:'mtGrid'});
  mt.rows.forEach(function(r){
    grid.appendChild(el('div', {class:'lgwrap'}, el('button', {type:'button', class:'lgcard', 'data-mt':r.entry.lg + '-' + r.idx, disabled:busy, onclick:function(){
      runBusy('Opening the team...', async function(){ await openListed(r.entry); state.selTeam = r.idx; state.teamTab = 'overview'; state.tpFrom = 'myteams'; go(state.m && state.m.std ? 'teampage' : 'team'); }); }}, [
      el('span', {class:'lgball', 'aria-hidden':'true'}, r.team.charAt(0).toUpperCase()),
      el('span', {class:'lgtxt'}, [el('span', {class:'lgnm'}, r.team), el('span', {class:'lgsub'}, r.lgName + (r.season != null ? ' - SEASON ' + r.season : '') + (r.wk != null ? ' - WEEK ' + (r.wk + 1) : ''))]),
      el('span', {class:'lgopen', 'aria-hidden':'true'}, 'OPEN')])));
  });
  main.appendChild(grid);
}
/* ===== HQ MY TEAMS END ===== */

/* HQ 0.24: the REPORTS section moved to its own page, pigskin-admin.html (reports, balance, leagues and logins, health), so HQ has ONE player login. */

/* HQ 0.20: the commissioner pages (code and slots, the week, audit, offseason, people, about) and every write tool are gone: HQ only looks. */
function teamName(L, i){ return L.teams[i] ? L.teams[i].nm : '#' + i; }
function who(cl, i){ var s = cl.slots[String(i)]; return s ? str(s.nm, 'PLAYER') : null; }

/* ---------- CHAMPIONS AND HISTORY ---------- */
function vChamps(main){
  var cl = state.cl, L = cl.L, c = championsOf(L);
  add(main, [el('h1', null, 'CHAMPIONS AND HISTORY'), el('p', {class:'sub'}, 'From the history documents the commissioner writes at the end of every season.')]);
  if (!c.rows.length){ main.appendChild(el('p', {id:'noHistory'}, 'No season has been finished yet. The first row appears after the first OFFSEASON.')); return; }
  main.appendChild(table([{h:'SEASON', v:function(r){ return String(r.s); }, n:true}, {h:'CHAMPION', v:function(r){ return teamName(L, r.ch); }}, {h:'RUNNER-UP', v:function(r){ return teamName(L, r.ru); }},
    {h:'CHAMPION RECORD', v:function(r){ var x = r.st[r.ch]; return x ? x[0] + '-' + x[1] + '-' + x[2] + '  (' + x[3] + '-' + x[4] + ')' : '-'; }}], c.rows));
  var teams = []; for (var i = 0; i < teamCount(cl.meta); i++) teams.push(i);
  teams.sort(function(a, b){ return (c.titles[b] || 0) - (c.titles[a] || 0) || (c.runner[b] || 0) - (c.runner[a] || 0) || a - b; });
  if (state.m && state.m.std && typeof brPastLeaders === 'function') brPastLeaders(main, state.m);          /* HQ 0.23: the leaders of every season */
  main.appendChild(el('h2', null, 'TITLES'));
  main.appendChild(table([{h:'TEAM', v:function(i){ return [teamName(L, i), who(cl, i) ? tag('PERSON: ' + who(cl, i), 'me') : null]; }}, {h:'TITLES', v:function(i){ return String(c.titles[i] || 0); }, n:true}, {h:'FINALS LOST', v:function(i){ return String(c.runner[i] || 0); }, n:true}], teams));
}

