// Rules test for the ACCOUNT PLAYBOOK candidate: users/{uid}/playbook/book.
// Run:  run-emulator-playbook.cmd   (starts the Firestore emulator and runs this file against firestore.rules.playbook-candidate)
// RULES_FILE (default firestore.rules.playbook-candidate) is a path under D:\Pigskin; the mutation run points it at broken copies, and this test MUST FAIL on each one.
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.playbook-candidate';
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
test('pb-5: exactly 40 plays are accepted, 41 are refused (create and update)', async () => {
  await assertSucceeds(setDoc(book(asGoogle(UID_A)), good({ plays: plays(40), n: 40 })));
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ plays: plays(41), n: 41, t: 3000 })));
  await env.clearFirestore();
  await assertFails(setDoc(book(asGoogle(UID_A)), good({ plays: plays(41), n: 41 })));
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
test('pb-20: the owner cannot delete the book', async () => {
  await seed();
  await assertFails(deleteDoc(book(asGoogle(UID_A))));
});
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
