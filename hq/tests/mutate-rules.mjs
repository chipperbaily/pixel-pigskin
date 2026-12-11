// Mutation check of the rules of HQ 0.6, 0.7 and 0.13 (candidate hq09). Writes broken copies of the candidate (one rule broken in each) into tests\mut\:
//   a (0.6) the list of leagueCodes needs no commish filter           -> area "joining" must FAIL
//   b (0.6) the slot create no longer looks at opts.closed             -> area "joining" must FAIL
//   c (0.7) the slot create has no upper bound on the slot number      -> areas big32, big60 must FAIL ("slot n refused")
//   d (0.7) a team document may be created by any signed-in user       -> areas big32, big60 must FAIL ("cannot create another team document")
//   e (0.7) the league document may change its layout and team count  -> areas big32, big60 must FAIL ("cannot change lay or n")
//   f (0.7) the league document may be written by any signed-in user   -> areas big32, big60 must FAIL ("friend cannot write the league document")
//   g (0.7) a team document may be created for any slot number         -> areas big32, big60 must FAIL ("slot n refused")
//   h (0.13) the owner may write his personality (sty)                -> area parity must FAIL ("the owner cannot write sty ...")
//   i (0.13) no cap on the number of plays in the playbook (pb)       -> area parity must FAIL
//   j (0.13) the league document accepts any injury setting (inj)     -> area parity must FAIL
//   k (0.13) the look / personality size caps (lo, sty, lk) are gone   -> area parity must FAIL
//   l (0.13) the owner may write the edge (ed)                         -> area parity must FAIL
//   m (0.13) no cap on the size of hurt                                 -> area parity must FAIL
// Then run the emulator test against each (run-mutation.cmd does it).
// Usage: node mutate-rules.mjs [candidateFile] [outDir]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const cand = process.argv[2] || path.resolve(here, '..', 'firestore.rules.hq09-candidate');
const out = process.argv[3] || path.resolve(here, 'mut');
const src = fs.readFileSync(cand, 'utf8');
function once(text, a, b, what) {
  const n = text.split(a).length - 1;
  if (n !== 1) throw new Error('mutation ' + what + ': expected the rule text exactly once, found ' + n + ' (the candidate changed? edit mutate-rules.mjs)');
  return text.replace(a, b);
}
const M = {};
M.a = once(src, "allow list: if google() && resource.data.commish == request.auth.uid;", "allow list: if google();", 'a');
{ // (b): the existsAfter line ends the expression again, so the rule stays valid
  const B_OLD = "\n                      && getAfter(/databases/$(database)/documents/lgs/$(lg)).data.opts.get('closed', false) != true;";
  let t = src.includes(B_OLD) ? once(src, B_OLD, ";", 'b') : once(src, "return int(i) < l.get('n', 8) && l.opts.get('closed', false) != true;", "return int(i) < l.get('n', 8);", 'b');
  t = t.replace(/existsAfter\(\/databases\/\$\(database\)\/documents\/lgs\/\$\(lg\)\);;/, 'existsAfter(/databases/$(database)/documents/lgs/$(lg));');
  M.b = t;
}
M.c = once(src, "return int(i) < l.get('n', 8) && l.opts.get('closed', false) != true;", "return l.opts.get('closed', false) != true;", 'c');
M.d = once(src, "((google() && l.commish == request.auth.uid) || ownsSlotAfter(lg, i))", "signedIn()", 'd');
M.e = once(src, "                    && request.resource.data.get('lay', 1) == resource.data.get('lay', 1)\n                    && request.resource.data.get('n', 8) == resource.data.get('n', 8);", "                    ;", 'e');
M.f = once(src, "allow update: if validLg(lg) && google() && resource.data.commish == request.auth.uid\n                    && metaOK(", "allow update: if validLg(lg) && signedIn()\n                    && metaOK(", 'f');
M.g = once(src, "return idxForm(i) && int(i) < l.get('n', 8) && chunkOK(d)", "return idxForm(i) && chunkOK(d)", 'g');
M.h = once(src, "hasOnly(['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx'])", "hasOnly(['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx', 'sty'])", 'h');
M.i = once(src, "&& d.pb.plays is list && d.pb.plays.size() <= 40", "&& d.pb.plays is list", 'i');
M.j = once(src, "&& (!('inj' in d) || d.inj in ['LOW', 'NORMAL'])", "&& (!('inj' in d) || d.inj is string)", 'j');
M.k = once(src, "      return d.keys().hasAll(['id', 'nm', 'ro']) && d.keys().size() <= 24\n          && lookOK(d) && extrasOK(d)", "      return d.keys().hasAll(['id', 'nm', 'ro']) && d.keys().size() <= 24\n          && extrasOK(d)", 'k');
M.l = once(src, "hasOnly(['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx'])", "hasOnly(['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx', 'ed'])", 'l');
M.m = once(src, "&& (!('hurt' in d) || (d.hurt is map && d.hurt.size() <= 64))", "&& (!('hurt' in d) || d.hurt is map)", 'm');
fs.mkdirSync(out, { recursive: true });
for (const k of Object.keys(M)) { const f = path.join(out, 'firestore.rules.hq09-mut-' + k); fs.writeFileSync(f, M[k]); console.log('wrote', f, M[k].length, 'bytes'); }
