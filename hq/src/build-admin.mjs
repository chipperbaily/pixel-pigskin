// Builds pigskin-admin.html from admin-shell.html, admin.js and style.css. Usage: node src\build-admin.mjs [outFile]
// The Firebase settings and the SDK version are copied from the lines HQ itself uses (part-ui.js here, lg-cloud.js in its home D:\PigskinLeague\cloud; PIGSKIN_LEAGUE = another League folder), so there is one source for them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const libOnly = process.argv.includes('--library'), labPage = process.argv.includes('--lab');
const out = process.argv.filter((a) => !a.startsWith('--'))[2] || path.resolve(here, '..', labPage ? 'pigskin-library-experimental.html' : libOnly ? 'pigskin-library.html' : 'pigskin-admin.html');
const league = process.env.PIGSKIN_LEAGUE || path.resolve(here, '..', '..', 'PigskinLeague');
const rd = (p) => fs.readFileSync(path.resolve(here, p), 'utf8');
const line = (file, re) => { const m = rd(file).split('\n').find((l) => re.test(l)); if (!m) throw new Error('no line ' + re + ' in ' + file); return m; };
const config = [line('part-ui.js', /^var CLOUD_CONFIG = /), line('part-ui.js', /^var SDK_BASE = /), line('part-ui.js', /^function openDb\(/), line(path.join(league, 'cloud', 'lg-cloud.js'), /^var CLOUD_SDK_VERSION = /)].join('\n');
const pkgVer = JSON.parse(rd(path.join('..', 'package.json'))).version;
if (!/^\d+\.\d+(\.\d+)?$/.test(pkgVer || '')) throw new Error('package.json needs a "version"');
const ver = pkgVer.split('.').slice(0, 2).join('.');
const pbSrc = rd('part-playbook.js'); const pa = pbSrc.indexOf('var PB = (function(){'), pb = pbSrc.indexOf('})();', pa) + 5;
if (pa < 0 || pb < 5) throw new Error('no PB block in part-playbook.js');
const pbBlock = pbSrc.slice(pa, pb);
let main = rd(labPage ? 'lab.js' : 'admin.js').replace('@@CONFIG@@', () => config).replace('@@PB@@', () => pbBlock).replace('@@VER@@', ver).replace('@@LIBONLY@@', libOnly ? 'true' : 'false');
if (main.includes('</script') || main.includes('@@')) throw new Error('admin.js cannot be inlined');
const html = rd(labPage ? 'lab-shell.html' : 'admin-shell.html').replace(labPage ? '<title>Pixel Pigskin LIBRARY EXPERIMENTAL</title>' : '<title>Pixel Pigskin ADMIN</title>', labPage ? '<title>Pixel Pigskin LIBRARY EXPERIMENTAL v0.1</title>' : (libOnly ? '<title>Pixel Pigskin LIBRARY v' : '<title>Pixel Pigskin ADMIN v') + ver + '</title>').split('@@STYLE@@').join('\u0000S\u0000').split('@@MAIN@@').join('\u0000M\u0000')
  .replace('\u0000S\u0000', () => rd('style.css')).replace('\u0000M\u0000', () => main);
fs.writeFileSync(out, html);
console.log('wrote', out, Buffer.byteLength(html), 'bytes');
