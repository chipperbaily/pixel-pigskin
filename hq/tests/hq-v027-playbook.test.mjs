// HQ 0.27: the PLAYBOOK list no longer offers the league's old pb copy (Build v2.87 stopped writing it). Static check of the built page; nothing written.
import fs from 'node:fs';
import { check, summary } from './lib.mjs';
const p = process.env.HQ_HTML || new URL('../hq.html', import.meta.url).pathname;
const h = fs.readFileSync(p, 'utf8');
check('no "SAVED IN THIS LEAGUE" source in hq.html', !/SAVED IN THIS LEAGUE/.test(h));
check('PLAYBOOK still offers MY PLAYBOOK, THIS SAVE\'S PLAYBOOK and the STANDARD LIBRARY', /'MY PLAYBOOK'/.test(h) && /THIS SAVE\\'S PLAYBOOK/.test(h) && /'STANDARD LIBRARY'/.test(h));
const pv = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version.split('.').slice(0, 2).join('.');
check('title and footer say the version in package.json', h.includes('<title>Pixel Pigskin HQ v' + pv + '</title>') && h.includes("HQ_VERSION = '" + pv + "'"), pv);
process.exit(summary('hq-v027-playbook') ? 0 : 1);
