// Rules test for the PART candidate (v4.34, bulletin #85): config/recs may carry part (bool, optional). Everything else = the privacy candidate.
// Run: run-emulator-part.cmd  (starts the Firestore emulator and runs this file against firestore.rules.part-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs } from 'firebase/firestore';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.part-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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
