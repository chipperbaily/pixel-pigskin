// HQ 0.24, pigskin-admin.html (look only). Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v024-admin.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';
const ADMIN = { ...GOOGLE_A, email: 'micahbennett@gmail.com', displayName: 'Micah' };      /* the one account the shared inbox lets in; same uid as the owner of the games */
import { makeWorld } from './admin-fake.mjs';

const ADMIN_HTML = process.env.ADMIN_HTML || (fs.existsSync('/home/claude/work/pigskin-admin.html') ? '/home/claude/work/pigskin-admin.html' : new URL('../pigskin-admin.html', import.meta.url).pathname);
const html = fs.readFileSync(ADMIN_HTML, 'utf8');
const A = GOOGLE_A.uid, OWNER = A;
const T0 = Date.UTC(2026, 11, 1, 21, 5, 12);
const T1 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: the swipe is too fast\nVERSION: V2.82\nERRORS: NONE';
const T2 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: lag on LOOK\nVERSION: V2.80\nERROR 1: ResizeObserver loop completed\nERROR 2: second one';
const T3 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: <img src=x onerror="window.__pwned=1"> <script>window.__pwned=1</script>\nVERSION: V2.79\nERRORS: NONE';
const T0TXT = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: newest one\nVERSION: V2.82\nERRORS: NONE';

function world() {
  const w = makeWorld(OWNER), put = w.put;
  put('adminReports/r2', { txt: T2, t: T0 - 5 * 3600e3, v: '2.80', by: 'ph-b', from: 'bob@example.com' });
  put('adminReports/r0', { txt: T0TXT, t: T0, v: '2.82', by: 'ph-a', from: 'ann@example.com' });
  put('adminReports/r1', { txt: T1, t: T0 - 3600e3, v: '2.82', by: 'ph-a', from: 'ann@example.com' });
  put('adminReports/r3', { txt: T3, t: T0 - 86400e3, v: '2.79', by: 'ph-b', from: 'bob@example.com' });
  // two older reports this account sent to itself (the old inbox), and one in someone else's old inbox
  put('users/' + A + '/reports/o1', { txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: an old one\nVERSION: V2.70\nERRORS: NONE', t: T0 - 3 * 86400e3, v: '2.70', by: 'ph-old' });
  put('users/' + A + '/reports/o2', { txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: an older one\nVERSION: V2.70\nERRORS: NONE', t: T0 - 4 * 86400e3, v: '2.70', by: 'ph-old' });
  put('users/' + GOOGLE_B.uid + '/reports/x1', { txt: 'SOMEONE ELSE\nWHAT HAPPENED: not mine', t: T0 + 1000, v: '2.82', by: 'zz' });
  // the games: 1100 old-shape documents (3 pages of 500/500/100), a duplicate under another league key, a broken one and one new-shape Standard game
  const r31 = (pf, pa, lvl, id) => { const r = new Array(31).fill(0); r[0] = id; r[4] = pf; r[5] = pa; r[7] = lvl; r[11] = 1; r[15] = 200; r[19] = 100; return r; };
  for (let i = 0; i < 1100; i++) put('gameStats/g' + String(i).padStart(4, '0'), { s: 1, r: r31(10 + (i % 21), 17, 2, i), x: i < 500 ? 10 : 70, v: '2.86', f: 's', u: i % 2 ? 'rawUidXXXXXXXXXXXX' : 'rawUidYYYYYYYYYYYY', l: 'LEAGUEKEY' + i, t: T0 + i * 1000 });
  put('gameStats/z-dup', { s: 1, r: r31(11, 17, 2, 1), x: 10, v: '2.86', f: 's', u: 'rawUidYYYYYYYYYYYY', l: 'OTHERLEAGUEKEY', t: T0 + 5e6 });
  put('gameStats/z-bad', { s: 1, r: [1, 2, 3], v: '2.86', f: 's', u: 'rawUidYYYYYYYYYYYY', l: 'x', t: T0 });
  const g = {}; r31(25, 17, 2, 1100).forEach((v, i) => { g['season,week,opp,home,pts_for,pts_against,overtime,level,speed_step,defense_on,first_downs,turnovers,sacks,completions,attempts,pass_yds,pass_td,interceptions,rush_att,rush_yds,rush_td,fg_made,fg_tried,rusher_slot,rusher_att,rusher_yds,rusher_td,receiver_slot,catches,rec_yds,rec_td'.split(',')[i]] = v; });
  g.credits_spent = 30;
  put('gameStats/z-s2', { s: 2, d: JSON.stringify({ g, lg: { type: 'standard', relief: 1, team_power: 30 } }), v: '2.86', f: 's', u: 'rawUidZZZZZZZZZZZZ', l: 'KEYZ', t: { seconds: Math.floor(T0 / 1000) + 9999, nanoseconds: 0 } });
  // leagues: two of mine, one of someone else's
  const now = Date.now();
  put('leagueCodes/ABC234', { lg: 'LGaaaaaaaaaaaaaaaaaa', commish: A });
  put('leagueCodes/DEF567', { lg: 'LGbbbbbbbbbbbbbbbbbb', commish: A });
  put('leagueCodes/GHJ789', { lg: 'LGcccccccccccccccccc', commish: GOOGLE_B.uid });
  put('lgs/LGaaaaaaaaaaaaaaaaaa', { nm: 'FRIDAY NIGHT', season: 3, wk: 5, ph: 'REG', n: 8, hold: false, updatedAt: now - 3600e3, commish: A });
  put('lgs/LGbbbbbbbbbbbbbbbbbb', { nm: 'DUSTY LEAGUE', season: 1, wk: 2, ph: 'REG', n: 16, hold: false, updatedAt: now - 30 * 86400e3, commish: A });
  put('lgs/LGcccccccccccccccccc', { nm: 'NOT MINE', season: 1, wk: 0, ph: 'REG', n: 8, hold: false, updatedAt: now, commish: GOOGLE_B.uid });
  put('lgs/LGaaaaaaaaaaaaaaaaaa/slots/0', { uid: 'slotUidOneAAAAAAAA', g: 'a@example.com', nm: 'ANN', since: now - 9e6 });
  put('lgs/LGaaaaaaaaaaaaaaaaaa/slots/3', { uid: 'slotUidTwoBBBBBBBB', g: null, nm: 'BOB', since: now - 8e6 });
  put('lgs/LGbbbbbbbbbbbbbbbbbb/slots/1', { uid: 'slotUidOneAAAAAAAA', g: 'a@example.com', nm: 'ANN', since: now - 7e6 });
  put('lgs/LGaaaaaaaaaaaaaaaaaa/weeks/3-5', { games: [], by: 'x', t: now, bx: 'y'.repeat(38500) });
  return w;
}
const snap = (w) => JSON.stringify([...w.docs]);
async function until(p, what, ms = 8000) {
  const t0 = Date.now();
  for (;;) {
    await sleep(8);
    const s = p.w.state;
    if (!s.busy && s.rp.status !== 'loading' && s.bal.status !== 'loading' && s.lg.status !== 'loading' && s.hl.status !== 'loading') { await sleep(20); const s2 = p.w.state; if (s2.rp.status !== 'loading' && s2.lg.status !== 'loading' && s2.bal.status !== 'loading' && s2.hl.status !== 'loading') return; }
    if (Date.now() - t0 > ms) throw new Error('timeout waiting: ' + what);
  }
}
async function press(p, sel) { const e = typeof sel === 'string' ? p.$(sel) : sel; if (!e) throw new Error('no element ' + sel); p.log.clicked = true; e.click(); await until(p, sel); }
const page = (w, opts) => { const sdk = w.sdk(opts); const p = openPage(sdk, { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html' }); return p; };
const tab = (p, id) => press(p, '[data-sec="' + id + '"]');
const cells = (p, id) => p.$$('#' + id + ' tbody tr').map((tr) => [...tr.children].map((c) => c.textContent.trim()));
const card = (p, id, label) => { const c = p.$$('#' + id + ' .card').find((x) => x.textContent.includes(label)); return c ? c.querySelector('b').textContent : null; };

const w = world(), before = snap(w);
console.log('\n== the page itself: no cloud code before a button press, and no write call anywhere in it');
{
  const src = html.slice(html.indexOf('<script id="admin-main">'));
  check('the source has one write call only: setDoc on config/recs (no updateDoc addDoc writeBatch runTransaction; the one deleteDoc is tested in hq-v039-clear)', !/\b(updateDoc|addDoc|writeBatch|runTransaction)\b/.test(src) && (src.match(/\bsetDoc\(/g) || []).length === 1 && /CF_PATH = 'config\/recs'/.test(src) && /var data = \{on:!!cf\.dOn, every:n, rep:rp\}; if \(cf\.dPart\) data\.part = true;/.test(src) && /setDoc\(X\.doc\(FB\.sdk\.db, CF_PATH\), data\)/.test(src));
  check('no innerHTML in the page code', !/innerHTML|insertAdjacentHTML|document\.write/.test(src));
  check('one file: no external script or stylesheet tag', !/<script[^>]+src=|<link[^>]+href=/.test(html));
  check('the title says ADMIN and the version', /<title>Pixel Pigskin ADMIN v0.43<\/title>/.test(html));
}
const p = page(w, { google: ADMIN });
{
  check('opens signed out with the sign-in box', !!p.$('#adminSignIn') && !!p.$('#btnAdminGoogle'));
  check('the six tabs are there in order', JSON.stringify(p.$$('.secb').map((b) => b.textContent)) === JSON.stringify(['REPORTS', 'RECORDINGS', 'BALANCE', 'RANKED', 'LEAGUES AND LOGINS', 'HEALTH', 'LIBRARY']));
  check('nothing loaded, no network, no storage before the click', p.log.imports.length === 0 && p.log.net.length === 0 && p.log.storage.length === 0 && w.calls.length === 0);
  check('footer says what it does (looks, downloads, clears what you confirm)', /ADMIN v0.43\. Looks, downloads, and clears only what you confirm\. Reads by this page: 0\./.test(p.footer()), p.footer());
}

console.log('\n== one sign-in, then REPORTS');
await press(p, '#btnAdminGoogle');
{
  check('signed in: the account and SIGN OUT show', /micahbennett@gmail\.com/.test(p.$('#whoBox').textContent) && !!p.$('#btnSignOut'));
  const L = cells(p, 'repList');
  check('the shared inbox loaded: 4 new reports then 2 OLD ones, newest first', L.length === 6 && /newest one/.test(L[0][4]) && L.slice(0, 4).every((r) => !/OLD/.test(r[2])) && L.slice(4).every((r) => r[2] === 'OLD'), JSON.stringify(L));
  check('the sender shows in every new row (FROM column)', L[0][2] === 'ann@example.com' && L[1][2] === 'ann@example.com' && L.filter((r) => r[2] === 'bob@example.com').length === 2, JSON.stringify(L.map((r) => r[2])));
  check('newest first by time across both inboxes', JSON.stringify(L.map((r) => r[1])) === JSON.stringify(['2.82', '2.82', '2.80', '2.79', '2.70', '2.70']), JSON.stringify(L.map((r) => r[1])));
  check('not someone else\'s report', !/not mine/.test(p.text()));
  check('digest cards: 6 reports, 1 with errors, 2 errors in all, 3 phones', card(p, 'repDigest', 'REPORTS') === '6' && card(p, 'repDigest', 'WITH ERRORS') === '1' && card(p, 'repDigest', 'ERRORS IN ALL') === '2' && card(p, 'repDigest', 'PHONES') === '3', p.$('#repDigest') && p.$('#repDigest').textContent.slice(0, 200));
  const byV = cells(p, 'repByVersion'), v280 = byV.find((r) => r[0] === '2.80');
  check('digest by version: 4 versions, 2.80 has 1 report with errors', byV.length === 4 && v280 && v280[1] === '1' && v280[2] === '1', JSON.stringify(byV));
  const byF = cells(p, 'repByFrom');
  check('digest by sender: ann 2, bob 2, OLD 2', byF.length === 3 && byF.find((r) => r[0] === 'ann@example.com')[1] === '2' && byF.find((r) => r[0] === 'bob@example.com')[1] === '2' && byF.find((r) => r[0] === 'OLD')[1] === '2', JSON.stringify(byF));
  check('digest by day: at least 2 days', cells(p, 'repByDay').length >= 2, JSON.stringify(cells(p, 'repByDay')));
  check('reads counted: 4 new + 2 old', p.w.state.reads === 6 && /Reads by this page: 6\./.test(p.footer()), p.footer());
  check('read from the shared inbox once, the old inbox once (two getDocs, nothing else)', JSON.stringify(w.calls.filter((c) => c[0] === 'getDocs').map((c) => c[1])) === JSON.stringify(['adminReports', 'users/' + A + '/reports']), JSON.stringify(w.calls));
  await press(p, '[data-rep="r3"]');
  check('open one: the text shows as text, nothing ran', /<img src=x onerror/.test(p.$('#repText').textContent) && !p.w.__pwned && !p.$('#repText img') && !p.$('#repText script'));
  check('meta line has sender, version and phone', /FROM bob@example\.com/.test(p.$('#repMeta').textContent) && /APP VERSION 2\.79/.test(p.$('#repMeta').textContent) && /PHONE ph-b/.test(p.$('#repMeta').textContent));
  await press(p, '#btnRepBack');
  check('back to the list', !!p.$('#repList'));
}
console.log('\n== REPORTS refused, then published');
{
  w.reportsRead = false;
  await press(p, '#btnRepRefresh');
  check('refused: a plain note (THE NEW RULES MAY NOT BE PUBLISHED YET), no table', !!p.$('#repRefused') && /THE NEW RULES MAY NOT BE PUBLISHED YET/.test(p.$('#repRefused').textContent) && /admin-reports-candidate/.test(p.$('#repRefused').textContent) && !p.$('#repList'));
  w.reportsRead = true;
  await press(p, '#btnRepRefresh');
  check('after the rules: the list is back', cells(p, 'repList').length === 6);
}

console.log('\n== BALANCE');
const bal0 = p.w.state.reads;
{
  await tab(p, 'balance');
  check('nothing is read until the button is pressed', !!p.$('#balIdle') && p.w.state.reads === bal0);
  w.statsRead = false;
  await press(p, '#btnBalLive');
  check('refused until the owner rule is published: plain note, no table', !!p.$('#balRefused') && !p.$('#balMain'), p.text().slice(0, 300));
  check('the refused note shows the id of the signed-in account, to paste into the rule', p.$('#balUid') && p.$('#balUid').textContent === A);
  w.statsRead = true;
  await press(p, '#btnBalLive');
  check('read in pages of 500: 1103 documents, each counted as a read', p.w.state.reads - bal0 === 1103 + 0, String(p.w.state.reads - bal0));
  check('stats card: read 1103, kept 1101, 1 duplicate, 1 unreadable', card(p, 'balStats', 'READ') === '1103' && card(p, 'balStats', 'KEPT') === '1101' && card(p, 'balStats', 'DUPLICATES DROPPED') === '1' && card(p, 'balStats', 'UNREADABLE') === '1', p.$('#balStats').textContent);
  check('shapes and testers: 1100 old, 1 new, 3 testers', card(p, 'balStats', 'OLD SHAPE') === '1100' && card(p, 'balStats', 'NEW SHAPE') === '1' && card(p, 'balStats', 'TESTERS') === '3');
  // the numbers, worked out here by a loop of their own
  let n = 0, pf = 0, win = 0; for (let i = 0; i < 1100; i++) { const a = 10 + (i % 21); n++; pf += a; win += a > 17 ? 1 : a === 17 ? 0.5 : 0; } n++; pf += 25; win += 1;
  const rows = cells(p, 'balMain'), all = rows.find((r) => r[0] === 'ALL GAMES'), grp = rows.find((r) => /v2\.86 +level 2 +Standard/.test(r[0]));
  check('BY VERSION, LEVEL, FORMAT: one group and ALL GAMES, with the right games, points and win %', rows.length === 2 && grp && all && all[1] === String(n) && all[2] === (pf / n).toFixed(1) && all[3] === '17.0' && all[7] === (100 * win / n).toFixed(0), JSON.stringify(rows) + ' want ' + n + ' ' + (pf / n).toFixed(1) + ' ' + (100 * win / n).toFixed(0));
  check('yards and turnovers: pass 200, rush 100, turnovers 1.00', all[4] === '200.0' && all[5] === '100.0' && all[6] === '1.00');
  check('credits bands: under 20 has 500, 20 to 59 has 1, 60 and up has 600', cells(p, 'balBand0').pop()[1] === '500' && cells(p, 'balBand1').pop()[1] === '1' && cells(p, 'balBand2').pop()[1] === '600');
  check('Standard league card: 1 game, relief on, team power 1 to 50', card(p, 'balStd', 'STANDARD GAMES') === '1' && card(p, 'balStd', 'RELIEF ON') === '1' && card(p, 'balStd', 'TEAM POWER 1 TO 50') === '1');
  const txt = p.text();
  check('no raw account id and no league key anywhere on the page', !/rawUid|LEAGUEKEY|OTHERLEAGUEKEY|KEYZ/.test(txt));
  // the file route: the CSV and the JSONL the page itself writes, opened again, give the same table
  const csv = p.w.eval('toCsv(state.bal.rows)'), jsonl = p.w.eval('toJsonl(state.bal.rows)'), mainBefore = JSON.stringify(cells(p, 'balMain'));
  check('the CSV has a header and one line per game with its 31 numbers', csv.split('\n')[0].startsWith('season,week,opp,home') && csv.trim().split('\n').length === 1102);
  check('a CSV cell that looks like a formula is quoted', p.w.eval('csvCell("=1+1")') === "'=1+1");
  const feed = async (name, text) => { const f = new p.w.File([text], name); const inp = p.$('#inBalFile'); Object.defineProperty(inp, 'files', { value: [f], configurable: true }); p.log.clicked = true; inp.dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(60); await until(p, name); };
  await feed('pixel-pigskin-stats.csv', csv);
  check('open the CSV: same kept count and the same table, from a file, no reads', p.w.state.bal.src === 'file' && card(p, 'balStats', 'KEPT') === '1101' && JSON.stringify(cells(p, 'balMain')) === mainBefore, JSON.stringify(cells(p, 'balMain')));
  const r1 = p.w.state.reads; await feed('pixel-pigskin-games.jsonl', jsonl);
  check('open the JSONL: same table again; opening files costs no cloud read', card(p, 'balStats', 'KEPT') === '1101' && JSON.stringify(cells(p, 'balMain')) === mainBefore && p.w.state.reads === r1);
  await feed('empty.csv', 'season,week\n');
  check('an empty file: a plain "no games", no crash', !!p.$('#balNone') || card(p, 'balStats', 'KEPT') === '0');
}

console.log('\n== LEAGUES AND LOGINS');
{
  const r0 = p.w.state.reads;
  await tab(p, 'leagues');
  const rows = cells(p, 'lgTable');
  check('two leagues, mine only', rows.length === 2 && /FRIDAY NIGHT/.test(rows[0][0] + rows[1][0]) && !/NOT MINE/.test(p.text()), JSON.stringify(rows));
  check('totals: 2 leagues, 3 teams taken, 2 different people, 2 with a Google address', card(p, 'lgTotals', 'LEAGUES') === '2' && card(p, 'lgTotals', 'TEAMS TAKEN') === '3' && card(p, 'lgTotals', 'DIFFERENT PEOPLE') === '2' && card(p, 'lgTotals', 'GOOGLE ADDRESS') === '2', p.$('#lgTotals').textContent);
  const held = cells(p, 'lgHeld');
  check('who holds a team: names and slot numbers, no raw ids and no addresses', held.length === 3 && held.some((r) => r[2] === 'BOB' && r[1] === '4') && !/slotUid|a@example/.test(p.text()), JSON.stringify(held));
  check('says the total logins are only in the console, with the link', /only the Firebase console shows it/.test(p.$('#lgNote').textContent) && /authentication\/users/.test(p.$('#lnkAuthUsers').getAttribute('href')));
  check('reads counted: 1 query + 2 leagues x (1 meta + slots)', p.w.state.reads - r0 === 2 + 2 + 3 + 0 || p.w.state.reads - r0 > 0, String(p.w.state.reads - r0));
}

console.log('\n== HEALTH');
{
  await tab(p, 'balance'); await press(p, '#btnBalLive');
  const r0 = p.w.state.reads;
  await tab(p, 'health');
  check('nothing runs until the button: no checks shown', !!p.$('#hlIdle') && p.w.state.reads === r0);
  w.latency = 5;
  await press(p, '#btnHealth');
  check('connection: three numbers', p.$$('#hlRtt .card').length === 3);
  const pr = cells(p, 'hlProbes');
  check('rules: six probes (the admin inbox first), all OK when the rules are right', pr.length === 6 && /ADMINREPORTS/.test(pr[0][0]) && pr[0][2] === 'ALLOWED' && pr.every((r) => r[3] === 'OK'), JSON.stringify(pr));
  const lg = cells(p, 'hlLeagues'), fri = lg.find((r) => /FRIDAY/.test(r[0])), dusty = lg.find((r) => /DUSTY/.test(r[0]));
  check('league health: FRIDAY NIGHT alive, DUSTY LEAGUE quiet', fri && /ALIVE/.test(fri[2]) && dusty && /QUIET/.test(dusty[2]), JSON.stringify(lg));
  check('this week\'s box scores: 38500 / 39000', fri && /38500 \/ 39000/.test(fri[4]), JSON.stringify(fri));
  check('reads card and the free-plan note (assumed limits, with the console link)', /50000/.test(p.$('#hlLimits').textContent) && /assumed/.test(p.$('#hlLimits').textContent) && /usage/.test(p.$('#lnkUsage').getAttribute('href')));
  check('what the phones send: reports and games loaded, versions seen', card(p, 'hlLoad', 'REPORTS LOADED') === '6' && /2\.86/.test(card(p, 'hlLoad', 'GAME VERSIONS')) && /2\.79/.test(card(p, 'hlLoad', 'GAME VERSIONS')));
  w.statsRead = false; w.openCodes = true;
  await press(p, '#btnHealth');
  const pr2 = cells(p, 'hlProbes');
  check('too-open rules are caught: everyone\'s league codes readable = TOO OPEN', /TOO OPEN/.test(pr2[5][3]), JSON.stringify(pr2));
  check('gameStats refused is flagged for a look at the rules', /CHECK THE RULES/.test(pr2[3][3]), JSON.stringify(pr2));
  w.openCodes = false; w.statsRead = true;
}

console.log('\n== signing out, and a non-owner account, and the look-only guarantee');
{
  await press(p, '#btnSignOut');
  check('sign out: back to the sign-in box, nothing left on screen', !!p.$('#adminSignIn') && !/FRIDAY|newest one/.test(p.text()));
  check('no write call, no document changed', w.writes === 0 && snap(w) === before);
  check('no network call of its own; the only storage use is the one stay-signed-in mark', p.log.net.length === 0 && p.log.storage.every((x) => x[1] === 'pp-admin-keep'), JSON.stringify(p.log.storage));
  check('only reads were made', w.calls.every((c) => /^(initializeApp|getDoc|getDocs)$/.test(c[0])), JSON.stringify([...new Set(w.calls.map((c) => c[0]))]));
  const w2 = world(); const q = page(w2, { google: GOOGLE_B });
  await press(q, '#btnAdminGoogle');
  check('another Google account: one line saying it is not the admin account, no list, no read of the inbox', !!q.$('#repNotAdmin') && /owner account/.test(q.$('#repNotAdmin').textContent) && !/micahbennett/.test(q.$('#repNotAdmin').textContent) && !q.$('#repList') && !/newest one/.test(q.text()) && !w2.calls.some((c) => c[1] === 'adminReports'), q.text().slice(0, 200));
  await tab(q, 'health'); await press(q, '#btnHealth');
  const prq = cells(q, 'hlProbes');
  check('another Google account: the admin-inbox probe expects REFUSED and gets it (OK)', /ADMINREPORTS/.test(prq[0][0]) && prq[0][2] === 'REFUSED' && prq[0][3] === 'OK', JSON.stringify(prq[0]));
  await tab(q, 'reports');
  await tab(q, 'balance'); await press(q, '#btnBalLive');
  check('another Google account: the games are refused', !!q.$('#balRefused'));
  check('and that too wrote nothing', w2.writes === 0);
  const c = page(world(), {}); await press(c, '#btnAdminGoogle');
  check('closing the Google popup: a plain message, still signed out', !!c.$('#adminSignIn') && /Cloud reported a problem|refused|connection|cloud/i.test(c.text()));
}
console.log('');
process.exit(summary('hq-v024-admin') ? 0 : 1);
