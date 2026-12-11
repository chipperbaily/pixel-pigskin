// HQ 0.9, the new home screen, the league landing page and the UNIFORMS card. Sandbox only (fake Firestore + jsdom). Run: node tests/hq-v09-screens.test.mjs
import { check, summary, loadCloud, openPage, newWorld, GOOGLE_A, GOOGLE_B } from './lib.mjs';
const C = loadCloud({}, { newLayout: true }), P = C.PATH;
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'hq')));
const ctxStub = (calls) => function () { return new Proxy({}, { get: (t, k) => { if (k === 'canvas') return this; return (k in t) ? t[k] : (t[k] = typeof k === 'string' && /^(fillStyle|strokeStyle|lineWidth|lineJoin|miterLimit|lineCap)$/.test(k) ? '' : function () { calls[k] = (calls[k] || 0) + 1; }); }, set: (t, k, v) => { t[k] = v; return true; } }); };
const page = (w, opts) => { const p = openPage(w.browser(opts || {})); p.calls = {}; p.w.HTMLCanvasElement.prototype.getContext = ctxStub(p.calls); return p; };

const w = newWorld(); w.store.rules = 'hq07';
// a league made "on the phone": layout 2, the commissioner owns slot 2
const b = w.browser({ google: GOOGLE_A }); await b.F.signInWithPopup(); const ad = mkAd(b);
const plan = C.planCreate('PHONE LEAGUE', b.currentUser().uid, null); await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 2, b.currentUser().uid, 'CHIPPER');
const LG = plan.lg;

console.log('\n== the home screen: sign in first, the rest folded away');
{
  const p = page(w);
  check('signed out: the home screen is titled PIXEL PIGSKIN HQ (0.12: MY LEAGUES is the menu item) with SIGN IN WITH GOOGLE, and no league pages in the menu', /PIXEL PIGSKIN HQ/.test(p.$('#main h1').textContent) && !!p.$('#btnGoogle') && !p.$('[data-view="standings"]') && !p.$('[data-view="team"]') && !p.$('#panelMine'));
  const more = p.$('details#moreWays');
  check('the backup code, the league file and the sample sit in a folded OTHER WAYS box', !!more && !more.open && !!more.querySelector('#btnCode') && !!more.querySelector('#btnSample') && !!more.querySelector('#dropZone') && /OTHER WAYS TO OPEN A LEAGUE/.test(more.textContent));
  check('the footer says v0.9 or later', /^Pixel Pigskin HQ v0\.(9|\d\d)$/.test(p.footer()), p.footer());
}

console.log('\n== signed in: MY LEAGUES first, CREATE there, the code is not on the list');
const p = page(w, { google: GOOGLE_A });
await p.click('#btnGoogle');
{
  const mine = p.$('#panelMine'), acct = p.$('#panelCloud');
  check('the list of leagues comes before the account box, with IN YOUR ACCOUNT', !!mine && !!acct && !!(mine.compareDocumentPosition(acct) & 4) && /PHONE LEAGUE/.test(mine.textContent) && /IN YOUR ACCOUNT/.test(mine.textContent));
  check('HQ 0.13: there is no CREATE A LEAGUE button in MY LEAGUES, only the line about the phone', !mine.querySelector('#btnCreateGo') && !!mine.querySelector('#phoneNote') && /Create and run leagues in the game on your phone/.test(mine.textContent));
  check('the league code is not shown on the home screen', !p.text().includes(plan.code));
  await p.click('[data-view="open"]');
}

console.log('\n== a league opens on the standings; the code and slots are under their own heading');
await p.click('#panelMine [data-lg]');
{
  const st = p.state(), nav = [...p.d.querySelectorAll('#menu .mbtns > *')].map((x) => (x.getAttribute('data-view') || x.className || x.textContent.slice(0, 12)));
  check('it opens on the standings', st.view === 'standings' && /STANDINGS/.test(p.$('#main h1').textContent));
  check('the standings page does not show the join code', !p.text().includes(plan.code));
  const order = nav.join(',');
  const iS = nav.indexOf('standings'), iT = nav.indexOf('team'), iG = nav.indexOf('grp'), iC = nav.indexOf('cloud');
  check('menu order: STANDINGS and TEAM first, then the CODE AND ADMIN heading, then CODE AND SLOTS', iS >= 0 && iT > iS && iG > iT && iC > iG, order);
  const rows = p.$$('#main table.tbl tbody tr'); check('the standings table lists the 8 teams', rows.length >= 8, rows.length);
  rows[4].click(); await p.settle();
  check('...a click on a team row shows that team', p.state().view === 'team' && p.state().selTeam != null && !p.text().includes(plan.code));
  await p.click('[data-view="cloud"]'); check('the code is on CODE AND SLOTS', p.text().includes(plan.code));
}

console.log('\n== uniforms: HQ 0.13 only shows them (the phone edits); the commissioner, a friend and a watcher see the same');
{
  await p.click('[data-view="standings"]'); await p.click('#btnMyTeam');
  check('his team page has the UNIFORMS card: HOME and AWAY drawn from the two colors', !!p.$('#lookCard') && p.$$('#lookCard canvas.uni').length >= 2 && (p.calls.fill || 0) > 50, p.$$('#lookCard canvas.uni').length + ' ' + p.calls.fill);
  check('HQ 0.13: no palette, no name box and no SAVE even for the commissioner, and a line says the uniforms are edited in the game on the phone', !p.$('#lookCard [data-pal]') && !p.$('#lookName') && !p.$('#btnLookSave') && /phone/i.test(p.$('#lookRO').textContent));
  p.state().selTeam = 6; p.w.render();
  check('a computer team shows its uniforms too, read only', !!p.$('#lookCard') && p.$$('#lookCard canvas.uni').length >= 2 && !p.$('#btnLookSave'));
  check('no page error, no red message', p.errors.length === 0 && !p.$('.msg.err'), p.errors.join(' | ').slice(0, 200));
  const sp = page(w); sp.type('#codeInput', plan.code); await sp.click('#btnWatch');
  check('a watcher opens on the standings too', sp.state().view === 'standings');
  sp.state().selTeam = 6; sp.w.render(); await sp.click('[data-view="team"]');
  check('a watcher sees the uniforms but no SAVE', !!sp.$('#lookCard') && !sp.$('#btnLookSave') && !!sp.$('#lookRO'));
  const fr = page(w, { google: GOOGLE_B }); await fr.click('#btnGoogle'); fr.type('#codeInput', plan.code); await fr.click('#btnOpenCode');
  await fr.click('[data-view="team"]'); check('a signed-in friend who is not the commissioner has no SAVE', !!fr.$('#lookCard') && !fr.$('#btnLookSave'));
  let denied = false; try { const bb = w.browser({ google: GOOGLE_B }); await bb.F.signInWithPopup(); const a2 = mkAd(bb); const m = (await a2.get(P.meta(LG))).data; await a2.set(P.meta(LG), Object.assign({}, m, { updatedAt: m.updatedAt + 1 })); } catch (e) { denied = true; }
  check('(rules) someone else cannot write the league document', denied);
}
process.exit(summary('HQ 0.9 screens (home, landing, uniforms)') ? 0 : 1);
