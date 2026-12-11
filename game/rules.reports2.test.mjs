// Rules test for the REPORTS candidate: users/{uid}/reports/{id} (SEND TO ME) and the linked-league score cap of 80.
// Run: run-emulator-reports2.cmd  (starts the Firestore emulator and runs this file against firestore.rules.reports2-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.reports2-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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
test('rp-5: the owner can read and list his reports, but not update or delete; others cannot read', async () => {
  await env.withSecurityRulesDisabled(async c => { await setDoc(rep(c.firestore()), good()); });
  const db = asGoogle(UID_A);
  await assertSucceeds(getDoc(rep(db)));
  await assertSucceeds(getDocs(collection(db, 'users', UID_A, 'reports')));
  await assertFails(getDoc(rep(asGoogle(UID_B), UID_A)));
  await assertFails(getDocs(collection(asGoogle(UID_B), 'users', UID_A, 'reports')));
  await assertFails(getDoc(rep(asAnon(UID_A))));
  await assertFails(getDocs(collection(asAnon(UID_A), 'users', UID_A, 'reports')));
  await assertFails(getDoc(rep(asNone())));
  await assertFails(getDocs(collection(asNone(), 'users', UID_A, 'reports')));
  await assertFails(updateDoc(rep(db), { txt: 'changed' }));
  await assertFails(setDoc(rep(db), good({ txt: 'overwritten' })));
  await assertFails(deleteDoc(rep(db)));
});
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
