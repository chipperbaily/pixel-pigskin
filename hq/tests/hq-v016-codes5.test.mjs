// HQ 0.16 / lg-cloud 1.3: SHARING CODES. A new league code is 5 digits; the 6-character codes of leagues that already exist keep working everywhere.
// The fake Firestore carries a JavaScript copy of the codes5 rules (the real rules: hq-emulator-codes5.test.mjs on the PC). Run: node tests/hq-v016-codes5.test.mjs
import { check, summary, loadCloud, newWorld, openPage, GOOGLE_A, GOOGLE_B } from './lib.mjs';
const C = loadCloud({}, { newLayout: true, src: process.env.CLOUD_SRC || undefined }), P = C.PATH;
const ad = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
async function google(w, u) { const b = w.browser({ google: u }); await b.F.signInWithPopup(); return { ad: ad(b), uid: u.uid, b }; }
async function anon(w) { const b = w.browser(); await b.F.signInAnonymously(); return { ad: ad(b), uid: b.currentUser().uid, b }; }
const denied = async (f) => { try { await f(); return false; } catch (e) { return /permission|refused|denied/i.test(String(e.message) + String(e.cause && e.cause.message)) || e.kind === 'denied'; } };
const failsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String(e.message)); } };
const NEW5 = /^[1-9][0-9]{4}$/;

console.log('\n== A. the draw');
{
  const seen = new Set(), first = new Set(); let bad = 0;
  for (let i = 0; i < 4000; i++) { const c = C.ENV.code(); if (!NEW5.test(c)) bad++; seen.add(c); first.add(c[0]); }
  check('4000 draws are all 5 digits, 10000 to 99999 (no leading 0, no letters)', bad === 0);
  check('every first digit 1 to 9 turns up and the draws are spread (' + seen.size + ' different)', first.size === 9 && seen.size > 3500);
  check('the rule: 5 digits and the old 6 characters are valid, the rest is not', ['48213', '10000', '99999', 'K7M2QX', 'ZZZ999', '234567'].every((c) => C.CODE_RULE.test(c))
    && ['4821', '482130', '04821', '1234', '123456', 'k7m2qx', 'K7M2Q', 'K7M2QXX', 'ABCDE', 'IOL234', '48 213', ''].every((c) => !C.CODE_RULE.test(c)));
  check('normCode: spaces, dashes and case do not matter (48 213, 48-213, k7m-2qx)', C.normCode('48 213') === '48213' && C.normCode(' 48-213 ') === '48213' && C.normCode('k7m-2qx') === 'K7M2QX');
  check('the one hint text names both shapes', /5 digits/.test(C.CODE_HINT) && /6 letters and digits/.test(C.CODE_HINT) && /^lg-cloud 1\.[34]/.test(C.LG_CLOUD_VERSION));
}

console.log('\n== B. a new league: 5-digit code, written, read back, listed');
{
  const w = newWorld(); w.store.rules = 'codes5';
  const cm = await google(w, GOOGLE_A), fr = await anon(w);
  const plan = C.planCreate('NEW CODE LEAGUE', cm.uid); await C.createLeague(cm.ad, plan);
  check('the plan got a 5-digit code and the code document is {lg, commish}', NEW5.test(plan.code) && w.store.docs.get('leagueCodes/' + plan.code).data.lg === plan.lg && w.store.docs.get('leagueCodes/' + plan.code).data.commish === cm.uid);
  const r = await C.readCode(fr.ad, plan.code);
  check('a friend (anonymous) reads the league with the code', r && r.lg === plan.lg && r.commish === cm.uid);
  const r2 = await C.readCode(fr.ad, ' ' + plan.code.slice(0, 2) + '-' + plan.code.slice(2) + ' ');
  check('...also typed as ' + plan.code.slice(0, 2) + '-' + plan.code.slice(2), r2 && r2.lg === plan.lg);
  check('a code nobody made: readCode answers null (a valid code, no league)', (await C.readCode(fr.ad, plan.code === '12345' ? '12346' : '12345')) === null);
  check('a malformed code is refused with the hint (4 digits, 6 digits with a 1, a leading 0)', await failsWith(() => C.readCode(fr.ad, '4821'), /5 digits/) && await failsWith(() => C.readCode(fr.ad, '123456'), /5 digits/) && await failsWith(() => C.readCode(fr.ad, '04821'), /5 digits/));
  const mine = await C.myCloudLeagues(cm.ad, cm.uid);
  check('the commissioner\'s cloud list shows the league with its 5-digit code', mine.length === 1 && mine[0].code === plan.code && mine[0].nm === 'NEW CODE LEAGUE');
  const pl = await C.takeSlot(fr.ad, plan.lg, 3, fr.uid, 'MIKE').then(() => true, () => false);
  check('a friend takes a team of the league (the join path after the code)', pl && w.store.docs.has('lgs/' + plan.lg + '/slots/3'));
}

console.log('\n== C. a league that already exists keeps its 6-character code');
{
  const w = newWorld(); w.store.rules = 'codes5';
  const cm = await google(w, GOOGLE_A), cm2 = await google(w, GOOGLE_B), fr = await anon(w);
  const old = C.planCreate('OLD CODE LEAGUE', cm.uid); old.code = 'K7M2QX'; await C.createLeague(cm.ad, old);
  check('an old league with a 6-character code is written (an old phone may still make one)', w.store.docs.has('leagueCodes/K7M2QX'));
  const r = await C.readCode(fr.ad, 'k7m2qx');
  check('the old code opens the old league (lower case too)', r && r.lg === old.lg);
  const nw = C.planCreate('NEW CODE LEAGUE', cm.uid); await C.createLeague(cm.ad, nw);
  const mine = await C.myCloudLeagues(cm.ad, cm.uid), merged = C.mergeMine([], mine);
  check('the list shows both: the 6-character code and the 5-digit code', mine.length === 2 && mine.some((x) => x.code === 'K7M2QX') && mine.some((x) => x.code === nw.code) && merged.length === 2);
  const lm = C.mergeMine([{ lg: old.lg, nm: 'OLD', code: 'K7M2QX', role: 'commissioner', t: 1 }], mine);
  check('the merge with this device\'s list does not double an old-code league', lm.length === 2);
  check('a stranger (another Google account) cannot take over the code or write a second code document for it', await denied(() => cm2.ad.set('leagueCodes/K7M2QX', { lg: old.lg, commish: cm2.uid })) && await denied(() => cm2.ad.set('leagueCodes/' + nw.code, { lg: old.lg, commish: cm2.uid })));
}

console.log('\n== D. the rules copy: what is refused');
{
  const w = newWorld(); w.store.rules = 'codes5';
  const cm = await google(w, GOOGLE_A), fr = await anon(w);
  const lg = 'q'.repeat(20), doc = { lg, commish: cm.uid };
  for (const bad of ['1234', '123456', '01234', '12345 ', 'abcde', 'K7M2Q', 'k7m2qx']) check('create leagueCodes/' + JSON.stringify(bad) + ' is refused', await denied(() => cm.ad.set('leagueCodes/' + bad, doc)));
  check('create 10000 and 99999 is accepted (the ends of the range)', !(await denied(() => cm.ad.set('leagueCodes/10000', doc))) && !(await denied(() => cm.ad.set('leagueCodes/99999', doc))));
  check('an anonymous person cannot create a code, and cannot LIST codes', await denied(() => fr.ad.set('leagueCodes/55555', { lg, commish: fr.uid })) && await denied(() => fr.ad.listWhere('leagueCodes', 'commish', cm.uid)));
  check('a get of a 4-digit code is refused by the rules, of a 5-digit code that does not exist it is a plain "no document"', await denied(() => fr.ad.get('leagueCodes/4444')) && (await fr.ad.get('leagueCodes/44444')).exists === false);
  // the same rules text before this round (full2) must refuse a 5-digit code: that is why the rules go up BEFORE a phone makes one
  const w0 = newWorld(); w0.store.rules = 'full2'; w0.store.codes6 = true; const c0 = await google(w0, GOOGLE_A);
  check('the OLD rules (full2) refuse a 5-digit code, and accept the old 6 characters', await denied(() => c0.ad.set('leagueCodes/48213', doc)) && !(await denied(() => c0.ad.set('leagueCodes/K7M2QX', doc))));
}

console.log('\n== E. the page: WATCH with either shape, the hint, a new league made on the page');
{
  const w = newWorld(); w.store.rules = 'codes5';
  const cm = await google(w, GOOGLE_A);
  const old = C.planCreate('OLD ONE', cm.uid); old.code = 'ZZZ999'; await C.createLeague(cm.ad, old);
  const nw = C.planCreate('NEW ONE', cm.uid); await C.createLeague(cm.ad, nw);
  const a = openPage(w.browser({})); a.type('#codeInput', nw.code); await a.click('#btnWatch');
  check('WATCH A LEAGUE with the 5-digit code opens the league', a.state().view === 'standings' && a.state().cl && a.state().cl.code === nw.code && a.state().cl.meta && a.state().cl.meta.nm === 'NEW ONE', a.errors.join('|'));
  const b = openPage(w.browser({})); b.type('#codeInput', 'zzz 999'); await b.click('#btnWatch');
  check('WATCH A LEAGUE with the old 6-character code (typed in lower case with a space) still opens the league', b.state().view === 'standings' && b.state().cl && b.state().cl.code === 'ZZZ999' && b.state().cl.meta && b.state().cl.meta.nm === 'OLD ONE');
  const c = openPage(w.browser({})); c.type('#codeInput', '4821'); await c.click('#btnWatch', false);
  const msg = c.$('#main .msg') && c.$('#main .msg').textContent;
  check('a code of 4 digits shows the hint (5 digits; older leagues 6 letters and digits) and makes no network call', /5 digits/.test(msg || '') && /6 letters and digits/.test(msg || '') && c.state().auth.kind === 'none', msg);
  const d = openPage(w.browser({})); d.type('#codeInput', '48213' === nw.code ? '48214' : '48213'); await d.click('#btnWatch');
  const m2 = d.$('#main .msg') && d.$('#main .msg').textContent;
  check('a valid 5-digit code with no league says "No league with that code"', /No league with that code/.test(m2 || ''), m2);
  const g = openPage(w.browser({ google: GOOGLE_A })); await g.click('#btnGoogle'); g.type('#codeInput', nw.code); await g.click('#btnOpenCode');
  check('OPEN BY CODE as the commissioner opens his league with the 5-digit code (role commissioner)', g.state().cl && g.state().cl.code === nw.code && g.state().cl.role === 'commissioner');
  await g.click('[data-view="cloud"]');
  check('CODE AND SLOTS shows the 5-digit code in big letters', (g.$('#leagueCode') || {}).textContent === nw.code);
}

console.log('\n== F. the number keyboard first, ABC for an old code');
{
  const w = newWorld(); w.store.rules = 'codes5';
  const p = openPage(w.browser({}));
  check('the code field asks for the number keyboard (inputmode numeric) and has an ABC button', p.$('#codeInput').getAttribute('inputmode') === 'numeric' && !!p.$('#btnCodeKb') && p.$('#btnCodeKb').textContent === 'ABC');
  p.type('#codeInput', 'zzz999'); await p.click('#btnCodeKb', false);
  check('ABC switches to the letter keyboard (inputmode text, button says 123) and keeps what was typed', p.$('#codeInput').getAttribute('inputmode') === 'text' && p.$('#btnCodeKb').textContent === '123' && p.$('#codeInput').value === 'zzz999');
  await p.click('#btnCodeKb', false);
  check('123 goes back to the number keyboard', p.$('#codeInput').getAttribute('inputmode') === 'numeric' && p.$('#btnCodeKb').textContent === 'ABC');
}
process.exit(summary('HQ 0.16 sharing codes (5 digits)') ? 0 : 1);
