// Rules test for the STATS candidate (v2.86): box scores. A sub document may carry bx (string, at most 2500 characters),
// a week document may carry bx (string, at most 40000), both optional; a number, a map or any other new key is refused; the old rules (pb80) still hold.
// Run: run-emulator-stats.cmd  (starts the Firestore emulator and runs this file against firestore.rules.stats-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, collection, query, orderBy, limit, startAfter, documentId, updateDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.stats-candidate';
const OWNER_UID = 'uidOwnerOOOOOOOOOOO9';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8').replace('PASTE_OWNER_UID_HERE', OWNER_UID);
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
test('st-9: the owner lists gameStats in pages (orderBy documentId, limit, startAfter) and gets one; nobody else reads', async () => {
  await seedStats();
  const q1 = query(collection(asGoogle(OWNER_UID), 'gameStats'), orderBy(documentId()), limit(2));
  const s1 = await assertSucceeds(getDocs(q1));
  const q2 = query(collection(asGoogle(OWNER_UID), 'gameStats'), orderBy(documentId()), startAfter(s1.docs[1]), limit(2));
  await assertSucceeds(getDocs(q2));
  await assertSucceeds(getDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'g0')));
  for (const db of [asGoogle(UID_A), asGoogle(UID_B), asAnon(OWNER_UID), env.unauthenticatedContext().firestore()]) {
    await assertFails(getDocs(query(collection(db, 'gameStats'), orderBy(documentId()), limit(2))));
    await assertFails(getDoc(doc(db, 'gameStats', 'g0')));
  }
});
test('st-10: create is unchanged (anonymous phone creates its own, not for another uid) and no client updates or deletes, not even the owner', async () => {
  await assertSucceeds(setDoc(doc(asAnon(UID_A), 'gameStats', 'n1'), stat(UID_A)));
  await assertFails(setDoc(doc(asAnon(UID_A), 'gameStats', 'n2'), stat(UID_B)));
  await seedStats();
  await assertFails(updateDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'g0'), { v: '9' }));
  await assertFails(deleteDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'g0')));
  await assertFails(setDoc(doc(asGoogle(OWNER_UID), 'gameStats', 'n3'), stat(UID_A)));
});
test('st-11: the placeholder as shipped matches nobody (safe default)', async () => {
  const raw = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
  if (!raw.includes("'PASTE_OWNER_UID_HERE'")) throw new Error('placeholder missing');
});
