// The GAME's linked-league player side against the REAL Firestore rules, in the Firebase emulator.  NOT RUN by the author (the sandbox cannot download the emulator).
//
// What it does: runs the real game page in jsdom (the same index.html, the same lk.js code), gives each simulated friend an adapter on the emulator's Firestore
// (anonymous sign-in identity), and lets HQ's own cloud layer be the commissioner (Google identity). The candidate rules text (firestore.rules.linked-candidate)
// decides every write. It joins, plays, sends results, buys upgrades, meets a conflict, a stale upgrade, an offseason and a leave, and checks that the rules refuse
// what they must refuse (a score of 57, a baseline change, another team's chunk, a result for a game I am not in).
//
// HOW TO RUN (Windows), the same set-up as D:\PigskinHQ\tests\hq-emulator.test.mjs (firebase + @firebase/rules-unit-testing in D:\Pigskin\node_modules), plus jsdom:
//   cd D:\Pigskin
//   npm install --no-save jsdom            (only if "Cannot find module 'jsdom'" appears; the game tests in src\tests use it)
//   copy src\tests\lk\lk-emulator.test.mjs D:\Pigskin\lk-emulator.test.mjs
//   npx firebase emulators:exec --only firestore --project demo-pixel-pigskin "node --test lk-emulator.test.mjs"
// Optional environment: RULES_FILE (default firestore.rules.linked-candidate in D:\Pigskin), LK_TESTS (default D:/Pigskin/src/tests/lk).
// The same script runs against the sandbox's in-memory fake (copy of the candidate rules) with   LK_FAKE=1 node lk-emulator.test.mjs   from src\tests\lk,
// which is how the author checked that the script itself is right; only the emulator run proves the real rules.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FAKE = !!process.env.LK_FAKE;
const TESTS = process.env.LK_TESTS || (fs.existsSync(path.join(HERE, 'lkh.js')) ? HERE : 'D:/Pigskin/src/tests/lk');
const require = createRequire(pathToFileURL(path.join(TESTS, 'x.js')));
const H = require(path.join(TESTS, 'lkh.js'));                 // helpers: hqCloud() = HQ's cloud layer text run with the game's own lg-std
const make = H.make;                                           // the jsdom game page
const C = H.hqCloud(), P = C.PATH, STD = C.STD, J = JSON.stringify;
const log = (...a) => { if (process.env.LK_LOG) console.error('[lk-emu]', ...a); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });

// ---- THE REALM FIX (same as D:\PigskinHQ\tests\hq-emulator.test.mjs): the page code runs in a vm, so every object it builds has the vm's Object.prototype and the SDK
// of this test (main realm) rejects it ("Data must be an object ... a custom Object object"). Every write is copied into the main realm on its way to the SDK.
const isPlain = (x) => { if (x === null || typeof x !== 'object') return false; const p = Object.getPrototypeOf(x); return p === null || Object.getPrototypeOf(p) === null; };
function mainOf(x) {
  if (Array.isArray(x)) { const out = []; for (let i = 0; i < x.length; i++) out.push(mainOf(x[i])); return out; }
  if (isPlain(x)) { const o = {}; for (const k of Object.keys(x)) o[k] = mainOf(x[k]); return o; }
  return x;
}
function wrapX(X) {
  const mark = (e, paths) => { if (e && typeof e === 'object' && !e.hqPaths) e.hqPaths = paths.slice(); throw e; };
  return {
    ...X,
    setDoc: (r, d, ...o) => X.setDoc(r, mainOf(d), ...o).catch((e) => mark(e, ['set ' + r.path])),
    updateDoc: (r, d, ...o) => X.updateDoc(r, mainOf(d), ...o).catch((e) => mark(e, ['update ' + r.path])),
    deleteDoc: (r) => X.deleteDoc(r).catch((e) => mark(e, ['delete ' + r.path])),
    writeBatch: (db) => {
      const b = X.writeBatch(db), paths = [];
      const w = {
        set(r, d, ...o) { paths.push('set ' + r.path); b.set(r, mainOf(d), ...o); return w; },
        update(r, d, ...o) { paths.push('update ' + r.path); b.update(r, mainOf(d), ...o); return w; },
        delete(r) { paths.push('delete ' + r.path); b.delete(r); return w; },
        commit: () => b.commit().catch((e) => mark(e, paths)),
      };
      return w;
    },
    runTransaction: (db, fn, ...o) => {
      const paths = [];
      return X.runTransaction(db, (t) => { paths.length = 0; return fn({
        get: (r) => t.get(r),
        set(r, d, ...x) { paths.push('set ' + r.path); t.set(r, mainOf(d), ...x); return this; },
        update(r, d, ...x) { paths.push('update ' + r.path); t.update(r, mainOf(d), ...x); return this; },
        delete(r) { paths.push('delete ' + r.path); t.delete(r); return this; },
      }); }, ...o).catch((e) => mark(e, paths));
    },
  };
}

// ---- the infrastructure: the emulator (real rules) or the in-memory fake (copy of the rules)
let infra;
async function emuInfra() {
  const { initializeTestEnvironment } = await import('@firebase/rules-unit-testing');
  const X = wrapX(await import('firebase/firestore'));
  const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
  const rules = fs.readFileSync(path.resolve(process.env.RULES_FILE || 'firestore.rules.linked-candidate'), 'utf8');
  const env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules, host: HOST, port: +PORT } });
  let n = 0;
  return {
    X, kind: 'emulator',
    async clear() { await env.clearFirestore(); },
    async commish() { const uid = 'uidCommissionerAAAA1'; return { X, uid, db: env.authenticatedContext(uid, { email: 'chipper@example.com', email_verified: true, firebase: { sign_in_provider: 'google.com' } }).firestore() }; },
    async anon() { const uid = 'friendUid' + (++n) + 'XXXXXXXXXXXX'; return { X, uid, db: env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore() }; },
    async done() { await env.cleanup(); },
  };
}
async function fakeInfra() {
  const F = await import(pathToFileURL(path.join(TESTS, 'fake-firestore.mjs')).href);
  let store = F.createStore();
  return {
    kind: 'fake',
    async clear() { store = F.createStore(); },
    async commish() { const sdk = F.makeSdk(store, { google: H.GOOGLE_A }); sdk.setGoogleUser(H.GOOGLE_A); await sdk.F.signInWithPopup(); const app = sdk.A.initializeApp({}, 'hq' + Math.random()); return { X: sdk.X, uid: sdk.currentUser().uid, db: sdk.X.getFirestore(app) }; },
    async anon() { const sdk = F.makeSdk(store); await sdk.F.signInAnonymously(); const app = sdk.A.initializeApp({}, 'f' + Math.random()); return { X: sdk.X, uid: sdk.currentUser().uid, db: sdk.X.getFirestore(app) }; },
    async done() {},
  };
}
before(async () => { infra = FAKE ? await fakeInfra() : await emuInfra(); });
after(async () => { if (infra) await infra.done(); setTimeout(() => process.exit(FAILED ? 1 : 0), 500).unref(); });   // the game's retry timers and the SDK keep the process open; end it when the test is over

// ---- a friend: the real game page whose cloud connection is an adapter on this identity
async function friend(label) {
  const id = await infra.anon(), env = make({ index: process.env.PP_INDEX }), pp = env.pp;
  const raw = pp.LNC.makeSdkAdapter(id.X, id.db);                                   // the GAME's own adapter code, on this identity
  const fr = { net: true };                                                         // fr.net = false: the phone has no connection
  const gate = (f) => (...a) => (fr.net ? f(...a) : Promise.reject({ cgKind: 'net' }));
  const ad = { get: gate(raw.get), list: gate(raw.list), set: gate(raw.set), update: gate(raw.update), del: gate(raw.del), batch: gate(raw.batch), transaction: raw.transaction, onSnapshot: (...a) => (fr.net ? raw.onSnapshot(...a) : () => {}) };
  pp.LN.test = { ad, uid: id.uid };
  return Object.assign(fr, { label, env, pp, ad, uid: id.uid, S: () => pp.S(), json: () => J(pp.S().std),
    async join(code, idx, nm) { const info = await pp.lnFind(code); return pp.lnJoin(info, idx, nm); },
    open() { pp.hmPlay(pp.S().id); },
    async play(mp, op) { this.open(); await pp.lnPlayGo(); assert.equal(pp.UI.scr, 'lock', label + ': the locker room opened'); pp.startGame(); const G = pp.G(); G.me = mp; G.op = op; pp.endGame(); await sleep(10); },
    flush() { return pp.lnFlush({ retry: true }); } });
}

let FAILED = false;
const T = (name, fn) => test(name, async () => { try { await fn(); } catch (e) { FAILED = true; throw e; } });
T('the game against the real rules: join, play, send, conflict, advance, upgrade, stale upgrade, offseason, leave', async () => {
  await infra.clear();
  const SEED = 515151, cmId = await infra.commish(), COMM = cmId.uid, cm = C.makeSdkAdapter(cmId.X, cmId.db), cache = { weeks: {}, hist: {} };
  const plan = C.planCreate('GAME EMULATOR LEAGUE', COMM), lg = plan.lg;
  const L0 = STD.makeLeague(SEED, C.STD_RULES); L0.nm = plan.name;
  Object.assign(plan, C.planOf(L0, COMM, plan.lg, Date.now()));
  await C.createLeague(cm, plan);
  const pr = L0.sch[0], [t1, t2, t3] = [pr[0][0], pr[0][1], pr[1][0]];
  const cur = async () => (await cm.get(P.meta(lg))).data;
  const rebuilt = async () => { const m = await cur(), parts = await C.readParts(cm, lg, m, { weeks: {}, hist: {} }); return C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist); };
  const advance = async (picks) => { const m = await cur(); return C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: picks || {}, mode: 'sim', cache }); };

  log('join:');
  // ---- join: the rules accept the slot the game writes; a taken team is refused
  const f1 = await friend('f1'), f2 = await friend('f2'), f3 = await friend('f3');
  await f1.join(plan.code, t1, 'ONE'); await f2.join(plan.code, t2, 'TWO'); await f3.join(plan.code, t3, 'THREE');
  assert.equal((await cm.get(P.slot(lg, t1))).data.uid, f1.uid, 'the slot belongs to the friend');
  await assert.rejects(f3.ad.set(P.slot(lg, t1), { uid: f3.uid, g: null, nm: 'STEAL', since: Date.now() }), undefined, 'a friend cannot take a claimed team');
  const info = await f3.pp.lnFind(plan.code);
  await assert.rejects(f3.pp.lnJoin(info, t1, 'LATE'), /took this team|taken/i, 'the game says someone took it');

  log('play and send:');
  // ---- play and send: the 7 keys, passes the rules; the rules refuse a score of 57 and a game I am not in
  await f1.play(24, 17); await f1.flush();
  const sd = (await cm.get(P.sub(lg, 1, 0, t1))).data;
  assert.deepEqual(Object.keys(sd).sort(), ['a', 'b', 'gi', 'pa', 'pb', 't', 'uid']); assert.equal(sd.pa, 24);
  assert.equal(f1.S().lnk.queue.find((q) => q.k === 'sub').st, 'sent');
  await assert.rejects(f1.ad.set(P.sub(lg, 1, 0, t1), { a: t1, b: t2, pa: 57, pb: 0, uid: f1.uid, t: Date.now(), gi: 0 }), undefined, 'a score of 57 is refused');
  await assert.rejects(f3.ad.set(P.sub(lg, 1, 0, t3), { a: t1, b: t2, pa: 1, pb: 0, uid: f3.uid, t: Date.now(), gi: 0 }), undefined, 'a result for a game I am not in is refused');
  await assert.rejects(f1.ad.del(P.sub(lg, 1, 0, t1)), undefined, 'a friend cannot delete a result');
  await f1.play(28, 17); await f1.flush();                                              // a corrected result: same key, update
  assert.equal((await cm.get(P.sub(lg, 1, 0, t1))).data.pa, 28);

  log('the same game');
  // ---- the same game from the other side with another score: conflict; the commissioner chooses
  await f2.play(10, 31); await f2.flush();
  await assert.rejects(advance(), /different scores/);
  const r = await advance({ 0: t1 }); assert.equal(r.kind, 'advanced');
  for (const f of [f1, f2, f3]) await f.pp.lnPull();
  assert.equal(f1.json(), J(await rebuilt()), 'the friend\'s copy equals the commissioner\'s rebuild');
  assert.match(f2.S().lnk.note, /RESULT STANDS/i);

  log('upgrades:');
  // ---- upgrades: my own chunk only (ro, cr, up); the rules refuse the baseline and other teams
  const U = f1.S(); U.credits += 10; const bl0 = (await cm.get(P.team(lg, t1))).data.bl;
  assert.equal(f1.pp.stdBuy('up', 'rb', f1.pp.upCost(U.r.rb)), true); await f1.flush();
  const ch = (await cm.get(P.team(lg, t1))).data;
  assert.ok(ch.up.length >= 1 && J(ch.bl) === J(bl0), 'the chunk has the up line, the baseline is untouched');
  assert.equal(C.auditTeam(ch, C.STD_RULES, bl0).changes.every((c) => c.explained), true, 'HQ AUDIT: all explained');
  await assert.rejects(f1.ad.update(P.team(lg, t1), { bl: {} }), undefined, 'the baseline cannot be changed by a friend');
  await assert.rejects(f1.ad.update(P.team(lg, t3), { up: [] }), undefined, 'another team\'s chunk cannot be changed');
  // an upgrade whose rating changed in the cloud meanwhile is refused by the game, nothing is written, the credits come back
  const cr0 = U.credits; f1.pp.stdBuy('up', 'ol', f1.pp.upCost(U.r.ol));
  const q = U.lnk.queue.find((x) => x.k === 'up'); if (q) {
    const d2 = (await cm.get(P.team(lg, t1))).data, ln = q.lines[0];
    await cm.set(P.team(lg, t1), { ...d2, ro: d2.ro.map((p) => p.id === ln.id ? { ...p, rt: { ...p.rt, [ln.k]: ln.from - 0.5 } } : p) });
    const before = J((await cm.get(P.team(lg, t1))).data); await f1.flush();
    assert.equal(J((await cm.get(P.team(lg, t1))).data), before, 'a stale upgrade does not overwrite the chunk');
    assert.equal(U.credits, cr0, 'the credits came back');
  }

  log('the season to the end');
  // ---- the season to the end (the friends skip), a new upgrade is unsent when the commissioner runs the offseason: discarded, nothing written
  for (let g = 0; g < 30; g++) { const L = await rebuilt(); if (STD.nextGames(L).kind === 'done') break; await advance({ 0: t1 }).catch(async (e) => { if (/different scores/.test(e.message)) await advance({ 0: t1, 1: t3 }); else throw e; }); }
  f2.net = false; await f2.pp.lnPull(); const U2 = f2.S(); U2.credits += 10;   // f2's phone is offline: it buys an upgrade that cannot be sent
  f2.pp.stdBuy('up', 'rb', f2.pp.upCost(U2.r.rb)); const waiting = U2.lnk.queue.some((x) => x.k === 'up');
  const m = await cur(); await C.runOffseason(cm, lg, { uid: COMM, expect: expectOf(m), cache });
  f2.net = true;
  const chunkOff = J((await cm.get(P.team(lg, t2))).data); await f2.flush();
  assert.equal(J((await cm.get(P.team(lg, t2))).data), chunkOff, 'nothing was written to a chunk after the season change');
  log('offseason', { cloudSeason: (await cur()).season, nextKind: STD.nextGames(await rebuilt()).kind, note: f2.S().lnk.note, st: f2.S().lnk.st, waiting, season: f2.S().season, up: f2.S().lnk.queue.filter((x) => x.k === 'up').length, same: U2 === f2.S() });
  assert.ok(waiting && !U2.lnk.queue.some((x) => x.k === 'up') && U2.season === 2, 'the unsent upgrade was discarded and the friend is in season 2');
  assert.equal(f2.json(), J(await rebuilt()));

  log('leave:');
  // ---- leave: the slot goes (rules: the owner may delete it), the team is open for the next person
  f2.pp.hmPlay(U2.id); f2.pp.renderHub(); await f2.pp.lnLeave();
  assert.equal((await cm.get(P.slot(lg, t2))).exists, false, 'the slot is deleted'); assert.equal(f2.S().lnk, undefined);
  const f4 = await friend('f4'); await f4.join(plan.code, t2, 'FOUR');
  assert.equal((await cm.get(P.slot(lg, t2))).data.uid, f4.uid, 'someone else took the open team');
  for (const f of [f1, f2, f3, f4]) try { f.env.w.close(); } catch (e) { /* ignore */ }
});
