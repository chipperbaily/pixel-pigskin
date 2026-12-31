// HQ 0.32: the 68-play library (RUN and PLAY ACTION plays), play limit 120, in the admin LIBRARY tab and HQ's PLAYBOOK. Sandbox only (jsdom).
// Run: node tests/hq-v032-runplays.test.mjs   (ADMIN_HTML=, HQ_HTML=, PD_JS= point at the files)
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, GOOGLE_A, sleep, html as HQ } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const PD = process.env.PD_JS || '/mnt/user-data/uploads/Pigskin/src/pd.js';
const ADMIN = process.env.ADMIN_HTML || new URL('../pigskin-admin.html', import.meta.url).pathname;
const pd = fs.readFileSync(PD, 'utf8');
const a = pd.indexOf('const NFLC=['), b = pd.indexOf('}];', a) + 3;
const NFLC = new Function(pd.slice(a, b) + '\nreturn NFLC;')(), N = NFLC.length;

console.log('== the page code');
const tick = () => sleep(15);
const p = openPage(makeWorld(GOOGLE_A.uid).sdk({}), { html: fs.readFileSync(ADMIN, 'utf8'), url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html' });
const W = p.w, d = W.document; const saved = []; W.download = (n, t) => saved.push({ n, t });
await tick();
check('the library has the phone\'s plays, equal to pd.js NFLC', W.PB.lib.length === N && N >= 81 && JSON.stringify(W.PB.lib) === JSON.stringify(NFLC), W.PB.lib.length);
check('the run plays and the play-action plays', W.PB.lib.filter((q) => q.run).map((q) => q.name).join() === 'DIVE,TOSS,DRAW,JET SWEEP,POWER,QB SNEAK,READ OPTION,SINGLE WING,INSIDE ZONE,STRETCH' && W.PB.lib.filter((q) => q.pa).map((q) => q.name).join() === 'PA POST,PA SEAMS,BOOTLEG,TE POP');
check('kinds: RUN and PLAY ACTION', W.PB.kind(W.PB.lib[62]) === 'RUN' && W.PB.kind(W.PB.lib[66]) === 'PLAY ACTION');
const jet = W.PB.lib.find((q) => q.name === 'JET SWEEP');
check('JET SWEEP hole is the one of v6.58 [1,-9]', JSON.stringify(jet.run.h) === '[1,-9]');
const rp = W.PB.routePath(W.PB.lib[62].p[3], -5, 15.5, W.PB.lib[62].run);
check('DIVE carrier path: the hole, then 4 yd upfield', rp.cont && rp.pts.length === 2 && rp.pts[0].x === 1 && rp.pts[0].y === 17.5 && rp.pts[1].x === 5, JSON.stringify(rp));
check('limit 120 in the editor', W.LIB_MAXP === 120);
const sv = W.PB.savePlays({ plays: NFLC });
check('a book read from the cloud keeps run and pa and every play, field for field', sv.length === N && JSON.stringify(sv) === JSON.stringify(NFLC) && JSON.stringify(sv[62].run) === JSON.stringify(NFLC[62].run) && sv[66].pa === 1 && !sv[0].run && !sv[0].pa);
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
check('export keeps run:{k,c,h} and pa:1', /\{name:'DIVE',ds:'Inside run: short yardage.',run:\{k:'dive',c:3,h:\[1,-2.5\]\},p:\[/.test(blk) && /\{name:'PA POST',ds:'Fake run, then deep: vs run defenses.',pa:1,p:\[/.test(blk) && /\{name:'JET SWEEP',ds:'Fast sweep to the edge: vs prevent.',run:\{k:'jet',c:2,h:\[1,-9\]\},p:\[/.test(blk));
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
check('a draft keeps run and pa', W.LIB.plays.length === N + 1 && !!W.LIB.plays[62].run && W.LIB.plays[66 + 1].pa === 1, W.LIB.plays.length);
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
check('HQ: the standard library lists every play', /STANDARD LIBRARY|standard library/.test(q.text()) && qd.querySelectorAll('#pbGrid .pbcard').length === N, qd.querySelectorAll('#pbGrid .pbcard').length);
const kc = (k) => (qd.querySelector('#pbKinds [data-kind="' + k + '"]') || {}).textContent;
check('HQ: kind buttons RUN and PLAY ACTION', kc('RUN') === 'RUN (10)' && kc('PLAY ACTION') === 'PLAY ACTION (4)' && kc('SCREEN') === 'SCREEN (5)', kc('RUN') + ' / ' + kc('PLAY ACTION'));
qd.querySelector('#pbKinds [data-kind="RUN"]').click(); await sleep(20);
check('HQ: RUN shows 10 cards, each with a yellow carrier arrow', qd.querySelectorAll('#pbGrid .pbcard').length === 10 && [...qd.querySelectorAll('#pbGrid .pbcard')].every((c) => c.querySelector('g[stroke="#ffd400"] path')));
qd.querySelector('#pbGrid .pbcard').click(); await sleep(20);
check('HQ: DIVE detail has the run note and a ROUTE column with RUN', /RUN PLAY \(DIVE\)/.test(qd.querySelector('#pbRunNote').textContent) && /RUN/.test(qd.querySelector('#pbDetail table').textContent));
let bad = 0; q.w.eval("state.pb.sel = -1; state.pb.kind = 'ALL'; render();"); await sleep(20);
for (let i = 0; i < N; i++) { q.w.eval("state.pb.sel = " + i + "; render();"); if (!qd.querySelector('#pbDetail svg')) bad++; }
check('HQ: every one of the plays opens in detail with a diagram', bad === 0 && q.errors.length === 0, bad + ' ' + q.errors.join(' | '));
const at = (n) => NFLC.findIndex((x) => x.name === n), show = async (n) => { q.w.eval('state.pb.sel = ' + at(n) + '; render();'); await sleep(10); };
await show('SINGLE WING'); check('HQ: SINGLE WING says the QB carries, and his arrow is drawn', /ball carrier is THE QB/.test(qd.querySelector('#pbRunNote').textContent) && !!qd.querySelector('#pbDetail svg g[data-qb] path'));
await show('SPRINT OUT'); check('HQ: a rollout has its note and the card line', /ROLLOUT/.test(qd.querySelector('#pbQbNote').textContent) && /sprints out/.test(qd.querySelector('#pbDs').textContent));
check('HQ: 60 plays on PIXEL, the others say GRIDIRON ONLY', await (async () => { q.w.eval("state.pb.sel = -1; state.pb.kind = 'ALL'; render();"); await sleep(20); const c = [...qd.querySelectorAll('#pbGrid .pbcard')].filter((x) => /GRIDIRON ONLY/.test(x.textContent)); return c.length === 29 && /60 of these 89/.test(qd.querySelector('#pbPixel').textContent) && c.some((x) => /JET SWEEP/.test(x.textContent)) && !c.some((x) => /STRETCH/.test(x.textContent)); })());
await show('SLUGGO'); check('HQ: SLUGGO shows its route by name', /SLUGGO/.test(qd.querySelector('#pbDetail table').textContent));
check('MAX POST DIG is a deep play, not a screen', W.PB.kind(NFLC[at('MAX POST DIG')]) === 'DEEP', W.PB.kind(NFLC[at('MAX POST DIG')]));
const prt = pd.slice(pd.indexOf('function routePath('), pd.indexOf('/* a saved play as the game would use it')), phonePath = new Function('clamp', 'RUN_UP', 'const pxNew = () => false;\n' + prt + '\nreturn routePath;')((v, x, y) => Math.max(x, Math.min(y, v)), 4);
const rn = (p) => p.run || (p.scr ? { scr: 1 } : null); let off = 0; NFLC.forEach((pl) => pl.p.forEach((s) => { if (JSON.stringify(phonePath(s, s.x, s.y, rn(pl))) !== JSON.stringify(W.PB.routePath(s, s.x, s.y, rn(pl)))) off++; }));
check('every route of every play is drawn as the phone draws it', off === 0, off);
process.exit(summary('hq-v032-runplays') ? 0 : 1);
