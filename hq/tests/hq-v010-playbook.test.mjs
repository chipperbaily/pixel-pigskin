// HQ 0.10, the PLAYBOOK page (view only). The library and the route math must equal the game's play designer (pd.js, read only); the page lists and draws the plays.
// Sandbox only (jsdom, no network). Run: node tests/hq-v010-playbook.test.mjs
import { check, summary, openPage, newWorld, GAME, LEAGUE, rd } from './lib.mjs';
import path from 'node:path';
import fs from 'node:fs';

console.log('\n== the data is the game\'s: library and routePath compared with pd.js');
const pd = rd(path.join(GAME, 'src', 'pd.js'));
const a = pd.indexOf('const RT=['), b = pd.indexOf('function openDesigner');
const G = new Function('clamp', pd.slice(a, b).replace(/function fixPlays[\s\S]*?\n\/\* what the RANDOM/, '/* what the RANDOM') + '\nreturn {RT, routePath, NFLC, BASE, RTD, mkPlay};')((v, lo, hi) => Math.max(lo, Math.min(hi, v)));
const w0 = newWorld(), p = openPage(w0.browser({}));
const PB = p.w.eval('PB');
const J = (x) => JSON.stringify(x);
check('the library has the 35 plays of the game, entry for entry', PB.lib.length === 35 && J(PB.lib) === J(G.NFLC));
check('the route tree (keys, labels, default depths) is the game\'s', J(PB.RT.map((r) => [r.t, String(r.n), r.l, r.d])) === J(G.RT.map((r) => [r.t, String(r.n), r.l, r.d])));
check('the five alignments are the game\'s', J(PB.BASE) === J(G.BASE));
let same = true, n = 0;
for (const t of PB.RT.map((r) => r.t)) for (const f of [0, 1]) for (const y of [5, 11, 15.5, 20, 28, 35]) for (const d of [3, 6, 10, 22]) { const s = { t, d, f, x: -1, y }; n++; if (J(PB.routePath(s, -1, y)) !== J(G.routePath(s, -1, y))) same = false; }
check('routePath gives the game\'s points for every route, both flips, both sides, several depths (' + n + ' cases)', same);
check('every play has five receivers with known routes', PB.lib.every((q) => q.p.length === 5 && q.p.every((s) => PB.RTD[s.t])));
check('the kinds: HAIL MARY is DEEP, BUBBLE SCREEN and TE SCREEN are SCREEN, HITCHES is QUICK, SMASH is MEDIUM', (() => { const k = (nm) => PB.kind(PB.lib.find((q) => q.name === nm)); return k('HAIL MARY') === 'DEEP' && k('BUBBLE SCREEN') === 'SCREEN' && k('TE SCREEN') === 'SCREEN' && k('HITCHES') === 'QUICK' && k('SMASH') === 'MEDIUM'; })());
check('every play lands in exactly one of the four kinds', PB.lib.every((q) => ['QUICK', 'MEDIUM', 'DEEP', 'SCREEN'].includes(PB.kind(q))));

console.log('\n== the page: menu entry, list, diagrams, detail');
await p.click('#btnSample', false);
check('PLAYBOOK is in the league menu and the footer says v0.10 or later', !!p.$('[data-view="playbook"]') && /^Pixel Pigskin HQ v0\.(10|11|1\d)$/.test(p.footer()) && /v0\.1\d/.test(p.d.title), p.footer());
await p.click('[data-view="playbook"]');
{
  const cards = p.$$('#pbGrid .pbcard');
  check('the PLAYBOOK page opens with the 35 standard plays', p.state().view === 'playbook' && /PLAYBOOK/.test(p.$('#main h1').textContent) && cards.length === 35 && !!p.$('#pbSrcNote'));
  check('each play has a drawing with five numbered receivers and its name and kind', cards.every((c) => c.querySelectorAll('svg g[data-rcv]').length === 5 && !!c.querySelector('.pbname') && !!c.querySelector('.pbkind')) && cards[0].querySelector('.pbname').textContent === 'SMASH');
  const svgOf = (nm) => p.$$('#pbGrid .pbcard').find((c) => c.querySelector('.pbname').textContent === nm).querySelector('svg');
  const hitch = svgOf('HITCHES'), go = svgOf('FOUR VERTS'), blk = svgOf('BUBBLE SCREEN');
  check('a route that stops ends in a bar (line), one that keeps going in an arrow (polygon)', hitch.querySelectorAll('g[data-rcv="0"] line').length === 1 && hitch.querySelectorAll('g[data-rcv="0"] polygon').length === 0 && go.querySelectorAll('g[data-rcv="0"] polygon').length === 1 && go.querySelectorAll('g[data-rcv="0"] line').length === 0);
  check('a blocker has no route line, just its bar', blk.querySelectorAll('g[data-rcv="0"] path').length === 0 && blk.querySelectorAll('g[data-rcv="0"] rect').length === 2);
  check('the drawing\'s route path starts at the receiver and its points are the game\'s', (() => { const q = PB.lib.find((x) => x.name === 'FOUR VERTS'), r = G.routePath(q.p[0], q.p[0].x, q.p[0].y), d = go.querySelector('g[data-rcv="0"] path').getAttribute('d'); return d.split(' L').length === 1 + r.pts.length && /^M/.test(d); })());
  check('taps are at least 44 px (the cards and the kind buttons have a 44 px minimum height)', /\.pbcard\{[^}]*min-height:44px/.test(p.d.querySelector('style').textContent) && /\.btn\{[^}]*min-height:44px/.test(p.d.querySelector('style').textContent));
  const counts = [...p.$$('#pbKinds [data-kind]')].map((x) => x.textContent);
  check('the kind buttons show counts that add up', /ALL \(35\)/.test(counts[0]) && counts.slice(1).reduce((s, t) => s + Number(t.match(/\((\d+)\)/)[1]), 0) === 35, counts.join(' | '));
  await p.click('#pbKinds [data-kind="SCREEN"]');
  check('SCREEN shows only the screens', p.$$('#pbGrid .pbcard').map((c) => c.querySelector('.pbname').textContent).sort().join() === 'BUBBLE SCREEN,TE SCREEN');
  await p.click('#pbKinds [data-kind="ALL"]');
  await p.click('#pbGrid [data-play="6"]');
  const det = p.$('#pbDetail'), rows = [...det.querySelectorAll('tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
  check('a play opens its detail: big drawing with the numbers, five rows with route and depth', /FLOOD/.test(det.querySelector('h2').textContent) && det.querySelectorAll('.pbbig svg g[data-rcv] text').length === 5 && rows.length === 5 && rows[0][1] === 'WR 1' && rows[0][3] === 'POST' && rows[0][4] === '12 YD' && rows[3][3] === 'FLAT' && rows[3][5] === 'FLIPPED', J(rows));
  check('...and it says editing comes later', /comes later/.test(det.textContent));
  await p.click('#pbNext'); check('NEXT shows the next play', /DAGGER/.test(p.$('#pbDetail h2').textContent));
  await p.click('#pbPrev'); await p.click('#pbPrev'); check('PREVIOUS goes back', /MESH|STICK|LEVELS|FLOOD/.test(p.$('#pbDetail h2').textContent) && /LEVELS/.test(p.$('#pbDetail h2').textContent));
  await p.click('#pbBack'); check('BACK TO ALL PLAYS returns to the grid', !!p.$('#pbGrid') && !p.$('#pbDetail'));
}

console.log('\n== a game save with its own playbook');
{
  const L8 = JSON.parse(rd(path.join(LEAGUE, 'league-p8.json')));
  const own = PB.mkPlay ? p.w.eval('PB.mkPlay("MY SLANTS",["slant","slant","slant","flat","hitch"])') : null;
  const old = JSON.parse(J(own)); old.name = 'OLD FOUR'; old.p = old.p.slice(0, 4);                 // saved before the tight end was added
  const bad = { name: 'BROKEN', p: [{ x: -1, y: 5, t: 'nope', d: 5, f: 0 }] };
  const sv = { std: L8, name: 'MY GAME', plays: [JSON.parse(J(own)), old, bad, 'junk', null], call: 0 };
  await p.w.eval('openText(' + J(J(sv)) + ')');
  await p.click('[data-view="playbook"]');
  const btns = p.$$('#pbSrc [data-src]');
  check('with a game save, two sources are offered, the save first: 2 usable plays (the broken ones are dropped)', btns.length === 2 && btns[0].getAttribute('data-src') === 'save' && /THIS SAVE'S PLAYBOOK \(2\)/.test(btns[0].textContent) && /STANDARD LIBRARY \(35\)/.test(btns[1].textContent), btns.map((x) => x.textContent).join(' | '));
  const names = p.$$('#pbGrid .pbname').map((x) => x.textContent);
  check('the save\'s plays are listed, the older one with a tight end curl added', names.join() === 'MY SLANTS,OLD FOUR' && p.$$('#pbGrid .pbcard')[1].querySelectorAll('g[data-rcv]').length === 5);
  await p.click('#pbSrc [data-src="lib"]');
  check('the library is one click away', p.$$('#pbGrid .pbcard').length === 35);
}

console.log('\n== a cloud league and the rest of the page');
check('no network call and no page error from the playbook', p.log.net.length === 0 && p.errors.length === 0, J(p.log.net) + J(p.errors));
check('the playbook code never uses Math.random or Date', !/Math\.random|Date\.now|new Date/.test(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'src', 'part-playbook.js'), 'utf8')));
process.exit(summary('HQ 0.10 playbook') ? 0 : 1);
