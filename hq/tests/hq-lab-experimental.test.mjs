// pigskin-library-experimental.html (look only; formations, moving players, run plays). Sandbox only (jsdom). Run: node tests/hq-lab-experimental.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, GOOGLE_A, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const HTML = process.env.LAB_HTML || (fs.existsSync('/home/claude/work/pigskin-library-experimental.html') ? '/home/claude/work/pigskin-library-experimental.html' : new URL('../pigskin-library-experimental.html', import.meta.url).pathname);
const html = fs.readFileSync(HTML, 'utf8');
const SRC = fs.readFileSync(new URL('../hqsrc/lab.js', import.meta.url), 'utf8');
const p = openPage(makeWorld(GOOGLE_A.uid).sdk({}), { html, url: 'file:///D:/PigskinHQ/pigskin-library-experimental.html' });
const W = p.w, d = W.document;
const saved = []; W.download = (name, text, type) => saved.push({ name, text, type });
const tick = () => sleep(15);
const click = async (sel) => { const e = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!e) throw new Error('no element ' + sel); e.click(); await tick(); };
const setv = async (sel, v) => { const e = d.querySelector(sel); e.value = v; e.dispatchEvent(new W.Event('change', { bubbles: true })); await tick(); };
const names = () => [...d.querySelectorAll('#labList button')].map((b) => b.querySelector('span').textContent.replace(/^\* /, ''));
const evalNflc = (code) => new Function(code + '\nreturn NFLC;')();
const J = (x) => JSON.stringify(x);

(async () => {
  await tick();
  check('title, footer and no tabs', /<title>Pixel Pigskin LIBRARY EXPERIMENTAL v0\.1<\/title>/.test(html) && /EXPERIMENTAL v0\.1/.test(d.querySelector('footer').textContent) && !d.querySelector('[data-sec]'));
  check('no cloud code in the page (no Firebase, no sign-in)', !/firebase|gstatic|signInWith|getFirestore/i.test(html) && !d.querySelector('#btnAdminGoogle'));
  check('35 plays and a field with five movable receivers', names().length === 35 && d.querySelectorAll('#labDia [data-drag^="r"]').length === 5);
  check('the starting library is the game\'s (35 plays, none is a run play)', W.LAB.plays.length === 35 && W.LAB.plays.every((q) => !q.run) && J(W.LAB.plays) === J(W.PB.lib));

  // formations
  const FORMS = W.FORMS;
  check('there are 8 formation presets and every one is legal for all five', FORMS.length === 8 && FORMS.every((f) => { const q = JSON.parse(J(W.LAB.plays[0])); W.applyForm(q, f); return W.playWhy(q) === null; }), FORMS.map((f) => { const q = JSON.parse(J(W.LAB.plays[0])); W.applyForm(q, f); return f.k + ':' + W.playWhy(q); }).join(' | '));
  check('the first preset is the game\'s own alignment', FORMS[0].pos.every((xy, i) => xy[0] === W.PB.BASE[i][0] && xy[1] === W.PB.BASE[i][1]));
  await setv('#labForm', '1');
  check('TRIPS RIGHT moves the five', W.LAB.plays[0].p.every((s, i) => s.x === FORMS[1].pos[i][0] && s.y === FORMS[1].pos[i][1]) && /CHANGED: SMASH/.test(d.querySelector('#labChanges').textContent));
  check('routes are kept when the formation changes', W.LAB.plays[0].p.map((s) => s.t).join() === 'hitch,hitch,corner,flat,corner');
  await click('#btnLabMirror');
  check('MIRROR flips across the field', W.LAB.plays[0].p.every((s, i) => s.y === 40 - FORMS[1].pos[i][1]));
  await click('#btnLabMirror');
  check('MIRROR twice is the same', W.LAB.plays[0].p.every((s, i) => s.y === FORMS[1].pos[i][1]));
  await click('#btnLabUndo'); await click('#btnLabUndo'); await click('#btnLabUndo');
  check('UNDO goes back to the starting play', J(W.LAB.plays[0]) === J(W.PB.lib[0]), W.LAB.hist.length);

  // typed positions and the placement rules
  await setv('[data-pos="0"] input[data-f="x"]', '-1'); await setv('[data-pos="0"] input[data-f="y"]', '20');
  check('a spot inside the line is refused, with a reason', W.LAB.plays[0].p[0].y === 5 && /CANNOT STAND THERE/.test(d.querySelector('#labNote').textContent), d.querySelector('#labNote').textContent);
  await setv('[data-pos="0"] input[data-f="y"]', '5.3');
  check('a legal spot is taken, in half yards', W.LAB.plays[0].p[0].y === 5.5, W.LAB.plays[0].p[0].y);
  await setv('[data-pos="1"] input[data-f="y"]', '5.5'); await setv('[data-pos="1"] input[data-f="x"]', '-1');
  check('too close to another receiver is refused', W.LAB.plays[0].p[1].y === 35);
  await setv('[data-pos="3"] input[data-f="x"]', '-4.5'); await setv('[data-pos="3"] input[data-f="y"]', '20');
  check('on top of the QB is refused (the RB went to 4.5 behind, across 20: 0.5 from the QB)', W.LAB.plays[0].p[3].y === 15.5, J(W.LAB.plays[0].p[3]));
  await click('#btnLabReset');

  // run plays
  await click('#labRun');
  const q0 = () => W.LAB.plays[0];
  check('RUN PLAY on: the RB carries, the other four block, the tag says RUN', !!q0().run && q0().run.k === 'DIVE' && q0().p.every((s) => s.t === 'block') && /^RUN$/.test(d.querySelector('.libname .tag').textContent) && /CARRIES THE BALL/.test(d.querySelector('#labSide [data-rcv="3"]').textContent));
  check('the run path and the hole are drawn and the hole can be dragged', !!d.querySelector('#labDia .labrunpath') && !!d.querySelector('#labDia .labhole') && !!d.querySelector('#labDia [data-drag="hole"]'));
  await setv('#labRunKind', 'SWEEP LEFT');
  check('a kind of run sets its hole', q0().run.k === 'SWEEP LEFT' && q0().run.hole.x === 2 && q0().run.hole.y === 6);
  await setv('#labHoleY', '99'); await setv('#labHoleX', '-4');
  check('the hole is kept inside the field (x 0 to 12, y 2 to 38)', q0().run.hole.y === 38 && q0().run.hole.x === 0);
  await setv('[data-rcv="2"] select[data-f="t"]', 'slant');
  check('a receiver can run a route on a run play (play action)', q0().p[2].t === 'slant' && q0().p[2].d === 9);
  check('the list tag says RUN', /RUN$/.test(d.querySelector('#labList button.on').textContent));

  // export round trip
  await click('#btnLabCode');
  const f1 = saved[saved.length - 1];
  check('SAVE AS GAME CODE wrote one file with a comment, full plays and the run', f1.name === 'pixel-pigskin-library-experimental.js' && /^\/\*/.test(f1.text) && /const NFLC=\[/.test(f1.text) && /run:\{k:'SWEEP LEFT',hole:\{x:0,y:38\}\}/.test(f1.text));
  check('round trip: the exported code is exactly the library on screen', J(evalNflc(f1.text)) === J(W.LAB.plays));
  await click('#btnLabReset');
  await click('#btnLabCode');
  check('an unchanged library exports as the game\'s own 35 plays', J(evalNflc(saved[saved.length - 1].text)) === J(W.PB.lib));

  // drafts
  await setv('#labForm', '5'); await click('#labRun');
  await click('#btnLabDraft');
  const dr = saved[saved.length - 1];
  check('a draft is JSON with the run play and the formation', dr.name === 'pixel-pigskin-library-experimental-draft.json' && JSON.parse(dr.text).plays.length === 35 && JSON.parse(dr.text).plays[0].run);
  const was = J(W.LAB.plays);
  await click('#btnLabReset');
  const openDraft = async (text) => { const inp = d.querySelector('#inLabDraft'); Object.defineProperty(inp, 'files', { value: [new W.File([text], 'x.json')], configurable: true }); inp.dispatchEvent(new W.Event('change', { bubbles: true })); await sleep(80); };
  await openDraft(dr.text);
  check('opening the draft brings back the same plays', J(W.LAB.plays) === was);
  await openDraft(J({ v: 1, plays: W.PB.lib.slice(0, 3) }));
  check('a draft from the first LIBRARY page opens too (3 plays)', names().length === 3);
  await openDraft('nope {');
  check('a bad file shows a note and keeps the work', !!d.querySelector('#labFileNote') && names().length === 3);
  await click('#btnLabReset');

  // problems
  await setv('#labName', names()[1]);
  check('a duplicate name is a problem and SAVE AS GAME CODE is off', !!d.querySelector('#labProblems') && d.querySelector('#btnLabCode').disabled);
  await click('#btnLabReset');
  W.LAB.plays[0].p[0].x = 0; W.render(); await tick();
  check('an illegal alignment in the data is a problem too', !!d.querySelector('#labProblems') && /WR 1/.test(d.querySelector('#labProblems').textContent) && d.querySelector('#btnLabCode').disabled);

  check('the source has no innerHTML and no cloud calls', !/innerHTML/.test(SRC) && !/\b(setDoc|addDoc|updateDoc|deleteDoc|getDoc|fetch|XMLHttpRequest)\b/.test(SRC));
  summary();
})().catch((e) => { console.error(e); process.exit(1); });
