(function(){
'use strict';
const IS_BETA=(typeof window!=='undefined'&&window.IS_BETA===true),LSB=(typeof window!=='undefined'&&window.LSB)||{pfx:'pixelPigskin.',stableKeys:()=>[],betaKeys:()=>[],copy:()=>0};   /* v3.75: set by the first script in head.html; a page without it (test harnesses) is stable */
const APP_VERSION="4.02"; /* v4.02: defenders who cheat (df.js) */ /* was 4.01: */ /* v4.01: QB SNEAK no longer freezes the snap screen (p4.js) */ /* was 4.00: */ /* v4.00: play-level counters (tn.js), undercut picks (p2.js) */ /* was 3.99: */ /* v3.99: measured counters in TN_COUNTER (tn.js) */ /* was 3.98: */ /* v3.98: SHARE THE GAME (shg.js) */ /* was 3.97: */ /* v3.97: online version check in the lobby (ol.js) */ /* was 3.96: */ /* v3.96: COACH'S NOTE after each game (cn.js), counters in one table (tn.js TN_COUNTER) */ /* was 3.95: */ /* v3.95: AI recaps on (App Check reCAPTCHA Enterprise key) */ /* was 3.94: */ /* v3.94: refactor stage 5, build.sh also writes engine.js (engb.js) */ /* was 3.93: */ /* v3.93: refactor stage 4, one seeded random stream for play code (eng.js rnd, G.rs) */ /* was 3.92: */ /* v3.92: refactor stage 3, input object INP and the timeout logic in eng.js */ /* was 3.91: */ /* v3.91: refactor stage 2, events FINAL, HALF, ASK_DEFENSE, PLAY_RESULT (scr.js) */ /* was 3.90: */ /* v3.90: refactor stage 1, the game step in eng.js */ /* was 3.89: */ /* v3.89: game, playoff and season recaps (rcp.js, ai.js) */ /* was 3.88: */ /* v3.88: the computer reads your tendencies (tn.js); v3.87: playoffs by rank = the top N of the final ranking (lg-std 1.11), the texts; v3.86: READ OPTION balance (a crashing end comes 1.6x, Bots check #7); v3.85: SETTINGS cards the same width on every tab (iPad); v3.84: PRIVACY moves to SETTINGS > DEVICE > HELP; the privacy page has a big BACK TO THE GAME button at the top; v3.83: the new-version bar on every menu screen, checked every 20 minutes; "Updated to" and What's new; v3.82: move a played league to my account, the saving version (lg-cloud 1.7); v3.81: READ OPTION (libv 10); v3.80: fixes from the v3.79 beta check (offseason upright, draft and cut texts, the online reminder, first-game label, filter tabs, light theme, COLOR HELP, designer); v3.79: run-reading tips and the slant recap line; v3.78: shorter privacy page; v3.77: POWER and QB SNEAK (libv 9); v3.76: defensive line slants; v3.75: beta channel (beta/ folder, own saves and cache); v3.74: start from a situation (developer); v3.73: privacy page; v3.72: clarity pass (rating words, credits, setting names, play descriptions); v3.71: difficulty you can see; v3.70: balance 12 (outside runs); v3.69: run blocking + tap the gap; v3.68: online whose-turn line; v3.67: brighter zone boxes online; v3.66: team color crash fix, test cleanup; v3.65: fixes from the live v3.64 check; v3.64: balance changes 11; v3.63: online defense pictures; v3.62: no handoff to a wide RB; v3.61: leftover buttons (saves and codes, automatic save updates) */ /* v3.60: late-game clock, overtime, automatic cloud copy, iPhone text zoom */ /* v3.59: defense pick (down & distance, AUTO preview), CALL PLAY label */ /* v3.58: online fixes (link back, friend left, colors, rejoin card) */ /* v3.57: settings made friendly, league screens, coach defense, MENU */ /* v3.56: polish pass 3 */ /* v3.55: account polish, iPad field margins */ /* v3.54: one-tap sign-in */ /* v3.53: tablets: top band, comfortable margins */ /* v3.52: HOME always fits and scrolls */ /* v3.51: sign-in never fails silently, iPad layout */ /* v3.50: automatic balance report, usage, errors, device */ /* v3.49: GAME HIGHLIGHTS */ /* v3.48: PLAY DATA (auto-sent), after-game rating, play-call stats */ /* v3.47: AWARDS, MILESTONES, SHARE CARD, RIVALRY WEEK */ /* v3.46: POLISH PASS 2 */ /* v3.45: KEY PLAYERS (10 players to manage, the rest handled by the game);  v3.44: the receiver you threw to catches it; test cleanup (rank numbers not yellow, MY LEAGUES two cards a row when wide);  v3.43: AGING ON / OFF (lg-std 1.10, lg-full 1.8);  v3.42: BALANCE 10 (disguised defenses keep their side);  v3.41: PLAY STYLES (casual / standard / coach) and casual helpers;  v3.40: FIRST FIVE MINUTES (PLAY NOW, guided first drive, easier first game, QUICK LEAGUE, short HOW TO PLAY);  v3.39: LEAGUE TIES + AGING (lg-std 1.9 overtime in sim games, gentler aging rules);  v3.38: BALANCE 9 (short catches);  v3.37: POLISH PASS 1 (fonts, small bugs, settings tabs in the game, MY LEAGUES, developer switch);  v3.36: SEND RECORDING (rec.js, gameRecs/{id});  v3.35: zone defenders with nobody to cover sink under a receiver running past (df.js zoneStep);  v3.34: FLAG A PLAY button while recording (rec.js);  v3.33: GAME RECORDER (SETTINGS > GAME > RECORD NEXT GAME; SAVE RECORDING);  v3.32: fewer wide-open receivers (man drives on short routes, deep zones take the most dangerous receiver); v3.31: onside surprise 18%; v3.30: FIRE X and MUG really blitz (5 rush); v3.29: onside kick choice after a score; v3.28: KICKING BATCH 2 part 1: the RUSH meter (runs while the finger is down), the SAFE/BLOCK call on every kick, blocked kicks, the FAKE field goal (p3.js, p4.js, p2.js, gs.js) */ /* v3.27: KICKING BATCH 1: kMake (one make chance, replaces fgPct), FIELD GOAL only in range with its %, the game wind G.wind (cross + along the field), PUNT SHORT past midfield, opponent field goals and extra points follow kMake / the kicker (p3.js, p4.js, p2.js, gs.js) */ /* v3.26: NOSE RAT (rat1) and COVER 1 RAT (c1rat) cut from ADVANCED: 43 -> 41 (blocks deleted from df43.txt / DEF43_SRC; a saved id reads as COVER 1 via defId in df.js) */ /* v3.25: the dropping lineman in the 4 fake blitzes (creep, bfire, fzdrop, sbdrop) moves at .55 speed in zone (df.js zoneStep) */ /* v3.24: JET SWEEP hole [1,-14] -> [5,-6] (pd.js; libv 8 updates an unedited one in saved books) */ /* v3.23: the DRAW fix: the RB runs from the handoff, the linemen who are still locked up stay locked DRAW_HOLD s (p2.js drawRelease), the defenders react DRAW_REACT .45 (was .25) */ /* v3.22: the small call tag + CALL PLAY button replace the big call card; BOOK: COPY & EDIT, RESTORE, RESTORE DEFAULT; HOME playbook has DEFENSE; no designer on DEFENSE; defense cards one line (info popup has the rest) */ /* v3.21: no untouchable moment after a catch against man coverage (p2.js resolveCatch) */ /* v3.20: RUN PLAYS AND PLAY ACTION: library plays 63-68 (DIVE, TOSS, DRAW, JET SWEEP, PA POST, PA SEAMS), libv 7; p2.js, pc.js, pd.js */ /* v3.19: BALANCE CHANGES part 2: the deep-ball chase rule (p2.js MAN_BLIND) */ /* v3.18: CALL A PLAY v2: every snap starts with the top suggestion (SETTINGS > DEFAULT CALL: SUGGESTED / RANDOM / KEEP LAST), a call card with CHANGE and RANDOM before the snap, the called routes drawn thin on the field, RANDOM and FLIP on the call sheet, play types / formation groups / favorites / MINE filters on the sheet and BOOK > OFFENSE (pc.js, bo.js) */ /* v3.17 follows: */ /* v3.17: the hole of a freed defender is centered on the ball (G.qb.y) at 6 yards; two freed defenders take 3 yards to each side (df.js blockFree) */ /* v3.16 follows: */ /* v3.16: a man defender on a protecting blocker (back or TE on a block route that protT counts) is released at 0.5 s and drops to a short middle hole (df.js blockFree) */ /* v3.15 follows: */ /* v3.15: 3 MAX PROTECT plays (library 60-62, libv 6); protT counts a blocker within 9.5 yd, screens count none */ /* v3.14 follows: */ /* v3.14: THE TIDY: old library plays the player never edited leave the book (pd.js pbTidy, libv 5); the book is the 59 plus his own */ /* v3.13 follows: */  /* v3.13: BALANCE part 1: protection counts rushers against blockers (df.js protT), man coverage can be beaten deep, catch changes, situational defense calling without peeking (df.js defSit) */ /* v3.12 follows: */ /* v3.12: COPY LEAGUE also copies the players (hm.js hmCpPlayers), KEEP THE OLD ONES / NEW ONES */ /* v3.11: COPY LEAGUE (SETTINGS and the COPY TEAMS box): a new league from season 1 with the saved league's setup and teams, another team to play (hm.js) */ /* v3.10: SUGGESTED PLAYS: the top 3 plays of the player's own book for the down, distance, spot, clock and score, with a reason, at the top of CALL A PLAY (pc.js) */
const chV=()=>(String(APP_VERSION)+(IS_BETA?'-beta':'')).slice(0,12);   /* v3.75: the version that play data and reports carry ('3.75-beta' from beta, so the admin page tells them apart; the rules already allow 12 characters) */
/* v3.09 follows: */ /* v3.09: balance check fixes (43 defenses: alignments capped on the field, 1.5 yd separation, free-receiver pickup; ADVANCED only); v3.08: a BASIC / ADVANCED switch on CALL YOUR DEFENSE and BOOK > DEFENSE (the same S.dfx as SETTINGS) */
/* v3.07 follows: */ /* v3.07: 43 DEFENSES: every scheme is one list of 11 players (DL 3 to 7), the 14 originals plus 29 new ones; SETTINGS > DEFENSE PLAYBOOK picks BASIC 14 or ADVANCED 43 (S.dfx); an info button on every defense card; new vector card pictures; banjo, green dog, GAP-8 and GOAL LINE 6-2 */
/* v3.06 follows: */ /* v3.06: HASH STARTS: a play starts from the left hash, the right hash or the middle (G.bd, -6 to +6 yards from the middle): the ball comes in to the hash after a play that ends in bounds (inside 14 and 26 it stays where the play ended), every other start (kickoff, kick, score, turnover, half, overtime, the try) is in the middle; the offense, the defense and the zones move with the ball and the short side is squeezed (2.5 yards from a sideline, 1.5 between receivers). window.__pp.setHash(false) turns it off. v3.05: THE STANDARD PLAYBOOK IS THE 59-PLAY LIST (see below). /* v3.05: v3.05: THE STANDARD PLAYBOOK IS THE 59-PLAY LIST (the library NFLC in pd.js is now 15 kept plays and 44 new ones; 20 old library plays leave it but stay in every book that has them; a book below libv 4 gets each missing library play by name while there is room (120); a new book is exactly the 59).  v3.04: THE PLAYBOOK HOLDS 120 PLAYS (was 80): the designer (NEW and COPY stay on until the book has 120), the account book (users/{uid}/playbook/book) and the merge cap (150). The Firestore rules must allow 120 first (firestore.rules.pb120-candidate). v3.03: A LEAGUE WHOSE SEASON IS OVER FOR MY TEAM (eliminated, missed the playoffs, champion) OPENS ON SEASON END when its card is tapped (it did nothing before: the hub looked for a next opponent that is not there). v3.02: A THIRD COLOR on the LOOK screen (TEAM step, TEAM COLORS: + ADD THIRD COLOR): it makes a THIRD uniform built from the third color with the primary as the highlights (helmet stripe and logo, jersey trim, pants and sock stripes); REMOVE THIRD COLOR takes it away; kept in the team wardrobe (wd.third), so it goes with the save and the account. v3.01: A JUKE ONLY LOWERS THE TACKLE CHANCE (.5 s, about 58% instead of 83%; no stun, no untouchable time, sidestep 1.0 yard); DBs BAIL AT THE SNAP (man DB runs with a receiver who is running downfield at .8 speed instead of coming forward; deep and shallow zone DBs are not pulled forward by a receiver coming at them). v3.00: the EXHIBITION picture is clear (no grey layer over it; the dark strip is only at the bottom of each half); PLAYOFFS (TABLE) and SCORES show every playoff game and the champion, and SEASON END has a PLAYOFFS button. v2.99: DEEP ROUTES: a deep zone DB with two receivers in his box aims between them (60% toward the deeper), runs at least as fast as a man DB on his receiver and drops at 8 yd/s; an underneath zone trails a deep route up to 11 yards past his depth when nobody else is within 5 yards of it; tackles a little surer (base .77 to .83). v2.98: a linked league (layout 2) can dress MY team: CUSTOMIZE and EDIT COLORS AND UNIFORMS open for it, the team picker and the LEAGUE step stay closed, and a change goes up to my team document (lnPushMine) and is kept over a pull (k.xl). v2.97: ONE ONLINE STATUS STRIP on both phones (WAITING FOR FRIEND with the big code, CONNECTING (10 s at most), LIVE, NO LIVE LINK, FRIEND LEFT) and ONE plain instruction line for each moment; it replaces the old LIVE / LINK LOST tag and the status line; no game, link or room change. */ /* v2.96: ONLINE LOG in the problem report (ONLINE ROOM and ONLINE LOG lines: room, versions, link, refused writes, snaps and scores, page lifecycle; device key pixelPigskin.onlog; no game change). */ /* v2.95: SEND REPORT GOES TO THE ADMIN: the button says SEND TO ADMIN and writes adminReports/{id} = {txt, t, v, by, from} (from = the signed-in Google e-mail; rules: firestore.rules.admin-reports-candidate, published BEFORE this version is uploaded); nothing else changes. */ /* v2.86: BOX SCORES: a game you play by hand keeps its real stat line (team lines and player lines) in its own device key, shown on STATS > PLAYERS and GAMES (tap a game) and on the player card; a linked league carries the box with the result (cloud field bx); career totals (cs) on the player record. Simmed games stay score-only. */ /* v2.81: THE PLAYBOOK GOES WITH THE ACCOUNT (one book per signed-in Google account, the newest edit wins, RESTORE MINE; a pulled league pb is no longer merged). */ /* v2.80: THE LOOK SCREEN NO LONGER REDRAWS AT EVERY FRAME (its picture box was observed again at every draw, which made the browser report a ResizeObserver loop error about 60 times a second while LOOK was open); nothing else changes. */ /* v2.79: CLEAN-UP: a league save no longer holds a copy of the playbook (the one book is its own key); SETTINGS > DEVICE > UPDATE SAVES brings every save to the newest form and drops stray extra copies; support for older app versions reading the new saves is no longer kept. */ /* v2.78: THE PLAYBOOK STOPS GROWING (a play whose name is 14 characters was added again at every pull of a linked league, and the cloud sends map keys in another order than the phone writes them): plays are compared by their routes with keys sorted, under any name; a merge made twice adds nothing; one clean-up per phone removes the copies and puts the clean book in every league save; REPORT: PLAYBOOK, KEYS and PLAYS per slot. */ /* v2.77: A BACKUP COPY (.bak) ONLY FOR THE OPEN LEAGUE: the other leagues give theirs back (about half the space on a phone with several large leagues) and make a new one when they are opened and change; nothing else changes. */ /* v2.66: DEFENSE dial (S.dd, -5..+5): DD() in df.js feeds the five defender terms and the smart scheme picker */ /* v2.65: LEVEL 5 = EVEN: const EVEN=-1 in df.js shifts only the opponent's scoring (classic simOpp and the drive context, so league games too); the DIFFICULTY card shows the shifted number. */ /* v2.64: COLLEGE PLAYOFF OPTIONS (lg-std 1.6, lg-full 1.5 embedded unchanged): PLAYOFFS BY RANK and CONFERENCE PLAYOFFS (2 to 8 teams) in NEW LEAGUE for COLLEGE and custom shapes with no ties; the playoff rounds and names come from the engine (conference rounds first); TOP 25 tab on the league page; bk.js accepts the shape fields pr and cp. */ /* v2.63: lg-cloud 1.3 embedded unchanged (a new league code is 5 digits; old 6-character codes still work); JOIN LEAGUE says so, its code field opens the number keyboard with an ABC / 123 switch. */ /* /* v2.62: PLAYTEST ROUND: arm strength = range only (not ball speed); bullet passes scatter wider; a field goal and an in-bounds play take 5 s off the clock (a late kick no longer ends the game); CLASSIC removed from NEW LEAGUE; quarter length, level and drive direction travel with an account league; SYNC NOW on the standings page. */ /* /* v2.61: LINKED FULL LEAGUES (lg-full 1.4 and lg-cloud 1.2 embedded unchanged): a Full league can be saved to the account and linked to friends; the commissioner runs OPEN THE OFFSEASON, DRAFT, FREE AGENCY and ROSTER CHECK one step at a time, every human makes his wish list or cuts on his own phone, the depth chart is set before game 1 (src/lf.js). Solo Full leagues are unchanged. v2.60: FULL LEAGUES (lg-full 1.3 and lg-std 1.5 embedded unchanged): a third league type next to STANDARD and CLASSIC, 40 players a team (starters and backups, a hurt starter's backup plays), the offseason screens RETIREMENTS, DRAFT, FREE AGENCY, ROSTER CHECK and DEPTH CHART (full.js), UPGRADE TO FULL in SETTINGS, the cloud copy limit 130,000 (CG_MAX).  v2.59: lg-drive 1.5 (late game + stronger styles) embedded unchanged: TWO-MINUTE DRILL, MILKING THE CLOCK, KNEEL, GO FOR IT, spike on the drive banner and the play-by-play; the engine string is "lg-drive 1.5".  v2.58: EXHIBITION > PLAY: DEFENSE ONLY (TEST): you only defend, the computer's offense is brain.js 1.3 (embedded unchanged), one defender can be steered with a finger (dfo.js).  v2.57: lg-std 1.5 (colors) embedded unchanged: NEW shaped leagues get team colors at least 3:1 and delta E 25 apart.  v2.56: THE DEFENSE NOTICES HOW YOU PLAY (my last 8 snaps lean the defense pick, a hint line when it is strong).  v2.55: A NEW LEAGUE NEVER STARTS WITH A QUARTERBACK BELOW 3 OF 10 (ARM, ACCURACY).  v2.54: THE WHOLE LEAGUE IN THE CLOUD (lg-cloud 1.1 from HQ 0.13: personalities, injuries, names, wardrobes, my playbook and options go up; YOUR PLAYERS and who is out come from the cloud).  v2.53: THE MENUS (HOME is the permanent title screen, MY LEAGUES are team-color cards, the team-color header card, a seven-item league menu, SETTINGS in four tabs, one playbook per player).  v2.52: AWAY is always the mirror, WHITE whenever neither color is white-ish, a plainer close-colors warning, random team colors at least 3:1 and delta E 25 apart.  v2.51: TIPS removed (HOW TO PLAY cards cover it), the title screen's QUICK GAME is the one quick start and no EXHIBITION pulse runs behind the title.  v2.50: SHARE GAME STATS row, TIPS cards, first-launch QUICK START.  v2.49: HOW TO PLAY cards (one shared function), title band, motion, SOUND and BUZZ rows, crowd roar, TD confetti, TITLE SCREEN.  v2.46: owner UX audit: bottom action bars, one-tap locker room, kick pull 90 px, pass cancel zone, RESUME snapshots, sentence case, CONTROLS first, yellow = act only, BACKUPS AND CODES.  v2.45: ROSTER screen for Standard leagues (TEAM > ROSTER: age, rating, potential stars, XP, change since last season, a player card with his career), YOUR PLAYERS after the offseason, INJURIES OFF / LOW / NORMAL on NEW LEAGUE (a hurt starter is out 1 to 4 games, a weaker stand-in plays for him in the sim and in your hand-played games), lg-std 1.4 and lg-full 1.2. v2.44: the commissioner of a league in the account moves it on from the phone: ADVANCE WEEK, ADVANCE PLAYOFFS, OFFSEASON with the same checks as HQ (lk.js, no new files). v2.43: v2.43: ACCOUNT (Google sign-in in SETTINGS), SAVE TO MY ACCOUNT on NEW LEAGUE, MY LEAGUES lists the account's leagues too, the cloud layer is HQ's lg-cloud.js embedded unchanged (every league size). v2.42: LEAGUE SHAPES (Standard NFL, COLLEGE, 8 TEAMS and CUSTOM leagues, NEW LEAGUE rows LEAGUE and PLAYERS, team sets and CUSTOMIZE for Standard, RENAME on MY LEAGUES). v2.41: OPPONENT DRIVES NEW / CLASSIC (NEW by default for new games, leagues and installs), the opponent PERSONALITY pick, the SCOUTING line, their blitz on your snaps. v2.40: timeouts (3 a half each, MENU and a chip by the clock), a white flash and a small shake on a tackle (HIT EFFECTS), REMATCH on the exhibition final screen. v2.39: front-view figures (the kick screen) and the new side figure in the play designer instead of the old 12x18 pixel players. v2.38: a more natural body for the smooth players, HOME/AWAY/WHITE from two colors, a sleeves color, your own uniforms. v2.37: lg-drive 1.4 (tune + zone cards) embedded as it is (switch still OFF); the five zone cards get the new touchdown / field-goal rows and six card texts; a result of 8 points (a try for two) and its text; team personalities (sty); a level linked playoff game is decided by the engine's 3-point rule before it is sent. v2.36: lg-drive 1.2 (round 3) embedded as it is (it carries the CALL YOUR DEFENSE tilt itself; switch still OFF); a linked league whose commissioner closed joining shows JOINING IS CLOSED instead of making a slot. v2.35: CALL YOUR DEFENSE: every one of the 14 cards is a real call of its own (DC_T, per-card factors), a short text on each card; lg-drive 1.1 (switch still OFF); a tied playoff game no longer knocks you out; AUTO calls by the rules table. v2.34: the game screen: MENU button (upper left, hidden from the snap), RB box yellow, routes 3 px, no tips after the snap, installed app fullscreen / black-translucent. v2.33: LINKED LEAGUES, the player side (src/lk.js): join a commissioner's league by its code, pull it, play and send games. v2.32: no game change (tests only: drvoff pinned to the .611 speed, hlp over http). Helmet logo, jersey trim and number are still drawn in the play designer and the kick scene, so their LOOK rows stay. */ /* v1.75: THE app version. Bump this one string for every release; the update check on GitHub Pages reads it from the live index.html */
/* =====================================================================================================
   v1.78 CLOUD SAVE settings (the only place to edit them). The Firebase web config is a public identifier,
   not a secret: the Firestore rules (firestore.rules) protect the data. NEVER put a service-account or admin key here.
   Nothing here is used until the player taps a cloud button; the SDK is loaded then, not at startup. */
const CLOUD_CONFIG={apiKey:"AIzaSyAp3vPyxdsRs7LRcc_iPQRQVNDXJ9W6GUI",authDomain:"pixel-pigskin.firebaseapp.com",projectId:"pixel-pigskin",storageBucket:"pixel-pigskin.firebasestorage.app",messagingSenderId:"1094292197633",appId:"1:1094292197633:web:bb836df9bd720f33140b00"};
const CLOUD_SDK="10.14.1"; /* Firebase web SDK version, loaded from the official CDN (same as cloud-test.html) */
/* ===================================================================================================== */
/* v1.76: the last 5 errors, in memory only (message + line:col, URLs stripped, 160 chars each). Used by REPORT A PROBLEM. Nothing here may ever throw. */
const ERRS=[];
function errLoc(er){try{const st=er&&er.stack?String(er.stack).split('\n'):[];for(const l of st){const m=/:(\d+):(\d+)\)?\s*$/.exec(l);if(m)return[m[1],m[2]]}}catch(x){}return[0,0]}
function errPush(msg,ln,col,dedupe){try{
 let m=String(msg==null?'':msg).replace(/(?:[A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}/gi,'[CODE]').replace(/[a-z][a-z0-9+.\-]*:\/\/\S*/gi,'').replace(/\bdata:[^\s,]*,\S*/gi,'').replace(/\s+/g,' ').trim()||'(NO MESSAGE)';
 const loc=ln?' ('+ln+':'+(col||0)+')':'';m=m.slice(0,160-loc.length)+loc;
 try{errNote(m)}catch(x){}   /* v3.50: the counted list for the balance report (pda.js) */
 if(dedupe&&ERRS.length&&ERRS[ERRS.length-1]===m)return;
 ERRS.push(m);while(ERRS.length>5)ERRS.shift()}catch(x){}}
try{addEventListener('error',e=>{try{errPush(e&&e.message,e&&e.lineno,e&&e.colno)}catch(x){}});
 addEventListener('unhandledrejection',e=>{try{const r=e&&e.reason;let s=r&&r.message!=null?r.message:r;if(typeof s!=='string'){try{s=JSON.stringify(s)}catch(x){s=String(s)}}const l=errLoc(r);errPush(s,l[0],l[1])}catch(x){}})}catch(x){}
const $=id=>document.getElementById(id);
const cv=$('c'),LOWX=cv.getContext('2d');let cx=LOWX;cx.imageSmoothingEnabled=false; /* v2.18: cx is the drawing context the helpers use; render() points it at the field canvas (#c), the figure layer (#cfg, screen resolution) or the top layer (#ctp: text and banners) */
const cvB=$('cbg'),BX=cvB&&cvB.getContext?cvB.getContext('2d'):null; /* v2.19: the park backdrop canvas, behind #c */
const cvF=$('cfg'),cvT=$('ctp'),FX=cvF&&cvF.getContext?cvF.getContext('2d'):null,TX=cvT&&cvT.getContext?cvT.getContext('2d'):null; /* v1.60: rotated tackle poses stay crisp */
let W=640,H=360,VW=640/12,HR=0;const PPY=12,FT=58,FB=316,UNIT=(FB-FT)/40; /* v2.06: W, H, VW are the canvas's logical size and change with the screen (fit() in p4.js); the designer keeps 640x360 */
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COLORS=[{c:'#e23b4a',d:'#7a1522'},{c:'#3b7cff',d:'#163a8c'},{c:'#2fc16f',d:'#14633a'},{c:'#ffc324',d:'#8a6200'},{c:'#a45cf0',d:'#4e1c8a'},{c:'#ff7a1a',d:'#8a3a00'},{c:'#18b8a8',d:'#0a5e56'},{c:'#f25cb0',d:'#8a1f5c'}];
/* ---------- v2.08 UI step 6 part B: sentence case for the readable font ----------
   Descriptive text (notes, labels, sublines, the key) is set in Atkinson Hyperlegible 400 in sentence case. sc(html) works on the text outside tags only: every ALL-CAPS word is lower-cased except the abbreviations from the UI key, single key letters, the names of buttons and tabs a sentence points at, and proper nouns; the team, division and conference names it knows are written as capitalized words; a word that already has a lower-case letter is left alone (so tn(name) can be applied first); the first letter of every sentence is capitalized. Tags and attributes are never touched. Titles, buttons, tabs, team names on their own and numbers stay Press Start 2P in caps and do not go through it. */
const SC_KEEP=new RegExp("(?<![A-Za-z0-9'])(?:W-L-T|DIF|PF|PA|STK|CONF|DIV|QB|RB|WR|TE|OL|AI|NFL|YDS|CMP|ATT|TD|XP|FG|OT|HEX|URL|PWA|ID|OK|Q[1-4]|V\\d+(?:\\.\\d+)+|[B-HJ-Z]|RESUME GAME|NEW LEAGUE|MY LEAGUES|PLAY GAME|SIM GAME|START LEAGUE|SEND REPORT|SEND TO ADMIN|SEND TO ME|RESTORE FROM CODE|HOW TO PLAY|LEAVE GAME|CALL A PLAY|NEW RANDOM TEAMS|CUSTOMIZE|INSTALL|IMPORT|EXPORT|JUKE|BULLET|PAUSE|MENU|RESUME|STATS|SETTINGS|EXHIBITION|(?<=FROM THE |from the )HOME(?= SCREEN| screen))(?![A-Za-z0-9'])","g");
/* v2.46: PLAYS and UPGRADES stay in capitals only where they NAME the button: after TAP, OPEN, PRESS, USE, IN, SEE, HIT, CLOSE or FROM, before BUTTON, SHEET, TAB, SCREEN or ROW, or when the whole text is the word. In a plain sentence ("design your plays", "the computer plays it") they are ordinary words. */
const SC_BTN=new RegExp("(?<=(?:^|[^A-Za-z0-9'])(?:TAP|OPEN|PRESS|USE|IN|SEE|HIT|CLOSE|FROM|GO TO) )(?:PLAYS|UPGRADES)(?![A-Za-z0-9'])|(?<![A-Za-z0-9'])(?:PLAYS|UPGRADES)(?= (?:BUTTON|SHEET|TAB|SCREEN|ROW)(?![A-Za-z0-9']))","g");
const SC_NOUN={IPHONE:'iPhone',IPAD:'iPad',SAFARI:'Safari',ANDROID:'Android',CHROME:'Chrome',GITHUB:'GitHub',SIFA:'SIFA',COLLEGE:'college'};
/* v2.11: month and day names keep their capitals in sentence case (a date such as MAR 17, 2030 comes out Mar 17, 2030). Full names always; short months only next to a day number (MAY is also a word); short weekdays only before a comma or a number or month */
const SC_DATE=new RegExp("(?<![A-Za-z0-9'])(?:JANUARY|FEBRUARY|MARCH|APRIL|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER|MONDAY|TUESDAY|WEDNESDAY|THURSDAY|FRIDAY|SATURDAY|SUNDAY|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)(?=\\.?\\s+\\d)|(?<=\\d\\s)(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)|(?:MON|TUES?|WED|THURS?|FRI|SAT|SUN)(?=[,.]?\\s+(?:\\d|(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)\\b)))(?![A-Za-z0-9'])","g");
const tn=s=>String(s).toLowerCase().replace(/(^|[\s\-'.(\/])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
function scNames(){const a=[],add=n=>{if(n&&typeof n==='string'&&n.length>2)a.push(n)};
 try{if(S){add(S.name);const L=S.lg;if(L){if(L.teams)for(const t of L.teams)add(t&&t.name);if(L.div)for(const d of L.div)add(d);if(L.conf)for(const c of L.conf){const n=c&&c.name||c;if(!/^(LEAGUE|CONFERENCE)$/i.test(String(n).trim()))add(n)}   /* v3.46: a one-conference league is named LEAGUE; it is not a proper noun in sentences */}}
  if(G&&G.opp)add(G.opp.name);if(typeof OL!=='undefined'&&OL.pv&&OL.pv.d&&OL.pv.d.teams)for(const k in OL.pv.d.teams)add(OL.pv.d.teams[k]&&OL.pv.d.teams[k].name);
  if(typeof HOME!=='undefined'&&HOME.drafts)for(const k in HOME.drafts){const L=HOME.drafts[k];if(L&&L.teams)for(const t of L.teams)add(t&&t.name);if(L&&L.div)for(const d of L.div)add(d)}
  for(const n of OPPN)add(n)}catch(e){}
 return[...new Set(a)].sort((x,y)=>y.length-x.length)}
function sc(h){h=String(h==null?'':h);const nm=scNames(),esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),re=nm.length?new RegExp("(?<![A-Za-z0-9'])("+nm.map(n=>esc(String(n).toUpperCase())).join('|')+")(?![A-Za-z0-9'])",'g'):null;
 let up=true;
 return h.replace(/(<[^>]*>)|([^<]+)/g,(m,tag,txt)=>{if(tag){if(/^<br\b/i.test(tag))up=true;return tag}
  const keep=[],hold=t=>{keep.push(t);return'\u0002'+(keep.length-1)+'\u0003'};
  let s=txt.replace(/&[a-z#0-9]+;/gi,hold).replace(/\[[A-Z0-9]\]/g,hold);
  if(re)s=s.replace(re,x=>hold(tn(x)));
  if(/^\s*(?:PLAYS|UPGRADES)\s*$/.test(txt))s=s.replace(/PLAYS|UPGRADES/,x=>hold(x));
  s=s.replace(SC_DATE,x=>hold(x[0]+x.slice(1).toLowerCase())).replace(SC_BTN,x=>hold(x)).replace(/(?<![A-Za-z0-9'])PIXEL PIGSKIN(?![A-Za-z0-9'])/g,()=>hold('Pixel Pigskin')).replace(SC_KEEP,x=>hold(x)).replace(/[A-Za-z][A-Za-z']*/g,w=>{if(/[a-z]/.test(w))return w;const n=SC_NOUN[w];return n!==undefined?hold(n):w.toLowerCase()});
  let out='',i=0;
  while(i<s.length){const ch=s[i];
   if(ch==='\u0002'){const j=s.indexOf('\u0003',i),t=keep[+s.slice(i+1,j)];let u=t;if(up&&/^[a-z]/.test(t))u=t[0].toUpperCase()+t.slice(1);if(/[A-Za-z]/.test(t))up=false;out+=u;i=j+1;continue}
   if(up&&/[a-z]/.test(ch)&&!/[0-9]/.test(out.slice(-1))){out+=ch.toUpperCase();up=false}
   else{out+=ch;if(/[A-Za-z0-9]/.test(ch))up=false;else if(/[.!?]/.test(ch)&&/\s|\u0002|$/.test(s[i+1]||' ')&&!(ch==='?'&&/\s/.test(s[i-1]||'')))up=true} /* v2.46: a number ends the start of a sentence (14 games, not 14 Games); a ? standing alone (tap ? for) does not end one */
   i++}
  return out})}
const OPPN=['HARBOR HAWKS','PRAIRIE FOXES','GRANITE GIANTS','MESA SCORPIONS','LAKESIDE LOONS','SUMMIT YETIS','BAYOU BARONS','REDWOOD RANGERS','NEON KNIGHTS','IRON OXEN','COASTAL COMETS','CANYON COBRAS','TIMBER BADGERS','DESERT DRAGONS'];
const FN=['J','M','T','D','K','R','A','C','L','B','Z','N'],LN=['RIVERA','OKAFOR','BROOKS','TANAKA','VOSS','DELGADO','HALE','NOVAK','PRUITT','SATO','MERCER','ODUYA','BISHOP','CASTILLO','DUNN'];
const RK=['rb','ol','def'],RL={qb:'QB ARM',wr:'RECEIVERS',rb:'RUNNING BK',ol:'O-LINE',def:'DEFENSE',k:'KICKER'};
/* v1.46: individual players. S.ro holds the QB (arm, acc), the three WRs and the TE (spd, cat) and the kicker (acc, rng); built from the old unit ratings the first time it is needed */
function ensureRo(){const r=S.r;if(!S.ro)S.ro={qb:{arm:r.qb,acc:r.qb},wr:[0,1,2].map(()=>({spd:r.wr,cat:r.wr})),te:{spd:r.wr,cat:r.wr},k:{acc:r.k,rng:r.k}};
 if(!S.names)S.names={};if(!S.names.te)S.names.te=nmMore();if(!S.names.k)S.names.k=nmMore();return S.ro}
const RO=()=>(G&&G.dfo)?G.dfo.ro:(S.ro||ensureRo()); /* v2.58: DEFENSE ONLY (TEST) plays the opponent's offense with a flat roster of its OFF number */
/* saves: every league or season is its own slot, with a small index for the home page (v1.40) */
const IDX='pixelPigskin.idx',SLOT='pixelPigskin.s.',OLDKEY='pixelPigskin.v1';
let S=null,G=null,ci=0,FLIP=false;
const newId=()=>'L'+Date.now().toString(36)+ri(0,46655).toString(36);
/* ---- v1.63 save hardening. Keys are unchanged: pixelPigskin.idx, pixelPigskin.s.<id> and the old pixelPigskin.v1 migration.
   New side keys per slot: <key>.bak (the previous good value) and <key>.next (staging, removed after use). ---- */
const SAVE_VERSION=2,SAVE_GAP=1000;
const MIGRATIONS=[d=>d,d=>d];                 /* MIGRATIONS[v] upgrades a version-v save to v+1; v0 -> v1 only adds `sv`, every field is kept; v2.23: v1 -> v2 (the Standard league type, S.std and S.stm) also only adds `sv`: no existing save changes */
function migrate(d){if(!d||typeof d!=='object')return d;let v=+d.sv||0;
 while(v<SAVE_VERSION){const f=MIGRATIONS[v];if(f)d=f(d)||d;v++;d.sv=v}
 try{styFix(d)}catch(e){}   /* v2.37: a team style record is checked on every read (a save, a backup code, a cloud copy) */
 return d}
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const lsDel=k=>{try{localStorage.removeItem(k)}catch(e){}};
const parseSave=t=>{try{const d=JSON.parse(t);return d&&typeof d==='object'&&!Array.isArray(d)?d:null}catch(e){return null}};
/* small non-blocking notice (shown inside #app so it follows the rotation, never takes clicks) */
let noteEl=null,noteT=0;
function notice(t){try{const host=document.getElementById('app')||document.body;
 if(!noteEl){noteEl=document.createElement('div');noteEl.id='saveNote';noteEl.setAttribute('role','status');
  noteEl.style.cssText='position:absolute;left:50%;bottom:.8em;transform:translateX(-50%);z-index:99;pointer-events:none;background:rgba(8,12,24,.92);color:#ffd400;border:.15em solid #2e4170;padding:.5em .9em;font-size:.7em;white-space:nowrap;opacity:0;transition:opacity .25s'}
 if(noteEl.parentNode!==host)host.appendChild(noteEl);
 noteEl.textContent=t;noteEl.style.opacity='1';clearTimeout(noteT);noteT=setTimeout(()=>{noteEl.style.opacity='0';noteT=setTimeout(()=>{noteEl.textContent=''},400)},2800)}catch(e){}}   /* v3.55: the faded note is emptied too (MY LEAGUES kept an invisible SAVED TO YOUR ACCOUNT) */
function noticeClear(){try{clearTimeout(noteT);if(noteEl){noteEl.style.opacity='0';noteEl.textContent=''}}catch(e){}}
/* the slot index; if it exists but is unreadable, rebuild it from the slots themselves instead of starting empty */
function rebuildIdx(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
  if(k&&k.indexOf(SLOT)===0&&!/\.(bak|next)$/.test(k)){const d=parseSave(lsGet(k));if(d){if(!d.id)d.id=k.slice(SLOT.length);out.push(slotInfo(d))}}}}catch(e){}
 out.sort((a,b)=>(b.upd||0)-(a.upd||0));wrIdx(out);return out}
const rdIdx=()=>{const t=lsGet(IDX);if(t==null)return[];try{const a=JSON.parse(t);if(Array.isArray(a))return a}catch(e){}return rebuildIdx()};
const wrIdx=a=>lsSet(IDX,JSON.stringify(a));
/* v2.75: WHOSE LEAGUES. A league is stamped (ow) with the Google account that was signed in when it was made or opened here ('' = nobody). Signed in, the screens list only that account's leagues, so a NEW account does not get the leagues that were already on the phone. Signed out, every league on the phone shows. Nothing is deleted or sent anywhere; the others come back when their account (or nobody) is signed in. rdIdx() is still everything: storage code and BACK UP use the full list only where it must. The very first account that ever signs in on a phone adopts the leagues already there (acAdopt). */
const acKey=em=>{em=String(em||'').toLowerCase();if(!em)return'';let h=2166136261;for(let i=0;i<em.length;i++){h^=em.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return'a'+h.toString(36)};   /* a short fingerprint, never the address itself: the e-mail stays only in the sign-in hint (v2.43 rule) */
const acOwner=()=>{try{return acKey(acEmail())}catch(e){return''}};
const rdVis=()=>{const w=acOwner(),a=rdIdx();return w?a.filter(e=>(typeof e.ow==='string'?e.ow:'')===w):a};
const slotInfo=s=>{const L=s.lg||(s.std?stdView(s):null);return{id:s.id,name:L?L.name:s.name,team:s.name,fmt:L?lgCfg(L).tag:'CLASSIC 8 GAMES',season:s.season,w:s.w,l:s.l,t:s.t,champs:s.champs||0,upd:Date.now(),ow:acOwner(),...(s.lnk&&s.lnk.code?{lk:s.lnk.code}:{}),...(s.lnk&&s.lnk.acct?{acct:1}:{}),...(s.std&&s.std.dp==='full'?{dp:'full'}:{})}}; /* v2.23: a Standard league (S.std) is read through its adapter */
/* write one slot safely: stage in .next and read it back, then rotate the old good value into .bak, then write the real key */
/* v2.76: SAVES stats for REPORT (this session only, never saved): count, total ms, longest ms, bytes of the last write, and how many save() calls found nothing changed. LASTGOOD[id] is the text last written and read back for that slot, so the next save does not have to parse the old value again. */
const SVS={n:0,ms:0,max:0,bytes:0,same:0},LASTGOOD={};
/* v2.77: only the OPEN league (S) keeps a .bak (a .bak is only given back when that league's own main copy reads fine; a damaged league keeps its .bak, which is then the only good copy). Every other league's .bak is removed the first time the open league saves, and a league that is not open never makes one; it makes its own the first time it changes while open. loadSlot still restores from a .bak when one exists. BAKID = the league whose .bak is allowed right now. */
let BAKID=null;
const isOpenSlot=o=>!!(S&&!S.sbx&&S.id===o.id);
function bakTrim(keep){if(BAKID===keep)return;BAKID=keep;let n=0;try{rdIdx().forEach(e=>{if(e.id!==keep){const k=SLOT+e.id+'.bak';if(lsGet(k)!==null){if(parseSave(lsGet(SLOT+e.id))){lsDel(k);n++}else SVS.kept=(SVS.kept|0)+1}}})}catch(e){}SVS.trimmed=(SVS.trimmed|0)+n}
function writeSlot(o){
 const open=isOpenSlot(o);if(open)bakTrim(o.id);else if(lsGet(SLOT+o.id+'.bak')!==null)lsDel(SLOT+o.id+'.bak');   /* a league that is not open: its older .bak would be stale once the main key changes */
 const key=SLOT+o.id,nx=key+'.next';let json;const t0=performance.now();
 o.sv=Math.max(+o.sv||0,SAVE_VERSION);
 try{if(Array.isArray(o.plays)&&o.plays!==PBK.list)try{pbMerge(o.plays)}catch(e){}   /* a save that still carries its own plays gives them to the one book before they are left out */
  const q=Object.assign({},o);delete q.plays;delete q.libv;delete q.fav;json=JSON.stringify(q)}catch(e){return false}   /* v2.79: a league save holds no copy of the playbook (the one book is its own key, pbk.js); the book is attached again when the league is loaded */
 const cur=lsGet(key);
 /* v2.76: nothing changed since the last save (a menu tap calls save() too): no write at all. The disk copy must match exactly, so a slot changed by an import or a restore is never skipped */
 if(cur!==null&&cur===json){const ix0=rdIdx(),k0=ix0.findIndex(e=>e.id===o.id);if(k0>=0){SVS.same++;LASTGOOD[o.id]=json;ix0[k0]=Object.assign(slotInfo(o),ix0[k0].exp?{exp:ix0[k0].exp}:{},typeof ix0[k0].ow==='string'?{ow:ix0[k0].ow}:{});return wrIdx(ix0)}}   /* the small index entry still gets its new time: CONTINUE follows the league used last */
 if(!lsSet(nx,json)){lsDel(nx);
  /* v2.76: no room for a staged copy next to the old one (a phone with a nearly full store). Free this slot's own older .bak and replace the real key in one step: setItem keeps the old value if it throws, so the good value is never lost; the .bak comes back after it if there is room */
  lsDel(key+'.bak');if(!lsSet(key,json)){if(cur&&open)lsSet(key+'.bak',cur);return false}
  LASTGOOD[o.id]=json;if(open&&cur&&parseSave(cur))lsSet(key+'.bak',cur);SVS.lowRoom=(SVS.lowRoom|0)+1;
  const ixq=rdIdx(),kq=ixq.findIndex(e=>e.id===o.id);if(kq<0)ixq.unshift(slotInfo(o));else ixq[kq]=Object.assign(slotInfo(o),ixq[kq].exp?{exp:ixq[kq].exp}:{},typeof ixq[kq].ow==='string'?{ow:ixq[kq].ow}:{});return wrIdx(ixq)}
 const back=lsGet(nx);
 lsDel(nx);                                              /* staged copy is no longer needed, frees quota before the next writes */
 if(back!==json)return false;                            /* v2.76: read back identical = it is the text just made from this object, so it parses and has this id: the old parse of the copy is not needed */
 if(open&&cur&&(cur===LASTGOOD[o.id]||parseSave(cur)))lsSet(key+'.bak',cur);   /* only a good value becomes the backup; a failed backup write is not fatal */
 if(!lsSet(key,json))return false;
 LASTGOOD[o.id]=json;
 const ix=rdIdx(),k=ix.findIndex(e=>e.id===o.id);
 if(k<0)ix.unshift(slotInfo(o));else ix[k]=Object.assign(slotInfo(o),ix[k].exp?{exp:ix[k].exp}:{},typeof ix[k].ow==='string'?{ow:ix[k].ow}:{});   /* keeps the last-export time */
 const r=wrIdx(ix);const d=performance.now()-t0;SVS.n++;SVS.ms+=d;if(d>SVS.max)SVS.max=d;SVS.bytes=json.length;return r}
/* save() is debounced per slot: the first call writes now, further calls inside SAVE_GAP are merged into one trailing write */
const PEND={},LASTW={};let saveTimer=0;
function flushSlot(id){const o=PEND[id];if(!o)return true;delete PEND[id];LASTW[id]=Date.now();
 const ok=writeSlot(o);if(!ok)notice("COULDN'T SAVE");else try{cgDirty(o.id)}catch(e){}return ok}   /* v3.60: a league with a cloud copy uploads by itself */
function saveTick(){saveTimer=0;const now=Date.now();let next=0;
 for(const id of Object.keys(PEND)){const w=(LASTW[id]||0)+SAVE_GAP-now;if(w<=0)flushSlot(id);else next=next?Math.min(next,w):w}
 if(next)saveTimer=setTimeout(saveTick,next)}
function save(){try{pbFlush()}catch(e){}   /* v2.53: the one playbook is written whenever a save is asked for, even in a sandbox (the HOME playbook) */
 if(!S||S.sbx)return;if(!S.id)S.id=newId();const id=S.id;PEND[id]=S;
 const w=(LASTW[id]||0)+SAVE_GAP-Date.now();
 if(w<=0)flushSlot(id);else if(!saveTimer)saveTimer=setTimeout(saveTick,w)}
/* write everything pending right now (page hiding: no time to wait) and the active game too */
function saveNow(){if(S&&!S.sbx){if(!S.id)S.id=newId();PEND[S.id]=S}clearTimeout(saveTimer);saveTimer=0;Object.keys(PEND).forEach(flushSlot)}
function loadSlot(id){
 if(PEND[id])flushSlot(id);                              /* a read must see the latest edit even if its write was merged */
 const key=SLOT+id;let raw=lsGet(key),d=parseSave(raw),restored=false;
 if(!d){const b=lsGet(key+'.bak'),bd=parseSave(b);if(bd){d=bd;raw=b;restored=true}}
 if(!d)return null;
 try{d=migrate(d);stdAttach(d);pbAttach(d)}catch(e){return null}   /* v2.23: a Standard league gets its read-only S.lg adapter (never saved) and its derived S.r, S.ro, S.names */
 if(restored){lsSet(key,raw);notice('RESTORED FROM BACKUP')}
 return d}
function delSlot(id){delete PEND[id];delete LASTGOOD[id];[SLOT+id,SLOT+id+'.bak',SLOT+id+'.next',GSK+id].forEach(lsDel);wrIdx(rdIdx().filter(e=>e.id!==id));try{cgDrop(id)}catch(e){}try{sqDrop(id)}catch(e){}try{bxDrop(id)}catch(e){}} /* v1.96: the league's entry in pixelPigskin.cloud goes too (the cloud copy itself is not touched) */
/* ---------- v2.79: UPDATE SAVES (SETTINGS > DEVICE). Brings every save on this phone to the newest form: the save version, no copy of the playbook (the book is its own key), no stray extra copies (.bak of a league that is not open, .next, mid-game snapshots of a league that is gone). The same league, teams, records and settings: only fields are taken out, nothing is changed or added, and each rewritten save is read back before the old text is let go. ---------- */
const SVU={busy:false,msg:'',cache:null,ct:0};
function saveAudit(force){const now=Date.now();if(!force&&SVU.cache&&now-SVU.ct<20000)return SVU.cache;
 const ix=rdIdx(),r={n:ix.length,old:0,bad:0,chars:0,extra:0,orphan:0},open=S&&!S.sbx?S.id:null;
 for(const e of ix){const raw=lsGet(SLOT+e.id);if(raw==null)continue;let d=null;try{d=JSON.parse(raw)}catch(x){}
  if(!d||typeof d!=='object'||Array.isArray(d)){r.bad++;continue}
  const pl=('plays' in d)||('libv' in d);if(pl||(+d.sv||0)<SAVE_VERSION){r.old++;if(pl)r.chars+=JSON.stringify(d.plays||'').length}
  for(const x of ['.bak','.next']){if(e.id!==open||x==='.next'){const v=lsGet(SLOT+e.id+x);if(v!==null){r.extra++;r.chars+=v.length}}}}
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(GSK)===0&&!ix.some(e=>GSK+e.id===k))r.orphan++}}catch(x){}
 SVU.cache=r;SVU.ct=now;return r}
async function saveUpdate(){if(SVU.busy)return null;SVU.busy=true;const res={done:0,bad:0,freed:0,extra:0,orphan:0};
 try{const open=S&&!S.sbx?S.id:null;try{pbList()}catch(x){}
  const ix=rdIdx();let i=0;
  for(const e of ix){i++;SVU.msg='UPDATING '+i+' OF '+ix.length;try{openSetIf()}catch(x){}await new Promise(r=>setTimeout(r,30));
   const key=SLOT+e.id,raw=lsGet(key);if(raw==null)continue;
   if(e.id===open){try{saveNow()}catch(x){}const a=lsGet(key);if(a!=null&&a.length<raw.length)res.freed+=raw.length-a.length;res.done++;lsDel(key+'.next');continue}
   let d=null;try{d=JSON.parse(raw)}catch(x){}
   if(!d||typeof d!=='object'||Array.isArray(d)){res.bad++;continue}
   if(Array.isArray(d.plays))try{pbMerge(d.plays)}catch(x){}   /* a play only this save had joins the book first */
   if('plays' in d||'libv' in d||(+d.sv||0)<SAVE_VERSION){
    delete d.plays;delete d.libv;d.sv=Math.max(+d.sv||0,SAVE_VERSION);
    const j=JSON.stringify(d);
    if(lsSet(key,j)){if(lsGet(key)===j){res.freed+=Math.max(0,raw.length-j.length);res.done++}else{lsSet(key,raw);res.bad++}}else res.bad++}
   for(const x of ['.bak','.next']){const v=lsGet(key+x);if(v!==null){res.freed+=v.length;res.extra++;lsDel(key+x)}}}
  if(open){const v=lsGet(SLOT+open+'.next');if(v!==null){res.freed+=v.length;lsDel(SLOT+open+'.next')}}
  try{const have=new Set(rdIdx().map(e=>GSK+e.id)),del=[];for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(n&&n.indexOf(GSK)===0&&!have.has(n))del.push(n)}del.forEach(n=>{res.freed+=(lsGet(n)||'').length;res.orphan++;lsDel(n)})}catch(x){}
  SVU.last='UPDATED '+res.done+' SAVE'+(res.done===1?'':'S')+(res.bad?', '+res.bad+' LEFT AS THEY WERE':'')+', ABOUT '+Math.round(res.freed/1000)+' KB FREED';
 }catch(e){SVU.last='STOPPED: '+String(e&&e.message||e).slice(0,40)}
 SVU.busy=false;SVU.msg='';SVU.cache=null;SVU.res=res;try{openSetIf()}catch(x){}return res}
/* v3.61: bringing saves up to date is the game's job: it runs quietly once after each new version (never during a game); the result is one line in SEND REPORT (SAVES UPDATED). No card, no button. */
const SVV_KEY='pixelPigskin.svv',SVL_KEY='pixelPigskin.svlog';
async function svuAuto(){try{if(window.__SVUOFF||lsGet(SVV_KEY)===String(APP_VERSION))return;
 if(typeof G!=='undefined'&&G&&G.mode&&G.mode!=='over'){setTimeout(svuAuto,30000);return}
 const a=saveAudit(true);let r={done:0,bad:a.bad||0};if(a.old||a.extra||a.orphan){const x=await saveUpdate();if(x)r=x}
 lsSet(SVL_KEY,JSON.stringify({v:String(APP_VERSION),t:Date.now(),done:r.done|0,bad:(r.bad|0)}));lsSet(SVV_KEY,String(APP_VERSION))}catch(e){}}
setTimeout(()=>{try{svuAuto()}catch(e){}},4000);
let PERSISTED=null;
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(r=>{PERSISTED=r;console.log('[pixelPigskin] storage.persist() ->',r)},e=>console.log('[pixelPigskin] storage.persist() failed',e))}catch(e){}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveNow()});
addEventListener('pagehide',saveNow);
function saveInfo(){const ix=rdIdx(),b={},enc=typeof TextEncoder!=='undefined'?new TextEncoder():null;
 ix.forEach(e=>{const v=lsGet(SLOT+e.id);b[e.id]=v?(enc?enc.encode(v).length:v.length):0});
 /* v2.75: the space this game uses on the phone, in characters (that is what the browser counts): the saves, their cached copies (.bak, .next), and everything else */
 let tot=0,bak=0,nb=0,oth=0,keys=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=localStorage.getItem(k)||'',n=k.length+v.length;tot+=n;keys++;if(/\.(bak|next)$/.test(k)){bak+=n;nb++}else if(k.indexOf(SLOT)!==0)oth+=n}}catch(e){}
 return{version:SAVE_VERSION,slotCount:ix.length,bytesPerSlot:b,persisted:PERSISTED,copies:nb,copyChars:bak,otherChars:oth,totalChars:tot,keys:keys}}
queueMicrotask(()=>{try{if(window.__pp)window.__pp.saveInfo=saveInfo}catch(e){}});   /* window.__pp is assigned later in the same script, so attach after it runs */
function migrateOld(){try{const o=localStorage.getItem(OLDKEY);if(o&&!localStorage.getItem('pixelPigskin.migrated')){const s=JSON.parse(o);s.id=newId();localStorage.setItem(SLOT+s.id,JSON.stringify(s));const ix=rdIdx();ix.push(slotInfo(s));wrIdx(ix);localStorage.setItem('pixelPigskin.migrated','1')}}catch(e){}}
const nm=()=>pick(FN)+'. '+pick(LN);
/* v1.97: a NEW roster never gets two players with one name (about 11% of rosters did, and the per-game stats then merged them). nmUniq draws again while the name is taken; when there is no clash it draws exactly what nm() always drew. Players that already exist are never renamed. */
function nmUniq(taken){let n=nm(),i=0;while(taken.indexOf(n)>=0&&i++<500)n=nm();return n}
function nmRoster(){const t=[],a=()=>{const n=nmUniq(t);t.push(n);return n};return{qb:a(),rb:a(),wr:[a(),a(),a()]}}
function nmMore(){const n=S.names||{};return nmUniq([n.qb,n.rb,...(n.wr||[]),n.te,n.k])} /* the TE and the K are named the first time they are needed */
/* v2.49 SOUND and BUZZ (device keys pixelPigskin.sound and pixelPigskin.buzz, default ON; never in a save): `muted` is the SOUND row (the M key flips it and the row follows). buzz() vibrates only where the phone can, only on the phone that is playing (not the one watching a live play online). The crowd roar is generated noise, no audio files, and draws no game random number. */
let AC=null,muted=(()=>{try{return localStorage.getItem('pixelPigskin.sound')==='0'}catch(e){return false}})(),BZON=(()=>{try{return localStorage.getItem('pixelPigskin.buzz')!=='0'}catch(e){return true}})();
function sndSet(on){muted=!on;try{localStorage.setItem('pixelPigskin.sound',on?'1':'0')}catch(e){}}
function bzSet(on){BZON=!!on;try{localStorage.setItem('pixelPigskin.buzz',on?'1':'0')}catch(e){}}
const bzCan=()=>{try{return typeof navigator.vibrate==='function'}catch(e){return false}};
function buzz(p){try{if(!BZON||!bzCan()||(typeof G!=='undefined'&&G&&G.lv))return;navigator.vibrate(p)}catch(e){}}
let ROARB=null;
function roar(){if(muted)return;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C()}
 const sr=AC.sampleRate,n=Math.floor(sr*1.1);if(!ROARB){ROARB=AC.createBuffer(1,n,sr);const d=ROARB.getChannelData(0);let x=12345;for(let i=0;i<n;i++){x=(x*1103515245+12345)&0x7fffffff;d[i]=x/0x3fffffff-1}}
 const src=AC.createBufferSource();src.buffer=ROARB;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.6;const g=AC.createGain(),t=AC.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.06,t+.45);g.gain.linearRampToValueAtTime(.0001,t+1.1);src.connect(f);f.connect(g);g.connect(AC.destination);src.start(t);src.stop(t+1.12)}catch(e){}}
function sfx(n){try{if(OL.on)lkSfx(n)}catch(e){}if(muted)return;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C()}
 const T={snap:[[200,.05]],throw:[[420,.08]],catch:[[660,.06],[880,.08]],tackle:[[110,.12,'sawtooth']],td:[[523,.1],[659,.1],[784,.25]],bad:[[160,.25,'square']],juke:[[740,.05]]}[n]||[];
 let t=AC.currentTime;for(const[f,d,ty]of T){const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'square';o.frequency.value=f;g.gain.value=.04;o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);t+=d}}catch(e){}}

/* ---------- franchise / season ---------- */
function mkOpp(name,lvl){const f=()=>clamp(Math.round((lvl+rnd(-1,1.3))*10)/10,2,9.8);let c;do{c=ri(0,7)}while(c===S.ci);return{name,off:f(),def:f(),ci:c}}
function genSched(season){const n=shuffle(OPPN.slice()),b=3+(season-1)*.5;return Array.from({length:8},(_,i)=>mkOpp(n[i],b+i*.2))}
function genPO(){const n=shuffle(OPPN.slice()),b=3+(S.season-1)*.5+2.2;return[mkOpp(n[0],b),mkOpp(n[1],b+.8)]}
/* v3.55: CASUAL's first league plays 60 s quarters (QUARTER stays a setting in every style) */
function qkFirstQ(){try{return styCur()==='casual'&&!rdVis().length?60:90}catch(e){return 90}}
function newFranchise(name,c){S={name:name||'PIXEL PIGSKINS',ci:c,season:1,week:0,w:0,l:0,t:0,credits:3,r:{qb:4,wr:4,rb:4,ol:4,def:4,k:4},names:nmRoster(),phase:'reg',round:0,over:null,champs:0,qLen:qkFirstQ(),last:'',stx:{drv:1}};S.sched=genSched(1);save()}
const myC=()=>S.lg?S.lg.teams[S.lg.me].col:(S.col||COLORS[S.ci]);
const siteTxt=h=>h===true?'HOME':h===false?'AWAY':'NEUTRAL SITE';
const homeOf=o=>S.lg?o.home:S.phase==='reg'?S.week%2===0:S.round===0?true:null; /* classic: home on even weeks, the semifinal at home, the final neutral */
const nextOpp=()=>S.lg?lgNextOpp():S.phase==='reg'?S.sched[S.week]:S.po[S.round];
const nextLabel=()=>S.lg?lgLabel():S.phase==='reg'?'WEEK '+(S.week+1)+' OF 8':(S.round?'CHAMPIONSHIP':'SEMIFINAL');
const upOld=r=>Math.ceil(r*.7);   /* the old price ladder: Simple leagues, the cost table the opponent's difficulty shift reads (stdCost, upSpent), and a Standard/Full league saved before v2.94 until its next offseason */
const upNew=()=>{const L=typeof S!=='undefined'&&S&&S.std;return L&&L.rules&&L.rules.up?L.rules:null};   /* v2.94: the league's rules when they have `up` (slower upgrades, higher ceilings) */
const upCost=(r,unit)=>{const R=upNew();return R?STD.upPrice(R,r,unit):upOld(r)};   /* one +1.0 step; unit = O-LINE or DEFENSE (a whole unit: x unitMul) */
const upUnit=k=>k==='ol'||k==='def';
const pips=(v,n)=>'<span class="pips">'+Array.from({length:n||10},(_,i)=>'<s class="'+(i<Math.round(v)?'f':'')+'"></s>').join('')+'</span>';
/* v2.00 UI step 1: show() is the one place that knows which screen is up. A screen in UIM is a MENU screen: #app fills the window inside the safe areas, menus work upright and there is no turn-sideways prompt.
   Anything else (show(null) = live play, kicking, banners; 'pd' = the play designer) is a CANVAS screen: the 16:9 game box, as before. fit() (p4.js) reads UI.scr. Dynamic panels (hp, gl, cg, rp, bk, xp, gsq) do not change it: opened from a menu they are in a menu, opened in a game they are in the game. */
const UIM=new Set(['menu','look','help','xex','hub','post','season','stand','book','half','exh','pcs','dcs','coach','ros','gset','ol','ofs']);   /* v3.80: the Full offseason (ofs) is a menu screen: upright on a phone, no field behind it */
/* v2.01 UI step 2: SHD = the DESTINATION screens, the ones that live inside #shell and get the nav and header (sh.js). Flow screens (post season half lock), pcs, dcs, ol, pd and every overlay never do. UI.sh = the shell is up; UI.bare = it is up without nav and header (standings opened from SEASON END, UI.stS, which keeps its own BACK). */
const SHD=new Set(['menu','look','help','xex','hub','stand','book','exh','coach','ros','gset']);
const SHM={look:'menu',help:'menu',xex:'menu'}; /* v2.05: LOOK and HELP opened from TEAM and MORE are the home screen's #menu element, drawn inside the shell with their own screen ids (so the nav lights TEAM or MORE) */
const UI={scr:'menu',ready:false,sh:true,bare:false,stS:false,hm:true}; /* v2.53: hm = the screen was opened from HOME (a plain header, no league menu); a league screen sets it false */
function show(id){try{if(id)usgScr(id)}catch(e){}const el=SHM[id]||id;const was=UI.scr;['menu','hub','post','season','stand','book','half','exh','pd','pcs','dcs','coach','ros','gset','ol','ofs'].forEach(s=>$(s).classList.toggle('on',s===el));UI.scr=id||'';if(id==='hub'||id==='stand'||id==='coach'||id==='ros'){UI.hm=false;try{HS.home=false}catch(e){}}else if(id==='menu')UI.hm=true;try{ttlHide()}catch(e){}if(el!=='menu')czShClose(true);lnShown(el);if(id!=='stand')UI.stS=false;UI.sh=SHD.has(id);UI.bare=UI.sh&&UI.stS;shDraw();if(UI.ready)fit();try{nvBar();nvUpdNote()}catch(e){}try{if(OL.on)olBarSync()}catch(e){}
 try{if(id&&id!==was){const e=$(el);if(e)e.scrollTop=0;const sc2=document.scrollingElement;if(sc2)sc2.scrollTop=0}}catch(e){}}   /* v3.97: every screen opens at the top when it is switched to (bulletin #31) */

function renderHub(){
 try{pdaRetry()}catch(e){}   /* v3.48: queued play data goes when the hub opens online */
 if(typeof xoOn==='function'&&xoOn())return xoDraw();   /* v2.60: a Full league in its offseason (or on the depth chart screen) */
 if(S.over&&!S.lnk)return showSeasonEnd();   /* v3.03: a league whose season is over for my team (eliminated, missed the playoffs, champion) opens on SEASON END, not on the hub (the hub looks for a next opponent and there is none: the league card did nothing) */
 if(S.lg)return lgHub();
 $('hub').innerHTML=hbHub();show('hub');hbPosPaint();bkNag()}
/* ---------- exhibition game (v1.52): one game against any opponent, nothing counts ---------- */
let EXH=null;const EXS={team:null,name:null,lvl:5,site:true};
function openExh(){
 const x=EXS,L=S.lg;
 if(L){if(x.team==null||x.team===L.me||!L.teams[x.team])x.team=pick(L.teams.filter(t=>t.id!==L.me)).id}
 else if(!x.name)x.name=pick(OPPN);
 const pick1=L?`<select id="exT" style="min-width:24em">${L.teams.filter(t=>t.id!==L.me).map(t=>`<option value="${t.id}" ${t.id===x.team?'selected':''}>${hmEsc(t.name)} (OFF ${t.off.toFixed(1)} DEF ${t.def.toFixed(1)})</option>`).join('')}</select>`
  :`<select id="exN" style="min-width:14em">${OPPN.map(n=>`<option ${n===x.name?'selected':''}>${n}</option>`).join('')}</select><span class="sm">${sc(`STRENGTH:`)}</span><button class="btn xs alt" data-ex="lv-1">-</button><span class="sm">${x.lvl}</span><button class="btn xs alt" data-ex="lv1">+</button>`;
 $('exh').innerHTML=`<h1 class="mh">EXHIBITION</h1><div class="sm">${sc(`ONE GAME, NO EFFECT ON YOUR RECORD, CREDITS OR SCHEDULE`)}</div>
 <div class="card" style="flex:none;width:100%;max-width:40em"><h3>OPPONENT</h3><div class="row">${pick1}<button class="btn xs alt" data-ex="rnd">RANDOM</button></div><div class="row" style="margin-top:.9em">${persBtn('ex','data-ex="pers"')}</div>${scoutHtml(persRec(PERS.ex))}</div>
 <div class="card" style="flex:none;width:100%;max-width:40em"><h3>GAME SETTINGS</h3><div class="row"><span class="sm">${sc(`SITE:`)}</span>${[[true,'HOME'],[false,'AWAY'],[null,'NEUTRAL']].map(([v,t])=>`<button class="btn xs ${EXS.site===v?'sel':'alt'}" data-ex="s${v}">${t}</button>`).join('')}</div>
 <div class="sm" style="margin-top:.5em">${sc(`LEAGUE SETTINGS: LEVEL ${DIFF()} - ${S.flip!==false?'LEFT':'RIGHT'} - ${S.qLen}S. CHANGE THEM IN SETTINGS.`)}</div></div>
 ${gsRow()}<div class="row"><button class="btn" data-ex="go">KICK OFF</button></div>`; /* v2.01: no BACK, the nav is the way out */
 show('exh')}
function exhMake(){const x=EXS,L=S.lg;
 if(L){const t=L.teams[x.team];return{name:t.name,off:t.off,def:t.def,col:t.col,uni:lgUni(t),id:t.id}}
 return mkOpp(x.name,x.lvl)}
$('exh').onchange=e=>{const el=e.target;if(el.id==='exT')EXS.team=+el.value;else if(el.id==='exN')EXS.name=el.value};
$('exh').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.ex;if(!v)return;
 if(v==='pers'){persOpen('ex',openExh);return}
 else if(v==='go')gsAsk(()=>{EXH={o:exhMake(),home:EXS.site,psty:persEx()};startGame()})
 else{if(v==='rnd'){EXS.team=null;EXS.name=S.lg?null:pick(OPPN)}
  else if(v[0]==='l'&&v[1]==='v')EXS.lvl=clamp(EXS.lvl+ +v.slice(2),1,10);
  else if(v[0]==='s'&&v.length>1)EXS.site=v==='strue'?true:v==='sfalse'?false:null;
  openExh()}};
/* ---------- roster (v1.46): upgrade individual players ---------- */
const ROS_DEF=()=>{const n=S.names;return[
 {h:'QUARTERBACK',who:n.qb,st:[['qb.arm','ARM STRENGTH',v=>'THROWS UP TO '+stdR1(28+3*v)+' YDS FARTHER'],['qb.acc','ACCURACY',v=>'CATCH RING '+(1.02+.12*v).toFixed(1)+' YD RADIUS']]},
 {h:'WR 1 (TOP)',who:n.wr[0],st:[['wr.0.spd','SPEED',v=>'RUNS '+(7.6+.34*v).toFixed(1)+' YD/S'],['wr.0.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'WR 2 (BOTTOM)',who:n.wr[1],st:[['wr.1.spd','SPEED',v=>'RUNS '+(7.6+.34*v).toFixed(1)+' YD/S'],['wr.1.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'WR 3 (SLOT)',who:n.wr[2],st:[['wr.2.spd','SPEED',v=>'RUNS '+(7.6+.34*v).toFixed(1)+' YD/S'],['wr.2.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'TIGHT END',who:n.te,st:[['te.spd','SPEED',v=>'RUNS '+((7.6+.34*v)*.93).toFixed(1)+' YD/S'],['te.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'KICKER',who:n.k,st:[['k.acc','ACCURACY',v=>'SMALLER MISS SPREAD'],['k.rng','RANGE',v=>'KICKS UP TO '+(40+3.5*v).toFixed(0)+' YDS']]}]};
const roGet=(o,p)=>p.split('.').reduce((a,k)=>a[k],o);
$('hub').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pers==='cl'){persOpen('cl',renderHub);return}
 if(b.dataset.act==='play')gsAsk(()=>S.lnk?lnPlayGo():S.lg?foPlay():startGame());   /* v2.33: a linked league plays through lk.js */
 else if(b.dataset.act==='sim')gsAsk(()=>S.lnk?lnSimGo():lgSimMine());
 else if(b.dataset.ln)lnHubClick(b.dataset.ln);
 else if(b.dataset.go==='up'){openCoach();shFocus('#sub')} /* v2.05: the TO DO rows use the same openers as the nav (a screen with sub-tabs puts the focus on them) */
 else if(b.dataset.go==='ros'){openRoster();shFocus('#sub')}
 else if(b.dataset.go==='book')shGo('book')
 else if(b.dataset.go==='stand'){lgOpenStand();shFocus('#sub')}};

function afterGameRecord(win,tie,cr){
 if(S.lg)return lgAfterGame(win,tie,cr,G.me,G.op);
 if(S.phase==='reg'){S.week++;win?S.w++:tie?S.t++:S.l++;
  if(S.week>=8){if(S.w>=5){S.phase='playoff';S.round=0;S.po=genPO()}else S.over='missed'}}
 else if(win){S.round++;if(S.round>=2){S.over='champ';S.champs++;cr+=CR_EARN.title}}
 else S.over='elim';
 S.credits+=cr;return cr}
function newSeason(){if(S.lg)return lgNewSeason();bxFold(S);S.season++;S.week=0;S.w=S.l=S.t=0;S.phase='reg';S.round=0;S.over=null;S.sched=genSched(S.season);S.credits+=CR_EARN.season;S.last='';save();renderHub()}
function showSeasonEnd(){
 if(S.lg)return lgSeasonEnd();
 const m={champ:['CHAMPIONS!','YOU WON THE TITLE! SEASON '+S.season+' GOES IN THE BOOKS.'],elim:['ELIMINATED','YOUR PLAYOFF RUN ENDS HERE. UPGRADE AND GO AGAIN.'],missed:['MISSED PLAYOFFS','YOU NEEDED 5 WINS TO MAKE THE PLAYOFFS. SPEND YOUR CREDITS WISELY.']}[S.over];
 $('season').innerHTML=`<h1 style="font-size:1.8em">${m[0]}</h1><p>${sc(`${m[1]}`)}</p><p>${sc(`RECORD ${S.w}-${S.l}${S.t?'-'+S.t:''} - TITLES ${S.champs} - CREDITS ${S.credits}`)}</p><button class="btn" id="bNext">NEXT SEASON</button>`;
 $('bNext').onclick=newSeason;rcpSeason();show('season')}   /* v3.89: SEASON RECAP (ai.js) */
