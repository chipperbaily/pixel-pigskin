// Rules tests for firestore.rules. Run with:  npm test
// (starts the Firestore emulator via firebase-tools, then runs this file)
import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, query, where, limit, serverTimestamp } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const CODE_A = 'K7QM-4TXP-92HD-WNFA';           // alice's league
const CODE_B = 'HJ3N-PRZ6-D8EC-X5TV';           // a code nobody created
const mk = n => 'PPSAVE1:g:abc123:' + 'x'.repeat(n);
const league = (o = {}) => ({ data: mk(50), flag: 'active', updatedAt: Date.now(), owner: 'alice', schema: 1, ...o });
// which rules text is tested: the PUBLISHED text by default; rules.linked.test.mjs points this at the candidate
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
const LINKED = RULES_TEXT.includes('match /leagueCodes/');   // the linked-league tests run only against a text that has the blocks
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
test('(d) client delete is refused (owner and others)', async () => {
  await seed();
  await assertFails(deleteDoc(doc(alice(), 'leagues', CODE_A)));
  await assertFails(deleteDoc(doc(bob(), 'leagues', CODE_A)));
  await assertFails(deleteDoc(doc(anon(), 'leagues', CODE_A)));
  await assertSucceeds(getDoc(doc(alice(), 'leagues', CODE_A)));
  await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'userLinks', 'alice'), { code: CODE_A, updatedAt: 1 }); });
  await assertFails(deleteDoc(doc(alice(), 'userLinks', 'alice')));
});

// ---------- (e) oversized ----------
test('(e) oversized data is refused (create and update); just under the limit is fine', async () => {
  const room = 100000 - mk(0).length;
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(room) })));        // exactly 100000
  await assertFails(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(room + 5000) })));
  await assertSucceeds(setDoc(doc(alice(), 'leagues', CODE_A), league({ data: mk(room - 1) }))); // 99999
  await assertFails(updateDoc(doc(alice(), 'leagues', CODE_A), { data: mk(room + 1), updatedAt: Date.now() + 10 }));
});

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
// LINKED LEAGUES (leagueCodes, lgs and its children). These run only when the rules file under test has
// the linked blocks (npm run test:linked, which uses firestore.rules.linked-candidate). Against the
// published text they are skipped, so `npm test` is exactly the old suite.
// =====================================================================================================
import { writeBatch, collectionGroup } from 'firebase/firestore';

const lt = LINKED ? test : test.skip;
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
lt('leagueCodes: get by exact code for any signed-in user; unsigned, malformed and list refused', async () => {
  await seedLg();
  const s = await assertSucceeds(getDoc(doc(p1(), 'leagueCodes', LCODE)));
  assert.equal(s.data().lg, LG);
  await assertSucceeds(getDoc(doc(dana(), 'leagueCodes', LCODE)));
  await assertSucceeds(getDoc(doc(p4(), 'leagueCodes', 'K7QM4V')));   // no such code: allowed to ask, returns nothing
  await assertFails(getDoc(doc(nobody(), 'leagueCodes', LCODE)));
  for (const bad of ['K7QM4', 'K7QM4TX', 'k7qm4t', 'K0QM4T', 'K1QM4T', 'KOQM4T', 'KIQM4T', 'KLQM4T', 'K7QM-4T']) await assertFails(getDoc(doc(p1(), 'leagueCodes', bad)));
  await assertFails(getDocs(collection(p1(), 'leagueCodes')));
  await assertFails(getDocs(collection(carl(), 'leagueCodes')));
  await assertFails(getDocs(query(collection(carl(), 'leagueCodes'), where('commish', '==', 'carl'))));
});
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
lt('meta: update by the commissioner only; commish cannot change; non-commissioner and anonymous refused', async () => {
  await seedLg();
  await assertSucceeds(updateDoc(doc(carl(), 'lgs', LG), { wk: 1, ph: 'reg', updatedAt: Date.now() }));
  await assertSucceeds(updateDoc(doc(carl(), 'lgs', LG), { commish: 'carl' }));            // unchanged value is fine
  await assertFails(updateDoc(doc(carl(), 'lgs', LG), { commish: 'dana' }));               // cannot hand it over
  await assertFails(updateDoc(doc(carl(), 'lgs', LG), { commish: 'p1' }));
  await assertFails(updateDoc(doc(dana(), 'lgs', LG), { wk: 1 }));                          // another Google user
  await assertFails(updateDoc(doc(dana(), 'lgs', LG), { commish: 'dana' }));                // cannot take over
  await assertFails(setDoc(doc(dana(), 'lgs', LG), lmeta({ commish: 'dana' })));
  await assertFails(updateDoc(doc(p1(), 'lgs', LG), { wk: 1 }));
  await assertFails(updateDoc(doc(nobody(), 'lgs', LG), { wk: 1 }));
  await assertFails(updateDoc(doc(carl(), 'lgs', LG), { extra: 1 }));
  await assertFails(updateDoc(doc(carl(), 'lgs', LG), { nm: '' }));
  await assertFails(deleteDoc(doc(carl(), 'lgs', LG)));                                      // no delete, not even the commissioner
  await assertFails(deleteDoc(doc(dana(), 'lgs', LG)));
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
lt('teams: read for signed-in users; commissioner writes; others refused; no delete', async () => {
  await seedLg();
  await assertSucceeds(getDoc(LC(p4(), 'teams', '2')));
  await assertSucceeds(getDocs(collection(p4(), 'lgs', LG, 'teams')));
  await assertFails(getDoc(LC(nobody(), 'teams', '2')));
  await assertFails(getDocs(collection(nobody(), 'lgs', LG, 'teams')));
  await assertSucceeds(updateDoc(LC(carl(), 'teams', '2'), { nm: 'RENAMED', ed: 0.3, rc: [1, 0, 0, 20, 10] }));
  await assertFails(updateDoc(LC(dana(), 'teams', '2'), { nm: 'X' }));
  await assertFails(updateDoc(LC(p4(), 'teams', '2'), { nm: 'X' }));                       // owns no slot
  await assertFails(updateDoc(LC(nobody(), 'teams', '2'), { nm: 'X' }));
  await assertFails(updateDoc(LC(asAnon('carl'), 'teams', '2'), { nm: 'X' }));
  await assertFails(deleteDoc(LC(carl(), 'teams', '2')));
  await assertFails(deleteDoc(LC(p1(), 'teams', '0')));
  await assertFails(setDoc(LC(carl(), 'teams', '8'), lchunk(8)));                          // idx 0..7 only
});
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
lt('teams: the slot owner may change only ro (same number of players), cr and up on his own team', async () => {
  await seedLg();
  const mine = () => LC(p1(), 'teams', '0');
  const up = [{ s: 1, w: 3, p: 'QB', c: 'arm+1' }];
  await assertSucceeds(updateDoc(mine(), { ro: [lplayer(1, 6), lplayer(2)], cr: 7, up }));
  await assertSucceeds(updateDoc(mine(), { cr: 6 }));
  await assertFails(updateDoc(mine(), { id: 'stolen' }));
  await assertFails(updateDoc(mine(), { nm: 'RENAMED' }));
  await assertFails(updateDoc(mine(), { ed: 0.5 }));
  await assertFails(updateDoc(mine(), { rc: [9, 0, 0, 99, 0] }));
  await assertFails(updateDoc(mine(), { cf: 1 }));
  await assertFails(updateDoc(mine(), { ow: 'human' }));
  await assertFails(updateDoc(mine(), { lk: { c: '#000000', d: '#ffffff' } }));
  await assertFails(updateDoc(mine(), { extra: 1 }));
  await assertFails(updateDoc(mine(), { ro: [lplayer(1)] }));                               // a player removed
  await assertFails(updateDoc(mine(), { ro: [lplayer(1), lplayer(2), lplayer(3)] }));       // a player added
  await assertFails(updateDoc(mine(), { nm: 'RENAMED', cr: 1 }));                           // one bad key spoils the write
  await assertFails(updateDoc(mine(), { cr: 'lots' }));
  await assertFails(updateDoc(mine(), { up: Array.from({ length: 201 }, () => ({ s: 1 })) }));
  await assertFails(updateDoc(LC(p1(), 'teams', '1'), { cr: 1 }));                          // p2's team
  await assertFails(updateDoc(LC(p1(), 'teams', '2'), { cr: 1 }));                          // nobody's slot
  await assertFails(updateDoc(LC(p2(), 'teams', '0'), { cr: 1 }));
  await assertSucceeds(updateDoc(LC(p2(), 'teams', '1'), { cr: 3 }));
  await assertFails(setDoc(LC(p4(), 'teams', '6'), lchunk(6)));                             // a player cannot create a chunk
  await assertFails(deleteDoc(mine()));
  // after the commissioner removes the slot, the old owner is out
  await env.withSecurityRulesDisabled(async c => { await deleteDoc(doc(c.firestore(), 'lgs', LG, 'slots', '0')); });
  await assertFails(updateDoc(mine(), { cr: 1 }));
});

// ---------- weeks ----------
lt('weeks: only the commissioner creates and updates; read by signed-in users; no client delete', async () => {
  await seedLg();
  await assertSucceeds(setDoc(LC(carl(), 'weeks', '1-1'), lweek()));
  await assertSucceeds(setDoc(LC(carl(), 'weeks', '1-1'), lweek({ by: 'carl2' })));       // rewrite = update
  await assertSucceeds(setDoc(LC(carl(), 'weeks', '1-100'), lweek({ games: [row(0, 1, 20, 13), row(2, 3, 17, 14)] })));   // a playoff round
  await assertSucceeds(setDoc(LC(carl(), 'weeks', '1-101'), lweek({ games: [row(0, 2, 27, 24, 'hand')] })));
  await assertSucceeds(getDoc(LC(p4(), 'weeks', '1-1')));
  await assertSucceeds(getDocs(collection(p4(), 'lgs', LG, 'weeks')));
  await assertFails(getDoc(LC(nobody(), 'weeks', '1-1')));
  await assertFails(getDocs(collection(nobody(), 'lgs', LG, 'weeks')));
  await assertFails(setDoc(LC(dana(), 'weeks', '1-2'), lweek()));                          // another Google user
  await assertFails(setDoc(LC(p1(), 'weeks', '1-2'), lweek()));                            // anonymous owner of a team
  await assertFails(setDoc(LC(nobody(), 'weeks', '1-2'), lweek()));
  await assertFails(setDoc(LC(asAnon('carl'), 'weeks', '1-2'), lweek()));
  await assertFails(updateDoc(LC(p1(), 'weeks', '1-1'), { by: 'p1' }));
  await assertFails(deleteDoc(LC(carl(), 'weeks', '1-1')));
  await assertFails(deleteDoc(LC(p1(), 'weeks', '1-1')));
  for (const bad of ['1', '1-', 'a-b', '12345-1', '1-1234', '1-1-1', '1_1']) await assertFails(setDoc(LC(carl(), 'weeks', bad), lweek()));
});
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
lt('subs: scores whole numbers 0..56; exact shape; key format', async () => {
  await seedLg();
  const put = (o, key = '1-3-0') => setDoc(LC(p1(), 'subs', key), lsub('p1', o));
  await assertSucceeds(put({ pa: 56, pb: 0 }));
  await assertSucceeds(put({ pa: 0, pb: 56 }));
  await assertFails(put({ pa: 57 }));
  await assertFails(put({ pb: 57 }));
  await assertFails(put({ pa: -1 }));
  await assertFails(put({ pb: -3 }));
  await assertFails(put({ pa: 12.5 }));
  await assertFails(put({ pb: 0.5 }));
  await assertFails(put({ pa: '12' }));
  await assertFails(put({ a: 0, b: 0 }));
  await assertFails(put({ a: 8 }));
  await assertFails(put({ gi: 4 }));
  await assertFails(put({ gi: -1 }));
  await assertFails(put({ t: Date.now() + 3600e3 }));
  await assertFails(put({ extra: 1 }));
  for (const k of ['a', 'b', 'pa', 'pb', 'uid', 't', 'gi']) { const m = lsub('p1'); delete m[k]; await assertFails(setDoc(LC(p1(), 'subs', '1-4-0'), m)); }
  for (const bad of ['x', '1-1', '1-1-8', '1-1-0-0', 'a-b-0']) await assertFails(put({}, bad));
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
lt('hist: commissioner writes, signed-in users read, nobody deletes', async () => {
  await seedLg();
  await assertSucceeds(setDoc(LC(carl(), 'hist', '1'), lhist()));
  await assertSucceeds(setDoc(LC(carl(), 'hist', '1'), lhist({ ch: 'A1b2' })));
  await assertSucceeds(getDoc(LC(p4(), 'hist', '1')));
  await assertSucceeds(getDocs(collection(p4(), 'lgs', LG, 'hist')));
  await assertFails(getDoc(LC(nobody(), 'hist', '1')));
  await assertFails(setDoc(LC(p1(), 'hist', '2'), lhist()));                               // anonymous
  await assertFails(setDoc(LC(dana(), 'hist', '2'), lhist()));                             // Google, not the commissioner
  await assertFails(setDoc(LC(nobody(), 'hist', '2'), lhist()));
  await assertFails(setDoc(LC(carl(), 'hist', 'abc'), lhist()));
  await assertFails(setDoc(LC(carl(), 'hist', '2'), { ...lhist(), extra: 1 }));
  await assertFails(setDoc(LC(carl(), 'hist', '2'), lhist({ ch: 9 })));
  await assertFails(setDoc(LC(carl(), 'hist', '2'), lhist({ st: Array.from({ length: 9 }, (_, i) => ({ i })) })));
  await assertFails(setDoc(LC(carl(), 'hist', '2'), { ch: 1, ru: 2 }));                   // st missing
  await assertFails(deleteDoc(LC(carl(), 'hist', '1')));
  await assertFails(deleteDoc(LC(p1(), 'hist', '1')));
});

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
