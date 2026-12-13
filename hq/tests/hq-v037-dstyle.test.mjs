// HQ 0.37: each league team's DEFENSIVE STYLE on its team page (board #62, Build v4.12). Worked out from the team NAME with the phone's own hash (tests/ds-v412-ref.js is a copy of the phone's ds.js);
// a saved dsty wins. Look-only. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v037-dstyle.test.mjs
process.env.TZ = 'America/New_York';
import fs from 'node:fs';
import vm from 'node:vm';
import { check, summary, openPage, newWorld, GOOGLE_A } from './lib.mjs';

// the phone's own functions, taken from its ds.js text (the reference copy)
const src = fs.readFileSync(new URL('./ds-v412-ref.js', import.meta.url), 'utf8');
const a = src.indexOf('const DS_BAL'), b = src.indexOf('const dsOff');
const ref = vm.runInNewContext(src.slice(a, b) + '\n({dsStyleOf, DS_STY, DS_KEYS, dsHash})', {});

// no League files in this sandbox: the page's own league reader (buildStd) and team card (teamExtrasCard) are run directly on made-up league documents
const w = newWorld(); const sdk = w.browser({ google: GOOGLE_A });
let writes = 0;
for (const k of ['setDoc', 'updateDoc', 'deleteDoc', 'addDoc', 'writeBatch', 'runTransaction']) { const f = sdk.X[k]; sdk.X[k] = (...x) => { writes++; return f ? f.apply(sdk.X, x) : undefined; }; }
const p = openPage(sdk);
const NAMES = ['HARBOR GIANTS', 'Mud Hens', 'RIVER CITY RAMBLERS', 'ÅNGSTRÖM TECH', 'North Shore Pilots', 'LAKE EFFECT', 'Dust Devils', 'TIDEWATER ANCHORS', 'IRON RIDGE', 'Copper Kings', 'SUNSET SURFERS', 'Prairie Dogs', 'GRANITE FALLS', 'Cedar Hollow', 'Bay Bridge Trolls', 'STONE MOUNTAIN'];
const J = { nm: 'STYLE LEAGUE', fmt: 'standard', ssn: 1, wk: 3, ph: 'reg', rules: {}, teams: NAMES.map((n, i) => ({ id: i, nm: n, cf: 0, dv: 0, rc: [0, 0, 0, 0, 0], lk: { c: '#aa0000', d: '#ffffff' }, ro: [] })) };
J.teams[5].dsty = 'blitz'; J.teams[6].dsty = 'bogus'; J.teams[7].nm = 12345;       // a saved style, a bad saved style, a number for a name
const m = p.w.buildStd(J, {});
const card = (t) => { const d = p.w.document.createElement('div'); p.w.teamExtrasCard(d, m, t); return d; };

console.log('== the team page');
let allOk = true, bad = '', seen = {};
m.teams.forEach((t, i) => {
  const line = (card(t).querySelector('#dstyLine') || { textContent: '' }).textContent;
  const nm = i === 7 ? '12345' : NAMES[i];
  const key = i === 5 ? 'blitz' : ref.dsStyleOf({ name: nm }), st = ref.DS_STY[key];
  seen[key] = (seen[key] || 0) + 1;
  const want = 'DEFENSIVE STYLE: ' + st.name + '. ' + st.line + (i === 5 ? ' (SAVED WITH THE LEAGUE)' : ' (WORKED OUT FROM THE TEAM NAME, THE SAME AS ON THE PHONE)');
  if (line !== want) { allOk = false; bad = i + ': ' + line + ' / want ' + want; }
});
check('16 teams: each page line is the style the phone picks (its hash, from ds.js), a saved one wins, a bad one is ignored, a numeric name is hashed as text', allOk && m.teams.length === 16, bad);
check('the style is a spread across 16 teams, not one value', Object.keys(seen).length >= 3, JSON.stringify(seen));
check('it sits right after the personality line', (() => { const d = card(m.teams[0]); const a = d.querySelector('#persLine'), b = d.querySelector('#dstyLine'); return !!a && !!b && (a.compareDocumentPosition(b) & 4) === 4; })());
check('the team keeps its raw name for the hash and the saved style (the page reader)', m.teams[0].nmRaw === 'HARBOR GIANTS' && m.teams[5].dsty === 'blitz' && m.teams[6].dsty === 'bogus' && m.teams[0].dsty === null);

console.log('== the rules of the function');
const D = p.w.DSTY;
check('the same hash as the phone for a spread of names (including accents, long and empty names)', ['HARBOR GIANTS', 'Mud Hens', 'ÅNGSTRÖM U', '', '12', 'A'.repeat(300), 'RIVER CITY RAMBLERS'].every((n) => D.hash(n) === ref.dsHash(n) && D.of({ name: n }).key === ref.dsStyleOf({ name: n })));
check('a saved dsty wins over the name, and a bad one is ignored', D.of({ dsty: 'run', name: 'X' }).key === 'run' && D.of({ dsty: 'run', name: 'X' }).from === 'saved' && D.of({ dsty: 'nope', name: 'HARBOR GIANTS' }).from === 'name' && D.of({ dsty: 'nope', name: 'HARBOR GIANTS' }).key === ref.dsStyleOf({ name: 'HARBOR GIANTS' }));
check('the six names and lines are the phone\'s', ref.DS_KEYS.every((k) => D.name(k) === ref.DS_STY[k].name && D.line(k) === ref.DS_STY[k].line));
check('no team: balanced', D.of(null).key === 'bal');

console.log('== look only');
check('nothing was written', writes === 0);
summary();
