// HQ 0.6, the cloud layer: the commissioner's league list, the merge, and close / open joining.
// Run: node tests/hq-m4-cloud.test.mjs   (the fake Firestore carries a JavaScript copy of the hq06 rules when store.rules = 'hq06')
import { check, summary, loadCloud, newWorld, GOOGLE_A, GOOGLE_B } from './lib.mjs';
const C = loadCloud(); const P = C.PATH;
async function asGoogle(world, user = GOOGLE_A) { const b = world.browser({ google: user }); await b.F.signInWithPopup(); const app = b.A.initializeApp({}, 'hq'); return { b, ad: C.makeSdkAdapter(b.X, b.X.getFirestore(app)), uid: b.currentUser().uid }; }
async function asAnon(world) { const b = world.browser(); await b.F.signInAnonymously(); const app = b.A.initializeApp({}, 'hq'); return { b, ad: C.makeSdkAdapter(b.X, b.X.getFirestore(app)), uid: b.currentUser().uid }; }
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const meta = async (ad, lg) => (await ad.get(P.meta(lg))).data;
const slot = (uid, nm) => ({ uid, g: null, nm, since: C.ENV.now() });
async function mk(w, who, name) { const plan = C.planCreate(name, who.uid); await C.createLeague(who.ad, plan); return plan; }

console.log('\n== A. myCloudLeagues: the query, the names, only my own leagues');
{
  const w = newWorld(); w.store.rules = 'hq06';
  const a = await asGoogle(w, GOOGLE_A), b = await asGoogle(w, GOOGLE_B);
  const p1 = await mk(w, a, 'ALPHA'), p2 = await mk(w, a, 'BRAVO'), p3 = await mk(w, b, 'OTHERS');
  const rows = await C.myCloudLeagues(a.ad, a.uid);
  check('a commissioner lists exactly his own two leagues', rows.length === 2 && rows.map((r) => r.lg).sort().join() === [p1.lg, p2.lg].sort().join(), JSON.stringify(rows));
  check('each row has the code and the league name from its meta', rows.every((r) => r.code === (r.lg === p1.lg ? p1.code : p2.code) && r.nm === (r.lg === p1.lg ? 'ALPHA' : 'BRAVO')));
  const rb = await C.myCloudLeagues(b.ad, b.uid);
  check('the other commissioner sees only his own league', rb.length === 1 && rb[0].lg === p3.lg && rb[0].nm === 'OTHERS');
  let e = null; try { await C.myCloudLeagues(a.ad, b.uid); } catch (x) { e = x; }
  check('a query for somebody else\'s uid is refused by the rules', !!e && C.classify(e) === 'denied');
  e = null; try { await a.ad.list('leagueCodes'); } catch (x) { e = x; }
  check('a list WITHOUT the commish filter is refused', !!e && C.classify(e) === 'denied');
  const an = await asAnon(w); e = null; try { await C.myCloudLeagues(an.ad, an.uid); } catch (x) { e = x; }
  check('an anonymous (non-Google) user cannot list', !!e && C.classify(e) === 'denied');
  e = null; try { await C.myCloudLeagues(a.ad, ''); } catch (x) { e = x; }
  check('no uid: refused before any read', !!e);
  w.store.docs.delete(P.meta(p2.lg));
  const r2 = await C.myCloudLeagues(a.ad, a.uid);
  check('a league whose meta cannot be read still appears (name null); the merge then uses the code', r2.length === 2 && r2.find((r) => r.lg === p2.lg).nm === null);
}

console.log('\n== B. the OLD rules refuse the list (HQ must be able to tell)');
{
  const w = newWorld(); const a = await asGoogle(w); await mk(w, a, 'OLDRULES');
  let e = null; try { await C.myCloudLeagues(a.ad, a.uid); } catch (x) { e = x; }
  check('with the published rules the filtered list is refused (denied)', !!e && C.classify(e) === 'denied');
}

console.log('\n== C. mergeMine: cloud only, local only, both, duplicates');
{
  const L = (lg, code, nm, extra = {}) => ({ lg, nm, code, role: 'commissioner', t: 5, ...extra });
  const A = 'aaaaaaaaaaaaaaaaaaaa', B = 'bbbbbbbbbbbbbbbbbbbb', Cc = 'cccccccccccccccccccc';
  let m = C.mergeMine([L(A, 'AAAAAA', 'ONE')], [{ lg: B, code: 'BBBBBB', nm: 'TWO' }]);
  check('local only + cloud only: both shown, the cloud one tagged cloud', m.length === 2 && !m[0].cloud && m[1].cloud === true && m[1].nm === 'TWO' && m[1].role === 'commissioner' && m[1].t === null);
  m = C.mergeMine([L(A, 'AAAAAA', 'ONE')], [{ lg: A, code: 'AAAAAA', nm: 'ONE' }]);
  check('in both: one row, the local one, no CLOUD tag', m.length === 1 && !m[0].cloud);
  m = C.mergeMine([L(A, null, 'PENDING', { pending: true })], [{ lg: A, code: 'AAAAAA', nm: 'PENDING' }]);
  check('a local entry without a code is matched by the league id', m.length === 1 && m[0].pending === true);
  m = C.mergeMine([L(A, 'AAAAAA', 'ONE')], [{ lg: Cc, code: 'AAAAAA', nm: 'SAMECODE' }]);
  check('no duplicates by code either', m.length === 1);
  m = C.mergeMine([], [{ lg: B, code: 'BBBBBB', nm: null }, { lg: B, code: 'BBBBBB', nm: null }]);
  check('cloud only with no name: the code is the name; a repeated league appears once', m.length === 1 && m[0].nm === 'BBBBBB');
  m = C.mergeMine([L(A, 'AAAAAA', 'ONE')], []);
  check('an empty cloud list leaves the local list as it is', m.length === 1 && m[0].lg === A);
  m = C.mergeMine([L(A, 'AAAAAA', 'ONE')], null);
  check('no cloud list at all (refused query) is the same as 0.5', m.length === 1);
}

console.log('\n== D. setJoining: state, guards, stale, other user');
{
  const w = newWorld(); w.store.rules = 'hq06';
  const cm = await asGoogle(w), ot = await asGoogle(w, GOOGLE_B), p = await mk(w, cm, 'JOIN');
  let m = await meta(cm.ad, p.lg);
  check('a new league has opts {} (joining is open)', !C.isClosed(m) && JSON.stringify(m.opts) === '{}');
  const m1 = await C.setJoining(cm.ad, p.lg, { uid: cm.uid, expect: expectOf(m), closed: true });
  check('CLOSE writes opts.closed true, bumps updatedAt, and changes nothing else', m1.opts.closed === true && C.isClosed(m1) && m1.updatedAt > m.updatedAt
    && ['nm', 'rs', 'season', 'wk', 'ph', 'rules', 'commish', 'hold'].every((k) => JSON.stringify(m1[k]) === JSON.stringify(m[k])) && JSON.stringify((await meta(cm.ad, p.lg)).ovr) === JSON.stringify(m.ovr));
  let e = null; try { await C.setJoining(cm.ad, p.lg, { uid: cm.uid, expect: expectOf(m), closed: false }); } catch (x) { e = x; }
  check('an old screen cannot change it (stale)', e && e.kind === 'stale' && C.isClosed(await meta(cm.ad, p.lg)));
  e = null; try { await C.setJoining(ot.ad, p.lg, { uid: ot.uid, expect: expectOf(m1), closed: false }); } catch (x) { e = x; }
  check('another Google user is refused (not the commissioner)', !!e && e.kind === 'denied' && C.isClosed(await meta(cm.ad, p.lg)));
  const an = await asAnon(w); e = null; try { await an.ad.update(P.meta(p.lg), { opts: { closed: false } }); } catch (x) { e = x; }
  check('a plain write by a non-commissioner is refused by the rules too', !!e && C.isClosed(await meta(cm.ad, p.lg)));
  e = null; try { await C.setJoining(cm.ad, p.lg, { uid: cm.uid, expect: null, closed: false }); } catch (x) { e = x; }
  check('no expect: refused as stale', e && e.kind === 'stale');
  const m2 = await C.setJoining(cm.ad, p.lg, { uid: cm.uid, expect: expectOf(m1), closed: false });
  check('OPEN writes opts.closed false', m2.opts.closed === false && !C.isClosed(m2) && m2.updatedAt > m1.updatedAt);
  const m3 = await C.setJoining(cm.ad, p.lg, { uid: cm.uid, expect: expectOf(m2), closed: true });
  check('closing again after reopening works (round trip)', C.isClosed(m3));
  let q = null; try { await C.setJoining(cm.ad, 'zzzzzzzzzzzzzzzzzzzz', { uid: cm.uid, expect: expectOf(m3), closed: true }); } catch (x) { q = x; }
  check('a league that does not exist is reported', q && q.kind === 'missing');
}

console.log('\n== E. the slot rule with the hq06 candidate: closed refuses NEW slots only');
{
  const w = newWorld(); w.store.rules = 'hq06';
  const cm = await asGoogle(w), p = await mk(w, cm, 'SLOTS'), lg = p.lg;
  const f1 = await asGoogle(w, GOOGLE_B), f2 = await asAnon(w), f3 = await asAnon(w);
  await f1.ad.set(P.slot(lg, 1), slot(f1.uid, 'ONE'));
  await f2.ad.set(P.slot(lg, 2), slot(f2.uid, 'TWO'));
  check('open: friends take slots', (await cm.ad.get(P.slot(lg, 1))).exists && (await cm.ad.get(P.slot(lg, 2))).exists);
  let m = await meta(cm.ad, lg); m = await C.setJoining(cm.ad, lg, { uid: cm.uid, expect: expectOf(m), closed: true });
  let e = null; try { await f3.ad.set(P.slot(lg, 3), slot(f3.uid, 'LATE')); } catch (x) { e = x; }
  check('closed: a NEW slot is refused', !!e && C.classify(e) === 'denied' && !(await cm.ad.get(P.slot(lg, 3))).exists);
  e = null; try { await cm.ad.set(P.slot(lg, 4), slot(cm.uid, 'COMM')); } catch (x) { e = x; }
  check('closed: even the commissioner cannot take an open team (a create is a create)', !!e);
  const d = await f1.ad.get(P.slot(lg, 1));
  check('closed: an existing slot is still there and readable', d.exists && d.data.nm === 'ONE');
  await f1.ad.update(P.slot(lg, 1), { g: GOOGLE_B.email });
  check('closed: an existing slot can still change its g (upgrade / link email)', (await f1.ad.get(P.slot(lg, 1))).data.g === GOOGLE_B.email);
  await C.saveSlot(cm.ad, lg, 2, (await cm.ad.get(P.slot(lg, 2))).data, { nm: 'TWO B' });
  check('closed: the commissioner can still edit a slot', (await cm.ad.get(P.slot(lg, 2))).data.nm === 'TWO B');
  await f2.ad.del(P.slot(lg, 2));
  check('closed: a friend can still leave (delete his slot)', !(await cm.ad.get(P.slot(lg, 2))).exists);
  e = null; try { await f2.ad.set(P.slot(lg, 2), slot(f2.uid, 'TWO AGAIN')); } catch (x) { e = x; }
  check('closed: after leaving, coming back is a new create and is refused', !!e);
  m = await C.setJoining(cm.ad, lg, { uid: cm.uid, expect: expectOf(await meta(cm.ad, lg)), closed: false });
  await f3.ad.set(P.slot(lg, 3), slot(f3.uid, 'LATE'));
  check('reopened: the new slot is accepted', (await cm.ad.get(P.slot(lg, 3))).exists);
  // old rules: closed does nothing
  const w2 = newWorld(); const c2 = await asGoogle(w2), p2 = await mk(w2, c2, 'OLD'), g = await asAnon(w2);
  const m0 = await meta(c2.ad, p2.lg); await C.setJoining(c2.ad, p2.lg, { uid: c2.uid, expect: expectOf(m0), closed: true });
  await g.ad.set(P.slot(p2.lg, 5), slot(g.uid, 'STILL IN'));
  check('with the OLD rules the write works but a closed league still accepts a new slot (what HQ must say)', C.isClosed(await meta(c2.ad, p2.lg)) && (await c2.ad.get(P.slot(p2.lg, 5))).exists);
}

console.log('\n== F. play, send and credits are untouched by closing');
{
  const w = newWorld(); w.store.rules = 'hq06';
  const cm = await asGoogle(w), p = await mk(w, cm, 'PLAY'), lg = p.lg, f = await asAnon(w);
  await f.ad.set(P.slot(lg, 0), slot(f.uid, 'PLAYER'));
  const m0 = await meta(cm.ad, lg); await C.setJoining(cm.ad, lg, { uid: cm.uid, expect: expectOf(m0), closed: true });
  const m = await meta(cm.ad, lg);
  await f.ad.set(P.sub(lg, m.season, 1, 0), { a: 0, b: 1, pa: 21, pb: 14, uid: f.uid, t: C.ENV.now(), gi: 0 });
  check('closed: the slot owner can still send his result', (await cm.ad.get(P.sub(lg, m.season, 1, 0))).exists);
  const t0 = (await f.ad.get(P.team(lg, 0))).data;
  await f.ad.update(P.team(lg, 0), { up: t0.up || [] });
  check('closed: the slot owner can still write his team (credits / upgrades)', (await f.ad.get(P.team(lg, 0))).exists);
}
process.exit(summary('HQ 0.6 cloud layer') ? 0 : 1);
