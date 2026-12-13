// node --test tools/backup-firestore.test.mjs  (no database: a small fake Firestore)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { walk, plain, stamp } from './backup-firestore.mjs';
class Timestamp { constructor(ms){ this.ms = ms; this.seconds = ms / 1000; } toDate(){ return new Date(this.ms); } }
class DocumentReference { constructor(p){ this.path = p; } }
class GeoPoint { constructor(a, b){ this.latitude = a; this.longitude = b; } }
const F = { Timestamp, DocumentReference, GeoPoint, FieldPath: { documentId: () => '__id__' } };
// tree: { colName: { docId: { data, sub: { colName: {...} } } } }
function fakeDb(tree){
  const colRef = (p, docs) => ({ path: p,
    orderBy(){ return this; }, limit(n){ this._n = n; return this; },
    startAfter(d){ const ids = Object.keys(docs).sort(); this._from = ids.indexOf(d.id) + 1; return this; },
    async get(){ const ids = Object.keys(docs).sort().filter(id => docs[id].data); const from = this._from || 0; this._from = 0;
      const page = ids.slice(from, from + (this._n || 500));
      return { size: page.length, docs: page.map(id => ({ id, data: () => docs[id].data, ref: { listCollections: async () => Object.entries(docs[id].sub || {}).map(([c, d]) => colRef(p + '/' + id + '/' + c, d)) } })) }; },
    async listDocuments(){ return Object.keys(docs).map(id => ({ id, listCollections: async () => Object.entries(docs[id].sub || {}).map(([c, d]) => colRef(p + '/' + id + '/' + c, d)) })); } });
  return { listCollections: async () => Object.entries(tree).map(([c, d]) => colRef(c, d)) };
}
test('walk: every collection and subcollection, parents without fields, and the values made plain', async () => {
  const big = {}; for (let i = 0; i < 1203; i++) big['d' + String(i).padStart(5, '0')] = { data: { i } };
  const db = fakeDb({
    leagues: { A: { data: { owner: 'u', t: new Timestamp(0) } } },
    lgs: { L1: { data: { nm: 'X' }, sub: { weeks: { '1-1': { data: { g: [1] } } }, slots: { '0': { data: { uid: 'u' } } } } } },
    users: { U1: { sub: { playbook: { book: { data: { plays: [], r: new DocumentReference('a/b'), g: new GeoPoint(1, 2) } } } } } },
    gameStats: big });
  const r = await walk(db, F);
  assert.equal(r.docs, 1 + 1 + 2 + 1 + 1203);
  assert.deepEqual(Object.keys(r.collections).sort(), ['gameStats', 'leagues', 'lgs', 'lgs/L1/slots', 'lgs/L1/weeks', 'users', 'users/U1/playbook']);
  assert.equal(r.collections.gameStats.length, 1203);
  assert.deepEqual(r.collections.leagues[0].data.t, { __ts: '1970-01-01T00:00:00.000Z' });
  assert.deepEqual(r.collections['users/U1/playbook'][0].data.r, { __ref: 'a/b' });
  assert.deepEqual(r.collections['users/U1/playbook'][0].data.g, { __geo: [1, 2] });
  assert.equal(r.collections.users.length, 0);
});
test('plain and stamp', () => {
  assert.deepEqual(plain({ a: [new Date(0), { b: 1 }] }, F), { a: [{ __ts: '1970-01-01T00:00:00.000Z' }, { b: 1 }] });
  assert.match(stamp(new Date(2026, 11, 12, 9, 5)), /^2026-12-12-0905$/);
});
