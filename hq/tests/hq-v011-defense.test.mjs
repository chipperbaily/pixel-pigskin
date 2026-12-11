// HQ 0.11, PLAYBOOK > DEFENSE (view only). The scheme table, the card layout, the card drawing and the BEST VS / WEAK VS text must equal the game's (index.html, read only).
// Sandbox only (jsdom, no network). Run: node tests/hq-v011-defense.test.mjs
import { check, summary, openPage, newWorld, GAME, rd } from './lib.mjs';
import path from 'node:path';
import fs from 'node:fs';
const J = (x) => JSON.stringify(x);
const src = rd(path.join(GAME, 'index.html'));
const B0 = src.indexOf("const DC_GRP=[['ZONE'") - 400;      // the game also embeds an older copy of some of these lines further up (the league drive simulator); take the ones at the defense cards
const cut = (a, b, inc = true, from = 0) => { const i = src.indexOf(a, from); if (i < 0) throw new Error('not in the game: ' + a); const j = src.indexOf(b, i); if (j < 0) throw new Error('end not found: ' + b); return src.slice(i, j + (inc ? b.length : 0)); };
const line = (start, from = 0) => { const i = src.indexOf('\n' + start, from) + 1; return src.slice(i, src.indexOf('\n', i)); };

console.log('\n== the data and the drawing are the game\'s');
let G;
try {
  const bearEnd = src.indexOf('\n', src.indexOf("{id:'bear'", src.indexOf('const AT=(x,y)=>(l,R)=>({x:l+x,y}),ACROSS'))); const bearLast = src.indexOf('\n', bearEnd + 1), bearLast2 = src.indexOf('\n', bearLast + 1);
  const defdText = src.slice(src.indexOf('const AT=(x,y)=>(l,R)=>({x:l+x,y}),ACROSS'), bearLast2);
  const code = [line('const FM={ol:'), line('const PAL={dark:'), line('const DC_FAM=', B0), line('const DC_GRP=', B0), cut('const DC_F={', 'return(DC_F[f][style]||DC_F[f].PASS)}', true, B0), cut('function dcTags(id){', "return a<=b?['PASS','RUN']:['RUN','PASS']}", true, B0), cut('const DD_W=120', '\n return L}', true, B0), defdText].join('\n');
  fs.writeFileSync('/tmp/gamecode.js', code); G = new Function(code + '\nreturn {FM,PAL,DEFD,DC_FAM,DC_GRP,dcTags,dcFactors,ddLayout,drawDefCard,DD_W,DD_H};')();
} catch (e) { console.log('could not load the game\'s code:', e.message); process.exit(1); }

const p = openPage(newWorld().browser({}));
const DF = p.w.eval('DF');
const R = G.FM.rc.map((q) => ({ x: q[0], y: q[1] }));
const sig = (D) => D.map((d) => ({ id: d.id, name: d.name, hi: d.hi, w: d.w, dbw: d.dbw, lbw: d.lbw, lb: d.lb.map((s) => [s.al(0, R), s.as]), db: d.db.map((s) => [s.al(0, R), s.as]) }));
check('the table has the game\'s 14 schemes, in order, with the same alignments and assignments', G.DEFD.length === 14 && DF.DEFD.length === 14 && J(sig(DF.DEFD)) === J(sig(G.DEFD)));
check('the formation constants (FM), the colors (PAL), the families and the groups are the game\'s', J(DF.FM) === J(G.FM) && J(DF.PAL) === J(G.PAL) && J(DF.DC_FAM) === J(G.DC_FAM) && J(DF.DC_GRP) === J(G.DC_GRP));
check('BEST VS / WEAK VS (dcTags) and the factors are the game\'s for every scheme', G.DEFD.every((d) => J(DF.dcTags(d.id)) === J(G.dcTags(d.id)) && ['PASS', 'RUN'].every((s) => J(DF.dcFactors(d.id, s)) === J(G.dcFactors(d.id, s)))));
check('the card layout (every defender spot, zone, man line, arrow) equals the game\'s for all 14', G.DEFD.every((d, i) => { const a = G.ddLayout(d), b = DF.ddLayout(DF.DEFD[i]); return J({ dl: a.dl, mv: a.mv.map((o) => ({ x: o.x, y: o.y, k: o.k, as: o.as })), zones: a.zones.map((z) => [z.cx, z.cy, z.r]), men: a.men.map((m) => [m.tx, m.ty]), arrows: a.arrows.length }) === J({ dl: b.dl, mv: b.mv.map((o) => ({ x: o.x, y: o.y, k: o.k, as: o.as })), zones: b.zones.map((z) => [z.cx, z.cy, z.r]), men: b.men.map((m) => [m.tx, m.ty]), arrows: b.arrows.length }); }));
const rec = () => { const log = []; return { log, c: new Proxy({}, { get: (t, k) => (k in t) ? t[k] : (...a) => { log.push([k, ...a]); }, set: (t, k, v) => { t[k] = v; log.push(['=' + String(k), v]); return true; } }) }; };
check('drawing a card makes exactly the game\'s canvas calls (pixel for pixel) for all 14', G.DEFD.every((d, i) => { const a = rec(), b = rec(); G.drawDefCard(a.c, d); DF.drawDefCard(b.c, DF.DEFD[i]); return a.log.length > 50 && J(a.log) === J(b.log); }));
check('the defense code makes no random choices', !/Math\.random|Date\.now|new Date/.test(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'src', 'part-defense.js'), 'utf8')));

console.log('\n== the page: DEFENSE tab, cards, detail');
const calls = {};
p.w.HTMLCanvasElement.prototype.getContext = function () { return new Proxy({}, { get: (t, k) => { if (k === 'canvas') return this; return (k in t) ? t[k] : (t[k] = typeof k === 'string' && /^(fillStyle|strokeStyle|lineWidth|imageSmoothingEnabled)$/.test(k) ? '' : function () { calls[k] = (calls[k] || 0) + 1; }); }, set: (t, k, v) => { t[k] = v; return true; } }); };
await p.click('#btnSample', false);
await p.click('[data-view="playbook"]');
check('the PLAYBOOK page has an OFFENSE and a DEFENSE button, OFFENSE first', p.$$('#pbSide [data-side]').map((b) => b.textContent).join() === 'OFFENSE,DEFENSE' && p.$$('#pbGrid .pbcard').length === 35);
await p.click('#pbSide [data-side="DEF"]');
{
  const heads = p.$$('#main h3').map((h) => h.textContent), grids = p.$$('.dfgrid').map((g) => g.querySelectorAll('.dfcard').length);
  check('DEFENSE: 14 cards in ZONE (5), MAN (2), PRESSURE (5), SPECIAL (2)', heads.join() === 'ZONE,MAN,PRESSURE,SPECIAL' && grids.join() === '5,2,5,2', heads.join() + ' ' + grids.join());
  const c3 = p.$('[data-def="c3"]');
  check('a card shows its drawing, name, BEST VS and WEAK VS', !!c3.querySelector('canvas.dfcv') && /COVER 3/.test(c3.textContent) && /BEST VS: (PASS|RUN)/.test(c3.textContent) && /WEAK VS: (PASS|RUN)/.test(c3.textContent) && /PREVENT/.test(p.$('[data-def="pv"]').textContent) && /WHEN YOU LEAD LATE/.test(p.$('[data-def="pv"]').textContent));
  check('the drawing is painted on the cards (canvas calls were made)', (calls.fillRect || 0) > 1000 && (calls.drawImage || 0) >= 14, J(calls));
  check('the KEY is on the page and says what the shapes mean', /RING = ZONE/.test(p.$('#dfKeyBox').textContent) && /DASHED LINE AND BOX = MAN/.test(p.$('#dfKeyBox').textContent));
  check('taps are at least 44 px high', /\.pbcard\{[^}]*min-height:44px/.test(p.d.querySelector('style').textContent));
  await p.click('[data-def="c3"]');
  let rows = [...p.$$('#dfDetail tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
  check('COVER 3 opens: DL + 3 linebackers + 4 backs, with their jobs', /COVER 3/.test(p.$('#dfDetail h2').textContent) && rows.length === 8 && rows[0][0] === 'DL 1-4' && rows[1][2] === 'ZONE 7 YD DEEP, LEFT, 14 YD WIDE' && rows[2][2] === 'ZONE 9 YD DEEP, MIDDLE, 11 YD WIDE' && /ZONE 20 YD DEEP, MIDDLE/.test(rows[7][2]), J(rows));
  check('...with the shell, the rushers (4), BEST VS and WEAK VS', /TWO DEEP|ONE DEEP/.test(p.$('#dfDetail h2').textContent) && /4 \(THE FOUR LINEMEN\)/.test(p.$('#dfDetail').textContent) && /BEST VS/.test(p.$('#dfDetail').textContent) && /WEAK VS/.test(p.$('#dfDetail').textContent));
  check('...a big picture with L1-L3 and D1-D4 labels over the defenders', !!p.$('#dfDetail canvas.big') && p.$$('#dfDetail svg.dfov text').map((t) => t.textContent).join() === 'L1,L2,L3,D1,D2,D3,D4');
  await p.click('#dfNext');
  check('NEXT shows the next scheme', /TAMPA 2/.test(p.$('#dfDetail h2').textContent));
  await p.click('#dfPrev'); await p.click('#dfPrev');
  check('PREVIOUS goes back (to COVER 1 MAN)', /COVER 1 MAN/.test(p.$('#dfDetail h2').textContent) && p.$('#dfPrev').disabled);
  rows = [...p.$$('#dfDetail tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
  check('COVER 1 MAN: man on WR 1, WR 2, WR 3 and the RB', rows.map((r) => r[2]).filter((t) => /^MAN ON/.test(t)).join() === 'MAN ON RB,MAN ON WR 1,MAN ON WR 2,MAN ON WR 3', J(rows.map((r) => r[2])));
  await p.click('#dfBack'); await p.click('[data-def="c0"]');
  rows = [...p.$$('#dfDetail tbody tr')].map((r) => [...r.children].map((c) => c.textContent));
  check('0 BLITZ: three linebackers rush, 7 rushers in all', rows.filter((r) => /^RUSHES/.test(r[2])).length === 3 && /7 \(THE FOUR LINEMEN AND 3 MORE\)/.test(p.$('#dfDetail').textContent));
  await p.click('#dfBack'); check('BACK TO ALL DEFENSES returns to the cards', p.$$('.dfcard').length === 14 && !p.$('#dfDetail'));
}
await p.click('#pbSide [data-side="OFF"]');
check('OFFENSE is still there with its 35 plays', p.$$('#pbGrid .pbcard').length === 35);
check('no network call and no page error from the defense pages', p.log.net.length === 0 && p.errors.length === 0, J(p.log.net) + J(p.errors));
process.exit(summary('HQ 0.11 playbook, defense') ? 0 : 1);
