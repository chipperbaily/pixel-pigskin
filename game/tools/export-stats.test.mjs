// Test for tools/export-stats.mjs: plants a few gameStats documents (one duplicate with the same league key, one identical record under another league key, one unreadable),
// runs the export, and checks the CSV and the summary. Two ways to run it:
//   Real emulator (Windows PowerShell, from D:\Pigskin):  npx.cmd firebase emulators:exec --only firestore "node tools/export-stats.test.mjs"
//     (emulators:exec starts the Firestore emulator on the port in firebase.json, sets FIRESTORE_EMULATOR_HOST, runs this, stops it. Needs: npm.cmd install firebase-admin)
//   No emulator (a stand-in for the Admin SDK's query calls, used where no emulator can be installed):  node tools/export-stats.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { run, prepare, toCsv, HEADER, readAll } from './export-stats.mjs';

let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const rec = (o) => { const r = Array.from({ length: 31 }, (_, i) => (i * 3 + 1) % 17); Object.assign(r, o); return r; };
const R = { season: 0, week: 1, home: 3, pf: 4, pa: 5, to: 11, py: 15, ry: 19, level: 7 };
const g = (season, week, pf, pa, level, py, ry, to) => { const r = rec({}); r[0] = season; r[1] = week; r[4] = pf; r[5] = pa; r[7] = level; r[15] = py; r[19] = ry; r[11] = to; return r; };
const emu = !!process.env.FIRESTORE_EMULATOR_HOST;

// planted documents: [id, data without t, ms]
const rA1 = g(1, 1, 24, 10, 5, 200, 100, 1), rA3 = g(1, 2, 10, 17, 5, 100, 50, 3), rB2 = g(1, 1, 31, 7, 7, 300, 150, 0), rC1 = g(2, 1, 14, 14, 3, 120, 80, 2);
const P = [
  ['d01', { r: rA1, v: '2.16', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 1, x: 0 }, 1000],
  ['d02', { r: rA1, v: '2.16', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 1, x: 0 }, 2000],   // duplicate: same l, identical r
  ['d03', { r: rA1, v: '2.16', f: 'n', l: 'bbbbbbbbbb', u: 'UID-BETA-SECRET', s: 1, x: -1 }, 3000],  // identical r, another league key (a restored copy)
  ['d04', { r: rA3, v: '2.16', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 1, x: 25 }, 4000],
  ['d05', { r: rB2, v: '2.17', f: 'c', l: 'bbbbbbbbbb', u: 'UID-BETA-SECRET', s: 1, x: 75 }, 5000],
  ['d06', { r: rC1, v: '2.16', f: 'k', l: 'cccccccccc', u: 'UID-GAMMA-SECRET', s: 1, x: -1 }, 500],  // the earliest game: its tester must be T1
  ['d07', { r: rA3.slice(0, 30), v: '2.16', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 1, x: 5 }, 6000], // unreadable: r has 30 numbers
];

let db, FieldPath;
if (emu) {
  const app = await import('firebase-admin/app'); const fsx = await import('firebase-admin/firestore');
  app.initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'demo-pixel-pigskin' });
  db = fsx.getFirestore(); FieldPath = fsx.FieldPath;
  for (const [id, d, ms] of P) await db.collection('gameStats').doc(id).set({ ...d, t: fsx.Timestamp.fromMillis(ms) });
  console.log('backend: Firestore emulator at ' + process.env.FIRESTORE_EMULATOR_HOST);
} else {
  FieldPath = { documentId: () => '__name__' };
  const store = P.map(([id, d, ms]) => ({ id, data: () => ({ ...d, t: { toMillis: () => ms } }) })).sort((a, b) => a.id < b.id ? -1 : 1);
  db = { collection: () => { const q = { _after: null, _lim: 1e9, orderBy: () => q, limit: n => { q._lim = n; return q; }, startAfter: d => { q._after = d.id; return q; },
    get: async () => { const L = store.filter(d => q._after == null || d.id > q._after).slice(0, q._lim); q._after = null; return { docs: L }; } }; return q; } };
  console.log('backend: stand-in for the Admin SDK query calls (no emulator here)');
}

const out = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ppstats-')), 'pixel-pigskin-stats.csv');
const lines = []; const log = m => { lines.push(String(m)); };
const { rows, stats } = await run({ db, FieldPath, out, log, pageSize: 2 }); // pages of 2: 7 documents need 4 pages
const csv = fs.readFileSync(out, 'utf8'), text = lines.join('\n'), all = csv + '\n' + text;
const L = csv.trim().split('\n');

ok(stats.read === 7, 'all 7 documents are read across pages of 2 (' + stats.read + ')');
ok(stats.dupSameLeague === 1 && stats.dupOtherLeague === 1, 'one duplicate with the same league key and one identical record from another key are dropped (' + stats.dupSameLeague + ', ' + stats.dupOtherLeague + ')');
ok(stats.malformed === 1 && stats.kept === 4, 'the unreadable document is skipped, 4 games kept (' + stats.malformed + ', ' + stats.kept + ')');
ok(L.length === 5 && L[0] === HEADER.join(','), 'the CSV has a header and 4 rows, with named columns');
ok(HEADER.length === 47 && HEADER.slice(0, 3).join() === 'season,week,opp' && HEADER.slice(31, 36).join() === 'credits_spent,version,format,tester,time_utc' && HEADER.slice(36).join() === 'r2_v,air_yds,yac,deep_att,deep_comp,big20,big40,long,miss_tk,hold_ms,opp_rt', 'the columns: 31 record numbers, then credits_spent, version, format, tester, time_utc, then the 11 r2 columns');
const cells = L.slice(1).map(l => l.split(','));
ok(cells.map(c => c[35]).join() === ['1970-01-01T00:00:00.500Z', '1970-01-01T00:00:01.000Z', '1970-01-01T00:00:04.000Z', '1970-01-01T00:00:05.000Z'].join(), 'sorted by time');
ok(cells.map(c => c[34]).join() === 'T1,T2,T2,T3', 'testers are T1.. in order of their first game (' + cells.map(c => c[34]).join() + ')');
ok(cells.map(c => c[31]).join() === '-1,0,25,75' && cells[0][32] === '2.16' && cells[3][32] === '2.17' && cells[3][33] === 'c', 'x, version and format columns');
ok(!/UID-|SECRET|d0[1-7]|aaaaaaaaaa|bbbbbbbbbb|cccccccccc/.test(all), 'no raw uid, document id or league key anywhere in the CSV or the summary');
ok(/Documents read 7, kept 4, duplicates dropped 2/.test(text) && /testers 3/.test(text), 'the summary opens with the counts');
const row = lab => (text.split('\n').find(l => l.startsWith(lab)) || '').trim().split(/\s{2,}/).slice(-7);
const r516 = row('v2.16  level 5  NFL');   // d01 + d04: points 24 and 10, 17 against 10 and 17, wins 1 of 2
ok(r516[0] === '2' && r516[1] === '17.0' && r516[2] === '13.5' && r516[3] === '150.0' && r516[4] === '75.0' && r516[5] === '2.00' && r516[6] === '50', 'per version, level and format: games 2, pts 17.0 / 13.5, pass 150.0, rush 75.0, turnovers 2.00, win 50% (' + r516.join(' | ') + ')');
const rCl = row('v2.16  level 3  classic'); ok(rCl[0] === '1' && rCl[6] === '50', 'a tie counts as half a win (classic row: ' + rCl.join(' | ') + ')');
ok(/CREDITS SPENT ON UPGRADES: UNDER 20/.test(text) && /CREDITS SPENT ON UPGRADES: 20 TO 59/.test(text) && /CREDITS SPENT ON UPGRADES: 60 AND UP/.test(text) && /CREDITS SPENT ON UPGRADES: UNKNOWN \(-1\)/.test(text), 'the same summary is split by credits spent: under 20, 20 to 59, 60 and up (and unknown)');
const blk = n => { const i = text.indexOf('CREDITS SPENT ON UPGRADES: ' + n); const j = text.indexOf('CREDITS SPENT', i + 5); return text.slice(i, j < 0 ? undefined : j); };
ok(/ALL IN THIS BAND\s+1\s/.test(blk('UNDER 20')) && /ALL IN THIS BAND\s+1\s/.test(blk('20 TO 59')) && /ALL IN THIS BAND\s+1\s/.test(blk('60 AND UP')) && /ALL IN THIS BAND\s+1\s/.test(blk('UNKNOWN')), 'each band holds the right games (x = 0, 25, 75 and -1: one game each)');
// the pure functions, without any database
{ const a = prepare([{ id: 'z', data: { r: rA1, l: 'x', u: 'q', t: { toMillis: () => 9 }, v: '=SUM(A1)', f: 'n', x: 3 } }]).rows;
  ok(toCsv(a).includes("'=SUM(A1)"), 'a text cell that starts with = is neutralized for spreadsheets'); }
{ const big = await readAll(db, FieldPath, 3); ok(big.length === 7, 'paging with another page size reads the same 7 documents'); }
console.log(fails ? 'FAILURES: ' + fails : 'FAILURES: 0');
process.exit(fails ? 1 : 0);
