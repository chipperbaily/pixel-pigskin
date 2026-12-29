// ADMIN 0.45 (board #538, #528; Build v5.90): REPORTS adds up the SPEED and QUIET lines of the automatic reports: phones, worst first, and hidden errors by version, newest first.
// Sandbox only (jsdom + the fake SDK). Run: node tests/hq-v045-speed-quiet.test.mjs   (ADMIN_HTML= points at the page)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';
const html = fs.readFileSync(process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname, 'utf8');
const U = { uid: 'uidAdminAAAA1', email: 'micahbennett@gmail.com', displayName: 'Micah' }, NOW = Date.now();
async function open(docs) {
  const w = makeWorld(U.uid); docs.forEach((d, i) => w.put('adminReports/r' + i, { txt: d.txt, t: NOW - i * 3600000, v: d.v || '5.90', by: 'ph' + i, from: 'a@example.com' }));
  const p = openPage(w.sdk({ google: U, restored: true }), { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html', storage: { 'pp-admin-keep': '1' } });
  for (let i = 0; i < 300 && !p.$('[data-sec="reports"]'); i++) await sleep(10);
  await p.click('[data-sec="reports"]', false); for (let i = 0; i < 300 && !p.$('#repSpeed'); i++) await sleep(10);
  p.world = w; return p;
}
const S = (ph, d, g) => 'SPEED ' + JSON.stringify({ v: 1, ph, d, g }), Q = (n) => 'QUIET ' + JSON.stringify({ v: 1, n });
const rep = (...l) => ['PIXEL PIGSKIN REPORT', 'WHAT HAPPENED: (AUTOMATIC BALANCE REPORT)', 'ERRORS SINCE THE LAST REPORT: NONE', 'DEVICE: 412x915, 2.6, touch', ...l].join('\n');
const p = await open([
  { txt: rep('SPEED SINCE THE LAST REPORT, Pixel 7a:', ' PIXEL: 6000 FRAMES', S('Pixel 7a', [915, 412, 2.63], { PIXEL: [6000, 100000, 60, 6, 0, 0], 'STADIUM 3D': [1000, 40000, 700, 200, 2, 1] }), 'QUIET ERRORS SINCE THE LAST REPORT: ', ' 3x fd:fdTick V5.90 (gone)', Q({ '5.90': { 'fd:fdTick': 3, 'ol:send': 1 }, '5.9': { 'old:one': 2 } })) },
  { txt: rep(S('Pixel 7a', [412, 915, 2.63], { 'STADIUM 3D': [1000, 60000, 900, 300, 0, 0] }), Q({ '5.90': { 'ol:send': 5 } })) },
  { txt: rep(S('iPhone', [390, 844, 3], { PIXEL: [6000, 100000, 0, 0, 0, 0] }), Q({ '5.100': { 'a:b': 1 } })), v: '5.91' },
  { txt: rep(S('Tiny', [320, 640, 2], { PIXEL: [100, 10000, 100, 100, 0, 0] })) },
  { txt: rep('SPEED {"v":1,"ph":"Cut", "g":{"PIXEL":[1', 'QUIET {bad') },
  { txt: rep(S('<img src=x onerror=1>', 'x', { PIXEL: ['a', null, 5], __proto__x: [700, 7000, 0, 0, 0, 0] }), Q({ '5.90': { '<b>x</b>': 1, y: 'no' } })) },
  { txt: 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: an old one' }]);
const rows = (sel) => p.$$(sel + ' tbody tr').map((r) => [...r.cells].map((c) => c.textContent));
const sp = rows('#spdTable');
check('the two STADIUM 3D reports of one phone add up, turned or not: 2000 frames in 100 s = 20 a second, first in the list', sp[0][0] === 'Pixel 7a' && sp[0][1] === '412x915 @2.63' && sp[0][2] === 'GRIDIRON 3D' && /^20\b/.test(sp[0][4]) && /SLOW/.test(sp[0][4]) && sp[0][5] === '80%' && sp[0][6] === '25%' && sp[0][7] === '2' && sp[0][8] === '1' && sp[0][10] === '2', JSON.stringify(sp[0]));
check('worst first', sp.slice(0, 3).map((r) => parseInt(r[4], 10)).every((x, i, a) => !i || a[i - 1] <= x), JSON.stringify(sp.map((r) => r[4])));
check('too little play goes last and says so', sp[sp.length - 1][0] === 'Tiny' && /LITTLE PLAY/.test(sp[sp.length - 1][4]));
check('the version is the report\'s own', sp.some((r) => r[0] === 'iPhone' && r[3] === '5.91'));
check('hidden errors: newest version first, 5.100 before 5.90 before 5.9', p.$$('#repQuiet h3').map((h) => h.getAttribute('data-qv')).join() === '5.100,5.90,5.9', p.$$('#repQuiet h3').map((h) => h.textContent).join('|'));
const q590 = p.$$('#repQuiet .wrap')[1].textContent;
check('counts add up over the reports, most first', /^TIMESWHEREREPORTS6xol:send23xfd:fdTick1/.test(q590), q590);
check('cut or odd lines are skipped; names from a phone stay text', !/Cut/.test(p.$('#repSpeed').textContent) && !p.$('#main img') && !p.$('#main b b') && /<b>x<\/b>/.test(p.$('#repQuiet').textContent) && !p.errors.length, p.errors.join('|').slice(0, 200));
check('the quiet rows are not counted as errors', !/fd:fdTick/.test((p.$('#repSummary') || {}).textContent || ''));
check('nothing was written to the cloud', p.world.writes === 0);
const o = await open([{ txt: 'PIXEL PIGSKIN REPORT\nWHAT HAPPENED: an old one' }]);
check('with old reports only, both boxes say so', !!o.$('#spdNone') && !!o.$('#qtNone') && !o.errors.length);
process.exit(summary('hq-v045-speed-quiet') ? 0 : 1);
