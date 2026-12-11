// Rules test for the RECS candidate: gameRecs/{id} (SEND RECORDING).
// Run: run-emulator-recs.cmd  (starts the Firestore emulator and runs this file against firestore.rules.recs-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection } from 'firebase/firestore';

const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.recs-candidate';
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
const rec = (db, id = 'gmjx3k9a1abcde') => doc(db, 'gameRecs', id);
const good = (o = {}) => ({ z: 'H4sIAAAAAAAAA6tWSs5IzU3NK1GyUlDKSM3JyVcoyUhVKM7ILwEAbc8c3xoAAAA=', t: Date.now(), v: '3.36', from: ALICE, mode: 'quick', snaps: 24, flags: 2, kb: 92, ...o });
const seed = (id = 'gmjx3k9a1abcde') => env.withSecurityRulesDisabled(async c => { await setDoc(rec(c.firestore(), id), good()); });

test('gr-1: a signed-in player creates a recording with her own e-mail', async () => { await assertSucceeds(setDoc(rec(asAlice()), good())); });
test('gr-2: league, quick and dfo are the only modes', async () => {
  const db = asAlice();
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1aaaaa'), good({ mode: 'league' })));
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1bbbbb'), good({ mode: 'dfo' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ccccc'), good({ mode: 'online' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ddddd'), good({ mode: 5 })));
});
test('gr-3: a wrong or missing from is refused', async () => {
  const db = asAlice();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1aaaaa'), good({ from: 'someone@example.com' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1bbbbb'), good({ from: ADMIN })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ccccc'), good({ from: '' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ddddd'), good({ from: 5 })));
  const { from, ...noFrom } = good();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1eeeee'), noFrom));
});
test('gr-4: signed out and anonymous are refused', async () => {
  await assertFails(setDoc(rec(asNone()), good()));
  await assertFails(setDoc(rec(asAnon()), good()));
});
test('gr-5: a Google sign-in without a verified e-mail is refused', async () => {
  await assertFails(setDoc(rec(env.authenticatedContext(UID_A, gtok(ALICE, false)).firestore()), good()));
});
test('gr-6: a player cannot get or list any recording, not even her own', async () => {
  await seed();
  const a = asAlice();
  await assertFails(getDoc(rec(a)));
  await assertFails(getDocs(collection(a, 'gameRecs')));
  await assertFails(getDoc(rec(asBob())));
  await assertFails(getDocs(collection(asBob(), 'gameRecs')));
  await assertFails(getDoc(rec(asAnon())));
  await assertFails(getDocs(collection(asNone(), 'gameRecs')));
});
test('gr-7: the admin (verified micahbennett@gmail.com) can get and list; unverified cannot', async () => {
  await seed();
  const db = asAdmin();
  await assertSucceeds(getDoc(rec(db)));
  await assertSucceeds(getDocs(collection(db, 'gameRecs')));
  await assertFails(getDoc(rec(asAdminUnverified())));
  await assertFails(getDocs(collection(asAdminUnverified(), 'gameRecs')));
});
test('gr-8: nobody can update or delete, the admin included; no overwrite', async () => {
  await seed();
  for (const db of [asAlice(), asAdmin()]) {
    await assertFails(updateDoc(rec(db), { kb: 1 }));
    await assertFails(setDoc(rec(db), good({ kb: 1 })));
    await assertFails(deleteDoc(rec(db)));
  }
});
test('gr-9: z must be a string of 1 to 900000 characters', async () => {
  const db = asAlice();
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1aaaaa'), good({ z: 'A'.repeat(900000) })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1bbbbb'), good({ z: 'A'.repeat(900001) })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ccccc'), good({ z: '' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ddddd'), good({ z: 12345 })));
});
test('gr-10: exactly the eight keys, the right types, sane numbers, a recent time', async () => {
  const db = asAlice();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1eeeee'), good({ extra: 1 })));
  const { kb, ...noKb } = good();
  await assertFails(setDoc(rec(db, 'gmjx3k9a1fffff'), noKb));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ggggg'), good({ t: 'now' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1hhhhh'), good({ t: Date.now() + 3600000 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1iiiii'), good({ v: '1234567890123' })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1jjjjj'), good({ snaps: -1 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1kkkkk'), good({ snaps: 1001 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1lllll'), good({ flags: 1001 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1mmmmm'), good({ flags: 1.5 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1nnnnn'), good({ kb: 0 })));
  await assertFails(setDoc(rec(db, 'gmjx3k9a1ooooo'), good({ kb: 20001 })));
  await assertSucceeds(setDoc(rec(db, 'gmjx3k9a1ppppp'), good({ snaps: 0, flags: 0, kb: 1 })));
});
test('gr-11: the id must look like g + 10 to 20 lowercase letters or digits', async () => {
  const db = asAlice();
  await assertFails(setDoc(rec(db, 'book'), good()));
  await assertFails(setDoc(rec(db, 'Gmjx3k9a1abcde'), good()));
  await assertFails(setDoc(rec(db, 'gshort'), good()));
  await assertFails(setDoc(rec(db, 'g' + 'a'.repeat(21)), good()));
  await assertFails(setDoc(rec(db, 'rmjx3k9a1abcde'), good()));
  await assertSucceeds(setDoc(rec(db, 'g' + 'a'.repeat(20)), good()));
});
test('gr-12: adminReports still works as before (create by a player, no read by a player)', async () => {
  const db = asAlice(), r = doc(db, 'adminReports', 'rmjx3k9a1abcde');
  await assertSucceeds(setDoc(r, { txt: 'x', t: Date.now(), v: '3.36', by: 'ab12cd34', from: ALICE }));
  await assertFails(getDoc(r));
});

// v3.48: config/{id} = the admin's PLAY DATA switch
const cfg = (db, id = 'recs') => doc(db, 'config', id);
test('cf-1: anyone can read config/recs; only the admin writes it, with on (bool) and every (1 to 20) only', async () => {
  await env.withSecurityRulesDisabled(async c => { await setDoc(cfg(c.firestore()), { on: false, every: 3 }); });
  await assertSucceeds(getDoc(cfg(asNone())));
  await assertSucceeds(getDoc(cfg(asAnon())));
  await assertSucceeds(getDoc(cfg(asAlice())));
  await assertFails(getDocs(collection(asAlice(), 'config')));
  await assertFails(setDoc(cfg(asAlice()), { on: true, every: 1 }));
  await assertFails(setDoc(cfg(asAdminUnverified()), { on: true, every: 1 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: true, every: 1 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: false, every: 20 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 0 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 21 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: 'yes', every: 3 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 2.5 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, extra: 1 }));
  await assertFails(deleteDoc(cfg(asAdmin())));
});
test('cf-2: v3.50 rep (1 report every N games): optional, an int 1 to 20, admin only', async () => {
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 1 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 20 }));
  await assertSucceeds(setDoc(cfg(asAdmin()), { on: false, every: 3 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 0 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 21 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: '2' }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 1.5 }));
  await assertFails(setDoc(cfg(asAlice()), { on: true, every: 3, rep: 2 }));
  await assertFails(setDoc(cfg(asAdmin()), { on: true, every: 3, rep: 2, x: 1 }));
});

// ---------- v3.58 rtclink: link recovery (gen / agen / want) ----------
const UID_H = 'uidHostHHHHHHHHHHHHH4', UID_G = 'uidGuestGGGGGGGGGGGG5';
const asH = () => env.authenticatedContext(UID_H, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const asG = () => env.authenticatedContext(UID_G, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const rl = (db, c = '12345') => doc(db, 'rtclink', c);
const off0 = () => ({ schema: 1, created: Date.now(), host: UID_H, offer: '{"type":"offer","sdp":"x"}', guest: null, answer: null });
test('rl-1: the v2.12 lobby offer and answer still work', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asG()), { guest: UID_G, answer: '{"type":"answer"}' }));
  await assertFails(updateDoc(rl(asG()), { guest: UID_G, answer: '{"type":"answer2"}' }));
});
test('rl-2: the host makes a new offer with a higher gen; the guest answers it with the same agen', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asG()), { guest: UID_G, answer: 'a' }));
  await assertSucceeds(updateDoc(rl(asH()), { offer: 'o2', answer: null, guest: null, gen: 1, created: Date.now() }));
  await assertFails(updateDoc(rl(asG()), { guest: UID_G, answer: 'b', agen: 0 }));
  await assertSucceeds(updateDoc(rl(asG()), { guest: UID_G, answer: 'b', agen: 1 }));
  await assertSucceeds(updateDoc(rl(asH()), { offer: 'o3', answer: null, guest: null, gen: 2, created: Date.now() }));
});
test('rl-3: a new offer must raise gen and clear the answer; only the host may make it', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asH()), { offer: 'o2', answer: null, guest: null, gen: 1, created: Date.now() }));
  await assertFails(updateDoc(rl(asH()), { offer: 'o3', answer: null, guest: null, gen: 1, created: Date.now() }));
  await assertFails(updateDoc(rl(asH()), { offer: 'o3', answer: 'x', guest: null, gen: 2, created: Date.now() }));
  await assertFails(updateDoc(rl(asH()), { offer: 'o3', answer: null, guest: null, gen: 2, created: Date.now(), host: UID_G }));
  await assertFails(updateDoc(rl(asG()), { offer: 'o3', answer: null, guest: null, gen: 2, created: Date.now() }));
});
test('rl-4: the guest may ask for a new offer (want); the host may not write want; nothing else rides along', async () => {
  await assertSucceeds(setDoc(rl(asH()), off0()));
  await assertSucceeds(updateDoc(rl(asG()), { want: Date.now() }));
  await assertFails(updateDoc(rl(asG()), { want: 'soon' }));
  await assertFails(updateDoc(rl(asG()), { want: Date.now(), answer: 'x' }));
  await assertFails(updateDoc(rl(asH()), { want: Date.now() }));
  await assertFails(updateDoc(rl(asNone()), { want: Date.now() }));
});
