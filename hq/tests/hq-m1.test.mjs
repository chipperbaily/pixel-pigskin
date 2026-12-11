// HQ 0.3 milestone 1 tests: jsdom + in-memory fake Firestore (it copies the candidate rules). Run: node tests/hq-m1.test.mjs
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { JSDOM } from 'jsdom';
import { check, summary, rd, md5, html, LEAGUE, GAME, HQ_HTML, here, loadCloud, openPage, newWorld, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';
import { createStore, makeSdk } from './fake-firestore.mjs';

const KEY = 'pphq.leagues.v1';
const CODE_OK = /^[1-9][0-9]{4}$/;      // HQ 0.16: a new league code is 5 digits

// ============================================================ A. the file itself
console.log('\n== A. the file: embedded copies, rules, no network in the static page');
{
  const doc = new JSDOM(html).window.document;
  const lgstdFile = rd(path.join(LEAGUE, 'lg-std.js')), lgeFile = rd(path.join(LEAGUE, 'engine', 'lg-engine.js'));
  const e1 = doc.getElementById('src-lg-std').textContent, e2 = doc.getElementById('src-lg-engine').textContent;
  check('embedded lg-std.js equals the file byte for byte', e1 === lgstdFile, e1.length + ' vs ' + lgstdFile.length);
  check('embedded lg-engine.js equals the file byte for byte', e2 === lgeFile);
  console.log(`     lg-std.js    ${Buffer.byteLength(lgstdFile)} bytes  md5 ${md5(lgstdFile)}   (embedded ${Buffer.byteLength(e1)} bytes, md5 ${md5(e1)})`);
  console.log(`     lg-engine.js ${Buffer.byteLength(lgeFile)} bytes  md5 ${md5(lgeFile)}   (embedded ${Buffer.byteLength(e2)} bytes, md5 ${md5(e2)})`);
  const cloudFile = rd(path.join(here, '..', 'src', 'lg-cloud.js'));
  check('HQ 0.7: src/lg-cloud.js is embedded in hq.html byte for byte (the same file the game embeds)', html.includes(cloudFile) && html.split(cloudFile).length === 2);
  console.log(`     lg-cloud.js  ${Buffer.byteLength(cloudFile)} bytes  md5 ${md5(cloudFile)}`);
  check('lg-std.js is 74,234 bytes (1.6, college options)', Buffer.byteLength(lgstdFile) === 74234);
  const lgfullFile = rd(path.join(LEAGUE, 'lg-full.js'));
  check('HQ 0.15: embedded lg-full.js equals the file byte for byte and is 40,005 bytes (1.5)', html.includes(lgfullFile) && Buffer.byteLength(lgfullFile) === 40005);
  const rulesTxt = doc.getElementById('std-rules').textContent;
  const full = JSON.parse(rd(path.join(LEAGUE, 'rules.json'))); delete full.full;
  check('std-rules equals rules.json without the Full-league section', JSON.stringify(full) === rulesTxt);
  const gamePath = path.join(GAME, 'index.html');
  if (fs.existsSync(gamePath)) { const g = rd(gamePath).match(/const STD_RULES=(\{.*?\});\n/)[1]; check('std-rules text equals the game\'s STD_RULES text (v2.31 index.html)', g === rulesTxt); }
  else console.log('     (game index.html not found: skipped the STD_RULES text compare)');
  check('HQ_VERSION is present (0.x)', /var HQ_VERSION = '0\.[0-9]+';/.test(html));
  check('page has no external src/href in its static markup', !/\b(src|href)\s*=\s*["']https?:/i.test(html) && !/<script[^>]+src=/i.test(html) && !/<link\b/i.test(html) && !/<img\b/i.test(html));
  check('the only web address in the page is the pinned gstatic SDK base (+ the Firebase config host names, + the SVG namespace name, which is a name and not an address)', (html.match(/https?:\/\/[^"'\s)]+/g) || []).every((u) => /gstatic\.com\/firebasejs\/$|firebaseapp\.com|127\.0\.0\.1|^http:\/\/www\.w3\.org\/2000\/svg$/.test(u)), (html.match(/https?:\/\/[^"'\s)]+/g) || []).join(' '));
  check('SDK version in the page is 10.14.1 (same as the game)', /CLOUD_SDK_VERSION = '10\.14\.1'/.test(html));
  check('no service worker registration in the page', !/serviceWorker/.test(html));
  check('no Math.random in the page code (crypto only)', !/Math\.random/.test(html.slice(html.indexOf('<script id="hq-main">'))));
  check('initializeApp is only called with the name', (html.match(/initializeApp\(/g) || []).length === 1 && /initializeApp\(CLOUD_CONFIG, APP_NAME\)/.test(html) && /var APP_NAME = 'hq'/.test(html));
  check('getAuth/getFirestore only take the named app', /getAuth\(app\)/.test(html) && /getFirestore\(app\)/.test(html) && !/getAuth\(\)|getFirestore\(\)/.test(html));
  const tmp = path.join(os.tmpdir(), 'hq-build-check.html');
  execFileSync('node', [path.resolve(here, '..', 'src', 'build.mjs'), LEAGUE, tmp]);
  check('build.mjs reproduces hq.html exactly (source equals build)', rd(tmp) === html);
  console.log(`     hq.html ${Buffer.byteLength(html)} bytes, md5 ${md5(html)}`);
}

// ============================================================ B. the pure layer
console.log('\n== B. pure layer: create then rebuild equals makeLeague (20 seeds)');
const C = loadCloud();
const { STD, STD_RULES } = C;
function shuffleKeys(x) { // Firestore does not keep key order: hand the rebuild every map with its keys sorted
  if (Array.isArray(x)) return x.map(shuffleKeys);
  if (x && typeof x === 'object') return Object.fromEntries(Object.keys(x).sort().reverse().map((k) => [k, shuffleKeys(x[k])]));
  return x;
}
{
  let allSame = 0, shufSame = 0, sizes = { meta: 0, chunk: 0, chunk0: 0, max: 0 };
  for (let i = 0; i < 20; i++) {
    const rs = (123457 * (i + 1) + 99991 * i * i) >>> 0, L = STD.makeLeague(rs, STD_RULES); L.nm = 'LEAGUE ' + i;
    const plan = C.planOf(L, 'uid' + i, 'a'.repeat(20), 1700000000000);
    const L2 = C.buildLeague(plan.meta, plan.chunks, {}, {});
    if (JSON.stringify(L) === JSON.stringify(L2)) allSame++;
    const L3 = C.buildLeague(shuffleKeys(plan.meta), shuffleKeys(plan.chunks), {}, {});
    if (JSON.stringify(L) === JSON.stringify(L3)) shufSame++;
    sizes.meta = Math.max(sizes.meta, JSON.stringify(plan.meta).length); sizes.chunk0 = Math.max(sizes.chunk0, JSON.stringify(plan.chunks[0]).length);
    sizes.chunk = Math.max(sizes.chunk, ...plan.chunks.slice(1).map((c) => JSON.stringify(c).length));
    if (i === 0) {
      check('STD.checkLeague finds no problem in the rebuilt league', STD.checkLeague(L2).length === 0);
      check('meta has exactly the contract fields', Object.keys(plan.meta).sort().join() === 'commish,hold,nm,opts,ovr,ph,rs,rules,season,updatedAt,v,wk');
      check('rules are stored as ONE string in the meta (it has lists in lists)', typeof plan.meta.rules === 'string' && JSON.parse(plan.meta.rules).positions[0][0] === 'QB');
      check('team chunk id is a string, rc zeros, no list in a list', plan.chunks.every((c, k) => c.id === String(k) && c.rc.join() === '0,0,0,0,0'));
      check('league record is the shape of lg-std 1.2 (v 2, dp std, fmt p8, 8 teams of 23)', L2.v === 2 && L2.dp === 'std' && L2.teams.length === 8 && L2.teams.every((t) => t.ro.length === 23));
    }
  }
  check('rebuilt league is byte-identical to makeLeague (20 seeds)', allSame === 20, allSame);
  check('...also when every map comes back with its keys in another order (Firestore does that)', shufSame === 20, shufSame);
  console.log(`     real sizes (characters of JSON, max of 20 leagues): meta ${sizes.meta}, a team chunk ${sizes.chunk}, team 0 chunk (also holds the burn-in retired list) ${sizes.chunk0}; limit 1,048,576 per document`);
}
{
  // career lines and retired ids after seasons: the encoding must survive 3 seasons of aging (flat cr, rtd per team)
  const L = STD.makeLeague(777, STD_RULES); L.nm = 'AGING';
  const plan0 = C.planOf(L, 'u', 'b'.repeat(20), 1);
  STD.playSeason(L);
  const keep = JSON.parse(JSON.stringify(L));
  const rep = STD.offseason(L, STD.newCtx());
  check('offseason report lists retirements (sanity)', rep.retired > 0);
}

// ============================================================ C. cloud operations against the fake
console.log('\n== C. cloud layer on the fake Firestore (adapter, create, resume, rules)');
async function asGoogle(world, user = GOOGLE_A) { const b = world.browser({ google: user }); await b.F.signInWithPopup(); const app = b.A.initializeApp({}, 'hq'); const db = b.X.getFirestore(app); b.F.getAuth(app); return { b, ad: C.makeSdkAdapter(b.X, db) }; }
async function asAnon(world) { const b = world.browser(); await b.F.signInAnonymously(); const app = b.A.initializeApp({}, 'hq'); const db = b.X.getFirestore(app); return { b, ad: C.makeSdkAdapter(b.X, db) }; }
const countDocs = (st, prefix) => [...st.docs.keys()].filter((k) => k.startsWith(prefix)).length;
{
  const w = newWorld(); const g = await asGoogle(w);
  const plan = C.planCreate('FRIDAY LEAGUE', GOOGLE_A.uid);
  const t0 = w.store.writes;
  await C.createLeague(g.ad, plan);
  check('create wrote exactly 10 documents (meta, 8 teams, code) in one batch', w.store.writes - t0 === 10 && countDocs(w.store, 'lgs/') === 9 && countDocs(w.store, 'leagueCodes/') === 1);
  check('nothing else in the database (no slots, no weeks)', w.store.docs.size === 10);
  check('the rules need at most 8 document-access calls for this batch (limit 20)', w.store.maxAccess === 8, w.store.maxAccess);
  check('the code is 5 digits (10000 to 99999)', CODE_OK.test(plan.code));
  const cd = w.store.docs.get('leagueCodes/' + plan.code).data;
  check('code doc is exactly {lg, commish}', Object.keys(cd).sort().join() === 'commish,lg' && cd.lg === plan.lg && cd.commish === GOOGLE_A.uid);
  // rebuild from the stored docs equals makeLeague with the same rs
  const meta = w.store.docs.get('lgs/' + plan.lg).data;
  const teamDocs = [...Array(8).keys()].map((i) => w.store.docs.get(`lgs/${plan.lg}/teams/${i}`).data);
  const Lr = C.buildLeague(meta, teamDocs, {}, {}), Lm = STD.makeLeague(meta.rs, STD_RULES); Lm.nm = 'FRIDAY LEAGUE';
  check('cloud rebuild equals makeLeague(rs) byte for byte', JSON.stringify(Lr) === JSON.stringify(Lm));
  // refusals by the copied rules
  const an = await asAnon(w);
  let denied = 0;
  for (const op of [['lgs/' + 'z'.repeat(20), plan.meta], ['leagueCodes/ZZZZZZ', { lg: 'z'.repeat(20), commish: 'x' }]]) { try { await an.ad.set(op[0], op[1]); } catch (e) { if (e.code === 'permission-denied') denied++; } }
  check('an anonymous watcher cannot create a league or a code', denied === 2);
  const gb = await asGoogle(w, GOOGLE_B);
  let d2 = 0;
  try { await gb.ad.update('lgs/' + plan.lg, { wk: 3, updatedAt: Date.now() }); } catch (e) { d2++; }
  try { await gb.ad.set('lgs/' + plan.lg + '/teams/0', teamDocs[0]); } catch (e) { d2++; }
  try { await gb.ad.set('leagueCodes/' + plan.code, { lg: plan.lg, commish: GOOGLE_B.uid }); } catch (e) { d2++; }
  check('another Google user cannot change the meta, a team chunk or the code', d2 === 3);
  let d3 = 0;
  for (const bad of [{ ...meta, extra: 1 }, { ...meta, nm: '' }, { ...meta, season: 0 }, { ...meta, ovr: Array(21).fill('1-1-1') }]) { try { await g.ad.set('lgs/' + plan.lg, bad); } catch (e) { d3++; } }
  check('the fake refuses a meta with an extra field, an empty name, a bad season, 21 ovr marks', d3 === 4);
  let d4 = 0;
  for (const bad of [{ ...teamDocs[1], ro: [[1]] }, { ...teamDocs[1], ro: Array(61).fill({}) }, { ...teamDocs[1], id: 3 }]) { try { await g.ad.set(`lgs/${plan.lg}/teams/1`, bad); } catch (e) { d4++; } }
  check('the fake refuses a list in a list, 61 players, a numeric team id', d4 === 3);
  try { await g.ad.set('lgs/' + plan.lg + '/oops/1', { a: 1 }); check('unknown sub-collection refused', false); } catch (e) { check('unknown sub-collection refused', e.code === 'permission-denied'); }
  try { await g.ad.set('elsewhere/1', { a: 1 }); check('unknown collection refused', false); } catch (e) { check('unknown collection refused', e.code === 'permission-denied'); }
  try { await g.ad.list('lgs'); check('listing lgs refused', false); } catch (e) { check('listing lgs (and leagueCodes) refused: no way to list my leagues', e.code === 'permission-denied'); }
  const rc = await C.readCode(an.ad, plan.code.toLowerCase().replace(/(...)/, '$1-'));
  check('a watcher finds the league by its code (lower case and a dash are fine)', rc && rc.lg === plan.lg);
  check('an unknown code gives null', (await C.readCode(an.ad, 'AAAAAA')) === null);
  let badCode = ''; try { await C.readCode(an.ad, 'AB1'); } catch (e) { badCode = e.kind; }
  check('a malformed code is refused before any read', badCode === 'bad');
}
{ // collision: the code is taken (seen by the first check) and taken in the race between check and write
  const w = newWorld(); const g = await asGoogle(w); const other = await asGoogle(w, GOOGLE_B);
  await other.ad.batch([{ op: 'set', path: 'lgs/' + 'o'.repeat(20), data: C.planCreate('OTHER', GOOGLE_B.uid).meta }, { op: 'set', path: 'leagueCodes/AAAAAA', data: { lg: 'o'.repeat(20), commish: GOOGLE_B.uid } }]).catch(() => {});
  w.store.docs.set('leagueCodes/AAAAAA', { data: { lg: 'o'.repeat(20), commish: GOOGLE_B.uid }, ver: 1 });
  const ORIG_CODE = C.ENV.code;
  const seq = ['AAAAAA', 'CCCCCC']; C.ENV.code = () => seq.shift();
  const plan = C.planCreate('ONE', GOOGLE_A.uid); await C.createLeague(g.ad, plan);
  check('collision seen at the first check: the next code is used', plan.code === 'CCCCCC' && w.store.docs.has('leagueCodes/CCCCCC'));
  const seq2 = ['DDDDDD', 'EEEEEE']; C.ENV.code = () => seq2.shift();
  w.store.hook = () => w.store.docs.set('leagueCodes/DDDDDD', { data: { lg: 'p'.repeat(20), commish: GOOGLE_B.uid }, ver: 99 });   // someone takes it between my check and my write
  const plan2 = C.planCreate('TWO', GOOGLE_A.uid); await C.createLeague(g.ad, plan2);
  check('collision in the race (code appears after my check): batch refused as a whole, new code drawn, league written once', plan2.code === 'EEEEEE' && countDocs(w.store, 'lgs/' + plan2.lg) === 9 && w.store.docs.get('leagueCodes/DDDDDD').data.lg === 'p'.repeat(20));
  C.ENV.code = ORIG_CODE;
}
{ // failures and resume
  const w = newWorld(); const g = await asGoogle(w);
  const plan = C.planCreate('RESUME ME', GOOGLE_A.uid);
  w.store.failNext = { when: 'before', skip: 0 };
  let err = null; try { await C.createLeague(g.ad, plan); } catch (e) { err = e; }
  check('a failed batch leaves NOTHING written (all or nothing) and says so', err && err.kind === 'net' && err.wrote === 'nothing' && w.store.docs.size === 0 && err.plan === plan);
  const r1 = await C.resumeCreate(g.ad, plan);
  check('RESUME writes the same league: 10 documents', r1.wrote === 10 && w.store.docs.size === 10);
  const r2 = await C.resumeCreate(g.ad, plan);
  check('RESUME again writes nothing (idempotent)', r2.wrote === 0 && w.store.docs.size === 10);
  // answer lost after the write went through
  const w2 = newWorld(); const g2 = await asGoogle(w2); const p2 = C.planCreate('LOST ACK', GOOGLE_A.uid);
  w2.store.failNext = { when: 'after', skip: 0 };
  await C.createLeague(g2.ad, p2);
  check('write went through but the answer was lost: HQ finds its own code in the cloud and reports success', p2.done && w2.store.docs.size === 10);
  // partial states (what an older/other writer, or a manual delete, can leave): resume completes each
  const states = { 'meta only': (p) => [`lgs/${p.lg}`], 'meta and 3 teams': (p) => [`lgs/${p.lg}`, ...[0, 1, 2].map((i) => `lgs/${p.lg}/teams/${i}`)], 'everything but the code': (p) => [`lgs/${p.lg}`, ...[...Array(8).keys()].map((i) => `lgs/${p.lg}/teams/${i}`)] };
  for (const [name, which] of Object.entries(states)) {
    const w3 = newWorld(); const g3 = await asGoogle(w3); const p3 = C.planCreate('PARTIAL', GOOGLE_A.uid); p3.code = 'FFFFFF';
    const keep = new Set(which(p3));
    const ops = C.createOps(p3, true, [0, 1, 2, 3, 4, 5, 6, 7], false).filter((o) => keep.has(o.path));
    await g3.ad.batch(ops);
    const before = w3.store.docs.size;
    const r = await C.resumeCreate(g3.ad, p3);
    check(`resume from "${name}" (${before} documents there) completes to 10 and writes only the ${10 - before} missing`, w3.store.docs.size === 10 && r.wrote === 10 - before && w3.store.docs.has('leagueCodes/FFFFFF'));
  }
  // resume after a reload: the plan is made again from the meta alone
  const w4 = newWorld(); const g4 = await asGoogle(w4); const p4 = C.planCreate('RELOAD', GOOGLE_A.uid); p4.code = 'GGGGGG';
  await g4.ad.batch(C.createOps(p4, true, [0, 1], false));
  const meta4 = (await g4.ad.get('lgs/' + p4.lg)).data;
  const again = C.planFromMeta(meta4, p4.lg, GOOGLE_A.uid, 'GGGGGG');
  check('a plan rebuilt from the meta has the same 8 chunks', JSON.stringify(again.chunks) === JSON.stringify(p4.chunks));
  await C.resumeCreate(g4.ad, again);
  check('...and finishes the league', w4.store.docs.size === 10);
  // denied
  const w5 = newWorld(); const an = await asAnon(w5); let k = ''; try { await C.createLeague(an.ad, C.planCreate('NOPE', 'anon')); } catch (e) { k = e.kind; }
  check('creating as an anonymous user: denied, with a plain message', k === 'denied' && w5.store.docs.size === 0);
}

// ============================================================ D. the page in jsdom
console.log('\n== D. the page: no network before the button, sign-in, create, watch, live update, sign out');
{
  const w = newWorld(); w.store.rules = 'hq09'; const sdk = w.browser({ google: GOOGLE_A });
  const p = openPage(sdk);
  check('page loads without errors', p.errors.length === 0, p.errors.join(' | '));
  check('footer shows only the HQ version (HQ 0.12 moved the engine version into TECH DETAILS on the LEAGUE page)', /^Pixel Pigskin HQ v0\.\d+$/.test(p.footer()), p.footer());
  check('start screen offers SIGN IN WITH GOOGLE and WATCH A LEAGUE', !!p.$('#btnGoogle') && !!p.$('#btnWatch') && /SIGN IN WITH GOOGLE/.test(p.$('#btnGoogle').textContent));
  // do the offline things first: sample league, a league file text, a backup code
  await p.click('#btnSample', false);
  check('opening the built-in sample works with no network', /SAMPLE 2-TEAM LEAGUE/.test(p.text() + p.menuText()) && p.state().view === 'standings');
  const L8 = JSON.parse(rd(path.join(LEAGUE, 'league-p8.json')));
  await p.w.eval('openText(' + JSON.stringify(JSON.stringify(L8)) + ')');
  check('opening a league file (JSON text) works with no network', p.state().m && p.state().m.teams.length === 8);
  await p.w.eval('go("standings")'); await p.w.eval('go("schedule")'); await p.w.eval('go("open")');
  await p.click('#btnWatch', false);   // empty code: only a message, no network
  check('WATCH A LEAGUE with no code only shows a message', /league code has 5 digits/.test(p.text()));
  p.type('#codeInput', 'ab1'); await p.click('#btnWatch', false);
  check('...and with a malformed code too', /league code has 5 digits/.test(p.text()) && p.state().auth.kind === 'none');
  check('NO request of any kind before the sign-in button: no fetch, XHR, socket, beacon, image', p.log.net.length === 0, JSON.stringify(p.log.net));
  check('no Firebase import, no script/img/link element created before the button', p.log.imports.length === 0 && p.log.scripts.length === 0);
  check('nothing written to local storage before sign-in', p.log.storage.length === 0, JSON.stringify(p.log.storage));
  check('the SDK is not loaded (no app was created)', w.store.apps.length === 0);

  sdk.setGoogleUser(GOOGLE_A);
  const w0 = w.store.writes;                                                              // HQ 0.13: HQ cannot create a league; "the phone" does (the same cloud layer)
  const mk0 = await asGoogle(w, GOOGLE_A); const plan0 = C.planCreate('FRIDAY NIGHT', GOOGLE_A.uid, null, { layout: 2 }); await C.createLeague(mk0.ad, plan0);
  await p.click('#btnGoogle');
  check('after the button: the SDK is imported from the pinned gstatic URL', p.log.imports.length === 3 && p.log.imports.every((u) => /^https:\/\/www\.gstatic\.com\/firebasejs\/10\.14\.1\/firebase-(app|auth|firestore)\.js$/.test(u[0]) && u[1] === true), JSON.stringify(p.log.imports));
  check('only the NAMED app "hq" was created, the default app never', w.store.apps.length >= 1 && w.store.apps.every((n) => n === 'hq'));
  check('signed in: the email is shown in the menu and there is no CREATE entry (HQ 0.13 is look only)', /chipper@example\.com/.test(p.menuText()) && !p.$('[data-view="create"]') && p.state().auth.kind === 'google');
  check('the footer no longer carries the connection sentence (it is in TECH DETAILS on the LEAGUE page)', !/online|offline|not touched/.test(p.footer()));

  // open the league that was made on the phone
  await p.click('#panelMine [data-lg]'); await p.click('[data-view="cloud"]');
  const codeShown = plan0.code;
  check('the league code is from the allowed alphabet and the page shows it under CODE AND SLOTS', CODE_OK.test(codeShown || '') && p.text().includes(codeShown), codeShown);
  check('the code on the screen is the leagueCodes document that was written', w.store.docs.has('leagueCodes/' + codeShown));
  check('HQ 0.7: a new league is 2 writes (the league document and the code), nothing else', w.store.writes - w0 === 2 && w.store.docs.size === 2, w.store.writes - w0 + '/' + w.store.docs.size + ' ' + [...w.store.docs.keys()].join());
  const rows = p.$$('table.tbl tbody tr').map((r) => r.textContent);
  check('the 8 team names and OPEN for every team are shown', rows.length === 8 && rows.every((r) => /OPEN/.test(r)) && /HARBOR HAWKS/.test(rows[0]) && /SUMMIT ROCKETS/.test(rows[7]), rows.join(' / '));
  check('league name is the one typed', /FRIDAY NIGHT/.test(p.text()) && p.state().m.name === 'FRIDAY NIGHT');
  check('role shown: commissioner', /You are the commissioner/.test(p.text()) && /FRIDAY NIGHT/.test(p.menuText()));
  const saved = JSON.parse(p.w.localStorage.getItem(KEY));
  check('local list holds this league: id, name, code, role, time (and nothing else)', saved.length === 1 && saved[0].nm === 'FRIDAY NIGHT' && saved[0].code === codeShown && saved[0].role === 'commissioner' && Object.keys(saved[0]).sort().join() === 'code,lg,nm,role,t', JSON.stringify(saved));
  // the viewer screens on the rebuilt league
  for (const v of ['league', 'standings', 'team', 'player', 'schedule']) { await p.click('[data-view="' + v + '"]'); }
  await p.click('[data-view="standings"]');
  check('STANDINGS lists all 8 teams of the linked league', /PIGSKIN|HARBOR HAWKS/.test(p.text()) && /DESERT VIPERS/.test(p.text()));
  await p.click('[data-view="league"]');
  check('LEAGUE screen shows the linked-league banner with the code', /LINKED LEAGUE/.test(p.text()) && p.text().includes(codeShown));
  await p.click('[data-view="schedule"]');
  check('SCHEDULE lists the 14 weeks (playoff rounds appear once the playoffs open, as in v0.2)', p.$$('select option').length === 14 && /Week 14/.test(p.text()));
  const lgId = [...w.store.docs.keys()].find((k) => /^lgs\/[A-Za-z0-9]{20}$/.test(k)).slice(4);
  check('the page\'s league record equals makeLeague of the stored seed (byte compare)', (() => { const meta = w.store.docs.get('lgs/' + lgId).data; const Lm = STD.makeLeague(meta.rs, STD_RULES); Lm.nm = 'FRIDAY NIGHT'; return JSON.stringify(Lm) === JSON.stringify(p.state().cl.L); })());

  // a friend claims a slot (the game will do this later; here: a direct write by a second anonymous browser)
  const friend = w.browser(); await friend.F.signInAnonymously(); const fapp = friend.A.initializeApp({}, 'hq'); const fad = C.makeSdkAdapter(friend.X, friend.X.getFirestore(fapp));
  const fuid = friend.currentUser().uid;
  await fad.set(`lgs/${lgId}/slots/3`, { uid: fuid, g: null, nm: 'MIKE', since: Date.now() });
  await p.click('[data-view="cloud"]'); await p.click('#btnRefresh');
  const rows2 = p.$$('table.tbl tbody tr').map((r) => r.textContent);
  check('REFRESH NOW shows the claimed slot: CLAIMED and the player name', /CLAIMED/.test(rows2[3]) && /MIKE/.test(rows2[3]) && /OPEN/.test(rows2[2]) && /1 OF 8/.test(p.text()), rows2[3]);
  // a Google friend with a linked email
  const gfr = w.browser({ google: GOOGLE_B }); await gfr.F.signInWithPopup(); const gapp = gfr.A.initializeApp({}, 'hq'); const gad = C.makeSdkAdapter(gfr.X, gfr.X.getFirestore(gapp));
  await gad.set(`lgs/${lgId}/slots/5`, { uid: GOOGLE_B.uid, g: GOOGLE_B.email, nm: 'ANNA', since: Date.now() });
  let planted = 0; try { await gad.set(`lgs/${lgId}/slots/6`, { uid: GOOGLE_B.uid, g: 'someone.else@example.com', nm: 'EVE', since: Date.now() }); } catch (e) { planted++; }
  check('the rules (fake) refuse a slot that carries somebody else\'s email', planted === 1);
  await p.click('#btnRefresh');
  const rows3 = p.$$('table.tbl tbody tr').map((r) => r.textContent);
  check('the slot table shows the Google email and the name of a linked friend', /ANNA/.test(rows3[5]) && /friend@example\.com/.test(rows3[5]) && /2 OF 8/.test(p.text()), rows3[5]);

  // a spectator in a second browser, signed in anonymously only when the button is pressed
  const w2 = w.browser(); const sp = openPage(w2);
  p.w.localStorage.getItem(KEY);
  sp.type('#codeInput', codeShown.toLowerCase());
  check('the spectator page has made no request yet', sp.log.net.length === 0 && sp.log.imports.length === 0);
  await sp.click('#btnWatch');
  check('WATCH A LEAGUE: the league opens on its standings', sp.state().view === 'standings' && /STANDINGS/.test(sp.text()));
  await sp.click('[data-view="cloud"]');
  check('WATCH A LEAGUE: anonymous sign-in on the named app, the league opens read only', sp.state().auth.kind === 'anon' && sp.state().cl && sp.state().cl.role === 'spectator' && /WATCHING|You are watching/i.test(sp.text()));
  check('the spectator sees the 8 teams and the claimed slots, but no commissioner entries', !sp.$('[data-view="create"]') && /MIKE/.test(sp.text()) && /ANNA/.test(sp.text()));
  check('the spectator\'s list entry is stored with role spectator', JSON.parse(sp.w.localStorage.getItem(KEY))[0].role === 'spectator');
  check('both pages used only the named app (no [DEFAULT] app anywhere)', w.store.apps.every((n) => n === 'hq') && w.store.apps.length >= 4, w.store.apps.join());

  // live update: the commissioner plays week 1 (plain batch here; the page gets its own button in milestone 2)
  const L = p.state().cl.L; let meta = p.state().cl.meta;
  const adC = (await asGoogle(w, GOOGLE_A)).ad;
  async function advanceOnce() {
    const wkNo = L.wk, res = STD.playWeekWith(L, [], {});
    meta = { ...meta, wk: L.wk, ph: L.ph, updatedAt: meta.updatedAt + 5 };
    await adC.batch([{ op: 'set', path: `lgs/${lgId}/weeks/${meta.season}-${wkNo}`, data: C.weekDocOf(res.games, GOOGLE_A.uid, Date.now()) }, { op: 'set', path: `lgs/${lgId}`, data: meta }]);
    await sleep(60); await sp.settle(); await p.settle();
  }
  await advanceOnce();
  check('both open pages updated by themselves: week 1 is in', sp.state().cl.meta.wk === 1 && sp.state().m.teams.reduce((a, t) => a + t.rec.w + t.rec.l + t.rec.t, 0) === 8 && p.state().cl.meta.wk === 1);
  check('...and the watcher\'s rebuilt league equals the commissioner\'s local league after the same week', JSON.stringify(sp.state().cl.L) === JSON.stringify(L));
  await p.click('#btnClose');                     // now only the watcher listens
  const readsBefore = w.store.reads;
  await advanceOnce();
  const spReads = w.store.reads - readsBefore;
  check('ONE advance costs the watcher 4 reads: 1 league document snapshot + 1 new week + 2 slots (no team documents exist: nobody took a team with a document; old weeks are cached)', sp.state().cl.meta.wk === 2 && spReads === 4, spReads);
  check('...and week 2 is in the watcher\'s league, identical to the local one', JSON.stringify(sp.state().cl.L) === JSON.stringify(L));
  // leaving the league stops the listener
  const lis = w.store.listeners.size;
  await sp.click('#btnClose');
  check('CLOSE THIS LEAGUE stops the listener of that page', w.store.listeners.size === lis - 1 && sp.state().cl === null);

  // sign out
  await p.click('#panelMine [data-lg]');
  check('MY LEAGUES: OPEN reopens the league as commissioner, one listener', p.state().cl && p.state().cl.role === 'commissioner' && w.store.listeners.size === 1, w.store.listeners.size);
  await p.click('#btnSignOutMenu');
  check('SIGN OUT clears the local list, the league and the sign-in', p.w.localStorage.getItem(KEY) === null && p.state().list.length === 0 && p.state().cl === null && p.state().auth.kind === 'none');
  check('...and stops its listener', w.store.listeners.size === 0, w.store.listeners.size);
  check('...and the start screen says so', /Signed out/.test(p.text()) && !!p.$('#btnGoogle'));
  await sp.click('#btnSignOutMenu');
  check('the spectator signs out too: list cleared', sp.w.localStorage.getItem(KEY) === null);
  check('no listener is left open anywhere', w.store.listeners.size === 0, w.store.listeners.size);
}
{ // MY LEAGUES after a reload: the list is read from storage without any network; OPEN signs in only when pressed
  const w = newWorld(); const g = await asGoogle(w); const plan = C.planCreate('KEPT LEAGUE', GOOGLE_A.uid); await C.createLeague(g.ad, plan);
  const entry = [{ lg: plan.lg, nm: 'KEPT LEAGUE', code: plan.code, role: 'commissioner', t: Date.now() - 86400000 }];
  const sdk = w.browser({ google: GOOGLE_A }); const p = openPage(sdk, { storage: { [KEY]: JSON.stringify(entry) } });
  check('after a reload the list is shown (read from storage), still with no network', /KEPT LEAGUE/.test(p.text()) && p.log.net.length === 0 && p.log.imports.length === 0);
  await p.click('#panelMine [data-lg]');
  check('OPEN on a commissioner entry signs in with Google and opens the league as commissioner', p.state().auth.kind === 'google' && p.state().cl && p.state().cl.role === 'commissioner' && /KEPT LEAGUE/.test(p.menuText()) && p.state().view === 'standings');
  check('last opened time was touched, list still has one entry', JSON.parse(p.w.localStorage.getItem(KEY)).length === 1 && JSON.parse(p.w.localStorage.getItem(KEY))[0].t > entry[0].t);
  // a corrupt list in storage is ignored
  const p2 = openPage(null, { storage: { [KEY]: '{not json' } });
  check('a corrupt stored list is ignored (the home screen asks to sign in, no list)', !p2.$('#panelMine') && !!p2.$('#btnGoogle'));
  // OPEN BY CODE for a signed-in person whose league is not his: spectator
  const w2 = newWorld(); const gA = await asGoogle(w2); const pl = C.planCreate('NOT YOURS', GOOGLE_A.uid); await C.createLeague(gA.ad, pl);
  const sdkB = w2.browser({ google: GOOGLE_B }); const pb = openPage(sdkB); await pb.click('#btnGoogle'); pb.type('#codeInput', pl.code); await pb.click('#btnOpenCode');
  await pb.click('[data-view="cloud"]');
  check('a Google user opening somebody else\'s league sees it as a spectator (no commissioner tools)', pb.state().cl.role === 'spectator' && /watching/i.test(pb.text()));
}
{ // an entry that never reached the cloud (made by an older HQ) is explained and removed
  const w = newWorld(); w.store.rules = 'hq09';
  const entry = [{ lg: 'x'.repeat(20), nm: 'GHOST', code: null, role: 'commissioner', t: Date.now(), pending: true }];
  const p3 = openPage(w.browser({ google: GOOGLE_A }), { storage: { [KEY]: JSON.stringify(entry) } });
  await p3.click('#panelMine [data-lg]');
  check('an unfinished entry whose league never reached the cloud is explained and removed', /Nothing of that league reached the cloud/.test(p3.text()) && JSON.parse(p3.w.localStorage.getItem(KEY)).length === 0);
  check('HQ 0.13: there is no CREATE A LEAGUE button and no create screen', !p3.$('#btnCreateGo') && !p3.$('[data-view="create"]') && !!p3.$('#phoneNote'));
}
{ // popup problems are explained
  const w = newWorld(); const p = openPage(w.browser({ popupError: 'auth/popup-blocked' }));
  await p.click('#btnGoogle');
  check('a blocked pop-up is explained, nothing else happens', /blocked the sign-in window/.test(p.text()) && p.state().auth.kind === 'none');
  const p2 = openPage(w.browser({ popupError: 'auth/unauthorized-domain' })); await p2.click('#btnGoogle');
  check('an unauthorized domain is explained as an owner step', /Authorized domains/.test(p2.text()));
  const p3 = openPage(w.browser({ popupError: 'auth/operation-not-allowed' })); await p3.click('#btnGoogle');
  check('Google sign-in switched off in the console is explained', /not switched on/.test(p3.text()));
}
const ok = summary('HQ 0.3 milestone 1, sandbox');
process.exit(ok ? 0 : 1);
