// HQ 0.12, the look-and-feel pass: the menu reads like the phone (the current page keeps white text on hover and focus), the phone layout
// (no sideways page scroll, a one-row menu), TECH DETAILS, the PLAYOFFS column, the playbook groups, the landing page, the weeks still to play.
// Sandbox only (fake Firestore + jsdom). The width check also runs in real Chrome when /usr/bin/google-chrome and playwright are there; otherwise it is skipped (said in the output).
// Run: node tests/hq-v012-ux.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A } from './lib.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const expectOf = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const ver = pkg.version.split('.').slice(0, 2).join('.');

async function phoneLeague(w, name, spec, seed, me) {
  const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b);
  C.ENV.rs = () => seed; const plan = C.planCreate(name, b.currentUser().uid, spec); C.ENV.rs = () => (Math.random() * 4294967296) >>> 0;
  await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, me, b.currentUser().uid, 'CHIPPER');
  return { ad, plan, uid: b.currentUser().uid, cache: { weeks: {}, hist: {} },
    async adv(n = 1) { for (let i = 0; i < n; i++) { const m = (await ad.get(P.meta(plan.lg))).data; await C.advanceWeek(ad, plan.lg, { uid: b.currentUser().uid, expect: expectOf(m), mode: 'sim', cache: this.cache }); } } };
}
const css = (p) => [...p.d.querySelectorAll('style')].map((s) => s.textContent).join('\n');

console.log('\n== the menu: the current page keeps white text on hover and focus (the rules, read from the page\'s own style)');
const w0 = newWorld(); w0.store.rules = 'hq07';
const ph = await phoneLeague(w0, 'UX NFL', 'NFL', 424232, 5); await ph.adv(6);
const p = openPage(w0.browser({ google: GOOGLE_A })); await p.click('#btnGoogle'); await p.click('#panelMine [data-lg]');
{
  const S = css(p);
  const rule = (sel) => { const i = S.indexOf(sel); if (i < 0) return ''; const j = S.indexOf('}', i); return S.slice(i, j + 1); };
  const sel = rule('#menu button.on,#menu button.on:hover');
  check('the selected rule covers hover and focus and sets white text on the lighter navy fill (#2b3a55)', /:hover/.test(sel) && /:focus/.test(sel) && /color:#fff/.test(sel) && /background:var\(--sel\)/.test(sel) && /--sel:#2b3a55/.test(S), sel.slice(0, 120));
  check('the selected rule is as specific as the hover rule and comes after it (it wins)', S.indexOf('#menu button.on,#menu button.on:hover') > S.indexOf('#menu button:hover:not([disabled])') && /#menu button\.on:hover:not\(\[disabled\]\)/.test(sel));
  check('a 4 px white bar on the outer edge: left on the desktop menu, bottom on the phone strip', /inset 4px 0 0 #fff/.test(sel) && /inset 0 -4px 0 #fff/.test(S));
  check('the focus ring is 3 px #4ea3ff', /:focus-visible\{outline:3px solid var\(--focus\)/.test(S) && /--focus:#4ea3ff/.test(S));
  check('a selected choice button (aria-selected, aria-pressed) is white with dark text #10142a', /\.btn\[aria-pressed="true"\][^{]*\{background:#fff;color:var\(--ink\)/.test(S) && /--ink:#10142a/.test(S));
  check('the menu is sticky and as tall as the window', /#menu\{[^}]*position:sticky;top:0;height:100vh/.test(S));
  const btn = p.$('#menu button.on');
  check('the page the menu shows as current has the class on and aria-current', !!btn && btn.getAttribute('data-view') === p.state().view);
}

console.log('\n== the menu on a phone: one row, the league name on a small line above it');
{
  const S = css(p);
  const m900 = S.slice(S.indexOf('@media (max-width:900px)'), S.indexOf('/* v0.3: online parts */'));
  check('under 900 px the page buttons are one row that scrolls sideways (nowrap, overflow-x:auto)', /#menu \.mbtns\{[^}]*flex-direction:row;flex-wrap:nowrap;overflow-x:auto/.test(m900));
  check('the menu is a box with a top line (league name) and a row of buttons', !!p.$('#menu .mtop .lgname') && !!p.$('#menu .mbtns') && p.$$('#menu .mbtns > button').length >= 6 && /UX NFL/.test(p.$('#menu .mtop').textContent));
  check('the tall parts (CODE AND ADMIN heading, who box) are hidden on a phone', /#menu \.grp\{display:none\}/.test(m900) && /#menu \.who\{display:none\}/.test(m900));
}

console.log('\n== standings: PLAYOFFS says the seed and how (NFL league, 6 weeks played)');
{
  const m = p.state().m;
  await p.click('[data-view="standings"]');
  const nc = m.shape.nc;
  const got = {};
  for (let c = 0; c < nc; c++) {
    p.state().selConf = c; p.w.render();
    const rows = p.$$('#main table.tbl tbody tr').map((r) => ({ team: r.cells[1].textContent.replace('MY TEAM', ''), po: r.cells[r.cells.length - 1].textContent })).filter((r) => r.po !== undefined);
    got[c] = rows;
  }
  const L = m.L, brs = p.w.STD.seedBrackets(L, 0);
  check('the standings were opened for an NFL league with 2 conferences of 4 divisions', nc === 2 && m.shape.dv === 4 && brs.length === 2);
  let okSeeds = true, nDiv = 0, nWc = 0;
  brs.forEach((b, bi) => b.forEach((id, k) => {
    const t = m.teams.find((x) => x.id === id);
    p.state().selConf = bi; p.w.render();
    const cells = p.$$('#main table.tbl tbody tr').filter((r) => r.cells[1].textContent.startsWith(t.name)).map((r) => r.cells[r.cells.length - 1].textContent);
    const want = (k + 1) + ' ' + (k < 4 ? 'DIV' : 'WC');
    if (!cells.some((x) => x.startsWith(want))) okSeeds = false;
    if (k < 4) nDiv++; else nWc++;
  }));
  check('every team STD seeds shows its seed and DIV (seeds 1 to 4) or WC (5 to 7) in the PLAYOFFS column', okSeeds && nDiv === 8 && nWc === 6, nDiv + ' ' + nWc);
  p.state().selConf = 0; p.w.render();
  const txt = p.text();
  check('"IN (PLAYOFF FIELD NOW)" is gone', !/PLAYOFF FIELD NOW/.test(txt));
  check('the text says "The top seed of each conference skips the first round"', /The top seed of each conference skips the first round/.test(txt) && !/The top 1 seed/.test(txt), (txt.match(/The top[^.]*\./) || [])[0]);
  const tabs = p.$$('#main table.tbl');
  const widths = (t) => [...t.querySelectorAll('colgroup col')].map((c) => c.style.width).join(',');
  check('the four division tables have the same fixed column widths, so they line up', tabs.length === 4 && tabs.every((t) => t.classList.contains('fixed') && widths(t) === widths(tabs[0]) && widths(t).split(',').length >= 8), tabs.map(widths)[0]);
  const th = [...tabs[0].querySelectorAll('thead th')];
  check('on a phone PCT, PF, PA and DIF are dropped (class hm) and #, TEAM, W-L-T, PLAYOFFS stay', ['PCT', 'PF', 'PA', 'DIF'].every((h) => th.find((x) => x.textContent === h).classList.contains('hm')) && ['#', 'TEAM', 'W-L-T', 'PLAYOFFS'].every((h) => !th.find((x) => x.textContent === h).classList.contains('hm')));
  // a team that is out but level with a team that is in says OUT, TIEBREAK (built on a copy of the record)
  const m2 = p.w.buildStd(JSON.parse(JSON.stringify(m.L)), { from: 'a test', warn: null, save: null }); m2.linked = true;
  const inT = m2.teams.find((x) => m2.stg && x.id === brs[0][6]); const outT = m2.teams.find((x) => x.id !== inT.id && x.conf === inT.conf && !brs[0].includes(x.id));
  outT.rec = JSON.parse(JSON.stringify(inT.rec));
  p.state().m = m2; p.state().selConf = inT.conf; p.w.render();
  const row = p.$$('#main table.tbl tbody tr').find((r) => r.cells[1].textContent.startsWith(outT.name));
  check('a team that is out but level with a team that is in (same record and points difference) says OUT, TIEBREAK; the other teams out stay blank', row && /OUT, TIEBREAK/.test(row.cells[row.cells.length - 1].textContent) && p.$$('#main table.tbl tbody tr').filter((r) => /OUT, TIEBREAK/.test(r.textContent)).length === 1);
  p.state().m = m; p.w.render();
}

console.log('\n== TECH DETAILS and the footer');
{
  const m = p.state().m;
  const foot = () => p.footer();
  for (const v of ['league', 'team', 'player']) {
    p.state().view = v; p.state().selTeam = 5; p.state().selPlayer = { t: 5, p: 0 }; p.w.render();
    const td = p.$('#main details#techDetails');
    check(v.toUpperCase() + ': a TECH DETAILS section exists, is closed, and is the last thing on the page', !!td && !td.open && /^TECH DETAILS/.test(td.querySelector('summary').textContent) && td.parentNode.lastElementChild === td, v);
    check(v.toUpperCase() + ': the footer is only "Pixel Pigskin HQ v' + ver + '"', foot() === 'Pixel Pigskin HQ v' + ver, foot());
  }
  p.state().view = 'league'; p.w.render();
  const outside = (re) => { const clone = p.$('#main').cloneNode(true); const t = clone.querySelector('#techDetails'); if (t) t.remove(); return re.test(clone.textContent); };
  const td = p.$('#techDetails').textContent;
  check('LEAGUE: no "fmt p32", random seed, rules version, team edge, burn-in or league id outside TECH DETAILS', !outside(/fmt p32|Random seed|Rules version|Team edge|Hidden burn-in|League id/), '');
  check('LEAGUE: they are inside TECH DETAILS, with the engine version and the offline line', /League id/.test(td) && /Random seed \(rs\)/.test(td) && /Rules version/.test(td) && /Engine version/.test(td) && /(Offline|Online)/.test(td), td.slice(0, 160));
  check('LEAGUE: the type says "NFL, 32 teams" in plain words', /Standard league: NFL, 32 teams/.test(p.text()));
  p.state().view = 'team'; p.w.render();
  const top = p.$$('#main .cards .card span').map((x) => x.textContent);
  check('TEAM: the top boxes keep OFF and DEF and no longer show EDGE', top.includes('OFF') && top.includes('DEF') && !top.includes('EDGE'), top.join());
  check('TEAM: the unit strengths formula table is inside TECH DETAILS only', /UNIT STRENGTHS/.test(p.$('#techDetails').textContent) && !outside(/UNIT STRENGTHS/));
  p.state().view = 'player'; p.w.render();
  check('PLAYER: Player id is inside TECH DETAILS only', /Player id/.test(p.$('#techDetails').textContent) && !outside(/Player id/));
  p.state().view = 'team'; p.w.render();
  const xp = [...p.$$('#main table.tbl')].pop();
  const heads = [...p.$$('#main table.tbl')].map((t) => [...t.querySelectorAll('thead th')]).find((h) => h.some((x) => x.textContent === 'TO POTENTIAL'));
  check('TEAM: the starters table marks XP as phone-hidden and keeps the % of TO POTENTIAL (the bar is phone-hidden)', heads.find((x) => x.textContent === 'XP').classList.contains('hm') && !!p.$('#main .pbarw') && /\d+%/.test(p.$('#main .pbarw').parentNode.textContent));
}

console.log('\n== no page is wider than the window at 390 x 844');
{
  let chrome = null;
  try { const rq = createRequire('/opt/npm-tools/node_modules/'); chrome = rq('playwright'); if (!fs.existsSync('/usr/bin/google-chrome')) chrome = null; } catch (e) { chrome = null; }
  if (!chrome) console.log('  (skipped: no real Chrome here; the structural checks above stand in for it)');
  else {
    const L = JSON.stringify(p.state().cl.L);
    const hqPath = new URL('../hq.html', import.meta.url).pathname;
    const br = await chrome.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
    const pg = await br.newPage({ viewport: { width: 390, height: 844 } });
    await pg.goto('file://' + hqPath);
    await pg.evaluate((t) => { openText(t); }, L); await pg.waitForTimeout(400);
    const res = {};
    for (const v of ['standings', 'team', 'schedule', 'player', 'playbook', 'league']) {
      await pg.evaluate((x) => { go(x); }, v); await pg.waitForTimeout(150);
      res[v] = await pg.evaluate(() => { const bad = [...document.querySelectorAll('#main .wrap')].filter((e) => e.scrollWidth > e.clientWidth + 1).length; return { sw: document.documentElement.scrollWidth, iw: innerWidth, bad }; });
    }
    check('STANDINGS, TEAM, SCHEDULE, PLAYER, PLAYBOOK and LEAGUE: the page is not wider than the window, and no box scrolls sideways', Object.values(res).every((r) => r.sw <= r.iw && r.bad === 0), JSON.stringify(res));
    const mh = await pg.evaluate(() => { const m = document.getElementById('menu'), b = m.querySelector('.mbtns'); const tops = new Set([...b.children].map((c) => Math.round(c.getBoundingClientRect().top))); return { h: Math.round(m.getBoundingClientRect().height), rows: tops.size, scrolls: b.scrollWidth > b.clientWidth }; });
    check('the phone menu is one row (all buttons at the same height), scrolls sideways, and is about 100 px tall', mh.rows === 1 && mh.scrolls && mh.h <= 110, JSON.stringify(mh));
    await pg.setViewportSize({ width: 1280, height: 800 });
    await pg.evaluate(() => go('team')); await pg.evaluate(() => window.scrollTo(0, 1500)); await pg.waitForTimeout(150);
    const d = await pg.evaluate(() => { const r = document.getElementById('menu').getBoundingClientRect(); return { top: r.top, h: Math.round(r.height), ih: innerHeight }; });
    check('on the desktop the menu stays on screen after scrolling down the TEAM page and is as tall as the window', d.top === 0 && d.h === d.ih, JSON.stringify(d));
    await pg.hover('#menu button.on');
    const col = await pg.evaluate(() => getComputedStyle(document.querySelector('#menu button.on')).color);
    check('the mouse resting on the current menu button keeps its text white (real browser)', col === 'rgb(255, 255, 255)', col);
    await pg.focus('#menu button.on');
    const fo = await pg.evaluate(() => { const c = getComputedStyle(document.querySelector('#menu button.on')); return [c.color, c.outlineColor, c.outlineWidth].join(' '); });
    check('...and with focus the text stays white and the ring is 3 px #4ea3ff', fo === 'rgb(255, 255, 255) rgb(78, 163, 255) 3px', fo);
    await br.close();
  }
}

console.log('\n== the playbook groups: the median route depth (blockers and the back do not count)');
{
  const PB = p.w.PB, k = (nm) => PB.kind(PB.lib.find((q) => q.name === nm));
  check('QUICK SLANTS is QUICK or MEDIUM, never DEEP; so are HITCHES, MESH and STICK', ['QUICK SLANTS', 'HITCHES', 'MESH', 'STICK'].every((n) => k(n) === 'QUICK' || k(n) === 'MEDIUM') && k('QUICK SLANTS') !== 'DEEP', ['QUICK SLANTS', 'HITCHES', 'MESH', 'STICK'].map(k).join());
  check('HITCHES and MESH are QUICK (median 6 yards or less)', k('HITCHES') === 'QUICK' && k('MESH') === 'QUICK');
  check('FOUR VERTS and HAIL MARY are DEEP', k('FOUR VERTS') === 'DEEP' && k('HAIL MARY') === 'DEEP');
  check('the screens stay SCREEN', k('BUBBLE SCREEN') === 'SCREEN' && k('TE SCREEN') === 'SCREEN');
  const g = {}; PB.lib.forEach((q) => { g[PB.kind(q)] = (g[PB.kind(q)] || 0) + 1; });
  check('all four groups are used and add up to the 35 plays', ['QUICK', 'MEDIUM', 'DEEP', 'SCREEN'].every((x) => g[x] > 0) && Object.values(g).reduce((a, b) => a + b, 0) === 35, JSON.stringify(g));
  check('the median ignores blockers and the running back, and a flat run by a receiver counts as 2 yards', PB.reach({ name: 'T', p: [{ t: 'go', d: 22 }, { t: 'go', d: 22 }, { t: 'flat', d: 8 }, { t: 'go', d: 22 }, { t: 'hitch', d: 5 }] }) === 13.5 && PB.reach({ name: 'T', p: [{ t: 'block', d: 0 }, { t: 'hitch', d: 5 }, { t: 'slant', d: 9 }, { t: 'go', d: 22 }, { t: 'hitch', d: 6 }] }) === 6);
  p.state().view = 'playbook'; p.w.render();
  check('the playbook page shows two across on a phone (CSS) and the filter buttons carry aria-pressed', /\.pbgrid\{grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/.test(css(p)) && p.$$('#pbKinds [aria-pressed]').length === 5 && p.$$('#pbSide [aria-pressed]').length === 2);
}

console.log('\n== the landing page');
{
  const w = newWorld(); const q = openPage(w.browser({}));
  check('one line under the title says what HQ is', /The big-screen view of your Pixel Pigskin leagues: standings, rosters, schedule and playbook\./.test(q.$('#main .sub').textContent));
  check('MY LEAGUES is the menu item and not a big title as well (the main title is PIXEL PIGSKIN HQ)', /^PIXEL PIGSKIN HQ$/.test(q.$('#main h1').textContent) && !q.$$('#main h1').some((h) => /MY LEAGUES/.test(h.textContent)));
  const tr = q.$('#btnTrySample'), wa = q.$('#btnWatch');
  check('a visible TRY THE SAMPLE LEAGUE button sits in the same row as WATCH A LEAGUE and is a normal (not yellow) button', !!tr && tr.textContent === 'TRY THE SAMPLE LEAGUE' && tr.parentNode === wa.parentNode && !tr.classList.contains('pri') && !!q.$('#moreWays #btnSample'));
  check('the league code box is wide enough for its hint (CSS width at least 12 em)', Number((css(q).match(/input\.code-in\{[^}]*width:([\d.]+)em/) || [])[1]) >= 12);
  await q.click('#btnTrySample', false);
  check('TRY THE SAMPLE LEAGUE opens the built-in sample', q.state().m && q.state().m.std && /built-in sample/.test(q.state().m.from));
  // a wrong code: the cloud answers "no such league"; a real network failure keeps its own message
  const w2 = newWorld(); const a = openPage(w2.browser({}));
  a.type('#codeInput', 'ZZZ999'); await a.click('#btnWatch');
  const m1 = a.$('#main .msg') && a.$('#main .msg').textContent;
  check('a wrong WATCH code says "No league with that code. Check the code and try again."', /No league with that code\. Check the code and try again\./.test(m1 || ''), m1);
  check('...and it is not worded as a connection problem', !/connection failed|could not reach|network/i.test(m1 || ''));
  const w3 = newWorld(), sdk3 = w3.browser({}); sdk3.X.getDoc = () => Promise.reject(Object.assign(new Error('network down'), { code: 'unavailable' }));      // reads fail: no network
  const b3 = openPage(sdk3);
  b3.type('#codeInput', 'ZZZ999'); await b3.click('#btnWatch');
  const m2 = b3.$('#main .msg') && b3.$('#main .msg').textContent;
  check('a real network failure keeps the connection message and not "No league with that code"', !!m2 && !/No league with that code/.test(m2) && /connection|network|reach/i.test(m2), m2);
}

console.log('\n== SCHEDULE: MY GAMES THIS SEASON lists every week, the next one is marked NEXT GAME');
{
  const m = p.state().m, nW = m.sched.length, me = m.teams[m.meIdx];
  const mineWeeks = m.sched.map((g, wk) => (Array.isArray(g) && g.some((x) => Array.isArray(x) && (x[0] === me.id || x[1] === me.id))) ? wk : -1).filter((x) => x >= 0);
  p.state().view = 'schedule'; p.w.render();
  const h = p.$$('#main h2').find((x) => x.textContent === 'MY GAMES THIS SEASON');
  const rows = h ? [...h.nextElementSibling.querySelectorAll('tbody tr')] : [];
  check('the table lists every week my team plays in the season (' + mineWeeks.length + ' of ' + nW + ' weeks)', rows.length === mineWeeks.length && rows.every((r, i) => r.cells[0].textContent.startsWith('Week ' + (mineWeeks[i] + 1))), rows.length + ' vs ' + mineWeeks.length);
  const played = rows.filter((r) => r.cells[3].textContent !== ''), left = rows.filter((r) => r.cells[3].textContent === '');
  check('the played weeks have a result, the rest have a blank result, and the played weeks come first', played.length === mineWeeks.filter((wk) => m.stdRes.some((r) => r.wk === wk && (r.h === me.id || r.a === me.id))).length && left.length > 0 && rows.indexOf(left[0]) === played.length);
  const nx = rows.filter((r) => /NEXT GAME/.test(r.textContent));
  check('exactly one row says NEXT GAME and it is the first week still to play', nx.length === 1 && nx[0] === left[0], nx.length);
}

console.log('\n== player stats in the season: the data is not there, so nothing was added');
{
  const m = p.state().m, tm = m.teams[5];
  check('the league record holds no per-game player lines for sim games (a career line is [season, games] only), so no player stats were added', tm.roster.every((x) => (x.cr || []).every((r) => !Array.isArray(r) || r.length <= 2)));
}

console.log('\n== version');
check('package.json says 0.13.0 (or later 0.1x) and the page title says the same version', /^0\.1[2-9]\.0$/.test(pkg.version) && p.d.title.includes('v' + pkg.version.replace(/\.0$/, '')), pkg.version + ' ' + p.d.title);
check('no script error on any page', p.errors.length === 0, p.errors.join(' | '));
summary('HQ 0.12 look and feel');
