// HQ 0.25, MY TEAMS: the teams you hold, from all your leagues, one tap to a team page. Look only. Sandbox only. Run: node tests/hq-v025-myteams.test.mjs
process.env.TZ = 'America/New_York';
import { check, summary, openPage, newWorld, loadCloud, GOOGLE_A, GOOGLE_B, sleep } from './lib.mjs';

const C = loadCloud({}, { newLayout: true });
const mkAd = (b) => C.makeSdkAdapter(b.X, b.X.getFirestore(b.A.initializeApp({}, 'seed')));
const w = newWorld(); w.store.rules = 'hq07';
const A = GOOGLE_A.uid, B = GOOGLE_B.uid;
const bA = w.browser({ google: GOOGLE_A }); await bA.F.signInWithPopup(); const adA = mkAd(bA);
const bB = w.browser({ google: GOOGLE_B }); await bB.F.signInWithPopup(); const adB = mkAd(bB);
const p1 = C.planCreate('SUNDAY LEAGUE', A, null); await C.createLeague(adA, p1); await C.takeSlot(adA, p1.lg, 2, A, 'CHIPPER');
const p2 = C.planCreate('FRIENDS CUP', A, null); await C.createLeague(adA, p2); await C.takeSlot(adA, p2.lg, 4, A, 'CHIPPER'); await C.takeSlot(adB, p2.lg, 1, B, 'FRIEND');
const p3 = C.planCreate('BEN\'S LEAGUE', B, null); await C.createLeague(adB, p3); await C.takeSlot(adA, p3.lg, 0, A, 'CHIPPER'); await C.takeSlot(adB, p3.lg, 3, B, 'FRIEND');
const writes0 = w.store.writes, deletes0 = w.store.deletes, docs0 = JSON.stringify([...w.store.docs]);
// league 3 belongs to the friend: it is in this browser's own list only (opened once with its code)
const storage = { 'pphq.leagues.v1': JSON.stringify([{ lg: p3.lg, nm: 'BEN\'S LEAGUE', code: p3.code, role: 'spectator', t: Date.UTC(2026, 11, 1) }]) };

const p = openPage(w.browser({ google: GOOGLE_A }), { storage });
const secs = () => p.$$('#menu .secb').map((b) => b.textContent.trim());
async function until(cond, what, ms = 6000) { const t0 = Date.now(); for (;;) { await sleep(10); if (cond()) return; if (Date.now() - t0 > ms) throw new Error('timeout: ' + what); } }
const cardsOf = () => p.$$('#mtGrid .lgcard');

console.log('\n== the third section');
check('the top bar: LEAGUES, MY TEAMS, PLAYBOOK', secs().join() === 'LEAGUES,MY TEAMS,PLAYBOOK', secs().join());
await p.click('#menu [data-sec="myteams"]', false);
check('signed out: a sign-in box, no list', !!p.$('#mtSignIn') && !p.$('#mtGrid') && /MY TEAMS/.test(p.$('#main h1').textContent));
await p.click('#btnGoogle');
await until(() => p.state().mt.status === 'ok', 'my teams loaded');
await sleep(30);

console.log('\n== the list');
{
  const cs = cardsOf(), txt = cs.map((c) => c.textContent);
  check('three teams: one in each of my two leagues, and one in the friend\'s league from this browser\'s list', cs.length === 3, String(cs.length) + ' ' + JSON.stringify(txt));
  check('a card names the league and the season/week', txt.some((t) => /SUNDAY LEAGUE - SEASON 1 - WEEK 1/.test(t)) && txt.some((t) => /FRIENDS CUP/.test(t)) && txt.some((t) => /BEN'S LEAGUE/.test(t)), JSON.stringify(txt));
  check('the friend\'s team in my league is not listed (only the teams I hold)', cs.every((c) => c.getAttribute('data-mt') !== p2.lg + '-1') && !!p.$('[data-mt="' + p2.lg + '-4"]') && !!p.$('[data-mt="' + p1.lg + '-2"]') && !!p.$('[data-mt="' + p3.lg + '-0"]'));
  check('the other friend slot in his league is not listed either', !p.$('[data-mt="' + p3.lg + '-3"]'));
  check('nothing but cards and REFRESH to press', p.$$('#main button').every((b) => /^(REFRESH|.*)$/.test(b.textContent)) && !p.$$('#main button').some((b) => /REMOVE|CREATE|FINISH|SAVE|SEND/i.test(b.textContent)));
}

console.log('\n== one tap goes straight to the team page');
{
  await p.click('[data-mt="' + p2.lg + '-4"]');
  check('the full-screen team page opens (HQ 0.30), with MY TEAM picked: team 4 of FRIENDS CUP', p.state().view === 'teampage' && !p.$('#teamList') && !!p.$('#tpBar') && p.$('#tpPick').value === '4', p.state().view);
  check('the league name shows in the team bar, and there is no row of league tabs', /FRIENDS CUP/.test(p.$('#tpLeague').textContent) && !p.$('#menu .subnav'));
  check('the team\'s tabs are across the top (8) and MY TEAMS stays lit', p.$$('#teamTabs .t2').length === 8 && p.$('#menu .secb.on').getAttribute('data-sec') === 'myteams' && !!p.$('#btnTpMine') && !!p.$('#btnTpLeague'));
  await p.click('#teamTabs [data-tab="roster"]', false); await sleep(20);
  check('a team tab keeps the full page (ROSTER)', p.state().view === 'teampage' && !!p.$('#rosterList') && !p.$('#teamList'));
  await p.click('#btnTpLeague', false); await sleep(20);
  check('BACK TO THE LEAGUE: the league\'s TEAMS page with the same team picked, list back', p.state().view === 'team' && !!p.$('#teamList') && p.$('#teamList button.on').getAttribute('data-team') === '4' && /FRIENDS CUP/.test(p.$('#menu .subnav .lgn').textContent) && !!p.$('[data-tfull="4"]'));
  await p.click('[data-tfull="3"]', false); await sleep(20);
  check('OPEN beside a team name goes to that team\'s full page (from the league: no MY TEAMS button)', p.state().view === 'teampage' && p.$('#tpPick').value === '3' && !p.$('#btnTpMine') && p.$('#menu .secb.on').getAttribute('data-sec') === 'leagues');
  await p.click('#btnTpLeague', false); await sleep(20);
  await p.click('#btnTpOpen', false); await sleep(20);
  check('OPEN FULL SCREEN beside the team name on the TEAMS page', p.state().view === 'teampage');
  const sel = p.$('#tpPick'); sel.value = '1'; sel.dispatchEvent(new p.w.Event('change', { bubbles: true })); await sleep(20);
  check('the team picker on the full page switches team and keeps the page', p.state().view === 'teampage' && p.state().selTeam === 1);
  await p.click('#btnTpLeague', false); await sleep(20);
  await p.click('#menu [data-sec="myteams"]', false); await until(() => !!p.$('#mtGrid'), 'list again'); await p.click('[data-mt="' + p2.lg + '-4"]');
  check('the account is the same one: one sign-in', /chipper@example\.com/.test(p.$('#whoBox').textContent));
  await p.click('#menu [data-sec="myteams"]', false);
  await until(() => !!p.$('#mtGrid'), 'back to the list');
  check('MY TEAMS goes back to the list (still three, no new reads needed to show it)', cardsOf().length === 3);
  await p.click('[data-mt="' + p1.lg + '-2"]');
  check('another team, another league: its own full page', p.state().view === 'teampage' && p.$('#tpPick').value === '2' && /SUNDAY LEAGUE/.test(p.$('#tpLeague').textContent));
  await p.click('#menu [data-sec="myteams"]', false); await until(() => !!p.$('#mtGrid'), 'list');
  await p.click('[data-mt="' + p3.lg + '-0"]');
  check('the friend\'s league opens on my team in it', p.state().view === 'teampage' && p.$('#tpPick').value === '0' && /BEN'S LEAGUE/.test(p.$('#tpLeague').textContent));
}

console.log('\n== LEAGUES is unchanged, REFRESH, empty state, sign out');
{
  await p.click('#menu [data-sec="leagues"]', false);
  check('LEAGUES still goes where it was (the league just opened)', p.state().view !== 'myteams' && !p.$('#mtGrid'));
  await p.click('#menu [data-sec="myteams"]', false); await until(() => !!p.$('#mtGrid'), 'list');
  await p.click('#btnMtRefresh', false); await until(() => p.state().mt.status === 'ok' && !!p.$('#mtGrid'), 'refreshed');
  check('REFRESH reads again and shows the same three', cardsOf().length === 3);
  await p.click('#btnSignOutMenu', false); await sleep(30);
  check('signed out: back to the sign-in box, no teams left on screen', !p.$('#mtGrid') && !/SUNDAY LEAGUE|FRIENDS CUP/.test(p.text()));
  const q = openPage(w.browser({ google: GOOGLE_B }));
  await q.click('#menu [data-sec="myteams"]', false); await q.click('#btnGoogle');
  await until(() => q.state().mt.status === 'ok', 'B loaded'); await sleep(30);
  check('another account sees only its own teams (the two it holds in its league and in my league: none from my other leagues)', q.$$('#mtGrid .lgcard').every((c) => /BEN'S LEAGUE|FRIENDS CUP/.test(c.textContent)) && !/SUNDAY/.test(q.text()), q.$$('#mtGrid .lgcard').map((c) => c.textContent).join(' | '));
  const r = openPage(w.browser({ google: { uid: 'uidNoTeamsCCCCCCCCC3', email: 'none@example.com' } }));
  await r.click('#menu [data-sec="myteams"]', false); await r.click('#btnGoogle');
  await until(() => r.state().mt.status === 'ok', 'C loaded'); await sleep(30);
  check('an account with no team: a plain sentence', !!r.$('#mtEmpty') && /No team of yours/.test(r.$('#mtEmpty').textContent));
}

console.log('\n== look only');
check('no write, no delete, no document changed', w.store.writes === writes0 && w.store.deletes === deletes0 && JSON.stringify([...w.store.docs]) === docs0);
check('no page error and no stray network call', p.errors.length === 0 && p.log.net.length === 0, p.errors.join(' | ') + JSON.stringify(p.log.net));
const code = p.w.eval('String(loadMyTeams) + String(vMyTeams)');
check('the MY TEAMS code calls only get and list', !/\b(set|update|del|batch|transaction)\(|setDoc|updateDoc|deleteDoc|writeBatch/.test(code));
process.exit(summary('HQ 0.25 my teams') ? 0 : 1);
