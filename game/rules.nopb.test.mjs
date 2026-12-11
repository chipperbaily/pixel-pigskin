// Rules test for the NOPB candidate (v2.88, Release B): a team document's pb (the old playbook copy) can no longer be written or changed; an existing pb may stay as it is and may be removed.
// It also re-checks what the STATS candidate added (bx in sub and week documents, the owner's gameStats read), so this one file proves the new rules keep everything.
// Run: run-emulator-nopb.cmd  (starts the Firestore emulator and runs this file against firestore.rules.nopb-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, updateDoc, deleteField, collection, query, orderBy, limit, documentId } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.nopb-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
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

test('nb-1: the owner of a team can not add a pb to his team document', async () => {
  await seed(false);
  await assertFails(updateDoc(team(asGoogle(UID_A)), { pb: pbOf(2) }));
  await assertFails(updateDoc(team(asAnon(UID_A)), { pb: pbOf(1) }));
});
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
test('nb-4: a CHANGED pb is refused (an older phone with an edited playbook)', async () => {
  await seed(true);
  await assertFails(updateDoc(team(asGoogle(UID_A)), { pb: pbOf(3) }));
  await assertFails(updateDoc(team(asGoogle(UID_A)), { pb: pbOf(1) }));
});
test('nb-5: another account can not touch the document; the commissioner may write it back with pb unchanged or without pb, never with a new pb', async () => {
  await seed(true);
  await assertFails(updateDoc(team(asGoogle(UID_B)), { pb: deleteField() }));
  await assertSucceeds(setDoc(team(asGoogle(CM)), teamData({ pb: pbOf(2), nm: 'CM TOUCH' })));
  await assertFails(setDoc(team(asGoogle(CM)), teamData({ pb: pbOf(5) })));
  await assertSucceeds(setDoc(team(asGoogle(CM)), teamData({ nm: 'NO PB NOW' })));
  await assertFails(setDoc(team(asGoogle(CM)), teamData({ pb: pbOf(1) })));   // now there is no pb to keep: a new one is refused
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
