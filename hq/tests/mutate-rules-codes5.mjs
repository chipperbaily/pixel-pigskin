// Mutation check of the league-code rules of HQ 0.16 (candidate codes5). Writes broken copies of firestore.rules.codes5-candidate (one rule broken in each) into tests\mut\:
//   a  any code shape is valid                                       -> "every other shape is refused on create" must FAIL
//   b  only the old 6 characters are valid                           -> "a NEW league is created ... 5-digit code" must FAIL
//   c  only 5 digits are valid                                       -> "the OLD 6-character code ... is still accepted" must FAIL
//   d  5 characters 0-9 (a leading 0 is valid)                       -> "every other shape is refused on create" must FAIL
//   e  4 to 6 digits are valid                                       -> "every other shape is refused on create" must FAIL
//   f  get has no shape check                                        -> "get: a code of a wrong shape is refused" must FAIL
//   g  create does not need commish == the signed-in person          -> "who may create a code" must FAIL
//   h  delete does not need to be the commissioner who made it       -> "delete: only the commissioner ..." must FAIL
//   i  any signed-in person may list the codes                       -> "the list: ..." must FAIL
// Then run the codes5 area of the emulator test against each (run-mutation-codes5.cmd does it).
// Usage: node mutate-rules-codes5.mjs [candidateFile] [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cand = process.argv[2] || path.resolve(here, '..', 'firestore.rules.codes5-candidate');
const out = process.argv[3] || path.resolve(here, 'mut');
const src = fs.readFileSync(cand, 'utf8');
function once(text, a, b, what) {
  const n = text.split(a).length - 1;
  if (n !== 1) throw new Error('mutation ' + what + ': expected the rule text exactly once, found ' + n + ' (the candidate changed? edit mutate-rules-codes5.mjs)');
  return text.replace(a, b);
}
const SHAPE = "c.matches('^([A-HJKMNP-Z2-9]{6}|[1-9][0-9]{4})$')";
const M = {};
M.a = once(src, SHAPE, "true", 'a');
M.b = once(src, SHAPE, "c.matches('^[A-HJKMNP-Z2-9]{6}$')", 'b');
M.c = once(src, SHAPE, "c.matches('^[1-9][0-9]{4}$')", 'c');
M.d = once(src, SHAPE, "c.matches('^([A-HJKMNP-Z2-9]{6}|[0-9]{5})$')", 'd');
M.e = once(src, SHAPE, "c.matches('^([A-HJKMNP-Z2-9]{6}|[1-9][0-9]{3,5})$')", 'e');
M.f = once(src, "allow get: if signedIn() && validLgCode(code);", "allow get: if signedIn();", 'f');
M.g = once(src, "&& d.commish is string && d.commish == request.auth.uid;\n    }\n\n    // ----- meta -----", "&& d.commish is string;\n    }\n\n    // ----- meta -----", 'g');
M.h = once(src, "allow delete: if google() && validLgCode(code) && resource.data.commish == request.auth.uid;", "allow delete: if google() && validLgCode(code);", 'h');
M.i = once(src, "allow list: if google() && resource.data.commish == request.auth.uid;", "allow list: if signedIn();", 'i');
fs.mkdirSync(out, { recursive: true });
for (const k of Object.keys(M)) { const f = path.join(out, 'firestore.rules.codes5-mut-' + k); fs.writeFileSync(f, M[k]); console.log('wrote', f, M[k].length, 'bytes'); }
