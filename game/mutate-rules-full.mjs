// Writes the broken copies of the candidate rules into D:\Pigskin\mut\ (nothing else is touched). Each one breaks the changed size rule in a different way.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./firestore.rules.full-candidate', import.meta.url), 'utf8');
const line = '&& d.data.size() < 130000';
if (!src.includes(line)) { console.error('the size rule was not found'); process.exit(1); }
fs.mkdirSync(new URL('./mut/', import.meta.url), { recursive: true });
const M = {
  a: ['the limit is not raised (still 100000)', src.replace(line, '&& d.data.size() < 100000')],
  b: ['the limit is far too loose (1300000)', src.replace(line, '&& d.data.size() < 1300000')],
  c: ['the boundary is off by one (<= 130000)', src.replace(line, '&& d.data.size() <= 130000')],
  d: ['the size rule is gone', src.replace(line, '&& true')],
};
for (const [k, [what, text]] of Object.entries(M)) {
  if (text === src) { console.error('mutation ' + k + ' changed nothing'); process.exit(1); }
  fs.writeFileSync(new URL('./mut/firestore.rules.full-mut-' + k, import.meta.url), text);
  console.log('mutation ' + k + ': ' + what);
}
