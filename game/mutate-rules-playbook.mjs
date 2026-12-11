// Writes the broken copies of firestore.rules.playbook-candidate into D:\Pigskin\mut\ (nothing else is touched).
// Each copy breaks ONE line of the account-playbook rule (or its helper); rules.playbook.test.mjs MUST FAIL on every one of them.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./firestore.rules.playbook-candidate', import.meta.url), 'utf8');
function once(a, b, what) {
  const n = src.split(a).length - 1;
  if (n !== 1) { console.error('mutation ' + what + ': expected the rule text exactly once, found ' + n + ' (the candidate changed? edit mutate-rules-playbook.mjs)'); process.exit(1); }
  return src.replace(a, b);
}
const GET = "allow get: if googleIn() && request.auth.uid == uid && doc == 'book';";
const WR = "allow create, update: if googleIn() && request.auth.uid == uid && doc == 'book'";
const M = {
  a: ['an anonymous sign-in may READ (get uses signedIn())', once(GET, GET.replace('googleIn()', 'signedIn()'), 'a')],
  b: ['an anonymous sign-in may WRITE (create/update use signedIn())', once(WR, WR.replace('googleIn()', 'signedIn()'), 'b')],
  c: ['another uid may READ (no uid check on get)', once(GET, "allow get: if googleIn() && doc == 'book';", 'c')],
  d: ['another uid may WRITE (no uid check on create/update)', once(WR, "allow create, update: if googleIn() && doc == 'book'", 'd')],
  e: ['any document name may be READ (no doc check on get)', once(GET, "allow get: if googleIn() && request.auth.uid == uid;", 'e')],
  f: ['any document name may be WRITTEN (no doc check on create/update)', once(WR, "allow create, update: if googleIn() && request.auth.uid == uid", 'f')],
  g: ['41 plays are accepted (limit 41)', once("request.resource.data.plays.size() <= 40\n", "request.resource.data.plays.size() <= 41\n", 'g')],
  h: ['no limit on the number of plays', once(" && request.resource.data.plays.size() <= 40\n", "\n", 'h')],
  i: ['40 plays are refused (limit 39)', once("request.resource.data.plays.size() <= 40\n", "request.resource.data.plays.size() <= 39\n", 'i')],
  j: ['extra keys are accepted (no hasOnly)', once("request.resource.data.keys().hasOnly(['plays','libv','t','by','n'])", "true", 'j')],
  k: ['plays need not be a list', once("request.resource.data.plays is list && ", "", 'k')],
  l: ['t need not be a whole number', once("request.resource.data.t is int && ", "", 'l')],
  m: ['libv need not be a whole number', once(" && request.resource.data.libv is int", "", 'm')],
  n: ['n need not be a whole number', once("&& request.resource.data.n is int", "", 'n')],
  o: ['by may be longer than 12 characters', once(" && request.resource.data.by.size() <= 12", "", 'o')],
  p: ['by need not be a string', once("request.resource.data.by is string && ", "", 'p')],
  q: ['an older t is accepted (no newest-edit check)', once("&& (resource == null || request.resource.data.t >= resource.data.t);", ";", 'q')],
  r: ['an equal t is refused (> instead of >=)', once("request.resource.data.t >= resource.data.t", "request.resource.data.t > resource.data.t", 'r')],
  s: ['the owner may delete the book', once("// no list, no delete from a client\n    }", "allow delete: if googleIn() && request.auth.uid == uid && doc == 'book';\n    }", 's')],
  t: ['the owner may list the collection', once("// no list, no delete from a client\n    }", "allow list: if googleIn() && request.auth.uid == uid;\n    }", 't')],
  u: ['googleIn() lets an anonymous sign-in through (no provider check)', once("function googleIn() {\n      return request.auth != null && request.auth.token.firebase.sign_in_provider == 'google.com';", "function googleIn() {\n      return request.auth != null;", 'u')],
};
fs.mkdirSync(new URL('./mut/', import.meta.url), { recursive: true });
for (const [k, [what, text]] of Object.entries(M)) {
  if (text === src) { console.error('mutation ' + k + ' changed nothing'); process.exit(1); }
  fs.writeFileSync(new URL('./mut/firestore.rules.playbook-mut-' + k, import.meta.url), text);
  console.log('mutation ' + k + ': ' + what);
}
