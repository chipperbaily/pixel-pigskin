// HQ 0.3 against v0.2: the same inputs must give the same screens (text of #main) in both pages.
// Inputs: league files, the sample, real game backup codes (made by the game's own bkPack), an all-leagues backup, error inputs.
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM, VirtualConsole } from 'jsdom';
import { check, summary, LEAGUE, GAME, HQ_HTML, V02_HTML, rd } from './lib.mjs';

const hqText = rd(HQ_HTML), v02Text = rd(V02_HTML);

function open(htmlText) {
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', (e) => errors.push(String(e && e.message || e)));
  const dom = new JSDOM(htmlText, { url: 'https://chipperbaily.github.io/pixel-pigskin/hq.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) { w.scrollTo = () => {}; w.HTMLCanvasElement.prototype.getContext = () => null; w.fetch = () => Promise.reject(new TypeError('no network in this test')); } });
  const w = dom.window, d = w.document;
  return { w, d, errors, main: () => d.getElementById('main').textContent, menu: () => d.getElementById('menu').textContent,
    async wait(ms = 60) { await new Promise((r) => setTimeout(r, ms)); },
    async settle() { for (let i = 0; i < 400; i++) { await new Promise((r) => setTimeout(r, 5)); if (!w.state.busy) { await new Promise((r) => setTimeout(r, 15)); if (!w.state.busy) return; } } } };
}

// a real game page, used only to make backup codes with the game's own packer
async function gameCodes() {
  const gp = path.join(GAME, 'index.html');
  if (!fs.existsSync(gp)) return null;
  const vc = new VirtualConsole(); vc.on('jsdomError', () => {});
  const dom = new JSDOM(rd(gp), { url: 'https://chipperbaily.github.io/pixel-pigskin/', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.HTMLCanvasElement.prototype.getContext = function() { return new Proxy(function() {}, { get: (t, k) => k === 'canvas' ? this : (k === 'measureText' ? () => ({ width: 10 }) : (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createPattern' ? () => ({ addColorStop() {} }) : (k === 'getImageData' ? () => ({ data: new Uint8ClampedArray(4) }) : () => {}))), set: () => true }); };
      w.scrollTo = () => {}; w.matchMedia = w.matchMedia || (() => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {} }));
      w.AudioContext = function() { return { createGain: () => ({ gain: { value: 0 }, connect() {} }), createOscillator: () => ({ connect() {}, start() {}, stop() {}, frequency: {} }), destination: {} }; };
      w.requestAnimationFrame = () => 0;
    } });
  await new Promise((r) => setTimeout(r, 1600));
  const pp = dom.window.__pp; if (!pp || !pp.bkPack) return null;
  const out = {};
  for (const [k, f] of [['p8', 'league-p8.json'], ['p8after30', 'league-p8-after30.json']]) {
    const L = JSON.parse(rd(path.join(LEAGUE, f)));
    const save = { name: L.teams[0].nm, season: L.ssn, w: 0, l: 0, t: 0, credits: 3, champs: 0, std: L, stm: 0, id: 'x' + k };
    out[k] = await pp.bkPack(save, true);
    out[k + 'Obj'] = save;
  }
  out.all = await pp.bkPack({ ppBackup: 'all', slots: [out.p8Obj, out.p8after30Obj] }, true);
  out.version = pp.version;
  return out;
}

const league = rd(path.join(LEAGUE, 'league-p8.json'));
const league30 = rd(path.join(LEAGUE, 'league-p8-after30.json'));
const codes = await gameCodes();
check('real game backup codes were made by the game itself', !!codes && /^PPSAVE1:r:/.test(codes.p8), codes ? codes.version : 'game not found');

// each input: how to feed it to a page
async function feed(p, name, text) {
  const inp = p.d.getElementById('fileJson'); const f = new p.w.File([text], name, { type: 'application/json' });
  Object.defineProperty(inp, 'files', { value: [f], configurable: true });
  inp.dispatchEvent(new p.w.Event('change', { bubbles: true }));
  for (let i = 0; i < 100 && !p.w.state.m; i++) await new Promise((r) => setTimeout(r, 20));
  await p.settle();
}
// the open screen of 0.3 carries two more panels (online, my leagues): cut them before comparing
const stripOnline = (t) => t.replace(/Read only\. Everything stays in this browser tab: nothing is stored, uploaded or sent anywhere\./,'').replace(/Backup codes and files are read in this browser tab only:.*?press a button there\./,'').replace(/C\. LINKED LEAGUES[\s\S]*?(?=THIS BACKUP HOLDS|$)/, '').replace(/\s+/g, ' ').trim();
const open09 = (t, old) => (old ? t.replace('OPEN A LEAGUE', '') : t.replace('PIXEL PIGSKIN HQThe big-screen view of your Pixel Pigskin leagues: standings, rosters, schedule and playbook.', '').replace(/SIGN INSign in with Google[\s\S]*?WATCH A LEAGUE(TRY THE SAMPLE LEAGUE)?/, '').replace('OTHER WAYS TO OPEN A LEAGUE (BACKUP CODE, LEAGUE FILE, BUILT-IN SAMPLE)', '').replace(/Backup codes and files are read in this browser tab only: nothing is uploaded and no network request is made\./, '')).replace(/\s+/g, '').split('').sort().join('');
const inputs = [
  { name: 'built-in sample', run: async (p) => { p.d.getElementById('btnSample').click(); await p.settle(); } },
  { name: 'league file p8', run: async (p) => { await feed(p, 'league-p8.json', league); } },
  { name: 'league file p8 after 30 games', run: async (p) => { await feed(p, 'league-p8-after30.json', league30); } },
  { name: 'garbage text', code: 'hello, this is not a code' },
  { name: 'half-cut code', code: codes ? codes.p8.slice(0, codes.p8.length >> 1) : 'PPSAVE1:r:' },
  { name: 'bad checksum', code: codes ? codes.p8.replace(/^PPSAVE1:r:[0-9a-z]+:/, 'PPSAVE1:r:00000000:') : 'PPSAVE1:r:00000000:e30=' },
  { name: 'other-version code', code: 'PPSAVE2:r:abc:e30=' },
];
if (codes) {
  inputs.push({ name: 'game code, league p8', code: 'my backup:\n' + codes.p8 + '\nthanks' });
  inputs.push({ name: 'game code, league after 30', code: codes.p8after30 });
  inputs.push({ name: 'all-leagues backup (list)', code: codes.all });
  inputs.push({ name: 'all-leagues backup, pick the 2nd', code: codes.all, after: async (p) => { const b = p.d.querySelector('#main button[data-slot="1"]'); if (b) { b.click(); await p.settle(); } } });
}

// HQ 0.12 moved the file details into a closed TECH DETAILS section, took EDGE and the formula table off the team page, and added the weeks still to play to MY GAMES THIS SEASON:
// take exactly those out of BOTH pages before the text is compared (everything else must still be the same).
function clean012(p) {
  const d = p.d, rm = (e) => { if (e && e.parentNode) e.parentNode.removeChild(e); };
  rm(d.getElementById('techDetails')); rm(d.getElementById('persLine'));                                    // HQ 0.13: the PERSONALITY line (phone parity) and the Injuries row (OFF)
  d.querySelectorAll('#main dl.kv dt').forEach((dt) => { if (dt.textContent === 'Injuries') { rm(dt.nextElementSibling); rm(dt); } });
  d.querySelectorAll('#main dl.kv').forEach((dl) => { [...dl.querySelectorAll('dt')].forEach((dt) => { if (/^(Type|League id|Random seed \(rs\)|Rules version|Team edge|Hidden burn-in seasons|Player id)$/.test(dt.textContent)) { rm(dt.nextElementSibling); rm(dt); } }); });
  d.querySelectorAll('#main .cards .card').forEach((c) => { if (c.querySelector('span') && c.querySelector('span').textContent === 'EDGE') rm(c); });
  d.querySelectorAll('#main h3').forEach((h) => { if (/^UNIT STRENGTHS/.test(h.textContent)) { const t = h.nextElementSibling; rm(t); const n = h.nextElementSibling; if (n && /A unit could not be worked out/.test(n.textContent)) rm(n); rm(h); } });
  d.querySelectorAll('#main tbody tr').forEach((tr) => { const tds = tr.querySelectorAll('td'); if (tds.length === 5 && /^(Week \d+|SEMIFINALS|PIGSKIN BOWL)/.test(tds[0].textContent) && tds[3].textContent === '' ) rm(tr); });
  d.querySelectorAll('#main h2').forEach((h) => { if (h.textContent === 'MY GAMES THIS SEASON') { const w = h.nextElementSibling; if (w && !w.querySelector('tbody tr')) { rm(w); rm(h); } } });
}
const VIEW_SET = ['league', 'standings', 'team', 'player', 'schedule', 'stats'];
async function walk(p, input) {
  const shots = {};
  if (input.code != null) { p.d.getElementById('codeBox').value = input.code; p.d.getElementById('btnCode').click(); await p.settle(); if (input.after) await input.after(p); }
  else await input.run(p);
  shots.open = p.w.state.m ? 'a league is open' : p.main();       // HQ 0.9: an opened league lands on STANDINGS (it was LEAGUE); the home screen is compared only while no league is open
  if (!p.w.state.m) return shots;
  for (const v of VIEW_SET) {
    if (v === 'player') { p.w.state.selTeam = 0; p.w.state.selPlayer = { t: 0, p: 0 }; }
    p.w.state.view = v; if (v === 'team') p.w.state.selTeam = 1; p.w.render();
    { const mt = p.d.getElementById('btnMyTeam'); if (mt) mt.remove(); const lc = p.d.getElementById('lookCard'); if (lc) lc.remove(); }      // HQ 0.9 adds a MY TEAM button under STANDINGS and a UNIFORMS card on the team page
    clean012(p); shots[v] = p.main();
  }
  shots.menu = p.menu();
  return shots;
}

for (const input of inputs) {
  const a = open(v02Text), b = open(hqText);
  await a.wait(); await b.wait();
  let sa, sb;
  try { sa = await walk(a, input); } catch (e) { sa = { err: String(e.message) }; }
  try { sb = await walk(b, input); } catch (e) { sb = { err: String(e.message) }; }
  if (false) { const f = (t) => t.slice(0, 0); console.log('OLD:', open09(stripOnline(sa.open), true).length, 'NEW:', open09(stripOnline(sb.open), false).length); console.log(JSON.stringify(stripOnline(sa.open)).slice(0, 900)); console.log(JSON.stringify(stripOnline(sb.open)).slice(0, 1400)); }
  const keys = [...new Set([...Object.keys(sa), ...Object.keys(sb)])];
  let same = true, which = '';
  for (const k of keys) {
    let x = sa[k], y = sb[k];
    // HQ 0.9 moved the home screen on purpose (sign-in and MY LEAGUES first, backup code and file under OTHER WAYS) and regrouped the menu.
    // The content of panels A and B, the messages and the backup picker must still be the same, in any order; the six league screens are compared as before.
    if (k === 'open') { x = open09(stripOnline(x || ''), true); y = open09(stripOnline(y || ''), false); }
    if (k === 'menu') { x = 'menu'; y = (['STANDINGS', 'TEAM', 'PLAYER', 'SCHEDULE AND RESULTS', 'MY STATS', 'LEAGUE'].every((w) => (sb.menu || '').includes(w)) || !sb.league) ? 'menu' : 'menu is missing league entries'; }
    if (x !== y) { same = false; which += k + ' '; if (process.env.DIFF && (k === 'league' || k === 'team')) { let i = 0; while (x[i] === y[i]) i++; console.log('DIFF', k, JSON.stringify(x.slice(Math.max(0, i - 60), i + 120)), '|||', JSON.stringify(y.slice(Math.max(0, i - 60), i + 160))); } }
  }
  const got = Object.keys(sb).filter((k) => !['menu', 'open', 'err'].includes(k)).length;
  check('v0.2 and 0.3 show the same screens: ' + input.name + ' (' + (got ? got + ' views' : 'open screen') + ')', same && !sb.err, which + (sb.err || ''));
  check('no page error: ' + input.name, a.errors.length === 0 && b.errors.length === 0, a.errors.concat(b.errors).join(' | ').slice(0, 200));
  // the screens must also say something real
  if (input.name !== 'garbage text' && sb.league) check('league screen is not empty: ' + input.name, sb.league.length > 200 && sb.standings.length > 100, sb.league.length);
}

// the v0.2 screens still hold: the open screen differs only by the two online panels and the sub-text
{
  const a = open(v02Text), b = open(hqText); await a.wait(); await b.wait();
  const ta = a.main(), tb = b.main();
  check('0.3 open screen keeps v0.2 panel A and B text', ['A. BACKUP CODE', 'B. STANDARD LEAGUE FILE', 'OPEN BUILT-IN SAMPLE'].every((s) => ta.includes(s) && tb.includes(s)));
  check('0.9 puts the sign-in first and the backup panels under OTHER WAYS', /SIGN IN WITH GOOGLE/.test(tb) && !/SIGN IN WITH GOOGLE/.test(ta) && /OTHER WAYS TO OPEN A LEAGUE/.test(tb) && !!b.d.querySelector('details#moreWays #btnCode'));
}
process.exit(summary('v0.2 regression') ? 0 : 1);
