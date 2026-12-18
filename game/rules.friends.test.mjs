// Rules test for the FRIENDS candidate (v5.16, bulletin #248 RANKED v2): profiles, friendCodes, friendReqs, friends, invites. Everything else = today's firestore.rules.
// Run: run-emulator-friends.cmd  (starts the Firestore emulator and runs this file against firestore.rules.friends-candidate)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, getDocs, query, where, writeBatch, Timestamp } from 'firebase/firestore';
const [HOST, PORT] = (process.env.FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':');
const RULES_FILE = process.env.RULES_FILE || 'firestore.rules.friends-candidate';
const RULES_TEXT = fs.readFileSync(new URL('./' + RULES_FILE, import.meta.url), 'utf8');
let env;
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-pixel-pigskin', firestore: { rules: RULES_TEXT, host: HOST, port: +PORT } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });
const A = 'uidAliceAAAAAAAAAAAA1', B = 'uidBobBBBBBBBBBBBBBB2', C = 'uidCarlCCCCCCCCCCCCC3';
const gtok = (email) => ({ email, email_verified: true, firebase: { sign_in_provider: 'google.com' } });
const as = (u) => env.authenticatedContext(u, gtok(u + '@example.com')).firestore();
const anon = (u) => env.authenticatedContext(u, { firebase: { sign_in_provider: 'anonymous' } }).firestore();
const now = () => Date.now();
const prof = (o) => Object.assign({ nick: 'ALICE', r: 0, g: 0, code: 'ABC234', t: now() }, o);
const exp = (min) => Timestamp.fromMillis(Date.now() + min * 60000);
async function friends(x, y) { // x asks, y accepts
  await setDoc(doc(as(x), 'friendReqs/' + x + '_' + y), { from: x, to: y, n: 'XNAME', tn: 'YNAME', t: now() });
  const db = as(y), b = writeBatch(db);   // v5.21: one Firestore instance for the batch and its documents (each as() is a new instance)
  b.set(doc(db, 'friends/' + y + '/list/' + x), { t: now() });
  b.set(doc(db, 'friends/' + x + '/list/' + y), { t: now() });
  b.delete(doc(db, 'friendReqs/' + x + '_' + y));
  await b.commit();
}
test('fd-1: a profile: create my own, read my own; not anonymous, not someone else', async () => {
  await assertFails(setDoc(doc(anon(A), 'profiles/' + A), prof()));
  await assertFails(setDoc(doc(as(B), 'profiles/' + A), prof()));
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof()));
  await assertSucceeds(getDoc(doc(as(A), 'profiles/' + A)));
  await assertFails(getDocs(collection(as(A), 'profiles')));
});
test('fd-2: profile shape: nickname 3-12 capitals, digits, spaces; r 0 only with g 0; code shape', async () => {
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ nick: 'al' })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ nick: 'ABCDEFGHIJKLM' })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ code: 'ABC10O' })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ g: 3, r: 0 })));
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ g: 1, r: 400 })));   // placement lands 100..300
  await assertFails(setDoc(doc(as(A), 'profiles/' + A), prof({ email: 'x' })));
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ g: 12, r: 640, nick: 'BIG AL 7' })));   // a phone's rating (more games) on first sign-in
});
test('fd-3: one ranked game a write: g + 1, r moves at most 40, never below 100; placement 100..300', async () => {
  await setDoc(doc(as(A), 'profiles/' + A), prof());
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 1, r: 400, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { g: 1, r: 260, t: now() }));
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 2, r: 320, t: now() }));   // +60
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 3, r: 270, t: now() }));   // g + 2
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { g: 1, r: 270, t: now() }));   // g + 0 and r changed
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { g: 2, r: 300, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { g: 3, r: 262, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { nick: 'NEW NAME', t: now() }));
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { g: 4, r: 270, t: now() }));
  await setDoc(doc(as(C), 'profiles/' + C), prof({ g: 5, r: 110 }));
  await assertFails(updateDoc(doc(as(C), 'profiles/' + C), { g: 6, r: 90, t: now() }));
});
test('fd-4: friend code: any Google player may get, nobody lists, only the owner writes', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'friendCodes/ABC234'), { u: A, n: 'ALICE' }));
  await assertFails(setDoc(doc(as(B), 'friendCodes/ABC234'), { u: B, n: 'BOB' }));
  await assertFails(setDoc(doc(as(B), 'friendCodes/XYZ999'), { u: A, n: 'BOB' }));
  await assertFails(setDoc(doc(as(B), 'friendCodes/ab1234'), { u: B, n: 'BOB' }));
  await assertSucceeds(getDoc(doc(as(B), 'friendCodes/ABC234')));
  await assertFails(getDoc(doc(anon(C), 'friendCodes/ABC234')));
  await assertFails(getDocs(collection(as(B), 'friendCodes')));
  await assertSucceeds(updateDoc(doc(as(A), 'friendCodes/ABC234'), { n: 'AL' + 'ICE 2' }));
  await assertFails(deleteDoc(doc(as(B), 'friendCodes/ABC234')));
  await assertSucceeds(deleteDoc(doc(as(A), 'friendCodes/ABC234')));
});
test('fd-5: a request, then accept writes both sides; strangers read nothing', async () => {
  await setDoc(doc(as(A), 'profiles/' + A), prof({ g: 4, r: 350 }));
  await setDoc(doc(as(B), 'profiles/' + B), prof({ nick: 'BOB', code: 'BCD345', g: 2, r: 210 }));
  await assertFails(getDoc(doc(as(B), 'profiles/' + A)));
  await assertFails(setDoc(doc(as(A), 'friendReqs/' + B + '_' + A), { from: B, to: A, n: 'BOB', tn: 'ALICE', t: now() }));   // not as someone else
  await assertFails(setDoc(doc(as(A), 'friendReqs/' + A + '_' + A), { from: A, to: A, n: 'ALICE', tn: 'ALICE', t: now() }));
  await assertSucceeds(setDoc(doc(as(A), 'friendReqs/' + A + '_' + B), { from: A, to: B, n: 'ALICE', tn: 'BOB', t: now() }));
  await assertSucceeds(getDocs(query(collection(as(B), 'friendReqs'), where('to', '==', B))));
  await assertFails(getDocs(query(collection(as(C), 'friendReqs'), where('to', '==', B))));
  await assertFails(getDocs(collection(as(B), 'friendReqs')));
  await assertFails(setDoc(doc(as(C), 'friends/' + C + '/list/' + A), { t: now() }));   // no request: no friendship
  await assertFails(setDoc(doc(as(A), 'friends/' + A + '/list/' + B), { t: now() }));   // the asker can't accept his own request
  const dbB = as(B), b = writeBatch(dbB);
  b.set(doc(dbB, 'friends/' + B + '/list/' + A), { t: now() });
  b.set(doc(dbB, 'friends/' + A + '/list/' + B), { t: now() });
  b.delete(doc(dbB, 'friendReqs/' + A + '_' + B));
  await assertSucceeds(b.commit());
  await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  await assertSucceeds(getDoc(doc(as(A), 'profiles/' + B)));
  await assertSucceeds(getDocs(collection(as(A), 'friends/' + A + '/list')));
  await assertFails(getDocs(collection(as(B), 'friends/' + A + '/list')));
  await assertFails(getDoc(doc(as(C), 'profiles/' + A)));
});
test('fd-6: decline deletes the request; remove deletes both sides and ends the reading', async () => {
  await setDoc(doc(as(C), 'friendReqs/' + C + '_' + B), { from: C, to: B, n: 'CARL', tn: 'BOB', t: now() });
  await assertFails(deleteDoc(doc(as(A), 'friendReqs/' + C + '_' + B)));
  await assertSucceeds(deleteDoc(doc(as(B), 'friendReqs/' + C + '_' + B)));
  await setDoc(doc(as(A), 'profiles/' + A), prof());
  await friends(A, B);
  await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  await assertSucceeds(deleteDoc(doc(as(B), 'friends/' + B + '/list/' + A)));
  await assertSucceeds(deleteDoc(doc(as(B), 'friends/' + A + '/list/' + B)));
  await assertFails(getDoc(doc(as(B), 'profiles/' + A)));
  await assertFails(deleteDoc(doc(as(C), 'friends/' + A + '/list/' + B)));
});
test('fd-7: invites only between friends, at most 15 minutes, read by the two of them', async () => {
  const inv = (o) => Object.assign({ from: A, to: B, n: 'ALICE', room: '12345', expires: exp(10), t: now() }, o);
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv()));   // not friends yet
  await friends(A, B);
  await assertSucceeds(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv()));
  await assertSucceeds(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv({ room: '54321' })));
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv({ expires: exp(30) })));
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + B), inv({ room: '1234' })));
  await assertFails(setDoc(doc(as(A), 'invites/' + A + '_' + C), inv({ to: C })));
  await assertFails(setDoc(doc(as(C), 'invites/' + C + '_' + B), inv({ from: C, n: 'CARL' })));
  await assertSucceeds(getDocs(query(collection(as(B), 'invites'), where('to', '==', B))));
  await assertFails(getDocs(query(collection(as(C), 'invites'), where('to', '==', B))));
  await assertFails(deleteDoc(doc(as(C), 'invites/' + A + '_' + B)));
  await assertSucceeds(deleteDoc(doc(as(B), 'invites/' + A + '_' + B)));
});
test('fd-8: delete my account clears my side: profile, code, friendships, requests, invites', async () => {
  await setDoc(doc(as(A), 'profiles/' + A), prof());
  await setDoc(doc(as(A), 'friendCodes/ABC234'), { u: A, n: 'ALICE' });
  await friends(A, B);
  await setDoc(doc(as(A), 'invites/' + A + '_' + B), { from: A, to: B, n: 'ALICE', room: '12345', expires: exp(10), t: now() });
  await setDoc(doc(as(C), 'friendReqs/' + C + '_' + A), { from: C, to: A, n: 'CARL', tn: 'ALICE', t: now() });
  await assertSucceeds(deleteDoc(doc(as(A), 'invites/' + A + '_' + B)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friendReqs/' + C + '_' + A)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friends/' + B + '/list/' + A)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friends/' + A + '/list/' + B)));
  await assertSucceeds(deleteDoc(doc(as(A), 'friendCodes/ABC234')));
  await assertSucceeds(deleteDoc(doc(as(A), 'profiles/' + A)));
});
test('fd-9: the old collections are unchanged (a room, a stats document)', async () => {
  await assertFails(setDoc(doc(as(A), 'nothing/x'), { a: 1 }));
  await assertFails(getDocs(collection(as(A), 'gameStats')));
});
test('fd-10 (v5.17): a 6-digit friend code is valid; a profile may move from its letter code to a digit code', async () => {
  await assertSucceeds(setDoc(doc(as(A), 'friendCodes/482913'), { u: A, n: 'ALICE' }));
  await assertFails(setDoc(doc(as(A), 'friendCodes/082913'), { u: A, n: 'ALICE' }));
  await assertFails(setDoc(doc(as(A), 'friendCodes/12345'), { u: A, n: 'ALICE' }));
  await setDoc(doc(as(A), 'profiles/' + A), prof({ g: 3, r: 250 }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { code: '482913', t: now() }));
  await assertSucceeds(setDoc(doc(as(B), 'profiles/' + B), prof({ nick: 'BOB', code: '777123' })));
});
test('fd-11 (v5.18): the invited friend may mark an invite no:true, and nothing else; others may not', async () => {
  await friends(A, B);
  await setDoc(doc(as(A), 'invites/' + A + '_' + B), { from: A, to: B, n: 'ALICE', room: '12345', expires: exp(10), t: now() });
  await assertFails(updateDoc(doc(as(C), 'invites/' + A + '_' + B), { no: true }));
  await assertFails(updateDoc(doc(as(B), 'invites/' + A + '_' + B), { room: '54321' }));
  await assertFails(updateDoc(doc(as(B), 'invites/' + A + '_' + B), { no: false }));
  await assertSucceeds(updateDoc(doc(as(B), 'invites/' + A + '_' + B), { no: true }));
  const g = await assertSucceeds(getDoc(doc(as(A), 'invites/' + A + '_' + B)));
  if (g.data().no !== true) throw new Error('no not read back');
});
test('fd-12 (v5.21): MY RANKED TEAM on the profile: allowed keys and values only; a friend can read it', async () => {
  const tm = { n: "MICAH'S MAULERS", c: '#7a1522', d: '#ffc324', u: 0, lg: 1, st: true, gt: false, fm: false, fl: 0, mid: 3, ez: 0, bd: 0 };
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { tm, pk: 0, t: now() }));
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { x: 1 }), t: now() }));          // an unknown key
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { n: 'http://bad.link' }), t: now() }));   // not a team name
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { c: 'red' }), t: now() }));     // not a colour
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm: Object.assign({}, tm, { lg: 99 }), t: now() }));       // no such logo
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { pk: 99999, t: now() }));                                     // a peak out of range
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { tm, r: 900, t: now() }));                                    // the rating still moves only by the game rule
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  if (!got.data().tm || got.data().tm.n !== "MICAH'S MAULERS") throw new Error('the friend reads the team');
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { tm, t: now() }));                                           // only the owner writes it
});

test('fd-13 (v5.23): the ranked career (cr) on the profile: allowed keys and values only; a friend can read it', async () => {
  const cr = { w: 14, l: 8, ws: 3, bs: 6, bm: 24, ru: 3, rut: Date.now() - 3600000, pkt: Date.now() - 600000 };
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { cr, t: now() }));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { cr: { w: 0, l: 2, ws: -2, bs: 0, bm: 0 }, t: now() }));   // a losing streak, no rank-up yet
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { x: 1 }), t: now() }));          // an unknown key
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { ru: 12 }), t: now() }));        // no such rank
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { w: 'many' }), t: now() }));     // not a number
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: Object.assign({}, cr, { rut: Date.now() + 9e9 }), t: now() }));   // a time far in the future
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { cr: 'text', t: now() }));                                    // not a map
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  if (!got.data().cr || got.data().cr.l !== 2) throw new Error('the friend reads the career');
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { cr, t: now() }));                                           // only the owner writes it
});

test('fd-14 (v5.23): the daily challenge (dy) on the profile: allowed keys and values only; a friend can read it', async () => {
  const dy = { d: 20261218, s: 2, st: 4, bs: 6 };
  await assertSucceeds(setDoc(doc(as(A), 'profiles/' + A), prof({ code: '123456' })));
  await assertSucceeds(updateDoc(doc(as(A), 'profiles/' + A), { dy, t: now() }));
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: Object.assign({}, dy, { s: 4 }), t: now() }));          // at most 3 stars
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: Object.assign({}, dy, { x: 1 }), t: now() }));          // an unknown key
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: { s: 1 }, t: now() }));                                  // no day
  await assertFails(updateDoc(doc(as(A), 'profiles/' + A), { dy: Object.assign({}, dy, { d: 'today' }), t: now() }));    // not a day number
  await friends(B, A);
  const got = await assertSucceeds(getDoc(doc(as(B), 'profiles/' + A)));
  if (!got.data().dy || got.data().dy.s !== 2) throw new Error('the friend reads the daily result');
  await assertFails(updateDoc(doc(as(B), 'profiles/' + A), { dy, t: now() }));                                           // only the owner writes it
});
