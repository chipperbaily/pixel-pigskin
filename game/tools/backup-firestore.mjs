#!/usr/bin/env node
// Pixel Pigskin DATABASE BACKUP (owner's tool, v4.10, bulletin #45). Reads EVERY collection of the Firestore database, every subcollection included
// (lgs/{lg}/weeks, users/{uid}/playbook, ...), and writes ONE dated JSON file:  D:\PigskinBackups\firestore-YYYY-MM-DD-HHMM.json
//
//   node tools/backup-firestore.mjs path\to\service-account.json [--out D:\PigskinBackups]
//   (or put the key path in the environment variable PP_SERVICE_ACCOUNT or GOOGLE_APPLICATION_CREDENTIALS)
//
// The file holds players' e-mails, league names and play data: keep it private. The script refuses an output folder inside the repo folder.
// The key is a SECRET: keep it outside the repo folder, never upload it, never paste it into a chat. This script refuses a key that sits inside the repo folder.
// It only READS: nothing in the database is changed. With the Firestore emulator (FIRESTORE_EMULATOR_HOST set) no key is needed.
// Needs firebase-admin (already in D:\Pigskin\node_modules).
//
// File shape: { kind: 'pixel-pigskin-firestore-backup', v: 1, project, at (ISO time), docs: n, collections: { 'leagues': [ {id, data}, ... ], 'lgs/ID/weeks': [...], ... } }
// A Timestamp becomes {"__ts": "ISO time"}, a document reference {"__ref": "path"}, bytes {"__bytes": base64}, a GeoPoint {"__geo": [lat, lng]}.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function plain(v, F) {
  if (v == null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(x => plain(x, F));
  if (F && v instanceof F.Timestamp) return { __ts: v.toDate().toISOString() };
  if (F && v instanceof F.DocumentReference) return { __ref: v.path };
  if (F && v instanceof F.GeoPoint) return { __geo: [v.latitude, v.longitude] };
  if (v instanceof Date) return { __ts: v.toISOString() };
  if (typeof Buffer !== 'undefined' && Buffer.isBuffer(v)) return { __bytes: v.toString('base64') };
  if (typeof v.toDate === 'function' && typeof v.seconds === 'number') return { __ts: v.toDate().toISOString() };
  const o = {};
  for (const k of Object.keys(v)) o[k] = plain(v[k], F);
  return o;
}
export const stamp = (d = new Date()) => {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
};
// walk: every top-level collection, then each document's subcollections, depth first. Pages of 500 by document id.
export async function walk(db, F, onDoc) {
  const out = {};
  let n = 0;
  async function col(ref) {
    const rows = out[ref.path] = [];
    let last = null;
    for (;;) {
      let q = ref.orderBy(F.FieldPath.documentId()).limit(500);
      if (last) q = q.startAfter(last);
      const s = await q.get();
      for (const d of s.docs) {
        rows.push({ id: d.id, data: plain(d.data(), F) });
        n++; if (onDoc) onDoc(n);
        for (const sub of await d.ref.listCollections()) await col(sub);
      }
      if (s.size < 500) break;
      last = s.docs[s.docs.length - 1];
    }
    // documents that exist only as parents of subcollections (no fields) are reached through listDocuments
    if (typeof ref.listDocuments === 'function') {
      const seen = new Set(rows.map(r => r.id));
      for (const dr of await ref.listDocuments()) {
        if (seen.has(dr.id)) continue;
        const subs = await dr.listCollections();
        for (const sub of subs) await col(sub);
      }
    }
  }
  for (const c of await db.listCollections()) await col(c);
  return { collections: out, docs: n };
}
const inside = (p, dir) => p === dir || p.startsWith(dir + path.sep);

async function main() {
  const args = process.argv.slice(2);
  let outDir = process.platform === 'win32' ? 'D:\\PigskinBackups' : path.join(process.env.HOME || '.', 'PigskinBackups'), keyPath = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') outDir = args[++i];
    else if (args[i] === '--help' || args[i] === '-h') { console.log('usage: node tools/backup-firestore.mjs <service-account.json> [--out D:\\PigskinBackups]\n(or set PP_SERVICE_ACCOUNT / GOOGLE_APPLICATION_CREDENTIALS; no key is needed with FIRESTORE_EMULATOR_HOST)'); return; }
    else if (!keyPath) keyPath = args[i];
  }
  keyPath = keyPath || process.env.PP_SERVICE_ACCOUNT || process.env.GOOGLE_APPLICATION_CREDENTIALS || null;
  const emu = !!process.env.FIRESTORE_EMULATOR_HOST;
  const repo = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
  if (!keyPath && !emu) { console.error('No service account key given. Pass its path, or set PP_SERVICE_ACCOUNT. See the comments at the top of this file.'); process.exit(2); }
  let cred = null;
  if (keyPath && !emu) {
    let real;
    try { real = fs.realpathSync(keyPath); } catch { console.error('Cannot read the key file.'); process.exit(2); }
    if (inside(real, repo)) { console.error('Refusing to use a key that sits inside the repo folder. Move the key file outside the repo folder (for example to your Documents folder) and try again.'); process.exit(2); }
    try { cred = JSON.parse(fs.readFileSync(real, 'utf8')); } catch { console.error('The key file is not valid JSON.'); process.exit(2); }
    if (!cred || cred.type !== 'service_account' || !cred.private_key || !cred.project_id) { console.error('That file does not look like a service account key.'); process.exit(2); }
  }
  const outAbs = path.resolve(outDir);
  try { fs.mkdirSync(outAbs, { recursive: true }); } catch { console.error('Cannot make the folder ' + outAbs); process.exit(2); }
  if (inside(fs.realpathSync(outAbs), repo)) { console.error('Refusing to write the backup inside the repo folder (it holds players\' e-mails). Use a folder outside it, for example D:\\PigskinBackups.'); process.exit(2); }
  let app, F;
  try { app = await import('firebase-admin/app'); F = await import('firebase-admin/firestore'); }
  catch { console.error('firebase-admin is not installed. Run:  npm install firebase-admin'); process.exit(2); }
  const project = emu ? (process.env.GCLOUD_PROJECT || 'demo-pixel-pigskin') : cred.project_id;
  app.initializeApp(emu ? { projectId: project } : { credential: app.cert(cred) });
  const db = F.getFirestore();
  console.log('Backing up project ' + project + ' ...');
  let res;
  try { res = await walk(db, F, n => { if (n % 500 === 0) console.log('  ' + n + ' documents...'); }); }
  catch (e) { console.error('The backup failed: ' + (e && e.code ? e.code + ' ' : '') + 'check the key, the project and your connection.'); process.exit(1); }
  const file = path.join(outAbs, 'firestore-' + stamp() + '.json');
  const body = { kind: 'pixel-pigskin-firestore-backup', v: 1, project, at: new Date().toISOString(), docs: res.docs, collections: res.collections };
  fs.writeFileSync(file, JSON.stringify(body));
  const cols = Object.keys(res.collections);
  console.log('Done: ' + res.docs + ' documents in ' + cols.length + ' collections.');
  for (const c of cols.filter(c => !c.includes('/'))) console.log('  ' + c + ': ' + res.collections[c].length);
  console.log('Saved: ' + file + '  (' + Math.round(fs.statSync(file).size / 1024) + ' KB). Keep it private.');
}
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
