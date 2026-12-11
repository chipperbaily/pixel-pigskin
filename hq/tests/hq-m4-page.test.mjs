// HQ 0.6, the page: MY LEAGUES from the cloud (merge, CLOUD tag, old rules), CLOSE / OPEN JOINING, the spectator view.
// Run: node tests/hq-m4-page.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';
const C = loadCloud(), P = C.PATH, KEY = 'pphq.leagues.v1';
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
async function otherDevice(w, user, name) { const b = w.browser({ google: user }); await b.F.signInWithPopup(); const ad = mkAd(b); const plan = C.planCreate(name || 'FROM PHONE', b.currentUser().uid); await C.createLeague(ad, plan); return plan; }
const rowsOf = (p) => p.$$('#panelMine tbody tr').map((r) => r.textContent);
const stor = (p) => JSON.parse(p.w.localStorage.getItem(KEY) || '[]');

console.log('\n== A. MY LEAGUES with the NEW rules published');
{
  const w = newWorld(); w.store.rules = 'hq06';
  const ph = await otherDevice(w, GOOGLE_A);
  const p = openPage(w.browser({ google: GOOGLE_A }));
  check('before sign-in: no network, no list, no cloud note', !p.$('#mineNote') && rowsOf(p).length === 0);
  await p.click('#btnGoogle');
  check('after the Google sign-in a league made elsewhere is listed with an IN YOUR ACCOUNT tag, name and COMMISSIONER', rowsOf(p).length === 1 && /FROM PHONE/.test(rowsOf(p)[0]) && /IN YOUR ACCOUNT/.test(rowsOf(p)[0]) && !rowsOf(p)[0].includes(ph.code) && /COMMISSIONER/.test(rowsOf(p)[0]), rowsOf(p).join('|'));
  check('the cloud-only row is NOT written to the local list until it is opened', stor(p).length === 0);
  check('no refused-note is shown; status is ok', !p.$('#mineNote') && p.state().mine.status === 'ok');
  check('the cloud row has OPEN but no REMOVE', !!p.$('#panelMine [data-lg]') && !p.$('#panelMine [data-rm]'));
  await p.click('#panelMine [data-lg]');
  check('OPEN opens it as commissioner and now it is in the local list', p.state().cl && p.state().cl.role === 'commissioner' && stor(p).length === 1 && stor(p)[0].code === ph.code);
  await p.click('[data-view="open"]');
  check('back on the start screen: one row (no duplicate), one row, still tagged IN YOUR ACCOUNT', rowsOf(p).length === 1 && /IN YOUR ACCOUNT/.test(rowsOf(p)[0]) && !!p.$('#panelMine [data-rm]'));
  check('HQ 0.13: no CREATE A LEAGUE button (leagues are made on the phone)', !p.$('#btnCreateGo') && !p.$('[data-view="create"]'));
  await otherDevice(w, GOOGLE_A, 'SECOND PHONE'); await p.click('#btnSignOut'); await p.click('#btnGoogle');
  check('a second league made on the phone shows after the next sign-in: two rows, no duplicates', rowsOf(p).length === 2, rowsOf(p).join('|'));
  await p.click('[data-view="open"]');
  await p.click('#btnSignOut');
  check('SIGN OUT clears the local list and the cloud rows', stor(p).length === 0 && rowsOf(p).length === 0 && p.state().mine.status === 'none' && p.w.localStorage.getItem(KEY) === null);
  await p.click('#btnGoogle');
  check('signing in again brings both back from the cloud (IN YOUR ACCOUNT tags)', rowsOf(p).length === 2 && rowsOf(p).every((r) => /IN YOUR ACCOUNT/.test(r)));
  const other = openPage(w.browser({ google: GOOGLE_B })); await other.click('#btnGoogle');
  check('a different Google user sees none of these leagues', rowsOf(other).length === 0 && !other.$('#mineNote'));
}

console.log('\n== B. MY LEAGUES with the OLD rules: works exactly as 0.5, one plain line, no error screen');
{
  const w = newWorld();                 // store.rules unset = the published rules
  const old = JSON.stringify([{ lg: 'abcdefghijklmnopqrst', nm: 'OLD WAY', code: 'ABCDEF', role: 'commissioner', t: 7 }]);
  const p = openPage(w.browser({ google: GOOGLE_A }), { storage: { [KEY]: old } }); await p.click('#btnGoogle');
  check('the sign-in works, the start screen stays, and there is no red error message', p.state().auth.kind === 'google' && !p.$('.msg.err') && p.state().view === 'open');
  check('one plain note says the cloud list needs the new rules', !!p.$('#mineNote') && /needs the new rules/.test(p.$('#mineNote').textContent) && p.state().mine.status === 'refused');
  check('HQ 0.13: no CREATE A LEAGUE here either', !p.$('#btnCreateGo'));
  await p.click('[data-view="open"]');
  check('the local list is shown as in 0.5 (one row, REMOVE available, no IN YOUR ACCOUNT tag)', rowsOf(p).length === 1 && /OLD WAY/.test(rowsOf(p)[0]) && !/IN YOUR ACCOUNT/.test(rowsOf(p)[0]) && !!p.$('#panelMine [data-rm]'));
  await p.click('#btnSignOut');
  check('sign out clears the list as before', stor(p).length === 0 && rowsOf(p).length === 0);
  // the list is read after a reload without any network
  const keep = JSON.stringify([{ lg: 'abcdefghijklmnopqrst', nm: 'KEPT', code: 'ABCDEF', role: 'commissioner', t: 5 }]);
  const p2 = openPage(w.browser({ google: GOOGLE_A }), { storage: { [KEY]: keep } });
  check('after a reload the stored list shows without network and without a cloud note', rowsOf(p2).length === 1 && /KEPT/.test(rowsOf(p2)[0]) && !p2.$('#mineNote') && p2.log.net.length === 0 && p2.log.imports.length === 0);
}

console.log('\n== C. MY LEAGUES: a connection failure is a note, not an error screen');
{
  const w = newWorld(); w.store.rules = 'hq06';
  const p = openPage(w.browser({ google: GOOGLE_A }));
  const sdk = p; // the fake: make the NEXT list fail with a network error
  const orig = w.browser; // (not used)
  p.w.__hqImport = ((f) => (url) => f(url).then((m) => { if (/firebase-firestore/.test(url)) { const g = m.getDocs; return Object.assign({}, m, { getDocs: async (c) => { if (c.path === 'leagueCodes') throw Object.assign(new Error('offline'), { code: 'unavailable' }); return g(c); } }); } return m; }))(p.w.__hqImport);
  await p.click('#btnGoogle');
  check('network down during the list: sign-in still succeeds and the note says connection', p.state().auth.kind === 'google' && !p.$('.msg.err') && p.state().mine.status === 'net' && /connection/.test(p.$('#mineNote').textContent));
}

console.log('\n== D. CLOSE JOINING / OPEN JOINING (commissioner), new rules published');
{
  const w = newWorld(); w.store.rules = 'hq06';
  await otherDevice(w, GOOGLE_A, 'DOORS');
  const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]'); await p.click('[data-view="cloud"]');
  const cl = () => p.state().cl, lg = cl().lg, md = () => w.store.docs.get('lgs/' + lg).data;
  check('the league screen shows JOINING OPEN next to the code and a CLOSE JOINING button, no "needs the new rules" note', /JOINING OPEN/.test(p.$('#joinState').textContent) && /CLOSE JOINING/.test(p.$('#btnJoining').textContent) && !p.$('#joinNote'));
  const w0 = w.store.writes;
  await p.click('#btnJoining');
  check('CLOSE JOINING: one meta write, opts.closed true, the screen says JOINING CLOSED and OPEN JOINING', w.store.writes - w0 === 1 && md().opts.closed === true && /JOINING CLOSED/.test(p.$('#joinState').textContent) && /OPEN JOINING/.test(p.$('#btnJoining').textContent) && /CLOSED/.test(p.text()));
  await p.click('[data-view="about"]');
  check('the ABOUT text says JOINING IS CLOSED', /JOINING IS CLOSED/.test(p.$('#aboutText').textContent) && !/JOINING IS OPEN/.test(p.$('#aboutText').textContent));
  await p.click('[data-view="cloud"]');
  // a friend cannot take a team now
  const b = w.browser(); await b.F.signInAnonymously(); const fad = mkAd(b); let e = null;
  try { await fad.set(P.slot(lg, 3), { uid: b.currentUser().uid, g: null, nm: 'LATE', since: Date.now() }); } catch (x) { e = x; }
  check('a friend with the code is refused while closed', !!e && !w.store.docs.has(P.slot(lg, 3)));
  await p.click('[data-take="2"]');
  check('TAKE THIS TEAM MYSELF is refused while closed and the page says so plainly (no crash)', !w.store.docs.has(P.slot(lg, 2)) && !!p.$('.msg.err') && /Joining is CLOSED/.test(p.$('.msg.err').textContent) && p.state().cl, (p.$('.msg.err') || {}).textContent);
  await p.click('#btnJoining');
  check('OPEN JOINING: opts.closed false, JOINING OPEN, the friend can now join', md().opts.closed === false && /JOINING OPEN/.test(p.$('#joinState').textContent) && /CLOSE JOINING/.test(p.$('#btnJoining').textContent));
  await fad.set(P.slot(lg, 3), { uid: b.currentUser().uid, g: null, nm: 'LATE', since: Date.now() });
  check('after opening, the friend\'s slot is accepted', w.store.docs.has(P.slot(lg, 3)));
  // stale: another device changed the league in between
  const m = md(); w.store.docs.set('lgs/' + lg, { data: { ...m, updatedAt: m.updatedAt + 10 }, ver: ++w.store.ver });
  await p.click('#btnJoining');
  check('a stale screen: the change is refused with the stale message, nothing is written', /changed since/.test(p.text()) && md().opts.closed === false);
  await p.settle();
  await p.click('#btnJoining');
  check('after the screen refreshed itself the second press works', md().opts.closed === true);
}

console.log('\n== E. a spectator sees the state read only');
{
  const w = newWorld(); w.store.rules = 'hq06';
  await otherDevice(w, GOOGLE_A, 'WATCHED');
  const p = openPage(w.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]'); await p.click('[data-view="cloud"]');
  const code = p.state().cl.code, lg = p.state().cl.lg;
  const pw = openPage(w.browser()); pw.type('#codeInput', code); await pw.click('#btnWatch'); await pw.click('[data-view="cloud"]');
  check('the watcher sees JOINING OPEN and no joining button', /JOINING OPEN/.test(pw.$('#joinState').textContent) && !pw.$('#btnJoining') && !pw.$('#joinPanel'));
  await p.click('#btnJoining');
  await sleep(60); await pw.settle();
  check('the watcher\'s screen updates by itself: JOINING CLOSED, still no button', /JOINING CLOSED/.test(pw.$('#joinState').textContent) && !pw.$('#btnJoining'), pw.$('#joinState').textContent);
  await pw.click('[data-view="about"]');
  check('the watcher\'s ABOUT text says JOINING IS CLOSED', /JOINING IS CLOSED/.test(pw.$('#aboutText').textContent));
}

console.log('\n== F. CLOSE JOINING with the OLD rules: the write works, HQ says it needs the new rules');
{
  const w = newWorld();
  await otherDevice(w, GOOGLE_A, 'OLDDOORS'); const old = JSON.stringify([]);
  const ph0 = [...w.store.docs.keys()].find((k) => /^lgs\/[A-Za-z0-9]{20}$/.test(k)).slice(4), code0 = w.store.docs.get('lgs/' + ph0).data && [...w.store.docs.entries()].find(([k]) => /^leagueCodes\//.test(k))[0].slice(12);
  const p = openPage(w.browser({ google: GOOGLE_A }), { storage: { [KEY]: JSON.stringify([{ lg: ph0, nm: 'OLDDOORS', code: code0, role: 'commissioner', t: Date.now() }]) } }); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]'); await p.click('[data-view="cloud"]');
  const lg = p.state().cl.lg;
  check('the note under the button says "Needs the new rules" and that it changes nothing for joiners', /Needs the new rules/.test(p.$('#joinNote').textContent) && /nothing for joiners/.test(p.$('#joinNote').textContent));
  await p.click('#btnJoining');
  check('the write still works (meta opts.closed true) and the note stays', w.store.docs.get('lgs/' + lg).data.opts.closed === true && /JOINING CLOSED/.test(p.$('#joinState').textContent) && !!p.$('#joinNote'));
  const b = w.browser(); await b.F.signInAnonymously(); const fad = mkAd(b);
  await fad.set(P.slot(lg, 4), { uid: b.currentUser().uid, g: null, nm: 'STILL', since: Date.now() });
  check('and indeed a joiner still gets in with the old rules (why the note is there)', w.store.docs.has(P.slot(lg, 4)));
}
process.exit(summary('HQ 0.6 page') ? 0 : 1);
