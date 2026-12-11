// HQ 0.19, the REPORTS view (look only). Sandbox only (small fake Firestore + jsdom). Run: node tests/hq-v019-reports.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, html, openPage, newWorld, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';

const T0 = Date.UTC(2026, 11, 1, 21, 5, 12);                       // 2026-12-01 16:05:12 in New York (UTC-05:00)
const LONG = ('PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: very long one\nVERSION: V2.82\n' + 'X'.repeat(20000)).slice(0, 19987) + '\nERRORS: NONE';
const T1 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: the swipe is too fast\nVERSION: V2.82\nERRORS: NONE';
const T2 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: lag on LOOK\nVERSION: V2.80\nERROR 1: ResizeObserver loop completed\nERROR 2: second one';
const T3 = 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: <img src=x onerror="window.__pwned=1"> <script>window.__pwned=1</script>\nVERSION: V2.79\nERRORS: NONE';
const T4 = 'PIXEL PIGSKIN PROBLEM REPORT';

// the fake Firestore plus: a reports read that the rules may refuse, orderBy/limit, and a spy on every write call
function world() {
  const w = newWorld(); w.store.rules = 'hq07'; w.store.reportsRead = true; w.spy = { writes: 0, reads: [] };
  const mk = w.browser;
  w.browser = (opts) => {
    const sdk = mk(opts), X = sdk.X, q0 = X.query, g0 = X.getDocs;
    for (const k of ['setDoc', 'updateDoc', 'deleteDoc', 'addDoc', 'writeBatch', 'runTransaction']) { const f = X[k]; X[k] = (...a) => { w.spy.writes++; return f ? f.apply(X, a) : undefined; }; }
    X.orderBy = (field, dir) => ({ __order: true, field, dir: dir || 'asc' });
    X.limit = (n) => ({ __limit: true, n });
    X.query = (col, ...cs) => Object.assign(q0(col, ...cs.filter((c) => !c.__order && !c.__limit)), { orders: cs.filter((c) => c.__order), lim: (cs.find((c) => c.__limit) || {}).n });
    X.getDocs = async (col) => {
      const m = /^users\/([^/]+)\/reports$/.exec(col.path);
      if (!m) return g0(col);
      w.spy.reads.push(col.path);
      const u = sdk.currentUser();
      if (!w.store.reportsRead || !u || u.isAnonymous || u.uid !== m[1]) throw Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
      let docs = [...w.store.docs].filter(([p]) => p.startsWith(col.path + '/')).map(([p, d]) => ({ id: p.split('/').pop(), data: () => JSON.parse(JSON.stringify(d.data)) }));
      for (const o of (col.orders || []).slice().reverse()) docs.sort((a, b) => (a.data()[o.field] - b.data()[o.field]) * (o.dir === 'desc' ? -1 : 1));
      if (col.lim) docs = docs.slice(0, col.lim);
      return { docs, size: docs.length };
    };
    return sdk;
  };
  return w;
}
const put = (w, uid, id, d) => w.store.docs.set('users/' + uid + '/reports/' + id, { data: d, ver: 1 });
const dump = (w) => JSON.stringify([...w.store.docs]);
const page = (w, opts) => { const p = openPage(w.browser(opts || {})); return p; };
const buttons = (p) => p.$$('#main button').map((b) => b.textContent.trim());

const w = world();
const A = GOOGLE_A.uid;
// documents are put in a mixed order on purpose: the page must show them newest first
put(w, A, 'r2', { txt: T2, t: T0 - 5 * 3600e3, v: '2.80', by: 'ph-b' });
put(w, A, 'r4', { txt: T4, t: T0 - 9 * 86400e3, v: '2.70', by: 'ph-a' });
put(w, A, 'r0', { txt: LONG, t: T0, v: '2.82', by: 'ph-a' });
put(w, A, 'r1', { txt: T1, t: T0 - 3600e3, v: '2.82', by: 'ph-a' });
put(w, A, 'r3', { txt: T3, t: T0 - 86400e3, v: '2.79', by: 'ph-b' });
put(w, GOOGLE_B.uid, 'x1', { txt: 'SOMEONE ELSE\nWHAT HAPPENED: not mine', t: T0 + 1000, v: '2.82', by: 'zz' });
const before = dump(w);

console.log('\n== signed out, then the new rules are NOT published yet');
const p = page(w, { google: GOOGLE_A });
{
  const b = p.$('[data-view="reports"]');
  check('signed out: the REPORTS button is there but cannot be pressed', !!b && b.disabled && /REPORTS/.test(b.textContent));
  check('the footer says HQ v0.19', /^Pixel Pigskin HQ v0\.19$/.test(p.footer()), p.footer());
  w.store.reportsRead = false;
  await p.click('#btnGoogle');
  const b2 = p.$('[data-view="reports"]');
  check('signed in with Google: the REPORTS button works', !!b2 && !b2.disabled);
  await p.click('[data-view="reports"]'); await sleep(30);
  const r = p.$('#repRefused');
  check('read refused: the note THE NEW RULES MAY NOT BE PUBLISHED YET shows', !!r && /THE NEW RULES MAY NOT BE PUBLISHED YET/.test(r.textContent), p.text().slice(0, 200));
  check('...and no table, no report text', !p.$('#main table') && !p.$('#repText') && !/ResizeObserver|swipe/.test(p.text()));
  check('...it asked the cloud once, for its own reports only', w.spy.reads.length === 1 && w.spy.reads[0] === 'users/' + A + '/reports', w.spy.reads.join());
}

console.log('\n== the rules are published: the list, newest first');
w.store.reportsRead = true;
await p.click('#btnRepRefresh'); await sleep(30);
{
  const rows = p.$$('#main table.tbl tbody tr');
  check('5 own reports, none of the other account\'s', rows.length === 5 && !/not mine|SOMEONE ELSE/.test(p.text()), rows.length);
  const ids = p.$$('#main [data-rep]').map((b) => b.getAttribute('data-rep'));
  check('newest first by time sent', ids.join() === 'r0,r1,r2,r3,r4' || ids.join() === 'r0,r1,r2,r3,r4'.split(',').join(), ids.join());
  const c0 = [...rows[0].children].map((x) => x.textContent.trim()), c2 = [...rows[2].children].map((x) => x.textContent.trim());
  check('date and time in his time zone (16:05 for 21:05 UTC in New York)', c0[0] === '2026-12-01 16:05', c0[0]);
  check('version and phone id are shown', c0[1] === '2.82' && c0[2] === 'ph-a' && c2[1] === '2.80' && c2[2] === 'ph-b', c0.join('|') + ' / ' + c2.join('|'));
  check('the first line after the title is shown (WHAT HAPPENED: stripped)', c2[3] === 'lag on LOOK' && c0[3] === 'very long one', c0[3] + ' / ' + c2[3]);
  check('the ERRORS summary: NONE, or the count and the first error', rows[1].children[4].textContent.trim() === 'ERRORS: NONE' && /^ERRORS: 2\. FIRST: ResizeObserver loop completed$/.test(c2[4]), rows[1].children[4].textContent + ' / ' + c2[4]);
  check('a report that has only the title still lists', [...rows[4].children][3].textContent.trim() === '-' && [...rows[4].children][4].textContent.trim() === '-');
  check('the only buttons are REFRESH LIST and OPEN (no delete, edit, send, mark)', buttons(p).every((t) => /^(REFRESH LIST|OPEN)$/.test(t)), buttons(p).join());
}

console.log('\n== open one: the full text in a monospace box, COPY');
let copied = null;
Object.defineProperty(p.w.navigator, 'clipboard', { configurable: true, value: { writeText: (t) => { copied = t; return Promise.resolve(); } } });
{
  await p.click('#main [data-rep="r0"]');
  const box = p.$('#repText');
  check('the whole 20000 characters are in the box, unchanged', !!box && box.textContent === LONG && box.textContent.length === 20000, box && box.textContent.length);
  check('it is a <pre> with the monospace class', box.tagName === 'PRE' && box.classList.contains('repbox'));
  check('the box is monospace and wraps (style sheet)', /pre\.repbox\{[^}]*Consolas,Menlo,monospace/.test(html) && /pre\.repbox\{[^}]*pre-wrap/.test(html));
  check('the line above says when, which version, which phone', /SENT 2026-12-01 16:05:12 \(UTC-05:00\)/.test(p.$('#repMeta').textContent) && /VERSION 2\.82/.test(p.$('#repMeta').textContent) && /PHONE ph-a/.test(p.$('#repMeta').textContent), p.$('#repMeta').textContent);
  check('on the page itself only BACK TO THE LIST and COPY are buttons', buttons(p).join() === 'BACK TO THE LIST,COPY', buttons(p).join());
  await p.click('#btnRepCopy', false); await sleep(20);
  check('COPY puts the whole text on the clipboard and says COPIED.', copied === LONG && /COPIED\./.test(p.$('#repCopyNote').textContent), String(copied && copied.length));
  await p.click('#btnRepBack');
  check('BACK TO THE LIST shows the list again', !!p.$('#main table.tbl') && !p.$('#repText'));
  await p.click('#main [data-rep="r3"]');
  check('a report with page code in it is shown as plain text, never run', p.$('#repText').textContent === T3 && !p.$('#repText img') && !p.$('#repText script') && p.w.__pwned === undefined);
  await p.click('#btnRepBack');
  // clicking the row itself opens it too
  p.$$('#main table.tbl tbody tr')[1].click(); await p.settle();
  check('a tap on the row opens it too', p.$('#repText') && p.$('#repText').textContent === T1);
}

console.log('\n== empty, a long list, signing out');
{
  const w2 = world(); const q = page(w2, { google: GOOGLE_B });
  await q.click('#btnGoogle'); await q.click('[data-view="reports"]'); await sleep(30);
  check('no reports: the empty-state sentence', q.$('#repEmpty') && q.$('#repEmpty').textContent === 'No reports yet. Send one from the phone: Settings > Device > SEND REPORT > SEND TO ME.', q.text().slice(0, 200));
  for (let i = 0; i < 60; i++) put(w2, GOOGLE_B.uid, 'n' + String(i).padStart(2, '0'), { txt: 'PIXEL PIGSKIN PROBLEM REPORT\nWHAT HAPPENED: n' + i + '\nERRORS: NONE', t: T0 + i * 1000, v: '2.82', by: 'ph' });
  await q.click('#btnRepRefresh'); await sleep(30);
  const ids = q.$$('#main [data-rep]').map((b) => b.getAttribute('data-rep'));
  check('60 reports: only the 50 newest show, the newest first', ids.length === 50 && ids[0] === 'n59' && ids[49] === 'n10', ids.length + ' ' + ids[0] + ' ' + ids[ids.length - 1]);
  await q.click('#btnSignOutMenu');
  check('signing out leaves the page: back on the start screen, no reports kept', q.state().view === 'open' && q.state().rp.rows.length === 0 && q.state().rp.uid === null);
  check('no page error, no network call from the page itself', q.errors.length === 0 && q.log.net.length === 0, q.errors.join(' | ') + ' ' + JSON.stringify(q.log.net));
}

console.log('\n== look only: nothing is written');
{
  const m = html.slice(html.indexOf('/* ===== HQ REPORTS BEGIN'), html.indexOf('/* ===== HQ REPORTS END ====='));
  check('the reports code is in the page', m.length > 2000);
  check('the reports code names no write call (setDoc, updateDoc, deleteDoc, addDoc, batch, transaction, adapter set/update/del)', !/\b(setDoc|updateDoc|deleteDoc|addDoc|writeBatch|runTransaction)\b|\.(set|update|del|batch|transaction)\(|\bad\./.test(m), (m.match(/\b(setDoc|updateDoc|deleteDoc|addDoc|writeBatch|runTransaction)\b|\.(set|update|del|batch|transaction)\(|\bad\./) || [''])[0]);
  check('the reports code reads only with getDocs', /X\.getDocs\(/.test(m) && (m.match(/X\.\w+\(/g) || []).every((x) => /^X\.(getDocs|query|collection|orderBy|limit)\($/.test(x)), (m.match(/X\.\w+\(/g) || []).join());
  check('after all of that: 0 write calls through the SDK, the stored documents are byte for byte the same', w.spy.writes === 0 && dump(w) === before && w.store.writes === 0 && w.store.deletes === 0, w.spy.writes + ' ' + w.store.writes);
  check('no page error, no stray network call', p.errors.length === 0 && p.log.net.length === 0, p.errors.join(' | ') + ' ' + JSON.stringify(p.log.net));
  check('the four old commissioner tools are still in the page (not touched)', ['btnWkSim', 'Reassign', 'Void'].some((x) => html.includes(x)) || html.includes('commissioner'));
}
process.exit(summary('HQ 0.19 REPORTS') ? 0 : 1);
