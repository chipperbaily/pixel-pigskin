// Mutation check of the rules of HQ 0.15 (candidate full2). Writes broken copies of firestore.rules.full2-candidate (one rule broken in each) into tests\mut\:
//   a  the check of a team document's entries (of) is gone                    -> the step "entries: ... all refused" must FAIL
//   b  the owner may not write his entries (of is not in his allowed keys)     -> the step "the friend saves his own entries" must FAIL
//   c  any signed-in person may edit a team document the way an owner may      -> the step "entries: ... all refused" must FAIL (friend writes the commissioner team)
//   d  the league document accepts any dp                                      -> the step "the league document: dp other than full ..." must FAIL
//   e  the pool fa has no size cap                                             -> the step "the league document: ..." must FAIL
//   f  the league document may not carry the draft record dr                   -> the step "OPEN ..." must FAIL
//   g  dr may be any type                                                      -> the step "the league document: ..." must FAIL
//   h  an entry may carry unknown keys                                         -> the step "entries: ..." must FAIL
//   i  the draft wish list has no size cap                                     -> the step "entries: ..." must FAIL
// Then run the emulator test against each (run-mutation-full2.cmd does it).
// Usage: node mutate-rules-full2.mjs [candidateFile] [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cand = process.argv[2] || path.resolve(here, '..', 'firestore.rules.full2-candidate');
const out = process.argv[3] || path.resolve(here, 'mut');
const src = fs.readFileSync(cand, 'utf8');
function once(text, a, b, what) {
  const n = text.split(a).length - 1;
  if (n !== 1) throw new Error('mutation ' + what + ': expected the rule text exactly once, found ' + n + ' (the candidate changed? edit mutate-rules-full2.mjs)');
  return text.replace(a, b);
}
const M = {};
M.a = once(src, "return (!('of' in d) || ofOK(d['of']))", "return true", 'a');
M.b = once(src, "hasOnly(['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx', 'of'])", "hasOnly(['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx'])", 'b');
M.c = once(src, "      return ownsSlot(lg, i)\n          && request.resource.data.diff(resource.data).affectedKeys()", "      return request.auth != null\n          && request.resource.data.diff(resource.data).affectedKeys()", 'c');
M.d = once(src, "(!('dp' in d) || d.dp == 'full')", "(!('dp' in d) || d.dp is string)", 'd');
M.e = once(src, "(d.fa is list && d.fa.size() <= 400)", "d.fa is list", 'e');
M.f = once(src, "'picks', 'dp', 'fa', 'dr'])", "'picks', 'dp', 'fa'])", 'f');
M.g = once(src, "(d.dr is map && d.dr.size() <= 6)", "true", 'g');
M.h = once(src, "o.keys().hasOnly(['s', 'dr', 'fa', 'cut'])", "o.keys().hasAll(['s'])", 'h');
M.i = once(src, "(o.dr is list && o.dr.size() <= 200)", "(o.dr is list)", 'i');
fs.mkdirSync(out, { recursive: true });
for (const k of Object.keys(M)) { const f = path.join(out, 'firestore.rules.full2-mut-' + k); fs.writeFileSync(f, M[k]); console.log('wrote', f, M[k].length, 'bytes'); }
