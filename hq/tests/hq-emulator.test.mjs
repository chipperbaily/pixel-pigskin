// HQ cloud layer against the REAL candidate Firestore rules, in the Firebase emulator.   (v4, HQ 0.7 = the 0.6 steps + the areas big32, big60, bigprobe and bigold: the new league layout, 32 and 60 teams)
//
// WHAT IT DOES: takes the cloud layer text out of hq.html (the same text the page runs), runs it in a vm with the page's own embedded lg-std and
// lg-engine, hands it the emulator's Firestore through the rules-unit-testing contexts, and plays a league through the areas below. The candidate
// rules text decides every write.
//
// THE REALM FIX: the page code runs inside a vm, so every object it builds has the vm's Object.prototype. The Firestore SDK of the test (main realm)
// refuses such objects ("Data must be an object, but it was: a custom Object object"). So EVERY document and update value is copied into the main
// realm (mainOf) on its way to the SDK. The page is not at fault. Data coming back from the SDK is main-realm data; the page code only uses
// Array.isArray, Object.keys, Object.assign and JSON on it, which work across realms (the league rebuild compares byte for byte).
//
// ONE TEST PER AREA, and inside a test every STEP runs even if an earlier step failed (a step that needs an earlier one is marked SKIPPED).
// If createLeague / a claim / a week fails against the real rules, the fixture writes the same documents with the rules switched off, so the other
// areas still run. At the end a report is printed and written to hq-emu-report.txt (HQ_REPORT overrides): every step PASS/FAIL with the message of
// the emulator (it names the rule line), the NOTES about fallbacks, and which items of the "only the real rules can check" list are CONFIRMED.
//
// HOW TO RUN (Windows): double-click D:\PigskinHQ\tests\run-emulator.cmd (it writes nothing into D:\Pigskin). By hand: see hq-v06-notes.md.
// Environment: HQ_HTML (default D:/PigskinHQ/hq.html), RULES_FILE (default ..\firestore.rules.hq09-candidate next to this file; an absolute path works),
// HQ_REPORT (default hq-emu-report.txt in the current folder), HQ_AREAS (comma list, e.g. joining: run only these areas; used by the mutation check),
// HQ_EMU_SHIM (sandbox only: a stand-in for the emulator built on the in-memory fake; never set on the PC).
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { webcrypto } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const SHIM = process.env.HQ_EMU_SHIM || '';
const RUT = SHIM ? await import(pathToFileURL(SHIM).href) : await import('@firebase/rules-unit-testing');
const X0 = SHIM ? RUT.X : await import('firebase/firestore');
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const HQ_HTML = process.env.HQ_HTML || 'D:/PigskinHQ/hq.html';
const RULES_FILE = process.env.RULES_FILE || '';
const RULES_TEXT = SHIM ? '' : fs.readFileSync(/^([A-Za-z]:[\\/]|\/)/.test(RULES_FILE) ? RULES_FILE : new URL('../' + (RULES_FILE || 'firestore.rules.hq09-candidate'), import.meta.url), 'utf8');
const AREAS = (process.env.HQ_AREAS || '').split(',').map((x) => x.trim()).filter(Boolean);
const REPORT_FILE = process.env.HQ_REPORT || 'hq-emu-report.txt';
const html = fs.readFileSync(HQ_HTML, 'utf8');

// ---------------------------------------------------------------- the page's cloud layer, in a vm with its own lg-std
const tagText = (id) => { const m = html.match(new RegExp('<script[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)</script>')); if (!m) throw new Error('no ' + id + ' in hq.html'); return m[1]; };
const ctx = vm.createContext({ console }); ctx.globalThis = ctx; ctx.crypto = webcrypto;
vm.runInContext(tagText('src-lg-engine') + '\n;this.LGE = LGE;', ctx);
vm.runInContext(tagText('src-lg-std') + '\n;this.LGSTD = LGSTD;', ctx);
ctx.STD_RULES = JSON.parse(tagText('std-rules'));
vm.runInContext('this.STD = LGSTD.make(LGE);', ctx);
const a0 = html.indexOf('/* ===== HQ CLOUD LAYER BEGIN'), b0 = html.indexOf('/* ===== HQ CLOUD LAYER END ===== */');
vm.runInContext(html.slice(a0, b0) + '\n;this.__ok = true;', ctx);
const C = ctx, P = C.PATH, STD = C.STD, J = JSON.stringify;
// HQ 0.7: planCreate makes a NEW league in layout 2 (one league document + one document per human team). The 84 steps of 0.5/0.6 test the OLD layout (one document per team,
// 8 teams): they get layout 1 here, unless the call names a layout. The new areas (big32, big60, bigprobe) use PLAN2, the real default.
const PLAN2 = C.planCreate;
C.planCreate = function (n, u, s, o) { return PLAN2(n, u, s, o || { layout: 1 }); };

// ---------------------------------------------------------------- THE REALM FIX (test adapter layer)
// copy any value built in the vm into the main realm. Plain objects and arrays are rebuilt with main-realm literals (not .map, which would keep the
// vm's Array); undefined, NaN and every other value are kept as they are, so the SDK still rejects what it would reject in the browser.
const isPlain = (x) => { if (x === null || typeof x !== 'object') return false; const p = Object.getPrototypeOf(x); return p === null || Object.getPrototypeOf(p) === null; };
function mainOf(x) {
  if (Array.isArray(x)) { const out = []; for (let i = 0; i < x.length; i++) out.push(mainOf(x[i])); return out; }
  if (isPlain(x)) { const o = {}; for (const k of Object.keys(x)) o[k] = mainOf(x[k]); return o; }
  return x;
}
// the SDK namespace with every write cloned; errors remember which documents the failed call tried to write (for the report)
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
const X = wrapX(X0);

// ---------------------------------------------------------------- identities (the same token shapes the rules tests use)
const gtok = (email, o = {}) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...o });
const COMM = 'uidCommissionerAAAA1', COMM_EMAIL = 'chipper@example.com';
const OTHER = 'uidOtherGoogleBBBB2', OTHER_EMAIL = 'friend@example.com';
const WATCH = 'watcherUid0000000001';
let env;
const asG = (uid, email) => env.authenticatedContext(uid, gtok(email)).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const adapter = (db) => C.makeSdkAdapter(X, db);
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const lcg = (n) => { let s = (n >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(pred, ms = 8000) { const t0 = Date.now(); while (!pred()) { if (Date.now() - t0 > ms) throw new Error('timed out after ' + ms + ' ms'); await sleep(25); } }

// ---------------------------------------------------------------- steps, notes and the report
const STEPS = new Map(), NOTES = [];
const keyOf = (area, name) => area + ' / ' + name;
function short(e) {
  let s = String(e && e.message !== undefined ? e.message : e).replace(/\s+/g, ' ');
  if (s.length > 520) s = s.slice(0, 520) + '...';
  const c = e && e.cause;
  if (c && c.message && !s.includes(String(c.message).replace(/\s+/g, ' ').slice(0, 50))) s += ' | cause: ' + String(c.message).replace(/\s+/g, ' ').slice(0, 420);
  const ops = (e && e.hqPaths) || (c && c.hqPaths);
  if (ops && ops.length) s += ' | ops: ' + ops.join(', ');
  return s;
}
function hint(e) {
  const t = String((e && e.code) || '') + ' ' + String((e && e.cause && e.cause.code) || '') + ' ' + String((e && e.message) || '') + ' ' + String((e && e.cause && e.cause.message) || '');
  if (e && e.code === 'ERR_ASSERTION') return /EXPECTED A REFUSAL/.test(t) ? '(3?) the rules ALLOWED something they should refuse (or the test expectation is wrong)' : '(1/2) a check failed: test expectation or HQ page';
  if (/permission-denied|PERMISSION_DENIED/i.test(t)) return '(3?) the real rules refused an operation HQ does: see "false for ... @ Lnn" for the rule line';
  if (/invalid-argument|INVALID_ARGUMENT|invalid data|Unsupported field/i.test(t)) return '(1/2) the SDK or emulator rejected the data: test adapter or HQ page';
  return '(1/2) other: test adapter or HQ page';
}
async function step(area, name, fn) {
  const key = keyOf(area, name);
  try { await fn(); STEPS.set(key, { ok: true }); console.log('PASS ' + key); return true; }
  catch (e) { STEPS.set(key, { ok: false, err: e }); console.log('FAIL ' + key + '\n     ' + short(e) + '\n     hint: ' + hint(e)); return false; }
}
function skip(area, name, why) { STEPS.set(keyOf(area, name), { ok: false, skipped: true, why }); console.log('SKIP ' + keyOf(area, name) + ' (' + why + ')'); }
const note = (area, text) => { NOTES.push(area + ': ' + text); console.log('NOTE ' + area + ': ' + text); };
// the rules must refuse (code permission-denied). fn is called inside, so a synchronous throw counts as a rejection too.
async function denied(fn, what) {
  let err = null; try { await fn(); } catch (e) { err = e; }
  assert.ok(err, 'EXPECTED A REFUSAL but the rules ALLOWED it: ' + what);
  const t = String(err.code || '') + ' ' + String((err.cause && err.cause.code) || '') + ' ' + String(err.message || '') + ' ' + String((err.cause && err.cause.message) || '') + ' ' + String(err.kind || '');
  assert.ok(/permission-denied|PERMISSION_DENIED/i.test(t) || err.kind === 'denied', 'it failed, but not as a rules refusal (' + what + '): ' + short(err));
}
// the page (not the rules) must refuse; re is optional text it must contain
async function refused(fn, what, re) {
  let err = null; try { await fn(); } catch (e) { err = e; }
  assert.ok(err, 'EXPECTED A REFUSAL by the page code but it was allowed: ' + what);
  if (re) assert.match(String(err.message), re, 'refused with another message (' + what + '): ' + short(err));
  return err;
}
function areaTest(A, fn) {
  if (AREAS.length && !AREAS.includes(A)) return;
  test(A, { timeout: 300000 }, async () => {
    try { await fn(A); } catch (e) { STEPS.set(keyOf(A, '(the test itself crashed outside a step)'), { ok: false, err: e }); console.log('CRASH ' + A + ': ' + short(e)); }
    const bad = [...STEPS].filter(([k, v]) => k.startsWith(A + ' / ') && !v.ok);
    assert.equal(bad.length, 0, bad.length + ' step(s) failed or were skipped in area "' + A + '": ' + bad.map(([k]) => k.slice(A.length + 3)).join(' ;; '));
  });
}

before(async () => {
  env = await RUT.initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } });
  await env.clearFirestore();
});

// ---------------------------------------------------------------- fixtures
let SEQ = 0;
const adminSet = (path, data) => env.withSecurityRulesDisabled(async (c) => { await X.setDoc(X.doc(c.firestore(), path), data); });
async function adminLeague(plan) {                     // the league as createLeague would have written it, with the rules off
  if (!plan.code) plan.code = C.ENV.code();
  await adminSet(P.meta(plan.lg), plan.meta);
  for (let i = 0; i < 8; i++) await adminSet(P.team(plan.lg, i), plan.chunks[i]);
  await adminSet(P.code(plan.code), { lg: plan.lg, commish: plan.uid });
}
// a league made through the page code (cm = the commissioner), nh friends claiming teams, and a local lg-std twin
async function fixture(A, { nh = 0 } = {}) {
  const SEED = 424242 + (++SEQ) * 7;
  C.ENV.rs = () => SEED;
  const cm = adapter(asG(COMM, COMM_EMAIL)), watcher = adapter(asAnon(WATCH)), other = adapter(asG(OTHER, OTHER_EMAIL));
  const plan = C.planCreate('EMU ' + A.toUpperCase(), COMM), lg = plan.lg;
  try { await C.createLeague(cm, plan); }
  catch (e) { note(A, 'fixture: createLeague failed (' + short(e) + ') -> the league was written with the rules off so this area can still run'); await adminLeague(plan); }
  const L0 = STD.makeLeague(SEED, C.STD_RULES); L0.nm = plan.name;
  const local = STD.makeLeague(SEED, C.STD_RULES); local.nm = plan.name;
  const pr = L0.sch[0], [t1, t2, t3] = [pr[0][0], pr[0][1], pr[1][0]], humans = [t1, t2, t3].slice(0, nh);
  const f = { A, SEED, cm, watcher, other, plan, lg, L0, local, pr, t1, t2, t3, humans, fr: {}, cache: { weeks: {}, hist: {} }, adminSet };
  f.cur = async () => (await cm.get(P.meta(lg))).data;
  f.rebuilt = async () => { const m = await f.cur(); const parts = await C.readParts(cm, lg, m, { weeks: {}, hist: {} }); return C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist); };
  f.sub = (uid, a_, b_, pa, pb, gi, tt) => ({ a: a_, b: b_, pa, pb, uid, t: tt || Date.now(), gi });
  for (const t of humans) {
    const uid = 'friendUid' + t + 'XXXXXXXXXX'; f.fr[t] = { uid, ad: adapter(asAnon(uid)) };
    const slot = { uid, g: null, nm: 'F' + t, since: Date.now() };
    try { await f.fr[t].ad.set(P.slot(lg, t), slot); }
    catch (e) { note(A, 'fixture: friend ' + t + ' could not claim his slot (' + short(e) + ') -> written with the rules off'); await adminSet(P.slot(lg, t), slot); }
  }
  // a friend writes a result; if the rules refuse it the document is written with the rules off (the area "subs" reports the refusal)
  f.friendSet = async (t, path, data) => { try { await f.fr[t].ad.set(path, data); } catch (e) { note(A, 'a friend result was refused (' + short(e) + ') -> written with the rules off'); await adminSet(path, data); } };
  return f;
}
// play the rest of the season locally and write it with the rules off (fallback when the real advance fails)
async function adminFinish(f) {
  let m = await f.cur();
  for (let k = 0; k < 20; k++) {
    const pl = STD.nextGames(f.local); if (pl.kind === 'done') break;
    const wkNo = C.planWeekNo(pl);
    const res = pl.kind === 'reg' ? STD.playWeekWith(f.local, [], { humans: f.humans }) : STD.playoffRoundWith(f.local, [], { humans: f.humans });
    const now = C.nextStamp(m.updatedAt);
    await f.adminSet(P.week(f.lg, m.season, wkNo), C.weekDocOf(res.games, COMM, now));
    m = Object.assign({}, m, { wk: f.local.wk, ph: f.local.ph, season: f.local.ssn, hold: false, ovr: [], updatedAt: now });
    await f.adminSet(P.meta(f.lg), m);
  }
}
// play the season to the end through the page's ADVANCE (no hand results: every game by the engine). Returns true if it had to fall back.
async function finishSeason(f) {
  for (let k = 0; k < 20; k++) {
    const pl = STD.nextGames(f.local); if (pl.kind === 'done') return false;
    const m = await f.cur();
    try { await C.advanceWeek(f.cm, f.lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: f.cache }); }
    catch (e) { note(f.A, 'fixture: ADVANCE failed while finishing the season (' + short(e) + ') -> the rest was written with the rules off'); await adminFinish(f); return true; }
    if (pl.kind === 'reg') STD.playWeekWith(f.local, [], { humans: f.humans }); else STD.playoffRoundWith(f.local, [], { humans: f.humans });
  }
  return false;
}

// ================================================================ AREA: create
const N = {
  batch: 'createLeague: ONE batch, meta + 8 chunks + code (10 writes, 8 getAfter lookups)',
  contents: 'the documents are there: meta (commish, season 1, week 0), 8 chunks, the code points at the league',
  rebuild: 'the cloud league rebuilt from the documents equals lg-std makeLeague(rs) byte for byte',
  spectate: 'a spectator (anonymous) can get the code and the meta',
  nolist: 'nobody can list leagueCodes or lgs (get only)',
  noover: 'a taken code is never overwritten (second create of the same code refused)',
  collide: 'createLeague draws a new code when the planned one is taken (real collision)',
  resume: 'resumeCreate finishes a half-written league (5 chunks + code), and a second press writes nothing',
  anon: 'an anonymous user cannot create a league',
  fake: 'a Google user cannot create a league in the name of another commissioner',
};
areaTest('create', async (A) => {
  C.ENV.rs = () => 5150;
  const cm = adapter(asG(COMM, COMM_EMAIL)), watcher = adapter(asAnon(WATCH)), other = adapter(asG(OTHER, OTHER_EMAIL));
  const plan = C.planCreate('CREATE TEST', COMM), lg = plan.lg;
  const ok = await step(A, N.batch, async () => { await C.createLeague(cm, plan); assert.equal(plan.done, true); assert.ok(plan.code, 'no code'); });
  if (ok) {
    await step(A, N.contents, async () => {
      const m = (await cm.get(P.meta(lg))).data;
      assert.equal(m.commish, COMM); assert.equal(m.season, 1); assert.equal(m.wk, 0); assert.equal(m.ph, 'reg');
      for (let i = 0; i < 8; i++) assert.equal((await cm.get(P.team(lg, i))).exists, true, 'chunk ' + i + ' missing');
      const c = await C.readCode(cm, plan.code); assert.equal(c.lg, lg); assert.equal(c.commish, COMM);
    });
    await step(A, N.rebuild, async () => {
      const m = (await cm.get(P.meta(lg))).data, parts = await C.readParts(cm, lg, m, { weeks: {}, hist: {} });
      const L = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist), local = STD.makeLeague(5150, C.STD_RULES); local.nm = plan.name;
      assert.equal(J(L), J(local));
    });
    await step(A, N.spectate, async () => { const c = await C.readCode(watcher, plan.code); assert.equal(c.lg, lg); assert.equal((await watcher.get(P.meta(lg))).exists, true); });
    await step(A, N.noover, async () => { await denied(() => cm.set(P.code(plan.code), { lg: C.ENV.lg(), commish: COMM }), 'overwrite of a taken code'); });
    await step(A, N.collide, async () => {
      const p2 = C.planCreate('CREATE TEST 2', COMM); p2.code = plan.code;
      await C.createLeague(cm, p2);
      assert.notEqual(p2.code, plan.code, 'the code was not changed'); assert.equal(p2.done, true);
      assert.equal((await C.readCode(cm, p2.code)).lg, p2.lg); assert.equal((await cm.get(P.meta(p2.lg))).exists, true);
      assert.equal((await C.readCode(cm, plan.code)).lg, lg, 'the first league lost its code');
    });
    await step(A, N.resume, async () => {
      const p3 = C.planCreate('CREATE TEST 3', COMM);
      await cm.batch(C.createOps(p3, true, [0, 1, 2], false)); p3.code = null;
      const r = await C.resumeCreate(cm, p3);
      assert.equal(r.wrote, 6, 'wrote ' + r.wrote);
      const info = await C.inspectCreate(cm, p3); assert.ok(info.meta && info.code && info.teams.every(Boolean), J(info));
      const r2 = await C.resumeCreate(cm, p3); assert.equal(r2.wrote, 0);
    });
  } else for (const n of [N.contents, N.rebuild, N.spectate, N.noover, N.collide, N.resume]) skip(A, n, 'createLeague failed');
  await step(A, N.nolist, async () => {
    await denied(() => X.getDocs(X.collection(asG(COMM, COMM_EMAIL), 'leagueCodes')), 'list leagueCodes');
    await denied(() => X.getDocs(X.collection(asG(COMM, COMM_EMAIL), 'lgs')), 'list lgs');
  });
  await step(A, N.anon, async () => { await denied(() => C.createLeague(watcher, C.planCreate('ANON', WATCH)), 'anonymous create'); });
  await step(A, N.fake, async () => { await denied(() => C.createLeague(other, C.planCreate('FAKE', COMM)), 'create as another uid'); });
});

// ================================================================ AREA: reads (spectator, listener)
const NR = {
  meta: 'a spectator gets the meta and an unsigned user does not',
  parts: 'a spectator rebuilds the league (8 chunks + list of slots) and sees what the commissioner sees',
  lists: 'a spectator can list teams and slots',
  snap: 'the live listener on the meta (onSnapshot) delivers the first snapshot and then a change',
};
areaTest('reads', async (A) => {
  const f = await fixture(A, { nh: 1 });
  await step(A, NR.meta, async () => {
    assert.equal((await f.watcher.get(P.meta(f.lg))).exists, true);
    const un = adapter(env.unauthenticatedContext().firestore());
    await denied(() => un.get(P.meta(f.lg)), 'unsigned read of the meta');
  });
  await step(A, NR.parts, async () => {
    const m = await f.cur(), pw = await C.readParts(f.watcher, f.lg, m, { weeks: {}, hist: {} });
    const Lw = C.buildLeague(m, pw.teamDocs, pw.weeks, pw.hist);
    assert.equal(J(Lw), J(f.local)); assert.deepEqual(Object.keys(pw.slots), [String(f.t1)]);
  });
  await step(A, NR.lists, async () => {
    assert.equal((await f.watcher.list(P.slots(f.lg))).length, 1);
    assert.equal((await f.watcher.list('lgs/' + f.lg + '/teams')).length, 8);
  });
  await step(A, NR.snap, async () => {
    const seen = [], un = f.watcher.onSnapshot(P.meta(f.lg), (s) => seen.push(s.exists ? s.data.nm : '(none)'), (e) => seen.push('ERR ' + e.message));
    try {
      await waitFor(() => seen.length >= 1);
      assert.ok(!String(seen[0]).startsWith('ERR'), 'the listener failed: ' + seen[0]);
      await C.renameLeague(f.cm, f.lg, { uid: COMM, expect: expectOf(await f.cur()), name: 'LISTEN TEST' });
      await waitFor(() => seen.includes('LISTEN TEST'));
    } finally { un(); }
  });
});

// ================================================================ AREA: slots
const NS = {
  claim: 'a friend claims an open team (own uid)',
  nofor: 'a friend cannot claim a team for somebody else',
  notake: 'a friend cannot overwrite a claimed slot, and cannot write an email that is not his verified one',
  list: 'list of slots works for the commissioner, the owner and a spectator; readParts shows the claim',
  save: 'the commissioner rewrites a slot (name and email)',
  reassign: 'REASSIGN: the commissioner gives the slot to another uid',
  stranger: 'another Google user (not the commissioner, email not on the slot) cannot rewrite a slot',
  free: 'the commissioner frees a slot (delete) and the team is OPEN again',
  leave: 'a friend leaves (deletes his own slot)',
  take: 'the commissioner takes an open team himself',
  ghost: 'the commissioner cannot create a slot for somebody else (REQUEST 3), and slot 8 does not exist',
};
areaTest('slots', async (A) => {
  const f = await fixture(A, { nh: 0 });
  const fa = { uid: 'friendUidAAAAAAAAAAAA', ad: adapter(asAnon('friendUidAAAAAAAAAAAA')) }, fb = { uid: 'friendUidBBBBBBBBBBBB', ad: adapter(asAnon('friendUidBBBBBBBBBBBB')) };
  const slot = (uid, nm, g = null) => ({ uid, g, nm, since: Date.now() });
  const ok = await step(A, NS.claim, async () => { await fa.ad.set(P.slot(f.lg, 0), slot(fa.uid, 'ANNE')); assert.equal((await f.cm.get(P.slot(f.lg, 0))).data.uid, fa.uid); });
  if (!ok) await f.adminSet(P.slot(f.lg, 0), slot(fa.uid, 'ANNE'));
  await step(A, NS.nofor, async () => { await denied(() => fb.ad.set(P.slot(f.lg, 1), slot(fa.uid, 'GHOST')), 'claim with another uid'); });
  await step(A, NS.notake, async () => {
    await denied(() => fb.ad.set(P.slot(f.lg, 0), slot(fb.uid, 'THIEF')), 'take over a claimed slot');
    await denied(() => fa.ad.update(P.slot(f.lg, 0), { g: 'someone@example.com' }), 'an email that is not the token email');
  });
  await step(A, NS.list, async () => {
    for (const [who, ad] of [['commissioner', f.cm], ['owner', fa.ad], ['spectator', f.watcher]]) { const l = await ad.list(P.slots(f.lg)); assert.equal(l.length, 1, who + ' saw ' + l.length); assert.equal(l[0].id, '0'); }
    const parts = await C.readParts(f.cm, f.lg, await f.cur(), { weeks: {}, hist: {} }); assert.equal(parts.slots['0'].nm, 'ANNE');
  });
  await step(A, NS.save, async () => {
    const cur = (await f.cm.get(P.slot(f.lg, 0))).data, saved = await C.saveSlot(f.cm, f.lg, 0, cur, { nm: 'ANNE B', g: 'Anne@Example.com' });
    assert.equal(saved.g, 'anne@example.com'); const back = (await f.cm.get(P.slot(f.lg, 0))).data; assert.equal(back.nm, 'ANNE B'); assert.equal(back.g, 'anne@example.com');
  });
  await step(A, NS.reassign, async () => {
    const cur = (await f.cm.get(P.slot(f.lg, 0))).data; await C.saveSlot(f.cm, f.lg, 0, cur, { uid: fb.uid, g: null });
    assert.equal((await f.cm.get(P.slot(f.lg, 0))).data.uid, fb.uid);
  });
  await step(A, NS.stranger, async () => {
    const cur = (await f.cm.get(P.slot(f.lg, 0))).data; await denied(() => f.other.set(P.slot(f.lg, 0), { ...cur, uid: OTHER, nm: 'STRANGER' }), 'rewrite by a stranger');
  });
  await step(A, NS.free, async () => { await C.freeSlot(f.cm, f.lg, 0); assert.equal((await f.cm.get(P.slot(f.lg, 0))).exists, false); });
  await step(A, NS.leave, async () => { await fb.ad.set(P.slot(f.lg, 2), slot(fb.uid, 'BOB')); await fb.ad.del(P.slot(f.lg, 2)); assert.equal((await f.cm.get(P.slot(f.lg, 2))).exists, false); });
  await step(A, NS.take, async () => { const d = await C.takeSlot(f.cm, f.lg, 3, COMM, 'COMMISH'); assert.equal(d.uid, COMM); assert.equal((await f.cm.get(P.slot(f.lg, 3))).data.nm, 'COMMISH'); });
  await step(A, NS.ghost, async () => {
    await denied(() => f.cm.set(P.slot(f.lg, 4), slot('somebodyElse00000000', 'GHOST')), 'the commissioner creating a slot for another uid');
    await denied(() => f.cm.set(P.slot(f.lg, 8), slot(COMM, 'EIGHT')), 'slot index 8');
  });
});

// ================================================================ AREA: subs (the players' results)
const NU = {
  own: 'a player writes his own result',
  both: 'the other player of the same game writes a different score; readSubs returns both',
  third: 'a player cannot write a result for a game of two other teams',
  limit: 'score 57 is refused, 56 is accepted',
  uid: 'a result carrying somebody else\'s uid is refused',
  watch: 'a spectator without a slot cannot write a result',
  nodel: 'a player cannot delete a result',
  fix: 'a player can correct his own result (update)',
  void: 'the commissioner voids a result (delete)',
};
areaTest('subs', async (A) => {
  const f = await fixture(A, { nh: 3 }), { t1, t2, t3, pr, fr, lg } = f;
  await step(A, NU.own, async () => { await fr[t1].ad.set(P.sub(lg, 1, 0, t1), f.sub(fr[t1].uid, t1, t2, 21, 14, 0)); assert.equal((await f.cm.get(P.sub(lg, 1, 0, t1))).data.pa, 21); });
  await step(A, NU.both, async () => {
    await fr[t2].ad.set(P.sub(lg, 1, 0, t2), f.sub(fr[t2].uid, t2, t1, 20, 28, 0));
    const subs = await C.readSubs(f.cm, lg, 1, 0, STD.nextGames(f.local)); assert.equal(subs.length, 2, 'readSubs returned ' + subs.length);
  });
  await step(A, NU.third, async () => {
    const [g0, g1] = pr[2]; assert.ok(!f.humans.includes(g0) && !f.humans.includes(g1), 'test setup: game 2 involves a human');
    await denied(() => fr[t1].ad.set(P.sub(lg, 1, 0, g0), f.sub(fr[t1].uid, g0, g1, 3, 0, 2)), 'a result for two other teams');
  });
  await step(A, NU.limit, async () => {
    await denied(() => fr[t3].ad.set(P.sub(lg, 1, 0, t3), f.sub(fr[t3].uid, t3, pr[1][1], 57, 0, 1)), 'score 57');
    await fr[t3].ad.set(P.sub(lg, 1, 0, t3), f.sub(fr[t3].uid, t3, pr[1][1], 56, 0, 1));
  });
  await step(A, NU.uid, async () => { await denied(() => fr[t1].ad.set(P.sub(lg, 1, 1, t1), f.sub(fr[t2].uid, t1, pr[0][1], 1, 0, 0)), 'a result with another uid'); });
  await step(A, NU.watch, async () => { await denied(() => f.watcher.set(P.sub(lg, 1, 2, t1), f.sub(WATCH, t1, t2, 1, 0, 0)), 'a spectator result'); });
  await step(A, NU.nodel, async () => { await denied(() => fr[t1].ad.del(P.sub(lg, 1, 0, t1)), 'a player deleting a result'); });
  await step(A, NU.fix, async () => { await fr[t1].ad.set(P.sub(lg, 1, 0, t1), f.sub(fr[t1].uid, t1, t2, 22, 14, 0)); assert.equal((await f.cm.get(P.sub(lg, 1, 0, t1))).data.pa, 22); });
  await step(A, NU.void, async () => { await C.voidSub(f.cm, lg, 1, 0, t3); assert.equal((await f.cm.get(P.sub(lg, 1, 0, t3))).exists, false); });
});

// ================================================================ AREA: week (conflict, void, SIM mark, hold, advance in ONE transaction)
const NW = {
  put: 'two players send different scores for one game; one more result is sent for another game',
  conflict: 'ADVANCE is refused while a conflict is open (nothing written)',
  hold: 'WAIT (hold) with a picked result writes meta.hold in one transaction',
  void: 'the commissioner voids the third result',
  sim: 'SIM mark writes meta.ovr = ["1-0-1"]',
  advance: 'ADVANCE AND SIM: 2 writes (week doc + meta), 2 getAfter lookups; the cloud league equals the local league',
  weekdoc: 'the week document cannot be rewritten by a player or deleted by anybody',
  unhold: 'WAIT, then CLEAR THE WAIT, in the next week',
};
areaTest('week', async (A) => {
  const f = await fixture(A, { nh: 3 }), { t1, t2, t3, pr, lg, humans } = f; let m;
  await step(A, NW.put, async () => {
    await f.friendSet(t1, P.sub(lg, 1, 0, t1), f.sub(f.fr[t1].uid, t1, t2, 21, 14, 0, 1000));
    await f.friendSet(t2, P.sub(lg, 1, 0, t2), f.sub(f.fr[t2].uid, t2, t1, 20, 28, 0, 2000));
    await f.friendSet(t3, P.sub(lg, 1, 0, t3), f.sub(f.fr[t3].uid, t3, pr[1][1], 17, 10, 1, 3000));
  });
  m = await f.cur();
  await step(A, NW.conflict, async () => {
    const L = await f.rebuilt(), plan = STD.nextGames(L), sit = C.weekSituation(L, plan, await C.readSubs(f.cm, lg, 1, 0, plan), humans, [], 1, 0, {});
    assert.equal(sit.conflicts.length, 1);
    await refused(() => C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: f.cache }), 'advance with a conflict', /different scores/);
    assert.equal((await f.cur()).wk, 0, 'the week moved');
  });
  const okHold = await step(A, NW.hold, async () => {
    const held = await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(m), picks: { 0: t1 }, mode: 'hold', cache: f.cache });
    assert.equal(held.kind, 'held'); assert.equal((await f.cur()).hold, true);
  });
  await step(A, NW.void, async () => { await C.voidSub(f.cm, lg, 1, 0, t3); assert.equal((await f.cm.get(P.sub(lg, 1, 0, t3))).exists, false); });
  const okSim = await step(A, NW.sim, async () => {
    m = await C.setSimMark(f.cm, lg, { uid: COMM, expect: expectOf(await f.cur()), gi: 1, wkNo: 0, on: true });
    assert.equal(J(m.ovr), J(['1-0-1'])); assert.equal(J((await f.cur()).ovr), J(['1-0-1']));
  });
  if (!okHold || !okSim) { m = await f.cur(); }
  const okAdv = await step(A, NW.advance, async () => {
    const r0 = await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(m), picks: { 0: t1 }, mode: 'sim', cache: f.cache });
    assert.equal(r0.kind, 'advanced'); assert.equal(r0.writes, 2); const now = await f.cur(); assert.equal(now.wk, 1); assert.equal(now.hold, false); assert.equal(J(now.ovr), '[]');
    STD.playWeekWith(f.local, [{ a: t1, b: t2, pa: 21, pb: 14, src: 'sub' }], { humans });
    assert.equal(J(await f.rebuilt()), J(f.local), 'after week 1 the cloud league differs from the local league');
  });
  if (okAdv) {
    await step(A, NW.weekdoc, async () => {
      const wd = (await f.cm.get(P.week(lg, 1, 0))).data; assert.ok(Array.isArray(wd.games) && wd.games.length === 4 && typeof wd.games[0].pa === 'number');
      await denied(() => f.fr[t1].ad.set(P.week(lg, 1, 0), wd), 'a player rewriting a week');
      await denied(() => f.cm.del(P.week(lg, 1, 0)), 'deleting a week (no client delete)');
    });
    await step(A, NW.unhold, async () => {
      m = await f.cur(); const h = await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'hold', cache: f.cache }); assert.equal(h.kind, 'held');
      const u = await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(await f.cur()), picks: {}, mode: 'unhold', cache: f.cache }); assert.equal(u.kind, 'unheld'); assert.equal((await f.cur()).hold, false);
    });
  } else { skip(A, NW.weekdoc, 'ADVANCE failed'); skip(A, NW.unhold, 'ADVANCE failed'); }
});

// ================================================================ AREA: race (two or three tabs)
const NRC = {
  one: 'two tabs press ADVANCE together: exactly one writes',
  stale: 'the other tab is told "The league changed since this screen was loaded" (not a raw error)',
  eq: 'the league advanced exactly one week and equals the local league',
  three: 'three tabs together: exactly one writes, two are told it is stale',
};
areaTest('race', async (A) => {
  const f = await fixture(A, { nh: 0 }), tab2 = adapter(asG(COMM, COMM_EMAIL)), tab3 = adapter(asG(COMM, COMM_EMAIL));
  let m = await f.cur(), R = [];
  await step(A, NRC.one, async () => {
    R = await Promise.allSettled([C.advanceWeek(f.cm, f.lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: f.cache }), C.advanceWeek(tab2, f.lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } })]);
    assert.equal(R.filter((r) => r.status === 'fulfilled').length, 1, 'fulfilled: ' + R.filter((r) => r.status === 'fulfilled').length + '; ' + R.filter((r) => r.status === 'rejected').map((r) => short(r.reason)).join(' || '));
  });
  await step(A, NRC.stale, async () => { const lose = R.filter((r) => r.status === 'rejected'); assert.equal(lose.length, 1); assert.match(String(lose[0].reason.message), /changed since/, short(lose[0].reason)); });
  await step(A, NRC.eq, async () => { assert.equal((await f.cur()).wk, 1); STD.playWeekWith(f.local, [], { humans: [] }); assert.equal(J(await f.rebuilt()), J(f.local)); });
  await step(A, NRC.three, async () => {
    m = await f.cur();
    const R3 = await Promise.allSettled([0, 1, 2].map((i) => C.advanceWeek([f.cm, tab2, tab3][i], f.lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } })));
    const win = R3.filter((r) => r.status === 'fulfilled').length; assert.equal(win, 1, 'fulfilled: ' + win + '; ' + R3.filter((r) => r.status === 'rejected').map((r) => short(r.reason)).join(' || '));
    R3.filter((r) => r.status === 'rejected').forEach((r) => assert.match(String(r.reason.message), /changed since/, short(r.reason)));
    assert.equal((await f.cur()).wk, 2); STD.playWeekWith(f.local, [], { humans: [] }); assert.equal(J(await f.rebuilt()), J(f.local));
  });
});

// ================================================================ AREA: season (the whole season and the playoffs, friends playing by hand)
const NSE = {
  loop: 'every ADVANCE of the season (14 weeks + semifinals + final) equals the local lg-std league, friends playing 80 percent of their games',
  docs: 'the season has 16 week documents (1-0..1-13, 1-100, 1-101) and the meta says done',
};
areaTest('season', async (A) => {
  const f = await fixture(A, { nh: 3 }), { lg, humans, fr } = f, rnd = lcg(f.SEED);
  await step(A, NSE.loop, async () => {
    for (let k = 0; k < 20; k++) {
      const pl = STD.nextGames(f.local); if (pl.kind === 'done') break;
      const wk = C.planWeekNo(pl), hum = [], mm = await f.cur();
      for (let gi = 0; gi < pl.pairs.length; gi++) {
        const [h, a_] = pl.pairs[gi], mine = humans.find((x) => x === h || x === a_); if (mine == null || rnd() < 0.2) continue;
        let pa = Math.floor(rnd() * 45), pb = Math.floor(rnd() * 45); if (pl.kind === 'po' && pa === pb) pb++;
        hum.push({ a: h, b: a_, pa, pb, src: 'sub' }); await f.friendSet(mine, P.sub(lg, 1, wk, mine), f.sub(fr[mine].uid, h, a_, pa, pb, gi));
      }
      const label = 'round ' + (k + 1) + ' (' + pl.kind + ' ' + wk + ')';
      try { await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(mm), picks: {}, mode: 'sim', cache: f.cache }); } catch (e) { e.message = label + ': ' + e.message; throw e; }
      if (pl.kind === 'reg') STD.playWeekWith(f.local, hum, { humans }); else STD.playoffRoundWith(f.local, hum, { humans });
      assert.equal(J(await f.rebuilt()), J(f.local), label + ': the cloud league differs from the local league');
    }
    assert.equal(STD.nextGames(f.local).kind, 'done', 'the local season did not finish');
  });
  await step(A, NSE.docs, async () => {
    const ids = (await f.cm.list('lgs/' + lg + '/weeks')).map((d) => d.id).sort(), want = []; for (let i = 0; i < 14; i++) want.push('1-' + i); want.push('1-100', '1-101');
    assert.equal(J(ids), J(want.sort())); assert.equal((await f.cur()).ph, 'done');
  });
});

// ================================================================ AREA: offseason
const NO = {
  early: 'OFFSEASON is refused before the playoffs are over',
  played: 'the season is played to the end through the real rules (ADVANCE)',
  notme: 'another Google user cannot run the OFFSEASON, and cannot write the hist document',
  run: 'OFFSEASON: one transaction, 8 chunks + hist + meta = 10 writes (9 getAfter lookups); equals the local lg-std offseason',
  hist: 'the hist document of season 1 is stored (champion, runner-up, 8 records) and a friend cannot rewrite it',
  stale: 'a second press with the old screen is refused (stale), nothing written',
  chunks: 'the 8 chunks have a fresh baseline bl and no up lines',
  s2: 'season 2 week 1 advances through the real rules and equals the local league',
};
areaTest('offseason', async (A) => {
  const f = await fixture(A, { nh: 3 }), { lg, humans } = f; let m;
  await step(A, NO.early, async () => { const e0 = expectOf(await f.cur()); await refused(() => C.runOffseason(f.cm, lg, { uid: COMM, expect: e0, cache: f.cache }), 'offseason in week 0', /not over/); });
  await step(A, NO.played, async () => { const fb = await finishSeason(f); assert.equal(fb, false, 'had to fall back to the rules-off writer'); assert.equal((await f.cur()).ph, 'done'); });
  m = await f.cur();
  await step(A, NO.notme, async () => {
    await refused(() => C.runOffseason(f.other, lg, { uid: OTHER, expect: expectOf(m), cache: { weeks: {}, hist: {} } }), 'offseason by another user');
    await denied(() => f.other.set(P.hist(lg, 1), { ch: 0, ru: 1, st: [], t: Date.now() }), 'a stranger writing hist');
  });
  const ok = await step(A, NO.run, async () => {
    const off = await C.runOffseason(f.cm, lg, { uid: COMM, expect: expectOf(m), cache: f.cache });
    STD.offseason(f.local, STD.newCtx());
    assert.equal(off.writes, 10); assert.equal((await f.cur()).season, 2);
    assert.equal(J(await f.rebuilt()), J(f.local), 'after the offseason the cloud league differs from the local league');
  });
  if (ok) {
    await step(A, NO.hist, async () => {
      const h = (await f.cm.get(P.hist(lg, 1))); assert.equal(h.exists, true); assert.equal(h.data.st.length, 8); assert.equal(h.data.ch, f.local.hist[0].ch);
      await denied(() => f.fr[humans[0]].ad.set(P.hist(lg, 1), { ...h.data, t: Date.now() }), 'a friend rewriting hist');
    });
    await step(A, NO.stale, async () => { await refused(() => C.runOffseason(f.cm, lg, { uid: COMM, expect: expectOf(m), cache: f.cache }), 'second offseason press', /changed since/); assert.equal((await f.cur()).season, 2); });
    await step(A, NO.chunks, async () => { for (let i = 0; i < 8; i++) { const d = (await f.cm.get(P.team(lg, i))).data; assert.ok(d.bl && Object.keys(d.bl).length === d.ro.length, 'team ' + i + ': bl'); assert.ok(!('up' in d), 'team ' + i + ' still has up'); } });
    await step(A, NO.s2, async () => {
      await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(await f.cur()), picks: {}, mode: 'sim', cache: f.cache });
      STD.playWeekWith(f.local, [], { humans }); assert.equal((await f.cur()).wk, 1); assert.equal(J(await f.rebuilt()), J(f.local));
    });
  } else for (const n of [NO.hist, NO.stale, NO.chunks, NO.s2]) skip(A, n, 'OFFSEASON failed');
});

// ================================================================ AREA: refusals (what the real rules must refuse)
const NF = {
  page: 'the page refuses another Google user and a spectator (rename, advance)',
  meta: 'a friend, a stranger and a spectator cannot write the meta; the commissioner cannot change meta.commish',
  week: 'a spectator and a friend cannot write a week or a hist document',
  chunk: 'a stranger cannot write a team chunk',
  del: 'nobody deletes the meta, a chunk or a week',
  shape: 'unknown subcollections, extra meta fields, 21 SIM marks and a clock 10 minutes ahead are refused; 20 SIM marks are fine',
};
areaTest('refusals', async (A) => {
  const f = await fixture(A, { nh: 1 }), { lg, t1 } = f, fr = f.fr[t1];
  const gameRow = { a: 0, b: 1, pa: 3, pb: 0, src: 'sim' }, mk = (n) => { const o = []; for (let i = 0; i < n; i++) o.push('1-0-' + (i % 4)); return o; };
  await step(A, NF.page, async () => {
    const e = expectOf(await f.cur());
    await refused(() => C.renameLeague(f.other, lg, { uid: OTHER, expect: e, name: 'MINE' }), 'rename by another user');
    await refused(() => C.advanceWeek(f.watcher, lg, { uid: WATCH, expect: e, picks: {}, mode: 'sim' }), 'advance by a spectator');
  });
  await step(A, NF.meta, async () => {
    const m = await f.cur(), t = Date.now();
    await denied(() => fr.ad.update(P.meta(lg), { hold: true, updatedAt: t }), 'friend writes meta');
    await denied(() => f.other.update(P.meta(lg), { hold: true, updatedAt: t }), 'stranger writes meta');
    await denied(() => f.watcher.update(P.meta(lg), { hold: true, updatedAt: t }), 'spectator writes meta');
    await denied(() => f.cm.update(P.meta(lg), { commish: OTHER, updatedAt: t }), 'commissioner changes commish');
    assert.equal((await f.cur()).commish, COMM); assert.equal((await f.cur()).hold, m.hold);
  });
  await step(A, NF.week, async () => {
    await denied(() => f.watcher.set(P.week(lg, 1, 0), { games: [gameRow], by: WATCH, t: Date.now() }), 'spectator writes a week');
    await denied(() => fr.ad.set(P.week(lg, 1, 0), { games: [gameRow], by: fr.uid, t: Date.now() }), 'friend writes a week');
    await denied(() => fr.ad.set(P.hist(lg, 1), { ch: 0, ru: 1, st: [], t: Date.now() }), 'friend writes hist');
  });
  await step(A, NF.chunk, async () => { await denied(() => f.other.update(P.team(lg, 0), { nm: 'HACKED' }), 'stranger writes a chunk'); });
  await step(A, NF.del, async () => {
    await denied(() => f.cm.del(P.meta(lg)), 'delete meta'); await denied(() => f.cm.del(P.team(lg, 0)), 'delete a chunk');
    await f.cm.set(P.week(lg, 1, 5), { games: [gameRow], by: COMM, t: Date.now() }).catch(() => {});
    await denied(() => f.cm.del(P.week(lg, 1, 5)), 'delete a week');
  });
  await step(A, NF.shape, async () => {
    const t = Date.now();
    await denied(() => f.cm.set('lgs/' + lg + '/junk/1', { x: 1 }), 'unknown subcollection');
    await denied(() => f.cm.update(P.meta(lg), { zzz: 1, updatedAt: t }), 'extra meta field');
    await denied(() => f.cm.update(P.meta(lg), { ovr: mk(21), updatedAt: t }), '21 SIM marks');
    await denied(() => f.cm.update(P.meta(lg), { updatedAt: t + 600000 }), 'a clock 10 minutes ahead');
    await f.cm.update(P.meta(lg), { ovr: mk(20), updatedAt: t }); await f.cm.update(P.meta(lg), { ovr: [], updatedAt: t + 1 });
  });
});

// ================================================================ AREA: rename
const NM = {
  ok: 'RENAME LEAGUE changes meta.nm and updatedAt only',
  bad: 'a name of 41 characters, an empty name and a stale screen are refused by the page',
};
areaTest('rename', async (A) => {
  const f = await fixture(A, { nh: 0 });
  await step(A, NM.ok, async () => {
    const m0 = await f.cur(), r = await C.renameLeague(f.cm, f.lg, { uid: COMM, expect: expectOf(m0), name: '  SUNDAY   LEAGUE ' });
    assert.equal(r.nm, 'SUNDAY LEAGUE'); const m1 = await f.cur(); assert.equal(m1.nm, 'SUNDAY LEAGUE');
    const strip = (m) => { const c = { ...m }; delete c.nm; delete c.updatedAt; return J(c); }; assert.equal(strip(m1), strip(m0)); assert.ok(m1.updatedAt > m0.updatedAt);
  });
  await step(A, NM.bad, async () => {
    const e = expectOf(await f.cur());
    await refused(() => C.renameLeague(f.cm, f.lg, { uid: COMM, expect: e, name: 'X'.repeat(41) }), '41 characters', /40/);
    await refused(() => C.renameLeague(f.cm, f.lg, { uid: COMM, expect: e, name: '   ' }), 'empty name', /name/i);
    await refused(() => C.renameLeague(f.cm, f.lg, { uid: COMM, expect: { ...e, updatedAt: e.updatedAt - 5 }, name: 'OK' }), 'stale screen', /changed since/);
  });
});

// ================================================================ AREA: audit (what a friend may change in his own chunk)
const NA = {
  edit: 'a friend changes a rating in his own chunk and writes the up line; AUDIT says ALL EXPLAINED',
  cr: 'a friend may change cr (credits)',
  rebuild: 'the league rebuilt from the cloud shows the friend\'s new rating',
  bl: 'a friend cannot change the baseline bl',
  nm: 'a friend may rename his team (0.13) but cannot change the chunk id or write a field the rules do not know',
  len: 'a friend cannot remove a player (the roster size must stay)',
  other: 'a friend cannot change another team\'s chunk, nor a team without an owner',
  up201: 'a friend cannot write more than 200 up lines',
  comm: 'the commissioner can rewrite a chunk (a new baseline)',
};
areaTest('audit', async (A) => {
  const f = await fixture(A, { nh: 2 }), { lg, t1, t2 } = f, fr = f.fr[t1];
  const d = (await f.cm.get(P.team(lg, t1))).data, q = d.ro[0], key = C.STD_RULES.ratingKeys[q.ps][0], to = Math.round((q.rt[key] + 0.3) * 10) / 10;
  const okEdit = await step(A, NA.edit, async () => {
    await fr.ad.update(P.team(lg, t1), { ro: d.ro.map((x, i) => i === 0 ? { ...x, rt: { ...x.rt, [key]: to } } : x), up: [{ s: 2, w: 0, id: q.id, k: key, from: q.rt[key], to }] });
    const au = C.auditTeam((await f.cm.get(P.team(lg, t1))).data, C.STD_RULES, d.bl);
    assert.equal(au.changes.length, 1); assert.equal(au.changes[0].explained, true); assert.equal(au.unmatched.length, 0);
  });
  await step(A, NA.cr, async () => { const cr = typeof d.cr === 'number' ? d.cr + 1 : d.cr; await fr.ad.update(P.team(lg, t1), { cr }); assert.equal((await f.cm.get(P.team(lg, t1))).data.cr, cr); });
  if (okEdit) await step(A, NA.rebuild, async () => { const L = await f.rebuilt(); assert.equal(L.teams[t1].ro[0].rt[key], to); });
  else skip(A, NA.rebuild, 'the friend edit failed');
  await step(A, NA.bl, async () => { await denied(() => fr.ad.update(P.team(lg, t1), { bl: {} }), 'friend changes bl'); });
  await step(A, NA.nm, async () => { await fr.ad.update(P.team(lg, t1), { nm: 'RENAMED' }); await denied(() => fr.ad.update(P.team(lg, t1), { nm: '' }), 'friend gives his team an empty name'); await denied(() => fr.ad.update(P.team(lg, t1), { id: '9' }), 'friend changes the chunk id'); await denied(() => fr.ad.update(P.team(lg, t1), { zzz: 1 }), 'friend writes an unknown field'); });
  await step(A, NA.len, async () => { await denied(() => fr.ad.update(P.team(lg, t1), { ro: d.ro.slice(1) }), 'friend removes a player'); });
  await step(A, NA.other, async () => {
    await denied(() => fr.ad.update(P.team(lg, t2), { up: [] }), 'friend touches another human team');
    const free = [0, 1, 2, 3, 4, 5, 6, 7].find((i) => !f.humans.includes(i)); await denied(() => fr.ad.update(P.team(lg, free), { up: [] }), 'friend touches a team without an owner');
  });
  await step(A, NA.up201, async () => { const up = []; for (let i = 0; i < 201; i++) up.push({ s: 1, w: 0, id: q.id, k: key, from: 1, to: 2 }); await denied(() => fr.ad.update(P.team(lg, t1), { up }), '201 up lines'); });
  await step(A, NA.comm, async () => { await f.cm.update(P.team(lg, t1), { bl: d.bl, up: [] }); assert.equal((await f.cm.get(P.team(lg, t1))).data.up.length, 0); });
});


// ================================================================ AREA: joining (HQ 0.6: MY LEAGUES list and CLOSE JOINING; needs the hq06 candidate)
const NJ = {
  list: 'a commissioner lists exactly his own leagues (where commish == uid) and nobody else\'s',
  other: 'the other commissioner lists exactly his own league',
  nofilter: 'a list WITHOUT the commish filter is refused (also a filter on another uid, or on another field)',
  anon: 'a non-Google user cannot list (even with his own uid in the filter)',
  open: 'joining open: a new friend takes a slot',
  close: 'the commissioner closes joining (opts.closed true, one meta update)',
  refuse: 'joining closed: a NEW slot is refused (a friend; and the commissioner for himself)',
  keep: 'joining closed: existing slots still play, send, upgrade, change by the commissioner, take over by email, and leave',
  rejoin: 'joining closed: after leaving, a new create is refused again (a create is a create)',
  only: 'only the commissioner can set opts.closed (another Google user, a friend with a slot, a spectator, an unsigned user)',
  reopen: 'reopening lets a new slot in',
};
areaTest('joining', async (A) => {
  const f = await fixture(A, { nh: 3 }), { lg, t1, t2, t3, fr } = f;
  const freeIdx = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => !f.humans.includes(i));
  const slot = (uid, nm, g = null) => ({ uid, g, nm, since: Date.now() });
  const codesOf = async (uid) => {   // withSecurityRulesDisabled returns nothing in the real library: collect into an outer variable
    const out = [];
    await env.withSecurityRulesDisabled(async (c) => {
      const s = await X.getDocs(X.collection(c.firestore(), 'leagueCodes'));
      s.docs.forEach((d) => { if (d.data().commish === uid) out.push(d.id + ':' + d.data().lg); });
    });
    return out.sort();
  };
  const q = (db, field, value) => X.getDocs(X.query(X.collection(db, 'leagueCodes'), X.where(field, '==', value)));

  await step(A, NJ.list, async () => {
    const p2 = C.planCreate('JOINING TWO', COMM); await C.createLeague(f.cm, p2);
    const mine = await C.myCloudLeagues(f.cm, COMM), want = await codesOf(COMM);
    assert.ok(want.length >= 2, 'test setup: the commissioner should own at least two leagues, found ' + want.length);
    assert.equal(J(mine.map((r) => r.code + ':' + r.lg).sort()), J(want), 'the list is not exactly the commissioner\'s own leagues');
    assert.ok(mine.some((r) => r.lg === lg) && mine.some((r) => r.lg === p2.lg));
    assert.equal(mine.find((r) => r.lg === p2.lg).nm, 'JOINING TWO', 'the league name from the meta');
  });
  await step(A, NJ.other, async () => {
    const po = C.planCreate('OTHERS LEAGUE', OTHER); await C.createLeague(f.other, po);
    const mine = await C.myCloudLeagues(f.other, OTHER);
    assert.equal(J(mine.map((r) => r.code + ':' + r.lg).sort()), J(await codesOf(OTHER)));
    assert.equal(mine.length, 1); assert.equal(mine[0].lg, po.lg);
    assert.ok(!(await C.myCloudLeagues(f.cm, COMM)).some((r) => r.lg === po.lg), 'the other league leaked into the commissioner\'s list');
  });
  await step(A, NJ.nofilter, async () => {
    const db = asG(COMM, COMM_EMAIL);
    await denied(() => X.getDocs(X.collection(db, 'leagueCodes')), 'list without a filter');
    await denied(() => q(db, 'commish', OTHER), 'a filter on the other commissioner\'s uid');
    await denied(() => q(db, 'lg', lg), 'a filter on lg');
    await denied(() => f.cm.list('leagueCodes'), 'list through the adapter');
  });
  await step(A, NJ.anon, async () => {
    await denied(() => q(asAnon(WATCH), 'commish', WATCH), 'anonymous list with his own uid');
    await denied(() => q(asAnon(COMM), 'commish', COMM), 'anonymous token carrying the commissioner uid');
    await denied(() => q(env.unauthenticatedContext().firestore(), 'commish', COMM), 'unsigned list');
  });
  const late = (n) => ({ uid: 'lateFriendUid' + n + 'XXXXXXXXXX', ad: null });
  const L1 = late(1), L2 = late(2), L3 = late(3); [L1, L2, L3].forEach((x) => { x.ad = adapter(asAnon(x.uid)); });
  await step(A, NJ.open, async () => {
    await L1.ad.set(P.slot(lg, freeIdx[0]), slot(L1.uid, 'LATE ONE'));
    assert.equal((await f.cm.get(P.slot(lg, freeIdx[0]))).data.uid, L1.uid);
  });
  let closedOk = await step(A, NJ.close, async () => {
    const m0 = await f.cur(), w = await C.setJoining(f.cm, lg, { uid: COMM, expect: expectOf(m0), closed: true });
    assert.equal(w.opts.closed, true); const m1 = await f.cur(); assert.equal(m1.opts.closed, true); assert.ok(m1.updatedAt > m0.updatedAt);
    const strip = (m) => { const c = { ...m }; delete c.opts; delete c.updatedAt; return J(c); }; assert.equal(strip(m1), strip(m0), 'something else in the meta changed');
  });
  if (!closedOk) { note(A, 'closing through the page code failed -> opts.closed was set with the rules off so the next steps can still run'); const m = await f.cur(); await adminSet(P.meta(lg), { ...m, opts: { ...(m.opts || {}), closed: true }, updatedAt: C.nextStamp(m.updatedAt) }); }
  await step(A, NJ.refuse, async () => {
    await denied(() => L2.ad.set(P.slot(lg, freeIdx[1]), slot(L2.uid, 'TOO LATE')), 'a new slot while closed');
    assert.equal((await f.cm.get(P.slot(lg, freeIdx[1]))).exists, false);
    await denied(() => C.takeSlot(f.cm, lg, freeIdx[1], COMM, 'COMMISH'), 'the commissioner taking an open team while closed');
  });
  let leftOk = false;
  await step(A, NJ.keep, async () => {
    // existing slot: send a result, upgrade (the up line and a credit), the commissioner edits a slot and plays the week
    await fr[t1].ad.set(P.sub(lg, 1, 0, t1), f.sub(fr[t1].uid, t1, t2, 21, 14, 0));
    const d = (await f.cm.get(P.team(lg, t1))).data, cr = typeof d.cr === 'number' ? d.cr + 1 : d.cr;
    await fr[t1].ad.update(P.team(lg, t1), { cr });
    assert.equal((await f.cm.get(P.team(lg, t1))).data.cr, cr, 'credits could not be written while closed');
    const cur = (await f.cm.get(P.slot(lg, t2))).data; await C.saveSlot(f.cm, lg, t2, cur, { nm: 'F2 EDITED', g: OTHER_EMAIL });
    assert.equal((await f.cm.get(P.slot(lg, t2))).data.nm, 'F2 EDITED');
    await adapter(asG(OTHER, OTHER_EMAIL)).update(P.slot(lg, t2), { ...(await f.cm.get(P.slot(lg, t2))).data, uid: OTHER });
    assert.equal((await f.cm.get(P.slot(lg, t2))).data.uid, OTHER, 'the takeover by the verified email was refused while closed');
    const m = await f.cur(); await C.advanceWeek(f.cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: f.cache });
    assert.equal((await f.cur()).wk, 1, 'ADVANCE did not move the week while closed');
    await fr[t3].ad.del(P.slot(lg, t3)); leftOk = true;
    assert.equal((await f.cm.get(P.slot(lg, t3))).exists, false, 'leaving did not work while closed');
  });
  await step(A, NJ.rejoin, async () => {
    assert.ok(leftOk, 'the previous step did not get as far as leaving');
    await denied(() => fr[t3].ad.set(P.slot(lg, t3), slot(fr[t3].uid, 'BACK AGAIN')), 'a returning friend while closed');
  });
  await step(A, NJ.only, async () => {
    const m = await f.cur(), open = { ...m, opts: { ...(m.opts || {}), closed: false }, updatedAt: C.nextStamp(m.updatedAt) };
    await denied(() => adapter(asG(OTHER, OTHER_EMAIL)).update(P.meta(lg), open), 'another Google user reopening');
    await denied(() => fr[t1].ad.update(P.meta(lg), open), 'a friend with a slot reopening');
    await denied(() => f.watcher.update(P.meta(lg), open), 'a spectator reopening');
    await denied(() => adapter(env.unauthenticatedContext().firestore()).update(P.meta(lg), open), 'an unsigned user reopening');
    await denied(() => adapter(asAnon(COMM)).update(P.meta(lg), open), 'an anonymous token carrying the commissioner uid');
    assert.equal((await f.cur()).opts.closed, true, 'joining was reopened by somebody who must not');
  });
  await step(A, NJ.reopen, async () => {
    const m = await f.cur(); await C.setJoining(f.cm, lg, { uid: COMM, expect: expectOf(m), closed: false });
    assert.equal((await f.cur()).opts.closed, false);
    await L2.ad.set(P.slot(lg, freeIdx[1]), slot(L2.uid, 'NOW IN'));
    assert.equal((await f.cm.get(P.slot(lg, freeIdx[1]))).data.uid, L2.uid);
    await fr[t3].ad.set(P.slot(lg, t3), slot(fr[t3].uid, 'BACK AGAIN'));
    assert.equal((await f.cm.get(P.slot(lg, t3))).exists, true);
  });
});


// ================================================================ AREAS: big32, big60, bigprobe, bigold (HQ 0.7: the new layout, one league document + one document per HUMAN team)
const NB = {
  create: 'createLeague: ONE batch of 2 documents (the league document with ALL computer teams + the code), no team documents, layout 2, n teams',
  rebuild: 'the league rebuilt from the league document equals lg-std makeLeague(seed, shape) byte for byte',
  spectate: 'a spectator can read the league document and list teams (none yet)',
  take: 'a friend takes the LAST team (slot n-1): the page\'s transaction writes his slot and his own team document; the league document is untouched',
  own: 'the friend can change his own team document (ro, up, cr, and from 0.13 nm, lk, lo, pb, yp, pv, stx) and nothing else about it (id, bl, an unknown field)',
  other: 'the friend cannot create or change any other team document',
  league: 'the friend cannot write the league document (update, set), nor can an anonymous spectator or another Google user',
  past: 'slot n (one past the end) is refused: for a friend, for the commissioner, and as a team document',
  taken: 'a second friend cannot take a team that is taken, and cannot change his slot',
  advance: 'the commissioner\'s first ADVANCE writes the week and the league document (the taken team leaves ts); a friend\'s result is read',
  season: 'the whole season plays through ADVANCE and equals the same season played locally with lg-std',
  offseason: 'OFFSEASON writes the league document, his team document and the history; the rosters equal the local lg-std offseason',
  nochange: 'the commissioner cannot change lay or n of a league (a league cannot be converted or resized)',
  free: 'FREE (commissioner) puts the team back in the league document and deletes his team document and slot',
  orphan: 'after he LEFT (deleted his own slot) his document is an orphan: the next advance moves the team back into the league document and deletes it',
};
// Firestore returns map keys in its own (sorted) order: compare with sorted keys
const sk = (x) => Array.isArray(x) ? x.map(sk) : (x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, sk(x[k])])) : x);
async function bigCase(A, label, spec, n) {
  const SEED = 777000 + n; C.ENV.rs = () => SEED;
  const cm = adapter(asG(COMM, COMM_EMAIL)), watcher = adapter(asAnon(WATCH)), other = adapter(asG(OTHER, OTHER_EMAIL));
  const FR = 'friendUidBig' + n + 'AAAAAAAA', FR2 = 'friendUidBig' + n + 'BBBBBBBB', fr = adapter(asAnon(FR)), fr2 = adapter(asAnon(FR2));
  const last = n - 1, plan = PLAN2('BIG ' + label, COMM, spec), lg = plan.lg;
  const shape = spec ? STD.shapeOf(spec).shape : null;
  const mk = () => { const L = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), shape); L.nm = plan.name; return L; };
  const cur = async () => (await cm.get(P.meta(lg))).data;
  const rebuilt = async () => { const m = await cur(), p = await C.readParts(cm, lg, m, { weeks: {}, hist: {} }); return C.buildLeague(m, p.teamDocs, p.weeks, p.hist); };
  const ok = await step(A, NB.create, async () => {
    await C.createLeague(cm, plan); assert.equal(plan.done, true);
    const m = await cur(); assert.equal(m.lay, 2); assert.equal(m.n, n); assert.equal(m.commish, COMM); assert.equal(Object.keys(m.ts).length, n);
    assert.equal((await cm.list('lgs/' + lg + '/teams')).length, 0, 'there should be no team document yet');
    const c = await C.readCode(cm, plan.code); assert.equal(c.lg, lg);
    note(A, 'league document of the ' + label + ' league: about ' + J(m).length + ' bytes as JSON (Firestore document limit 1,048,576)');
  });
  if (!ok) { for (const k of Object.keys(NB)) if (k !== 'create') skip(A, NB[k], 'createLeague failed'); return; }
  await step(A, NB.rebuild, async () => { assert.equal(J(sk(await rebuilt())), J(sk(mk()))); });
  await step(A, NB.spectate, async () => {
    assert.equal((await watcher.get(P.meta(lg))).exists, true);
    assert.equal((await watcher.list('lgs/' + lg + '/teams')).length, 0);
  });
  const took = await step(A, NB.take, async () => {
    const m0 = J(await cur());
    await C.takeSlot(fr, lg, last, FR, 'MIKE');
    assert.equal((await cm.get(P.slot(lg, last))).data.uid, FR); assert.equal((await cm.get(P.team(lg, last))).exists, true, 'his team document is missing');
    assert.equal(J(await cur()), m0, 'the league document changed');
  });
  if (took) {
    await step(A, NB.own, async () => {
      const d = (await cm.get(P.team(lg, last))).data, cr = typeof d.cr === 'number' ? d.cr + 1 : 1;
      await fr.update(P.team(lg, last), { cr, up: [] });
      assert.equal((await cm.get(P.team(lg, last))).data.cr, cr);
      await denied(() => fr.update(P.team(lg, last), { zzz: 'HACK' }), 'a new unknown field on his team');
      await denied(() => fr.update(P.team(lg, last), { id: '0' }), 'changing his id');
      await denied(() => fr.update(P.team(lg, last), { bl: 'x' }), 'changing bl');
    });
    await step(A, NB.other, async () => {
      const m = await cur(), doc0 = C.humanDocOf(m.ts['0'], C.rulesOf(m));
      await denied(() => fr.set(P.team(lg, 0), doc0), 'creating the team document of team 0');
      await denied(() => fr.set(P.team(lg, last - 1), C.humanDocOf(m.ts[String(last - 1)], C.rulesOf(m))), 'creating the team document of another team');
      const mine = (await cm.get(P.team(lg, last))).data;
      await denied(() => fr2.set(P.team(lg, last), mine), 'a stranger overwriting his team document');
      await denied(() => fr2.update(P.team(lg, last), { up: [] }), 'a stranger updating his team document');
      await denied(() => other.set(P.team(lg, 0), doc0), 'another Google user creating team 0');
    });
  } else { skip(A, NB.own, 'the take step failed'); skip(A, NB.other, 'the take step failed'); }
  await step(A, NB.league, async () => {
    const m = await cur(), bump = { ...m, updatedAt: C.nextStamp(m.updatedAt) };
    await denied(() => fr.update(P.meta(lg), { wk: 1 }), 'a friend updating the league document');
    await denied(() => fr.set(P.meta(lg), bump), 'a friend setting the league document');
    await denied(() => other.set(P.meta(lg), bump), 'another Google user setting the league document');
    await denied(() => watcher.update(P.meta(lg), { wk: 1 }), 'a spectator updating the league document');
    await denied(() => fr.update(P.meta(lg), { ts: {} }), 'a friend emptying ts');
  });
  await step(A, NB.past, async () => {
    const slot = (u) => ({ uid: u, g: null, nm: 'X', since: Date.now() });
    await denied(() => fr2.set(P.slot(lg, n), slot(FR2)), 'a friend taking slot ' + n);
    await denied(() => fr2.set(P.slot(lg, n + 5), slot(FR2)), 'a friend taking slot ' + (n + 5));
    await denied(() => cm.set(P.slot(lg, n), slot(COMM)), 'the commissioner creating slot ' + n);
    const m = await cur(), one = C.humanDocOf(m.ts['0'], C.rulesOf(m)); one.id = String(n);
    await denied(() => cm.set(P.team(lg, n), one), 'the commissioner creating a team document ' + n);
    await refused(() => C.takeSlot(fr2, lg, n, FR2, 'EVE'), 'the page code taking slot ' + n, /teams 1 to/);
  });
  await step(A, NB.taken, async () => {
    await denied(() => C.takeSlot(fr2, lg, last, FR2, 'EVE'), 'taking a taken team');
    await denied(() => fr2.set(P.slot(lg, last), { uid: FR2, g: null, nm: 'EVE', since: Date.now() }), 'overwriting his slot');
    assert.equal((await cm.get(P.slot(lg, last))).data.uid, FR);
  });
  const cache = { weeks: {}, hist: {} };
  await step(A, NB.advance, async () => {
    // his game of week 1, if any, is sent by his phone
    const m = await cur(), L = mk(), pr = L.sch[0];
    let gi = -1; for (let g = 0; g < pr.length; g++) if (pr[g][0] === last || pr[g][1] === last) gi = g;
    if (gi >= 0) await fr.set(P.sub(lg, m.season, 0, last), { a: pr[gi][0], b: pr[gi][1], pa: 21, pb: 14, uid: FR, t: Date.now(), gi });
    const r = await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache });
    assert.equal(r.kind, 'advanced'); const m2 = await cur(); assert.equal(m2.wk, 1);
    assert.equal(m2.ts[String(last)], undefined, 'his team is still in the league document'); assert.equal(Object.keys(m2.ts).length, n - 1);
    assert.equal((await cm.get(P.team(lg, last))).exists, true);
  });
  const local = mk(); let wkNo = 0;
  const humans = [last];
  await step(A, NB.season, async () => {
    // the local twin plays the same season (his game of week 1 was a hand result 21:14; from there on the engine plays his team too)
    let k = 0;
    for (; k < 60; k++) {
      const m = await cur(); if (m.ph === 'done') break;
      await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache });
    }
    assert.ok(k > 5 && k < 60, 'the season did not end after ' + k + ' advances');
    const L = await rebuilt(); assert.ok(L.po && L.po.ch != null, 'no champion');
    assert.equal(L.ph, 'done'); note(A, label + ': the season ended after ' + (k + 1) + ' advances in total');
  });
  await step(A, NB.offseason, async () => {
    const m = await cur(), before = (await cm.get(P.team(lg, last))).data, hr = J(before.ro);
    const r = await C.runOffseason(cm, lg, { uid: COMM, expect: expectOf(m), cache });
    const m2 = await cur(); assert.equal(m2.season, 2); assert.equal(m2.wk, 0); assert.equal(m2.ph, 'reg');
    assert.equal((await cm.get(P.hist(lg, 1))).exists, true, 'no history document');
    assert.equal(r.writes, 3, 'offseason writes: ' + r.writes);
    assert.notEqual(J((await cm.get(P.team(lg, last))).data.ro), hr, 'his roster did not change');
    assert.equal(Object.keys(m2.ts).length, n - 1, 'ts has ' + Object.keys(m2.ts).length + ' teams');
    const L2 = await rebuilt(); assert.equal(L2.teams.length, n); assert.equal(L2.ssn, 2);
    const m3 = await cur(); const r2 = await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m3), picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } });
    assert.equal(r2.kind, 'advanced');
  });
  await step(A, NB.nochange, async () => {
    const m = await cur();
    await denied(() => cm.update(P.meta(lg), { ...m, lay: 1, updatedAt: C.nextStamp(m.updatedAt) }), 'lay changed to 1');
    await denied(() => cm.update(P.meta(lg), { ...m, n: n + 2, updatedAt: C.nextStamp(m.updatedAt) }), 'n changed');
    await denied(() => cm.update(P.meta(lg), { ...m, n: n - 1, updatedAt: C.nextStamp(m.updatedAt) }), 'n made smaller');
  });
  await step(A, NB.free, async () => {
    await C.freeSlot(cm, lg, last);
    const m = await cur(); assert.ok(m.ts[String(last)], 'the team is not back in the league document'); assert.equal(Object.keys(m.ts).length, n);
    assert.equal((await cm.get(P.team(lg, last))).exists, false); assert.equal((await cm.get(P.slot(lg, last))).exists, false);
  });
  await step(A, NB.orphan, async () => {
    await C.takeSlot(fr2, lg, last, FR2, 'EVE');
    assert.equal((await cm.get(P.team(lg, last))).exists, true);
    { const m0 = await cur(); await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m0), picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } }); assert.equal((await cur()).ts[String(last)], undefined, 'the advance did not drop his team from the league document'); }
    await fr2.del(P.slot(lg, last));                       // he leaves: his phone can only delete his own slot
    assert.equal((await cm.get(P.team(lg, last))).exists, true, 'the team document should still be there until the next advance');
    const p = await C.readParts(cm, lg, await cur(), { weeks: {}, hist: {} }); assert.equal(p.teamDocs.length, n, 'the orphan team must still read');
    const m = await cur(); await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } });
    const m2 = await cur(); assert.ok(m2.ts[String(last)], 'the orphan did not move back into the league document'); assert.equal((await cm.get(P.team(lg, last))).exists, false, 'the orphan document was not deleted');
  });
}
areaTest('big32', (A) => bigCase(A, 'NFL 32', 'NFL', 32));
areaTest('big60', (A) => bigCase(A, 'COLLEGE 60', 'COLLEGE', 60));

// how many human teams can ONE offseason batch hold? (a batch may do 20 lookups; each human team document costs one). A PROBE: it reports, it does not fail the run.
areaTest('bigprobe', async (A) => {
  const HN = 20, SEED = 990011; C.ENV.rs = () => SEED;
  const cm = adapter(asG(COMM, COMM_EMAIL)), plan = PLAN2('BIG PROBE', COMM, 'NFL'), lg = plan.lg, cache = { weeks: {}, hist: {} };
  const cur = async () => (await cm.get(P.meta(lg))).data;
  await step(A, 'a 32-team league with ' + HN + ' human teams: create, take, play a season', async () => {
    await C.createLeague(cm, plan);
    for (let i = 0; i < HN; i++) { const u = 'probeFriend' + i + 'XXXXXXXXXXXX'; await C.takeSlot(adapter(asAnon(u)), lg, 31 - i, u, 'P' + i); }
    for (let k = 0; k < 60; k++) { const m = await cur(); if (m.ph === 'done') break; await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache }); }
    assert.equal((await cur()).ph, 'done');
  });
  let m = await cur().catch(() => null);
  if (m && m.ph === 'done') {
    for (const tries of [1]) {
      let res; try { const r = await C.runOffseason(cm, lg, { uid: COMM, expect: expectOf(m), cache }); res = 'WORKED (' + r.writes + ' writes)'; } catch (e) { res = 'REFUSED: ' + short(e).slice(0, 300); }
      note(A, 'PROBE: ONE offseason with ' + HN + ' human teams in a 32-team league: ' + res + (/WORKED/.test(res) ? '' : '  -> the next chat must split the offseason into 2 batches'));
    }
  }
});

// an old 8-team league (one document per team) next to the new layout
areaTest('bigold', async (A) => {
  C.ENV.rs = () => 6006;
  const cm = adapter(asG(COMM, COMM_EMAIL)), fr = adapter(asAnon('oldFriendUid00000001')), plan = C.planCreate('OLD EIGHT', COMM), lg = plan.lg;
  const cur = async () => (await cm.get(P.meta(lg))).data;
  await step(A, 'an old league is still 10 documents (league, 8 team chunks, code) with no lay, n or ts', async () => {
    await C.createLeague(cm, plan); const m = await cur();
    assert.equal(m.lay, undefined); assert.equal(m.n, undefined); assert.equal(m.ts, undefined);
    assert.equal((await cm.list('lgs/' + lg + '/teams')).length, 8);
  });
  await step(A, 'a friend takes a team in an old league: only a slot is written; his own chunk fields work as before (cr, up)', async () => {
    await C.takeSlot(fr, lg, 3, 'oldFriendUid00000001', 'OLDMIKE');
    assert.equal((await cm.get(P.slot(lg, 3))).exists, true);
    const d = (await cm.get(P.team(lg, 3))).data; await fr.update(P.team(lg, 3), { cr: (typeof d.cr === 'number' ? d.cr : 0) + 1 });
    await denied(() => fr.update(P.team(lg, 4), { cr: 9 }), 'a friend changing another chunk');
  });
  await step(A, 'slot 8 is refused in an old league, and an old league cannot be turned into layout 2', async () => {
    await denied(() => fr.set(P.slot(lg, 8), { uid: 'oldFriendUid00000001', g: null, nm: 'X', since: Date.now() }), 'slot 8');
    const m = await cur(); await denied(() => cm.update(P.meta(lg), { ...m, lay: 2, n: 8, v: 2, ts: {}, rtd: [], updatedAt: C.nextStamp(m.updatedAt) }), 'old league converted');
  });
  await step(A, 'an old league advances a week with 2 writes', async () => {
    const m = await cur(), r = await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache: { weeks: {}, hist: {} } });
    assert.equal(r.writes, 2); assert.equal((await cur()).wk, 1);
  });
});

// ================================================================ AREA: parity (HQ 0.13 = P1: a phone-style league with EVERYTHING on, through the 0.13 rules)
const NPA = {
  create: 'createLeague accepts a phone-style league document: inj, hurt, cx-free NFL shape, personalities (sty) and wardrobes (lo) in ts',
  take: 'a friend takes a team: his own document carries the look and personality of the team',
  own: 'the owner writes his name, colors, wardrobe, playbook (40 plays), YOUR PLAYERS, pv, options, credits and upgrades',
  ownno: 'the owner cannot write sty, ed, cf, id, bl, an unknown key, a 41st play, a 7-key stx, a 3-key lo',
  other: 'another friend cannot write the first friend\'s wardrobe or playbook; a spectator cannot either',
  meta: 'the commissioner writes inj and hurt; a bad inj, a hurt map over 64 teams and a 5-key cx are refused; nobody else writes them',
  advance: 'six ADVANCEs with injuries: meta.hurt follows the engine, and the rebuilt league equals the local twin (who is out, field for field)',
  offseason: 'the offseason: injuries cleared, the human team gets yp and pv and keeps his name, wardrobe and playbook',
};
areaTest('parity', async (A) => {
  const SEED = 777001; C.ENV.rs = () => SEED;
  const FR = 'parityFriendUid0001', FR2 = 'parityFriendUid0002', last = 5;
  const cm = adapter(asG(COMM, COMM_EMAIL)), fr = adapter(asAnon(FR)), fr2 = adapter(asAnon(FR2)), watcher = adapter(asAnon(WATCH));
  const WD = (c) => ({ helmet: [{ shell: c, stripe: '#ffffff', mask: '#cfd3dc', logo: '#ffffff', n: 'HOME', a: 1 }, { shell: '#123456', stripe: c, mask: '#cfd3dc', logo: c, n: 'MINE', o: 1 }],
    jersey: [{ main: c, trim: '#ffffff', number: '#ffffff', n: 'HOME', a: 1 }, { main: '#123456', trim: c, number: '#ffffff', sleeve: '#ffcc00', n: 'MINE', o: 1 }],
    pants: [{ main: c, stripe: '#ffffff', n: 'HOME', a: 1 }, { main: '#ffffff', stripe: c, n: 'MINE', o: 1 }], socks: [{ main: c, stripe: '#ffffff', n: 'HOME', a: 1 }, { main: c, stripe: '#000000', n: 'MINE', o: 1 }],
    sel: { helmet: 1, jersey: 1, pants: 0, socks: 1 }, gloves: '#ffffff', shoes: '#111111' });
  const STY = { pass: 0.18, tend: 0.9, depth: 0.8, aggr: 0.5, two: 0.2, tempo: 0.87, hurry: 0.3, blitz: 0 };
  const mk = () => { const L = STD.makeLeague(SEED, C.STD_RULES, STD.newCtx(), STD.shapeOf('NFL').shape); L.nm = 'PARITY';
    L.teams.forEach((t, i) => { if (i % 3 === 0) t.sty = Object.assign({}, STY); if (i % 4 === 1) t.lo = { wd: WD('#' + (100000 + i * 7919).toString(16).slice(0, 6).padStart(6, '0')) }; });
    STD.setInjuries(L, 'NORMAL'); return L; };
  const L0 = mk(), plan = C.planOf(L0, COMM, C.ENV.lg(), Date.now(), 2), lg = plan.lg;
  const cur = async () => (await cm.get(P.meta(lg))).data;
  const cache = { weeks: {}, hist: {} };
  const ok = await step(A, NPA.create, async () => {
    await C.createLeague(cm, plan); const m = await cur();
    assert.equal(m.inj, 'NORMAL'); assert.deepEqual(m.hurt, {}); assert.ok(m.ts['0'].sty && m.ts['1'].lo && m.ts['1'].lo.wd.jersey[1].sleeve === '#ffcc00', 'sty / lo missing in ts');
    assert.equal(m.ts['2'].sty, undefined);
  });
  const me = adapter(asAnon(FR));
  if (ok) await step(A, NPA.take, async () => {
    await C.takeSlot(me, lg, last, FR, 'ANNE'); const d = (await cm.get(P.team(lg, last))).data;
    assert.equal(J(d.lo), J(L0.teams[last].lo || undefined)); assert.equal(J(d.sty), J(L0.teams[last].sty || undefined));
  }); else skip(A, NPA.take, 'create failed');
  const plays = (n) => Array.from({ length: n }, (_, i) => ({ name: 'P' + i, p: [0, 1, 2, 3, 4].map((k) => ({ x: -1, y: 5 + k, t: 'go', d: 22, f: 0 })) }));
  await step(A, NPA.own, async () => {
    const ys = C.yourSet({ a: ['QB', 'A B', 30, 7.1] }, L0.teams[last], 1);
    await me.update(P.team(lg, last), { nm: 'ANNES TEAM', lk: { c: '#112233', d: '#ffffff' }, lo: { wd: WD('#112233') }, pb: { plays: plays(40), libv: 3 },
      yp: C.encYp(ys.yp), pv: ys.pv, stx: { relief: 1, drv: 1 }, cr: 4, up: [] });
    const d = (await cm.get(P.team(lg, last))).data; assert.equal(d.pb.plays.length, 40); assert.equal(d.nm, 'ANNES TEAM'); assert.equal(d.stx.relief, 1);
  });
  await step(A, NPA.ownno, async () => {
    const d0 = (await cm.get(P.team(lg, last))).data;
    await denied(() => me.update(P.team(lg, last), { sty: { pass: 1 } }), 'the owner changing his personality');
    await denied(() => me.update(P.team(lg, last), { ed: 9 }), 'the owner changing the edge');
    await denied(() => me.update(P.team(lg, last), { cf: 1 }), 'the owner changing the conference');
    await denied(() => me.update(P.team(lg, last), { id: '6' }), 'the owner changing the id');
    await denied(() => me.update(P.team(lg, last), { bl: {} }), 'the owner changing the baseline');
    await denied(() => me.update(P.team(lg, last), { zzz: 1 }), 'an unknown key');
    await denied(() => me.update(P.team(lg, last), { pb: { plays: plays(41), libv: 3 } }), 'a 41st play');
    await denied(() => me.update(P.team(lg, last), { stx: { a: 1, b: 1, c: 1, d: 1, e: 1, f: 1, g: 1 } }), 'a 7-key stx');
    await denied(() => me.update(P.team(lg, last), { lo: { wd: {}, x: 1, y: 2 } }), 'a 3-key lo');
    await denied(() => me.update(P.team(lg, last), { lk: { c: 'x'.repeat(20), d: '#fff' } }), 'a colour of 20 characters');
    assert.equal(J((await cm.get(P.team(lg, last))).data.ed), J(d0.ed));
  });
  await step(A, NPA.other, async () => {
    await denied(() => fr2.update(P.team(lg, last), { lo: { wd: WD('#445566') } }), 'another friend writing the wardrobe');
    await denied(() => fr2.update(P.team(lg, last), { pb: { plays: plays(2), libv: 3 } }), 'another friend writing the playbook');
    await denied(() => watcher.update(P.team(lg, last), { pb: { plays: plays(2), libv: 3 } }), 'a spectator writing the playbook');
    { const m = await cur(); await denied(() => me.set(P.team(lg, 6), C.humanDocOf(m.ts['6'], C.rulesOf(m))), 'the owner creating a team document of a computer team'); }
  });
  await step(A, NPA.meta, async () => {
    const m = await cur(), nx = () => C.nextStamp(m.updatedAt);
    await denied(() => cm.set(P.meta(lg), { ...m, inj: 'BAD', updatedAt: nx() }), 'inj BAD');
    const big = {}; for (let i = 0; i < 65; i++) big['t' + i] = {};
    await denied(() => cm.set(P.meta(lg), { ...m, hurt: big, updatedAt: nx() }), 'hurt over 64');
    await denied(() => cm.set(P.meta(lg), { ...m, cx: { a: 1, b: 1, c: 1, d: 1, e: 1 }, updatedAt: nx() }), 'cx with 5 keys');
    await denied(() => cm.set(P.meta(lg), { ...m, zzz: 1, updatedAt: nx() }), 'an unknown key in the league document');
    await denied(() => me.update(P.meta(lg), { inj: 'LOW' }), 'the owner writing the injury setting');
    await cm.set(P.meta(lg), { ...m, inj: 'LOW', hurt: {}, updatedAt: nx() }); assert.equal((await cur()).inj, 'LOW');
    const m2 = await cur(); await cm.set(P.meta(lg), { ...m2, inj: 'NORMAL', hurt: {}, updatedAt: C.nextStamp(m2.updatedAt) }); assert.equal((await cur()).inj, 'NORMAL');
  });
  const twin = mk(); twin.teams[last].nm = 'ANNES TEAM';
  await step(A, NPA.advance, async () => {
    for (let k = 0; k < 6; k++) { const m = await cur(); await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache }); STD.playWeekWith(twin, [], { humans: [last] }); }
    const m = await cur(), L = C.buildLeague(m, (await C.readParts(cm, lg, m, { weeks: {}, hist: {} })).teamDocs, (await C.readParts(cm, lg, m, { weeks: {}, hist: {} })).weeks, {});
    const outs = (X) => J(X.teams.map((t) => t.ro.filter((p) => p.ou).map((p) => [p.id, p.ou])));
    assert.equal(outs(L), outs(twin)); assert.ok(outs(twin).length > 40, 'nobody was hurt in six weeks (the test is blind)');
    assert.equal(J(C.hurtOf(L)), J(m.hurt));
  });
  const done = { v: false };
  await step(A, NPA.offseason, async () => {
    for (let k = 0; k < 40; k++) { const m = await cur(); if (m.ph === 'done') break; await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), picks: {}, mode: 'sim', cache }); const pl = STD.nextGames(twin); if (pl.kind === 'reg') STD.playWeekWith(twin, [], { humans: [last] }); else if (pl.kind === 'po') STD.playoffRoundWith(twin, [], { humans: [last] }); }
    const m = await cur(); assert.equal(m.ph, 'done');
    const before = (await cm.get(P.team(lg, last))).data; const snap = C.snapOf(twin.teams[last]);
    await C.runOffseason(cm, lg, { uid: COMM, expect: expectOf(m), cache });
    STD.offseason(twin, STD.newCtx());
    const m2 = await cur(), d = (await cm.get(P.team(lg, last))).data;
    assert.deepEqual(m2.hurt, {}); assert.equal(d.nm, 'ANNES TEAM'); assert.equal(J(d.pb), J(before.pb)); assert.equal(J(d.lo), J(before.lo)); assert.equal(J(d.stx), J(before.stx));
    const ys = C.yourSet(snap, twin.teams[last], 1); assert.equal(J(C.decYp(d.yp)), J(ys.yp)); assert.equal(J(d.pv), J(ys.pv)); assert.equal(d.yp.s, 1);
    done.v = true;
  });
});

// ================================================================ the report
// the items of the "only the real rules can check" list, and the steps that confirm them (all must pass)
const ITEMS = [
  ['1', 'real getAfter in a two-write commit (ADVANCE) and in the 10-write offseason batch', [['week', NW.advance], ['offseason', NO.run], ['season', NSE.loop]]],
  ['2', 'the 10-operation / 20-lookup limits in a real batch (create: 10 writes, offseason: 10 writes) and a real transaction', [['create', N.batch], ['offseason', NO.run]]],
  ['3', 'real sub-document rules (ownsSlot on a sub) and the commissioner\'s sub delete', [['subs', NU.own], ['subs', NU.third], ['subs', NU.limit], ['subs', NU.nodel], ['subs', NU.void]]],
  ['4', 'list on slots (THE WEEK, the slot buttons, a spectator)', [['slots', NS.list], ['reads', NR.lists]]],
  ['5', 'a real second tab\'s transaction retry', [['race', NRC.one], ['race', NRC.stale], ['race', NRC.three]]],
  ['6', 'a friend cannot change bl (only ro, cr, up, same ro size)', [['audit', NA.edit], ['audit', NA.bl], ['audit', NA.len], ['audit', NA.nm]]],
  ['8', 'leagueCodes: get by code works for a spectator, an UNFILTERED list is refused', [['create', N.nolist], ['create', N.spectate]]],
  ['9', 'HQ 0.6 rule (a): a commissioner lists his own leagues only (query with commish == uid); other filters, anonymous and unsigned are refused', [['joining', NJ.list], ['joining', NJ.other], ['joining', NJ.nofilter], ['joining', NJ.anon]]],
  ['10', 'HQ 0.6 rule (b): closed joining refuses NEW slots and nothing else; reopening lets them in', [['joining', NJ.open], ['joining', NJ.refuse], ['joining', NJ.keep], ['joining', NJ.rejoin], ['joining', NJ.reopen]]],
  ['11', 'only the commissioner can write opts.closed', [['joining', NJ.close], ['joining', NJ.only]]],
  ['12', 'HQ 0.7: a NEW league of 32 teams: slot 31 + his own team document in ONE transaction; slot 32 refused; only his own document; the league document is the commissioner\'s', [['big32', NB.take], ['big32', NB.own], ['big32', NB.other], ['big32', NB.league], ['big32', NB.past], ['big32', NB.taken]]],
  ['13', 'HQ 0.7: the same for 60 teams (slot 59 / slot 60)', [['big60', NB.take], ['big60', NB.own], ['big60', NB.other], ['big60', NB.league], ['big60', NB.past], ['big60', NB.taken]]],
  ['14', 'HQ 0.7: ADVANCE and OFFSEASON with one human team in 32 and 60 team leagues, the league document may not be converted or resized, FREE and LEAVE (orphan)', [['big32', NB.advance], ['big32', NB.season], ['big32', NB.offseason], ['big32', NB.nochange], ['big32', NB.free], ['big32', NB.orphan], ['big60', NB.advance], ['big60', NB.season], ['big60', NB.offseason], ['big60', NB.nochange], ['big60', NB.free], ['big60', NB.orphan]]],
  ['16', 'HQ 0.13 (P1): the owner writes his look, playbook, YOUR PLAYERS and options with caps, never sty / ed / cf / id / bl; the commissioner writes inj, hurt, cx; injuries survive ADVANCE and are cleared by the OFFSEASON', [['parity', NPA.create], ['parity', NPA.take], ['parity', NPA.own], ['parity', NPA.ownno], ['parity', NPA.other], ['parity', NPA.meta], ['parity', NPA.advance], ['parity', NPA.offseason]]],
  ['15', 'HQ 0.7: an old 8-team league behaves as before next to the new layout, and rules lookups (int() on the slot id, getAfter once per write) work', [['bigold', 'an old league is still 10 documents (league, 8 team chunks, code) with no lay, n or ts'], ['bigold', 'a friend takes a team in an old league: only a slot is written; his own chunk fields work as before (cr, up)'], ['bigold', 'slot 8 is refused in an old league, and an old league cannot be turned into layout 2'], ['bigold', 'an old league advances a week with 2 writes']]],
];
after(async () => {
  const out = [], cnt = { pass: 0, fail: 0, skip: 0 };
  out.push('HQ EMULATOR REPORT  ' + new Date().toISOString() + '   page: ' + HQ_HTML + (SHIM ? '   (SANDBOX SHIM, NOT THE REAL RULES)' : ''));
  out.push('');
  let area = '';
  for (const [k, v] of STEPS) {
    const a = k.split(' / ')[0]; if (a !== area) { area = a; out.push('== ' + area.toUpperCase()); }
    if (v.ok) { cnt.pass++; out.push('  PASS  ' + k.slice(a.length + 3)); }
    else if (v.skipped) { cnt.skip++; out.push('  SKIP  ' + k.slice(a.length + 3) + '  (' + v.why + ')'); }
    else { cnt.fail++; out.push('  FAIL  ' + k.slice(a.length + 3)); out.push('        ' + short(v.err)); out.push('        ' + hint(v.err)); }
  }
  out.push(''); out.push('STEPS: ' + cnt.pass + ' passed, ' + cnt.fail + ' failed, ' + cnt.skip + ' skipped');
  if (NOTES.length) { out.push(''); out.push('NOTES (fallbacks used, so a failure above may have hidden something below):'); NOTES.forEach((n) => out.push('  ' + n)); }
  out.push(''); out.push('ITEMS ONLY THE REAL RULES CAN CHECK:');
  for (const [no, text, need] of ITEMS) {
    const bad = need.filter(([ar, nm]) => !(STEPS.get(keyOf(ar, nm)) || {}).ok);
    out.push('  ' + (bad.length ? 'NOT CONFIRMED' : 'CONFIRMED    ') + '  ' + no + '. ' + text + (bad.length ? '   [open: ' + bad.map(([ar, nm]) => ar + ': ' + nm.slice(0, 50)).join(' ; ') + ']' : ''));
  }
  out.push('  NOT TESTABLE HERE  7. Google sign-in in Chrome (popup timing, popup blockers), the authorized domains');
  const text = out.join('\n'); console.log('\n' + text);
  try { fs.writeFileSync(REPORT_FILE, text + '\n', 'utf8'); } catch (e) { console.log('(could not write ' + REPORT_FILE + ': ' + e.message + ')'); }
  await env.cleanup();
});
