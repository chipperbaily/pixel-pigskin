// Mutation check of the Top 25 rules of HQ 0.17 (candidate college). Writes broken copies of firestore.rules.college-candidate (one rule broken in each) into tests\mut\:
//   a  pl is not an allowed key of the league document          -> "a COLLEGE league ... is created" must FAIL
//   b  pl may have any keys (no hasOnly)                        -> "every broken pl is refused" must FAIL
//   c  w may be negative (no w >= 0)                            -> "every broken pl is refused" must FAIL
//      (the hasAll(['w','r','p']) check is left out of the mutations on purpose: with it removed a missing key still fails the next checks, so the rules behave the same)
//   d  w is not checked to be a whole number                    -> "every broken pl is refused" must FAIL
//   e  w has no upper limit                                     -> "every broken pl is refused" must FAIL
//   f  r may have any length                                    -> "every broken pl is refused" must FAIL
//   g  p may have any length                                    -> "every broken pl is refused" must FAIL
//   h  pl is not looked at at all                               -> "every broken pl is refused" must FAIL
// Then run the college area of the emulator test against each (run-mutation-college.cmd does it).
// Usage: node mutate-rules-college.mjs [candidateFile] [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cand = process.argv[2] || path.resolve(here, '..', 'firestore.rules.college-candidate');
const out = process.argv[3] || path.resolve(here, 'mut');
const src = fs.readFileSync(cand, 'utf8');
function once(text, a, b, what) {
  const n = text.split(a).length - 1;
  if (n !== 1) throw new Error('mutation ' + what + ': expected the rule text exactly once, found ' + n + ' (the candidate changed? edit mutate-rules-college.mjs)');
  return text.replace(a, b);
}
const M = {};
M.a = once(src, "'fa', 'dr', 'pl'])", "'fa', 'dr'])", 'a');
M.b = once(src, "d.pl.keys().hasOnly(['w', 'r', 'p']) && ", "", 'b');
M.c = once(src, "d.pl.w is int && d.pl.w >= 0 && d.pl.w <= 99", "d.pl.w is int && d.pl.w <= 99", 'c');
M.d = once(src, "d.pl.w is int && d.pl.w >= 0", "d.pl.w is number && d.pl.w >= 0", 'd');
M.e = once(src, "d.pl.w >= 0 && d.pl.w <= 99", "d.pl.w >= 0", 'e');
M.f = once(src, "d.pl.r is list && d.pl.r.size() <= 25", "d.pl.r is list", 'f');
M.g = once(src, "d.pl.p is list && d.pl.p.size() <= 25", "d.pl.p is list", 'g');
M.h = once(src, "(!('pl' in d) || (d.pl is map && d.pl.keys().hasOnly(['w', 'r', 'p']) && d.pl.keys().hasAll(['w', 'r', 'p'])\n                               && d.pl.w is int && d.pl.w >= 0 && d.pl.w <= 99 && d.pl.r is list && d.pl.r.size() <= 25 && d.pl.p is list && d.pl.p.size() <= 25));", "true;", 'h');
fs.mkdirSync(out, { recursive: true });
for (const k of Object.keys(M)) { const f = path.join(out, 'firestore.rules.college-mut-' + k); fs.writeFileSync(f, M[k]); console.log('wrote', f, M[k].length, 'bytes'); }
