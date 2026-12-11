// HQ 0.32: the 68-play library (RUN and PLAY ACTION plays), play limit 120, in the admin LIBRARY tab and HQ's PLAYBOOK. Sandbox only (jsdom).
// Run: node tests/hq-v032-runplays.test.mjs   (ADMIN_HTML=, HQ_HTML=, PD_JS= point at the files)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, GOOGLE_A, sleep, html as HQ } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const PD = process.env.PD_JS || '/mnt/user-data/uploads/Pigskin/src/pd.js';
const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const pd = fs.readFileSync(PD, 'utf8');
const a = pd.indexOf('const NFLC=['), b = pd.indexOf('];', pd.indexOf("{name:'PA SEAMS'")) + 2;
const NFLC = new Function(pd.slice(a, b) + '\nreturn NFLC;')();

console.log('== the page code');
const tick = () => sleep(15);
const p = openPage(makeWorld(GOOGLE_A.uid).sdk({}), { html: fs.readFileSync(ADMIN, 'utf8'), url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html' });
const W = p.w, d = W.document; const saved = []; W.download = (n, t) => saved.push({ n, t });
await tick();
check('the library has the phone\'s 68 plays, equal to pd.js NFLC', W.PB.lib.length === 68 && JSON.stringify(W.PB.lib) === JSON.stringify(NFLC), W.PB.lib.length);
check('4 run plays (DIVE, TOSS, DRAW, JET SWEEP) and 2 play-action plays', W.PB.lib.filter((q) => q.run).map((q) => q.name).join() === 'DIVE,TOSS,DRAW,JET SWEEP' && W.PB.lib.filter((q) => q.pa).map((q) => q.name).join() === 'PA POST,PA SEAMS');
check('kinds: RUN and PLAY ACTION', W.PB.kind(W.PB.lib[62]) === 'RUN' && W.PB.kind(W.PB.lib[66]) === 'PLAY ACTION');
const jet = W.PB.lib.find((q) => q.name === 'JET SWEEP');
check('JET SWEEP hole is the v3.24 one [5,-6]', JSON.stringify(jet.run.h) === '[5,-6]');
const rp = W.PB.routePath(W.PB.lib[62].p[3], -5, 15.5, W.PB.lib[62].run);
check('DIVE carrier path: the hole, then 4 yd upfield', rp.cont && rp.pts.length === 2 && rp.pts[0].x === 1 && rp.pts[0].y === 17.5 && rp.pts[1].x === 5, JSON.stringify(rp));
check('limit 120 in the editor', W.LIB_MAXP === 120);
const sv = W.PB.savePlays({ plays: NFLC });
check('a book read from the cloud keeps run and pa and all 68 plays', sv.length === 68 && JSON.stringify(sv[62].run) === JSON.stringify(NFLC[62].run) && sv[66].pa === 1 && !sv[0].run && !sv[0].pa);
check('a run play without a valid hole is dropped to a plain play (no crash)', (() => { const q = JSON.parse(JSON.stringify(NFLC[62])); q.run = { k: 'dive', c: 9, h: [1] }; const r = W.PB.savePlays({ plays: [q] }); return r.length === 1 && !r[0].run; })());

console.log('== admin LIBRARY: a run play');
d.querySelector('[data-sec="library"]').click(); await tick();
d.querySelector('#libList button[data-play="62"]').click(); await tick();
const car = d.querySelector('#libRoutes [data-rcv="3"] select');
check('DIVE: the carrier row is RUN and locked', car.disabled && car.value === 'run' && /RUN/.test(car.textContent), car.value);
check('DIVE: the other receivers are still editable', !d.querySelector('#libRoutes [data-rcv="0"] select').disabled);
check('DIVE: a note says what it is', /RUN PLAY \(DIVE\)/.test(d.querySelector('#libRunNote').textContent));
const g = d.querySelector('#libDia svg g[data-rcv="3"]');
check('DIVE: the yellow arrow is drawn (hole, then upfield)', g.getAttribute('stroke') === '#ffd400' && /^M[\d. ]+ L[\d. ]+ L[\d. ]+$/.test(g.querySelector('path').getAttribute('d')), g.querySelector('path') && g.querySelector('path').getAttribute('d'));
d.querySelector('#libList button[data-play="66"]').click(); await tick();
check('PA POST: a play-action note, routes editable', /PLAY ACTION/.test(d.querySelector('#libRunNote').textContent) && !d.querySelector('#libRoutes [data-rcv="3"] select').disabled);
d.querySelector('#btnLibCode').click(); await tick();
const code = saved.pop().t, blk = code.split('*/\n')[1];
check('export keeps run:{k,c,h} and pa:1', /\{name:'DIVE',run:\{k:'dive',c:3,h:\[1,-2.5\]\},p:\[/.test(blk) && /\{name:'PA POST',pa:1,p:\[/.test(blk) && /\{name:'JET SWEEP',run:\{k:'jet',c:2,h:\[5,-6\]\},p:\[/.test(blk));
check('export round trip equals the library, run carriers written with d:0', JSON.stringify(new Function(blk + '\nreturn NFLC;')()) === JSON.stringify(NFLC) && /t:'run',d:0,f:0/.test(blk));
// edit another receiver of a run play, copy it, draft round trip
d.querySelector('#libList button[data-play="62"]').click(); await tick();
const e0 = d.querySelector('#libRoutes [data-rcv="0"] input[data-f="d"]'); e0.value = '18'; e0.dispatchEvent(new W.Event('change', { bubbles: true })); await tick();
check('editing a receiver of DIVE keeps its run field', W.LIB.plays[62].run.k === 'dive' && W.LIB.plays[62].p[0].d === 18 && W.LIB.plays[62].p[3].t === 'run');
d.querySelector('#btnLibDup').click(); await tick();
check('COPY of a run play keeps run', !!W.LIB.plays[63].run && W.LIB.plays[63].name !== 'DIVE');
d.querySelector('#btnLibDraft').click(); await tick();
const draft = saved.pop().t; d.querySelector('#btnLibReset').click(); await tick();
const inp = d.querySelector('#inLibDraft'); Object.defineProperty(inp, 'files', { value: [new W.File([draft], 'd.json')], configurable: true });
inp.dispatchEvent(new W.Event('change', { bubbles: true })); await sleep(80);
check('a draft keeps run and pa', W.LIB.plays.length === 69 && !!W.LIB.plays[62].run && W.LIB.plays[66 + 1].pa === 1, W.LIB.plays.length);
console.log('== admin LIBRARY: 120 plays');
W.LIB.plays = []; for (let i = 0; i < 119; i++) W.LIB.plays.push(JSON.parse(JSON.stringify(NFLC[0]))), W.LIB.plays[i].name = 'P' + i; W.render(); await tick();
check('119 plays: NEW is allowed, no problem shown', !d.querySelector('#btnLibNew').disabled && !d.querySelector('#libProblems'));
d.querySelector('#btnLibNew').click(); await tick();
check('120 plays: allowed, NEW now disabled', W.LIB.plays.length === 120 && d.querySelector('#btnLibNew').disabled && !d.querySelector('#libProblems'));
W.LIB.plays.push(Object.assign(JSON.parse(JSON.stringify(NFLC[0])), { name: 'P999' })); W.render(); await tick();
check('121 plays: a problem is shown and SAVE is off', /More than 120 plays/.test(d.querySelector('#libProblems').textContent) && d.querySelector('#btnLibCode').disabled);

console.log('== HQ PLAYBOOK');
const q = openPage(null, {}); const qd = q.d; await sleep(30);
q.w.eval("state.view = 'playbook'; render();"); await sleep(30);
check('HQ: no script error', q.errors.length === 0, q.errors.join(' | '));
check('HQ: the standard library lists 68 plays', /STANDARD LIBRARY|standard library/.test(q.text()) && qd.querySelectorAll('#pbGrid .pbcard').length === 68, qd.querySelectorAll('#pbGrid .pbcard').length);
const kc = (k) => (qd.querySelector('#pbKinds [data-kind="' + k + '"]') || {}).textContent;
check('HQ: kind buttons RUN (4) and PLAY ACTION (2)', kc('RUN') === 'RUN (4)' && kc('PLAY ACTION') === 'PLAY ACTION (2)', kc('RUN') + ' / ' + kc('PLAY ACTION'));
qd.querySelector('#pbKinds [data-kind="RUN"]').click(); await sleep(20);
check('HQ: RUN shows 4 cards, each with a yellow carrier arrow', qd.querySelectorAll('#pbGrid .pbcard').length === 4 && [...qd.querySelectorAll('#pbGrid .pbcard')].every((c) => c.querySelector('g[stroke="#ffd400"] path')));
qd.querySelector('#pbGrid .pbcard').click(); await sleep(20);
check('HQ: DIVE detail has the run note and a ROUTE column with RUN', /RUN PLAY \(DIVE\)/.test(qd.querySelector('#pbRunNote').textContent) && /RUN/.test(qd.querySelector('#pbDetail table').textContent));
let bad = 0; q.w.eval("state.pb.sel = -1; state.pb.kind = 'ALL'; render();"); await sleep(20);
for (let i = 0; i < 68; i++) { q.w.eval("state.pb.sel = " + i + "; render();"); if (!qd.querySelector('#pbDetail svg')) bad++; }
check('HQ: every one of the 68 plays opens in detail with a diagram', bad === 0 && q.errors.length === 0, bad + ' ' + q.errors.join(' | '));
process.exit(summary('hq-v032-runplays') ? 0 : 1);
