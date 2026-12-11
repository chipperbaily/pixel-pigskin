// Test for the v2.26 part of tools/export-stats.mjs and tools/flatten-stats.py: plants s: 1 and s: 2 documents (a duplicate, an identical d under another league key,
// an unparseable d, a deliberately wrong sum, a Standard game), runs the export and then the flatten script.   node tools/export-stats-v2.test.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { run, prepare, toJsonl, toCsv, summary, HEADER, R2COLS, COLS } from './export-stats.mjs';

let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const here = path.dirname(fileURLToPath(import.meta.url));
const mkG = (season, week, o = {}) => ({ season, week, opp: 3, home: 1, pts_for: 24, pts_against: 17, overtime: 0, level: 5, speed_step: 1, defense_on: 0, first_downs: 15, turnovers: 1, sacks: 2,
  completions: 10, attempts: 18, pass_yds: 150, pass_td: 2, interceptions: 1, rush_att: 20, rush_yds: 80, rush_td: 1, fg_made: 1, fg_tried: 2, rusher_slot: 1, rusher_att: 15, rusher_yds: 60, rusher_td: 1,
  receiver_slot: 2, catches: 5, rec_yds: 70, rec_td: 1, credits_spent: 12, ...o });
// player lines that add up to mkG()
const lines = () => [
  { slot: 0, pos: 'QB', name: 'A. PASSER', pass_att: 18, pass_comp: 10, pass_yds: 150, pass_td: 2, pass_int: 1, sacks_taken: 2, rt: { arm: 4, acc: 4 } },
  { slot: 1, pos: 'RB', name: 'B. RUNNER', rush_att: 15, rush_yds: 60, rush_td: 1, catches: 2, rec_yds: 20, rt: { run: 4 } },
  { slot: 2, pos: 'WR1', name: 'C. CATCH', rush_att: 5, rush_yds: 20, catches: 5, rec_yds: 70, rec_td: 1, rt: { spd: 5, cat: 5 } },
  { slot: 3, pos: 'WR2', name: 'D. DEEP', catches: 3, rec_yds: 60, rec_td: 1, rt: { spd: 5, cat: 5 } },
  { slot: 6, pos: 'K', name: 'E. KICKER', fg_made: 1, fg_tried: 2, rt: { acc: 4, rng: 4 } }];
const det = (season, week, o = {}, p = lines(), lg = { type: 'nfl' }) => JSON.stringify({ dv: 1, g: mkG(season, week, o), tm: { off: 4, def: 4, sh: 0 }, op: { off: 4.3, def: 5.1 }, lg, p, futureStat: { a: 1 } });
const old31 = Array.from({ length: 31 }, (_, i) => (i * 3 + 1) % 17);
const dA = det(1, 1), dB = det(1, 2), dBad = det(1, 3, {}, lines().map(l => l.slot === 3 ? { ...l, catches: 2, rec_yds: 59 } : l));   // WR2 line off by one catch and one yard
const dStd = det(2, 1, { pass_yds: 150 }, lines(), { type: 'standard', team_power: -12.5, opp_shift: -0.56, relief: 1, seed: 918273 });
const dStd2 = det(2, 2, {}, lines(), { type: 'standard', team_power: 0, opp_shift: 0, relief: 0, seed: 918273 });
const dStd3 = det(2, 3, {}, lines(), { type: 'standard', team_power: 40, opp_shift: 1.8, relief: null, seed: 918273 });
const dStd4 = det(2, 4, {}, lines(), { type: 'standard', team_power: 80, opp_shift: 3.6, relief: 1, seed: 918273 });
const P = [
  ['e01', { d: dA, v: '2.26', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 2 }, 1000],
  ['e02', { d: dA, v: '2.26', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 2 }, 2000],   // duplicate: same l and identical d
  ['e03', { d: dA, v: '2.26', f: 'n', l: 'bbbbbbbbbb', u: 'UID-ALPHA-SECRET', s: 2 }, 3000],   // identical d alone (another league key)
  ['e04', { d: dB, v: '2.26', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 2 }, 4000],
  ['e05', { d: dBad, v: '2.26', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 2 }, 5000], // wrong sum
  ['e06', { d: '{not json', v: '2.26', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 2 }, 6000], // d does not parse: skipped and counted
  ['e07', { d: dStd, v: '2.26', f: 's', l: 'cccccccccc', u: 'UID-BETA-SECRET', s: 2 }, 7000],
  ['e08', { d: dStd2, v: '2.26', f: 's', l: 'cccccccccc', u: 'UID-BETA-SECRET', s: 2 }, 8000],
  ['e09', { d: dStd3, v: '2.26', f: 's', l: 'cccccccccc', u: 'UID-BETA-SECRET', s: 2 }, 9000],
  ['e10', { d: dStd4, v: '2.26', f: 's', l: 'cccccccccc', u: 'UID-BETA-SECRET', s: 2 }, 9500],
  ['e11', { r: old31, v: '2.16', f: 'n', l: 'dddddddddd', u: 'UID-GAMMA-SECRET', s: 1, x: 7 }, 500],     // an old s: 1 game, the earliest
  ['e12', { r: old31, v: '2.16', f: 'n', l: 'dddddddddd', u: 'UID-GAMMA-SECRET', s: 1, x: 7 }, 600],     // its duplicate
  ['e13', { d: JSON.stringify([1, 2]), v: '2.26', f: 'n', l: 'aaaaaaaaaa', u: 'UID-ALPHA-SECRET', s: 2 }, 6500], // d parses but is not an object: skipped
];
const FieldPath = { documentId: () => '__name__' };
const store = P.map(([id, d, ms]) => ({ id, data: () => ({ ...d, t: { toMillis: () => ms } }) })).sort((a, b) => a.id < b.id ? -1 : 1);
const db = { collection: () => { const q = { _after: null, _lim: 1e9, orderBy: () => q, limit: n => { q._lim = n; return q; }, startAfter: d => { q._after = d.id; return q; },
  get: async () => { const L = store.filter(d => q._after == null || d.id > q._after).slice(0, q._lim); q._after = null; return { docs: L }; } }; return q; } };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ppv2-'));
const lines2 = []; const log = m => lines2.push(String(m));
const { rows, stats } = await run({ db, FieldPath, out: path.join(tmp, 'pixel-pigskin-stats.csv'), log, pageSize: 4 });
const text = lines2.join('\n'), jl = fs.readFileSync(path.join(tmp, 'pixel-pigskin-games.jsonl'), 'utf8'), csv = fs.readFileSync(path.join(tmp, 'pixel-pigskin-stats.csv'), 'utf8');
ok(stats.read === 13 && stats.dSkipped === 2 && stats.malformed === 0, 'export: 13 documents read, the 2 unusable d skipped and counted (' + stats.dSkipped + ')');
ok(stats.dupSameLeague === 2 && stats.dupOtherLeague === 1, 'export: duplicates dropped: same l and identical d (1) and the old same-l copy (1), identical d under another l (1) (' + stats.dupSameLeague + ', ' + stats.dupOtherLeague + ')');
ok(stats.kept === 8 && stats.s1 === 1 && stats.s2 === 7, 'export: 8 games kept: 1 old, 7 new (' + stats.kept + ', ' + stats.s1 + ', ' + stats.s2 + ')');
const J = jl.trim().split('\n').map(l => JSON.parse(l));
ok(J.length === 8 && jl.endsWith('\n') && jl.trim().split('\n').every(l => { try { JSON.parse(l); return true; } catch { return false; } }), 'jsonl: one valid JSON object per line, 8 lines');
ok(J.every(g => ['s', 'tester', 'time', 'v', 'f'].every(k => k in g)) && J[0].s === 1 && Array.isArray(J[0].r) && J[0].x === 7 && J[1].s === 2 && typeof J[1].d === 'object', 'jsonl: s, tester, time, v, f in every line; an old game keeps r and x, a new one has d parsed');
ok(J[1].d.futureStat.a === 1 && J[1].d.p[0].name === 'A. PASSER', 'jsonl: d is passed through untouched (an unknown stat "futureStat" is still there)');
ok(!/UID-|SECRET|e0\d|e1\d|aaaaaaaaaa|bbbbbbbbbb|cccccccccc|dddddddddd/.test(jl + csv + text), 'no raw uid, document id or league key in the JSONL, the CSV or the printout');
ok(/Shapes: 1 old \(s 1\), 7 new \(s 2\); d skipped \(does not parse\) 2/.test(text) && /Games per tester: T1 1, T2 3, T3 4/.test(text), 'summary: shapes and games per tester');
ok(/Standard-league games: 4\./.test(text) && /credits_spent is NOT what sets the difficulty/.test(text), 'summary: Standard games counted, with the credits_spent note');
ok(/by relief setting: on 2, off 1, none \(no setting\) 1/.test(text), 'summary: games per relief setting');
ok(/team_power: below 0 1, 0 1, 1 to 50 1, 51 or more 1/.test(text), 'summary: team_power bands (' + (text.match(/team_power:[^\n]*/) || [''])[0] + ')');
ok(csv.trim().split('\n').length === 1 + 8, 'the CSV has all 8 games (an s: 2 game fills the same columns from d.g)');
// ---- flatten ----
const outDir = path.join(tmp, 'flat');
let pyOut = '';
try { pyOut = execFileSync('python3', ['-I', path.join(here, 'flatten-stats.py'), path.join(tmp, 'pixel-pigskin-games.jsonl'), '--out', outDir], { encoding: 'utf8' }); } catch (e) { pyOut = 'ERROR ' + e.message; }
ok(!/^ERROR/.test(pyOut), 'flatten-stats.py runs with the standard library only');
const csvRows = f => { const L = fs.readFileSync(path.join(outDir, f), 'utf8').trim().split('\n'); return L.map(l => l.split(',')); };
const G = csvRows('games.csv'), PL = csvRows('players.csv');
ok(G.length === 9 && G[0].slice(0, 5).join() === 'tester,time,s,v,f', 'games.csv: one row per game (8) and a header');
ok(['g.pass_yds', 'tm.off', 'lg.team_power', 'lg.relief', 'futureStat.a', 'g.credits_spent', 'op.def'].every(c => G[0].includes(c)), 'games.csv: nested keys joined with dots; the unknown futureStat.a appears as a new column, with no script change');
ok(!G[0].some(c => c.startsWith('p.')), 'games.csv: the player list is not in games.csv');
const oldRow = G.find(r => r[2] === '1'), ci = G[0].indexOf('g.rec_td');
ok(oldRow && oldRow[G[0].indexOf('g.credits_spent')] === '7' && oldRow[G[0].indexOf('g.season')] === String(old31[0]), 'games.csv: the old s: 1 game is in, under the same g.* names, x as g.credits_spent');
ok(PL.length === 1 + 7 * 5 && PL[0].slice(0, 6).join() === 'season,week,tester,version,level,format' && PL[0].includes('name') && PL[0].includes('rt.arm') && PL[0].includes('pass_att'), 'players.csv: 5 lines for each of the 7 new games, with season, week, tester, version, level, format first (' + (PL.length - 1) + ')');
ok(/Games per tester: T1 1, T2 3, T3 4\./.test(pyOut) && /Games per version: v2\.16 1, v2\.26 7\./.test(pyOut), 'flatten prints games per tester and per version');
ok(/1 game\(s\) FAIL:/.test(pyOut) && /T2 season 1 week 3: catches lines 9, g\.completions 10; rec_yds lines 149, g\.pass_yds 150/.test(pyOut), 'flatten: the game with the deliberately wrong sum is flagged, the others pass: ' + (pyOut.match(/T2 season 1 week 3[^\n]*/) || [''])[0]);
ok(!/season 1 week 1:|season 1 week 2:|season 2 week/.test(pyOut), 'flatten: no other game is flagged');
// ---- v2.92: r2 columns and the passing-depth summary ----
{
  const r2a = [1, 100, 50, 4, 2, 3, 1, 44, 5, 1800, 28], r2b = [1, 60, 40, 2, 1, 1, 0, 25, -1, 1500, -1];
  const dd = (w, extra = {}) => JSON.stringify({ dv: 2, g: mkG(5, w, { completions: 10, pass_yds: 150 }), tm: { off: 4, def: 4, sh: 0 }, op: { off: 4, def: 4 }, lg: { type: 'nfl' }, p: lines(), ...extra });
  const docs = [
    ['f1', { d: dd(1, { r2: r2a }), v: '2.92', f: 'n', l: 'aaaaaaaaaa', u: 'U1', s: 2 }, 1000],                       // r2 inside d
    ['f2', { d: dd(2), r2: r2b, v: '2.92', f: 'n', l: 'aaaaaaaaaa', u: 'U1', s: 2 }, 2000],                            // top-level r2 only
    ['f3', { d: dd(3, { r2: [1, 'x', 3] }), v: '2.92', f: 'n', l: 'aaaaaaaaaa', u: 'U1', s: 2 }, 3000],               // a bad r2: blank columns, game still kept
    ['f4', { d: dd(4), v: '2.91', f: 'n', l: 'aaaaaaaaaa', u: 'U1', s: 2 }, 4000],                                    // no r2 at all
    ['f5', { d: dd(5, { r2: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] }), v: '2.92', f: 'n', l: 'aaaaaaaaaa', u: 'U1', s: 2 }, 5000], // 17 numbers: refused like the rules do
  ].map(([id, d, ms]) => ({ id, data: { ...d, t: { toMillis: () => ms } } }));
  const { rows: rr, stats: ss } = prepare(docs);
  ok(rr.length === 5 && ss.malformed === 0, 'r2: all five games are kept, a bad r2 never drops a game');
  ok(JSON.stringify(rr[0].r2) === JSON.stringify(r2a) && JSON.stringify(rr[1].r2) === JSON.stringify(r2b) && rr[2].r2 === null && rr[3].r2 === null && rr[4].r2 === null, 'r2: read from d.r2 or the top-level field; a bad, a missing and a too long r2 give none');
  const L = toCsv(rr).trim().split('\n'), c = L.map(l => l.split(','));
  ok(HEADER.length === 47 && c[0].length === 47 && c.every(r => r.length === 47) && c[0].slice(36).join() === R2COLS.join(), 'r2: the CSV has the 11 r2 columns after time_utc on every row');
  ok(c[1].slice(36).join() === r2a.join() && c[2].slice(36).join() === r2b.join() && c[3].slice(36).every(v => v === '') && c[4].slice(36).every(v => v === '') && c[5].slice(36).every(v => v === ''), 'r2: the numbers are in the right columns, blank when there is no valid r2');
  const sm = summary(rr, ss);
  ok(/PASSING DEPTH BY GAME VERSION/.test(sm) && /yds\/catch\s+air\/catch\s+yac\/catch\s+deep att\/g\s+deep comp %\s+20\+ comp\/g\s+40\+ comp\/g/.test(sm), 'r2: the summary has the passing-depth table with the six numbers');
  const depth = (sm.split('PASSING DEPTH')[1] || '').split('\n\n')[0], row = depth.split('\n').find(l => /^v2\.92\s/.test(l)) || '';
  // v2.92 has 2 games with r2: completions 20, pass_yds 300, air 160, yac 90, deep att 6, deep comp 3, 20+ 4, 40+ 1
  ok(/\b15\.0\b/.test(row) && /\b8\.0\b/.test(row) && /\b4\.5\b/.test(row) && /\b3\.0\b/.test(row) && /\b50\b/.test(row) && /\b2\.00\b/.test(row) && /\b0\.50\b/.test(row), 'r2: the v2.92 row is right: 15.0 yds, 8.0 air, 4.5 yac a catch, 3.0 deep att a game, 50 % deep, 2.00 and 0.50 big plays a game (' + row.trim() + ')');
  ok(!/^v2\.91\s/m.test(depth), 'r2: a version with no r2 games has no row in the depth table');
  const none = summary(prepare(docs.slice(3, 4)).rows, prepare(docs.slice(3, 4)).stats);
  ok(!/PASSING DEPTH/.test(none), 'r2: no r2 games, no depth table');
}
console.log(fails ? 'FAILURES: ' + fails : 'FAILURES: 0');
if (fails) console.log(text + '\n---\n' + pyOut);
process.exit(fails ? 1 : 0);
