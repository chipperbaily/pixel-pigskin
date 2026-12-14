// Rules test for the ADMIN-DELETE candidate (Dec 14 2026, bulletin #113): the admin may delete any adminReports / gameRecs document. Everything else = the part candidate.
// Run: run-emulator-admindel.cmd  (starts the Firestore emulator and runs this file and the privacy test against firestore.rules.admin-delete-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs, query, where } from 'firebase/firestore';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.admin-delete-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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
