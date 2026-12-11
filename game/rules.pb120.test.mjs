// Rules test for the PB120 candidate: the playbook holds up to 120 plays (account document and linked team document), 121 is refused; 80 and 81 are accepted now.
// Run: run-emulator-pb120.cmd  (starts the Firestore emulator and runs this file against firestore.rules.pb120-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, updateDoc, collection } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.pb120-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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
