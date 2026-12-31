// HQ 0.46: the new team looks (board #593), the iPad connection (#615), GRIDIRON (#612), number codes (#616). Run: node tests/hq-v046-looks.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs'; import path from 'node:path';
import { check, summary, html, here, loadCloud, openPage, newWorld, GOOGLE_A } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const U = (o) => Object.assign({ n: 'HOME', hc: '#7a1522', hs: 'chrome', sp: 'triple', sn: 2, sc: ['#ffc324', '#f4f4f8', '#17191f'], hm: '#cfd3dc', hl: '#ffc324', he: [0, 3], jc: '#7a1522', js: 'camo', jt: '#ffc324', jn: '#ffc324', je: 0, pc: '#ffc324', ps: 'solid', pt: '#7a1522', kc: '#7a1522', kt: '#ffc324', gc: '#7a1522', zc: '#17191f' }, o);
const pc = (n, o) => ({ helmet: { shell: '#7a1522', stripe: '#ffc324', mask: '#cfd3dc', logo: '#ffc324', n, ...o }, jersey: { main: '#7a1522', trim: '#ffc324', number: '#ffc324', n, ...o }, pants: { main: '#ffc324', stripe: '#7a1522', n, ...o }, socks: { main: '#7a1522', stripe: '#ffc324', n, ...o } });
function wd(L, worn, more) { const all = [pc('HOME'), pc('AWAY'), pc('WHITE'), ...L.map((u) => pc(u.n, { o: 1 }))], w = { gloves: '#7a1522', shoes: '#17191f', sel: {} };
  for (const c of ['helmet', 'jersey', 'pants', 'socks']) { w[c] = all.map((x) => x[c]); w.sel[c] = worn; } w.k = Object.assign({ u: 0, e: '#f4f4f8', L, f: { lg: 1, on: 1, ez: 3, mid: 4, fl: 0, em: false } }, more); return w; }
async function team(w0, ua) {
  const w = newWorld(); w.store.rules = 'college'; const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const uid = b.currentUser().uid;
  const ad = C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq'))); const plan = C.planCreate('L46', uid, { teams: 8, conferences: 2, divisions: 0, games: 6, playoff: 4 });
  await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, uid, 'CHIPPER');
  const d = w.store.docs.get(P.team(plan.lg, 2)).data; d.lo = Object.assign({}, d.lo, { c: '#7a1522', d: '#ffc324' }, w0 ? { wd: w0 } : {});
  const before = JSON.stringify([...w.store.docs]), p = openPage(w.browser({ google: GOOGLE_A }), ua ? { ua } : {});
  await p.click('#btnGoogle'); if (p.$('#lgGrid [data-lg]')) await p.click('#lgGrid [data-lg]');
  const win = p.window || p.win || p.dom.window; win.eval("state.selTeam=2;state.teamTab='uniforms';go('team');render()"); return { p, w, before, win };
}
{ const { p, w, before, win } = await team(wd([U(), U({ n: 'NIGHT', hs: 'solid', he: 0 })], 4)); const g = p.$('#kitGrid');
  check('both new uniforms show as big players', !!g && g.querySelectorAll('img.kitp').length === 2, p.errors.join('|').slice(0, 300));
  if (g) { const im = g.querySelectorAll('img')[0], s = decodeURIComponent(im.getAttribute('src').split(',').slice(1).join(',')); check('a picture is an svg in an img', /^<svg /.test(s) && s.length > 5000 && !/undefined|NaN/.test(s), s.slice(0, 100));
    check('the worn one comes from the wardrobe\'s choice', g.querySelector('.kit.on').getAttribute('data-kit') === 'NIGHT'); const t = p.$('#lookCard').textContent;
    check('words: style, stripe, emblem, logo, field', /CHROME/.test(t) && /TRIPLE STRIPE/.test(t) && /GOLD, SEASON 1/.test(t) && /LOGO STAR/.test(t) && /END ZONES CHEVRONS, MIDFIELD SHIELD/.test(t), t.slice(0, 700)); }
  check('the plain uniforms are folded below', !!p.$('#lookPlain') && p.$('#lookPlain').querySelectorAll('.pvrow').length === 5);
  check('looking wrote nothing, no page error', JSON.stringify([...w.store.docs]) === before && !p.errors.length, p.errors.join('|').slice(0, 300));
  check('a browser that counts as WebKit (the test one does) signs in and opens a league over long polling', w.store.fsOpts && w.store.fsOpts.experimentalForceLongPolling === true);
  const o = win.eval('openDb'), calls = [], X = { getFirestore: () => calls.push('get'), initializeFirestore: (a, q) => calls.push(q.experimentalForceLongPolling ? 'long' : '?') };
  const UA = { 'iPad Safari': ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.4 Safari/605.1.15', 'long'], 'iPhone Chrome': ['Mozilla/5.0 (iPhone; CPU iPhone OS 26_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/140.0 Mobile/15E148 Safari/604.1', 'long'],
    'iPhone Edge': ['Mozilla/5.0 (iPhone; CPU iPhone OS 26_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 EdgiOS/140.0 Mobile/15E148 Safari/605.1.15', 'long'],
    'Android Chrome': ['Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36', 'get'], 'Windows Edge': ['Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36 Edg/140.0', 'get'], Firefox: ['Mozilla/5.0 (Windows NT 10.0; rv:140.0) Gecko/20100101 Firefox/140.0', 'get'] };
  for (const [n, [u, want]] of Object.entries(UA)) { Object.defineProperty(win.navigator, 'userAgent', { value: u, configurable: true }); calls.length = 0; o(X, {}); check(n + ': ' + want, calls.join() === want, calls.join()); }
}
{ const { p } = await team(wd([U()], 0)); check('a plain uniform picked for the game: none of the new ones says WORN', !!p.$('#kitGrid') && !p.$('#kitGrid .on')); }
{ const { p } = await team(wd([U()], 3, { f: { lg: -1, on: 1, ez: 0, mid: 3, x: { ez: 'none' } } })); check('end zones NONE (#661) reads NONE, not STRIPES', /END ZONES NONE, MIDFIELD STAR/.test(p.$('#kitTeam').textContent)); }
{ const n = { js: 'camo', j2: '#12ab34', hs: 'tiger', h2: '#45cd67', ps: 'hex', p2: '#89ef01', ac: '#aa00bb', as: 'three', ks: 'wide' }, { p } = await team(wd([U(n), U({ j2: 'x', as: '__proto__', ks: 7, ac: 5 })], 3)); const im = p.$$ ? [...p.$('#kitGrid').querySelectorAll('img')] : [...p.$('#kitGrid').querySelectorAll('img')], s = im.map((x) => decodeURIComponent(x.getAttribute('src'))), t = p.$('#kitGrid').textContent;
  check('second colors and the stripes of sleeves and socks (v6.29) are drawn', ['#12ab34', '#45cd67', '#89ef01', '#aa00bb'].every((c) => s[0].includes(c)) && !/undefined|NaN/.test(s.join('')), p.errors.join('|').slice(0, 200));
  check('and named; damaged ones are left out', /SLEEVES\s+THREE STRIPES/.test(t) && /SOCKS\s+WIDE STRIPE/.test(t) && (t.match(/SLEEVES/g) || []).length === 1 && !p.errors.length, t.slice(0, 500)); }
{ const { p } = await team(null); check('a team without a new look: as before', !p.$('#kitGrid') && !p.$('#lookPlain') && !!p.$('#lookCard .pvrow') && !p.errors.length); }
{ const bad = '"><script>window.__x=1</script>'; const L = [U({ n: bad, hs: bad, sp: '__proto__', sn: 1e9, sc: 'x', hm: bad, he: [bad, 99], jn: bad }), 5, null, { hc: bad }];
  const { p, win } = await team(wd(L.map((u) => u && u.n ? u : { n: 'X' }), 3, { L, e: bad, me: [1e9, 1], f: { lg: 1e9, on: 1, ez: -4, mid: bad, em: true } })); const g = p.$('#kitGrid'), s = g ? decodeURIComponent(g.innerHTML) : '';
  check('damaged or hostile values become safe ones', !!g && g.querySelectorAll('img').length === 1 && !/<script|undefined|NaN/.test(s) && !win.__x && !p.errors.length, p.errors.join('|').slice(0, 300)); }
{ const { p } = await team(wd([U()], 3, { L: 'x' })); check('a broken map: the plain uniforms, no error', !p.$('#kitGrid') && !!p.$('#lookCard .pvrow') && !p.errors.length); }
check('teamart.js is in the page byte for byte', html.includes(fs.readFileSync(path.join(here, '..', 'src', 'teamart.js'), 'utf8')));
check('no ABC button and no STADIUM word on the page', !/btnCodeKb/.test(html) && !/'STADIUM'/.test(html));
process.exit(summary('HQ 0.46') ? 0 : 1);
