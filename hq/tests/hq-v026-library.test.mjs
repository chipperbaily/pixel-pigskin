// HQ 0.26, pigskin-admin.html LIBRARY tab (look only). Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v026-library.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import { check, summary, openPage, GOOGLE_A, sleep } from './lib.mjs';
import { makeWorld } from './admin-fake.mjs';

const ADMIN_HTML = process.env.ADMIN_HTML || (fs.existsSync('/home/claude/work/pigskin-admin.html') ? '/home/claude/work/pigskin-admin.html' : new URL('../pigskin-admin.html', import.meta.url).pathname);
const html = fs.readFileSync(ADMIN_HTML, 'utf8');
const w0 = makeWorld(GOOGLE_A.uid);
const sdk = w0.sdk({});
const p = openPage(sdk, { html, url: 'https://chipperbaily.github.io/pixel-pigskin/pigskin-admin.html' });
const W = p.w, d = W.document;
const saved = []; W.download = (name, text, type) => saved.push({ name, text, type });
const tick = () => sleep(15);
const click = async (sel) => { const e = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!e) throw new Error('no element ' + sel); e.click(); await tick(); };
const setv = async (sel, v) => { const e = d.querySelector(sel); e.value = v; e.dispatchEvent(new W.Event('change', { bubbles: true })); await tick(); };
const names = () => [...d.querySelectorAll('#libList button')].map((b) => b.querySelector('span').textContent.replace(/^\* /, ''));
const evalNflc = (code) => { const mk = W.PB.mkPlay; return new Function('mkPlay', code + '\nreturn NFLC;')(mk); };

(async () => {
  await tick();
  check('the tab list has LIBRARY', [...d.querySelectorAll('[data-sec]')].some((b) => b.dataset.sec === 'library' && b.textContent === 'LIBRARY'));
  check('title and footer say v0.45', /<title>Pixel Pigskin ADMIN v0\.45<\/title>/.test(html) && /ADMIN v0\.45\. Looks, downloads, and clears only what you confirm\./.test(d.querySelector('footer').textContent), d.querySelector('footer') && d.querySelector('footer').textContent);
  await click('[data-sec="library"]');
  check('works signed out: the editor is shown without a sign-in', !!d.querySelector('#libPane') && !d.querySelector('#btnSignIn'));
  const N = W.PB.lib.length;
  check('every library play listed', N >= 81 && names().length === N, names().length);
  check('diagram drawn', !!d.querySelector('#libDia svg'));
  check('five receiver rows', d.querySelectorAll('#libRoutes [data-rcv]').length === 5);
  check('no change message', /No change from the game/.test(d.querySelector('#libChanges').textContent));

  // round trip: unchanged export evaluates to exactly the game's library
  await click('#btnLibCode');
  check('SAVE AS GAME CODE saved one file', saved.length === 1 && saved[0].name === 'pixel-pigskin-library.js', JSON.stringify(saved.map((s) => s.name)));
  let back = evalNflc(saved[0].text);
  check('round trip: exported code evaluates to the original library', JSON.stringify(back) === JSON.stringify(W.PB.lib));
  check('file starts with a comment and has NFLC', /^\/\*/.test(saved[0].text) && /const NFLC=\[/.test(saved[0].text));

  check('file is the v2.89 full-play layout (no mkPlay)', !/mkPlay/.test(saved[0].text.split('*/')[1]) && /\{name:'CORNER POST',ds:'[^']+',p:\[\{x:-1,y:5,t:'corner',d:14,f:0\}/.test(saved[0].text));
  const PD = process.env.PD_JS || '/mnt/user-data/uploads/Pigskin/src/pd.js';
  if (fs.existsSync(PD)) { const pd = fs.readFileSync(PD, 'utf8'); const blk = saved[0].text.split('*/\n')[1]; const pdNoNotes = pd.replace(/^\/\*[\s\S]*?\*\/\n/gm, '').replace(/ *\/\* v[0-9.]+[^\n]*\*\//g, ''); check('unchanged export equals the phone\'s NFLC block in pd.js byte for byte (its notes between the plays left out)', pdNoNotes.includes(blk.trim()), blk.slice(0, 80)); }

  // edit a route type and depth and flip
  const sel0 = d.querySelector('#libRoutes [data-rcv="0"] select');
  const firstName = names()[0];
  await setv('#libRoutes [data-rcv="0"] select', sel0.querySelector('option:nth-child(3)').value);
  check('route changed, play marked changed', /^\* /.test(d.querySelector('#libList button').querySelector('span').textContent) && /CHANGED: /.test(d.querySelector('#libChanges').textContent));
  await setv('#libRoutes [data-rcv="1"] input[data-f="d"]', '99');
  check('depth clamped to 30', W.LIB.plays[0].p[1].d === 30, W.LIB.plays[0].p[1].d);
  await setv('#libRoutes [data-rcv="1"] input[data-f="d"]', '1');
  check('depth clamped to 3', W.LIB.plays[0].p[1].d === 3);
  const fl = d.querySelector('#libRoutes [data-rcv="2"] input[data-f="f"]'); fl.checked = true; fl.dispatchEvent(new W.Event('change', { bubbles: true })); await tick();
  check('flip set', W.LIB.plays[0].p[2].f === 1);
  await click('#btnLibCode');
  back = evalNflc(saved[1].text);
  check('edited export evaluates to the edited library', JSON.stringify(back) === JSON.stringify(W.LIB.plays));
  check('edited export differs from the original', JSON.stringify(back) !== JSON.stringify(W.PB.lib));

  // undo
  const h = W.LIB.hist.length;
  await click('#btnLibUndo');
  check('undo steps back', W.LIB.hist.length === h - 1 && W.LIB.plays[0].p[2].f !== 1);

  // name editing
  await setv('#libName', 'my new play!! extra long name');
  check('name cleaned, uppercased and cut to 14', W.LIB.plays[0].name === 'MY NEW PLAY EX', W.LIB.plays[0].name);
  await setv('#libName', firstName);

  // new, duplicate, move, delete
  await click('#btnLibNew');
  check('new play added at the end and selected', names().length === N + 1 && W.LIB.sel === N && /NEW PLAY 1/.test(names()[N]));
  check('new play has default routes', JSON.stringify(W.LIB.plays[N].p.map((s) => s.t)) === JSON.stringify(['go', 'go', 'go', 'flat', 'curl']));
  await click('#btnLibDup');
  check('duplicate gets a new unique name', names().length === N + 2 && new Set(names()).size === N + 2, names().slice(N).join('|'));
  await click('#btnLibUp');
  check('move up swaps', W.LIB.sel === N);
  await click('#btnLibDel');
  check('delete removes', names().length === N + 1);
  check('added play shows in the changes', /ADDED: NEW PLAY 1/.test(d.querySelector('#libChanges').textContent));

  // validation: duplicate names disable the save
  await click('#libList button[data-play="1"]');
  const second = names()[1];
  await setv('#libName', names()[0]);
  check('duplicate name shows a problem and disables SAVE AS GAME CODE', !!d.querySelector('#libProblems') && d.querySelector('#btnLibCode').disabled);
  await setv('#libName', second);
  check('problem gone after the fix', !d.querySelector('#libProblems') && !d.querySelector('#btnLibCode').disabled);

  // draft save + open
  await click('#btnLibDraft');
  const draft = saved[saved.length - 1];
  check('draft is JSON with plays', draft.name === 'pixel-pigskin-library-draft.json' && JSON.parse(draft.text).plays.length === N + 1);
  await click('#btnLibReset');
  check('reset returns to the original plays', names().length === N && /No change from the game/.test(d.querySelector('#libChanges').textContent));
  const inp = d.querySelector('#inLibDraft');
  const file = new W.File([draft.text], 'draft.json', { type: 'application/json' });
  Object.defineProperty(inp, 'files', { value: [file], configurable: true });
  inp.dispatchEvent(new W.Event('change', { bubbles: true })); await sleep(80);
  check('opening the draft brings the plays back', names().length === N + 1, names().length);
  const bad = new W.File(['not json {'], 'bad.json');
  Object.defineProperty(d.querySelector('#inLibDraft'), 'files', { value: [bad], configurable: true });
  d.querySelector('#inLibDraft').dispatchEvent(new W.Event('change', { bubbles: true })); await sleep(80);
  check('a bad file shows a note and keeps the work', !!d.querySelector('#libNote') && names().length === N + 1);

  // work survives sign-in/out switching of tabs
  await click('[data-sec="health"]'); await click('[data-sec="library"]');
  check('LIB stays when you change tabs', names().length === N + 1);

  // look only
  check('no cloud writes by this page', w0.writes === 0, w0.writes);
  const src = fs.readFileSync(new URL('../hqsrc/admin.js', import.meta.url), 'utf8');
  check('no write function names in admin.js except the one setDoc on config/recs (the AUTO-RECORDING box)', !/\b(addDoc|updateDoc|writeBatch|runTransaction)\b/.test(src) && (src.match(/\bsetDoc\(/g) || []).length === 1);
  check('no innerHTML in admin.js', !/innerHTML/.test(src));
  check('library tab did not read anything', /Reads by this page: 0\./.test(d.querySelector('footer').textContent), d.querySelector('footer').textContent);
  process.exit(summary("hq-v026-library") ? 0 : 1);
})().catch((e) => { console.error(e); process.exit(1); });
