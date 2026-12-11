// HQ 0.15: a LINKED FULL league against the REAL candidate Firestore rules (firestore.rules.full2-candidate), in the Firebase emulator.
//
// WHAT IT DOES: takes the cloud layer text (lg-cloud 1.2), lg-std, lg-full and lg-engine out of hq.html (the same text the page runs), runs them in a vm, hands
// them the emulator's Firestore through the rules-unit-testing contexts, and plays ONE Full league (8 teams, the commissioner's team and a friend's team are
// human) through: creation, a season, the OPEN step, a friend's entries (draft wish list, signings wish list, cuts), the DRAFT, FREE AGENCY and ROSTER CHECK steps
// (held, then AUTO), the next season's first week and the friend's depth chart. The candidate rules text decides every write. The area is called "full2".
// Every step runs even if an earlier one failed; the report (full2-emu-report.txt, or HQ_REPORT) lists PASS / FAIL with the emulator's message (it names the rule line).
// Same realm fix and same report as hq-emulator.test.mjs (the 0.13 test; it still passes against these rules).
//
// HOW TO RUN (Windows): double-click D:\PigskinHQ\tests\run-emulator-full2.cmd (it writes nothing into D:\Pigskin).
// Environment: HQ_HTML (default D:/PigskinHQ/hq.html), RULES_FILE (default ..\firestore.rules.full2-candidate), RULES_JSON (the league tool's rules.json with the "full" section,
// default D:/PigskinLeague/rules.json), HQ_REPORT, HQ_EMU_SHIM (sandbox only: a stand-in built on the in-memory fake; never set on the PC).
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
const RULES_TEXT = SHIM ? '' : fs.readFileSync(/^([A-Za-z]:[\\/]|\/)/.test(RULES_FILE) ? RULES_FILE : new URL('../' + (RULES_FILE || 'firestore.rules.full2-candidate'), import.meta.url), 'utf8');
const RULES_JSON = process.env.RULES_JSON || 'D:/PigskinLeague/rules.json';
const AREAS = (process.env.HQ_AREAS || '').split(',').map((x) => x.trim()).filter(Boolean);
const REPORT_FILE = process.env.HQ_REPORT || 'full2-emu-report.txt';
const html = fs.readFileSync(HQ_HTML, 'utf8');

// ---------------------------------------------------------------- the page's cloud layer, in a vm with its own lg-std and lg-full
const tagText = (id) => { const m = html.match(new RegExp('<script[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)</script>')); if (!m) throw new Error('no ' + id + ' in hq.html'); return m[1]; };
const ctx = vm.createContext({ console }); ctx.globalThis = ctx; ctx.crypto = webcrypto;
vm.runInContext(tagText('src-lg-engine') + '\n;this.LGE = LGE;', ctx);
vm.runInContext(tagText('src-lg-std') + '\n;this.LGSTD = LGSTD;', ctx);
vm.runInContext(tagText('src-lg-full') + '\n;this.LGFULL = LGFULL;', ctx);
ctx.STD_RULES = JSON.parse(tagText('std-rules'));
ctx.FULL_RULES = JSON.parse(fs.readFileSync(RULES_JSON, 'utf8'));
vm.runInContext('this.STD = LGSTD.make(LGE); this.FULL = LGFULL.make(LGSTD, LGE);', ctx);
const a0 = html.indexOf('/* ===== HQ CLOUD LAYER BEGIN'), b0 = html.indexOf('/* ===== HQ CLOUD LAYER END ===== */');
vm.runInContext(html.slice(a0, b0) + '\n;this.__ok = true;', ctx);
const C = ctx, P = C.PATH, STD = C.STD, FULL = C.FULL, J = JSON.stringify;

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
const adminSet = (path, data) => env.withSecurityRulesDisabled(async (c) => { await X.setDoc(X.doc(c.firestore(), path), data); });

// ---------------------------------------------------------------- the area
areaTest('full2', async (A) => {
  const SEED = 8675309, FR = 'friendUidFull2XXXXXXXXXX', STRANGER = 'strangerUid000000001';
  const cm = adapter(asG(COMM, COMM_EMAIL)), fr = adapter(asAnon(FR)), stranger = adapter(asAnon(STRANGER));
  const L0 = FULL.makeFullLeague(SEED, { rules: C.FULL_RULES }); L0.nm = 'FULL TWO';
  const lg = C.ENV.lg(), plan = C.planOf(L0, COMM, lg, C.ENV.now(), 2);
  const cache = { weeks: {}, hist: {} }, cur = async () => (await cm.get(P.meta(lg))).data, doc = async (i) => (await cm.get(P.team(lg, i))).data;
  const upd = async (patch) => { const m = await cur(); return cm.set(P.meta(lg), Object.assign({}, m, patch, { updatedAt: Math.max(Date.now(), m.updatedAt + 1) })); };
  let created = false;

  await step(A, 'create: a Full league document (dp full, the pool fa) is accepted', async () => {
    await C.createLeague(cm, plan); created = true;
    const m = await cur(); assert.equal(m.dp, 'full'); assert.equal(m.fa.length, L0.fa.length); assert.equal(m.dr, undefined);
  });
  if (!created) { note(A, 'the league was written with the rules off so the other steps can run'); await adminSet(P.meta(lg), plan.meta); await adminSet(P.code(plan.code || (plan.code = C.ENV.code())), { lg, commish: COMM }); }
  await step(A, 'the league document: dp other than full, a pool that is not a list or is over 400, a draft record that is not a map, an unknown key: all refused', async () => {
    const pl = { id: 'x', nm: 'X', ps: 'QB', sl: 0, rt: {}, ag: 22, pt: 1, xp: 0, st: 0, cr: [] };
    await denied(() => upd({ dp: 'std' }), 'dp std');
    await denied(() => upd({ fa: 'x' }), 'fa not a list');
    await denied(() => upd({ fa: Array(401).fill(pl) }), 'fa 401 players');
    await denied(() => upd({ dr: [] }), 'dr a list');
    await denied(() => upd({ zz: 1 }), 'unknown key zz');
  });
  await step(A, 'a friend cannot write the league document (dp, fa, dr)', async () => {
    const m = await cur();
    await denied(() => fr.update(P.meta(lg), { dr: { s: 1, ord: [], pk: [], dn: [], cls: [] } }), 'friend writes dr');
    await denied(() => fr.set(P.meta(lg), Object.assign({}, m, { fa: [] })), 'friend writes fa');
  });
  await step(A, 'two humans take a team: the commissioner team 1, the friend team 2 (slot + team document of 40 players)', async () => {
    await C.takeSlot(cm, lg, 0, COMM, 'CHIPPER'); await C.takeSlot(fr, lg, 1, FR, 'MIKE');
    assert.equal((await doc(0)).ro.length, 40); assert.equal((await doc(1)).ro.length, 40);
  });
  await step(A, 'a season of 16 advances through the real rules (the league document carries dp and the pool all season)', async () => {
    let n = 0;
    for (;;) { const m = await cur(); const r = await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), mode: 'sim', cache }); n++; if (r.done || n > 40) break; }
    const m = await cur(); assert.equal(m.ph, 'done'); assert.equal(m.dp, 'full'); assert.equal(n, 14 + 2);
  });
  await step(A, 'OPEN (ph done -> dr): the league document with dr, the history row, both team documents are accepted', async () => {
    const m = await cur(), r = await C.runFullStep(cm, lg, { uid: COMM, expect: expectOf(m), cache });
    const m2 = await cur(); assert.equal(m2.ph, 'dr'); assert.ok(m2.dr && m2.dr.cls.length === 24 && m2.dr.pk.length === 0); assert.equal(r.stage, 'open');
    assert.ok((await cm.get(P.hist(lg, 1))).exists);
  });
  let wish = null;
  await step(A, 'the friend saves his own entries (draft and signings wish lists) in his own team document', async () => {
    const m = await cur(); wish = m.dr.cls.slice(0, 10).map((p) => p.id);
    const pool = m.fa.slice(0, 2).map((p) => p.id);
    await C.saveEntries(fr, lg, { idx: 1, season: 1 }, { dr: wish, fa: pool });
    const d = await doc(1); assert.equal(d.of.s, 1); assert.equal(d.of.dr.length, 10); assert.equal(d.of.fa.length, 2);
  });
  await step(A, 'entries: an unknown key, a season that is not a number, a draft list over 200, a signings list over 30, a cut list over 20: all refused; so is an entry on the commissioner\'s team, from a stranger, or with another field changed', async () => {
    const ids = (n) => Array(n).fill('p0000001');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, zz: [] } }), 'unknown key in of');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: '1', dr: [] } }), 's a string');
    await denied(() => fr.update(P.team(lg, 1), { of: { dr: [] } }), 'no s');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, dr: ids(201) } }), 'dr 201');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, fa: ids(31) } }), 'fa 31');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, cut: ids(21) } }), 'cut 21');
    await denied(() => fr.update(P.team(lg, 0), { of: { s: 1, dr: [] } }), 'friend writes the commissioner team');
    await denied(() => stranger.update(P.team(lg, 1), { of: { s: 1, dr: [] } }), 'stranger writes the friend team');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, dr: [] }, bl: {} }), 'of together with bl');
    await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, dr: [] }, ed: 9 }), 'of together with ed');
    const d = await doc(1); await denied(() => fr.update(P.team(lg, 1), { of: { s: 1, dr: [] }, ro: d.ro.slice(1) }), 'of together with a dropped player');
  });
  await step(A, 'the entry status: the friend IN (10 names), the commissioner team WAITING', async () => {
    const m = await cur(), parts = await C.readParts(cm, lg, m, { weeks: {}, hist: {} }), L = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    const st = C.entryStatus(m, L, parts.teamDocs, parts.slots);
    assert.equal(st.label, 'DRAFT'); assert.equal(st.rows[1].state, 'in'); assert.equal(st.rows[1].n, 10); assert.equal(st.rows[0].state, 'waiting'); assert.equal(st.waiting, 1);
  });
  await step(A, 'DRAFT (held at the commissioner\'s team, then AUTO): both are accepted; the picks and prospects are stored', async () => {
    const m = await cur(), r1 = await C.runFullStep(cm, lg, { uid: COMM, expect: expectOf(m), cache });
    const m1 = await cur(); assert.ok(r1.held && m1.ph === 'dr' && m1.dr.pk.length === r1.res.picks.length);
    const r2 = await C.runFullStep(cm, lg, { uid: COMM, expect: expectOf(m1), cache, auto: true });
    const m2 = await cur(); assert.ok(r2.done && m2.ph === 'fa' && m2.dr.pk.length === 24 && m2.dr.cls.length === 0);
    assert.equal((await doc(1)).of.dr, undefined, 'his draft entry is used up'); assert.ok((await doc(1)).of.fa.length === 2, 'his signings entry stays');
  });
  await step(A, 'FREE AGENCY (held at the commissioner\'s team, then AUTO) is accepted', async () => {
    const m = await cur(), r1 = await C.runFullStep(cm, lg, { uid: COMM, expect: expectOf(m), cache });
    const m1 = await cur(); assert.ok(r1.held && m1.ph === 'fa');
    const r2 = await C.runFullStep(cm, lg, { uid: COMM, expect: expectOf(m1), cache, auto: true });
    const m2 = await cur(); assert.ok(r2.done && m2.ph === 'cut');
  });
  await step(A, 'the friend saves a cut list (if he has to cut); ROSTER CHECK with AUTO starts season 2; his entries are cleared', async () => {
    let m = await cur(); const parts = await C.readParts(cm, lg, m, { weeks: {}, hist: {} }), L = C.buildLeague(m, parts.teamDocs, parts.weeks, parts.hist);
    const t = L.teams[1], mn = FULL.minOf(L.rules), sur = t.ro.length - 40, left = {}, ids = []; for (const p of t.ro) left[p.ps] = (left[p.ps] || 0) + 1;
    for (const p of t.ro.slice().sort((a, b) => FULL.value(a, L.rules) - FULL.value(b, L.rules))) { if (ids.length >= sur) break; if (left[p.ps] > mn[p.ps]) { ids.push(p.id); left[p.ps]--; } }
    if (sur > 0) await C.saveEntries(fr, lg, { idx: 1, season: 1 }, { cut: ids });
    const r = await C.runFullStep(cm, lg, { uid: COMM, expect: expectOf(m), cache, auto: true });
    m = await cur(); assert.ok(r.done && m.season === 2 && m.ph === 'reg' && m.wk === 0 && m.dr === undefined);
    const d = await doc(1); assert.equal(d.of, undefined); assert.equal(d.ro.length, 40); assert.equal((await doc(0)).ro.length, 40);
  });
  await step(A, 'season 2: the first week advances; the friend sets his depth chart (his own ro, same size); he cannot drop or add a player', async () => {
    const m = await cur(), r = await C.advanceWeek(cm, lg, { uid: COMM, expect: expectOf(m), mode: 'sim', cache: { weeks: {}, hist: {} } }); assert.equal(r.kind, 'advanced');
    const d = await doc(1), qbs = d.ro.filter((p) => p.ps === 'QB'); assert.ok(qbs.length >= 2);
    const ro3 = d.ro.map((p) => p.id === qbs[0].id ? Object.assign({}, p, { sl: qbs[1].sl }) : p.id === qbs[1].id ? Object.assign({}, p, { sl: qbs[0].sl }) : p);
    await fr.update(P.team(lg, 1), { ro: ro3 });
    await denied(() => fr.update(P.team(lg, 1), { ro: d.ro.slice(1) }), 'drop a player'); await denied(() => fr.update(P.team(lg, 1), { ro: d.ro.concat([d.ro[0]]) }), 'add a player');
  });
  await step(A, 'a Standard league (no dp, no fa, no dr) is still accepted by these rules', async () => {
    const p2 = C.planCreate('STD AFTER FULL', COMM); await C.createLeague(cm, p2);
    const m = (await cm.get(P.meta(p2.lg))).data; assert.equal(m.dp, undefined); assert.equal(m.fa, undefined);
  });
});

after(async () => {
  const out = [], cnt = { pass: 0, fail: 0, skip: 0 };
  out.push('HQ FULL2 EMULATOR REPORT  ' + new Date().toISOString() + '   page: ' + HQ_HTML + (SHIM ? '   (SANDBOX SHIM, NOT THE REAL RULES)' : ''));
  out.push('');
  for (const [k, v] of STEPS) {
    const a = k.split(' / ')[0];
    if (v.ok) { cnt.pass++; out.push('  PASS  ' + k.slice(a.length + 3)); }
    else if (v.skipped) { cnt.skip++; out.push('  SKIP  ' + k.slice(a.length + 3) + '  (' + v.why + ')'); }
    else { cnt.fail++; out.push('  FAIL  ' + k.slice(a.length + 3)); out.push('        ' + short(v.err)); out.push('        ' + hint(v.err)); }
  }
  out.push(''); out.push('STEPS: ' + cnt.pass + ' passed, ' + cnt.fail + ' failed, ' + cnt.skip + ' skipped');
  if (NOTES.length) { out.push(''); out.push('NOTES:'); NOTES.forEach((n) => out.push('  ' + n)); }
  const text = out.join('\n'); console.log('\n' + text);
  try { fs.writeFileSync(REPORT_FILE, text + '\n', 'utf8'); } catch (e) { console.log('(could not write ' + REPORT_FILE + ': ' + e.message + ')'); }
  await env.cleanup();
});
