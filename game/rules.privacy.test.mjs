// Rules test for the PRIVACY candidate (v4.10, bulletin #45): DELETE MY ACCOUNT deletes and the optional expires field for TTL.
// Run: run-emulator-privacy.cmd  (starts the Firestore emulator and runs this file against firestore.rules.privacy-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection, query, where, Timestamp } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.privacy-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const UID_A = 'uidAliceAAAAAAAAAAAA1', UID_B = 'uidBobBBBBBBBBBBBBBB2', UID_ADM = 'uidAdminCCCCCCCCCCCC3';
const ADMIN = 'micahbennett@gmail.com', ALICE = 'alice@example.com', BOB = 'bob@example.com';
const gtok = (email, verified = true) => ({ email, email_verified: verified, firebase: { sign_in_provider: 'google.com' } });
const asAlice = () => env.authenticatedContext(UID_A, gtok(ALICE)).firestore();
const asBob = () => env.authenticatedContext(UID_B, gtok(BOB)).firestore();
const asAdmin = () => env.authenticatedContext(UID_ADM, gtok(ADMIN)).firestore();
const asAnon = (uid = UID_A) => env.authenticatedContext(uid, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asNone = () => env.unauthenticatedContext().firestore();
const seedDoc = (path, data) => env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), path), data); });
const DAY = 864e5;
const ts = ms => Timestamp.fromMillis(Date.now() + ms);
const rep = (o = {}) => ({ txt: 'hello', t: Date.now(), v: '4.10', by: 'ab12', from: ALICE, ...o });
const recd = (o = {}) => ({ z: 'H4sIAAAA', t: Date.now(), v: '4.10', from: ALICE, mode: 'quick', snaps: 3, flags: 0, kb: 1, ...o });
const LG = 'AbCdEfGhIjKlMnOpQrSt', CODE = 'ABCD-EFGH-JKMN-PQRS';

// ---------- the league copy (leagues/{code}) ----------
test('pv-1: the owner deletes his league copy; another player, an anonymous other uid and nobody signed in cannot', async () => {
  await seedDoc('leagues/' + CODE, { data: 'PPSAVE1:x', flag: 'active', updatedAt: 1, owner: UID_A, schema: 1 });
  await assertFails(deleteDoc(doc(asBob(), 'leagues/' + CODE)));
  await assertFails(deleteDoc(doc(asAnon(UID_B), 'leagues/' + CODE)));
  await assertFails(deleteDoc(doc(asNone(), 'leagues/' + CODE)));
  await assertSucceeds(deleteDoc(doc(asAnon(UID_A), 'leagues/' + CODE)));   // the same uid, anonymous or Google
});
test('pv-2: a league copy with a bad code is never deleted', async () => {
  await seedDoc('leagues/abc', { owner: UID_A });
  await assertFails(deleteDoc(doc(asAlice(), 'leagues/abc')));
});
// ---------- userLinks, playbook, own reports ----------
test('pv-3: userLinks: my own only', async () => {
  await seedDoc('userLinks/' + UID_A, { code: CODE, updatedAt: 1 });
  await assertFails(deleteDoc(doc(asBob(), 'userLinks/' + UID_A)));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'userLinks/' + UID_A)));
});
test('pv-4: the account playbook: my own Google sign-in only, doc book only', async () => {
  await seedDoc('users/' + UID_A + '/playbook/book', { plays: [], libv: 1, t: 1, by: 'x', n: 0 });
  await seedDoc('users/' + UID_A + '/playbook/other', { x: 1 });
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'users/' + UID_A + '/playbook/book')));
  await assertFails(deleteDoc(doc(asBob(), 'users/' + UID_A + '/playbook/book')));
  await assertFails(deleteDoc(doc(asAlice(), 'users/' + UID_A + '/playbook/other')));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'users/' + UID_A + '/playbook/book')));
});
test('pv-5: users/{uid}/reports: my own Google sign-in lists and deletes; nobody else', async () => {
  await seedDoc('users/' + UID_A + '/reports/rabcdefghij1', { txt: 'x', t: 1, v: '1', by: 'x' });
  await assertSucceeds(getDocs(collection(asAlice(), 'users/' + UID_A + '/reports')));
  await assertFails(deleteDoc(doc(asBob(), 'users/' + UID_A + '/reports/rabcdefghij1')));
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'users/' + UID_A + '/reports/rabcdefghij1')));
  await assertSucceeds(deleteDoc(doc(asAlice(), 'users/' + UID_A + '/reports/rabcdefghij1')));
});
// ---------- what I sent: adminReports and gameRecs ----------
for (const [col, id, mk] of [['adminReports', 'rmjx3k9a1abcde', rep], ['gameRecs', 'gmjx3k9a1abcde', recd]]) {
  test(`pv-6 ${col}: the sender lists his own with where(from == his e-mail) and deletes them; still no get`, async () => {
    await seedDoc(col + '/' + id, mk());
    await seedDoc(col + '/' + id.slice(0, -1) + 'z', mk({ from: BOB }));
    const a = asAlice();
    await assertSucceeds(getDocs(query(collection(a, col), where('from', '==', ALICE))));
    await assertFails(getDocs(collection(a, col)));                                   // no filter: refused
    await assertFails(getDocs(query(collection(a, col), where('from', '==', BOB))));   // somebody else's: refused
    await assertFails(getDoc(doc(a, col + '/' + id)));                                // still no get
    await assertFails(deleteDoc(doc(a, col + '/' + id.slice(0, -1) + 'z')));          // Bob's
    await assertFails(updateDoc(doc(a, col + '/' + id), { v: '9' }));                  // still no update
    await assertSucceeds(deleteDoc(doc(a, col + '/' + id)));
  });
  test(`pv-7 ${col}: anonymous, unverified and signed-out cannot list or delete`, async () => {
    await seedDoc(col + '/' + id, mk());
    const un = env.authenticatedContext(UID_A, gtok(ALICE, false)).firestore();
    for (const db of [asAnon(), un, asNone()]) {
      await assertFails(getDocs(query(collection(db, col), where('from', '==', ALICE))));
      await assertFails(deleteDoc(doc(db, col + '/' + id)));
    }
  });
  test(`pv-8 ${col}: the admin still reads everything`, async () => {
    await seedDoc(col + '/' + id, mk());
    await assertSucceeds(getDocs(collection(asAdmin(), col)));
    await assertSucceeds(getDoc(doc(asAdmin(), col + '/' + id)));
  });
  test(`pv-9 ${col}: expires is optional; a timestamp up to 91 days ahead; never past, never a number`, async () => {
    const a = asAlice(), p = s => doc(a, col + '/' + id.slice(0, -5) + s);
    await assertSucceeds(setDoc(p('aaaaa'), mk()));
    await assertSucceeds(setDoc(p('bbbbb'), mk({ expires: ts(90 * DAY) })));
    await assertFails(setDoc(p('ccccc'), mk({ expires: ts(95 * DAY) })));
    await assertFails(setDoc(p('ddddd'), mk({ expires: ts(-DAY) })));
    await assertFails(setDoc(p('eeeee'), mk({ expires: Date.now() + DAY })));
    await assertFails(setDoc(p('fffff'), mk({ expires: ts(DAY), extra: 1 })));
  });
}
// ---------- rtclink expires ----------
test('pv-10: rtclink may carry expires up to 2 days ahead', async () => {
  const a = asAlice(), base = { schema: 1, created: Date.now(), host: UID_A, offer: '{}', guest: null, answer: null };
  await assertSucceeds(setDoc(doc(a, 'rtclink/12345'), base));
  await assertSucceeds(setDoc(doc(a, 'rtclink/12346'), { ...base, expires: ts(DAY) }));
  await assertFails(setDoc(doc(a, 'rtclink/12347'), { ...base, expires: ts(3 * DAY) }));
  await assertFails(setDoc(doc(a, 'rtclink/12348'), { ...base, expires: 'tomorrow' }));
});
test('pv-11: the guest still answers a link that carries expires', async () => {
  await seedDoc('rtclink/12345', { schema: 1, created: Date.now(), host: UID_A, offer: '{}', guest: null, answer: null, expires: ts(DAY) });
  await assertSucceeds(updateDoc(doc(asBob(), 'rtclink/12345'), { guest: UID_B, answer: '{}' }));
});
// ---------- a league I run (lgs) ----------
const seedLeague = async (lay = 2) => {
  await seedDoc('lgs/' + LG, { commish: UID_A, lay, n: 8, nm: 'X' });
  await seedDoc('lgs/' + LG + '/weeks/1-1', { games: [], by: 'x', t: 1 });
  await seedDoc('lgs/' + LG + '/hist/1', { ch: 0, ru: 1, st: [] });
  await seedDoc('lgs/' + LG + '/teams/3', { x: 1 });
  await seedDoc('lgs/' + LG + '/subs/1-1-0', { a: 0, b: 1, pa: 1, pb: 0, uid: UID_B, t: 1, gi: 0 });
  await seedDoc('lgs/' + LG + '/slots/3', { uid: UID_A, g: null, nm: 'A', since: 1 });
  await seedDoc('lgs/' + LG + '/slots/4', { uid: UID_B, g: null, nm: 'B', since: 1 });
  await seedDoc('leagueCodes/12345', { lg: LG, commish: UID_A });
};
test('pv-12: the commissioner deletes the whole league: weeks, hist, teams, subs, slots, then the league, then its code', async () => {
  await seedLeague(2);
  const a = asAlice(), P = 'lgs/' + LG;
  for (const p of ['/weeks/1-1', '/hist/1', '/teams/3', '/subs/1-1-0', '/slots/3', '/slots/4']) await assertSucceeds(deleteDoc(doc(a, P + p)));
  await assertSucceeds(deleteDoc(doc(a, P)));
  await assertSucceeds(deleteDoc(doc(a, 'leagueCodes/12345')));
});
test('pv-13: a layout-1 team document can be deleted by the commissioner too', async () => {
  await seedLeague(1);
  await assertSucceeds(deleteDoc(doc(asAlice(), 'lgs/' + LG + '/teams/3')));
});
test('pv-14: a player who is not the commissioner deletes only his own slot; never the league, weeks, hist or teams', async () => {
  await seedLeague(2);
  const b = asBob(), P = 'lgs/' + LG;
  for (const p of ['', '/weeks/1-1', '/hist/1', '/teams/3', '/slots/3']) await assertFails(deleteDoc(doc(b, P + p)));
  await assertFails(deleteDoc(doc(b, 'leagueCodes/12345')));
  await assertSucceeds(deleteDoc(doc(b, P + '/slots/4')));
});
test('pv-15: an anonymous sign-in of the commissioner uid cannot delete the league', async () => {
  await seedLeague(2);
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'lgs/' + LG)));
  await assertFails(deleteDoc(doc(asAnon(UID_A), 'lgs/' + LG + '/weeks/1-1')));
});
