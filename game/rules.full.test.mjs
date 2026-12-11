// Rules test for the FULL-league candidate: only the size limit of a league copy changed (100000 -> 130000 characters).
// Run:  run-emulator-full.cmd   (starts the Firestore emulator and runs this file against firestore.rules.full-candidate)
// RULES_FILE (default firestore.rules.full-candidate) is a path under D:\Pigskin; the mutation run points it at broken copies, and this test MUST FAIL on each.
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, updateDoc } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const CODE_A = 'K7QM-4TXP-92HD-WNFA';
const CODE_B = 'HJ3N-PRZ6-D8EC-X5TV';
const mk = n => 'PPSAVE1:g:abc123:' + 'x'.repeat(n);
const league = (o = {}) => ({ data: mk(50), flag: 'active', updatedAt: Date.now(), owner: 'alice', schema: 1, ...o });
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.full-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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
