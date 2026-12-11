#!/usr/bin/env node
// Pixel Pigskin stats export (owner's tool, v2.16 and v2.26 data). Reads every document of the Firestore collection `gameStats`,
// drops duplicates, writes pixel-pigskin-stats.csv and pixel-pigskin-games.jsonl and prints a plain summary.
// Two document shapes: s: 1 (v2.16: r = 31 numbers, x) and s: 2 (v2.26: d = ONE JSON string with the whole game: g, tm, op, od, qs, sit, lg, p, and anything added later).
//   - The CSV has the same columns as before. An s: 2 game fills them from d.g, so every game is in one table.
//   - pixel-pigskin-games.jsonl has ONE LINE PER GAME: {s, tester, time, v, f, then d (parsed, passed through untouched) for s: 2, or r and x for s: 1}.
//     No raw uid, no document id and no league key is written (the tester alias T1, T2 ... stands in for the uid). It holds PLAYER NAMES: keep it private, out of the repo (.gitignore).
//     A new stat in d needs no change to this script. tools/flatten-stats.py turns the JSONL into games.csv and players.csv and runs the consistency check.
//
//   node tools/export-stats.mjs path/to/service-account.json [--out pixel-pigskin-stats.csv] [--jsonl pixel-pigskin-games.jsonl]
//   (or put the key path in the environment variable PP_SERVICE_ACCOUNT or GOOGLE_APPLICATION_CREDENTIALS)
//
// Needs firebase-admin:  npm install firebase-admin   (run it in the folder that holds this tools folder, e.g. D:\pigskin)
// The key is a SECRET: keep it outside the repo folder, never upload it, never paste it into a chat. This script refuses a key that sits inside the repo folder.
// With the Firestore emulator (FIRESTORE_EMULATOR_HOST set) no key is needed.
//
// What it does with the data:
//  - duplicates: a document is dropped when an earlier one has an identical r (s: 1) or an identical d (s: 2). This covers "same l and identical" as well as an identical record under another
//    league key, which is what a league restored on a new device sends again. The earliest document by time is kept.
//  - an s: 2 document whose d does not parse as a JSON object is skipped and counted (d skipped).
//  - sorted by time (server time t), then by document id.
//  - testers are named T1, T2, ... in order of their first game; the raw uid never leaves this script (not in the CSV, not in the summary).
//  - win rate = wins / games, a tie counts as half a win.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// The 31 numbers of r, as in claude/pixel-pigskin-updates-v184.md (the game log record).
export const COLS = [
  'season', 'week', 'opp', 'home', 'pts_for', 'pts_against', 'overtime', 'level', 'speed_step', 'defense_on',
  'first_downs', 'turnovers', 'sacks', 'completions', 'attempts', 'pass_yds', 'pass_td', 'interceptions',
  'rush_att', 'rush_yds', 'rush_td', 'fg_made', 'fg_tried',
  'rusher_slot', 'rusher_att', 'rusher_yds', 'rusher_td', 'receiver_slot', 'catches', 'rec_yds', 'rec_td'];
// v2.92: r2 = up to 11 whole numbers about the passing game (hand-played offense only), kept inside d (d.r2) and, once the rules allow it, also as the top-level field r2.
// -1 means "not counted". The columns come AFTER the old ones and are blank when a document has no valid r2.
export const R2COLS = ['r2_v', 'air_yds', 'yac', 'deep_att', 'deep_comp', 'big20', 'big40', 'long', 'miss_tk', 'hold_ms', 'opp_rt'];
export const HEADER = [...COLS, 'credits_spent', 'version', 'format', 'tester', 'time_utc', ...R2COLS];
const R2I = Object.fromEntries(R2COLS.map((c, i) => [c, i]));
const r2Of = a => Array.isArray(a) && a.length >= 1 && a.length <= 16 && a.every(v => typeof v === 'number' && isFinite(v)) ? a : null; // a bad r2 only blanks its columns
const I = Object.fromEntries(COLS.map((c, i) => [c, i]));

const msOf = t => {
  if (t == null) return null;
  if (typeof t.toMillis === 'function') return t.toMillis();
  if (t instanceof Date) return t.getTime();
  if (typeof t === 'number' && isFinite(t)) return t;
  const s = t.seconds ?? t._seconds;
  if (typeof s === 'number') return s * 1000 + Math.floor((t.nanoseconds ?? t._nanoseconds ?? 0) / 1e6);
  return null;
};
const csvCell = v => {
  let s = String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = "'" + s; // a spreadsheet must never run a stored string as a formula
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

// docs: [{id, data}] -> {rows, stats}
const isNum = v => typeof v === 'number' && isFinite(v);
export function prepare(docs) {
  const stats = { read: docs.length, malformed: 0, dupSameLeague: 0, dupOtherLeague: 0, dSkipped: 0 };
  const ok = [];
  for (const d of docs) {
    const x = d.data || {}, t = msOf(x.t);
    const base = { id: d.id, t, u: x.u, l: typeof x.l === 'string' ? x.l : '', v: typeof x.v === 'string' ? x.v : '?', f: typeof x.f === 'string' ? x.f : '?' };
    if (x.s === 2 || typeof x.d === 'string') { // v2.26 shape
      if (typeof x.d !== 'string' || t == null || typeof x.u !== 'string') { stats.malformed++; continue; }
      let det = null; try { det = JSON.parse(x.d); } catch { det = null; }
      if (!det || typeof det !== 'object' || Array.isArray(det)) { stats.dSkipped++; continue; }
      const gx = det.g && typeof det.g === 'object' ? det.g : {}, r = COLS.map(c => gx[c]);
      ok.push({ ...base, s: 2, d: det, r2: r2Of(x.r2) || r2Of(det.r2), key: 'd:' + x.d, r: r.every(isNum) ? r : null, x: isNum(gx.credits_spent) ? Math.round(gx.credits_spent) : -1 });
      continue;
    }
    const r = x.r;
    if (!Array.isArray(r) || r.length !== 31 || !r.every(isNum) || t == null || typeof x.u !== 'string') { stats.malformed++; continue; }
    ok.push({ ...base, s: 1, r, r2: r2Of(x.r2), key: 'r:' + JSON.stringify(r), x: isNum(x.x) ? Math.round(x.x) : -1 });
  }
  ok.sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const seen = new Map(), rows = [];
  for (const g of ok) {
    const first = seen.get(g.key);
    if (first) { if (first.l === g.l) stats.dupSameLeague++; else stats.dupOtherLeague++; continue; }
    seen.set(g.key, g); rows.push(g);
  }
  const alias = new Map();
  for (const g of rows) { if (!alias.has(g.u)) alias.set(g.u, 'T' + (alias.size + 1)); g.tester = alias.get(g.u); }
  stats.kept = rows.length; stats.testers = alias.size; stats.s1 = rows.filter(g => g.s === 1).length; stats.s2 = rows.filter(g => g.s === 2).length;
  return { rows, stats };
}

export const toCsv = rows => [HEADER.join(',')].concat(rows.filter(g => g.r).map(g =>
  [...g.r, g.x, g.v, g.f, g.tester, new Date(g.t).toISOString(), ...R2COLS.map((_, i) => g.r2 && g.r2[i] !== undefined ? g.r2[i] : '')].map(csvCell).join(','))).join('\n') + '\n';

const bandOf = x => x < 0 ? 'unknown (-1)' : x < 20 ? 'under 20' : x < 60 ? '20 to 59' : '60 and up';
const BANDS = ['under 20', '20 to 59', '60 and up', 'unknown (-1)'];
const fmtName = f => f === 'n' ? 'NFL' : f === 'c' ? 'college' : f === 'k' ? 'classic' : f === 's' ? 'Standard' : f;
// one line per game, the document's own fields: the tester alias, never the uid, the document id or the league key
export const toJsonl = rows => rows.map(g => JSON.stringify(g.s === 2
  ? { s: 2, tester: g.tester, time: new Date(g.t).toISOString(), v: g.v, f: g.f, d: g.d }
  : { s: 1, tester: g.tester, time: new Date(g.t).toISOString(), v: g.v, f: g.f, r: g.r, x: g.x })).join('\n') + (rows.length ? '\n' : '');
const tpBand = v => v < 0 ? 'below 0' : v === 0 ? '0' : v <= 50 ? '1 to 50' : '51 or more';
// the extra printout for v2.26 data: shapes, games per tester, and the Standard-league numbers
function extra(rows, stats) {
  const out = [];
  out.push(`Shapes: ${stats.s1} old (s 1), ${stats.s2} new (s 2); d skipped (does not parse) ${stats.dSkipped}.`);
  const per = {}; for (const g of rows) per[g.tester] = (per[g.tester] || 0) + 1;
  out.push('Games per tester: ' + (Object.keys(per).map(k => `${k} ${per[k]}`).join(', ') || 'none') + '.');
  const st = rows.filter(g => g.s === 2 && g.d && g.d.lg && g.d.lg.type === 'standard');
  out.push(`Standard-league games: ${st.length}. For a Standard league credits_spent is NOT what sets the difficulty: team_power (against the league average) and relief do.`);
  if (st.length) {
    const rl = { on: 0, off: 0, none: 0 }; for (const g of st) { const v = g.d.lg.relief; rl[v === 1 ? 'on' : v === 0 ? 'off' : 'none']++; }
    out.push(`  by relief setting: on ${rl.on}, off ${rl.off}, none (no setting) ${rl.none}`);
    const bands = { 'below 0': 0, '0': 0, '1 to 50': 0, '51 or more': 0, 'unknown': 0 };
    for (const g of st) { const v = g.d.lg.team_power; bands[isNum(v) ? tpBand(v) : 'unknown']++; }
    out.push('  team_power: ' + ['below 0', '0', '1 to 50', '51 or more', 'unknown'].filter(k => bands[k] || k !== 'unknown').map(k => `${k} ${bands[k]}`).join(', ') + ' (credits-equivalent above the league average; 1 to 50 includes fractions)');
  }
  return out;
}
function agg(list) {
  const n = list.length, sum = c => list.reduce((a, g) => a + g.r[I[c]], 0);
  const w = list.reduce((a, g) => a + (g.r[I.pts_for] > g.r[I.pts_against] ? 1 : g.r[I.pts_for] === g.r[I.pts_against] ? .5 : 0), 0);
  return { n, pf: sum('pts_for') / n, pa: sum('pts_against') / n, py: sum('pass_yds') / n, ry: sum('rush_yds') / n, to: sum('turnovers') / n, win: 100 * w / n };
}
function table(title, groups) { // groups: [[label, list]]
  const head = ['group', 'games', 'pts for', 'pts against', 'pass yds', 'rush yds', 'turnovers', 'win %'];
  const body = groups.filter(([, l]) => l.length).map(([lab, l]) => { const a = agg(l); return [lab, String(a.n), a.pf.toFixed(1), a.pa.toFixed(1), a.py.toFixed(1), a.ry.toFixed(1), a.to.toFixed(2), a.win.toFixed(0)]; });
  const wd = head.map((h, i) => Math.max(h.length, ...body.map(r => r[i].length)));
  const line = r => r.map((c, i) => i === 0 ? c.padEnd(wd[i]) : c.padStart(wd[i])).join('  ');
  return [title, line(head), line(wd.map(w => '-'.repeat(w))), ...body.map(line)].join('\n');
}
// v2.92: passing depth per game version, from the games that have r2 and the 31 numbers. -1 (not counted) never enters an average.
// yards a catch = pass_yds / completions, air yards a catch and YAC a catch use the same completions; deep % = deep_comp / deep_att.
export function depthTable(allRows) {
  const rows = allRows.filter(g => g.r && g.r2 && g.r2.length > R2I.big40);
  if (!rows.length) return '';
  const vs = [...new Set(rows.map(g => g.v))].sort();
  const f = (a, b, d = 1) => b > 0 ? (a / b).toFixed(d) : '-';
  const head = ['version', 'games', 'yds/catch', 'air/catch', 'yac/catch', 'deep att/g', 'deep comp %', '20+ comp/g', '40+ comp/g'];
  const body = vs.concat(['ALL']).map(v => {
    const l = v === 'ALL' ? rows : rows.filter(g => g.v === v), n = l.length;
    const sum = fn => l.reduce((a, g) => a + fn(g), 0);
    const comp = sum(g => g.r[I.completions]), da = sum(g => g.r2[R2I.deep_att]), dc = sum(g => g.r2[R2I.deep_comp]);
    return [v === 'ALL' ? 'ALL' : 'v' + v, String(n), f(sum(g => g.r[I.pass_yds]), comp), f(sum(g => g.r2[R2I.air_yds]), comp), f(sum(g => g.r2[R2I.yac]), comp),
      f(da, n), da > 0 ? (100 * dc / da).toFixed(0) : '-', f(sum(g => g.r2[R2I.big20]), n, 2), f(sum(g => g.r2[R2I.big40]), n, 2)];
  });
  const wd = head.map((h, i) => Math.max(h.length, ...body.map(r => r[i].length)));
  const line = r => r.map((c, i) => i === 0 ? c.padEnd(wd[i]) : c.padStart(wd[i])).join('  ');
  return ['PASSING DEPTH BY GAME VERSION (games with r2; hand-played offense)', line(head), line(wd.map(w => '-'.repeat(w))), ...body.map(line)].join('\n');
}
// the plain-text summary: per game version, difficulty level and format; then the same split by credits spent
export function summary(allRows, stats) {
  const rows = allRows.filter(g => g.r), out = [];
  out.push(`Documents read ${stats.read}, kept ${stats.kept}, duplicates dropped ${stats.dupSameLeague + stats.dupOtherLeague} (${stats.dupSameLeague} same league key, ${stats.dupOtherLeague} identical record from another league key), unreadable ${stats.malformed}, testers ${stats.testers}.`);
  out.push(...extra(allRows, stats));
  if (!rows.length) { out.push('No games to summarize.'); return out.join('\n'); }
  out.push('Per game: points, yards and turnovers are averages per game. Win % counts a tie as half a win.', '');
  const keyOf = g => `v${g.v}  level ${g.r[I.level]}  ${fmtName(g.f)}`;
  const keys = [...new Set(rows.map(keyOf))].sort((a, b) => { const A = rows.find(g => keyOf(g) === a), B = rows.find(g => keyOf(g) === b); return (A.v < B.v ? -1 : A.v > B.v ? 1 : 0) || A.r[I.level] - B.r[I.level] || (A.f < B.f ? -1 : A.f > B.f ? 1 : 0); });
  out.push(table('BY GAME VERSION, LEVEL AND FORMAT', [...keys.map(k => [k, rows.filter(g => keyOf(g) === k)]), ['ALL GAMES', rows]]), '');
  { const dt = depthTable(allRows); if (dt) out.push(dt, ''); }
  for (const b of BANDS) {
    const inB = rows.filter(g => bandOf(g.x) === b);
    if (!inB.length) continue;
    out.push(table(`CREDITS SPENT ON UPGRADES: ${b.toUpperCase()}`, [...keys.map(k => [k, inB.filter(g => keyOf(g) === k)]), ['ALL IN THIS BAND', inB]]), '');
  }
  return out.join('\n').replace(/\n+$/, '');
}

// pages of 500 documents, ordered by document id; db is a Firestore (Admin SDK) and FieldPath its FieldPath class
export async function readAll(db, FieldPath, pageSize = 500) {
  const docs = [];
  let last = null;
  for (;;) {
    let q = db.collection('gameStats').orderBy(FieldPath.documentId()).limit(pageSize);
    if (last) q = q.startAfter(last);
    const snap = await q.get();
    for (const d of snap.docs) docs.push({ id: d.id, data: d.data() });
    if (snap.docs.length < pageSize) break;
    last = snap.docs[snap.docs.length - 1];
  }
  return docs;
}
export async function run({ db, FieldPath, out = 'pixel-pigskin-stats.csv', jsonl, log = console.log, pageSize }) {
  jsonl = jsonl || path.join(path.dirname(out), 'pixel-pigskin-games.jsonl');
  const docs = await readAll(db, FieldPath, pageSize);
  const { rows, stats } = prepare(docs);
  fs.writeFileSync(out, toCsv(rows));
  fs.writeFileSync(jsonl, toJsonl(rows));
  log(summary(rows, stats));
  log(`\nWrote ${rows.filter(g => g.r).length} games to ${out} and ${rows.length} games to ${jsonl} (private: it holds player names; keep it out of the repo)`);
  return { rows, stats };
}

// ---------------- command line ----------------
async function main() {
  const args = process.argv.slice(2);
  let out = 'pixel-pigskin-stats.csv', jsonl = null, keyPath = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--out') out = args[++i];
    else if (args[i] === '--jsonl') jsonl = args[++i];
    else if (args[i] === '--help' || args[i] === '-h') { console.log('usage: node tools/export-stats.mjs <service-account.json> [--out file.csv] [--jsonl file.jsonl]\n(or set PP_SERVICE_ACCOUNT / GOOGLE_APPLICATION_CREDENTIALS; no key is needed with FIRESTORE_EMULATOR_HOST)'); return; }
    else if (!keyPath) keyPath = args[i];
  }
  keyPath = keyPath || process.env.PP_SERVICE_ACCOUNT || process.env.GOOGLE_APPLICATION_CREDENTIALS || null;
  const emu = !!process.env.FIRESTORE_EMULATOR_HOST;
  if (!keyPath && !emu) { console.error('No service account key given. Pass its path, or set PP_SERVICE_ACCOUNT. See the comments at the top of this file.'); process.exit(2); }
  let cred = null;
  if (keyPath && !emu) {
    let real;
    try { real = fs.realpathSync(keyPath); } catch { console.error('Cannot read the key file.'); process.exit(2); }
    const repo = fs.realpathSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'));
    if (real === repo || real.startsWith(repo + path.sep)) { console.error('Refusing to use a key that sits inside the repo folder. Move the key file outside the repo folder (for example to your Documents folder) and try again.'); process.exit(2); }
    try { cred = JSON.parse(fs.readFileSync(real, 'utf8')); } catch { console.error('The key file is not valid JSON.'); process.exit(2); }
    if (!cred || cred.type !== 'service_account' || !cred.private_key || !cred.project_id) { console.error('That file does not look like a service account key.'); process.exit(2); }
  }
  let app, fs2;
  try { app = await import('firebase-admin/app'); fs2 = await import('firebase-admin/firestore'); }
  catch { console.error('firebase-admin is not installed. Run:  npm install firebase-admin'); process.exit(2); }
  app.initializeApp(emu ? { projectId: process.env.GCLOUD_PROJECT || 'demo-pixel-pigskin' } : { credential: app.cert(cred) });
  try { await run({ db: fs2.getFirestore(), FieldPath: fs2.FieldPath, out, jsonl }); }
  catch (e) { console.error('The export failed: ' + (e && e.code ? e.code + ' ' : '') + 'check the key, the project and your connection.'); process.exit(1); }
}
if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) main();
