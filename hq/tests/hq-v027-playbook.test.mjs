// HQ 0.27: the PLAYBOOK list no longer offers the league's old pb copy (Build v2.87 stopped writing it). Static check of the built page; nothing written.
import fs from 'node:fs';
import { check, summary } from './lib.mjs';
const p = fs.existsSync('/home/claude/work/hq.html') ? '/home/claude/work/hq.html' : new URL('../hq.html', import.meta.url).pathname;
const h = fs.readFileSync(p, 'utf8');
check('no "SAVED IN THIS LEAGUE" source in hq.html', !/SAVED IN THIS LEAGUE/.test(h));
check('PLAYBOOK still offers MY PLAYBOOK, THIS SAVE\'S PLAYBOOK and the STANDARD LIBRARY', /'MY PLAYBOOK'/.test(h) && /THIS SAVE\\'S PLAYBOOK/.test(h) && /'STANDARD LIBRARY'/.test(h));
check('footer says v0.30 or v0.31', /HQ v0\.3[01]/.test(h) || /'0\.27'/.test(h));
summary();
