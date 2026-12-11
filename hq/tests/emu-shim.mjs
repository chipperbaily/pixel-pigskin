// SANDBOX ONLY. A stand-in for @firebase/rules-unit-testing and firebase/firestore, built on the in-memory fake (fake-firestore.mjs, a JavaScript copy
// of the candidate rules). Every written value is ALSO run through the REAL firebase SDK's own data validation (writeBatch().set/update, no network),
// so the "custom Object object" realm error is reproduced here exactly as the emulator test would meet it. Used with HQ_EMU_SHIM=<this file>.
// It is NOT the rules engine: only the emulator run counts for the rules.
import { createStore, makeSdk } from './fake-firestore.mjs';
import { initializeApp } from 'firebase/app';
import * as RX from 'firebase/firestore';

const vapp = initializeApp({ projectId: 'demo-validate' }, 'validate'), vdb = RX.getFirestore(vapp);
const vset = (path, data) => { RX.writeBatch(vdb).set(RX.doc(vdb, path), data); };
const vupd = (path, data) => { RX.writeBatch(vdb).update(RX.doc(vdb, path), data); };
const store = createStore(); store.rules = process.env.HQ_SHIM_RULES === 'old' ? undefined : (process.env.HQ_SHIM_RULES || 'hq09');   // the fake carries a JavaScript copy of the hq09 rules (= hq07 + the 0.13 fields)
const clone = (x) => JSON.parse(JSON.stringify(x));

function ctxFor(auth, admin) {
  const sdk = makeSdk(store); sdk.authState.current = auth; const db = { sdk, admin: !!admin };
  return { firestore: () => db };
}
export async function initializeTestEnvironment() {
  return {
    authenticatedContext(uid, tok) {
      const anon = tok && tok.firebase && tok.firebase.sign_in_provider === 'anonymous';
      return ctxFor({ uid, email: anon ? null : (tok.email || null), displayName: null, isAnonymous: !!anon, providerData: [], emailVerified: !anon && tok.email_verified !== false });
    },
    unauthenticatedContext() { return ctxFor(null); },
    async withSecurityRulesDisabled(fn) { await fn(ctxFor(null, true)); },   // like the real library: returns nothing
    async clearFirestore() { store.docs.clear(); },
    async cleanup() { await RX.terminate(vdb).catch(() => {}); },
  };
}
const admin = (r) => r.db.admin;
const aset = (p, d) => { store.docs.set(p, { data: clone(d), ver: ++store.ver }); };
export const X = {
  doc: (db, path) => ({ path, id: path.split('/').pop(), db }),
  collection: (db, path) => ({ path, collection: true, db }),
  getDoc: (r) => admin(r) ? Promise.resolve({ id: r.id, exists: () => store.docs.has(r.path), data: () => store.docs.has(r.path) ? clone(store.docs.get(r.path).data) : undefined }) : r.db.sdk.X.getDoc(r),
  query: (c, ...cs) => ({ ...c, ...c.db.sdk.X.query(c, ...cs) }),
  where: (f, o, v) => ({ __where: true, w: { field: f, op: o, value: v } }),
  getDocs: (c) => c.db.admin ? Promise.resolve({ docs: [...store.docs].filter(([p]) => p.startsWith(c.path + '/') && p.split('/').length === c.path.split('/').length + 1).map(([p, d]) => ({ id: p.split('/').pop(), data: () => clone(d.data) })) }) : c.db.sdk.X.getDocs(c),
  async setDoc(r, d) { vset(r.path, d); if (admin(r)) return aset(r.path, d); return r.db.sdk.X.setDoc(r, d); },
  async updateDoc(r, d) { vupd(r.path, d); return r.db.sdk.X.updateDoc(r, d); },
  async deleteDoc(r) { return r.db.sdk.X.deleteDoc(r); },
  writeBatch(db) {
    const inner = db.sdk.X.writeBatch(), ops = [];
    const w = {
      set(r, d) { vset(r.path, d); ops.push(['set', r, d]); inner.set(r, d); return w; },
      update(r, d) { vupd(r.path, d); ops.push(['update', r, d]); inner.update(r, d); return w; },
      delete(r) { inner.delete(r); return w; },
      async commit() { if (db.admin) { ops.forEach(([k, r, d]) => aset(r.path, d)); return; } return inner.commit(); },
    };
    return w;
  },
  runTransaction(db, fn) {
    return db.sdk.X.runTransaction(db, (tx) => fn({
      get: (r) => tx.get(r),
      set(r, d) { vset(r.path, d); tx.set(r, d); return this; },
      update(r, d) { vupd(r.path, d); tx.update(r, d); return this; },
      delete(r) { tx.delete(r); return this; },
    }));
  },
  onSnapshot: (r, cb, err) => r.db.sdk.X.onSnapshot(r, cb, err),
};
