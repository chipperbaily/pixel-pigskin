// Rules test for the ADMIN-REPORTS candidate: adminReports/{id} (SEND TO ADMIN).
// Run: run-emulator-adminreports.cmd  (starts the Firestore emulator and runs this file against firestore.rules.admin-reports-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.admin-reports-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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
test('ar-8: nobody can update or delete, the admin included; no overwrite', async () => {
  await seed();
  for (const db of [asAlice(), asAdmin()]) {
    await assertFails(updateDoc(rep(db), { txt: 'changed' }));
    await assertFails(setDoc(rep(db), good({ txt: 'overwritten' })));
    await assertFails(deleteDoc(rep(db)));
  }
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
