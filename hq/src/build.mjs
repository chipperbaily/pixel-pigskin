// Builds hq.html from the parts in this folder. Usage:
//   node src\build.mjs [leagueFolder] [outFile]
// leagueFolder: the ONE home of the shared files: lg-std.js, lg-full.js, rules.json, engine\lg-engine.js and cloud\lg-cloud.js (default: ..\..\PigskinLeague when run from D:\PigskinHQ\src)
// The page is ONE file: hq.html. This script only glues the parts together and copies the shared files in byte for byte. HQ keeps no copy of its own (0.44, bulletin #309).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const league = process.argv[2] || process.env.PIGSKIN_LEAGUE || path.resolve(here, '..', '..', 'PigskinLeague');
const out = process.argv[3] || path.resolve(here, '..', 'hq.html');
const rd = (p) => fs.readFileSync(p, 'utf8');
const part = (n) => rd(path.join(here, n));
const lge = rd(path.join(league, 'engine', 'lg-engine.js')), lgstd = rd(path.join(league, 'lg-std.js')), lgfull = rd(path.join(league, 'lg-full.js')), lgcloud = rd(path.join(league, 'cloud', 'lg-cloud.js'));
for (const [n, t] of [['lg-engine.js', lge], ['lg-std.js', lgstd], ['lg-full.js', lgfull], ['lg-cloud.js', lgcloud]]) if (t.includes('</script') || t.includes('\r')) throw new Error(n + ' has </script or a CR: it cannot be inlined byte for byte');
const pkgVer = JSON.parse(rd(path.join(here, '..', 'package.json'))).version;       // the ONE place the HQ version lives: package.json "version"
if (!/^\d+\.\d+(\.\d+)?$/.test(pkgVer || '')) throw new Error('package.json needs a "version" like 0.8.0');
const hqVer = pkgVer.split('.').slice(0, 2).join('.') + (process.env.HQ_LABEL || '');   // HQ_LABEL (e.g. "-work2") marks a test copy: footer and tab title only                            // shown as v0.8 in the footer and the tab title
const rulesFull = JSON.parse(rd(path.join(league, 'rules.json')));
delete rulesFull.full;                       // the game's STD_RULES is rules.json without the Full-league section
const rules = JSON.stringify(rulesFull);
const main = [part('part-v02.js').replace('@@HQ_VERSION@@', hqVer).replace('/*@@MENU_AND_RENDER@@*/\n', '').replace('/*@@START@@*/\n', ''),
  '/* ---------- the league tool\'s own files, loaded above as LGE / LGSTD ---------- */\n' +
  'var STD_RULES = JSON.parse(document.getElementById(\'std-rules\').textContent);\nvar STD = LGSTD.make(LGE);\nvar FULL = LGFULL.make(LGSTD, LGE);\n',
  lgcloud, part('part-ui.js'), part('part-full.js'), part('teamart.js'), part('part-kit.js'), part('part-look.js'), part('part-browse.js'), part('part-stats.js'), part('part-playbook.js'), part('part-defense.js'), part('part-init.js')].join('\n');
let html = part('shell.html').replace('<title>Pixel Pigskin HQ</title>', '<title>Pixel Pigskin HQ v' + hqVer + '</title>');
const fill = (k, v) => { if (!html.includes('@@' + k + '@@')) throw new Error('no placeholder ' + k); html = html.split('@@' + k + '@@').join('\u0000' + k + '\u0000'); fills[k] = v; };
const fills = {};
['STYLE', 'LGE', 'LGSTD', 'LGFULL', 'RULES', 'MAIN'].forEach((k, i) => fill(k, [part('style.css'), lge, lgstd, lgfull, rules, main][i]));
html = html.replace(/\u0000([A-Z]+)\u0000/g, (_, k) => fills[k]);
fs.writeFileSync(out, html);
console.log('wrote', out, Buffer.byteLength(html), 'bytes');
