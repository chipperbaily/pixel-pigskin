// THE Firestore rules test (v5.31, bulletin #301): every area of firestore.rules in one file, run on the Firestore emulator.
// It replaces the 15 rules.*.test.mjs files (one per old candidate). Each old file is a describe block below, as it was, minus the tests
// a later published change made wrong on purpose (listed at the end of this file). A rules change edits firestore.rules AND this file.
// Run (PC):   run-rules-test.cmd                     (writes rules-test-out.txt)
// Run (here): npx -y firebase-tools@13 emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.test.mjs"
// RULES_FILE picks another rules text (default firestore.rules).
import { test, before, after, beforeEach, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, query, where, limit, serverTimestamp, writeBatch, collectionGroup, orderBy, startAfter, documentId, deleteField, Timestamp } from 'firebase/firestore';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');

/* ===== base: from rules.test.mjs ===== */
describe('base', () => {
// Rules tests for firestore.rules. Run with:  npm test
// (starts the Firestore emulator via firebase-tools, then runs this file)

const CODE_A = 'K7QM-4TXP-92HD-WNFA';           // alice's league
const CODE_B = 'HJ3N-PRZ6-D8EC-X5TV';           // a code nobody created
const mk = n => 'PPSAVE1:g:abc123:' + 'x'.repeat(n);
const league = (o = {}) => ({ data: mk(50), flag: 'active', updatedAt: Date.now(), owner: 'alice', schema: 1, ...o });

let env;

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-pixel-pigskin',
    firestore: { rules: RULES_TEXT, host: HOST, port: +PORT },
  });
});
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const alice = () => env.authenticatedContext('alice').firestore();
const bob = () => env.authenticatedContext('bob').firestore();
const anon = () => env.unauthenticatedContext().firestore();
const seed = async (code = CODE_A, o = {}) => env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'leagues', code), league(o)); });

// ---------- (a) wrong code ----------
test('(a) reading a random wrong code is refused or returns nothing', async () => {
  await seed();
  let res;
  try { const s = await getDoc(doc(bob(), 'leagues', CODE_B)); res = s.exists() ? 'DATA' : 'nothing'; } catch { res = 'refused'; }
  assert.notEqual(res, 'DATA');
  await assertFails(getDoc(doc(bob(), 'leagues', 'AAAA-AAAA-AAAA-AAAA-AAAA'))); // malformed id refused
});

// ---------- (b) list / query ----------
test('(b) list and query on leagues are refused', async () => {
  await seed();
  await assertFails(getDocs(collection(bob(), 'leagues')));
  await assertFails(getDocs(collection(alice(), 'leagues')));            // even the owner
  await assertFails(getDocs(query(collection(alice(), 'leagues'), where('owner', '==', 'alice'))));
  await assertFails(getDocs(query(collection(alice(), 'leagues'), limit(1))));
  await assertFails(getDocs(collection(alice(), 'userLinks')));
});

// ---------- (c) second user ----------
test('(c) second user can read by exact code but cannot change owner', async () => {
  await seed();
  const s = await assertSucceeds(getDoc(doc(bob(), 'leagues', CODE_A)));
  assert.equal(s.data().owner, 'alice');
  await assertFails(updateDoc(doc(bob(), 'leagues', CODE_A), { owner: 'bob' }));
  await assertFails(updateDoc(doc(bob(), 'leagues', CODE_A), { owner: 'bob', updatedAt: Date.now() + 1000 }));
  await assertFails(setDoc(doc(bob(), 'leagues', CODE_A), league({ owner: 'bob', updatedAt: Date.now() + 1000 })));
  await assertFails(setDoc(doc(bob(), 'leagues', CODE_B), league({ owner: 'alice' })));  // cannot create in alice's name
  // by design: a code holder CAN rewrite data (owner unchanged)
  await assertSucceeds(updateDoc(doc(bob(), 'leagues', CODE_A), { data: mk(60), updatedAt: Date.now() + 1000 }));
});

// ---------- (d) delete ----------

// ---------- (e) oversized ----------

// ---------- (f) unauthenticated ----------
test('(f) unauthenticated read (and write) is refused', async () => {
  await seed();
  await assertFails(getDoc(doc(anon(), 'leagues', CODE_A)));
  await assertFails(getDoc(doc(anon(), 'leagues', CODE_B)));
  await assertFails(setDoc(doc(anon(), 'leagues', CODE_B), league({ owner: 'x' })));
  await assertFails(updateDoc(doc(anon(), 'leagues', CODE_A), { data: mk(5), updatedAt: Date.now() + 10 }));
  await assertFails(getDocs(collection(anon(), 'leagues')));
});

// ---------- (g) userLinks ----------
test('(g) userLinks of another uid cannot be read or written; own can', async () => {
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'userLinks', 'alice'), { code: CODE_A, updatedAt: 1 }); });
  await assertFails(getDoc(doc(bob(), 'userLinks', 'alice')));
  await assertFails(getDoc(doc(anon(), 'userLinks', 'alice')));
  await assertFails(setDoc(doc(bob(), 'userLinks', 'alice'), { code: CODE_B, updatedAt: 2 }));
  await assertFails(setDoc(doc(alice(), 'userLinks', 'bob'), { code: CODE_A, updatedAt: 2 }));
  await assertSucceeds(getDoc(doc(alice(), 'userLinks', 'alice')));
  await assertSucceeds(setDoc(doc(alice(), 'userLinks', 'alice'), { code: CODE_B, updatedAt: 3 }));
  await assertFails(setDoc(doc(alice(), 'userLinks', 'alice'), { code: 'not a code', updatedAt: 3 }));
  await assertFails(setDoc(doc(alice(), 'userLinks', 'alice'), { code: CODE_A, updatedAt: 3, extra: 1 }));
});

// ---------- extras: create / update rules ----------
test('create: owner must equal the caller; shape is enforced', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'leagues', CODE_A), league()));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ owner: 'bob' })));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), { ...league(), extra: 1 }));
  const noFlag = league(); delete noFlag.flag;
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), noFlag));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ schema: 2 })));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ data: 'hello' })));       // not a PPSAVE1 export
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ data: '' })));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ data: 12345 })));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ updatedAt: 'now' })));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ flag: 'f'.repeat(65) })));
  await assertSucceeds(setDoc(doc(alice(), 'leagues', CODE_B), league({ flag: true })));
});
test('code format: malformed or ambiguous-alphabet IDs are refused everywhere', async () => {
  for (const bad of ['k7qm-4txp-92hd-wnfa', 'K7QM4TXP92HDWNFA', 'K7QM-4TXP-92HD', 'K0QM-4TXP-92HD-WNFA', 'K1QM-4TXP-92HD-WNFA', 'KOQM-4TXP-92HD-WNFA', 'KIQM-4TXP-92HD-WNFA', 'KLQM-4TXP-92HD-WNFA', 'K7QM-4TXP-92HD-WNFA-X']) {
    await assertFails(setDoc(doc(alice(), 'leagues', bad), league()));
    await assertFails(getDoc(doc(alice(), 'leagues', bad)));
  }
});
test('update: updatedAt may not go backwards; equal and forward are fine', async () => {
  const t = Date.now() - 10000;
  await seed(CODE_A, { updatedAt: t });
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { data: mk(70), updatedAt: t - 1 }));
  await assertSucceeds(updateDoc(doc(alice(), 'leagues', CODE_A), { data: mk(70), updatedAt: t }));
  await assertSucceeds(updateDoc(doc(alice(), 'leagues', CODE_A), { data: mk(71), updatedAt: t + 5 }));
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { updatedAt: t + 1 }));          // now behind t+5
});
test('update: far-future updatedAt is refused (lock-out guard); small skew is fine', async () => {
  await seed();
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { updatedAt: Date.now() + 3600e3 }));
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { updatedAt: 9e15 }));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_B), league({ updatedAt: Date.now() + 3600e3 })));
  await assertSucceeds(updateDoc(doc(alice(), 'leagues', CODE_A), { updatedAt: Date.now() + 60e3 }));
});
test('update: schema, extra fields and bad data are refused', async () => {
  await seed();
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { schema: 2 }));
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { extra: 1 }));
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { data: 'junk', updatedAt: Date.now() + 10 }));
});
test('create over an existing code is treated as an update (cannot take the owner)', async () => {
  await seed();
  await assertFails(setDoc(doc(bob(), 'leagues', CODE_A), league({ owner: 'bob' })));
});
test('any other path is denied', async () => {
  await assertFails(getDoc(doc(alice(), 'secrets', 'x')));
  await assertFails(setDoc(doc(alice(), 'secrets', 'x'), { a: 1 }));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A, 'sub', 'x'), { a: 1 }));
});

// ---------- gameStats: the stats upload (v2.16 shape s: 1, v2.26 shape s: 2) ----------
const L31 = Array.from({ length: 31 }, (_, i) => i % 7);
const statsOld = (uid, o = {}) => ({ r: L31, v: '2.16', f: 'n', l: 'abcdefghij', u: uid, t: serverTimestamp(), s: 1, x: 0, ...o });
const statsNew = (uid, o = {}) => ({ d: JSON.stringify({ g: { season: 1, week: 1 }, p: [{ name: 'A. TEST' }] }), v: '2.26', f: 'n', l: 'abcdefghij', u: uid, t: serverTimestamp(), s: 2, ...o });
test('gameStats s: 1 (v2.16): the old shape is still allowed; f n, c, k only', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'old1'), statsOld('alice')));
  for (const f of ['c', 'k']) await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'old-' + f), statsOld('alice', { f })));
  await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'old-x'), statsOld('alice', { x: -1 })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'old-s'), statsOld('alice', { f: 's' })));   // Standard only sends the new shape
  await assertFails(setDoc(doc(alice(), 'gameStats', 'old-short'), statsOld('alice', { r: L31.slice(1) })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'old-uid'), statsOld('bob')));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'old-t'), statsOld('alice', { t: new Date(Date.now() - 86400e3) })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'old-x2'), statsOld('alice', { x: 1000 })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'old-extra'), { ...statsOld('alice'), extra: 1 }));
});
test('gameStats s: 2 (v2.26): an allowed create, for every format code n, c, k, s', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'new1'), statsNew('alice')));
  for (const f of ['c', 'k', 's']) await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'new-' + f), statsNew('alice', { f })));
  await assertSucceeds(setDoc(doc(bob(), 'gameStats', 'new-bob'), statsNew('bob')));
  await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'new-max'), statsNew('alice', { d: 'x'.repeat(30000) })));     // exactly the limit
});
test('gameStats s: 2: a too-long d, an extra key, a missing key, a wrong s, a wrong uid and a wrong time are denied', async () => {
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-long'), statsNew('alice', { d: 'x'.repeat(30001) })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-extra'), { ...statsNew('alice'), x: 0 }));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-extra2'), { ...statsNew('alice'), note: 'hi' }));
  for (const k of ['d', 'v', 'f', 'l', 'u', 't', 's']) { const m = statsNew('alice'); delete m[k]; await assertFails(setDoc(doc(alice(), 'gameStats', 'n-miss-' + k), m)); }
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-s1'), statsNew('alice', { s: 1 })));        // s 1 needs r and x
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-s3'), statsNew('alice', { s: 3 })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-uid'), statsNew('bob')));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-time'), statsNew('alice', { t: new Date() })));  // a client time is not request.time
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-f'), statsNew('alice', { f: 'z' })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-l'), statsNew('alice', { l: 'short' })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-v'), statsNew('alice', { v: '2.26.0.0.0.0.0' })));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-dobj'), statsNew('alice', { d: { g: 1 } })));    // d is a string, not a map
  await assertFails(setDoc(doc(alice(), 'gameStats', 'n-dempty'), statsNew('alice', { d: '' })));
  await assertFails(setDoc(doc(anon(), 'gameStats', 'n-anon'), statsNew('alice')));                          // not signed in
});
test('gameStats: no read, list, update or delete from any client; one create per document id', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'gameStats', 'g1'), statsNew('alice')));
  await assertFails(getDoc(doc(alice(), 'gameStats', 'g1')));                                              // not even the writer
  await assertFails(getDoc(doc(bob(), 'gameStats', 'g1')));
  await assertFails(getDocs(collection(alice(), 'gameStats')));
  await assertFails(getDocs(query(collection(alice(), 'gameStats'), limit(1))));
  await assertFails(updateDoc(doc(alice(), 'gameStats', 'g1'), { v: '2.27' }));
  await assertFails(setDoc(doc(alice(), 'gameStats', 'g1'), statsNew('alice', { v: '2.27' })));           // a second create is an update
  await assertFails(deleteDoc(doc(alice(), 'gameStats', 'g1')));
  await assertFails(deleteDoc(doc(bob(), 'gameStats', 'g1')));
});

// =====================================================================================================
// LINKED LEAGUES (leagueCodes, lgs and its children).
// =====================================================================================================

const lt = test;   // v5.31: firestore.rules always has the linked-league blocks
const LG = 'AbCdEfGhIjKlMnOpQrSt', LG2 = 'ZyXwVuTsRqPoNmLkJiHg';
const LCODE = 'K7QM4T', LCODE2 = 'M4PQ7R';
const gtok = (email, o = {}) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' }, ...o });
const asG = (uid, email, o) => env.authenticatedContext(uid, gtok(email, o)).firestore();
const asAnon = uid => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const carl = () => asG('carl', 'carl@gmail.com');      // the commissioner (Google)
const dana = () => asG('dana', 'dana@gmail.com');      // another Google user, not the commissioner
const p1 = () => asAnon('p1');                          // owns slot 0
const p2 = () => asAnon('p2');                          // owns slot 1
const p3 = () => asAnon('p3');                          // owns slot 5
const p4 = () => asAnon('p4');                          // owns nothing
const nobody = () => env.unauthenticatedContext().firestore();

const lmeta = (o = {}) => ({ v: 1, nm: 'FRIENDS LEAGUE', rs: 918273, season: 1, wk: 0, ph: 'reg', rules: { xp: { perGame: 2, perWin: 1 } }, commish: 'carl', opts: {}, hold: false, ovr: [], updatedAt: Date.now(), ...o });
const lslot = (uid, o = {}) => ({ uid, g: null, nm: 'TEAM ' + uid, since: Date.now(), ...o });
const lplayer = (i, arm = 5) => ({ id: 'p' + i, nm: 'PLAYER ' + i, ps: 'QB', sl: 0, rt: { arm, acc: 5 }, ag: 24, pt: 8, xp: 0, st: 0, cr: [] });
const lchunk = (i, o = {}) => ({ id: 't' + i, nm: 'TEAM ' + i, cf: 0, dv: 0, ow: 'ai', lk: { c: '#112233', d: '#445566' }, cr: 10, ed: 0.1, rc: [0, 0, 0, 0, 0], ro: [lplayer(1), lplayer(2)], ...o });
const row = (a, b, pa, pb, src = 'sim') => ({ a, b, pa, pb, src });
const lweek = (o = {}) => ({ games: [row(0, 1, 24, 17, 'hand'), row(2, 3, 10, 10), row(4, 5, 31, 0), row(6, 7, 3, 80)], by: 'carl', t: Date.now(), ...o });
const lsub = (uid, o = {}) => ({ a: 0, b: 1, pa: 24, pb: 17, uid, t: Date.now(), gi: 0, ...o });
const lhist = (o = {}) => ({ ch: 3, ru: 5, st: [{ i: 3, w: 12, l: 2 }, { i: 5, w: 11, l: 3 }], t: Date.now(), ...o });
const lcode = (o = {}) => ({ lg: LG, commish: 'carl', ...o });
const LC = (db, ...p) => doc(db, 'lgs', LG, ...p);

// a league as the commissioner page leaves it: meta, 8 team chunks, slots 0 (p1), 1 (p2), 5 (p3), the code
const seedLg = async ({ metaO = {}, slots = true, teams = true } = {}) => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), lmeta(metaO));
  await setDoc(doc(db, 'leagueCodes', LCODE), lcode());
  if (teams) for (let i = 0; i < 8; i++) await setDoc(doc(db, 'lgs', LG, 'teams', String(i)), lchunk(i));
  if (slots) { await setDoc(doc(db, 'lgs', LG, 'slots', '0'), lslot('p1')); await setDoc(doc(db, 'lgs', LG, 'slots', '1'), lslot('p2')); await setDoc(doc(db, 'lgs', LG, 'slots', '5'), lslot('p3')); }
});
const seedRaw = (...p) => async data => env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), ...p), data); });

// ---------- leagueCodes ----------

lt('leagueCodes: only a Google-signed-in user creates one, naming himself; shape exact', async () => {
  await assertSucceeds(setDoc(doc(carl(), 'leagueCodes', LCODE), lcode()));
  await assertFails(setDoc(doc(p1(), 'leagueCodes', LCODE2), lcode({ commish: 'p1' })));          // anonymous
  await assertFails(setDoc(doc(nobody(), 'leagueCodes', LCODE2), lcode()));                         // not signed in
  await assertFails(setDoc(doc(dana(), 'leagueCodes', LCODE2), lcode({ commish: 'carl' })));       // naming someone else
  await assertFails(setDoc(doc(carl(), 'leagueCodes', LCODE2), { ...lcode(), extra: 1 }));
  await assertFails(setDoc(doc(carl(), 'leagueCodes', LCODE2), { lg: LG }));                       // commish missing
  await assertFails(setDoc(doc(carl(), 'leagueCodes', LCODE2), lcode({ lg: 'short' })));
  await assertFails(setDoc(doc(carl(), 'leagueCodes', 'k7qm4t'), lcode()));                         // bad code
  await assertFails(setDoc(doc(carl(), 'leagueCodes', 'K7QM4TX'), lcode()));
  await assertSucceeds(setDoc(doc(dana(), 'leagueCodes', LCODE2), lcode({ commish: 'dana' })));    // any Google user may be a commissioner
});
lt('leagueCodes: no update (taken code cannot be overwritten); delete only by that commissioner', async () => {
  await seedLg();
  await assertFails(setDoc(doc(carl(), 'leagueCodes', LCODE), lcode()));                           // exists: an update
  await assertFails(updateDoc(doc(carl(), 'leagueCodes', LCODE), { lg: LG2 }));
  await assertFails(setDoc(doc(dana(), 'leagueCodes', LCODE), lcode({ lg: LG2, commish: 'dana' })));
  await assertFails(deleteDoc(doc(dana(), 'leagueCodes', LCODE)));
  await assertFails(deleteDoc(doc(p1(), 'leagueCodes', LCODE)));
  await assertFails(deleteDoc(doc(nobody(), 'leagueCodes', LCODE)));
  await assertSucceeds(deleteDoc(doc(carl(), 'leagueCodes', LCODE)));
});

// ---------- lgs/{lg} (meta) ----------
lt('meta: get for any signed-in user; unsigned, bad id and list refused', async () => {
  await seedLg();
  await assertSucceeds(getDoc(doc(p4(), 'lgs', LG)));
  await assertSucceeds(getDoc(doc(dana(), 'lgs', LG)));
  await assertFails(getDoc(doc(nobody(), 'lgs', LG)));
  await assertFails(getDoc(doc(p1(), 'lgs', 'short')));
  await assertFails(getDocs(collection(p1(), 'lgs')));
  await assertFails(getDocs(collection(carl(), 'lgs')));
  await assertFails(getDocs(query(collection(carl(), 'lgs'), where('commish', '==', 'carl'))));
});
lt('meta: create by a Google user naming himself; anonymous and unsigned refused', async () => {
  await assertSucceeds(setDoc(doc(carl(), 'lgs', LG), lmeta()));
  await assertFails(setDoc(doc(p1(), 'lgs', LG2), lmeta({ commish: 'p1' })));               // anonymous
  await assertFails(setDoc(doc(nobody(), 'lgs', LG2), lmeta()));
  await assertFails(setDoc(doc(dana(), 'lgs', LG2), lmeta({ commish: 'carl' })));          // naming another commissioner
  await assertSucceeds(setDoc(doc(dana(), 'lgs', LG2), lmeta({ commish: 'dana' })));       // her own league
});
lt('meta: shape and size limits on create', async () => {
  const c = carl();
  const fails = async o => assertFails(setDoc(doc(c, 'lgs', LG2), lmeta(o)));
  await fails({ v: 0 }); await fails({ v: 1.5 }); await fails({ nm: '' }); await fails({ nm: 'N'.repeat(41) }); await fails({ rs: 'abc' });
  await fails({ season: 0 }); await fails({ wk: -1 }); await fails({ wk: 100 }); await fails({ ph: '' }); await fails({ ph: 'x'.repeat(13) });
  await fails({ rules: 'r'.repeat(8001) }); await fails({ rules: 5 }); await fails({ opts: 'x' }); await fails({ hold: 'no' });
  await fails({ updatedAt: Date.now() + 3600e3 }); await fails({ updatedAt: 'now' }); await fails({ commish: '' });
  await fails({ ovr: 'x' }); await fails({ ovr: Array.from({ length: 21 }, (_, i) => '1-1-' + (i % 4)) });
  await fails({ ovr: ['1-1-0', 7] }); await fails({ ovr: ['1-1'] }); await fails({ ovr: ['a-b-c'] }); await fails({ ovr: ['1-1-0'.padEnd(17, '0')] });
  await assertFails(setDoc(doc(c, 'lgs', LG2), { ...lmeta(), extra: 1 }));
  for (const k of Object.keys(lmeta())) { const m = lmeta(); delete m[k]; await assertFails(setDoc(doc(c, 'lgs', LG2), m)); }
  await assertFails(setDoc(doc(c, 'lgs', 'toolong' + LG2), lmeta()));
  await assertSucceeds(setDoc(doc(c, 'lgs', LG2), lmeta({ rules: 'r'.repeat(8000), nm: 'N'.repeat(40), ovr: Array.from({ length: 20 }, (_, i) => '12-3-' + (i % 4)) })));   // exactly the limits
});

lt('meta: a commissioner who is signed in anonymously (Google link lost) cannot write', async () => {
  await seedLg();
  await assertFails(updateDoc(doc(asAnon('carl'), 'lgs', LG), { wk: 1 }));
});
lt('SIM override: the commissioner sets and clears meta.ovr (up to 20 marks); a player cannot', async () => {
  await seedLg();
  await assertSucceeds(updateDoc(doc(carl(), 'lgs', LG), { ovr: ['1-3-0', '1-3-2'], updatedAt: Date.now() }));
  assert.deepEqual((await assertSucceeds(getDoc(doc(p1(), 'lgs', LG)))).data().ovr, ['1-3-0', '1-3-2']);
  await assertFails(updateDoc(doc(p1(), 'lgs', LG), { ovr: ['1-3-1'] }));                  // a player cannot write ovr
  await assertFails(updateDoc(doc(p2(), 'lgs', LG), { ovr: [] }));
  await assertFails(updateDoc(doc(dana(), 'lgs', LG), { ovr: ['1-3-1'] }));
  await assertFails(updateDoc(doc(nobody(), 'lgs', LG), { ovr: [] }));
  await assertSucceeds(updateDoc(doc(carl(), 'lgs', LG), { ovr: Array.from({ length: 20 }, (_, i) => '1-' + i + '-0') }));
  await assertFails(updateDoc(doc(carl(), 'lgs', LG), { ovr: Array.from({ length: 21 }, (_, i) => '1-' + i + '-0') }));
  await assertFails(updateDoc(doc(carl(), 'lgs', LG), { ovr: ['one-two-three'] }));
  await assertSucceeds(updateDoc(doc(carl(), 'lgs', LG), { ovr: [] }));                    // cleared after the advance
});

// ---------- slots ----------
lt('slots: a signed-in user claims a free team naming himself; shape exact; league must exist', async () => {
  await seedLg({ slots: false });
  await assertSucceeds(setDoc(LC(p1(), 'slots', '0'), lslot('p1')));
  await assertFails(setDoc(LC(p2(), 'slots', '2'), lslot('p1')));                           // naming someone else
  await assertFails(setDoc(LC(p2(), 'slots', '2'), { ...lslot('p2'), extra: 1 }));
  for (const k of ['uid', 'g', 'nm', 'since']) { const m = lslot('p2'); delete m[k]; await assertFails(setDoc(LC(p2(), 'slots', '2'), m)); }
  await assertFails(setDoc(LC(p2(), 'slots', '2'), lslot('p2', { nm: '' })));
  await assertFails(setDoc(LC(p2(), 'slots', '2'), lslot('p2', { nm: 'N'.repeat(41) })));
  await assertFails(setDoc(LC(p2(), 'slots', '2'), lslot('p2', { since: 'now' })));
  await assertFails(setDoc(LC(p2(), 'slots', '2'), lslot('p2', { g: 'someone@else.com' })));   // g must be my own verified email
  await assertFails(setDoc(LC(p2(), 'slots', '8'), lslot('p2')));                           // idx 0..7 only
  await assertFails(setDoc(LC(p2(), 'slots', 'a'), lslot('p2')));
  await assertFails(setDoc(LC(p2(), 'slots', '01'), lslot('p2')));
  await assertFails(setDoc(LC(nobody(), 'slots', '2'), lslot('p2')));
  await assertFails(setDoc(doc(p2(), 'lgs', LG2, 'slots', '2'), lslot('p2')));              // that league does not exist
  await assertSucceeds(setDoc(LC(asG('gina', 'gina@gmail.com'), 'slots', '3'), lslot('gina', { g: 'gina@gmail.com' })));   // a linked friend may store his own email
});
lt('slots: two users claiming the same slot: the second fails', async () => {
  await seedLg({ slots: false });
  await assertSucceeds(setDoc(LC(p1(), 'slots', '4'), lslot('p1')));
  await assertFails(setDoc(LC(p2(), 'slots', '4'), lslot('p2')));                           // exists: judged as an update
  await assertFails(setDoc(LC(p4(), 'slots', '4'), lslot('p4', { nm: 'LATE' })));
  await assertFails(setDoc(LC(dana(), 'slots', '4'), lslot('dana')));
  assert.equal((await assertSucceeds(getDoc(LC(p3(), 'slots', '4')))).data().uid, 'p1');
});
lt('slots: the owner sets g (own verified email only) and nothing else', async () => {
  await seedLg();
  await seedRaw('lgs', LG, 'slots', '2')(lslot('gina'));
  const gina = asG('gina', 'gina@gmail.com');
  await assertSucceeds(updateDoc(LC(gina, 'slots', '2'), { g: 'gina@gmail.com' }));
  await assertSucceeds(updateDoc(LC(gina, 'slots', '2'), { g: null }));
  await assertFails(updateDoc(LC(gina, 'slots', '2'), { g: 'other@gmail.com' }));          // not my email
  await assertFails(updateDoc(LC(env.authenticatedContext('gina', gtok('gina@gmail.com', { email_verified: false })).firestore(), 'slots', '2'), { g: 'gina@gmail.com' }));
  await assertFails(updateDoc(LC(gina, 'slots', '2'), { nm: 'RENAMED' }));
  await assertFails(updateDoc(LC(gina, 'slots', '2'), { uid: 'someone' }));
  await assertFails(updateDoc(LC(gina, 'slots', '2'), { since: 5 }));
  await assertFails(updateDoc(LC(gina, 'slots', '2'), { g: 'gina@gmail.com', nm: 'RENAMED' }));
  await assertFails(updateDoc(LC(p1(), 'slots', '0'), { g: 'x@y.com' }));                  // anonymous owner has no verified email
  await assertFails(updateDoc(LC(p2(), 'slots', '0'), { g: null }));                       // not the owner
});
lt('slots: takeover by a user whose verified token email equals g works; non-matching, unverified and sloppy takeovers fail', async () => {
  await seedLg();
  await seedRaw('lgs', LG, 'slots', '3')(lslot('old', { g: 'tom@gmail.com' }));
  const tom2 = asG('tom2', 'tom@gmail.com');
  await assertFails(updateDoc(LC(asG('mal', 'mal@gmail.com'), 'slots', '3'), { uid: 'mal' }));                                   // other email
  await assertFails(updateDoc(LC(env.authenticatedContext('mal', gtok('tom@gmail.com', { email_verified: false })).firestore(), 'slots', '3'), { uid: 'mal' }));   // unverified
  await assertFails(updateDoc(LC(p4(), 'slots', '3'), { uid: 'p4' }));                                                           // no email at all
  await assertFails(updateDoc(LC(tom2, 'slots', '3'), { uid: 'someone-else' }));                                                 // uid must become mine
  await assertFails(updateDoc(LC(tom2, 'slots', '3'), { uid: 'tom2', nm: 'STOLEN NAME' }));                                      // only uid may change
  await assertFails(updateDoc(LC(tom2, 'slots', '3'), { uid: 'tom2', g: 'new@gmail.com' }));
  await assertSucceeds(updateDoc(LC(tom2, 'slots', '3'), { uid: 'tom2' }));
  assert.equal((await assertSucceeds(getDoc(LC(p3(), 'slots', '3')))).data().uid, 'tom2');
  await assertFails(updateDoc(LC(env.authenticatedContext('old', {}).firestore(), 'slots', '3'), { g: null }));                    // the old uid lost it
  // a slot with g null cannot be taken over, whatever the email
  await assertFails(updateDoc(LC(asG('q', 'p1@gmail.com'), 'slots', '0'), { uid: 'q' }));
});
lt('slots: the commissioner may rewrite any slot (reassign); other Google users and players may not', async () => {
  await seedLg();
  await assertSucceeds(updateDoc(LC(carl(), 'slots', '0'), { uid: 'p9', nm: 'REASSIGNED' }));
  await assertSucceeds(updateDoc(LC(carl(), 'slots', '1'), { g: 'friend@gmail.com' }));       // may set g for a friend (no email check for him)
  await assertFails(updateDoc(LC(carl(), 'slots', '1'), { extra: 1 }));
  await assertFails(updateDoc(LC(carl(), 'slots', '1'), { nm: '' }));
  await assertFails(updateDoc(LC(dana(), 'slots', '5'), { uid: 'dana' }));
  await assertFails(updateDoc(LC(p4(), 'slots', '5'), { uid: 'p4' }));
  await assertFails(updateDoc(LC(nobody(), 'slots', '5'), { uid: 'x' }));
  await assertFails(updateDoc(LC(asAnon('carl'), 'slots', '5'), { uid: 'carl' }));        // commissioner uid but not Google
});
lt('slots: delete by the owner or the commissioner only; read by any signed-in user (get and list)', async () => {
  await seedLg();
  await assertFails(deleteDoc(LC(p4(), 'slots', '0')));
  await assertFails(deleteDoc(LC(p2(), 'slots', '0')));
  await assertFails(deleteDoc(LC(dana(), 'slots', '0')));
  await assertFails(deleteDoc(LC(nobody(), 'slots', '0')));
  await assertSucceeds(getDoc(LC(p4(), 'slots', '0')));
  await assertSucceeds(getDocs(collection(p4(), 'lgs', LG, 'slots')));
  await assertFails(getDoc(LC(nobody(), 'slots', '0')));
  await assertFails(getDocs(collection(nobody(), 'lgs', LG, 'slots')));
  await assertSucceeds(deleteDoc(LC(p1(), 'slots', '0')));                                  // owner leaves
  await assertSucceeds(deleteDoc(LC(carl(), 'slots', '1')));                                // commissioner removes
  await assertSucceeds(setDoc(LC(p4(), 'slots', '0'), lslot('p4')));                        // the freed slot can be claimed
});

// ---------- teams ----------

lt('teams: size limits (rules count list lengths; players 60, up 200) and required fields', async () => {
  await seedLg();
  const c = carl();
  await assertSucceeds(updateDoc(LC(c, 'teams', '2'), { ro: Array.from({ length: 60 }, (_, i) => lplayer(i)) }));
  await assertFails(updateDoc(LC(c, 'teams', '3'), { ro: Array.from({ length: 61 }, (_, i) => lplayer(i)) }));
  await assertSucceeds(updateDoc(LC(c, 'teams', '3'), { up: Array.from({ length: 200 }, (_, i) => ({ s: 1, w: 1, p: 'QB', c: '+' + i })) }));
  await assertFails(updateDoc(LC(c, 'teams', '4'), { up: Array.from({ length: 201 }, (_, i) => ({ s: 1, w: 1, p: 'QB', c: '+' + i })) }));
  await assertFails(updateDoc(LC(c, 'teams', '4'), { nm: 'N'.repeat(41) }));
  await assertFails(updateDoc(LC(c, 'teams', '4'), { nm: '' }));
  await assertFails(updateDoc(LC(c, 'teams', '4'), { id: 'i'.repeat(25) }));
  await assertFails(updateDoc(LC(c, 'teams', '4'), { ro: 'not a list' }));
  await assertFails(updateDoc(LC(c, 'teams', '4'), { cr: 'lots' }));
  await assertFails(setDoc(LC(c, 'teams', '4'), { nm: 'NO ID OR RO' }));
  const many = lchunk(4); for (let i = 0; i < 17; i++) many['k' + i] = i;
  await assertFails(setDoc(LC(c, 'teams', '4'), many));                                    // more than 16 keys
});

// ---------- weeks ----------

lt('weeks: exact row shape; scores 0..80 whole numbers', async () => {
  await seedLg();
  const put = o => setDoc(LC(carl(), 'weeks', '2-1'), lweek(o));
  const one = r => put({ games: [r] });
  await assertSucceeds(one(row(0, 1, 80, 0)));
  await assertSucceeds(one(row(0, 1, 0, 80)));
  await assertFails(one(row(0, 1, 81, 0)));
  await assertFails(one(row(0, 1, 0, 81)));
  await assertFails(one(row(0, 1, -1, 3)));
  await assertFails(one(row(0, 1, 3, -1)));
  await assertFails(one(row(0, 1, 20.5, 3)));
  await assertFails(one(row(0, 1, '20', 3)));
  await assertFails(one(row(0, 0, 3, 3)));                                                 // a team against itself
  await assertFails(one(row(0, 8, 3, 3)));
  await assertFails(one(row(-1, 1, 3, 3)));
  await assertFails(one(row(0, 1, 3, 3, 'nope')));
  await assertSucceeds(one(row(0, 1, 3, 3, 'pc')));
  await assertSucceeds(one(row(0, 1, 3, 3, 'sub')));
  await assertFails(one({ ...row(0, 1, 3, 3), extra: 1 }));
  await assertFails(one({ a: 0, b: 1, pa: 3, pb: 3 }));                                    // src missing
  await assertFails(put({ games: [] }));
  await assertFails(put({ games: [row(0, 1, 1, 0), row(2, 3, 1, 0), row(4, 5, 1, 0), row(6, 7, 1, 0), row(0, 2, 1, 0)] }));   // 5 games
  await assertFails(put({ games: [row(0, 1, 1, 0), row(2, 3, 1, 0), row(4, 5, 1, 0), row(6, 7, 99, 0)] }));                  // the 4th is bad
  await assertFails(put({ games: 'x' }));
  await assertFails(put({ by: '' }));
  await assertFails(put({ by: 'b'.repeat(129) }));
  await assertFails(put({ t: Date.now() + 3600e3 }));
  await assertFails(put({ extra: 1 }));
  for (const k of ['games', 'by', 't']) { const m = lweek(); delete m[k]; await assertFails(setDoc(LC(carl(), 'weeks', '2-2'), m)); }
});

// ---------- subs ----------
lt('subs: the owner of one of the two teams submits; a game neither of his teams is in is refused', async () => {
  await seedLg();
  await assertSucceeds(setDoc(LC(p1(), 'subs', '1-1-0'), lsub('p1')));                                   // team 0 (a)
  await assertSucceeds(setDoc(LC(p2(), 'subs', '1-1-1'), lsub('p2', { pa: 20, pb: 21 })));              // team 1 (b)
  await assertSucceeds(setDoc(LC(p1(), 'subs', '1-1-0'), lsub('p1', { pa: 30 })));                       // resubmit = update
  await assertFails(setDoc(LC(p3(), 'subs', '1-1-5'), lsub('p3')));                                      // p3 owns team 5: not in game 0 v 1
  await assertSucceeds(setDoc(LC(p3(), 'subs', '1-1-5'), lsub('p3', { a: 5, b: 4, gi: 2 })));            // but is in 5 v 4
  await assertFails(setDoc(LC(p4(), 'subs', '1-1-0'), lsub('p4')));                                      // owns no slot
  await assertFails(setDoc(LC(p1(), 'subs', '1-1-0'), lsub('p2')));                                      // uid must be mine
  await assertFails(setDoc(LC(dana(), 'subs', '1-1-0'), lsub('dana')));
  await assertFails(setDoc(LC(nobody(), 'subs', '1-1-0'), lsub('p1')));
  await assertFails(setDoc(LC(p1(), 'subs', '1-1-0'), lsub('p1', { a: 2, b: 3 })));                      // game 2 v 3
  await assertSucceeds(setDoc(LC(p1(), 'subs', '1-2-0'), lsub('p1', { a: 0, b: 6 })));                    // an opponent with no slot (an AI team) is fine
  await assertSucceeds(getDoc(LC(p4(), 'subs', '1-1-0')));
  await assertSucceeds(getDocs(collection(p4(), 'lgs', LG, 'subs')));
  await assertFails(getDoc(LC(nobody(), 'subs', '1-1-0')));
});

lt('subs: the commissioner may delete (void); nobody else may', async () => {
  await seedLg();
  await seedRaw('lgs', LG, 'subs', '1-1-0')(lsub('p1'));
  await assertFails(deleteDoc(LC(p1(), 'subs', '1-1-0')));                                 // not even the submitter
  await assertFails(deleteDoc(LC(p2(), 'subs', '1-1-0')));
  await assertFails(deleteDoc(LC(dana(), 'subs', '1-1-0')));
  await assertFails(deleteDoc(LC(nobody(), 'subs', '1-1-0')));
  await assertSucceeds(deleteDoc(LC(carl(), 'subs', '1-1-0')));
});

// ---------- hist ----------

// ---------- not signed in, anonymous: refused everywhere ----------
lt('not signed in: every linked path is refused (read, list, write, delete)', async () => {
  await seedLg();
  await seedRaw('lgs', LG, 'weeks', '1-1')(lweek());
  await seedRaw('lgs', LG, 'subs', '1-1-0')(lsub('p1'));
  await seedRaw('lgs', LG, 'hist', '1')(lhist());
  const n = nobody();
  for (const ref of [doc(n, 'leagueCodes', LCODE), doc(n, 'lgs', LG), LC(n, 'slots', '0'), LC(n, 'teams', '0'), LC(n, 'weeks', '1-1'), LC(n, 'subs', '1-1-0'), LC(n, 'hist', '1')]) {
    await assertFails(getDoc(ref));
    await assertFails(deleteDoc(ref));
  }
  for (const col of ['slots', 'teams', 'weeks', 'subs', 'hist']) await assertFails(getDocs(collection(n, 'lgs', LG, col)));
  await assertFails(setDoc(doc(n, 'leagueCodes', LCODE2), lcode()));
  await assertFails(setDoc(doc(n, 'lgs', LG2), lmeta()));
  await assertFails(setDoc(LC(n, 'slots', '2'), lslot('x')));
  await assertFails(setDoc(LC(n, 'teams', '0'), lchunk(0)));
  await assertFails(setDoc(LC(n, 'weeks', '1-2'), lweek()));
  await assertFails(setDoc(LC(n, 'subs', '1-2-0'), lsub('p1')));
  await assertFails(setDoc(LC(n, 'hist', '2'), lhist()));
});
lt('anonymous users cannot create leagueCodes, lgs, weeks or hist (they can read, claim slots and submit)', async () => {
  await seedLg();
  const a = p1();
  await assertFails(setDoc(doc(a, 'leagueCodes', LCODE2), lcode({ commish: 'p1' })));
  await assertFails(setDoc(doc(a, 'lgs', LG2), lmeta({ commish: 'p1' })));
  await assertFails(setDoc(LC(a, 'weeks', '1-2'), lweek({ by: 'p1' })));
  await assertFails(setDoc(LC(a, 'hist', '2'), lhist()));
  await assertFails(updateDoc(doc(a, 'lgs', LG), { wk: 5 }));
  await assertFails(updateDoc(LC(a, 'weeks', '1-1'), { by: 'p1' }));
  await assertSucceeds(getDoc(doc(a, 'lgs', LG)));
});

// ---------- the commissioner's batches ----------
lt('batch: league creation in ONE commit (meta + 8 teams + code + the commissioner\'s own slot) is allowed', async () => {
  const db = carl();
  const b = writeBatch(db);
  b.set(doc(db, 'lgs', LG2), lmeta({ commish: 'carl' }));
  for (let i = 0; i < 8; i++) b.set(doc(db, 'lgs', LG2, 'teams', String(i)), lchunk(i));
  b.set(doc(db, 'leagueCodes', LCODE2), lcode({ lg: LG2 }));
  b.set(doc(db, 'lgs', LG2, 'slots', '0'), lslot('carl'));
  await assertSucceeds(b.commit());
  // a different Google user cannot add teams to that league in a batch with their own meta (the meta exists: an update)
  const d = dana(); const b2 = writeBatch(d);
  b2.set(doc(d, 'lgs', LG2), lmeta({ commish: 'dana' }));
  b2.set(doc(d, 'lgs', LG2, 'teams', '0'), lchunk(0));
  await assertFails(b2.commit());
});
lt('batch: ADVANCE (week doc + meta, 2 writes) by the commissioner is allowed; by anyone else refused', async () => {
  await seedLg();
  const db = carl(); const b = writeBatch(db);
  b.set(LC(db, 'weeks', '1-1'), lweek());
  b.update(doc(db, 'lgs', LG), { wk: 1, ovr: [], updatedAt: Date.now() });
  await assertSucceeds(b.commit());
  const d = dana(); const b2 = writeBatch(d);
  b2.set(LC(d, 'weeks', '1-2'), lweek());
  b2.update(doc(d, 'lgs', LG), { wk: 2, updatedAt: Date.now() });
  await assertFails(b2.commit());
  const p = p1(); const b3 = writeBatch(p);
  b3.set(LC(p, 'weeks', '1-2'), lweek());
  b3.update(doc(p, 'lgs', LG), { wk: 2, updatedAt: Date.now() });
  await assertFails(b3.commit());
  // all or nothing: one bad score spoils the whole batch
  const b4 = writeBatch(db);
  b4.set(LC(db, 'weeks', '1-2'), lweek({ games: [row(0, 1, 81, 0)] }));
  b4.update(doc(db, 'lgs', LG), { wk: 2, updatedAt: Date.now() });
  await assertFails(b4.commit());
  assert.equal((await getDoc(doc(db, 'lgs', LG))).data().wk, 1);
});
lt('batch: OFFSEASON (8 teams + meta + hist = 10 writes, 9 document-access calls) is allowed and fits the limit', async () => {
  await seedLg();
  const db = carl(); const b = writeBatch(db);
  for (let i = 0; i < 8; i++) b.set(LC(db, 'teams', String(i)), lchunk(i, { nm: 'NEW ' + i, ro: [lplayer(1, 7), lplayer(2, 7)] }));
  b.update(doc(db, 'lgs', LG), { season: 2, wk: 0, ph: 'reg', ovr: [], updatedAt: Date.now() });
  b.set(LC(db, 'hist', '1'), lhist());
  await assertSucceeds(b.commit());
  const d = dana(); const b2 = writeBatch(d);
  for (let i = 0; i < 8; i++) b2.set(LC(d, 'teams', String(i)), lchunk(i));
  b2.set(LC(d, 'hist', '2'), lhist());
  await assertFails(b2.commit());
  // heavier still: the offseason plus the last week and a void in the same commit (12 writes)
  const b5 = writeBatch(db);
  for (let i = 0; i < 8; i++) b5.set(LC(db, 'teams', String(i)), lchunk(i));
  b5.update(doc(db, 'lgs', LG), { season: 3, updatedAt: Date.now() });
  b5.set(LC(db, 'hist', '2'), lhist());
  b5.set(LC(db, 'weeks', '2-101'), lweek({ games: [row(0, 1, 20, 10)] }));
  await assertSucceeds(b5.commit());
});

// ---------- anything else ----------
lt('anything else under lgs and leagueCodes is denied; the deny-all fallback still applies elsewhere', async () => {
  await seedLg();
  await assertFails(getDoc(doc(carl(), 'lgs', LG, 'extra', 'x')));
  await assertFails(setDoc(doc(carl(), 'lgs', LG, 'extra', 'x'), { a: 1 }));
  await assertFails(setDoc(doc(carl(), 'lgs', LG, 'slots', '0', 'deep', 'x'), { a: 1 }));
  await assertFails(setDoc(doc(carl(), 'leagueCodes', LCODE, 'sub', 'x'), { a: 1 }));
  await assertFails(getDocs(collection(carl(), 'lgs', LG, 'extra')));
  await assertFails(getDocs(collectionGroup(carl(), 'teams')));                           // no collection-group query
  await assertFails(getDoc(doc(carl(), 'secrets', 'x')));
});

// ---------- the existing blocks behave as before (rooms, rtclink were not covered by the old suite) ----------
const hex = '#aabbcc';
const idn = n => ({ n, c: { c: hex, d: hex }, u: { helmet: { shell: hex, stripe: hex, mask: hex, logo: hex }, jersey: { main: hex, trim: hex, number: hex }, pants: { main: hex, stripe: hex }, socks: { main: hex, stripe: hex }, shoes: hex, gloves: hex, outline: hex } });
const roomDoc = (uid, o = {}) => ({ schema: 1, created: Date.now(), expires: new Date(Date.now() + 3600e3), settings: { lv: 3, dr: false, q: 90 }, teams: { h: idn('HOME') }, seats: { h: { u: uid, t: 1 }, g: { u: '', t: 0 } }, n: 0, phase: 'lobby', ...o });
test('rooms (unchanged): create, get, guest joins once, no list, no delete, bad code and long expiry refused', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'rooms', '48213'), roomDoc('alice')));
  await assertSucceeds(getDoc(doc(bob(), 'rooms', '48213')));
  await assertFails(getDoc(doc(anon(), 'rooms', '48213')));
  await assertFails(getDocs(collection(bob(), 'rooms')));
  await assertFails(deleteDoc(doc(alice(), 'rooms', '48213')));
  await assertFails(setDoc(doc(alice(), 'rooms', '4821'), roomDoc('alice')));
  await assertFails(setDoc(doc(alice(), 'rooms', '48214'), roomDoc('alice', { expires: new Date(Date.now() + 13 * 3600e3) })));
  await assertFails(setDoc(doc(alice(), 'rooms', '48215'), roomDoc('bob')));                          // naming someone else in seat h
  await assertSucceeds(updateDoc(doc(bob(), 'rooms', '48213'), { n: 1, 'teams.g': idn('AWAY'), 'seats.g': { u: 'bob', t: 2 } }));
  const carol = env.authenticatedContext('carol').firestore();
  await assertFails(updateDoc(doc(carol, 'rooms', '48213'), { n: 2, 'teams.g': idn('THIRD'), 'seats.g': { u: 'carol', t: 3 } }));   // seat taken
});
test('rooms st (v5.36): the state may carry b, the ball\'s hash (-6..6); without b as before; out of range or a text refused', async () => {
  const st = (o = {}) => ({ s: 1, po: 'h', h: 0, g: 0, qh: [0, 0, 0, 0, 0], qg: [0, 0, 0, 0, 0], q: 360, l: 25, d: 1, f: 35, hf: 0, ot: 0, pt: 0, fp: 'h', ...o });
  await assertSucceeds(setDoc(doc(alice(), 'rooms', '51234'), roomDoc('alice')));
  await assertSucceeds(updateDoc(doc(bob(), 'rooms', '51234'), { n: 1, 'teams.g': idn('AWAY'), 'seats.g': { u: 'bob', t: 2 } }));
  await assertSucceeds(updateDoc(doc(alice(), 'rooms', '51234'), { n: 2, phase: 'pick', st: st(), 'seats.h': { u: 'alice', t: 3 } }));                 // an older phone: no b
  await assertSucceeds(updateDoc(doc(alice(), 'rooms', '51234'), { n: 3, phase: 'pick', st: st({ s: 2, b: -2.5 }), 'seats.h': { u: 'alice', t: 4 } }));
  await assertFails(updateDoc(doc(alice(), 'rooms', '51234'), { n: 4, phase: 'pick', st: st({ s: 3, b: 7 }), 'seats.h': { u: 'alice', t: 5 } }));      // off the field
  await assertFails(updateDoc(doc(alice(), 'rooms', '51234'), { n: 4, phase: 'pick', st: st({ s: 3, b: 'L' }), 'seats.h': { u: 'alice', t: 5 } }));    // not a number
  await assertFails(updateDoc(doc(alice(), 'rooms', '51234'), { n: 4, phase: 'pick', st: st({ s: 3, x: 1 }), 'seats.h': { u: 'alice', t: 5 } }));     // still no other new key
  await assertSucceeds(updateDoc(doc(bob(), 'rooms', '51234'), { n: 4, phase: 'pick', st: st({ s: 3, po: 'g', b: 6 }), 'seats.g': { u: 'bob', t: 6 } }));
});
test('rooms looks (v6.19, #636): a team may carry k, its styles and logo in one short text; without k as before; anything else refused', async () => {
  const L = (n, k) => ({ ...idn(n), k }), S = o => ({ teams: { h: o } });
  let i = 61000; const code = () => String(++i);
  for (const k of ['camo,tiger,chrome,1,bolt,', ',,,0,M,W', ',,,0,,', 'carbon,,,0,shield,', 'pixel,pixel,pixel,1,crest,7']) await assertSucceeds(setDoc(doc(alice(), 'rooms', code()), roomDoc('alice', S(L('HOME', k)))));
  for (const k of ['', 'camo', 'camo,tiger,chrome,2,bolt,', 'camo,tiger,chrome,1,bolt,WW', 'camo,tiger,chrome,1,<b>,', 'camouflage,,,0,,', ',,,0,,,', 7, true, { a: 1 }, ['x'], null]) await assertFails(setDoc(doc(alice(), 'rooms', code()), roomDoc('alice', S(L('HOME', k)))));
  // v6.33 (#684): six more, together or not at all: three second colors, the stripes of socks and sleeves, the sleeve stripe's color
  for (const k of ['fade,tiger,camo,0,bolt,,17191f,ffffff,ff8a2a,wide,two,17191f', ',,,0,M,W,,,,half,,', ',,,0,,,,,,,none,', 'fade,,,1,,,17191f,,,,,']) await assertSucceeds(setDoc(doc(alice(), 'rooms', code()), roomDoc('alice', S(L('HOME', k)))));
  for (const k of ['fade,,,0,,,17191f', 'fade,,,0,,,#17191f,,,,,', 'fade,,,0,,,17191F,,,,,', 'fade,,,0,,,17191f,,,wide2,,', 'fade,,,0,,,17191f,,,,,,', 'fade,,,0,,,17191f0,,,,,', 'fade,,,0,,,17191f,,,striped,,']) await assertFails(setDoc(doc(alice(), 'rooms', code()), roomDoc('alice', S(L('HOME', k)))));
  await assertFails(setDoc(doc(alice(), 'rooms', code()), roomDoc('alice', S({ ...idn('HOME'), look: 'camo' }))));                                   // still no other new key
  const h = idn('HOME'); await assertFails(setDoc(doc(alice(), 'rooms', code()), roomDoc('alice', S({ ...h, u: { ...h.u, helmet: { ...h.u.helmet, look: 'camo' } } }))));   // the uniform itself stays as it was
  // new host, new guest
  const seat = (u, t) => ({ u, t, v: '6.19|71' });
  await assertSucceeds(setDoc(doc(alice(), 'rooms', '61500'), roomDoc('alice', { ...S(L('HOME', 'camo,tiger,chrome,1,bolt,')), seats: { h: seat('alice', 1), g: { u: '', t: 0 } } })));
  await assertFails(updateDoc(doc(bob(), 'rooms', '61500'), { n: 1, 'teams.g': L('AWAY', 'x;y'), 'seats.g': seat('bob', 2) }));
  await assertSucceeds(updateDoc(doc(bob(), 'rooms', '61500'), { n: 1, 'teams.g': L('AWAY', ',,,0,M,A'), 'seats.g': seat('bob', 2) }));
  await assertFails(updateDoc(doc(bob(), 'rooms', '61500'), { n: 2, 'teams.g': L('AWAY', 'ice,,,0,,'), 'seats.g': seat('bob', 3) }));                 // fixed once you are in
  const st = { s: 1, po: 'h', h: 0, g: 0, qh: [0, 0, 0, 0, 0], qg: [0, 0, 0, 0, 0], q: 360, l: 25, d: 1, f: 35, hf: 0, ot: 0, pt: 0, fp: 'h', b: -2 };
  await assertSucceeds(updateDoc(doc(alice(), 'rooms', '61500'), { n: 2, phase: 'pick', st, 'seats.h': seat('alice', 4) }));                           // the game itself goes on as before
  // new host, old guest
  await assertSucceeds(setDoc(doc(alice(), 'rooms', '61501'), roomDoc('alice', S(L('HOME', 'camo,,,0,,')))));
  await assertSucceeds(updateDoc(doc(bob(), 'rooms', '61501'), { n: 1, 'teams.g': idn('AWAY'), 'seats.g': { u: 'bob', t: 2 } }));
});
test('rtclink (unchanged): host creates, one guest answers once, host cannot answer, bad code refused', async () => {
  const link = (o = {}) => ({ schema: 1, created: Date.now(), host: 'alice', offer: 'sdp-offer', guest: null, answer: null, ...o });
  await assertSucceeds(setDoc(doc(alice(), 'rtclink', '48213'), link()));
  await assertFails(setDoc(doc(bob(), 'rtclink', '48214'), link()));                                  // host must be me
  await assertFails(setDoc(doc(alice(), 'rtclink', '4821'), link()));
  await assertFails(setDoc(doc(anon(), 'rtclink', '48215'), link()));
  await assertSucceeds(getDoc(doc(bob(), 'rtclink', '48213')));
  await assertFails(getDoc(doc(anon(), 'rtclink', '48213')));
  await assertFails(updateDoc(doc(alice(), 'rtclink', '48213'), { guest: 'alice', answer: 'x' }));  // host cannot answer
  await assertSucceeds(updateDoc(doc(bob(), 'rtclink', '48213'), { guest: 'bob', answer: 'sdp-answer' }));
  const carol = env.authenticatedContext('carol').firestore();
  await assertFails(updateDoc(doc(carol, 'rtclink', '48213'), { guest: 'carol', answer: 'y' }));    // already answered
  await assertFails(getDocs(collection(bob(), 'rtclink')));
});
});

/* ===== full: from rules.full.test.mjs ===== */
describe('full', () => {
// Rules test for the FULL-league candidate: only the size limit of a league copy changed (100000 -> 130000 characters).

const CODE_A = 'K7QM-4TXP-92HD-WNFA';
const CODE_B = 'HJ3N-PRZ6-D8EC-X5TV';
const mk = n => 'PPSAVE1:g:abc123:' + 'x'.repeat(n);
const league = (o = {}) => ({ data: mk(50), flag: 'active', updatedAt: Date.now(), owner: 'alice', schema: 1, ...o });

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });
const alice = () => env.authenticatedContext('alice').firestore();
const bob = () => env.authenticatedContext('bob').firestore();
const anon = () => env.unauthenticatedContext().firestore();
const room = 130000 - mk(0).length;           // the filler that makes the data exactly 130000 characters

test('full-1: a league copy of 100000 characters (refused by the old rules) is accepted now', async () => {
  const exactly100000 = 100000 - mk(0).length;
  await assertSucceeds(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(exactly100000) })));
});
test('full-2: 129999 characters is accepted (create)', async () => {
  await assertSucceeds(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(room - 1) })));
});
test('full-3: exactly 130000 characters is refused (create)', async () => {
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(room) })));
});
test('full-4: far over the limit is refused (create)', async () => {
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(room + 50000) })));
});
test('full-5: the owner updates a small copy to 129999 characters, but not to 130000', async () => {
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'leagues', CODE_A), league({ updatedAt: Date.now() - 1000 })); });
  await assertSucceeds(updateDoc(doc(alice(), 'leagues', CODE_A), { data: mk(room - 1), updatedAt: Date.now() }));
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { data: mk(room), updatedAt: Date.now() + 1000 }));
});
test('full-6: the other rules are still there: empty data, a wrong prefix, another owner, no sign-in, a bad code', async () => {
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: '' })));
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: 'NOTAGAME:' + 'x'.repeat(100) })));
  await assertFails(setDoc(doc(bob(), 'leagues', CODE_A), league({ owner: 'alice' })));
  await assertFails(setDoc(doc(anon(), 'leagues', CODE_A), league()));
  await assertFails(setDoc(doc(alice(), 'leagues', 'AAAA-AAAA-AAAA-AAAA-AAAA'), league()));
  await assertSucceeds(setDoc(doc(alice(), 'leagues', CODE_B), league()));
});
});

/* ===== playbook: from rules.playbook.test.mjs ===== */
describe('playbook', () => {
// Rules test for the ACCOUNT PLAYBOOK candidate: users/{uid}/playbook/book.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const book = (db, uid = UID_A, d = 'book') => doc(db, 'users', uid, 'playbook', d);
const play = i => ({ name: 'PLAY ' + i, p: [0, 1, 2, 3, 4].map(k => ({ x: k, y: 2, t: 'r', d: 3, f: 0 })) });
const plays = n => Array.from({ length: n }, (_, i) => play(i));
const good = (o = {}) => ({ plays: plays(5), libv: 3, t: 1000, by: 'ab12cd34', n: 5, ...o });
const seed = (o = {}, uid = UID_A) => env.withSecurityRulesDisabled(async c => { await setDoc(book(c.firestore(), uid), good(o)); });

// ---- the owner ----
test('pb-1: the owner creates the book with a Google sign-in', async () => {
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), good()));
});
test('pb-2: the owner reads it back (get)', async () => {
  await seed();
  const s = await assertSucceeds(getDoc(book(asGoogle(UID_A))));
  if (!s.exists() || s.data().n !== 5 || s.data().plays.length !== 5) throw new Error('the book read back is not what was written');
});
test('pb-3: the owner updates it with a newer t', async () => {
  await seed({ t: 1000 });
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), good({ t: 2000, n: 6, plays: plays(6) })));
});
test('pb-4: an equal t is accepted (the same phone saves again)', async () => {
  await seed({ t: 1000 });
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), good({ t: 1000 })));
});

test('pb-5b: an empty book (0 plays) is accepted', async () => {
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), good({ plays: [], n: 0 })));
});
test('pb-6: updateDoc (a partial write) that keeps the shape is accepted, and one that breaks it is refused', async () => {
  await seed({ t: 1000 });
  await assertSucceeds(updateDoc(book(asGoogle(UID_A)), { t: 1500, n: 5 }));
  await assertFails(updateDoc(book(asGoogle(UID_A)), { t: 1200 }));          // older than 1500
});

// ---- another person, no sign-in, anonymous ----
test('pb-7: another account cannot read the book', async () => {
  await seed();
  await assertFails(getDoc(book(asGoogle(UID_B), UID_A)));
});
test('pb-8: another account cannot write (create) in my path', async () => {
  await assertFails(setDoc(book(asGoogle(UID_B), UID_A), good()));
});
test('pb-9: another account cannot overwrite an existing book', async () => {
  await seed({ t: 1000 });
  await assertFails(setDoc(book(asGoogle(UID_B), UID_A), good({ t: 5000 })));
  await assertFails(updateDoc(book(asGoogle(UID_B), UID_A), { t: 5000 }));
});
test('pb-10: an anonymous sign-in cannot read, even with the right uid', async () => {
  await seed();
  await assertFails(getDoc(book(asAnon(UID_A))));
});
test('pb-11: an anonymous sign-in cannot write, even with the right uid (create and update)', async () => {
  await assertFails(setDoc(book(asAnon(UID_A)), good()));
  await seed({ t: 1000 });
  await assertFails(setDoc(book(asAnon(UID_A)), good({ t: 2000 })));
});
test('pb-12: no sign-in at all cannot read or write', async () => {
  await seed();
  await assertFails(getDoc(book(asNone())));
  await assertFails(setDoc(book(asNone()), good({ t: 2000 })));
});

// ---- the shape ----
test('pb-13: an extra key is refused (create and update)', async () => {
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ email: 'a@b.c' })));
  await seed({ t: 1000 });
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ t: 2000, leagues: ['x'] })));
});
test('pb-14: plays that is not a list is refused (a string, a map)', async () => {
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ plays: 'abcdef' })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ plays: { a: 1, b: 2 } })));
});
test('pb-15: t must be a whole number (a string and a fraction are refused)', async () => {
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ t: '1000' })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ t: 1000.5 })));
});
test('pb-16: libv and n must be whole numbers', async () => {
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ libv: 'x' })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ n: 'five' })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ n: 5.5 })));
});
test('pb-17: by must be a string of at most 12 characters', async () => {
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), good({ by: '123456789012' })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ by: '1234567890123', t: 2000 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ by: ['ab'], t: 2000 })));
});
test('pb-18: a missing field is refused (t, libv, by, n, plays)', async () => {
  for (const k of ['t', 'libv', 'by', 'n', 'plays']) {
    const d = good(); delete d[k];
    await assertFails(setDoc(book(asGoogle(UID_A)), d));
  }
});

// ---- newest edit wins ----
test('pb-19: an older t than the stored one is refused', async () => {
  await seed({ t: 5000 });
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ t: 4999 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ t: 0 })));
});

// ---- what a client may never do ----

test('pb-21: nobody can list the playbook collection (the owner and another account)', async () => {
  await seed();
  await assertFails(getDocs(collection(asGoogle(UID_A), 'users', UID_A, 'playbook')));
  await assertFails(getDocs(collection(asGoogle(UID_B), 'users', UID_A, 'playbook')));
});
test('pb-22: a document named anything but book is refused (read and write)', async () => {
  await env.withSecurityRulesDisabled(async c => { await setDoc(book(c.firestore(), UID_A, 'other'), good()); });
  await assertFails(setDoc(book(asGoogle(UID_A), UID_A, 'other2'), good()));
  await assertFails(setDoc(book(asGoogle(UID_A), UID_A, 'Book'), good()));
  await assertFails(getDoc(book(asGoogle(UID_A), UID_A, 'other')));
});

// ---- the rest of the rules is still as it was (the college candidate) ----
const CODE = 'K7QM-4TXP-92HD-WNFA';
const league = (o = {}) => ({ data: 'PPSAVE1:g:abc123:' + 'x'.repeat(50), flag: 'active', updatedAt: Date.now(), owner: UID_A, schema: 1, ...o });
test('pb-23: a league save still works as before (anonymous creates, no sign-in refused, no list)', async () => {
  await assertSucceeds(setDoc(doc(asAnon(UID_A), 'leagues', CODE), league()));
  await assertFails(setDoc(doc(asNone(), 'leagues', 'HJ3N-PRZ6-D8EC-X5TV'), league()));
  await assertFails(getDocs(collection(asAnon(UID_A), 'leagues')));
});
test('pb-24: nothing else under users is open (the user document, another collection, the users list)', async () => {
  await assertFails(setDoc(doc(asGoogle(UID_A), 'users', UID_A), { a: 1 }));
  await assertFails(setDoc(doc(asGoogle(UID_A), 'users', UID_A, 'other', 'x'), { a: 1 }));
  await assertFails(getDocs(collection(asGoogle(UID_A), 'users')));
  await assertFails(setDoc(doc(asGoogle(UID_A), 'users', UID_A, 'playbook', 'book', 'deep', 'x'), { a: 1 }));
});
});

/* ===== reports: from rules.reports.test.mjs ===== */
describe('reports', () => {
// Rules test for the REPORTS candidate: users/{uid}/reports/{id} (SEND TO ME) and the linked-league score cap of 80.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const rep = (db, uid = UID_A, id = 'rmjx3k9a1abcde') => doc(db, 'users', uid, 'reports', id);
const good = (o = {}) => ({ txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: test', t: Date.now(), v: '2.82', by: 'ab12cd34', ...o });

test('rp-1: the owner creates a report with a Google sign-in', async () => { await assertSucceeds(setDoc(rep(asGoogle(UID_A)), good())); });
test('rp-2: an anonymous sign-in is refused', async () => { await assertFails(setDoc(rep(asAnon(UID_A)), good())); });
test('rp-3: no sign-in is refused', async () => { await assertFails(setDoc(rep(asNone()), good())); });
test('rp-4: another account cannot write into this account', async () => { await assertFails(setDoc(rep(asGoogle(UID_B), UID_A), good())); });

test('rp-6: the text must be 1 to 20000 characters', async () => {
  await assertSucceeds(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1aaaaa'), good({ txt: 'x'.repeat(20000) })));
  await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1bbbbb'), good({ txt: 'x'.repeat(20001) })));
  await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1ccccc'), good({ txt: '' })));
  await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1ddddd'), good({ txt: 12345 })));
});
test('rp-7: only the four keys, all of them, with the right types', async () => {
  const db = asGoogle(UID_A);
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1eeeee'), good({ extra: 1 })));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1fffff'), { txt: 'a', t: Date.now(), v: '2.82' }));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1ggggg'), good({ t: 'now' })));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1hhhhh'), good({ v: '1234567890123' })));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1iiiii'), good({ by: 'x'.repeat(13) })));
});
test('rp-8: a time far in the future is refused', async () => { await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1jjjjj'), good({ t: Date.now() + 3600000 }))); });
test('rp-9: the id must look like r + 10 to 20 lowercase letters or digits', async () => {
  const db = asGoogle(UID_A);
  await assertFails(setDoc(rep(db, UID_A, 'book'), good()));
  await assertFails(setDoc(rep(db, UID_A, 'Rmjx3k9a1abcde'), good()));
  await assertFails(setDoc(rep(db, UID_A, 'rshort'), good()));
  await assertFails(setDoc(rep(db, UID_A, 'r' + 'a'.repeat(21)), good()));
});
test('rp-10: the playbook path still works for the owner', async () => {
  await assertSucceeds(setDoc(doc(asGoogle(UID_A), 'users', UID_A, 'playbook', 'book'), { plays: [], libv: 1, t: 1000, by: 'ab12cd34', n: 0 }));
});

// ---- the linked-league score cap: 0 to 80 ----
const LG = 'abcdefghij0123456789';
const seedLg = () => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), { n: 8 });
  await setDoc(doc(db, 'lgs', LG, 'slots', '0'), { uid: UID_A, g: null, nm: 'A', since: Date.now() });
});
const sub = (pa, pb) => ({ a: 0, b: 1, pa, pb, uid: UID_A, t: Date.now(), gi: 0 });
const subRef = (db) => doc(db, 'lgs', LG, 'subs', '1-3-0');
test('sc-1: scores up to 80 are accepted (56 and 80)', async () => {
  await seedLg();
  await assertSucceeds(setDoc(subRef(asGoogle(UID_A)), sub(56, 3)));
  await assertSucceeds(setDoc(subRef(asGoogle(UID_A)), sub(80, 79)));
});
test('sc-2: 81 and negative scores are refused', async () => {
  await seedLg();
  await assertFails(setDoc(subRef(asGoogle(UID_A)), sub(81, 3)));
  await assertFails(setDoc(subRef(asGoogle(UID_A)), sub(3, 81)));
  await assertFails(setDoc(subRef(asGoogle(UID_A)), sub(-1, 3)));
});
});

/* ===== reports2: from rules.reports2.test.mjs ===== */
describe('reports2', () => {
// Rules test for the REPORTS candidate: users/{uid}/reports/{id} (SEND TO ME) and the linked-league score cap of 80.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const rep = (db, uid = UID_A, id = 'rmjx3k9a1abcde') => doc(db, 'users', uid, 'reports', id);
const good = (o = {}) => ({ txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: test', t: Date.now(), v: '2.82', by: 'ab12cd34', ...o });

test('rp-1: the owner creates a report with a Google sign-in', async () => { await assertSucceeds(setDoc(rep(asGoogle(UID_A)), good())); });
test('rp-2: an anonymous sign-in is refused', async () => { await assertFails(setDoc(rep(asAnon(UID_A)), good())); });
test('rp-3: no sign-in is refused', async () => { await assertFails(setDoc(rep(asNone()), good())); });
test('rp-4: another account cannot write into this account', async () => { await assertFails(setDoc(rep(asGoogle(UID_B), UID_A), good())); });

test('rp-6: the text must be 1 to 20000 characters', async () => {
  await assertSucceeds(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1aaaaa'), good({ txt: 'x'.repeat(20000) })));
  await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1bbbbb'), good({ txt: 'x'.repeat(20001) })));
  await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1ccccc'), good({ txt: '' })));
  await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1ddddd'), good({ txt: 12345 })));
});
test('rp-7: only the four keys, all of them, with the right types', async () => {
  const db = asGoogle(UID_A);
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1eeeee'), good({ extra: 1 })));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1fffff'), { txt: 'a', t: Date.now(), v: '2.82' }));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1ggggg'), good({ t: 'now' })));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1hhhhh'), good({ v: '1234567890123' })));
  await assertFails(setDoc(rep(db, UID_A, 'rmjx3k9a1iiiii'), good({ by: 'x'.repeat(13) })));
});
test('rp-8: a time far in the future is refused', async () => { await assertFails(setDoc(rep(asGoogle(UID_A), UID_A, 'rmjx3k9a1jjjjj'), good({ t: Date.now() + 3600000 }))); });
test('rp-9: the id must look like r + 10 to 20 lowercase letters or digits', async () => {
  const db = asGoogle(UID_A);
  await assertFails(setDoc(rep(db, UID_A, 'book'), good()));
  await assertFails(setDoc(rep(db, UID_A, 'Rmjx3k9a1abcde'), good()));
  await assertFails(setDoc(rep(db, UID_A, 'rshort'), good()));
  await assertFails(setDoc(rep(db, UID_A, 'r' + 'a'.repeat(21)), good()));
});
test('rp-10: the playbook path still works for the owner', async () => {
  await assertSucceeds(setDoc(doc(asGoogle(UID_A), 'users', UID_A, 'playbook', 'book'), { plays: [], libv: 1, t: 1000, by: 'ab12cd34', n: 0 }));
});

// ---- the linked-league score cap: 0 to 80 ----
const LG = 'abcdefghij0123456789';
const seedLg = () => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), { n: 8 });
  await setDoc(doc(db, 'lgs', LG, 'slots', '0'), { uid: UID_A, g: null, nm: 'A', since: Date.now() });
});
const sub = (pa, pb) => ({ a: 0, b: 1, pa, pb, uid: UID_A, t: Date.now(), gi: 0 });
const subRef = (db) => doc(db, 'lgs', LG, 'subs', '1-3-0');
test('sc-1: scores up to 80 are accepted (56 and 80)', async () => {
  await seedLg();
  await assertSucceeds(setDoc(subRef(asGoogle(UID_A)), sub(56, 3)));
  await assertSucceeds(setDoc(subRef(asGoogle(UID_A)), sub(80, 79)));
});
test('sc-2: 81 and negative scores are refused', async () => {
  await seedLg();
  await assertFails(setDoc(subRef(asGoogle(UID_A)), sub(81, 3)));
  await assertFails(setDoc(subRef(asGoogle(UID_A)), sub(3, 81)));
  await assertFails(setDoc(subRef(asGoogle(UID_A)), sub(-1, 3)));
});
});

/* ===== pb80: from rules.pb80.test.mjs ===== */
describe('pb80', () => {
// Rules test for the PB80 candidate: the playbook holds up to 80 plays (account document and linked team document), 81 is refused.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const play = (i) => ({ name: 'P' + i, p: [0, 1, 2, 3, 4].map(k => ({ x: k, y: 0, t: 'go', d: 10, f: 0 })) });
const plays = (n) => Array.from({ length: n }, (_, i) => play(i));
const book = (db, uid = UID_A) => doc(db, 'users', uid, 'playbook', 'book');
const bk = (n, o = {}) => ({ plays: plays(n), libv: 3, t: 1000, by: 'ab12cd34', n, ...o });

test('pb-1: the account playbook takes 40, 41 and 80 plays', async () => {
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(40)));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(41, { t: 2000 })));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(80, { t: 3000 })));
});

test('pb-3: the older rules still hold: anonymous, another account, going back in time, extra keys', async () => {
  await assertFails(setDoc(book(asAnon(UID_A)), bk(10)));
  await assertFails(setDoc(book(asGoogle(UID_B), UID_A), bk(10)));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(10, { t: 5000 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), bk(10, { t: 4000 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), bk(10, { t: 6000, extra: 1 })));
});
test('pb-4: the reports read from REPORTS-2 is still there (owner reads, others do not)', async () => {
  const rp = (db, uid = UID_A) => doc(db, 'users', uid, 'reports', 'rmjx3k9a1abcde');
  await assertSucceeds(setDoc(rp(asGoogle(UID_A)), { txt: 'X', t: Date.now(), v: '2.84', by: 'ab12cd34' }));
  await assertSucceeds(getDoc(rp(asGoogle(UID_A))));
  await assertSucceeds(getDocs(collection(asGoogle(UID_A), 'users', UID_A, 'reports')));
  await assertFails(getDoc(rp(asGoogle(UID_B), UID_A)));
});

// ---- the linked team document: pb.plays at most 80 ----
const LG = 'abcdefghij0123456789';
const seed = () => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), { n: 8, commish: 'someoneElse' });
  await setDoc(doc(db, 'lgs', LG, 'slots', '0'), { uid: UID_A, g: null, nm: 'A', since: Date.now() });
  await setDoc(doc(db, 'lgs', LG, 'teams', '0'), { id: '0', nm: 'ALPHA', ro: [1, 2, 3, 4, 5] });
});
const team = (db) => doc(db, 'lgs', LG, 'teams', '0');
test('pb-5: the slot owner puts 40 and 80 plays into his team document', async () => {
  await seed();
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: { plays: plays(40), libv: 3 } }));
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: { plays: plays(80), libv: 3 } }));
});
});

/* ===== stats: from rules.stats.test.mjs ===== */
describe('stats', () => {
// Rules test for the STATS candidate (v2.86): box scores. A sub document may carry bx (string, at most 2500 characters),
// a week document may carry bx (string, at most 40000), both optional; a number, a map or any other new key is refused; the old rules (pb80) still hold.

const OWNER_UID = 'uidOwnerOOOOOOOOOOO9';

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const CM = 'uidCommishCCCCCCCCC1', UID_A = 'uidAliceAAAAAAAAAAAA2', UID_B = 'uidBobBBBBBBBBBBBBBB3';
const LG = 'abcdefghij0123456789';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const seed = () => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), { n: 8, commish: CM, lay: 2 });
  await setDoc(doc(db, 'lgs', LG, 'slots', '0'), { uid: UID_A, g: null, nm: 'A', since: Date.now() });
});
const sub = (db) => doc(db, 'lgs', LG, 'subs', '3-2-0');
const week = (db) => doc(db, 'lgs', LG, 'weeks', '3-2');
const subDoc = (o = {}) => ({ a: 0, b: 1, pa: 24, pb: 17, uid: UID_A, t: Date.now(), gi: 0, ...o });
const weekDoc = (o = {}) => ({ games: [{ a: 0, b: 1, pa: 24, pb: 17, src: 'sub' }, { a: 2, b: 3, pa: 10, pb: 7, src: 'sim' }, { a: 4, b: 5, pa: 3, pb: 0, src: 'sim' }, { a: 6, b: 7, pa: 21, pb: 20, src: 'sim' }], by: 'ab12cd34', t: Date.now(), ...o });
const box = (n) => JSON.stringify([3, 2, 0, 1, 24, 17, [[12, 30, 20, 250, 2, 1, 25, 100, 1, 2, 1, 1, 2, 3, 350, 3, 2], [-1, -1, -1, -1, -1, -1, -1, -1, -1, -1, -1, 1, 1, -1, 300, 2, 1]], [[['1', 30, 20, 250, 2, 1, 2]], []]]).padEnd(n, ' ');

test('st-1: a sub document without bx is judged as before (old phones)', async () => {
  await seed();
  await assertSucceeds(setDoc(sub(asGoogle(UID_A)), subDoc()));
  await assertSucceeds(setDoc(sub(asAnon(UID_A)), subDoc()));
});
test('st-2: a sub document may carry bx up to 2500 characters; 2501, a number, a list and another key are refused', async () => {
  await seed();
  await assertSucceeds(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: box(700) })));
  await assertSucceeds(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: 'x'.repeat(2500) })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: 'x'.repeat(2501) })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: 5 })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: [1, 2] })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: box(700), extra: 1 })));
});
test('st-3: a sub document with bx is still only for the owner of one of the two teams', async () => {
  await seed();
  await assertFails(setDoc(sub(asGoogle(UID_B)), subDoc({ uid: UID_B, bx: box(700) })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ uid: UID_B, bx: box(700) })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ a: 0, b: 0, bx: box(700) })));
});
test('st-4: a week document without bx is judged as before (old commissioner)', async () => {
  await seed();
  await assertSucceeds(setDoc(week(asGoogle(CM)), weekDoc()));
});
test('st-5: a week document may carry bx up to 40000 characters; 40001, a map and another key are refused', async () => {
  await seed();
  await assertSucceeds(setDoc(week(asGoogle(CM)), weekDoc({ bx: '[' + box(700) + ']' })));
  await assertSucceeds(setDoc(week(asGoogle(CM)), weekDoc({ bx: 'x'.repeat(40000) })));
  await assertFails(setDoc(week(asGoogle(CM)), weekDoc({ bx: 'x'.repeat(40001) })));
  await assertFails(setDoc(week(asGoogle(CM)), weekDoc({ bx: { a: 1 } })));
  await assertFails(setDoc(week(asGoogle(CM)), weekDoc({ bx: box(700), extra: 1 })));
});
test('st-6: only the commissioner writes a week document, with or without bx', async () => {
  await seed();
  await assertFails(setDoc(week(asGoogle(UID_A)), weekDoc({ bx: '[' + box(700) + ']' })));
  await assertFails(setDoc(week(asAnon(CM)), weekDoc({ bx: '[' + box(700) + ']' })));
});
test('st-7: any signed-in phone reads the week and sub documents with bx', async () => {
  await seed();
  await assertSucceeds(setDoc(week(asGoogle(CM)), weekDoc({ bx: '[' + box(700) + ']' })));
  await assertSucceeds(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: box(700) })));
  const d = await assertSucceeds(getDoc(week(asAnon(UID_B))));
  if (typeof d.data().bx !== 'string') throw new Error('bx missing in the week document');
  await assertSucceeds(getDoc(sub(asAnon(UID_B))));
});
test('st-8: the result rows stay {a,b,pa,pb,src}: an extra key inside a row is refused', async () => {
  await seed();
  const w = weekDoc(); w.games[0].bx = 'x';
  await assertFails(setDoc(week(asGoogle(CM)), w));
});

// ---- gameStats: create stays as it was, the owner alone reads (admin page) ----
const stat = (uid, o = {}) => ({ d: '{"x":1}', v: '2.86', f: 's', l: 'abcdefghij', u: uid, t: serverTimestamp(), s: 2, ...o });
const seedStats = () => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  for (let i = 0; i < 5; i++) await setDoc(doc(db, 'gameStats', 'g' + i), { d: '{"x":' + i + '}', v: '2.86', f: 's', l: 'abcdefghij', u: UID_A, t: new Date(), s: 2 });
});

test('st-10: create is unchanged (anonymous phone creates its own, not for another uid) and no client updates or deletes, not even the owner', async () => {
  await assertSucceeds(setDoc(doc(asAnon(UID_A), 'gameStats', 'n1'), stat(UID_A)));
  await assertFails(setDoc(doc(asAnon(UID_A), 'gameStats', 'n2'), stat(UID_B)));
  await seedStats();
  await assertFails(updateDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'g0'), { v: '9' }));
  await assertFails(deleteDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'g0')));
  await assertFails(setDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'n3'), stat(UID_A)));
});
});

/* ===== nopb: from rules.nopb.test.mjs ===== */
describe('nopb', () => {
// Rules test for the NOPB candidate (v2.88, Release B): a team document's pb (the old playbook copy) can no longer be written or changed; an existing pb may stay as it is and may be removed.
// It also re-checks what the STATS candidate added (bx in sub and week documents, the owner's gameStats read), so this one file proves the new rules keep everything.

const OWNER_UID = (RULES_TEXT.match(/function statsOwnerUid\(\) \{ return '([^']+)'/) || [])[1];   // the uid the candidate carries
let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const CM = 'uidCommishCCCCCCCCC1', UID_A = 'uidAliceAAAAAAAAAAAA2', UID_B = 'uidBobBBBBBBBBBBBBBB3';
const LG = 'abcdefghij0123456789';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const play = (i) => ({ name: 'P' + i, p: [0, 1, 2, 3, 4].map(k => ({ x: k, y: 0, t: 'go', d: 10, f: 0 })) });
const pbOf = (n) => ({ plays: Array.from({ length: n }, (_, i) => play(i)), libv: 3 });
const teamData = (o = {}) => ({ id: '0', nm: 'ALPHA', ro: [1, 2, 3, 4, 5], ...o });
const seed = (withPb) => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), { n: 8, commish: CM, lay: 2 });
  await setDoc(doc(db, 'lgs', LG, 'slots', '0'), { uid: UID_A, g: null, nm: 'A', since: Date.now() });
  await setDoc(doc(db, 'lgs', LG, 'teams', '0'), teamData(withPb ? { pb: pbOf(2) } : {}));
});
const team = (db) => doc(db, 'lgs', LG, 'teams', '0');

test('nb-2: a document that already holds pb still accepts the owner\'s other changes (pb stays as it is)', async () => {
  await seed(true);
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { nm: 'RENAMED' }));
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { stx: { relief: 1, drv: 0 } }));
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: pbOf(2) }));   // the very same pb (unchanged) is a no-op
});
test('nb-3: the owner can REMOVE the old pb (what v2.87 does once)', async () => {
  await seed(true);
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: deleteField() }));
  const d = await assertSucceeds(getDoc(team(asGoogle(UID_B))));
  if (d.data().pb !== undefined) throw new Error('pb is still there');
});

test('nb-6: the other team-document extras are unchanged (look, wardrobe, options)', async () => {
  await seed(false);
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { lk: { c: '#112233', d: '#445566' }, stx: { relief: 0, drv: 1, q: 90 }, lo: { wd: 1, un: 2 } }));
  await assertFails(updateDoc(team(asGoogle(UID_A)), { sty: { a: 1 } }));   // the personality is the commissioner's (as before)
});

// ---- carried over from the STATS candidate ----
const sub = (db) => doc(db, 'lgs', LG, 'subs', '3-2-0');
const week = (db) => doc(db, 'lgs', LG, 'weeks', '3-2');
const subDoc = (o = {}) => ({ a: 0, b: 1, pa: 24, pb: 17, uid: UID_A, t: Date.now(), gi: 0, ...o });
const weekDoc = (o = {}) => ({ games: [{ a: 0, b: 1, pa: 24, pb: 17, src: 'sub' }, { a: 2, b: 3, pa: 10, pb: 7, src: 'sim' }, { a: 4, b: 5, pa: 3, pb: 0, src: 'sim' }, { a: 6, b: 7, pa: 21, pb: 20, src: 'sim' }], by: 'ab12cd34', t: Date.now(), ...o });
test('nb-7: box scores still travel: a sub document with bx (<= 2500) and a week document with bx (<= 40000), larger refused', async () => {
  await seed(false);
  await assertSucceeds(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: 'x'.repeat(700) })));
  await assertFails(setDoc(sub(asGoogle(UID_A)), subDoc({ bx: 'x'.repeat(2501) })));
  await assertSucceeds(setDoc(week(asGoogle(CM)), weekDoc({ bx: 'x'.repeat(5000) })));
  await assertFails(setDoc(week(asGoogle(CM)), weekDoc({ bx: 'x'.repeat(40001) })));
  await assertSucceeds(setDoc(week(asGoogle(CM)), weekDoc()));   // old commissioner: no bx
});
test('nb-8: the owner still reads gameStats in pages; nobody else does', async () => {
  if (!OWNER_UID) throw new Error('the candidate has no statsOwnerUid');
  await env.withSecurityRulesDisabled(async c => { const db = c.firestore(); for (let i = 0; i < 3; i++) await setDoc(doc(db, 'gameStats', 'g' + i), { d: '{}', v: '2.88', f: 's', l: 'abcdefghij', u: UID_A, t: new Date(), s: 2 }); });
  await assertSucceeds(getDocs(query(collection(asGoogle(OWNER_UID), 'gameStats'), orderBy(documentId()), limit(2))));
  await assertFails(getDocs(query(collection(asGoogle(UID_A), 'gameStats'), orderBy(documentId()), limit(2))));
  await assertFails(getDoc(doc(asAnon(OWNER_UID), 'gameStats', 'g0')));
});
});

/* ===== recs: from rules.recs.test.mjs ===== */
describe('recs', () => {
// Rules test for the RECS candidate: gameRecs/{id} (SEND RECORDING).

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2', UID_ADM = 'uidAdminCCCCCCCCCCCC3';
const ADMIN = 'micahbennett@gmail.com', ALICE = 'alice@example.com';
const gtok = (email, verified = true) => ({ email, email_verified: verified, firebase: { sign_in_provider: 'google.com' } });
const asAlice = () => env.authenticatedContext(UID_A, gtok(ALICE)).firestore();
const asBob = () => env.authenticatedContext(UID_B, gtok('bob@example.com')).firestore();
const asAdmin = () => env.authenticatedContext(UID_ADM, gtok(ADMIN)).firestore();
const asAdminUnverified = () => env.authenticatedContext(UID_ADM, gtok(ADMIN, false)).firestore();
const asAnon = (uid = UID_A) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const rec = (db, id = 'gmjx3k9a1abcde') => doc(db, 'gameRecs', id);
const good = (o = {}) => ({ z: 'H4sIAAAAAAAAA6tWSs5IzU3NK1GyUlDKSM3JyVcoyUhVKM7ILwEAbc8c3xoAAAA=', t: Date.now(), v: '3.36', from: ALICE, mode: 'quick', snaps: 24, flags: 2, kb: 92, ...o });
const seed = (id = 'gmjx3k9a1abcde') => env.withSecurityRulesDisabled(async c => { await setDoc(rec(c.firestore(), id), good()); });

test('gr-1: a signed-in player creates a recording with her own e-mail', async () => { await assertSucceeds(setDoc(rec(asAlice()), good())); });
test('gr-2: league, quick and dfo are the only modes', async () => {
  const db = asAlice();
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1aaaaa'), good({ mode: 'league' })));
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1bbbbb'), good({ mode: 'dfo' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ccccc'), good({ mode: 'online' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ddddd'), good({ mode: 5 })));
});
test('gr-3: a wrong or missing from is refused', async () => {
  const db = asAlice();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1aaaaa'), good({ from: 'someone@example.com' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1bbbbb'), good({ from: ADMIN })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ccccc'), good({ from: '' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ddddd'), good({ from: 5 })));
  const { from, ...noFrom } = good();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1eeeee'), noFrom));
});
test('gr-4: signed out and anonymous are refused', async () => {
  await assertFails(setDoc(rec(asNone()), good()));
  await assertFails(setDoc(rec(asAnon()), good()));
});
test('gr-5: a Google sign-in without a verified e-mail is refused', async () => {
  await assertFails(setDoc(rec(env.authenticatedContext(UID_A, gtok(ALICE, false)).firestore()), good()));
});
test('gr-6: a player cannot get or list any recording, not even her own', async () => {
  await seed();
  const a = asAlice();
  await assertFails(getDoc(rec(a)));
  await assertFails(getDocs(collection(a, 'gameRecs')));
  await assertFails(getDoc(rec(asBob())));
  await assertFails(getDocs(collection(asBob(), 'gameRecs')));
  await assertFails(getDoc(rec(asAnon())));
  await assertFails(getDocs(collection(asNone(), 'gameRecs')));
});
test('gr-7: the admin (verified micahbennett@gmail.com) can get and list; unverified cannot', async () => {
  await seed();
  const db = asAdmin();
  await assertSucceeds(getDoc(rec(db)));
  await assertSucceeds(getDocs(collection(db, 'gameRecs')));
  await assertFails(getDoc(rec(asAdminUnverified())));
  await assertFails(getDocs(collection(asAdminUnverified(), 'gameRecs')));
});

test('gr-9: z must be a string of 1 to 900000 characters', async () => {
  const db = asAlice();
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1aaaaa'), good({ z: 'A'.repeat(900000) })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1bbbbb'), good({ z: 'A'.repeat(900001) })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ccccc'), good({ z: '' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ddddd'), good({ z: 12345 })));
});
test('gr-10: exactly the eight keys, the right types, sane numbers, a recent time', async () => {
  const db = asAlice();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1eeeee'), good({ extra: 1 })));
  const { kb, ...noKb } = good();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1fffff'), noKb));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ggggg'), good({ t: 'now' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1hhhhh'), good({ t: Date.now() + 3600000 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1iiiii'), good({ v: '1234567890123' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1jjjjj'), good({ snaps: -1 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1kkkkk'), good({ snaps: 1001 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1lllll'), good({ flags: 1001 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1mmmmm'), good({ flags: 1.5 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1nnnnn'), good({ kb: 0 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ooooo'), good({ kb: 20001 })));
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1ppppp'), good({ snaps: 0, flags: 0, kb: 1 })));
});
test('gr-11: the id must look like g + 10 to 20 lowercase letters or digits', async () => {
  const db = asAlice();
  await assertFails(setDoc(rec(db, 'book'), good()));
  await assertFails(setDoc(rec(db, 'Gmjx3k9a1abcde'), good()));
  await assertFails(setDoc(rec(db, 'gshort'), good()));
  await assertFails(setDoc(rec(db, 'g' + 'a'.repeat(21)), good()));
  await assertFails(setDoc(rec(db, 'rmjx3k9a1abcde'), good()));
  await assertSucceeds(setDoc(rec(db, 'g' + 'a'.repeat(20)), good()));
});
test('gr-12: adminReports still works as before (create by a player, no read by a player)', async () => {
  const db = asAlice(), r = doc(db, 'adminReports', 'rmjx3k9a1abcde');
  await assertSucceeds(setDoc(r, { txt: 'x', t: Date.now(), v: '3.36', by: 'ab12cd34', from: ALICE }));
  await assertFails(getDoc(r));
});

// v3.48: config/{id} = the admin's PLAY DATA switch
const cfg = (db, id = 'recs') => doc(db, 'config', id);
test('cf-1: anyone can read config/recs; only the admin writes it, with on (bool) and every (1 to 20) only', async () => {
  await env.withSecurityRulesDisabled(async c => { await setDoc(cfg(c.firestore()), { on: false, every: 3 }); });
  await assertSucceeds(getDoc(cfg(asNone())));
  await assertSucceeds(getDoc(cfg(asAnon())));
  await assertSucceeds(getDoc(cfg(asAlice())));
  await assertFails(getDocs(collection(asAlice(), 'config')));
  await assertFails(setDoc(cfg(asAlice()), { on: true, every: 1 }));
  await assertFails(setDoc(cfg(asAdminUnverified()), { on: true, every: 1 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: true, every: 1 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: false, every: 20 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 0 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 21 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: 'yes', every: 3 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 2.5 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, extra: 1 }));
  await assertFails(deleteDoc(cfg(asAdmin())));
});
test('cf-2: v3.50 rep (1 report every N games): optional, an int 1 to 20, admin only', async () => {
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 1 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 20 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: false, every: 3 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 0 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 21 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: '2' }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 1.5 }));
  await assertFails(setDoc(cfg(asAlice()), { on: true, every: 3, rep: 2 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 2, x: 1 }));
});

// ---------- v3.58 rtclink: link recovery (gen / agen / want) ----------
const UID_H = 'uidHostHHHHHHHHHHHHH4', UID_G = 'uidGuestGGGGGGGGGGGG5';
const asH = () => env.authenticatedContext(UID_H, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asG = () => env.authenticatedContext(UID_G, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const rl = (db, c = '12345') => doc(db, 'rtclink', c);
const off0 = () => ({ schema: 1, created: Date.now(), host: UID_H, offer: '{"type":"offer","sdp":"x"}', guest: null, answer: null });
test('rl-1: the v2.12 lobby offer and answer still work', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asG()), { guest: UID_G, answer: '{"type":"answer"}' }));
  await assertFails(updateDoc(rl(asG()), { guest: UID_G, answer: '{"type":"answer2"}' }));
});
test('rl-2: the host makes a new offer with a higher gen; the guest answers it with the same agen', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asG()), { guest: UID_G, answer: 'a' }));
  await assertSucceeds(updateDoc(rl(asH()), { offer: 'o2', answer: null, guest: null, gen: 1, created: Date.now() }));
  await assertFails(updateDoc(rl(asG()), { guest: UID_G, answer: 'b', agen: 0 }));
  await assertSucceeds(updateDoc(rl(asG()), { guest: UID_G, answer: 'b', agen: 1 }));
  await assertSucceeds(updateDoc(rl(asH()), { offer: 'o3', answer: null, guest: null, gen: 2, created: Date.now() }));
});
test('rl-3: a new offer must raise gen and clear the answer; only the host may make it', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asH()), { offer: 'o2', answer: null, guest: null, gen: 1, created: Date.now() }));
  await assertFails(updateDoc(rl(asH()), { offer: 'o3', answer: null, guest: null, gen: 1, created: Date.now() }));
  await assertFails(updateDoc(rl(asH()), { offer: 'o3', answer: 'x', guest: null, gen: 2, created: Date.now() }));
  await assertFails(updateDoc(rl(asH()), { offer: 'o3', answer: null, guest: null, gen: 2, created: Date.now(), host: UID_G }));
  await assertFails(updateDoc(rl(asG()), { offer: 'o3', answer: null, guest: null, gen: 2, created: Date.now() }));
});
test('rl-4: the guest may ask for a new offer (want); the host may not write want; nothing else rides along', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asG()), { want: Date.now() }));
  await assertFails(updateDoc(rl(asG()), { want: 'soon' }));
  await assertFails(updateDoc(rl(asG()), { want: Date.now(), answer: 'x' }));
  await assertFails(updateDoc(rl(asH()), { want: Date.now() }));
  await assertFails(updateDoc(rl(asNone()), { want: Date.now() }));
});
});

/* ===== pb120: from rules.pb120.test.mjs ===== */
describe('pb120', () => {
// Rules test for the PB120 candidate: the playbook holds up to 120 plays (account document and linked team document), 121 is refused; 80 and 81 are accepted now.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const asGoogle = (uid) => env.authenticatedContext(uid, gtok(uid + '@example.com')).firestore();
const asAnon = (uid) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const play = (i) => ({ name: 'P' + i, p: [0, 1, 2, 3, 4].map(k => ({ x: k, y: 0, t: 'go', d: 10, f: 0 })) });
const plays = (n) => Array.from({ length: n }, (_, i) => play(i));
const book = (db, uid = UID_A) => doc(db, 'users', uid, 'playbook', 'book');
const bk = (n, o = {}) => ({ plays: plays(n), libv: 3, t: 1000, by: 'ab12cd34', n, ...o });

test('pb-1: the account playbook takes 40, 80, 81 and 120 plays', async () => {
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(40)));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(80, { t: 2000 })));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(81, { t: 3000 })));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(120, { t: 4000 })));
});
test('pb-2: 121 plays are refused (create and update)', async () => {
  await assertFails(setDoc(book(asGoogle(UID_A)), bk(121)));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(120)));
  await assertFails(setDoc(book(asGoogle(UID_A)), bk(121, { t: 2000 })));
});
test('pb-3: the older rules still hold: anonymous, another account, going back in time, extra keys', async () => {
  await assertFails(setDoc(book(asAnon(UID_A)), bk(10)));
  await assertFails(setDoc(book(asGoogle(UID_B), UID_A), bk(10)));
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), bk(10, { t: 5000 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), bk(10, { t: 4000 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), bk(10, { t: 6000, extra: 1 })));
});
test('pb-4: the reports read from REPORTS-2 is still there (owner reads, others do not)', async () => {
  const rp = (db, uid = UID_A) => doc(db, 'users', uid, 'reports', 'rmjx3k9a1abcde');
  await assertSucceeds(setDoc(rp(asGoogle(UID_A)), { txt: 'X', t: Date.now(), v: '3.04', by: 'ab12cd34' }));
  await assertSucceeds(getDoc(rp(asGoogle(UID_A))));
  await assertSucceeds(getDocs(collection(asGoogle(UID_A), 'users', UID_A, 'reports')));
  await assertFails(getDoc(rp(asGoogle(UID_B), UID_A)));
});

// ---- the linked team document: pb.plays at most 120 ----
const LG = 'abcdefghij0123456789';
const seed = () => env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  await setDoc(doc(db, 'lgs', LG), { n: 8, commish: 'someoneElse' });
  await setDoc(doc(db, 'lgs', LG, 'slots', '0'), { uid: UID_A, g: null, nm: 'A', since: Date.now() });
  await setDoc(doc(db, 'lgs', LG, 'teams', '0'), { id: '0', nm: 'ALPHA', ro: [1, 2, 3, 4, 5] });
});
const team = (db) => doc(db, 'lgs', LG, 'teams', '0');
test('pb-5: the slot owner puts 40, 80 and 120 plays into his team document', async () => {
  await seed();
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: { plays: plays(40), libv: 3 } }));
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: { plays: plays(80), libv: 3 } }));
  await assertSucceeds(updateDoc(team(asGoogle(UID_A)), { pb: { plays: plays(120), libv: 3 } }));
});
test('pb-6: 121 plays in a team document are refused; another account cannot write it', async () => {
  await seed();
  await assertFails(updateDoc(team(asGoogle(UID_A)), { pb: { plays: plays(121), libv: 3 } }));
  await assertFails(updateDoc(team(asGoogle(UID_B)), { pb: { plays: plays(10), libv: 3 } }));
});

// ---- the rest of the candidate is the ADMIN-REPORTS one: SEND TO ADMIN still works ----
const ADMIN = 'micahbennett@gmail.com';
test('pb-7: SEND TO ADMIN is unchanged: a player creates an adminReports document with her own e-mail and cannot read it; the admin can', async () => {
  const gt = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
  const alice = env.authenticatedContext(UID_A, gt('alice@example.com')).firestore();
  const adm = env.authenticatedContext('uidAdminCCCCCCCCCCCC3', gt(ADMIN)).firestore();
  const ref = (db) => doc(db, 'adminReports', 'rmjx3k9a1abcde');
  await assertSucceeds(setDoc(ref(alice), { txt: 'REPORT', t: Date.now(), v: '3.04', by: 'ab12cd34', from: 'alice@example.com' }));
  await assertFails(getDoc(ref(alice)));
  await assertSucceeds(getDoc(ref(adm)));
});
});

/* ===== adminreports: from rules.adminreports.test.mjs ===== */
describe('adminreports', () => {
// Rules test for the ADMIN-REPORTS candidate: adminReports/{id} (SEND TO ADMIN).

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2', UID_ADM = 'uidAdminCCCCCCCCCCCC3';
const ADMIN = 'micahbennett@gmail.com', ALICE = 'alice@example.com';
const gtok = (email, verified = true) => ({ email, email_verified: verified, firebase: { sign_in_provider: 'google.com' } });
const asAlice = () => env.authenticatedContext(UID_A, gtok(ALICE)).firestore();
const asBob = () => env.authenticatedContext(UID_B, gtok('bob@example.com')).firestore();
const asAdmin = () => env.authenticatedContext(UID_ADM, gtok(ADMIN)).firestore();
const asAdminUnverified = () => env.authenticatedContext(UID_ADM, gtok(ADMIN, false)).firestore();
const asAnon = (uid = UID_A) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const rep = (db, id = 'rmjx3k9a1abcde') => doc(db, 'adminReports', id);
const good = (o = {}) => ({ txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: test', t: Date.now(), v: '2.95', by: 'ab12cd34', from: ALICE, ...o });
const seed = (id = 'rmjx3k9a1abcde') => env.withSecurityRulesDisabled(async c => { await setDoc(rep(c.firestore(), id), good()); });

test('ar-1: a signed-in player creates a report with her own e-mail', async () => { await assertSucceeds(setDoc(rep(asAlice()), good())); });
test('ar-2: the admin can create one too (from = his own e-mail)', async () => { await assertSucceeds(setDoc(rep(asAdmin()), good({ from: ADMIN }))); });
test('ar-3: a wrong or missing from is refused', async () => {
  const db = asAlice();
  await assertFails(setDoc(rep(db, 'rmjx3k9a1aaaaa'), good({ from: 'someone@example.com' })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1bbbbb'), good({ from: ADMIN })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1ccccc'), good({ from: '' })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1ddddd'), good({ from: 5 })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1eeeee'), { txt: 'a', t: Date.now(), v: '2.95', by: 'ab12cd34' }));
});
test('ar-4: signed out and anonymous are refused', async () => {
  await assertFails(setDoc(rep(asNone()), good()));
  await assertFails(setDoc(rep(asAnon()), good()));
});
test('ar-5: a Google sign-in without a verified e-mail is refused', async () => {
  await assertFails(setDoc(rep(env.authenticatedContext(UID_A, gtok(ALICE, false)).firestore()), good()));
});
test('ar-6: a player cannot get or list any report, not even her own', async () => {
  await seed();
  const a = asAlice();
  await assertFails(getDoc(rep(a)));
  await assertFails(getDocs(collection(a, 'adminReports')));
  await assertFails(getDoc(rep(asBob())));
  await assertFails(getDocs(collection(asBob(), 'adminReports')));
  await assertFails(getDoc(rep(asAnon())));
  await assertFails(getDocs(collection(asNone(), 'adminReports')));
});
test('ar-7: the admin (verified micahbennett@gmail.com) can get and list', async () => {
  await seed();
  const db = asAdmin();
  await assertSucceeds(getDoc(rep(db)));
  await assertSucceeds(getDocs(collection(db, 'adminReports')));
  await assertFails(getDoc(rep(asAdminUnverified())));
  await assertFails(getDocs(collection(asAdminUnverified(), 'adminReports')));
});

test('ar-9: the text must be 1 to 20000 characters', async () => {
  const db = asAlice();
  await assertSucceeds(setDoc(rep(db, 'rmjx3k9a1aaaaa'), good({ txt: 'x'.repeat(20000) })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1bbbbb'), good({ txt: 'x'.repeat(20001) })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1ccccc'), good({ txt: '' })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1ddddd'), good({ txt: 12345 })));
});
test('ar-10: only the five keys, the right types and sizes, a recent time', async () => {
  const db = asAlice();
  await assertFails(setDoc(rep(db, 'rmjx3k9a1eeeee'), good({ extra: 1 })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1fffff'), good({ t: 'now' })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1ggggg'), good({ v: '1234567890123' })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1hhhhh'), good({ by: 'x'.repeat(13) })));
  await assertFails(setDoc(rep(db, 'rmjx3k9a1iiiii'), good({ t: Date.now() + 3600000 })));
});
test('ar-11: the id must look like r + 10 to 20 lowercase letters or digits', async () => {
  const db = asAlice();
  await assertFails(setDoc(rep(db, 'book'), good()));
  await assertFails(setDoc(rep(db, 'Rmjx3k9a1abcde'), good()));
  await assertFails(setDoc(rep(db, 'rshort'), good()));
  await assertFails(setDoc(rep(db, 'r' + 'a'.repeat(21)), good()));
});
test('ar-12: the old users/{uid}/reports path still works as before (own create and read)', async () => {
  const db = asAlice();
  const old = doc(db, 'users', UID_A, 'reports', 'rmjx3k9a1abcde');
  await assertSucceeds(setDoc(old, { txt: 'old', t: Date.now(), v: '2.95', by: 'ab12cd34' }));
  await assertSucceeds(getDoc(old));
  await assertFails(getDoc(doc(asBob(), 'users', UID_A, 'reports', 'rmjx3k9a1abcde')));
});
});

/* ===== privacy: from rules.privacy.test.mjs ===== */
describe('privacy', () => {
// Rules test for the PRIVACY candidate (v4.10, bulletin #45): DELETE MY ACCOUNT deletes and the optional expires field for TTL.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2', UID_ADM = 'uidAdminCCCCCCCCCCCC3';
const ADMIN = 'micahbennett@gmail.com', ALICE = 'alice@example.com', BOB = 'bob@example.com';
const gtok = (email, verified = true) => ({ email, email_verified: verified, firebase: { sign_in_provider: 'google.com' } });
const asAlice = () => env.authenticatedContext(UID_A, gtok(ALICE)).firestore();
const asBob = () => env.authenticatedContext(UID_B, gtok(BOB)).firestore();
const asAdmin = () => env.authenticatedContext(UID_ADM, gtok(ADMIN)).firestore();
const asAnon = (uid = UID_A) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const seedDoc = (path, data) => env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), path), data); });
const DAY = 864e5;
const ts = ms => Timestamp.fromMillis(Date.now() + ms);
const rep = (o = {}) => ({ txt: 'hello', t: Date.now(), v: '4.10', by: 'ab12', from: ALICE, ...o });
const recd = (o = {}) => ({ z: 'H4sIAAAA', t: Date.now(), v: '4.10', from: ALICE, mode: 'quick', snaps: 3, flags: 0, kb: 1, ...o });
const LG = 'AbCdEfGhIjKlMnOpQrSt', CODE = 'ABCD-EFGH-JKMN-PQRS';

// ---------- the league copy (leagues/{code}) ----------
test('pv-1: the owner deletes his league copy; another player, an anonymous other uid and nobody signed in cannot', async () => {
  await seedDoc('leagues/' + CODE, { data: 'PPSAVE1:x', flag: 'active', updatedAt: 1, owner: UID_A, schema: 1 });
  await assertFails(deleteDoc(doc(asBob(), 'leagues/' + CODE)));
  await assertFails(deleteDoc(doc(asAnon(UID_B), 'leagues/' + CODE)));
  await assertFails(deleteDoc(doc(asNone(), 'leagues/' + CODE)));
  await assertSucceeds(deleteDoc(doc(asAnon(UID_A), 'leagues/' + CODE)));   // the same uid, anonymous or Google
});
test('pv-2: a league copy with a bad code is never deleted', async () => {
  await seedDoc('leagues/abc', { owner: UID_A });
  await assertFails(deleteDoc(doc(asAlice(), 'leagues/abc')));
});
// ---------- userLinks, playbook, own reports ----------
test('pv-3: userLinks: my own only', async () => {
  await seedDoc('userLinks/' + UID_A, { code: CODE, updatedAt: 1 });
  await assertFails(deleteDoc(doc(asBob(), 'userLinks/' + UID_A)));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'userLinks/' + UID_A)));
});
test('pv-4: the account playbook: my own Google sign-in only, doc book only', async () => {
  await seedDoc('users/' + UID_A + '/playbook/book', { plays: [], libv: 1, t: 1, by: 'x', n: 0 });
  await seedDoc('users/' + UID_A + '/playbook/other', { x: 1 });
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'users/' + UID_A + '/playbook/book')));
  await assertFails(deleteDoc(doc(asBob(), 'users/' + UID_A + '/playbook/book')));
  await assertFails(deleteDoc(doc(asAlice(), 'users/' + UID_A + '/playbook/other')));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'users/' + UID_A + '/playbook/book')));
});
test('pv-5: users/{uid}/reports: my own Google sign-in lists and deletes; nobody else', async () => {
  await seedDoc('users/' + UID_A + '/reports/rabcdefghij1', { txt: 'x', t: 1, v: '1', by: 'x' });
  await assertSucceeds(getDocs(collection(asAlice(), 'users/' + UID_A + '/reports')));
  await assertFails(deleteDoc(doc(asBob(), 'users/' + UID_A + '/reports/rabcdefghij1')));
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'users/' + UID_A + '/reports/rabcdefghij1')));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'users/' + UID_A + '/reports/rabcdefghij1')));
});
// ---------- what I sent: adminReports and gameRecs ----------
for (const [col, id, mk] of [['adminReports', 'rmjx3k9a1abcde', rep], ['gameRecs', 'gmjx3k9a1abcde', recd]]) {
  test(`pv-6 ${col}: the sender lists his own with where(from == his e-mail) and deletes them; still no get`, async () => {
    await seedDoc(col + '/' + id, mk());
    await seedDoc(col + '/' + id.slice(0, -1) + 'z', mk({ from: BOB }));
    const a = asAlice();
    await assertSucceeds(getDocs(query(collection(a, col), where('from', '==', ALICE))));
    await assertFails(getDocs(collection(a, col)));                                   // no filter: refused
    await assertFails(getDocs(query(collection(a, col), where('from', '==', BOB))));   // somebody else's: refused
    await assertFails(getDoc(doc(a, col + '/' + id)));                                // still no get
    await assertFails(deleteDoc(doc(a, col + '/' + id.slice(0, -1) + 'z')));          // Bob's
    await assertFails(updateDoc(doc(a, col + '/' + id), { v: '9' }));                  // still no update
    await assertSucceeds(deleteDoc(doc(a, col + '/' + id)));
  });
  test(`pv-7 ${col}: anonymous, unverified and signed-out cannot list or delete`, async () => {
    await seedDoc(col + '/' + id, mk());
    const un = env.authenticatedContext(UID_A, gtok(ALICE, false)).firestore();
    for (const db of [asAnon(), un, asNone()]) {
      await assertFails(getDocs(query(collection(db, col), where('from', '==', ALICE))));
      await assertFails(deleteDoc(doc(db, col + '/' + id)));
    }
  });
  test(`pv-8 ${col}: the admin still reads everything`, async () => {
    await seedDoc(col + '/' + id, mk());
    await assertSucceeds(getDocs(collection(asAdmin(), col)));
    await assertSucceeds(getDoc(doc(asAdmin(), col + '/' + id)));
  });
  test(`pv-9 ${col}: expires is optional; a timestamp up to 91 days ahead; never past, never a number`, async () => {
    const a = asAlice(), p = s => doc(a, col + '/' + id.slice(0, -5) + s);
    await assertSucceeds(setDoc(p('aaaaa'), mk()));
    await assertSucceeds(setDoc(p('bbbbb'), mk({ expires: ts(90 * DAY) })));
    await assertFails(setDoc(p('ccccc'), mk({ expires: ts(95 * DAY) })));
    await assertFails(setDoc(p('ddddd'), mk({ expires: ts(-DAY) })));
    await assertFails(setDoc(p('eeeee'), mk({ expires: Date.now() + DAY })));
    await assertFails(setDoc(p('fffff'), mk({ expires: ts(DAY), extra: 1 })));
  });
}
// ---------- rtclink expires ----------
test('pv-10: rtclink may carry expires up to 2 days ahead', async () => {
  const a = asAlice(), base = { schema: 1, created: Date.now(), host: UID_A, offer: '{}', guest: null, answer: null };
  await assertSucceeds(setDoc(doc(a, 'rtclink/12345'), base));
  await assertSucceeds(setDoc(doc(a, 'rtclink/12346'), { ...base, expires: ts(DAY) }));
  await assertFails(setDoc(doc(a, 'rtclink/12347'), { ...base, expires: ts(3 * DAY) }));
  await assertFails(setDoc(doc(a, 'rtclink/12348'), { ...base, expires: 'tomorrow' }));
});
test('pv-11: the guest still answers a link that carries expires', async () => {
  await seedDoc('rtclink/12345', { schema: 1, created: Date.now(), host: UID_A, offer: '{}', guest: null, answer: null, expires: ts(DAY) });
  await assertSucceeds(updateDoc(doc(asBob(), 'rtclink/12345'), { guest: UID_B, answer: '{}' }));
});
// ---------- a league I run (lgs) ----------
const seedLeague = async (lay = 2) => {
  await seedDoc('lgs/' + LG, { commish: UID_A, lay, n: 8, nm: 'X' });
  await seedDoc('lgs/' + LG + '/weeks/1-1', { games: [], by: 'x', t: 1 });
  await seedDoc('lgs/' + LG + '/hist/1', { ch: 0, ru: 1, st: [] });
  await seedDoc('lgs/' + LG + '/teams/3', { x: 1 });
  await seedDoc('lgs/' + LG + '/subs/1-1-0', { a: 0, b: 1, pa: 1, pb: 0, uid: UID_B, t: 1, gi: 0 });
  await seedDoc('lgs/' + LG + '/slots/3', { uid: UID_A, g: null, nm: 'A', since: 1 });
  await seedDoc('lgs/' + LG + '/slots/4', { uid: UID_B, g: null, nm: 'B', since: 1 });
  await seedDoc('leagueCodes/12345', { lg: LG, commish: UID_A });
};
test('pv-12: the commissioner deletes the whole league: weeks, hist, teams, subs, slots, then the league, then its code', async () => {
  await seedLeague(2);
  const a = asAlice(), P = 'lgs/' + LG;
  for (const p of ['/weeks/1-1', '/hist/1', '/teams/3', '/subs/1-1-0', '/slots/3', '/slots/4']) await assertSucceeds(deleteDoc(doc(a, P + p)));
  await assertSucceeds(deleteDoc(doc(a, P)));
  await assertSucceeds(deleteDoc(doc(a, 'leagueCodes/12345')));
});
test('pv-13: a layout-1 team document can be deleted by the commissioner too', async () => {
  await seedLeague(1);
  await assertSucceeds(deleteDoc(doc(asAlice(), 'lgs/' + LG + '/teams/3')));
});
test('pv-14: a player who is not the commissioner deletes only his own slot; never the league, weeks, hist or teams', async () => {
  await seedLeague(2);
  const b = asBob(), P = 'lgs/' + LG;
  for (const p of ['', '/weeks/1-1', '/hist/1', '/teams/3', '/slots/3']) await assertFails(deleteDoc(doc(b, P + p)));
  await assertFails(deleteDoc(doc(b, 'leagueCodes/12345')));
  await assertSucceeds(deleteDoc(doc(b, P + '/slots/4')));
});
test('pv-15: an anonymous sign-in of the commissioner uid cannot delete the league', async () => {
  await seedLeague(2);
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'lgs/' + LG)));
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'lgs/' + LG + '/weeks/1-1')));
});
});

/* ===== part: from rules.part.test.mjs ===== */
describe('part', () => {
// Rules test for the PART candidate (v4.34, bulletin #85): config/recs may carry part (bool, optional). Everything else = the privacy candidate.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });
const ADMIN = 'micahbennett@gmail.com', ALICE = 'alice@example.com';
const gtok = (email, verified = true) => ({ email, email_verified: verified, firebase: { sign_in_provider: 'google.com' } });
const asAdmin = () => env.authenticatedContext('uidAdminCCCCCCCCCCCC3', gtok(ADMIN)).firestore();
const asAlice = () => env.authenticatedContext('uidAliceAAAAAAAAAAAA1', gtok(ALICE)).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const C = 'config/recs';
test('pt-1: the admin writes part true or false, with or without rep', async () => {
  await assertSucceeds(setDoc(doc(asAdmin(), C), { on: true, every: 1, part: true }));
  await assertSucceeds(setDoc(doc(asAdmin(), C), { on: true, every: 2, rep: 3, part: false }));
  await assertSucceeds(updateDoc(doc(asAdmin(), C), { part: true }));
});
test('pt-2: without part it works exactly as before (old admin page)', async () => {
  await assertSucceeds(setDoc(doc(asAdmin(), C), { on: true, every: 1 }));
  await assertSucceeds(setDoc(doc(asAdmin(), C), { on: false, every: 5, rep: 2 }));
});
test('pt-3: part must be a bool', async () => {
  await assertFails(setDoc(doc(asAdmin(), C), { on: true, every: 1, part: 1 }));
  await assertFails(setDoc(doc(asAdmin(), C), { on: true, every: 1, part: 'yes' }));
  await assertFails(setDoc(doc(asAdmin(), C), { on: true, every: 1, part: null }));
});
test('pt-4: no other new key; the old checks still hold', async () => {
  await assertFails(setDoc(doc(asAdmin(), C), { on: true, every: 1, part: true, x: 1 }));
  await assertFails(setDoc(doc(asAdmin(), C), { on: true, part: true }));
  await assertFails(setDoc(doc(asAdmin(), C), { on: true, every: 21, part: true }));
  await assertFails(setDoc(doc(asAdmin(), C), { on: 'y', every: 1, part: true }));
});
test('pt-5: only the admin writes; anyone may get; no list, no delete', async () => {
  await assertFails(setDoc(doc(asAlice(), C), { on: true, every: 1, part: true }));
  await assertFails(setDoc(doc(asNone(), C), { on: true, every: 1, part: true }));
  await assertSucceeds(setDoc(doc(asAdmin(), C), { on: true, every: 1, part: true }));
  const g = await assertSucceeds(getDoc(doc(asNone(), C)));
  if (g.data().part !== true) throw new Error('part not read back');
  await assertSucceeds(getDoc(doc(asAlice(), C)));
  await assertFails(getDocs(collection(asAlice(), 'config')));
  await assertFails(deleteDoc(doc(asAdmin(), C)));
});
test('pt-6: a partial game recording is an ordinary gameRecs doc (no new field)', async () => {
  const d = { z: 'H4sIAAAA', t: Date.now(), v: '4.34', from: ALICE, mode: 'quick', snaps: 3, flags: 0, kb: 1 };
  await assertSucceeds(setDoc(doc(asAlice(), 'gameRecs/gabcdefghij12'), d));
  await assertFails(setDoc(doc(asAlice(), 'gameRecs/gabcdefghij13'), { ...d, part: 1 }));
});
});

/* ===== admindel: from rules.admindel.test.mjs ===== */
describe('admindel', () => {
// Rules test for the ADMIN-DELETE candidate (Dec 14 2026, bulletin #113): the admin may delete any adminReports / gameRecs document. Everything else = the part candidate.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });
const ADMIN = 'micahbennett@gmail.com', ALICE = 'alice@example.com', BOB = 'bob@example.com';
const gtok = (email, verified = true) => ({ email, email_verified: verified, firebase: { sign_in_provider: 'google.com' } });
const asAdmin = () => env.authenticatedContext('uidAdminCCCCCCCCCCCC3', gtok(ADMIN)).firestore();
const asAlice = () => env.authenticatedContext('uidAliceAAAAAAAAAAAA1', gtok(ALICE)).firestore();
const asBob = () => env.authenticatedContext('uidBobBBBBBBBBBBBBBB2', gtok(BOB)).firestore();
const asUnverifiedAdmin = () => env.authenticatedContext('uidAdmin2CCCCCCCCCCC4', gtok(ADMIN, false)).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const now = () => Date.now() - 1000;
const rep = from => ({ txt: 'a report', t: now(), v: '4.46', by: 'x', from });
const rec = from => ({ z: 'H4sI', t: now(), v: '4.46', from, mode: 'quick', snaps: 10, flags: 0, kb: 1 });
const seed = async () => env.withSecurityRulesDisabled(async c => { const d = c.firestore();
  await setDoc(doc(d, 'adminReports/rabcdefghij1'), rep(ALICE)); await setDoc(doc(d, 'gameRecs/gabcdefghij1'), rec(ALICE)); });
test('ad-1: the admin deletes any report and any recording', async () => {
  await seed();
  await assertSucceeds(deleteDoc(doc(asAdmin(), 'adminReports/rabcdefghij1')));
  await assertSucceeds(deleteDoc(doc(asAdmin(), 'gameRecs/gabcdefghij1')));
});
test('ad-2: another player cannot delete them; signed-out cannot; an unverified admin e-mail cannot', async () => {
  await seed();
  for (const db of [asBob(), asNone(), asUnverifiedAdmin()]) {
    await assertFails(deleteDoc(doc(db, 'adminReports/rabcdefghij1')));
    await assertFails(deleteDoc(doc(db, 'gameRecs/gabcdefghij1')));
  }
});
test('ad-3: the sender still deletes his own (DELETE MY ACCOUNT)', async () => {
  await seed();
  await assertSucceeds(deleteDoc(doc(asAlice(), 'adminReports/rabcdefghij1')));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'gameRecs/gabcdefghij1')));
});
test('ad-4: unchanged: only the admin gets and lists; nobody updates; a player creates his own', async () => {
  await seed();
  await assertSucceeds(getDoc(doc(asAdmin(), 'adminReports/rabcdefghij1')));
  await assertSucceeds(getDocs(collection(asAdmin(), 'gameRecs')));
  await assertFails(getDoc(doc(asBob(), 'adminReports/rabcdefghij1')));
  await assertFails(getDocs(collection(asBob(), 'gameRecs')));
  await assertFails(updateDoc(doc(asAdmin(), 'adminReports/rabcdefghij1'), { txt: 'changed' }));
  await assertFails(updateDoc(doc(asAlice(), 'gameRecs/gabcdefghij1'), { kb: 2 }));
  await assertSucceeds(setDoc(doc(asBob(), 'adminReports/rbcdefghijk2'), rep(BOB)));
  await assertFails(setDoc(doc(asBob(), 'adminReports/rbcdefghijk3'), rep(ALICE)));
  await assertSucceeds(getDocs(query(collection(asAlice(), 'adminReports'), where('from', '==', ALICE))));
});
});

/* ===== friends: from rules.friends.test.mjs ===== */
describe('friends', () => {
// Rules test for the FRIENDS candidate (v5.16, bulletin #248 RANKED v2): profiles, friendCodes, friendReqs, friends, invites. Everything else = today's firestore.rules.

let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });
const A = 'uidAliceAAAAAAAAAAAA1', B = 'uidBobBBBBBBBBBBBBBB2', C = 'uidCarlCCCCCCCCCCCCC3';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const as = (u) => env.authenticatedContext(u, gtok(u + '@example.com')).firestore();
const anon = (u) => env.authenticatedContext(u, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const now = () => Date.now();
const prof = (o) => Object.assign({ nick: 'ALICE', r: 0, g: 0, code: 'ABC234', t: now() }, o);
const exp = (min) => Timestamp.fromMillis(Date.now() + min * 60000);
async function friends(x, y) { // x asks, y accepts
  await setDoc(doc(as(x), 'friendReqs/' + x + '_' + y), { from: x, to: y, n: 'XNAME', tn: 'YNAME', t: now() });
  const db = as(y), b = writeBatch(db);   // v5.21: one Firestore instance for the batch and its documents (each as() is a new instance)
  b.set(doc(db, 'friends/' + y + '/list/' + x), { t: now() });
  b.set(doc(db, 'friends/' + x + '/list/' + y), { t: now() });
  b.delete(doc(db, 'friendReqs/' + x + '_' + y));
  await b.commit();
}
test('fd-1: a profile: create my own, read my own; not anonymous, not someone else', async () => {
  await assertFails(setDoc(doc(anon(A), 'profiles/' + A), prof()));
  await assertFails(setDoc(doc(as(B), 'profiles/' + A), prof()));
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof()));
  await assertSucceeds(getDoc(doc(as(A), 'profiles/' + A)));
  await assertFails(getDocs(collection(as(A), 'profiles')));
});
test('fd-2: profile shape: nickname 3-12 capitals, digits, spaces; r 0 only with g 0; code shape', async () => {
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ nick: 'al' })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ nick: 'ABCDEFGHIJKLM' })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ code: 'ABC10O' })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ g: 3, r: 0 })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ g: 1, r: 400 })));   // placement lands 100..300
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ email: 'x' })));
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ g: 12, r: 640, nick: 'BIG AL 7' })));   // a phone's rating (more games) on first sign-in
});
test('fd-3: one ranked game a write: g + 1, r moves at most 40, never below 100; placement 100..300', async () => {
  await setDoc(doc(as(A), 'profiles/' + A), prof());
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 1, r: 400, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { g: 1, r: 260, t: now() }));
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 2, r: 320, t: now() }));   // +60
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 3, r: 270, t: now() }));   // g + 2
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 1, r: 270, t: now() }));   // g + 0 and r changed
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { g: 2, r: 300, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { g: 3, r: 262, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { nick: 'NEW NAME', t: now() }));
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { g: 4, r: 270, t: now() }));
  await setDoc(doc(as(C), 'profiles/' + C), prof({ g: 5, r: 110 }));
  await assertFails(updateDoc(doc(as(C), 'profiles/' + C), { g: 6, r: 90, t: now() }));
});
test('fd-4: friend code: any Google player may get, nobody lists, only the owner writes', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'friendCodes/ABC234'), { u: A, n: 'ALICE' }));
  await assertFails(setDoc(doc(as(B), 'friendCodes/ABC234'), { u: B, n: 'BOB' }));
  await assertFails(setDoc(doc(as(B), 'friendCodes/XYZ999'), { u: A, n: 'BOB' }));
  await assertFails(setDoc(doc(as(B), 'friendCodes/ab1234'), { u: B, n: 'BOB' }));
  await assertSucceeds(getDoc(doc(as(B), 'friendCodes/ABC234')));
  await assertFails(getDoc(doc(anon(C), 'friendCodes/ABC234')));
  await assertFails(getDocs(collection(as(B), 'friendCodes')));
  await assertSucceeds(updateDoc(doc(as(A), 'friendCodes/ABC234'), { n: 'AL' + 'ICE 2' }));
  await assertFails(deleteDoc(doc(as(B), 'friendCodes/ABC234')));
  await assertSucceeds(deleteDoc(doc(as(A), 'friendCodes/ABC234')));
});
test('fd-5: a request, then accept writes both sides; strangers read nothing', async () => {
  await setDoc(doc(as(A), 'profiles/' + A), prof({ g: 4, r: 350 }));
  await setDoc(doc(as(B), 'profiles/' + B), prof({ nick: 'BOB', code: 'BCD345', g: 2, r: 210 }));
  await assertFails(getDoc(doc(as(B), 'profiles/' + A)));
  await assertFails(setDoc(doc(as(A), 'friendReqs/' + B + '_' + A), { from: B, to: A, n: 'BOB', tn: 'ALICE', t: now() }));   // not as someone else
  await assertFails(setDoc(doc(as(A), 'friendReqs/' + A + '_' + A), { from: A, to: A, n: 'ALICE', tn: 'ALICE', t: now() }));
  await assertSucceeds(setDoc(doc(as(A), 'friendReqs/' + A + '_' + B), { from: A, to: B, n: 'ALICE', tn: 'BOB', t: now() }));
  await assertSucceeds(getDocs(query(collection(as(B), 'friendReqs'), where('to', '==', B))));
  await assertFails(getDocs(query(collection(as(C), 'friendReqs'), where('to', '==', B))));
  await assertFails(getDocs(collection(as(B), 'friendReqs')));
  await assertFails(setDoc(doc(as(C), 'friends/' + C + '/list/' + A), { t: now() }));   // no request: no friendship
  await assertFails(setDoc(doc(as(A), 'friends/' + A + '/list/' + B), { t: now() }));   // the asker can't accept his own request
  const dbB = as(B), b = writeBatch(dbB);
  b.set(doc(dbB, 'friends/' + B + '/list/' + A), { t: now() });
  b.set(doc(dbB, 'friends/' + A + '/list/' + B), { t: now() });
  b.delete(doc(dbB, 'friendReqs/' + A + '_' + B));
  await assertSucceeds(b.commit());
  await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  await assertSucceeds(getDoc(doc(as(A), 'profiles/' + B)));
  await assertSucceeds(getDocs(collection(as(A), 'friends/' + A + '/list')));
  await assertFails(getDocs(collection(as(B), 'friends/' + A + '/list')));
  await assertFails(getDoc(doc(as(C), 'profiles/' + A)));
});
test('fd-6: decline deletes the request; remove deletes both sides and ends the reading', async () => {
  await setDoc(doc(as(C), 'friendReqs/' + C + '_' + B), { from: C, to: B, n: 'CARL', tn: 'BOB', t: now() });
  await assertFails(deleteDoc(doc(as(A), 'friendReqs/' + C + '_' + B)));
  await assertSucceeds(deleteDoc(doc(as(B), 'friendReqs/' + C + '_' + B)));
  await setDoc(doc(as(A), 'profiles/' + A), prof());
  await friends(A, B);
  await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  await assertSucceeds(deleteDoc(doc(as(B), 'friends/' + B + '/list/' + A)));
  await assertSucceeds(deleteDoc(doc(as(B), 'friends/' + A + '/list/' + B)));
  await assertFails(getDoc(doc(as(B), 'profiles/' + A)));
  await assertFails(deleteDoc(doc(as(C), 'friends/' + A + '/list/' + B)));
});
test('fd-7: invites only between friends, at most 15 minutes, read by the two of them', async () => {
  const inv = (o) => Object.assign({ from: A, to: B, n: 'ALICE', room: '12345', expires: exp(10), t: now() }, o);
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv()));   // not friends yet
  await friends(A, B);
  await assertSucceeds(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv()));
  await assertSucceeds(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv({ room: '54321' })));
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv({ expires: exp(30) })));
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv({ room: '1234' })));
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + C), inv({ to: C })));
  await assertFails(setDoc(doc(as(C), 'invites/' + C + '_' + B), inv({ from: C, n: 'CARL' })));
  await assertSucceeds(getDocs(query(collection(as(B), 'invites'), where('to', '==', B))));
  await assertFails(getDocs(query(collection(as(C), 'invites'), where('to', '==', B))));
  await assertFails(deleteDoc(doc(as(C), 'invites/' + A + '_' + B)));
  await assertSucceeds(deleteDoc(doc(as(B), 'invites/' + A + '_' + B)));
});
test('fd-8: delete my account clears my side: profile, code, friendships, requests, invites', async () => {
  await setDoc(doc(as(A), 'profiles/' + A), prof());
  await setDoc(doc(as(A), 'friendCodes/ABC234'), { u: A, n: 'ALICE' });
  await friends(A, B);
  await setDoc(doc(as(A), 'invites/' + A + '_' + B), { from: A, to: B, n: 'ALICE', room: '12345', expires: exp(10), t: now() });
  await setDoc(doc(as(C), 'friendReqs/' + C + '_' + A), { from: C, to: A, n: 'CARL', tn: 'ALICE', t: now() });
  await assertSucceeds(deleteDoc(doc(as(A), 'invites/' + A + '_' + B)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friendReqs/' + C + '_' + A)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friends/' + B + '/list/' + A)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friends/' + A + '/list/' + B)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friendCodes/ABC234')));
  await assertSucceeds(deleteDoc(doc(as(A), 'profiles/' + A)));
});
test('fd-9: the old collections are unchanged (a room, a stats document)', async () => {
  await assertFails(setDoc(doc(as(A), 'nothing/x'), { a: 1 }));
  await assertFails(getDocs(collection(as(A), 'gameStats')));
});
test('fd-10 (v5.17): a 6-digit friend code is valid; a profile may move from its letter code to a digit code', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'friendCodes/482913'), { u: A, n: 'ALICE' }));
  await assertFails(setDoc(doc(as(A), 'friendCodes/082913'), { u: A, n: 'ALICE' }));
  await assertFails(setDoc(doc(as(A), 'friendCodes/12345'), { u: A, n: 'ALICE' }));
  await setDoc(doc(as(A), 'profiles/' + A), prof({ g: 3, r: 250 }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { code: '482913', t: now() }));
  await assertSucceeds(setDoc(doc(as(B), 'profiles/' + B), prof({ nick: 'BOB', code: '777123' })));
});
test('fd-11 (v5.18): the invited friend may mark an invite no:true, and nothing else; others may not', async () => {
  await friends(A, B);
  await setDoc(doc(as(A), 'invites/' + A + '_' + B), { from: A, to: B, n: 'ALICE', room: '12345', expires: exp(10), t: now() });
  await assertFails(updateDoc(doc(as(C), 'invites/' + A + '_' + B), { no: true }));
  await assertFails(updateDoc(doc(as(B), 'invites/' + A + '_' + B), { room: '54321' }));
  await assertFails(updateDoc(doc(as(B), 'invites/' + A + '_' + B), { no: false }));
  await assertSucceeds(updateDoc(doc(as(B), 'invites/' + A + '_' + B), { no: true }));
  const g = await assertSucceeds(getDoc(doc(as(A), 'invites/' + A + '_' + B)));
  if (g.data().no !== true) throw new Error('no not read back');
});
test('fd-12 (v5.21): MY RANKED TEAM on the profile: allowed keys and values only; a friend can read it', async () => {
  const tm = { n: "MICAH'S MAULERS", c: '#7a1522', d: '#ffc324', u: 0, lg: 1, st: true, gt: false, fm: false, fl: 0, mid: 3, ez: 0, bd: 0 };
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { tm, pk: 0, t: now() }));
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { x: 1 }), t: now() }));          // an unknown key
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { n: 'http://bad.link' }), t: now() }));   // not a team name
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { c: 'red' }), t: now() }));     // not a colour
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { lg: 99 }), t: now() }));       // no such logo
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { pk: 99999, t: now() }));                                     // a peak out of range
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm, r: 900, t: now() }));                                    // the rating still moves only by the game rule
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  if (!got.data().tm || got.data().tm.n !== "MICAH'S MAULERS") throw new Error('the friend reads the team');
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { tm, t: now() }));                                           // only the owner writes it
});

test('fd-16 (v5.68): the ranked wardrobe (tm.w) is one text of at most 4000 characters', async () => {
  const tm = { n: "MICAH'S MAULERS", c: '#7a1522', d: '#ffc324', u: 0, lg: 1, st: true, gt: false, fm: false, fl: 0, mid: 3, ez: 0, bd: 0 }, P = 'profiles/' + A;
  await assertSucceeds(setDoc(doc(as(A), P), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), P), { tm: { ...tm, w: 'x'.repeat(4000) }, pk: 512, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { tm, pk: 512, t: now() }));                                    // a phone with an older version still writes its team
  for (const w of ['x'.repeat(4001), 7, { a: 1 }]) await assertFails(updateDoc(doc(as(A), P), { tm: { ...tm, w }, pk: 512, t: now() }));
  await assertFails(updateDoc(doc(as(B), P), { tm: { ...tm, w: 'x' }, t: now() }));                            // only the owner
});

test('fd-17 (v5.69): ranked seasons: se is one short text, tm.em a bool; a new season may lower the rating with no game, never raise it', async () => {
  const P = 'profiles/' + A, tm = { n: "MICAH'S MAULERS", c: '#7a1522', d: '#ffc324', u: 0, lg: 1, st: true, gt: false, fm: false, fl: 0, mid: 3, ez: 0, bd: 0, w: 'x'.repeat(4000), em: false };
  const rs = '412,3,251,161,8123,6904,5210,7801,66120,611,188,402,2210,-14,130,70211,377,62,91,78,5067', se = '61;' + Array.from({ length: 60 }, (_, i) => (i + 2) + ':9').join(',');
  await assertSucceeds(setDoc(doc(as(A), P), prof({ code: '123456', r: 900, g: 40 })));
  for (const x of ['1;', '1;1:3', '2;1:3,2:9', se]) await assertSucceeds(updateDoc(doc(as(A), P), { se: x, t: now() }));
  for (const x of ['', 'x', '1', '2;1:66', '2;<b>', 7, { a: 1 }, se + ',62:9']) await assertFails(updateDoc(doc(as(A), P), { se: x, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { tm, rs, se, pk: 950, cr: { w: 14, l: 8, ws: 3, bs: 6, bm: 24, ru: 3, rut: Date.now() - 3600000, pkt: Date.now() - 600000 }, dy: { d: 20261225, s: 3, st: 4, bs: 9 }, t: now() }));   // everything at once: under the limit
  await assertFails(updateDoc(doc(as(A), P), { tm: { ...tm, em: 1 }, t: now() }));
  await assertFails(updateDoc(doc(as(A), P), { r: 901, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { r: 700, t: now() }));
  await assertFails(updateDoc(doc(as(A), P), { r: 900, t: now() }));
  await assertFails(updateDoc(doc(as(A), P), { r: 99, t: now() }));
  await assertFails(updateDoc(doc(as(A), P), { r: 600, g: 41, t: now() }));   // a game still moves it at most 40
  await assertSucceeds(updateDoc(doc(as(A), P), { r: 720, g: 41, t: now() }));
  await assertFails(updateDoc(doc(as(B), P), { r: 600, t: now() }));
});

test('fd-18 (v6.19, #636): KNOCKOUT rings (rg) and league titles (ti) on the profile: one short text each; a friend reads them, nobody else; everything at once stays under the limit', async () => {
  const P = 'profiles/' + A, ten = x => Array(10).fill(x).join(','), rg = ten('99999:99999:5'), ti = 'x'.repeat(4000);
  await assertSucceeds(setDoc(doc(as(A), P), prof({ code: '123456', r: 900, g: 40 })));
  for (const x of [ten('0:0:0'), rg, '3:7:5,' + Array(9).fill('0:0:0').join(',')]) await assertSucceeds(updateDoc(doc(as(A), P), { rg: x, t: now() }));
  for (const x of ['', '0:0:0', Array(9).fill('0:0:0').join(','), Array(11).fill('0:0:0').join(','), ten('1:1:6'), ten('-1:1:1'), ten('100000:1:1'), ten('1:1'), ten('<:1:1'), 7, { a: 1 }, [1]]) await assertFails(updateDoc(doc(as(A), P), { rg: x, t: now() }));
  for (const x of ['', '[["a","PIXEL LEAGUE","IRONMEN",[2,3]]]', ti]) await assertSucceeds(updateDoc(doc(as(A), P), { ti: x, t: now() }));
  for (const x of ['x'.repeat(4001), 7, { a: 1 }, ['x']]) await assertFails(updateDoc(doc(as(A), P), { ti: x, t: now() }));
  await assertFails(updateDoc(doc(as(A), P), { rings: rg, t: now() }));
  // everything a profile can hold, in one write, on an update and on a new profile (Firestore stops a rule at 1000 checks)
  const all = { tm: { n: "MICAH'S MAULERS", c: '#7a1522', d: '#ffc324', u: 0, lg: 1, st: true, gt: false, fm: false, fl: 0, mid: 3, ez: 0, bd: 0, w: 'x'.repeat(4000), em: false }, pk: 950, rs: '412,3,251,161,8123,6904,5210,7801,66120,611,188,402,2210,-14,130,70211,377,62,91,78,5067',
    se: '61;' + Array.from({ length: 60 }, (_, i) => (i + 2) + ':9').join(','), cr: { w: 14, l: 8, ws: 3, bs: 6, bm: 24, ru: 3, rut: Date.now() - 3600000, pkt: Date.now() - 600000 }, dy: { d: 20261225, s: 3, st: 4, bs: 9 }, wl: true, s0: '61:12', rg, ti };
  await assertSucceeds(updateDoc(doc(as(A), P), { ...all, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { r: 930, g: 41, t: now() }));                       // the next ranked game, with all of it there
  await assertFails(updateDoc(doc(as(A), P), { r: 1200, g: 42, rg, t: now() }));                     // the rating still moves only by the game rule
  await assertSucceeds(deleteDoc(doc(as(A), P)));
  await assertSucceeds(setDoc(doc(as(A), P), prof({ code: '123456', r: 900, g: 40, ...all })));
  await assertFails(getDoc(doc(as(B), P)));                                                           // not a friend yet
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), P)));
  if (got.data().rg !== rg || got.data().ti !== ti) throw new Error('the friend reads the rings and titles');
  await assertFails(updateDoc(doc(as(B), P), { rg: ten('9:9:5'), t: now() }));                      // only the owner writes them
});

test('wl-1 (v5.77): the world board: only an opted-in player, with what his profile says, from 10 games; every other write is refused', async () => {
  const P = 'profiles/' + A, S = 'leaderboard/3/e/' + A, L = 'leaderboardAll/' + A, e = (o = {}) => ({ n: 'ALFA', r: 540, g: 12, t: now(), ...o });
  const base = { nick: 'ALFA', code: '123456', r: 540, g: 30, se: '3;3:4', s0: '3:18', pk: 610 };
  await assertSucceeds(setDoc(doc(as(A), P), prof(base)));
  await assertFails(setDoc(doc(as(A), S), e())); await assertFails(setDoc(doc(as(A), L), e({ r: 610, g: 30 })));                 // not opted in
  await assertSucceeds(updateDoc(doc(as(A), P), { wl: false, t: now() })); await assertFails(setDoc(doc(as(A), S), e()));
  for (const x of [{ wl: 'yes' }, { wl: 1 }, { s0: 18 }, { s0: '3' }, { s0: '3:18:1' }]) await assertFails(updateDoc(doc(as(A), P), { ...x, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { wl: true, t: now() }));
  for (const x of [{ n: 'BRAVO' }, { r: 541 }, { r: 539 }, { g: 13 }, { g: 9 }, { g: '12' }, { t: 5 }, { email: 'a@b.c' }, { code: '123456' }]) await assertFails(setDoc(doc(as(A), S), e(x)));
  await assertFails(setDoc(doc(as(A), 'leaderboard/2/e/' + A), e())); await assertFails(setDoc(doc(as(A), 'leaderboard/x/e/' + A), e()));   // another season
  await assertFails(setDoc(doc(as(B), S), e())); await assertFails(setDoc(doc(as(A), 'leaderboard/3/e/' + B), e()));             // somebody else's entry
  await assertSucceeds(setDoc(doc(as(A), S), e()));
  for (const x of [{ r: 540, g: 30 }, { r: 900, g: 30 }, { r: 610, g: 31 }, { r: 610, g: 12 }]) await assertFails(setDoc(doc(as(A), L), e(x)));
  await assertSucceeds(setDoc(doc(as(A), L), e({ r: 610, g: 30 })));
  await assertSucceeds(updateDoc(doc(as(A), P), { r: 575, g: 31, t: now() }));
  await assertFails(updateDoc(doc(as(A), S), { r: 575, t: now() })); await assertSucceeds(updateDoc(doc(as(A), S), { r: 575, g: 13, t: now() }));   // the next game
  await assertSucceeds(updateDoc(doc(as(A), P), { pk: 900, t: now() })); await assertFails(updateDoc(doc(as(A), L), { r: 900, g: 31, t: now() }));  // the best can't jump
  await assertFails(deleteDoc(doc(as(B), S))); await assertFails(deleteDoc(doc(as(B), L)));
  await assertSucceeds(deleteDoc(doc(as(A), S))); await assertSucceeds(deleteDoc(doc(as(A), L))); await assertSucceeds(deleteDoc(doc(as(A), 'leaderboard/1/e/' + A)));
});

test('wl-2 (v5.77): under 10 games, or a rating no one can have after that many games, is refused', async () => {
  const P = 'profiles/' + A, e = o => ({ n: 'ALFA', t: now(), ...o }), base = { nick: 'ALFA', code: '123456', se: '1;', s0: '1:0', wl: true };
  await assertSucceeds(setDoc(doc(as(A), P), prof({ ...base, r: 400, g: 9, pk: 400 })));
  await assertFails(setDoc(doc(as(A), 'leaderboard/1/e/' + A), e({ r: 400, g: 9 }))); await assertFails(setDoc(doc(as(A), 'leaderboardAll/' + A), e({ r: 400, g: 9 })));
  await assertSucceeds(deleteDoc(doc(as(A), P))); await assertSucceeds(setDoc(doc(as(A), P), prof({ ...base, r: 5000, g: 12, pk: 5000 })));
  await assertFails(setDoc(doc(as(A), 'leaderboard/1/e/' + A), e({ r: 5000, g: 12 }))); await assertFails(setDoc(doc(as(A), 'leaderboardAll/' + A), e({ r: 5000, g: 12 })));
});

test('wl-3 (v5.77): any signed-in player reads the board, 100 at most in one query; signed out or anonymous, nothing', async () => {
  const P = 'profiles/' + A;
  await assertSucceeds(setDoc(doc(as(A), P), prof({ nick: 'ALFA', code: '123456', r: 540, g: 30, se: '3;', s0: '3:18', pk: 610, wl: true })));
  await assertSucceeds(setDoc(doc(as(A), 'leaderboard/3/e/' + A), { n: 'ALFA', r: 540, g: 12, t: now() })); await assertSucceeds(setDoc(doc(as(A), 'leaderboardAll/' + A), { n: 'ALFA', r: 610, g: 30, t: now() }));
  for (const c of ['leaderboard/3/e', 'leaderboardAll']) {
    const q = (db, ...x) => getDocs(query(collection(db, c), orderBy('r', 'desc'), ...x));
    const got = await assertSucceeds(q(as(B), limit(100))); if (got.size !== 1) throw new Error('one entry');
    await assertFails(q(as(B), limit(101))); await assertFails(q(as(B)));
    await assertFails(q(env.unauthenticatedContext().firestore(), limit(100)));
  }
  await assertFails(getDoc(doc(as(B), P)));   // the profile itself stays between friends
});

test('wl-4 (v5.77): REPORT NAME: one per player, the nickname as it is, only about somebody on the board; the admin reads and clears', async () => {
  const id = B + '_' + A, R = 'nameReports/' + id, d = (o = {}) => ({ from: B, to: A, n: 'ALFA', t: now(), ...o });
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ nick: 'ALFA', code: '123456' })));
  await assertFails(setDoc(doc(as(B), R), d()));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { wl: true, t: now() }));
  for (const x of [{ n: 'OTHER' }, { from: A }, { to: B }, { why: 'x' }, { t: 1 }]) await assertFails(setDoc(doc(as(B), R), d(x)));
  await assertFails(setDoc(doc(as(B), 'nameReports/zz'), d())); await assertSucceeds(setDoc(doc(as(B), R), d())); await assertFails(setDoc(doc(as(B), R), d()));
  await assertFails(getDoc(doc(as(A), R)));                                                                                    // the reported player can't see it
  const ad = env.authenticatedContext('admin', { email: 'micahbennett@gmail.com', email_verified: true, firebase: { sign_in_provider: 'google.com' } }).firestore();
  const l = await assertSucceeds(getDocs(collection(ad, 'nameReports'))); if (l.size !== 1) throw new Error('the admin lists it');
  await assertFails(getDocs(collection(as(A), 'nameReports'))); await assertSucceeds(getDocs(query(collection(as(B), 'nameReports'), where('from', '==', B))));
  await assertSucceeds(deleteDoc(doc(ad, R)));
});

test('fd-15 (v5.67): ranked career stats (rs) on the profile: one line of 21 whole numbers; rating, team and career writes still work with rs there', async () => {
  const rs = '412,3,251,161,8123,6904,5210,7801,66120,611,188,402,2210,-14,130,70211,377,62,91,78,5067', P = 'profiles/' + A;
  await assertSucceeds(setDoc(doc(as(A), P), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), P), { rs, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { tm: { n: "MICAH'S MAULERS", c: '#7a1522', d: '#ffc324', u: 0, lg: 1, st: true, gt: false, fm: false, fl: 0, mid: 3, ez: 0, bd: 0 }, pk: 512, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { cr: { w: 14, l: 8, ws: 3, bs: 6, bm: 24, ru: 3, rut: Date.now() - 3600000, pkt: Date.now() - 600000 }, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), P), { dy: { d: 20261225, s: 3, st: 4, bs: 9 }, rs, t: now() }));   // everything on the profile at once: under the limit
  for (const bad of [rs + ',1', rs.replace('412,', ''), rs.replace('66120', '6.5'), rs.replace('66120', 'lots'), rs.replace('66120', '661200000'), 7, { g: 1 }, 'x'.repeat(5000)])
    await assertFails(updateDoc(doc(as(A), P), { rs: bad, t: now() }));
  await assertFails(updateDoc(doc(as(B), P), { rs, t: now() }));   // only the owner writes it
});

test('fd-13 (v5.23): the ranked career (cr) on the profile: allowed keys and values only; a friend can read it', async () => {
  const cr = { w: 14, l: 8, ws: 3, bs: 6, bm: 24, ru: 3, rut: Date.now() - 3600000, pkt: Date.now() - 600000 };
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { cr, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { cr: { w: 0, l: 2, ws: -2, bs: 0, bm: 0 }, t: now() }));   // a losing streak, no rank-up yet
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { x: 1 }), t: now() }));          // an unknown key
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { ru: 12 }), t: now() }));        // no such rank
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { w: 'many' }), t: now() }));     // not a number
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { rut: Date.now() + 9e9 }), t: now() }));   // a time far in the future
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: 'text', t: now() }));                                    // not a map
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  if (!got.data().cr || got.data().cr.l !== 2) throw new Error('the friend reads the career');
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { cr, t: now() }));                                           // only the owner writes it
});

test('fd-14 (v5.23): the daily challenge (dy) on the profile: allowed keys and values only; a friend can read it', async () => {
  const dy = { d: 20261218, s: 2, st: 4, bs: 6 };
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { dy, t: now() }));
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: Object.assign({}, dy, { s: 4 }), t: now() }));          // at most 3 stars
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: Object.assign({}, dy, { x: 1 }), t: now() }));          // an unknown key
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: { s: 1 }, t: now() }));                                  // no day
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: Object.assign({}, dy, { d: 'today' }), t: now() }));    // not a day number
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  if (!got.data().dy || got.data().dy.s !== 2) throw new Error('the friend reads the daily result');
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { dy, t: now() }));                                           // only the owner writes it
});
});

/* Tests left out (each was right for its candidate, then a later published change made the opposite true on purpose):
   - rules.test.mjs #4 "(d) client delete is refused (owner and others)": privacy (DELETE MY ACCOUNT: the owner may delete)
   - rules.test.mjs #5 "(e) oversized data is refused (create and update); just under the limit is fine": full (bigger league documents)
   - rules.test.mjs #19 "leagueCodes: get by exact code for any signed-in user; unsigned, malformed and list refused": full
   - rules.test.mjs #25 "meta: update by the commissioner only; commish cannot change; non-commissioner and anonymous refused": privacy
   - rules.test.mjs #34 "teams: read for signed-in users; commissioner writes; others refused; no delete": privacy
   - rules.test.mjs #36 "teams: the slot owner may change only ro (same number of players), cr and up on his own team": full
   - rules.test.mjs #37 "weeks: only the commissioner creates and updates; read by signed-in users; no client delete": privacy
   - rules.test.mjs #40 "subs: scores whole numbers 0..56; exact shape; key format": full
   - rules.test.mjs #42 "hist: commissioner writes, signed-in users read, nobody deletes": full
   - rules.playbook.test.mjs #5 "pb-5: exactly 40 plays are accepted, 41 are refused (create and update)": pb80/pb120 (more plays)
   - rules.playbook.test.mjs #21 "pb-20: the owner cannot delete the book": privacy (the owner may delete)
   - rules.reports.test.mjs #5 "rp-5: the owner cannot read, list, update or delete a report from a client": reports2 (the owner reads his own reports)
   - rules.reports2.test.mjs #5 "rp-5: the owner can read and list his reports, but not update or delete; others cannot read": privacy (the owner may delete)
   - rules.pb80.test.mjs #2 "pb-2: 81 plays are refused (create and update)": pb120 (120 plays)
   - rules.pb80.test.mjs #6 "pb-6: 81 plays in a team document are refused; another account cannot write it": pb120
   - rules.stats.test.mjs #9 "st-9: the owner lists gameStats in pages (orderBy documentId, limit, startAfter) and gets one; nobody else reads": privacy (the owner may delete his stats)
   - rules.stats.test.mjs #11 "st-11: the placeholder as shipped matches nobody (safe default)": the admin address is filled in (placeholder gone)
   - rules.nopb.test.mjs #1 "nb-1: the owner of a team can not add a pb to his team document": pb80/pb120 (team playbooks came back, up to 120 plays)
   - rules.nopb.test.mjs #4 "nb-4: a CHANGED pb is refused (an older phone with an edited playbook)": pb80/pb120
   - rules.nopb.test.mjs #5 "nb-5: another account can not touch the document; the commissioner may write it back with pb unchanged or without pb, never with a new pb": pb80/pb120
   - rules.recs.test.mjs #8 "gr-8: nobody can update or delete, the admin included; no overwrite": admin-delete
   - rules.adminreports.test.mjs #8 "ar-8: nobody can update or delete, the admin included; no overwrite": admin-delete (the admin may delete)
*/
