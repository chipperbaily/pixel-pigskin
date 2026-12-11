// Makes tests/fixtures/phone-parity.json with the REAL phone (index.html in real Chrome, only window.__pp): Standard leagues with everything on.
// Sandbox only (needs Playwright + Chrome). Run: node tests/gen-phone-fixtures.mjs [path to the phone's index.html]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const require = createRequire('/opt/npm-tools/node_modules/');
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const game = process.argv[2] || '/mnt/user-data/uploads/Pigskin/index.html';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage({ viewport: { width: 400, height: 800 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e)));
await p.goto('file://' + game); await p.waitForTimeout(1500);
const out = await p.evaluate((shapes) => {
  const P = window.__pp, res = [];
  let seed = 12345; Math.random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const J = (x) => JSON.parse(JSON.stringify(x));
  for (const sh of shapes) {
    const L = P.stdDraft(sh.name, sh.spec), std = L._std, me = 2;
    L.teams.forEach((t, i) => { if (i % 3 === 1) t.name = ('REN ' + i + ' ' + t.name).slice(0, 15); });
    L.conf[0] = 'EAST STARS'; L.div[0] = 'UPPER';
    // wardrobes: my team gets a sleeve color and an OWN uniform, a computer team gets a sleeve and the AWAY pick
    const own = (n, c) => ({ helmet: { shell: c, stripe: '#ffffff', mask: '#cfd3dc', logo: '#ffffff', n, o: 1 }, jersey: { main: c, trim: '#ffd400', number: '#ffffff', sleeve: '#ffd400', n, o: 1 }, pants: { main: c, stripe: '#ffd400', n, o: 1 }, socks: { main: c, stripe: '#ffffff', n, o: 1 } });
    for (const k of [me, 5]) {
      const t = L.teams[k], wd = P.czWd(t); wd.jersey[0].sleeve = '#ffd400'; wd.sel.jersey = 1;
      if (k === me) { const o = own('THROWBACK', '#223a5e'); for (const part of ['helmet', 'jersey', 'pants', 'socks']) wd[part].push(o[part]); wd.sel.jersey = wd.jersey.length - 1; wd.sel.helmet = wd.helmet.length - 1; }
    }
    P.styGive(std.teams);
    P.STD.setInjuries(std, 'NORMAL');
    P.stdNew(L, me);
    const S = P.S();
    S.plays = J(P.NFLC.slice(0, 3)); S.plays[0].name = 'MY DEEP ONE'; S.libv = 3; S.stx = { relief: 1, drv: 1 };
    const bought = [P.stdBuy('up', 'rb', 1), P.stdBuy('up', 'ol', 1), P.stdBuy('up', 'def', 1)];
    const rec = { name: sh.name, spec: sh.spec, me, bought, L0: J(S.std), extras0: { plays: J(S.plays), libv: S.libv, stx: J(S.stx), credits: S.credits }, weeks: [], cps: {} };
    const nG = S.std.sch.length;
    let wk = 0, hurtSeen = 0;
    while (S.std.wk < nG) {
      const w = S.std.wk; P.stdFinishWeek(w, 24 + (w % 3), 17 + (w % 5), 'hand');
      hurtSeen = Math.max(hurtSeen, S.std.teams.reduce((a, t) => a + t.ro.filter((q) => q.ou > 0).length, 0));
      if (S.std.wk === 6) rec.cps.A = { L: J(S.std), extras: { plays: J(S.plays), libv: S.libv, stx: J(S.stx) } };
    }
    rec.res = J(S.std.res); rec.hurtSeen = hurtSeen;
    P.stdEndRegular(); P.stdSimRestPo();
    rec.cps.END = { L: J(S.std) };
    rec.pre = J(S.std.teams[me]);
    P.stdNewSeason();
    rec.cps.POST = { L: J(S.std), yp: J(S.yp), pv: J(S.pv), season: S.season, snapKeys: Object.keys(P.stdSnap(rec.pre)).length };
    res.push(rec);
  }
  return res;
}, [{ name: 'NFL LEAGUE', spec: 'NFL' }, { name: 'COLLEGE LEAGUE', spec: 'COLLEGE' }, { name: 'EIGHT LEAGUE', spec: undefined }]);
fs.mkdirSync(path.join(here, 'fixtures'), { recursive: true });
const f = path.join(here, 'fixtures', 'phone-parity.json');
fs.writeFileSync(f, JSON.stringify({ phone: 'v2.52', made: 'tests/gen-phone-fixtures.mjs', leagues: out }));
console.log('wrote', f, fs.statSync(f).size, 'bytes; page errors:', errs.slice(0, 3));
for (const r of out) console.log(r.name, 'teams', r.L0.teams.length, 'weeks', r.res.length, 'hurtSeen', r.hurtSeen, 'bought', r.bought.join(), 'yp', JSON.stringify(r.cps.POST.yp).slice(0, 120));
await b.close();
