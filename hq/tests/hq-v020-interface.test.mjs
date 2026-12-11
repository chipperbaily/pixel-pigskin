// HQ 0.20, the new interface: bright top bar, LEAGUES cards, PLAYBOOK and REPORTS as sections (REPORTS with its own Google sign-in), no commissioner pages. Sandbox only. Run: node tests/hq-v020-interface.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, html, openPage, newWorld, loadCloud, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';

const C = loadCloud({}, { newLayout: true });
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'seed')));
const T0 = Date.UTC(2026, 11, 1, 21, 5, 12);
const LONG = ('PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: very long one\nVERSION: V2.82\n' + 'X'.repeat(20000)).slice(0, 19987) + '\nERRORS: NONE';
const T1 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: the swipe is too fast\nVERSION: V2.82\nERRORS: NONE';
const T2 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: lag on LOOK\nVERSION: V2.80\nERROR 1: ResizeObserver loop completed\nERROR 2: second one';
const T3 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: <img src=x onerror="window.__pwned=1"> <script>window.__pwned=1</script>\nVERSION: V2.79\nERRORS: NONE';

// the fake Firestore + a second, SEPARATE sign-in for the app named 'hq-reports', a reports read the rules may refuse, orderBy/limit, a spy on every write call
function world() {
  const w = newWorld(); w.store.rules = 'hq07'; w.store.reportsRead = true; w.spy = { writes: 0, reads: [] }; w.rUser = null; w.rAuth = { currentUser: null, authStateReady: async () => {} }; w.rCbs = [];
  const mk = w.browser;
  w.browser = (opts) => {
    const sdk = mk(opts), X = sdk.X, F = sdk.F, q0 = X.query, g0 = X.getDocs, gd0 = X.getDoc, gA0 = F.getAuth, sp0 = F.signInWithPopup, so0 = F.signOut, oa0 = F.onAuthStateChanged;
    const isR = (o) => o === w.rAuth;
    F.getAuth = (app) => (app && app.name === 'hq-reports' ? w.rAuth : gA0(app));
    F.signInWithPopup = async (auth, p) => { if (!isR(auth)) return sp0(auth, p); if (!w.rUser) throw Object.assign(new Error('x'), { code: 'auth/popup-closed-by-user' }); w.rAuth.currentUser = { uid: w.rUser.uid, email: w.rUser.email, displayName: w.rUser.displayName, isAnonymous: false, providerData: [{ providerId: 'google.com' }] }; w.rCbs.forEach((c) => c(w.rAuth.currentUser)); return { user: w.rAuth.currentUser }; };
    F.signOut = async (auth) => { if (!isR(auth)) return so0(auth); w.rAuth.currentUser = null; w.rCbs.forEach((c) => c(null)); };
    F.onAuthStateChanged = (auth, cb) => { if (!isR(auth)) return oa0(auth, cb); w.rCbs.push(cb); Promise.resolve().then(() => cb(w.rAuth.currentUser)); return () => {}; };
    for (const k of ['setDoc', 'updateDoc', 'deleteDoc', 'addDoc', 'writeBatch', 'runTransaction']) { const f = X[k]; X[k] = (...a) => { w.spy.writes++; return f ? f.apply(X, a) : undefined; }; }
    X.orderBy = (field, dir) => ({ __order: true, field, dir: dir || 'asc' });
    X.limit = (n) => ({ __limit: true, n });
    X.query = (col, ...cs) => Object.assign(q0(col, ...cs.filter((c) => !c.__order && !c.__limit)), { orders: cs.filter((c) => c.__order), lim: (cs.find((c) => c.__limit) || {}).n, app: col.app });
    X.collection = (db, path) => ({ path, collection: true, app: db.app });
    X.getDocs = async (col) => {
      const m = /^users\/([^/]+)\/reports$/.exec(col.path);
      if (!m) return g0(col);
      w.spy.reads.push(col.path + ' via ' + (col.app && col.app.name));
      const u = col.app && col.app.name === 'hq-reports' ? w.rAuth.currentUser : sdk.currentUser();
      if (!w.store.reportsRead || !u || u.isAnonymous || u.uid !== m[1]) throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
      let docs = [...w.store.docs].filter(([p]) => p.startsWith(col.path + '/')).map(([p, d]) => ({ id: p.split('/').pop(), data: () => JSON.parse(JSON.stringify(d.data)) }));
      for (const o of (col.orders || []).slice().reverse()) docs.sort((a, b) => (a.data()[o.field] - b.data()[o.field]) * (o.dir === 'desc' ? -1 : 1));
      if (col.lim) docs = docs.slice(0, col.lim);
      return { docs, size: docs.length };
    };
    X.getDoc = async (ref) => {                                               // the account playbook: only its owner reads it
      const m = /^users\/([^/]+)\/playbook\/book$/.exec(ref.path);
      if (!m) return gd0(ref);
      const u = sdk.currentUser(); if (!u || u.isAnonymous || u.uid !== m[1]) throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
      const d = w.store.docs.get(ref.path); return { id: 'book', exists: () => d !== undefined, data: () => (d ? JSON.parse(JSON.stringify(d.data)) : undefined) };
    };
    return sdk;
  };
  return w;
}
const put = (w, uid, id, d) => w.store.docs.set('users/' + uid + '/reports/' + id, { data: d, ver: 1 });
const dump = (w) => JSON.stringify([...w.store.docs]);
const page = (w, opts) => openPage(w.browser(opts || {}));
const mainButtons = (p) => p.$$('#main button').map((b) => b.textContent.trim());
const sections = (p) => p.$$('#menu .secb').map((b) => b.textContent.trim());

const w = world();
const b0 = w.browser({ google: GOOGLE_A }); await b0.F.signInWithPopup(); const ad = mkAd(b0);
const plan = C.planCreate('SUNDAY LEAGUE', b0.currentUser().uid, null); await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, b0.currentUser().uid, 'CHIPPER');
const plan2 = C.planCreate('FRIENDS CUP', b0.currentUser().uid, null); await C.createLeague(ad, plan2);
const A = GOOGLE_A.uid, B = GOOGLE_B.uid;
put(w, B, 'r2', { txt: T2, t: T0 - 5 * 3600e3, v: '2.80', by: 'ph-b' });
put(w, B, 'r0', { txt: LONG, t: T0, v: '2.82', by: 'ph-a' });
put(w, B, 'r1', { txt: T1, t: T0 - 3600e3, v: '2.82', by: 'ph-a' });
put(w, B, 'r3', { txt: T3, t: T0 - 86400e3, v: '2.79', by: 'ph-b' });
put(w, A, 'a1', { txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: from the leagues account', t: T0 + 5, v: '2.82', by: 'zz' });
const slim = (name, ts) => ({ name, p: ts.map((t, i) => ({ x: [-1, -1, -1, -5, -1][i], y: [5, 35, 28, 15.5, 11][i], t, d: 8, f: 0 })) });
w.store.docs.set('users/' + A + '/playbook/book', { data: { plays: [slim('MY SLANTS', ['slant', 'slant', 'slant', 'flat', 'hitch']), slim('MY GOS', ['go', 'go', 'go', 'flat', 'go'])], libv: 5, t: T0, by: 'ph-a', n: 2 }, ver: 1 });
const before = dump(w); w.spy.writes = 0;

console.log('\n== the look: bright, a top bar, three sections');
const p = page(w, { google: GOOGLE_A });
{
  check('the palette is bright (light page, white panels, dark text)', /--bg:#eef3fb/.test(html) && /--panel:#ffffff/.test(html) && !/--bg:#0e1424/.test(html));
  check('the footer says HQ v0.35', /^Pixel Pigskin HQ v0\.35$/.test(p.footer()), p.footer());
  check('three sections in a top bar: LEAGUES, MY TEAMS, PLAYBOOK', sections(p).join() === 'LEAGUES,MY TEAMS,PLAYBOOK' && !!p.$('#menu .topbar') && !p.$('#menu .mbtns'), sections(p).join());
  check('signed out: a big SIGN IN WITH GOOGLE card, no tables, no slider', !!p.$('#btnGoogle') && !p.$('#main table') && !p.$('#main .wrap'));
}

console.log('\n== LEAGUES: cards, one tap opens a league');
await p.click('#btnGoogle');
{
  const cards = p.$$('#lgGrid .lgcard');
  check('after signing in: one big card per league, no table', cards.length === 2 && !p.$('#main table') && /SUNDAY LEAGUE/.test(p.text()) && /FRIENDS CUP/.test(p.text()), cards.length + ' ' + p.text().slice(0, 200));
  check('a card shows the name and IN YOUR ACCOUNT, nothing about roles, codes or slots', cards.every((c) => /IN YOUR ACCOUNT/.test(c.textContent)) && !/COMMISSIONER|WATCHING|ROLE|CODE|SLOT/i.test(p.$('#lgGrid').textContent), p.$('#lgGrid').textContent);
  check('the buttons on the page: the cards, and nothing like REMOVE, FINISH or CREATE', !mainButtons(p).some((t) => /REMOVE|FINISH|CREATE|SIGN OUT/.test(t)), mainButtons(p).join('|'));
  check('the top bar says who is signed in, with SIGN OUT', /chipper@example\.com/.test(p.$('#whoBox').textContent) && !!p.$('#btnSignOutMenu'));
  await p.click('#lgGrid [data-lg="' + plan.lg + '"]');
  check('ONE tap opens the league on its standings', p.state().view === 'standings' && /STANDINGS/.test(p.$('#main h1').textContent));
  const tabs = p.$$('#menu .subnav .tab').map((b) => b.textContent.trim());
  check('a row of league tabs appears: ALL LEAGUES, STANDINGS, SCHEDULE, TEAMS, PLAYERS, STATS, LEAGUE, CHAMPIONS', tabs.join() === 'ALL LEAGUES,STANDINGS,SCHEDULE,TEAMS,PLAYERS,STATS,LEAGUE,CHAMPIONS', tabs.join());
  check('the league name is shown in the tab row', /SUNDAY LEAGUE/.test(p.$('#menu .subnav .lgn').textContent));
  check('no commissioner pages: no CODE AND SLOTS, THE WEEK, AUDIT, ABOUT in the menu or on the league page', !/CODE AND SLOTS|THE WEEK|AUDIT|ABOUT THIS LEAGUE|CODE AND ADMIN|JOINING|COMMISSIONER/i.test(p.menuText() + p.text()), (p.menuText() + p.text()).match(/CODE AND SLOTS|THE WEEK|AUDIT|ABOUT THIS LEAGUE|JOINING|COMMISSIONER/i));
  for (const v of ['team', 'schedule', 'player', 'stats', 'league', 'champs', 'standings']) { await p.click('#menu [data-view="' + v + '"]'); if (!(p.state().view === v)) check('page ' + v + ' opens', false); }
  check('every league page opens without an error, none shows commissioner words', p.errors.length === 0 && !/CODE AND SLOTS|THE WEEK|AUDIT|COMMISSIONER|REASSIGN|VOID|JOINING/i.test(p.text()), p.errors.join(' | ').slice(0, 200));
  await p.click('#menu [data-view="open"]');
  check('ALL LEAGUES goes back to the cards', !!p.$('#lgGrid') && !p.$('#menu .subnav'));
}

console.log('\n== PLAYBOOK is its own section');
{
  await p.click('#menu [data-sec="playbook"]', false); await sleep(30);
  const src = p.$$('#pbSrc [data-src]').map((b) => b.getAttribute('data-src'));
  check('it opens with no league needed, and the first choice is MY PLAYBOOK from the account (2 plays)', p.state().view === 'playbook' && src[0] === 'acct' && /MY PLAYBOOK \(2\)/.test(p.$('#pbSrc').textContent) && p.$$('#pbGrid .pbcard').length === 2, src.join() + ' ' + p.$$('#pbGrid .pbcard').length);
  check('the diagrams are drawn', p.$$('#pbGrid svg').length === 2);
  await p.click('#pbSrc [data-src="lib"]', false);
  check('the standard library is still there (35 or more plays)', p.$$('#pbGrid .pbcard').length >= 35, p.$$('#pbGrid .pbcard').length);
  check('the defense side is still there', !!p.$('#pbSide [data-side="DEF"]'));
  check('the top bar shows the leagues account on this section', /chipper@example\.com/.test(p.$('#whoBox').textContent));
}

console.log('\n== HQ 0.24: REPORTS moved to pigskin-admin.html, HQ has ONE sign-in');
{
  check('no REPORTS section, no reports sign-in, no reports code in HQ any more', !p.$('#menu [data-sec="reports"]') && !p.$('#btnRepGoogle') && !/HQ REPORTS BEGIN|hq-reports|loadReports|vReports/.test(html));
  check('the top bar has the one account with its one SIGN OUT', /chipper@example\.com/.test(p.$('#whoBox').textContent) && p.$$('#menu .lnkb').length === 1);
  check('only one Firebase app is made: hq', w.store.apps.length >= 1 && w.store.apps.every((n) => n === 'hq' || n === 'seed'), w.store.apps.join());
  check('no read of any reports collection', !w.spy.reads.some((r) => /reports/.test(r)), w.spy.reads.join());
}

console.log('\n== look only: nothing is written');
{
    const commis = /\b(takeSlot|releaseSlot|advanceWeek|voidResult|pickResult|setClosed|createLeague|planCreate)\(/;
  const ui = html.slice(html.indexOf('<script id="hq-main">')); const uiNoLib = ui.slice(ui.indexOf('/* HQ 0.20: the commissioner pages'));
  check('no page code calls a commissioner tool any more (the library functions stay unused)', !commis.test(uiNoLib), (uiNoLib.match(commis) || [''])[0]);
  check('0 write calls through the SDK, the stored documents unchanged', w.spy.writes === 0 && dump(w) === before, w.spy.writes);
  check('no page error, no stray network call', p.errors.length === 0 && p.log.net.length === 0, p.errors.join(' | ') + JSON.stringify(p.log.net));
}
process.exit(summary('HQ 0.20 interface') ? 0 : 1);
