/* PIXEL PIGSKIN ENGINE 7.03 (engine.js, written by build.sh / engb.js; refactor stage 5). The game engine with no page.
   Files: p1.js text.js st.js sl.js tn.js cn.js pbk.js bh-head.js brain.js bh-tail.js lg-engine.js lg-drive.js hp.js dc.js gs.js op.js iq.js p2.js p3.js sprites.js ps.js pd.js pc.js ro.js ors.js df.js rob.js tl.js ds.js dm.js mo.js kn.js qs.js dfo.js eng.js pe.js penew.js rpf.js. PPENGINE: newGame, step, INP, G, S, on, bot, selfTest. */
(function(root){'use strict';
/* ----- headless stubs: the page the play code reaches for, as harmless no-ops (every element is a no-op object that absorbs any call) ----- */
const STUB=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==="length"?0:k==="then"?undefined:STUB,apply:()=>undefined,construct:()=>({}),set:()=>true});   /* a screen name the play code calls: calls do nothing and return nothing */
const setTimeout=()=>0,clearTimeout=()=>{},setInterval=()=>0,clearInterval=()=>{};   /* no timers: the engine runs only when step() is called (the page's timers are for its screens) */
const NOOP=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==='length'?0:k==='then'?undefined:NOOP,apply:()=>NOOP,construct:()=>NOOP,set:()=>true});
const MEM={};const localStorage={getItem:k=>k in MEM?MEM[k]:null,setItem:(k,v)=>{MEM[k]=String(v)},removeItem:k=>{delete MEM[k]},key:i=>Object.keys(MEM)[i]||null,get length(){return Object.keys(MEM).length},clear:()=>{for(const k in MEM)delete MEM[k]}};
const document={getElementById:()=>NOOP,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>NOOP,addEventListener:()=>{},removeEventListener:()=>{},body:NOOP,documentElement:NOOP,head:NOOP,hidden:false,visibilityState:'visible',fonts:NOOP};
const window={__ENGINE:1,__PBPOFF:true,__PARKOFF:true,__SQOFF:true,addEventListener:()=>{},removeEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener:()=>{}}),localStorage,document,navigator:{onLine:false,userAgent:'engine'},location:{href:'',search:'',hash:'',hostname:'engine'},innerWidth:844,innerHeight:390,devicePixelRatio:1,requestAnimationFrame:()=>0,performance:{now:()=>Date.now()}};
const navigator=window.navigator,location=window.location,performance=window.performance,requestAnimationFrame=()=>0,addEventListener=()=>{},innerWidth=844,innerHeight=390,matchMedia=window.matchMedia;
const queueMicrotask=f=>{try{Promise.resolve().then(f)}catch(e){}},getComputedStyle=()=>NOOP,screen={width:844,height:390},CSS={supports:()=>false},Image=function(){return NOOP},HTMLCanvasElement=function(){},OffscreenCanvas=undefined,crypto={getRandomValues:a=>{for(let i=0;i<a.length;i++)a[i]=(Math.random()*256)|0;return a},randomUUID:()=>'e'+Math.random().toString(36).slice(2)};
/* the screen's own state and calls the play code checks or makes (online, park view, recorder, highlights, play data, tutorial, sound, banners' drawing): off, or no-ops */
const OL={on:false,quiet:true,room:null},LV={on:false},PS={on:false},HL={rp:null},TURN={on:false},GPZ={on:false},GPL={on:false},XP={on:false};
/* names from the screen files (hm, lk, lg, ...) the play code reaches: STUB */
const czShClose=()=>{},lnShown=()=>{},shDraw=()=>{},ezDrop=()=>0,camTarget=()=>0,parkRun=then=>then();   /* menus' closers; no tutorial easing; no camera; the park view's shot just goes on */
let xpClose=STUB;
let gpClose=STUB;
let GMD=false;   /* the game screen flag: assigned by the play code */
let REC_CP=null;
let hitGo=STUB;
let rcpNote=STUB;
let qLbl=STUB;
let pbpWant=STUB;
let kicksAuto=STUB;
let rcpScore=STUB;
const hmEsc=s=>String(s);   /* text escaping for screens (hm.js): plain here */
let recPost=STUB;
let pdaPost=STUB;
const quiet=()=>{};   /* v5.90 (#528): the counted catches (crumb.js): nothing to count without the page */
const DCN={ask:()=>false,paint:()=>{},first:()=>null,picked:()=>{}};   /* v5.92 (#578): the CALL YOUR DEFENSE screen (dcn.js) */
/* #983 (Coach IQ Loop, Dec 31): the team styles live in lg.js (the leagues): no style without the page. They, and lg-engine.js, were missing, drvCtx threw, and every drive of the computer was the OLD simOpp */
const styOpp=()=>null,styMine=()=>null;
/* ===== p1.js ===== */
const IS_BETA=(typeof window!=='undefined'&&window.IS_BETA===true),LSB=(typeof window!=='undefined'&&window.LSB)||{pfx:'pixelPigskin.',stableKeys:()=>[],betaKeys:()=>[],copy:()=>0};   /* v3.75: set by the first script in head.html; a page without it (test harnesses) is stable */
const APP_VERSION="7.03"; /* v7.03: #992 and #993 LEAGUE LOOP bundles 5 and 6. v7.02: #984 PIXEL's new brain (iq.js), #982 and #990 the coach. v7.01: #926 parts 36, 37, #930 the top sideline. v7.00: #985 SCREENS LOOP bundle 9. v6.99: #926 part 33 (p4.js, p4-loop.js). v6.98: #926 part 31 (pad.js), #930 uniforms of a copy (ps.js). v6.97: #930 PIXEL LOOP bundle 1 (pxl.js). v6.96: #987 LEAGUE LOOP bundle 4. v6.95: #926 part 30 (SETTINGS by controller). v6.94: #926 parts 27 and 28 (BALL ON in TUNE), #983 the real coach in engine.js. v6.93: #926 part 26 and Space after a click on CHECK. v6.92: #920 SCREENS LOOP bundle 8, #978 the X plays once more. v6.91: #920 SCREENS LOOP bundle 7, #926 part 23, #978 the X plays. v6.90: #920 SCREENS LOOP bundle 6. v6.89: #920 SCREENS LOOP bundle 5, #926 part 22, #976 why-words-5. v6.88: #974 the quiz for pack 79, #926 part 21 (LEAGUES > SAVES by keys). v6.87: #920 SCREENS LOOP bundle 4 and 8i, #926 part 20. v6.86: #970 LEAGUE LOOP bundle 3. v6.85: #966 SPEED TEST on the DEVELOPER page. v6.84: #955 LEAGUE LOOP bundle 2, #920 SCREENS LOOP bundle 3, #926 part 19, HIGHLIGHTS: the ring starts on SKIP. v6.83: #920 SCREENS LOOP bundles 1 (without 5a, 5b, 6) and 2, #940 why-words-4. v6.82: #938 part 17, X = REDO in PRACTICE, #940 why-words-3. v6.81: #891 KNOCKOUT, DAILY and the quiz on SIM (needs pack 78), #938 parts 15 and 16, #940 the words. v6.80: #913 the walk's finds 1, 5, 14 (GAMEPLAY), #938 bundle 2 (COMPUTER LOOP). v6.79: #933 LEAGUE LOOP's bundle 1 (lg-std 1.12, lg-full 1.10, lg-cloud 1.9), #934 HOME without the freeze. v6.78: #940 the WHY? page with the play on it, #938 the controller from the first press. v6.77: #938 the controller and the keys (COMPUTER LOOP), #940 the replay. v6.76: #912 a deep zone man on PIXEL stays with the deepest receiver (df.js, Gameplay). v6.75: #875 VIEW short or held in a play (a pack with viewLive); v6.74: #909 DAILY on PIXEL is four levels easier on its four long days, #910 DEFENSE ONLY's levels 8 to 10; v6.73: #893 PIXEL's ten levels set anew, the hitch from the line, no list of answers to a repeated play; v6.72: #811 (9) the camera goes up at the final whistle on GRIDIRON; #903 SPACE dives or leaps for a ball in the air (a pack with grabAny), PRACTICE asks for it; v6.71: #853 two claps when the defense shifts; #838 DAILY with LARGE text; #835 PLAY CALL leaves the rollout's circle free; #869 RUN ARROWS switch; v6.70: #875 the runner's eyes in PRACTICE on GRIDIRON (eye button, V held, VIEW); v6.69: #860 ADVANCED on GRIDIRON has one card per idea, its page shows all formations; v6.68: #890 FUN on GRIDIRON without ARCADE (trick plays, spin, stiff arm; dive, hot streak and slow motion wait for the pack); v6.67: #851 CHECK and FORMATION on the buttons, the line about motion is free; #885 first-at-the-spot (Gameplay, PIXEL); #892 the walk's ten finds (Gameplay 1, 4, 5); #896 no man goes in motion by himself; v6.66: Gameplay, PIXEL: #870 habit-answers, #874 man-and-flat, #883 under-front; #888 MAP VIEW at the bottom beside the buttons, a second finger taps the letters; v6.65: #851 the new buttons before the snap on GRIDIRON (pbt.js), #856 X and B pick the hole, #863; #886 PRACTICE's MAP VIEW starts off; play pack 76; v6.64: Gameplay: #850 buttons-rules (GPB), #859, #860 ideas-versions (idea.js), #853 shift-key; v6.63: #873 PRACTICE without DONE, MENU > LEAVE PRACTICE at once; #872 PLAY FILE says where the play went; v6.62: play pack 75's part: #848 the strip under the scoreboard, no boxes (rln.js); #841 the stadium's scoreboard (sbd.js); #819 SHOW ME (xpl.js); #818 cameras (cst.js); #803, #843 READ OPTION and KEEP (rdo.js); #854, #821; v6.61: #861, the PIXEL beta: Gameplay's levels (#846); GRIDIRON as on v6.58, the line of #831 is off (rln.js OFF), play pack 74; v6.60: Gameplay: #823, #824, #836 steer-and-cushion, #833, #839 pixel-trim (PX_OUT, PX_DEF), #834 fewer-numbers; v6.59: #831 the line after a play on GRIDIRON (rln.js); #838 the walk of v6.58: WHY? uncovered, the quiz's letters, names in PRACTICE's bar, the replay's buttons, words, the map, RANKED's row, HOME's band; v6.58: play pack 74 (view 1.97); #820 WHY? beside LAST PLAY; #806 COUNTER, TRAP (Gameplay); #811 marks.clutch, the angles in REPLAY; v6.57: #814 REDO stays, SHOW, motion key; #812 WHY? on PIXEL in PRACTICE, the league helmet; #804 dfo.js, #813 p2.js (Gameplay); v6.56: #808 PRACTICE on GRIDIRON (map view, SIM / ARCADE, motion, the play's name), Escape on its picks; #799 after a motion (mo.js); v6.55: #799 no two defenders on one spot, COVER 2 MAN's linebackers are men (df.js); v6.54: play pack 73 (view 1.91); #766 CAMERA STYLE works in PIXEL VIEW too (NORMAL, HIGH, WIDE); #800 WHY? after a PRACTICE rep on GRIDIRON; #801 whole words in the MENU on a big screen; #785 GRIDIRON's PULL AIMS AT switches on with pack 74 */ /* v6.53: #791 MY TEAM: the helmet stripe's own colors, up to three, a front view of the helmet, two stripe colors on the field (Art: sprites.js 8); #794 PRACTICE: LAST DEFENSE, RANDOM DEFENSE; the name LOW CLOSE for a later pack; #782 PIXEL: a corner who stands off gives the short ball, no longer the long one; #783 DEFENSE ONLY: their QB throws in time (Gameplay); #785 the pull's ring is white */ /* v6.52: #775 no more fumbles, PIXEL and the computer's drives, and a pack that still has one counts it as a tackle (Gameplay: FUM_ON, P.fumOn); #776 a defender out of place no longer runs faster; #785 PULL AIMS AT, RECEIVER or SPOT (pam.js, PIXEL; GRIDIRON with a later pack); #781 the computer's last seconds (Gameplay: lg-drive.js); #778 the stands along the sidelines wear the end stand's color; #786 GRIDIRON: PULL shows the round labels of BUTTONS; #788 the view gets the down and distance */ /* v6.51: #778 the big game field (Art): logos on the 25s and a stadium in RANKED, KNOCKOUT and league games on PIXEL; yard numbers in the middle, coaches boxes, a dotted line and a kickoff X in every game; #779 a trail behind the ball in flight on PIXEL; #761, #762, #763, #772 PIXEL (Gameplay): a FLAT stays flat, the safeties drop over the receivers, wide men block on a screen, no jump on play action. v6.50: #769 PRACTICE: CAMERA STYLE in TUNE, seen from the first pack whose view takes a style at once (after pack 72); PRACTICE on defense goes on by itself again (stuck since v6.44). v6.49: PIXEL (Gameplay): #749 a slower toss, wide runs go around the end, a rolling QB is kept inside, #751 the JET SWEEP, #753 near the goal line the safeties show whether to run or throw. v6.48: #768 no button is selected like text on an iPad, CHECK is on Y in CASUAL too; #766 CAMERA STYLE is gray in PIXEL VIEW, where the styles do nothing. v6.47: #765 GRIDIRON's men stay on the field under an automatic kick's result; PLAY FILE only with the developer switch. v6.46: #738 PIXEL: the back blocks or goes out with his man, short zones stay short, red zone plays (Gameplay, #706, #726, #732, #743); #757 no interception returns in PRACTICE. v6.45: Escape and B on PLAYBOOK and CONTROLS go back to the TRAINING ROOM. v6.44: #750 PRACTICE says how the last play ended. v6.43: #748 CLOSE in the replay's row, a QB's run is no pass; #742 the men line up at once; #746 KNOCKOUT's first card, WHAT'S NEW's first page, Game speed only with ARCADE. v6.42: #734 AUTO KICKS without a kick scene, INCOMPLETE on GRIDIRON's field, #739 the controller's buttons on a computer, #722 PIXEL's coverage (Gameplay). v6.41: the last play on CALL YOUR DEFENSE is not cut on a phone upright. v6.40: #713 the QB's name on his runs. v6.39: #708 GRIDIRON is SIM unless ARCADE was picked, #697 a controller in the tutorial, install words for a computer. v6.38: #695 the small finds of the walk, #692 the defense call against a friend, #699 a controller on GRIDIRON, #696 PIXEL's men small again. v6.37: #691 a friend game: my turn to call a defense waits under an open MENU, and MENU says what the red dot means. v6.33: #684 MY TEAM: two colors, stripes on socks and sleeves; smaller logo, a line round green teams, PIXEL's men 20% bigger (Art); KNOCKOUT's SHARE. v6.32: #681 a phone sideways: menu pages nearly as wide as the screen, small finds; #682 GRIDIRON's field fills the screen. v6.31: #680, the kit's white and yellow have names (no change of looks). v6.30: #674, two fixes: the COLOR SET arrow with equal sets, the notch in a league's GAME SETTINGS. v6.29: #675 DAILY on PIXEL or GRIDIRON, #674 MY TEAM's colors on any piece and own sets, #677 BULLET the same in every style. v6.28: #672 MY TEAM's styles in every game, #673 tight and off corners on PIXEL (Gameplay), #676. v6.27: #670 a phone upright, #668, #669 leaving before your first snap, #666. v6.26: #660 SETTINGS with PIXEL | GRIDIRON first (ego.js), #655 DEVELOPER on one page, #656 GAME SETTINGS (gsp.js), #663 hitStop, #665; v6.25: #659 hit effects on GRIDIRON, #661 END ZONES None, #641 lg-full 1.9; v6.24: #658 leaving early, #651 battery saver on GRIDIRON; v6.23: #634 a slow phone, #647 the men's pictures; v6.22: #648 the controller on the screen, #652 the quiz; v6.21: #638 the TRAINING ROOM, #639 PRACTICE on the field (prc.js) */ /* v6.20: #641, #642, #637: WHAT'S NEW without a league, the offseason's picks and cuts, GRIDIRON settings per play style */ /* v6.19: #636 rings and league titles in the account (trc.js), styles and logos in friend games, rules rg, ti, teams.k */ /* v6.18: #633 the emblem on GRIDIRON's midfield (n3m.js), #628 sprites.js version 6, lighter players */ /* v6.17: #622 KNOCKOUT (ko.js, ring.js, kop.js), #619 item 5, a saved RANKED game stays after an update */ /* v6.16: #625 the TROPHY ROOM (tro.js), #594 PROFILES (prf.js) */ /* v6.15: #627, a friend game's pages (frg.js), one box for every question */ /* v6.11: #621 clean-14, a FULL league's offseason (xop.js) */ /* v6.10: #617, SEND REPORT (rp.js) */ /* v6.09: #630, the walk of beta v6.06 */ /* v6.05: #614 clean-10, SCRIMMAGE (qpt.js) */ /* v6.04: #614 clean-9, HALFTIME and GAME STATS (gst.js), JOIN A FRIEND'S LEAGUE (jnl.js) */ /* v6.03: #614 and #621, the RANKED pages (rkl.js, rkall.js, rks.js), one box for a question (qbox.js) */ /* v6.02: #608 clean-7, FRIENDS (fdl.js) and the friend game's room (rmp.js) */ /* v6.01: #608 clean-7, MY TEAM outside leagues, the end of the tutorial (tue.js), DAILY */ /* v6.00: #613, HOME (hom.js), SCRIMMAGE (was QUICK PLAY), HOW TO PLAY (htp.js), the share card (shg.js) */ /* v5.99: #608 group 4, SETTINGS (stp.js) and the game's MENU (gmn.js) */ /* v5.96: #608 group 2, the league pages (nxt.js, lgx.js); #603 PIXEL says why too. */ /* v5.95: #608 cleaner screens, group 1 (hom.js, pst.js, upg.js); #612 STADIUM is called GRIDIRON on screen (code names stay); #611 the defense moves before the snap (penew.js, pack 59). */ /* v5.94: #593 MY TEAM for league teams (mte.js TEAMS, wd.k). */ /* v5.93: #593 MY TEAM and the new helmet (mte.js, teamart.js), #607 beta names its own play pack, #604 CONTROLS explains each way to throw and picks it, PULL as in PIXEL and BULLET OR LOB (pack 56+, thr.js), #603 EXPLAIN (xpl.js), #588 DEFENSE GAMBLES (pack 55+); v5.92: #575 the controller and the keyboard in every menu (pad.js); v5.91: #439 stage C1 the TRAINING ROOM on STADIUM; v5.90: #569 the new walk's batch (teams that look alike, REPLAY near the goal line, no late BULLET, short names); v5.89: #561 STADIUM's numbers match the play card, #557 hidden-check; v5.88: #539 one look: start-up screen, welcome page with a clip, the end card of TALL videos; #535 2 sound in shared videos (vsnd.js); #535 4 the touchdown sound; #544 credits.html; #555 the v5.87 walk's batch; v5.87: #535 1 STADIUM plays have the game's sounds (n3s.js); v5.86: #515 two cards for friends (fr.js), #543 ALL RANKS (rkall.js), #544 PRO where the screen said NFL; v5.85: #540 ONE DRIVE, the coverage quiz, COACH ONLY and the halfback pass, #551 the throw buttons in one row, #532 STADIUM gaps; v5.84: #514 STREAMLINE part 2: HOME, SETTINGS by topic, three presets, menu music off until asked for; v5.83: #521 STADIUM has its own defaults (PIXEL VIEW, ARCADE), #513 streamline part 1; v5.82: #476 ARCADE extras the game owns (n3f.js): simple play call, short quarters, challenges, auto replay, big celebrations; v5.81: #499 the v5.79 walk's batch, #498 tips in a readable line in both engines, #497 TRY CAMERAS (n3t.js); v5.80: #439 STADIUM in leagues (n3l.js, Gameplay's penew.js #485); #487 pack settings with a dot and up to 10 choices; v5.79: #479 replays move smoothly; v5.78: #460 STADIUM kicks, punts and punt returns on the 3D field (n3k.js, Gameplay's penew.js, pack 29); #461 AUTO by default; #462 BETWEEN PLAYS: QUICK, STADIUM as fast as PIXEL; #463 new player art (sprites.js look 2, the Sprites chat's); #442 HIGHLIGHTS, the recorder and play data for STADIUM games, on the pack's films; #448 the long texts in text.js and the TEXT PACK. v5.77: #456 the WORLD leaderboard (wl.js), opt-in: THIS SEASON and ALL TIME. v5.76: #454 HOME shows the nickname, not the email; CHANGE NICKNAME in SETTINGS > ACCOUNT. v5.75: #446 #447 #449 content packs: cosmetics, daily challenges and league presets can change from packs/ (packs.js); new NFL-size leagues have the ARCADE CONF. v5.74: #445 (Gameplay) STADIUM: the computer answers SPREAD MILLS and MAX LEVELS too (tn.js). v5.73: #438 the engines are called STADIUM (was NEW) and PIXEL (was CLASSIC); #439 one ENGINE setting instead of the SCRIMMAGE button; #443 (Gameplay) a hot route lasts to the snap; #440 menu pages reach the bottom of a sideways phone. v5.72: #430 seasons live in the seasons/ folder (sea.js reads it); S01 starts Dec 25 2026. v5.71: #350 a smaller first download: the season emblems and the older notes are their own files in the release copy (parts.js, rel.js). v5.70: #413 one result box (p4-bnr.js bnBox) and one REPLAY LAST PLAY for CLASSIC and NEW. v5.69: #430 ranked seasons (sea.js, sea-art.js): emblems, the title card, the reset; off until SEA_START has a date. v5.68: #412 NEW with a controller as in the lab; #413 one helmet drawing, one text for NEW's controls; #434 the ranked wardrobe on the account; #433. v5.67: #411 RANKED STATS (career, per game, last 10). v5.66: #409 the page before a RANKED game; my ranked team and the rival in LOOK's own editor; #405 walk steps and pictures. v5.65: #418 + #402 + #396 the men walk to the next line-up (PPNEW.between on); #428 the CPU answers repeated plays in NEW. v5.64: #420 step 3 NEW LOOK: 3D / SPRITES. v5.63: #423 NEW CAMERA CLASSIC follows CLASSIC's direction. v5.62: #420 NEW CAMERA: CLASSIC. v5.61: #410 one timeout a stoppage; #396 the NEW between-plays wiring is in n3.js but waits for Gameplay's penNextSetup (#418). v5.60: #396 NEW result box stays up until a tap, the tap goes to the next play. v5.59: #393 step 1 the player art moves to sprites.js (PPSPR), one home for CLASSIC and the coming SPRITES look. v5.58: #389 CLASSIC DOWN BOX in the top bar (owner B). v5.57: #394 POCKET reaches the pack (Gameplay's penew line), pack 14. v5.56: #384 NEW touch is the pack's (PPNEW.touch, pack 13), no line-up timer, v.flip; #381 POCKET row. v5.55: #386 NEW on a notched phone: SNAP beside RUN, one slim top row, the field inside the safe area. v5.54: #378 NEW result box in CASUAL, routes after the snap; #379 FLIP FIELD. v5.53: #374 SEND LAST PLAY (NEW, MENU); #338 pass recaps in engine.js. v5.52: #370 NEW: QB TYPE (S.qbt, pack 11+); #373 leaving the first game ends the loop. v5.51: #369 NEW on touch: SNAP button, THROWS chip, result box. v5.50: #367 NEW at real speed; #366 NEW lines up in CLASSIC's rhythm. v5.49: #364 NEW playable by touch (drag-back snap, PULL / BUTTONS throws, tag layer at its size, set-up bar). v5.48: #360 NEW on phones (touch). v5.47: #361 the play pack is named in play3d/current.js (moving the pack up needs no new version); v545 short by default. v5.46: #343 RUN THIS PLAY (the PLAYBOOK into the TRAINING ROOM), and START A NEW GAME in a quick game's LEAVE panel. v5.45: #353 PC EXHIBITION job D: NEW on the screen (nv.js, the play3d/3 pack). v5.44: #351 engine NEW plumbing (Gameplay job C: penew.js), players see no change. v5.43: #337 smaller download: release copy without comments (rel.js), sounds in their own file. v5.42: #336 card descriptions wrap before clipping. v5.41: #334 play connection step 1 (Gameplay #331): pe.js, classicResult + applyPlay, players see no change. v5.40: #322 battery: frame cap, calm 30, paused draws once, BATTERY SAVER. v5.39: #317 hashes 45 ft from each sideline (Gameplay), #315 online-gate test. v5.38: #300 stage 3 online games recorded (developer switch). v5.37: #310 old test suites fixed or retired (tests only). v5.36: #300 stage 2 online on the engine state (engState/engLoad), #314 collected-game reader */ /* v5.33: #304 one game recorder; v5.31-5.32 were tooling only (rules file, shared files) */ /* v5.30: #305 scramble stick ring */ /* v5.29: league first game is a coin toss */ /* v5.28: #299 ranked coin toss, #297 walk steps */ /* v5.27: #292 walk steps, v514rk */ /* v5.26: #291 signed-in walk + lobby names */ /* v5.25: #286 close ranked wins, #281 walk-pack fixes, #284 replay tools */ /* v5.24: #278 v5.23 walk nits */ /* v5.22: v5.21 walk misses (#277) */ /* v5.21: MY RANKED TEAM (#271 4) */ /* v5.20: ranked look (#271): smooth badges, RANKED and FRIENDS screens */ /* v5.19: v5.18 walk misses (#270) */ /* v5.18: friends and online fix pack (#261) */ /* v5.17: ranked camera + HOW RANKED WORKS (#255), 6-digit friend codes (#254), walk fixes (#253) */ /* v5.16: RANKED v2 FRIENDS (#248) */ /* v5.15: RANKED camera choice */ /* v5.14: RANKED v1 and the level speed curve (#245) */ /* v5.13: PLAYOFFS IN RECORD (#232) */ /* v5.12: throw-away past the sideline, one aim rule (#229), scramble steering (#231 qs.js) */ /* v5.11: no input outlives its play (#231 safety net); HUT call off (#230) */ /* v5.10: TEAM COLORS trim (#225 B) */ /* v5.09: pursuit angles, role speeds, a burner DB; suggestion variety, runs, L8 rollouts, favorites (Gameplay #228) */ /* v5.08: BEHIND QB long throws on a short screen (#227), both end zones show the home team (#226) */ /* v5.07: RETRO theme (#225 stage A) */ /* v5.06: defense pick, the tapped card shows its own CALL IT (owner) */ /* v5.05: #223 no rollouts suggested, #221 Works best vs (Gameplay); #222 team names readable in both themes */ /* v5.04: #200 one source for each play's text (Gameplay) */ /* v5.03: colour names, stage 2 (#198, #218): light theme = names only; one field palette FPAL */ /* v5.02: suggestions from the style's own sheet (#216, #217), five fixes (#215) */ /* v5.01: colour names, stage 1 (#198) */ /* v4.82: designer and defense pick (#186) */ /* v4.70: ambiance pack 3 (#146) */ /* v4.69: first impression (#153) */ /* v4.68: cohesion leftovers (#151) */ /* v4.67: RB check-release (#165) */ /* v4.66: kit part 2, play cards (#148) */ /* v4.65: one kit of parts (#148) */ /* v4.64: faster start (#144) */ /* v4.63: play cards (#163; the RB check-release waits for Gameplay) */ /* v4.62: release gate + crash breadcrumbs (#142) */ /* v4.61: shake-out fixes (#160) */ /* v4.60: test cleanup + tests map (#138) */ /* v4.59: game-rules checks + goal-line spot fix (#150) */ /* v4.58: simple game JOB B + JOB C (#136, #137) */ /* v4.57: simple game JOB A, what CASUAL sees (#135) */ /* v4.56: KNEEL gates (#134) */ /* v4.55: KNEEL, there-and-back motion (#130) */ /* v4.54: deep-walk restyle (#127) */ /* v4.53: deep-walk fixes (#126) */ /* v4.52: MOTION hidden under sheets (#125) */ /* v4.51: MOTION 3 yd (#124) */ /* v4.50: p4.js and head.html split into smaller files (build joins them) */ /* v4.49: pre-snap MOTION (#121) */ /* v4.48: SMASH / FLOOD route reads (#120) */ /* v4.47: fitted play pictures, call sheet cards, light-walk fixes, chasers (#111 #114 #110 #116) */ /* v4.46: settings registry (#109) */ /* v4.45: moments queue (#103 stage 2) */ /* v4.44: coverage checks (#107) */ /* v4.43: engine events (#103 stage 1) */ /* v4.42: late-in-a-half rules scale with the quarter (#105) */ /* v4.41: run blocks on RUN from a pass play, fewer deep picks, coach's note wording */ /* v4.40: bigger play pictures, full info screens, settings fixes, last-call strip, music toggle */ /* v4.39: CHECK plays, beats line, SCRIMMAGE */ /* v4.38: settings rail, playbook top bar */ /* v4.37: owner playtest fixes + sideline routes */ /* v4.36: tight-line fix (Gameplay #88 #89) */ /* v4.35: playbook screens and the play window (owner playtest) */ /* v4.34: play data from unfinished games (#85) */ /* v4.33: Gameplay text (op/df/sl) */ /* v4.32: one voice for the text (sentence case) */ /* v4.24: BEHIND-THE-QB CAMERA (bq.js) */ /* was 4.23: */ /* v4.23: OFFLINE / ONLINE STATES (net.js) */ /* was 4.22: */ /* v4.22: AMBIANCE PACK 2 (amb.js) */ /* was 4.21: */ /* v4.21: SOUND SETTINGS (snd.js volumes, silent switch, duck) */ /* was 4.20: */ /* v4.20: MENU MUSIC (mus.js) */ /* was 4.19: */ /* v4.19: double moves + new plays (dm.js, Gameplay #66) */ /* was 4.18: */ /* v4.18: AMBIANCE PACK 1 (snd.js) */ /* was 4.17: */ /* v4.17: OFFENSE PLAYBOOK BY CONCEPT (ofx.js) */ /* was 4.16: */ /* v4.16: CAMERA MOMENTS (cm.js) */ /* was 4.15: */ /* v4.15: PLAY CAM (pcam.js) */ /* was 4.14: */ /* v4.14: REPLAY LAST PLAY + SAVE OR SEND (rpl.js) */ /* was 4.13: */ /* v4.13: TRAINING ROOM (trn.js) */ /* was 4.12: */ /* v4.12: Gameplay hand-off (rob.js, tl.js, ds.js: robber + trips rotation, blitz tells + 2nd-half plan, defensive personalities) + the scouting line (scout.js) */ /* was 4.11: */ /* v4.11: presentation (pres.js): start-up screen, crash screen, install card, welcome.html; CHECK hide fix */ /* was 4.10: */ /* v4.10: privacy and data (da.js): DELETE MY ACCOUNT, 13+, expires for TTL */ /* was 4.09: */ /* v4.09: smarter offense (ors.js): sit in the hole, OPTION routes, automatic HOT, CHECK */ /* was 4.08: */ /* v4.08: SINGLE WING (pd.js, pc.js, p2.js) */ /* was 4.07: */ /* v4.07: PLAYBOOK in every style (CASUAL basic view), SHOW QR CODE as a page layer */ /* was 4.06: */ /* v4.06: BASIC variants (COVER 1 rats, robber, okie; COVER 6; C1 BLITZ; C0; GOAL LINE), coach names (df.js, dc.js) */ /* was 4.05: */ /* v4.05: BASIC 15 defenses (df.js, dc.js) */ /* was 4.04: */ /* v4.04: read order on the play cards (ro.js) */ /* was 4.03: */ /* v4.03: LB CROWD, a third cheat (df.js) */ /* was 4.02: */ /* v4.02: defenders who cheat (df.js) */ /* was 4.01: */ /* v4.01: QB SNEAK no longer freezes the snap screen (p4.js) */ /* was 4.00: */ /* v4.00: play-level counters (tn.js), undercut picks (p2.js) */ /* was 3.99: */ /* v3.99: measured counters in TN_COUNTER (tn.js) */ /* was 3.98: */ /* v3.98: SHARE THE GAME (shg.js) */ /* was 3.97: */ /* v3.97: online version check in the lobby (ol.js) */ /* was 3.96: */ /* v3.96: COACH'S NOTE after each game (cn.js), counters in one table (tn.js TN_COUNTER) */ /* was 3.95: */ /* v3.95: AI recaps on (App Check reCAPTCHA Enterprise key) */ /* was 3.94: */ /* v3.94: refactor stage 5, build.sh also writes engine.js (engb.js) */ /* was 3.93: */ /* v3.93: refactor stage 4, one seeded random stream for play code (eng.js rnd, G.rs) */ /* was 3.92: */ /* v3.92: refactor stage 3, input object INP and the timeout logic in eng.js */ /* was 3.91: */ /* v3.91: refactor stage 2, events FINAL, HALF, ASK_DEFENSE, PLAY_RESULT (scr.js) */ /* was 3.90: */ /* v3.90: refactor stage 1, the game step in eng.js */ /* was 3.89: */ /* v3.89: game, playoff and season recaps (rcp.js, ai.js) */ /* was 3.88: */ /* v3.88: the computer reads your tendencies (tn.js); v3.87: playoffs by rank = the top N of the final ranking (lg-std 1.11), the texts; v3.86: READ OPTION balance (a crashing end comes 1.6x, Bots check #7); v3.85: SETTINGS cards the same width on every tab (iPad); v3.84: PRIVACY moves to SETTINGS > DEVICE > HELP; the privacy page has a big BACK TO THE GAME button at the top; v3.83: the new-version bar on every menu screen, checked every 20 minutes; "Updated to" and What's new; v3.82: move a played league to my account, the saving version (lg-cloud 1.7); v3.81: READ OPTION (libv 10); v3.80: fixes from the v3.79 beta check (offseason upright, draft and cut texts, the online reminder, first-game label, filter tabs, light theme, COLOR HELP, designer); v3.79: run-reading tips and the slant recap line; v3.78: shorter privacy page; v3.77: POWER and QB SNEAK (libv 9); v3.76: defensive line slants; v3.75: beta channel (beta/ folder, own saves and cache); v3.74: start from a situation (developer); v3.73: privacy page; v3.72: clarity pass (rating words, credits, setting names, play descriptions); v3.71: difficulty you can see; v3.70: balance 12 (outside runs); v3.69: run blocking + tap the gap; v3.68: online whose-turn line; v3.67: brighter zone boxes online; v3.66: team color crash fix, test cleanup; v3.65: fixes from the live v3.64 check; v3.64: balance changes 11; v3.63: online defense pictures; v3.62: no handoff to a wide RB; v3.61: leftover buttons (saves and codes, automatic save updates) */ /* v3.60: late-game clock, overtime, automatic cloud copy, iPhone text zoom */ /* v3.59: defense pick (down & distance, AUTO preview), CALL PLAY label */ /* v3.58: online fixes (link back, friend left, colors, rejoin card) */ /* v3.57: settings made friendly, league screens, coach defense, MENU */ /* v3.56: polish pass 3 */ /* v3.55: account polish, iPad field margins */ /* v3.54: one-tap sign-in */ /* v3.53: tablets: top band, comfortable margins */ /* v3.52: HOME always fits and scrolls */ /* v3.51: sign-in never fails silently, iPad layout */ /* v3.50: automatic balance report, usage, errors, device */ /* v3.49: GAME HIGHLIGHTS */ /* v3.48: PLAY DATA (auto-sent), after-game rating, play-call stats */ /* v3.47: AWARDS, MILESTONES, SHARE CARD, RIVALRY WEEK */ /* v3.46: POLISH PASS 2 */ /* v3.45: KEY PLAYERS (10 players to manage, the rest handled by the game);  v3.44: the receiver you threw to catches it; test cleanup (rank numbers not yellow, MY LEAGUES two cards a row when wide);  v3.43: AGING ON / OFF (lg-std 1.10, lg-full 1.8);  v3.42: BALANCE 10 (disguised defenses keep their side);  v3.41: PLAY STYLES (casual / standard / coach) and casual helpers;  v3.40: FIRST FIVE MINUTES (PLAY NOW, guided first drive, easier first game, QUICK LEAGUE, short HOW TO PLAY);  v3.39: LEAGUE TIES + AGING (lg-std 1.9 overtime in sim games, gentler aging rules);  v3.38: BALANCE 9 (short catches);  v3.37: POLISH PASS 1 (fonts, small bugs, settings tabs in the game, MY LEAGUES, developer switch);  v3.36: SEND RECORDING (rec.js, gameRecs/{id});  v3.35: zone defenders with nobody to cover sink under a receiver running past (df.js zoneStep);  v3.34: FLAG A PLAY button while recording (rec.js);  v3.33: GAME RECORDER (SETTINGS > GAME > RECORD NEXT GAME; SAVE RECORDING);  v3.32: fewer wide-open receivers (man drives on short routes, deep zones take the most dangerous receiver); v3.31: onside surprise 18%; v3.30: FIRE X and MUG really blitz (5 rush); v3.29: onside kick choice after a score; v3.28: KICKING BATCH 2 part 1: the RUSH meter (runs while the finger is down), the SAFE/BLOCK call on every kick, blocked kicks, the FAKE field goal (p3.js, p4.js, p2.js, gs.js) */ /* v3.27: KICKING BATCH 1: kMake (one make chance, replaces fgPct), FIELD GOAL only in range with its %, the game wind G.wind (cross + along the field), PUNT SHORT past midfield, opponent field goals and extra points follow kMake / the kicker (p3.js, p4.js, p2.js, gs.js) */ /* v3.26: NOSE RAT (rat1) and COVER 1 RAT (c1rat) cut from ADVANCED: 43 -> 41 (blocks deleted from df43.txt / DEF43_SRC; a saved id reads as COVER 1 via defId in df.js) */ /* v3.25: the dropping lineman in the 4 fake blitzes (creep, bfire, fzdrop, sbdrop) moves at .55 speed in zone (df.js zoneStep) */ /* v3.24: JET SWEEP hole [1,-14] -> [5,-6] (pd.js; libv 8 updates an unedited one in saved books) */ /* v3.23: the DRAW fix: the RB runs from the handoff, the linemen who are still locked up stay locked DRAW_HOLD s (p2.js drawRelease), the defenders react DRAW_REACT .45 (was .25) */ /* v3.22: the small call tag + CALL PLAY button replace the big call card; BOOK: COPY & EDIT, RESTORE, RESTORE DEFAULT; HOME playbook has DEFENSE; no designer on DEFENSE; defense cards one line (info popup has the rest) */ /* v3.21: no untouchable moment after a catch against man coverage (p2.js resolveCatch) */ /* v3.20: RUN PLAYS AND PLAY ACTION: library plays 63-68 (DIVE, TOSS, DRAW, JET SWEEP, PA POST, PA SEAMS), libv 7; p2.js, pc.js, pd.js */ /* v3.19: BALANCE CHANGES part 2: the deep-ball chase rule (p2.js MAN_BLIND) */ /* v3.18: CALL A PLAY v2: every snap starts with the top suggestion (SETTINGS > DEFAULT CALL: SUGGESTED / RANDOM / KEEP LAST), a call card with CHANGE and RANDOM before the snap, the called routes drawn thin on the field, RANDOM and FLIP on the call sheet, play types / formation groups / favorites / MINE filters on the sheet and BOOK > OFFENSE (pc.js, bo.js) */ /* v3.17 follows: */ /* v3.17: the hole of a freed defender is centered on the ball (G.qb.y) at 6 yards; two freed defenders take 3 yards to each side (df.js blockFree) */ /* v3.16 follows: */ /* v3.16: a man defender on a protecting blocker (back or TE on a block route that protT counts) is released at 0.5 s and drops to a short middle hole (df.js blockFree) */ /* v3.15 follows: */ /* v3.15: 3 MAX PROTECT plays (library 60-62, libv 6); protT counts a blocker within 9.5 yd, screens count none */ /* v3.14 follows: */ /* v3.14: THE TIDY: old library plays the player never edited leave the book (pd.js pbTidy, libv 5); the book is the 59 plus his own */ /* v3.13 follows: */  /* v3.13: BALANCE part 1: protection counts rushers against blockers (df.js protT), man coverage can be beaten deep, catch changes, situational defense calling without peeking (df.js defSit) */ /* v3.12 follows: */ /* v3.12: COPY LEAGUE also copies the players (hm.js hmCpPlayers), KEEP THE OLD ONES / NEW ONES */ /* v3.11: COPY LEAGUE (SETTINGS and the COPY TEAMS box): a new league from season 1 with the saved league's setup and teams, another team to play (hm.js) */ /* v3.10: SUGGESTED PLAYS: the top 3 plays of the player's own book for the down, distance, spot, clock and score, with a reason, at the top of CALL A PLAY (pc.js) */
/* v5.03 (#198 item 5): FPAL, ONE COLOUR LIST FOR THE FIELD AND THE PLAY DRAWINGS. The game field, the BEHIND QB field, the play cards, the play window, the designer and the defense cards read these;
   a later theme (Retro, Team Colors) changes them here. route = the five receivers' colours (cards, designer); routeField = the same five, lightened where they read under 3:1 on the turf (the game field). */
const FPAL={turf:'#2e7d32',turf2:'#2a7030',turfNight:'#1c4a24',los:'#4df0ff',fd:'#ffd400',losDiag:'#4aa3ff',losLab:'#9cc8ff',run:'#ffd400',hot:'#ff8a3d',
 route:['#4ee08a','#4ea3ff','#ffd400','#ff7ad9','#c792ff'],routeField:['#4ee08a','#a8d0ff','#ffd400','#ffb8f0','#dcc4ff']};
/* v5.07 (#225 A): the RETRO theme's field: two flat NES greens (no night shade), white yard numbers on the diagrams, and five route colours that read on that green. fpalSync puts the theme's set
   into FPAL in place (RC / RCG keep pointing at the same arrays) and clears the cached card drawings; it runs at start and on every theme change (thRedraw). Uniforms stay the teams' own. */
const FPAL_BASE=JSON.parse(JSON.stringify(FPAL)),FPAL_RT={turf:'#00a800',turf2:'#009400',turfNight:'#009400',los:'#4df0ff',fd:'#ffd400',losDiag:'#4df0ff',losLab:'#ffffff',run:'#ffd400',hot:'#ff8a3d',
 route:['#ffffff','#7cf8f8','#fcfc54','#f8b8f8','#000000'],routeField:['#ffffff','#7cf8f8','#fcfc54','#f8b8f8','#000000']};
function fpalSync(){let rt=false;try{rt=typeof document!=='undefined'&&document.documentElement.classList.contains('rt')}catch(e){quiet('p1:fpalSync',e)}const s=rt?FPAL_RT:FPAL_BASE;
 for(const k in s){if(Array.isArray(s[k]))FPAL[k].splice(0,FPAL[k].length,...s[k]);else FPAL[k]=s[k]}try{if(typeof dcCacheClear==='function')dcCacheClear()}catch(e){/*fine: too early, the page is starting*/}}
fpalSync();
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
function errLoc(er){try{const st=er&&er.stack?String(er.stack).split('\n'):[];for(const l of st){const m=/:(\d+):(\d+)\)?\s*$/.exec(l);if(m)return[m[1],m[2]]}}catch(x){quiet('p1:errLoc',x)}return[0,0]}
function errPush(msg,ln,col,dedupe){try{
 let m=String(msg==null?'':msg).replace(/(?:[A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}/gi,'[CODE]').replace(/[a-z][a-z0-9+.\-]*:\/\/\S*/gi,'').replace(/\bdata:[^\s,]*,\S*/gi,'').replace(/\s+/g,' ').trim()||'(NO MESSAGE)';
 const loc=ln?' ('+ln+':'+(col||0)+')':'';m=m.slice(0,160-loc.length)+loc;
 try{errNote(m)}catch(x){quiet('p1:errPush',x)}   /* v3.50: the counted list for the balance report (pda.js) */
 if(dedupe&&ERRS.length&&ERRS[ERRS.length-1]===m)return;
 ERRS.push(m);while(ERRS.length>5)ERRS.shift()}catch(x){quiet('p1:errPush',x)}}
try{addEventListener('error',e=>{try{errPush(e&&e.message,e&&e.lineno,e&&e.colno)}catch(x){quiet('p1:on error',x)}});
 addEventListener('unhandledrejection',e=>{try{const r=e&&e.reason;let s=r&&r.message!=null?r.message:r;if(typeof s!=='string'){try{s=JSON.stringify(s)}catch(x){s=String(s)}}const l=errLoc(r);errPush(s,l[0],l[1])}catch(x){quiet('p1:on unhandledrejection',x)}})}catch(x){quiet('p1:start',x)}
const $=id=>document.getElementById(id);
const cv=$('c'),LOWX=cv.getContext('2d');let cx=LOWX;cx.imageSmoothingEnabled=false; /* v2.18: cx is the drawing context the helpers use; render() points it at the field canvas (#c), the figure layer (#cfg, screen resolution) or the top layer (#ctp: text and banners) */
const cvB=$('cbg'),BX=cvB&&cvB.getContext?cvB.getContext('2d'):null; /* v2.19: the park backdrop canvas, behind #c */
const cvF=$('cfg'),cvT=$('ctp'),FX=cvF&&cvF.getContext?cvF.getContext('2d'):null,TX=cvT&&cvT.getContext?cvT.getContext('2d'):null; /* v1.60: rotated tackle poses stay crisp */
let W=640,H=360,VW=640/12,HR=0;const PPY=12,FT=58,FB=316,FLDY=FB-FT;let FE=0,UNIT=FLDY/40;const fieldW=w=>{FE=(w-40)/2;UNIT=FLDY/w;return FE}; /* v2.06: W, H, VW are the canvas's logical size and change with the screen (fit() in p4.js); the designer keeps 640x360 */
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const COLORS=[{c:'#e23b4a',d:'#7a1522'},{c:'#3b7cff',d:'#163a8c'},{c:'#2fc16f',d:'#14633a'},{c:'#ffc324',d:'#8a6200'},{c:'#a45cf0',d:'#4e1c8a'},{c:'#ff7a1a',d:'#8a3a00'},{c:'#18b8a8',d:'#0a5e56'},{c:'#f25cb0',d:'#8a1f5c'}];
/* ---------- v2.08 UI step 6 part B: sentence case for the readable font ----------
   Descriptive text (notes, labels, sublines, the key) is set in Atkinson Hyperlegible 400 in sentence case. sc(html) works on the text outside tags only: every ALL-CAPS word is lower-cased except the abbreviations from the UI key, single key letters, the names of buttons and tabs a sentence points at, and proper nouns; the team, division and conference names it knows are written as capitalized words; a word that already has a lower-case letter is left alone (so tn(name) can be applied first); the first letter of every sentence is capitalized. Tags and attributes are never touched. Titles, buttons, tabs, team names on their own and numbers stay Press Start 2P in caps and do not go through it. */
const SC_KEEP=new RegExp("(?<![A-Za-z0-9'])(?:W-L-T|DIF|PF|PA|STK|CONF|DIV|QB|RB|WR|TE|OL|RT|LT|DL|LB|DB|CONTROLS|AI|NFL|YDS|CMP|ATT|TD|XP|FG|OT|HEX|URL|PWA|ID|OK|Q[1-4]|V\\d+(?:\\.\\d+)+|[B-HJ-Z]|RESUME GAME|NEW LEAGUE|MY LEAGUES|PLAY GAME|SKIP GAME|START LEAGUE|SEND REPORT|SEND TO ADMIN|SEND TO ME|RESTORE FROM CODE|HOW TO PLAY|LEAVE GAME|CALL A PLAY|GRIDIRON(?! CONF)|PIXEL(?! PIGSKIN| LEAGUE| CONF| RATIO)|NEW RANDOM TEAMS|CUSTOMIZE|INSTALL|IMPORT|EXPORT|JUKE|BULLET|PAUSE|MENU|RESUME|STATS|SETTINGS|EXHIBITION|(?<!LINE OF )SCRIMMAGE|(?<=FROM THE |from the )HOME(?= SCREEN| screen))(?![A-Za-z0-9'])","g");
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
  for(const n of OPPN)add(n)}catch(e){quiet('p1:scNames',e)}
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
/* which way your offense drives on the screen: true = left. SETTINGS > CAMERA > DRIVE TO THE (set.js drive, v6.26), one choice of this phone for every game */
function driveL(){return sgv('drive','LEFT')!=='RIGHT'}
const newId=()=>'L'+Date.now().toString(36)+ri(0,46655).toString(36);
/* ---- v1.63 save hardening. Keys are unchanged: pixelPigskin.idx, pixelPigskin.s.<id> and the old pixelPigskin.v1 migration.
   New side keys per slot: <key>.bak (the previous good value) and <key>.next (staging, removed after use). ---- */
const SAVE_VERSION=2,SAVE_GAP=1000;
const MIGRATIONS=[d=>d,d=>d];                 /* MIGRATIONS[v] upgrades a version-v save to v+1; v0 -> v1 only adds `sv`, every field is kept; v2.23: v1 -> v2 (the Standard league type, S.std and S.stm) also only adds `sv`: no existing save changes */
function migrate(d){if(!d||typeof d!=='object')return d;delete d.dcall;delete d.dd;   /* v6.26: DEFAULT CALL (always SUGGESTED) and the DEFENSE dial are gone */
let v=+d.sv||0;
 while(v<SAVE_VERSION){const f=MIGRATIONS[v];if(f)d=f(d)||d;v++;d.sv=v}
 try{styFix(d)}catch(e){quiet('p1:migrate',e)}   /* v2.37: a team style record is checked on every read (a save, a backup code, a cloud copy) */
 return d}
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
/* v4.46 (#109): a setting is read and written through the registry (set.js, screen side). With no registry (the headless engine) a read gives the default, as before. */
/* v6.21 (#639): PRACTICE's own values (TUNE, prc.js): while it runs these answer in place of the saved ones; nothing is saved. Changing the setting itself (MENU > SETTINGS) takes its entry away */
const SET_OV={};
const sgv=(id,d)=>{try{return typeof setGet==='function'?setGet(id):d}catch(e){return d}};
const ssv=(id,v)=>{try{if(typeof setSet==='function')return setSet(id,v)}catch(e){quiet('p1:ssv',e)}return false};
const lsDel=k=>{try{localStorage.removeItem(k)}catch(e){/*fine: storage*/}};
const parseSave=t=>{try{const d=JSON.parse(t);return d&&typeof d==='object'&&!Array.isArray(d)?d:null}catch(e){return null}};
/* small non-blocking notice (shown inside #app so it follows the rotation, never takes clicks) */
let noteEl=null,noteT=0;
function notice(t){if(typeof moment==='function'){moment('TOAST',t);return}   /* v4.45: a TOAST in the moments queue (mq.js); the old note below is the engine / no-queue fallback */
 try{const host=document.getElementById('app')||document.body;
 if(!noteEl){noteEl=document.createElement('div');noteEl.id='saveNote';noteEl.setAttribute('role','status');
  noteEl.style.cssText='position:absolute;left:50%;bottom:.8em;transform:translateX(-50%);z-index:99;pointer-events:none;background:rgba(8,12,24,.92);color:var(--c-acc);border:.15em solid #2e4170;padding:.5em .9em;font-size:.7em;white-space:nowrap;opacity:0;transition:opacity .25s'}
 if(noteEl.parentNode!==host)host.appendChild(noteEl);
 noteEl.textContent=t;noteEl.style.opacity='1';clearTimeout(noteT);noteT=setTimeout(()=>{noteEl.style.opacity='0';noteT=setTimeout(()=>{noteEl.textContent=''},400)},2800)}catch(e){quiet('p1:notice',e)}}   /* v3.55: the faded note is emptied too (MY LEAGUES kept an invisible SAVED TO YOUR ACCOUNT) */
function noticeClear(){if(typeof mqClear==='function'){mqClear('TOAST');return}try{clearTimeout(noteT);if(noteEl){noteEl.style.opacity='0';noteEl.textContent=''}}catch(e){quiet('p1:noticeClear',e)}}
/* the slot index; if it exists but is unreadable, rebuild it from the slots themselves instead of starting empty */
function rebuildIdx(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);
  if(k&&k.indexOf(SLOT)===0&&!/\.(bak|next)$/.test(k)){const d=parseSave(lsGet(k));if(d){if(!d.id)d.id=k.slice(SLOT.length);out.push(slotInfo(d))}}}}catch(e){quiet('p1:rebuildIdx',e)}
 out.sort((a,b)=>(b.upd||0)-(a.upd||0));wrIdx(out);return out}
const rdIdx=()=>{const t=lsGet(IDX);if(t==null)return[];try{const a=JSON.parse(t);if(Array.isArray(a))return a}catch(e){quiet('p1:rdIdx',e)}return rebuildIdx()};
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
function bakTrim(keep){if(BAKID===keep)return;BAKID=keep;let n=0;try{rdIdx().forEach(e=>{if(e.id!==keep){const k=SLOT+e.id+'.bak';if(lsGet(k)!==null){if(parseSave(lsGet(SLOT+e.id))){lsDel(k);n++}else SVS.kept=(SVS.kept|0)+1}}})}catch(e){quiet('p1:bakTrim',e)}SVS.trimmed=(SVS.trimmed|0)+n}
function writeSlot(o){
 const open=isOpenSlot(o);if(open)bakTrim(o.id);else if(lsGet(SLOT+o.id+'.bak')!==null)lsDel(SLOT+o.id+'.bak');   /* a league that is not open: its older .bak would be stale once the main key changes */
 const key=SLOT+o.id,nx=key+'.next';let json;const t0=performance.now();
 o.sv=Math.max(+o.sv||0,SAVE_VERSION);
 try{if(Array.isArray(o.plays)&&o.plays!==PBK.list)try{pbMerge(o.plays)}catch(e){quiet('p1:writeSlot',e)}   /* a save that still carries its own plays gives them to the one book before they are left out */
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
 const ok=writeSlot(o);if(!ok)notice("COULDN'T SAVE");else try{cgDirty(o.id)}catch(e){quiet('p1:flushSlot',e)}return ok}   /* v3.60: a league with a cloud copy uploads by itself */
function saveTick(){saveTimer=0;const now=Date.now();let next=0;
 for(const id of Object.keys(PEND)){const w=(LASTW[id]||0)+SAVE_GAP-now;if(w<=0)flushSlot(id);else next=next?Math.min(next,w):w}
 if(next)saveTimer=setTimeout(saveTick,next)}
function save(){try{pbFlush()}catch(e){quiet('p1:save',e)}   /* v2.53: the one playbook is written whenever a save is asked for, even in a sandbox (the HOME playbook) */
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
function delSlot(id){delete PEND[id];delete LASTGOOD[id];[SLOT+id,SLOT+id+'.bak',SLOT+id+'.next',GSK+id].forEach(lsDel);wrIdx(rdIdx().filter(e=>e.id!==id));try{cgDrop(id)}catch(e){quiet('p1:delSlot',e)}try{sqDrop(id)}catch(e){quiet('p1:delSlot',e)}try{bxDrop(id)}catch(e){quiet('p1:delSlot',e)}} /* v1.96: the league's entry in pixelPigskin.cloud goes too (the cloud copy itself is not touched) */
/* ---------- v2.79: UPDATE SAVES (SETTINGS > DEVICE). Brings every save on this phone to the newest form: the save version, no copy of the playbook (the book is its own key), no stray extra copies (.bak of a league that is not open, .next, mid-game snapshots of a league that is gone). The same league, teams, records and settings: only fields are taken out, nothing is changed or added, and each rewritten save is read back before the old text is let go. ---------- */
const SVU={busy:false,msg:'',cache:null,ct:0};
function saveAudit(force){const now=Date.now();if(!force&&SVU.cache&&now-SVU.ct<20000)return SVU.cache;
 const ix=rdIdx(),r={n:ix.length,old:0,bad:0,chars:0,extra:0,orphan:0},open=S&&!S.sbx?S.id:null;
 for(const e of ix){const raw=lsGet(SLOT+e.id);if(raw==null)continue;let d=null;try{d=JSON.parse(raw)}catch(x){quiet('p1:saveAudit',x)}
  if(!d||typeof d!=='object'||Array.isArray(d)){r.bad++;continue}
  const pl=('plays' in d)||('libv' in d);if(pl||(+d.sv||0)<SAVE_VERSION){r.old++;if(pl)r.chars+=JSON.stringify(d.plays||'').length}
  for(const x of ['.bak','.next']){if(e.id!==open||x==='.next'){const v=lsGet(SLOT+e.id+x);if(v!==null){r.extra++;r.chars+=v.length}}}}
 try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf(GSK)===0&&!ix.some(e=>GSK+e.id===k)&&k!==GSK+'ranked'&&k!==GSK+'knockout')r.orphan++}}catch(x){quiet('p1:saveAudit',x)}
 SVU.cache=r;SVU.ct=now;return r}
async function saveUpdate(){if(SVU.busy)return null;SVU.busy=true;const res={done:0,bad:0,freed:0,extra:0,orphan:0};
 try{const open=S&&!S.sbx?S.id:null;try{pbList()}catch(x){quiet('p1:saveUpdate',x)}
  const ix=rdIdx();let i=0;
  for(const e of ix){i++;SVU.msg='UPDATING '+i+' OF '+ix.length;try{openSetIf()}catch(x){quiet('p1:saveUpdate',x)}await new Promise(r=>setTimeout(r,30));
   const key=SLOT+e.id,raw=lsGet(key);if(raw==null)continue;
   if(e.id===open){try{saveNow()}catch(x){quiet('p1:saveUpdate',x)}const a=lsGet(key);if(a!=null&&a.length<raw.length)res.freed+=raw.length-a.length;res.done++;lsDel(key+'.next');continue}
   let d=null;try{d=JSON.parse(raw)}catch(x){quiet('p1:saveUpdate',x)}
   if(!d||typeof d!=='object'||Array.isArray(d)){res.bad++;continue}
   if(Array.isArray(d.plays))try{pbMerge(d.plays)}catch(x){quiet('p1:saveUpdate',x)}   /* a play only this save had joins the book first */
   if('plays' in d||'libv' in d||(+d.sv||0)<SAVE_VERSION){
    delete d.plays;delete d.libv;d.sv=Math.max(+d.sv||0,SAVE_VERSION);
    const j=JSON.stringify(d);
    if(lsSet(key,j)){if(lsGet(key)===j){res.freed+=Math.max(0,raw.length-j.length);res.done++}else{lsSet(key,raw);res.bad++}}else res.bad++}
   for(const x of ['.bak','.next']){const v=lsGet(key+x);if(v!==null){res.freed+=v.length;res.extra++;lsDel(key+x)}}}
  if(open){const v=lsGet(SLOT+open+'.next');if(v!==null){res.freed+=v.length;lsDel(SLOT+open+'.next')}}
  try{const have=new Set(rdIdx().map(e=>GSK+e.id).concat(GSK+'ranked',GSK+'knockout')),del=[];for(let k=0;k<localStorage.length;k++){const n=localStorage.key(k);if(n&&n.indexOf(GSK)===0&&!have.has(n))del.push(n)}del.forEach(n=>{res.freed+=(lsGet(n)||'').length;res.orphan++;lsDel(n)})}catch(x){quiet('p1:saveUpdate',x)}
  SVU.last='UPDATED '+res.done+' SAVE'+(res.done===1?'':'S')+(res.bad?', '+res.bad+' LEFT AS THEY WERE':'')+', ABOUT '+Math.round(res.freed/1000)+' KB FREED';
 }catch(e){SVU.last='STOPPED: '+String(e&&e.message||e).slice(0,40)}
 SVU.busy=false;SVU.msg='';SVU.cache=null;SVU.res=res;try{openSetIf()}catch(x){quiet('p1:saveUpdate',x)}return res}
/* v3.61: bringing saves up to date is the game's job: it runs quietly once after each new version (never during a game); the result is one line in SEND REPORT (SAVES UPDATED). No card, no button. */
const SVV_KEY='pixelPigskin.svv',SVL_KEY='pixelPigskin.svlog';
async function svuAuto(){try{if(window.__SVUOFF||lsGet(SVV_KEY)===String(APP_VERSION))return;
 if(typeof G!=='undefined'&&G&&G.mode&&G.mode!=='over'){setTimeout(svuAuto,30000);return}
 const a=saveAudit(true);let r={done:0,bad:a.bad||0};if(a.old||a.extra||a.orphan){const x=await saveUpdate();if(x)r=x}
 lsSet(SVL_KEY,JSON.stringify({v:String(APP_VERSION),t:Date.now(),done:r.done|0,bad:(r.bad|0)}));lsSet(SVV_KEY,String(APP_VERSION))}catch(e){quiet('p1:svuAuto',e)}}
setTimeout(()=>{try{svuAuto()}catch(e){quiet('p1:start',e)}},4000);
let PERSISTED=null;
try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().then(r=>{PERSISTED=r;console.log('[pixelPigskin] storage.persist() ->',r)},e=>console.log('[pixelPigskin] storage.persist() failed',e))}catch(e){quiet('p1:start',e)}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')saveNow()});
addEventListener('pagehide',saveNow);
function saveInfo(){const ix=rdIdx(),b={},enc=typeof TextEncoder!=='undefined'?new TextEncoder():null;
 ix.forEach(e=>{const v=lsGet(SLOT+e.id);b[e.id]=v?(enc?enc.encode(v).length:v.length):0});
 /* v2.75: the space this game uses on the phone, in characters (that is what the browser counts): the saves, their cached copies (.bak, .next), and everything else */
 let tot=0,bak=0,nb=0,oth=0,keys=0;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=localStorage.getItem(k)||'',n=k.length+v.length;tot+=n;keys++;if(/\.(bak|next)$/.test(k)){bak+=n;nb++}else if(k.indexOf(SLOT)!==0)oth+=n}}catch(e){quiet('p1:saveInfo',e)}
 return{version:SAVE_VERSION,slotCount:ix.length,bytesPerSlot:b,persisted:PERSISTED,copies:nb,copyChars:bak,otherChars:oth,totalChars:tot,keys:keys}}
queueMicrotask(()=>{try{if(window.__pp)window.__pp.saveInfo=saveInfo}catch(e){quiet('p1:start',e)}});   /* window.__pp is assigned later in the same script, so attach after it runs */
function migrateOld(){try{const o=localStorage.getItem(OLDKEY);if(o&&!localStorage.getItem('pixelPigskin.migrated')){const s=JSON.parse(o);s.id=newId();localStorage.setItem(SLOT+s.id,JSON.stringify(s));const ix=rdIdx();ix.push(slotInfo(s));wrIdx(ix);localStorage.setItem('pixelPigskin.migrated','1')}}catch(e){quiet('p1:migrateOld',e)}}
const nm=()=>pick(FN)+'. '+pick(LN);
/* v1.97: a NEW roster never gets two players with one name (about 11% of rosters did, and the per-game stats then merged them). nmUniq draws again while the name is taken; when there is no clash it draws exactly what nm() always drew. Players that already exist are never renamed. */
function nmUniq(taken){let n=nm(),i=0;while(taken.indexOf(n)>=0&&i++<500)n=nm();return n}
function nmRoster(){const t=[],a=()=>{const n=nmUniq(t);t.push(n);return n};return{qb:a(),rb:a(),wr:[a(),a(),a()]}}
function nmMore(){const n=S.names||{};return nmUniq([n.qb,n.rb,...(n.wr||[]),n.te,n.k])} /* the TE and the K are named the first time they are needed */
/* v2.49 SOUND and BUZZ (device keys pixelPigskin.sound and pixelPigskin.buzz, default ON; never in a save): `muted` is the SOUND row (the M key flips it and the row follows). buzz() vibrates only where the phone can, only on the phone that is playing (not the one watching a live play online). The crowd roar is generated noise, no audio files, and draws no game random number. */
let AC=null,muted=sgv('sound',1)===0,BZON=sgv('buzz',1)!==0;   /* v4.46: set.js */
function sndSet(on){muted=!on;ssv('sound',on?1:0)}
function bzSet(on){BZON=!!on;ssv('buzz',on?1:0)}
const bzCan=()=>{try{return typeof navigator.vibrate==='function'}catch(e){return false}};
function buzz(p){try{if(!BZON||!bzCan()||(typeof G!=='undefined'&&G&&G.lv))return;navigator.vibrate(p)}catch(e){/*fine: no vibration*/}}
let ROARB=null;
function roar(){if(muted)return;try{if(sndRoar())return}catch(e){quiet('p1:roar',e)}   /* v4.18: the recorded roar (snd.js); this noise burst is its fallback */
 try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C()}
 const sr=AC.sampleRate,n=Math.floor(sr*1.1);if(!ROARB){ROARB=AC.createBuffer(1,n,sr);const d=ROARB.getChannelData(0);let x=12345;for(let i=0;i<n;i++){x=(x*1103515245+12345)&0x7fffffff;d[i]=x/0x3fffffff-1}}
 const src=AC.createBufferSource();src.buffer=ROARB;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.6;const g=AC.createGain(),t=AC.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.06,t+.45);g.gain.linearRampToValueAtTime(.0001,t+1.1);src.connect(f);f.connect(g);g.connect((()=>{try{return sndDest(0,0,'c')||AC.destination}catch(e){return AC.destination}})());src.start(t);src.stop(t+1.12)}catch(e){quiet('p1:roar',e)}}
function sfx(n){try{if(OL.on)lkSfx(n)}catch(e){quiet('p1:sfx',e)}if(muted)return;try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;AC=new C()}
 const T={snap:[[200,.05]],throw:[[420,.08]],catch:[[660,.06],[880,.08]],tackle:[[110,.12,'sawtooth']],td:[[523,.1],[659,.1],[784,.25]],bad:[[160,.25,'square']],juke:[[740,.05]]}[n]||[];
 try{if(n==='snap'){sndHut();return}if(n==='tackle'&&AC.currentTime-SND.hitT<.25)return;if(n==='tackle'){sndHit(.35);return}}catch(e){quiet('p1:sfx',e)}   /* v4.18: HUT on the snap, the tackle is the sized hit (snd.js; these beeps are the fallback) */
 const out=(()=>{try{return sndDest(0,0)||AC.destination}catch(e){return AC.destination}})(),cv=n==='catch'?.03:.04;
 let t=AC.currentTime;for(const[f,d,ty]of T){const o=AC.createOscillator(),g=AC.createGain();o.type=ty||'square';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(cv,t+.006);g.gain.setValueAtTime(cv,t+Math.max(.007,d-.015));g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.01);t+=d}}catch(e){quiet('p1:sfx',e)}}   /* v4.18: a quick fade on each note (no click), through the master and compressor */

/* ---------- franchise / season ---------- */
function mkOpp(name,lvl){const f=()=>clamp(Math.round((lvl+rnd(-1,1.3))*10)/10,2,9.8);let c;do{c=ri(0,7)}while(c===S.ci);return{name,off:f(),def:f(),ci:c}}
function genSched(season){const n=shuffle(OPPN.slice()),b=3+(season-1)*.5;return Array.from({length:8},(_,i)=>mkOpp(n[i],b+i*.2))}
function genPO(){const n=shuffle(OPPN.slice()),b=3+(S.season-1)*.5+2.2;return[mkOpp(n[0],b),mkOpp(n[1],b+.8)]}
/* v3.55: CASUAL's first league plays 60 s quarters (QUARTER stays a setting in every style) */
function qkFirstQ(){try{return styShows('quickFirstGame')&&!rdVis().length?60:90}catch(e){return 90}}
function newFranchise(name,c){S={name:name||'PIXEL PIGSKINS',ci:c,season:1,week:0,w:0,l:0,t:0,credits:3,r:{qb:4,wr:4,rb:4,ol:4,def:4,k:4},names:nmRoster(),phase:'reg',round:0,over:null,champs:0,qLen:qkFirstQ(),last:'',stx:{drv:1}};S.sched=genSched(1);save()}
const myC=()=>S&&S.lg?S.lg.teams[S.lg.me].col:S?S.col||COLORS[S.ci]:COLORS[0];   /* v5.91: no league open yet (the TRAINING ROOM's play picture was blank on a new phone) */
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
   Anything else (show(null) = live play, kicking, banners; ('pd', the play designer, is a page since v6.13)) is a CANVAS screen: the 16:9 game box, as before. fit() (p4.js) reads UI.scr. Dynamic panels (hp, gl, cg, rp, bk, xp, gsq) do not change it: opened from a menu they are in a menu, opened in a game they are in the game. */
const UIM=new Set(['pd','menu','look','help','xex','hub','post','season','stand','book','half','exh','pcs','dcs','coach','ros','gset','ol','ofs']);   /* v3.80: the Full offseason (ofs) is a menu screen: upright on a phone, no field behind it */
/* v2.01 UI step 2: SHD = the DESTINATION screens, the ones that live inside #shell and get the nav and header (sh.js). Flow screens (post season half lock), pcs, dcs, ol, pd and every overlay never do. UI.sh = the shell is up; UI.bare = it is up without nav and header (standings opened from SEASON END, UI.stS, which keeps its own BACK). */
const SHD=new Set(['menu','look','help','xex','hub','stand','book','exh','coach','ros','gset']);
const SHM={look:'menu',help:'menu',xex:'menu'}; /* v2.05: LOOK and HELP opened from TEAM and MORE are the home screen's #menu element, drawn inside the shell with their own screen ids (so the nav lights TEAM or MORE) */
const UI={scr:'menu',ready:false,sh:true,bare:false,stS:false,hm:true}; /* v2.53: hm = the screen was opened from HOME (a plain header, no league menu); a league screen sets it false */
/* v4.53 (#126 5): a play name in title case keeps its short forms (QB Sneak, 2TE Mesh, PA Boot) */
const plTitle=s=>String(s||'').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).replace(/\b(Qb|Rb|Wr|Te|Pa|Td|Fg|Xp|Ot|Rpo|Ii|Iii)\b/g,m=>m.toUpperCase()).replace(/\b(\d+)(te|wr|rb)\b/gi,(m,a,b)=>a+b.toUpperCase());
const lyNow=()=>{try{if(typeof TUT!=='undefined'&&TUT.on&&typeof G!=='undefined'&&G&&G.tut)return'casual';   /* v4.68 (#151): the tutorial always shows the CASUAL view */
 return (typeof devOn==='function'&&devOn())?'coach':(typeof styCur==='function'?styCur():'coach')}catch(e){return'coach'}};   /* v4.57 (#135): the play style's layer (sy.js); headless = COACH */
/* v4.90 (#201): ONE TABLE FOR WHAT EACH PLAY STYLE SHOWS. feature: [CASUAL, STANDARD, COACH] (1 = shown). Every screen asks styShows(feature);
   nothing else checks the style (lvCas / lvStd / lvCoach, styHidden / styShow and each style's hide list are gone). The layer is lyNow(): the
   tutorial is always CASUAL, the developer switch counts as COACH, headless (engine.js) answers COACH. A new feature is one row. */
const STY_TABLE={
 /* words and pictures */ plainWords:[1,0,0],beatsLine:[0,1,1],numbers:[0,0,1],levelLine:[1,0,0],
 /* calling plays */ check:[0,1,1],motion:[0,0,1],readOrder:[0,0,1],lastCallStrip:[0,1,1],sugFirst:[1,0,0],simpleFourth:[1,0,0],kickNotes:[0,1,1],autoKickNow:[1,0,0],
 /* CASUAL game feel (v4.91, #206) */ downBox:[1,0,0],resultSlide:[1,0,0],beat:[1,0,0],oneTarget:[1,0,0],runBtn:[1,0,0],scrTip:[1,0,0],driveField:[1,0,0],impact:[1,0,0],
 /* scouting and tips */ scouting:[0,1,1],halfTips:[0,1,1],tdShow:[1,1,0],
 /* playbook */ book:[1,1,1],bookOptions:[0,1,1],bookLevels:[0,1,1],designer:[0,1,1],pbtodo:[0,1,1],
 /* league, upgrades, SETTINGS > PLAY without MORE */ shortPlay:[1,0,0], credits:[0,1,1],upmath:[0,1,1],
 /* first-time tips, presentation, training */ firstTips:[1,0,0],quickFirstGame:[1,0,0],allDefenses:[0,0,1],
 /* settings rows a style sets for you */ to:[0,1,1],dt:[0,0,1],dc:[0,1,1],dfx:[0,1,1]};
const STY_COL={casual:0,standard:1,coach:2};
let styPad=()=>false;   /* v6.48 (#768): the controller's buttons are on the screen (osc.js): CHECK is on Y there in CASUAL too */
let styGo=()=>false;   /* v6.65 (#851): GRIDIRON can send a man in motion now (pbt.js): then CHECK has MOTION in every play style */
const styShows=f=>{const r=STY_TABLE[f];if(f==='check'&&styPad()||f==='motion'&&styGo())return true;if(!r)return true;return !!r[STY_COL[lyNow()]??2]};
let TAP_T=0;   /* v4.53 (#126 1): when a banner or sheet last closed; field taps in the next 0.5 s don't snap or throw (p4-loop.js) */
function show(id){   /* v4.86 (#197): closing HOME, the share card, the play window and HOW TO PLAY on a screen change is the screen manager's (scrm.js) */
 try{if(id)usgScr(id)}catch(e){quiet('p1:show',e)}const el=SHM[id]||id;const was=UI.scr;['menu','hub','post','season','stand','book','half','exh','pd','pcs','dcs','coach','ros','gset','ol','ofs'].forEach(s=>$(s).classList.toggle('on',s===el));UI.scr=id||'';if(id==='hub'||id==='stand'||id==='coach'||id==='ros'){UI.hm=false;try{HS.home=false}catch(e){quiet('p1:show',e)}}else if(id==='menu')UI.hm=true;if(el!=='menu')czShClose(true);lnShown(el);if(id!=='stand')UI.stS=false;UI.sh=SHD.has(id);UI.bare=UI.sh&&UI.stS;shDraw();if(UI.ready)fit();try{nvBar();nvUpdNote()}catch(e){quiet('p1:show',e)}try{if(OL.on)olBarSync()}catch(e){quiet('p1:show',e)}try{if(typeof ckDraw==='function')ckDraw()}catch(e){quiet('p1:show',e)}try{if(id==='menu'||id==='xex'||id==='help')trnCleanup()}catch(e){quiet('p1:show',e)}   /* v4.11: CHECK never stays over another screen (it showed over CALL A PLAY in v4.09) */
 try{if(id&&id!==was){const e=$(el);if(e)e.scrollTop=0;const sc2=document.scrollingElement;if(sc2)sc2.scrollTop=0}}catch(e){quiet('p1:show',e)}
 try{TAP_T=performance.now()}catch(e){quiet('p1:show',e)}
 try{if(typeof motBtn==='function')motBtn();if(typeof ckDraw==='function')ckDraw()}catch(e){quiet('p1:show',e)}}   /* v4.52 (#125): a sheet opening or closing re-checks MOTION and CHECK at once (the frame loop doesn't run their update while a sheet is up) */   /* v3.97: every screen opens at the top when it is switched to (bulletin #31) */

function renderHub(){
 try{pdaRetry()}catch(e){quiet('p1:renderHub',e)}   /* v3.48: queued play data goes when the hub opens online */
 if(typeof xoOn==='function'&&xoOn())return xoDraw();   /* v2.60: a Full league in its offseason (or on the depth chart screen) */
 if(S.over&&!S.lnk)return showSeasonEnd();   /* v3.03: a league whose season is over for my team (eliminated, missed the playoffs, champion) opens on SEASON END, not on the hub (the hub looks for a next opponent and there is none: the league card did nothing) */
 if(S.lg)return lgHub();
 $('hub').innerHTML=hbHub();show('hub');bkNag()}
/* ---------- exhibition game (v1.52): one game against any opponent, nothing counts ---------- */
let EXH=null;const EXS={team:null,name:null,lvl:5,site:true};
function openExh(){
 const x=EXS,L=S.lg;
 if(L){if(x.team==null||x.team===L.me||!L.teams[x.team])x.team=pick(L.teams.filter(t=>t.id!==L.me)).id}
 else if(!x.name)x.name=pick(OPPN);
 const pick1=L?`<select id="exT" style="min-width:24em">${L.teams.filter(t=>t.id!==L.me).map(t=>`<option value="${t.id}" ${t.id===x.team?'selected':''}>${hmEsc(t.name)} (OFF ${t.off.toFixed(1)} DEF ${t.def.toFixed(1)})</option>`).join('')}</select>`
  :`<select id="exN" style="min-width:14em">${OPPN.map(n=>`<option ${n===x.name?'selected':''}>${n}</option>`).join('')}</select><span class="sm">${sc(`STRENGTH:`)}</span><button class="btn xs alt" data-ex="lv-1">-</button><span class="sm">${x.lvl}</span><button class="btn xs alt" data-ex="lv1">+</button>`;
 $('exh').innerHTML=`<h1 class="mh">SCRIMMAGE</h1><div class="sm">${sc(`ONE GAME, NO EFFECT ON YOUR RECORD, CREDITS OR SCHEDULE`)}</div>
 <div class="card" style="flex:none;width:100%;max-width:40em"><h3>OPPONENT</h3><div class="row">${pick1}<button class="btn xs alt" data-ex="rnd">RANDOM</button></div><div class="row" style="margin-top:.9em">${persBtn('ex','data-ex="pers"')}</div>${scoutHtml(persRec(PERS.ex))}</div>
 <div class="card" style="flex:none;width:100%;max-width:40em"><h3>GAME SETTINGS</h3><div class="row"><span class="sm">${sc(`SITE:`)}</span>${[[true,'HOME'],[false,'AWAY'],[null,'NEUTRAL']].map(([v,t])=>`<button class="btn xs ${EXS.site===v?'sel':'alt'}" data-ex="s${v}">${t}</button>`).join('')}</div>
 <div class="sm" style="margin-top:.5em">${sc(`LEAGUE SETTINGS: LEVEL ${DIFF()} - ${S.qLen}S. CHANGE THEM IN SETTINGS.`)}</div></div>
 ${typeof bqRow==='function'?'<div class="stg">'+bqRow()+'</div>':''}${gsRow()}<div class="row"><button class="btn" data-ex="go">KICK OFF</button></div>`;   /* v4.24: CAMERA SIDE | BEHIND QB */ /* v2.01: no BACK, the nav is the way out */
 show('exh')}
function exhMake(){const x=EXS,L=S.lg;
 if(L){const t=L.teams[x.team];return{name:t.name,off:t.off,def:t.def,col:t.col,uni:lgUni(t),id:t.id}}
 return mkOpp(x.name,x.lvl)}
$('exh').onchange=e=>{const el=e.target;if(el.id==='exT')EXS.team=+el.value;else if(el.id==='exN')EXS.name=el.value};
$('exh').onclick=e=>{const b=e.target.closest('button');if(!b)return;const v=b.dataset.ex;if(!v)return;
 if(v==='pers'){persStep('ex');openExh();return}
 else if(v==='go')gsAsk(()=>{n3Start(()=>{EXH={o:exhMake(),home:EXS.site,psty:persEx(),eng:n3Eng()};startGame()})})
 else{if(v==='rnd'){EXS.team=null;EXS.name=S.lg?null:pick(OPPN)}
  else if(v[0]==='l'&&v[1]==='v')EXS.lvl=clamp(EXS.lvl+ +v.slice(2),1,10);
  else if(v[0]==='s'&&v.length>1)EXS.site=v==='strue'?true:v==='sfalse'?false:null;
  openExh()}};
/* ---------- roster (v1.46): upgrade individual players ---------- */
const ROS_DEF=()=>{const n=S.names;return[
 {h:'QUARTERBACK',who:n.qb,st:[['qb.arm','ARM STRENGTH',v=>'Arm: throws up to '+Math.round(28+3*v)+' yards'],['qb.acc','ACCURACY',v=>'Throws land closer to the target']]},
 {h:'WR 1 (TOP)',who:n.wr[0],st:[['wr.0.spd','SPEED',v=>'RUNS '+(7.6+.34*v).toFixed(1)+' YARDS A SECOND'],['wr.0.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'WR 2 (BOTTOM)',who:n.wr[1],st:[['wr.1.spd','SPEED',v=>'RUNS '+(7.6+.34*v).toFixed(1)+' YARDS A SECOND'],['wr.1.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'WR 3 (SLOT)',who:n.wr[2],st:[['wr.2.spd','SPEED',v=>'RUNS '+(7.6+.34*v).toFixed(1)+' YARDS A SECOND'],['wr.2.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'TIGHT END',who:n.te,st:[['te.spd','SPEED',v=>'RUNS '+((7.6+.34*v)*.93).toFixed(1)+' YARDS A SECOND'],['te.cat','CATCHING',v=>'BETTER ODDS ON TIGHT CATCHES']]},
 {h:'KICKER',who:n.k,st:[['k.acc','ACCURACY',v=>'SMALLER MISS SPREAD'],['k.rng','RANGE',v=>'KICKS UP TO '+(40+3.5*v).toFixed(0)+' YDS']]}]};
const roGet=(o,p)=>p.split('.').reduce((a,k)=>a[k],o);
$('hub').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.pers==='cl'){persStep('cl');renderHub();return}
 if(b.dataset.act==='play')gsAsk(()=>lgEngGo(()=>S.lnk?lnPlayGo():S.lg?foPlay():startGame()));   /* v2.33: a linked league plays through lk.js */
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
function newSeason(){try{gameReset()}catch(e){quiet('p1:newSeason',e)}if(S.lg)return lgNewSeason();   /* v4.88 (#199): the last game's state goes before a new season */bxFold(S);S.season++;S.week=0;S.w=S.l=S.t=0;S.phase='reg';S.round=0;S.over=null;S.sched=genSched(S.season);S.credits+=CR_EARN.season;S.last='';save();renderHub()}
function showSeasonEnd(){if(S.lg)return lgSeasonEnd();SOV.show()}   /* v6.07: the page is sov.js */

/* ===== text.js ===== */
/* ---------- v5.78 (#448): THE GAME'S LONG TEXTS, AND THE TEXT PACK ----------
   HOW TO PLAY, the STADIUM controls, HOW RANKED WORKS, the guided first drive, one-time tips and the coach's fixed notes, each under a key. Everything that shows one asks tx(key) or txh(key).
   A TEXT PACK (packs/text/current.json, packs.js) can change any of them, and add or change What's new lines, with no game version: {v:1, text:{key: "words"}, news:{"5.81":["line"]}}. A key the pack doesn't have, or
   a text that fails the check (txtCheck), shows the game's own words below. Button labels and short words on the field stay in the code.
   IN A TEXT: {name} = a value the game puts in (a pack may use only the ones the game's own text has); {key:words} = shown only with a keyboard; **words** = bold. No HTML: a pack's text is always shown as plain text. ---------- */
const TXB={
 /* HOW TO PLAY */
 "how.bullet":". For a bullet, fast and flat: pull, tap BULLET or your other thumb{key:, OR PRESS B}, let go.",
 "how.pass":"Drag the QB back and let go. Pull away from where you want the ball to go. The ring shows where it lands: green = open, yellow = tight, red = covered. To cancel, let go near where you started. To scramble, hold another finger anywhere else: the QB runs toward it; flick it to juke{key: (OR ARROW KEYS TO MOVE, SPACE TO JUKE)}. The numbers are your receivers: tap one to throw to him{key: (OR PRESS 1-5 ON A KEYBOARD)}{bullet}",
 "how.run":"Tap the RB, then swipe up or down to steer and keep your finger down. Tap the JUKE button{key: (OR SPACE)} to dodge. Tap the corner button{key: (OR PRESS C)} for PLAY CALL; your call stays until you change it. Defenses can slant their line now: if they keep beating you to one side, run the other way. QB SNEAK is the surest yard in football, but a stacked line can stop it. New players get a box count before RUN PLAYS and a heads-up when the defense might slant; after every run you see if their line slanted into it or away.",
 "how.kick":"Pull down from anywhere: pull farther for more power. Straight down aims straight; pull sideways to aim (pulling left aims right). The wind arrow shows how the wind pushes the ball. After a touchdown: kick for 1 point or go for 2.",
 "how.fourth":"Tap the corner button: punt, field goal (only when in your kicker's range) or go for it. The % is for a good kick. Past midfield, punt short drops the ball inside their 14 with no return. Hold the pull too long and the kick can be blocked. The defense sometimes sends everyone: a fake beats that. You can also drag the QB or tap the RB to go for it. In the last 30 seconds of a half you can kick a field goal on any down.",
 "how.defense":"When the other team has the ball the computer plays the drive. Turn on CALL YOUR DEFENSE in SETTINGS to pick a scheme before each drive. When you defend every snap (DEFENSE ONLY, or a friend online), slant your line to guess where the run is going.",
 "how.gap":"On an inside run, tap a gap between your linemen before the snap to pick the hole. The RUN box on the carrier snaps it.",
 "how.check":"Before the snap, CHECK changes the play at the line: FLIP it to the other side, RUN or HOT, or SWAP TO one of the suggested plays. A check lasts one down.",
 "how.motion":"Before the snap, MOTION{key: (OR PRESS M)} sends your slot a few yards across. If a defender follows him, it is probably man; if the defense shifts, zone. Then CHECK > SWAP to the play that beats it.",
 "how.calldef":"With CALL YOUR DEFENSE on (SETTINGS), you pick the scheme before each of their drives. AUTO is the computer's suggestion; the i on a card says what it stops and what beats it.",
 "how.phone":"HOLD YOUR PHONE SIDEWAYS. IF THE GAME ASKS YOU TO TURN IT AND NOTHING HAPPENS, TURN OFF THE ROTATION LOCK IN CONTROL CENTER.",
 "how.linked1":"A LINKED LEAGUE IS A LEAGUE YOUR COMMISSIONER RUNS FOR SEVERAL FRIENDS. MY LEAGUES, JOIN A FRIEND'S LEAGUE: TYPE THE 5-DIGIT CODE, PICK AN OPEN TEAM.",
 "how.linked2":"PLAY YOUR GAME AS USUAL. WHEN IT ENDS THE RESULT IS SENT TO THE COMMISSIONER. NO CONNECTION: IT WAITS ON YOUR DEVICE AND IS SENT LATER. THE LEAGUE MOVES ON WHEN THE COMMISSIONER MOVES IT, AND HIS RESULT IS THE REAL ONE.",
 "how.linked3":"UPGRADES YOU BUY GO TO YOUR TEAM IN THE CLOUD. LEAVE LEAGUE FREES YOUR TEAM AND KEEPS THE LEAGUE ON THIS DEVICE AS A LOCAL LEAGUE.",
 "how.start":"**NEW LEAGUE:** pick a size and your team, then START LEAGUE. Your leagues are on MY LEAGUES.",
 "how.week":"PLAY GAME: play it yourself. SKIP GAME: the computer plays it. Left a game halfway? Your league offers RESUME GAME. You earn credits after every league game: spend them on TEAM, UPGRADES.",
 "how.scrim":"One game, just for fun: pick a league (one of yours, or a new pro or college one), your team and the opponent. It doesn't count and is not saved. You can also play a friend.",
 "how.formats":"**Standard league:** every team has 23 real starters who grow, age and retire. **Full league:** 40 players a team, and every offseason has a draft and free agency. Play each week or skip it. The best teams make the playoffs.",
 "how.install":"On iPhone: Safari, Share, Add to Home Screen. On Android or a computer: Chrome's menu, Install. The game updates itself.",
 "how.problem":"Problems? SETTINGS, ACCOUNT, SEND REPORT.",
 /* HOW TO PLAY's six lessons (htp.js), for the way you play */
 "less.pass":"Drag the QB back and let go. The ring shows where it lands.",
 "less.pass.pull":"Pull back from the QB, then let go. The ball goes the other way.",
 "less.pass.btn":"Tap the button with your man's letter.",
 "less.pass.pad":"A snaps. Then press your man's button.",
 "less.pass.npad":"A snaps. Then press your man's button. Hold RT as you let go for a lob.",
 "less.quick":"Tap a receiver to throw to him right away.",
 "less.quick.new":"Tap a receiver's tag to throw to him right away.",
 "less.quick.pad":"Press his button right after the snap, before the rush gets there.",
 "less.run":"Tap the running back, then swipe up or down to steer.",
 "less.run.btn":"Tap RUN, then swipe up or down to steer.",
 "less.run.new":"Drag on the left to steer. Tap the right side to juke.",
 "less.run.pad":"X runs it. Steer with the left stick, RT jukes.",
 "less.run.npad":"X makes it a run. Steer with the left stick, A jukes.",
 "less.run.xpad":"X, until a run comes up. Steer with the left stick, A jukes.",
 "less.call":"Tap PLAY CALL to pick a play, or snap to run the suggested one.",
 "less.call.pad":"VIEW opens the plays, or press A to run the suggested one.",
 "less.call.npad":"B opens the plays, or press A to run the suggested one.",
 "less.kick":"Pull down to kick. Pull sideways to aim, and watch the wind.",
 "less.kick.new":"Drag back and let go to kick. Pull sideways to aim, and watch the wind.",
 "less.kick.auto":"Kicks and punts play by themselves. Tap to skip to the result.",
 "less.kick.pad":"Hold A for power, the left stick aims. Let go to kick.",
 "less.kick.npad":"A snaps. Pull the left stick down for power, left or right to aim, then A.",
 "less.fourth":"Tap the corner button: punt, field goal or go for it.",
 "less.fourth.npad":"Y: punt, field goal or go for it.",
 "less.fourth.xpad":"B opens the plays, with the kicks first. Or press A and go for it.",
 /* STADIUM: THE CONTROLS (HOW TO PLAY and the first STADIUM game) */
 "st.c1":"**Snap:** tap A. X makes it a run, B opens the plays.",
 "st.c1x":"**Snap:** tap A. X is CHECK, another play. B opens the plays.",
 "st.c1pull":"**Snap:** touch the circled player.",
 "st.c2pull":"**Throw:** pull back from the QB, then let go.",
 "st.c2buttons":"**Throw:** tap a receiver's button. Hold it for a lob.",
 "st.c2pick":"**Throw:** tap a receiver's button. Deep throws are lobs.",
 "st.c2slide":"**Throw:** tap a receiver's button. Slide up for a lob.",
 "st.c2hbul":"**Throw:** tap a receiver's button. Hold it for a bullet.",
 "st.c3":"**Run:** drag on the left to steer. Tap the right side to juke.",
 "st.k1":"**Snap:** Space.",
 "st.k2":"**Throw:** 1 to 5, or click a receiver.",
 "st.k3":"**Run:** arrows steer, Space jukes.",
 "st.snap":"Tap SNAP, or touch the QB: the same finger then aims the throw. SNAP works while the men are still walking up.",
 "st.snappull":"Touch the circled player: the QB on a pass, the runner on a run. On a pass the same finger then aims the throw. It works while the men are still walking up. A tap on a receiver snaps and throws to him.",
 "st.pull":"**PULL:** press on the QB or the right side and drag away from where the ball should go; let go to throw. Tap with your other thumb for a bullet.",
 "st.buttons":"**BUTTONS:** tap {buttons} for a bullet, hold it for a lob; the tags show the same letters.",
 "st.btnpick":"**BUTTONS:** tap {buttons}: a short throw is a bullet, a deep one a lob; the tags show the same letters.",
 "st.btnslide":"**BUTTONS:** tap {buttons} for a bullet, slide up off the button for a lob; the tags show the same letters.",
 "st.btnhbul":"**BUTTONS:** tap {buttons} to throw, hold it for a bullet; the tags show the same letters.",
 "st.tag":"You can also tap a receiver's tag.",
 "st.move":"Drag on the left side to move the QB and steer the runner. Tap the right side to juke.",
 "st.choices":"CAMERA and THROWS are in the game's MENU, and in SETTINGS. BY CAMERA uses PULL with the SIDE and PIXEL VIEW cameras and BUTTONS behind the QB, or lock PULL or BUTTONS.",
 "st.keys":"Space snaps. 1 to 5 throw to that receiver (Shift for a lob); before the snap they change his route. Arrows or WASD move the QB, then steer the runner. Space or J jukes. V turns the camera.",
 "st.mouse":"Click a receiver's tag to throw to him, or drag to aim a lob where you let go.",
 "st.pad2":"A snaps, also while a man is in motion. X is CHECK: your call, one that beats man, one that beats zone, a run. Y is FORMATION: the same idea lined up another way, held it flips the play. LB sends a man in motion. B opens the plays, on 4th down the kicks too. VIEW turns the camera. Hold RB and press a receiver's button (LB for the back) to change his route. Then {buttons} throw to that receiver: tap for a bullet, hold to lock on, hold RT as you let go for a lob, double-tap for a pump fake. The left stick moves and steers, A jukes on a run; until he is at the line X and B pick the hole. START is the menu.",
 "st.pad":"A snaps. X makes it a run, B opens the plays, Y kicks on 4th down and opens CHECK on the others. D-pad left or right swaps the play, up or down opens CHECK. Hold RB and press a receiver's button (LB for the back) to change his route. Then {buttons} throw to that receiver: tap for a bullet, hold to lock on, hold RT as you let go for a lob, double-tap for a pump fake. The left stick moves and steers, A jukes on a run. A goes on after a result. START is the menu.",
 "st.fun":"With FUN on (SETTINGS, MORE), swipe on a run: forward is a stiff arm, back is a spin.",
 "st.fungrab":"Tap while your pass is in the air and the receiver goes for it.",
 "st.kickauto":"No kicks to watch: you see the result at once. To kick and run the returns yourself, set Kicks to AIM in SETTINGS > CONTROLS.",
 "st.kicktouch":"Drag back and let go to kick. On their punt: tap to start, tap for a fair catch, then drag to run and tap to juke.",
 "st.kickkeys":"Space snaps, the arrows set power and aim, Space kicks. On their punt: Space to start, Space for a fair catch, the arrows run, Space jukes.",
 /* HOW RANKED WORKS */
 "rank.up":"Win and go up|A big win gives more points.",
 "rank.down":"Lose and go down|The first loss after a rank up can't drop you a rank.",
 "rank.rivals":"The rivals get better as you climb|Both teams are even. Only the rival's skill changes.",
 "rank.leave":"Leaving counts as a loss|By 20 points. It doesn't count before your first snap, or in the first minute at 0-0. A tie goes to overtime.",
 "rank.end":"Then ratings above 500 move halfway back to 500. You keep all you opened.",
 /* THE GUIDED FIRST DRIVE */
 "first.pass":"Drag the QB back and let go.",
 "first.quick":"Or tap a receiver to throw right away.",
 "first.run":"Tap the running back, then swipe up or down to steer.",
 "first.run.btn":"Tap RUN, then swipe up or down to steer.",
 "first.call":"Tap PLAY CALL to pick a play, or just snap and the suggested play runs.",
 "first.xp":"Pull down to kick. Pull sideways to aim.",
 "tut.pad.pass":"Press A to snap. Then press the button on a receiver to throw to him.",
 "tut.pad.run":"Press X to run. Then steer with the left stick.",
 "tut.pad.call":"Press VIEW to pick a play, or A to snap the suggested one.",
 "tut.pad.xp":"Hold A for power and let go to kick. The left stick aims.",
 "tut.pad.pat":"Press A to kick for 1 point, B to go for 2.",
 "tut.pad.d4":"4th down: press VIEW for the choices. The yellow one is suggested.",
 "tut.key.pass":"Press P to snap. Then press 1 to 5 to throw to that receiver.",
 "tut.key.run":"Press R to run. Then steer with the up and down arrows.",
 "tut.key.call":"Press C to pick a play, or P to snap the suggested one.",
 "tut.key.xp":"Pull down with the mouse to kick. Pull sideways to aim.",
 "tut.key.pat":"Press 1 to kick for 1 point, 2 to go for 2.",
 "tut.key.d4":"4th down: press C for the choices. The yellow one is suggested.",
 /* ONE-TIME TIPS */
 "tip.scout":"Every team defends its own way. Check the scouting line.",
 "tip.motion":"MOTION: if a defender follows him, it's man. If they shift, it's zone. Then CHECK > SWAP.",
 "tip.hot":"BLITZ! Your HOT receiver broke off: throw it now.",
 "tip.robber":"A robber sat on your first read. Look to #2.",
 "tip.rotate":"The safety rotated to your trips. The backside is open.",
 "tip.blitz":"They're sending extra rushers! A quick throw or a screen works well.",
 /* COACH'S NOTE */
 "note.rot.good":"They rotated to your trips, and you went backside.",
 "note.rob.good":"You read past the robber to your #2 and #3 reads.",
 "note.rob.bad":"A robber sat on your first read and took it away. When the middle defender jumps #1, look to #2.",
 "note.rot.bad":"They rotated to your trips and your throws to that side went nowhere. When the safety rotates over, throw backside.",
 "note.tell.good":"You read their blitz and beat it.",
 "note.tell.bad":"They showed blitz and got there. When a defender walks up into a gap, check to a screen or HOT.",
 "note.bluff.bad":"They showed blitz and backed out, and your check lost yards. If both safeties stay deep, it may be a bluff.",
 "note.crowd.bad":"They crowded the line with linebackers and your runs went nowhere. When they crowd, try play-action.",
 "note.safety.bad":"You threw a pick in front of a safety cheating up. When he creeps up, go deep over him.",
 "note.corner.bad":"You threw a pick near a corner cheating inside. When he cheats in, throw outside or deep on him."
};
const TXP={t:{},news:{}};
/* the words of a key, the values put in. K = what {key:...} shows (HOW TO PLAY's own rule), else it is left out */
function tx(k,V,K){const t=TXP.t[k]||TXB[k]||'';return t.replace(/\{key:([^}]*)\}/g,(m,a)=>K?K(a):'').replace(/\{([a-z]+)\}/g,(m,a)=>V&&V[a]!=null?String(V[a]):'')}
/* the same, ready for the page: plain text made safe, **bold** */
const txh=(k,V,K)=>tx(k,V,K).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
/* what a pack file says -> what the game uses (pure; tests/packs-check.js runs it too) */
function txtCheck(o,B){const bad=[],text={},news={},R={ok:false,text,news,bad};if(!o||typeof o!=='object'||o.v!==1){bad.push('v is not 1');return R}
 const line=(s,n)=>typeof s==='string'&&s.trim().length>=2&&s.length<=n&&!/[<`\u0000-\u001f]/.test(s),vars=s=>[...s.matchAll(/\{([a-z]+)(:[^}]*)?\}/g)].map(m=>m[1]);
 for(const k of Object.keys(o.text||{})){const s=o.text[k];if(!(k in B)){bad.push(k+': the game has no such text');continue}if(!line(s,1500)){bad.push(k+': not plain text, or over 1500 letters');continue}
  if(/[{}]/.test(s.replace(/\{([a-z]+)(:[^{}]*)?\}/g,''))||vars(s).some(v=>!vars(B[k]).includes(v))){bad.push(k+': a {value} this text does not have');continue}text[k]=s}
 for(const v of Object.keys(o.news||{}).slice(0,40)){const L=o.news[v];if(!/^\d{1,2}\.\d{2}$/.test(v)||!Array.isArray(L)||!L.length||L.length>8||!L.every(s=>line(s,400))){bad.push('news '+v);continue}news[v]=L.slice()}
 R.ok=true;return R}
function txtUse(o){const r=txtCheck(o,TXB);if(!r.ok)return false;TXP.t=r.text;TXP.news=r.news;return true}
try{if(typeof pkReg==='function')pkReg('text',txtUse)}catch(e){quiet('text:start',e)}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TXB,TXP,tx,txh,txtCheck,txtUse})}catch(e){quiet('text:start',e)}})}catch(e){quiet('text:start',e)}

/* ===== st.js ===== */
/* ----- v3.74 START FROM A SITUATION (developer tool; logic only: no drawing, no page, no storage).
   A situation = {q:1-4|5 (5 = OT), t: seconds left in the quarter, me, op, ball:'me'|'op', at: the ball spot in yards from MY goal line (my 25 = 25, their 25 = 75),
   down:1-4, togo:1-20|'G' (goal), to:{me:0-3,op:0-3}, ot: true = tied at the end of the 4th, so the game goes to overtime}.
   sitNorm clamps it; sitApply writes every field the late-game code reads onto a freshly started game G (clock, half, quarter scores, possession, spot, down, first-down line, timeouts);
   sitStartSpot says how the game resumes. The screen (xh.js) and the start (p2.js startGame) call these. ----- */
let SIT_GO=null;   /* set by the form (or __pp.startSit) right before startGame; startGame takes it and clears it */
const SIT_PRESETS=[
 ['2MIN','TWO-MINUTE DRILL',{q:4,t:120,me:17,op:20,ball:'me',at:25,down:1,togo:10,to:{me:3,op:3}}],
 ['LASTFG','LAST PLAY FG',{q:4,t:5,me:20,op:22,ball:'me',at:75,down:4,togo:5,to:{me:0,op:0}}],
 ['GOAL','GOAL LINE',{q:2,t:30,me:7,op:7,ball:'me',at:98,down:3,togo:'G',to:{me:1,op:1}}],
 ['HOLD','HOLD THE LEAD',{q:4,t:60,me:24,op:20,ball:'op',at:70,down:1,togo:10,to:{me:2,op:3}}],
 ['OT','OVERTIME',{q:4,t:0,me:21,op:21,ball:'me',at:25,down:1,togo:10,to:{me:0,op:0},ot:true}]];
const sitCl=(v,a,b,d)=>{v=Math.round(+v);return isFinite(v)?Math.max(a,Math.min(b,v)):d};
function sitNorm(o,qLen){o=o||{};const ql=Math.max(5,qLen|0||90),q=sitCl(o.q,1,5,4),ot=!!o.ot,at=sitCl(o.at,1,99,25),goal=o.togo==='G'||o.togo==='GOAL';
 const to=o.to||{};
 return{q,t:ot?0:sitCl(o.t,q===5?0:5,q===5?60:ql,Math.min(120,ql)),me:sitCl(o.me,0,99,0),op:sitCl(o.op,0,99,0),ball:o.ball==='op'?'op':'me',at,down:sitCl(o.down,1,4,1),
  togo:goal?'G':Math.min(sitCl(o.togo,1,20,10),100-at),to:{me:sitCl(to.me,0,3,3),op:sitCl(to.op,0,3,3)},ot}}
/* the game clock (seconds left in the game) for quarter q with t left; OT has its own 60 s */
const sitClock=(f,ql)=>f.q===5?f.t:(4-f.q)*ql+f.t;
function sitApply(G,f){const ql=G.qLen;
 G.clock=sitClock(f,ql);G.ot=f.q===5;G.half=f.q>=3;
 G.me=f.me;G.op=f.op;G.qs={me:[0,0,0,0,0],op:[0,0,0,0,0]};G.qs.me[0]=f.me;G.qs.op[0]=f.op;   /* all the points in the 1st quarter, so the box score adds up */
 G.to={me:f.to.me,op:f.to.op};G.ro=0;G.roP=0;G.bd=0;G.rev=null;G.toAsked=null;G.sit=1;
 if(f.ball==='me'){G.los=f.at;G.down=f.down;G.fd=f.togo==='G'?100:Math.min(100,f.at+f.togo);G.poss='me'}else{G.poss='opp'}   /* v4.57 (inv.js R6): 'opp', the value the rest of the game uses (was 'op') */
 return G}
/* how the game goes on: {k:'me'} a snap of mine, {k:'op',start} their drive from their own yard line, {k:'ot'} time is up and tied: overtime */
function sitStartSpot(f){if(f.ot)return{k:'ot'};return f.ball==='me'?{k:'me'}:{k:'op',start:100-f.at}}
/* the spot as the form shows it: "MY 25" / "THEIR 35" / "50" */
const sitSpot=at=>at===50?'50':at<50?'MY '+at:'THEIR '+(100-at);
const sitClk=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');

/* ===== sl.js ===== */
/* ----- v3.76 DEFENSIVE LINE SLANTS (owner, Dec 11): the run game's guessing game. Logic only: no drawing, no page, no storage.
   G.slant = -1, 0 or +1 on the field's y axis, set before the snap: by the computer's defense against my offense (slantPick), by me in DEFENSE ONLY or on the online defense phone (the SLANT chip),
   or from the defense phone's pick online. At the snap the line steps that way (p2.js): a run into the slant meets a line that holds its blocks longer (blocks x SLANT.into),
   a run away from it finds the line slanted out of the play (x SLANT.away) and the linebackers a step late (+SLANT.lbw s). A pass with a slant gives the QB SLANT.pass s more (the line recovers).
   G.slant is cleared after every snap. ----- */
const SLANT={dy:1,into:.6,away:1.5,lbw:.3,pass:.15,slide:5,slideT:.2};
/* the side of a run: the hole against the ball, on y; 0 = straight at the ball */
const slSide=(holeY,ballY)=>Math.abs(holeY-ballY)<.5?0:Math.sign(holeY-ballY);
/* the computer's slant against my offense. s = {down, need, los, clock, qLen, half, ot, me, op, rsd: my last run sides (newest last), hard: the top two levels}; r() = a random number 0..1 (the game's own draw). */
function slantPick(s,r){
 const q=s.qLen,hc=s.ot?s.clock:(s.half||s.clock<=2*q?s.clock:s.clock-2*q);
 if(!s.ot&&hc<=q*2/3&&s.me<s.op)return 0;   /* never in the last 2 minutes of a half when my offense is trailing */
 const likely=(s.down===1&&s.need>=10)||(s.down===2&&s.need<=4)||(s.down>=3&&s.need<=2)||s.los>=95;
 if(r()>=(likely?.45:.15))return 0;
 const L=(s.rsd||[]).slice(-3),a=L[L.length-1],b=L[L.length-2];
 let side=0;
 if(L.length>=2&&a&&a===b)side=a;   /* my last 2 runs went to the same side */
 else if(s.hard){for(const v of[-1,1])if(L.filter(x=>x===v).length>=2)side=v}   /* the top two levels: 2 of my last 3 */
 if(side)return r()<.65?side:-side;   /* toward my habit 65% of the time */
 return r()<.5?-1:1}
/* online: the slant rides on the defense call, as one letter after the scheme id (the room rules allow 8 letters and digits; the longest id is 6), so no rules change */
const slEnc=(id,sl)=>String(id||'').slice(0,7)+(sl<0?'L':sl>0?'R':'');
function slDec(d){d=String(d||'');const m=/^(.*?)([LR])$/.exec(d);return m?{id:m[1],sl:m[2]==='L'?-1:1}:{id:d,sl:0}}

/* ----- v3.79 READING THE RUN (logic only). rbBox: the defenders in the run-blocking box (within RBK.box yards of the line, RBK.wide of the ball sideways), split at the ball's y into
   the offense's LEFT and RIGHT (the recap's convention, rcSide: driving left (FLIP) the offense's right hand is the top of the screen). A defender exactly on the ball counts for neither side. ----- */
function rbBox(defs,los,by,flip,box,wide){let n=0,l=0,r=0;for(const d of defs||[]){if(d.x-los>box||Math.abs(d.y-by)>wide)continue;n++;if(Math.abs(d.y-by)<1e-6)continue;const top=d.y<by;if(top===!flip)l++;else r++}return{n,l,r}}
/* the side my last 2 runs went (PC.rsd keeps y-signs), as the offense's LEFT/RIGHT now; null when they differ */
function rsdSide(rsd,flip){const L=(rsd||[]).slice(-2);if(L.length<2||!L[0]||L[0]!==L[1])return null;return(L[0]<0)===!flip?'LEFT':'RIGHT'}
/* the recap line about the slant: who = 'off' (my run) or 'def' (I called the slant); w = 'SLANT INTO' or 'SLANT AWAY' */
function slRecap(w,who){if(w!=='SLANT INTO'&&w!=='SLANT AWAY')return'';const into=w==='SLANT INTO';return who==='def'?(into?'Your slant guessed right.':'Your slant guessed wrong.'):(into?'Their line slanted into your run.':'Their line slanted away. Good call.')}

/* ===== tn.js ===== */
/* ----- v3.88 THE COMPUTER READS YOUR TENDENCIES (owner, Dec 11; claude/pixel-pigskin-prompt-tendency-reading.md). Logic only: no drawing, no page, no storage.
   A per-game book of what the player calls, by situation. Kept on G only (G.tnO = my offense calls, G.tnD = my defense calls in DEFENSE ONLY); a new game starts it empty.
   SITUATIONS: 1st & 10 ('1'), 2nd & short 1-4 ('2s'), 2nd & long 7+ ('2l'), 3rd/4th & short 1-3 ('3s'), 3rd/4th & long 7+ ('3l'), red zone inside the 20 ('rz'),
   two-minute = the last 2:00 of a half ('2m'). One snap can be in two (red zone and 3rd & long): it is logged in both.
   EACH SITUATION: w[type] = weights (every new snap there multiplies the old ones by TN.fade and adds 1), last = the last 3 types. Break a habit and the read fades within 3 or 4 snaps.
   OFFENSE TYPES (the counter chart's rows): SHORT (quick game and sideline outs), MIDDLE, LONG, SCREEN, RUN; plus MAX (a max-protect pass), kept apart.
   DEFENSE FEATURES (DEFENSE ONLY): BLITZ (5+ rushers), TWO (two-high), MAN, ZONE, PREVENT.
   A READ: weight 3+ and one type 55%+; at the top two levels also 2 of the last 3 in the situation. ----- */
const TN={fade:.8,minW:3,share:.55,samp:60};
const TN_NAMES={'1':'1ST & 10','2s':'2ND & SHORT','2l':'2ND & LONG','3s':'3RD DOWN AND SHORT','3l':'3RD & LONG',rz:'THE RED ZONE','2m':'THE TWO-MINUTE DRILL'};
/* the situations of a snap. s = {down, togo, los, hr} (hr = seconds left in the half) */
function tnSits(s){const o=[],d=s.down|0,t=s.togo;
 if(d===1&&t>=10)o.push('1');else if(d===2&&t<=4)o.push('2s');else if(d===2&&t>=7)o.push('2l');else if(d>=3&&t<=3)o.push('3s');else if(d>=3&&t>=7)o.push('3l');
 if(s.los>=80)o.push('rz');if(s.hr!=null&&s.hr<=(s.qLen||90)*2/3)o.push('2m');   /* v4.42 (#101): the two-minute drill = the last 2/3 of a quarter */return o}
/* the offense type of a play: kind = 'run' or playType's word (QUICK, MIDDLE, DEEP, SIDELINE, SCREEN, RUN) */
const tnOffType=(kind)=>kind==='run'||kind==='RUN'?'RUN':kind==='DEEP'?'LONG':kind==='MIDDLE'?'MIDDLE':kind==='SCREEN'?'SCREEN':'SHORT';
/* log one snap: book (G.tnO or G.tnD), sits, the types it counts as (an offense snap is one type, a defense call several features) */
const tnFade=()=>{try{return TN.fade-RKB.fade*rkB()}catch(e){return TN.fade}},tnMinW=()=>{try{return TN.minW-RKB.minW*rkB()}catch(e){return TN.minW}};   /* v5.18 (#265): the ranked bot reads faster */
function tnLog(book,sits,types){const fd=tnFade();for(const k of sits){const e=book[k]||(book[k]={w:{},last:[],n:0,tw:0});for(const t in e.w)e.w[t]*=fd;e.tw=(e.tw||0)*fd+1;for(const t of types)e.w[t]=(e.w[t]||0)+1;e.n++;e.last.push(types[0]);if(e.last.length>3)e.last.shift()}}
/* the read in one situation: {type, share, w} or null. strong = the top two levels (2 of the last 3 also counts) */
function tnReadSit(e,strong,types){if(!e)return null;const W=e.tw||types.reduce((a,t)=>a+(e.w[t]||0),0);let best=null;   /* W = the snaps' total weight (a defense call has several features) */
 for(const t of types){const v=e.w[t]||0,sh=W?v/W:0;if(W>=tnMinW()&&sh>=TN.share&&(!best||sh>best.share))best={type:t,share:sh,w:W}}
 if(!best&&strong&&e.last.length>=3){const c={};for(const t of e.last)c[t]=(c[t]||0)+1;for(const t in c)if(c[t]>=2&&types.includes(t)){best={type:t,share:c[t]/3,w:W,l3:1};break}}
 return best}
const TN_OFF=['SHORT','MIDDLE','LONG','SCREEN','RUN'];
/* v4.00 PLAY-LEVEL COUNTERS (bulletin #34; claude/pixel-pigskin-prompt-play-counters.md). The tables come from the Bots chat's play matrix
   (claude/pixel-pigskin-play-matrix.md, people-calibrated bot, about 480 dropbacks a cell); Bots regenerates them when plays or defenses change.
   PLAY_HURTS = the 2 defenses each shipped pass play gains the most against (the coach's note and his TRY line only; no defense is called from it). PLAY_COUNTER is out (#893). */
/* v4.71 (Bots #166): SMASH, SPREAD SPOT, TRIPS SNAG, EMPTY SPACING re-measured (16 defenses x 300 games; tite / six not in the 16, dropped for these four) */
/* #706: the red zone plays, measured inside the 10 only (from the 8, 5 and 3, level 5: 300 snaps a defense on PIXEL, 150 on GRIDIRON) */
const tnGr=()=>{try{return typeof pxNew==='function'&&pxNew()}catch(e){return false}};
/* #870, #893 (Dec 30): THERE IS NO LIST OF ANSWERS, on neither engine. A play called again and again is answered by its KIND (tnCounterDef: every call that is good against that kind), so a new or changed play needs no line and no measuring.
   PLAY_COUNTER (78 plays, 3 defenses each) is out: whole games with it, by kind and with no play read at all came out the same, on PIXEL and on GRIDIRON (claude/pixel-pigskin-levels-893.md). */
const tnHasC=nm=>!!tnPlType(nm);
const tnPlType=nm=>{const p=(S&&S.plays||[]).find(q=>q&&q.name===nm)||NFLC.find(q=>q.name===nm);return p&&!p.run&&p.sit!=='end'?tnOffType(playType(p)):null};
const tnPlTest=nm=>tnCounterDef(tnPlType(nm));   /* the test on a scheme, or null */
const tnPlFirst=nm=>{const t=tnPlTest(nm),d=t&&DEF_BASIC.find(s=>{const{R,M}=defRMZ(s);return t(s.fam||DC_FAM[s.id],s.hi|0,R,M)});return d?d.id:'c2'};
const PLAY_HURTS={"2TE MESH":["six","b1"],"2TE POSTS":["c2","t2"],"2TE RB SCREEN":["c0","b1"],"BUBBLE SCREEN":["c0","c1"],"BUNCH CORNER":["b1","six"],"BUNCH L HILO":["c0","six"],"BUNCH L SHOT":["c3","six"],"BUNCH MESH":["c1","six"],"BUNCH SCREEN":["b1","c1"],"COMEBACKS":["under","c3"],"CORNER POST":["c1","t2"],"CURL COMEBACK":["six","b1"],"DAGGER":["c0","six"],"DBL WING DEEP":["c4","c3"],"DBL WING MESH":["under","c0"],"DEEP CROSS":["six","c3"],"DOUBLE POST":["tite","under"],"EMPTY DIG":["six","c1"],"EMPTY SPACING":["c0","c1"],"EMPTY TOSSER":["six","c0"],"FLOOD":["under","t2"],"FOUR VERTS":["tite","c3"],"HEAVY SEAMS":["c1","b1"],"HEAVY SHOT":["under","tite"],"LEVELS":["c1","six"],"MAX LEVELS":["c0","b1"],"MAX POST DIG":["six","c0"],"MAX SHOT":["c2","t2"],"MESH":["under","c0"],"SAIL":["under","c0"],"SMASH":["c1","c2m"],"SPLIT FLARE":["c4","c3"],"SPLIT SCREEN":["b1","c0"],"SPLIT SEAMS":["t2","c2"],"SPLIT SLANTS":["c2","t2"],"SPREAD MILLS":["b1","c0"],"SPREAD SPOT":["b1","c1"],"STACK SHOT":["six","c1"],"STACK SWITCH":["under","tite"],"STACKS MESH":["b1","c1"],"STACKS VERTS":["c4","c0"],"STICK NOD":["c1","b1"],"TE SEAM":["c3","c0"],"TE SHALLOW":["c0","b1"],"TIGHT CROSSERS":["c0","six"],"TIGHT L OVER":["c0","six"],"TIGHT L QUICKS":["2mrat","c0"],"TIGHT RUBS":["c1","c0"],"TIGHT VERTS":["b1","c2"],"TRIPS FLOOD":["c0","t2"],"TRIPS SNAG":["fz","c3"],"TRIPS STICK":["six","c3"],"TRIPS WHEEL":["under","c3"],"TRIPS Y-CROSS":["under","t2"],"TWINS MILLS":["c0","drop8"],"TWINS SWITCH":["under","c0"],"WHEEL":["drop8","c0"],"WIDE CROSS":["drop8","c0"],"WIDE SWING":["c2","c4"],"WING CROSS":["t2","c2"],"WING FLAT":["c0","c2"],"Y-OVER":["t2","drop8"]};
const TN_P={share:.35,min:4};
/* log the play's name beside the type (e.p = calls by name in the situation, e.pn = the calls counted; saved with the book) */
function tnLogP(book,sits,name){if(!name)return;for(const k of sits){const e=book[k];if(!e)continue;const p=e.p||(e.p={});p[name]=(p[name]||0)+1;e.pn=(e.pn||0)+1}}
/* the play read for the coming snap: {play, share, n, sit} — a shipped pass play at 35%+ of my calls in a situation with 4+ calls — or null */
function tnReadPlay(book,sits){let b=null;for(const k of sits){const e=book&&book[k];if(!e||!e.p||(e.pn|0)<TN_P.min)continue;
 for(const nm in e.p){if(!tnHasC(nm))continue;const sh=e.p[nm]/e.pn;if(sh>=TN_P.share&&(!b||sh>b.share))b={play:nm,share:sh,n:e.pn,sit:k}}}return b}
/* the strongest read among the situations of the coming snap */
function tnRead(book,sits,strong,types){let b=null;for(const k of sits){const r=tnReadSit(book&&book[k],strong,types||TN_OFF);if(r&&(!b||r.share>b.share))b=Object.assign({sit:k},r)}return b}
/* how hard the computer reads, by level: 0 = not at all (levels 1 and 2: the old last-8 lean only), 1 = mild (3 to 8), 2 = strong (9 and 10) */
const tnLevel=lv=>lv<=2?0:lv>=9?2:1;
/* the share of the picks the counter may get: mild .40, strong .50 (never more than about half) */
const TN_CAP=[0,.40,.50];
/* the counter to an offense type, as a test on a defense scheme: (fam, hi, R, M) -> true. From the counter chart (claude/pixel-pigskin-counter-chart.md, the + cells):
   SHORT -> man (pressure LOSES to the quick game in the chart, so it is not the counter), MIDDLE -> pressure, LONG -> two-high and drop-8, SCREEN -> two-high zone,
   RUN -> one-high zone and the bear fronts. */
/* v3.96: THE COUNTER TABLE, in one place (bulletin #24). pickDef (df.js), DEFENSE ONLY's swap (dfo.js) and the coach's note (cn.js) all read it, so a re-measured chart
   changes only this table. v3.99 (bulletin #33): the counters the Bots chat measured with the people-calibrated bot on v3.96 (claude/pixel-pigskin-bot-calibration.md):
   SHORT -> drop-8 (fewer than 4 rushers, R<0), MIDDLE and LONG -> man without extra rushers, SCREEN -> zone without extra rushers, RUN unchanged (v3.88 values before).
   def[offense type] = the test on a defense scheme (fam, hi, R, M) that beats that type; fam[offense type] = that counter as one defense feature, for words;
   off[defense feature] = the offense type that beats that feature; DW / OW = the words. */
const TN_COUNTER={
 def:{SHORT:(f,hi,R)=>R<0,MIDDLE:(f,hi,R,M)=>f==='M'&&R<=0,LONG:(f,hi,R,M)=>f==='M'&&R<=0,SCREEN:(f,hi,R)=>f==='Z'&&R<=0,RUN:(f,hi,R)=>f==='B'||(f==='Z'&&hi<2)},
 fam:{SHORT:'ZONE',MIDDLE:'MAN',LONG:'MAN',SCREEN:'ZONE',RUN:'ZONE'},
 off:{MAN:'SHORT',ZONE:'LONG',TWO:'MIDDLE',BLITZ:'SCREEN',PREVENT:'SHORT'},
 DW:{BLITZ:'the blitz',TWO:'a two-deep shell',MAN:'man coverage',ZONE:'zone',PREVENT:'prevent'},
 OW:{SHORT:'quick throws',MIDDLE:'throws over the middle',LONG:'deep shots',SCREEN:'screens',RUN:'runs',MAX:'max-protect passes'}};
/* #870, #874 (Dec 30) PIXEL'S OWN ANSWERS TO A HABIT, measured after the receivers run through the ball and man holds again (level 5, 1st and 2nd down, about 660 games, a throw's worth: yards, a pick -20):
     quick throws     COVER 1 4.2, 2-MAN 3.3, drop-8 4.6, two deep in zone 4.5, one deep in zone 5.7   -> man, no extra rushers
     over the middle  COVER 1 4.2, 2-MAN 3.6, drop-8 3.9, two deep in zone 4.7, one deep in zone 6.1   -> man, no extra rushers
     deep             COVER 1 5.0, 2-MAN 4.1, drop-8 3.4, two deep in zone 4.7, one deep in zone 5.1   -> two deep in zone (2-MAN stays the answer to the other two; together they are 40% of all calls already, so a habit would change nothing)
   SCREEN and RUN as in TN_COUNTER. off = what the coach's words name against a coverage (cn.js only). GRIDIRON keeps TN_COUNTER: measured there, 2-MAN is the best answer to deep plays. */
const TN_MAN=(f,hi,R)=>f==='M'&&R<=0,TN_TWO=(f,hi,R)=>f==='Z'&&hi>=2&&R<=0;
const TN_COUNTER_PX=Object.assign({},TN_COUNTER,{def:Object.assign({},TN_COUNTER.def,{SHORT:TN_MAN,MIDDLE:TN_MAN,LONG:TN_TWO}),fam:Object.assign({},TN_COUNTER.fam,{SHORT:'MAN',MIDDLE:'MAN',LONG:'TWO'}),off:Object.assign({},TN_COUNTER.off,{MAN:'LONG',ZONE:'MIDDLE',TWO:'MIDDLE'})});
const tnC=()=>tnGr()?TN_COUNTER:TN_COUNTER_PX;
function tnCounterDef(type){return tnC().def[type]||null}
/* the chance to call the counter outright so that the counter family ends near the cap: base = its share without the read */
const tnQ=(cap,base)=>base>=cap?0:clamp((cap-base)/(1-base),0,1);
/* the defense features of a scheme for the book: f = family, hi = two-high, R = rushers past 4, M = man defenders */
function tnDefTypes(f,hi,R,M){const o=[];if(R>0)o.push('BLITZ');if(f==='V')o.push('PREVENT');if(hi>=2)o.push('TWO');if(M>=3&&R>=0)o.push('MAN');else o.push('ZONE');return o}
const TN_DEF=['BLITZ','TWO','MAN','ZONE','PREVENT'];
/* the play type the computer's offense leans to against a defense read: man -> LONG, zone or two-high -> SHORT, a heavy blitz -> MAX (max protect), prevent -> SHORT */
const tnCounterOff=t=>TN_COUNTER.off[t]||null;   /* v3.96: from TN_COUNTER */
/* the halftime line: a strong read in the player's book (weight 4+ and 60%+), or null. off = my offense book, def = my defense book (DEFENSE ONLY) */
const TN_WORD={SHORT:'SHORT',MIDDLE:'OVER THE MIDDLE',LONG:'DEEP',SCREEN:'SCREENS',RUN:'THE RUN'},TN_DWORD={BLITZ:'YOUR BLITZ',TWO:'YOUR TWO-DEEP SHELL',MAN:'YOUR MAN COVERAGE',ZONE:'YOUR ZONE',PREVENT:'YOUR PREVENT'};
function tnHalfLine(off,def,lvl){if(!lvl)return null;let best=null;
 const look=(book,types,side)=>{for(const k in book||{}){const e=book[k],W=e.tw||types.reduce((a,t)=>a+(e.w[t]||0),0);if(e.n<4||!W)continue;for(const t of types){const sh=(e.w[t]||0)/W;if(sh>=.6&&(!best||sh>best.sh))best={k,t,sh,n:e.n,side,c:Math.round(sh*e.n)}}}};
 look(off,TN_OFF,'o');look(def,TN_DEF,'d');if(!best)return null;
 const where=best.k==='1'?'ON 1ST DOWN':best.k==='2s'||best.k==='2l'?'ON '+TN_NAMES[best.k]:best.k==='3s'||best.k==='3l'?'ON '+TN_NAMES[best.k]:'IN '+TN_NAMES[best.k];
 return best.side==='o'?"THEY'RE READING YOU: "+TN_WORD[best.t]+' '+where+' '+Math.min(best.c,best.n)+' OF '+best.n+'.':'THEY SEE '+TN_DWORD[best.t]+' '+where+'.'}

/* ===== cn.js ===== */
/* ----- v3.96 COACH'S NOTE: "what beat you" (owner, Dec 12; bulletin #24; claude/pixel-pigskin-prompt-coach-note.md). Logic only: no drawing, no page, no storage.
   A small per-game result log on G (G.cnL, not saved): one entry per snap of mine. On my offense: my call type (tn.js SHORT/MIDDLE/LONG/SCREEN/RUN) against their
   defense feature (BLITZ, PREVENT, TWO, MAN or ZONE) and the scheme numbers; in DEFENSE ONLY: my defense feature against their call type. Plus the yards and what happened.
   coachNote() turns this game's log and book into up to 2 findings, best first (they read you; a defense that hurt you; what worked), or null when nothing is clear.
   Every piece of advice comes from TN_COUNTER (tn.js), so it can't contradict the game's own counters. ----- */
const CN={min:25,minHalf:12,gap:2,cap:220};
/* the main defense feature of a scheme (the first that applies): a blitz, prevent, two-high, man, else zone */
function cnFeat(d){try{if(!d)return null;const{R,M}=defRMZ(d);return tnDefTypes(d.fam||DC_FAM[d.id],d.hi|0,R,M)[0]}catch(e){return null}}
/* memAdd (df.js, my offense snap) and dfoTn (dfo.js, my defense call) start an entry; endPlay (p3.js) finishes it */
function cnSnapO(type,sits,pn){try{if(!G||OL.on)return;G.cnP={s:'o',t:type,sits,los:G.los,pn:pn||''}}catch(e){quiet('cn:cnSnapO',e)}}
function cnSnapD(feat,their,sits){try{if(!G)return;G.cnP={s:'d',t:feat,f:their,sits,los:G.los}}catch(e){quiet('cn:cnSnapD',e)}}
function cnEnd(kind,x){try{const p=G&&G.cnP;if(!p)return;G.cnP=null;
 if(p.s==='o'){const d=G.def;p.f=cnFeat(d);if(d)p.d=d.card||d.id;if(G.tnPP&&G.tnPP===p.pn)p.pr=1;
  if(G.chk==='L'&&G.chLB&&G.play){p.ch='L';const yd=kind==='td'?100-p.los:(+x||p.los)-p.los,pa=!!G.play.fz,pk=kind==='int'||kind==='pick6';   /* v4.03: LBs crowded the line on this snap */
   if(G.play.type==='run'&&!pa&&kind!=='td'&&yd<=2)p.chi=1;else if(pa&&G.play.type==='pass'&&!pk&&kind!=='incomplete'&&kind!=='sack'&&kind!=='fumble'&&yd>=15)p.cho=1}
  else {const c=G.chD,Ld=G.play&&G.play.land;if(c&&Ld){p.ch=G.chk;const yd=kind==='td'?100-p.los:(+x||p.los)-p.los,pk=kind==='int'||kind==='pick6';   /* v4.02: a defender cheated on this snap */
   const near=G.chk==='S'?Ld.x<=c.x0+2&&Math.abs(Ld.y-c.y0)<10:Math.abs(Ld.y-c.y0)<6,left=G.chk==='S'?Ld.x>c.x0:(Ld.y-c.y0)*G.chDy<0||Ld.x>c.x0+8;
   if(pk&&near)p.chi=1;else if(!pk&&kind!=='incomplete'&&kind!=='sack'&&kind!=='fumble'&&yd>=15&&left)p.cho=1}}if(typeof robNote==='function')robNote(p,kind,x);if(typeof tlNote==='function')tlNote(p,kind,x);   /* v4.11: tells, and the area / half for the halftime plan (tl.js) */   /* v4.10: robber and trips rotation (rob.js) */
  if(d&&typeof defRMZ==='function'){const r=defRMZ(d);p.sc=[d.fam||DC_FAM[d.id],d.hi|0,r.R,r.M]}}
 const to=kind==='int'||kind==='pick6'||kind==='fumble',td=kind==='td';
 p.y=td?Math.max(0,Math.round(100-p.los)):to||kind==='incomplete'?0:Math.round((+x||p.los)-p.los);p.k=td?'td':to?'to':kind==='sack'?'sack':kind==='incomplete'?'inc':'';
 if(!p.f)return;const L=G.cnL||(G.cnL=[]);if(L.length<CN.cap)L.push(p)}catch(e){quiet('cn:cnEnd',e)}}
const cnAvg=a=>a.length?a.reduce((s,e)=>s+e.y,0)/a.length:0;
const cnTd=a=>a.filter(e=>e.k==='td').length,cnTo=a=>a.filter(e=>e.k==='to').length;
const cnF1=v=>(Math.round(v*10)/10).toFixed(1);
const cnSit=k=>k==='1'?'1st & 10':k==='2s'?'2nd & short':k==='2l'?'2nd & long':k==='3s'?'3rd & short':k==='3l'?'3rd & long':k==='rz'?'the red zone':'the two-minute drill';
const cnOn=k=>(k==='rz'||k==='2m'?'In ':'On ')+cnSit(k);
const CN_TW={SHORT:'threw short',MIDDLE:'threw over the middle',LONG:'went deep',SCREEN:'threw screens',RUN:'ran'};
const CN_DW={BLITZ:'blitzed',TWO:'played two-deep',MAN:'played man',ZONE:'played zone',PREVENT:'played prevent'};
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* g = the game (G); win = true / false / null (a tie); half = at halftime (fewer snaps needed). Returns {f:[findings], text} or null.
   A finding: {k:'read'|'hurt'|'work', key: the call type or family it is about (for the AI check), text, try (a short advice line or null)} */
function coachNote(g,win,half){try{
 const side=g&&g.dfo?'d':'o',L=((g&&g.cnL)||[]).filter(e=>e.s===side);if(L.length<(half?CN.minHalf:CN.min))return null;
 const avg=cnAvg(L),gap=CN.gap,out={read:null,hurt:null,work:null};
 const worse=a=>side==='o'?cnAvg(a)<=avg-gap||cnTo(a)>=2:cnAvg(a)>=avg+gap||cnTd(a)>=2;   /* worse for me */
 const better=a=>side==='o'?cnAvg(a)>=avg+gap||cnTd(a)>=2&&cnTo(a)===0:cnAvg(a)<=avg-gap||cnTo(a)>=2;
 /* 1. they read you: a habit in a situation (4+ snaps there, 55%+ one type) that met its counter and went worse than the game */
 for(const k of ['3l','3s','2l','2s','1','rz','2m']){const at=L.filter(e=>e.sits&&e.sits.includes(k));if(at.length<4)continue;
  const c={};for(const e of at)c[e.t]=(c[e.t]||0)+1;const t=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(c[t]/at.length<TN.share)continue;
  const mine=at.filter(e=>e.t===t);
  if(side==='o'){const test=tnC().def[t];const hit=test?mine.filter(e=>e.sc&&test(e.sc[0],e.sc[1],e.sc[2],e.sc[3])):[];if(!hit.length||!worse(mine))continue;
   const cf=tnC().fam[t],beat=tnC().off[cf];
   out.read={k:'read',key:t,text:`${cnOn(k)} you ${CN_TW[t]} ${mine.length} of ${at.length} times. They sat in ${TN_COUNTER.DW[cf]} and you got ${cnF1(cnAvg(mine))} yards a try. Mix in ${TN_COUNTER.OW[beat]} there.`,
    try:`MIX IN ${TN_COUNTER.OW[beat].toUpperCase()} ${cnOn(k).toUpperCase()}`};break}
  else{if(!worse(mine))continue;const cc={};for(const e of mine)cc[e.f]=(cc[e.f]||0)+1;const top=Object.keys(cc).sort((a,b)=>cc[b]-cc[a])[0],fix=tnC().fam[top];if(!fix||fix===t)continue;
   out.read={k:'read',key:t,text:`${cnOn(k)} you ${CN_DW[t]} ${mine.length} of ${at.length} times; they hit ${TN_COUNTER.OW[top]} for ${cnF1(cnAvg(mine))} yards each. Try ${TN_COUNTER.DW[fix]} ${cnOn(k).toLowerCase()}.`,
    try:`TRY ${TN_COUNTER.DW[fix].toUpperCase()} ${cnOn(k).toUpperCase()}`};break}}
 /* 1b. v4.00: they read your favorite PLAY (the play read fired 3+ times): name the play and the defense I saw most against it; TRY: plays in my book that beat it */
 if(side==='o'){const pr=cnPlayRead(L);if(pr)out.read=pr}
 /* 2. what hurt you: the group with the worst result for me (5+ snaps) */
 const groups=(fn)=>{const m={};for(const e of L){const g2=fn(e);if(g2)(m[g2]||(m[g2]=[])).push(e)}return m};
 if(side==='o'){const m=groups(e=>e.f);let bad=null;for(const f in m){const a=m[f];if(a.length>=5&&worse(a)&&(!bad||cnAvg(a)<cnAvg(bad.a)))bad={f,a}}
  if(bad){const beat=tnC().off[bad.f],low=cnAvg(bad.a)<cnAvg(L);out.hurt={k:'hurt',key:bad.f,beat,text:(low?`${cap1(TN_COUNTER.DW[bad.f])} held you to ${cnF1(cnAvg(bad.a))} yards a play.`:cnTo(bad.a)>=2?`${cap1(TN_COUNTER.DW[bad.f])} took the ball away from you ${cnTo(bad.a)} times.`:`Against ${TN_COUNTER.DW[bad.f]} you got ${cnF1(cnAvg(bad.a))} yards a play.`)+` ${cap1(TN_COUNTER.OW[beat])} beat ${TN_COUNTER.DW[bad.f]}.`,try:`${TN_COUNTER.OW[beat].toUpperCase()} AGAINST ${TN_COUNTER.DW[bad.f].toUpperCase()}`}}}
 else{const m=groups(e=>e.f);let bad=null;for(const f in m){const a=m[f];if(a.length>=5&&worse(a)&&(!bad||cnAvg(a)>cnAvg(bad.a)))bad={f,a}}
  if(bad){const fix=tnC().fam[bad.f];out.hurt={k:'hurt',key:bad.f,text:`Their ${TN_COUNTER.OW[bad.f]||'plays'} went for ${cnF1(cnAvg(bad.a))} yards a play. ${cap1(TN_COUNTER.DW[fix])} beats them.`,try:`${TN_COUNTER.DW[fix].toUpperCase()} AGAINST THEIR ${(TN_COUNTER.OW[bad.f]||'PLAYS').toUpperCase()}`}}}
 /* 3. what worked: my call against a family, 5+ snaps, clearly better */
 {const m=groups(e=>e.t+'|'+e.f);let good=null;for(const k in m){const a=m[k];if(a.length>=5&&better(a)&&(!good||(side==='o'?cnAvg(a)>cnAvg(good.a):cnAvg(a)<cnAvg(good.a))))good={k,a}}
  if(good){const[t,f]=good.k.split('|');
   out.work=side==='o'?{k:'work',key:t,wf:f,text:`Your ${TN_COUNTER.OW[t]} averaged ${cnF1(cnAvg(good.a))} yards against ${TN_COUNTER.DW[f]}. Keep using them.`,try:null}
    :{k:'work',key:t,text:`When you ${CN_DW[t]}, their ${TN_COUNTER.OW[f]||'plays'} got only ${cnF1(cnAvg(good.a))} yards a play. Keep it up.`,try:null}}}
 /* v4.41 (#101, owner's playtest: the note named the same two-deep shell twice): when what worked is the answer to what hurt, say it once: the hurt line keeps its first sentence, the work line says the answer beat it */
 if(side==='o'&&out.hurt&&out.work&&out.work.wf&&out.work.wf===out.hurt.key){const h=out.hurt,w=out.work;h.text=h.text.replace(/ [^.]*\.$/,'');if(w.key===h.beat)w.text=`Your ${TN_COUNTER.OW[w.key]} beat it: ${cnF1(cnAvg(L.filter(e=>e.t===w.key&&e.f===w.wf)))} yards a play. Keep using them.`}
 /* v4.73 (#155): one point per note: when what worked is a different answer than the hurt line's advice, the hurt line keeps only what happened when what worked was a different call against the same kind of coverage, zone or man (no 'X beats zone' beside 'keep using Y') */
 const cnKind=f=>f==='MAN'||f==='BLITZ'?'m':f?'z':'';
 if(side==='o'&&out.hurt&&out.work&&out.hurt.beat&&out.work.key!==out.hurt.beat&&cnKind(out.work.wf)===cnKind(out.hurt.key)&&/\. [^.]*\.$/.test(out.hurt.text))out.hurt.text=out.hurt.text.replace(/ [^.]*\.$/,'');
 /* v4.10: the robber and the trips rotation (rob.js): one snap is enough, like the cheats below (which win when both happened) */
 if(side==='o'){const ro=L.find(e=>e.rb==='o'),ri=L.find(e=>e.rb==='i'),to=L.find(e=>e.rt==='o'),ti=L.find(e=>e.rt==='i');
  if(to)out.work={k:'work',key:'ROT',text:tx('note.rot.good'),try:null};else if(ro)out.work={k:'work',key:'ROB',text:tx('note.rob.good'),try:null};
  if(ri)out.hurt={k:'hurt',key:'ROB',text:tx('note.rob.bad'),try:'LOOK TO #2 WHEN A ROBBER SITS ON YOUR FIRST READ'};
  else if(ti)out.hurt={k:'hurt',key:'ROT',text:tx('note.rot.bad'),try:'THROW BACKSIDE WHEN THEY ROTATE TO YOUR TRIPS'}}
 /* #694: two men on the favorite receiver (rob.js dbNote) */
 if(side==='o'){const o=L.find(e=>e.db==='o'),i=L.find(e=>e.db==='i');
  if(o)out.work={k:'work',key:'DBL',text:'They put two men on '+o.dw+' and you found somebody else.',try:null};
  if(i)out.hurt={k:'hurt',key:'DBL',text:'They put two men on '+i.dw+' because you throw to him a lot. Somebody else is open then.',try:'LOOK AWAY FROM '+i.dw+' WHEN TWO MEN COVER HIM'}}
 /* v4.11: blitz tells (tl.js) */
 if(side==='o'){const o=L.find(e=>e.tl==='o'),i=L.find(e=>e.tl==='i'),b=L.find(e=>e.tl==='b');
  if(o)out.work={k:'work',key:'TELL',text:tx('note.tell.good'),try:null};
  if(i)out.hurt={k:'hurt',key:'TELL',text:tx('note.tell.bad'),try:'CHECK TO A SCREEN OR HOT WHEN THEY SHOW BLITZ'};
  else if(b)out.hurt={k:'hurt',key:'TELL',text:tx('note.bluff.bad'),try:'TRUST THE BLUFF WHEN BOTH SAFETIES STAY DEEP'}}
 /* v4.02: a defender who cheated: beaten in the space he left (what worked) or a pick near him (what hurt) */
 if(side==='o'){const CW={S:'a safety cheating up',C:'a corner cheating inside',L:'linebackers crowding the line'},o1=L.find(e=>e.cho),i1=L.find(e=>e.chi);
  if(o1)out.work={k:'work',key:'CH'+o1.ch,text:`You made them pay for ${CW[o1.ch]}.`,try:null};
  if(i1)out.hurt={k:'hurt',key:'CH'+i1.ch,text:i1.ch==='L'?tx('note.crowd.bad'):i1.ch==='S'?tx('note.safety.bad'):tx('note.corner.bad'),try:i1.ch==='L'?'PLAY-ACTION WHEN THE LINEBACKERS CROWD':i1.ch==='S'?'DEEP OVER A SAFETY CHEATING UP':'OUTSIDE OF A CORNER CHEATING INSIDE'}}
 if(side==='o'&&!out.read&&typeof dsNote==='function'){const ds=dsNote(L);if(ds&&(!out[ds.k]||(ds.k==='work'&&TN_OFF.includes(out.work.key))))out[ds.k]=ds}   /* v4.12: did I attack their style (ds.js): over the plain 'what worked', never over a robber / rotation / tell / cheat line */
 const order=win===true?['work','read','hurt']:['read','hurt','work'];
 const f=order.map(k=>out[k]).filter(Boolean).slice(0,2);if(!f.length)return null;
 return{f,text:f.map(x=>x.text).join(' ')}}catch(e){return null}}
/* v4.00: the play-read finding, or null */
function cnPlayRead(L){try{const c={};for(const e of L)if(e.pr)c[e.pn]=(c[e.pn]||0)+1;const P=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(!P||c[P]<3)return null;
 const dc={};for(const e of L)if(e.pn===P&&e.d)dc[e.d]=(dc[e.d]||0)+1;const D=Object.keys(dc).sort((a,b)=>dc[b]-dc[a])[0];if(!D)return null;
 const dn=cnDefName(D),alt=cnBeats(D,P);
 return{k:'read',key:'P:'+P,text:`They sat on your ${P} with ${dn}.`+(alt.length?` ${alt.join(' or ')} ${alt.length>1?'beat':'beats'} ${dn}.`:''),try:alt.length?`${alt.join(' OR ')} ${alt.length>1?'BEAT':'BEATS'} ${dn}`:null}}catch(e){return null}}
const cnDefName=id=>{try{const d=DEFD.find(x=>x.id===id);return d?String(d.name).toUpperCase():String(id).toUpperCase()}catch(e){return String(id)}};
/* up to 2 plays in my book (not P) whose PLAY_HURTS has the defense */
function cnBeats(id,P){const o=[];try{const book=(S&&Array.isArray(S.plays)?S.plays:null)||pbList()||[];for(const p of book){const n=p&&p.name;if(!n||n===P||o.includes(n)||p.qp||pxOut(p)||sugVer(p))continue;   /* v5.05 (#223): the TRY line never names a rollout / bootleg */const h=PLAY_HURTS[n];if(h&&(h.includes(id)||(!dfxAdv()&&h.some(q=>dfBasicId(q)===id))))o.push(n);if(o.length>=2)break}}catch(e){quiet('cn:cnBeats',e)}return o}
/* the halftime TRY: line, from the best finding with advice so far (or null) */
function cnTryLine(g){const n=coachNote(g,null,true);if(!n)return null;const x=n.f.find(q=>q.try);return x?'TRY: '+x.try+'.':null}
/* the AI's coach part, checked: under 300 characters and naming the finding's call type or family; else null (the template note stays) */
const CN_KEYW={DS:/blitz|zone|\bman\b|box|disguis|style|scout|defen/i,TELL:/blitz|bluff|check/i,ROB:/robber|first read|#2/i,DBL:/two men|double|somebody else|someone else/i,ROT:/rotat|trips|backside/i,CHS:/safet/i,CHC:/corner/i,CHL:/linebacker|crowd|play-action/i,SHORT:/short|quick/i,MIDDLE:/middle/i,LONG:/deep/i,SCREEN:/screen/i,RUN:/run/i,MAX:/protect/i,BLITZ:/blitz|pressure/i,TWO:/two|deep|safet/i,MAN:/\bman\b/i,ZONE:/zone/i,PREVENT:/prevent/i};
function cnCheck(t,n){if(typeof t!=='string')return null;t=t.replace(/[*#_`]/g,'').trim();if(t.length<20||t.length>=300||!n)return null;
 return n.f.some(x=>x.key&&x.key.slice(0,2)==='P:'?t.toUpperCase().includes(x.key.slice(2)):CN_KEYW[x.key]&&CN_KEYW[x.key].test(t))?t:null}

/* ===== pbk.js ===== */
/* ---------- v2.53: ONE PLAYBOOK PER PLAYER (owner, Nov 25, 2026: "just have one playbook for a player"). The plays live in ONE device key, pixelPigskin.playbook = {v:1,libv,plays:[...]}, never in REPORT A PROBLEM. A league no longer owns plays: when a game is loaded or started, S.plays is made THE SAME ARRAY as the playbook (pbAttach), so the designer, BOOK and CALL A PLAY (pd.js, bo.js, pc.js) work on it unchanged and every edit is the one playbook. S.plays is still written into each save (old saves load, and the cloud copy keeps sending the same field, now filled from the one playbook); it is never read back from a save except by the merges below.
   First run (no key yet): every saved league's plays are merged once. Merge rule (pbMerge): the same name AND the same routes is one play; the same name with different routes keeps both, the second renamed with " 2" (" 3" ...). If the total passes MAXP (pd.js), MAXP is raised to fit (PBK.raised = the new number). An imported league code or file merges its plays the same way (bk.js bkCommit); BACK UP ALL LEAGUES also carries the playbook as its own field. ---------- */
const PB_KEY='pixelPigskin.playbook';
const pbMs=x=>isFinite(x)&&x>0?Math.floor(x):0;   /* v2.81: a time in ms is above 2^31, so never |0 */
const PBK={list:null,s:'',libv:0,raised:0,c:0,slim:null,t:0,st:0,au:'',by:'',cs:null,noT:false,sy:null,again:false,at:0,res:'',ask:null,tmr:0,on:null,tidyN:0,fav:[]};   /* v2.81: t = the time of the last edit (ms), st = the t last known equal to the account's book, au = which account (first 16 characters of its id; no e-mail), by = this phone's short id, cs = the content text last written (an edit is a change of THAT, not of the stamps) */
/* v2.78: the routes of a play compared the same way whoever wrote them: keys sorted (the cloud hands a map back with its keys in order d,f,t,x,y, the phone writes x,y,t,d,f; the old text compare called every pulled play new) */
const pbCan=v=>Array.isArray(v)?'['+v.map(pbCan).join(',')+']':(v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+pbCan(v[k])).join(',')+'}':JSON.stringify(v));
const pbSig=p=>{try{return pbCan(p.p)}catch(e){return''}};
const pbOk=p=>p&&typeof p==='object'&&typeof p.name==='string'&&Array.isArray(p.p)&&p.p.length>0&&p.p.every(s=>s&&typeof s==='object'&&typeof s.t==='string'&&isFinite(s.x)&&isFinite(s.y));
/* the name without a trailing " 2" ... " 99" (a copy made by a merge or by COPY); the designer's own "PLAY 7" names are whole names */
const pbBase=n=>{n=String(n);return /^PLAY \d+$/.test(n)?n:n.replace(/ \d{1,2}$/,'').trim()};
const PB_HARD=150;   /* v3.04: 150 (was 120), kept above the designer limit MAXP and PB_ACC (both 120) so a merge never stops exactly at the limit. v2.78: a merge never takes the book past this */
/* adds the plays of `inc` whose routes the list does not have under ANY name; a free name is made when the name is taken, with the " 2" kept inside the 14 characters; returns how many were added. Merging the same plays again adds nothing. */
function pbMergeInto(list,inc){let n=0;if(!Array.isArray(inc))return 0;
 const sigs=new Set(),names=new Set();for(const p of list){names.add(p.name);if(pbOk(p))sigs.add(pbSig(p))}
 for(const q of inc){if(!pbOk(q))continue;const sg=pbSig(q);if(sigs.has(sg))continue;
  if(list.length>=PB_HARD){PBK.full=(PBK.full|0)+1;break}
  let nm=String(q.name).slice(0,14);
  if(names.has(nm)){const b=pbBase(nm)||'PLAY';let k=2,c=null;for(;k<100;k++){const x=' '+k,t=b.slice(0,14-x.length).trimEnd()+x;if(!names.has(t)){c=t;break}}if(c==null)continue;nm=c}
  const c=JSON.parse(JSON.stringify(q));c.name=nm;list.push(c);names.add(nm);sigs.add(sg);n++}
 return n}
/* v2.78: the same play under the same name or a " 2" copy of the name, with the same routes, is one play. The first one stays (with the plainest name); the list array itself is kept (the open league points at it). Plays that look odd are never touched. Returns how many were removed. */
function pbClean(list){const seen=new Map(),out=[];let rm=0;
 for(const p of list){if(!pbOk(p)){out.push(p);continue}
  const k=pbSig(p)+'\u0001'+pbBase(p.name),h=seen.get(k);
  if(h){rm++;if(h.name!==pbBase(h.name)&&p.name===pbBase(p.name))h.name=p.name;continue}
  seen.set(k,p);out.push(p)}
 if(rm)list.splice(0,list.length,...out);return rm}
function pbFit(){if(PBK.list&&PBK.list.length>MAXP){MAXP=PBK.list.length;PBK.raised=MAXP}}
function pbRead(){const t=lsGet(PB_KEY);if(t==null)return false;try{const o=JSON.parse(t);if(o&&Array.isArray(o.plays)&&o.plays.length){PBK.list=o.plays;PBK.libv=o.libv|0;PBK.s=t;PBK.c=o.c|0;PBK.t=pbMs(o.t);PBK.st=pbMs(o.st);PBK.au=typeof o.au==='string'?o.au.slice(0,16):'';PBK.by=typeof o.by==='string'?o.by.slice(0,12):'';PBK.on=Array.isArray(o.on)?o.on.slice(0,400).map(x=>typeof x==='string'?x:''):null;PBK.fav=Array.isArray(o.fav)?o.fav.filter(x=>typeof x==='string').slice(0,PB_HARD):[];if(!PB_OLDW&&lsGet(PB_OLD)!=null)lsDel(PB_OLD);PBK.cs=pbText();if(PBK.c<PB_CLEAN)pbSlim();pbFit();return true}}catch(e){quiet('pbk:pbRead',e)}return false}
/* v2.78: ONCE per phone, the first time the playbook is read after this update: (1) the copies made by the old merge go (same routes and the same name or a " 2" copy of it); (2) any play that only a league save has (never in the book) is added, so no play the owner made is lost; (3) the book is written (it is smaller, so it always fits) and then every league save gets the clean book in place of its own old copy (the slot's own key only, its index entry and time stay); a league's old .bak is dropped, the open league makes a new one with its next change. The stamp c=278 in the key says it was done. */
const PB_CLEAN=278;
function pbSlim(){const l=PBK.list,n0=l.length,ch0=(PBK.s||'').length,r={before:n0,beforeChars:ch0,removed:0,added:0,slots:0,freed:0,ms:0};const t0=performance.now();
 try{r.removed=pbClean(l);
  const ix=rdIdx(),raws={};
  for(const e of ix){const raw=lsGet(SLOT+e.id);if(!raw||raw.indexOf('"plays"')<0)continue;let d=null;try{d=JSON.parse(raw)}catch(x){quiet('pbk:pbSlim',x)}
   if(d&&Array.isArray(d.plays)){raws[e.id]=d;r.removed+=pbClean(d.plays);r.added+=pbMergeInto(l,d.plays);PBK.libv=Math.max(PBK.libv,d.libv|0)}}
  PBK.c=PB_CLEAN;PBK.s='';pbFlush();
  if(PBK.s&&PBK.s===lsGet(PB_KEY)){
   for(const e of ix){const d=raws[e.id];if(!d)continue;const k=SLOT+e.id,old=lsGet(k);delete d.plays;delete d.libv;let j;try{j=JSON.stringify(d)}catch(x){continue}
    if(j.length<old.length&&lsSet(k,j)){r.slots++;r.freed+=old.length-j.length;lsDel(k+'.bak')}}}
 }catch(e){r.err=String(e&&e.message||e).slice(0,60)}
 r.after=l.length;r.afterChars=(lsGet(PB_KEY)||'').length;r.ms=Math.round(performance.now()-t0);PBK.slim=r}
function pbFirstRun(){const list=[];let libv=0;
 try{for(const e of rdIdx()){const d=parseSave(lsGet(SLOT+e.id));if(d&&Array.isArray(d.plays)){pbMergeInto(list,d.plays);libv=Math.max(libv,d.libv|0)}}}catch(e){quiet('pbk:pbFirstRun',e)}
 if(!list.length)list.push(...seedPlays());
 PBK.list=list;PBK.libv=libv;PBK.s='';PBK.c=PB_CLEAN;PBK.cs=null;pbFit();   /* a new key is born clean */
 /* the concept library goes in once, here, so the first game or exhibition never changes the key afterwards (a stand-in league object that is never saved) */
 {const keep=S;S={plays:list,libv,sbx:1};try{fixPlays();PBK.libv=Math.max(PBK.libv,S.libv|0)}catch(e){quiet('pbk:pbFirstRun',e)}finally{S=keep}}
 pbFlush()}
function pbList(){if(!PBK.list&&!pbRead())pbFirstRun();return PBK.list}
/* write the key when the playbook changed (called from save(), so every edit in the designer is stored) */
function pbText(){const o={v:1,libv:PBK.libv};if(PBK.c)o.c=PBK.c;if(Array.isArray(PBK.on))o.on=PBK.on;{const f=(PBK.fav||[]).filter(n=>PBK.list.some(p=>p.name===n));if(f.length)o.fav=f}o.plays=PBK.list;return JSON.stringify(o)}   /* v3.18: fav = the favorite play names (S.fav is this same array) */   /* v3.14: on = the play names in the order the book had at its first tidy (pbCallFix reads old saves through it) */
/* v2.81: an EDIT is a change of the content (plays, libv). It sets the edit time t (never lower than before, and above the time last synced). The account stamps (st, au, by) are written with the same key text but are not edits (PBK.noT). */
function pbFlush(){if(!PBK.list)return;try{if(S&&S.plays===PBK.list)PBK.libv=Math.max(PBK.libv,S.libv|0);
 const cs=pbText(),ed=PBK.cs!=null&&cs!==PBK.cs&&!PBK.noT,t0=PBK.t;
 if(ed)PBK.t=Math.max(Date.now(),PBK.t+1,PBK.st+1);
 const ex=(PBK.t||PBK.st||PBK.au||PBK.by)?',"t":'+PBK.t+',"st":'+PBK.st+',"au":'+JSON.stringify(PBK.au||'')+',"by":'+JSON.stringify(PBK.by||''):'';
 const t=cs.slice(0,-1)+ex+'}';
 if(t!==PBK.s){if(lsSet(PB_KEY,t)){PBK.s=t;PBK.cs=cs;if(ed)pbSyncSoon()}else if(ed)PBK.t=t0}   /* v2.54 to v2.86: a changed playbook also went to my team document in a linked league; v2.87 stops that (the account copy is the only one) */
 else PBK.cs=cs}catch(e){quiet('pbk:pbFlush',e)}}
/* make the game's plays THE playbook */
function pbAttach(s,soft){if(!s)return;if(soft&&!Array.isArray(s.plays))return;   /* v2.79: loadSlot attaches always (a save has no plays copy any more); soft is kept for callers that pass it */
    /* soft (a league just loaded): a save with no plays stays as it is, the designer, BOOK and CALL A PLAY attach it when they open */
 const l=pbList();s.plays=l;s.fav=PBK.fav||(PBK.fav=[]);if((s.libv|0)<PBK.libv)s.libv=PBK.libv;else PBK.libv=Math.max(PBK.libv,s.libv|0);return l}
function pbUse(){if(S&&S.plays!==PBK.list)pbAttach(S)}
/* an imported league or a playbook field of a backup: merge, store, say how many came in */
function pbMerge(inc){const l=pbList(),n=pbMergeInto(l,inc),t=pbTidy(l,1);if(n||t){pbFit();pbFlush()}return n}   /* v3.14: a merge from an imported league can bring the old plays back; they go again */

/* ---------- v2.81: THE PLAYBOOK GOES WITH THE ACCOUNT (plan claude/pixel-pigskin-account-playbook-plan.md; the rules users/{uid}/playbook/book are published).
   One document per signed-in account: users/{uid}/playbook/book = {plays (at most 120, v3.04; 80 from v2.84), libv, t (edit time, ms), by (this phone's short id), n}. The phone and the account are kept equal by REPLACE, never by merge: the newest edit wins.
   t = the last edit on this phone; st = the t last known equal to the account's book (so t > st is an unsent edit, and an account t > st is an edit made elsewhere); au = which account the phone is tied to.
   pbPlan decides (pure, tested): none | send | take | lose (a conflict this phone loses: its own book is kept once in PB_LOST for RESTORE MINE) | ask (first sign-in, the books differ: the owner chooses on HOME).
   Sync runs at start, at sign-in, when the app comes to the front (at most once a minute) and a few seconds after an edit; it never runs while signed out or offline and never creates " 2" copies or calls the merge. A league's pb copy is made from the phone's book as before and a pulled pb is no longer merged back (lk.js). ---------- */
const PB_LOST='pixelPigskin.playbook.lost',PB_ACC=120;
const pbClone=x=>JSON.parse(JSON.stringify(x));
const pbSigSet=l=>{const s=new Set();for(const p of Array.isArray(l)?l:[])if(pbOk(p))s.add(pbSig(p));return s};
const pbSameSet=(a,b)=>{const x=pbSigSet(a),y=pbSigSet(b);if(x.size!==y.size)return false;for(const k of x)if(!y.has(k))return false;return true};
/* a book the owner never touched on this phone: no edit time and exactly the built-in plays (a new phone has nothing to lose by taking the account's) */
/* the built-in book as pbFirstRun makes it: the seed plays plus the concept library (libv 0), made on a stand-in that is never saved */
function pbSeedList(){const list=[...seedPlays()],keep=S;S={plays:list,libv:0,sbx:1};try{fixPlays()}catch(e){quiet('pbk:pbSeedList',e)}finally{S=keep}return list}
function pbIsSeed(){try{return !PBK.t&&pbSameSet(PBK.list,pbSeedList())}catch(e){return false}}
function pbBy(){if(!PBK.by){let b='';const a='abcdefghjkmnpqrstuvwxyz23456789';for(let i=0;i<8;i++)b+=a[Math.floor(Math.random()*a.length)];PBK.by=b}return PBK.by}
/* L = {t, st, linked, same, seed} the phone; A = null (no book in the account) or {t}. */
function pbPlan(L,A){
 if(!A)return'send';
 if(!L.linked){if(L.same)return A.t>=L.t?'take':'send';return L.seed?'take':'ask'}
 const dirty=L.t>L.st,fresh=A.t>L.st;
 if(!dirty&&!fresh)return'none';if(!dirty)return'take';if(!fresh)return'send';
 return A.t>L.t?'lose':'send'}
/* the account's document, checked: only a well-formed book is ever used (anything else is left alone, never overwritten) */
function pbDocOk(d){if(!d||typeof d!=='object'||!Array.isArray(d.plays)||!isFinite(d.t))return null;
 return{plays:d.plays,libv:d.libv|0,t:pbMs(d.t),by:typeof d.by==='string'?d.by:'',n:d.n|0}}
/* screens where the playbook must not change under the player's hands (the designer, call-a-play and the game); a change waits and is tried again */
const PB_SAFE=['menu','hub','book','look','help','gset','stand','season','xex','exh','ofs','post','ros'];
const pbBusy=()=>{try{return!PB_SAFE.includes(UI.scr)}catch(e){return false}};
function pbRedraw(){try{if(UI.scr==='book'&&S)boDraw()}catch(e){quiet('pbk:pbRedraw',e)}try{const t=document.getElementById('ttl');if(t&&t.classList.contains('on'))ttlShow(true)}catch(e){quiet('pbk:pbRedraw',e)}}
function pbSaveLost(plays,why){try{const l=(plays||[]).filter(pbOk);if(!l.length)return;lsSet(PB_LOST,JSON.stringify({v:1,libv:PBK.libv|0,t:PBK.t,at:Date.now(),why:why||'',n:l.length,plays:l}))}catch(e){quiet('pbk:pbSaveLost',e)}}
function pbLost(){try{const o=JSON.parse(lsGet(PB_LOST)||'null');if(o&&Array.isArray(o.plays)&&o.plays.some(pbOk))return o}catch(e){quiet('pbk:pbLost',e)}return null}
/* the phone takes the account's book: the SAME array is kept (the open league points at it), the stamps are written, and it is not an edit */
function pbTake(A,au){
 const inc=A.plays.filter(pbOk).slice(0,PB_ACC);if(!inc.length)return false;
 const l=pbList();l.splice(0,l.length,...pbClone(inc));pbTidy(l,1);PBK.libv=Math.max(PBK.libv,A.libv|0);PBK.t=A.t;PBK.st=A.t;PBK.au=au;pbBy();
 PBK.noT=true;try{pbFlush()}finally{PBK.noT=false}pbFit();pbRedraw();return true}
function pbStamp(t,au){PBK.t=t;PBK.st=t;PBK.au=au;pbBy();PBK.noT=true;try{pbFlush()}finally{PBK.noT=false}}
/* send the phone's book (the first 120 plays) in a transaction that re-reads the account's t: a book that changed meanwhile is never overwritten blind. over = the owner chose the phone's book over a newer one: t goes above it. */
async function pbSend(c,path,A,au,over){
 const l=pbList().slice(0,PB_ACC);if(!l.length)return true;
 let t=PBK.t;if(!t||over)t=Math.max(Date.now(),over&&A?A.t+1:0,t);
 const doc={plays:pbClone(l),libv:PBK.libv|0,t,by:pbBy(),n:l.length};let stale=false;
 await c.ad.transaction(async tx=>{const cur=await tx.get(path);if(cur.exists&&cur.data&&pbMs(cur.data.t)>(A?A.t:-1)){stale=true;return}tx.set(path,doc)});
 if(stale)return false;PBK.t=t;pbStamp(t,au);return true}
async function pbSyncRun(why){
 const c=await lnConn();if(!c.google){PBK.res='NOT SIGNED IN WITH GOOGLE';return}
 const path='users/'+c.uid+'/playbook/book',au=String(c.uid).slice(0,16);
 for(let n=0;n<3;n++){
  const snap=await c.ad.get(path);let A=snap.exists?pbDocOk(snap.data):null;
  if(snap.exists&&!A){PBK.res='ACCOUNT BOOK NOT READABLE, LEFT ALONE';return}
  if(A&&!A.plays.some(pbOk)&&A.plays.length===0){A.empty=true}   /* an empty book in the account never replaces a phone's plays: the phone's goes up over it */
  pbList();
  const L={t:PBK.t,st:PBK.st,linked:PBK.au===au,same:A&&!A.empty?pbSameSet(PBK.list.slice(0,PB_ACC),A.plays):false,seed:pbIsSeed()};
  const act=A&&A.empty?'send':pbPlan(L,A);PBK.res=act.toUpperCase();
  if(act==='none')return;
  if(act==='ask'){PBK.ask={A,au,nL:PBK.list.length,nA:A.plays.filter(pbOk).length};PBK.res='ASKING THE OWNER';pbRedraw();return}
  if(act==='take'||act==='lose'){
   if(pbBusy()){PBK.res=act.toUpperCase()+' WAITING FOR A SAFE SCREEN';clearTimeout(PBK.tmr);PBK.tmr=setTimeout(()=>pbSync('later',true),15000);return}
   if(act==='lose')pbSaveLost(pbClone(PBK.list),'conflict');
   if(!pbTake(A,au))PBK.res='ACCOUNT BOOK HAS NO USABLE PLAYS, LEFT ALONE';return}
  if(act==='send'){const both=!!(A&&!A.empty&&L.linked&&L.t>L.st&&A.t>L.st);   /* both phones edited since the last sync and this one is the newer: the account's book is replaced, so it is kept once on this phone */
   if(await pbSend(c,path,A,au,false)){if(both)pbSaveLost(A.plays,'theirs');return}PBK.res='RETRYING (CHANGED MEANWHILE)'}}}
/* why: start | signin | front | edit | later. Everything but an edit or a sign-in waits a minute between runs. */
function pbSync(why,force){
 if(PBK.sy){PBK.again=true;return PBK.sy}
 let ok=false;try{ok=!!acEmail()&&acOk()}catch(e){quiet('pbk:pbSync',e)}if(!ok)return Promise.resolve();
 const nw=Date.now();if(!force&&why!=='edit'&&PBK.at&&nw-PBK.at<60000)return Promise.resolve();
 PBK.at=nw;
 PBK.sy=pbSyncRun(why).catch(e=>{PBK.res='NO SYNC ('+String(e&&(e.cgKind||e.code||e.kind)||'ERROR').toUpperCase().slice(0,24)+')'}).then(()=>{PBK.sy=null;if(PBK.again){PBK.again=false;pbSync('again',true)}});
 return PBK.sy}
function pbSyncSoon(){try{if(!acEmail())return;clearTimeout(PBK.sTmr);PBK.sTmr=setTimeout(()=>pbSync('edit'),4000)}catch(e){quiet('pbk:pbSyncSoon',e)}}
/* the owner's answer to the first-sign-in question (on HOME): k = 'acct' keeps the account's book, 'phone' keeps this phone's. The book that is not kept is saved once for RESTORE MINE. */
async function pbAskDo(k){const a=PBK.ask;if(!a)return;
 if(k==='acct'){pbSaveLost(pbClone(PBK.list),'choice');if(pbTake(a.A,a.au)){PBK.ask=null;PBK.res='KEPT THE ACCOUNT\'S'}else PBK.res='ACCOUNT BOOK HAS NO USABLE PLAYS, LEFT ALONE'}
 else{try{const c=await lnConn(),path='users/'+c.uid+'/playbook/book';
   if(await pbSend(c,path,a.A,a.au,true)){pbSaveLost(a.A.plays,'choice');PBK.ask=null;PBK.res='KEPT THIS PHONE\'S'}else PBK.res='CHANGED MEANWHILE, ASKING AGAIN'}catch(e){PBK.res='NO SYNC, ASKING AGAIN'}}
 pbRedraw();if(PBK.ask)pbSync('later',true)}
/* RESTORE MINE: the saved book comes back as the newest edit and goes up to the account. OK: it is let go. */
function pbRestore(){const o=pbLost();if(!o)return false;const inc=o.plays.filter(pbOk).slice(0,Math.max(PB_ACC,MAXP));if(!inc.length)return false;
 const l=pbList();l.splice(0,l.length,...pbClone(inc));pbTidy(l,1);PBK.libv=Math.max(PBK.libv,o.libv|0);pbFit();pbFlush();lsDel(PB_LOST);pbRedraw();return true}
function pbLostOk(){lsDel(PB_LOST);pbRedraw()}
/* the two lines of text */
const pbAskHtml=()=>{const a=PBK.ask;if(!a)return'';return`<div class="hsq" role="alert"><div class="sm">${sc('THIS PHONE AND YOUR ACCOUNT HAVE DIFFERENT PLAYBOOKS.')}</div><div class="hsqb"><button type="button" class="btn xs" data-pb="acct">${sc('KEEP THE ACCOUNT\'S ('+a.nA+' PLAYS)')}</button><button type="button" class="btn xs alt" data-pb="phone">${sc('KEEP THIS PHONE\'S ('+a.nL+' PLAYS)')}</button></div></div>`};
const pbLostHtml=()=>{const o=pbLost();if(!o||o.why==='choice')return'';const th=o.why==='theirs';   /* v4.35 (owner: "i just answered the question... it's still asking. what does restore mine mean?"): no second question after the owner chose on HOME (the other book is still kept quietly); plain words and plain buttons */
 return`<div class="pbl" role="status"><span class="sm">${th?'This device\'s playbook replaced a different one from another device. That other playbook is saved.':'Your playbook was changed on another device, so this device now uses that one. Your earlier playbook is saved.'}</span><span class="pblb"><button type="button" class="btn xs" data-pb="restore">${th?'USE THE OTHER ONE':'USE MY EARLIER ONE'}</button><button type="button" class="btn xs alt" data-pb="ok">KEEP THIS ONE</button></span></div>`};
try{document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-pb]');if(!b)return;const a=b.dataset.pb;
 if(a==='acct'||a==='phone')pbAskDo(a);else if(a==='restore')pbRestore();else if(a==='ok')pbLostOk()});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')pbSync('front')})}catch(e){quiet('pbk:start',e)}

/* ===== bh-head.js ===== */
/* v2.58: brain.js 1.3 (BOTS chat A) embedded UNCHANGED between this line and the next wrapper line; the wrapper only keeps its top-level names private */
const BRAIN=(function(){

/* ===== brain.js ===== */
'use strict';
const BRAIN_VERSION='brain 1.3 (Nov 24 2026: obs.runs + call.runPlay pass-through, STEERCAP, RUNS off, EDGEPEN, preset real; lab dodges; 1.2 = obs.field.oob, HOLE_GAIN, mid preset; 1.1 = obs.field, obs.run, gameStats, lab preset)';
/* brain.js (BOTS chat A, Nov 23 2026). Pixel Pigskin offense brain: plain JavaScript, no jsdom, no window, no game code.
   Observation in, action out. Extracted from bot10.js (the decisions only); everything the bot did through the game's internals
   (reading G, calling pp.snap / pp.throwAt / pp.doKick ...) now happens in an ADAPTER that builds `obs` and applies the returned action.
   Interface: claude/pixel-pigskin-brain-interface.md (units: yards, seconds; the offense moves toward +x; x = yards from the offense's own goal line (0..100), y = 0..40 across).

     const brain = makeBrain({skill, seed, params})   // skill: casual | default | strong | bomber | tester | mid | lab | real ; seed: number (its OWN mulberry32 stream) or pass rng: () => [0,1)
     brain.offense(obs)  -> {type, play, go4?}         // before the snap. type: pass | run | fg | punt | xp | two ; play: a concept name from obs.playbook or null (the game picks)
     brain.tick(obs)     -> {throw:{x,y,bullet}} | {steer, juke} | {kick:{aim,power}} | null      // after the snap, once per frame the adapter chooses (the bot used every game step of 0.033 s)
     brain.defense(obs)  -> null   // defense belongs to BOTS chat B (def-*.js): not here
     brain.reseed(n)               // restart the brain's own random stream (adapters do it at the start of a game and after each opponent drive, to replay a game)
     brain.stats()                 // counters the harness prints (throws, throw-aways, 4th-down tries ...): not decisions
     brain.gameStats()             // the same counters for THIS game only (since newGame()); stats() / T1 / CNT / CALLS stay live totals
   v1.1 (Nov 23 2026) adds OPTIONAL inputs, all off unless the observation carries them (no field = exactly the phone brain of v1.0, proved game for game):
     obs.field = {h, y0?, w?}   sidelines at y0 and y0+h (default 0 and 40; the phone's own {h:40} counts as no field). Moves the sideline steering edge, the out-of-bounds guard, the throw-away targets and the route clamp; clamps aimed throws into the field
     obs.run = {hole:{x,y}}     phase 'run' only: steer to the play's hole while it is ahead and the nearest defender is not in the way, else the old rule (any skill; the phone never sends it)
     skill 'lab'                a preset for the PC lab (holds the ball to about 1.4 s); the other presets are unchanged

   v1.2 (Nov 24 2026) adds, again OPTIONAL (no new input = exactly brain 1.1, proved game for game):
     obs.field.oob = yards          width of the strip along each sideline that the LAB counts as out of bounds (the lab: 1.0). The route clamp, the OBPEN guard and the aimed-throw clamp move in by that much (+ param OOBPAD, default 0; `lab` and `mid` set .5, because the sim scatters every throw about +-.5 yd). The throw-away still aims .3 yd from the sideline, so it still lands out.
     param HOLE_GAIN (default 1)    scales the hole-following steer (measured: lower is not better, see the lab report 2); RUNS:'steer' (dodging) is the run gain: strong and mid have it, lab and tester do not
     skill 'mid'                    preset between tester and lab (first release about 1.0 s, depth weight +.06, dodging runner); the other presets are unchanged
   v1.3 (Nov 24 2026) adds, again OPTIONAL (no new input and a phone preset = exactly brain 1.2, proved game for game):
     obs.runs = [{id, hole:{x,y}}]  presnap only: the run plays the game offers, each with its hole. Answer: call.runPlay = id (param RUNPLAY names the one to ask for; '' = never ask). Without obs.runs the answer is exactly as before.
     param RUNPLAY (default '')     the run play to ask for ('outside' in lab, mid, real: measured the best fixed play on 200 games a cell, no situation rule beat it)
     param STEERCAP (default 1)     largest steer magnitude of the hole-follow and of the dodge (lab, mid, real: .7; with it the adapter's brake flag is not needed)
     param RUNS 'off'               switches dodging off even when the preset has it
     params EDGEPEN, EDGEW (0, 3)   receiver score loses EDGEPEN per yard inside EDGEW yards of a sideline (needs obs.field; real: 2 and 5)
     skill 'lab' now dodges (RUNS steer, STEERCAP .7); skill 'mid' STEERCAP .7; skill 'real' is new; casual, default, strong, bomber and tester are unchanged
   The brain never sees the defensive scheme id, the rush assignments, the sack clock or who is in man or zone: those are `truth`, kept by the adapter for logs.
   Decisions use only what the offense could see: positions and velocities, its own routes as drawn, down, distance, clock, score, its own ratings. */
const _mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PRESETS={
 default:{},
 casual:{AIMERR:1.2,OPEN:1.5,MINWAIT:.55,NOADJ:1,NORP:1,RANDCALL:1,RT:'0.25,0.45',RUNSHARE:.40},
 strong:{MINWAIT:1.4,RUNS:'steer'},
 bomber:{RUNSHARE:.08,YARDW:.30,Z_YARDW:.30,M_YARDW:.30,OPEN:1.2,MAXWAIT:3.0,MINWAIT:.9,PICKTOP:4,NORP:1,DEEPCALL:1},
 /* tester: fitted Nov 20 2026 to the first real games (cp 61%, 12.3 yds/att, 27 att, ~25 points): bomber style, aim error 3.3, depth preference .12 */
 tester:{RUNSHARE:.08,YARDW:.12,Z_YARDW:.12,M_YARDW:.12,OPEN:1.2,MAXWAIT:3.0,MINWAIT:.9,PICKTOP:4,NORP:1,DEEPCALL:1,AIMERR:3.3,PAT:'chart',GO4:'short'},
 /* lab: OPTIONAL preset for the PC lab (Nov 23 2026); NOT for the phone game. Tester's style, but it holds the ball to about 1.4 s before the first release: the lab's sack clock is about 1.6 s and at 0.9 s every receiver
    is 6 to 10 yd clear, so the OPEN test alone never says wait. Depth preference .06 lower than the tester's .12 -> -.1 (a deep throw spends 1.5 s in the air; 11% of 15 to 25 yd throws were intercepted at 1 s).
    Fitted on 200 lab games a cell WITH obs.field and obs.run on (the lab adapter should send both; see claude/pixel-pigskin-bots-brain-lab-report.md). */
 lab:{RUNSHARE:.08,YARDW:-.1,Z_YARDW:-.1,M_YARDW:-.1,OPEN:1.2,MAXWAIT:3.0,MINWAIT:1.4,PICKTOP:4,NORP:1,AIMERR:3.3,PAT:'chart',GO4:'short',OOBPAD:.5,RUNS:'steer',STEERCAP:.7,RUNPLAY:'outside'},   /* 1.3: lab now dodges (RUNS steer), caps the steer at .7 and, when the adapter sends obs.runs, asks for the outside run */
 /* mid (v1.2): between tester and lab. Depth preference +.06 (flats no longer win ties), first release at about 1.0 s, with obs.field.oob the aimed throw stays .5 yd further in. See the lab report 2 for the table. */
 mid:{RUNS:'steer',RUNSHARE:.08,YARDW:.06,Z_YARDW:.06,M_YARDW:.06,OPEN:1.2,MAXWAIT:3.0,MINWAIT:1.0,PICKTOP:4,NORP:1,AIMERR:3.3,PAT:'chart',GO4:'short',OOBPAD:.5,STEERCAP:.7,RUNPLAY:'outside'},   /* 1.3: STEERCAP .7 (the brake flag is not needed), outside run when obs.runs is sent */
 /* real (v1.3): between mid and lab, fitted on 200 lab games a cell for the four realism targets (sacks .5-1.5, interceptions 1.0-1.5, completion 55-65 %, yd/att 9-12). EDGEPEN keeps throws off the sidelines. See claude/pixel-pigskin-bots-run-choice-report.md. */
 real:{RUNS:'steer',RUNSHARE:.08,YARDW:.06,Z_YARDW:.06,M_YARDW:.06,OPEN:7,PRESS:1.0,MAXWAIT:3.0,MINWAIT:1.0,PICKTOP:4,NORP:1,AIMERR:3.4,PAT:'chart',GO4:'short',OOBPAD:.5,STEERCAP:.7,RUNPLAY:'outside',EDGEPEN:2,EDGEW:5}};
const DEFAULTS={FEEL:0,OPEN:2.2,MINWAIT:.55,PRESS:3.0,MAXWAIT:2.6,DEAD:.8,AIMERR:.4,TICK:.05,PREDH:.5,ARMPEN:.5,YARDW:.06,OBPEN:3,TAX:4,TREAD:.45,TMAN:.8,READWAIT:1,ROTYW:.08,RUSHK:1.3,RUSHCL:.8,ZDROP:1,MANDROP:2,
 ROTMV:1.2,DEEPD:8,MLDIST:3,MLN:2,BLITZN:5,B_MINWAIT:.45,B_PRESS:1.5,B_OPEN:1.5,B_SHORT:.15,B_NEAR:.03,M_YARDW:0,Z_YARDW:.16,PICKTOP:8,SHORTYD:3,LONGYD:8,RZ:10,TWOFR:.3,
 LONG3:7,SHORT3:3,RUNSHORT:1.6,RUN3SHORT:1.8,SHARE_K:.5,NOADJ:0,NORP:0,RANDCALL:0,DEEPCALL:0,ST_LOOK:.7,ST_RANGE:14,ST_CLOSE:9,ST_JUKE:2.0,ST_JCD:.8,ST_EDGE:5,ST_GAIN:1,RUNSHARE:.35,OOBPAD:0,HOLE_GAIN:1,STEERCAP:1,HOLE_AHEAD:.5,HOLE_NEAR:3.5,HOLE_LAT:2.5,HOLE_K:2,EDGEPEN:0,EDGEW:3};
const CALLW0={base:{quick:.5,med:1,deep:.5},short:{quick:3,med:0,deep:-2},long:{quick:-1.5,med:1.5,deep:1.5},rz:{gl:1.2,deep:-3,quick:.5},twomin:{side:4},hi2:{deep:-.8,med:.5},hi1:{deep:.8},manlook:{quick:.4,med:.3}};
const SIDE=new Set(['out','corner','flat','comeback']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clampv=(x,a,b)=>Math.max(a,Math.min(b,x));
/* OPTIONAL obs.field = {h, y0?, w?, oob?}: the sidelines are at y = y0 and y = y0+h (y0 default 0; the phone is h 40, y0 0). w (length) is carried for the adapter, the brain does not use it.
   oob (yards, brain 1.2): the width of the strip along each sideline in which the GAME calls a ball out (the PC lab: 1.0). With oob > 0 the three margins that keep a ball or a receiver in play
   (aimed-throw clamp .3, receiver clamp .5, out-of-bounds guard .8) start at the edge of that strip: edge + oob + margin. The throw-away target keeps its own margin from the SIDELINE (y0+.3), because it must still land out.
   No oob (or 0): every number is what brain 1.1 used. Without a field F0 holds the phone's literal numbers (so nothing moves by even a rounding step). */
const F0={on:false,lo:0,hi:40,mid:20,clLo:.5,clHi:39.5,obLo:.8,obHi:39.2,taLo:.3,taHi:39.7,amLo:.3,amHi:39.7};
let _fKey=null,_fVal=F0;
function fieldOf(o,pad){const f=o&&o.field;if(!f||!(f.h>0)||!isFinite(f.h))return F0;const y0=isFinite(f.y0)?+f.y0:0,oob=(f.oob>0&&isFinite(f.oob))?+f.oob+(pad>0?+pad:0):0;if(f.h===40&&y0===0&&!oob)return F0;   /* the phone's own field = no field at all: nothing moves, not even the aimed-throw clamp */
 if(_fKey&&_fKey.h===f.h&&_fKey.y0===y0&&_fKey.oob===oob)return _fVal;const lo=y0,hi=y0+f.h;_fKey={h:f.h,y0,oob};
 _fVal={on:true,lo,hi,mid:(lo+hi)/2,clLo:lo+oob+.5,clHi:hi-oob-.5,obLo:lo+oob+.8,obHi:hi-oob-.8,taLo:lo+.3,taHi:hi-.3,amLo:lo+oob+.3,amHi:hi-oob-.3};return _fVal}

function makeBrain(opts){
 opts=opts||{};
 const skill=String(opts.skill||'default').toLowerCase();
 if(!PRESETS[skill])throw new Error('unknown skill '+skill);
 const PR=PRESETS[skill],OV=opts.params||{};
 const has=n=>OV[n]!=null&&OV[n]!=='';
 const K=(n,d)=>has(n)?+OV[n]:(n in PR?+PR[n]:d),KS=(n,d)=>has(n)?String(OV[n]):(n in PR?String(PR[n]):d);
 const C={};for(const n in DEFAULTS)C[n]=K(n,DEFAULTS[n]);
 const RUNSMODE=(r=>r==='off'?'':r)(KS('RUNS','')),RUNPLAYP=KS('RUNPLAY',''),PATP=KS('PAT','coin'),GO4P=KS('GO4','none');
 let RTLO=.1,RTHI=.25;{const s=KS('RT','');if(s){const a=s.split(',').map(Number);RTLO=a[0];RTHI=a.length>1?a[1]:a[0]}}
 const CALLW=JSON.parse(JSON.stringify(CALLW0));
 if(C.DEEPCALL){CALLW.base={quick:-1,med:.5,deep:2.5};CALLW.short={quick:1,med:0,deep:-.5};CALLW.hi2={deep:0,med:.5}}
 const FORCEPLAY=opts.forceCall||null;   /* a concept name every pass snap (the harness's CALL switch); 'random' = no call, the game picks */
 let FORCE=FORCEPLAY==='random'?'random':FORCEPLAY;
 if(!FORCE&&C.RANDCALL)FORCE='random';
 let rng=typeof opts.rng==='function'?opts.rng:_mb((opts.seed|0));
 const rnd=(a,b)=>a+rng()*(b-a),gauss=()=>{let u=0,v=0;while(!u)u=rng();while(!v)v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
 /* ---------- memory across plays ---------- */
 const mem={callcnt:{run:0,pass:0},lastJuke:-9};
 const T1={n:0,tsum:0,OPEN:0,PRESS:0,MAXWAIT:0,away:0,lost:0};
 const CNT={go4:0,two:0,pat:0,carries:0,jukes:0};
 const CALLS={};
 let P=null;          /* state of the current play */
 const snap=()=>({T1:Object.assign({},T1),CNT:Object.assign({},CNT),calls:Object.assign({},CALLS),callcnt:Object.assign({},mem.callcnt)});
 let G0={T1:{},CNT:{},calls:{},callcnt:{}};   /* totals at the start of this game (zero until newGame()) */
 let FEAT=null,PBREF=null;
 /* ---------- playbook features (obs.playbook: [{name, routes:[{t,d,end:{x,y}}]}], blockers already left out) ---------- */
 function buildFeat(pb){
  PBREF=pb;
  FEAT=pb.filter(q=>q.name!=='HAIL MARY').map(q=>{const rs=q.routes;const n=rs.length||1;const ends=rs.map(s=>s.end||{x:(s.d||0),y:s.y||20});
   return{q,n,rs,ends,quick:rs.filter(s=>(s.d||0)<=9).length/n,med:rs.filter(s=>(s.d||0)>=10&&(s.d||0)<=15).length/n,deep:rs.filter(s=>(s.d||0)>=16).length/n,side:rs.filter(s=>SIDE.has(s.t)&&(s.d||0)>=6).length/5}})}
 const glFeat=(f,gd)=>{const e=f.rs.map(s=>(s.d||0));let c=0;e.forEach(d=>{if(d>=gd-2&&d<=gd+8)c++});
  let pr=0;for(let i=0;i<f.rs.length;i++)for(let j=i+1;j<f.rs.length;j++){const a=e[i],b=e[j];if(a>=gd-2&&b>=gd-2&&a<=gd+8&&b<=gd+8&&Math.abs(f.ends[i].y-f.ends[j].y)<=5)pr++}
  return c+.25*pr};
 /* ---------- helpers on obs ---------- */
 const dist1=o=>Math.max(.5,Math.min(o.fd,100)-o.los);
 function preRead(o){const los=o.los;let deep=0,man=0;
  for(const d of o.defenders)if(d.x-los>=C.DEEPD)deep++;
  const eligible=o.receivers.filter(r=>r.route!=='block');
  for(const r of eligible){for(const d of o.defenders){if(d.k==='DL')continue;if(Math.abs(d.y-r.y)<=2.2&&d.x-los>=0&&d.x-los<=C.MLDIST){man++;break}}}
  return{deep,man,manLook:man>=C.MLN}}
 /* ---------- before the snap ---------- */
 function pickConcept(o,pre){
  const d1=dist1(o),gd=100-o.los;
  const half1End=o.clock>o.qLen*2&&o.clock<=o.qLen*2+o.qLen*C.TWOFR,gameEnd=o.clock<=o.qLen*C.TWOFR;
  const sit=['base'];if(d1<=C.SHORTYD)sit.push('short');if(d1>=C.LONGYD)sit.push('long');if(gd<=C.RZ)sit.push('rz');
  if((half1End||(gameEnd&&o.score.me<=o.score.op))&&!o.pat)sit.push('twomin');
  if(pre.deep>=2)sit.push('hi2');else sit.push('hi1');if(pre.manLook)sit.push('manlook');
  const sc=FEAT.map(f=>{let s=0;for(const k of sit){const w=CALLW[k];for(const n in w){s+=w[n]*(n==='gl'?glFeat(f,gd):f[n])}}return{f,s:s+rng()*.01}}).sort((a,b)=>b.s-a.s);
  const top=sc.slice(0,Math.max(1,C.PICKTOP)),pk=top[Math.floor(rng()*top.length)];
  return pk.f.q.name}
 function runOrPass(o,run){
  if(C.NORP)return rng()<run?'run':'pass';
  const d1=dist1(o),tot=mem.callcnt.run+mem.callcnt.pass,share=tot?mem.callcnt.run/tot:run;
  let p=Math.min(.9,Math.max(.05,run+C.SHARE_K*(run-share)));
  if(o.down===3&&d1>=C.LONG3)p=0;else if(o.down===3&&d1<=C.SHORT3)p=Math.min(.9,p*C.RUN3SHORT);else if(d1<=C.SHORTYD)p=Math.min(.9,p*C.RUNSHORT);
  return rng()<p?'run':'pass'}
 /* 4th down: none = kick or punt; short = go for it on 4th and 2 or less from the 45 on, and when trailing in the last half quarter from the 40 on */
 function goFor(o){if(GO4P!=='short')return false;const togo=dist1(o);
  if((togo<=2&&o.los>=45&&o.los<100)||(o.clock<=o.qLen*.5&&o.score.me<o.score.op&&o.los>=40)){CNT.go4++;return true}return false}
 /* extra point: coin = 50/50; kick = always kick; chart = a late-game chart (mine, not official): in the 4th quarter go for two when the lead after the touchdown is -2, -5 or +5, else kick */
 function patTwo(o){if(PATP==='kick'){CNT.pat++;return false}let t;if(PATP==='chart'){const d=o.score.me-o.score.op;t=o.clock<=o.qLen&&(d===-2||d===-5||d===5)}else t=rng()<.5;if(t)CNT.two++;CNT.pat++;return t}
 function pickRun(o){for(const r of o.runs)if(r&&r.id===RUNPLAYP)return r.id;return null}
 function offense(o){
  P=null;
  if(o.mode==='patchoice'){ /* the game is asking: extra point or two */
   return{type:patTwo(o)?'two':'xp'}}
  if(o.down===4&&!goFor(o)){return{type:o.los>=55?'fg':'punt'}}
  if(!FEAT||PBREF!==o.playbook)buildFeat(o.playbook);
  const pre=preRead(o);
  const type=runOrPass(o,C.RUNSHARE);mem.callcnt[type]++;
  if(type==='run')CNT.carries++;
  let play=null;
  if(type==='pass'){if(FORCE&&FORCE!=='random')play=FORCE;else if(!FORCE)play=pickConcept(o,pre);if(play)CALLS[play]=(CALLS[play]||0)+1}
  P={pre,next:0,pending:null,read:null,cover:null,rushSet:new Set(),blitz:false,man:false,zone:false,rot:false,rt:null,type};
  if(type==='run'&&RUNPLAYP&&Array.isArray(o.runs)){const rp=pickRun(o);if(rp)return{type,play,go4:o.down===4,runPlay:rp}}   /* 1.3: only when the adapter lists its run plays (obs.runs) and the param RUNPLAY names one */
  return{type,play,go4:o.down===4}}
 /* ---------- after the snap: predicting a receiver, scoring him ---------- */
 const airSpd=(o,x)=>{const fl=o.bullet?0:clampv((x-o.los-10)/15,0,1);return o.ballSpeed*(1-.18*fl)};
 function predictRec(r,t,F){
  F=F||F0;let x=r.x,y=r.y,i=0,left=r.spd*t;const path=r.path;
  for(let g=0;g<20&&left>0;g++){
   const pt=path[i];
   if(!pt){if(r.cont){const a=r.lastLeg[1],b=r.lastLeg[0];const ux=a.x-b.x,uy=a.y-b.y,L=Math.hypot(ux,uy)||1;x+=ux/L*left;y+=uy/L*left}break}
   const d=Math.hypot(pt.x-x,pt.y-y);
   if(d<=left){x=pt.x;y=pt.y;left-=d;i++}else{x+=(pt.x-x)/d*left;y+=(pt.y-y)/d*left;left=0}}
  return{x,y:clampv(y,F.clLo,F.clHi)}}   /* a route that leaves the field is held at the sideline band (phone: 0.5..39.5) */
 const maxThrow=o=>(28+3*o.qb.arm)*(o.bullet?.7:1);
 function lead(o,r,extra){const q=o.qb,F=fieldOf(o,C.OOBPAD);let p={x:r.x,y:r.y},tf=dist(q,r)/airSpd(o,r.x);
  for(let i=0;i<4;i++){p=predictRec(r,extra+tf,F);tf=Math.max(.3,dist(q,p)/airSpd(o,p.x))}
  return{p,tf}}
 function scoreRec(o,r,ctx){
  const F=fieldOf(o,C.OOBPAD),q=o.qb,{p,tf}=lead(o,r,ctx.rtMean),arr=ctx.rtMean+tf,h=Math.min(arr,C.PREDH);let sep=12;
  for(const d of o.defenders){const dx=d.x+d.vx*h,dy=d.y+d.vy*h;const s=Math.hypot(dx-p.x,dy-p.y);if(s<sep)sep=s}
  const over=Math.max(0,dist(q,p)-maxThrow(o));
  let s=sep-C.ARMPEN*over+ctx.yardw*(p.x-o.los)-((p.y<=F.obLo||p.y>=F.obHi)?C.OBPEN:0);
  if(C.EDGEPEN&&F.on){const ed=Math.min(p.y-F.lo,F.hi-p.y);if(ed<C.EDGEW)s-=C.EDGEPEN*(C.EDGEW-Math.max(0,ed))}   /* 1.3: sideline habit, default 0 = off */
  if(ctx.blitz)s+=C.B_NEAR*Math.max(0,12-(p.x-o.los))-C.B_SHORT*Math.max(0,p.x-o.los-6);
  return{r,s,sep,p}}
 function throwAway(o){const F=fieldOf(o,C.OOBPAD);let best=null,bd=-1;for(const y of[F.taLo,F.taHi]){const x=o.los+C.TAX;let m=99;for(const d of o.defenders)m=Math.min(m,Math.hypot(d.x-x,d.y-y));if(m>bd){bd=m;best=({x,y})}}
  return{throw:{x:best.x,y:best.y,bullet:false}}}
 /* reading the defense from how it MOVES (the observation the offense really has) */
 function readRush(o){const t=o.t,q=o.qb;let rush=0;const set=new Set();
  o.defenders.forEach((d,i)=>{const p0=o.preSnap.defenders[i],disp=Math.hypot(d.x-p0.x,d.y-p0.y),cl=dist(p0,q)-dist(d,q);
   if(disp<C.RUSHK*t&&cl>=C.RUSHCL*disp){rush++;set.add(i)}});
  return{rush,set}}
 function readCover(o){let drop=0,rot=0,cov=0;
  o.defenders.forEach((d,i)=>{if(P.rushSet.has(i))return;cov++;const p0=o.preSnap.defenders[i],dx=d.x-p0.x;
   if(p0.x-o.los>=C.DEEPD&&dx<=-C.ROTMV)rot++;
   if(dx>=C.ZDROP)drop++});
  return{mir:cov-drop,drop,rot,cov,man:drop<=C.MANDROP}}
 function fire(o){
  const why=P.pending.why;let r=o.receivers.find(x=>x.id===P.pending.rid),away=false;   /* the receiver as he is NOW (the game's object moves between the decision and the release) */
  if(why!=='OPEN'){
   const ctx={rtMean:0,blitz:!!P.blitz,yardw:(P.man?C.M_YARDW:P.zone?C.Z_YARDW:C.YARDW)+(P.rot?C.ROTYW:0)};let best=null;
   for(const x of o.receivers){if(!qpOk(o,x))continue;const sr=scoreRec(o,x,ctx);if(!best||sr.s>best.s)best=sr}
   if(!best||best.sep<C.DEAD)away=true;else r=best.r}
  const t=o.t;T1.n++;T1.tsum+=t;P.why=why;P.tt=t;
  if(away){P.away=1;T1.away++;T1[why]++;return throwAway(o)}
  T1[why]++;
  const {p}=lead(o,r,0);
  const tx=p.x+gauss()*C.AIMERR;let ty=p.y+gauss()*C.AIMERR;
  const F=fieldOf(o,C.OOBPAD);if(F.on)ty=clampv(ty,F.amLo,F.amHi);   /* only when the adapter sent a field: an aimed throw never leaves it (the phone path is untouched) */
  return{throw:{x:tx,y:ty,bullet:false}}}
 const qpOk=(o,r)=>r.route!=='block'&&(!o.qp||!o.qp.ids||o.qp.ids.includes(r.id));   /* v4.93 (#208): on a ROLL / BOOT only the roll-side receivers (obs.qp.ids, from the engine; BOOTLEG's deep crosser ends on the boot side so it is one) */
 function passTick(o){
  const t=o.t;
  if(!P.rt)P.rt=rnd(RTLO,RTHI);
  const STEP2=true;
  if(STEP2&&!P.read&&t>=C.TREAD){const r=readRush(o);P.read=r;P.rushSet=r.set;P.blitz=r.rush>=C.BLITZN&&!C.NOADJ;P.readInfo={rush:r.rush}}
  if(STEP2&&P.read&&!P.cover&&t>=C.TMAN){const c=readCover(o);P.cover=c;P.man=c.man&&!C.NOADJ;P.zone=!c.man&&!C.NOADJ;P.rot=c.rot>0&&!C.NOADJ;P.readInfo=Object.assign(P.readInfo||{},{man:c.man,mir:c.mir,rot:c.rot,cov:c.cov})}
  if(o.scrOk&&!P.scr&&!(P.pending&&P.pending.why==='OPEN')){const q=o.qb;let dq=99;for(const d of o.defenders){const s=dist(d,q);if(s<dq)dq=s}
   if(dq<=C.PRESS*.6){P.scr=1;P.pending=null;let up=0,dn=0;for(const d of o.defenders){if(d.y>q.y)up+=1/Math.max(1,dist(d,q));else dn+=1/Math.max(1,dist(d,q))}return{scr:{x:-.2,y:up<dn?1:-1}}}}   /* v4.94 (#209): near a sack, unless a throw to an open man is coming, he runs toward the side with more room, then reads again (only when the engine's SCR_BOT is on) */
  if(P.pending){if(t>=P.pending.at)return fire(o);return null}
  if(t<P.next)return null;P.next=t+C.TICK;
  const blitz=!!P.blitz,minwait=blitz?C.B_MINWAIT:(STEP2&&C.READWAIT&&!C.NOADJ?Math.max(C.MINWAIT,C.TMAN):C.MINWAIT),open=blitz?C.B_OPEN:C.OPEN,press=C.PRESS*(blitz?C.B_PRESS:1);
  const q=o.qb;let dq=99;for(const d of o.defenders){const s=dist(d,q);if(s<dq)dq=s}
  if(t<minwait&&!(t>=C.TMAN&&dq<=C.FEEL))return null;   /* #783: a rusher within FEEL yd: he doesn't wait any longer (0 = off, as before) */
  const ctx={rtMean:(RTLO+RTHI)/2,blitz,yardw:(P.man?C.M_YARDW:P.zone?C.Z_YARDW:C.YARDW)+(P.rot?C.ROTYW:0)};
  if(o.qp&&!o.qp.set&&dq>press)return null;   /* v4.93 (#208): on a ROLL / BOOT he waits until he is set, unless the rush is on him */
  let best=null;for(const r of o.receivers){if(!qpOk(o,r))continue;const sr=scoreRec(o,r,ctx);if(!best||sr.s>best.s)best=sr}
  if(!best)return null;
  let why=null;if(best.s>=open)why='OPEN';else if(dq<=press)why='PRESS';else if(t>=C.MAXWAIT)why='MAXWAIT';
  if(why)P.pending={at:t+P.rt,why,rid:best.r.id};
  return null}
 /* ---------- steering the ball carrier (skill strong: RUNS=steer) ---------- */
 /* OPTIONAL obs.run = {hole:{x,y}} (the play's designed hole, same axes as the rest). Follow it while it is ahead of the carrier and the nearest defender is not in the way;
    otherwise return null and the caller falls back to today's rule. Never asks for the lab's "brake" (the action has one steer number, -1..1 across the field). */
 function holeSteer(o,F){
  const r=o.runner,h=o.run&&o.run.hole;if(!r||!h||!isFinite(h.x)||!isFinite(h.y))return null;
  if(!(h.x-r.x>C.HOLE_AHEAD))return null;
  const dy=h.y-r.y,sg=Math.sign(dy);let nd=null,nn=99;
  for(const d of o.defenders){const dx=d.x-r.x;if(dx<-1)continue;const dd=Math.hypot(dx,d.y-r.y);if(dd<nn){nn=dd;nd=d}}
  if(nd&&nn<=C.HOLE_NEAR&&sg!==0&&Math.sign(nd.y-r.y)===sg&&Math.abs(nd.y-r.y)<=Math.abs(dy)+.5&&Math.abs(nd.y-r.y)<C.HOLE_LAT)return null;   /* he stands between me and the hole */
  let sv=clampv(dy/C.HOLE_K,-1,1);
  const E=C.ST_EDGE;if(r.y<F.lo+E)sv=Math.max(sv,(F.lo+E-r.y)/E);if(r.y>F.hi-E)sv=Math.min(sv,-(r.y-(F.hi-E))/E);
  return{steer:clampv(sv*C.ST_GAIN*C.HOLE_GAIN,-C.STEERCAP,C.STEERCAP)}}
 function steerTick(o){
  const r=o.runner;if(!r)return null;
  if(RUNSMODE==='steerrun'&&o.type!=='run')return null;
  const F=fieldOf(o,C.OOBPAD);
  const th=[];
  for(const d of o.defenders){const dx=d.x-r.x,dy=d.y-r.y;if(dx<-2)continue;const dd=Math.hypot(dx,dy);if(dd>C.ST_RANGE)continue;th.push({d,dd})}
  th.sort((a,b)=>a.dd-b.dd);
  let sv=0;
  if(th.length){
   const n=th[0],t=Math.min(C.ST_LOOK,n.dd/Math.max(6,r.spd||9));
   const lat=x=>(x.d.y+x.d.vy*t)-(r.y+r.vy*t);
   const py=lat(n),s=Math.abs(py)<.4?(r.y<F.mid?1:-1):Math.sign(py);
   const same=th.length>1&&Math.sign(lat(th[1]))===s;
   const closeness=clampv(1.3-n.dd/C.ST_CLOSE,.25,1);
   if(!same)sv=-s*closeness;else if(Math.abs(py)<2.5)sv=-s*closeness*.6;else sv=0}
  const E=C.ST_EDGE;if(r.y<F.lo+E)sv=Math.max(sv,(F.lo+E-r.y)/E);if(r.y>F.hi-E)sv=Math.min(sv,-(r.y-(F.hi-E))/E);
  const act={steer:clampv(sv*C.ST_GAIN,-C.STEERCAP,C.STEERCAP)};
  const t=o.t;
  if(!(r.jcd>0)&&t-mem.lastJuke>=C.ST_JCD){
   for(const d of o.defenders){const dd=dist(d,r);if(dd<C.ST_JUKE&&((d.x-r.x)*(d.vx-r.vx)+(d.y-r.y)*(d.vy-r.vy))<0){act.juke=true;mem.lastJuke=t;CNT.jukes++;break}}}
  return act}
 /* ---------- kicks: aim for the wind, power for the distance (obs.kick = {dist, maxR, wind}) ---------- */
 function kickTick(o){const a=o.kick;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;return{kick:{aim:-ao*10,power:140*pw}}}
 function tick(o){
  if(o.phase==='kickaim')return kickTick(o);
  if(!P)return null;
  if(o.phase==='back'&&o.type==='pass')return passTick(o);
  if(o.phase==='run'){
   if(o.run){const a=holeSteer(o,fieldOf(o,C.OOBPAD));if(a)return a}   /* obs.run only: any skill follows the hole while it is clear */
   if(RUNSMODE)return steerTick(o)}
  return null}
 return{
  skill,params:C,offense,tick,version:BRAIN_VERSION,
  T1,CNT,CALLS,callcnt:mem.callcnt,cur(){return P},setForce(f){FORCE=f||null;if(!FORCE&&C.RANDCALL)FORCE='random'},   /* live counters (the harness reads them), the current play's state, a switch for the matrix harness */
  defense(obs){return null},   /* BOTS chat B writes the defensive brain (def-*.js); nothing here */
  reseed(n){rng=_mb(n|0)},
  setRng(f){rng=f},
  newGame(){P=null;G0=snap()},   /* also restarts gameStats() */
  gameStats(){const n=snap(),d=(a,b)=>{const r={};for(const k in a)r[k]=typeof a[k]==='number'?a[k]-(b&&b[k]||0):a[k];return r};
   const T=d(n.T1,G0.T1),calls=d(n.calls,G0.calls),cc=d(n.callcnt,G0.callcnt);
   return{throws:T.n,releaseSum:T.tsum,releaseMean:T.n?T.tsum/T.n:0,why:{OPEN:T.OPEN,PRESS:T.PRESS,MAXWAIT:T.MAXWAIT,away:T.away},lost:T.lost,
    runCalls:cc.run,passCalls:cc.pass,concepts:calls,carries:d(n.CNT,G0.CNT).carries,jukes:d(n.CNT,G0.CNT).jukes,goForIt:d(n.CNT,G0.CNT).go4,two:d(n.CNT,G0.CNT).two,pat:d(n.CNT,G0.CNT).pat}},   /* this game only (since newGame(); a brain that never had newGame() counts from creation) */
  stats(){return{T1:Object.assign({},T1),CNT:Object.assign({},CNT),calls:Object.assign({},CALLS),callcnt:Object.assign({},mem.callcnt)}},
  lastRead(){return P&&P.readInfo?Object.assign({},P.readInfo):null},   /* what the brain thought it saw (for a log; compare with the adapter's truth) */
  runsMode:RUNSMODE,runShare:C.RUNSHARE
 }}
if(typeof module!=='undefined'&&module.exports)module.exports={makeBrain,PRESETS,_mb,BRAIN_VERSION};

/* ===== bh-tail.js ===== */

return{makeBrain,PRESETS,BRAIN_VERSION}})();

/* ===== lg-engine.js ===== */
/* lg-engine.js (v2.22): THE SHARED LEAGUE ENGINE. Pure: no S, G, DOM, localStorage or window, no UI function. Everything comes in as arguments
   (the league object L, the season, a function rt(id) that returns a team's {off,def}, the human result(s) of the week).
   The game build includes this text inside its IIFE before lg.js; Node, the league tool and HQ load the same text with require() (the guard at the end).
   Every random draw that decides a league game comes from ONE stream per game: lgMulberry32(lgSeedFor(leagueSeed, season, week, gameIndex)).
   One game's draws depend ONLY on those four numbers (never on call order, on how many games ran before it, or on the human's result).
   gameIndex = the pair's position in L.sched[week]; playoffs: week = 100 + round, gameIndex = the game's position in lgPoGames(L).
   leagueSeed = lgLeagueSeed(L): a numeric L.seed if there is one, otherwise a hash of this season's schedule (nothing is saved).
   League CREATION (names, ratings, colors, the schedule) is not here: it keeps Math.random in the game's lg.js. */
const LGE=(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* v1.63: two league formats. NFL = 32 teams / 2 conferences / 8 divisions / 17 games / 14-team playoff.
   COLLEGE = 60 teams / 6 conferences of 10 / 12 games (9 conference + 3 non-conference) / 12-team playoff
   (6 conference champions + 6 at-large, the 4 best champions get a bye, reseeded each round). L.fmt picks the format (old saves have none = NFL).
   Team ids: id = conf*perConf + div*per + slot. */
const LGF={
 NFL:{id:'NFL',tag:'NFL FORMAT',btn:'NFL: 32 TEAMS',nc:2,dv:4,per:4,games:17,byes:1,homeRds:3,noTie:false,spread:1,
  conf:['PIXEL CONF','GRIDIRON CONF'],div:['NORTH','SOUTH','EAST','WEST'],
  rnd:['WILD CARD','DIVISIONAL','CONF FINAL','PIGSKIN BOWL'],champ:'PIGSKIN BOWL CHAMPIONS!',
  info:'2 CONFERENCES - 8 DIVISIONS - 17 GAMES - 14 TEAM PLAYOFF.',
  poTxt:'7 TEAMS PER CONFERENCE: 4 DIVISION WINNERS AND 3 WILD CARDS. SEED 1 GETS A BYE.',miss:'ONLY 7 TEAMS PER CONFERENCE GET IN.',
  help:'17 GAMES - PLAY EACH WEEK OR SKIP IT. 4 DIVISION WINNERS + 3 WILD CARDS PER CONFERENCE MAKE THE PLAYOFFS, SEED 1 GETS A BYE. WIN THE PIGSKIN BOWL.'},
 COL:{id:'COL',tag:'COLLEGE FORMAT',btn:'COLLEGE: 60 TEAMS',nc:6,dv:1,per:10,games:12,byes:4,homeRds:1,noTie:true,spread:1.3,
  conf:['ATLANTIC','LAKES','MOUNTAIN','PACIFIC','SOUTHERN','PLAINS'],div:[''],
  rnd:['FIRST ROUND','QUARTERFINAL','SEMIFINAL','NATIONAL TITLE'],champ:'NATIONAL CHAMPIONS!',
  info:'6 CONFERENCES OF 10 - 12 GAMES (9 CONFERENCE + 3 NON-CONFERENCE) - 12 TEAM PLAYOFF.',
  poTxt:'12 TEAMS: THE 6 CONFERENCE CHAMPIONS (BEST CONFERENCE RECORD) + 6 AT-LARGE TEAMS. THE 4 BEST CHAMPIONS GET A BYE.',miss:'ONLY 12 OF THE 60 TEAMS GET IN.',
  help:'12 GAMES - 9 IN YOUR CONFERENCE, 3 NON-CONFERENCE. THE 6 CONFERENCE CHAMPIONS + 6 AT-LARGE TEAMS MAKE THE 12-TEAM PLAYOFF, THE 4 BEST CHAMPIONS GET A BYE. WIN THE NATIONAL TITLE.'}};
const lgCfg=L=>LGF[(L&&L.fmt)||'NFL'],lgN=c=>c.nc*c.dv*c.per;

/* ----- the seeded generator and the per-game seed ----- */
/* mulberry32: a 32-bit seed in, a function out that returns numbers in [0,1) */
function lgMulberry32(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
/* seedFor: four numbers in, one 32-bit seed out (a murmur-style mix; the same on every device) */
function lgSeedFor(leagueSeed,season,week,gameIndex){
 let h=(leagueSeed>>>0)^0x9E3779B9;
 for(const v of[season,week,gameIndex]){h^=(v|0)+0x7F4A7C15;h=Math.imul(h^(h>>>16),0x85EBCA6B);h=Math.imul(h^(h>>>13),0xC2B2AE35);h^=h>>>16}
 return h>>>0}
/* the league's seed number: a numeric L.seed if the league has one (the game's L.seed is the playoff seed MAP, an object, so it never counts), else an FNV-1a hash of the team count and this season's schedule. Never saved. */
function lgLeagueSeed(L){
 if(typeof L.seed==='number'&&isFinite(L.seed))return L.seed>>>0;
 let h=0x811C9DC5;const add=v=>{v|=0;h=Math.imul(h^(v&255),0x01000193);h=Math.imul(h^((v>>>8)&255),0x01000193)};
 add(L.teams.length);const S=L.sched||[];for(const rd of S){add(1000+rd.length);for(const g of rd){add(g[0]);add(g[1])}}
 return h>>>0}

/* ----- the game ----- */
const lgGauss=rng=>(rng()+rng()+rng()-1.5)*2;     /* about N(0,1), fed by a stream; as the game always had it */
/* A, B = {off,def}; noTie = playoffs or a no-tie format; hfa: true = A is the home team, false = B is, null/undefined = neutral (v1.56) */
function lgSim(A,B,noTie,hfa,rng){
 const mu=(o,d)=>clamp(22+(o-d)*2.4,6,40),h=hfa===true?1.2:hfa===false?-1.2:0;
 let pa=clamp(Math.round(mu(A.off,B.def)+h+lgGauss(rng)*6),0,56),pb=clamp(Math.round(mu(B.off,A.def)-h+lgGauss(rng)*6),0,56);
 if(noTie&&pa===pb){if(rng()<.5)pa+=3;else pb+=3}
 return[pa,pb]}
/* one league game with its own stream (a = first team of the pair, b = second) */
function lgGame(L,ls,season,week,gi,rt,a,b,po,hfa){
 return lgSim(rt(a),rt(b),!!(po||lgCfg(L).noTie),hfa,lgMulberry32(lgSeedFor(ls,season,week,gi)))}

/* ----- records and standings ----- */
function lgRecGame(L,a,b,pa,pb){const R=L.rec;R[a].pf+=pa;R[a].pa+=pb;R[b].pf+=pb;R[b].pa+=pa;
 if(pa>pb){R[a].w++;R[b].l++}else if(pb>pa){R[b].w++;R[a].l++}else{R[a].t++;R[b].t++}
 if(L.teams[a].conf===L.teams[b].conf){if(pa>pb){R[a].cw=(R[a].cw||0)+1;R[b].cl=(R[b].cl||0)+1}else if(pb>pa){R[b].cw=(R[b].cw||0)+1;R[a].cl=(R[a].cl||0)+1}}}
const lgPct=r=>{const g=r.w+r.l+r.t;return g?(r.w+r.t/2)/g:0};
const lgCP=r=>{const g=(r.cw||0)+(r.cl||0);return g?(r.cw||0)/g:0};
function lgOrder(L,ids,ov){const R=L.rec,cf=!ov&&lgCfg(L).id==='COL';return ids.slice().sort((a,b)=>(cf?lgCP(R[b])-lgCP(R[a]):0)||lgPct(R[b])-lgPct(R[a])||(R[b].pf-R[b].pa)-(R[a].pf-R[a].pa)||R[b].pf-R[a].pf||a-b)}
const lgDivIds=(cf,c,d)=>Array.from({length:cf.per},(_,i)=>c*cf.per*cf.dv+d*cf.per+i);

/* ----- a regular-season week ----- */
/* hum = the human results of the week as a list of [a,b,pa,pb] (empty, one, or several). They are recorded as given; every other game of L.sched[week] is simulated from its own stream. Returns the week's games, human games first, then the others in schedule order. rt(id) returns {off,def}. */
function lgPlayWeek(L,w,season,rt,hum){
 hum=hum||[];const games=[],busy=new Set(),ls=lgLeagueSeed(L);
 for(const[a,b,pa,pb]of hum){lgRecGame(L,a,b,pa,pb);games.push([a,b,pa,pb]);busy.add(a);busy.add(b)}
 L.sched[w].forEach(([a,b],i)=>{if(busy.has(a)||busy.has(b))return;const[pa,pb]=lgGame(L,ls,season,w,i,rt,a,b,false,true);lgRecGame(L,a,b,pa,pb);games.push([a,b,pa,pb])});
 return games}

/* ----- playoffs: 7 seeds per conference, seed 1 gets a bye (college: 12 teams) ----- */
function lgSeedPO(L){
 const cf=lgCfg(L),seeds=[[],[]];L.seed={};
 if(cf.id==='COL'){
  const champs=lgOrder(L,Array.from({length:cf.nc},(_,k)=>lgOrder(L,lgDivIds(cf,k,0))[0]),true);
  const rest=lgOrder(L,L.teams.map(t=>t.id).filter(i=>!champs.includes(i)),true).slice(0,12-cf.nc);
  const sd=[...champs.slice(0,cf.byes),...lgOrder(L,[...champs.slice(cf.byes),...rest],true)];
  sd.forEach((id,i)=>L.seed[id]=i+1);L.po={seeds:[sd],alive:[sd.slice()],round:0,cc:champs};return}
 for(let c=0;c<2;c++){
  const win=[0,1,2,3].map(d=>lgOrder(L,lgDivIds(cf,c,d))[0]),ws=lgOrder(L,win);
  const rest=lgOrder(L,Array.from({length:16},(_,i)=>c*16+i).filter(i=>!win.includes(i)));
  seeds[c]=[...ws,...rest.slice(0,3)];seeds[c].forEach((id,i)=>L.seed[id]=i+1)}
 L.po={seeds,alive:[seeds[0].slice(),seeds[1].slice()],round:0}}
function lgPoGames(L){
 const P=L.po,r=P.round,a=P.alive,o=[];
 if(lgCfg(L).id==='COL'){const x=a[0],n=x.length,k=r===0?4:n/2;for(let i=0;i<k;i++)o.push(r===0?[x[4+i],x[11-i]]:[x[i],x[n-1-i]]);return o}
 if(r===3)o.push([a[0][0],a[1][0]]);
 else for(let c=0;c<2;c++){const x=a[c];if(r===0)o.push([x[1],x[6]],[x[2],x[5]],[x[3],x[4]]);else if(r===1)o.push([x[0],x[3]],[x[1],x[2]]);else o.push([x[0],x[1]])}
 return o}
/* play one whole round. hum = the human decisions as a list of {id,win}: a game with a human team is decided by that entry (win = the human team wins); every other game is simulated from its own stream (week key 100+round). */
function lgPoRound(L,season,rt,hum){
 const P=L.po,cf=lgCfg(L),win=new Set(),ls=lgLeagueSeed(L);hum=hum||[];
 lgPoGames(L).forEach(([a,b],i)=>{const h=hum.find(x=>x.id===a||x.id===b);
  if(h)win.add(h.win?h.id:(h.id===a?b:a));
  else{const[pa,pb]=lgGame(L,ls,season,100+P.round,i,rt,a,b,true,P.round<cf.homeRds?true:null);win.add(pa>pb?a:b)}});
 if(P.round===3){L.champ=[...win][0];L.hist.push({s:season,id:L.champ})}
 else for(let c=0;c<P.alive.length;c++)P.alive[c]=P.alive[c].filter((i,ix)=>win.has(i)||(P.round===0&&ix<cf.byes)).sort((x,y)=>L.seed[x]-L.seed[y])
 P.round++}
function lgSimRestPo(L,season,rt,hum){while(L.po.round<=3)lgPoRound(L,season,rt,hum)}

return{LGF,cfg:lgCfg,n:lgN,mulberry32:lgMulberry32,seedFor:lgSeedFor,leagueSeed:lgLeagueSeed,gauss:lgGauss,sim:lgSim,game:lgGame,recGame:lgRecGame,pct:lgPct,cp:lgCP,order:lgOrder,divIds:lgDivIds,playWeek:lgPlayWeek,seedPO:lgSeedPO,poGames:lgPoGames,poRound:lgPoRound,simRestPo:lgSimRestPo}})();
if(typeof module!=='undefined'&&module.exports)module.exports=LGE;   /* Node, the league tool and HQ load this same text; inside the game's IIFE `module` does not exist and this line does nothing */

/* ===== lg-drive.js ===== */
/* ROUND 6 (1.5) CHANGES from 1.4: the same API, ctx and result shape; ADDITIVE result members only (`tag`, `tags`, `kneels`, and on a play `go` / the new play types 'spike' and 'kneel'). OUTSIDE the late-game cases below a drive draws exactly the same numbers in the same order as 1.4
   (every new term acts only inside its own window; a style at its defaults is unchanged bit for bit). (1) TWO-MINUTE DRILL: trailing, in the last drWindow of a half (P.drHalfQ quarters) or, down by P.drBig or more, in the last P.drGameQ quarters of the game: faster plays (drTime), more passes (drPass), deeper and riskier
   throws (drDepth, drInt), sideline catches that stop the clock (drSide), and a spike after a first down in the last P.spikeQ quarters (spikeP). (2) MILK THE CLOCK: leading in the last P.milkQ quarters of the game: fewer passes (milkPass) and a slower clock (milkT); and a KNEEL (a play of its own, ty 'kneel', -1 yard,
   P.tKneel seconds, no draw) when the downs left cannot give the other side the ball back (each of the other side's timeouts, ctx.timeouts.def, takes seconds off what the kneels cover). (3) FOURTH DOWN AND KICKS BY THE SITUATION: trailing in the last P.goLateQ quarters the offense kicks a field goal that ties or takes the lead and otherwise goes for it
   (any spot, distance up to goLateTg, moved by aggr); a field goal at the end of a half or when leading late; early in a game it takes the points instead of going for it unless aggr is P.earlyKickAggr or more; after a touchdown that leaves it down 2 late it tries for two (twoSmart). (4) STRONGER PERSONALITY: pass, depth and the tempo gap
   are read P.styleAmp (1.5) times as far from neutral (the clamps of the record stay: only the drive reads it bigger); passComp refitted (.14 to .08) so the five examples still score within about 2% of neutral. */
/* ROUND 5 (1.4) CHANGES from 1.3: the same API, ctx and result shape; NO member added or changed. (A) TUNE: the fit was redone against a clean reference (the v2.36 game's own old-roll drives, 360 games a cell, independent seeds): 66 fitted values (the 65 of 1.2/1.3 refitted, plus one new fitted
   term, stallS: the 3rd down of a drive's second series is stopped one yard short with that chance, so drives that make one first down punt on the sixth play more often, as the game's do), the targets of the round 5 prompt (points a drive, the 3-play share of punt drives, plays a drive by level, TD share by start group,
   late trailing plays, FG share of non-cut drives) and the late-game guards. (B) ZONE CARDS: the five zone rows of DC_T (c3, c2, t2, c4, c6) are the rows of def-tilt-v3.json (Design A, the table only); blitzBal re-balanced to .05 (blitzK stays .6). (C) PERSONALITY: one new SET term, passComp (yards of every play x (1 - passComp x pass),
   exactly 1 at pass 0), and the aggr 4th-down rule is graded (exactly the old rule at aggr .5, no random draw there). A default style still equals no style bit for bit (the selftest proves it inside this file). */
/* ROUND 4 (1.3) CHANGES from 1.2: the same API, ctx and result shape; ADDITIVE members only (the helpers styleDefault() and styleNormalize(rec), and on a touchdown the result members `try` and `tryGood`). NEUTRAL MEANS UNCHANGED:
   with no style, or a style at its defaults ({pass:0, depth:0, aggr:.5, two:0, tempo:1, hurry:0, blitz:0}, on offense and on defense), simDrive draws exactly the same numbers in the same order as 1.2 (every new term is multiplied by the
   style value, and the new random draws are made only when a style asks for them). The round-3 fit did not move (65 fitted values, unchanged). The new terms are SET, not fitted to the game (the game has no such styles), and tuned
   by the symmetric-pair balance (a style pair +d / -d scores the same on average). (1) depth: shifts the pass completion bands, their yards, the incompletion, interception and sack chances (depthB, depthY, depthInc, depthInt, depthSack).
   (2) hurry: scales the late-trailing clock factor, the late pass lean, the sack and the incompletion chance (hurryT, hurryPass, hurrySack, hurryInc). (3) two: after a touchdown the offense tries for two with chance two x a situation chart
   (twoP, twoBig, twoLate); result.try = 'xp' | 'two', result.tryGood; result.pts is 7 or 6 for an extra point as before, 8 or 6 for a two-point try. (4) blitz (the DEFENSE's style): with no call, moves the touchdown, field-goal and
   turnover factors along the zone to pressure family averages of the call table (blitzK, blitzPW) plus a small touchdown term that keeps a blitz-heavy defense from being a better one (blitzBal); a player call overrides it. */
/* ROUND 3 (1.2) CHANGES from 1.1: the same API, ctx and result shape; two ADDITIVE members on the returned object (tiltV2, tiltTable), nothing existing changed.
   (1) THE START SPOT: the real game's drives keep their length from a start at the middle of the field and shorten only near the goal. New terms: a cap on the start effect on the yard scale (fpYsCap), a start effect on the
   3rd / 4th down carry (cvS, cvCap), a longer field-goal range from a long start (fgStartK, fgStartS), more turnovers from inside the 25 (toLoK), a power on the far-start turnover factor (toFarP), a kick instead of a go-for-it from
   goMaxSpot on. (2) THE TURNOVER RAMP is a bent line through the 1st, 2nd and 3rd snap (toR0..toR3) and then straight to the full chance at toRN plays. (3) THREE-PLAY PUNT DRIVES: the 3rd down of a drive's first series is carried
   more often (cvF) and the carry reaches farther (cvTg). (4) the next spot after a turnover: toRet refitted. (5) THE CALL YOUR DEFENSE TILT (claude/pixel-pigskin-scheme-tilt-spec.md edits E1 to E3): the table DC_T for each scheme and style,
   the switch DC_TILT_V2 and the members LGD.tiltV2(on) and LGD.tiltTable(). 65 fitted values (51 in 1.1). */
/* ROUND 2 (1.1) CHANGES from 1.0: the same API, the same ctx and the same result shape. Refitted to 48,681 REAL opponent drives of the v2.29 game (the game's own contexts replayed) plus the round-1 table.
   New structure: (1) a turnover RAMP: the first snap of a drive has toR0 of the full turnover chance, rising in a line to the full chance after toRN plays (game drives have no first-snap turnover);
   (2) the field-goal range grows with the effective edge (fgDistE yards per edge unit); (3) the upgrade shift counts only toSh of its size toward the turnover chance; (4) the turnover chance falls for long
   starts (toFarS, toFarK); (5) a 3rd or 4th down play that fell short of a short distance is carried to the first down with chance cv3 / cv4 (fewer 3-and-outs, longer drives). 51 fitted values (39 in 1.0). */
/* lg-drive 1.3 (styles) [1.2 was round 3, 1.1 round 2, 1.0 the prototype]: the shared DRIVE SIMULATOR for Pixel Pigskin.
   Plain JavaScript. No S, G, DOM, localStorage, Math.random, Date or timers: the ONLY randomness is the `rng` you pass in (a function returning [0,1), for example the
   league engine's lgMulberry32 stream). The same ctx and the same rng sequence give the same plays on every device.
   The game's own opponent drive (simOpp + odApply + odCut) rolls the RESULT first and writes plays to fit it. This file does it the other way round: it draws the PLAYS
   (run or pass, yards, sacks, incompletions, turnovers, the kick decision on 4th down, the clock) and the result EMERGES. Named players are not credited.
   Interface (design note, section 3):
     1.7: ctx.snap(state) = a call for each down, ctx.tick(dt, state) = a timeout; without them nothing changes, draw for draw.
     simDrive(ctx, rng) -> { plays, result, kind, sub, pts, endSpot, endClock, nextSpot, next, time, stop, cut, stats }
     simGame(A, B, ctx, rng) -> { drives, score:[pa,pb], ot, stats }
   ctx (every number in yards and game seconds):
     offense, defense : {off, def, style}. A drive reads offense.off and defense.def (the unit strengths the game already uses; the CALLER decides whether they carry the
                        league edge or not). style = a team style record (below) or null = neutral (what the game plays today with no tendency).
     start            : the offense's start spot, yards from its own goal line (default 25).
     qLen             : seconds in one quarter (default 90).
     clockGame        : seconds left in the GAME (default 4 x qLen, the whole game). clockHalf (optional) = seconds left in the HALF; if absent it is
                        derived (first half: clockGame - 2 x qLen, second half: clockGame). The half and the game end are hard stops (v2.21 rule, below).
     diff             : offense score minus defense score.  home: 1 offense is the home team, -1 away, 0 neutral (true/false also accepted).
     ot               : true = overtime, no clock limit.  timeouts: {off, def} timeouts left, 0 = the option is off (only off's is used, see P.toUse).
     tilt             : {k, sh, call}. k = difficulty levels (level - 5), sh = the upgrade shift (levels, negative = relief; the game's upShift()), call = the CALL YOUR DEFENSE
                        tilt {id:'c3'|... or family:'Z'|'M'|'P'|'B'|'V', style:'PASS'|'RUN'}. All optional.
     driveStyle       : 'PASS' | 'RUN' | null, the style of THIS drive when there is no call (with a call, call.style is used).
     down, toGo       : optional, the down and distance the drive starts with (default 1st and 10, or goal to go). Used by the tests (4th and goal).
     keepPlays        : false = do not build the plays list (faster; the counts and the result are the same, the draws are the same).
   THE v2.21 STOP RULE, as the simulator's own rule: the half and the game end are hard stops. A play that STARTS with time left is played. If it is the drive's last play
   (a touchdown, a kick, a turnover, a loss on downs) the drive counts and its clock cost is capped at the time left; if it is not the last play and it reaches the stop the drive
   is CUT there: nothing is scored, kind/sub 'cut', time = exactly the time left (stop = the clock value it ends on: the halftime line or 0). A drive that starts with 0 seconds
   left has no plays and is cut. The quarter lines (1st/2nd and 3rd/4th) are not stops: the clock HOLDS there (a play that would cross one ends on it).
   TEAM STYLE record (team-style spec, section 2): {v, pass, tend, depth, aggr, two, tempo, hurry, blitz}. A drive reads offense.style: pass = offset on the pass chance (-.4..+.4, 0 neutral), depth = -1 short and quick .. +1 deep (0),
   aggr = 0..1 4th-down aggression (.5), two = 0..1 habit of going for two after a touchdown (0), tempo = clock multiplier .5..1.5 (1), hurry = 0..1 extra hurry-up when trailing late (0); and defense.style: blitz = -1 coverage-heavy
   .. +1 blitz-heavy (0; ignored when a call exists in tilt.call). `tend` (CALL YOUR DEFENSE's drive-style chance) is not read here: the game turns it into ctx.driveStyle. styleFor(team) builds one from the SAME hash the game uses for
   dcTend: pass-heavy / balanced / run-heavy = pass +.06 / 0 / -.06 (the average effect of the game's dcPickStyle tendency .7/.5/.3). Helpers: styleDefault() the default record, styleNormalize(rec) fill + clamp + freeze.
   Result members added in 1.3: on a touchdown `try` ('xp' or 'two') and `tryGood` (true when the try scored); pts is 6 + the try's points (7, 6, 8). */
const LGD=(function(){
'use strict';
const VERSION='lg-drive 1.8 (coach)';

/* ===================== PARAMETERS: every number the simulator uses is here ===================== */
const P={
 /* --- strengths to an "effective edge" (edge units: off - def; the game's TD chance moves about .052 a unit) --- */
 kEq:0.65834,        /* difficulty levels -> edge units. FITTED (starts at .62, derived from simOpp's coefficients: pTD .03/.052=.58, pFG .006/.008=.75, pTO .008/.012=.67, yards .02/.035=.57) */
 shEq:0.54558,       /* upgrade / relief levels -> edge units. FITTED (starts at .58: simOpp puts the shift only in pTD, .03/.052) */
 homeEq:0.45946,     /* home flag -> edge units. FITTED (starts at .48: simOpp's +-.025 pTD / .052) */
 lateTrailEq:0.67831, /* the late-trail bonus in edge units. FITTED (starts at 1.15 = the game's .06 pTD / .052; lower here because the two-minute drill also changes the plays) */
 edgeMax:12,     /* the edge is clamped to +-this so absurd inputs cannot break a probability */
 /* --- play calling (copied from od.js odPassP; the constants are the game's) --- */
 passBase:0.5279, passStyle:.15, passLateTrail:0.05701, passLateLead:0.09606, /* passLateTrail and passLateLead FITTED (the game uses .2 and .2) */  pass3rdLong:0.2727, passShortYd:-0.2316, passMin:.12, passMax:.92,
 lateQ:1.2,      /* "late" = at most this many quarters left in the game (the game's late flag, G.clock <= qLen*1.2) */
 tempoTrail:0.76087, tempoLead:1.33745, /* clock multipliers when trailing / leading in the last lateQ quarters. FITTED (the game uses .8 and 1.3) */
 /* --- run: [chance, low, high] yard bands (integer uniform), as od.js; a positive gain is multiplied by the yard scale --- */
 runMix:[[0.04,-2,0],[0.7630535240843384,1,5],[0.1684730946517726,6,11],[0.028473381263888976,12,28]],
 /* --- pass: sack chance, interception chance, incompletion chance (each moves with the effective edge), then completion yard bands --- */
 sack0:0.06952, sackE:-0.00587, inc0:0.28355, incE:-0.01139, int0:0.06201,
 passMix:[[0.5681016815156767,2,8],[0.2786620044655544,9,17],[0.15323631401876894,18,40]],
 /* --- yard scale, as the game's ys = clamp(1 + edge*.035 + ..) --- */
 ys0:1.06082, ysE:0.02709, ysMin:.75, ysMax:1.35, runYs:1.09864, passYs:1.07585,
 fpYsCap:10, /* round 3: the start effect on the yard scale above the 25 stops growing after this many yards (a 75 = no cap, as 1.1). FITTED */
 fpYsLo:0, fpYsHi:0.00294, /* the start spot's effect on the yard scale, per yard below / above the 25 (the game's start-spot rule: a good start is worth more than a bad one costs) */
 /* --- turnovers: a pass attempt is intercepted with int0, a run / completion / sack is fumbled away with fum0; both are scaled by exp(-toE * edge) and the call's TO factor --- */
 fgLastQ:.075, lastQ:.28, /* #781 (Check, Dec 29), in quarters. fgLastQ: no time for another play: a field goal on ANY down at the end of a half, or tied / behind by up to 3 at the end of the game. lastQ: behind and it will not see the ball again (three kneels and a punt take as long): on 4th down it never punts, whatever the distance, and never kicks when a field goal is not enough. 0 = off */
 fumOn:0,   /* #775 (owner, Dec 29: 'no more fumbles'): 0 = a lost fumble's dice are still drawn, but the play simply counts; 1 = fumbles as before. FUM_ON (p2.js) is the same switch for the plays on the field */
 fum0:0.00781, toE:0.13182, intDepth:[0,2],
 toR0:0, toR1:0.14825, toR2:0.54062, toR3:0.70807, toRN:8, /* the turnover RAMP. Round 2 had a straight line from toR0 (first snap) to the full chance at toRN plays. Round 3: a bent line through the share of the full chance at 0, 1, 2 and 3 plays so far (toR0, toR1, toR2, toR3), then a straight line up to the full chance at toRN plays (toRN 3 or less = full at 3). The game's own drives have almost no turnover on the first two snaps and then turn the ball over more and more often as they run. FITTED */    /* round 2: a turnover ramp. The first snap of a drive is a small fraction (toR0) of the full turnover chance, rising in a straight line to the full chance after toRN plays (the game's own drives have no turnover on the first snap and few on the second). FITTED */
 fgDistE:1.96412,           /* round 2: the longest field goal grows by this many yards per unit of effective edge, so good offenses kick from farther (the game's FG share rises with level). FITTED */
 toSh:0.73943,  /* round 2: how much of the upgrade shift (tilt.sh) counts toward the turnover chance (0 = none, 1 = all, as 1.0). The game's own turnover share does not fall as the player's upgrades rise. FITTED */
 toLoK:0.97365, /* round 3: a start inside the offense's own 25 raises the turnover chance by toLoK x (25 - start) / 25 (a drive from its own goal line gives the ball away more). FITTED */
 toFarP:0.55621, /* round 3: the far-start factor is raised to this power (1 = the straight line of 1.1; above 1 the chance falls away faster past the knee). FITTED */
 toFarS:49, toFarK:0,  /* round 2: the game's own drives from a long start (about the opponent 40 and beyond) rarely or never turn the ball over: the turnover chance is scaled by max(0, 1 - toFarK x (start - toFarS)). FITTED */
 cvCap:27.99577, /* the start effect on the carry stops growing at this many yards past the 25 (round 3). FITTED */
 stallS:0.66222, /* round 5 (1.4a): the 3rd down of a drive's SECOND series (the sixth play of a drive that made its first first down on the third play) that would have made the distance is stopped one yard short with this chance (the game's drives that make one first down mostly punt on the sixth play, the plain yard draws let them go on). FITTED */
 cvF:0.17705, /* round 3: the 3rd down of a drive's FIRST series (the third play of the drive) is carried to the first down with this extra chance at any distance (the game's drives are three-and-out less often than the plain yard draws give, but only at the start of a drive). FITTED */
 cvS:2.09514, /* round 3: the carry chance (cv3, cv4) is multiplied by exp(cvS x (start - 25) / 30): a long start carries more often, a deep start less (the game's drives from the middle of the field keep going, its drives from their own goal line do not). FITTED */
 cv3:0.06335, cv4:0.10578, cvTg:12, /* round 2: a 3rd (cv3) or 4th (cv4) down play that fell short of the distance (distance cvTg or less, not a sack or turnover) is carried to the first down with this chance: fewer 3-and-outs and longer drives at the same yards a play. FITTED */
 toDeep:0.55104,      /* turnovers are most likely early in a drive: the chance is scaled by exp(-toDeep x yards gained / 30). The game's own rolled turnover happens about 22 yards past the start whatever the start; this keeps that */
 /* --- the clock: seconds of game time per play (the play plus the 3 s run-off, or the stopped clock), at qLen 90; scaled by qLen/90 and a +-tJit jitter --- */
 tRun:4.93645, tComp:5.08153, tInc:0.95645, tSack:8.85342, tInt:3.9681, tKick:2.67068, tJit:0.26104,
 /* --- 4th down --- */
 fgDistMax:51.83526,   /* the longest field goal attempted: distance = yards to goal + 17. FITTED */
 fgStartK:0.59309, fgStartS:42.00709, /* round 3: from a start past fgStartS the longest field goal grows by fgStartK yards per yard of start (the game's drives from the opponent's half almost never punt). FITTED */
 fgP0:0.98444, fgSlope:0.01138, fgD0:27.59498, fgMin:.3,  /* FITTED fgP0, fgSlope (fgSlope sits on its limit of .012: the game's made chance does not fall with distance). Made chance = clamp(fgP0 - fgSlope * max(0, dist - fgD0), fgMin, .99) */
 goMaxSpot:88.42871, /* round 3: from this spot on (yards from the offense's goal line) the offense kicks the field goal instead of going for it on 4th down (100 = never, as 1.1). FITTED */
 goTg:2.36806, goTgAggr:2, goSpotMin:50.85175, /* FITTED goTg, goSpotMin. Go for it on 4th and <= goTg + goTgAggr*(aggr-.5)*2 yards from this spot or beyond (own half: never) */
 desperate:0,   /* trailing late (diff<0) with this many seconds or fewer left until the stop: go for it on 4th down, never punt. FITTED to 0 = OFF: the real game never does this, and any value above 0 moved the late rows away from it */
 puntLo:34, puntHi:46, puntRet:8, puntNextMax:60, tbNext:20, /* punt: gross distance uniform, return 0..puntRet yards, touchback puts the ball on tbNext */
 toRet:22.60942, toNextMin:5, toNextMax:80,  /* a turnover: the other team starts at 100 - spot + 0..toRet */
 fgmAdd:7, fgmNextMin:20, fgmNextMax:70, /* a missed field goal: the other team starts at 100 - min(spot,85) + fgmAdd */
 downsNextMax:95, /* a loss on downs: the other team starts at 100 - spot */
 xp:.93,         /* a touchdown is worth 7 with this chance, else 6 (as simOpp) */
 /* --- the CALL YOUR DEFENSE tilt: factors [pTD, pFG, pTO] by family and style (copied from dc.js DC_F, DC_C4RUN, DC_PV_*) turned into play-level effects --- */
 callTdEq:6.07857,  /* a TD factor f -> edge units: (f-1) x callTdEq (the game's TD chance is about .32, so .32/.052) */
 callFgRange:17.64623, /* a field-goal factor f -> the field-goal range moves (f-1) x callFgRange yards */
 /* --- the game --- */
 kickSpot:25, maxPlays:26, otMaxDrives:12, otPoss:5, /* 1.6 otPoss: the most possessions in a regular-season overtime (both teams get one, then sudden death); 0 = the old rule (a level score stands) */ toUse:.5, /* toUse: chance the trailing offense (timeouts > 0, late) stops the clock after a play: no run-off that play */
 timeoutSave:2.5, /* seconds saved by a timeout after a play */
 /* --- ROUND 4 (1.3) STYLE TERMS. SET by hand and balanced by simulation (symmetric pairs score the same), not fitted to the game. Each is multiplied by the style value (0 at the default), so a neutral style adds exactly zero. --- */
 depthB:[-0.25,0,0.25],   /* depth: the weight of pass completion band i (2-8, 9-17, 18-40 yards) is multiplied by exp(depthB[i] x depth) and the three weights are put back to a sum of 1 (deep: more 18-40 completions, fewer 2-8) */
 depthY:0.055,    /* depth: the yards of a completion are multiplied by exp(depthY x depth) (deep: farther inside each band) */
 depthInc:0.06, /* depth: the incompletion chance moves by depthInc x depth (deep: fewer completions) */
 depthInt:0.15, /* depth: the interception chance is multiplied by 1 + depthInt x depth (deep throws are picked off more) */
 depthSack:0.006, /* depth: the sack chance moves by depthSack x depth (a deep pass takes longer to develop) */
 hurryT:0.3,    /* hurry: the late-trailing clock factor tempoTrail is multiplied by 1 - hurryT x hurry (faster clock) */
 hurryPass:0.12, /* hurry: the late-trailing pass chance gets + hurryPass x hurry (the game's own late-trailing lean is .2; passLateTrail is fitted to 0 in 1.2) */
 hurrySack:0.01, /* hurry: the sack chance when trailing late moves by hurrySack x hurry (rushed blocking) */
 hurryInc:0.03,  /* hurry: the incompletion chance when trailing late moves by hurryInc x hurry (rushed and thrown-away passes; they stop the clock) */
 twoP:0.47,     /* two: the chance a two-point try is good (the league's recent rate is 47 to 50 percent; 2 x .47 = .94 points against .93 for the extra point, so the average points stay put) */
 twoBig:14,     /* two: no try for two when the offense leads by this many points or more AFTER the touchdown, before the try (two scores and more: leading big, zero) */
 twoLate:1.5,   /* two: trailing late (still behind after the touchdown, at most lateQ quarters left): the chance is multiplied by this (capped at 1) */
 blitzK:0.6,    /* blitz: at blitz +1 (-1) the touchdown, field-goal and turnover factors move by blitzK x (pressure family average - zone family average) toward the pressure (zone) side: 60 percent of the spread */
 blitzBal:0.05, /* blitz: added to the touchdown factor per unit of blitz (more big plays allowed when it rises). The family averages alone make blitz +1 a 5 percent better defense and -1 a 5 percent worse one (the pressure cards win turnovers and give the touchdown back only against the pass); .06 makes both sides score the same as neutral on average, so a blitz-heavy defense is a different defense, not a better one. 0 = the pure family recipe. */
 blitzPW:0.55,  /* blitz: with no drive style, the pass rows get this weight and the run rows 1 - blitzPW when the family averages are taken (the neutral pass chance) */
 /* --- ROUND 6 (1.5): the late game and stronger personalities. SET by hand, checked by the quick run of claude/pixel-pigskin-lg-drive-15-note.md. Windows are in quarters (x qLen seconds): the game's quarter is 90 s of game time, so the real 2:00 of a half is about 0.5 quarter here. --- */
 cHurryQ:.45, cHurrySpot:30, cKneelQ:.14, cOneQ:.5, cThrowQ:.17, /* 1.8 COACH. cHurryQ, cHurrySpot: tied late (or before the half) he plays fast from this spot on. cKneelQ: deep in his own half with this little left in the half he takes a knee. cOneQ: more than this left in the game and one score behind, he still trusts his defense */
 styleAmp:1.5, /* pass, depth and the tempo deviation are read this many times as far from neutral (a default style stays exactly neutral) */
 drHalfQ:0.5, drGameQ:1.0, drBig:9, /* the two-minute drill: trailing in the last drHalfQ quarters of a half, or down by drBig or more in the last drGameQ quarters of the game */
 drPass:0.12, drTime:0.88, drSide:0.25, drSideT:2.0, drDepth:0.2, drInt:1.25, drHurryShare:0.6, /* more passes, clock per play x drTime, a sideline catch (chance drSide) takes only drSideT seconds, deeper throws, interceptions x drInt */
 spikeQ:0.22, spikeP:0.45, tSpike:1.4, /* a spike after a first down when at most spikeQ quarters are left in the half (chance spikeP), tSpike seconds, one down */
 milkQ:1.0, milkPass:0.14, milkT:1.18, /* leading in the last milkQ quarters of the game: pass chance - milkPass, clock per play x milkT */
 tKneel:4.6, kneelTO:3.0, /* a kneel takes tKneel seconds (x qLen/90); each timeout the other side has left takes kneelTO seconds off what the kneels can cover */
 goLateQ:0.8, goLateTg:8, goLateAggr:8, eohQ:0.3, tieFgQ:0.3, earlyKickAggr:0.65, earlyKickDist:38, /* 4th down: trailing in the last goLateQ quarters: kick the tie or lead, else go for it up to goLateTg yards (+ goLateAggr x (aggr-.5) x 2); a field goal in the last eohQ quarters of a half; the tying field goal (down 3) only in the last tieFgQ quarters, so the late game does not end in a tie more often; early: kick unless aggr >= earlyKickAggr */
 twoSmart:0.75, /* down 2 after a touchdown, late: the chance of the try for two is at least this */
 passComp:0.08,   /* round 5 (1.4), SET by hand: the yards of every play are multiplied by (1 - passComp x style.pass), so a run-heavy team (pass < 0) gains a little a snap and a pass-heavy one (pass > 0) gives a little back; at pass 0 the factor is exactly 1 (neutral unchanged). Set so that the five examples and the pass pair score within +-2.5% of neutral. */
};
/* the parameters that were FITTED to the step 1 table (the rest are copied from the game or derived; see their comments) */
const P_FITTED=["stallS", "callFgRange", "callTdEq", "desperate", "fgDistMax", "fgP0", "fgSlope", "fpYsHi", "fpYsLo", "fum0", "goSpotMin", "goTg", "homeEq", "inc0", "incE", "int0", "intDepth", "kEq", "lateTrailEq", "passLateLead", "passLateTrail", "passMix", "passYs", "runMix", "runYs", "sack0", "sackE", "shEq", "tComp", "tInc", "tInt", "tKick", "tRun", "tSack", "tempoLead", "tempoTrail", "toDeep", "toE", "toR0", "toRN", "fgDistE", "toSh", "toFarS", "toFarK", "cv3", "cv4", "passBase", "pass3rdLong", "passShortYd", "tJit", "ys0", "ysE", "fpYsCap", "toR1", "toR2", "toR3", "toFarP", "cvS", "cvCap", "goMaxSpot", "cvF", "fgStartK", "fgStartS", "toLoK", "cvTg", "toRet"];
const DC_FAM={c3:'Z',c2:'Z',t2:'Z',c4:'Z',c6:'Z',c1:'M',c2m:'M',c0:'P',b1:'P',fz:'P',six:'P',sb:'P',bear:'B',pv:'V'};
const DC_F={Z:{PASS:[.95,1,1],RUN:[1.12,1,1]},M:{PASS:[.90,1,1.15],RUN:[1.10,1,.95]},P:{PASS:[1.10,.90,1.45],RUN:[.88,1,1.15]},B:{PASS:[1.07,1,1],RUN:[.85,1,1.20]}};
const DC_C4RUN=[1.18,1,1],DC_PV_LATE=[.60,1.40,.90],DC_PV_EARLY=[1.30,1.10,.80];
/* v2.34 CALL YOUR DEFENSE round 2: factors [pTD, pFG, pTO] for EACH scheme and drive style (claude/pixel-pigskin-scheme-tilt-spec.md). The family table DC_F stays: it is the exact v2.33 behavior when DC_TILT_V2 is false. PREVENT (pv) keeps DC_PV_*. */
const DC_T={
 c3:{PASS:[.76,1.46,1],RUN:[1.22,1.3,1.01]},
 c2:{PASS:[.8,1.52,1.03],RUN:[1.16,1.34,1]},
 t2:{PASS:[.68,1.5,1.02],RUN:[1.3,1.3,1]},
 c4:{PASS:[.64,1.5,.98],RUN:[1.35,1.28,.97]},
 c6:{PASS:[.72,1.48,.99],RUN:[1.26,1.32,1]},
 c1:{PASS:[.94,.97,1.19],RUN:[1.07,1,.97]},
 c2m:{PASS:[.86,1.03,1.11],RUN:[1.13,1,.93]},
 c0:{PASS:[1.17,.84,1.62],RUN:[.83,.97,1.21]},
 b1:{PASS:[1.04,.91,1.42],RUN:[.94,1,1.15]},
 fz:{PASS:[1.09,.95,1.34],RUN:[.88,1.01,1.11]},
 six:{PASS:[1.13,.88,1.52],RUN:[.85,1,1.17]},
 sb:{PASS:[1.07,.92,1.35],RUN:[.9,1.02,1.11]},
 bear:{PASS:[1.07,1,1],RUN:[.85,1,1.2]}};
let DC_TILT_V2=true; /* false = the v2.33 family table, exactly (the proof switch; tests flip it through __pp.tiltV2) */

/* ===================== small helpers ===================== */
const num=(x,d)=>typeof x==='number'&&x===x&&x!==Infinity&&x!==-Infinity?x:d;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sgn=h=>h===true?1:h===false?-1:typeof h==='number'&&h===h?(h>0?1:h<0?-1:0):0;
/* the game's dcHash (FNV-1a then a murmur finish), exactly as dc.js */
function dcHash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 h^=h>>>16;h=Math.imul(h,2246822507)>>>0;h^=h>>>13;h=Math.imul(h,3266489909)>>>0;h^=h>>>16;return h>>>0}
const dcTend=o=>dcHash('dc'+(o&&o.id!=null?'i'+o.id:'n'+((o&&o.name)||'')))%3; /* 0 pass-heavy, 1 balanced, 2 run-heavy: the game's dcTend */
const NEUTRAL={pass:0,aggr:.5,tempo:1,blitz:0,two:0};
function styleFor(team){const t=dcTend(team);return{pass:[.06,0,-.06][t],aggr:.5,tempo:1,blitz:0,two:0}}
const NEUTRAL_IN=Object.freeze({pass:0,aggr:.5,tempo:1,blitz:0,two:0,depth:0,hurry:0}); /* what a drive reads when there is no style (NEUTRAL, the exported one, stays as 1.2 had it) */
function normStyle(s){if(!s||typeof s!=='object')return NEUTRAL_IN;
 return{pass:clamp(num(s.pass,0),-.4,.4),aggr:clamp(num(s.aggr,.5),0,1),tempo:clamp(num(s.tempo,1),.5,1.5),blitz:clamp(num(s.blitz,0),-1,1),two:clamp(num(s.two,0),0,1),depth:clamp(num(s.depth,0),-1,1),hurry:clamp(num(s.hurry,0),0,1)}}
/* 1.5: the drive reads pass, depth and the tempo gap P.styleAmp times as far from neutral (neutral stays exactly neutral) */
function ampStyle(s){const A=P.styleAmp;if(A===1||(s.pass===0&&s.depth===0&&s.tempo===1))return s;
 return{pass:clamp(s.pass*A,-.6,.6),aggr:s.aggr,tempo:clamp(1+(s.tempo-1)*A,.35,1.75),blitz:s.blitz,two:s.two,depth:clamp(s.depth*A,-1.5,1.5),hurry:s.hurry}}
/* the team style RECORD of the spec (section 2): default, and fill + clamp + freeze */
function styleDefault(){return{v:1,pass:0,tend:'hash',depth:0,aggr:.5,two:0,tempo:1,hurry:0,blitz:0}}
function styleNormalize(r){
 if(r==null||typeof r!=='object')return null;
 const tn=typeof r.tend==='number'&&r.tend===r.tend&&r.tend!==Infinity&&r.tend!==-Infinity?clamp(r.tend,.1,.9):'hash';
 return Object.freeze({v:1,pass:clamp(num(r.pass,0),-.4,.4),tend:tn,depth:clamp(num(r.depth,0),-1,1),aggr:clamp(num(r.aggr,.5),0,1),two:clamp(num(r.two,0),0,1),
  tempo:clamp(num(r.tempo,1),.5,1.5),hurry:clamp(num(r.hurry,0),0,1),blitz:clamp(num(r.blitz,0),-1,1)})}
/* the DEFENSE's blitz habit as factors [pTD, pFG, pTO] (used only when there is no call): 1 + blitz x blitzK x (pressure family average - zone family average), taken from the same table the calls use
   (DC_T, the cards of the zone family c3 c2 t2 c4 c6 and of the pressure family c0 b1 fz six sb; with the switch OFF the family numbers DC_F). A drive style PASS or RUN picks that row; with none the rows are mixed blitzPW to 1 - blitzPW. */
const DC_ZONE=['c3','c2','t2','c4','c6'],DC_PRESS=['c0','b1','fz','six','sb'];
function famAvg(ids,sty,c){if(!DC_TILT_V2){const t=DC_F[DC_FAM[ids[0]]];return t[sty][c]}let a=0;for(const id of ids)a+=DC_T[id][sty][c];return a/ids.length}
function blitzFactors(b,dsty){
 const pw=dsty==='PASS'?1:dsty==='RUN'?0:P.blitzPW,out=[1,1,1];
 for(let c=0;c<3;c++){
  const pr=pw*famAvg(DC_PRESS,'PASS',c)+(1-pw)*famAvg(DC_PRESS,'RUN',c),zo=pw*famAvg(DC_ZONE,'PASS',c)+(1-pw)*famAvg(DC_ZONE,'RUN',c);
  out[c]=1+b*P.blitzK*(pr-zo)+(c===0?b*P.blitzBal:0)}
 return out}
function callFactors(call,lateTrail){
 if(!call||typeof call!=='object')return null;
 const fam=call.family||DC_FAM[call.id];if(!fam)return null;
 if(fam==='V')return lateTrail?DC_PV_LATE:DC_PV_EARLY;
 if(DC_TILT_V2){const s=DC_T[call.id];if(s)return s[call.style]||s.PASS}
 if(call.id==='c4'&&call.style==='RUN')return DC_C4RUN;
 const t=DC_F[fam];return t?(t[call.style]||t.PASS):null}
/* ROUND 7 (1.7, #578): A CALL FOR EACH DOWN. What a defense does to ONE play, by scheme id, else by family. SET by hand and balanced by simulation (tests/v593dd.js): the same zone or man call on every down
   gives about as many points as no call; the same pressure, bear or prevent call on every down gives more. Not used unless ctx.snap is given: today's table (DC_T) is made for a whole drive and is wrong for a single down.
   run = the yards of a run that gains x this; stuff = the chance a run is stopped for -1 to 1; sack, inc = added to those chances; int = the interception chance x this;
   deep = the weight of the 18-40 yard completions x this (a third of it goes to the 9-17 yard ones). lean = what the offense adds to its pass chance after three calls of the same family in a row. */
const DN_F={Z:{run:1.16,stuff:0,sack:0,int:1.1,inc:0,deep:.45},M:{run:1.02,stuff:0,sack:0,int:1,inc:.03,deep:1.15},P:{run:1.1,stuff:.06,sack:.03,int:1.2,inc:0,deep:2.1},B:{run:.85,stuff:.26,sack:-.01,int:.85,inc:-.07,deep:1.35},V:{run:1.32,stuff:0,sack:-.02,int:.9,inc:-.04,deep:.04}};
const DN_T={
 c2:{run:1.15,deep:.55,inc:.004},c3:{run:1.1,deep:.58,int:1.05},t2:{run:1.2,deep:.45,inc:.012},c4:{run:1.27,deep:.32},c6:{run:1.22,deep:.36},under:{run:1.07,deep:.76},drop8:{run:1.28,deep:.3,inc:.045,sack:-.03},
 c2m:{run:1.12,deep:.72,inc:.022},'2mrat':{run:1.14,deep:.78,inc:.03,sack:-.005},
 c0:{stuff:.09,sack:.05,int:1.3,deep:2.9},b1:{stuff:.05,sack:.025,deep:1.75},fz:{stuff:.05,sack:.028,int:1.35,deep:1.95},six:{stuff:.08,sack:.04,deep:2.35},sb:{stuff:.06,sack:.032,deep:2.05},
 creep:{run:1.08,stuff:.03,sack:.012,int:1.2,deep:1.75},gl62:{run:.78,stuff:.33,inc:-.1,deep:1.7}};
const DN_LEAN={Z:-.12,M:0,P:.08,B:.18,V:-.2};
function downEffect(id,fam){const f=fam||DC_FAM[id],b=DN_F[f];return b?Object.assign({},b,DN_T[id]||null):null}
/* the families called so far in this drive -> the lean of the next play */
function downLean(fams){const n=fams.length;return n>=3&&fams[n-1]===fams[n-2]&&fams[n-1]===fams[n-3]?DN_LEAN[fams[n-1]]||0:0}
const dnMix=(w,k)=>{const a=w[0][0],b=w[1][0]*(1+(k-1)*.35),c=w[2][0]*k,q=a+b+c;return[[a/q,w[0][1],w[0][2]],[b/q,w[1][1],w[1][2]],[c/q,w[2][1],w[2][2]]]};
const pickMix=(mix,rng)=>{let r=rng(),i=0;for(;i<mix.length-1;i++){if(r<mix[i][0])break;r-=mix[i][0]}const b=mix[i];return b[1]+Math.floor(rng()*(b[2]-b[1]+1))};

/* 1.8: GOING FOR TWO. d = his lead after the touchdown, before the try. Late (the last 1.2 quarters) only where two points change what the next score is worth:
   down 2 ties; down 5 makes it a field goal; down 10 makes it one score; up 1 makes it a field goal to tie; up 5 makes it a touchdown to tie; up 12 makes it two touchdowns. With no time left only down 2 matters. */
function twoWant(d,clock,qLen){if(clock>P.lateQ*qLen)return false;return d===-2||(clock>0&&(d===-10||d===-5||d===1||d===5||d===12))}

/* ===================== one drive ===================== */
function simDrive(ctx,rng){
 ctx=ctx&&typeof ctx==='object'?ctx:{};
 const of=ctx.offense||{},df=ctx.defense||{},tl=ctx.tilt||{};
 const qLen=clamp(num(ctx.qLen,90),1,10000),qs=qLen/90;
 const ot=!!ctx.ot,start=clamp(Math.round(num(ctx.start,25)),1,99);
 const clockGame=Math.max(0,num(ctx.clockGame,4*qLen));
 let left=Infinity;if(!ot){const ch=num(ctx.clockHalf,NaN);left=Math.max(0,ch===ch?ch:(clockGame>2*qLen?clockGame-2*qLen:clockGame))}
 const diff=num(ctx.diff,0),home=sgn(ctx.home),CO=ctx.coach&&typeof ctx.coach==='object'?ctx.coach:{}; /* 1.8: the COACH rules, each with its own switch (fourth, two, hurry); absent = 1.7 exactly */
 const sty=ampStyle(normStyle(of.style)),bl=df.style&&typeof df.style==='object'?clamp(num(df.style.blitz,0),-1,1):0; /* bl: the defense's blitz habit (read only when there is no call) */
 const k=num(tl.k,0),sh=num(tl.sh!=null?tl.sh:tl.shift,0);
 const late=!ot&&clockGame<=P.lateQ*qLen,trail=diff<0,lead=diff>0;
 const dsty=(tl.call&&tl.call.style)||ctx.driveStyle||null;
 const cf=tl.call?callFactors(tl.call,late&&trail):(bl!==0?blitzFactors(bl,dsty):null);
 const fTD=cf?cf[0]:1,fFG=cf?cf[1]:1,fTO=cf?cf[2]:1;
 let e=clamp(num(of.off,4)-num(df.def,4),-P.edgeMax,P.edgeMax)+P.kEq*k+P.shEq*sh+P.homeEq*home+(late&&trail?P.lateTrailEq:0)+P.callTdEq*(fTD-1);
 e=clamp(e,-P.edgeMax*2,P.edgeMax*2);
 const ys=clamp(clamp(P.ys0+P.ysE*e,P.ysMin,P.ysMax)*(1+(start>25?P.fpYsHi*Math.min(start-25,P.fpYsCap):P.fpYsLo*(start-25)))*(1-P.passComp*sty.pass),.5,2),toM=Math.exp(-P.toE*(e-(1-P.toSh)*P.shEq*sh))*fTO;
 const hu=late&&trail?sty.hurry:0; /* the hurry-up only counts when trailing late */
 const sack=clamp(P.sack0+P.sackE*e+P.depthSack*sty.depth+P.hurrySack*hu,.01,.2),inc=clamp(P.inc0+P.incE*e+P.depthInc*sty.depth+P.hurryInc*hu,.08,.6),pint=clamp(P.int0*toM*(1+P.depthInt*sty.depth),0,.2),pfum=clamp(P.fum0*toM,0,.2);
 const dMix=sty.depth===0?P.passMix:depthMix(sty.depth),dYm=sty.depth===0?1:Math.exp(P.depthY*sty.depth);
 /* 1.5: the same terms for a play in the two-minute drill (deeper, a full hurry, more interceptions) */
 const lam=1-P.drHurryShare*hu,dDepth=clamp(sty.depth+P.drDepth*lam,-1.5,1.5),sackD=clamp(P.sack0+P.sackE*e+P.depthSack*dDepth+P.hurrySack*hu,.01,.2),incD=clamp(P.inc0+P.incE*e+P.depthInc*dDepth+P.hurryInc*hu,.08,.6),pintD=clamp(P.int0*toM*(1+P.depthInt*dDepth)*(1+(P.drInt-1)*lam),0,.25),tmD=1-(1-P.drTime)*lam,dMixD=depthMix(dDepth),dYmD=Math.exp(P.depthY*dDepth);
 const fgMax=P.fgDistMax+P.fgDistE*e+P.callFgRange*(fFG-1)+P.fgStartK*Math.max(0,start-P.fgStartS);
 const tempo=sty.tempo*(late&&lead?P.tempoLead:late&&trail?P.tempoTrail*(1-P.hurryT*sty.hurry):1),tScale=qs*tempo;
 const passOff=P.passBase+sty.pass+(dsty==='PASS'?P.passStyle:dsty==='RUN'?-P.passStyle:0)+(late&&trail?P.passLateTrail+P.hurryPass*sty.hurry:0)-(late&&lead?P.passLateLead:0);
 const cvM=Math.exp(P.cvS*(start>25?Math.min(start-25,P.cvCap):start-25)/30);
 const rampM=n=>n<=0?P.toR0:n===1?P.toR1:n===2?P.toR2:n===3?P.toR3:n>=P.toRN?1:P.toR3+(1-P.toR3)*(n-3)/(P.toRN-3);
 const keep=ctx.keepPlays!==false,plays=keep?[]:null;
 const tos=ctx.timeouts&&typeof ctx.timeouts==='object'?num(ctx.timeouts.off,0):0;let toLeft=tos>0?Math.floor(tos):0;
 let spot=start,down=clamp(Math.round(num(ctx.down,1)),1,4),tg=clamp(Math.round(num(ctx.toGo,Math.min(10,100-spot))),1,Math.max(1,100-spot)),t=0,np=0,yd0=start;
 let sub=null,pts=0,next=P.kickSpot,tryK=null,tryG=null,justFD=false,stood=false,kneels=0,nDrill=0,nMilk=0,wentFor=0,fgWhy=null;
 const jit=()=>1+P.tJit*(2*rng()-1);
 if(left<=0){return finish('cut',0)}
 function secs(base,m){m=m||1; /* the time a play takes: base x qLen/90 x tempo x jitter; the clock holds on the quarter lines (not the half line, which is the stop) */
  let d=base*tScale*m*jit();
  if(!ot){const g=clockGame-t;for(const L of[3*qLen,qLen]){if(g>L&&g-d<L){d=g-L;break}}}
  return d}
 function rec(dn,tg0,sp,ty,res,y,dt,fd,td){if(keep){const o={dn,tg:tg0,sp,ty,res,y,t:+dt.toFixed(2),fd:!!fd,td:!!td};if(dn===4&&(ty==='run'||ty==='pass'))o.go=true;plays.push(o)}}
 function finish(s){
  sub=s;const timeUsed=Math.min(t,left);
  const kind=s==='td'?'td':s==='fg'?'fg':s==='to'?'to':s==='cut'?'cut':'pt';
  const endSpot=clamp(Math.round(spot),0,100),yd=Math.max(0,Math.min(spot,100)-yd0);
  const nx=s==='cut'?P.kickSpot:next;
  const out={plays:plays||[],result:s,kind,sub:s,pts,endSpot,endClock:Math.max(0,clockGame-timeUsed),nextSpot:nx,next:nx,time:timeUsed,
   stop:s==='cut'&&!ot?clockGame-left:null,cut:s==='cut'?1:0,stats:{plays:np,yd:Math.round(yd),time:timeUsed}};
  if(tryK){out.try=tryK;out.tryGood=tryG}
  const tg_=[];if(kneels)tg_.push('KNEEL');if(nDrill)tg_.push('TWO-MINUTE DRILL');if(fgWhy)tg_.push(fgWhy);if(wentFor)tg_.push('GO FOR IT');if(nMilk)tg_.push('MILKING THE CLOCK');
  if(tg_.length){out.tag=tg_[0];out.tags=tg_}if(kneels)out.kneels=kneels;
  return out}
 function kickFG(dist){const dt=secs(P.tKick);t+=dt;const made=rng()<clamp(P.fgP0-P.fgSlope*Math.max(0,dist-P.fgD0),P.fgMin,.99);
     rec(down,tg,spot,'fg','fg',0,dt,0,0);
     if(made){pts=3;next=P.kickSpot;return finish('fg')}
     next=clamp(100-Math.min(spot,85)+P.fgmAdd,P.fgmNextMin,P.fgmNextMax);return finish('fgm')}
 for(;;){
  if(np>=P.maxPlays){ /* the 26-play cap: the drive ends as a punt from here (never seen in 100,000 drives) */
   const dt=secs(P.tKick);t+=dt;const land=spot+puntLen();next=land>=100?P.tbNext:clamp(100-land+Math.floor(rng()*(P.puntRet+1)),5,P.puntNextMax);rec(down,tg,spot,'punt','punt',0,dt,0,0);return finish('punt')}
  /* 1.5: what the clock says at the start of this play (none of it exists in overtime) */
  const gRem=ot?Infinity:clockGame-t,hRem=ot?Infinity:left-t;
  const hEnd=!!CO.hurry&&!ot&&gRem-hRem>.01,dr=!ot&&((trail&&(hRem<=P.drHalfQ*qLen||(diff<=-P.drBig&&gRem<=P.drGameQ*qLen)))||(!!CO.hurry&&!trail&&hRem<=P.cHurryQ*qLen&&spot>=P.cHurrySpot&&(hEnd||diff===0))),mk=!ot&&lead&&gRem<=P.milkQ*qLen; /* 1.8: tied at the end, or any score before the half, he hurries too, unless he is deep in his own half */
  const toGo=Math.min(10,100-spot);
  const eog=!ot&&gRem-hRem<.01,lastCh=eog&&trail&&gRem<=P.lastQ*qLen;
  if(down<4&&!ot&&hRem<=P.fgLastQ*qLen&&(!eog||(diff<=0&&diff>=-3))&&100-spot+17<=fgMax){   /* #781: the last play is the kick */
   if(eog)fgWhy=diff===-3?'FIELD GOAL TO TIE':'FIELD GOAL TO TAKE THE LEAD';return kickFG(100-spot+17)}
  if(down===4){
   const rem=100-spot,dist=rem+17,canFG=dist<=fgMax,desp=trail&&late&&(left-t)<=P.desperate;
   const shiftA=P.goTgAggr*(sty.aggr-.5)*2; /* round 5 (1.4): the aggr rule is graded. At aggr .5 (shiftA 0) it is the fitted rule, tg <= goTg, with no random draw; otherwise a 4th down one yard past the whole-yard limit is gone for with chance floor(goTg) + 1 + shiftA - tg (0..1), so aggr .3 and .35 differ and .6 is a little bolder than .5 */
   let goFor=false;
   if(spot>=P.goSpotMin&&spot<P.goMaxSpot){if(shiftA===0)goFor=tg<=P.goTg;else{const pg=Math.floor(P.goTg)+1+shiftA-tg;goFor=pg>=1?true:pg<=0?false:rng()<pg}}
   /* 1.5: the situation (the end of the clock, the score) can overrule the plain rule */
   if(!ot&&!desp){
    if(trail&&gRem<=P.goLateQ*qLen){ /* trailing late: a field goal that ties or takes the lead, otherwise go for it */
     if(canFG&&diff>=-3&&(diff>-3||gRem<=P.tieFgQ*qLen)){if(goFor)goFor=false;fgWhy=diff===-3?'FIELD GOAL TO TIE':'FIELD GOAL TO TAKE THE LEAD'}
     else if(lastCh&&!(canFG&&(diff>=-3||diff<-8)))goFor=true;
     else if(!goFor&&tg<=clamp(P.goLateTg+P.goLateAggr*(sty.aggr-.5)*2,2,14))goFor=true}
    else if(canFG&&(hRem<=P.eohQ*qLen||(lead&&gRem<=P.milkQ*qLen)))goFor=false; /* take the points at the end of a half, or when leading late */
    else if(goFor&&canFG&&tg>1&&dist<=P.earlyKickDist&&gRem>P.lateQ*qLen&&sty.aggr<P.earlyKickAggr)goFor=false; /* take the points early in a game: a short field goal is nearly sure */}
   if(CO.fourth){const c=coach4(goFor,rem,canFG,dist,gRem,lastCh,hRem);if(c!==goFor){goFor=c}fgWhy=!goFor&&canFG&&trail&&diff>=-3&&gRem<=P.goLateQ*qLen?(diff===-3?'FIELD GOAL TO TIE':'FIELD GOAL TO TAKE THE LEAD'):null}
   if(goFor)wentFor++;
   if(!goFor&&!desp){
    if(canFG)return kickFG(dist); /* field goal */
    const dt=secs(P.tKick);t+=dt;const land=spot+puntLen();
    next=land>=100?P.tbNext:clamp(100-land+Math.floor(rng()*(P.puntRet+1)),5,P.puntNextMax);rec(4,tg,spot,'punt','punt',0,dt,0,0);return finish('punt')}
  }
  if(!ot&&lead&&down<=3&&clockGame<=2*qLen){ /* KNEEL: the downs left cannot give the other side the ball back */
   const dTO=ctx.timeouts&&typeof ctx.timeouts==='object'?Math.max(0,Math.floor(num(ctx.timeouts.def,0))):0,tKn=P.tKneel*qs;
   if(P.tKneel>0&&gRem<=(4-down)*tKn-dTO*P.kneelTO*qs){
    t+=tKn;np++;kneels++;const yk=spot>1?-1:0;rec(down,tg,spot,'kneel','kneel',yk,tKn,0,0);spot+=yk;down++;tg-=yk;
    if(t>=left)return finish('cut');continue}}
  if(CO.hurry&&hEnd&&down<=3&&spot<P.cHurrySpot&&hRem<=P.cKneelQ*qLen){ /* 1.8: nothing to win before the half this deep: a knee */
   const tKn=Math.min(hRem,P.tKneel*qs);t+=tKn;np++;kneels++;const yk=spot>1?-1:0;rec(down,tg,spot,'kneel','kneel',yk,tKn,0,0);spot+=yk;down++;tg-=yk;
   if(t>=left)return finish('cut');continue}
  if(dr&&justFD&&!(CO.hurry&&stood)&&down===1&&hRem<=P.spikeQ*qLen&&rng()<P.spikeP){ /* SPIKE: stop the clock after a first down */
   const dt=secs(P.tSpike);t+=dt;np++;nDrill++;rec(1,tg,spot,'spike','spike',0,dt,0,0);down=2;justFD=false;
   if(!ot&&t>=left)return finish('cut');continue}
  /* a scrimmage play */
  let pp=passOff+(down>=3&&tg>=7?P.pass3rdLong:0)+(tg<=2?P.passShortYd:0);if(dr)pp+=P.drPass*lam;if(mk)pp-=P.milkPass;if(CO.hurry&&mk&&gRem<=P.cOneQ*qLen)pp=down>=3&&tg>=5?Math.min(pp,.4):tg>=3&&down===3?Math.min(pp,.25):0;else{pp=clamp(pp,P.passMin,P.passMax);if(CO.hurry&&dr&&hRem<=P.cThrowQ*qLen&&!(diff>=-3&&spot>=72))pp=Math.max(pp,diff<-3||hRem<=P.fgLastQ*qLen?.98:.85)} /* 1.8: the last seconds are for throwing, unless a kick already does it. Ahead in the last half quarter he runs; an incomplete pass would stop the clock for the other side */
  const mS=Math.pow(Math.max(0,1-P.toFarK*Math.max(0,start-P.toFarS)),P.toFarP)*(1+P.toLoK*Math.max(0,25-start)/25),mY=mS*(P.toDeep>0?Math.exp(-P.toDeep*Math.max(0,spot-start)/30):1)*rampM(np),pint_=(dr?pintD:pint)*mY,pfum_=pfum*mY,sk=dr?sackD:sack,ic=dr?incD:inc,mixX=dr?dMixD:dMix,dYX=dr?dYmD:dYm,tm=dr?tmD:mk?P.milkT:1;
  if(dr)nDrill++;else if(mk)nMilk++;
  let E=null;
  if(ctx.snap){ /* 1.7: the defense is called for this down. ctx.snap(state) gives {id, family, lean} (or an effect of its own), null = no call, or 'stop' = no call made yet: the drive stops here and says where it stands. The same seed and the same calls always give the same drive, so the next try goes on from here. */
   const c=ctx.snap({down,tg,spot,t,n:np,plays:plays||[]});
   if(c==='stop')return{stopped:true,plays:plays||[],at:{down,tg,spot:Math.round(spot),t,n:np,clock:clockGame-t}};
   if(c){E=c.run!=null?c:downEffect(c.id,c.family);if(E&&c.lean)pp=clamp(pp+c.lean,P.passMin,P.passMax)}}
  stood=false;const isPass=rng()<pp,dn=down,tg0=tg,sp0=spot;let y=0,res,ty=isPass?'pass':'run',dt,turn=0;
  if(isPass){
   const r=rng(),sk1=E?clamp(sk+E.sack,.01,.3):sk,pi1=E?pint_*E.int:pint_,ic1=E?clamp(ic+E.inc,.05,.7):ic;
   if(r<sk1){y=-(3+Math.floor(rng()*7));res='sack';dt=secs(P.tSack,tm);if(rng()<pfum_&&P.fumOn){turn=2}}
   else if(r<sk1+pi1){res='int';dt=secs(P.tInt,tm);turn=1;y=P.intDepth[0]+Math.floor(rng()*(P.intDepth[1]-P.intDepth[0]+1))}
   else if(r<sk1+pi1+ic1){res='inc';dt=secs(P.tInc,tm)}
   else{y=Math.max(1,Math.round(pickMix(E?dnMix(mixX,E.deep):mixX,rng)*ys*P.passYs*dYX));res='comp';dt=secs(P.tComp,tm);if(y<100-spot&&rng()<pfum_&&P.fumOn)turn=2}
  }else{
   y=pickMix(P.runMix,rng);if(y>0)y=Math.round(y*ys*P.runYs*(E?E.run:1));if(E&&E.stuff&&rng()<E.stuff)y=Math.min(y,Math.floor(rng()*3)-1);res='run';dt=secs(P.tRun,tm);if(rng()<pfum_&&P.fumOn)turn=2}
  if(!turn&&res!=='sack'&&y<tg&&(tg<=P.cvTg||(P.cvF>0&&np===2&&down===3))){let cv=(down===3?P.cv3:down===4?P.cv4:0)*cvM;if(P.cvF>0&&np===2&&down===3)cv=1-(1-cv)*(1-P.cvF);if(cv>0&&rng()<cv){y=tg;if(res==='inc')res='comp'}}
  if(P.stallS>0&&!turn&&np===5&&down===3&&y>=tg&&y<100-spot&&rng()<P.stallS){y=Math.max(0,tg-1)}
  if(dr&&!turn&&res==='comp'&&rng()<P.drSide*lam)dt=secs(P.drSideT); /* a sideline catch stops the clock */
  if(spot+y<1)y=1-spot;
  if(ctx.tick&&!turn&&res!=='inc'&&spot+y<100){const d0=dt;dt=ctx.tick(dt,{t,n:np,res,spot:spot+y,over:down===4&&y<tg,first:y>=tg,diff});stood=dt<d0} /* 1.7: a timeout right after this play gives some of its time back */
  t+=dt;np++;
  if(turn){ /* an interception or a lost fumble: the ball changes hands where the play ended (an interception: downfield) */
   rec(dn,tg0,sp0,ty,turn===1?'int':'fum',turn===1?0:Math.max(0,y),dt,0,0);
   spot=Math.min(spot+(y>0?y:0),95);next=clamp(100-spot+Math.floor(rng()*(P.toRet+1)),P.toNextMin,P.toNextMax);
   return finish('to')}
  if(spot+y>=100){y=100-spot;spot=100;rec(dn,tg0,sp0,ty,res,y,dt,0,1);const tw=twoChance(sty.two,diff+6,clockGame-Math.min(t,left));
   if(tw>0&&rng()<tw){const g=rng()<P.twoP;pts=g?8:6;tryK='two';tryG=g}else{pts=rng()<P.xp?7:6;tryK='xp';tryG=pts===7}
   next=P.kickSpot;return finish('td')}
  const fd=y>=tg;spot+=y;rec(dn,tg0,sp0,ty,res,y,dt,fd,0);
  justFD=fd&&res!=='inc';if(fd){down=1;tg=Math.min(10,100-spot)}else{down++;tg-=y;if(down>4){next=clamp(100-spot,P.toNextMin,P.downsNextMax);return finish('to')}}
  if(toLeft>0&&trail&&late&&res!=='inc'&&rng()<P.toUse){toLeft--;t-=P.timeoutSave*tScale}
  if(!ot&&t>=left)return finish('cut')
 }
/* 1.8 COACH, 4th DOWN by the score, the clock and the spot. Overtime: the first score wins, so a kick in good range wins it; behind in overtime (a league's second possession) a punt loses it.
    Behind late: three points that tie or lead are taken; deep in his own half he punts as long as he will see the ball again; the less time and the more points, the farther back he goes for it. */
 function coach4(go,rem,canFG,dist,gRem,lastCh,hRem){
  const q=gRem/qLen,bold=Math.round((sty.aggr-.5)*6);
  if(ot){if(trail)return!(canFG&&diff>=-3);return canFG&&dist<=50?false:go}
  if(gRem>P.lateQ*qLen&&hRem>P.eohQ*qLen){ /* the ordinary part of the game: 4th and goal at the 1 he goes, and on the edge of kick range a punt wins only 20 yards */
   if(rem<=2&&tg<=1&&sty.aggr>=.3)return true;
   if(!canFG&&spot>=57&&tg<=4+bold)return true}
  if(!trail)return go;
  const one=diff>=-8,two=diff>=-16;
  if(lastCh)return!(canFG&&(diff>=-3||(!one&&diff>=-11&&tg>2)));
  if(q<=P.goLateQ){
   if(diff>=-3&&canFG)return false;
   if(one){if(canFG&&q>P.cOneQ&&tg>3+bold)return false;
    if(q>P.cOneQ)return spot>=58?tg<=8+bold:spot>=50?tg<=4+bold:spot>=42?tg<=1:false;
    return spot>=50?tg<=10+bold:spot>=35?tg<=5+bold:false}
   if(two){if(canFG&&diff>=-11&&tg>3)return false;return spot>=45?tg<=12:spot>=25?tg<=7+bold:tg<=1}
   return spot>=25?true:tg<=5}
  if(!two&&q<=1.5)return spot>=40?tg<=6+bold:go;
  return go}
 function puntLen(){return P.puntLo+Math.floor(rng()*(P.puntHi-P.puntLo+1))}
 /* the chance of a try for two after a touchdown: two x the situation chart (0 leading big, twoLate trailing late, 1 otherwise), capped at 1. 0 draws nothing. */
 function twoChance(two,dAfter,clockNow){if(CO.two&&!ot){const w=twoWant(dAfter,clockNow,qLen);if(w)return 1}if(dAfter===-2&&!ot&&clockNow<=P.lateQ*qLen)return Math.max(Math.min(1,two*P.twoLate),P.twoSmart); /* 1.5: down 2 late, the extra point leaves it behind, two ties */
 if(!(two>0)||dAfter>=P.twoBig)return 0;const c=!ot&&dAfter<0&&clockNow<=P.lateQ*qLen?P.twoLate:1;return Math.min(1,two*c)}
 /* the pass completion bands moved by depth (weights x exp(depthB x depth), put back to a sum of 1) */
 function depthMix(d){const m=P.passMix,w=[0,0,0];let sm=0;for(let i=0;i<3;i++){w[i]=m[i][0]*Math.exp(P.depthB[i]*d);sm+=w[i]}return[[w[0]/sm,m[0][1],m[0][2]],[w[1]/sm,m[1][1],m[1][2]],[w[2]/sm,m[2][1],m[2][2]]]}
}

/* ===================== one game ===================== */
function simGame(A,B,ctx,rng){
 ctx=ctx&&typeof ctx==='object'?ctx:{};A=A||{};B=B||{};
 const T=[A,B],qLen=clamp(num(ctx.qLen,90),1,10000),hA=sgn(ctx.home),noTie=!!ctx.noTie,keep=ctx.keepPlays===true;
 const score=[0,0],st=[{dr:0,pl:0,yd:0,td:0,fg:0,pt:0,to:0,cut:0,time:0},{dr:0,pl:0,yd:0,td:0,fg:0,pt:0,to:0,cut:0,time:0}],drives=keep?[]:null;
 const first=rng()<.5?0:1;let poss=first,spot=P.kickSpot,clock=4*qLen,n=0;
 const secondHalfRecv=1-first;
 const run=(p,start,clk,ot)=>{
  const c={offense:T[p],defense:T[1-p],start,qLen,clockGame:clk,diff:score[p]-score[1-p],home:p===0?hA:-hA,ot,tilt:ctx.tilt,keepPlays:keep,
   timeouts:ctx.timeouts,driveStyle:null};
  const dif0=c.diff,d=simDrive(c,rng);score[p]+=d.pts;const s=st[p];s.dr++;s.pl+=d.stats.plays;s.yd+=d.stats.yd;s.time+=d.time;
  if(d.sub==='td')s.td++;else if(d.sub==='fg')s.fg++;else if(d.sub==='to')s.to++;else if(d.sub==='cut')s.cut++;else s.pt++;
  if(drives){const r={team:p,start,sub:d.sub,pts:d.pts,plays:d.stats.plays,yd:d.stats.yd,time:d.time,plays_list:d.plays,clk,diff:dif0};if(d.tags){r.tag=d.tag;r.tags=d.tags}if(d.kneels)r.kneels=d.kneels;drives.push(r)}
  return d};
 while(clock>0&&n++<400){
  const half1=clock>2*qLen,d=run(poss,spot,clock,false);
  const nc=d.cut?(half1?2*qLen:0):Math.max(0,clock-d.time);
  if(half1&&nc<=2*qLen){clock=2*qLen;poss=secondHalfRecv;spot=P.kickSpot;continue} /* the half: the other team kicks off, the ball goes to the 25 */
  clock=nc;poss=1-poss;spot=d.nextSpot}
 let ot=false;
 if(score[0]===score[1]&&!noTie&&P.otPoss>0){ /* 1.6: REGULAR-SEASON OVERTIME (ties allowed). NFL style: a coin toss, both teams get one possession, then sudden death, at most
   P.otPoss possessions (overtime drives, no clock). A real 10-minute period is about 4 to 6 possessions; this sim plays about 13 drives a game, so its own clock would allow only 2. Level at the end = a tie. */
  ot=true;let p=rng()<.5?0:1,sp=P.kickSpot;
  for(let i=0;i<P.otPoss;i++){const d=run(p,sp,0,true);if(i>=1&&score[0]!==score[1])break;p=1-p;sp=d.nextSpot}}
 if(score[0]===score[1]&&noTie){
  ot=true;let p=rng()<.5?0:1,sp=P.kickSpot,i=0;
  for(;i<P.otMaxDrives&&score[0]===score[1];i++){const d=run(p,sp,0,true);p=1-p;sp=d.nextSpot}
  if(score[0]===score[1]){if(rng()<.5)score[0]+=3;else score[1]+=3}}
 return{drives:drives||[],score:[score[0],score[1]],ot,stats:{A:st[0],B:st[1],first}}}

return{version:VERSION,twoWant,P,fitted:P_FITTED,simDrive,simGame,styleFor,dcHash,dcTend,neutralStyle:NEUTRAL,callFactors,downEffect,downLean,downTable:()=>({F:DN_F,T:DN_T}),tiltV2:on=>{DC_TILT_V2=!!on},tiltTable:()=>DC_T,styleDefault,styleNormalize}})();
if(typeof module!=='undefined'&&module.exports)module.exports=LGD;   /* Node, the league tool and HQ load this same text; inside the game's IIFE `module` does not exist and this line does nothing */

/* ===== hp.js ===== */
/* ----- FADING TIPS + IN-GAME HELP (v1.79) -----
   Tip counters live ONLY in localStorage 'pixelPigskin.hints' = {v:1,c:{pre,fourth,aim,run}}: never in a league save, a backup code, a mid-game snapshot, a cloud copy or a report.
   A counter is how many times that tip has already been used up: pre = snaps, fourth = 4th downs played, aim = passes, run = runs.
   Strength: fewer than 3 uses = full, 3 or 4 uses = half, 5 or more = hidden. The pulsing QB / RB boxes are not tips and always stay. ----- */
const HN_KEY='pixelPigskin.hints',HN_ZERO=()=>({pre:0,fourth:0,aim:0,run:0,box:0,tend:0,opt:0});   /* v3.81: opt = READ OPTION meshes with the KEEP tip shown */   /* v3.79: box = run snaps with the box count shown, tend = times the tendency line showed */
let HN=null;const HNL={aim:null,run:null}; /* HNL: the strength a pass or run tip had when its snap was taken (the counter moves at the snap) */
function hnGet(){if(HN)return HN;HN=HN_ZERO();try{const o=JSON.parse(localStorage.getItem(HN_KEY)||'null');if(o&&o.c&&typeof o.c==='object')for(const k in HN){const n=Math.floor(+o.c[k]);if(n>0&&n<1e6)HN[k]=n}}catch(e){/*fine: storage*/}return HN}
function hnPut(){try{localStorage.setItem(HN_KEY,JSON.stringify({v:1,c:hnGet()}))}catch(e){quiet('hp:hnPut',e)}}
function hnStr(k){const n=hnGet()[k];return n<3?1:n<5?.5:0}
/* v3.79: the run-reading tips fade slower than hnStr's 3/5: full below `full` uses, half below `half`, then gone (box 6/10, tend 4/8) */
function hnStrN(k,full,half){const n=hnGet()[k]|0;return n<full?1:n<half?.5:0}
const HNB={box:false,tend:false,opt:false};   /* set when the line was drawn this pre-snap; the snap counts it */
function hnSnap(type){const h=hnGet();if(type==='run'){if(HNB.box)h.box++;if(HNB.tend)h.tend++}HNB.box=HNB.tend=false;HNL.aim=type==='pass'?hnStr('aim'):null;HNL.run=type==='run'?hnStr('run'):null;
 h.pre++;if(type==='pass')h.aim++;else h.run++;if(G&&G.down===4)h.fourth++;hnPut()}
function hnKick(){if(G&&G.down===4){hnGet().fourth++;hnPut()}}
function hnReset(){HN=HN_ZERO();HNL.aim=HNL.run=null;try{localStorage.removeItem(HN_KEY);localStorage.removeItem('pixelPigskin.tut')}catch(e){/*fine: storage*/}}   /* v3.40: SHOW TIPS AGAIN brings the guided drive back too */
/* where a tip may be drawn: never over the QB, a receiver or the ball. Rectangles are in canvas pixels. */
function hnBoxes(skip){const a=[],add=e=>{if(e&&e!==skip){const x=sx(e.x),y=sy(e.y);a.push([x-12,y-34,x+12,y+8])}};
 if(!G)return a;add(G.qb);(G.recs||[]).forEach(r=>add(r));
 {const c=cbRect();if(c)a.push([c.x0,c.y0,c.x1,c.y1])} /* v2.06: the corner button */
 try{const b=curBall();if(b&&b!==skip){const x=sx(b.x),y=sy(b.y);a.push([x-5,y-12-(b.z||0)*5,x+5,y+3])}}catch(e){quiet('hp:hnBoxes',e)}
 return a}
function hnFree(r,skip){return!hnBoxes(skip).some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1])}
let HNX=[];   /* v2.56: the rectangles of the hint lines already drawn this frame, so the how-to tip never lands on the lean hint (reset at the top of drawOverlay) */
/* draw tip text at the first free spot of cs = [[x,y,align],...] (y is the text baseline). Returns true when drawn; when every spot is taken the word is simply left out. */
function hnText(s,size,col,str,cs,skip){
 if(!(str>0))return false;const w=txw(s,size);
 for(const[x,y,al]of cs){const x0=al==='center'?x-w/2:al==='right'?x-w:x;const rr=[x0,y-size,x0+w,y+2];if(hnFree(rr,skip)&&!HNX.some(b=>rr[0]<b[2]&&rr[2]>b[0]&&rr[1]<b[3]&&rr[3]>b[1])){HNX.push(rr);cx.globalAlpha=str;rstrip(s,x,y,size,al); /* v2.46: on a dark half-opaque strip */ txt(s,x,y,size,col,al,false);cx.globalAlpha=1;return true}}
 return false}
/* ----- GAME SPEED (v1.82; v2.30: a slider). A per-device preference in localStorage 'pixelPigskin.speed' = {v:2,n:1..10}.
   v1 stored {v:1,s:"slower"|"slow"|"medium"|"fast"|"faster"}: read as 1, 3, 5, 7, 10 (the new shape is written on the next change, never on read).
   Never part of a league save, backup code, export, cloud copy, report log or the mid-game snapshot. Missing, unreadable or unknown = 3.
   If storage is blocked or full the choice stays in memory for the session. gameSpeed() is read every frame by update() in p4.js.
   The multiplier table SPD_MUL is the one place the numbers live: 0.5 + (n-1) * 0.5/9 rounded to 3 places, 1 = .5, 3 = .611 (the old SLOW .61), 10 = 1 (the original speed).
   The GAME LOG keeps its 0..4 step (SLOWER..FASTER): SPD_STEP[n-1] is the old step whose multiplier (.5 .61 .75 .85 1) is nearest. ----- */
const SPD_KEY='pixelPigskin.speed',SPD_N=10,SPD_DEF=3,SPD_MUL=Array.from({length:SPD_N},(_,i)=>Math.round((.5+i*.5/9)*1000)/1000),
 SPD_OLD=['slower','slow','medium','fast','faster'],SPD_OLDN={slower:1,slow:3,medium:5,fast:7,faster:10},SPD_OLDM=[.5,.61,.75,.85,1],
 SPD_STEP=SPD_MUL.map(m=>{let b=0;SPD_OLDM.forEach((o,i)=>{if(Math.abs(o-m)<Math.abs(SPD_OLDM[b]-m)-1e-9)b=i});return b});
let spdN=SPD_DEF,spdLoaded=false;
function spdLoad(){spdLoaded=true;spdN=sgv('speed',spdN)}   /* v4.46: set.js (enc speed: {v:2,n}, the v1 words still read) */
/* v3.07: DEFENSE PLAYBOOK. S.dfx 'basic' (default: the 14 classic defenses) or 'advanced' (all 43). It decides which defenses the CALL YOUR DEFENSE cards show (the drive cards and DEFENSE ONLY) and which ones the computer picks from. Online games always play BASIC (the room state has no key for it). */
function dfxRow(){const adv=!!S&&S.dfx==='advanced';
 return stRow('dfxw','DEFENSE PLAYBOOK',[['basic','BASIC'],['advanced','ADVANCED']].map(x=>`<button class="btn xs ${(x[0]==='advanced')===adv?'sel':'alt'}" data-dfx="${x[0]}" aria-pressed="${(x[0]==='advanced')===adv}">${x[1]}</button>`).join(''),'Basic: '+DEF_BASIC.length+' defenses. Advanced: '+dfAll().length+' defenses (more choices, not stronger). Online games use BASIC.')}
function dfxSync(){try{const adv=!!S&&S.dfx==='advanced';document.querySelectorAll('.dfxw [data-dfx],.dfxs [data-dfx]').forEach(b=>{const v=(b.dataset.dfx==='advanced')===adv;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:dfxSync',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dfx]');if(b&&S){S.dfx=b.dataset.dfx==='advanced'?'advanced':'basic';save();dfxSync();dfxApply()}}catch(x){quiet('hp:on click',x)}});
function spdMulAt(n){n=clamp(+n||SPD_DEF,1,SPD_N);const i=Math.floor(n),f=n-i;return i>=SPD_N?SPD_MUL[SPD_N-1]:SPD_MUL[i-1]+(SPD_MUL[i]-SPD_MUL[i-1])*f}   /* v5.14 (#245): a speed with a decimal sits between its two steps */
function gameSpeed(){if(!spdLoaded)spdLoad();return spdMulAt(SET_OV.speed!=null?SET_OV.speed:spdN)||SPD_MUL[SPD_DEF-1]}
/* v5.14 (#245, owner): the game speed follows the LEVEL: 3.0 at level 1, +0.4 a level, 5.0 at level 6 and up. Choosing a level sets it (the slider still changes it afterwards) */
const spdOfLevel=l=>Math.round(clamp(3+.4*((+l||1)-1),3,5)*10)/10;
function spdLevel(l){try{if(typeof EGO!=='undefined'&&EGO.eng()==='new')return;   /* v6.26: GAME SPEED is PIXEL's */spdSet(spdOfLevel(l))}catch(e){quiet('hp:spdLevel',e)}}
function spdName(){if(!spdLoaded)spdLoad();return spdN+' OF '+SPD_N}
/* one builder for every settings row (v1.83: GAME SPEED and CALL YOUR DEFENSE share it) and one SETTINGS group for every place they show */
/* v2.71 B2: a choice row = the label in a left column and the controls in a right column that starts at the same x on every row; a long label wraps to two lines; a control that does not fit goes under its label, left-aligned. cls 'g2' = the controls as a 2 x 2 block. */
const crow=(label,ctl,cls)=>`<div class="row crow${cls?' '+cls:''}"><span class="sm">${sc(`${label}`)}</span><div class="cc">${ctl}</div></div>`;
function stRow(cls,label,btns,note){return`<div class="stw ${cls}">${crow(label,btns)}<div class="sm spdn">${sc(`${note}`)}</div></div>`}
function spdRow(){if(!spdLoaded)spdLoad();
 return stRow('spdw','PIXEL: GAME SPEED',`<span class="spdc"><span class="spde">SLOWER</span><input class="spdr" type="range" min="1" max="${SPD_N}" step="0.1" value="${spdN}" data-spd aria-label="Game speed, 1 slowest to ${SPD_N} fastest" aria-valuetext="${spdN} of ${SPD_N}"><span class="spde">FASTER</span><span class="spdv" aria-hidden="true">${spdN}</span></span>`,'Slowest is 1. Fastest is 10, the original speed. The game clock follows the speed, so slower also makes each quarter take longer in real time.')}
/* every row on the page follows the current choice, in place (keyboard focus stays on the slider) */
function spdSync(){try{document.querySelectorAll('.spdw .spdr').forEach(r=>{if(+r.value!==spdN)r.value=spdN;r.setAttribute('aria-valuetext',spdN+' of '+SPD_N)});document.querySelectorAll('.spdw .spdv').forEach(v=>{v.textContent=spdN})}catch(e){quiet('hp:spdSync',e)}}
function spdSet(n){n=Math.round(+n*10)/10;if(!isFinite(n)||n<1||n>SPD_N)return;if(!spdLoaded)spdLoad();spdN=n;
 ssv('speed',n); /* blocked or full: the choice still holds for this session (set.js), no error */
 spdSync()}
document.addEventListener('input',e=>{try{const r=e.target&&e.target.closest&&e.target.closest('[data-spd]');if(r)spdSet(r.value)}catch(x){quiet('hp:on input',x)}});
/* ----- CALL YOUR DEFENSE, the setting (v1.83). A per-device preference in localStorage 'pixelPigskin.defcall' = {v:1,on:0|1}. Default OFF.
   Missing, unreadable or unknown = OFF. If storage is blocked or full the choice stays in memory for the session. Never part of a league save,
   backup code, export, cloud copy, report log or the mid-game snapshot. It only changes a flag: it takes effect at the next opponent possession. ----- */
const DC_KEY='pixelPigskin.defcall';
let dcOn=0,dcLoaded=false;
function dcLoad(){dcLoaded=true;dcOn=sgv('defcall',dcOn)}
function dcIsOn(){if(!dcLoaded)dcLoad();return dcOn===1}
function dcRow(){const on=dcIsOn();
 return stRow('dcw','CALL YOUR DEFENSE',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-dcs="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'You pick a defense each time the opponent has the ball. Off = auto.')}
function dcSync(){try{const on=dcIsOn();document.querySelectorAll('.dcw [data-dcs]').forEach(b=>{const v=b.dataset.dcs==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:dcSync',e)}}
function dcSet(v){if(!dcLoaded)dcLoad();dcOn=v?1:0;
 ssv('defcall',dcOn);
 dcSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dcs]');if(b)dcSet(b.dataset.dcs==='1')}catch(x){quiet('hp:on click',x)}});
function upOn(){return false}   /* v4.69 (#153, owner: "drop upright button"): UPRIGHT PLAY is gone; an upright phone only gets TURN YOUR PHONE SIDEWAYS. The old key is ignored (a game saved upright resumes sideways). */
/* ----- PLAY DETAIL, v1.98. A per-device preference in localStorage 'pixelPigskin.detail' = {v:1,on:0|1}. Default ON (the extra PLAY RECAP lines under a result banner).
   Missing, unreadable or unknown = ON. If storage is blocked or full the choice stays in memory for the session. Never part of a league save, backup code, export, cloud copy, report log or the
   mid-game snapshot. It only changes what is drawn: G is not touched (G.recap is built either way). ----- */
const DT_KEY='pixelPigskin.detail';
let dtCur=1,dtLoaded=false;
function dtLoad(){dtLoaded=true;dtCur=sgv('detail',dtCur)}
function dtIsOn(){if(!dtLoaded)dtLoad();return dtCur===1&&styShows('dt')}   /* v6.26 (#660): only in COACH */
function dtRow(){const on=dtIsOn();
 return stRow('dtw','PLAY DETAIL',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-dt="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'The result banner also shows the play, the defense and who made the stop.')}
function dtSync(){try{const on=dtIsOn();document.querySelectorAll('.dtw [data-dt]').forEach(b=>{const v=b.dataset.dt==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:dtSync',e)}}
function dtSet(v){if(!dtLoaded)dtLoad();dtCur=v?1:0;
 ssv('detail',dtCur);
 dtSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dt]');if(b)dtSet(b.dataset.dt==='1')}catch(x){quiet('hp:on click',x)}});
/* ----- FIELD LOOK, v2.17; v2.90: four rows. A per-device preference: localStorage 'pixelPigskin.fieldlook' = {v:2,look,mid,ez,wx}: look 0 CLEAN / 1 WORN; mid 0 NONE / 1 PANTHER / 2 MONOGRAM / 3 STAR / 4 SHIELD (the midfield decoration; STAR is the ring and star the field has always had at midfield, so the default looks exactly like the old CLEAN); ez 0 STRIPES / 1 SOLID / 2 SLASHES / 3 CHEVRONS / 4 CHECKER / 5 DIAMONDS (the end zone pattern); wx 0 OFF / 1 RAIN / 2 RANDOM (about 1 game in 4). Defaults {look 0, mid 3, ez 0, wx 0}. A v:1 key {v:1,look:0|1|2} migrates: 0 = CLEAN + STAR, 1 = WORN + STAR, 2 = WORN + PANTHER (the old looks, unchanged). Missing, unreadable or out of range = the default; blocked storage keeps it in memory; never in a save, backup, export, cloud copy or report. The field picture (p4.js) rebuilds itself when a choice changes. ----- */
const FL_KEY='pixelPigskin.fieldlook',FL_NAMES=['CLEAN','WORN'],FX_NAMES=['OFF','RAIN','RANDOM'];
let flCur=0,flWx=0,flLoaded=false;
const flIn=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
function flLoad(){flLoaded=true;const o=sgv('field',null);if(o){flCur=o.look;flWx=o.wx}}   /* v4.46: set.js (enc field) */
function flWrite(){ssv('field',{look:flCur,mid:3,ez:0,wx:flWx})}
function flGet(){if(!flLoaded)flLoad();return flCur}
/* midfield and end zones: the home team's MY TEAM (mte.js, rt.js wrap these two); v6.26 (#660): no own pick any more. STAR and STRIPES = a team with none */
function flMidGet(){return 3}
function flEzGet(){return 0}
function flWxGet(){if(!flLoaded)flLoad();return flWx}
const flBtns=(names,k,att)=>names.map((n,i)=>`<button class="btn xs ${i===k?'sel':'alt'}" data-${att}="${i}" aria-pressed="${i===k}">${n}</button>`).join('');
function flRow(){const k=flGet(),w=flWxGet();
 return stRow('flw','WORN FIELD',flBtns(['OFF','ON'],k,'fl'),'The field you play on. Clean is the normal turf. Worn adds worn grass down the middle and along the sidelines. Takes effect at once.')
 +stRow('fww','WEATHER',[[0,'OFF'],[1,'RAIN'],[3,'SNOW'],[2,'RANDOM']].map(([i,n])=>`<button class="btn xs ${i===w?'sel':'alt'}" data-fx="${i}" aria-pressed="${i===w}">${n}</button>`).join(''),'Rain: darker, wetter turf and falling streaks. Snow: a light dusting and a few flakes (looks only). Random: about 1 game in 4 has weather, decided at kickoff (in a league, snow late in the season and in the playoffs).')
 +(typeof ambRows==='function'?ambRows():'')}   /* v4.22: SNOW (wx 3) and the NIGHT GAMES / SHOWS rows (amb.js) */
function flSync(){try{const set=(sel,att,k)=>document.querySelectorAll(sel+' [data-'+att+']').forEach(b=>{const v=+b.getAttribute('data-'+att)===k;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')});
 set('.flw','fl',flGet());set('.fww','fx',flWxGet())}catch(e){quiet('hp:flSync',e)}}
function flSet(v){if(!flLoaded)flLoad();flCur=v===1?1:0;flWrite();flSync()}
function flSetWx(v){if(!flLoaded)flLoad();flWx=flIn(v,4)?v:0;flWrite();flSync()}
document.addEventListener('click',e=>{try{const t=e.target.closest;if(!t)return;let b=e.target.closest('[data-fl]');if(b)return flSet(+b.dataset.fl);b=e.target.closest('[data-fx]');if(b)flSetWx(+b.dataset.fx)}catch(x){quiet('hp:on click',x)}});
/* ----- PARK VIEW, v2.20. A per-device preference in localStorage 'pixelPigskin.parkview' = {v:1,on:0|1}. Default OFF since v2.74 (the short zoomed-out look at the park before the game and when the ball changes hands, p4.js, is now opt-in). Missing, unreadable or unknown = OFF.
   If storage is blocked or full the choice stays in memory. Never part of a save, backup code, export, cloud copy or report. It only changes what is drawn and how long the game waits: G is not touched. ----- */
/* ----- v4.31 PRESENTATION, since v6.26 (#660) the switch CUTSCENES (device key pixelPigskin.pres): full = ON, quick = OFF: no pregame and halftime shows, no touchdown push-in,
   no final pull-out, no park shots, no hit-stop. ----- */
const presMode=()=>sgv('pres','full')==='quick'?'quick':'full',presQuick=()=>presMode()==='quick';
const presRow=()=>stRow('presw','CUTSCENES',[['quick','OFF'],['full','ON']].map(([v,t])=>`<button class="btn xs ${presMode()===v?'sel':'alt'}" data-pres="${v}" aria-pressed="${presMode()===v}">${t}</button>`).join(''),'The shows before a game, at halftime and after a touchdown.');
try{document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pres]');if(b)ssv('pres',b.dataset.pres)})}catch(e){quiet('hp:start',e)}
const PV_KEY='pixelPigskin.parkview';let pvCur=0,pvLoaded=false;
function pvLoad(){pvLoaded=true;pvCur=sgv('parkview',pvCur)}
function pvIsOn(){if(!pvLoaded)pvLoad();return pvCur===1&&typeof devOn==='function'&&devOn()}   /* v6.26 (#655): a test tool (DEVELOPER) */
function pvRow(){const on=pvIsOn();
 return stRow('pvw','PARK VIEW',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-pv="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'When on (off is the default), a short zoomed-out look at the park plays before the game and when the ball changes hands. Tap to skip it. The clock waits. Takes effect at once.')}
function pvSync(){try{const on=pvIsOn();document.querySelectorAll('.pvw [data-pv]').forEach(b=>{const v=b.dataset.pv==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:pvSync',e)}}
function pvSet(v){if(!pvLoaded)pvLoad();pvCur=v?1:0;
 ssv('parkview',pvCur);
 pvSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-pv]');if(b)pvSet(b.dataset.pv==='1')}catch(x){quiet('hp:on click',x)}});
/* ----- v2.40: TIMEOUTS and HIT EFFECTS, two per-device on/off settings in localStorage ('pixelPigskin.timeouts', 'pixelPigskin.hitfx') = {v:1,on:0|1}. Default ON; missing, unreadable or unknown = ON. Never part of a save, backup code, export, cloud copy or report. ----- */
const V240={to:{key:'pixelPigskin.timeouts',cls:'tow',label:'TIMEOUTS',cur:1,ld:false,note:'3 timeouts a half. Call one from the MENU before a snap, or from the clock button in the last 2 minutes. Not in online games or overtime.'},
 hx:{key:'pixelPigskin.hitfx',cls:'hxw',label:'HIT EFFECTS',cur:1,ld:false,note:'When on, a tackled player flashes white and the field shakes a little. Always off when your device asks for reduced motion. Takes effect at once.'},
 /* v3.80: COLOR HELP, default OFF: my players' helmets get a thin white ring, so my team never relies on color alone (the jersey-clash check already compares the colors as a deuteranope and a protanope see them, since v2.52) */
 /* v6.26 (#660): one switch for the note after a game (cn.js), the recap that AI writes when online (ai.js) and the scouting line (op.js). OFF: the game writes its own short recap, nothing is sent */
 cn:{key:'pixelPigskin.coach',cls:'cnw',label:"COACH'S NOTES",cur:1,ld:false,note:"What beat you and what to try, and a story of the game that AI writes when you are online. Off: nothing is sent."},
 /* v4.04: SHOW READ ORDER, default ON: the QB's read order (1, 2, 3, HOT, CK) on the play cards, the call sheet line, the designer and, in CASUAL, over the receivers (ro.js) */
 ro:{key:'pixelPigskin.readorder',cls:'rdw',label:'SHOW READ ORDER',cur:1,ld:false,note:'The play cards show where the QB looks: 1, 2, 3 in order, hot = the quick throw against a blitz, ck = the check-down. Also in the PLAYBOOK designer.'},
 /* v6.71 (#869): the two red arrows on a run (view 2.12, pack 77+); X and B work the same without them */
 ar:{key:'pixelPigskin.runarrows',cls:'arw',label:'RUN ARROWS',cur:1,ld:false,note:'On a run, two red arrows show where X and B would send your back. The buttons work without them too.'},
 cb:{key:'pixelPigskin.cbhelp',cls:'cbw',label:'COLOR HELP',cur:0,ld:false,note:'For red-green color blindness. When on, your players wear a thin white ring around the helmet, so you can tell your team without the colors. The jersey clash check always looks at the colors as a red-green color-blind player sees them too.'}};
const v24Id=o=>o.key.replace('pixelPigskin.','');   /* v4.46: the registry id (set.js) is the key's last part */
function v24Load(k){const o=V240[k];o.ld=true;o.cur=sgv(v24Id(o),o.cur)}
function v24On(k){const o=V240[k];if(!o.ld)v24Load(k);return o.cur===1}
function v24Row(k){const o=V240[k],on=v24On(k);
 return stRow(o.cls,o.label,[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-v24="${k}${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),o.note)}
function v24Sync(){try{for(const k in V240){const on=v24On(k);document.querySelectorAll('.'+V240[k].cls+' [data-v24]').forEach(b=>{const v=b.dataset.v24===k+(on?'1':'0');b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}}catch(e){quiet('hp:v24Sync',e)}}
function v24Set(k,v){const o=V240[k];if(!o.ld)v24Load(k);o.cur=v?1:0;
 ssv(v24Id(o),o.cur);
 if(k==='cb')try{resetSprites()}catch(e){quiet('hp:v24Set',e)}
 v24Sync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-v24]');if(b){const d=b.dataset.v24;v24Set(d.slice(0,2),d[2]==='1')}}catch(x){quiet('hp:on click',x)}});
/* ----- THEME, v2.47. A per-device preference: localStorage 'pixelPigskin.theme' = {v:1,t:'dark'|'light'|'phone'} (read and written by window.ppTheme, the small script at the top of the page, so the class lt is on <html> before the first paint). Default DARK; PHONE follows the device's light/dark setting and its changes. Menus only; the game screen keeps its colors. Never part of a save, backup, export, cloud copy or report. ----- */
const TH_NAMES=[['dark','DARK'],['light','LIGHT'],['retro','RETRO'],['phone','PHONE']];   /* v5.07 (#225 A): RETRO, black and yellow with an NES-green field */
function thGet(){try{return window.ppTheme?window.ppTheme.get():'dark'}catch(e){return'dark'}}
function thRow(){const k=thGet();
 return stRow('thw','THEME',TH_NAMES.map(x=>`<button class="btn xs ${x[0]===k?'sel':'alt'}" data-th="${x[0]}" aria-pressed="${x[0]===k}">${x[1]}</button>`).join(''),'Dark is the night look. Light is paper. Retro is black and yellow with a bright green field. Phone follows your phone\'s own light or dark setting. Takes effect at once.')}
function thSync(){try{const k=thGet();document.querySelectorAll('.thw [data-th]').forEach(b=>{const v=b.dataset.th===k;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:thSync',e)}}
function thRedraw(){try{fpalSync()}catch(e){quiet('hp:thRedraw',e)}try{tmSync()}catch(e){quiet('hp:thRedraw',e)}try{const s=UI.scr;if(s==='hub')renderHub();else if(s==='exh')openExh();thSync()}catch(e){quiet('hp:thRedraw',e)}}
function thSet(v){try{if(window.ppTheme)window.ppTheme.set(v)}catch(e){quiet('hp:thSet',e)}thRedraw()}
window.__ppThemeChanged=thRedraw;
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-th]');if(b)thSet(b.dataset.th)}catch(x){quiet('hp:on click',x)}});
/* v5.13 (#232): PLAYOFFS IN RECORD, OFF / ON */
function prRow(){const on=poRecOn();
 return stRow('prw','PLAYOFFS IN RECORD',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-prc="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'Off: your playoff record shows next to the season record (12\u2060-\u20605 · PLAYOFFS 1\u2060-\u20600). On: playoff wins and losses are added to it (13\u2060-\u20605). Standings and seeding always use the regular season.')}
function prSet(v){ssv('porec',v?1:0);try{HS_C&&Object.keys(HS_C).forEach(k=>delete HS_C[k])}catch(e){quiet('hp:prSet',e)}try{shDraw()}catch(e){quiet('hp:prSet',e)}try{document.querySelectorAll('.prw [data-prc]').forEach(b=>{const s=b.dataset.prc==='1'===!!v;b.classList.toggle('alt',!s);b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}catch(e){quiet('hp:prSet',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-prc]');if(b)prSet(b.dataset.prc==='1')}catch(x){quiet('hp:on click',x)}});
/* v5.10 (#225 B): TEAM COLORS, ON / OFF (hs.js tmSync does the work) */
function tmRow(){const on=tmIsOn();
 return stRow('tmw','TEAM COLORS',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-tmc="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'When on, the header, the main buttons, the selected tab and the scoreboard stripe take your team\'s colors, on top of any theme. A color that would be hard to read is adjusted. Takes effect at once.')}
function tmSet(v){ssv('teamcol',v?1:0);try{tmSync();shDraw()}catch(e){quiet('hp:tmSet',e)}try{document.querySelectorAll('.tmw [data-tmc]').forEach(b=>{const s=b.dataset.tmc==='1'===!!v;b.classList.toggle('alt',!s);b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}catch(e){quiet('hp:tmSet',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-tmc]');if(b)tmSet(b.dataset.tmc==='1')}catch(x){quiet('hp:on click',x)}});
const toIsOn=()=>v24On('to'),hxIsOn=()=>v24On('hx');
/* v2.49 SOUND and BUZZ rows (THIS DEVICE group) and the touchdown confetti (a burst of pixel squares in a layer under the corner buttons; off with reduced motion; its own number generator so no game roll moves) */
const SNB=(c,l,on,a)=>[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-${a}="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join('');
function sndRow(){return stRow('snw','SOUND',SNB('snw','SOUND',!muted,'snd'),'The cheers and beeps. A crowd roar plays on a touchdown, a big play or a takeaway.'+(keyOn()?' the M key does the same.':'')+(muted?' Effects, crowd and music show here when sound is on.':''))}   /* v4.74 (#156) */
function sndSync(){try{document.querySelectorAll('.snw [data-snd]').forEach(b=>{const v=(b.dataset.snd==='1')===!muted;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:sndSync',e)}}
function bzRow(){return bzCan()?stRow('bzw','BUZZ',SNB('bzw','BUZZ',BZON,'bz'),'Your phone buzzes a little on tackles, sacks, turnovers and touchdowns.'):''}
function bzSync(){try{document.querySelectorAll('.bzw [data-bz]').forEach(b=>{const v=(b.dataset.bz==='1')===BZON;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('hp:bzSync',e)}}
document.addEventListener('click',e=>{try{const a=e.target.closest&&e.target.closest('[data-snd]'),b=e.target.closest&&e.target.closest('[data-bz]');if(a){sndSet(a.dataset.snd==='1');sndSync();if(!muted)sfx('catch');try{document.querySelectorAll('.snw .spdn').forEach(n=>{const t=document.createElement('div');t.innerHTML=sndRow();const m=t.querySelector('.spdn');if(m)n.innerHTML=m.innerHTML})}catch(x){quiet('hp:on click',x)}}   /* v4.76 (#170): the SOUND line follows the switch at once */if(b){bzSet(b.dataset.bz==='1');bzSync();if(BZON)buzz(20)}}catch(x){quiet('hp:on click',x)}});
/* v5.40 (#322): BATTERY SAVER (SETTINGS > DEVICE, this phone): about 30 frames a second all the time and lighter figures (p4-loop.js fpsMs, FIG.cap 2) */
function batRow(){const on=setGet('battery')===1;
 return stRow('batw','BATTERY SAVER',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-bat="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'On: the game draws about 30 times a second and the players a little softer, so the phone lasts longer. Off: smoother, up to 60.')}
function batApply(){try{const on=setGet('battery')===1;if(on){if(!FIG.cap0)FIG.cap0=FIG.cap;FIG.cap=Math.min(FIG.cap,2)}else if(FIG.cap0){FIG.cap=FIG.cap0;FIG.cap0=0}}catch(e){quiet('hp:batApply',e)}}
function batSet(v){setSet('battery',v?1:0);batApply();try{fit()}catch(e){quiet('hp:batSet',e)}try{document.querySelectorAll('.batw [data-bat]').forEach(b=>{const s=(b.dataset.bat==='1')===!!v;b.classList.toggle('alt',!s);b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}catch(e){quiet('hp:batSet',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-bat]');if(b&&(b.dataset.bat==='1'||b.dataset.bat==='0'))batSet(b.dataset.bat==='1')}catch(x){quiet('hp:on click',x)}});
try{setTimeout(batApply,0)}catch(e){quiet('hp:start',e)}
let CFX=7;
function confetti(){if(RM())return;const e=$('cf');if(!e||!G)return;const cols=[myC().c,'#ffd400','#fff',G.oc?G.oc.c:'#e33'],W0=e.clientWidth||640,H0=e.clientHeight||360;e.textContent='';
 for(let i=0;i<40;i++){CFX=(CFX*1103515245+12345)&0x7fffffff;const r=CFX/0x7fffffff;CFX=(CFX*1103515245+12345)&0x7fffffff;const r2=CFX/0x7fffffff,d=document.createElement('i');d.style.left=Math.round(W0*(.1+.8*r))+'px';d.style.background=cols[i%cols.length];e.appendChild(d);
  try{d.animate([{transform:'translate('+Math.round((r2-.5)*60)+'px,'+Math.round(H0*.12)+'px)',opacity:1},{transform:'translate('+Math.round((r2-.5)*180)+'px,'+Math.round(H0*(.55+.4*r))+'px) rotate('+Math.round(r*540)+'deg)',opacity:0}],{duration:900+Math.round(r2*300),easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'})}catch(x){quiet('hp:confetti',x)}}
 setTimeout(()=>{try{e.textContent=''}catch(x){quiet('hp:confetti',x)}},1300)}
const stSync=()=>{spdSync();dcSync();dfxSync();dtSync();flSync();pvSync();v24Sync();sndSync();bzSync();thSync()};
/* ----- the ? overlay ----- */
const HP={on:false};
/* v2.49 HOW TO PLAY CARDS: ONE function builds the cards for the HELP tab (hm.js hmHelp) and the in-game MENU > HOW TO PLAY panel (below), so the two never differ. where = 'MENU' (in a game), 'MORE' (the shell) or '' (the home screen, where the settings follow right below). Text only; the controls are the v2.46 ones. */
function hpCards(where){const K=s=>keyOn()?s:'';   /* v3.37: key hints only on a device with a real keyboard (or after a key was pressed) */
 /* the words are in text.js (how.*), so a TEXT PACK can change them; {key:...} shows only with a keyboard */
 const V={bullet:tx('how.bullet',{},K)};
 const C=[['P','PASS','pass'],['R','RUN','run'],['K','KICK','kick'],['4','4TH DOWN','fourth'],['D','DEFENSE','defense'],['G','TAP THE GAP','gap'],['C','CHECK','check'],['M','MOTION','motion'],['Y','CALL YOUR DEFENSE','calldef']].map(c=>[c[0],c[1],tx('how.'+c[2],V,K)]);
 const tail=(where==='MENU'?'Settings are in MENU > SETTINGS.':'Settings are in SETTINGS.')+' Ranked: <button type="button" class="hpl" data-rk="how">How ranked works</button>.'+   /* v5.17 (#255 B) */' What the game keeps and sends: <a class="pvl" href="privacy.html" target="_blank" rel="noopener">Privacy</a>.'+(typeof n3CanOffer==='function'&&n3CanOffer()?' '+N3.label+' (on a computer), the 3D field: '+hmEsc(N3_CREDIT):'');   /* v5.45 (#353): the 3D credit line */ /* already in sentence case (sc would lower MORE) */
 return`<div class="hpcs">${C.map(c=>`<div class="hpc"><i class="hpi" aria-hidden="true">${c[0]}</i><h4>${c[1]}</h4><p>${sc(c[2])}</p></div>`).join('')}</div><p class="hpn">${tail}</p>${keyOn()?'<p class="hpn hpk">P pass snap · R run · 1-5 quick throw · B bullet · C play call · K punt · F field goal · up/down or W/S steer · space or shift juke · M mute</p>':''}`}
/* v5.68 (#413): NEW's controls, written once: this list is in HOW TO PLAY and on the card before the first NEW game (n3.js). Each row: letter, title, words (HTML). */
function hpNew(){const g=(()=>{try{return PPNEW.glyphs.slice()}catch(e){return['X','Y','B','A','RB']}})(),L=g.slice(0,-1).join(', ')+' or '+g[g.length-1],t=n3Touch();
 return(t?[['S','Snap',txh(THR.words('hsnap'))],
   ['T','Throw',txh(n3Pass()==='PULL'?'st.pull':THR.words('hbtn'),{buttons:L})+' '+txh('st.tag')],
   ['M','Move and run',txh('st.move')],
   ['C','Choices',txh('st.choices')]]
  :[['K','Keyboard',txh('st.keys')],
   ['T','Mouse',txh('st.mouse')]])
 .concat([['P','Controller',txh(THR.has(76)?'st.pad2':'st.pad',{buttons:L})],
  ...(()=>{try{return pkoList().some(o=>o.id==='funMoves')&&t?[['A','FUN moves',txh('st.fun')+(fnGrab()?' '+txh('st.fungrab'):'')]]:[]}catch(e){return[]}})(),['F','Kicks',txh(n3KickAuto()?'st.kickauto':t?'st.kicktouch':'st.kickkeys')]])}
const hpNewHtml=()=>{try{return n3CanOffer()?`<h4>${N3.label}: THE CONTROLS</h4><div class="hpcs">${hpNew().map(c=>`<div class="hpc"><i class="hpi" aria-hidden="true">${c[0]}</i><h4>${c[1].toUpperCase()}</h4><p>${c[2]}</p></div>`).join('')}</div>`:''}catch(e){return''}};
const HP_TAIL=()=>`<h4>ON A PHONE</h4><p>${sc(tx('how.phone'))}</p>
<h4>LINKED LEAGUE</h4><p>${sc(tx('how.linked1'))}</p>
<p>${sc(tx('how.linked2'))}</p>
<p>${sc(tx('how.linked3'))}</p>`;
const HP_TEXT=()=>`<div class="hph"><h1 class="mh">HOW TO PLAY</h1>${CTRP.btn('btn alt')}<button class="btn" data-hp="close">CLOSE</button></div><div class="hpt">${n3Game()?hpNewHtml()+`<h4>${N3.old}</h4>`+hpCards('MENU'):hpCards('MENU')+hpNewHtml()}${HP_TAIL()}</div>`;
function hpPanel(){let e=$('hp');
 if(!e){e=scrOvMake('hp');   /* v4.89 (#205) */
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();hpClose()}}); /* keys typed here never reach the game */
  e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('[data-hp=close]'))hpClose()});
 }
 e.innerHTML=HP_TEXT();   /* each time: the words follow THROWS and the device */
 return e}
function hpOpen(fromMenu){if(HP.on||PC.on||XP.on)return;if(fromMenu!==true&&(!G||G.mode!=='presnap'))return;try{usgScr('how to play')}catch(e){quiet('hp:hpOpen',e)} /* from the HOW TO PLAY tab it opens over the home screen and touches no game state */

 try{const e=hpPanel();stSync();HP.on=true;scrOvShow('hp');document.body.classList.toggle('hpon',!!(typeof G!=='undefined'&&G&&GMD))}catch(x){HP.on=false}}   /* v4.37 (owner): HOW TO PLAY from the game menu hides the game's buttons (body.hpon) */
function hpClose(){if(!HP.on)return;HP.on=false;try{document.body.classList.remove('hpon')}catch(x){quiet('hp:hpClose',x)}try{scrOvHide('hp')}catch(x){quiet('hp:hpClose',x)}}   /* v4.89 (#205) */

/* ===== dc.js ===== */
/* ----- CALL YOUR DEFENSE, stage 1 (v1.83). Only when the setting is ON (see hp.js): each time the opponent gets the ball you pick one of the DEFD schemes
   (or AUTO) before the simulated drive is rolled, and the pick shifts that drive's odds. OFF = exactly the old behavior (simOpp gets no call). v2.35: AUTO is a call too, the textbook table (dcAutoCall).
   Nothing here is stored in a save: the opponent's hidden tendency comes from a hash of its id (league) or name (classic, exhibition), and the
   only per-game state is G.dcStyles (the last three drive styles) and G.dcLast (the scheme called last), both plain values that ride in the snapshot. ----- */
/* families of the DEFD schemes. Z zone, M man, P pressure, B 46 BEAR (run stopper), V PREVENT */
const DC_FAM={c3:'Z',c2:'Z',t2:'Z',c4:'Z',c6:'Z',c1:'M',c2m:'M',c0:'P',b1:'P',fz:'P',six:'P',sb:'P',bear:'B',pv:'V'};
const DC_GRP=[['ZONE','Z'],['MAN','M'],['PRESSURE','P'],['SPECIAL','BV']];
/* factors on [pTD, pFG, pTO] by family and drive style */
const DC_F={
 Z:{PASS:[.95,1,1],RUN:[1.12,1,1]},
 M:{PASS:[.90,1,1.15],RUN:[1.10,1,.95]},
 P:{PASS:[1.10,.90,1.45],RUN:[.88,1,1.15]},
 B:{PASS:[1.07,1,1],RUN:[.85,1,1.20]}};
const DC_C4RUN=[1.18,1,1]; /* COVER 4 has a light box (the v2.33 family behavior; DC_T carries it per scheme) */
const DC_PV_LATE=[.60,1.40,.90],DC_PV_EARLY=[1.30,1.10,.80];
/* v2.34 CALL YOUR DEFENSE round 2: factors [pTD, pFG, pTO] for EACH scheme and drive style (claude/pixel-pigskin-scheme-tilt-spec.md). The family table DC_F stays: it is the exact v2.33 behavior when DC_TILT_V2 is false. PREVENT (pv) keeps DC_PV_*. */
const DC_T={
 c3:{PASS:[.76,1.46,1],RUN:[1.22,1.3,1.01]},
 c2:{PASS:[.8,1.52,1.03],RUN:[1.16,1.34,1]},
 t2:{PASS:[.68,1.5,1.02],RUN:[1.3,1.3,1]},
 c4:{PASS:[.64,1.5,.98],RUN:[1.35,1.28,.97]},
 c6:{PASS:[.72,1.48,.99],RUN:[1.26,1.32,1]},
 c1:{PASS:[.94,.97,1.19],RUN:[1.07,1,.97]},
 c2m:{PASS:[.86,1.03,1.11],RUN:[1.13,1,.93]},
 c0:{PASS:[1.17,.84,1.62],RUN:[.83,.97,1.21]},
 b1:{PASS:[1.04,.91,1.42],RUN:[.94,1,1.15]},
 fz:{PASS:[1.09,.95,1.34],RUN:[.88,1.01,1.11]},
 six:{PASS:[1.13,.88,1.52],RUN:[.85,1,1.17]},
 sb:{PASS:[1.07,.92,1.35],RUN:[.9,1.02,1.11]},
 bear:{PASS:[1.07,1,1],RUN:[.85,1,1.2]}};
let DC_TILT_V2=true; /* false = the v2.33 family table, exactly (the proof switch; tests flip it through __pp.tiltV2) */
function dcFactors(id,style,lateLead){
 const f=DC_FAM[id];if(!f)return[1,1,1];
 if(f==='V')return lateLead?DC_PV_LATE:DC_PV_EARLY;
 if(DC_TILT_V2){const s=DC_T[id];if(s)return s[style]||s.PASS}
 if(id==='c4'&&style==='RUN')return DC_C4RUN;
 return(DC_F[f][style]||DC_F[f].PASS)}
function dcHash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 h^=h>>>16;h=Math.imul(h,2246822507)>>>0;h^=h>>>13;h=Math.imul(h,3266489909)>>>0;h^=h>>>16;return h>>>0}
/* 0 pass-heavy, 1 balanced, 2 run-heavy: derived, never stored */
const dcTend=o=>dcHash('dc'+(o&&o.id!=null?'i'+o.id:'n'+((o&&o.name)||'')))%3; /* the 'dc' salt gives an even split on real league sizes (8 to 60 teams) and the classic names */
function dcPickStyle(){
 const late=G.clock<=G.qLen*1.2;let p=[.7,.5,.3][dcTend(G.opp)];
 {const st=styOpp();if(st&&typeof st.tend==='number')p=st.tend}   /* v2.37: a team style record's own tend (.1 to .9); 'hash' or no record = today's .7 / .5 / .3 */
 if(late&&G.op<G.me)p=.85;else if(late&&G.op>G.me)p=.25;
 return Math.random()<p?'PASS':'RUN'}
function dcTags(id){
 const f=DC_FAM[id];if(f==='V')return['ANY CALL, WHEN YOU LEAD LATE','ANY CALL, EARLY IN THE GAME'];
 const a=dcFactors(id,'PASS')[0],b=dcFactors(id,'RUN')[0];
 return a<=b?['PASS','RUN']:['RUN','PASS']}
const dcName=id=>{const d=DEFD.find(x=>x.id===IQS.fold(defId(id)));return d?d.name:'AUTO'};
/* ----- v3.07: defense cards, new pictures. One inline SVG per scheme (smooth vector drawing on a light background, the canvas style in claude/pixel-pigskin-defense-card-style.md), drawn from the game's own alignment code: the default offense (FM), the ball in the middle, every spot from the scheme's al() and as. The old pixel card art (drawDefCard and the dd* helpers) is gone. ----- */
const DCS={S:9},dcPX=y=>+(y*DCS.S).toFixed(1),dcPY=x=>+((28-x)*DCS.S).toFixed(1);
const DCC={red:'#C73A3A',cor:'#C4511F',teal:'#12805F',pur:'#6B5FD0',blu:'#2A6FBF',ink:'#2B2A27',gr:'#8A8678'};
/* every defender's spot and job on a card: [role L|B|D, x, y, job] with job r (rush), m<i> (man on receiver i), M<i> (the automatic RB or TE pickup, dashed), b<i> (banjo), z<depth>,<y>,<half width> */
function dcSpots(d){
 const R=FM.rc.map(q=>({x:q[0],y:q[1]})),X=defCtx(R,0,0,d),P=d.p.map(s=>{const q=s.al(0,R,0,X);return{s,x:q.x,y:clamp(q.y,1.5,38.5)}});
 if(d.nw)sepDef(P);
 const J=dcJobs(P,X,R,0);return{R,rows:P.map((o,k)=>[o.s.r==='DL'?'L':o.s.r==='LB'?'B':'D',o.x,o.y,J[k]])}}
/* v3.63: every defender's job, shared by the cards and the online pre-snap overlay (ol.js drawDefOv). P = [{s: the scheme's spot, x, y}], bd = the ball's hash offset (0 on a card) */
function dcJobs(P,X,R,bd){
 const jobs=P.map(o=>{const a=o.s.as;if(!a)return'r';
  if(a.m!=null)return'm'+a.m;if(a.mn!=null)return'm'+X.ix(a.mn);if(a.gd!=null)return'm'+X.ix(a.gd);if(a.bj!=null)return'b'+X.ix(a.bj);
  if(a.z)return'z'+[a.z[0],bd?clamp(a.z[1]+bd,2,38):a.z[1],a.z[2]];if(a.zr)return'z'+[a.zr[0],clamp(X.by+X.dir*a.zr[1],2,38),a.zr[2]];if(a.dp)return'z'+[a.dp[0],X.dir>0?a.dp[1]:40-a.dp[1],a.dp[2]];return'r'});
 /* the same pickups as assignDef: a linebacker in a zone drops onto an uncovered RB, then TE */
 for(const i of[3,4]){if(jobs.some(j=>j[0]!=='z'&&j[0]!=='r'&&+j.slice(1)===i))continue;
  let best=-1,bd=99;P.forEach((o,k)=>{if(o.s.r!=='LB'||jobs[k][0]!=='z')return;const q=Math.abs(o.y-R[i].y);if(q<bd){bd=q;best=k}});
  if(best>=0)jobs[best]='M'+i;
  else if(i===4&&jobs.filter(j=>j==='r').length>=5){bd=99;P.forEach((o,k)=>{if(o.s.r!=='LB'||jobs[k]!=='r')return;const q=Math.abs(o.y-R[i].y);if(q<bd){bd=q;best=k}});if(best>=0)jobs[best]='M'+i}}
 return jobs}
function dcRushTo(x,y,qx,qy){const dx=qx-x,dy=qy-y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,ex=qx-ux*9,ey=qy-uy*9,bx=ex-ux*8,by=ey-uy*8,C='#ff7070';
 return`<line x1="${x}" y1="${y}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke="${C}" stroke-width="2" stroke-opacity=".85"/><polygon points="${ex.toFixed(1)},${ey.toFixed(1)} ${(bx-uy*4.5).toFixed(1)},${(by+ux*4.5).toFixed(1)} ${(bx+uy*4.5).toFixed(1)},${(by-ux*4.5).toFixed(1)}" fill="${C}"/>`}
/* O = {c: ball y, ol: [5 y], r: [[x,y] x5 receivers]}, D = the rows of dcSpots, gl = the goal line's yard past the line of scrimmage (or null) */
function cardSvg(O,D,gl){const S=DCS.S,PX=dcPX,PY=dcPY,R=O.r,c=O.c,C=DCC;let s=`<rect x="-300" width="960" height="330" fill="${FPAL.turf}"/>`;for(let k=0;k<6;k+=2)s+=`<rect x="-300" y="${PY(25-k*5)}" width="960" height="${5*S}" fill="${FPAL.turf2}"/>`;   /* v4.83 (#192 3): the field runs past both sides of the 360-wide picture; on the defense pick card (#dcs) the picture may draw outside its box (overflow visible, clipped by the card), so the field fills the card like the offense cards (it showed cream bars each side). Elsewhere the svg clips to its box as before. */ /* v4.80 (#186 item 5): the offense cards' look: field green with stripes, white lines, bigger players in bright colors (it was pale zones and small dots on cream) */
 if(gl)s+=`<rect x="-300" y="${PY(gl+10)}" width="960" height="${10*S}" fill="${C.red}" fill-opacity=".07"/><line x1="-300" x2="660" y1="${PY(gl)}" y2="${PY(gl)}" stroke="${C.ink}" stroke-width="2"/><line x1="-300" x2="660" y1="${PY(gl+10)}" y2="${PY(gl+10)}" stroke="${C.ink}" stroke-width="1.5"/>`;
 else for(const yd of[10,20])s+=`<line x1="-300" x2="660" y1="${PY(yd)}" y2="${PY(yd)}" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.5"/><text x="4" y="${PY(yd)-4}" font-size="12" font-weight="700" fill="#e8f5e9">${yd}</text>`;
 for(let x=-5;x<=25;x+=5)for(const h of[20-HASH_Y,20+HASH_Y])   /* v5.39: the hashes, HASH_Y (p2.js) */s+=`<line x1="${PX(h)-4}" x2="${PX(h)+4}" y1="${PY(x)}" y2="${PY(x)}" stroke="#ffffff" stroke-opacity=".55" stroke-width="1.5"/>`;
 s+=`<line x1="-300" x2="660" y1="${PY(0)}" y2="${PY(0)}" stroke="${FPAL.losDiag}" stroke-width="3"/>`;
 O.ol.forEach(y=>s+=`<rect x="${PX(y)-4}" y="${PY(-1)-4}" width="9" height="9" fill="#f4f4f8"/>`);
 s+=`<ellipse cx="${PX(c)}" cy="${PY(.3)}" rx="5" ry="3.2" fill="#8B5A2B" stroke="#fff" stroke-width="1"/><rect x="${PX(c)-5}" y="${PY(-5)-5}" width="10" height="10" fill="#f4f4f8"/>`;
 R.forEach(r=>s+=`<circle cx="${PX(r[1])}" cy="${PY(r[0])}" r="6.5" fill="#f4f4f8" stroke="#0b1220" stroke-width="1"/>`);
 for(const[ro,x0,y0,a]of D){const x=PX(y0),y=PY(x0);
  if(a[0]==='z'){const[dp,zy,w]=a.slice(1).split(',').map(Number),y1=clamp(zy-w,0,40),y2=clamp(zy+w,0,40);
   s+=`<rect x="${PX(y1)}" y="${PY(dp+2)}" width="${(PX(y2)-PX(y1)).toFixed(1)}" height="${4*S}" rx="4" fill="#7ff0d0" fill-opacity=".22" stroke="#7ff0d0" stroke-width="2" stroke-dasharray="5 3"/>`;
   s+=`<line x1="${x}" y1="${y}" x2="${PX(zy)}" y2="${PY(dp)+6}" stroke="#7ff0d0" stroke-width="2" stroke-dasharray="1 4" stroke-linecap="round"/>`}
  else if(a[0]==='m'||a[0]==='M'||a[0]==='b'){const r=R[+a.slice(1)];s+=`<line x1="${x}" y1="${y}" x2="${PX(r[1])}" y2="${PY(r[0])}" stroke="${a[0]==='b'?'#d0b4ff':'#ffb066'}" stroke-width="2.5"${a[0]==='b'?' stroke-dasharray="2 3"':a[0]==='M'?' stroke-dasharray="5 4"':''}/>`}
  else s+=dcRushTo(x,y,PX(c),PY(-5))}
 for(const[ro,x0,y0]of D){const x=PX(y0),y=PY(x0);
  if(ro==='L')s+=`<rect x="${x-7}" y="${y-7}" width="14" height="14" fill="#ff5a5a" stroke="#0b1220" stroke-width="1.5"/>`;
  else if(ro==='B')s+=`<circle cx="${x}" cy="${y}" r="9" fill="#c9a0ff" stroke="#0b1220" stroke-width="1.5"/>`;
  else s+=`<polygon points="${x},${y-11} ${x+11},${y} ${x},${y+11} ${x-11},${y}" fill="#5fb6ff" stroke="#0b1220" stroke-width="1.5"/>`}
 return`<svg viewBox="0 0 360 330" width="100%" aria-hidden="true" style="display:block;font-family:sans-serif">${s}</svg>`}
/* one picture per scheme, made once (it never depends on the team colors) */
const dcCache={};
function dcCacheClear(){for(const C of[dcCache,dcSideC])for(const k in C)delete C[k]}   /* v5.07: the theme's field colours (FPAL) are in the cached drawings, so a theme change clears them */
function dcSvg(d){if(dcCache[d.id])return dcCache[d.id];const q=dcSpots(d);
 return dcCache[d.id]=cardSvg({c:20,ol:FM.ol,r:FM.rc},q.rows,d.sy?3:null)}
/* v5.98 (#608): the defense as a card shows it: sideways like the play cards, the offense at the left (Art's drawing, ready\\clean-4). From the same spots and jobs as dcSvg */
const dcSideC={};
function dcSide(d){if(dcSideC[d.id])return dcSideC[d.id];const X=v=>64+v*8.8,Y=v=>5+v*2.95,R=FM.rc,n=v=>+v.toFixed(1);let s=`<rect x="-400" y="-300" width="1100" height="726" fill="${FPAL.turf}"/>`,z='',m='',p='';for(let i=-4;i<8;i++)s+=`<rect x="${n(X(-5)+i*88)}" y="-300" width="44" height="726" fill="${FPAL.turf2}"/>`;s+=`<path d="M${X(0)}-300V426" stroke="${FPAL.losDiag}" stroke-width="3"/>`;
 for(const[ro,dx,dy,j]of dcSpots(d).rows){const x=n(X(dx)),y=n(Y(dy)),t=j[0];
  if(t==='z'){const[dp,c,w]=j.slice(1).split(',').map(Number),a=Math.max(0,c-w),b=Math.min(40,c+w);z+=`<rect x="${n(X(dp-1.7))}" y="${n(Y(a)+1)}" width="30" height="${n((b-a)*2.95-2)}" rx="4" fill="#7ff0d0" fill-opacity=".3" stroke="#7ff0d0" stroke-width="1.5"/>`;m+=`<path d="M${x} ${y}L${n(X(dp-1.7))} ${n(Y(c))}" stroke="#7ff0d0" stroke-width="1.5" stroke-dasharray="2 3"/>`}
  else if(t==='r')m+=`<path d="M${x} ${y}L${n(X(-3.6))} ${n(62+(y-62)*.25)}" stroke="#ff7a7a" stroke-width="2.2"/>`;
  else{const r=R[+j.slice(1)];m+=`<path d="M${x} ${y}L${n(X(r[0]))} ${n(Y(r[1]))}" stroke="#ffb066" stroke-width="2.2"${t==='M'?' stroke-dasharray="4 3"':''}/>`}
  p+=ro==='L'?`<rect x="${n(x-4.5)}" y="${n(y-4.5)}" width="9" height="9" fill="#ff5a5a" stroke="#0b1220"/>`:ro==='B'?`<circle cx="${x}" cy="${y}" r="5.5" fill="#c9a0ff" stroke="#0b1220"/>`:`<path d="M${x} ${n(y-7)}l7 7l-7 7l-7-7Z" fill="#5fb6ff" stroke="#0b1220"/>`}
 let o='';for(const y of FM.ol)o+=`<rect x="${n(X(-1)-3)}" y="${n(Y(y)-2.2)}" width="6" height="4.4" fill="#f4f4f8"/>`;for(const r of R)o+=`<circle cx="${n(X(r[0]))}" cy="${n(Y(r[1]))}" r="4" fill="#f4f4f8" stroke="#0b1220"/>`;
 let W=284;for(const r of dcSpots(d).rows)if(r[3][0]==='z')W=Math.max(W,X(+r[3].slice(1).split(',')[0]-1.7)+36);   /* a zone deeper than the picture: the whole picture gets smaller */
 return dcSideC[d.id]=`<svg viewBox="0 0 ${n(W)} 126" preserveAspectRatio="xMidYMid meet">${s}${z}${m}${o}<path d="M${n(X(-3.6)-7)} 62l9-5v10Z" fill="#ff7a7a"/><rect x="${n(X(-5.4)-4)}" y="60" width="8" height="8" fill="#f4f4f8"/>${p}</svg>`}
/* ----- the pick screen ----- */
const DC={on:false,sel:'auto',start:25,sl:0};
/* v5.04 (#200): ONE SOURCE for a defense's words. dcBest = the scheme's BEST AGAINST line (d.best: the classics' in df.js, the 4.3 schemes' in DEF43_SRC): the card line
   (one distinct line per call, v3.57) and the info screen's BEST AGAINST. dcGood = the verdict from the scheme's numbers (dcTags): the BOOK tag and the info screen's first line.
   The old card-only table DC_HINT and dcHint are gone. */
/* v5.92 (#582): these cards' line says what the defense is, not what it beats: the info says PASSES or RUNS, from the game's own numbers (dcTags) */
const DC_DESC=new Set(['c1','c2m','c6','c0','b1','fz','six','sb']);
const dcBest=d=>String((d&&d.best)||'').replace(/\.$/,'');
const dcGood=d=>{const t=dcTags(d.id)[0];return t==='PASS'?'Good vs the pass':t==='RUN'?'Good vs the run':'Any call, when you lead late'};
let dcSug=null;
/* v4.05: three tags on every card, computed from the scheme: DEEP (safeties deep at the snap, d.hi), MAN / ZONE / MIX (the underneath coverers, deep zones not counted: twice as many of one kind names it, else MIX), RUSH 3 / 4 / 5 / 6+ */
function dcChips(d){try{let man=0,zon=0;for(const s of d.p){const a=s.as;if(!a)continue;if(a.m!=null||a.mn!=null||a.bj!=null||a.gd!=null)man++;else{const z=a.z||a.zr||a.dp;if(z&&z[0]<15)zon++}}
 const r=dfRush(d);return['DEEP '+(d.hi|0),man>=2*zon?'MAN':zon>=2*man?'ZONE':'MIX','RUSH '+(r>=6?'6+':r)]   /* a lone rat or robber in man, or one man defender in zone, keeps the main name */}catch(e){return[]}}
const DC_FLAVOR={c2:'Sometimes they play it as TAMPA 2: the middle linebacker runs down the deep middle.',fz:'Sometimes it comes as a SAFETY BLITZ off the edge.',
 c1:'Sometimes: COVER 1 RAT, NOSE RAT, a ROBBER, OKIE.',c6:'Sometimes it follows the hash, or comes from a MINT front.',b1:'Sometimes the ends drop into coverage.',c0:'Sometimes two linebackers MUG the A gaps.',gl62:'Sometimes a GAP-8 front.'};
/* v4.06: the names coaches use (BASIC and ADVANCED cards) */
const DC_ALSO={c1:'MAN FREE',c0:'ZERO, ALL-OUT',c3:'THREE DEEP',c4:'QUARTERS',c6:'QUARTER-QUARTER-HALF',fz:'ZONE BLITZ, FIRE 3',drop8:'RUSH 3, DIME DROP',c2m:'2-MAN UNDER',bear:'46 BEAR',pv:'DIME PREVENT'};
/* v5.98: the card's one line where the BEST line is too long for it (Art) */
const DC_W={c2:'Short throws outside, two deep.',c6:'Cover 4 one side, Cover 2 the other.',mint6:'Trips and deep shots.',lurk:'Crossers and digs in the middle.',creep:'Quick throws against the blitz.',firex:'Short-side throws, inside runs.',mug:'Runs. The QB has to guess who comes.',bfire:'Runs, and trips to the wide side.',gap8:'Runs with one yard to go.',sky:'Two receivers on each side.',c0mug:'Runs and slow-developing throws.',b1drop:'Runs. Forces turnovers.',sixrb:'Runs, and extra blockers.',sbdrop:'Runs and trips. Forces turnovers.',bear2:'Heavy lines and power runs.'};
const dcCard=d=>DC_W[d.id]||(dcBest(d)?dcBest(d)+'.':dcGood(d)+'.');
/* THE INFO PAGE of a defense (v5.98, #608): the picture, what it does, what it stops, the arrows through the cards it came from. o = {L: their ids, call(id): from the defense call} */
let dciFrom=null;const DCI={id:'',L:[],call:null};
function dciClose(){const e=document.getElementById('dcip');if(e)e.remove();document.removeEventListener('keydown',dciKey,true);const f=dciFrom;dciFrom=null;try{if(f){const g=f.isConnected?f:document.querySelector(f.dataset&&f.dataset.dci?`[data-dci="${f.dataset.dci}"]`:f.dataset&&f.dataset.kin?`[data-kin="${f.dataset.kin}"]`:'#none');if(g)g.focus({preventScroll:true})}}catch(x){quiet('dc:dciClose',x)}}
function dciKey(e){if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();e.stopPropagation();dciClose()}}
function dciOpen(id,from,o){const d=DEFD.find(x=>x.id===defId(id));if(!d)return;if(o)Object.assign(DCI,{L:o.L||[],call:o.call||null});DCI.id=d.id;
 const t=dcTags(d.id),V=d.fam==='V',zm='ZM'.includes(d.fam),ch=dcChips(d),dp=['No safety deep','1 safety deep','2 safeties deep'][d.hi|0]||d.hi+' safeties deep',what=d.nw?d.what:d.tx||'',j=DCI.L.indexOf(d.id);
 const best=d.weak&&!DC_DESC.has(d.id)?dcBest(d):V?'A late lead':t[0]==='RUN'?'Runs':'Passes',weak=d.weak||(V?'Everything early in the game':t[0]==='RUN'?'Passes':'Runs'),dot=x=>hmEsc(String(x).replace(/\.$/,''))+'.';
 const e=pdwShell(d.name+' info',`<div class="kil"><i class="kcd" aria-hidden="true">${dcSide(d)}</i><div class="kit"><p>${d.nw?hmEsc(what):sc(what)}${!dfxAdv()&&DC_FLAVOR[d.id]?' '+hmEsc(DC_FLAVOR[d.id]):''}</p><p class="kir"><b class="r">Red</b> rushes. <b class="g">Green</b> guards a zone. <b class="o">Orange</b> follows his man.</p></div></div>
  <div class="kiq"><div class="kih"><i class="ksp"></i><button type="button" class="kx" data-dcic aria-label="Close">${KC.X}</button></div><h2>${hmEsc(d.name)}</h2><p class="kiw">${dp}, ${(ch[1]||'').toLowerCase()}, ${(ch[2]||'').replace('RUSH ','')} rush${DC_ALSO[d.id]?'. Also called '+hmEsc(DC_ALSO[d.id])+'.':''}</p>
  <p class="kis"><b class="s">Stops:</b> ${dot(best)}<br><b class="o">Watch out:</b> ${dot(weak)}</p><i class="ksp"></i>${j>=0&&DCI.L.length>1?pdwStep('data-dcin','',(j+1)+' of '+DCI.L.length):''}${DCI.call?'<button type="button" class="kgo" data-dcig>CALL IT</button>':''}</div>`);
 dciFrom=from||null;
 e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('button');if(!b)return;if(b.dataset.dcin){const L=DCI.L,k=L.indexOf(DCI.id);dciOpen(L[(k+ +b.dataset.dcin+L.length)%L.length],from);const f=document.querySelector(`#dcip [data-dcin="${b.dataset.dcin}"]`);if(f)f.focus({preventScroll:true})}else if(b.dataset.dcig!=null){const c=DCI.call;dciFrom=null;dciClose();c(DCI.id)}})}
/* v2.22-t4: down and distance for the pick screen (dcDD), from this phone's own copy of the game (G, set by olApply / olHand), never from the room doc. v4.80 (#178): the old situation bar (dcBar) and dcSpot had no callers and are gone. */
function dcDn(){if(G.pat)return'TWO-POINT TRY';return ORD[clamp(G.down||1,1,4)-1]+' & '+(G.fd>=100?'GOAL':Math.max(1,Math.round(G.fd-G.los)))}
function dfxApply(){try{if(DC.on&&UI.scr==='dcs'){if(DC.sel!=='auto'&&!DFA().some(x=>x.id===DC.sel))DC.sel='auto';dcPaint()}if(UI.scr==='book')boDraw()}catch(e){quiet('dc:dfxApply',e)}}   /* S.dfx changed: the cards again */
/* v3.57: where their drive starts, in the drive log's words (start = yards from THEIR goal line) */
const dcWhere=st=>{st=Math.round(st);return st>50?'your '+(100-st):st<50?'their '+st:'midfield'};
/* v3.59: the situation is the biggest thing on the pick screen: down and distance in the large pixel font, then one line "at your 30 · down 7 0-7 · Q1 1:29" (online: and PICK IN n).
   AUTO shows what it will call: the pick is decided when the screen opens (offline the rules call dcAutoCall, as before; online the same weighted draw pickSit() that the pick used to make at CALL IT),
   kept in DC.auto and used by CALL IT and by the 30 s timer, so the defense shown is the defense played. */
function dcDD(){return OL.on&&!G.dfo?dcDn():'1ST & 10'}
function dcAutoPick(){try{if(!DC.auto||!DFA().some(x=>x.id===DC.auto))DC.auto=OL.on&&!G.dfo?pickSit().id:dcAutoCall(DC.start)}catch(e){DC.auto=dcAutoCall(DC.start)}return DC.auto}
/* v5.92 (#578): the screen itself is dcn.js */
function dcPaint(){const e=$('dcs');if(e)DCN.paint(e)}
/* D (v5.92, #578): their drive one down at a time: {down, tg (yards to go or 'GOAL'), sp (yards from their goal line), first, sug (a defense id, optional), last:{txt,call}, drv:{p,r,yd}, go(id)}.
   The screen answers once: D.go(a defense id), D.go('auto') or D.go('rest'). Without D: one call for the drive (oppDrive), DEFENSE ONLY's snap or the friend's snap. */
function dcAsk(start,D){
 const own=D?!D.first:S&&S.dcall==='KEEP',last=D&&D.prev?defId(D.prev):G.dcLast&&defId(G.dcLast);
 G.poss='opp';G.mode='dcall';DC.on=true;DC.start=start;DC.D=D||null;DC.n=(DC.n|0)+1;DC.auto=D&&D.sug?defId(D.sug):null;DC.sl=0;DC.sel=own&&last&&DFA().some(d=>d.id===last)?last:'auto';   /* v4.53 (#126 21): the suggestion is where a drive starts, unless DEFAULT CALL is KEEP LAST */
 updCtl();if(DCN.ask()){DC.sel='auto';dcGo();return}   /* online: AUTO for the rest of this drive */
 show('dcs');dcPaint();const e=$('dcs');e.scrollTop=0;   /* on the screen first: the cards fit their words to the size they have */
 try{const b=DCN.first(e);b&&b.focus({preventScroll:true})}catch(x){quiet('dc:dcAsk',x)}}
function dcSelect(id){if(!DC.on||id!=='auto'&&!DFA().some(d=>d.id===id))return;DC.sel=id;dcPaint()}
/* v2.35: AUTO calls by the textbook table, the `rules` policy of the defense brain (def-brain.js, BOTS chat B), ported as it is. It sees only what the player sees on the pick screen:
   where their drive starts, the score, the clock and the quarter, whether the opponent trails or leads late. It never reads the hidden tendency (dcTend) or the style drawn for the coming drive.
   It draws no random number (the style draw in dcGo happens for AUTO exactly as before). */
function dcAutoCall(start,g){
 g=g||G;const q=g.qLen,c=g.clock,los=Math.max(1,Math.min(99,Math.round(start)));
 const halfClock=g.ot?c:(g.half||c<=2*q?c:c-2*q),late=!g.ot&&c<=1.2*q,diff=g.op-g.me,oppTrail=diff<0,oppLead=diff>0,twoMin=halfClock<=.5*q&&!oppLead,yardsToGoal=100-los;
 if(late&&oppTrail&&yardsToGoal>20)return'pv';   /* #913: close to the goal nothing deep is left to guard */
 if(twoMin&&yardsToGoal>20)return'c4';
 if(yardsToGoal<=25)return'six';
 if(yardsToGoal<=40)return'bear';
 if(los<=20)return'c3';
 if(late&&oppLead)return'bear';
 return'c2'}
function dcGo(rest){
 if(!DC.on)return;if(OL.on){DCN.picked(DC.sel==='auto'?dcAutoPick():DC.sel);return olPicked()} /* v1.99: online, the pick goes to the other phone */
 DC.on=false;const sel=defId(DC.sel);show(null);
 if(G.dfo){G.slant=DC.sl|0;DC.sl=0;return dfoCalled(sel==='auto'?dcAutoPick():sel,sel)}   /* v3.76: my slant for this snap */ /* v2.58: DEFENSE ONLY (TEST): the call goes to the brain's offense (dfo.js) */
 if(DC.D){const D=DC.D;DC.D=null;return D.go(rest?'rest':sel)}   /* v5.92 (#578): this down only */
 const style=dcPickStyle(),sch=sel==='auto'?dcAutoPick():sel;   /* v3.59: the AUTO call shown on the screen */ /* v2.35: AUTO is the rules call (below), the same drive path as a player's pick */
 G.dcStyles=(G.dcStyles||[]).concat(style).slice(-3);G.dcLast=sel==='auto'?null:sel; /* dcLast stays null for AUTO, so the pick screen keeps AUTO highlighted; a call of the player's own is remembered as before */
 oppDrive(DC.start,{sch,style})}
const dcLine=c=>'YOU CALLED '+dcName(c.sch)+' · THEY '+(c.style==='RUN'?'RAN':'PASSED')+' IT';
/* v5.93 (#599): MENU on the defense screen (a touch screen has no Escape). On an upright phone the game asks to turn it first; MENU opens when it is turned */
function dcMenu(){pzOpen();if(GPZ.on)return;const g=G,t=setInterval(()=>{if(GPZ.on||!G||G!==g||!DC.on||UI.scr==='dcs'){clearInterval(t);return}if(!TURN.on){clearInterval(t);pzOpen()}},150)}
document.addEventListener('click',e=>{try{if(!DC.on)return;if(e.target.closest&&e.target.closest('#dcs [data-dcmn]')){dcMenu();return}const sb=e.target.closest&&e.target.closest('#dcs [data-dsl]');if(sb){dcSlSet(+sb.dataset.dsl);return}const b=e.target.closest&&e.target.closest('#dcs [data-dc]');if(!b)return;
 DC.sel=b.dataset.dc;dcGo()}catch(x){quiet('dc:on click',x)}});
(function(){const e=document.getElementById('dcs');if(e)for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'&&!document.getElementById('dcip')){x.preventDefault();if(!DCN.esc())pzOpen()}else if(ev==='keydown'&&(x.key==='x'||x.key==='X')&&!x.repeat)DCN.auto()})})(); /* keys typed here never reach the game; v5.92 (#575): Escape opens MENU (it meant AUTO) */

/* ----- v3.76 the SLANT chip (DEFENSE ONLY and the online defense phone: the snaps I defend for real; a simulated drive has no snaps, so no chip). NONE is the default and it resets after each snap.
   The arrows point the way the line moves on the screen: up/down on the field as drawn, left/right when the field is turned upright. ----- */
const dcSlOn=()=>!!(G&&(G.dfo||OL.on));
function dcSlArrow(v){let r=0;try{r=ROT|0}catch(e){quiet('dc:dcSlArrow',e)}return r===1?(v>0?'◀':'▶'):r===-1?(v>0?'▶':'◀'):(v>0?'▼':'▲')}
function dcSlChip(){if(!dcSlOn())return'';const B=(v,t,l)=>`<button type="button" class="btn xs ${(DC.sl|0)===v?'sel':'alt'}" data-dsl="${v}" aria-pressed="${(DC.sl|0)===v}" aria-label="${l}">${t}</button>`;
 return`<div class="dcsl" role="group" aria-label="Slant the line"><span class="sm">SLANT</span>${B(-1,dcSlArrow(-1),'Slant '+(dcSlArrow(-1)==='▲'?'up':dcSlArrow(-1)==='◀'?'left':'right'))}${B(0,'NONE','No slant')}${B(1,dcSlArrow(1),'Slant '+(dcSlArrow(1)==='▼'?'down':dcSlArrow(1)==='◀'?'left':'right'))}</div>`}
function dcSlSet(v){if(!DC.on||!dcSlOn())return;DC.sl=v<0?-1:v>0?1:0;const e=$('dcs');if(!e)return;e.querySelectorAll('[data-dsl]').forEach(b=>{const on=+b.dataset.dsl===DC.sl;b.classList.toggle('sel',on);b.classList.toggle('alt',!on);b.setAttribute('aria-pressed',on?'true':'false')})}

/* ===== gs.js ===== */
/* ----- mid-game resume (v1.77). A device-only snapshot of the game is written each time a play is about to be called (pre-snap) and
   removed when the game ends, the league is deleted, a different game starts or the player abandons it. Not part of backup codes. ----- */
const GSK='pixelPigskin.g.',GS_PLAIN=['opp','oc','label','exh','home','qLen','clock','me','op','los','down','fd','ot','t','poss','st','qs','pl','ost','half','first','pat','hold','rev','bullet','bp','dcStyles','dcLast','dseed','dsim','dsty','dsv','gsd','to','drv','psty','sn','mem','r2','nrun','wind','fakes','rs','eng','dd','ms','sht','tgl'];   /* v3.93: rs = the game's random stream (eng.js grn), so a resumed game goes on with the same rolls */   /* v3.20: nrun = my run snaps this game (the play-action freeze scales with it) */   /* v4.12: dsty = the opponent's defensive style this game (ds.js) */
const gsRound=()=>S.lg?((S.lg.po&&S.lg.po.round)||0):(S.round||0);
const gsGames=()=>(+S.w||0)+(+S.l||0)+(+S.t||0);
const gsNum=v=>typeof v==='number'&&isFinite(v);
function gsClear(id){try{id=id||(S&&S.id);if(id)lsDel(GSK+id)}catch(e){/*fine: storage*/}}
/* v2.46: gsWrite(pend) also writes between plays. pend = what happens next when the game is resumed: {k:'opp',x} the opponent gets the ball at x, {k:'me',x} you get it at x, {k:'pat'} the extra point choice. Written once at the coin toss, right after a score, after a kick result and after the opponent's drive is decided, so quitting never undoes a finished play. A snapshot with no pend is the pre-snap one, as before. */
function gsWrite(pend){try{
 if(!G||!S||!S.id||(G.mode!=='presnap'&&!pend)||OL.on||G.online)return;
 const g={};for(const k of GS_PLAIN)if(G[k]!==undefined)g[k]=G[k];
 if(pend&&typeof pend==='object')g.pend={k:pend.k,x:pend.x};
 const o={gv:1,sv:SAVE_VERSION,app:APP_VERSION,id:S.id,season:S.season,week:S.week,phase:S.phase,round:gsRound(),games:gsGames(),exh:!!G.exh,g};
 if(G.exh)o.ex={o:G.opp,home:G.home};
 const k=GSK+S.id,txt=JSON.stringify(o);
 if(!lsSet(k,txt)||lsGet(k)!==txt)lsDel(k)
}catch(e){quiet('gs:gsWrite',e)}}
function gsShape(o){const g=o&&o.g;
 return!!g&&typeof g==='object'&&o.gv===1&&['me','op','clock','los','down','fd','qLen'].every(k=>gsNum(g[k]))&&g.down>=1&&g.down<=4&&(g.first==='me'||g.first==='opp')
  &&['st','qs','pl','ost','opp','oc'].every(k=>g[k]&&typeof g[k]==='object')&&typeof g.opp.name==='string'&&Array.isArray(g.qs.me)&&Array.isArray(g.qs.op)}
function gsPeek(id){try{id=id||(S&&S.id);if(!id)return null;const t=lsGet(GSK+id);if(!t)return null;const o=JSON.parse(t);
 return o&&o.sv>=1&&o.sv<=SAVE_VERSION&&o.id===id&&gsShape(o)?o:false}catch(e){return false}} /* null = none, false = unusable */
function gsMatch(o){try{
 if(!o||o.season!==S.season)return false;if(o.exh)return true;
 const n=nextOpp(),p=o.g.opp;
 return o.week===S.week&&o.phase===S.phase&&o.round===gsRound()&&o.games===gsGames()&&n&&n.name===p.name&&(n.id==null||p.id==null||n.id===p.id)
}catch(e){return false}}
function gsRead(){const o=gsPeek();if(o===null)return null;if(o===false||!gsMatch(o)){gsClear();return null}return o}
const gsQn=g=>clamp(Math.ceil((g.qLen*4-g.clock)/g.qLen+.0001),1,4),gsQ=g=>g.ot?'OT':'Q'+gsQn(g);   /* the quarter it stopped in (HOME's Resume, Q3) */
function gsLine(o){const pd=o.g.pend;const g=o.g,qn=gsQn(g),c=g.ot?Math.ceil(g.clock):Math.ceil(Math.max(0,g.clock-(4-qn)*g.qLen)),q=gsQ(g); /* v2.46: the QUARTER clock, like the banner */
 return(o.exh?'SCRIMMAGE IN PROGRESS: ':'GAME IN PROGRESS: ')+(g.home===false?'AT ':'VS ')+g.opp.name+' · '+q+' '+Math.floor(c/60)+':'+String(c%60).padStart(2,'0')+' · '+g.me+'-'+g.op+' · '+(pd?pd.k==='opp'?'THEIR BALL':pd.k==='me'?'YOUR BALL':pd.k==='ko'?'KICKOFF':'EXTRA POINT':!g.sn?'KICKOFF':ORD[Math.min(g.down,4)-1]+' & '+(g.fd>=100?'GOAL':Math.max(1,Math.round(g.fd-g.los))))}
function gsLine2(){try{const o=gsRead();if(!o)return'';return`<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(gsLine(o))}`)}</div>`}catch(e){return''}}   /* v2.46: the hub shows the saved game's line; its RESUME GAME button is in the bottom bar */
function gsRow(){try{const o=gsRead();if(!o)return'';
 return`<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(gsLine(o))}`)}</div><div class="row"><button class="btn" data-gs="resume">RESUME GAME</button></div>`}catch(e){return''}}
function gsResume(){
 try{
  const o=gsRead();if(!o){if(S.lg)renderHub();else renderHub();return}
  const g=JSON.parse(JSON.stringify(o.g));
  EXH=null;BN_PRE=0;fx=[];
  G=Object.assign({play:null,bn:null,kick:null,ka:null,rev:null,bullet:false},g,{mode:'banner'});
  if(!G.to||!gsNum(G.to.me)||!gsNum(G.to.op))G.to={me:3,op:3};else G.to={me:clamp(Math.round(G.to.me),0,3),op:clamp(Math.round(G.to.op),0,3)};G.ro=0; /* v2.40: an old snapshot (no timeout count) resumes with 3 each */
  if(!G.wind||!gsNum(G.wind.c)||!gsNum(G.wind.a))G.wind=OL.on?{c:0,a:0}:windNew(); /* v3.27: an old snapshot gets its game wind at resume */
  if(G.drv!==0&&G.drv!==1)G.drv=(G.dseed!==undefined||G.dsim)?1:0; /* v2.41: a snapshot from before 2.41 resumes in the mode it was started in: a game seed means NEW drives, none means CLASSIC */
  if(G.psty!==undefined){const n=styNorm(G.psty);if(n)G.psty=n;else delete G.psty}
  if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());G.opp.uni=G.opp.uni||defaultUni(G.oc,true);unisSet();
  FLIP=driveL();show(null);formation();cam.x=camTarget();
  const pd=G.pend;delete G.pend; /* v2.46 */
  if(pd&&pd.k==='opp'&&gsNum(pd.x))oppPossession(pd.x);else if(pd&&pd.k==='me'&&gsNum(pd.x))startMyDrive(pd.x);else if(pd&&pd.k==='pat')showPatChoice();else if(pd&&pd.k==='ko')showKickoffChoice();else setPresnap() /* no banners, no coin toss */
 }catch(e){gsClear();try{renderHub()}catch(x){quiet('gs:gsResume',x)}}}
/* the question before anything that would start or replace a game */
function gsAsk(next){
 let o=null;try{o=gsRead()}catch(e){quiet('gs:gsAsk',e)}
 if(!o)return next();
 QBOX.ask({t:'You have a saved game',p:gsLine(o).replace(/^GAME IN PROGRESS: /,'').replace(/ · /g,', ')+'. A new game deletes it.',b:[['KEEP IT'],['DELETE IT, GO ON',()=>{gsClear();next()},'red']]})}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-gs]');if(!b)return;const a=b.dataset.gs;
 if(a==='resume')n3Resume();   /* v5.80 (#439): the pack first */
 }catch(x){quiet('gs:on click',x)}});
/* v1.81: does this league have a usable saved game? Reads the slot without making it the current league and removes a stale snapshot, like gsRead does. */
function gsHas(id){try{
 if(!lsGet(GSK+id))return false;
 const prev=S;let ok=false;
 try{const s=loadSlot(id);if(!s)return false;S=s;if(S.lg)lgSync();
  const o=gsPeek(id);if(o===null)return false;
  if(o===false||!gsMatch(o)){gsClear(id);return false}
  ok=true}finally{S=prev}
 return ok}catch(e){return false}}
function snapInfo(id){try{id=id||(S&&S.id);const t=id?lsGet(GSK+id):null,o=t?gsPeek(id):null;
 if(!t)return{exists:false,key:GSK+id};
 if(!o)return{exists:true,usable:false,key:GSK+id,bytes:t.length};
 return{exists:true,usable:true,key:GSK+id,bytes:t.length,matches:gsMatch(o),line:gsLine(o),exh:o.exh,sv:o.sv,app:o.app,season:o.season,week:o.week,phase:o.phase,round:o.round,games:o.games,g:o.g}}catch(e){return{exists:false,error:String(e)}}}

/* ===== op.js ===== */
/* ---------- v2.41 OPPONENTS: pick the opponent's personality, the scouting line ----------
   A personality is a team record `sty` (lg.js STY_CLS: the eight classes). A league sets it for its own teams (a hash of the team id). Where no league sets it (an exhibition, the classic season) the player may pick one for ONE game:
   the pick rides on the game as G.psty (a normalized record, never a team's own record, not stored for AUTO), is in the mid-game snapshot (gs.js) and is passed on by REMATCH. Nothing is written onto a league team.
   The pick button shows on the exhibition setups (the hub's EXHIBITION and the home EXHIBITION tab) and on the NEXT GAME card of the classic season only; never in a league, linked or online game, never during a game.
   SCOUTING LINE (SETTINGS > COACH'S NOTES, default ON): at most two phrases, read from the opponent's record, shown on the NEXT GAME card and the exhibition setups; plain read-only text. */
const PERS_N=[
 ['GROUND AND POUND','Runs on about 65% of plays, short passes, rarely gambles, bleeds the clock, plays safe coverage.'],
 ['AIR RAID','Throws on about 72% of plays, deep and fast, hurries when behind.'],
 ['WEST COAST','A short passing game with a high completion rate and a balanced clock.'],
 ['GAMBLER','The boldest on 4th down, tries for two on most touchdowns, blitzes some.'],
 ['BLITZ HAPPY','An ordinary offense with a defense that sends extra rushers on most snaps.'],
 ['PASS HEAVY','Passes more than most teams.'],
 ['BALANCED','Runs and passes about evenly.'],
 ['RUN HEAVY','Runs more than most teams.']];
const PERS={ex:null,cl:null}; /* ex = class index picked on an exhibition setup; cl = {key,i} picked on the classic NEXT GAME card; both forgotten when the game starts */
const persKey=()=>S?(S.id||'')+'|'+S.season+'|'+S.week:'';
const persRec=i=>i==null||!STY_CLS[i]?null:styNorm(STY_CLS[i]);
/* the pick that belongs to this setup: 'ex' (an exhibition setup) or 'cl' (the classic NEXT GAME card) */
const persCur=k=>k==='ex'?PERS.ex:(PERS.cl&&PERS.cl.key===persKey()?PERS.cl.i:null);
const persName=i=>i==null?'AUTO':PERS_N[i][0];
/* can this screen offer the pick? exhibitions always; the NEXT GAME card only in the classic season (no league, not linked) */
const persHubOK=()=>!!S&&!S.lg&&!S.std&&!S.lnk;
/* the game takes its pick: from an exhibition setup (ex.psty, set by the setup or by REMATCH) or from the classic card */
function persTake(ex){let rec=null;
 if(ex){if(ex.psty)rec=styNorm(ex.psty)}
 else if(S&&!S.lg&&!S.std&&!S.lnk){const i=persCur('cl');if(i!=null)rec=persRec(i)}
 PERS.ex=null;PERS.cl=null;return rec||null}
const persEx=()=>{const r=persRec(PERS.ex);PERS.ex=null;return r}; /* for the exhibition setups' EXH object */
/* the button, one row */
const persBtn=(k,at)=>`<button class="btn alt" style="min-height:52px" ${at||'data-pers="'+k+'"'} title="Pick the opponent's style">${sc(`OPPONENT STYLE: ${persName(persCur(k))}`)}</button>`;
/* ----- the scouting line ----- */
const SCOUT_ON=()=>v24On('cn');   /* v6.26 (#660): COACH'S NOTES */
/* thresholds (the record's own fields; default = nothing). Order = which two win when more are true. */
const SCOUT_T=[
 ['Passes a lot',r=>r.pass>=.05||(typeof r.tend==='number'&&r.tend>=.7)],
 ['Runs a lot',r=>r.pass<=-.05||(typeof r.tend==='number'&&r.tend<=.3)],
 ['Goes for two',r=>r.two>=.3],
 ['Blitzes a lot',r=>r.blitz>=.3],
 ['Goes for it on 4th',r=>r.aggr>=.55],
 ['Throws deep',r=>r.depth>=.15],
 ['Throws short',r=>r.depth<=-.15],
 ['Fast offense',r=>r.tempo<=.92],
 ['Slow offense',r=>r.tempo>=1.08],
 ['Plays it safe on 4th',r=>r.aggr<=.42],
 ['Plays soft coverage',r=>r.blitz<=-.15]];
/* a record that is not the default but says nothing special (BALANCED) still gets a line */
function scoutPhrases(rec){const r=rec?styNorm(rec):null;if(!r)return[];
 const o=[];for(const[t,f]of SCOUT_T){if(f(r)){o.push(t);if(o.length===2)break}}
 return o.length?o:['Balanced offense']}
const scoutTxt=rec=>{try{const a=SCOUT_ON()?scoutPhrases(rec):[];return a.map((p,i)=>i?p[0].toLowerCase()+p.slice(1):p).join(', ')}catch(e){return''}};   /* v4.33: sentence case (one voice) */
const scoutHtml=rec=>{const t=scoutTxt(rec);return t?`<div class="sm scout">${sc(`${t}`)}</div>`:''};
/* a tap on the button goes to the next style, after the last one back to AUTO (v6.15: the list went) */
function persStep(k){const i=persCur(k),n=i==null?0:i+1<PERS_N.length?i+1:null;if(k==='ex')PERS.ex=n;else PERS.cl=n==null?null:{key:persKey(),i:n}}

/* ===== iq.js ===== */
/* ----- PIQ: HOW PIXEL'S MEN IN COVERAGE THINK (PIXEL IQ LOOP, Dec 31; the owner: 'recievers wid open is a problem. a fresh start is fine'). Logic only, no page, no dice.
   Every man asks four things, in this order, ten times a second, and they answer TOGETHER, so nobody is left over and no two take the same one:
   1. WHO IS MINE? In man coverage the call says so. In a zone they share out the receivers: who runs deep belongs to the deep men first, the others to the men underneath, each to the one whose place it is.
   2. WHO HELPS ME? A deep man behind me: I trail him from inside. One in the middle: I stay outside. Nobody: I stay over the top.
   3. IS HE A THREAT? My man blocks, or nobody comes to my place: then I help on the receiver who is most open, or step into the throw's way. The last man stays behind everybody.
   4. IS THE BALL THROWN? Then to the ball, or the angle on the man who catches it (p2.js airAim). A zone man sees it at once, a man with his back to the QB later.
   What makes him beatable: he sees a cut PIQ.see s late and turns like a man (PIQ.turn), a man in a zone doesn't leave his place (the leash), and a team-mate is a step late when he hands a man on.
   PIQ.on=0: the brain before (p2.js man cover, df.js zoneStep, rob.js). The field's width: FE (p1.js fieldW), the one number. ----- */
/* THE FIELD'S WIDTH (the owner, Dec 31: try 40 with routes made for it, 40 with smaller zones, about 45, and 53). FE (p1.js) = yards more on each side; the middle stays y 20.
   wideY: a place drawn for 40 yards on this field: the men by the ball stay, the outer ones move out with the sideline. fitPlay: a drawn play for this field; PIQ.split: on 40, the outer men line up farther in, so they have room to the sideline. */
const PIQ=(()=>{
const wideY=y=>{if(!FE)return y;const d=Math.abs(y-20);return d<=8?y:20+(y<20?-1:1)*(8+(d-8)*(12+FE)/12)};
const fitPlay=pl=>{if(!pl||pl.run||!FE&&!PIQ.split)return pl;const P=pl.p.map(s=>({...s,y:wideY(s.y)}));
 /* split (the owner, Dec 31, 2:36 PM: 'the receivers don't move'; Main's rule): on EVERY pass play the men outside come in, the widest about 3.5 yd, the slot about 1; men who stand together (a stack, a bunch) come in together */
 if(PIQ.split)for(const o of[-1,1]){const L=P.filter(s=>(s.y-20)*o>6).sort((a,b)=>(a.y-b.y)*o),C=[];for(const s of L){const c=C[C.length-1];c&&(s.y-c[c.length-1].y)*o<3?c.push(s):C.push([s])}
  for(const c of C){const d=(c[c.length-1].y-20)*o,m=Math.min((d-6)*.38,(c[0].y-20)*o-5);if(m>0)c.forEach(s=>s.y-=o*m)}}
 return{...pl,p:P}};
 const o={on:1,back:2,backV:4,front:.6,seeL:.4,move:1,learn:1,rec:1,face:1,cross:1,bite:1,vars:1,goal:1,rush:1,warn:1,fold:1,hf:7,sit:1,dn:3,side:1,sT:1.4,sM:2.6,gx:0,gi:.8,gl:.35,gt:36,eyesG:[.06,.12,.12,.06],split:0,small:0,see:.17,eyes:[.06,.25,.3,.12],turn:24,cush:3,close:2,deep:13,every:.1,lean:.9,leash:1.5,sink:7};
 const H=Math.hypot,sg=v=>v<0?-1:1;
 const seen=(r,p)=>{const h=r.iqh;return h&&h.p===p&&h.a[0]||[0,r.x,r.y,r.vx||0,r.vy||0]};
 /* where he will be in s seconds, as a man who sees him o.see late thinks */
 const at=(r,p,s)=>{const q=seen(r,p),k=s+(p.t-q[0]);return{x:q[1]+q[3]*k,y:clamp(q[2]+q[4]*k,.5-FE,39.5+FE),vx:q[3],vy:q[4]}};
 const st=(d,p)=>d.iq&&d.iq.p===p?d.iq:(d.iq={p,job:'',r:null});
 /* the cheapest way to give each receiver in L one man of M: cost(d,r) against leaving r alone at price(r) */
 function share(L,M,cost,price){let best=null,bc=1e9;const a=[],u=new Set(),C=L.map(r=>M.map(d=>cost(d,r))),P=L.map(price);
  const go=(i,c)=>{if(c>=bc)return;if(i===L.length){bc=c;best=a.slice();return}for(let j=0;j<M.length;j++)if(!u.has(j)){u.add(j);a[i]=j;go(i+1,c+C[i][j]);u.delete(j)}a[i]=-1;go(i+1,c+P[i])};go(0,0);return best||[]}
 /* at the snap: each zone belongs to the man who stands nearest to it, from one sideline to the other (some calls sent a man across the whole field to his place) */
 function deal(p){p.iqOk=1;for(const dp of[0,1]){const L=G.zone.filter(e=>(e[1].dep+(e[1].ch||0)>=15?1:0)===dp),Y=L.map(e=>e[1]).sort((a,b)=>a.y-b.y);L.slice().sort((a,b)=>a[0].y-b[0].y||a[0].x-b[0].x).forEach((e,i)=>e[1]=Y[i])}}
 /* THE KIND OF CALL, from what it is made of, so every scheme falls into one: ZERO = nobody deep, all man: they are on his hip, nobody stands over the top; TRAIL = man under two deep: from inside, so he is soft to the outside; HOT = the zone blitz: the men underneath sit on the quick throw, the open place is behind them; FOUR = four deep: the men underneath sink and leave the short one; else 0 */
 const kind=()=>{if(!o.face)return 0;const dp=G.zone.filter(e=>e[1].dep+(e[1].ch||0)>=15).length,mn=G.cover.length;return !dp&&mn>=3?'zero':dp===2&&mn>=4?'trail':dp>=4?'four':0};
 function think(p){if(!p.iqOk){p.iqH=G.iqH;if(G.def&&G.def.iqv)p.iqOk=1;{const V=G.def&&G.def.iqv;p.iqK=V&&V.k==='ROBBER'?0:V&&V.id==='fz'?'hot':kind()}p.iqB=hs('bite');if(!p.iqOk)deal(p)}const l=G.los,mid=20+BD(),R=G.recs.filter(r=>r.route!=='block'),man=[],zn=[];
  for(const[d,r]of G.cover){const s=st(d,p);if(r.route==='block'){s.job='wait';s.r=r}else{s.job='man';s.r=r;man.push(d)}}
  const own=new Set(man.map(d=>d.iq.r)),U=R.filter(r=>!own.has(r)),Z=G.zone.map(([d,z])=>{const s=st(d,p);s.z=z;if(o.small&&!z.sm){z.sm=1;z.w*=.65}s.dp=z.dep+(z.ch||0)>=15;return d}).filter(d=>!(p.ctn&&p.ctn.d===d));
  let hp0=null;{const h=p.iqH;if(h&&h.k==='man'){const i=Z.indexOf(h.d),r=G.recs[h.i];if(i>=0&&r&&r.route!=='block'&&r.x-l<26){Z.splice(i,1);const s=h.d.iq;s.job=s.dp||h.over?'over':'lane';s.r=r;s.two=null;hp0=r}}}
  /* the RAT and the ROBBER wait in the middle for whoever comes through it, right in front of him; the others share out the rest */
  {const V=G.def&&G.def.iqv,fz=V&&V.id==='fz',i=V&&(fz&&V.d||(V.k==='RAT'||V.k==='ROBBER'||V.id==='b1')&&p.t>.5)?Z.indexOf(V.d):-1;if(i>=0){let b=null,bs=0;for(const r of U.length>1||V.k==='ROBBER'||V.id==='b1'?R:[]){const q=at(r,p,.5),x=q.x-l;if(fz?x<-2||x>9||V.s*(q.y-mid)<2:x<3||x>17||Math.abs(q.y-mid)>9)continue;if(fz&&H(q.x-V.d.x,q.y-V.d.y)>5.5)continue;const c=10-(fz?0:Math.abs(q.y-mid)*.6)-H(q.x-V.d.x,q.y-V.d.y)*.5+(Math.abs(q.vy)>4?3:0)+(V.r===r?2:0);if(c>bs){bs=c;b=r}}if(fz){Z.splice(i,1);const s=V.d.iq;s.two=null;s.rat=b?1:0;s.r=b;s.job=b?'lane':'spot';if(b)hp0=hp0||b}else if(b&&b!==hp0){Z.splice(i,1);V.r=b;const s=V.d.iq;s.job='lane';s.r=b;s.two=null;s.rat=1;hp0=hp0||b}}}
  const was=new Map(Z.map(d=>[d,d.iq.r]));for(const d of Z){d.iq.rat=0;d.iq.job='';d.iq.r=null;d.iq.two=null}
  const F=new Map(U.map(r=>[r,at(r,p,.5)])),dt=r=>{const q=F.get(r);return q.x+Math.max(0,q.vx)*.4-l>o.deep+2||q.x-l>o.deep-3&&q.vx>4},gl=gz();
  const D=Z.filter(d=>d.iq.dp),N=Z.filter(d=>!d.iq.dp);
  /* 1a. who runs deep belongs to the deep men. More of them than deep men: the one nearest has two, he stays between them and over both. That is where a call is soft: not a man forgotten, but one man for two */
  let T=U.filter(dt);const give=(L,M,cost,price,job)=>{const a=share(L,M,cost,price),left=[];L.forEach((r,i)=>{const j=a[i];if(j==null||j<0){left.push(r);return}const s=M[j].iq;s.job=job;s.r=r});return left};
  const cd=(d,r)=>{const q=F.get(r);return Math.abs(q.y-d.y)+.5*Math.abs(q.y-d.iq.z.y)+Math.max(0,q.x-d.x-1)*1.5-(was.get(d)===r?4:0)};
  T=give(T,D,cd,()=>40,'deep');
  T=T.filter(r=>{let b=null,bc=20;for(const d of D)if(!d.iq.two&&d.iq.job==='deep'){const c=cd(d,r);if(c<bc){bc=c;b=d}}if(b){b.iq.two=r;return false}return true});
  if(!D.length){T=give(T,N,cd,()=>14,'carry')}
  /* 1b. the others: the men underneath, each near his place and no deeper than it goes; a deep man who has nobody comes up for one who is near him */
  let fr=D.filter(d=>!d.iq.r).length,lt=0;if(gl||p.t>1.2&&U.every(r=>dt(r)||F.get(r).vx<3)){fr=2;lt=4}if(p.iqK==='hot'&&p.t>.8&&fr){/* the zone blitz has few men underneath: a deep man who has nobody comes up early */fr=2;lt=5}   /* late, and nobody is left who runs deep alone: then he is free to come up too */   /* the last free deep man doesn't come up for a short one */
  const cu=(d,r)=>{const q=F.get(r),h=was.get(d)===r?2.5:0,w=H(q.x-d.x,q.y-d.y);const dp=l+d.iq.z.dep;return o.small&&Math.abs(q.y-d.iq.z.y)>d.iq.z.w+(d.iq.dp?1:0)||!d.iq.dp&&q.x>dp+(o.small?4:p.iqK==='hot'?6:o.sink)||d.iq.dp&&fr<2&&q.x<l+9?99:d.iq.dp?6-lt+.8*w+Math.max(0,d.x-q.x-7)*1.5-h:.7*Math.abs(q.y-d.iq.z.y)+.6*w-h+(p.iqK==='hot'&&q.x<l+3.5?o.hf:0)};
  T=give(U.filter(r=>!dt(r)).concat(T),Z.filter(d=>!d.iq.r),cu,r=>F.get(r).x<l+(p.iqK==='hot'?3.5:.5)?9:19,'under');for(const d of D)if(d.iq.job==='under')d.iq.job='come';
  /* 3. who has nobody helps: a man underneath steps into the way of a throw to the most open one, a deep man stays the last one, over the most dangerous */
  const hp=new Set(hp0?[hp0]:[]),gap=r=>{let b=99;for(const d of G.defs)if(!G.rush.includes(d))b=Math.min(b,H(d.x-r.x,d.y-r.y));return b};
  for(const d of N)if(!d.iq.r){let b=null,bs=-1e9;for(const r of R){const q=at(r,p,.5);if(q.x<l+3||hp.has(r))continue;const w=H(q.x-d.x,q.y-d.y);if(w>(o.small?8:14))continue;const s=gap(r)*1.2+Math.min(12,q.x-l)*.3-w*.5+(was.get(d)===r?1.5:0);if(s>bs){bs=s;b=r}}if(b){hp.add(b);d.iq.job='lane';d.iq.r=b}else d.iq.job='spot'}
  for(const d of D)if(!d.iq.r){let b=null,bs=-1e9;for(const r of R){const q=at(r,p,.5);const s=(q.x-l)-.6*Math.abs(q.y-d.iq.z.y)+.8*Math.min(8,gap(r))+(was.get(d)===r?1.5:0);if(s>bs){bs=s;b=r}}d.iq.job='last';d.iq.r=b}
  p.iqD=D.length;p.iqMid=mid;answer(p)}
 /* NEAR THE GOAL (the owner, Dec 31, 3:25 PM: 'shouldn't there at least be something for red zone/goal line ... or variations of the existing?'). 11 yd or less: the end line helps, nobody has to guard what is behind it, so every call plays closer by itself:
    a man in MAN coverage stands inside, between his receiver and the QB: the slant is hard, the back corner is open; the deep men come up and take a receiver; underneath the call still says where they stand (#753, df.js zGoal). PIQ.goal 0 = as in the middle of the field */
 const gz=()=>o.goal&&100-G.los<=11;
 const run=(d,x,y,sp,dt,a)=>{steer(d,Math.min(DF_IN,x),clamp(y,.5-FE,39.5+FE),sp,a||o.turn,dt);mv(d,dt)};
 /* over the top of him: he holds his ground until the receiver is a cushion away, then runs with him and lets him come closer */
 function over(d,s,r,p,sp,dt,li){const q=at(r,p,0),l=G.los,hk=p.iqH&&p.iqH.k,fr=s.job==='man'?o.front*Math.max(0,dReact()-1):0;
  if(gz()){const m=s.job==='man',sd=sg(q.y-p.iqMid);run(d,q.x+q.vx*o.gl+(m?o.gx:.4),q.y+q.vy*o.gl-(m?sd*o.gi:0),sp,dt,o.gt);return}
  /* he waits for the short one: under him, on his hip, and nobody is over the top of this man until he has run past */
  if((hk==='short'&&q.x-l<18||p.iqK==='zero'&&q.x-l<9&&!fr)&&(s.job==='man'||d.cl==='T')){run(d,q.x+(q.vx>3?(p.iqK==='zero'?.2:-.9)+q.vx/6:-.2),q.y+(Math.abs(q.vy)>3?0:li*.4)+q.vy/6,sp,dt);return}
  if(hk==='deep'&&q.vx>3){run(d,Math.max(d.x,q.x+3+q.vx/6),q.y+q.vy/6,sp,dt);return}
  if(q.vx>3){if(s.c==null||s.cr!==r){s.c=hk==='short'?1:o.cush;s.cr=r}const g=d.x-q.x;if(g>1){if(g<=s.c+q.vx/6+.3)s.c=Math.max(1.1+fr,s.c-o.close*dt);run(d,Math.max(q.x+1.1,Math.max(d.x,q.x+s.c+q.vx/6)),q.y+li+q.vy/6,sp,dt);return}
   run(d,q.x+1+fr+q.vx/6,q.y+li+q.vy/6,sp,dt);return}
  run(d,q.x+q.vx/6+(q.vx<-1?-.3:.7+fr*.5),q.y+(Math.abs(q.vy)>3?0:li*.5)+q.vy/5,sp,dt)}
 function move(d,p,dt){const s=d.iq,l=G.los,sp=d.spd,r=s.r;if(!s)return;
  if(p.t<d.delay){if(o.back&&!gz()&&(s.job==='man'||o.back>1&&s.dp)){d.vx=o.backV;d.vy=0}else{d.vx*=.8;d.vy*=.8}mv(d,dt);return}   /* he backs up at the snap, or a GO runs by him */
  const mid=p.iqMid,z=s.z;
  /* A DOUBLE MOVE: the man who plays him may fall for the first move and drive on it for a moment (d.iqb), you see him jump. Half the time; nearly always when they sit on the short one, hardly ever when they expect the deep one */
  if(o.bite&&(s.job==='man'||s.job==='deep')&&DM_T.has(r.route)){let b=d.iqb&&d.iqb.p===p?d.iqb:null;if(!b&&r.pi>=2&&r.path.length>1){b=d.iqb={p,u:0};const hk=p.iqH&&p.iqH.k;if(H(d.x-r.x,d.y-r.y)<7&&p.iqB<(hk==='short'?.9:hk==='deep'?.15:.5)){const e=r.path[0],a=r.path[1],ux=a.x-e.x,uy=a.y-e.y,n=H(ux,uy)||1;b.u=p.t+.3;b.x=a.x+ux/n;b.y=a.y+uy/n}}
   if(b&&p.t<b.u){run(d,b.x,b.y,sp,dt,40);return}}
  if(s.job==='man'){const side=sg(r.y-mid);
   /* 2. who helps me: two deep = I trail him from inside; one = he is in the middle, I stay outside; none = I stay over him, inside */
   if(p.iqD>=2&&d.x<r.x+4&&r.x>l+2){const q=at(r,p,0);run(d,q.x+(q.vx>3?-.5+q.vx/6:.4),q.y-side*(p.iqK==='trail'?1.5:.7)+q.vy/6,sp,dt);return}
   over(d,s,r,p,sp,dt,(p.iqD===1?1:-1)*side*o.lean);return}
  if(s.job==='wait'){run(d,Math.max(l+2,d.x0),d.y,sp,dt);return}
  if(s.job==='deep'&&s.two){const a=at(r,p,0),b=at(s.two,p,0),x=Math.max(a.x+a.vx/6,b.x+b.vx/6)+2.2;run(d,a.vx>3||b.vx>3?Math.max(d.x-.5,x):x,(a.y+b.y)/2,sp,dt);return}
  if(s.job==='deep'||s.job==='come'){over(d,s,r,p,sp,dt,0);return}
  /* the second man on your favorite waits where the ball would come down if you threw it to him now, not beside him: only a man who stands there gets to it */
  if(o.sit&&(s.job==='over'||s.job==='lane')&&p.iqH&&p.iqH.k==='man'&&p.iqH.d===d&&r){if(!(p.t<s.lt)){s.lt=p.t+o.every;try{s.lp=leadPoint(r)}catch(e){s.lp=null}}const L=s.lp;if(L){run(d,clamp(L.x,l+1.5,109),L.y,sp*o.sit,dt,30);return}}
  if(s.job==='over'){const q=at(r,p,0);run(d,q.vx>3?Math.max(d.x-.3,q.x+2+q.vx/6):Math.max(l+9,q.x+2),q.y+q.vy/6,sp,dt);return}
  if(s.job==='carry'){const q=at(r,p,0);run(d,q.x-.6+q.vx/6,q.y+q.vy/6,sp,dt);return}
  if(s.job==='last'){let m=l+10;for(const e of G.recs)if(e.route!=='block'&&Math.abs(e.y-z.y)<z.w+7)m=Math.max(m,at(e,p,.2).x+(e.vx>3?5:4)-(p.iqH&&p.iqH.k==='short'?3:0));const q=r?at(r,p,0):null;run(d,Math.min(m,dfDeep(2),l+Math.max(z.dep+4,q?q.x-l+4:0)),q?z.y*.5+q.y*.5:z.y,sp*(m<d.x?.6:1),dt);return}
  const h0=zHold(),hk=p.iqH&&p.iqH.k||(p.iqK==='hot'?'short':0),zd=hk==='short'?Math.max(3,z.dep-2):hk==='deep'?z.dep+3:p.iqK==='four'?z.dep+2.5:z.dep,dep=h0<0?Math.min(zd,-h0):h0?Math.max(zd,h0):zd;
  if(s.job==='under'){const q=at(r,p,0),w=z.w+(o.small?0:o.leash)+(hk==='short'?3:0),y=clamp(q.y+q.vy/6,z.y-w,z.y+w);
   /* he stays between his man and the marker: in front of nobody who is short, right on one who is at his depth */
   const g=hk==='short'?.3:p.iqK==='four'&&q.x-l<7?4.5:q.x-l<4?(Math.abs(q.vy)>3?3:2):q.vx>3?.6:.9;run(d,Math.min(l+dep+4,Math.max(l+2.5,q.x+g+q.vx/6)),y,sp,dt);return}
  if(s.job==='lane'){const cr=o.cross&&Math.abs(seen(r,p)[4])>4&&r.x>l+7,q=at(r,p,cr?.4:.1),b=G.qb,   /* a man who runs across: he goes to meet him, not after him */ux=q.x-b.x,uy=q.y-b.y,n=H(ux,uy)||1,pin=p.iqH&&p.iqH.d===d||s.rat&&G.def.iqv,k=pin||cr?1.1:clamp(3+Math.max(0,q.x-l-dep-4),2,99),w=pin?40:z.w+o.leash+3;run(d,clamp(q.x-ux/n*k,l+(pin?1.5:Math.min(dep,5)),l+dep+(pin?14:cr?9:6)),clamp(q.y-uy/n*k,z.y-w,z.y+w),sp,dt);return}
  run(d,Math.min(l+dep,dfDeep(2)),z.y,sp*(G.def.iqv&&G.def.iqv.id==='fz'&&G.def.iqv.d===d?1.1:.8),dt)}
 /* 4. when he sees the throw: at once when it goes to the man he plays; a man in man coverage has his back to the QB; one who is busy with somebody else later, and later still with his back turned */
 const eyes=(d,p,mn)=>{const s=d.iq,r=p.it;if(d.iqE&&d.iqE.p===p)return d.iqE.v;const E=gz()?o.eyesG:o.eyes;const v=mn?E[1]:(s&&s.r===r||s&&s.two===r?E[0]:s&&(s.job==='deep'||s.job==='under'||s.job==='come')?E[2]:E[3])+(d.vx>4?E[3]:0);d.iqE={p,v};return v};
 /* one step for every man in coverage; true = the new brain has moved them */
 o.go=(p,q,dt)=>{if(!o.on||p.dr||G.fake||G.dfo)return false;
  for(const r of G.recs){const h=r.iqh&&r.iqh.p===p?r.iqh:(r.iqh={p,a:[]});h.a.push([p.t,r.x,r.y,r.vx||0,r.vy||0]);const T=p.t-o.see*(1+(dReact()-1)*o.seeL);while(h.a.length>1&&h.a[1][0]<=T)h.a.shift()}
  if(p.phase==='back'||!p.iqN){if(!(p.t<p.iqN)){p.iqN=p.t+o.every;think(p)}}
  const ctn=p.phase==='back'&&containMan(p,q);
  for(const L of[G.cover,G.zone])for(const e of L){const d=e[0],mn=L===G.cover;
   if(p.fz&&p.fz.has(d)&&p.t<p.fzT*(mn?PA_MAN:1)){paStep(d,dt);continue}
   if(d===ctn){const s=sg(q.y-p.iqMid);run(d,Math.max(G.los+1,q.x+1),q.y+s*3,d.spd,dt,36);continue}
   if(p.phase==='air'&&p.t-p.tt>=eyes(d,p,mn)*(mn?dReact():1)){const s=d.spd/COV_K,a=airAim(d,p,s);steer(d,a[0],a[1],s,36,dt);mv(d,dt);continue}
   if(!d.iq||d.iq.p!==p){think(p)}
   move(d,p,dt)}
  return true};
 /* THE RECEIVER WHOSE ROUTE IS DONE. Before, he stood where the route ended, covered or not, and the play was dead. Now, while the QB still has the ball:
    he has room: he stands and shows himself. A man is on him: he looks round (every .35 s), and goes to where the room is, at most a few yards: into the hole of a zone, away from the man who has him, back toward the QB rather than away from him.
    A back in the flat with a man on him turns up the sideline. Never out of bounds, never onto a team-mate, and he stays with what he chose until he is there. */
 o.recv=(r,dt)=>{const p=G.play;if(!o.on||!o.rec||!p||p.phase!=='back'||G.dfo||penOn()||r.cont||!r.path||!r.path.length||r.pi<r.path.length)return false;
  if(r.iqr!==p){r.iqr=p;r.iqw=.12;r.iqn=0;r.sit=null}
  r.iqw-=dt;if(r.iqw>0)return true;r.iqw=.35;const l=G.los,D=G.defs.filter(d=>!G.rush.includes(d)),q=G.qb,rm=(x,y,t)=>{let b=9;for(const d of D)b=Math.min(b,H(d.x+d.vx*t-x,d.y+d.vy*t-y));return b};
  if(rm(r.x,r.y,.3)>=3.4)return true;
  if((r.route==='flat'||r.k==='RB')&&!r.iqn&&r.x<l+6){r.iqn=1;const s=sg(r.y-(20+BD())),y=clamp(r.y+s*1,2.5-FE,37.5+FE);r.path.push({x:l+5.5,y});return true}
  let b=null,bs=rm(r.x,r.y,.35)*1+.8;const lo=r.route==='flat'||r.k==='RB'?1:Math.min(r.x,l+3)-l;
  for(let a=0;a<16;a++)for(const n of[3,5.5]){const ux=Math.cos(a*Math.PI/8),uy=Math.sin(a*Math.PI/8),x=r.x+ux*n,y=r.y+uy*n;if(y<2.5-FE||y>37.5+FE||x<l+lo||x>RT_IN-1)continue;
   let c=99;for(const e of G.recs)if(e!==r&&e.route!=='block'){const g=e.path&&e.path[Math.min(e.pi,e.path.length-1)]||e;c=Math.min(c,H(e.x+e.vx*.4-x,e.y+e.vy*.4-y),H(g.x-x,g.y-y)+2)}if(c<5)continue;
   /* room at the end, and room on the way: who starts nearer to it than he does takes it away */
   let w=9;for(const d of D)w=Math.min(w,H(d.x+d.vx*.25-x,d.y+d.vy*.25-y)-n*.75);const s=w+n*.35-(x-r.x)*.12-Math.abs(H(x-q.x,y-q.y)-12)*.02;if(s>bs){bs=s;b=[x,y]}}
  if(b)r.path.push({x:b[0],y:b[1]});return true};
 /* BEFORE THE SNAP: each man moves in his own time (drawn from a hash of the play's own number, no dice). What it can mean:
    HIDDEN, and he waits too long: more than half of the disguised calls slide into their real places late, one man after the other. Who waits and looks sees the truth; the rest stay hidden until the snap.
    A LINEBACKER walks up to the line and back again (he doesn't come), or one who really comes stands back and creeps up late.
    Everybody else takes a small step now and then. Not online, not for my own defense, not in the guided drive. */
 /* WHAT THE DEFENSE HAS LEARNED: only from the last throws, only shown by where the men stand and walk before the snap; nobody gets faster or sees sooner. Every one of them opens something else.
    SHORT, 5 of the last 6 under 9 yd: the corners stand tight, the men underneath and the deep men come closer. What it costs: the throw over them.
    DEEP, 3 of the last 6 for 14 yd or more: the deep men and the corners back up. What it costs: the short throw.
    MAN, 3 of the last 5 to the same receiver, or the same play to the same man again: one man leaves his place and stands in front of him (or over him when he is thrown deep). What it costs: the place he left.
    Not on every down (.75), so he has to look. */
 const okL=()=>o.on&&o.learn&&G&&!penOn()&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&!G.pat;
 o.saw=(L,r)=>{const p0=G.play;if(p0){let m=99;for(const d of G.defs)if(!G.rush.includes(d)&&r)m=Math.min(m,H(d.x-r.x,d.y-r.y));p0.iqT={room:m,run:r?r.vx:0}}if(!okL()||G.poss==='opp')return;const a=G.iqM||(G.iqM=[]),pl=G.plUsed;a.push({k:r?plSlot(r):-1,d:L.x-G.los,n:pl&&pl.name||''});while(a.length>6)a.shift()};
 o.habit=()=>{if(!okL())return null;const a=G.iqM||[],n=a.length;if(n<3)return null;
  const c={};for(const e of a.slice(-5))if(e.k>1)c[e.k]=(c[e.k]||0)+1;let b=null;for(const k in c)if(c[k]>=3&&(!b||c[k]>c[b]))b=k;
  if(b){const i=G.recs.findIndex(r=>plSlot(r)===+b);if(i>=0&&G.recs[i].route!=='block'){const L=a.filter(e=>e.k===+b),dp=L.reduce((s,e)=>s+e.d,0)/L.length;return{k:'man',i,over:dp>=14,n:c[b]}}}
  if(a.filter(e=>e.d<9).length>=5)return{k:'short'};if(a.filter(e=>e.d>=14).length>=o.dn)return{k:'deep'};return null};
 /* THE QUICK WORD: why the ball fell, or why the big one was there, from what the man himself was doing. {t, x, y, d} or null = nothing sure to say */
 o.word=(kind,c)=>{const p=G.play,L=p&&p.land;if(kind==='sack'){if(!o.on||!o.rush||!p||!p.tS||!p.sk||G.dfo)return null;const h=p.hot,w=[{t:h?h.d===p.sk?'THE BLITZ GOT THERE':'THROW SOONER AGAINST A BLITZ':p.t>p.T?'YOU HELD IT TOO LONG':'HE BEAT HIS BLOCKER',x:p.sk.x,y:p.sk.y,d:p.sk}],r=p.ctr;if(h&&r)w.push({t:'HE WAS THE ANSWER',x:r.x,y:r.y,d:r});return w}if(!o.on||!L||p.away||G.dfo||!p.iqT)return null;const r=p.it,l=G.los,T=p.iqT;let d=p.wby,b=99;if(!d)for(const e of G.defs){const q=H(e.x-L.x,e.y-L.y);if(q<b){b=q;d=e}}
  const s=d&&d.iq&&d.iq.p===p?d.iq:null,at0=d?H(d.x-L.x,d.y-L.y):99,say=(t,e)=>({t,x:(e||L).x,y:(e||L).y,d:e||null});
  if(kind==='catch'){if(L.x-l<9||c<2.6)return null;const h=p.iqH&&p.iqH.k;if(h==='short')return say('THEY SAT ON THE SHORT ONE');const two=G.defs.find(e=>e.iq&&e.iq.p===p&&e.iq.two&&(e.iq.two===r||e.iq.r===r));if(two)return say('ONE MAN, TWO RECEIVERS',two);const own=G.cover.find(e=>e[1]===r);if(own&&own[0].iqb&&own[0].iqb.p===p&&own[0].iqb.u)return say('FELL FOR THE FAKE',own[0]);if(own)return say(own[0].x<L.x-1.5?'RAN PAST HIM':'LOST HIM ON THE CUT',own[0]);return say('BETWEEN THE ZONES')}
  if(p.why==='DROPPED')return say('HE DROPPED IT',r);if(p.why==='OUT OF BOUNDS')return say('OUT OF BOUNDS');if(r&&H(r.x-L.x,r.y-L.y)>2.2&&at0>1.5)return say(L.x>r.x+2?'TOO FAR':L.x<r.x-2?'TOO SHORT':'OFF THE MARK');if(!s||at0>2.6)return null;
  {const V=G.def&&G.def.iqv;if(V&&V.d&&V.d===d&&V.k!=='CLOUD'&&V.k!=='HALF')return say({RAT:'THE RAT SAT THERE',TAMPA:'HE RAN UP THE MIDDLE',ROBBER:'THE ROBBER WAITED',FAKE:'HE ONLY FAKED IT',FIRE:'A LINEMAN DROPPED IN',SAFETY:'A LINEMAN DROPPED IN'}[V.k],d)}{const h=p.iqH;if(h&&h.d&&r===G.recs[h.i]&&H(h.d.x-L.x,h.d.y-L.y)<3)return say('HE WAITED FOR YOUR MAN',h.d)}if(p.iqH&&p.iqH.k==='short'&&L.x-l<10)return say('THEY SAT ON IT',d);if(p.iqH&&p.iqH.k==='deep'&&L.x-l>=14)return say('THEY BACKED UP FOR IT',d);
  if(T.room>=3&&r&&s.r===r)return say('HE GOT THERE IN TIME',d);if(s.job==='lane')return say('HE STOOD IN THE WAY',d);if(s.job==='last'||s.job==='deep'&&d.x>L.x+.5)return say('DEEP HELP',d);if(s.r!==r&&s.two!==r)return say('SOMEBODY ELSE\'S MAN',d);return T.room<1.8?say('COVERED',d):say('HE CLOSED ON IT',d)};
 /* THE CHASE (the owner, Dec 31, 3:50 PM, on PLAYER IQ LOOP's clip: 'much smarter to use the sideline and right angles. pass this on to pixel iq'). A man who is no faster than the runner ran beside him. Now he looks where the runner will be: straight on, and when he heads for the sideline and is there within PIQ.sT s, up along it, because there he has to turn. The chaser goes to the first place where he can meet him. Without one: as before. PIQ.side 0 = off */
 o.chase=(d,r,sp)=>{if(!o.on||!o.side||G.dfo||penOn()||!G.play||G.play.phase!=='run'||G.play.type==='run')return null;const rs=H(r.vx,r.vy);if(rs<4)return null;
  const e=r.vy<0?1.4-FE:38.6+FE,ts=Math.abs(r.vy)>1.5?(e-r.y)/r.vy:99,turn=ts>=0&&ts<o.sT;let b=null;
  for(let t=.1;t<=o.sM;t+=.1){const u=turn&&t>ts,x=u?r.x+r.vx*ts+rs*(t-ts):r.x+r.vx*t,y=u?e:clamp(r.y+r.vy*t,1-FE,39+FE);if(x>109)break;if(H(x-d.x,y-d.y)<=sp*t+.6){b=[x,y];break}}
  return b};
 /* THE BLITZ MAKES SENSE (the owner, Dec 31, 4:15 PM: 'make sure the blitzes don't just make you get sacked without understanding ... some hint ... don't want it to just feel like you get randomly sacked'). PIQ.rush 0 = the dice as before.
    A blitz: the man who blitzes is the one who comes free, always at about the same time: five against five blockers .87 of the usual time, more rushers than blockers .75, a back who stays in 1.05, never under 1.6 s. Nobody else is there before him.
    No blitz: the usual time on average, but half as wide apart. p.tS = when he will be there, the bar over the QB shows just that. No dice are added or taken away. */
 const TRAV=.62;
 o.rushFix=p=>{p.shw=o.on&&o.rush?o.shows().filter(d=>!G.rush.includes(d)):[];p.hot=null;p.tS=0;p.ctr=null;if(!o.on||!o.rush||!p.rs||!p.rs.length||p.dr||p.qp||G.dfo||penOn())return;const R=p.rs,M=p.T/(p.Tz||1),q=G.qb,nb=R.filter(r=>!G.dl.includes(r.d));
  if(!nb.length&&R.length<6){const f=Math.min(...R.map(r=>r.b?r.tb+TRAV:9)),A=clamp(M+(f-M)*.5,M*.82,M*1.5);for(const r of R)if(r.b)r.tb+=A-f;p.tS=A;return}
  const n=R.length,bl=5+(p.pbl||[]).filter(e=>e.route==='block').length,A=Math.max(1.6,M*(n>bl?.75:n<bl?1.05:n>=6?.78:.87)),V=G.def&&G.def.iqv,s=V&&V.id==='fz'?V.s:0;
  const h=(nb.length?nb:R).slice().sort((a,b)=>(a.b?1:0)-(b.b?1:0)||(s?s*(b.d.y-a.d.y):Math.abs(b.d.y-20)-Math.abs(a.d.y-20)))[0];
  const free=r=>H(r.d.x-q.x+1.5,r.d.y-q.y)/Math.max(r.d.spd,1);
  for(const r of R){const T=r===h?A:A+.35;const v=r.b?clamp(H(r.b.bx-q.x,r.b.by-q.y)/8.5,.12,TRAV):0;   /* a back who blocks stands right by the QB: from him the way is short */
   if(r.b)r.tb=r===h?Math.max(r.ta+.1,T-v):Math.max(r.tb,T-v);else r.d.qsh=Math.max(0,Math.min(.35,T-free(r)-.3))}p.hot=h;p.tS=A};
 /* how fast the free man runs, so that he is there at p.tS, and nobody else before him */
 o.pace=(p,r,d,q,sp)=>{if(!p.hot)return sp;const h=p.hot.d===d,w=H(d.x-q.x,d.y-q.y)-.7,T=(h?p.tS:p.tS+.35)-p.t;return clamp(w/Math.max(.05,T),1.2,h?14:sp)};
 o.bar=p=>p.tS?Math.pow(clamp(p.t/p.tS,0,1),1.3):p.k;
 /* who shows the blitz: a linebacker or back right at the line, who may come, or only fake it */
 o.shows=()=>{const l=G.los;return G.defs.filter(d=>d.k!=='DL'&&d.x-l<3.3&&Math.abs(d.y-20-BD())<11&&!G.recs.some(r=>Math.abs(r.y-d.y)<2.2&&r.x>l-3))};
 /* the answer to the blitz: who will have room in half a second and is not far; not in the trap of FIRE ZONE */
 const answer=p=>{if(!p.hot||p.t<.4||p.phase!=='back')return;const l=G.los,V=G.def&&G.def.iqv,D=G.defs.filter(d=>!G.rush.includes(d));let b=null,bs=-9;for(const r of G.recs){if(r.route==='block')continue;const X=r.x+(r.vx||0)*.45,Y=r.y+(r.vy||0)*.45,x=X-l;let m=6;for(const d of D)m=Math.min(m,H(d.x+d.vx*.35-X,d.y+d.vy*.35-Y));
   const s=m+Math.min(12,Math.max(-2,x))*.14-Math.max(0,x-15)*.4-(V&&V.id==='fz'&&V.s*(Y-20)>3?1.2:0)+(p.ctr===r?1:0);if(s>bs){bs=s;b=r}}p.ctr=b;p.ctrM=bs};
 /* THE VERSIONS OF A CALL (the owner, Dec 31, 2:10 PM: 'variations like cover 2 rat ... worked into cover 2'). Each does ONE thing: it closes the hole the call has and opens another. Half the time the plain call; which one and to which side: a hash, no dice.
    COVER 2: RAT = one deep man comes down into the short middle, the other goes to the deep middle, the corner behind him sinks; open: deep on the far side. TAMPA = the middle linebacker runs deep up the middle; open: the short middle.
    COVER 1: ROBBER = the deep man sits down at 10 yd and waits for who crosses; open: deep, one on one. COVER 3: CLOUD = one corner stays short, the safety takes the deep part behind him; open: the deep middle and the seam.
    COVER 4: HALF = one side plays COVER 2. 0 BLITZ: FAKE = two who show it drop into the quick throws.
    FIRE ZONE always: two come from one side and a lineman drops right behind them, where the quick throw goes. */
 const VER={c2:['RAT','TAMPA'],c1:['ROBBER'],c3:['CLOUD'],c4:['HALF'],c0:['FAKE'],b1:['FAKE'],fz:['','SAFETY']};
 /* THE FIFTEEN CALLS ARE SEVEN (the owner, Dec 31, 4:15 PM: 'yes for defense fold'): COVER 1, 2, 3, 4, 2-MAN, FIRE ZONE, 0 BLITZ. The computer still picks from the old fifteen, so each comes as often and in the same moments as before, but it plays and is called as a version of its card. Alike ones are gone: UNDER is COVER 3, 2-MAN RAT is 2-MAN, COVER 6 is COVER 4 (HALF). PIQ.fold 0 = fifteen names */
 const FOLD={c6:['c4','HALF'],under:['c3'],'2mrat':['c2m'],drop8:['c3','DROP 8'],pv:['c4','PREVENT'],bear:['c0','BEAR'],gl62:['c0','GOAL LINE'],b1:['c1','BLITZ'],six:['c0','SIX COME']};
 const as=(id,card,k)=>{const b=dfScheme(id),v=Object.create(b);v.name=dfScheme(card).name+' ('+k+')';v.card=card;return v};
 o.cardOf=n=>{if(!o.on||!o.fold)return n;for(const id in FOLD){const b=dfScheme(id);if(b&&b.name===n)return dfScheme(FOLD[id][0]).name}return n};
 o.version=d=>{if(!o.on||!o.vars||!d||!G||penOn()||G.dfo||dfQuiz()||!DEF_VAR.c2)return null;const F=o.fold&&FOLD[d.id];
  if(F){if(d.id==='b1'){const f=o.vforce==='FAKE'||o.vforce==null&&hs('ver')>=.5||o.vforce===1&&hs('ver')>=.5,v=as('b1','c1',f?'BLITZ, FAKE':'BLITZ');if(f)v.iqv={k:'FAKE',id:'b1',s:1};return v}if(F[1]&&F[1]!=='HALF')return as(d.id,F[0],F[1]);d=dfScheme(F[0]);if(F[1]==='HALF'){const v=Object.create(d);v.iqv={k:'HALF',id:'c4',s:hs('vs')<.5?-1:1};v.card='c4';v.name=d.name+' (HALF)';return v}}
  /* called by its card: in PRACTICE, or where it belongs, the folded ones come up too */
  if(o.fold&&typeof o.vforce!=='string'&&o.vforce!==0){const tr=!!G.trn,w=hs('fold'),g=100-G.los,X=d.id==='c1'?tr&&['b1',.3]:d.id==='c3'?(tr||G.down>=3&&G.fd-G.los>=7)&&['drop8',.25]:d.id==='c0'?g<=3||tr&&g<=10?['gl62',.5]:tr&&['bear',.2]:null;if(X&&w<X[1])return o.version(dfScheme(X[0]))}
  const L=VER[d.id];if(!L)return F?d:null;const u=hs('ver');if(L[0]!==''&&(o.vforce==null?u<.5:!o.vforce))return d.id==='b1'&&o.vforce==null?null:d;if(d.id==='fz'&&o.vforce===0){const v=Object.create(d);v.iqv={k:'FIRE',id:'fz',sb:0,s:hs('vs')<.5?-1:1};v.card='fz';return v}
  const k=L[o.vforce!=null&&o.vforce!==1?Math.max(0,L.indexOf(o.vforce)):Math.floor(hs('vk')*L.length)],v=Object.create(d);v.iqv={k:k||'FIRE',id:d.id,sb:d.id==='fz'&&k?1:0,s:hs('vs')<.5?-1:1};v.card=d.id;if(k)v.name=d.name+' ('+k+')';return v};
 o.vary=()=>{const D=G&&G.def,V=D&&D.iqv;if(!V||!o.on)return;const s=V.s,Z=G.zone,by=20,ed=x=>by+s*x,dz=Z.filter(e=>e[1].dep>=15).sort((a,b)=>s*(b[1].y-a[1].y)),uz=Z.filter(e=>e[1].dep<15).sort((a,b)=>s*(b[1].y-a[1].y)),k=1+FE/20;V.d=null;
  const set=(e,dep,y,w)=>{if(e){e[1].dep=dep;e[1].y=y;e[1].w=w;e[1].ch=0}},mid=uz.slice().sort((a,b)=>Math.abs(a[1].y-by)-Math.abs(b[1].y-by))[0];
  const drop=(from,dep,y,w)=>{const c=G.rush.filter(from);if(!c.length)return null;c.sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));const d=c[0];G.rush.splice(G.rush.indexOf(d),1);Z.push([d,{dep,y,w}]);return d};
  if(V.id==='c2'&&dz.length===2){if(V.k==='RAT'){V.d=dz[0][0];set(dz[0],10,by+s*2,8*k);set(dz[1],20,by-s*5,11*k);set(uz[uz.length-1],7,ed(-13)-s*FE,7*k);set(uz[0],17,ed(13)+s*FE,8*k);set(uz[1],5,ed(13)+s*FE,6*k);if(mid&&mid!==uz[0]&&mid!==uz[1])set(mid,9,ed(8),6*k)}else{V.d=mid&&mid[0];set(mid,18,by,7*k)}}
  else if(V.id==='c1'&&dz.length===1){V.d=dz[0][0];set(dz[0],10,by,10*k)}
  else if(V.id==='c3'&&dz.length===3){V.d=dz[0][0];set(dz[0],5,ed(14)+s*FE,6*k);set(dz[1],19,ed(10),10*k);set(dz[2],19,ed(-9),10*k);set(uz[0],9,ed(5),6*k)}
  else if(V.id==='c4'&&dz.length===4){V.d=dz[0][0];set(dz[0],5,ed(14)+s*FE,6*k);set(dz[1],19,ed(10),10*k)}
  /* COVER 1 BLITZ, FAKE: the linebacker stands at the line as if he came, and drops into the middle, where the blitz leaves the hole */
  else if(V.id==='b1'){V.d=drop(d=>!G.dl.includes(d),9,by,9*k)}
  else if(V.id==='c0'){const L=d=>!G.dl.includes(d);V.d=drop(L,5,ed(7),7*k);drop(L,5,ed(-7),7*k)}
  /* FIRE ZONE (round 11): the side the blitz comes from is shut, the other side is open. A lineman drops into the quick throw behind the blitz and waits for the receiver there; the men underneath lean to that side; far away from it nobody is short. SAFETY = a safety comes in the linebacker's place */
  else if(V.id==='fz'){for(const[d]of G.cover.splice(0))if(!G.dl.includes(d))Z.push([d,{dep:8,y:d.y,w:7*k}]);G.bjs=null;V.d=drop(d=>G.dl.includes(d)&&s*(d.y-by)>0,4,ed(12),7*k);if(V.d)V.d.delay=0;/* both blitzers from the same side: the linebackers (and in SAFETY the short back) nearest to it; who is far from it covers */
   for(const d of G.rush.filter(d=>!G.dl.includes(d))){G.rush.splice(G.rush.indexOf(d),1);Z.push([d,{dep:8,y:d.y,w:7*k}])}
   const U=Z.filter(e=>e[1].dep<15&&e[0]!==V.d).sort((a,b)=>s*(b[0].y-a[0].y)),L=U.filter(e=>e[0].k==='LB'),B=V.sb?[U.find(e=>e[0].k==='DB')||L[1],L[0]]:[L[0],L[1]];V.b=[];if(V.d)for(const c of B)if(c){Z.splice(Z.indexOf(c),1);G.rush.push(c[0]);V.b.push(c[0])}
   const W=Z.filter(e=>e[1].dep<15&&e[0]!==V.d).sort((a,b)=>s*(b[0].y-a[0].y));set(W[0],6,ed(8),7*k);set(W[1],8,ed(-8),7*k)}};
 /* how the corners stand says what kind of call it is, as SHOWN (a disguise lies here too): man = tight, mostly; four deep = off; three deep = a normal cushion or off; two deep zone = 5 yd, squatting. u = the roll of rob.js clPick */
 o.stand=u=>{if(!o.on||!o.face||penOn())return undefined;const D=G.look||G.def,P=(D&&D.p)||[];let dp=0,mn=0;for(const s of P){const a=s.as;if(!a)continue;const z=a.z||a.zr||a.dp;if(z){if(z[0]>=15)dp++}else mn++}return mn>=3?u<(dp?.75:.6)?'T':null:dp>=4?(u<.6?'O':null):dp===3?(u<.35?'O':null):dp===2?null:undefined};
 const hs=k=>(dsHash((G.rs|0)+':iq:'+k)>>>4)%1000/1000;
 /* who really comes: the jobs as the snap would hand them out now (some calls take a rusher back for the tight end), then everything as it was */
 const who=()=>{const k=['cover','zone','rush','bjs','rot','rs','defs'],w=k.map(q=>G[q]),c=G.defs.map(d=>d.chIn);let r=[];try{assignDef();r=G.rush}catch(e){}k.forEach((q,i)=>G[q]=w[i]);G.defs.forEach((d,i)=>d.chIn=c[i]);return r};
 o.line=()=>{G.iqp=null;if(!o.on||!o.move||!G||penOn()||G.dfo||G.tut||G.online||typeof OL!=='undefined'&&OL.on||G.pat||!G.look||!G.recs)return;
  const D=G.def,l=G.los,bd=BD(),A=G.defs,M=new Map(),goal=A.map(d=>[d.x,d.y]),free=(i,x,y)=>goal.every((g,j)=>j===i||H(g[0]-x,g[1]-y)>=1.4),
   put=(i,...S)=>{const e=S[S.length-1];if(!free(i,e[1],e[2]))return false;goal[i]=[e[1],e[2]];M.set(A[i],S);return true};
  /* what they have learned shows first */
  const H0=o.habit(),hb=H0&&hs('learn')<(H0.n>=4?.95:.75)?H0:null,tm=k=>[.3+hs('h'+k)*.9];G.iqH=null;
  const step=(i,x,y,k)=>{x=clamp(x,l+1.5,dfDeep(1));y=clamp(y,1.5-FE,38.5+FE);const d=A[i];for(const f of[1,.7,.4]){const X=d.x+(x-d.x)*f,Y=d.y+(y-d.y)*f;if(put(i,[...tm(i+k),X,Y]))return true}return false};
  if(hb&&hb.k==='man'){const r=G.recs[hb.i];let b=null,bc=22;D.p.forEach((s,i)=>{const d=A[i],z=s.as&&(s.as.z||s.as.zr||s.as.dp);if(!d||!z||s.r==='DL'||d.clr===r)return;const dp=z[0]>=15,c=Math.abs(d.y-r.y)+(dp===!!hb.over?0:9);if(c<bc){bc=c;b=i}});
   if(b!=null){const d=A[b],over=d.x-l>=9;G.iqH={...hb,over,d};const s=sg(d.y-r.y);step(b,over?Math.max(l+10,d.x-1):l+4.5,r.y+s*Math.min(over?2.5:1.6,Math.abs(d.y-r.y)),'m')}}
  else if(hb){G.iqH=hb;const sh=hb.k==='short';A.forEach((d,i)=>{if(d.k==='DL')return;const x=d.x-l,cb=d.k==='DB'&&x<9;if(d.k==='LB'&&x<2.5)return;
    if(cb){step(i,l+(sh?2:9),d.y,'c');d.cl=sh?'T':'O'}else if(d.k==='DB')step(i,sh?Math.max(l+8,d.x-4):d.x+5,d.y,'s');else step(i,sh?Math.max(l+2.5,d.x-1.2):d.x+1.8,d.y,'l')})}
  if(H0?!o.h0||o.h0!==H0.k+H0.i:0)try{const w=H0.k==='man'?'THEY KNOW WHO YOU LIKE':H0.k==='short'?'THEY SIT ON THE SHORT ONE':'THEY BACK UP FOR THE DEEP ONE';G.tipTxt=w;G.hotMsg=typeof performance!=='undefined'?performance.now():1}catch(e){}
  o.h0=H0?H0.k+H0.i:'';
  /* the sign of a version, only when the look is honest: he who does the odd thing leans to it late */
  if(!G.iqH&&D.iqv&&D.iqv.id==='fz'){const V=D.iqv;who();if(hs('fzs')<.8)(V.b||[]).forEach((d,n)=>{const i=A.indexOf(d),y=20+V.s*(n?4:7.5);if(i>=0)for(const f of[1,.75,.5])if(put(i,[.5+n*.35+hs('vt')*.8,d.x+(l+2.4-d.x)*f,d.y+(y-d.y)*f]))break})}
  else if(!G.iqH&&D.id==='b1'&&!D.iqv&&hs('b1s')<.85){for(const d of who()){const i=A.indexOf(d);if(d.k==='DL'||i<0||d.x-l<2.6)continue;const y=d.y+(20+sg(d.y-20)*4-d.y)*.6;for(const f of[1,.75,.5])if(put(i,[.6+hs('vt')*.9,d.x+(l+2.3-d.x)*f,d.y+(y-d.y)*f]))break}}
  else if(!G.iqH&&D.iqv&&(G.look===D||G.look&&G.look.id===D.id)){const V=D.iqv;who();const i=A.indexOf(V.d),d=A[i],tv=.7+hs('vt')*1.2,go=(X,Y)=>{for(const f of[1,.6]){if(put(i,[tv,d.x+(X-d.x)*f,clamp(d.y+(Y-d.y)*f,1.5-FE,38.5+FE)]))return}};
   if(d){if(V.k==='RAT'&&V.id==='c2')go(l+9,d.y+(20-d.y)*.45);else if(V.k==='TAMPA')go(l+7.5,d.y);else if(V.k==='ROBBER')go(l+10.5,d.y);else if(V.k==='CLOUD'||V.k==='HALF')go(l+4,d.y);else if(V.id==='b1')go(l+2.2,d.y+(20-d.y)*.4);else if(V.k==='FAKE')go(d.x+1,d.y)}}
  if(G.iqH);else if(G.look!==D&&hs('hide')<.6){const sp=D.p.map(s=>s.al(l,G.recs,bd,defCtx(G.recs,l,bd,D)));for(const k of['LB','DB']){const I=[];D.p.forEach((s,i)=>{if(s.r===k&&A[i]&&A[i].k===k)I.push(i)});if(!I.length||I.length>7)continue;
    const a=share(I.map(i=>sp[i]),I,(i,s)=>H(A[i].x-s.x,A[i].y-s.y),()=>99);I.forEach((s,q)=>{const i=I[a[q]];if(i==null)return;const x=A[i].x+(Math.min(sp[s].x,dfDeep(1))-A[i].x)*.85,y=A[i].y+(clamp(sp[s].y,1.5-FE,38.5+FE)-A[i].y)*.85;if(H(x-A[i].x,y-A[i].y)>1)put(i,[.8+hs('t'+i)*1.4,x,y])})}G.iqWhy='late'}
  else if(G.look===D){const LB=D.p.map((s,i)=>[s,i]).filter(([s,i])=>s.r==='LB'&&A[i]);const RU=who(),come=LB.filter(([,i])=>RU.includes(A[i])),stay=LB.filter(([,i])=>!RU.includes(A[i])&&A[i].x-l>3);
   if(come.length&&hs('come')<.6){const[,i]=come[Math.floor(hs('who')*come.length)],d=A[i],x1=d.x;if(x1-l<3.5&&A.every(e=>e===d||H(e.x-l-5,e.y-d.y)>=1.4)){d.x=d.x0=l+5;if(!put(i,[.9+hs('w')*1.3,x1,d.y]))d.x=d.x0=x1}}
   else if(!come.length&&stay.length&&hs('show')<.35){const[,i]=stay[Math.floor(hs('who')*stay.length)],d=A[i];put(i,[.4+hs('w')*.5,l+1.7,d.y],[1.9+hs('v')*.9,d.x,d.y])}}
  A.forEach((d,i)=>{if(d.k==='DL'||M.has(d)||hs('l'+i)<.35)return;const s=hs('m'+i)<.5?-1:1;put(i,[.5+hs('n'+i)*2.2,Math.max(l+1.5,d.x+(hs('o'+i)-.5)*1.2),clamp(d.y+s*(.5+.6*hs('q'+i)),1.5-FE,38.5+FE)])});
  G.iqp={t:0,M}};
 o.pre=dt=>{const P=G.iqp;if(!P)return;P.t+=dt;if(G.mot)for(const m of G.mot.mv)P.M.delete(G.defs[m.k]);/* who went with MOTION stays there (mo.js): he walked back to his old place before */for(const[d,S]of P.M){let e=null;for(const s of S)if(P.t>=s[0])e=s;if(!e||G.mot&&G.defs.some(u=>u!==d&&H(u.x-e[1],u.y-e[2])<1.4))continue;const dx=e[1]-d.x,dy=e[2]-d.y,n=H(dx,dy),k=3.8*dt;if(P.t>e[0]+3.5){d.vx=d.vy=0;d.pmv=0}else if(n<=k||n<.05){d.x=e[1];d.y=e[2];d.vx=d.vy=0;d.pmv=0}else{let ux=dx/n,uy=dy/n,px=0,py=0;for(const e of G.defs)if(e!==d){const ex=e.x-d.x,ey=e.y-d.y,q=H(ex,ey);if(q<1.7&&ex*ux+ey*uy>-.2){const w=(1.7-q)/.8,sd=Math.abs(ex*uy-ey*ux)<.12||e.pmv?1:ex*-uy+ey*ux>0?-1:1;px+=-uy*sd*w-(q>.05?ex/q*w*.5:0);py+=ux*sd*w-(q>.05?ey/q*w*.5:0)}}ux+=px;uy+=py;const u=H(ux,uy)||1;ux/=u;uy/=u;d.x=Math.max(G.los+1,d.x+ux*k);d.y=clamp(d.y+uy*k,1-FE,39+FE);d.vx=ux*3.8;d.vy=uy*3.8;d.pmv=1}d.x0=d.x;d.y0=d.y}};
 o.fitPlay=fitPlay;
 return o})();

/* ===== p2.js ===== */

/* ---------- game setup ---------- */
const cam={x:0},ctrl={dir:0,ptr:false,ty:20};
let fx=[];
/* v4.43 (#103): pop() moved to fx-listen.js (screen side); the engine emits events instead */
function mk(k,x,y,ex){return Object.assign({k,x,y,x0:x,y0:y,vx:0,vy:0,stun:0,cool:0,wait:0,inv:0,stumble:0,ph:grn()*2},ex)}
const RRT=()=>G&&G.dfo?G.dfo.r:S.r; /* v2.58: the ratings of the team with the ball (the opponent's in DEFENSE ONLY) */
/* ONE WRITTEN LIST of what other files do around a step, instead of each file replacing the function (#556 step 2, #595). before(c) runs from top to bottom, after(c) from
   bottom to top, done(c) as after, also when the step failed; c is one object for this time. A name that isn't on the list, or comes twice, is an error at once.
   The lists: GSTART here (a game starts), RKRES in rk.js (a ranked result), FSYNC in fd.js (the friends sync), ENDSHOW in scr.js (the final screen). Nobody replaces startGame, rkApply, fdSync or endGameShow. */
function partList(names){const P={},run=(k,c,up)=>{for(const n of up?names.slice().reverse():names){const p=P[n];if(p&&p[k])p[k](c)}};
 return{add(n,p){if(!names.includes(n)||P[n])throw new Error('partList: '+n);P[n]=p},before(c){run('before',c)},after(c){run('after',c,1)},done(c){run('done',c,1)}}}
const GSTART=partList(['hom',      /* hom.js   after, last of all: whose player stands on HOME */
 'quick',   /* qpx.js   ONE DRIVE and COACH ONLY, from SCRIMMAGE's EXH; arms 'drive' */
 'drive',    /* od.js    ONE DRIVE's situation; marks the game */
 'daily',    /* dl.js    the DAILY's ratings, level and rival; marks the game */
 'season',   /* sea.js   the season a ranked game counts for */
 'rival',    /* rkc.js   the ranked rival's name and colours: before 'myteam', which checks the jerseys */
 'myteam',   /* rt.js    MY TEAM: RANKED, DAILY and SCRIMMAGE */
 'foe',      /* gsp.js   the uniform picked for the opponent, for this game */
 'knockout', /* kop.js   KNOCKOUT's rival, level, length and coin toss; marks the game */
 'ranked',   /* rk.js    the ranked ratings, level and coin toss; marks the game */
 'tell',     /* n3.js    after: says once why a game is on PIXEL */
 'fresh',    /* penew.js nothing of the last STADIUM game is left */
 'film']);    /* rec.js   after, first of all: the recorder starts */
const onGameStart=(name,part)=>GSTART.add(name,part);
function startGame(){const c={};GSTART.before(c);startGameCore();GSTART.after(c)}
function startGameCore(){
 gsClear(); /* v1.77: a new game replaces any saved one */
 const ex=EXH;EXH=null;const o=ex?ex.o:nextOpp(),home=ex?ex.home:homeOf(o);
 G={opp:o,oc:o.col||COLORS[o.ci],label:typeof RKD!=='undefined'&&RKD.arm?'RANKED':ex?'SCRIMMAGE':nextLabel(),exh:!!ex,home,qLen:S.qLen,clock:S.qLen*4,me:0,op:0,los:25,down:1,fd:35,mode:'banner',ot:false,play:null,bn:null,kick:null,t:0,poss:'me',
  st:{att:0,comp:0,pyd:0,ryd:0,to:0,ints:0,sacks:0,fdn:0,ptd:0,rtd:0,xp:[0,0],fg:[0,0],tp:[0,0]},r2:r2new(),qs:{me:[0,0,0,0,0],op:[0,0,0,0,0]},pl:{},ost:{dr:0,pl:0,yd:0,td:0,fg:0,to:0,pt:0},half:false,first:(ex&&(ex.first==='me'||ex.first==='opp'))?ex.first:ex?'me':Math.random()<.5?'me':'opp',bp:{x:25,y:20,z:0},to:{me:3,op:3},ro:0,rs:rngSeed()}; /* v3.93: rs = the game's random stream (eng.js grn), seeded here */ /* v5.29 (owner): a league's first game is a coin toss too (it always gave you the ball); only an exhibition with no set side (SCRIMMAGE) gives you the ball. */ /* v1.48: coin toss, random who gets the ball first. v2.40: ex.first is set by REMATCH (the other team gets the opening kick); to = timeouts left this half, ro = seconds the last play's run-off took (a timeout gives them back) */
 {const ps=persTake(ex);if(ps)G.psty=ps}
 if(ex?ex.eng==='new':typeof lgEngGame==='function'&&lgEngGame())G.eng='new';   /* v5.80 (#439): or the league's engine (n3l.js) */
 try{dsStart()}catch(e){quiet('p2:startGame',e)}   /* v4.12: the opponent's defensive style (league: by team) and, in an exhibition, the scouting line (scout.js) */
 try{fgStart()}catch(e){quiet('p2:startGame',e)}try{hlClear()}catch(e){quiet('p2:startGame',e)}try{usgStart()}catch(e){quiet('p2:startGame',e)}try{pdaStart()}catch(e){quiet('p2:startGame',e)}   /* v3.49: last game's highlights go. v3.48: is this game's play data collected (pda.js) */   /* v3.40: the first league game plays a little easier */ /* v2.41: the opponent's personality for this game, if one was picked */
 G.wind=OL.on?{c:0,a:0}:windNew(); /* v3.27: the game's wind, set once at kickoff (see kMake in p3.js) */
 {const dv=drvOn();G.drv=dv?1:0;if(dv)G.dseed=drvSeedNew()} /* v2.41: the game keeps the mode it starts in. v2.29: ONE game seed for the new opponent drives, drawn only when the switch is on (OFF draws nothing, so the random stream stays as in v2.28) */
 if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());G.opp.uni=G.opp.uni||defaultUni(G.oc,true);unisSet();
 FLIP=driveL(); /* v1.54: drive left is the default */show(null);formation();cam.x=camTarget();
 PS.openG=G.first==='opp'?G:null; /* v2.20: the park shot before the opening kickoff (p4.js); a game that starts on defense does not get a second one at its first opponent drive */
 if(SIT_GO){const f=SIT_GO;SIT_GO=null;sitApply(G,f);formation();cam.x=camTarget();PS.openG=null;const sp=sitStartSpot(f);   /* v3.74 START FROM A SITUATION (developer, exhibition only) */
  showBanner(typeof TRN!=='undefined'&&TRN.on?'PRACTICE':'SITUATION',typeof TRN!=='undefined'&&TRN.on?trnSub():(f.ot?'TIED AT THE END OF THE 4TH':(f.q===5?'OT':'Q'+f.q)+' '+sitClk(f.t)+' · '+f.me+'-'+f.op),.9,()=>{if(sp.k==='ot'){G.clock=0;timeUp()}else if(sp.k==='me')setPresnap();else oppPossession(sp.start)},null,true);return}
 parkRun(()=>{const wind=Math.abs(G.wind.a)>=2&&!OL.on?'WIND: '+(G.wind.a>0?'AT YOUR BACK':'IN YOUR FACE')+' THIS QUARTER':'';
  const toss=()=>G.first==='me'?showBanner('COIN TOSS','YOU RECEIVE THE OPENING KICK',1.4,()=>showBanner('YOUR BALL','OWN 25',.9,setPresnap,null,true),'#ffd400'):showBanner('COIN TOSS',o.name+' RECEIVE THE OPENING KICK',1.8,()=>oppPossession(25),G.oc.c);
  if(typeof RKD!=='undefined'&&RKD.arm&&!G.rk)G.rk=RKD.arm;
  if(G.rk&&typeof seaCard==='function'&&seaCard(wind,()=>G.first==='me'?setPresnap():oppPossession(25))){gsWrite({k:G.first==='me'?'me':'opp',x:25});return}   /* v5.69 (#430): the season's title card in a ranked game */
  if(typeof pgsWant==='function'&&pgsWant()){gsWrite({k:G.first==='me'?'me':'opp',x:25});   /* v4.29 (bulletin #77): ONE sequence: the run-out carries the week line, the toss scene ends with its result, then the kickoff (no WEEK or COIN TOSS banners) */
   return pgsRun(toss,{cap:G.label+' · '+(home===false?'AT ':'VS ')+o.name,res:G.first==='me'?'YOU RECEIVE THE OPENING KICK':o.name+' RECEIVE THE OPENING KICK',go:()=>{if(wind)showBanner('KICKOFF',wind,1.1,G.first==='me'?setPresnap:()=>oppPossession(25),null,true);else if(G.first==='me')setPresnap();else oppPossession(25)}})}
  showBanner(G.label+' · '+siteTxt(home),(home===false?'AT ':'VS ')+o.name+(typeof nightOn==='function'&&nightOn()?'\nUNDER THE LIGHTS':'')+(wind?'\n'+wind:''),1.6,()=>{gsWrite({k:G.first==='me'?'me':'opp',x:25}); /* v2.46: a game left before the first snap can be resumed */
  return toss()},null,true)})}
/* v2.02: the pre-snap line alignment in one table (yards from the line of scrimmage, field y 0-40), read by formation() and by the defense cards (dc.js). Same numbers as before. */
const OL_SP=1.75,OL_K=OL_SP/3,DL_K=.70;   /* v4.35 (Bots #88 / #89, tight line): RBK.inR 1.6 -> 0.93 (1.6 x OL_K, the same share of a gap); RSH.trav .93 -> .60 (the block points are closer); DL_K: the DL lines up a bit wider than the OL */   /* v4.29 (owner, Dec 13 playtest): the line is tighter, about 7 yd tackle to tackle (was 12, 3 yd splits); the defensive line squeezes in by the same OL_K (df.js alignDef) so its techniques stay on the same blockers */
const FM={ol:[-2,-1,0,1,2].map(k=>20+k*OL_SP),olx:-1,qb:[-5,20],dl:[12,18,22,28],dlx:1.3,rc:[[-1,5],[-1,35],[-1.2,28],[-5,15.5],[-1,11]]};
/* v3.06: HASH STARTS. A play starts from the left hash, the right hash or the middle: G.bd (yards, -HASH_Y..+HASH_Y, 0 = the middle) is how far the ball and the whole offense sit from y 20. The ball comes in to the hash after a play that ends in bounds (hashBd, p3.js endPlay); every other start (kickoff, kick or punt, a score, a turnover, a new half, overtime, the try) is bd 0. HASHSTART false (window.__pp.setHash(false)) plays every snap in the middle as before v3.06; no random draw is used either way. BD() is what formation(), the defense (df.js) and the receivers (pc.js setRoutes) add to every y. */
/* v5.39 (#317, owner: '40 field needs hash as 45 ft from sideline'): HASH_Y = how far each hash is from the middle of the 40-yard field. 5 = 15 yd (45 ft) from each sideline, at y 15 and 25 (was 6: y 14 and 26). Read everywhere a hash is placed or clamped: hashBd/BD here, engState/engLoad (eng.js), the painted marks (p4-play.js), the defense card (dc.js) and the turf wear (p4-draw.js). Old saves and rooms holding 5.5 or 6 just clamp to 5. (The wind clamps in p3.js are not hashes.) */
const HASH_Y=5;
let HASHSTART=true;const hashBd=y=>HASHSTART&&isFinite(y)?clamp(Math.round((y-20)*2)/2,-HASH_Y,HASH_Y):0,BD=()=>HASHSTART&&G&&isFinite(G.bd)?clamp(+G.bd,-HASH_Y,HASH_Y):0;
function formation(){try{ckReset()}catch(e){quiet('p2:formation',e)}G.mot=null;G.motUsed=null;   /* v4.09: a CHECK lasts one down; v4.48: so does a MOTION */

 const l=G.los,cl=x=>Math.min(x,109),bd=BD();G.hold=false;G.fake=null;
 G.ol=FM.ol.map(y=>mk('OL',l+FM.olx,y+bd));
 G.qb=mk('QB',l+FM.qb[0],FM.qb[1]+bd);
 G.recs=[mk('WR',l+FM.rc[0][0],FM.rc[0][1],{n:1,nm:S.names.wr[0]}),mk('WR',l+FM.rc[1][0],FM.rc[1][1],{n:2,nm:S.names.wr[1]}),mk('WR',l+FM.rc[2][0],FM.rc[2][1],{n:3,nm:S.names.wr[2]}),mk('RB',l+FM.rc[3][0],FM.rc[3][1],{n:4,nm:S.names.rb}),mk('TE',l+FM.rc[4][0],FM.rc[4][1],{n:5,nm:S.names.te||(S.names.te=nmMore())})];
 setRoutes();
 G.dl=FM.dl.map(y=>mk('DL',cl(l+FM.dlx),y+bd));
 G.lb=[11,20,26].map(y=>mk('LB',cl(l+4.5),y+bd));
 G.db=[mk('DB',cl(l+6),6+bd),mk('DB',cl(l+6),34+bd),mk('DB',cl(l+6),30+bd),mk('DB',cl(l+14),20+bd)];
 {const a=G.dfo?'op':'me',b=G.dfo?'me':'op';G.ol.forEach((e,i)=>dress(e,a,i));dress(G.qb,a,0);G.recs.forEach((e,i)=>dress(e,a,i));[G.dl,G.lb,G.db].forEach(x=>x.forEach((e,i)=>dress(e,b,i)))} /* v2.58: DEFENSE ONLY swaps the uniforms */
 G.defs=[...G.dl,...G.lb,...G.db];G.play=null;G.bp={x:l,y:20+bd,z:0};G.def=pickDef();if(G.eng)G.def=penDef(G.def);G.look=pickLook(G.def);try{chPick()}catch(e){quiet('p2:formation',e)}try{tlPick()}catch(e){quiet('p2:formation',e)}try{clPick()}catch(e){quiet('p2:formation',e)}try{dbPick()}catch(e){quiet('p2:formation',e)}alignDef()}   /* v4.11: tlPick = the blitz tell or bluff (tl.js) */
const fgDist=()=>117-G.los;
/* v3.27: fgPct is gone; kMake (p3.js) is the one make function */
function setPresnap(){if(halfDue())return showHalf(secondHalf);if(OL.on&&!OL.go)return olSnap();if(G.pnx&&G.pnx.los===G.los&&G.pnx.down===G.down&&G.pnx.fd===G.fd)G.pnx=null;else{if(G.pnx)G.pnx=null;callInit();formation()}G.mode='presnap';   /* v5.60 (#400): a NEW game may have done callInit + formation already, at the whistle (penNextSetup): the same work, the same draws, only sooner */G.poss='me';updCtl();gsWrite();if(G.trn)try{trnArm()}catch(e){quiet('p2:setPresnap',e)}}   /* v4.13: TRAINING ROOM forces the defense and the play (trn.js) */
/* v1.50: with 30 seconds or less left in a half, or in the game, you can kick a field goal on any down (v2.62: the kick takes 5 seconds, it no longer ends the half or game by itself) */
function lateKick(){if(!G||G.ot)return null;const h=G.qLen*2;if(!G.half&&G.clock>h&&G.clock-h<=30)return'half';if(G.half&&G.clock>0&&G.clock<=30)return'end';return null}
function updCtl(){ /* v2.06: the old button row is gone; what is left is the work that happens when a moment changes. The DOM banner and the corner button follow the game state every frame (ghUpdate in p4.js). */
 const pre=G.mode==='presnap';
 if(!pre&&!GPZ.on){hpClose();xpClose()}
 if(!(pre||G.mode==='patchoice'||G.mode==='kickoff'))gpClose();
 try{if(OL.on)olBarSync()}catch(e){quiet('p2:updCtl',e)}}
let BN_PRE=0; /* v1.60: seconds to wait before a banner is shown, so a tackle or sack can be seen first */
function showBanner(t,sub,secs,fn,col,tc){G.mode='banner';
 let dl=null,bnx=false;if(RC_SHOW){RC_SHOW=false;if(G.recap&&engEmit('RECAP',{rc:G.recap,t,sub,col})===true)bnx=true;   /* v5.36: online (ol.js olRecapEv) packs it for the room */
 if(G.recap&&(dtIsOn()||OL.force)){OL.force=false;dl=rcLines(G.recap);if(dl.length)secs+=Math.min(1.5,.5*dl.length);else dl=null}} /* v1.98 PLAY RECAP: detail lines under the usual banner, only with PLAY DETAIL ON; up to 1.5 s more */
 G.bn={t,sub,left:secs,fn,col,pre:BN_PRE,dl,tc:!!tc,a:0};BN_PRE=0;updCtl();if(bnx)lkBN(G.bn);engEmit('BANNER',{t,tc:!!tc})}   /* v4.45: BANNER event (mq.js holds the top area) */ /* t2: the watching phone gets the same banner at the same moment */

/* ---------- snap ---------- */
function mkRoute(r,i){
 const side=r.y<20?-1:1,D=grnd(6,18);
 const t=pick(i===3?['flat','curl','out']:i===2?['go','out','in','curl','post','slant']:['go','curl','post','slant','in','go']);
 const C=(a,b)=>clamp(b,2,38);let pts=[],cont=true,x=r.x,y=r.y;
 const add=(dx,dy)=>{x+=dx;y=clamp(y+dy,2,38);pts.push({x,y})};
 if(t==='go')add(D+16,0);
 else if(t==='out'){add(D,0);add(0,side*8)}
 else if(t==='in'){add(D,0);add(0,-side*12)}
 else if(t==='curl'){add(D,0);add(-3.5,-side*1.5);cont=false}
 else if(t==='post'){add(D*.7,0);add(14,-side*7)}
 else if(t==='slant'){add(2,0);add(14,-side*8)}
 else{add(1,0);add(1,side*12)}
 r.path=pts;r.cont=cont;r.pi=0;r.route=t}
/* ---------- v3.20 RUN PLAYS AND PLAY ACTION (owner, Dec 10: "add some more run plays... maybe a draw play?") ----------
   A RUN play (library field run:{k,c,h}) is snapped with the RUN box on its carrier (G.rn, set by setRoutes: k, c, the hole already mirrored by FLIP, in game yards). The ball carrier starts toward the hole and follows it (runAuto) until the player steers or jukes (p.rn.own), then runnerStep is exactly as it always was.
   DIVE: the old run with a hole (the .3 s handoff wait stays). TOSS: no wait, the RB starts from a stand (TOSS_UP). DRAW: for DRAW_T the snap is a pass (dropback, assignDef, rushers, the sack clock, no throw, no pass attempt; the RB counts in protT); at DRAW_T the RB gets the ball; the rushers and the coverage keep their pass play for DRAW_REACT more, then everyone pursues. JET SWEEP: WR3 sprints at JET_SPD x his speed toward the QB, gets the ball at JET_T, and goes for the far hole. Blockers (route 'block') walk to the nearest defender and hold him BLK_HOLD seconds (blockStep). blockFree and protT are pass-only: a run snap never reaches them (the pass branch is skipped), and a DRAW skips blockFree so the linebacker stays on the RB.
   PLAY ACTION (pa:1): for PA_T no throw; the RB steps up and blocks; every linebacker, and any defensive back from the 3rd slot on who lines up within PA_NEAR yards of the line, steps toward the line for PA_FREEZE s (x PA_MORE after PA_RUNS or more of my runs this game, x PA_LESS after none; G.nrun counts my run snaps) instead of dropping or covering. Rushers are not touched. No random numbers except the blocks' hold time (run plays only). */
const TOSS_UP=.6,   /* #749: the back on a TOSS or STRETCH starts from a stand and is at full speed after TOSS_UP s (he was at once); so blocks on outside runs hold as long as any other (RBK.outH 1, was .7) */
 DRAW_T=.7,DRAW_REACT=.45,DRAW_HOLD=1.2,DRAW_REACT_B=.3,DRAW_HOLD_B=1.0,JET_SPD=1.05,JET_T=.35,RUN_PAUSE=.3,HOLE_NEAR=.7,BLK_HOLD=1.3,BLK_ENGAGE=1.0,RUN_PULL=.4,RUN_PULLR=7,PA_T=.4,PA_FREEZE=.6,PA_NEAR=8,PA_MORE=1.2,PA_LESS=.5,PA_RUNS=3,PA_STEP=2.4;
const unit=(dx,dy)=>{const d=Math.hypot(dx,dy)||1e-6;return[dx/d,dy/d]};
/* RUN BLOCKING (owner, Dec 11).
   runBlocks:
   - The 5 linemen take the box defenders (within RBK.box yards of the line and RBK.wide of the ball), defensive linemen first (RBK.dlp makes a lineman prefer them).
   - Each lineman takes only a defender within RBK.reach yards sideways of him; a spare lineman climbs to a linebacker.
   - On an OUTSIDE run (hole more than RBK.outY from the ball) the linemen block only the defensive line.
   - Then every receiver or back on a block route takes the nearest defender nobody has (the old rule).
   - The defender you steer (DEFENSE ONLY) is never blocked.
   blockStep:
   - A blocker walks to his man (a lineman at RBK.cl yd/s) and locks up within BLK_ENGAGE + RBK.eng.
   - Each block holds RBK.hold + (OL - their DEF) x RBK.olk +/- RBK.sp seconds, then:
     x RBK.inh if the defender is lined up within RBK.inR of the hole,
     x RBK.outH on an outside run,
     x RBK.lbH if he is not a defensive lineman.
   - While the block holds, the pair drifts AWAY from the hole (RBK.pushY yd/s, at most RBK.capY; none on an outside run) and back (RBK.pushX yd/s, at most RBK.capX): the lane opens.
   - When the block is lost, the defender is free after RBK.rec s. A blocked defender cannot tackle or chase (blkd, as before).
   Measured by the Bots chat on v3.65: claude/pixel-pigskin-prompt-run-blocking.md */
/* v5.25 RUN GAME (owner: 'yes, do the run game fixes'; claude/pixel-pigskin-run-game-findings-dec18.md): runs averaged about 3.2 yd at every level with almost no 10+ runs, because the run blocks let go fast (hold 1.7 s) and the back (8 + .3 x rating) was slower than every defender. RB_BASE 8 -> 8.5 (the back, the draw back and the SINGLE WING tailback) and RBK.hold 1.7 -> 2.0. Bots, levels 3 and 7, run plays: 3.2 -> about 4.1 yd. GAME CHECK run lab: median 2.7 -> 4.4 a carry. (9 and 2.2 tested first: STRETCH went to 9.9 a carry, a flag.) */
const RB_BASE=8.5;
/* v6.61 (#846) sp .35 -> 1.9: every block held 1.65 to 2.35 s, so no run was ever stopped (DIVE for 1 yd or less on 3 in 100) and none broke. Now some are lost at once and some hold long */
const RBK={"hold":2.15,"olk":0.1,"sp":1.9,"inh":0.6,"inR":0.93,"box":6,"wide":11,"pushY":0.8,"capY":1,"pushX":0.6,"capX":1,"cl":7.5,"dlp":3,"reach":3.5,"outY":5,"outP":0,"outH":1,"eng":0.3,"rec":0.15,"lbH":0.5,"lbP":1};
function runBlocks(p,skip){
 const l=G.los,hy=p.rn&&p.rn.hole?p.rn.hole.y:(skip?skip.y:G.qb.y),me=G.dfo&&G.dfo.sel,taken=new Set(),done=new Set(),pr=[];p.blk=[];p.hy=hy;
 let pull=null;if(p.rn&&p.rn.k==='wing'){for(const r of[G.recs[3],G.recs[1]])if(r){done.add(r);p.blk.push({b:r,d:null,st:-1,t:0,hold:0,py:0,px:0,ph:0})}}   /* v4.08 SINGLE WING: the fullback and the blocking back lead through the hole (pwLead) */
 if(p.rn&&(p.rn.k==='power'||p.rn.k==='wing')){const gs=G.ol.slice().sort((a,b)=>a.y-b.y);const g=[gs[1],gs[3]];pull=Math.abs(g[0].y-hy)>Math.abs(g[1].y-hy)?g[0]:g[1];done.add(pull);p.blk.push({b:pull,d:null,st:-1,t:0,hold:0,py:0,px:0,ph:0})}   /* v3.77 POWER: the guard farther from the hole pulls */
 const wg=p.rn&&p.rn.k==='wing',cy=wg?(G.qb.y+hy)/2:G.qb.y,out=!wg&&Math.abs(hy-G.qb.y)>RBK.outY,box=G.defs.filter(d=>d!==me&&!(p.opt&&p.opt.end===d)&&d.x-l<=RBK.box&&Math.abs(d.y-cy)<=RBK.wide&&(!out||G.dl.includes(d)));p.rout=out;   /* v4.08: SINGLE WING is a power run with lead blockers, not an outside run: the line blocks the box between the tailback and the hole */
 for(const b of G.ol)for(const d of box)if(b!==pull&&!done.has(b)&&Math.abs(b.y-d.y)<=RBK.reach)pr.push([Math.abs(b.y-d.y)+.6*Math.abs(b.x-d.x)+(G.dl.includes(d)?0:RBK.dlp),b,d]);
 pr.sort((a,b)=>a[0]-b[0]);
 for(const[,b,d]of pr){if(done.has(b)||taken.has(d))continue;done.add(b);taken.add(d);p.blk.push({b,d,st:0,t:0,hold:0,py:0,px:0})}
 const bl=G.recs.filter(r=>r.route==='block'&&r!==skip),q=[];
 for(const b of bl)for(const d of G.defs)if(d!==me&&!(p.opt&&p.opt.end===d))q.push([Math.hypot(b.x-d.x,b.y-d.y),b,d]);
 q.sort((a,b)=>a[0]-b[0]);
 for(const[,b,d]of q){if(done.has(b)||taken.has(d))continue;done.add(b);taken.add(d);p.blk.push({b,d,st:0,t:0,hold:0,py:0,px:0});b.blk=1}}
/* POWER and QB SNEAK (owner, Dec 11; Bots chat claude/pixel-pigskin-prompt-power-sneak.md) */
const WING_SNAP=0,WING_HOLD=2;   /* v4.08: SINGLE WING: the snap goes straight back, so the tailback starts with POWER's pause; the wall at the hole (double teams, two leads, the puller) holds its blocks 2x as long (a guess: an auto-run tailback then gains about what DIVE does, POWER a bit more) */   /* v4.08: SINGLE WING: the snap travels 5 yd, so the tailback starts a moment later than POWER */
const PW={pz:.35,ps:9,lr:3,qbs:5.5,sx:1.6,scap:1.6,sh:1.3,ch:.3,s0:.02,sn:.08,so:.03};
function pwLead(p,k,dt){const b=k.b,l=G.los,hy=p.hy;   /* POWER: the backside guard pulls: a step back, across to the hole, then up through it; he blocks the first free defender he meets there */
 const tx=k.ph===1?l+1.5:l-1.2;if(k.ph!==1&&Math.abs(b.y-hy)<.8)k.ph=1;
 steer(b,tx,hy,PW.ps,40,dt);mv(b,dt);
 if(k.ph===1||Math.abs(b.y-hy)<2.5){let best=null,bd=PW.lr;for(const d of G.defs){if(d.blkd||p.blk.some(q=>q.d===d))continue;if(d.x<b.x-.5)continue;const dd=Math.hypot(d.x-b.x,d.y-b.y);if(dd<bd){bd=dd;best=d}}
  if(best){k.d=best;k.st=0;k.lead=1}}}
/* v3.77: the factor on the QB's speed on a SNEAK: he churns at PW.ch past the line, and stops at the line on a stuff (runAuto and the steered runner both use it) */
const pwQB=(r,p)=>p&&p.rn&&p.rn.k==='sneak'&&r===G.qb?(p.stuff&&r.x>G.los-.4?0:r.x>G.los+.5?PW.ch:1):1;
/* READ OPTION (owner, Dec 11; Bots chat claude/pixel-pigskin-prompt-read-option.md). The read end is the last man on the line on the far side from the RB's hole; nobody blocks him.
   During the mesh (OPT.mesh s) the RB rides toward the hole, the QB holds, and the end crashes at the RB (chance OPT.pc, +/- OPT.psl when the line slants toward / away from the RB) or stays home on the keep lane.
   At the end of the mesh: KEEP (the player tapped the QB) = the QB runs for the keep lane outside the end; otherwise the RB has it.
   A crashing end who got the keep is OPT.cw s late; a home end who got the give is OPT.sw s late; on a keep the linebackers bit on the fake (wait OPT.flow).
   The blockers hold OPT.oh longer (the unblocked end is one less man to block) and push straight ahead.
   v3.81: when the read end is the defender I steer (DEFENSE ONLY), optStep does not move him; the crash is decided at the end of the mesh from where he went (1.5+ yards toward the RB's side).
   The computer's offense (DEFENSE ONLY) reads too: optAI keeps on a crash with OPT_AI(level) right, gives on a stay with the same chance. */
const PA_MAN=0;   /* v4.29 */
const OPT={mesh:.55,qbs:9.8,pc:.5,psl:.3,crs:1.6,sts:.6,rbm:.5,kout:2.5,flow:1.4,   /* v4.29: qbs 9.2 -> 9.8, flow 1 -> 1.4 (tuning Dec 13) */ kx:4,cw:.8,sw:.3,cin:0,oh:1.5,mine:1.5};
const OPT_AI=lv=>clamp(lv<=5?.6+(lv-1)*.0375:.75+(lv-5)*.03,.6,.9);   /* 60% at level 1, 75% at 5, 90% at 10 */
function optInit(p,rb,rn){const l=G.los,s=Math.sign(rn.hole.y-G.qb.y)||1;
 let end=null;for(const d of G.defs){if(d.x-l>2.6||Math.abs(d.y-G.qb.y)>11)continue;if(Math.sign(d.y-G.qb.y)!==-s)continue;if(!end||Math.abs(d.y-G.qb.y)>Math.abs(end.y-G.qb.y))end=d}
 if(!end){p.opt=null;return}
 let pc=OPT.pc;if(G.slant)pc+=G.slant===s?OPT.psl:-OPT.psl;
 const mine=!!(G.dfo&&G.dfo.sel===end);
 p.opt={end,rb,s,crash:G.optForce!=null?!!G.optForce:grnd(0,1)<clamp(pc,.05,.95),done:false,mine,y0:end.y,kh:{x:l+OPT.kx,y:clamp(end.y-s*OPT.kout,1,39)}};end.blkd=1;p.pz=OPT.mesh;
 if(G.dfo)p.opt.ai=grnd(0,1)}
function optStep(p,dt){const o=p.opt,e=o.end,rb=o.rb;
 if(p.t<OPT.mesh){steer(rb,p.rn.hole.x,p.rn.hole.y,rb.spd*OPT.rbm,30,dt);mv(rb,dt);
  if(!o.mine){if(o.crash)steer(e,rb.x+1,rb.y+o.s*OPT.cin,e.spdFull*OPT.crs,30,dt);else steer(e,G.los+.5,o.kh.y+o.s*.5,e.spdFull*OPT.sts,30,dt);mv(e,dt)}
  return}
 o.done=true;e.blkd=0;e.wait=0;
 if(o.mine)o.crash=(e.y-o.y0)*o.s>=OPT.mine;   /* my end: crashed if he moved 1.5+ yards toward the RB's side */
 if(G.dfo){const lv=(()=>{try{return DIFF()}catch(x){return 5}})(),right=o.ai<OPT_AI(lv);o.tap=right?o.crash:!o.crash}   /* the computer's QB reads */
 try{if(HNB.opt){hnGet().opt++;hnPut()}HNB.opt=false}catch(x){quiet('p2:optStep',x)}
 const keep=!!o.tap;o.keep=keep;if(keep&&o.crash)e.wait=OPT.cw;if(!keep&&!o.crash)e.wait=OPT.sw;
 if(keep){const q=G.qb;q.spd=OPT.qbs;q.rating=5;q.jk=0;if(S.names&&S.names.qb)q.nm=S.names.qb;p.runner=q;G.lb.forEach(d=>{d.wait=Math.max(d.wait,OPT.flow)});p.rn=Object.assign({},p.rn,{hole:o.kh,stage:'hole',own:false,k:'keep'})}}
/* the tap during the mesh: a run with p.opt that is not done; true when it took */
function optTap(){const p=G&&G.play;if(!p||!p.opt||p.opt.done||G.dfo)return false;p.opt.tap=true;return true}
/* v5.25 PASS POCKET CAP: above rating 1000 a ranked opponent's defense rating goes up .5 per 100 (rk.js rkBoost). It still makes the defenders faster, surer tacklers and better at picks, but in the pass rush (protection time and the line's hold) it counts only up to PROT_RK_CAP over 5 (rating 1100), so the pocket stays about as long as at rating 1100. Other games (league ratings) are unchanged. */
const PROT_RK_CAP=.5;const protDef=o=>rkOf()?Math.min(o.def,5+PROT_RK_CAP):o.def;
/* #763: a man told to block on a SCREEN goes to his man at the snap and blocks him once the ball is caught (a pass blocker close to the QB has a rusher, rushInit) */
function scrBlocks(p){for(const r of G.recs)r.sbd=null;if(!(REC_CP&&REC_CP.scr))return;const has=new Set((p.rs||[]).map(k=>k.b)),tk=new Set(G.rush);p.blk=[];p.hy=-9;p.sb=1;
 const q=[];for(const b of G.recs)if(b.route==='block'&&!has.has(b))for(const d of G.defs)if(!tk.has(d))q.push([Math.hypot(b.x-d.x,b.y-d.y),b,d]);q.sort((a,b)=>a[0]-b[0]);
 for(const[,b,d]of q)if(!b.sbd&&!tk.has(d)){tk.add(d);b.sbd=d;p.blk.push({b,d,st:0,t:0,hold:0,py:0,px:0})}}
function blockStep(p,dt){
 const R=RRT(),o=G.opp,hy=p.hy!=null?p.hy:20;
 for(const k of p.blk){if(k.st===-1){pwLead(p,k,dt);if(k.st===-1)continue}const{b,d}=k;
  if(k.st===0){const dd=Math.hypot(b.x-d.x,b.y-d.y);
   if(dd<=BLK_ENGAGE+RBK.eng){k.st=1;const inH=Math.abs(d.y-hy)<RBK.inR;k.inH=inH;k.hold=clamp((RBK.hold+(R.ol-o.def)*RBK.olk+grnd(-RBK.sp,RBK.sp))*(inH?RBK.inh:1)*(p.rout?RBK.outH:1)*(p.rn&&p.rn.k==='wing'?WING_HOLD:p.sb?.4:1)*(G.dl.includes(d)?(d.slm||1):RBK.lbH)*(p.rn&&p.rn.k==='power'&&!k.lead?PW.sh:p.opt?OPT.oh:1),.3,2.6);k.lb=!G.dl.includes(d);k.side=d.y>=hy?1:-1;b.vx=b.vy=0;d.vx=d.vy=0;d.blkd=1;d.lock=1;d.ldir=-1;b.lock=1;b.ldir=1}
   else{steer(b,d.x-.6,d.y,G.ol.includes(b)?RBK.cl:Math.max(b.spd||8,6),40,dt);mv(b,dt)}}
  else if(k.st===1){k.t+=dt;
   const pk=(p.rout?RBK.outP:1)*(k.lb?RBK.lbP:1)*(p.rn&&(p.rn.k==='sneak'||p.opt)?0:1),dy=Math.min(RBK.pushY*pk*dt,RBK.capY*pk-k.py),dx=p.rn&&p.rn.k==='sneak'?Math.min(PW.sx*dt,PW.scap-k.px):Math.min(RBK.pushX*dt,RBK.capX-k.px);
   if(dy>0){k.py+=dy;d.y=clamp(d.y+k.side*dy,.5,39.5);b.y=clamp(b.y+k.side*dy,.5,39.5)}
   if(dx>0){k.px+=dx;d.x+=dx;b.x+=dx}
   if(k.t>=k.hold){k.st=2;d.blkd=0;d.lock=0;b.lock=0;d.wait=RBK.rec}}}}
function jetStep(p,dt){
 const r=p.jet,q=G.qb,l=G.los;q.x=l-4.5;
 if(p.t>=JET_T){p.phase='run';p.runner=r;r.jk=0;r.inv=0;r.rating=r.sr!=null?r.sr:RRT().wr;p.rn.stage='hole';return}
 const[ux,uy]=unit(q.x-r.x,q.y-r.y),S=r.spd*JET_SPD;
 r.vx+=(ux*S-r.vx)*Math.min(1,dt*8);r.vy+=(uy*S-r.vy)*Math.min(1,dt*18);const B=RUN_BOOST*dt;r.x+=r.vx*B;r.y=clamp(r.y+r.vy*B,.2,39.8);
 return jetAfter(p,dt)}
function jetAfter(p,dt){
 if(p.blk)blockStep(p,dt);
 for(const r of G.recs)if(r!==p.jet&&!r.blk)routeStep(r,dt);
 if(p.phase!=='run')for(const d of G.defs)if(!d.blkd)pursue(d,p.jet,dt)}
/* v3.23 (the DRAW fix, found by the Bots chat on v3.21: with no input the RB stood still until DRAW_REACT was over, then every block ended at once and the linemen 5 yards away tackled him 2.4 yards behind the line, -1.8 yards a snap). Now: (1) the RB runs from the handoff at once (the pass-play window below calls runnerStep for him); DRAW_REACT only delays the defenders (the linebackers and the coverage keep playing pass for it), never the runner. (2) At DRAW_REACT every rusher who is still locked up with his lineman (not yet free, already closed on him) stays locked: the pair becomes a normal run block (p.blk, blockStep) held DRAW_HOLD seconds (x2: blockStep ticks twice a frame on a run snap, as it does on DIVE and the others) plus the same line-versus-defense edge and the same random spread as every run block. Rushers who had already beaten their man, the linebackers and the coverage pursue from DRAW_REACT as before. The run stoppers (family B: bear and goal line) do not bite on the fake: DRAW_REACT_B and DRAW_HOLD_B, so DRAW loses to them. */
function drawRelease(p){const R=RRT(),o=G.opp,held=new Set(),heldO=new Set();p.blk=p.blk||[];
 if(p.rs)for(const r of p.rs){const d=r.d,b=r.b;if(d.free||p.t<r.ta)continue;
  held.add(d);heldO.add(b);p.blk.push({b,d,st:1,t:0,hold:2*clamp((G.def&&G.def.fam==='B'?DRAW_HOLD_B:DRAW_HOLD)+(R.ol-o.def)*.1+grnd(-.3,.3),.5,2.2)});d.blkd=1;d.lock=1;d.ldir=-1;b.lock=1;b.ldir=1;d.vx=d.vy=0}
 for(const d of G.defs)if(!held.has(d)){d.lock=0;d.free=false}
 G.ol.forEach(x=>{if(!heldO.has(x))x.lock=0})}
function drawHand(p){

 const rb=p.dr.rb,R=RRT(),h=p.rn.hole;p.dr.hand=p.t;p.dr.rt=G.def&&G.def.fam==='B'?DRAW_REACT_B:DRAW_REACT;p.type='run';p.phase='run';p.runner=rb;rb.spd=RB_BASE+R.rb*.3;rb.rating=R.rb;rb.jk=0;rb.inv=0;p.pz=0;p.rn.stage='hole';
 const[ux,uy]=unit(h.x-rb.x,h.y-rb.y);rb.vx=ux*rb.spd*.4;rb.vy=uy*rb.spd*.4;
 for(const d of G.defs){d.spd=d.spdFull;d.wait=0}}
const runUp=p=>p&&p.rn&&p.rn.k==='toss'?Math.min(1,.3+.7*p.t/TOSS_UP):1;   /* #749: also when the player steers him */
function runAuto(rn,r,dt){
 const S=r.spd*(r.stumble>0?.5:1)*runUp(G.play)*(rn.k==='sneak'?(G.play.stuff&&r.x>G.los-.4?0:r.x>G.los+.5?PW.ch:1):1),h=rn.hole;let vx,vy;
 if(rn.stage==='hole'){const dx=h.x-r.x,dy=h.y-r.y,d=Math.hypot(dx,dy);if(d<HOLE_NEAR||r.x>h.x+1)rn.stage='up'}
 if(rn.stage==='hole'){const[ux,uy]=unit(h.x-r.x,h.y-r.y);vx=ux*S;vy=uy*S}else{vx=S;vy=0}
 r.vx+=(vx-r.vx)*Math.min(1,dt*8);r.vy+=(vy-r.vy)*Math.min(1,dt*18);
 const B=RUN_BOOST*dt;r.x+=r.vx*B;r.y+=r.vy*B}
/* v3.62: the RB can take a handoff only when he is lined up in the BACKFIELD at the snap: 3.5 yards or more behind the line and within 6 yards of the ball sideways
   (his real spot, after hash starts and FLIP; custom plays too). Otherwise a pass play is pass-only. */
function rbBack(){try{const r=G&&G.recs&&G.recs[3],q=G&&G.qb;if(!r||!q)return false;return r.x<=G.los-3.5+1e-6&&Math.abs(r.y-q.y)<=6+1e-6}catch(e){return false}}
let DVF=null;   /* v3.62: a plain run asked for on a play with a wide RB (the computer, a bot): it runs DIVE instead */
function snap(type){
 if(!G||G.mode!=='presnap')return;
 if(motBusy())return;   /* v4.48: the snap waits until the motion man is set (mo.js) */
 if(OL.on&&OL.wd)return; /* t2: the offense is on the field early; the snap waits for the defense's pick */
 G.sn=1; /* v2.46: the first snap has happened (the banner's down slot says KICKOFF until then) */
 let rn=null,pa=false;   /* v3.20: the called play is a RUN play (it always snaps as a run, so a bot's snap('pass') on it runs it) or a play-action pass; DEFENSE ONLY's opponent can call a run play too (dfo.js) */
 {const cp=G.fake?null:callPlay();REC_CP=cp||null;if(cp&&cp.run){if(!G.rn||G.rn.name!==cp.name)setRoutes();rn=G.rn;type='run'}else if(!G.dfo&&cp&&cp.pa&&type==='pass')pa=true;G.rn=rn||null}
 if(type==='run'&&!rn&&!G.fake&&!rbBack()){const dv=NFLC.find(q=>q.name==='DIVE');if(dv){DVF=dv;try{setRoutes();try{alignDef()}catch(e){quiet('p2:snap',e)}rn=G.rn}finally{DVF=null}G.rn=rn||null;REC_CP=dv}}
 /* #846: RUN tapped on a pass play had no hole and no lead man (1 yd or less on 31 in 100): now it is DIVE's handoff from where the men stand, 2.5 yd to the back's side */
 if(type==='run'&&!rn&&!G.fake&&rbBack()){const rb=G.recs[3],hy=clamp(G.qb.y+(rb.y>G.qb.y+1?1:-1)*2.5,2,38);rn=G.rn={name:'RUN',k:'dive',c:3,hole:{x:G.los+1,y:hy},hy0:hy,g:null};rb.path=[{x:G.los+1,y:hy},{x:G.los+1+RUN_UP,y:hy}];rb.cont=true;rb.pi=0;rb.route='run'}   /* v3.62: never a handoff to a wide RB: DIVE instead (the only plain-run caller left is a bot or a test; the computer's own runs are run plays, dfo.js) */
 if(!G.dfo&&!G.fake){hnSnap(type);callSnap(type);try{tutMove(type==='run'?'run':'snap')}catch(e){quiet('p2:snap',e)}memAdd(type);if(type==='run')G.nrun=(G.nrun|0)+1}G.lh=null;
 /* v3.76 SLANT: who guesses the side this snap. DEFENSE ONLY: my chip (already in G.slant). Online: the defense phone's call (OL.sl). Otherwise the computer's defense reads my last runs (sl.js slantPick). */
 if(G.fake)G.slant=0;else if(G.dfo)G.slant=G.slant|0;else if(G.slantForce!=null)G.slant=G.slantForce|0;else if(OL.on)G.slant=OL.sl|0;else G.slant=0;   /* #834: the computer's line no longer guesses a side (slantPick): it changed nothing */
 if(!G.dfo&&rn&&rn.hole&&G.qb){(PC.rsd=PC.rsd||[]).push(slSide(rn.hole.y,G.qb.y));PC.rsd=PC.rsd.slice(-3)} /* v3.28: a fake field goal is not in the suggestions or the defense's play memory */ /* v2.56: remember this snap for the defense lean (df.js); the hint is gone at the snap */
 const R=RRT(),o=G.opp,l=G.los;
 const ro=RO(),wrB=i=>7.6+.34*ro.wr[i].spd,teB=7.6+.34*ro.te.spd,wrS=(wrB(0)+wrB(1)+wrB(2)+teB)/4,pm=G.pat?.9:1,dsp=(8+o.def*.34)*DEF_BOOST*dSpd();G.wrS=wrS; /* v1.46: wrS is the average speed of the four receivers */
 G.recs.forEach((r,i)=>{r.cat=i===3?R.rb:i===4?ro.te.cat:ro.wr[i].cat;r.sr=i===3?R.rb:i===4?ro.te.spd:ro.wr[i].spd}); /* v1.45: defenders are 10% slower on the two-point try */
 for(const d of G.defs){d.slm=1;d.sly=null;d.skill=grnd(.95,1.04);d.delay=grnd(.12,.38)*dReact();d.spdFull=dsp*d.skill*pm;d.spd=d.spdFull;d.blkd=0;d.burn=0;d.cu=null;d.chs=DSPD_ROLE[d.k]||1}
 dspdBurn();   /* v5.08 (owner, Dec 16): speeds by role + one burner DB, see dspdBurn */
 const dr=!!rn&&rn.k==='draw',asPass=type==='pass'||dr;   /* v3.20: a DRAW plays as a pass for DRAW_T */
 if(G.roP>0){G.clock=Math.max(0,G.clock-G.roP);G.roP=0}   /* v3.60: the rest of the run-off at the snap (the total per play is unchanged) */
 const p=G.play={type:asPass?'pass':type,t:0,phase:'back',thrown:false,tgt:null,ball:null,runner:null,T:0};G.ro=0;G.rev=null;G.recap=null;RC_SHOW=false;OL.rcPend=null;G.bullet=false;
 if(asPass){
  G.recs.forEach((r,i)=>{r.spd=(i===3?8+R.rb*.3:i===4?teB*.93:wrB(i))+grnd(-.35,.35)});
  for(const d of G.defs)d.spd=d.spdFull/DEF_BOOST*(DSPD_ROLE[d.k]||1)*COV_K;   /* #716: his OWN speed (rating, level, roll, position); COV_K: before the throw he reads and turns */ /* v1.90: slightly slower than the offense until the catch; v1.74: on a pass play every defender runs at exactly the receivers' speed until the catch (no skill roll, difficulty or two-point slowdown; a man defender uses his own receiver's speed below) */
  p.T=clamp(2.34+(R.ol-protDef(o))*.273+grnd(-.39,.39),1.56,5.07);   /* v5.25 (owner: 'make sure the pocket doesn't get too tight at higher levels'): protDef caps the ranked HALL OF FAME boost's part in the pass rush */
  p.Tz=p.T/clamp(2.34+(R.ol-protDef(o))*.273,1.56,5.07);
  const rb0=G.recs[3],rr0=rb0.route;if(dr)rb0.route='block';   /* v3.20: on a DRAW the RB counts as a blocker in protT during the fake */
  G.fake?fakeAssign():assignDef();try{motSnap()}catch(e){quiet('p2:snap',e)}
  if(CREL_ON&&!dr&&!G.fake&&G.poss==='me'&&!(REC_CP&&REC_CP.scr)){const rb=G.recs[3];if(rb&&!rb.hot&&rb.route!=='block'&&rb.route!=='screen'&&Math.abs(rb.y-G.qb.y)<=7&&G.rush.length>5+protBl().length){rb.route='block';rb.crel=1;rb.path=[];rb.pi=0;rb.cont=false}}   /* #738: he stays in only when there is a rusher for him (more of them than the other blockers), and then he has no route; else he runs it and his man stays with him; a back the player made HOT or who lines up wide (EMPTY) always goes. v4.62 (Bots #162): automatic RB check-release: before, he stayed when any LB / DB rushed; before protBl so protT counts him; no draw. v4.80 (Bots #180): never on a screen play (play.scr, pd.js): the screen's target runs his route */
  p.pbl=protBl();p.T*=protT()*dSack()*(G.home===true?1.05:G.home===false?.93:1);if(dr)rb0.route=rr0;
  if(G.slant){p.T+=SLANT.pass;G.dl.forEach(d=>{d.slm=1;d.sly=clamp(d.y+G.slant*SLANT.dy,.5,39.5)})}   /* v3.76: a slant is a run guess: the line has to recover against a pass */ /* v1.56: the crowd: a little more time at home, less on the road */
  qpSnap(p);rushInit(p);try{PIQ.rushFix(p)}catch(e){quiet('p2:rush',e)}scrBlocks(p);try{orsSnap(p)}catch(e){quiet('p2:snap',e)}try{robSnap(p)}catch(e){quiet('p2:snap',e)}try{dbSnap(p)}catch(e){quiet('p2:snap',e)}try{dmSnap(p)}catch(e){quiet('p2:snap',e)}   /* v4.10: the robber (rob.js) */   /* v4.09: automatic HOT vs the blitz (ors.js) */ /* v1.87: every rusher is paired with a lineman; the first one to win his block gets to the QB about p.T seconds in, on average */
  if(!dr)G.st.att++;   /* v3.20: a DRAW is not a pass attempt */
  if(dr){p.dr={rb:rb0,hand:0};p.rn=rn;rn.stage='hole';p.ci=3}
  if(pa){p.pa=1;const m=(G.nrun|0)>=PA_RUNS?PA_MORE:(G.nrun|0)===0?PA_LESS:1;p.fzT=PA_FREEZE*m;
   p.fz=new Set([...G.lb,...G.db.filter((d,i)=>i>=2&&d.x0-l<=PA_NEAR)].filter(d=>!G.rush.includes(d)))}   /* the freeze: every LB and a near safety that is not rushing */
 }else{
  const ci=rn?rn.c:3,rb=ci<0?G.qb:G.recs[ci];
  if(ci<0&&rn&&rn.k==='wing'){rb.nm=S.names.qb;rb.spd=RB_BASE+R.rb*.3;rb.rating=R.rb}   /* v4.08: SINGLE WING's tailback: the QB carries at a back's speed, no stuff roll */
  else if(ci<0){rb.nm=S.names.qb;rb.spd=PW.qbs;rb.rating=5;const na=G.defs.filter(d=>Math.abs(d.y-G.qb.y)<3.5&&d.x-G.los<4).length;p.na=na;p.stuff=grnd(0,1)<clamp(PW.s0+PW.sn*na+(G.opp.def-R.ol)*PW.so,.03,.45)}else if(rn&&ci===2){rb.spd=wrB(2);rb.rating=rb.sr}else{rb.spd=RB_BASE+R.rb*.3;rb.rating=R.rb}
  if(rn){p.rn=rn;rn.stage='hole';p.ci=ci;p.pz=rn.k==='toss'||rn.k==='sneak'?0:rn.k==='power'?PW.pz:rn.k==='wing'?PW.pz+WING_SNAP:RUN_PAUSE}
  if(rn&&rn.k==='jet'){p.jet=rb;p.phase='jet'}else{p.runner=rb;p.phase='run'}
  if(rn&&rn.k==='read')optInit(p,rb,rn);   /* v3.81 READ OPTION */
  rb.jk=0;
  G.recs.filter(r=>r!==rb).forEach(r=>{r.spd=wrS*.9;r.pi=0;if(!rn){r.path=[{x:r.x+40,y:r.y}];r.cont=true}});   /* v3.20: on a run play a receiver runs the route as drawn; a blocker has none */
  const D=G.def,hold=clamp(1.1+(R.ol-protDef(o))*.14+grnd(-.3,.5),.4,2.4);
  G.dl.forEach(d=>{d.wait=hold+grnd(-.15,.25)});G.lb.forEach(d=>{d.wait=d.delay+D.lbw});G.db.forEach(d=>{d.wait=d.delay+D.dbw});
  if(rn){   /* v3.20: the carrier starts toward the hole; blockers take the nearest defender; a DB near a receiver who runs a real route waits RUN_PULL longer */
   const h=rn.hole,[ux,uy]=unit(h.x-rb.x,h.y-rb.y),k=rn.k==='toss'?.3:rn.k==='jet'?JET_SPD:.5;rb.vx=ux*rb.spd*k;rb.vy=uy*rb.spd*k;
   /* SLANT (owner, Dec 11): the line steps toward G.slant. A run to the slant side meets a line that penetrates (blocks hold x SLANT.into);
      a run away from it finds the line slanted out of the play (x SLANT.away) and the linebackers a step late (+SLANT.lbw s). A run at the ball's y has no side. */
   {const sd=slSide(rn.hole.y,G.qb.y),into=G.slant&&sd===G.slant,away=G.slant&&sd===-G.slant;p.sli=into?1:away?-1:0;
    G.dl.forEach(d=>{d.slm=into?SLANT.into:away?SLANT.away:1;d.sly=G.slant?clamp(d.y+G.slant*SLANT.dy,.5,39.5):null});
    if(away)G.lb.forEach(d=>{d.wait+=SLANT.lbw})}
   runBlocks(p,rb);
   const rt=G.recs.filter(r=>r!==rb&&r.route!=='block'&&r.route!=='run');
   for(const d of G.db)if(rt.some(r=>Math.abs(r.y-d.y)<=RUN_PULLR))d.wait+=RUN_PULL}
  else runBlocks(p,rb);   /* v4.41 (#95, owner: "oline just stands there"): a handoff with no called run (RUN tapped on a pass play) gets run blocks too; the hole is the RB's lane (runBlocks falls back to his y); the DL wait is already set above */
 }
 engEmit('SNAP',{type});G.mode='live';updCtl();if(OL.on)lkSnapEv();try{pcsSnap(type)}catch(e){quiet('p2:snap',e)}try{usgSnapOwn()}catch(e){quiet('p2:snap',e)}try{usgSlant()}catch(e){quiet('p2:snap',e)}G.slant0=G.slant|0;G.slant=0;if(OL.on)OL.sl=0;peSnap(type)}   /* v5.41 (#331): the PLAY SETUP and the play engine's start (pe.js) */ /* v3.76: the slant never carries over */ /* v3.33: the game recorder (rec.js) only reads */

/* ---------- movement helpers ---------- */
function steer(e,tx,ty,max,acc,dt){
 const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1e-6,sp=Math.min(max,d*6),a=acc*dt;
 e.vx+=clamp(dx/d*sp-e.vx,-a,a);e.vy+=clamp(dy/d*sp-e.vy,-a,a)}
const mv=(e,dt)=>{e.x+=e.vx*dt;e.y=clamp(e.y+e.vy*dt,.2,39.8)};
const EL_BACK=-9.6,RT_END=109.5,CREL_ON=true;   /* CREL_ON: the automatic RB check-release at the pass snap (v4.62) */   /* the end line is 110 */
function routeStep(r,dt){
 if(typeof orsStep==='function')orsStep(r,dt);   /* v4.09: sit in the hole, option reads (ors.js) */
 const pt=r.path[r.pi];
 if(pt){const tx=Math.min(pt.x,RT_IN),dx=tx-r.x,dy=pt.y-r.y,d=Math.hypot(dx,dy);   /* v4.58 (shake-out #154): a route stops 2 yd inside the end line (RT_IN, #706; it was on it), so near the goal line nobody runs out the back of the end zone */
  if(d<.6){r.pi++;if(!r.path[r.pi]&&r.dn==null)r.dn=Math.max(...r.path.map(a=>a.x));   /* #721: his own route is done, and how deep it went; what is added below or in ors.js is not his route any more */
   if(!r.path[r.pi]&&r.cont&&tx<RT_IN){const a=r.path[r.pi-1],b=r.path[r.pi-2]||{x:r.x0,y:r.y0};let ux=a.x-b.x,uy=a.y-b.y;const L=Math.hypot(ux,uy)||1;r.path.push({x:a.x+ux/L*60,y:clamp(a.y+uy/L*60,1,39)})}}
  else{const a=40*dt;r.vx+=clamp(dx/d*r.spd-r.vx,-a,a);r.vy+=clamp(dy/d*r.spd-r.vy,-a,a)}}
 else{r.vx*=.85;r.vy*=.85}
 mv(r,dt)}
let CU=1.05,CU_R=8;   /* v4.47 (#115): chasers catch up a little */
/* v5.08 (owner, Dec 16, from Henry's v5.05 games: three 75+ yd catch-and-runs where every chaser trailed straight behind at the runner's speed for 50 yards).
   SPEEDS BY ROLE: in the open field (the runner PUR_OPEN yd past the line) a chaser runs DSPD_ROLE x his speed (d.chs): linemen slower, linebackers a little slower,
   DBs a little quicker; at the line, in coverage and in the rush nothing changes. One DB each snap is the BURNER (the DB with the best roll of the day, d.burn=1): DSPD_BURN x more,
   fast enough to run a runner down from behind. No random draws are added (the burner is picked from the skill rolls already made).
   PURSUIT ANGLES: a chaser aims where he can meet the runner (the intercept point of a runner who keeps going, bent PUR_GOAL toward the goal line), at most PUR_TMAX s
   ahead, instead of trailing behind him; within PUR_NEAR yd he goes at the runner as before. A chaser who is not faster than the runner keeps the old short lead. */
let DSPD_ROLE={DL:.92,LB:.98,DB:1.02},DSPD_BURN=1.07,PUR_OPEN=2,PUR_GOAL=.3,PUR_TMAX=1.6,PUR_NEAR=2,PUR_ON=true;
function dspdBurn(){let b=null;for(const d of G.defs)if(d.k==='DB'&&(!b||d.skill>b.skill))b=d;if(b){b.chs*=DSPD_BURN;b.burn=1}}
function purAim(d,r,sp,dd,bh){
 const old=Math.min(dd/sp,bh?.7:1.2)*.85;
 if(!PUR_ON||dd<PUR_NEAR)return[r.x+r.vx*old,r.y+r.vy*old];
 {const w=PIQ.chase(d,r,sp);if(w)return w}
 const rs=Math.hypot(r.vx,r.vy),vx=r.vx*(1-PUR_GOAL)+rs*PUR_GOAL,vy=r.vy*(1-PUR_GOAL),rx=r.x-d.x,ry=r.y-d.y,a=vx*vx+vy*vy-sp*sp,b=2*(rx*vx+ry*vy),c=rx*rx+ry*ry;
 if(a>-.01)return[r.x+r.vx*old,r.y+r.vy*old];   /* not faster than the runner: the old chase */
 const t=Math.min(PUR_TMAX,(-b-Math.sqrt(Math.max(0,b*b-4*a*c)))/(2*a));
 return[r.x+vx*t,r.y+vy*t]}
/* v6.73 (#904): the ball is in the air: who can be at the spot in time runs there; who can't takes the angle on the man who catches it. Until then a late safety ran to the spot and ended up BESIDE the man, and the
   underneath men went on with their zone while the ball was in the air (claude/pixel-pigskin-cause-pixel-ball-in-the-air.md) */
function airAim(d,p,sp){const L=p.land,b=p.ball,tl=b?Math.max(0,b.dur-b.t):0,r=p.trks&&p.trks[0];if(!r||dst(d,L)<=sp*tl+1)return[L.x,L.y];
 const v=r.spd*RUN_BOOST;let t=tl;for(;t<tl+2.5;t+=.05){const x=L.x+v*(t-tl);if(Math.hypot(x-d.x,L.y-d.y)<=sp*tl+(d.spdFull||sp)*(t-tl)+1)break}
 return[Math.min(DF_IN,L.x+v*(t-tl)),L.y]}
function pursue(d,r,dt){
 if(d.cool>0)d.cool-=dt;
 if(d.stun>0){d.stun-=dt;d.vx*=.9;d.vy*=.9;mv(d,dt);return}
 if(d.wait>0){d.wait-=dt;steer(d,d.x+.5,d.y+clamp(r.y-d.y,-1,1)*2,2.2,15,dt);mv(d,dt);return}
 const dd=dst(d,r),bh=d.x<r.x-.5,sp=d.spd*(bh&&dd<CU_R?CU:1)*(r.x>(G.los||0)+PUR_OPEN?(d.chs||1):1);   /* v5.08: the role speed (chs, burner included) counts once the runner is PUR_OPEN yd past the line, in the open field */   /* v4.47 (Bots #115): a chaser behind the runner and within CU_R yd runs CU x; level or ahead, a fuller intercept point */
 const[ax,ay]=purAim(d,r,sp,dd,bh);steer(d,ax,ay,sp,32,dt);mv(d,dt)}   /* v5.08: the pursuit angle (purAim) */
/* v2.92: R2 = the extra numbers of the gameStats record (field r2), my hand-played offense only, counted at spots that already exist: the throw (hold time, deep attempts), the catch (deep completions), the end of a pass play (air yards, YAC, 20+ and 40+ plays, the longest) and a missed tackle. air = yards from the line to the catch spot, yac = the rest of the gain, so air + yac = the pass yards the game counts. G.r2 is saved with a mid-game snapshot (gs.js GS_PLAIN). */
const r2new=()=>({air:0,yac:0,da:0,dc:0,b20:0,b40:0,lg:0,mt:0,hs:0,hn:0});
const r2g=()=>G.r2||(G.r2=r2new());
function r2Comp(gain,ctx){const q=r2g(),ct=ctx!=null,air=ct?Math.round(ctx-G.los):0;q.air+=air;q.yac+=gain-air;   /* v5.41 (#331): ctx = the catch spot x from the PLAY RESULT (null: no catch), no longer read from the live play */
 if(ct){if(gain>=20)q.b20++;if(gain>=40)q.b40++;if(gain>q.lg)q.lg=gain}}
const TK={a:0,s:0}; /* tackle attempts and makes, for testing */
function tackled(r){
 if(r.inv>0)return false;
 const near=G.defs.filter(d=>d.stun<=0&&dst(d,r)<1.4).length;
 for(const d of G.defs)if(d.stun<=0&&d.cool<=0&&!d.blkd&&d.wait<=0){
  /* v1.45: a defender who has gotten behind the runner can dive and wrap him up from up to 1.9 yards away (a bit less sure than a head-on tackle); v1.60: better tacklers: longer reach, higher chance */
  const dd=dst(d,r),behind=d.x<r.x-.15,reach=behind?2.0:1.0;
  if(dd>=reach)continue;
  let pt=clamp(.83+(G.opp.def-5)*.045-(r.rating-5)*.03+(near-1)*.1,.3,.99); /* v2.99: base .77 to .83 (about 1 try in 6 missed at level 5 against an average runner, was about 1 in 4) */ /* v1.62: base .66 to .77 (the bot measured 60% of attempts made at .66, about 75% now) */
  if(dd>=.95)pt*=.88;
  if(r.jk>0)pt*=clamp(.7-(RRT().rb-5)*.03,.5,.8); /* v3.01: a juke lowers the tackle chance for .5 s (about 58% instead of 83% at level 5 against an average back); no stun, no untouchable time */
  if(G.play&&G.play.fcx===undefined)G.play.fcx=d.x;TK.a++;if(window.__TKA)window.__TKA(pt,d);if(grn()<pt){TK.s++;if(window.__TKS)window.__TKS();if(G.play)G.play.tk=d;tackleAnim(r,d);return true}   /* v3.93: the Bots' tackle hooks (__TKA, __TKS) are built in, since the roll is grn() now. bot13.js still patches the old text, kept here so its patch point stays found (it then changes only this comment): TK.a++;if(Math.random()<pt){TK.s++; */
  r2g().mt++;if(G.play)G.play.mst=(G.play.mst|0)+1;d.cool=1;d.stun=dd>=.95?.7:.45;r.stumble=dd>=.95?0:.4;d.miss=0;d.mdir=Math.sign(r.x-d.x)||1;if(dd<.95)engEmit('BROKEN_TACKLE',{mine:true,x:r.x,y:r.y})}
 return false}
/* v1.60: tackle poses. The runner falls away from the tackler, the tackler and anyone within 1.8 yards dive toward him; the poses run on the draw clock (drawP) */
function tackleAnim(r,d){
 r.fall=0;hitGo(r);r.fdir=Math.sign(r.x-d.x)||1;
 for(const e of G.defs)if(e===d||(dst(e,r)<1.8&&e.stun<=0)){e.dive=0;e.ddir=Math.sign(r.x-e.x)||r.fdir}}
function sackAnim(q){
 q.fall=0;hitGo(q);q.fdir=-1;let n=0;
 for(const d of G.rush){if(n++>3)break;d.dive=0;d.ddir=Math.sign(q.x-d.x)||-1}}
function juke(){
 if(!G||G.mode!=='live'||!G.play||!G.play.runner)return;
 const r=G.play.runner;if(r.jcd>0)return;r.jcd=1.1;engEmit('JUKE_TRY');
 let near=null;
 for(const d of G.defs){if(dst(d,r)<4&&d.stun<=0){if(!near||dst(d,r)<dst(near,r))near=d}}

 r.jk=.5;if(near)r.y=clamp(r.y+(r.y>=near.y?1.0:-1.0),.5,39.5); /* v3.01: no stun loop, no untouchable time; sidestep 1.0 yard */engEmit('JUKE',{x:r.x,y:r.y})}

/* ---------- live play ---------- */
/* ---------- v1.87 pass rush against the line. Each rusher is paired with a lineman and the two lock up (drawn leaning into each other, the lineman pushed back a little as the rusher wins).
   The longer the play lasts the better each rusher's chance to win: the chance of winning per second grows in step with the time (a Rayleigh clock), and the numbers are set so that the FIRST
   rusher to get through reaches the QB at the sack timer p.T on average (p.T already holds the O-line rating, defense rating, rusher count, difficulty and home or away).
   A rusher's win time is drawn once at the snap from that clock; the pressure bar shows the closest rusher's progress. ---------- */
/* v4.93 (#208, owner: 'the QB should move'): CALLED ROLLOUTS AND BOOTLEGS. A play can carry qp:{k:'roll'|'boot',s:+1|-1} (s = the side in field y, +1 toward y 40; FLIP mirrors it, pc.js flipPlay).
   ROLL: after the snap the QB runs from his spot to ROLL.depth yards behind the line and ROLL.wide yards outside the tackle on side s, arriving at ROLL.t s, then sets there.
   BOOT: the play-action fake first (BOOT.fake s, a BOOT.step-yard step toward the other side), then the same run to side s.
   The QB's spot is live (G.qb.x / y every frame, G.qb.mv while he is still moving), so a later free-scramble job can drive the same object. He never crosses the line.
   Throwing on the move: QMISS.run yards of extra scatter while he is moving, QMISS.cross when the throw goes back across his body (to the other side of him); none once he is set.
   The rush (rushInit): rushers on the far side win QRUSH.far s later; an edge rusher on the roll side (outside the tackle) QRUSH.edge s sooner. Free rushers already chase the QB's real spot (rushStep). */
const ROLL={depth:7,wide:8,t:1.6},BOOT={fake:.5,step:1,t:1.6,sold:.15},QMISS={run:.5,cross:1.2},QRUSH={far:.6,edge:-.4,edgeOut:.5,lead:.6};   /* edge: an edge rusher (outside the tackle by edgeOut) on the roll side is blocked like the others, but beats his man .4 s sooner (#795: he was left alone and free after .45 s, a number from when a free man braked at a moving QB; since #716 he always got there); lead: free rushers aim this far ahead of a moving QB */
/* #813: BOOTLEG's fake fools the men up front on the boot side, and it is worth what you have run before in this game (G.nrun, as PA_RUNS): no run yet = the end still beats his man half of QRUSH.edge sooner; 1 or 2 = no sooner than in the pocket; PA_RUNS or more = all of them BOOT.sold s later. */
function qpSnap(p){p.qp=null;p.sc=null;try{QS.mx=QS.my=0;QS.aim=false}catch(e){quiet('p2:qpSnap',e)}   /* v4.94: a new snap forgets the last scramble input (qs.js) */
 const qp=G.qp,q=G.qb;if(!qp||!q)return;const l=G.los,by=20+BD(),s=qp.s>0?1:-1,boot=qp.k==='boot',t0=boot?BOOT.fake:0;
 const fx=q.x0-.5,fy=boot?clamp(q.y0-s*BOOT.step,3,37):q.y0;
 p.qp={k:qp.k,s,by,t0,t1:t0+(boot?BOOT.t:ROLL.t),fx,fy,ex:l-ROLL.depth,ey:clamp(by+s*(2*OL_SP+ROLL.wide),3,37),x0:q.x0,y0:q.y0};
 const tk=by+s*2*OL_SP;p.qp.ids=G.recs.map((r,i)=>{const pa=r.path||[],e=pa[pa.length-1];return r.route!=='block'&&e&&Math.sign(e.y-by)===s?i:-1}).filter(i=>i>=0);p.qp.tk=tk}
function qpStep(p,q,dt){const Q=p.qp,t=p.t,ox=q.x,oy=q.y;
 if(t<Q.t0){const u=clamp(t/Q.t0,0,1);q.x=Q.x0+(Q.fx-Q.x0)*u;q.y=Q.y0+(Q.fy-Q.y0)*u}
 else{const u=clamp((t-Q.t0)/(Q.t1-Q.t0),0,1),e=u*u*(3-2*u),sx=Q.t0>0?Q.fx:Q.x0,sy=Q.t0>0?Q.fy:Q.y0;q.x=sx+(Q.ex-sx)*e;q.y=sy+(Q.ey-sy)*e}
 q.x=Math.min(q.x,G.los-1);q.mv=t<Q.t1;if(dt>0){q.vx=(q.x-ox)/dt;q.vy=(q.y-oy)/dt}}
const qpPath=pl=>{try{if(!pl||!pl.qp)return null;const s=pl.qp.s>0?1:-1,boot=pl.qp.k==='boot',y0=20,pts=[{x:FM.qb[0],y:y0}];if(boot)pts.push({x:FM.qb[0]-.5,y:y0-s*BOOT.step});pts.push({x:-ROLL.depth,y:y0+s*(2*OL_SP+ROLL.wide)});return pts}catch(e){return null}};   /* for the pre-snap dashed QB arrow (drawing): x yards from the line, y field y with the ball at 20 */
const RSH={eng:.25,floor:.38,trav:.60,push:1.5,cal:1,cap:2.2,lead:1.1}; /* eng = seconds to get to the lineman, floor = no block is lost sooner than this after the lock-up, trav = about how long the winner needs to reach the QB, cap = latest win as a multiple of p.T */
const BLZ={man:2,back:1.7};
function rushInit(p){
 const n=G.rush.length;G.ol.forEach(o=>{o.bx=o.x;o.by=o.y;o.lock=0;o.pb=0});
 if(!n){p.rs=null;return}
 const f=RSH.floor,by=G.qb?G.qb.y:20,pb=(p.pbl||[]).filter(o=>o.route==='block'),bl=[...G.ol,...pb],used=new Set(),L=[],un=[];
 for(const o of pb){o.bx=o.x;o.by=o.y;o.lock=0;o.pb=0}
 /* #732: one blocker, one rusher, from the inside out (a back or tight end takes one only after the linemen); who is left over is not blocked */
 for(const d of G.rush.slice().sort((a,b)=>Math.abs(a.y0-by)-Math.abs(b.y0-by))){let b=null,bd=99;for(const o of bl){if(used.has(o))continue;const q=Math.abs(o.by-d.y0)+(G.ol.includes(o)?0:20);if(q<bd){bd=q;b=o}}
  if(!b){un.push(d);continue}used.add(b);const dist=Math.hypot(d.x0-(b.bx+RSH.lead),d.y0-b.by);L.push({d,b,ta:Math.max(RSH.eng,dist/Math.max(6,d.spd||8))})}   /* ta: when he gets to his blocker */
 L.sort((a,b)=>a.d.y0-b.d.y0);
 /* the pace: each rusher's win time is ta + s * sqrt(-2 ln U) (never sooner than the floor), and s is solved so that the FIRST win comes (p.T - trav) seconds in on average */
 /* #823: a blitz is more than one more man. The pace s is set by FOUR men (the line, padded to four), so a man more makes the first win come sooner by himself; and who comes and who blocks him counts (NFL 2021, wins per snap, claude/pixel-pigskin-pc-pass-rush-nfl-dec23.md): a linebacker or back who blitzes BLZ.man times as often as a lineman, against a back or tight end BLZ.back times. Before, s was set by all who came: six men took as long as five, a blitz .2 s less than four. */
 const own=L.filter(r=>G.dl.includes(r.d)),ref=L.length<4?L.slice():own.slice(0,4);while(L.length>=4&&ref.length<4)ref.push(own[0]||L[0]);for(const r of L)r.h=(G.dl.includes(r.d)?1:BLZ.man)*(G.ol.includes(r.b)?1:BLZ.back);
 const target=Math.max(RSH.eng+f+.05,(p.T-RSH.trav)*RSH.cal),K=240,U=Array.from({length:K},()=>ref.map(()=>Math.sqrt(-2*Math.log(Math.max(1e-4,grn())))));
 const avg=s=>{let m=0;for(const u of U){let b=99;for(let i=0;i<ref.length;i++){const w=ref[i].ta+Math.max(f,s*u[i]);if(w<b)b=w}m+=Math.max(b,RSH.eng+f)}return m/K};
 let lo=.05,hi=12;for(let i=0;i<26;i++){const s=(lo+hi)/2;if(avg(s)>target)hi=s;else lo=s}const sc=(lo+hi)/2;
 p.rs=L.map((r,i)=>{const u=Math.sqrt(-2*Math.log(Math.max(1e-4,grn()))),w=Math.min(Math.max(sc*u/Math.sqrt(r.h),f),Math.max(f+.2,p.T*RSH.cap-r.ta));
  r.d.lock=0;r.d.rsi=i;r.d.free=false;
  return Object.assign(r,{tb:r.ta+w,w,off:(grn()-.5)*.3,ph:grn()*6.3})});
 for(const d of un){d.lock=0;d.free=true;p.rs.push({d,b:null,ta:0,tb:0,w:0,off:0,ph:0})}
 if(p.qp){const Q=p.qp;for(const r of p.rs){const sd=Math.sign(r.d.y0-Q.by)||0;if(sd===-Q.s)r.tb+=QRUSH.far;else if(sd===Q.s){const e=Math.abs(r.d.y0-Q.by)>2*OL_SP+QRUSH.edgeOut,n=G.nrun|0;if(Q.k==='boot'){if(n>=PA_RUNS){if(r.b)r.tb+=BOOT.sold}else if(e&&!n)r.tb=Math.max(.3,r.tb+QRUSH.edge/2)}else if(e)r.tb=Math.max(.3,r.tb+QRUSH.edge)}}}}   /* v4.93 (#208): the roll changes the rush clock: far side later, a roll-side edge rusher sooner */
/* one frame of the rush; returns true when a free rusher has reached the QB */
function rushStep(p,q,dt){
 let hit=false,k=0;const t=p.t;
 for(const r of p.rs){const d=r.d,b=r.b;
  if(!d.free&&t>=r.tb){d.free=true;d.lock=0;b.miss=0;b.mdir=Math.sign(q.y-b.y+.01)||1;b.lock=0}
  if(d.free){ /* he beat his man: straight at the QB */
   if(d.qsh>0){d.qsh-=dt;d.vx*=.9;d.vy*=.9;mv(d,dt);continue}   /* v4.94 (#209): a QB juke made him miss */
   {const sp=PIQ.pace(p,r,d,q,r.b?Math.max(d.spd,G.wrS||8)*1.1:d.spd),tau=q.mv?Math.min(QRUSH.lead,dst(d,q)/sp):0;if(q.mv){const ax=q.x+(q.vx||0)*tau,ay=q.y+(q.vy||0)*tau,[ux,uy]=unit(ax-d.x,ay-d.y);steer(d,ax+ux*2,ay+uy*2,sp,45,dt)}else steer(d,q.x+.9,q.y+(r.off||0)*.4,sp,45,dt)}mv(d,dt);   /* #716: he runs THROUGH a QB on the move; aimed at the spot he braked and never got there */   /* v4.93 (#208): against a rolling QB he takes an angle (aims where the QB will be, up to QRUSH.lead s ahead) */k=1;if(dst(d,q)<1&&p.phase==='back'){hit=true;p.sk=d}continue}
  if(t<r.ta){ /* closing on the lineman */
   const u=clamp(t/r.ta,0,1),e=u*u*(3-2*u),ex=b.bx+RSH.lead,ey=b.by+r.off;d.x=d.x0+(ex-d.x0)*e;d.y=d.y0+(ey-d.y0)*e;d.vx=-4*(1-u);d.vy=0;continue}
  const prog=clamp((t-r.ta)/Math.max(.1,r.tb-r.ta),0,1),pg=prog*prog; /* share of the block already lost: the longer it lasts the closer he is */
  k=Math.max(k,pg);d.lock=1;d.vx=d.vy=0;d.ldir=-1;b.lock=1;b.ldir=1;b.pb=Math.max(b.pb||0,pg);
  const sh=Math.sin(G.t*11+r.ph)*(.07+.12*pg);
  d.x=b.bx+RSH.lead-RSH.push*pg+Math.sin(G.t*7+r.ph)*.05;d.y=b.by+r.off+sh;
  b.x=b.bx-RSH.push*b.pb*.85;b.y=b.by+r.off*.4-sh*.6}
 p.k=Math.min(1,k);return hit}
/* ---------- v1.88: interception return ---------- */
/* the defender who gets to the ball keeps it and runs it back toward your end zone on his own; your whole offense turns into defenders (the same boost, the same
   reaction delay) and chases him down. car: his speed as a share of his defender speed; tk: base chance a chaser wraps him up; blk: chance a teammate of his knocks a chaser
   off his path when they touch; pk: seconds of the pick animation before he is off and running */
const RET={car:1,tk:.62,blk:.3,pk:.5,w:[.3,.6],ch:{rec:1,qb:.8,ol:.72}};
const retChasers=()=>[...G.recs,G.qb,...G.ol];
function intercept(x,y){
 const p=G.play;
 if(G.pat||x>=100||!p||p.type!=='pass'){endPlay('int',x);return} /* a two-point try or a ball in the end zone is dead at once, as before */
 let car=null,bd=99;for(const d of G.defs){const q=Math.hypot(d.x-x,d.y-y);if(q<bd){bd=q;car=d}}
 if(!car){endPlay('int',x);return}

 p.phase='ret';p.ball=null;p.runner=null;
 for(const d of G.defs){d.lock=0;d.free=false;d.stun=0;d.cool=0;d.wait=0;d.inv=0;d.spd=d.spdFull||d.spd}
 for(const o of G.ol)o.lock=0;
 const wr=G.wrS||8;
 for(const e of retChasers()){e.lock=0;e.stun=0;e.cool=0;e.inv=0;e.blk=0;e.wait=grnd(RET.w[0],RET.w[1]);if(p.trks&&p.trks.includes(e))e.wait=0;   /* #874: the man the ball was meant for runs to it anyway: he sees the pick at once and goes for him */
 
  e.cspd=((e.k==='QB'?wr*RET.ch.qb:e.k==='OL'?wr*RET.ch.ol:(e.spd||wr))*RET.ch.rec)*DEF_BOOST} /* "offense acts as defenders so they get the speed boost" */
 car.pick=0;car.stumble=0;car.fall=null;car.dive=null;
 p.ret={car,x0:x,y0:clamp(y,.8,39.2),sx:car.x,sy:car.y,t:0,pk:RET.pk};
 engEmit('INT',{x,y})}
function retStep(dt){
 const p=G.play,R=p.ret,car=R.car;R.t+=dt;
 if(car.stumble>0)car.stumble-=dt;if(car.inv>0)car.inv-=dt;
 const picking=R.t<R.pk;
 if(picking){ /* he goes up for the ball and comes down with it */
  const u=clamp(R.t/R.pk,0,1),e=u*u*(3-2*u);car.x=R.sx+(R.x0-R.sx)*e;car.y=R.sy+(R.y0-R.sy)*e;car.vx=-2;car.vy=0}
 else{ /* he runs for the end zone, steering around the chasers and away from the sideline */
  let ax=0,ay=0;
  for(const e of retChasers()){const d=Math.hypot(e.x-car.x,e.y-car.y);if(d>9||d<.01)continue;
   const ahead=e.x<car.x+1.5?1:.35,w=Math.pow(1-d/9,2)*ahead;ay+=(car.y-(e.y+e.vy*.4))/d*w*2.4;ax+=(car.x-(e.x+e.vx*.4))/d*w*.6}
  if(car.y<5)ay+=(5-car.y)*.5;else if(car.y>35)ay-=(car.y-35)*.5;
  let dx=-1+ax*.4,dy=ay;const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;if(dx>-.35){dx=-.35;const m=Math.hypot(dx,dy)||1;dx/=m;dy=dy/m}
  const sp=(car.spdFull||8)*RET.car*(car.stumble>0?.5:1)*(1-.2*Math.abs(dy));
  steer(car,car.x+dx*10,car.y+dy*10,sp,28,dt);mv(car,dt)}
 /* everyone else on his team runs interference ahead of him */
 let k=0;for(const d of G.defs){if(d===car)continue;k++;d.stun=0;
  steer(d,car.x-3-(k%3)*1.1,car.y+((k%5)-2)*2.3,(d.spdFull||8)*.9,30,dt);mv(d,dt)}
 /* your offense: a reaction delay, then straight after him at defender speed */
 const esc=G.defs.filter(d=>d!==car);
 for(const e of retChasers()){
  if(e.cool>0)e.cool-=dt;if(e.blk>0)e.blk-=dt;
  if(e.stun>0){e.stun-=dt;e.vx*=.9;e.vy*=.9;mv(e,dt);continue}
  if(e.wait>0){e.wait-=dt;steer(e,e.x-.5,e.y+clamp(car.y-e.y,-1,1)*2,2.2,15,dt);mv(e,dt);continue}
  if(e.blk<=0)for(const d of esc)if(Math.abs(d.x-e.x)<1&&Math.abs(d.y-e.y)<1){e.blk=.8;if(grn()<RET.blk){e.stun=.45;e.vx*=.3;e.vy*=.3}break}
  const dd=dst(e,car),lead=Math.min(dd/e.cspd,.7)*.85;
  steer(e,car.x+car.vx*lead,car.y+car.vy*lead,e.cspd,32,dt);mv(e,dt)}
 p.ret.yd=R.x0-car.x;
 if(car.x<=0){endPlay('pick6',car.x);return}
 if(car.y<=.4||car.y>=39.6){endPlay('int',car.x);return}
 if(picking)return;
 if(retTackled(car)){engEmit('TACKLE',{ret:true,x:car.x});endPlay('int',car.x)}}
function retTackled(car){
 if(car.inv>0)return false;
 const cs=retChasers(),near=cs.filter(e=>e.stun<=0&&dst(e,car)<1.4).length;
 for(const e of cs)if(e.stun<=0&&e.cool<=0&&e.wait<=0){
  const dd=dst(e,car),behind=e.x>car.x+.15,reach=behind?2.0:1.0;
  if(dd>=reach)continue;
  let pt=clamp(RET.tk+(near-1)*.1-(G.opp.def-5)*.03,.3,.95);if(dd>=.95)pt*=.88;
  if(grn()<pt){car.fall=0;hitGo(car);car.fdir=Math.sign(car.x-e.x)||-1;for(const t of cs)if(t===e||(dst(t,car)<1.8&&t.stun<=0)){t.dive=0;t.ddir=Math.sign(car.x-t.x)||car.fdir}return true}
  e.cool=1;e.stun=dd>=.95?.7:.45;car.stumble=dd>=.95?0:.4;e.miss=0;e.mdir=Math.sign(car.x-e.x)||-1;if(dd<.95)engEmit('BROKEN_TACKLE',{mine:false,x:car.x,y:car.y})}
 return false}
function paStep(d,dt){steer(d,Math.max(G.los+1,d.x0-PA_STEP*.75),d.y,3,20,dt);mv(d,dt)}   /* v3.20: the freeze: a step toward the line instead of the drop */
/* v3.76: in the first SLANT.slideT s each slanting lineman slides toward his slant spot at SLANT.slide yd/s, then the spot is cleared */
function slSlide(p,dt){for(const d of G.dl){if(d.sly==null)continue;const dy=d.sly-d.y,s=SLANT.slide*dt;if(Math.abs(dy)<=s||p.t>SLANT.slideT){d.y+=clamp(dy,-s,s);d.sly=null}else d.y+=Math.sign(dy)*s}}
/* #749 contain: the QB is out of the pocket (past the tackle): the nearest underneath zone man on that side comes up and keeps outside of him; behind him it is open */
function containMan(p,q){const by=20+BD(),off=q.y-by,s=Math.sign(off);if(!p.sc&&!p.qp||Math.abs(off)<2*OL_SP+1)return null;
 if(p.ctn&&p.ctn.s===s)return p.ctn.d;let b=null,bd=99;for(const[d,z]of G.zone){if(z.dep>=15||(d.y-by)*s<-2)continue;const w=dst(d,{x:G.los+1,y:q.y+s*2});if(w<bd){bd=w;b=d}}
 if(!b)return null;p.ctn={s,d:b};return b}
function updateLive(dt){
 const p=G.play,R=RRT(),o=G.opp,l=G.los;
 p.t+=dt;
 if(p.t<=SLANT.slideT+.1)slSlide(p,dt);   /* v3.76: the slant step slides, never jumps */
 if(p.qt!=null&&p.phase==='back'&&p.t>=.3){const r=G.recs[p.qt];p.qt=null;if(r)try{throwTo(r)}catch(e){quiet('p2:updateLive',e)}}   /* v3.46: a tap on a receiver before the snap snaps it and throws to him as soon as the QB has the ball */
 if(!G.pat&&!G.hold&&!G.dfo){ /* v1.61: the clock stops at the end of a quarter (not the last one) for the rest of the play; before, it ran into the next quarter */
  const fl=G.ot?0:G.qLen*(Math.ceil(G.clock/G.qLen-1e-9)-1);let nc=G.clock-dt;
  if(fl>0&&nc<=fl){nc=fl;G.hold=true}
  G.clock=Math.max(0,nc)}
 if(p.t>25){endPlay('tackle',p.runner?p.runner.x:l);return}
 if(p.phase==='ret'){retStep(dt);return} /* v1.88: an interception is run back */
 if(p.dr&&!p.dr.hand&&p.t>=DRAW_T)drawHand(p);   /* v3.20: the DRAW's handoff */
 if(p.dr&&p.dr.hand&&!p.dr.rel&&p.t>=p.dr.hand+p.dr.rt){p.dr.rel=1;drawRelease(p)}   /* v3.23: the line keeps blocking (drawRelease) */
 if(p.phase==='jet'){jetStep(p,dt);if(p.phase==='jet')return}   /* v3.20: JET SWEEP, before the handoff */
 if(p.type==='pass'){
  /* v2.68: the nearest receiver and the nearest defender always steer to the landing spot (was only within 10 yards, so on a very deep throw nobody went to the ball) */
  if(p.phase==='air'&&!p.trkSet){p.trkSet=1;p.trks=[];let best=null,bd=1e9;for(const r of G.recs){const d=dst(r,p.land);if(d<bd){bd=d;best=r}}if(best)p.trks.push(best);for(const r of G.recs)if(r!==best&&dst(r,p.land)<4)p.trks.push(r)
   /* defenders break off their coverage and run to the landing spot too: the nearest one (v2.68: at any distance; was within 10 yds), plus any other within 4 */
   p.dtrks=[];{const cands=[...G.cover.map(c=>c[0]),...G.zone.map(z=>z[0])];let db=null,dd=1e9;for(const d of cands){const x=dst(d,p.land);if(x<dd){dd=x;db=d}}if(db)p.dtrks.push(db);for(const d of cands)if(d!==db&&dst(d,p.land)<4)p.dtrks.push(d)}}
  for(const r of G.recs){
   if(r===p.runner&&p.phase==='run')continue;
   if(p.dr&&r===p.dr.rb){r.vx=r.vy=0;continue}   /* v3.20: the DRAW's RB stays in until the handoff */
   if(p.pa&&r===G.recs[3]&&r.route==='block'&&p.t<PA_T){r.x=r.x0+PA_STEP*Math.min(1,p.t/PA_T);r.bx=r.x;r.vx=r.vy=0;continue}   /* #772: his spot as a blocker goes with him; he jumped back to where he lined up when his rusher came */   /* PLAY ACTION: the RB steps up for the fake, then blocks where he is */
   if(p.phase==='air'&&p.trks&&p.trks.includes(r)){const tl=Math.max(dt,p.ball?p.ball.dur-p.ball.t:dt),bx=p.land.x-r.x,by=p.land.y-r.y,bd=Math.hypot(bx,by)||1e-6,bs=Math.min(r.spd,bd/tl),ba=45*dt;r.vx+=clamp(bx/bd*bs-r.vx,-ba,ba);r.vy+=clamp(by/bd*bs-r.vy,-ba,ba);mv(r,dt)}   /* #874: he runs through the ball, there when it is, not slowing down as if he had to stop on the spot */else if(r.sbd){if(p.phase!=='run'){steer(r,Math.max(r.x0,r.sbd.x-1.2),r.sbd.y,r.spd*.5,30,dt);mv(r,dt)}}else routeStep(r,dt)}}
 else{if(p.blk)blockStep(p,dt);for(const r of G.recs)if(r!==G.recs[p.ci!=null?p.ci:3]&&!r.blk)routeStep(r,dt)}
 if(p.phase==='back'||p.phase==='air'||(p.dr&&p.dr.hand&&p.t<p.dr.hand+p.dr.rt)){   /* v3.20: a DRAW's rushers and coverage play the pass for DRAW_REACT more after the handoff */
  const q=G.qb;if(p.sc){if(p.phase==='back'){qsStep(p,q,dt);if(G.play!==p||p.phase!=='back')return}else{q.vx*=.85;q.vy*=.85;q.x+=q.vx*dt;q.y=clamp(q.y+q.vy*dt,.5,39.5)}}   /* v4.94 (#209): the scrambling QB (qs.js) */
  else if(p.qp&&!p.dr)qpStep(p,q,dt);else q.x=l-5-Math.min(p.t,.6)*3;   /* v4.93 (#208): a ROLL / BOOT play moves the QB (qpStep) */
  if(!p.dr)blockFree(p); /* v3.16: a man defender on a protecting blocker drops to a hole at 0.5 s (df.js); v3.20: not on a DRAW (the linebacker stays on the RB) */
  banjoStep(p); /* v3.07: BANJO re-matches at 0.5 s (df.js); nothing happens in the 14 original schemes */
  if(p.rs){if(rushStep(p,q,dt)&&p.phase==='back'){sackAnim(q);endPlay('sack',q.x-grnd(0,1.2));return}}
  else{const k=clamp((p.t-.35)/(p.T-.35),0,1),e=k*k*(3-2*k);p.k=k;
   G.rush.forEach((d,i)=>{d.x=d.x0+(q.x+.9-d.x0)*e;d.y=d.y0+(q.y+(i-(G.rush.length-1)/2)*.8-d.y0)*e;d.vx=k>0?-3:0})}
  const iq=PIQ.go(p,q,dt);
  if(!iq)for(const[d,r]of G.cover){
   if(p.fz&&p.t<p.fzT*PA_MAN&&p.fz.has(d)){paStep(d,dt)}   /* v4.29 (tuning Dec 13): PA_MAN 0 = a man defender keeps his eyes on his man; zone defenders still freeze */
   else if(p.t<d.delay){d.vx=2.5;d.vy=0;mv(d,dt)}
   else if(p.phase==='air'&&p.t-p.tt>=SEE_MAN*dReact()){const q=airAim(d,p,d.spd/COV_K);steer(d,q[0],q[1],d.spd/COV_K,45,dt);mv(d,dt)}   /* #726: a man defender has his back to the QB: he sees the ball SEE_MAN s after it leaves, then runs to it at his own full speed */
   else if(dmStep(d,r,p,dt)){}   /* v4.18: a man defender bites on a double move (dm.js) */
   else{let sp=d.spd;const li=d.chIn&&r.vy*Math.sign(d.chIn)>2?0:d.chIn||0;   /* #716: a corner who stands inside jumps the man who breaks in to him */
    /* v3.01: BAIL. While the receiver runs downfield (vx>3) and the DB is deeper than his aim point, he does not come forward: he runs with him (tx = the deeper of the aim point and his own spot plus half a second of the receiver's speed) at .8 of his man speed; the cushion closes by itself. A receiver who stops (vx<=3) is driven on as before. */
    /* v3.32: a man defender 2+ yards deeper than a receiver who is under 7 yards out and not running vertical drives downhill on him at full speed (a corner breaking on a hitch, a linebacker coming up on the back in the flat) */
    if(r.x-l<7&&r.vx<3&&d.x>r.x+2){steer(d,r.x+.6,r.y+li,sp,40,dt);mv(d,dt);continue}
    const bail=d.cl!=='T'&&r.vx>3&&d.x>r.x+1.1;   /* #716: a tight corner plays him from underneath, so he can be beaten deep */
    if(bail){/* #836: his cushion closes: he holds his ground until the receiver is cuOf away, then gives ground CU_CL yd/s slower than the receiver runs, down to CU_MIN. Before it stayed as it was for good (only a corner who stands off closed, by cuL), so an early ball came down in front of him */const c0=cuOf(d);if(d.cu==null)d.cu=c0;if(d.x-r.x<=d.cu+r.vx/6+.3)d.cu=Math.max(CU_MIN,d.cu-CU_CL*dt);steer(d,Math.min(DF_IN,Math.max(r.x+1.1,Math.min(dfDeep(2),Math.max(d.x,r.x+d.cu+r.vx/6)))),r.y+li,sp,36,dt);mv(d,dt);continue}   /* #716: he holds his ground until the receiver is a cushion away (cuOf), then runs with him; r.vx/6 only makes up for steer's lag */
    /* #776: the catch-up at full speed in the first 1.2 s (v2.93, v3.13) is gone: he runs at his own speed, wherever he starts */
    steer(d,Math.min(DF_IN,r.x+(d.cl==='T'?(r.vx>3?-.3+r.vx/6:.5):1.1)),r.y+li,sp,36,dt);mv(d,dt)}} /* v1.74: man coverage matches the covered receiver's speed */ /* v1.62: a linebacker covering the TE is a little slower than a corner on a wideout */
  const ctn=!iq&&p.phase==='back'&&containMan(p,q);
  if(!iq)for(const[d,z]of G.zone){if(d===ctn){const s=Math.sign(q.y-20-BD())||1;steer(d,Math.max(l+1,q.x+1),clamp(q.y+s*3,1,39),d.spd,36,dt);mv(d,dt)}else if(p.fz&&p.t<p.fzT&&p.fz.has(d))paStep(d,dt);else zoneStep(d,z,p,dt)}
  if(!p.rs&&p.phase==='back'&&p.k>=1){sackAnim(q);endPlay('sack',q.x-grnd(0,1.2));return}
  if(p.phase==='air')updateBall(dt)
  if(p.dr&&p.dr.hand)runnerStep(dt,p.dr.rb)   /* v3.23: the DRAW's RB runs from the handoff, he does not wait for DRAW_REACT */
 }else if(p.phase==='run'){
  if(p.opt&&!p.opt.done)optStep(p,dt);   /* v3.81 READ OPTION: the mesh */
  const r=p.runner,pz=p.pz!=null?p.pz:.3;   /* v3.20: pz = the handoff wait (.3 s; none on a TOSS, a JET SWEEP or a DRAW) */
  if(p.type==='run'&&p.t<pz){if(!(p.rn&&p.rn.k==='wing'))G.qb.x=l-4.5}   /* v4.08: SINGLE WING's tailback waits for the snap where he stands */
  else runnerStep(dt,r);
  if(p.blk&&(p.type==='run'||p.sb))blockStep(p,dt);
  if(!(p.dr&&p.dr.hand&&p.t<p.dr.hand+p.dr.rt))for(const d of G.defs)if(!(G.dfo&&G.dfo.hold===d)&&!d.blkd)pursue(d,r,dt); /* v2.58: the defender you steer is not moved by the game */
  if(r.x>=100){endPlay('td',r.x);return}
  if(r.y<=.4||r.y>=39.6||r.x<=EL_BACK){endPlay('oob',r.x);return}   /* #711: out of the back of his own end zone too (p3.js makes it a safety) */
  if(p.type==='run'&&p.t<pz)return;
  if(tackled(r)){engEmit('TACKLE',{x:r.x});if(grn()<.012&&FUM_ON){endPlay('fumble',r.x)}else endPlay('tackle',r.x)}
 }
}
const SEE_MAN=.25,   /* #726 */
 CT={on:.66,free:.98,r:3.6,lv:.012,cl:.14,first:.53},INT_OPEN=.80,INT_ON=.20,   /* #834; #893: on .53 -> .66 with the levels; first = how often the man who stood on the spot gets to the ball before the receiver (#885), .53 as it was */ /* v1.86: receivers catch more (base .60 to .70); a defender with no receiver near the ball picks it about 75% of the time (was ~20%); a contested ball ends as an interception about 10% of the time (was ~7%) */
BUL={spd:1.71,rng:.7,rad:.88,pc:.06,sg:1.8,sg0:.35}, /* v1.47 bullet pass: much faster ball, shorter range, smaller ring and a lower catch chance */
catchR=()=>clamp(1.02+.12*RO().qb.acc,.9,2.5)*(G&&G.bullet?BUL.rad:1); /* v1.46: the catch ring grows with the QB's accuracy (1.5 yards at 4) */
const maxThrow=()=>(28+3*RO().qb.arm)*(G&&G.bullet?BUL.rng:1); /* v1.46: how far the QB can throw (40 yards at arm 4) */
function limitThrow(x,y){const q=G.qb,m=maxThrow(),d=Math.hypot(x-q.x,y-q.y);return d>m?{x:q.x+(x-q.x)*m/d,y:q.y+(y-q.y)*m/d}:{x,y}} /* the landing ring and the catch radius in yards (v1.36, was 3.6); base of the catch chance (was .56) */
const CU_CL=2,CU_MIN=1.1;   /* #836 */
const FUM_ON=0;   /* #775 (owner, Dec 29: no more fumbles, in every mode): 0 = the tackle simply counts (the dice are still drawn, so every other play stays the same); 1 = fumbles as before. The computer's drives have the same switch: P.fumOn in lg-drive.js */
const RUN_BOOST=1.2,DEF_BOOST=1.19,COV_K=.9155; /* v1.90: RUSH_SPEED .72 to .78 (the sack timer is 8% longer) */  /* v1.59/1.60: sack timer longer (RUSH_SPEED .65 to .73, then .69 as the middle); v1.65: .72, a little slower again */ /* v1.57: defenders a tad slower (boost 1.25 to 1.19, tracking and pre-catch speed 3% lower) */ /* defenders are faster than the offense: about 10% over the boosted ball carrier at equal ratings */ /* the ball carrier moves at full speed even though the game runs at 0.75x */
function runnerStep(dt,r){
 if(r.stumble>0)r.stumble-=dt;if(r.inv>0)r.inv-=dt;if(r.jk>0)r.jk-=dt;if(r.jcd>0)r.jcd-=dt;
 let dvy=0;
 if(ctrl.dir)dvy=ctrl.dir*9;else if(ctrl.ptr){let sv=ctrl.sv||0; /* v1.59: swipes and keys steer about 20% harder */
  dvy=sv*9}   /* #824, #834: a held finger turns him like a key. Until now it was cut into short swipes (SW_ON, SW_OFF, v2.82, the owner), because sideways speed cost nothing; since #824 it does */
 {const rn=G&&G.play&&G.play.runner===r&&G.play.rn;   /* v3.20: a RUN play's carrier follows the hole until the player steers or jukes; then it is the old code */
  if(rn&&!rn.own){if(dvy!==0||r.jk>0)rn.own=true;else{runAuto(rn,r,dt);return}}}
 const qf=pwQB(r,G.play)*(r===(G.play&&G.play.runner)?runUp(G.play):1),dvx=r.spd*(r.stumble>0?.5:1)*(1-.2*Math.abs(dvy)/14.5)*qf;if(qf<1)dvy*=qf;
 /* #824: steering TURNS the runner, his speed stays his own. Before, 9 yd/s sideways (a finger 14.5) came on top of nearly full speed forward: about 1.3 times his speed in all, faster than every defender, so a run that was steered was never stopped. A finger and the keys ask for the same turn, about 45 degrees. */
 const tn=dvy?Math.min(1,r.spd*(r.stumble>0?.5:1)*qf/Math.hypot(dvx,dvy)):1;   /* v3.77: the steered QB on a SNEAK can't outrun the pile (nor slide sideways out of it) */
 r.vx+=(dvx*tn-r.vx)*Math.min(1,dt*8);r.vy+=(dvy*tn-r.vy)*Math.min(1,dt*18);
 const B=RUN_BOOST*dt;r.x+=r.vx*B;r.y+=r.vy*B}
function predictRec(r,t){
 let x=r.x,y=r.y,i=r.pi,left=r.spd*t;
 for(let g=0;g<20&&left>0;g++){
  const pt=r.path[i];
  if(!pt){if(r.cont){const a=r.path[r.path.length-1],b=r.path[r.path.length-2]||{x:r.x0,y:r.y0};const ux=a.x-b.x,uy=a.y-b.y,L=Math.hypot(ux,uy)||1;x+=ux/L*left;y+=uy/L*left}break}
  const tx=Math.min(pt.x,RT_IN),d=Math.hypot(tx-x,pt.y-y);   /* #712: where he will really be: routeStep stops him at RT_IN */
  if(d<=left){x=tx;y=pt.y;left-=d;i++}else{x+=(tx-x)/d*left;y+=(pt.y-y)/d*left;left=0}}
 return{x:x>RT_IN?RT_IN:x,y:clamp(y,.5,39.5)}}
const ballK=()=>1+(gameSpeed()-.61)*.6; /* v1.90: the faster the game speed step, the faster the ball flies (v2.30: slider 1 = .93, 3 = 1.0, 10 = 1.23) */
const throwSpd=()=>(G&&G.bullet?BUL.spd:1.2)*28.8*ballK();   /* #834: was 28.8 x .95 (THROW_K) x 1.15 x 1.1 (PASS_K); a bullet 28.8 x .95 x 1.8 */
/* v1.61: a pass to a spot more than 10 yards past the line floats: the ball slows up to 18% and the arc gets up to 90% higher (full effect at 25 yards; never on a bullet) */
const floatF=x=>G&&!G.bullet?clamp((x-G.los-10)/15,0,1):0,airSpd=x=>throwSpd()*(1-.18*floatF(x)); /* v2.62: ARM STRENGTH NO LONGER SPEEDS THE BALL (owner playtest: a stronger arm made the ball too fast to play); it only adds range, so every QB throws at the speed of an arm-4 QB. v1.49/1.50: normal passes are 15% faster (the bullet is unchanged) */
function toggleBullet(){if(!G||G.mode!=='live'||!G.play||G.play.phase!=='back'||G.play.type!=='pass'||G.play.dr)return;G.bullet=!G.bullet;updCtl()}
function leadPoint(r){const q=G.qb;let t=dst(q,r)/airSpd(r.x),p={x:r.x,y:r.y};for(let i=0;i<4;i++){p=predictRec(r,t);t=Math.max(.3,dst(q,p)/airSpd(p.x))}return p}
function throwTo(r){if(!G||G.mode!=='live'||!G.play||G.play.phase!=='back'||!r)return;const p=leadPoint(r);G.play.it=r;throwAt(p.x,p.y)}
/* v5.11 (#229, owner: 'at the sidelines, somehow the throw isn't matching with where the circle is showing ... maybe need to let the circle go out of bounds some, like throwing it away'):
   ONE AIM RULE. aimPoint is the only place the aim spot is decided: the ring (p4-play.js aimLanding, also BEHIND QB) and the throw (throwAt) both call it, so they clamp the same way, in the same order.
   The aim may go AIM_OOB yards past either sideline (it stopped at .4 / 39.6 for the ring, and the throw had its own -2..42 clamp). After the arm's reach (limitThrow), an aim still past
   the sideline (y < 0 or > 40) is a THROW-AWAY (t.away): the ball sails out of bounds, incomplete, the clock stops, no catch and no pick chance. Scatter never pulls it back in;
   an in-bounds aim scatters and stays in bounds as before. The end line cap (RT_END+2) and 'not more than 3 yd behind the QB' are now in the ring too. */
const CATCH_END=109.2;   /* v5.18: a catch at or past this x is out of bounds (the end line is 110; .8 yd for the feet, as at the sidelines) */
let AIM_OOB=3,AIM_SCAT=1;   /* AIM_SCAT: scatter multiplier (1 = the game; tests set 0 to compare ring and landing exactly) */
function aimPoint(x,y){const q=G.qb;x=Math.max(q.x-3,Math.min(+x||0,RT_END+2));y=clamp(+y||0,-AIM_OOB,40+AIM_OOB);const t=limitThrow(x,y);t.away=t.y<0||t.y>40;if(!t.away)t.y=clamp(t.y,.3,39.7);t.oob=t.away||t.y<=.8||t.y>=39.2||t.x>=CATCH_END;return t}   /* t.oob: also inside the .8-yd strip where a catch is ruled OUT OF BOUNDS (resolveCatch) */   /* in bounds: the landing's own edge (.3 / 39.7), so ring and landing agree to the inch */
try{if(typeof window!=='undefined'&&typeof queueMicrotask==='function')queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{aimPoint,aimRing:(dx,dy)=>aimLanding(dx,dy),aimScat:v=>{AIM_SCAT=v}})}catch(e){quiet('p2:start',e)}})}catch(e){quiet('p2:start',e)}   /* test hooks (v229aim.js) */
function throwAt(lx,ly){
 const p=G&&G.play;if(!p||G.mode!=='live'||p.phase!=='back')return;
 if(p.dr||(p.pa&&p.t<PA_T))return;   /* v3.20: no throw on a DRAW, none during the play-action fake */
    /* v4.76 (shake-out #169, the cap is now in aimPoint): a throw aimed past the end line lands just past it (an incomplete pass); before, a defender in man ran to x 130 after a ball thrown at the back of the stadium */
 const ax0=Math.min(lx,RT_END+2),ay0=clamp(ly,-AIM_OOB,40+AIM_OOB),aw=aimPoint(lx,ly);lx=aw.x;ly=aw.y;p.away=aw.away?1:0;p.aw={x:aw.x,y:aw.y,away:p.away};   /* v5.11 (#229): the one aim rule */
 const q=G.qb,d0=Math.max(1,Math.hypot(lx-q.x,ly-q.y)),sg0=(.2+(10-RO().qb.acc)*.06)*(.5+d0/30),sg1=G.bullet?sg0*BUL.sg+BUL.sg0:sg0,qmv=p.sc?q.mv:(p.qp&&p.t<p.qp.t1),qsd=p.sc?(Math.sign(q.vy)||1):(p.qp?p.qp.s:1),sg=sg1+(qmv?(Math.sign(ly-q.y)===-qsd?QMISS.cross:QMISS.run):0);   /* v4.94: the scrambling QB too (qs.js) */ /* v4.93 (#208): more scatter while the QB is still moving (QMISS) */ /* v2.62: a bullet pass is less accurate: the landing spot scatters 1.8 times as wide plus a third of a yard */
 const L={x:Math.max(q.x-3,lx+(grn()-.5)*2*sg*AIM_SCAT),y:ly+(grn()-.5)*2*sg*AIM_SCAT};L.y=p.away?(ly>40?Math.max(40.3,L.y):Math.min(-.3,L.y)):clamp(L.y,.3,39.7);   /* v5.11: a throw-away stays out of bounds; an in-bounds aim stays in, as before */
 const d=Math.max(1,Math.hypot(L.x-q.x,L.y-q.y));
 try{tutMove(p.it?'tap':'drag')}catch(e){quiet('p2:throwAt',e)}   /* v3.40: the guided drive watches for a drag throw and a quick throw */
 if(!p.it){let bd=6,bt=null;for(const r of G.recs){const dd=Math.hypot(r.x-ax0,r.y-ay0);if(dd<bd){bd=dd;bt=r}}p.it=bt}   /* v3.44: the intended receiver = the one nearest the aim point within 6 yards (the recorder's rule); none = null */
 p.wm=!!qmv;p.wr=p.it?p.it.k==='WR'||p.it.k==='TE'||p.it.k==='RB'?Math.min(...G.defs.map(d=>dst(d,p.it))):null:null;   /* #603: for WHY IT HAPPENED (p3.js rcWhy): was he moving, how much room had the receiver at the throw */
 p.phase='air';p.tt=p.t;updCtl();p.land=L;p.sg=sg*AIM_SCAT;   /* v5.18 (#257): the scatter, for the replay (rpf.js) */
 {const q2=r2g();q2.hs+=Math.max(0,p.tt||0);q2.hn++;if(L.x-G.los>=20){q2.da++;p.deep=1}}p.ball={x:q.x,y:q.y,z:0,sx:q.x,sy:q.y,d0:d,t:0,fl:floatF(L.x),dur:Math.max(.3,d/airSpd(L.x))};engEmit('THROW',{x:L.x,y:L.y,deep:L.x-G.los,bullet:!!G.bullet});clThrow(L);PIQ.saw(L,p.it)}
function updateBall(dt){
 const p=G.play,b=p.ball,L=p.land;b.t+=dt;const u=clamp(b.t/b.dur,0,1);
 b.x=b.sx+(L.x-b.sx)*u;b.y=b.sy+(L.y-b.sy)*u;b.z=Math.sin(Math.PI*u)*(.1*b.d0+1)*(1+.9*(b.fl||0));
 if(p.fd===undefined){if(p.it&&dst(p.it,L)<1)p.fd=null;else{const d=G.defs.find(d=>dst(d,L)<1);if(d){p.fd=d;p.ft=b.dur-b.t}}}   /* #885: who is at the spot first, the defender (fd, ft s before the ball) or the receiver (null) */
 if(u>=1)resolveCatch()}
/* v4.00 UNDERCUT PICKS (bulletin #36, Bots measured): a defender who comes from behind or over the top (more than INT_BEHIND_X yards deeper than the catch spot)
   gets INT_BEHIND_F of the pick chance, so it mostly becomes a breakup. The one who sits in front of the throw keeps the full chance. INT_BEHIND_F = 1 is the old game. */
let INT_BEHIND_X=.3,INT_BEHIND_F=.35;
const intBehind=(d,L)=>d&&L&&d.x>L.x+INT_BEHIND_X?INT_BEHIND_F:1;
function resolveCatch(){
 const p=G.play,L=p.land,R=RRT(),o=G.opp,b=p.ball,acc=RO().qb.acc;
 let r=null,rd=catchR();{const it=p.it,di=it?dst(it,L):1e9;if(it&&di<rd){r=it;rd=di}else for(const x of G.recs){const d=dst(x,L);if(d<rd){rd=d;r=x}}}   /* v3.44: the receiver you threw to makes the catch when he is within reach; otherwise the nearest, as before */
 let dd2=99,n2=null;for(const d of G.defs){const x=dst(d,L);if(x<dd2){dd2=x;n2=d}}   /* v4.00: n2 = the defender nearest the catch spot */
 const oob=L.y<=.8||L.y>=39.2||L.x>=CATCH_END;   /* v5.18: the end line's strip, the same .8 yd as the sidelines' */
 if(p.away){p.why='THROWN AWAY';p.wby=null;engEmit('INCOMPLETE',{x:L.x,y:L.y,away:1});endPlay('incomplete',L.x);return}   /* v5.11 (#229): a throw-away: no catch, no pick */
 const inc=(w,by)=>{p.why=w||null;p.wby=by||null;engEmit('INCOMPLETE',{x:L.x,y:L.y});endPlay('incomplete',L.x)}; /* v1.98: w = why it fell incomplete (only when the engine knows), by = the defender */
 if(!r){if(!oob&&dd2<1.8&&grn()<INT_OPEN+(o.def-5)*.03){intercept(L.x,L.y);return}inc(oob?'OUT OF BOUNDS':null);return}
 if(oob||r.y<=.8||r.y>=39.2||r.x>=CATCH_END){inc('OUT OF BOUNDS');return}   /* v5.18 (owner: 'send the catch fix'): past the end line too (a catch at x 110-112 used to score) */
 let dd=99,nd=null;for(const d of G.defs){const x=dst(d,r);if(x<dd){dd=x;nd=d}}
 if(dd2<rd-.5&&dd2<1.7&&grn()<(INT_ON+(o.def-5)*.03+(5-acc)*.01)*intBehind(n2,L)){intercept(L.x,L.y);return}
 /* #834: ONE line for the catch: from CT.on with the nearest defender on him to CT.free with nobody within CT.r yd; the level moves the lower end (CT.lv a level), and so does the look he can read before the snap (CT.cl): a corner who stands tight has the better place on a short ball, one who stands off on a long one (#782). Before, the same defender counted three times, and a fourth if he stood there first */
 const c0=CT.on-(clGame()?CT.lv*(clLv()-5):0)-(nd&&(nd.cl==='T'&&L.x-G.los<10||nd.cl==='O'&&L.x-G.los>=15)?CT.cl:0),pc=clamp(c0+(CT.free-c0)*Math.min(1,dd/CT.r)+(G.pat?.08:0)+.04*((r.cat!=null?r.cat:R.wr)-5)+.025*(acc-5)-Math.max(0,b.d0-22)*.01-(o.def-5)*.015-Math.max(0,rd-1.5)*.05-(G.bullet?BUL.pc:0),.1,.98);
 if(p.fd&&p.ft>=SEE_MAN&&dst(p.fd,L)<1&&grn()<CT.first){if(grn()<INT_ON+(o.def-5)*.03+(5-acc)*.01)intercept(L.x,L.y);else inc('BROKEN UP',p.fd);return}   /* #885: a defender who has stood on the spot plays the ball first; if he doesn't get it, the receiver has his try */
 if(grn()<pc){
  engEmit('CATCH',{x:r.x,y:r.y});G.st.comp++;if(p.deep)r2g().dc++;p.wc=dd;p.ct={x:r.x,y:r.y};for(const d of G.defs){d.spd=d.spdFull;d.lock=0}G.ol.forEach(o=>o.lock=0);p.ball=null;p.phase='run';p.runner=r;r.jk=0;r.rating=r.sr!=null?r.sr:R.wr;r.inv=0;   /* #893: whoever stands on him when he catches it may tackle him, on every ball; before, 8 to 12 yd deep against a zone he couldn't be touched for .25 s */
  for(const d of G.defs)d.wait=0;
  G.recs.forEach(x=>{if(x!==r)x.cont=false});updCtl();return}
 if(dd<1.9&&grn()<(INT_ON+(o.def-5)*.03+(5-acc)*.01)*intBehind(nd,L)){intercept(L.x,L.y);return}   /* #834: one chance, deep or short */
 if(dd<2.2)inc('BROKEN UP',nd);else inc('DROPPED')}

/* ===== p3.js ===== */
/* v4.40 (#98 7): 'PICKED OFF BY S' read like a letter: the position in words */
const BYWHO={S:'THE SAFETY',FS:'THE FREE SAFETY',SS:'THE STRONG SAFETY',CB:'THE CORNER',NB:'THE NICKEL BACK',DB:'A DEFENSIVE BACK',LB:'A LINEBACKER',MLB:'THE MIDDLE LINEBACKER',OLB:'THE OUTSIDE LINEBACKER',DL:'A LINEMAN',DE:'THE END',DT:'THE TACKLE',NT:'THE NOSE TACKLE'};
const byWho=b=>BYWHO[String(b).toUpperCase()]||b;

/* ---------- play results & drives ---------- */
const ORD=['1ST','2ND','3RD','4TH'];
const togo=(g=G)=>g.fd>=100?'GOAL':Math.max(1,Math.round(g.fd-g.los));   /* v5.81 (#499): g = the replayed play (hl.js hlBoardG) */
/* v5.93 (#601): their ball after a turnover, a punt or a blocked kick, counted for the reader ('OPPONENT BALL · OWN 71' was right from their goal line, impossible to read): the defense screen's words */
const oppBall=st=>{st=Math.round(st);return'THEIR BALL AT '+(st>50?'YOUR '+(100-st):st<50?'THEIR '+st:'MIDFIELD')};
const myBall=n=>'YOUR BALL · '+(n>50?'THEIR '+(100-n):n<50?'OWN '+n:'MIDFIELD');
const spotTxt=x=>x<=50?'OWN '+Math.round(x):'OPP '+Math.round(100-x);
const qNow=()=>G.ot?5:clamp(Math.ceil((G.qLen*4-G.clock)/G.qLen+.0001),1,4);
function addSc(s,n){G[s]+=n;const q=qNow()-1;G.qs[s][q]=(G.qs[s][q]||0)+n;rcpScore(s,n)}   /* v3.89: the scoring log of the recap (ai.js) */
const PLR=n=>G.pl[n]||(G.pl[n]={rec:0,recy:0,att:0,ruy:0,td:0,pos:''});
/* v1.97: G.pl is keyed by the player's name, EXCEPT when two players on the roster share that name: those are keyed NAME#slot so they can never merge (slots as in the game log: 0 QB 1 RB 2-4 WR1-3 5 TE 6 K). All-different names: the key is the plain name, exactly as before. */
function plSlot(r){return r.k==='RB'?1:r.k==='TE'?5:r.k==='K'?6:r.k==='WR'?1+r.n:0}
function plKey(r){const n=S.names||{};let c=0;for(const x of[n.qb,n.rb,...(n.wr||[]),n.te,n.k])if(x===r.nm)c++;return c>1?r.nm+'#'+plSlot(r):r.nm}
function plShow(k){const m=/^(.*)#([0-6])$/.exec(k);return m?m[1]+' ('+GL_SLOT[+m[2]]+')':k}
/* ---------- v1.98 PLAY RECAP ----------
   G.recap: one tiny JSON-safe object (about 150-300 bytes) describing the play that just ended. Built in endPlay (kicks: updateKick), reset at every snap, and NEVER part of a save,
   snapshot, backup, cloud copy, report or game log (GS_PLAIN does not list it). Fields are left out when the engine does not know them (never guessed):
   kind complete|incomplete|sack|int|pick6|td|run|fumble|fg|xp|punt, play (pass call name), def (scheme that ran), look (what it showed, only if different), gain, tgt (WR1..TE/RB),
   side L|M|R (thirds of the width, offense's point of view), route, air, yac (air+yac=gain), by (DL|LB|CB|S), why (BROKEN UP|OVERTHROWN|DROPPED|OUT OF BOUNDS), ttt (seconds, 1 decimal),
   dir LEFT|MIDDLE|RIGHT (runs), ret (interception return), dist (kicks). RC_SHOW tells the next showBanner to attach the detail lines (only drawn with PLAY DETAIL ON, see hp.js). */
let RC_SHOW=false;
const RC_GRP=d=>!d||!G?null:G.dl.includes(d)?'DL':G.lb.includes(d)?'LB':G.db.indexOf(d)===3?'S':G.db.includes(d)?'CB':null;
const rcSide=y=>{const t=y<40/3?0:y>80/3?2:1;return t===1?'M':(t===0)===!!FLIP?'R':'L'}; /* y grows downward on screen; drive left (FLIP, the default): the offense's right hand is the top of the screen */
const RC_WD={L:'LEFT',M:'MIDDLE',R:'RIGHT'};
function rcNearDef(pt){let b=null,bd=99;for(const d of G.defs){const q=Math.hypot(d.x-pt.x,d.y-pt.y);if(q<bd){bd=q;b=d}}return b}
/* v5.41 (#331): the recap in two halves. rcFacts (CLASSIC, in classicResult) reads the live play into plain facts; rcFrom (in applyPlay) builds G.recap from them
   and the game fields: the same object, keys in the same order. null = no recap, {err:1} = a fault (no recap). */
/* v5.96 (#603, Gameplay) WHY IT HAPPENED IN PIXEL: G.rcw = {why:[codes, the strongest first], after:{missed}, thr:{open, moving} or null, sack:{pos, blitz, t} or null}, or null. The codes are the pack's own (PPNEW.explain),
   so xpl.js needs no new word. Only what PIXEL's play really measured: the nearest defender to the receiver at the throw and at the catch, the QB moving at the throw, who got to him, missed tackles, where the first
   defender reached the runner. Empty = nothing clearly explains it. Never saved, never sent online (ol.js sends its own list of keys). Draws no number. */
const RCW={step:2,open:3.5,long:3.4,lost:6,lostX:8};
function rcWhy(kind,x,p,pass){try{
 const why=[],l=G.los,m=p.mst|0,o={why,after:{missed:m},thr:null,sack:null},g=x-l,bl=d=>!!d&&!G.dl.includes(d),pos=RC_GRP;
 if(kind==='sack'){const d=p.sk;if(!d){if(p.t>=RCW.long)why.push('HELD_IT_TOO_LONG');return o}const r=(p.rs||[]).find(q=>q.d===d);o.sack={pos:pos(d),blitz:bl(d),t:Math.round(p.t*10)/10};
  why.push(r&&!r.b?bl(d)?'FREE_BLITZER':'NOBODY_BLOCKED_HIM':p.t>=RCW.long?'HELD_IT_TOO_LONG':bl(d)?'BLITZ_GOT_HIM':'BLOCK_BEATEN');return o}
 if(pass&&p.tt!=null){const rm=p.wr;o.thr={open:rm==null?null:rm>=RCW.open?'open':rm>=RCW.step?'step':'covered',moving:!!p.wm};
  if(kind==='incomplete'||kind==='int'||kind==='pick6'){if(p.away)return o;const by=kind==='incomplete'?p.why==='BROKEN UP'?p.wby:null:p.ret?p.ret.car:p.land&&rcNearDef(p.land);
   if(by&&pos(by)==='S'&&p.land&&p.land.x-l>=12)why.push('SAFETY_HELP');if(p.why==='DROPPED')why.push('DROPPED');if(rm!=null&&rm<RCW.step)why.push('INTO_COVERAGE');if(p.wm)why.push('ON_THE_RUN')}
  else if(p.ct){if(rm!=null&&rm>=RCW.lost&&p.wc>=RCW.lost&&p.ct.x-l>=RCW.lostX)why.push('LOST_YOUR_MAN');if(m>=2)why.push('BROKE_TACKLES')}
  return o}
 if(m>=2&&g>=5)why.push('BROKE_TACKLES');if(!pass&&g>=10&&(p.fcx===undefined||p.fcx-l>=5))why.push('BIG_HOLE');
 if(!pass&&(kind==='tackle'||kind==='fumble')&&g<0&&bl(p.tk)&&G.rush.includes(p.tk))why.push('BLITZ_GOT_HIM');
 return o}catch(e){quiet('p3:rcWhy',e);return null}}
function rcFacts(kind,x){
 try{
  const p=G.play;if(!p||!G.def)return null;
  const pass=p.type==='pass',rn=p.runner,f={pass,rn:!!rn};
  if(!pass&&p.sli)f.sli=p.sli;
  if(pass){
   let t=null;
   if(rn&&(kind==='tackle'||kind==='oob'||kind==='td'||kind==='fumble'))t=rn;
   else if(p.land&&(kind==='incomplete'||kind==='int'||kind==='pick6')){t=p.it||null;if(!t){let bd=catchR()+3;for(const r of G.recs){const q=dst(r,p.land);if(q<bd){bd=q;t=r}}}}
   if(t){f.tgt=PE_SLOT[plSlot(t)];   /* v5.52 (#338): PE_SLOT (pe.js), in both builds; GL_SLOT is page-only, so engine.js had no pass recap */ const rt=RTD[t.route];if(rt&&rt.t!=='block')f.route=rt.l}
   if(p.land)f.side=rcSide(p.ct?p.ct.y:t&&kind==='incomplete'?t.y:p.land.y);
   if(p.ct)f.ctx=p.ct.x;
   if(p.tt!=null)f.ttt=Math.round(p.tt*10)/10;
   if(kind==='sack'){f.st=Math.round(p.t*10)/10;f.by=RC_GRP(p.sk||G.rush.reduce((b,d)=>!b||dst(d,G.qb)<dst(b,G.qb)?d:b,null))}
   if(kind==='incomplete'){f.why=p.why||null;if(p.why==='BROKEN UP')f.by=RC_GRP(p.wby);f.over=!!(t&&p.land&&p.land.x>t.x+1.5)}
   if(kind==='int'||kind==='pick6'){f.by=RC_GRP(p.ret?p.ret.car:p.land&&rcNearDef(p.land));if(p.ret)f.ret0=p.ret.x0}
   if(kind==='tackle'||kind==='oob'||kind==='fumble')f.by=RC_GRP(p.tk);
  }else{
   if(rn)f.dir=RC_WD[rcSide(rn.y)];
   if(kind==='tackle'||kind==='oob'||kind==='fumble')f.by=RC_GRP(p.tk)}
  f.w=rcWhy(kind,x,p,pass);
  if(p.opt&&p.opt.done)f.opt=(p.opt.keep?'K':'G')+(p.opt.crash?'C':'H');   /* v3.81 READ OPTION: the read (v5.36: not sent online: ol.js keeps only the room's recap keys, OL_RCK) */
  return f
 }catch(e){return{err:1}}}
function rcFrom(kind,x,f){
 G.recap=null;G.rcw=null;RC_SHOW=false;
 try{
  if(!f||f.err||!G.def)return;
  const l=G.los,pass=!!f.pass,o={};
  o.kind=kind==='tackle'||kind==='oob'?(pass?'complete':'run'):kind==='td'?'td':kind==='pick6'?'pick6':kind;
  if(!pass&&f.sli)o.why=f.sli>0?'SLANT INTO':'SLANT AWAY';   /* v3.79: what the slant did to this run (rides in the online recap's why field, which a run never used: no rules change) */
  if(pass){const pl=callPlay(),nm=pl?pl.name:G.cpt?G.cpt.name:null;if(nm)o.play=String(nm).toUpperCase()}
  o.def=G.def.name;if(G.look&&G.look!==G.def)o.look=G.look.name;
  const gain=kind==='td'?Math.round(100-l):Math.round(x-l);
  if(kind==='tackle'||kind==='oob'||kind==='td'||kind==='sack'||kind==='fumble')o.gain=gain;
  if(pass){
   if('tgt' in f){o.tgt=f.tgt;if('route' in f)o.route=f.route}
   if('side' in f)o.side=f.side;
   if(f.ctx!=null&&f.rn&&(kind==='tackle'||kind==='oob'||kind==='td')){const a=Math.min(Math.round(f.ctx-l),gain);o.air=a;o.yac=gain-a}
   if(f.ttt!=null)o.ttt=f.ttt;
   if(kind==='sack'){o.ttt=f.st;if(f.by)o.by=f.by;delete o.side}
   if(kind==='incomplete'){
    if(f.why==='OUT OF BOUNDS'||f.why==='DROPPED')o.why=f.why;
    else if(f.why==='BROKEN UP'){o.why=f.why;if(f.by)o.by=f.by}
    else if(f.over)o.why='OVERTHROWN'}
   if(kind==='int'||kind==='pick6'){if(f.by)o.by=f.by;if(kind==='int'&&f.ret0!=null)o.ret=Math.max(0,Math.round(f.ret0-x));if(kind==='pick6'&&f.ret0!=null)o.ret=Math.round(f.ret0)}
   if(o.by===undefined&&(kind==='tackle'||kind==='oob'||kind==='fumble')&&f.by)o.by=f.by
  }else{
   if(f.dir)o.dir=f.dir;
   if((kind==='tackle'||kind==='oob'||kind==='fumble')&&f.by)o.by=f.by}
  if(f.opt)o.opt=f.opt;
  G.rcw=f.w||null;G.recap=o;RC_SHOW=true
 }catch(e){G.recap=null;RC_SHOW=false}}
function rcKick(k,l){
 try{G.recap={kind:k.type==='punt'?'punt':k.type,dist:Math.round(k.type==='punt'?k.land-l:k.dist)};if(k.type!=='punt')G.recap.ok=k.ok?1:0;RC_SHOW=true}catch(e){G.recap=null;RC_SHOW=false}}
/* the detail lines (at most three), all caps; never undefined, NaN or null */
const OPT_RC={KC:'QB KEPT IT: THE END CRASHED',GH:'HANDED OFF: THE END STAYED HOME',GC:'HANDED OFF INTO A CRASHING END',KH:'KEPT IT INTO A WAITING END'};
function rcLines(c){
 const L=[],has=v=>v!==undefined&&v!==null&&v!==''&&!(typeof v==='number'&&!isFinite(v)),yd=n=>n+(n===1?' YARD':' YARDS');
 if(!c)return L;
 const sd=c.side?RC_WD[c.side]:null,tg=c.tgt?'TO '+c.tgt+(sd?' ('+sd+')':''):sd?'BALL TO THE '+sd:'';
 if(c.kind==='fg'||c.kind==='xp'){if(has(c.dist))L.push(yd(c.dist)+(c.ok?' · GOOD':' · NO GOOD'))}
 else if(c.kind==='punt'){if(has(c.dist))L.push(yd(c.dist))}
 else{
  if(has(c.def))L.push('PLAY: '+(c.dir||c.kind==='run'?'RUN':c.play||'PASS')+' VS '+c.def+(c.look?' (SHOWED '+c.look+')':''));
  const gn=has(c.gain)?(c.gain>0?yd(c.gain):c.gain===0?'NO GAIN':'LOSS OF '+(-c.gain)):'';
  if(c.kind==='run'||c.kind==='fumble'&&!c.tgt){const dr=c.dir==='MIDDLE'?'UP THE MIDDLE':c.dir?'TO THE '+c.dir:'';L.push([dr,gn,c.rsn&&c.kind==='run'?c.rsn:c.by?(c.kind==='fumble'?'FORCED BY ':'TACKLED BY ')+c.by:c.kind==='td'?'TOUCHDOWN':'',c.kind==='fumble'?'FUMBLED':''].filter(Boolean).join(' · '))}
  else if(c.kind==='td'&&!c.tgt){L.push([c.dir==='MIDDLE'?'UP THE MIDDLE':c.dir?'TO THE '+c.dir:'',gn,'TOUCHDOWN'].filter(Boolean).join(' · '))}
  if(!c.tgt&&(c.kind==='run'||c.kind==='td'||c.kind==='fumble')){const s=slRecap(c.why,c.dview||(G&&G.dfo)?'def':'off');if(s){if(L.length>=3)L[2]=s;else L.push(s)}}
   /* v3.79: the slant's result; always shown (it is the play's result, not a tip). With 3 lines already, it takes the third */
  else if(c.kind==='sack'){L.push(['SACK'+(c.by?' BY '+byWho(c.by):''),c.rsn||(has(c.ttt)?c.ttt.toFixed(1)+' SEC TO THROW':''),has(c.gain)?(c.gain<0?'LOSS OF '+(-c.gain):'NO LOSS'):''].filter(Boolean).join(' · '))}
  else if(c.kind==='int'||c.kind==='pick6'){L.push([c.by?'PICKED OFF BY '+byWho(c.by):'PICKED OFF',c.tgt?'TARGET '+c.tgt+(sd?' ('+sd+')':''):'',c.rsn||c.route].filter(Boolean).join(' · '))}   /* v4.40 (#98 6, 7): the banner already says the return; the defender's job in words */
  else if(c.kind==='incomplete'){
   L.push([tg,c.route,c.why==='BROKEN UP'?'BROKEN UP'+(c.by?' BY '+byWho(c.by):''):c.why].filter(Boolean).join(' · '));
   if(c.rsn)L.push(c.rsn);else if(has(c.ttt))L.push(c.ttt.toFixed(1)+' SEC TO THROW')}   /* v5.93 (#603): one reason (xpl.js) in the seconds' place */
  else{ /* complete, td pass, fumble after a catch */
   L.push([tg,c.route].filter(Boolean).join(' · '));
   if(has(c.air)&&has(c.yac)){const a=c.air<0?(-c.air)+' BEHIND THE LINE':c.air+' IN THE AIR',y=c.yac<0?', '+(-c.yac)+' LOST AFTER CATCH':' + '+c.yac+' AFTER CATCH';
    L.push((c.kind==='td'?yd(c.gain)+': ':'')+a+y+(c.rsn&&c.kind!=='fumble'?' · '+c.rsn:c.by?(c.kind==='fumble'?' · FORCED BY ':' · TACKLED BY ')+c.by:'')+(c.kind==='fumble'?' · FUMBLED':''))}
   else if(has(c.gain)){L.push(gn+(c.by?(c.kind==='fumble'?' · FORCED BY ':' · TACKLED BY ')+c.by:'')+(c.kind==='td'?' · TOUCHDOWN':'')+(c.kind==='fumble'?' · FUMBLED':''))}}}
 if(c.opt&&OPT_RC[c.opt]){if(L.length>=3)L[1]=OPT_RC[c.opt];else L.push(OPT_RC[c.opt])}   /* v3.81 READ OPTION: the read, always shown (at most 3 lines) */
 return L.filter(s=>s&&!/UNDEFINED|NAN|NULL/i.test(s)).slice(0,3)}
/* v5.41 (#331): endPlay keeps the guard, WHISTLE, the hooks and the TRAINING ROOM / DEFENSE ONLY exits, then classicResult (reads the live play), the link's
   last frame, closes the play, and applyPlay. Another engine ends through pePlayEnd (pe.js). Same events, order and draws as v5.40 (tests/pe-same.js). */
function endPlay(kind,x){
 const p=G.play;if(!p||p.phase==='done')return;
 engEmit('WHISTLE',{kind});   /* v4.18: the whistle, and the hit-stop on a forced fumble (snd.js) */

 try{pcsEnd(kind,x)}catch(e){quiet('p3:endPlay',e)}   /* v3.48: play-call stats (pda.js) */
 try{hlEnd(kind,x)}catch(e){quiet('p3:endPlay',e)}   /* v3.49: highlights and the last play (hl.js; v5.35: from the game recording) */
 cnEnd(kind,x);   /* v3.96: the coach's note log (cn.js) */
 if(G.trn)return trnEnd(kind,x);   /* v4.13: TRAINING ROOM: the play just ends (trn.js) */
 if(G.dfo)return dfoEnd(kind,x); /* v2.58: DEFENSE ONLY (TEST): the drive bookkeeping is dfo.js */
 const r=classicResult(kind,x);
 if(OL.on)lkEndEv(); /* v2.12: tell the watching phone the play is over (a last frame, then END) */
 p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;
 applyPlay(r)}
/* CLASSIC's PLAY RESULT: reads the play once, draws nothing, changes nothing */
function classicResult(kind,x){
 const p=G.play,rn=p.runner,c=(p.ret&&p.ret.car)||rn||null,bp=p.ret?{x:p.ret.car.x,y:p.ret.car.y}:{x:rn?rn.x:G.qb.x,y:rn?rn.y:20+BD()};
 let who=null;if(rn){who={nm:rn.nm,pos:rn.k,slot:PE_SLOT[plSlot(rn)],key:plKey(rn)}}
 return{kind,x,across:clamp((bp.y-20)/20,-1,1),type:p.type,run:p.type==='run',secs:p.t,clockDone:true,
  who,passer:'QB',ret:p.ret?{x0:p.ret.x0}:null,ctx:p.ct?p.ct.x:null,
  qx:G.qb.x,qy:G.qb.y,ry:rn?rn.y:20+BD(),bp,td:c?{x:c.x,y:c.y}:null,dep:p.land?Math.round(p.land.x-G.los):null,dbl:p.dbl&&p.dbl.on?p.dbl.who:null,rc:rcFacts(kind,x)}}   /* #694: dep, dbl: how far he threw, who had two men on him */
/* the bookkeeping, from the result and G's game fields only: never G.play / defs / rush / recs / ol / qb. clockDone false: the seconds come off here */
function applyPlay(r){
 const kind=r.kind,x=r.x,w=r.who;
 dbLog(r);   /* #694: who he throws to (rob.js) */
 if(!r.clockDone)peClock(r.secs);
 BN_PRE=(kind==='tackle'||kind==='sack'||kind==='fumble'||(kind==='int'&&r.ret))?.8:kind==='pick6'?.5:0;
 if(kind==='td'||kind==='pick6'){try{BN_PRE=Math.max(BN_PRE,cmTdHold(r.td))}catch(e){quiet('p3:applyPlay',e)}}   /* v4.16: the touchdown push-in holds the banner (cm.js; page only, drawing only) */
 if(kind==='int'||kind==='pick6')G.st.ints++;if(kind==='sack')G.st.sacks++;
 if(G.def&&r.type)G.rev={n:(()=>{try{const a=!G.def.card&&!dfxAdv()&&typeof DC_ALSO!=='undefined'&&DC_ALSO[G.def.id];if(a&&((Math.round(G.los)+(G.down|0)*2+Math.round(G.clock/7))%3===0)){const b=a.split(',')[0].trim();if(b.toUpperCase()!==String(G.def.name).toUpperCase())return G.def.name+' · "'+b+'"'}}catch(e){quiet('p3:applyPlay',e)}return G.def.name})(),   /* v4.06: a card with no variant uses one of its coach names about a third of the time (from the spot and clock, not G.rs) */l:G.look&&G.look!==G.def?G.look.name:null,d:1};   /* v3.57: d = it was THEIR defense call (on my snap) */
 rcFrom(kind,x,r.rc);rcpNote(kind,G.recap,w&&w.nm);   /* v3.89: the big plays of the recap (ai.js) */
 const wasPass=r.type==='pass'&&kind!=='sack'&&kind!=='incomplete'&&kind!=='int'&&kind!=='pick6';
 if(!r.clockDone&&wasPass&&w&&w.pos!=='QB')G.st.comp++;   /* v5.43: CLASSIC counts a completion at the catch (live); another engine's is counted here, from its result */
 G.bp={x:r.bp.x,y:r.bp.y,z:0};
 if(G.pat){patResult(kind==='td');return}
 const l=G.los;
 if(kind==='td'){const y=Math.round(100-l);G.st[r.type==='run'?'ryd':'pyd']+=y;if(r.type!=='run')r2Comp(y,r.ctx);G.st[r.type==='run'?'rtd':'ptd']++;if(w){const q=PLR(w.key);q.pos=w.pos;if(r.type==='run'){q.rtd=(q.rtd||0)+1;q.att++;q.ruy+=y}else{q.td++;q.rec++;q.recy+=y}}scoreTD();return}
 if(kind==='pick6'){engEmit('TURNOVER',{kind,x,pick6:true});G.st.to++;G.ost.td++;pickSix(Math.round(r.ret.x0));return}
 if(kind==='int'||kind==='fumble'){G.st.to++;engEmit('TURNOVER',{kind,x});
  turnover(x,kind==='int'?'INTERCEPTED!':'FUMBLE!',kind==='int'&&r.ret?Math.max(0,Math.round(r.ret.x0-x)):0);return}
 let stop=false,gain=0,title;
 if(kind==='sack')engEmit('SACK',{x}); /* v2.49 */
 if(kind==='incomplete'){stop=true;title='INCOMPLETE'}
 else{gain=Math.round(x-l);if(kind==='oob')stop=true;if(l+gain>=100)gain=99-l}   /* v4.57 (inv.js R2, foundation #139): a runner down short of the goal line (x 99.5-99.99) rounded to a spot ON the goal line (first and goal at 100, fd = los); he is down at the 1 */
 const nl=l+gain;
 engEmit('PLAY_END',{kind,gain,x,yds:gain,run:r.type==='run',qx:r.qx,qy:r.qy,ry:r.ry});   /* v4.18: one new pop at most, and the crowd groans a sack */
 if(gain>=20&&kind!=='incomplete')engEmit('BIG_PLAY',{yds:gain}); /* v2.49: a 20+ yard play */
 if(nl<=0&&kind!=='incomplete'){safety();return}
 if(kind!=='incomplete'){
  if(wasPass){G.st.pyd+=gain;r2Comp(gain,r.ctx)}else if(r.type==='run')G.st.ryd+=gain;
  if(w&&kind!=='sack'){const q=PLR(w.key);q.pos=w.pos;if(wasPass){q.rec++;q.recy+=gain}else if(r.type==='run'){q.att++;q.ruy+=gain}}
  const who=kind==='sack'?'SACKED!':(w?w.nm:'');
  title=kind==='sack'?'SACKED! '+gain+' YDS':(gain>0?who+' +'+gain:gain===0?who+' NO GAIN':who+' '+gain)}
 if(kind!=='incomplete')G.bd=hashBd(G.bp.y); /* v3.06: the next snap starts from the hash the play ended nearest to (an incomplete pass keeps the same side) */
 let sub;
 if(kind!=='incomplete'&&nl>=G.fd){G.down=1;G.los=nl;G.fd=Math.min(100,nl+10);G.st.fdn++;title='FIRST DOWN! '+(w?w.nm:'');sub=ORD[0]+' & '+togo()+' · '+spotTxt(nl);engEmit('FIRST_DOWN',{yds:gain})}
 else{G.los=nl;G.down++;
  if(G.down>4){showBanner('TURNOVER ON DOWNS','',1.4,()=>oppPossession(100-nl),'#ff6b6b');engEmit('DOWNS');return}
  sub=ORD[G.down-1]+' & '+togo()+' · '+spotTxt(nl)}
 G.ro=0;G.roP=0;if(!stop&&!G.hold){const c0=G.clock,h=G.qLen*2,line=G.ot?0:(G.half||c0<=h?0:h);if(oppToDef(c0-line)){G.to.op--;G.toUsed=1;sub+='\nTHEIR TIMEOUT, '+(G.to.op||'NONE')+' LEFT';engEmit('TIMEOUT',{team:'op',left:G.to.op})}   /* COACH IQ: he stops the clock */
 else if(!G.online&&!OL.on&&c0-line<=G.qLen*2/3&&c0-5>line)G.roP=5;else{G.clock=Math.max(0,c0-5);G.ro=c0-G.clock}}   /* v3.60: in the last 2 minutes the 5 s run-off ticks on screen during the pre-snap (update in p4.js) and stops at the snap; a TIMEOUT stops it where it is, so the clock never goes up */ /* v2.62: a play that ends in bounds runs 5 seconds off the clock (was 3). v2.40: remember the run-off, a timeout before the next snap gives it back */
 showBanner(title,sub,1.0,continueDrive)}
function continueDrive(){if(G.clock<=0)timeUp();else setPresnap()}
function scoreTD(){
 addSc('me',6);engEmit('TOUCHDOWN',{team:'me'});   /* v4.20: the TD fanfare (mus.js); MUSIC OFF keeps the old td notes */
 engEmit('TD_PARTY');if(!G.ot)gsWrite({k:'pat'}); /* v2.46: the touchdown is saved at once */
 if(G.ot){showBanner('TOUCHDOWN!','',2,afterScore,myC().c);return}
 showBanner('TOUCHDOWN!','EXTRA POINT OR TWO?',1.6,showPatChoice,myC().c)}
function showPatChoice(){G.mode='patchoice';updCtl();if(OL.on)olPat()}
function goForTwo(){G.st.tp[1]++;G.pat=true;G.los=98;G.down=1;G.fd=100;G.bd=0;formation();showBanner('TWO-POINT TRY','ONE PLAY FROM THE 2',1.3,setPresnap,'#ffd400')}
function patResult(ok){
 G.pat=false;
 if(ok){G.st.tp[0]++;addSc('me',2);engEmit('TWO_PT',{good:true});showBanner('TWO-POINT CONVERSION GOOD!','+2',1.8,afterScore,myC().c)}
 else{engEmit('TWO_PT',{good:false});showBanner('TWO-POINT TRY FAILED','',1.6,afterScore,'#ff6b6b')}}
function afterScore(){if(G.ot)endGame();else if(G.clock<=0)timeUp();else if(onsideOk())showKickoffChoice();else kickDeep()} /* v2.46: the score is saved before the kickoff. v3.29: KICK DEEP / ONSIDE first, where the game allows it */
/* v3.29: after a score of mine the kickoff is a choice. KICK DEEP is the old kickoff (their ball at the 25). ONSIDE: the recovery chance is 12% when they expect it (I trail or tie in the last quarter), 18% as a surprise (v3.31; was 35%), +1% per kicker accuracy point above 5, 5% to 40%. Recovered = my ball at my 46; not = their ball at my 46. 4 s off the clock either way. Not in overtime, not online, not in DEFENSE ONLY. */
const ONSIDE_X=46,ONSIDE_T=4;
const onsideOk=()=>!!G&&!G.ot&&!G.online&&!G.dfo&&!OL.on;
const onsideExp=()=>qLbl(G)==='Q4'&&G.me<=G.op;
function onsideP(){const b=onsideExp()?.12:.18,a=(RO().k&&gsNum(RO().k.acc))?RO().k.acc:5;return clamp(b+.01*(a-5),.05,.40)}
function showKickoffChoice(){G.mode='kickoff';gsWrite({k:'ko'});updCtl()}
function kickDeep(){G.rev=null;gpClose();gsWrite({k:'opp',x:25});oppPossession(25)}
function kickOnside(){gpClose();const ok=grn()<onsideP();G.clock=Math.max(0,G.clock-ONSIDE_T);
 if(G.clock>0)gsWrite(ok?{k:'me',x:ONSIDE_X}:{k:'opp',x:100-ONSIDE_X}); /* the result is saved before the banner, so a resume cannot roll it again */
 const after=()=>{if(G.clock<=0){timeUp();return}if(ok){if(halfDue())showHalf(secondHalf);else startMyDrive(ONSIDE_X)}else oppPossession(100-ONSIDE_X)};
 G.rev={n:'ONSIDE KICK: '+(ok?'RECOVERED':'THEY HAVE IT'),l:null};
 if(ok){engEmit('ONSIDE',{ok:true});showBanner('ONSIDE KICK · RECOVERED!','YOUR BALL · OWN '+ONSIDE_X,2,after,'#3ddc84')}else{engEmit('ONSIDE',{ok:false});showBanner('ONSIDE KICK · THEY HAVE IT',oppBall(100-ONSIDE_X),2,after,'#ffb020')}}
function safety(){addSc('op',2);engEmit('SAFETY');showBanner('SAFETY!','OPPONENT +2',2,()=>{if(G.ot)endGame();else if(G.clock<=0)timeUp();else oppPossession(40)},'#ff6b6b')}
function turnover(x,label,ry){const st=x>=100?20:clamp(100-x,2,98);showBanner(label,(ry>0?'RETURNED '+ry+' YDS\n':'')+oppBall(Math.round(st)),1.8,()=>oppPossession(st),'#ff6b6b')}
/* v1.88: the interceptor got all the way to your end zone: six points for them, the extra point is simulated (93%), none in overtime where it ends the game */
function pickSix(from){
 const two=!G.ot&&COACH.two&&LGD.twoWant(G.op+6-G.me,G.clock,G.qLen),xp=!G.ot&&grn()<(two?LGD.P.twoP:oppXp()),pts=G.ot?6:xp?(two?8:7):6;addSc('op',pts);engEmit('THEY_SCORE',{pts,how:'pick6'});if(!G.ot&&G.clock>0)gsWrite({k:'me',x:25});
 showBanner('PICK SIX!','RETURNED '+Math.round(from)+' YDS FOR A TOUCHDOWN\n'+(G.ot?'':two?(xp?'THEY GO FOR TWO: GOOD':'THEY GO FOR TWO: NO GOOD'):xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{
  if(G.ot){endGame();return}
  if(G.clock<=0){timeUp();return}
  oppKickoff(()=>startMyDrive(25))},'#ff6b6b')}

/* ---------- OPPONENT DRIVE REPORT (v2.13): the plays of a simulated opponent drive, and a clock that follows them ----------
   The OUTCOME of a drive is still rolled by simOpp exactly as before (pTD, pFG, pTO and the punt chance are untouched, so difficulty, ratings,
   CALL YOUR DEFENSE and the late-clock rule balance exactly as they did). odApply then WRITES the plays that lead to that outcome: down and distance,
   run or pass, yards, first downs, sacks, incompletions, and the final kick, interception or fumble. The clock cost of the drive is the sum of its plays
   (a touchdown drive takes longer than a three-and-out) instead of a flat random slice, scaled so the AVERAGE time per drive is what it was.
   Uses the game's own globals: clamp, gri, grnd (the game stream, eng.js). Nothing is stored; the log lives on the returned object. */
const OD_KT=.070;                       /* game seconds per clock unit, as a share of the quarter length (calibrated: mean drive = .335 of a quarter, as before) */
function odSample(type,ys,hot){          /* one play: {y, res} res = run | comp | inc | sack */
 if(type==='run'){const r=grn();let y=r<.12?gri(-2,0):r<.80?gri(1,5):r<.95?gri(6,11):gri(12,28);if(y>0)y=Math.round(y*ys);return{y,res:'run'}}
 const r=grn();if(r<(hot?.04:.06))return{y:-gri(3,9),res:'sack'};if(r<(hot?.30:.42))return{y:0,res:'inc'};
 const q=grn();let y=q<.45?gri(2,8):q<.85?gri(9,17):gri(18,40);return{y:Math.max(1,Math.round(y*ys)),res:'comp'}}
function odPassP(down,tg,c){let p=.55+(c.style==='PASS'?.15:c.style==='RUN'?-.15:0);if(c.late&&c.trail)p+=.2;if(c.late&&c.lead)p-=.2;if(down>=3&&tg>=7)p+=.25;if(tg<=2)p-=.3;return clamp(p,.12,.92)}
const puntSpot=n=>n>50?'THEIR '+(100-n):n<50?'YOUR '+n:'MIDFIELD';   /* #892: a punt out past the middle comes down at THEIR 49, not YOUR 51 */
const odSpot=x=>x<=50?'OWN '+Math.round(x):'YOUR '+Math.round(100-x);
function odTry(o){
 const{start,kind,sub,c}=o,E=kind==='td'?100:o.E,ys=clamp(1+c.edge*.035+.02*c.k,.75,1.35),pl=[];
 let spot=start,down=1,tg=Math.min(10,100-spot),n=0,short=false;const hot=kind==='td'||sub==='fg'||sub==='fgm';
 const push=(ty,res,y,extra)=>{const p=Object.assign({dn:down,tg,sp:spot,ty,res,y,u:0},extra||{});pl.push(p);return p};
 while((kind==='td'?spot<100:spot<E)&&n++<26){
  const rem=(kind==='td'?100:E)-spot,type=grn()<odPassP(down,tg,c)?'pass':'run';
  if(down===4&&kind!=='td'&&rem<tg){short=true;break}                         /* the drive stops short of the rolled spot: they kick from here */
  let p=odSample(type,hot?ys*1.3:ys,hot);
  if(down>=3&&rem>=tg&&p.y<tg)p={y:tg+gri(0,6),res:type==='pass'?'comp':'run'}; /* a drive that goes on converts its 3rd and 4th downs */
  if(spot+p.y<1)p.y=1-spot;
  if(kind==='td'){if(spot+p.y>=100)p.y=100-spot}else if(p.y>rem)p.y=rem;
  if(down===4&&p.y<tg){short=true;break}
  const fd=p.y>=tg,td=kind==='td'&&spot+p.y>=100;
  const q=push(type,p.res,p.y,{fd:fd&&!td,td,u:p.res==='inc'?.2:p.res==='sack'?.8:p.res==='comp'?.8:.9});
  spot+=p.y;if(fd){down=1;tg=Math.min(10,100-spot)}else{down++;tg-=p.y}
  if(td)return{pl,spot:100,kind,sub}}
 if(kind==='td')return null;
 /* the stall: they run out of downs at (about) the rolled spot, or the turnover happens */
 let stalls=down>=4?0:(kind==='to'?(grn()<.7?0:gri(1,Math.max(1,3-down))):4-down);
 if(kind==='to'&&down>=4)stalls=0;
 for(let i=0;i<stalls&&down<4;i++){
  const last=down===3&&kind!=='to',inc=grn()<.5,ty=inc||grn()<.5?'pass':'run';
  let y=last?clamp(E-spot,Math.max(-6,1-spot),tg-1):(ty==='pass'&&inc?0:gri(-2,Math.max(-2,Math.min(tg-1,3))));
  if(y>=tg)y=tg-1;if(spot+y<1)y=1-spot;
  const res=ty==='run'?'run':inc&&!last?'inc':y===0&&ty==='pass'?'inc':y<0&&ty==='pass'?'sack':'comp';
  push(ty,res,y,{fd:false,u:res==='inc'?.2:.85});spot+=y;down++;tg-=y}
 if(pl.length>24)return null;
 const sc=pl.length;
 if(kind==='to'){
  const dn4=down>=4,r=grn();
  if(dn4)push(grn()<.5?'pass':'run','down',0,{u:.6});
  else if(r<.6||!FUM_ON)push('pass','int',0,{u:.4});else push(grn()<.5?'run':'pass','fum',0,{u:.5});
  return{pl,spot,kind,sub,scr:sc}}
 if(sub==='punt'){push('punt','punt',0,{u:.3});return{pl,spot,kind,sub,scr:sc}}
 push('fg','fg',0,{u:.3,dist:Math.max(18,Math.round(117-spot))});return{pl,spot,kind,sub,scr:sc}}
/* v2.15: the plain-words description of one play for the play-by-play screen (sentence case, never undefined) */
function odDesc(p,m){
 if(p.ty==='spike')return 'Spike, clock stopped';if(p.ty==='kneel')return 'Kneel down '+p.y; /* v2.59: lg-drive 1.5 */
 const go=p.go?'Go for it: ':'';
 if(p.ty==='punt')return m.land>=100?'Punt, touchback':'Punt '+m.pyd+' yds';
 if(p.ty==='fg')return 'Field goal '+p.dist+' yds, '+(m.fgok?'good':'no good');
 if(p.res==='int')return go+'Pass intercepted';if(p.res==='fum')return go+'Fumble, lost';if(p.res==='down')return p.go?'Go for it: stopped':'Stopped on 4th down';
 if(p.res==='inc')return go+'Pass incomplete';if(p.res==='sack')return go+'Sack '+p.y;
 return go+(p.ty==='run'?'Run ':'Pass ')+(p.y>0?'+':'')+p.y}
function odText(p,m){
 const h=p.dn+'&'+(100-p.sp<=p.tg?'GOAL':p.tg)+' '+odSpot(p.sp)+': ';
 if(p.ty==='spike')return h+'SPIKE · CLOCK STOPPED';if(p.ty==='kneel')return h+'KNEEL DOWN '+p.y;
 if(p.ty==='punt')return h+'PUNT'+(m.land>=100?' · TOUCHBACK':' '+m.pyd+' YDS');
 if(p.ty==='fg')return h+'FIELD GOAL '+p.dist+' YDS · '+(m.fgok?'GOOD':'NO GOOD');
 if(p.res==='int')return h+'PASS INTERCEPTED';if(p.res==='fum')return h+'FUMBLE · LOST';if(p.res==='down')return h+(p.go?'GO FOR IT: ':'')+'STOPPED ON 4TH DOWN';
 if(p.td)return h+(p.go?'GO FOR IT: ':'')+(p.ty==='run'?'RUN':'PASS')+' '+p.y+' YDS · TOUCHDOWN';
 if(p.res==='inc')return h+'PASS INCOMPLETE';if(p.res==='sack')return h+'SACK '+p.y;
 return h+(p.go?'GO FOR IT: ':'')+(p.ty==='run'?'RUN ':'PASS ')+(p.y>0?'+':'')+p.y+(p.fd?' · 1ST DOWN':'')}
/* odApply(out,c): out is simOpp's result (out.sub = 'td' | 'fg' | 'fgm' | 'punt' | 'to'); c = {start,edge,k,late,trail,lead,style}. Rewrites out.plays, out.time, out.yd (drive yards) and adds out.log (one string per play) and out.plt (game seconds per play). */
function odApply(out,c){
 const start=clamp(Math.round(c.start),1,99),sub=out.sub;
 let E;if(out.kind==='td')E=100;else if(sub==='fg')E=Math.max(start,117-out.yd);else if(sub==='fgm')E=Math.min(start+out.yd,85);else if(out.kind==='to')E=Math.min(start+out.yd,95);else E=Math.min(start+out.yd,92);
 let r=null;for(let i=0;i<30&&!r;i++)r=odTry({start,E,kind:out.kind,sub,c});
 if(!r)return out;                                                    /* never happens in tests; the old flat numbers stay */
 const L=r.pl,last=L[L.length-1],spot=r.spot,scr=L.filter(p=>p.ty!=='punt'&&p.ty!=='fg'&&p.res!=='int'&&p.res!=='fum').length;
 const m={land:0,pyd:0,fgok:out.pts===3};
 if(sub==='punt'){const line=Math.min(spot,92),land=line+gri(34,46);m.land=land;m.pyd=Math.round(land-line);out.next=land>=100?20:clamp(100-land+gri(0,8),5,60)}
 else if(sub==='fgm'){out.next=clamp(100-Math.min(spot,85)+7,20,70)}
 else if(out.kind==='to'){out.next=clamp(100-Math.min(spot,95)+gri(0,10),5,80)}
 const base=c.late&&c.lead?1.3:c.late&&c.trail?.8:1;let sum=0;
 L.forEach(p=>{p.t=grnd(.85,1.15)*p.u;sum+=p.t});
 const sec=clamp(sum*OD_KT*c.qLen*base,c.qLen*.10,c.qLen*.75);      /* floor and cap: no 5-second drives, none longer than three-quarters of a quarter */
 const fix=sec/(sum*OD_KT*c.qLen*base);out.plt=L.map(p=>+(p.t*OD_KT*c.qLen*base*fix).toFixed(1));
 out.log=L.map(p=>odText(p,m));
 out.pl=L.map(p=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(p,m),fd:!!p.fd,td:!!p.td,bad:p.res==='int'||p.res==='fum'||p.res==='down'}));out.spEnd=clamp(Math.round(spot),0,100); /* v2.15: one small object per play for the play-by-play screen, and where the ball ends up; out.log is unchanged */out.time=sec;out.plays=Math.max(1,scr);out.yd=Math.max(0,Math.round(Math.min(spot,100)-start));
 if(out.kind==='td'){const n=out.plays;out.text=n+' PLAYS, '+out.yd+' YDS · TOUCHDOWN! (+'+out.pts+')'}
 else if(sub==='fg')out.text=out.plays+' PLAYS · FIELD GOAL IS GOOD (+3)';
 else if(sub==='fgm')out.text=out.plays+' PLAYS · FIELD GOAL MISSED!';
 else if(out.kind==='to')out.text=out.plays+' PLAYS · TURNOVER! YOUR D DELIVERED';
 else out.text=out.plays+' PLAYS · PUNT TO '+puntSpot(out.next)+'. YOUR D HELD';
 return out}
/* v2.21 odCut(out): AN OPPONENT DRIVE ENDS WHEN THE HALF OR THE GAME RUNS OUT. Called by oppDrive right after simOpp, before the drive's stats, score or clock are touched, so the report screen and the banner both get it.
   timeLeft = the seconds to the next hard stop: first half = G.clock minus the halftime line (qLen*2), second half = G.clock (the end of the game); the quarter lines are not stops. Overtime is not limited (as before).
   If the drive's plays (out.plt) fit in timeLeft nothing changes. Otherwise: play i starts at S_i = the sum of plt before it. The first play is always played in full. If the LAST play (the kick, the touchdown, the turnover) starts with time left (S_last < timeLeft) the drive counts as rolled and its clock cost is capped at timeLeft.
   Else the drive is CUT after the first play whose end S_i+plt_i reaches timeLeft: later plays are dropped (log, plt, pl, plays, yd, spEnd), the rolled result does not happen (out.pts=0, out.kind/sub 'cut': no touchdown, kick or turnover counted) and the clock cost is exactly timeLeft.
   out.stop = the clock value the drive ends on (the halftime line, or 0), so oppDrive lands on it exactly (no float drift) and the existing halfDue()/timeUp() paths take over. out.cut = 1 and out.endOf = 'half'|'game' only for a cut drive. */
function odCut(out){
 if(!G||G.ot||!Array.isArray(out.plt)||!Array.isArray(out.pl)||!out.pl.length||out.plt.length!==out.pl.length)return out; /* no plays (the __ODOFF switch, or odApply failed): the old numbers stay */
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,left=G.clock-line,P=out.plt,n=P.length;
 if(!(left>0))return out;
 let sum=0;for(let i=0;i<n;i++)sum+=P[i];
 if(sum<left)return out;                                            /* plenty of time: identical to before */
 const Sl=sum-P[n-1];
 if(Sl<left){P[n-1]=+(left-Sl).toFixed(2);out.time=left;out.stop=line;return out} /* the last play starts with time left: the drive counts, its clock cost is capped */
 let S=0,i=0;for(;i<n-1;i++){if(S+P[i]>=left)break;S+=P[i]}         /* the first play whose end reaches timeLeft */
 const pl0=out.pl[0].sp,spE=clamp(Math.round(out.pl[i+1].sp),0,100);
 out.log=out.log.slice(0,i+1);out.plt=P.slice(0,i+1);out.plt[i]=+(left-S).toFixed(2);out.pl=out.pl.slice(0,i+1);
 out.spEnd=spE;out.yd=Math.max(0,Math.round(Math.min(spE,100)-pl0));out.plays=Math.max(1,i+1);
 out.pts=0;out.kind='cut';out.sub='cut';out.next=25;out.time=left;out.stop=line;out.cut=1;out.endOf=line>0?'half':'game';
 out.text=out.plays+(out.plays===1?' PLAY':' PLAYS')+' · TIME EXPIRES. THE '+(line>0?'HALF':'GAME')+' IS OVER.';
 return out}
/* v2.14: UPGRADES MAKE THE OPPONENT'S DRIVES BEHAVE AS IF THE LEVEL WERE HIGHER. upSpent() = the credits spent on the ratings that decide the opponent's drives: RUNNING BK, O-LINE and DEFENSE (S.r.rb, S.r.ol, S.r.def) and the roster's QB arm and accuracy and WR1, WR2, WR3 speed and catching (S.ro, if it exists; it is never created here). TE and kicker are not counted. A rating v has cost the sum of upCost(r) for r = 4 .. v-1 (4 = 0, 5 = 3, 6 = 7, 7 = 12, 8 = 17, 9 = 23, 10 = 30); 4 or less counts 0. Worked out from the current ratings at every drive; nothing is saved. */
const UPSHIFT=4.5; /* levels of extra difficulty per 100 credits spent */
const UPCAP=6;     /* the most extra levels the upgrades can add */
/* v2.25 RELIEF (Standard league option S.stx.relief = 1, EASIER GAMES FOR A WEAK TEAM): teamPower() may go below 0 and the shift below 0. One place to tune: */
const RELIEF_SLOPE=10;  /* v2.28: was 4.5 (bots chat measurement).  levels of EASIER play per 100 credits-equivalent below the league average (the same as UPSHIFT to start) */
const RELIEF_CAP=-3;    /* the most extra levels of relief (a negative shift) */
function upSpent(){
 const one=v=>{let t=0;for(let r=4;r<v;r++)t+=upOld(r);return t},o=S.ro;let t=one(S.r.rb)+one(S.r.ol)+one(S.r.def);
 if(o){t+=one(o.qb.arm)+one(o.qb.acc);for(let i=0;i<3;i++)t+=one(o.wr[i].spd)+one(o.wr[i].cat)}
 return t}
/* v2.24: teamPower() = the ONE number the opponent's difficulty shift reads (credits-equivalent). Simple leagues (NFL, college, anything that is not Standard): exactly upSpent(), the same code as before (the AI teams sit at rating 4 = 0 credits, so "above the league" and "credits spent" are the same). Standard league: my team above the AVERAGE of the other 7 teams, in credits, never below 0 (std.js stdPower). Worked out fresh at every drive; nothing is saved. */
function teamPower(){if(S&&S.std&&!S.ro)ensureRo();return S&&S.std?stdPower():upSpent()}   /* v6.01: a team without its own players (MY TEAM, another team, RANKED, DAILY) in a copy of a Standard league: the single ratings come first, or their drive stopped */
/* v2.25: the opponent's shift in levels = the ONE place teamPower() is turned into levels. Zero or above: as in v2.24 (UPSHIFT x teamPower / 100, at most UPCAP). Below zero (only with RELIEF ON in a Standard league, otherwise teamPower is never negative): RELIEF_SLOPE x teamPower / 100, at least RELIEF_CAP. */
function upShift(){const t=teamPower();return t>=0?Math.min(UPCAP,UPSHIFT*t/100):Math.max(RELIEF_CAP,RELIEF_SLOPE*t/100)}
/* v1.59: the punt starts from where their drive stalled, so a short field for them means a long way back for you and the reverse (v3.27: a function, the field goal out of range punts too) */
function oppPunt(plays,start){const yd=gri(0,22),line=Math.min(start+yd,92),land=line+gri(34,46),next=land>=100?20:clamp(100-land+gri(0,8),5,60);
 return{pts:0,next,kind:'pt',sub:'punt',yd,text:plays+' PLAYS · PUNT TO '+puntSpot(next)+'. YOUR D HELD'}}
function simOpp(start,call){
 const o=G.opp,edge=o.off-S.r.def,fb=(start-25)*(start>25?.0100:.0075),fbF=(start-25)*(start>25?.0033:.0025); /* v1.59: where the drive starts matters about twice as much for scoring; v1.95: a good start (past their own 25) is worth about a third more (.0100 TD and .0033 FG per yard); a bad start is unchanged */
 const k=DKO()-EVEN; /* v5.18 (#265): DKO = DK less the ranked brains' trade (df.js); v1.53: difficulty also moves the opponent's scoring drives. v2.65: shifted by EVEN (df.js): level 5 is now even, not 'unchanged' */
 /* v1.55: a better opponent offense: higher base chances, a steeper rating edge, a two-minute drill when it trails late and clock-killing when it leads */
 const late=G.clock<=G.qLen*1.2,trail=G.op<G.me,lead=G.op>G.me;
 const ha=G.home===false?.025:G.home===true?-.025:0; /* v1.56: the opponent scores a little less on your field */
 const sh=upShift(); /* v2.25: upShift() (v2.24: min(UPCAP, UPSHIFT x teamPower / 100)); v2.24: teamPower() is the only input (was upSpent()); v2.14: upgrades count as extra levels in the opponent's touchdown chance (a default team has sh = 0) */
 let pTD=clamp(.32+edge*.052+fb+.03*(k+sh)+ha+(late&&trail?.06:0),.08,.75),pFG=clamp(.15+edge*.008+.006*k+fbF,.07,.3),pTO=clamp(.095-edge*.012-.008*k,.03,.2);
 if(call){const f=dcFactors(call.sch,call.style,late&&trail);pTD=clamp(pTD*f[0],.08,.75);pFG=clamp(pFG*f[1],.07,.3);pTO=clamp(pTO*f[2],.03,.2)} /* v1.83: CALL YOUR DEFENSE, only with a called scheme; the same clamps as above */
 /* v1.95: the clock. A scoring drive needs time: with less than TMIN seconds left in the half (or the game) the odds of a touchdown or field goal fall off fast (6 s left is about 1.2% of normal; 0 s is zero). Overtime has its own clock and is not limited. Applied after the clamps above on purpose so the .08 floor cannot bring the odds back. */
 {const left=G.ot?1e9:G.half||G.clock<=G.qLen*2?G.clock:G.clock-G.qLen*2,TMIN=Math.max(18,G.qLen*.176);
  if(left<TMIN){const f=Math.pow(Math.max(0,left)/TMIN,4);pTD*=f;pFG*=f}}
 if(!FUM_ON)pTO*=.6;   /* #775: 4 in 10 of these turnovers were fumbles; the drive goes on and ends in a punt */
 const r=grn(),time=G.qLen*grnd(.22,.45)*(late&&lead?1.3:late&&trail?.8:1),plays=gri(3,9);let out;
 if(r<pTD){const pts=grn()<oppXp()?7:6;out={pts,next:25,kind:'td',sub:'td',yd:Math.round(100-start),text:plays+' PLAYS, '+Math.round(100-start)+' YDS · TOUCHDOWN! (+'+pts+')'}}
 else if(r<pTD+pFG){ /* v3.27: where the drive stalls (spot), the distance from there, and kMake with their kicker and their along wind (x.95: they aim a little worse than perfect); past their range the drive punts instead */
  const spot=Math.min(start+gri(20,55),90),dist=Math.max(18,117-spot),kk=oppK(),pm=kMake(dist,kk.acc,kk.rng,false,windAl(true))*.95;
  if(pm<=0)out=oppPunt(plays,start);
  else if(grn()<pm)out={pts:3,next:25,kind:'fg',sub:'fg',yd:spot-start,text:plays+' PLAYS · FIELD GOAL IS GOOD (+3)'};
  else out={pts:0,next:clamp(100-spot+7,20,70),kind:'pt',sub:'fgm',yd:spot-start,text:plays+' PLAYS · FIELD GOAL MISSED!'}}
 else if(r<pTD+pFG+pTO){const yd=gri(5,40),spot=Math.min(start+yd,95);out={pts:0,next:clamp(100-spot+gri(0,10),5,80),kind:'to',sub:'to',yd,text:plays+' PLAYS · TURNOVER! YOUR D DELIVERED'}}
 else out=oppPunt(plays,start);
 out.time=time;out.plays=plays;out.p=[pTD,pFG,pTO];
 /* v2.13: the plays behind the roll and a clock that follows them; the outcome above is untouched, and if this throws the old numbers stay */
 if(!window.__ODOFF)try{odApply(out,{start,edge,k,late,trail,lead,style:call?call.style:null,qLen:G.qLen})}catch(e){window.__oderr=(window.__oderr||[]).concat(String(e&&e.stack||e))}
 return out}
/* ---------- v2.29 NEW OPPONENT DRIVES (TEST): the lg-drive simulator plays the opponent's drives ----------
   OFF for every game unless S.stx.drv === 1 (SETTINGS, "NEW OPPONENT DRIVES (TEST)") or the harness sets window.__DRV = 1 (window.__DRV = 0 forces it off). With it OFF nothing here runs: simOpp, odApply and odCut are untouched.
   simOppDrv(start,call) builds ctx from the game, runs LGD.simDrive with a seeded stream and returns the same object simOpp + odApply + odCut return, so oppDrive, the play-by-play screen, the clock, G.ost and the cut tag work as before. */
/* v2.41: OPPONENT DRIVES NEW / CLASSIC. The mark lives on the save (S.stx.drv: 1 = NEW, 0 or missing = CLASSIC), set to 1 when a league, season or install starts from v2.41; a game remembers the mode it STARTED in (G.drv, rides in the snapshot) and keeps it until it ends. window.__DRV still overrides. */
const drvPref=()=>!!(S&&S.stx&&S.stx.drv===1);
function drvOn(){const v=window.__DRV;if(v===1||v===true)return true;if(v===0||v===false)return false;if(G&&(G.drv===0||G.drv===1))return G.drv===1;return drvPref()}
const drvSeedNew=()=>Math.floor(grn()*4294967296)>>>0;
/* the stream of ONE opponent drive: the game seed mixed with the drive number (G.ost.dr), so the same game position always gives the same drive */
function drvMix(seed,n){let h=((seed>>>0)^Math.imul((n|0)+1,0x9E3779B1))>>>0;h^=h>>>16;h=Math.imul(h,0x85ebca6b)>>>0;h^=h>>>13;h=Math.imul(h,0xc2b2ae35)>>>0;h^=h>>>16;return h>>>0}
function drvRng(){if(!(typeof G.dseed==='number'&&isFinite(G.dseed)))G.dseed=drvSeedNew(); /* a game that began with the switch off (or an old snapshot) gets its seed at the first new drive */
 return LGE.mulberry32(drvMix(G.dseed,G.ost.dr))}
/* ctx for LGD.simDrive, from the game's own numbers (the same ones simOpp reads) */
function drvCtx(start,call){
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h;
 /* v2.37: team styles. offense.style = the opponent's record (null = default), defense.style = my team's (where blitz is read). With a call: the drive style comes from the record's `tend` (dcPickStyle already
    chose call.style) and the offense record goes in with pass:0, so the tendency is not counted twice; without a call the record's pass counts and driveStyle stays null. */
 const so=styOpp(),sd=styMine(),oSty=so?(call?Object.assign({},so,{pass:0}):so):null;
 return{offense:{off:G.opp.off,style:oSty},defense:{def:S.r.def,style:sd},  /* no-edge numbers of a hand-played game, as simOpp: edge = the opponent's off minus my def */
  start,qLen:G.qLen,clockGame:G.clock,clockHalf:G.ot?undefined:G.clock-line,diff:G.op-G.me,ot:!!G.ot,   /* v3.60: my timeouts in use = more clock for the drive */
  home:G.home===true?-1:G.home===false?1:0,                       /* home flag from the OPPONENT's side: simOpp's +.025 when G.home === false */
  timeouts:{off:0,def:(G.to&&toIsOn()&&!OL.on&&!G.online)?Math.max(0,G.to.me|0):0}, /* v2.59: lg-drive 1.5 reads MY timeouts (def) to decide whether the other side can kneel the game out */
  tilt:{k:DKO()-EVEN,sh:upShift(),call:call?{id:DC_NUMS[defId(call.sch)]||defId(call.sch),family:DC_FAM[defId(call.sch)],style:call.style}:null},
  driveStyle:so&&call?call.style:null,keepPlays:true,coach:coachCtx(),...(ddHooks()||toHooks())}}
function simOppDrv(start,call){
 const ctx=drvCtx(start,call),d=LGD.simDrive(ctx,drvRng()),L=d.plays||[],sub=d.sub,n0=L.length;
 const out={pts:d.pts,next:d.next,kind:d.kind,sub:sub,time:d.time,drv:1};
 if(d.tag){out.tag=d.tag;out.tags=d.tags}if(d.kneels)out.kneels=d.kneels; /* v2.59: lg-drive 1.5: TWO-MINUTE DRILL, KNEEL, GO FOR IT, FIELD GOAL TO TIE / TO TAKE THE LEAD, MILKING THE CLOCK */
 G.dsim=1;
 const last=L[n0-1],lostDowns=sub==='to'&&last&&last.res!=='int'&&last.res!=='fum';
 /* a punt's gross length is not returned by the simulator: it is inferred from where the ball goes to the other team (display text only; the result and the spot are the simulator's) */
 const m={land:0,pyd:0,fgok:sub==='fg'};
 if(sub==='punt'&&last){if(d.next===20&&last.sp>=54){m.land=100}else{const len=clamp(100-d.next+4-last.sp,34,46);m.land=last.sp+len;m.pyd=len}}
 const pl=L.map(p=>Object.assign({u:0,dist:p.ty==='fg'?Math.round(117-p.sp):0},p));
 out.log=pl.map((p,i)=>odText(p,m)+(lostDowns&&i===n0-1?' · TURNED OVER ON DOWNS':''));
 out.pl=pl.map((p,i)=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(p,m)+(lostDowns&&i===n0-1?' · turned over on downs':''),fd:!!p.fd,td:!!p.td,bad:p.res==='int'||p.res==='fum'||(lostDowns&&i===n0-1)}));
 /* game seconds per play: the simulator's own, the last one trimmed so they add up to the drive's clock cost (a play that is capped by the half or the game end) */
 const plt=pl.map(p=>+(+p.t||0).toFixed(2));
 if(n0){let s0=0;for(let i=0;i<n0-1;i++)s0+=plt[i];plt[n0-1]=+Math.max(.1,d.time-s0).toFixed(2)}
 out.plt=plt;out.spEnd=clamp(Math.round(d.endSpot),0,100);
 out.plays=Math.max(1,pl.filter(p=>p.ty!=='punt'&&p.ty!=='fg'&&p.res!=='int'&&p.res!=='fum').length);   /* the game's own count: kicks and turnover plays are not counted */
 out.yd=d.stats.yd;
 /* where the clock lands: a cut drive ends on the halftime line or 0 (d.stop); a drive whose last play was capped by the stop lands there too (as v2.21) */
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,left=G.clock-line;
 if(d.cut){out.cut=1;out.endOf=line>0?'half':'game';out.stop=line;out.pts=0;out.kind='cut';out.sub='cut';out.next=25;out.time=left}
 else if(!G.ot&&left>0&&d.time>=left-1e-9){out.stop=line;out.time=left}
 if(d.cut)out.text=out.plays+(out.plays===1?' PLAY':' PLAYS')+(d.kneels?' · KNEEL. ':' · ')+'TIME EXPIRES. THE '+(line>0?'HALF':'GAME')+' IS OVER.';
 else if(out.kind==='td'){
  if(d.try==='two'){out.try='two';out.tryGood=!!d.tryGood;out.text=out.plays+' PLAYS, '+out.yd+' YDS · TOUCHDOWN. TRY FOR TWO: '+(out.tryGood?'GOOD.':'NO GOOD.')+' (+'+out.pts+')'}   /* v2.37: lg-drive 1.4 can go for two: pts 8 (good) or 6 (no good) */
  else{if(d.try==='xp'){out.try='xp';out.tryGood=!!d.tryGood}out.text=out.plays+' PLAYS, '+out.yd+' YDS · TOUCHDOWN! (+'+out.pts+')'}}   /* the plain extra-point line exactly as before */
 else if(sub==='fg')out.text=out.plays+' PLAYS · FIELD GOAL IS GOOD (+3)';
 else if(sub==='fgm')out.text=out.plays+' PLAYS · FIELD GOAL MISSED!';
 else if(out.kind==='to')out.text=out.plays+' PLAYS · TURNOVER! YOUR D DELIVERED';
 else out.text=out.plays+' PLAYS · PUNT TO '+puntSpot(out.next)+'. YOUR D HELD';
 if(out.tags&&!d.cut)out.text+=' '+out.tags.slice(0,3).join(', ')+'.'; /* v2.59: the drive's situation, in the banner and the result bar */
 return out}
function oppPossession(start){
 G.ro=0;G.sn=1;
 if(G.clock<=0){timeUp();return}
 if(halfDue())return showHalf(secondHalf);
 if(OL.on)return olHand(start); /* v1.99 PLAY A FRIEND: the other phone gets the ball. v5.36 (#300 stage 2): below the time-up and halftime checks, so ol.js keeps no copy of them */
 if(ddLive(start))return ddStep();   /* #578: a saved game goes on in the middle of their drive, with the calls made so far */
 if(toAskDef(start))return;   /* v3.60: trailing or tied late, with timeouts: use them on defense? */
 if(ddWant()){ddBegin(start);return} /* v1.83: CALL YOUR DEFENSE (setting ON) asks first, then oppDrive rolls the drive; #578: on every down */
 oppDrive(start,null)}
/* v3.60 MY TIMEOUTS ON DEFENSE (light). In the last 2 minutes of the 4th quarter or overtime, trailing or tied, with timeouts left, one question before the opponent's drive is simulated.
   YES: the drive simulator (lg-drive, not changed) plays the drive as if there were n x 35 s more on the clock and none of my timeouts (they are being used), then that time comes off the drive's cost:
   the clock is stopped after the plays that would have run it. NO: as before. */
const toHelps=(behind,left)=>left>=20+40*Math.max(0,Math.ceil(behind/8)-1);
function toAskDef(start){try{
 if(G.toAsked===G.sn+':'+start||!G.to||!toIsOn()||OL.on||G.online||G.dfo||G.exh&&false)return false;
 const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h),tl=G.clock-line,late=G.ot||(line===0&&tl<=G.qLen*2/3);   /* v4.42 (#101): the last 2/3 of a quarter (was 120 s) */
 if(!late||!(G.to.me>0)||G.me>G.op)return false;
 /* #838: only when a stop still helps: they need about 20 s for three plays, and each score more he is behind (8 points at best) about 40 s. Not at 0-61 with 0:23, not with 0:01 left */
 if(!toHelps(G.op-G.me,tl))return false;
 G.toAsked=G.sn+':'+start;G.mode='toask';updCtl();
 engEmit('ASK_DEFENSE',{start,n:G.to.me});   /* v3.90 stage 2: the question is the ASK_DEFENSE listener (scr.js); the answer comes back through toAnswer */
 return true}catch(x){return false}}
/* v3.90: the answer to THEIR BALL (YES = use my timeouts on their drive) */
function toAnswer(yes,start){G.useTo=yes?G.to.me:0;if(ddWant()){ddBegin(start);return}oppDrive(start,null)}
/* v2.40: the opponent's timeouts. Simplest version: only a drive that ends by itself (not one the half or the game cut) with the opponent TRAILING at its start, in the last 2 minutes of a half, with the setting ON.
   Each timeout it still has takes 35 s off the drive's clock cost (the drive keeps at least 10 s), so it needs fewer ticks to do the same plays. The plays, the score and the result are the simulator's, unchanged; the engine's own timeouts are not used (it saves only 2.5 s each).
   The drive screen gets a "TIMEOUT" line (amber tag) between plays, spread over the drive; the banner text gets "TIMEOUT x n". */
const TO_SAVE=35;
/* ---------- COACH IQ (#982, Dec 31, 2026): the computer coach's late-game rules, each with its own switch ----------
   to      he calls timeouts while I run out the clock, and on his own drives right after a play (five seconds each, as mine before a snap)
   onside  after a score, still behind and short of time, he kicks onside
   fourth, two, hurry  4th downs, two-point tries, tied or before the half (lg-drive 1.8, ctx.coach)
   pv      no PREVENT when a field goal beats him, and none outside a late lead (df.js) */
const COACH={to:true,onside:true,fourth:true,two:true,hurry:true,pv:true,dc:true};   /* dc: his defense when the clock decides (df.js coachDef) */
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{COACH,oppOnside})}catch(e){quiet('p3:coach',e)}});   /* the tests' switch */
const CO_RUN=5;   /* the run-off after a play that ends in bounds (applyPlay) */
/* he trails by two scores at most, it is the last .5 quarter (one score) or .65 (two), and I could not run it all out even against the timeouts he has left. After = the down I have next.
   Before the half: only when I have to punt next and he gets enough time to do something with it. */
function oppToDef(left){if(!COACH.to||!G||G.ot||G.online||OL.on||G.dfo||G.pat||G.trn||G.tut||!G.to||!toIsOn()||!(G.to.op>0))return false;const q=G.qLen,d=G.me-G.op,h2=G.half||G.clock<=q*2;
 if(!h2)return G.down===4&&G.los<55&&left>=CO_RUN+5&&left<=q/3;
 if(d<1||d>16||left>q*(d>8?.65:.5))return false;
 return left-CO_RUN*Math.max(0,(4-G.down)-(G.to.op-1))>3}
/* how many of my kneels' run-offs he can still stop (kn.js) */
function oppToKneel(){return COACH.to&&G&&G.to&&toIsOn()&&!G.trn&&!G.tut&&(G.half||G.clock<=G.qLen*2)&&G.me-G.op<=16?G.to.op|0:0}
/* his own drive: a timeout right after this play? left = seconds left in the half when the ball is down, before the run-off */
function oppToOwn(left,st){if(!COACH.to||st.over||!(left>0))return false;const q=G.qLen,d=G.op-G.me,h2=G.half||G.clock<=q*2,close=st.spot>=72;
 if(!h2)return left<=q*.25&&st.spot>=35;
 if(d>0)return false;
 if(d>=-2&&close)return left<=q*.1;   /* he wins with a kick from here: let it run down */
 if(d===0)return left<=q*.25&&st.spot>=45;
 return left<=q*(d<-8?.5:.33)}
/* the timeouts of a drive that isn't called down by down */
function toHooks(){const on=!!G.to&&toIsOn()&&!G.online&&!OL.on&&!G.ot;G.dT=null;if(!COACH.to||!on)return null;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,T=G.dT={me:0,op:0,at:[]};
 return{tick:(dt,st)=>{const left=G.clock-line-st.t-dt*.2;if(G.to.op>T.op&&oppToOwn(left,st)){T.op++;T.at.push([st.n,0]);return dt*.2}return dt}}}
const coachCtx=()=>({fourth:COACH.fourth?1:0,two:COACH.two?1:0,hurry:COACH.hurry?1:0});
/* ONSIDE: still behind after his score. s seconds are left: he needs the ball back with time to use it, and my three downs take 15 s less what his timeouts stop. Two scores behind he needs it sooner. Under ONSIDE_T there is nothing to win. */
function oppOnside(){if(!COACH.onside||!G||G.ot||G.online||OL.on||G.dfo||!(G.half||G.clock<=G.qLen*2))return false;const d=G.me-G.op,s=G.clock;if(d<1||d>16||s<=ONSIDE_T+1)return false;
 const to=COACH.to&&G.to&&toIsOn()?G.to.op|0:0;return s<=G.qLen*(d>8?.55:.3)-CO_RUN*Math.min(3,to)}
function oppOnsideP(){return clamp(.12+.01*(oppK().acc-5),.05,.4)}
/* his kickoff after a score: then() is the ordinary one */
function oppKickoff(then){if(!oppOnside())return then();const ok=grn()<oppOnsideP();G.clock=Math.max(0,G.clock-ONSIDE_T);if(G.clock>0)gsWrite(ok?{k:'opp',x:ONSIDE_X}:{k:'me',x:100-ONSIDE_X});
 const after=()=>{if(G.clock<=0){timeUp();return}if(ok)oppPossession(ONSIDE_X);else startMyDrive(100-ONSIDE_X)};
 if(ok){engEmit('ONSIDE',{ok:false,team:'op'});showBanner('THEY KICK IT ONSIDE',oppBall(ONSIDE_X)+'\nTHEY GOT IT BACK',2.2,after,'#ff6b6b')}
 else{engEmit('ONSIDE',{ok:true,team:'op'});showBanner('THEY KICK IT ONSIDE','YOU RECOVER IT, AT THEIR '+ONSIDE_X,2.2,after,'#3ddc84')}}
function myTimeouts(s){const n0=G.useTo|0;G.useTo=0;if(!n0||!s)return;   /* v3.60: the drive is the simulator's; each timeout used stops the clock once (35 s back, the drive keeps 6 s a play) */
 const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h),left=G.clock-line,floor=Math.min(s.time,6*Math.max(1,s.plays||1));
 const used=Math.min(n0,Math.max(1,Math.ceil((s.time-floor)/TO_SAVE)));if(!(s.time>floor))return;
 const t1=Math.max(floor,s.time-used*TO_SAVE);
 if(s.cut&&t1<left-1e-9){s.cut=0;s.kind=s.sub='punt';s.next=20;s.stop=null;s.endOf=null;s.text=s.plays+(s.plays===1?' PLAY':' PLAYS')+' · YOUR TIMEOUTS STOPPED THE CLOCK. THEY PUNT.'}
 else if(s.stop!=null&&t1<left-1e-9)s.stop=null;
 s.time=Math.min(t1,left);G.to.me=Math.max(0,G.to.me-used);s.tags=(s.tags||[]).concat('YOU USED '+used+' TIMEOUT'+(used>1?'S':''));
 if(Array.isArray(s.plt)&&s.plt.length){const tot=s.plt.reduce((a,b)=>a+b,0)||1;s.plt=s.plt.map(x=>+(x*s.time/tot).toFixed(2))}}
function oppTimeouts(s){
 if(!s||!G||!G.to||!toIsOn()||OL.on||G.online||G.ot||s.cut||s.stop!=null||!(s.time>0))return;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,tl=G.clock-line;
 if(!(tl>0&&tl<=G.qLen*2/3&&G.op<G.me))return;
 const n=Math.min(G.to.op,Math.max(0,Math.floor((s.time-10)/TO_SAVE)));if(n<1)return;
 const t0=s.time,t1=t0-TO_SAVE*n;G.to.op-=n;s.time=t1;s.tos=n;
 if(Array.isArray(s.plt)&&s.plt.length)s.plt=s.plt.map(x=>+(x*t1/t0).toFixed(2));
 if(Array.isArray(s.pl)&&s.pl.length>1){const pl=s.pl.slice(),plt=Array.isArray(s.plt)&&s.plt.length===pl.length?s.plt.slice():null;
  for(let k=n;k>=1;k--){const i=Math.max(1,Math.min(pl.length-1,Math.round(k*pl.length/(n+1)))),nx=pl[i];
   pl.splice(i,0,{dn:nx.dn,tg:nx.tg,sp:nx.sp,desc:'Clock stopped',fd:false,td:false,bad:false,to:1});if(plt)plt.splice(i,0,0)}
  s.pl=pl;if(plt)s.plt=plt}
 if(typeof s.text==='string')s.text+=' TIMEOUT'+(n>1?' X'+n:'')+'.';
 return n}
/* ---------- #578 CALL YOUR DEFENSE ON EACH DOWN (owner, Dec 27, 2026) ----------
   The drive simulator plays their drive from its seed with the calls made so far (G.dd.calls) and stops at the first down that has none. The same seed and calls always give the same plays, so nothing but the calls is
   saved (gs.js), and leaving the game never undoes a play. The screen is the DEF_CALL listener (d below); without one the game asks once a drive, as before (dcAsk).
   The listener gets {start, down, tg (or 'GOAL'), sp (yards from THEIR goal line), clock (game seconds left), first, last (null or the newest play {txt, call: my id or null for AUTO, + its PBP row}), drv {p, r, yd}, go(id),
   and more: pl (this drive's PBP rows), togo (tg as a number), plays, time, ids (the calls so far), prev (my last call or null), sug (the suggested id), lean ('PASS' or 'RUN' when three calls of one kind in a row
   made them lean, else null), to {me, op}}. It answers once with go('c3'), go('auto') (this down) or go('rest') (no more questions this drive); the same as ddCall(id) and ddRest().
   Not in RANKED (rk.js), DAILY (everyone plays the same challenge), online or DEFENSE ONLY. */
const ddWant=()=>dcIsOn()&&!(G&&G.daily);
const ddFam=id=>DC_FAM[id]||'Z';   /* the id as it was called: switching BASIC / ADVANCED in the middle of a drive changes nothing behind you */
const ddKnown=id=>DEFD.some(d=>d.id===id);
/* the calls of the drive being played, or null (no down-by-down drive, or AUTO from its first snap: then it is the plain drive) */
function ddCalls(){const d=G&&G.dd;return d&&Array.isArray(d.calls)&&d.calls.length?d.calls:null}
function ddLive(start){const d=G.dd;if(!d)return false;
 if(d.start===start&&d.dr===G.ost.dr&&Array.isArray(d.calls)&&d.calls.every(ddKnown)&&(d.calls.length||d.rest))return true;delete G.dd;return false}
function ddBegin(start){if(!(ENG.on&&ENG.on.DEF_CALL)){dcAsk(start);return}
 G.dd={start,dr:G.ost.dr,calls:[],rest:0,use:G.useTo|0};G.useTo=0;ddStep()}
/* what drvCtx adds for LGD.simDrive: the calls, and the timeouts right after a play (mine if I said YES, theirs when they trail in the last 2/3 of a quarter of a half): such a play takes a fifth of its time, as an incompletion */
function ddHooks(peek){const d=G.dd,C=ddCalls();if(!d||(!C&&!peek))return null;
 const h=G.qLen*2,line=G.half||G.clock<=h?0:h,T=d.tos={me:0,op:0,at:[]},lean=k=>LGD.downLean((C||[]).slice(0,k).map(ddFam)),on=!!G.to&&toIsOn()&&!G.online;let k=0;
 return{snap:()=>{const i=k++,id=C&&C[i];if(id)return{id:LGD.downTable().T[id]?id:DC_NUMS[id]||id,family:ddFam(id),lean:lean(i)};return peek&&!d.rest?'stop':null},
  tick:(dt,st)=>{if(!on)return dt;const left=G.clock-line-st.t-dt;
   if(d.use>T.me&&G.to.me>T.me){T.me++;T.at.push([st.n,1]);return dt*.2}
   if(!G.ot&&G.to.op>T.op&&(COACH.to?oppToOwn(G.clock-line-st.t-dt*.2,st):G.op<G.me&&left>0&&left<=G.qLen*2/3)){T.op++;T.at.push([st.n,0]);return dt*.2}
   return dt}}}
function ddTimeouts(s,T){if(!T||!T.at.length)return;
 G.to.me=Math.max(0,G.to.me-T.me);G.to.op=Math.max(0,G.to.op-T.op);if(T.op)s.tos=T.op;
 if(Array.isArray(s.pl)){const pl=s.pl.slice(),pt=Array.isArray(s.plt)&&s.plt.length===pl.length?s.plt.slice():null;
  for(const[n]of T.at.slice().reverse()){const nx=pl[n+1];if(!nx)continue;pl.splice(n+1,0,{dn:nx.dn,tg:nx.tg,sp:nx.sp,desc:'Clock stopped',fd:false,td:false,bad:false,to:1});if(pt)pt.splice(n+1,0,0)}
  s.pl=pl;if(pt)s.plt=pt}
 if(T.me)s.tags=(s.tags||[]).concat('YOU USED '+T.me+' TIMEOUT'+(T.me>1?'S':''));
 if(T.op&&typeof s.text==='string')s.text+=' TIMEOUT'+(T.op>1?' X'+T.op:'')+'.'}
/* the game's suggestion: a sound call for the down, not always the best one, so thinking for yourself pays more. No random number is drawn: it hangs on the game's seed, the drive and the play. */
function ddSuggest(a){const r=(LGD.dcHash((G.dseed|0)+':'+G.dd.dr+':'+a.n)%1000)/1000,h=G.qLen*2,left=a.clock-(a.clock>h?h:0),pick=L=>L[Math.min(L.length-1,Math.floor(r*L.length))];
 if(!G.ot&&G.me>G.op&&a.clock<=G.qLen*.25&&a.sp<80&&!(COACH.pv&&G.me-G.op<=3&&a.sp>=45))return'pv';   /* #716, #913: no PREVENT inside the 20, there is no field behind it */
 if(a.togo<=2)return a.sp>=97?pick(['gl62','bear','c1']):pick(['bear','c1','b1',a.sp>=90?'c2m':'c3']);
 if(a.sp>=90)return pick(['c1','c2m','bear','b1','c2','c1']);   /* #913: inside the 10 nothing is deep any more: mostly man, no COVER 3 or COVER 4 (NFL: half man from the 6 to the 10) */
 if(a.down>=3&&a.togo>=7||a.down===2&&a.togo>=9||left<=G.qLen*.15)return pick(['c4','fz','c2','c1','b1','c2m']);
 if(a.down===3)return pick(['c1','b1','2mrat','c3']);
 return pick(['c3','c1','under','c2','bear','fz','c1'])}
/* plays what is called; stops and asks, or ends the drive through oppDrive as any drive */
function ddStep(){const d=G.dd,start=d.start;G.poss='opp';let r=null;
 if(!d.rest)try{r=LGD.simDrive(Object.assign(drvCtx(start,null),ddHooks(true)),drvRng())}catch(e){quiet('p3:ddStep',e);d.rest=1}
 if(!r||!r.stopped||!ddWant()||!(ENG.on&&ENG.on.DEF_CALL)){d.rest=1;if(!d.calls.length)G.useTo=d.use|0;gsWrite({k:'opp',x:start});oppDrive(start,null);return}
 const a=r.at,T=d.tos,pl=r.plays.map(p=>({dn:p.dn,tg:p.tg,sp:p.sp,desc:odDesc(Object.assign({u:0,dist:0},p),{land:0,pyd:0}),fd:!!p.fd,td:false,bad:false,ty:p.ty,y:p.y,res:p.res,t:p.t}));
 for(const[n]of T.at)if(pl[n])pl[n].to=1;
 const L=pl[pl.length-1],nc=d.calls.length,run=pl.filter(p=>p.ty==='run').length,pas=pl.filter(p=>p.ty==='pass').length;
 const o={start,down:a.down,tg:a.spot+a.tg>=100?'GOAL':a.tg,togo:a.tg,sp:a.spot,clock:Math.max(0,G.clock-a.t),n:a.n,first:!nc,pl,last:L?Object.assign({},L,{txt:L.desc,call:nc&&!(d.au||[])[nc-1]?d.calls[nc-1]:null}):null,drv:{p:pas,r:run,yd:a.spot-start},plays:a.n,time:a.t,ids:d.calls.slice(),prev:nc?d.calls[nc-1]:null,
  go:id=>id==='rest'?ddRest():ddCall(id),
  to:{me:Math.max(0,(G.to?G.to.me:0)-T.me),op:Math.max(0,(G.to?G.to.op:0)-T.op)}};
 const ln=LGD.downLean(d.calls.map(ddFam));o.lean=ln>0?'PASS':ln<0?'RUN':null;o.sug=d.sug=ddSuggest(o);
 G.mode='dcall';gsWrite({k:'opp',x:start});updCtl();engEmit('DEF_CALL',o)}
/* the answers. false = not now, or not a defense */
function ddAsking(){return!!(G&&G.dd&&!G.dd.rest&&G.mode==='dcall')}
function ddCall(id){if(!ddAsking())return false;const au=id==='auto'?1:0;id=au?G.dd.sug:defId(id);if(!ddKnown(id))return false;if(!au)G.dcLast=id;G.dd.calls.push(id);(G.dd.au=G.dd.au||[]).push(au);ddStep();return true}
function ddRest(){if(!ddAsking())return false;G.dd.rest=1;ddStep();return true}   /* AUTO, REST OF DRIVE. ALWAYS AUTO = dcSet(0), then this */
function oppDrive(start,call){
 G.poss='opp';const pk0=PS.openG===G;PS.openG=null;let s=null;
 const dd=ddCalls();   /* #578: they were called down by down: always the drive simulator, and the timeouts are already in it */
 if(drvOn()||dd){try{s=simOppDrv(start,call)}catch(e){s=null;window.__drverr=(window.__drverr||[]).concat(String(e&&e.stack||e))}} /* v2.29: the new drive simulator, only with the switch on; if it ever throws the old simOpp plays this drive */
 if(!s)s=simOpp(start,call);if(dd&&s.drv)try{ddTimeouts(s,G.dd.tos)}catch(e){quiet('p3:oppDrive',e)}else try{myTimeouts(s)}catch(e){quiet('p3:oppDrive',e)}if(!s.drv)try{odCut(s)}catch(e){window.__oderr=(window.__oderr||[]).concat(String(e&&e.stack||e))} /* v2.21: the drive ends when the half or the game runs out (the new simulator cuts its own drives) */
 if(!dd&&s.drv&&COACH.to){try{ddTimeouts(s,G.dT)}catch(e){quiet('p3:oppDrive',e)}G.dT=null}else if(!(dd&&s.drv))try{oppTimeouts(s)}catch(e){window.__toerr=(window.__toerr||[]).concat(String(e&&e.stack||e))}
 {const o2=G.ost;o2.dr++;o2.pl+=s.plays;o2.yd+=s.yd;if(s.kind==='td')o2.td++;else if(s.kind==='fg')o2.fg++;else if(s.kind==='to')o2.to++;else if(s.kind==='pt')o2.pt++}
 const after=()=>{delete G.dd;
  G.clock=s.stop!=null?s.stop:Math.max(0,G.clock-s.time);if(s.pts)addSc('op',s.pts);engEmit('OPP_DRIVE',{pts:s.pts||0,kind:s.kind}) /* v2.49: a takeaway */ /* v2.21: s.stop = the halftime line or 0 when the drive ran into it (set by odCut) */
  if(G.ot&&s.pts>0){endGame();return}
  if(G.clock<=0){timeUp();return}
  if(halfDue())return showHalf(secondHalf); /* v2.21: the same call oppPossession and setPresnap make when the clock is on the halftime line */
  const mine=()=>{gsWrite({k:'me',x:s.next}); /* v2.46: the drive is decided and saved */
  startMyDrive(s.next)};if(s.pts>0)oppKickoff(mine);else mine()};
 /* v2.15: with PLAY DETAIL ON the drive is shown as a quick play-by-play (about 2 s); otherwise, and if anything goes wrong, the 2.7 s banner as before. Either way `after` does exactly what it did. */
 let shown=false;if(pbpWant(s)){try{shown=pbpShow(s,after)}catch(e){try{pbpClear()}catch(x){quiet('p3:oppDrive',x)}}}
 if(s.kind==='cut'&&s.endOf==='game'&&!G.ot&&G.me===G.op+(s.pts||0))s.text=String(s.text).replace('THE GAME IS OVER.','TIED: OVERTIME IS NEXT.');   /* v3.60 */
 if(!shown){const go=()=>showBanner('OPPONENT DRIVE',call?s.text+'\n'+dcLine(call):s.text,2.7,after,G.oc.c);
  /* v2.20: the park shot comes before this banner. When the play-by-play screen shows instead (above) there is no shot here: that screen covers the change of possession, and the shot runs after it, at startMyDrive. The opening drive of a game that starts on defense already had its shot (PS.openG). */
  if(pk0)go();else parkRun(go)}}
/* v3.90 stage 2: their drive's play-by-play screen is the PLAY_RESULT listener (scr.js, pbpOpen); the engine asks for it here and owns the mode change */
function pbpShow(s,done){return engEmit('PLAY_RESULT',{s,done,begin:()=>{G.mode='pbp';updCtl()}})===true}
/* v5.36 (#300 stage 2): ONE new series at spot x (own yards), used by startMyDrive, startOT and the online hand-off (ol.js olHand), so the three can't drift */
function newSeries(x){G.los=x;G.down=1;G.fd=Math.min(100,x+10);G.bd=0;G.pat=false}
function startMyDrive(x){
 G.rev=null;   /* v4.40 (bulletin #97): the last-call line only describes your last snap before their drive */
 G.ro=0;newSeries(x);formation();G.poss='me';
 parkRun(()=>showBanner('YOUR BALL','OWN '+x,.9,setPresnap,null,true))} /* v2.20: the park shot, then the banner */
function timeUp(){if(G.me===G.op&&!G.ot)startOT(otToss());else endGame()}
/* v5.36 (#300 stage 2): who gets the ball first in overtime. Offline: always you (v3.60). Online: a toss from the game's own random stream on the phone where time ran out;
   the winner is the room state's po when the OT state is written (both phones then know it: engState's otf). */
function otToss(){return OL.on?(grn()<.5?'me':'opp'):'me'}
function startOT(first){G.ot=true;G.clock=60;G.otf=first==='opp'?'opp':'me';G.rev=null;G.ro=0;newSeries(25);
 const R='\n1:00 ON THE CLOCK. STILL TIED AFTER THAT: A TIE.';
 if(G.otf==='opp'){showBanner('OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. '+G.opp.name+' GET THE BALL FIRST, AT THEIR 25.'+R,4,()=>oppPossession(25),'#ffd400');return}
 formation();showBanner('OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. YOU GET THE BALL FIRST, AT YOUR 25.'+R,4,setPresnap,'#ffd400')}   /* v3.60: the real rules, said once */

/* ---------- kicks ---------- */
/* v1.60: field goal / extra point formation: nine blockers on the line (five linemen, a tight end on each side), a holder and the kicker behind them; the defense stacks the line with two gunners and two deep men */
function kickFormation(kl,blk){
 const cl=x=>Math.min(x,109),L=[-6,-4.5,-3,-1.5,0,1.5,3,4.5,6];
 G.ol=[-3,-1.5,0,1.5,3].map(o=>mk('OL',kl-1,20+o));
 G.qb=mk('QB',kl-7,20);
 G.recs=[mk('WR',kl-1.8,20-6,{n:1,nm:S.names.wr[0]}),mk('WR',kl-1.8,20+6,{n:2,nm:S.names.wr[1]}),mk('WR',kl-1,20+4.5,{n:3,nm:S.names.wr[2]}),mk('K',kl-8.5,21.5,{n:4,nm:S.names.k||'KICKER'}),mk('TE',kl-1,20-4.5,{n:5,nm:S.names.te||'TE'})];
 G.dl=[17.5,19.5,21.5,23.5].map(y=>mk('DL',cl(kl+1.2),y));
 G.lb=[14.5,20.5,25.5].map(y=>mk('LB',cl(kl+1.4),y));
 G.db=[mk('DB',cl(kl+1.8),12.5),mk('DB',cl(kl+1.8),27.5),mk('DB',cl(kl+17),18),mk('DB',cl(kl+17),22)];
 if(blk){G.db[2].x=cl(kl+1.5);G.db[2].y=9;G.db[3].x=cl(kl+1.5);G.db[3].y=31} /* v3.28: a BLOCK call: the two deep men come up on the line too (drawn after the snap only; the kick screen does not show the field) */
 G.ol.forEach((e,i)=>dress(e,'me',i));dress(G.qb,'me',0);G.recs.forEach((e,i)=>dress(e,'me',i));[G.dl,G.lb,G.db].forEach(a=>a.forEach((e,i)=>dress(e,'op',i)));
 G.defs=[...G.dl,...G.lb,...G.db];G.rush=[]}
/* ---------- v3.27 KICKING BATCH 1 ----------
   kMake(dist,acc,rng,xp,al) = the chance of a make with perfect aim, perfect wind correction and exactly the minimum power, from kickFire's own physics (maxR = 40 + 3.5*rng + al, al = the tail wind in yards; sigma as in kickFire; the miss spread g has sd 1; a kick is good when |off| <= 3.5, so the chance is 2*Phi(3.5/sigma)-1 = erf(3.5/(sigma*sqrt2))). 0 past the range. */
const kErf=x=>{const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x);return s*y};
function kMake(dist,acc,rng,xp,al){const R=40+3.5*rng+(al||0);if(dist>R)return 0;const sg=(.59+(10-acc)*.13)*(dist/30)*(1+.4*dist/R)*(xp?.5:1);return kErf(3.5/(sg*Math.SQRT2))}
/* THE GAME'S WIND: G.wind={c,a} set once at kickoff (c = crosswind, a = along the field), x1.5 in a rain game (c max 9, a max 6). It rides in the snapshot. Online games keep the old per-kick crosswind and no along wind. */
function windNew(){let c=Math.round(grnd(-6,6)*2)/2,a=Math.round(grnd(-4,4)*2)/2;if(wxRain()){c=clamp(Math.round(c*1.5*2)/2,-9,9);a=clamp(Math.round(a*1.5*2)/2,-6,6)}return{c,a}}
/* the along wind for a kick, + = at the back of the kicking team. Teams switch ends every quarter: +a in quarters 1 and 3 (and overtime), -a in 2 and 4, for MY kicks; the opponent's sign is the opposite. */
function windAl(opp){if(!G||!G.wind||OL.on||G.online)return 0;const q=qLbl(G),f=(q==='Q2'||q==='Q4')?-1:1;return(opp?-1:1)*f*G.wind.a}
const kRange=()=>40+3.5*RO().k.rng+windAl();
function windTxt(){if(!G||!G.wind||OL.on||G.online)return'';const c=G.wind.c,a=windAl(),p=[];
 if(c)p.push('WIND '+Math.round(Math.abs(c)*1.5)+' MPH '+(c<0?'LEFT':'RIGHT'));
 if(a)p.push(Math.round(Math.abs(a)*1.5)+' MPH '+(a>0?'AT YOUR BACK':'IN YOUR FACE'));return p.join(', ')}
/* the opponent's kicker: the game carries only the team's off and def numbers, so a kicker of 5 and 5 unless the opponent has his own */
/* v3.27: the opponent's extra point: .90 + .008 * kicker accuracy (5 = .94; it was a flat .93) */
const oppXp=()=>.90+.008*oppK().acc;
const oppK=()=>{const k=G&&G.opp&&G.opp.k;return k&&gsNum(k.acc)&&gsNum(k.rng)?k:{acc:5,rng:5}};
/* ---------- v3.28 KICKING BATCH 2, PART 1: THE RUSH METER and THE BLOCK CALL ----------
   The meter (G.ka.rt, seconds) runs while the finger is down on the kick screen. It is full after KRUSH_T seconds (FG 1.6, XP 2.0; a BLOCK call fills 30% faster). Each 0.1 s held past full adds 5% block chance (cap 40%); a BLOCK call adds a flat 6% even on a quick kick. The defense's call (SAFE or BLOCK) is made when the kick screen opens: 15%; 30% when the kick would tie or take the lead in the last half quarter; 25% when the kick is 45 yd or more; halved after a fake and again after a second one. */
const KRUSH_T={fg:1.6,xp:2.0},KBLK_FAST=1.3,KBLK_FLAT=.06,KBLK_CAP=.40;
function kBlockChance(type,dist){const q=G.qLen,pts=type==='xp'?1:3;let p=.15;
 if(!G.ot&&G.clock<=q/2&&G.me<=G.op&&G.me+pts>=G.op)p=Math.max(p,.30);
 if(type==='fg'&&dist>=45)p=Math.max(p,.25);
 return p*Math.pow(.5,Math.min(2,G.fakes|0))}
const kRushT=a=>KRUSH_T[a.type==='xp'?'xp':'fg']/(a.kd==='BLOCK'?KBLK_FAST:1);
const kBlockP=a=>Math.min(KBLK_CAP,Math.max(0,(a.rt||0)-kRushT(a))/.1*.05)+(a.kd==='BLOCK'?KBLK_FLAT:0);
/* ---------- v3.28 FAKE FIELD GOAL: one live snap from the kick formation. The holder (QB at los-7) has the ball; the TE runs a flat (4 yd to his side), WR3 an out at 5; the other receivers and the kicker block. The defense is the block call, drawn on this snap: SAFE = the two gunners cover the TE and WR3 man to man, the two deep men stay deep, the other seven rush; BLOCK = all eleven rush. Tap the holder to run with him (the DRAW's runner code). ---------- */
function fakeAssign(){
 const kd=G.fake.kd,te=G.recs[4],w3=G.recs[2];G.cover=[];G.zone=[];G.rush=[];G.bjs=null;
 if(kd==='BLOCK'){G.rush=G.defs.slice();return}
 const gs=[G.db[0],G.db[1]].sort((a,b)=>a.y-b.y),rs=[te,w3].sort((a,b)=>a.y-b.y);
 G.cover.push([gs[0],rs[0]],[gs[1],rs[1]]);
 G.zone.push([G.db[2],{dep:16,y:10,w:10}],[G.db[3],{dep:16,y:30,w:10}]);
 G.rush=[...G.dl,...G.lb]}
function fakeKeep(){ /* a tap on the holder: he runs (the DRAW's handoff code, with the holder as the runner) */
 const p=G.play;if(!G.fake||!p||p.phase!=='back'||p.dr||p.thrown)return;
 p.rn={name:'FAKE FG',k:'dive',c:3,hole:{x:G.los+4,y:G.qb.y},stage:'hole'};p.dr={rb:G.qb,hand:0};p.ci=3;drawHand(p)}
function doFake(){
 const l=G.los,kd=grn()<kBlockChance('fg',fgDist())?'BLOCK':'SAFE';G.fakes=(G.fakes|0)+1; /* the first fake still faces the full chance; later calls are halved */
 kickFormation(l,kd==='BLOCK');
 for(const r of G.recs){r.x0=r.x;r.y0=r.y;delete r.yb;r.pi=0;r.cont=false;r.route='block';r.path=[]}
 const te=G.recs[4],w3=G.recs[2];
 te.route='flat';te.path=[{x:te.x+1.5,y:te.y-4}];
 w3.route='out';w3.path=[{x:w3.x+6,y:w3.y},{x:w3.x+6,y:w3.y+6}];
 G.fake={kd};G.rn=null;G.def=G.look={id:'kfk',name:'FAKE FG · KICK D: '+kd,fam:'P',hi:1,lbw:0,dbw:0,p:[],lb:[],db:[],names:[]};
 snap('pass')}
function startKickAim(type){
 const dist=type==='xp'?33:fgDist(),wind=(G.wind&&!OL.on&&!G.online)?G.wind.c+Math.round(grnd(-1,1)*2)/2:Math.round(grnd(-6,6)*2)/2,al=windAl();
 const kd=grn()<kBlockChance(type,dist)?'BLOCK':'SAFE';
 kickFormation(type==='xp'?110-dist+7:G.los,kd==='BLOCK');
 G.ka={type,dist,wind,al,kd,rt:0,maxR:40+RO().k.rng*3.5+al};G.mode='kickaim';ctrl.kaim=null;updCtl();
 if(kicksAuto()&&!(G.tut&&TUT.on))autoKick()}   /* v3.41: KICKS AUTO (a setting): the kick goes at once with a fair pull; the guided drive still teaches the kick */
function kickFire(dx,dy){
 const a=G.ka;if(!a||G.mode!=='kickaim')return;
 const power=clamp(dy/140,.05,1),reach=power*a.maxR,aimOff=clamp(-dx/100,-1,1)*10;
 const g=(grn()+grn()+grn()-1.5)*2;
 const xpE=a.type==='xp'?.5:1; /* v1.45: extra points are easier: half the miss spread and half the wind */
 const sigma=(.59+(10-RO().k.acc)*.13)*(a.dist/30)*(1+.4*power)*xpE;
 const off=aimOff+a.wind*a.dist*.006*xpE+g*sigma;
 const short=reach<a.dist,ok=!short&&Math.abs(off)<=3.5;
 const sxk=a.type==='xp'?110-a.dist:G.los-7;
 const pb=kBlockP(a),blk=pb>0&&grn()<pb; /* v3.28: a blocked kick (no draw when the chance is 0, so a quick kick against SAFE is the same stream as before) */
 G.st[a.type==='xp'?'xp':'fg'][1]++;if(ok&&!blk)G.st[a.type==='xp'?'xp':'fg'][0]++;
 G.rev={n:(a.type==='xp'?'EXTRA POINT':'FIELD GOAL')+({SAFE:'',BLOCK:' VS A BLOCK TRY',RUSH:' VS A RUSH'}[a.kd]||''),l:null}; /* the LAST PLAY label after a kick; v3.60: in words, never the code name (KICK D: SAFE) */
 G.kick=blk?{type:a.type,dist:a.dist,t:0,dur:.7,ok:false,blk:1,sx:sxk,fx:sxk+2.5,fy:20+grnd(-1.5,1.5)}:{type:a.type,dist:a.dist,t:0,dur:1.5,ok,sx:sxk,fx:short?sxk+reach:110,fy:20+(short?off*reach/a.dist:off)};
 G.ka=null;ctrl.kaim=null;G.mode='kick';if(a.type==='fg'){const fl=G.fgl==='half'?G.qLen*2:0;G.clock=Math.max(fl,G.clock-5);G.fgl=null}engEmit('KICK',{type:'fg'})} /* v2.62: a field goal runs 5 seconds off the clock; a late kick no longer ends the half or the game by itself (the half stops at the halftime line, the game at 0) */
function doKick(type){
 if(OL.on&&OL.wd)return; /* t2: early on the field, waiting for the defense's pick */
 if(!G||G.mode!=='presnap')return;
 hnKick();
 if(type==='fg'){G.fgl=lateKick();startKickAim('fg');return}
 if(type==='fake'){if(G.down===4)doFake();return}
 const l=G.los,k={type:'punt',t:0,dur:1.8};
 if(type==='short'&&l>=50){ /* v3.27 PUNT SHORT: lands at 100 - grnd(3,14), no return; 10% (rng 7+: 7%, rng 3-: 14%) it rolls into the end zone */
  const rg=RO().k.rng,pTb=rg>=7?.07:rg<=3?.14:.10;k.sx=l-6;k.short=1;k.tb=grn()<pTb;k.land=k.tb?100+grnd(1,6):100-grnd(3,14);k.fx=Math.min(k.land,108);k.fy=20+grnd(-5,5);
  G.kick=k;G.mode='kick';G.clock=Math.max(0,G.clock-4);updCtl();engEmit('KICK',{type:k.type});return}
 const net=clamp(34+RO().k.rng*1.7+windAl()*1.5+grnd(-5,7),24,64);
 k.sx=l-6;k.land=l+net;k.tb=k.land>=100;k.fx=Math.min(k.land,108);k.fy=20+grnd(-5,5);
 G.kick=k;G.mode='kick';G.clock=Math.max(0,G.clock-4);updCtl();engEmit('KICK',{type:k.type})}
function updateKick(dt){
 const k=G.kick;k.t+=dt;const u=clamp(k.t/k.dur,0,1);
 G.bp={x:k.sx+(k.fx-k.sx)*u,y:20+(k.fy-20)*u,z:Math.sin(Math.PI*u)*(k.type==='punt'?14:7)};
 if(k.t<k.dur)return;
 G.mode='banner';G.kick=null;const l=G.los;rcKick(k,l);
 if(k.blk){engEmit('KICK_RESULT',{type:k.type,ok:false,blk:true});if(k.type==='xp')showBanner('KICK IS BLOCKED!','NO GOOD',1.7,afterScore,'#ff6b6b');else{const st=Math.max(20,107-l);gsWrite({k:'opp',x:st});showBanner('KICK IS BLOCKED!',oppBall(Math.round(st)),1.8,()=>oppPossession(st),'#ff6b6b')}return} /* v3.28: no return touchdowns; a field goal gives the ball over at the spot of the kick (100 - (los - 7), at least their 20) */
 if(k.type==='xp'){
  if(k.ok){addSc('me',1);engEmit('KICK_RESULT',{type:'xp',ok:true});showBanner('EXTRA POINT IS GOOD!','+1',1.6,afterScore,myC().c)}
  else{engEmit('KICK_RESULT',{type:'xp',ok:false});showBanner('EXTRA POINT NO GOOD','',1.5,afterScore,'#ff6b6b')}
 }else if(k.type==='fg'){
  if(k.ok){addSc('me',3);engEmit('KICK_RESULT',{type:'fg',ok:true});showBanner('FIELD GOAL IS GOOD!','+3',2,afterScore,myC().c)}
  else{engEmit('KICK_RESULT',{type:'fg',ok:false});gsWrite({k:'opp',x:Math.max(20,100-l)});showBanner('NO GOOD!','',1.6,()=>oppPossession(Math.max(20,100-l)),'#ff6b6b')}
 }else{
  const st=k.tb?20:clamp(100-k.land,3,98);gsWrite({k:'opp',x:st});
  showBanner(k.tb?'PUNT · TOUCHBACK':k.short?'PUNT · DOWNED AT THE '+Math.round(100-k.land):'PUNT '+Math.round(k.land-l)+' YDS',oppBall(Math.round(st)),1.6,()=>oppPossession(st))}}

/* ---------- game over ---------- */
function endGame(){
 if(OL.on)return olEnd(); /* v1.99: an online game ends on both phones with the same score, no log, no credits */
 G.mode='over';updCtl();try{recGameEnd()}catch(e){quiet('p3:endGame',e)}try{pdaEnd()}catch(e){quiet('p3:endGame',e)}
 let win=G.me>G.op,tie=G.me===G.op,gm=G.me,go=G.op;
 const pt=G.exh?null:lgPoTie(G.me,G.op); /* v2.35: a tied playoff game of a local league: the engine's rule decides it (lg.js lgPoTie) */
 if(pt){win=pt.me;tie=false;if(pt.me)gm+=3;else go+=3}
 if(G.exh){gsClear();engEmit('FINAL',{exh:true,win,tie,gm,go});return}   /* v3.90 stage 2: the post screen is the FINAL listener (scr.js) */
 const crB=crGame(win,tie,S.phase==='playoff',null,G.me-G.op);let cr=crB.cr;   /* v3.72: the credits table (cl.js CR_EARN), same values */
 const lbl=G.label;
 const lb0=glList().slice(-1)[0];glAdd();sqNote(lb0);bxAdd(gm,go);const bxk=(r=>r?r.slice(0,6):null)(OL.on?null:bxBuild(gm,go)); /* v3.89: the week key of the recap kept on this phone */ /* v2.86: the box score of this hand-played game, in its own device key (bx.js) */ /* v2.16: if a record was added, keep the credits spent on upgrades for the stats upload (device key, not the save) */
 /* v1.84: the game log record goes in S right before the result is recorded, so the same save writes both */
 const ov0=S.over;cr=afterGameRecord(win,tie&&S.phase==='reg',cr);const crW=crWhy(cr,crB,[[ 'TITLE',S.over==='champ'&&ov0!=='champ'?CR_EARN.title:0],['RIVALRY WIN',(typeof AW!=='undefined'&&AW.rv&&AW.rv.win)?CR_EARN.rival:0]]);
 S.last=(win?'W ':tie?'T ':'L ')+gm+'-'+go+(G.home===false?' AT ':' VS ')+G.opp.name;save();try{saveNow()}catch(e){quiet('p3:endGame',e)}gsClear(); sqKick(); /* v2.16: stats upload, after the save, never waits */ /* v1.77: the result is on disk, so the saved game goes */
 const pog=awPog();awNoteGame(G.opp,gm,go,win,tie,pog);   /* v3.47 */
 engEmit('FINAL',{exh:false,win,tie,gm,go,pt,lbl,cr,crW,pog,title:S.over==='champ'&&ov0!=='champ',bxk})}   /* v3.90 stage 2: everything decided; the post screen is the FINAL listener (scr.js) */

/* ---------- halftime and box score (v1.45) ---------- */
function secondHalf(){if(G.first==='me')showBanner('2ND HALF KICKOFF',G.opp.name+' RECEIVE THE BALL',2,()=>oppPossession(25),G.oc.c);else showBanner('2ND HALF KICKOFF','YOU RECEIVE THE BALL',1.6,()=>startMyDrive(25),'#ffd400')}
const halfDue=()=>G&&!G.ot&&!G.half&&G.clock>0&&G.clock<=G.qLen*2;
function showHalf(cont){
 G.half=true;if(G.to){G.to.me=3;G.to.op=3} /* v2.40: back to 3 each at halftime */
 for(const s of['me','op']){G.qs[s][1]+=G.qs[s][2];G.qs[s][2]=0}
 G.mode='half';updCtl();
 let tnl=(()=>{try{return G.online||OL.on?null:tnHalfLine(G.tnO,G.tnD,tnLv())}catch(e){return null}})();   /* v3.88: one line when the computer has a strong read on you (middle and top levels) */
 let tryl=(()=>{try{return OL.on||!cnSetOn()?null:cnTryLine(G)}catch(e){return null}})();   /* v3.96: the coach's TRY: line (cn.js) */
 try{const h=htPlan();if(h){tnl=tnl?tnl+' '+h.line:h.line;if(h.try){if(!tryl)tryl='TRY: '+h.try+'.';else tnl+=' TRY: '+h.try+'.'}}}catch(e){quiet('p3:showHalf',e)}   /* v4.11: the 2nd-half plan (tl.js) */
 engEmit('HALF',{tnl,tryl,cont});   /* v3.90 stage 2: the halftime screen is the HALF listener (scr.js) */
 if(OL.on&&!OL.quiet)olHalfW()}

/* ===== sprites.js ===== */
/* Pixel Pigskin: sprites.js (PPSPR), the player art, look 2: CLEAN (board #450, owner's pick, Dec 25 2026), with the styles of MY TEAM (Dec 28 2026).
   A dark ink line round the whole man, light from above, a helmet logo in LOGO COLOR, sleeve and side numbers, a full cage, a true 3-point stance, and real back figures.
   In here: skin tones, the skeleton and poses, the uniform palette, the figure makers (side, front and back), the pose leans (tackled fall, dive, missed-tackle lunge, locked lineman), the pick jump, the ground shadow and the ball.
   Standalone: it reads no game globals, so the game builds it in (build.sh, before ps.js) and the play pack's SPRITES view and the lab load this
   same file (D:\Pigskin\src\sprites.js); nobody keeps a copy. It sets PPSPR (and window.PPSPR). The game's caches and side/uniform choices stay
   in ps.js (figBmp, figPv, figFront, figSide) and drawP (p4-play.js) works out the pose clocks from the play, then draws through PPSPR.player.
   LIGHTER (version 6, board #632, the owner's pick): no black outline; see bitmap().
   LOGOS (version 5): helmet.art = 'M' 'star' 'ball' 'dia' 'plus' 'peak' 'bolt' 'spark' 'shield' 'burst' 'crown' 'crest' (rt.js's ids), helmet.letter = the letter for 'M', helmet.bare = 1 for no stripe.
   No art, or a name it doesn't know = the wing. Letters are strokes, no font. A man facing left keeps his letter the right way round.
   STYLES (since version 4, board #593): helmet.look, jersey.look and pants.look = 'matte' | 'metal' | 'chrome' | 'camo' | 'pixel' | 'carbon' | 'fade' | 'pin' | 'tiger' | 'ice' | 'hex' (the names of teamart.js).
   No look, or a name it doesn't know = plain cloth, pixel for pixel as version 2. The second colour is the piece's own: helmet.stripe, jersey.trim, pants.stripe. The sleeves follow the jersey when they have its colour.
   TWO STRIPE COLORS ON THE HELMET (version 8, Dec 30 2026): helmet.stripe2 = the second stripe color, down the middle of a wider stripe; helmet.edge = 1: the other way round, stripe in the middle and stripe2 outside. None given = as before, pixel for pixel.
   TWO COLORS AND STRIPES (version 7, Dec 29 2026): helmet.second, jersey.second, pants.second = the second colour of fade, pin, tiger, camo, pixel, carbon, ice, hex (none = as before); socks.lines, jersey.lines = 'none' | 'one' | 'two' | 'three' | 'wide' | 'half' (none given = the one band of before); jersey.band = the colour of the sleeve stripes (else the trim).
   A greenish uniform gets a pale line all round (grass(), EDGE). The helmet logo is T.badge as big as in version 6.
   CALLS: make(u,skin,pose,ph,face,R,sc,mk) -> {c,ax,ay}  (u = a uniform, skin = SK[tone][0], pose stand|ready|p3|run, ph 0..1 run phase in 8ths,
          face 1 right / -1 left, R device px per game unit, sc scale (default SCALE), mk 1 = the COLOR HELP helmet ring);
          frontMake(u,skin,pose,ph,back,ppu); lean(kind,t,dir,fs) -> {ang,ox} for 'fall' | 'dive' | 'miss' | 'lock' (t = seconds; for 'lock' the wobble phase);
          jump(t) -> the pick jump height in game units; player(ctx,x,y,R,o) draws one figure and its shadow (x,y = the feet in game units on the
          canvas, o = {b: a make() bitmap, ang, ox, jump, alpha, src (a tinted copy of b.c)}); ball(ctx,x,y,z) with ctx in game units. */
var PPSPR=(function(){
'use strict';
const T={badge:.74,L1:3.7,L2:3.5,TO:4.5,UA:2.7,FA:2.5,neck:2.45,stride:0.88,rlean:0.28,leg:1.65,arm:1.3,body:1.0,pads:1.0,head:0.9,hand:1.35,belt:0.8,pstripe:0.6,hstripe:0.75,mask:0.5,logo:1,num:0.55,tv:0.85,eye:1,gloss:0.35,seam:0.2,seamK:0.25,shade:0.17,hi:0.2,line:0.42,ink:'#0d1220'};
const SK=[['#f1c9a0','#d9a97c'],['#c68c5f','#a96f45'],['#8a5a3b','#6e4429']];
const hx7=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h);const hx6=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h)?h:'#808080',fgHx=(v,d)=>typeof v==='string'&&/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
const FG_OL={w:.45,col:c=>shK(c,.5)};
const SCALE=1.15,FG_W=22,FG_H=24,FG_AX=11,FG_AY=22,FRB={W:14,H:20,AX:7,AY:19},FGSH=[5.75,1.3,.2],PI=Math.PI;
const shK=(h,k)=>{const n=parseInt(hx6(h).slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(v*k)));return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('')};
const lum=h=>{const n=parseInt(hx6(h).slice(1),16);return(.3*((n>>16)&255)+.59*((n>>8)&255)+.11*(n&255))/255};
const mix=(a,b,t)=>{const p=h=>{const n=parseInt(hx6(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]},A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* light and dark steps that also work on white and on black cloth */
const dk=(h,t)=>mix(h,lum(h)>.8?'#5b6b86':'#070a16',t);
const LOOKS=['matte','metal','chrome','camo','pixel','carbon','fade','pin','tiger','ice','hex'];
function fgPal(u,tone){const h=u.helmet,j=u.jersey,H=hx6(h.shell),J=hx6(j.main),SL=fgHx(j.sleeve,J),P=hx6(u.pants.main),S=hx6(u.socks.main),t=hx6(j.trim),G=hx6(u.gloves||j.trim),B=hx6(u.shoes),Q=hx6(u.pants.stripe),C=hx6(u.socks.stripe),HS=hx6(h.stripe);
 return Object.assign({H,hk:shK(H,.78),hl:shK(H,1.16),hs:HS,m:hx6(h.mask),lg:fgHx(h.logo,HS),J,jl:shK(J,1.18),jk:shK(J,.78),t,tb:fgHx(j.band,t),tk:shK(t,.78),n:fgHx(j.number,t),sl:SL,slk:shK(SL,.76),P,pk:shK(P,.74),q:Q,qk:shK(Q,.78),S,sk:shK(S,.78),c:C,ck:shK(C,.78),g:G,gk:shK(G,.78),b:B,bk:shK(B,.78),skin:tone,skd:shK(tone,.8),e:'#1a1a1a'},hx7(h.stripe2)&&{h3:h.stripe2,he:h.edge?1:0},LOOKS.includes(h.look)&&{lh:h.look,h2:fgHx(h.second,'')},Object.prototype.hasOwnProperty.call(ART,h.art)&&{art:h.art,ltr:GLY[String(h.letter||'M').toUpperCase()[0]]?String(h.letter||'M').toUpperCase()[0]:'M'},h.bare&&{ns:1},LOOKS.includes(j.look)&&{lj:j.look,j2:fgHx(j.second,'')},LOOKS.includes(u.pants.look)&&{lp:u.pants.look,p2:fgHx(u.pants.second,'')},{ss:STR[u.socks.lines]?u.socks.lines:'',as:STR[j.lines]?j.lines:''})}
const L1=T.L1,L2=T.L2,TO=T.TO,UA=T.UA,FA=T.FA;
const POSES={
 stand:{lean:.08,hd:.04,tilt:0,legs:[[.20,.12],[-.16,.06]],arms:[[.12,.42],[-.16,.12]]},
 ready:{lean:.62,hd:.36,tilt:.02,legs:[[.98,1.22],[.12,.72]],arms:[[.55,1.45],[.25,1.2]]},
 p3:{lean:1.34,hd:1.04,tilt:.22,legs:[[1.22,1.46],[.10,.98]],arms:[[.1,.1],[-.35,.9]],down:1}};
function run(ph){const p=ph*PI*2,legs=[],arms=[],st=T.stride;
 for(let i=0;i<2;i++){const q=p+i*PI,c=Math.cos(q),s=Math.sin(q);legs.push([st*c+.16,.22+1.25*Math.max(0,-s)+.18*Math.max(0,-c)])}
 for(let i=0;i<2;i++){const q=p+i*PI,c=-Math.cos(q);arms.push([.95*c-.05,.95*c+1.5+.15*c])}
 return{lean:T.rlean,hd:.16,tilt:.02,legs,arms,lift:.8*(1-Math.abs(Math.cos(p)))}}
function fgSolve(kind,ph){
 const P=kind==='run'?run(ph):POSES[kind]||POSES.stand,hip={x:0,y:0},sh={x:TO*Math.sin(P.lean),y:-TO*Math.cos(P.lean)},hd=P.hd,nk=T.neck,head={x:sh.x+nk*Math.sin(hd),y:sh.y-nk*Math.cos(hd)};
 const legs=P.legs.map(([a,b])=>{const k={x:L1*Math.sin(a),y:L1*Math.cos(a)},bb=a-b,an={x:k.x+L2*Math.sin(bb),y:k.y+L2*Math.cos(bb)};
  const t=Math.max(-.25,Math.min(.95,-bb*.6)),heel={x:an.x-.9*Math.cos(t),y:an.y-.9*Math.sin(t)+.2},toe={x:an.x+1.9*Math.cos(t),y:an.y+1.9*Math.sin(t)+.2};return{k,an,heel,toe,t}});
 const arms=P.arms.map(([u,f])=>{const e={x:sh.x+UA*Math.sin(u),y:sh.y+UA*Math.cos(u)};return{e,w:{x:e.x+FA*Math.sin(f),y:e.y+FA*Math.cos(f)}}});
 let low=-1e9,minx=1e9,maxx=-1e9;legs.forEach(l=>{low=Math.max(low,l.heel.y+.5,l.toe.y+.5)});
 if(P.down){const w={x:sh.x+.9,y:low-1.15};arms[0]={e:{x:(sh.x+w.x)/2-.35,y:(sh.y+w.y)/2},w}}   /* the 3-point hand is on the grass */
 [hip,sh,head,{x:head.x+3.2,y:0},{x:head.x-3,y:0}].forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)});legs.forEach(l=>[l.k,l.an,l.heel,l.toe].forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)}));arms.forEach(a=>[a.e,a.w].forEach(p=>{minx=Math.min(minx,p.x);maxx=Math.max(maxx,p.x)}));
 return{P,hip,sh,head,legs,arms,tx:-(minx+maxx)/2,ty:-low-(P.lift||0),tilt:P.tilt||0}}
/* ---- shapes ---- */
const F=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
function smooth(c,p){const n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.beginPath();const s=m(p[n-1],p[0]);c.moveTo(s[0],s[1]);for(let i=0;i<n;i++){const q=m(p[i],p[(i+1)%n]);c.quadraticCurveTo(p[i][0],p[i][1],q[0],q[1])}c.closePath()}
function poly(c,p){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath()}
function limbP(c,a,b,wa,wb){const an=Math.atan2(b.y-a.y,b.x-a.x);c.beginPath();c.arc(a.x,a.y,wa/2,an+PI/2,an-PI/2);c.arc(b.x,b.y,wb/2,an-PI/2,an+PI/2);c.closePath()}
const seam=(c,col)=>{if(T.seam){c.lineJoin='round';c.lineWidth=T.seam*2;c.strokeStyle=dk(col,T.seamK);c.stroke()}};
const fill=(c,col,sm)=>{if(sm)seam(c,col);c.fillStyle=col;c.fill()};
function limb(c,a,b,wa,wb,col,sm){limbP(c,a,b,wa,wb);fill(c,col,sm)}
/* STRIPES of a sock (s, knee to ankle) and a sleeve (a, shoulder to elbow): where the bands lie along the limb */
const STR={none:{s:[],a:[]},one:{s:[[.5,.66]],a:[[.74,1.02]]},two:{s:[[.36,.5],[.64,.78]],a:[[.44,.62],[.82,1.02]]},three:{s:[[.3,.42],[.52,.64],[.74,.86]],a:[[.3,.44],[.58,.72],[.86,1.02]]},wide:{s:[[.4,.76]],a:[[.52,1.02]]},half:{s:[[.1,.58]],a:[[.1,1.02]]}};
function bands(c,id,w,a,b,t0,t1,wa,wb,col){if(!id){band(c,a,b,t0,t1,wb,col);return}c.save();limbP(c,a,F(a,b,w==='a'?.86:1),wa,wb*(w==='a'?1.02:1));c.clip();STR[id][w].forEach(q=>band(c,a,b,q[0],q[1]+(w==='a'&&q[1]>1?.3:0),wa*1.6,col));c.restore()}
/* a band across a limb */
function band(c,a,b,t0,t1,w,col){const p=F(a,b,t0),q=F(a,b,t1);c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.lineWidth=w;c.lineCap='butt';c.strokeStyle=col;c.stroke()}
/* light from above and in front, shade below and behind, painted only on what is already there */
function light(c,p,q,k){const g=c.createLinearGradient(p[0],p[1],q[0],q[1]);if(!g)return;g.addColorStop(0,'rgba(255,255,255,'+T.hi*k+')');g.addColorStop(.42,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(8,12,34,0)');g.addColorStop(1,'rgba(8,12,34,'+T.shade*k+')');c.fillStyle=g;c.fill()}
/* ---- styles: the pattern of a piece, in its own frame: a = up along the piece (0 to L), b = across it (-W to W). The caller has clipped to the piece and turned the canvas.
   A man is 25 to 60 screen pixels tall, so every pattern is a few big shapes: they must read as a style, not as noise. D = the far side's darker colours ---- */
const CAMO=[[.2,-1.5,1.5,.9,.3],[1.5,1.3,1.35,.85,-.4],[2.9,-1.1,1.5,.8,.2],[4.1,1.0,1.4,.8,-.2],[5.3,-1.2,1.2,.8,.4]],CAMO2=[[1.0,-.2,.8,.5,.5],[2.3,.8,.9,.5,-.3],[3.6,-.4,.85,.5,.2],[.2,1.5,.8,.5,0],[4.9,.2,.8,.45,-.4],[2.0,-1.9,.8,.5,.3]];
const PIX='1021002120110201210021012001120210012',SHARD=[[0,-3,1.9,-2.2,1.2,.1,1],[0,.2,1.4,1.0,.2,2.7,-1],[1.5,.3,3.3,1.2,1.7,3,1],[1.9,-2.7,3.8,-1.5,2.4,.2,-1],[3.1,.4,5.2,.2,4.1,2.6,-1],[3.7,-2.9,5.8,-1.6,4.3,.2,1]];
function tex(c,st,col,alt,L,W,D,helm,two){D=D||(x=>x);const rc=(a,b,h,w,k)=>{c.fillStyle=D(k);c.fillRect(a,b,h,w)},ell=(q,k)=>{c.fillStyle=D(k);q.forEach(e=>{if(e[0]-1<L){c.beginPath();c.ellipse(e[0],e[1],e[3],e[2],e[4],0,7);c.fill()}})};
 const gr=(x0,y0,x1,y1,S)=>{const g=c.createLinearGradient(x0,y0,x1,y1);if(!g)return;S.forEach(q=>g.addColorStop(q[0],D(q[1])));c.fillStyle=g;c.fillRect(-1.5,-W-1,L+3,W*2+2)},dark=lum(col)<.13;
 if(BOLD){const dk2=lum(col)<.13,A=two||(dk2?mix(col,'#ffffff',.42):dk(col,.72)),B=two?mix(two,col,.5):mix(col,'#ffffff',dk2?.62:.6);
  if(st==='camo'){ell([[.1,-1.5,1.7,1.25,.3],[2.4,1.1,1.75,1.2,-.3],[4.9,-1.0,1.7,1.15,.2]],A);ell([[1.6,-1.4,1.0,.7,.3],[4.1,1.6,1.0,.7,-.2]],B);return}
  if(st==='pixel'){const g=1.5;let i=0;for(let a=-.3;a<L+.4;a+=g)for(let b=-W-.1;b<W+.2;b+=g){const v='A.BA.A.AB.A.'[i++%12];if(v!=='.')rc(a,b,g+.04,g+.04,v==='A'?A:B)}return}
  if(st==='hex'){const h=1.02,v=h*.866;let i=0;c.fillStyle=D(two||(lum(col)>.7?dk(col,.42):mix(col,'#ffffff',.5)));for(let a=.1;a<L+1;a+=h*1.75,i++)for(let b=-W+(i%2)*v*1.15;b<W+v;b+=v*2.3){c.beginPath();for(let k=0;k<6;k++){const t=k*PI/3;c[k?'lineTo':'moveTo'](a+h*Math.cos(t),b+h*Math.sin(t))}c.closePath();c.fill()}return}
  if(st==='ice'){[[[-.4,-3],[2.7,-3],[.9,1.2]],[[1.6,3],[4.6,3],[3.4,-1.4]],[[4.2,-3],[6.4,-3],[5.4,.8]]].forEach(q=>{poly(c,q);c.fillStyle=D(two||(lum(col)>.7?mix(col,'#58b4e6',.7):mix(col,'#eaf8ff',.86)));c.fill()});return}
  if(st==='tiger'){c.fillStyle=D(two||(lum(col)<.22?alt:dk(col,.9)));for(let a=-.1,i=0;a<L+.9;a+=1.62,i++){const s=i%2?1:-1;c.beginPath();c.moveTo(a-.62,s*(W+.6));c.lineTo(a+.1,-s*W*1.05);c.lineTo(a+.82,s*(W+.6));c.closePath();c.fill()}return}
  if(st==='metal'){gr(L,W,0,-W,[[0,dk(col,.18)],[.3,col],[.42,mix(col,'#ffffff',.85)],[.55,mix(col,'#ffffff',.85)],[.68,col],[1,dk(col,.5)]]);return}
  if(st==='pin'){c.fillStyle=D(alt);for(let b=-W+.75;b<W;b+=1.55)c.fillRect(-1.5,b,L+3,.5);return}
  if(st==='carbon'){rc(-1.5,-W-1,L+3,W*2+2,two?col:dk2?mix(col,'#ffffff',.08):dk(col,.62));const g=1.05;let j=0;for(let a=-.6;a<L+.6;a+=g,j++)for(let b=-W-.4+(j%2)*g;b<W+.4;b+=g*2)rc(a,b,g,g,two||(dk2?mix(col,'#ffffff',.34):dk(col,.28)));return}}
 if(st==='chrome'){gr(L,0,0,0,[[0,mix(col,'#ffffff',.72)],[.2,mix(col,'#ffffff',.3)],[.43,mix(col,'#ffffff',.88)],[.5,dk(col,.66)],[.74,dk(col,.1)],[1,mix(col,'#ffffff',.5)]])}
 else if(st==='metal'){gr(L,W,0,-W,[[0,mix(col,'#ffffff',.2)],[.3,mix(col,'#ffffff',.62)],[.46,col],[.66,mix(col,'#ffffff',.26)],[1,dk(col,.42)]])}
 else if(st==='camo'){ell(CAMO,two||(dark?mix(col,'#ffffff',.34):dk(col,.62)));ell(CAMO2,two?mix(two,col,.5):dark?mix(col,'#ffffff',.17):mix(col,'#ffffff',.32))}
 else if(st==='pixel'){const g=.82;let i=0;for(let a=-.4;a<L+.4;a+=g)for(let b=-W-.2;b<W+.2;b+=g){const v=PIX[(i*7+(i>>3))%PIX.length];i++;if(v==='1')rc(a,b,g+.04,g+.04,two||(dark?mix(col,'#ffffff',.26):dk(col,.66)));else if(v==='2')rc(a,b,g+.04,g+.04,two?mix(two,col,.5):mix(col,'#ffffff',dark?.12:.3))}}
 else if(st==='carbon'){rc(-1.5,-W-1,L+3,W*2+2,two?col:dark?mix(col,'#ffffff',.1):dk(col,.3));const g=.62;let j=0;for(let a=-.6;a<L+.6;a+=g,j++)for(let b=-W-.4+(j%2)*g;b<W+.4;b+=g*2)rc(a,b,g,g,two||(dark?mix(col,'#ffffff',.3):dk(col,.68)))}
 else if(st==='fade'){if(helm)gr(0,W,0,-W,[[.2,col],[.85,alt]]);else gr(L,0,0,0,[[.22,col],[.95,alt]])}
 else if(st==='pin'){c.fillStyle=D(alt);for(let b=-W+.35;b<W;b+=1.12)c.fillRect(-1.5,b,L+3,.27)}
 else if(st==='tiger'){c.fillStyle=D(two||(lum(col)<.22?alt:dk(col,.88)));let i=0;for(let a=.1;a<L+.6;a+=.92,i++){const s=i%2?1:-1,w=W*(i%3?1.25:1.0);c.beginPath();c.moveTo(a-.05,s*(W+.5));c.quadraticCurveTo(a+.1,s*W*.4,a-.55,s*(W-w));c.quadraticCurveTo(a+.55,s*W*.35,a+.55,s*(W+.5));c.closePath();c.fill()}}
 else if(st==='ice'){SHARD.forEach(q=>{poly(c,[[q[0],q[1]],[q[2],q[3]],[q[4],q[5]]]);c.fillStyle=D(q[6]>0?two||mix(col,'#eaf8ff',.62):dk(col,.26));c.fill()});c.lineWidth=.26;c.strokeStyle=D('#eaf8ff');c.beginPath();[[0,-2.6,2.6,.2],[2.6,.2,1.4,2.8],[2.6,.2,5.6,-1.4]].forEach(q=>{c.moveTo(q[0],q[1]);c.lineTo(q[2],q[3])});c.stroke()}
 else if(st==='hex'){const h=.78,v=h*.866;c.lineWidth=.24;c.strokeStyle=D(two||(lum(col)<.5?mix(col,'#ffffff',.5):dk(col,.5)));c.beginPath();let i=0;for(let a=0;a<L+1;a+=h*1.5,i++)for(let b=-W-v+(i%2)*v;b<W+v;b+=v*2){for(let k=0;k<6;k++){const t=k*PI/3;c[k?'lineTo':'moveTo'](a+h*Math.cos(t),b+h*Math.sin(t))}c.closePath()}c.stroke()}}
let BOLD=false;const FULL=2.4;   /* from this many screen pixels a game unit the man wears the full pattern (a PC, a man zoomed in); below it the bold one (phones and iPads: 1.1 to 2.3) */
const small=k=>{BOLD=k/((typeof devicePixelRatio==='number'&&devicePixelRatio)||1)<FULL};
const PLN=st=>st&&st!=='matte';
/* paint a style on the piece whose outline is path(); o = the frame's zero, u = its up direction */
function wear(c,st,path,o,u,col,alt,L,W,D,helm,two){if(!PLN(st))return;c.save();path();c.clip();c.transform(u[0],u[1],-u[1],u[0],o[0],o[1]);tex(c,st,col,two||alt,L,W,D,helm,two);c.restore()}
const wearLimb=(c,st,a,b,wa,wb,col,alt,D,two)=>{if(!PLN(st))return;const l=Math.hypot(a.x-b.x,a.y-b.y)||1;wear(c,st,()=>limbP(c,a,b,wa,wb),[b.x,b.y],[(a.x-b.x)/l,(a.y-b.y)/l],col,alt,l+wa/2,wa/2,D,0,two)};
const plate=pl=>Math.abs(lum(pl.J)-lum(pl.n))>.2?pl.J:dk(pl.n,.8);   /* behind a number on a patterned jersey */
const LK=st=>st==='matte'?.45:st==='chrome'||st==='metal'?.55:1;
function leg(c,l,hip,pl,far){const k=l.k,an=l.an,f=far?.15:0,D=x=>far?dk(x,f):x,W=T.leg,below=F(k,an,.18);
 limbP(c,F(k,an,.1),an,W*1.42,W*1.0);fill(c,D(pl.S),1);
 bands(c,pl.ss,'s',k,an,.5,.62,W*1.6,W*1.24,D(pl.c));
 const t=l.t,d=[Math.cos(t),Math.sin(t)],n=[-d[1],d[0]],P=(a,b)=>[an.x+d[0]*a+n[0]*b,an.y+d[1]*a+n[1]*b];
 smooth(c,[P(-1.05,-.35),P(-.1,-.75),P(.7,-.5),P(1.7,-.05),P(2.0,.5),P(1.6,.74),P(-1.05,.74),P(-1.2,.3)]);fill(c,D(pl.b),1);
 poly(c,[P(-1,.5),P(1.75,.5),P(1.6,.76),P(-.95,.76)]);c.fillStyle=lum(pl.b)>.5?dk(pl.b,.5):'#8f96a3';c.fill();
 /* the pants: thigh into knee */
 limbP(c,hip,k,W*1.98,W*1.42);if(T.seam)seam(c,D(pl.P));limbP(c,k,below,W*1.42,W*1.34);if(T.seam)seam(c,D(pl.P));
 limbP(c,k,below,W*1.42,W*1.34);fill(c,D(pl.P));limbP(c,hip,k,W*1.98,W*1.42);fill(c,D(pl.P));wearLimb(c,pl.lp,hip,k,W*1.98,W*1.42,pl.P,pl.q,D,pl.p2);if(!far){limbP(c,hip,k,W*1.98,W*1.42);light(c,[hip.x+1,hip.y-1],[k.x-1,k.y+1.2],.8*LK(pl.lp))}
 if(!far){c.beginPath();c.moveTo(hip.x,hip.y);c.lineTo(k.x,k.y);c.lineTo(below.x,below.y);c.lineWidth=T.pstripe;c.lineCap='butt';c.lineJoin='round';c.strokeStyle=pl.q;c.stroke()}}
function arm(c,s,a,pl,far){const D=x=>far?dk(x,.15):x,W=T.arm;
 limb(c,a.e,a.w,W*1.22,W*.95,D(pl.skin),1);
 const h=F(a.e,a.w,1.12);limb(c,F(a.e,a.w,.93),h,T.hand,T.hand*1.05,D(pl.g),1);
 {const q=F(s,a.e,.86),w=W*(far?1.7:1.95),st=pl.sl===pl.J?pl.lj:'';limb(c,s,q,w,W*1.4,D(pl.sl),1);wearLimb(c,st,s,q,w,W*1.4,pl.J,pl.t,D,pl.j2);if(!far){limbP(c,s,q,w,W*1.4);light(c,[s.x+.4,s.y-1.3],[a.e.x-.6,a.e.y+.8],LK(st))}}
 bands(c,pl.as,'a',s,a.e,.74,1.02,W*1.95,W*1.4,D(pl.tb));
 if(!far&&T.tv){const m=F(s,a.e,.22),r=Math.atan2(a.e.y-s.y,a.e.x-s.x)-PI/2;c.save();c.translate(m.x,m.y);c.rotate(r);if(PLN(pl.lj)&&pl.sl===pl.J){c.fillStyle=plate(pl);c.fillRect(-.9*T.tv,-1.05*T.tv,1.8*T.tv,2*T.tv)}c.fillStyle=pl.n;c.fillRect(-.62*T.tv,-.8*T.tv,.44*T.tv,1.5*T.tv);c.fillRect(.18*T.tv,-.8*T.tv,.44*T.tv,1.5*T.tv);c.restore()}}
function dome(c){c.beginPath();c.moveTo(2.55,-.62);c.bezierCurveTo(2.3,-2.3,.9,-3.0,-.5,-2.95);c.bezierCurveTo(-2.2,-2.85,-3.15,-1.6,-3.1,-.05);c.bezierCurveTo(-3.08,.9,-2.8,1.6,-2.35,2.15);c.bezierCurveTo(-1.5,2.35,-.6,2.3,.15,2.62);c.bezierCurveTo(.75,2.7,1.0,2.2,.95,1.6);c.bezierCurveTo(.9,1.0,.75,.5,1.05,-.05);c.bezierCurveTo(1.45,-.5,2.0,-.62,2.55,-.62);c.closePath()}
/* ---- the helmet's logo (version 5): helmet.art = one of MY TEAM's logos, on a circle of radius 10. No art, or a name it doesn't know = the wing ---- */
const ART={star:[[0,-10],[3.2,-3.5],[10,-3.2],[4.8,1.4],[6.4,8.8],[0,4.8],[-6.4,8.8],[-4.8,1.4],[-10,-3.2],[-3.2,-3.5]],dia:[[0,-10],[8,0],[0,10],[-8,0]],plus:[[-3.2,-9.5],[3.2,-9.5],[3.2,-3.2],[9.5,-3.2],[9.5,3.2],[3.2,3.2],[3.2,9.5],[-3.2,9.5],[-3.2,3.2],[-9.5,3.2],[-9.5,-3.2],[-3.2,-3.2]],
 peak:[[-10,8],[-3.4,-4.5],[-.6,-.8],[3,-9],[10,8]],bolt:[[4,-10.5],[-7.5,2],[-1.2,2],[-4,10.5],[7.5,-3],[1.4,-3]],spark:[[0,-11],[3,-3],[11,0],[3,3],[0,11],[-3,3],[-11,0],[-3,-3]],
 shield:[[-8,-8.2],[0,-10],[8,-8.2],[8,0],[5.6,6],[0,10],[-5.6,6],[-8,0]],burst:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>{const r=i%2?5.6:10.5,a=i*Math.PI/8-Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r]}),crown:[[-8.6,8],[-10,-6.5],[-4.8,-.8],[0,-9.5],[4.8,-.8],[10,-6.5],[8.6,8]],ball:1,crest:1,M:1};
/* block letters and numbers as strokes on x -5..5, y -7..7, so no font is needed and nothing waits for one */
const GLY={A:'-5,7 -5,-3 -2,-7 2,-7 5,-3 5,7|-5,2 5,2',B:'-5,-7 2.5,-7 4.6,-5 4.6,-2 2.5,0 5,2 5,5 3,7 -5,7 -5,-7|-5,0 2.5,0',C:'5,-4 3,-7 -3,-7 -5,-4 -5,4 -3,7 3,7 5,4',D:'-5,-7 1.5,-7 5,-3.5 5,3.5 1.5,7 -5,7 -5,-7',E:'5,-7 -5,-7 -5,7 5,7|-5,0 3,0',F:'5,-7 -5,-7 -5,8.6|-5,0 3,0',G:'5,-4 3,-7 -3,-7 -5,-4 -5,4 -3,7 5,7 5,1 .5,1',H:'-5,-8.6 -5,8.6|5,-8.6 5,8.6|-5,0 5,0',I:'-4,-7 4,-7|0,-7 0,7|-4,7 4,7',J:'5,-8.6 5,4 3,7 -3,7 -5,4 -5,2',K:'-5,-8.6 -5,8.6|5.4,-8.2 -4,.8|-1,-1 5.6,8.2',L:'-5,-8.6 -5,7 5.6,7',M:'-6,8.6 -6,-6.5 0,2.5 6,-6.5 6,8.6',N:'-5,8.6 -5,-6.5 5,6.5 5,-8.6',O:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7',P:'-5,8.6 -5,-7 3,-7 5,-5 5,-.5 3,1.5 -5,1.5',Q:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7|1,2.6 6,8.4',R:'-5,8.6 -5,-7 3,-7 5,-5 5,-1 3,1 -5,1|.5,1 5.4,8.4',S:'5,-4.5 3,-7 -3,-7 -5,-5 -5,-2 -3,0 3,0 5,2 5,5 3,7 -3,7 -5,4.5',T:'-6.4,-7 6.4,-7|0,-7 0,8.6',U:'-5,-8.6 -5,4 -3,7 3,7 5,4 5,-8.6',V:'-5.6,-8.4 0,6.4 5.6,-8.4',W:'-6.6,-8.4 -3.6,6.4 0,-3 3.6,6.4 6.6,-8.4',X:'-5.6,-8.2 5.6,8.2|5.6,-8.2 -5.6,8.2',Y:'-5.6,-8.2 0,0 5.6,-8.2|0,0 0,8.6',Z:'-5.6,-7 4.6,-7 -4.6,7 5.6,7',0:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7',1:'-3.6,-4 0,-6.6 0,7|-4,7 4,7',2:'-5,-4 -3,-7 3,-7 5,-5 5,-2 -5,7 5.6,7',3:'-5,-7 5,-7 .5,-1 3.5,-.5 5,2 5,5 3,7 -3,7 -5,5',4:'3,8.6 3,-7 -5.6,3 6.4,3',5:'5,-7 -4.6,-7 -4.6,-1 3,-1 5,1 5,5 3,7 -5,7',6:'4.6,-5.5 3,-7 -3,-7 -5,-4 -5,5 -3,7 3,7 5,5 5,1.5 3,-.5 -5,-.5',7:'-5.6,-7 5,-7 -1.5,8.6',8:'-3,0 -4.6,-2 -4.6,-5 -3,-7 3,-7 4.6,-5 4.6,-2 3,0 -3,0 -5,2 -5,5 -3,7 3,7 5,5 5,2 3,0',9:'-4.6,5.5 -3,7 3,7 5,4 5,-5 3,-7 -3,-7 -5,-5 -5,-1.5 -3,.5 5,.5'};
function badge(c,pl,big){const k=pl.art,g=(big?1.72:1.9)*T.badge/10,ink=dk(pl.H,lum(pl.H)<.12?.85:.6);c.save();c.translate(-.72,-.02);c.scale(g*(pl.fx<0&&k==='M'?-1:1),g);c.rotate(k==='M'?0:.04);c.lineJoin='miter';c.lineCap='butt';
 const edge=big?2.6:2;
 if(k==='M'){const q=()=>{c.beginPath();GLY[pl.ltr].split('|').forEach(t=>t.split(' ').forEach((p,i)=>{const[x,y]=p.split(',');i?c.lineTo(+x*1.06,+y*1.02):c.moveTo(+x*1.06,+y*1.02)}))};c.miterLimit=3;q();c.lineWidth=4+edge;c.strokeStyle=ink;c.stroke();q();c.lineWidth=big?3.9:4.3;c.strokeStyle=pl.lg;c.stroke()}
 else if(k==='ball'){c.rotate(-.42);c.scale(.88,.88);const e=()=>{c.beginPath();c.moveTo(-11,0);c.quadraticCurveTo(0,-13.5,11,0);c.quadraticCurveTo(0,13.5,-11,0);c.closePath()};e();c.lineWidth=edge;c.strokeStyle=ink;c.stroke();e();c.fillStyle=pl.lg;c.fill();c.save();e();c.clip();c.fillStyle=ink;c.fillRect(-7.4,-9,big?1.7:2.1,18);c.fillRect(big?5.7:5.3,-9,big?1.7:2.1,18);c.restore();if(big){c.fillStyle=ink;c.fillRect(-3,-2.6,6,1.3);[-2,0,2].forEach(x=>c.fillRect(x-.5,-3.8,1,3.6))}}
 else if(k==='crest'){c.beginPath();c.arc(0,0,10,0,7);c.lineWidth=edge;c.strokeStyle='#5c4203';c.stroke();c.fillStyle='#ffd24a';c.fill();poly(c,big?[[0,-7],[6.2,-2],[4,6],[-4,6],[-6.2,-2]]:[[0,-6.4],[6,0],[0,6.4],[-6,0]]);c.fillStyle='#d92626';c.fill()}
 else{poly(c,ART[k]);c.lineWidth=edge;c.strokeStyle=ink;c.stroke();poly(c,ART[k]);c.fillStyle=pl.lg;c.fill()}
 c.restore()}
function head(c,S,pl){c.save();c.translate(S.head.x,S.head.y);c.rotate(S.tilt);c.scale(T.head,T.head);
 c.beginPath();c.ellipse(1.15,.95,1.35,1.6,0,0,7);fill(c,dk(pl.skin,.12),1);
 c.beginPath();c.ellipse(1.4,.05,1.2,.62,.1,0,7);c.fillStyle='rgba(10,8,14,.55)';c.fill();
 if(T.eye){c.beginPath();c.ellipse(1.75,.42,.26,.34,0,0,7);c.fillStyle='#14141a';c.fill()}
 dome(c);fill(c,pl.H,1);wear(c,pl.lh,()=>dome(c),[-.3,2.5],[0,-1],pl.H,pl.hs,5.5,3,null,1,pl.h2);c.save();dome(c);c.clip();
 dome(c);light(c,[1,-3],[-1.2,2.6],1.15*LK(pl.lh));
 if(T.gloss&&pl.lh!=='matte'){c.beginPath();c.ellipse(.75,-1.95,.95,.42,.38,0,7);c.fillStyle='rgba(255,255,255,'+T.gloss+')';c.fill()}
 c.beginPath();c.moveTo(2.6,-1.05);c.bezierCurveTo(2.1,-2.5,.9,-2.75,-.5,-2.75);c.bezierCurveTo(-2.1,-2.65,-2.95,-1.5,-2.95,0);c.lineWidth=pl.h3?1.95:T.hstripe;c.strokeStyle=pl.he?pl.h3:pl.hs;if(!pl.ns)c.stroke();if(pl.h3&&!pl.ns){c.lineWidth=.85;c.strokeStyle=pl.he?pl.hs:pl.h3;c.stroke()}
 c.restore();
 /* the logo: a swept wing in LOGO COLOR */
 if(pl.art)badge(c,pl,!BOLD);else{const g=T.logo;c.save();c.translate(-.85,-.1);c.scale(g,g);poly(c,[[-1.35,.75],[-.5,-.15],[-1.1,-.3],[.2,-.95],[1.35,-1.0],[.95,-.45],[.55,.15],[-.1,.55]]);c.fillStyle=pl.lg;c.fill();c.restore();}
 /* the cage */
 const m=()=>{c.beginPath();c.moveTo(1.9,-.45);c.bezierCurveTo(2.9,.1,3.15,.9,2.85,2.25);c.lineTo(.8,2.1);c.moveTo(.85,1.12);c.lineTo(3.0,1.18)};c.lineCap='round';c.lineJoin='round';
 m();c.lineWidth=T.mask+.42;c.strokeStyle=dk(pl.m,.72);c.stroke();m();c.lineWidth=T.mask;c.strokeStyle=pl.m;c.stroke();
 c.restore()}
function fgDraw(c,S,pl){c.save();c.translate(S.tx,S.ty);
 const hip=S.hip,sh=S.sh,u=[(sh.x-hip.x)/TO,(sh.y-hip.y)/TO],f=[-u[1],u[0]],Q=(a,b)=>[hip.x+u[0]*a+f[0]*b,hip.y+u[1]*a+f[1]*b],pt=q=>({x:q[0],y:q[1]}),W=T.body;
 const s0=pt(Q(TO-.75,.1)),s1=pt(Q(TO-.8,-.1)),dx=s0.x-sh.x,dy=s0.y-sh.y,ar=S.arms.map(a=>({e:{x:a.e.x+dx*.6,y:a.e.y+dy*.6},w:a.w}));
 arm(c,s1,ar[1],pl,true);leg(c,S.legs[1],hip,pl,true);
 smooth(c,[Q(1.1,1.6*W),Q(1.1,-1.6*W),Q(-.4,-2.05*W),Q(-1.5,-1.35*W),Q(-1.5,1.2*W),Q(-.5,1.75*W)]);fill(c,pl.P,1);wear(c,pl.lp,()=>smooth(c,[Q(1.1,1.6*W),Q(1.1,-1.6*W),Q(-.4,-2.05*W),Q(-1.5,-1.35*W),Q(-1.5,1.2*W),Q(-.5,1.75*W)]),Q(-1.6,0),u,pl.P,pl.q,2.8,2.1,null,0,pl.p2);
 leg(c,S.legs[0],hip,pl,false);
 limb(c,pt(Q(TO-.5,.2)),S.head,1.7,1.7,dk(pl.skin,.3),1);
 const body=()=>smooth(c,[Q(-.2,1.75*W),Q(1.3,1.6*W),Q(2.7,2.0*W),Q(TO-.8,2.35*W),Q(TO+.1,1.7*W),Q(TO+.4,.2),Q(TO+.1,-1.6*W),Q(TO-.9,-2.35*W),Q(2.3,-1.95*W),Q(1.0,-1.6*W),Q(-.2,-1.85*W)]);
 body();fill(c,pl.J,1);wear(c,pl.lj,body,Q(-.2,0),u,pl.J,pl.t,TO+.6,2.4,null,0,pl.j2);c.save();body();c.clip();body();light(c,Q(TO+.4,1.6),Q(-.2,-1.6),1.1*LK(pl.lj));
 c.beginPath();let a=Q(-.02,-3),b=Q(-.02,3);c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineWidth=T.belt;c.lineCap='butt';c.strokeStyle=pl.t;c.stroke();c.restore();
 /* the side number, on the ribs */
 if(PLN(pl.lj)){c.save();body();c.clip();poly(c,[Q(.6,0),Q(3.1,0),Q(3.1,.7+T.num*2.65),Q(.6,.7+T.num*2.65)]);c.fillStyle=plate(pl);c.fill();c.restore()}const nb=(v)=>{poly(c,[Q(.95,v),Q(2.75,v),Q(2.75,v+T.num),Q(.95,v+T.num)]);c.fillStyle=pl.n;c.fill()};nb(.35);nb(.35+T.num*1.65);
 head(c,S,pl);arm(c,s0,ar[0],pl,false);c.restore()}
/* ---- front and back ---- */
function fgFrontSolve(kind,ph){const P=(x,y)=>({x,y});let G;
 if(kind==='ready')G={ank:[P(-2.4,-.9),P(2.4,-.9)],knee:[P(-2.75,-3.7),P(2.75,-3.7)],hip:[P(-1.3,-6.2),P(1.3,-6.2)],wY:-6.5,wW:3.9,shY:-9.9,shW:6.6,head:P(0,-12.1),neck:.5,elb:[P(-3.75,-7.1),P(3.75,-7.1)],hand:[P(-2.5,-4.7),P(2.5,-4.7)]};
 else if(kind==='p3')G={ank:[P(-2.7,-.9),P(2.7,-.9)],knee:[P(-3.0,-3.1),P(3.0,-3.1)],hip:[P(-1.4,-5.1),P(1.4,-5.1)],wY:-5.4,wW:4.0,shY:-8.0,shW:6.8,head:P(0,-9.3),neck:0,elb:[P(-2.6,-4.0),P(3.7,-5.4)],hand:[P(-1.7,-1.2),P(2.7,-3.7)]};
 else if(kind==='run'){const p=ph*PI*2,lift=[0,1].map(i=>Math.max(0,Math.sin(p+i*PI))),sw=[0,1].map(i=>Math.sin(p+i*PI)),bob=-.5*(1-Math.abs(Math.cos(p)));
  G={ank:[0,1].map(i=>P((i?1:-1)*1.3,-.9-lift[i]*3.0+bob)),knee:[0,1].map(i=>P((i?1:-1)*1.45,-4.5-lift[i]*2.0+bob)),hip:[P(-1.2,-8.0+bob),P(1.2,-8.0+bob)],wY:-8.3+bob,wW:3.8,shY:-12.0+bob,shW:6.6,head:P(0,-14.5+bob),neck:1,elb:[],hand:[],lift};
  [0,1].forEach(i=>{const s=i?1:-1,t=(sw[1-i]+1)/2,e=P(s*3.5,G.shY+.6+2.5-.6*t),an=t*2.3,L=2.05;G.elb.push(e);G.hand.push(P(e.x-s*Math.sin(an)*L,e.y+Math.cos(an)*L))})}
 else G={ank:[P(-1.6,-.9),P(1.6,-.9)],knee:[P(-1.5,-4.4),P(1.5,-4.4)],hip:[P(-1.25,-8),P(1.25,-8)],wY:-8.3,wW:3.8,shY:-12.1,shW:6.6,head:P(0,-14.6),neck:1,elb:[P(-3.6,-9.6),P(3.6,-9.6)],hand:[P(-3.4,-7.4),P(3.4,-7.4)]};
 G.kind=kind;G.ph=ph;return G}
function fgFrontDraw(c,G,pl,ol,back){if(back){backDraw(c,backSolve(G.kind,G.ph),pl);return}c.save();const W=T.leg,ord=G.lift?(G.lift[0]>G.lift[1]?[1,0]:[0,1]):[0,1];
 ord.forEach(i=>{const an=G.ank[i],k=G.knee[i],h=G.hip[i],s=i?1:-1,below=F(k,an,.18);
  limb(c,F(k,an,.1),an,W*1.36,W*1.02,pl.S,1);bands(c,pl.ss,'s',k,an,.46,.58,W*1.6,W*1.2,pl.c);
  smooth(c,[[an.x-1.0,an.y-.4],[an.x+1.0,an.y-.4],[an.x+1.25,an.y+.4],[an.x+1.0,an.y+.76],[an.x-1.0,an.y+.76],[an.x-1.25,an.y+.4]]);fill(c,pl.b,1);
  limbP(c,k,below,W*1.42,W*1.34);seam(c,pl.P);limb(c,h,k,W*1.72,W*1.42,pl.P,1);wearLimb(c,pl.lp,h,k,W*1.72,W*1.42,pl.P,pl.q,null,pl.p2);limbP(c,h,k,W*1.72,W*1.42);light(c,[h.x,h.y-1],[k.x,k.y+1.4],.8*LK(pl.lp));limb(c,k,below,W*1.42,W*1.34,pl.P);wearLimb(c,pl.lp,k,below,W*1.42,W*1.34,pl.P,pl.q,null,pl.p2);
  c.beginPath();c.moveTo(h.x+s*W*.68,h.y+.4);c.lineTo(k.x+s*W*.56,k.y);c.lineTo(below.x+s*W*.52,below.y);c.lineWidth=T.pstripe*.8;c.lineCap='butt';c.strokeStyle=pl.q;c.stroke()});
 const ww=G.wW/2,hw=G.shW/2*T.pads,wy=G.wY,sy=G.shY,my=(wy+sy)/2;
 const seatF=()=>smooth(c,[[-ww-.1,wy-.3],[ww+.1,wy-.3],[G.hip[1].x+1.5,G.hip[1].y+.7],[0,G.hip[0].y+1.3],[G.hip[0].x-1.5,G.hip[0].y+.7]]);seatF();fill(c,pl.P,1);wear(c,pl.lp,seatF,[0,G.hip[0].y+1.3],[0,-1],pl.P,pl.q,2.2,2.6,null,0,pl.p2);
 const armF=i=>{const s=i?1:-1,sp={x:s*(hw-1.0),y:sy+.75},e=G.elb[i],w=G.hand[i],A=T.arm;limb(c,e,w,A*1.2,A*.95,pl.skin,1);limb(c,F(e,w,.95),F(e,w,1.12),T.hand,T.hand,pl.g,1);const st=pl.sl===pl.J?pl.lj:'',q=F(sp,e,.86);limb(c,sp,q,A*1.95,A*1.4,pl.sl,1);wearLimb(c,st,sp,q,A*1.95,A*1.4,pl.J,pl.t,null,pl.j2);limbP(c,sp,q,A*1.95,A*1.4);light(c,[sp.x,sp.y-1.4],[e.x,e.y+.8],LK(st));bands(c,pl.as,'a',sp,e,.74,1.02,A*1.95,A*1.4,pl.tb)};
 const body=()=>smooth(c,[[-ww-.1,wy+.45],[ww+.1,wy+.45],[ww+.3,my+.3],[hw-.5,sy+1.3],[hw-.35,sy+.2],[1.6,sy-.55],[-1.6,sy-.55],[-hw+.35,sy+.2],[-hw+.5,sy+1.3],[-ww-.3,my+.3]]);
 armF(0);armF(1);
 if(G.neck)limb(c,{x:0,y:sy+.2},{x:0,y:G.head.y+1.4},1.9,1.8,dk(pl.skin,.3),1);
 body();fill(c,pl.J,1);wear(c,pl.lj,body,[0,wy+.5],[0,-1],pl.J,pl.t,wy-sy+1.1,hw,null,0,pl.j2);c.save();body();c.clip();body();light(c,[0,sy-.6],[0,wy+.6],1.1*LK(pl.lj));c.beginPath();c.moveTo(-4,wy+.12);c.lineTo(4,wy+.12);c.lineWidth=T.belt;c.strokeStyle=pl.t;c.stroke();c.restore();
 if(G.neck){if(back)poly(c,[[-1.2,sy-.45],[1.2,sy-.45],[1.0,sy+.1],[-1.0,sy+.1]]);else poly(c,[[-1.15,sy-.45],[1.15,sy-.45],[0,sy+.75]]);c.fillStyle=pl.t;c.fill()}
 const top=sy+(G.kind==='p3'?1.35:G.kind==='ready'?.95:1.05),bot=wy-.35,hh=Math.min(2.3,bot-top);if(hh>.5){const bw=T.num*1.35;if(PLN(pl.lj)){c.fillStyle=plate(pl);c.fillRect(-bw*1.35-.35,top-.3,bw*2.7+.7,hh+.6)}c.fillStyle=pl.n;c.fillRect(-bw*1.35,top,bw,hh);c.fillRect(bw*.35,top,bw,hh)}
 frontHead(c,G,pl,false);
 if(G.kind==='p3'||G.kind==='ready'||G.kind==='run')[0,1].forEach(i=>{const w=G.hand[i],e=G.elb[i];if(Math.abs(w.x)<3.2){limb(c,e,w,T.arm*1.2,T.arm*.95,pl.skin,1);limb(c,F(e,w,.95),F(e,w,1.12),T.hand,T.hand,pl.g,1);bands(c,pl.as,'a',{x:(i?1:-1)*(hw-1),y:sy+.75},e,.74,1.02,T.arm*1.95,T.arm*1.4,pl.tb)}});
 c.restore()}
function frontHead(c,G,pl,back){
 c.save();c.translate(G.head.x,G.head.y);const k=T.head*.93;c.scale(k,k);
 const D=()=>{c.beginPath();c.moveTo(-2.65,.2);c.bezierCurveTo(-2.75,-1.9,-1.5,-2.95,0,-2.95);c.bezierCurveTo(1.5,-2.95,2.75,-1.9,2.65,.2);c.bezierCurveTo(2.6,1.3,2.2,2.3,1.5,2.5);c.lineTo(-1.5,2.5);c.bezierCurveTo(-2.2,2.3,-2.6,1.3,-2.65,.2);c.closePath()};
 D();fill(c,pl.H,1);wear(c,pl.lh,D,[0,2.5],[0,-1],pl.H,pl.hs,5.5,2.7,null,0,pl.h2);D();light(c,[0,-3],[0,2.6],1.15*LK(pl.lh));
 if(T.gloss&&pl.lh!=='matte'){c.beginPath();c.ellipse(-1.15,-1.75,.75,.42,-.6,0,7);c.fillStyle='rgba(255,255,255,'+T.gloss+')';c.fill()}
 if(!pl.ns){const w=pl.h3?.95:.42,crown=w=>{poly(c,[[-w,-2.92],[w,-2.92],[w*(.34/.42),back?2.4:-.75],[-w*(.34/.42),back?2.4:-.75]]);c.fill()};c.fillStyle=pl.he?pl.h3:pl.hs;crown(w);if(pl.h3){c.fillStyle=pl.he?pl.hs:pl.h3;crown(.34)}}
 c.fillStyle=pl.lg;[-1,1].forEach(s=>{poly(c,back?[[s*2.6,.3],[s*1.3,-.5],[s*2.5,-.9]]:[[s*2.6,.35],[s*1.75,-.2],[s*2.45,-1.0]]);c.fill()});
 if(!back){c.beginPath();c.moveTo(-1.75,-.55);c.quadraticCurveTo(0,-.95,1.75,-.55);c.bezierCurveTo(1.85,1.0,1.3,2.35,0,2.4);c.bezierCurveTo(-1.3,2.35,-1.85,1.0,-1.75,-.55);c.closePath();fill(c,dk(pl.skin,.12));
  c.beginPath();c.moveTo(-1.75,-.55);c.quadraticCurveTo(0,-.95,1.75,-.55);c.lineTo(1.7,.05);c.lineTo(-1.7,.05);c.closePath();c.fillStyle='rgba(10,8,14,.5)';c.fill();
  if(T.eye){c.fillStyle='#14141a';[-.62,.62].forEach(q=>{c.beginPath();c.ellipse(q,.38,.24,.3,0,0,7);c.fill()})}
  const m=()=>{c.beginPath();c.moveTo(-1.8,.0);c.bezierCurveTo(-1.95,1.6,-1.2,2.55,0,2.6);c.bezierCurveTo(1.2,2.55,1.95,1.6,1.8,0);c.moveTo(-1.75,1.1);c.lineTo(1.75,1.1);c.moveTo(0,1.1);c.lineTo(0,2.5)};c.lineCap='round';m();c.lineWidth=T.mask+.34;c.strokeStyle=dk(pl.m,.72);c.stroke();m();c.lineWidth=T.mask*.9;c.strokeStyle=pl.m;c.stroke()}
 if(back){c.beginPath();c.moveTo(-1.75,2.2);c.quadraticCurveTo(0,2.75,1.75,2.2);c.lineWidth=.55;c.lineCap='round';c.strokeStyle=dk(pl.H,.45);c.stroke()}c.restore()}
/* the man seen from behind: his own poses. Hands and forearms are on the far side of him, the seat and calves are nearest, a lifted foot shows its sole, and a crouch puts the head beyond the shoulders */
function backSolve(kind,ph){const G=fgFrontSolve(kind,ph),P=(x,y)=>({x,y});
 if(kind==='ready')Object.assign(G,{knee:[P(-2.6,-3.6),P(2.6,-3.6)],hip:[P(-1.45,-6.3),P(1.45,-6.3)],wY:-6.9,wW:4.1,shY:-10.0,head:P(0,-11.5),seat:1.25,elb:[P(-3.9,-7.4),P(3.9,-7.4)],hand:[P(-2.7,-5.6),P(2.7,-5.6)]});
 else if(kind==='p3')Object.assign(G,{ank:[P(-2.5,-.9),P(2.5,-.9)],knee:[P(-2.8,-3.5),P(2.8,-3.5)],hip:[P(-1.55,-6.0),P(1.55,-6.0)],wY:-6.9,wW:4.3,shY:-8.7,shW:6.7,head:P(0,-9.1),seat:1.5,elb:[P(-1.5,-4.2),P(3.6,-6.2)],hand:[P(-.35,-1.3),P(2.6,-5.0)]});
 else if(kind==='run'){[0,1].forEach(i=>{const l=G.lift[i],s=i?1:-1,b=G.hip[i].y;if(l>.05){G.knee[i]=P(s*1.4,b+3.6-.3*l);G.ank[i]=P(s*1.25,b+7.1-3.9*l)}});G.seat=1.05}
 else G.seat=1;
 return G}
function backDraw(c,G,pl){c.save();const W=T.leg,A=T.arm,ww=G.wW/2,hw=G.shW/2*T.pads,wy=G.wY,sy=G.shY,my=(wy+sy)/2,low=G.kind==='ready'||G.kind==='p3';
 const SP=i=>({x:(i?1:-1)*(hw-1.0),y:sy+.85});
 [0,1].forEach(i=>{const e=G.elb[i],w=G.hand[i];limb(c,e,w,A*1.2,A*.95,dk(pl.skin,.12),1);limb(c,F(e,w,.95),F(e,w,1.12),T.hand,T.hand,dk(pl.g,.1),1)});
 if(low)frontHead(c,G,pl,true);
 const leg=i=>{const an=G.ank[i],k=G.knee[i],h=G.hip[i],s=i?1:-1,up=G.lift?G.lift[i]:0,below=F(k,an,.16);
  limbP(c,h,k,W*1.8,W*1.42);fill(c,pl.P,1);wearLimb(c,pl.lp,h,k,W*1.8,W*1.42,pl.P,pl.q,null,pl.p2);limbP(c,h,k,W*1.8,W*1.42);light(c,[h.x,h.y-1],[k.x,k.y+1.4],.8*LK(pl.lp));
  limb(c,F(k,an,.1),an,W*1.46,W*.98,pl.S,1);if(up<.5)bands(c,pl.ss,'s',k,an,.5,.62,W*1.6,W*1.24,pl.c);
  limb(c,k,below,W*1.42,W*1.38,pl.P);
  c.beginPath();c.moveTo(h.x+s*W*.72,h.y+.4);c.lineTo(k.x+s*W*.58,k.y);c.lineTo(below.x+s*W*.54,below.y);c.lineWidth=T.pstripe*.8;c.lineCap='butt';c.strokeStyle=pl.q;c.stroke();
  const sole=lum(pl.b)>.5?dk(pl.b,.45):'#7d8492';
  if(up>.35){const r=.7+.75*up;c.beginPath();c.ellipse(an.x,an.y+.25,1.0,r,0,0,7);fill(c,pl.b,1);c.beginPath();c.ellipse(an.x,an.y+.25,.62,r*.68,0,0,7);c.fillStyle=sole;c.fill()}
  else{smooth(c,[[an.x-.85,an.y-.75],[an.x+.85,an.y-.75],[an.x+1.0,an.y+.3],[an.x+.85,an.y+.76],[an.x-.85,an.y+.76],[an.x-1.0,an.y+.3]]);fill(c,pl.b,1);c.fillStyle=sole;c.fillRect(an.x-.72,an.y+.5,1.44,.24)}};
 (G.lift&&G.lift[0]>G.lift[1]?[1,0]:[0,1]).forEach(leg);
 const q=G.seat,hy=G.hip[0].y,sw=ww+.15+.35*(q-1);
 const seatB=()=>smooth(c,[[-ww,wy-.35],[ww,wy-.35],[sw+.35,hy+.1],[sw-.1,hy+1.35*q],[.75,hy+1.45*q],[0,hy+1.0*q],[-.75,hy+1.45*q],[-sw+.1,hy+1.35*q],[-sw-.35,hy+.1]]);seatB();fill(c,pl.P,1);wear(c,pl.lp,seatB,[0,hy+1.5*q],[0,-1],pl.P,pl.q,hy+1.5*q-wy+.5,sw+.4,null,0,pl.p2);seatB();light(c,[0,wy-.4],[0,hy+1.7*q],.9*LK(pl.lp));
 c.beginPath();c.moveTo(0,wy+.5);c.lineTo(0,hy+.95*q);c.lineWidth=.28;c.lineCap='round';c.strokeStyle=dk(pl.P,.38);c.stroke();
 if(!low&&G.neck)limb(c,{x:0,y:sy+.2},{x:0,y:G.head.y+1.4},1.9,1.8,dk(pl.skin,.3),1);
 const body=()=>smooth(c,[[-ww-.1,wy+.45],[ww+.1,wy+.45],[ww+.35,my+.3],[hw-.45,sy+1.3],[hw-.3,sy+.2],[1.7,sy-.6],[-1.7,sy-.6],[-hw+.3,sy+.2],[-hw+.45,sy+1.3],[-ww-.35,my+.3]]);
 body();fill(c,pl.J,1);wear(c,pl.lj,body,[0,wy+.5],[0,-1],pl.J,pl.t,wy-sy+1.1,hw,null,0,pl.j2);c.save();body();c.clip();body();light(c,[0,sy-.6],[0,wy+.6],1.1*LK(pl.lj));c.beginPath();c.moveTo(-4,wy+.12);c.lineTo(4,wy+.12);c.lineWidth=T.belt;c.strokeStyle=pl.t;c.stroke();c.restore();
 /* sleeves: an arm reaching under him (the 3-point hand) keeps only its shoulder cap in sight */
 [0,1].forEach(i=>{const s=SP(i),e=Math.abs(G.elb[i].x)<3?{x:s.x*1.12,y:s.y+1.7}:G.elb[i],in_=e!==G.elb[i];const st=pl.sl===pl.J?pl.lj:'',q=F(s,e,.86),w=A*(in_?1.6:1.4);limb(c,s,q,A*1.95,w,pl.sl,1);wearLimb(c,st,s,q,A*1.95,w,pl.J,pl.t,null,pl.j2);limbP(c,s,q,A*1.95,w);light(c,[s.x,s.y-1.4],[e.x,e.y+.8],LK(st));if(!in_)bands(c,pl.as,'a',s,e,.74,1.02,A*1.95,A*1.4,pl.tb)});
 poly(c,[[-1.2,sy-.45],[1.2,sy-.45],[1.0,sy+.1],[-1.0,sy+.1]]);c.fillStyle=pl.t;c.fill();
 const top=sy+(low?.45:.75),hh=Math.min(2.5,wy-.35-top);if(hh>.5){const bw=T.num*1.5;if(PLN(pl.lj)){c.fillStyle=plate(pl);c.fillRect(-bw*1.35-.35,top-.3,bw*2.7+.7,hh+.6)}c.fillStyle=pl.n;c.fillRect(-bw*1.35,top,bw,hh);c.fillRect(bw*.35,top,bw,hh)}
 if(!low)frontHead(c,G,pl,true);
 c.restore()}
/* ---- one bitmap: the figure, a dark ink line round the whole man, and the COLOR HELP ring ---- */
const CV=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* LIGHTER (version 6, board #632): no black outline. Dark cloth is lifted (white is left alone), the shade is half as deep. A DARK uniform gets a light edge from above, a LIGHT one a thin soft ink line instead, with a smooth step between (MIXT) */
const lift=h=>{const n=parseInt(hx6(h).slice(1),16),l=lum(h),g=1+.39*Math.max(0,1-l*1.25),a=8.8*Math.max(0,1-l*1.5);return'#'+[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(v*g+a))).toString(16).padStart(2,'0')).join('')};
const LIFT=['H','hs','lg','J','t','tb','sl','P','q','S','c','g','b','h2','j2','p2','h3'];
let MIXT=0,GRN=0;
/* GREEN: how much a uniform looks like the grass (0..1), by hue and by how strong the color is: from yellow-green to teal. Such a man gets a pale line all round */
const EDGE={col:'#fffbe0',a:1,w:.3};
const grass=h=>{const n=parseInt(hx6(h).slice(1),16),r=n>>16&255,g=n>>8&255,b=n&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<26)return 0;let u=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;u*=60;if(u<0)u+=360;const a=u<48?0:u<62?(u-48)/14:u<=184?1:u<194?(194-u)/10:0;return a*Math.min(1,(d/mx-.12)/.22)};
function dressUp(u,skin){const p=fgPal(u,skin),l=.45*lum(p.J)+.3*lum(p.P)+.25*lum(p.H),t=Math.max(0,Math.min(1,(l-.5)/.14));MIXT=t*t*(3-2*t);GRN=Math.max(0,Math.min(1,(.55*grass(p.J)+.2*grass(p.P)+.25*grass(p.H)-.3)/.2));for(const q of LIFT)if(p[q])p[q]=lift(p[q]);return p}
function rim(x,s,w,h,k,fx,a){const d=Math.max(.8,k*.34),t=CV(w,h),q=t.getContext('2d');q.drawImage(s,0,0);q.globalCompositeOperation='destination-out';q.drawImage(s,-fx*d*.45,d);q.globalCompositeOperation='source-in';q.fillStyle='#ffffff';q.fillRect(0,0,w,h);x.setTransform(1,0,0,1,0,0);x.globalAlpha=a;x.drawImage(t,0,0);x.globalAlpha=1}
function bitmap(w,h,k,fx,ax,ay,paint){
 const out=CV(w,h),o=out.getContext('2d');if(!o)return out;
 const s=CV(w,h),x=s.getContext('2d');x.setTransform(fx*k,0,0,k,ax,ay);paint(x);
 if(GRN>.01){const e=Math.max(1,k*EDGE.w);if(EDGE.dark){o.globalAlpha=GRN*.8;halo(o,s,w,h,e+Math.max(.6,k*.16),T.ink)}o.globalAlpha=GRN*EDGE.a;halo(o,s,w,h,e,EDGE.col);o.globalAlpha=1}else if(MIXT>.01){o.globalAlpha=.55*MIXT;halo(o,s,w,h,Math.max(.5,k*.2),T.ink);o.globalAlpha=1}
 if(MIXT<.99)rim(x,s,w,h,k,fx,.6*(1-MIXT));o.drawImage(s,0,0);return out}
function halo(o,s,w,h,r,col){const t=CV(w,h),x=t.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,w,h);for(let i=0;i<12;i++)o.drawImage(t,Math.cos(i*PI/6)*r,Math.sin(i*PI/6)*r)}
function ringAt(c,S){c.save();c.translate(S.tx+S.head.x,S.ty+S.head.y);c.rotate(S.tilt);c.scale(T.head,T.head);c.beginPath();c.ellipse(-.1,-.1,3.75,3.55,0,0,7);c.lineWidth=.8;c.strokeStyle='#ffffff';c.stroke();c.restore()}
function figMake(u,skin,pose,ph,face,R,sc,mk){const k=R*(sc||SCALE),w=Math.ceil(FG_W*k),h=Math.ceil(FG_H*k),ax=face<0?w-FG_AX*k:FG_AX*k,ay=FG_AY*k,pl=dressUp(u,skin),S=fgSolve(pose,ph);small(k);pl.fx=face;
 const c=bitmap(w,h,k,face<0?-1:1,ax,ay,x=>fgDraw(x,S,pl));
 if(mk){const x=c.getContext('2d');x.setTransform(face<0?-k:k,0,0,k,ax,ay);ringAt(x,S)}
 return{c,ax,ay}}
function figFMake(u,skin,pose,ph,back,ppu){const w=Math.ceil(FRB.W*ppu),h=Math.ceil(FRB.H*ppu),pl=dressUp(u,skin),ax=FRB.AX*ppu,ay=FRB.AY*ppu;small(ppu);return{c:bitmap(w,h,ppu,1,ax,ay,x=>{x.translate(0,-Math.max(.35,1.15/ppu));if(ppu<3){const f=1-.06*(3-ppu);x.scale(f,f)}fgFrontDraw(x,fgFrontSolve(pose,ph),pl,null,back)}),ax,ay}}
/* v5.59: the pose leans drawP used (fs = -1 when the field is flipped, dir = the way he goes over); identical numbers */
function lean(kind,t,dir,fs){let ang=0,ox=0;
 if(kind==='fall'){const u=Math.min(1,t/.35),k=u*u*(3-2*u);ang=fs*dir*k*1.52;ox=fs*dir*k*3}
 else if(kind==='dive'){const u=Math.min(1,t/.28),k=u*(2-u);ang=fs*dir*k*1.35;ox=fs*dir*k*5}
 else if(kind==='miss'){const k=Math.sin(Math.PI*Math.min(1,t/.5));ang=fs*dir*k*1.1;ox=fs*dir*k*4}
 else if(kind==='lock'){ang=fs*dir*(.17+.05*Math.sin(t));ox=fs*dir*1.5}
 return{ang,ox}}
const jump=t=>Math.sin(Math.PI*Math.min(1,t/.5))*9;   /* the interceptor's jump (t = s since the pick, up to .55) */
/* one figure with its ground shadow, at device pixels: x,y = his feet in game units on this canvas, R = device px per game unit */
function player(ctx,x,y,R,o){const b=o.b,ang=o.ang||0,ox=o.ox||0,k=R*SCALE,dx=(x+ox)*R,dy=y*R;
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse((x+ox*.6)*R,(y+FGSH[2])*R,FGSH[0]*(1+.7*Math.abs(ang))*R,FGSH[1]*R,0,0,7);ctx.fill();
 if(o.alpha!=null)ctx.globalAlpha=o.alpha;
 const src=o.src||b.c;
 if(ang){const pv=5*k,c=Math.cos(ang),s=Math.sin(ang);ctx.setTransform(c,s,-s,c,dx,dy-pv);ctx.drawImage(src,-b.ax,-(b.ay-pv));ctx.setTransform(1,0,0,1,0,0)}
 else ctx.drawImage(src,Math.round(dx-b.ax),Math.round(dy-b.ay-Math.round(o.jump||0)*R));
 ctx.globalAlpha=1}
/* the ball, ctx already in game units; z = its height (yards) */
function ball(ctx,x,y,z){
 ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(x,y+1,3.3,1.1,0,0,7);ctx.fill();
 const yy=y-3-(z||0)*5;
 ctx.fillStyle='#8a4b1f';ctx.beginPath();ctx.ellipse(x,yy,3.4,2.2,-.2,0,7);ctx.fill();
 ctx.strokeStyle='#5a2d10';ctx.lineWidth=.5;ctx.stroke();
 ctx.strokeStyle='#fff';ctx.lineWidth=.55;ctx.beginPath();ctx.moveTo(x-1.2,yy-.1);ctx.lineTo(x+1.2,yy-.1);ctx.stroke()}

return{version:7,EDGE,T,STR,LOOKS,ARTS:Object.keys(ART),FULL,SCALE,SK,hx6,shK,FG_W,FG_H,FG_AX,FG_AY,FG_OL,FGSH,FRB,poses:POSES,solve:fgSolve,pal:fgPal,draw:fgDraw,make:figMake,frontSolve:fgFrontSolve,frontDraw:fgFrontDraw,frontMake:figFMake,lean,jump,player,ball}
})();
if(typeof window!=='undefined')window.PPSPR=PPSPR;

/* ===== ps.js ===== */

/* ---------- sprites: layered and uniform-driven ----------
   Every player is built from parts (helmet, jersey, pants, socks, shoes, gloves, number)
   using a uniform object. S.uni is yours, G.opp.uni is the opponent's.
   To customize later, change a field and call resetSprites().
   uniform = { helmet:{shell,stripe,mask,logo}, jersey:{main,trim,number},
               pants:{main,stripe}, socks:{main,stripe}, shoes, gloves, outline } */
/* v2.02: shared colors (the old defense card art is gone since v3.07; dc.js cardSvg has its own DCC colors); the card colors do not follow the team colors */
const PAL={dark:'#0b0f1a',light:'#f4f4f8',red:'#ff6b6b',redHi:'#ffa3a3',redLo:'#c23b3b',gold:'#ffe14d',man:'#ffd400',rush:'#c79bff',turf0:'#2a6034',turf1:'#2f6b3a',los:'#8cbcff'};
const SW=12,SH=18;let ANIM_DT=0; /* v1.59: frame time for the run cycle */
const SK=PPSPR.SK;   /* v5.59: the skin tones live in sprites.js */
const DIG={'0':['11','10','11'],'1':['01','01','01'],'2':['11','01','10'],'3':['11','01','11'],'4':['10','11','01'],'5':['11','10','01'],'6':['10','11','11'],'7':['11','01','01'],'8':['11','11','11'],'9':['11','11','01']};
const NUMS2={'0':['11','11'],'1':['1','1'],'2':['11','10'],'3':['01','11'],'4':['10','01'],'5':['10','11'],'6':['01','10'],'7':['11','01'],'8':['11','11'],'9':['11','00']};
const NUMS={OL:[62,64,66,68,70],QB:[12],RB:[22],TE:[86],WR:[81,84,88],DL:[91,92,93,94],LB:[51,52,53],DB:[21,24,29,31],K:[3]};
const hexRGB=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const shade=(h,f)=>'#'+hexRGB(h).map(v=>{v=f<0?v*(1+f):v+(255-v)*f;return Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')}).join('');
const lum=h=>{const[r,g,b]=hexRGB(h);return .3*r+.59*g+.11*b};
function defaultUni(c,away){
 const ink=lum(c.c)>150?'#1a1a22':'#f4f4f8';
 return{helmet:{shell:c.d,stripe:'#f4f4f8',mask:'#cfd3dc',logo:c.c},
  jersey:{main:c.c,trim:'#f4f4f8',number:ink},
  pants:{main:away?c.d:'#e9ebf2',stripe:c.c},
  socks:{main:c.c,stripe:'#f4f4f8'},shoes:'#16161c',gloves:'#f4f4f8',outline:'#0b0b12'}}
function dress(e,side,i){
 const n=NUMS[e.k]||[0];e.side=side;e.num=n[i%n.length];e.tone=(e.k.charCodeAt(0)+i*5+(side==='me'?1:2))%3}
const spriteCache={};
function resetSprites(){for(const k in spriteCache)delete spriteCache[k];if(typeof FIG!=='undefined')FIG.bmp={};if(typeof FIGPV!=='undefined'){FIGPV.m={};FIGPV.n=0}if(typeof FIGX!=='undefined'){FIGX.m={};FIGX.n=0}dcCacheClear()}
function spriteGrid(u,tone,frame,num,kind){
 const P=1,w=SW+2,h=SH+2,g=Array.from({length:h},()=>Array(w).fill(null)),sk=SK[tone%3];
 const put=(x,y,c)=>{if(c&&x>=0&&x<SW&&y>=0&&y<SH)g[y+P][x+P]=c};
 const rect=(x,y,ww,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)put(x+i,y+j,c)};
 const jm=u.jersey.main,jd=shade(jm,-.22);
 /* legs: [x, lift]. back leg first */
 /* v1.59: a four-pose run cycle (frames 1 to 4: far leg back / legs passing / far leg forward / passing) with arms swinging against the legs; frame 0 stands. [x, lift] with the far leg first.
    v1.93: the body is turned more sideways (a narrower torso, arms and legs closer together) and the pants are longer (4 rows instead of 2) with a stripe down the side of each leg. */
 const L=[[[4,0],[5,0]],[[2,1],[6,0]],[[5,0],[4,2]],[[6,0],[2,1]],[[4,2],[5,0]]][frame%5];
 L.forEach(([x0,lift],idx)=>{
  const pm=idx?u.pants.main:shade(u.pants.main,-.12),ph=4-lift,ps=idx?u.pants.stripe:shade(u.pants.stripe,-.15);
  rect(x0,12,3,ph,pm);
  for(let y=13;y<12+ph;y++){put(x0,y,shade(pm,.1));put(x0+2,y,shade(pm,-.15))}
  rect(x0+1,12,1,ph,ps);                                   /* the side stripe, from the waist to the hem */
  put(x0,12,shade(pm,-.3));put(x0+2,12,shade(pm,-.3));     /* waistband shadow */
  rect(x0,16-lift,3,1,u.socks.main);if(lift<1)put(x0,16,u.socks.stripe);
  rect(x0,17-lift,4,1,u.shoes);put(x0+3,17-lift,shade(u.shoes,.55));put(x0+1,17-lift,shade(u.shoes,.2))});
 rect(3,12,6,1,shade(u.pants.main,-.2));put(5,12,u.pants.stripe);put(6,12,u.pants.stripe);  /* belt line between the legs */
 /* arms */
 const AR=[[2,9],[10,1],[9,2],[1,10],[2,9]][frame%5];
 for(const[ax,back]of[[AR[0],1],[AR[1],0]]){
  const m=back?jd:jm;
  rect(ax,8,1,2,m);put(ax,8,back?jd:shade(jm,.14));put(ax,9,back?shade(u.jersey.trim,-.2):u.jersey.trim);
  rect(ax,10,1,2,back?sk[1]:sk[0]);put(ax,11,back?shade(u.jersey.trim,-.25):u.jersey.trim);put(ax,12,back?shade(u.gloves,-.2):u.gloves)}
 /* torso: six wide, five tall (turned to the side) */
 rect(3,7,6,1,jm);rect(3,8,6,4,jm);rect(5,7,2,1,u.jersey.trim);
 /* shoulder pads: shaded, bulkier for linemen and linebackers */
 put(2,7,jd);put(9,7,jd);put(3,7,shade(jm,.2));put(4,7,shade(jm,.12));
 if(kind==='OL'||kind==='DL'||kind==='LB'){put(2,8,jd);put(9,8,jd)}
 /* torso shading: light on the left, dark on the right, hem at the bottom */
 for(let y=8;y<11;y++)put(3,y,shade(jm,.1));
 rect(8,8,1,4,jd);rect(3,11,6,1,jd);rect(7,9,1,2,shade(jm,-.1));
 for(let x=4;x<8;x++)put(x,11,shade(jm,-.14));
 /* v1.94: smaller jersey numbers: two rows tall (was three) and a 1 is one pixel wide, so a number like 81 or 12 is only 4 pixels across */
 const s=String(num),gl=[...s].map(c=>NUMS2[c]),wd=gl.reduce((a,b)=>a+b[0].length,0)+(gl.length-1);let nx=3+Math.floor((5-wd)/2);
 for(const d of gl){for(let r=0;r<2;r++)for(let c=0;c<d[r].length;c++)if(d[r][c]==='1')put(nx+c,8+r,u.jersey.number);nx+=d[0].length+1}
 /* neck + helmet */
 rect(5,6,3,1,sk[1]);
 const hs=u.helmet.shell;
 rect(4,0,4,1,hs);rect(3,1,5,5,hs);rect(3,5,5,1,shade(hs,-.2));
 rect(4,1,4,1,u.helmet.stripe);put(5,3,u.helmet.logo);put(5,4,u.helmet.logo);put(3,2,shade(hs,.25));put(4,2,shade(hs,.25));
 put(4,0,shade(hs,.35));put(5,0,shade(hs,.2));put(7,2,shade(hs,-.2));put(7,3,shade(hs,-.2));put(7,4,shade(hs,-.28));
 put(6,3,shade(hs,-.5));                      /* ear hole */
 rect(8,2,2,3,sk[0]);put(8,2,shade(sk[0],.1));put(9,2,sk[0]);
 put(8,3,'#f4f4f8');put(9,3,'#14141c');       /* eye: white and pupil */
 put(8,4,shade(sk[0],-.1));put(9,4,shade(sk[0],-.1));
 rect(8,5,2,1,sk[1]);
 /* facemask: a vertical bar down the front, a bar under the eye, the chin bar, and a chin strap */
 put(10,2,u.helmet.mask);put(10,3,u.helmet.mask);put(10,4,u.helmet.mask);put(10,5,u.helmet.mask);
 put(9,4,shade(u.helmet.mask,-.12));rect(8,5,2,1,u.helmet.mask);put(7,5,shade(hs,-.35));

 /* v1.59: running players lean the head and neck one pixel forward */
 if(frame>0)for(let y=0;y<=6;y++){const row=g[y+P];for(let x=SW-1;x>=1;x--)row[x+P]=row[x-1+P];row[P]=null}
 /* outline pass */
 const out=u.outline||'#0b0b12',src=g.map(r=>r.slice());
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!src[j][i]){
  if((j>0&&src[j-1][i])||(j<h-1&&src[j+1][i])||(i>0&&src[j][i-1])||(i<w-1&&src[j][i+1]))g[j][i]=out}
 return{g,w,h}}
function getSprite(e,frame,face){
 const key=e.side+e.tone+'|'+e.num+'|'+e.k+'|'+frame+'|'+face;
 let c=spriteCache[key];if(c)return c;
 const u=uniOf(e.side),{g,w,h}=spriteGrid(u,e.tone,frame,e.num,e.k);
 c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const col=g[j][i];if(col){x.fillStyle=col;x.fillRect(face>0?i:w-1-i,j,1,1)}}
 return spriteCache[key]=c}

/* ---------- v2.18: SMOOTH SIDE-VIEW FIGURES (the owner's pick from the sprite mock-up) ----------
   Players are drawn at the screen's own resolution on their own canvas layer (#cfg, FIG.R device pixels per game unit), no pixel grid, from a small skeleton (feet, shins, thighs, torso, arms, helmet).
   Each (side, skin tone, pose, run frame, facing) is drawn ONCE into a bitmap at the current scale and reused; resetSprites() and a resize/zoom (FIG.R changes) remake them. Nothing rebuilds the skeleton per frame.
   Size is one constant: SPR_SCALE = 1.15 (115% of the old 12x18 sprite; the owner chose it, v2.18). The old 12x18 pixel sprites (getSprite, spriteGrid) stay for the play designer and the menu previews.
   Outline = SOFT: each part gets a darker shade of its OWN color (shK(col,.5), multiplicative: this is NOT the lightening shade() above). Poses: 'stand', 'ready' (2-point), 'p3' (3-point), 'run' with 8 frames. */
const PXM=1;   /* PIXEL's men against PPSPR.SCALE. v6.38 (#696): 1 again (1.2 in v6.33), as big as GRIDIRON's small players in PIXEL VIEW */
const SPR_SCALE=PPSPR.SCALE,{FG_W,FG_H,FG_AX,FG_AY,shK,FG_OL,FGSH,FRB}=PPSPR,fgSolve=PPSPR.solve,fgPal=PPSPR.pal,fgDraw=PPSPR.draw,figMake=PPSPR.make,fgFrontSolve=PPSPR.frontSolve,fgFrontDraw=PPSPR.frontDraw,figFMake=PPSPR.frontMake;   /* v5.59 (#393): the figure art lives in sprites.js (PPSPR), the one home the SPRITES view shares; these names stay for the game */
const FIG={R:1,dirty:false,n:0,bmp:{},cap:3,down:0}; /* v2.73: cap = the most device pixels per game unit the figure layer may use (3: on a 3x phone screen the full 4 made a 2.8 million pixel layer redrawn every frame, a big part of the lag); down = how many times the game stepped it down because play was slow (see perfTick in p4.js) */
/* v6.23 (#647): NO NEW PICTURES IN THE MIDDLE OF A PLAY. figAhead() makes the usual ones (both teams, their skin tones, standing, ready, the stance, the run's eight steps, both ways) before the snap, a few ms a frame.
   In a play figBmp makes at most FIG_NEW a frame (figTick, p4-loop.js); until his own is ready a man shows the nearest one that is: the step before or after, else ready or standing */
const FIG_NEW=2,FIG_MS=3;
const figKey=(e,pose,ph,face)=>e.side+(e.tone%3)+'|'+pose+'|'+ph+'|'+face+'|'+FIG.R+(e.side==='me'&&cbHelp()?'|m':'');
function figNear(e,pose,ph,face){if(pose==='run')for(const d of[1,7,2,6,3,5,4]){const b=FIG.bmp[figKey(e,'run',(ph*8+d)%8/8,face)];if(b)return b}for(const f of[face,-face])for(const q of['ready','stand','p3']){const b=FIG.bmp[figKey(e,q,0,f)];if(b)return b}return null}
function figBmp(e,pose,ph,face){
 const key=figKey(e,pose,ph,face);let b=FIG.bmp[key];if(b)return b;
 if(FIG.live&&FIG.left<=0&&(b=figNear(e,pose,ph,face)))return b;
 FIG.left--;FIG.n++;return FIG.bmp[key]=figMake(uniOf(e.side),SK[e.tone%3][0],pose,ph,face,FIG.R*PXM,undefined,e.side==='me'&&cbHelp()?1:0)}
/* every frame; the smaller pictures of a slow phone (perfTick) wait for the whistle: in a play all of them would be made at once */
function figTick(){FIG.live=!!G&&G.mode==='live';FIG.left=FIG_NEW;if(FIG.due&&!FIG.live){FIG.due=0;try{fit()}catch(e){quiet('ps:figTick',e)}}}
function figAhead(){if(!FX||!G||!(G.mode==='presnap'||G.mode==='banner')||n3Game())return;const t=performance.now(),men=[...(G.ol||[]),G.qb,...(G.recs||[]),...(G.defs||[])].filter(Boolean),seen={},L=[];for(const e of men){const k=e.side+e.tone%3;if(!seen[k]){seen[k]=1;L.push(e)}}
 if(!L.length||FIG.ready===FIG.bmp&&FIG.rk===Object.keys(seen).join()+FIG.R+cbHelp())return;
 const want=(e,pose,ph,face)=>{if(FIG.bmp[figKey(e,pose,ph,face)])return false;figBmp(e,pose,ph,face);return performance.now()-t>FIG_MS};
 for(const face of[1,-1])for(let k=0;k<8;k++)for(const e of L)if(want(e,'run',k/8,(e.side==='me')!==FLIP?face:-face))return;
 for(const e of L)for(const face of[1,-1])for(const q of['ready','stand','p3'])if(want(e,q,0,face))return;
 if(G.qb&&PXL.on.legs)for(let k=0;k<8;k++)if(want(G.qb,'drop'+k,0,FLIP?-1:1))return;   /* PXL: the QB's drop */
 for(const[e,q]of PXL.ahead())for(const face of[1,-1])if(want(e,q,0,face))return;
 for(const e of L)while(PXL.aheadR(e))if(performance.now()-t>FIG_MS)return;
 FIG.ready=FIG.bmp;FIG.rk=Object.keys(seen).join()+FIG.R+cbHelp()}
function cbHelp(){try{return v24On('cb')}catch(e){return false}}
/* v2.30: the preview bitmaps. Cached by the drawn colours (the whole palette fgPal makes, so a change in any drawn swatch is a new key) + skin + pose + face + R; cleared by resetSprites and bounded, so redraws never grow it. */
const FIGPV={m:{},n:0};
function figPv(u,tone,pose,face,R){
 const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|'+pose+'|'+face+'|'+R;let b=FIGPV.m[key];if(b)return b;
 if(FIGPV.n>=96){FIGPV.m={};FIGPV.n=0}FIGPV.n++;return FIGPV.m[key]=figMake(u,sk,pose,0,face,R)}

/* ---------- v2.39: the FRONT view (and its BACK view) of the same natural body, for the places that show players facing or turned away from the viewer (the kick screen). Drawn from the same parts and colors (fgPal) as the side figure; it is not the side figure turned around.
   Units: 1 = the side figure's game unit; the origin is the ground between the feet, y grows downward (the mock-up's frontSolve/drawFront). Poses: stand, ready, p3, run (8 frames, ph = 0..1). Cached per palette, skin, pose, frame, view and pixels-per-unit; resetSprites() clears it. ---------- */
const FIGX={m:{},n:0};
function figFront(u,tone,pose,ph,back,ppu){
 ppu=Math.max(.5,Math.round(ppu*16)/16);const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|F'+pose+'|'+ph+'|'+(back?1:0)+'|'+ppu;let b=FIGX.m[key];if(b)return b;
 if(FIGX.n>=160){FIGX.m={};FIGX.n=0}FIGX.n++;return FIGX.m[key]=figFMake(u,sk,pose,ph,back,ppu)}
/* the SIDE figure at a chosen scale (the play designer draws it at the old pixel player's size instead of the game's 115%); cached with the front figures */
function figSide(u,tone,pose,ph,face,R,sc){
 const sk=SK[tone%3][0],key=Object.values(fgPal(u,sk)).join(',')+'|S'+pose+'|'+ph+'|'+face+'|'+R+'|'+sc;let b=FIGX.m[key];if(b)return b;
 if(FIGX.n>=160){FIGX.m={};FIGX.n=0}FIGX.n++;return FIGX.m[key]=figMake(u,sk,pose,ph,face,R,sc)}

/* ---------- v2.09 (UI step 7): team outlines and the opponent uniform guard.
   Runtime only: RUNU holds copies of the two uniforms for the game that is on screen. S.uni, G.opp.uni, saves, snapshots and backups are never written.
   Side is shown by the outline alone: the team with the LIGHTER jersey (WCAG relative luminance) gets the dark outline, the other the light one, a tie gives the user's team the light one.
   Each team keeps its outline for the whole game. ---------- */
const OLN_D='#0b0f1a',OLN_L='#f4f4f8';
const hx6=PPSPR.hx6;   /* v5.59: sprites.js */
const lin1=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};
const rLum=h=>{const[r,g,b]=hexRGB(hx6(h)).map(lin1);return .2126*r+.7152*g+.0722*b};
const cRat=(a,b)=>{const x=rLum(a),y=rLum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
const lab76=h=>{const[r,g,b]=hexRGB(hx6(h)).map(lin1);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=f((.4124*r+.3576*g+.1805*b)/.95047),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.08883);return[116*Y-16,500*(X-Y),200*(Y-Z)]};
const dE76=(a,b)=>{const p=lab76(a),q=lab76(b);return Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])};
/* Machado 2009, severity 1.0, applied in linear RGB */
const CB_M={deutan:[[.367322,.860646,-.227968],[.280085,.672501,.047413],[-.011820,.042940,.968881]],protan:[[.152286,1.052583,-.204868],[.114503,.786281,.099216],[-.003882,-.048116,1.051998]]};
const cbSim=(h,k)=>{const l=hexRGB(hx6(h)).map(lin1),g=v=>{v=Math.max(0,Math.min(1,v));return Math.round(255*(v<=.0031308?12.92*v:1.055*Math.pow(v,1/2.4)-.055))};
 return'#'+CB_M[k].map(r=>g(r[0]*l[0]+r[1]*l[1]+r[2]*l[2]).toString(16).padStart(2,'0')).join('')};
/* the smallest color distance between two jerseys in normal, deuteranopia and protanopia vision */
const jClose=(a,b)=>{let m=dE76(a,b);for(const k of['deutan','protan'])m=Math.min(m,dE76(cbSim(a,k),cbSim(b,k)));return m};
/* the pure outline rule: returns the two outline colors; userIsA decides an exact tie */
function outlineRule(a,b,userIsA){
 const la=rLum(a.jersey.main),lb=rLum(b.jersey.main);
 const aLight=la>lb?false:la<lb?true:!!userIsA;
 return{a:aLight?OLN_L:OLN_D,b:aLight?OLN_D:OLN_L}}
/* the opponent's second uniform: its AWAY look (secondary color on jersey, pants, helmet and socks), the same one the wardrobe builds; made in memory, never stored */
function awayUni(u,col){const c=col&&col.c&&col.d?col:{c:u.jersey.main,d:u.jersey.main},ink=lum(hx6(c.d))>150?'#1a1a22':'#f4f4f8';
 return{helmet:{shell:c.d,stripe:c.c,mask:'#cfd3dc',logo:c.c},jersey:{main:c.d,trim:c.c,number:ink},pants:{main:c.d,stripe:c.c},socks:{main:c.d,stripe:c.c},shoes:u.shoes,gloves:u.gloves,outline:u.outline}}
function oppAlt(o,u,col,me){
 try{const t=S.lg&&o&&o.id!=null?S.lg.teams[o.id]:null,w=t&&t.wd;
  if(w&&w.jersey&&w.jersey.length>1&&w.sel){const g=(k,i)=>w[k][Math.min(i,w[k].length-1)],worn=w.sel.jersey;
   /* v2.38: the other of HOME / AWAY, or its WHITE uniform (a style made from the colors and named WHITE); the one farthest from the user's jersey, the lower one on a tie */
   const c=[0,1];w.jersey.forEach((x,i)=>{if(i>1&&x&&x.a&&x.n==='WHITE')c.push(i)});
   let best=-1,bd=-1;c.forEach(i=>{if(i===worn||i>=w.jersey.length)return;const d=me&&me.jersey?jClose(me.jersey.main,w.jersey[i].main):0;if(d>bd+1e-9){bd=d;best=i}});
   if(best<0)best=worn===0?1:0;
   return MTE.deck(t,{helmet:g('helmet',best),jersey:g('jersey',best),pants:g('pants',best),socks:g('socks',best),gloves:w.gloves,shoes:w.shoes,outline:u.outline},k=>Math.min(best,w[k].length-1))}}catch(e){quiet('ps:oppAlt',e)}
 return awayUni(u,col)}
/* the guard: when the two jerseys are too close (delta E under 25), use the alternate; if both fail keep the farther one. Pure; the user's uniform is never an input to change. */
function uniFix(me,op,alt,on){
 const m0=jClose(me.jersey.main,op.jersey.main);
 if(!on||m0>=25||!alt)return{u:op,sw:false,dE:m0};
 const m1=jClose(me.jersey.main,alt.jersey.main);
 return m1>=25||m1>m0?{u:alt,sw:true,dE:m1}:{u:op,sw:false,dE:m0}}
/* TEAM COLOR AUTO-FIX, a per-device preference: localStorage 'pixelPigskin.autofix' = {v:1,on:0|1}; default ON; missing or unreadable = ON; blocked storage keeps it in memory; never saved anywhere else */
let RUNU=null;
/* v2.46: when the pair is STILL under delta E 25 after the second uniform, the opponent wears its WHITE look if that is further from your jersey (yours never changes). A style named WHITE in its wardrobe is used as it is; otherwise white with its color as the trim, made in memory like the second uniform. */
function whiteLook(o,u,col){try{const t=S.lg&&o&&o.id!=null?S.lg.teams[o.id]:null,w=t&&t.wd;
  if(w&&w.jersey){const i=w.jersey.findIndex((x,k)=>k>1&&x&&x.a&&x.n==='WHITE');if(i>=0){const g=(k)=>w[k][Math.min(i,w[k].length-1)];return MTE.deck(t,{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:u.outline},k=>Math.min(i,w[k].length-1))}}
  const c=col&&col.c&&col.d?col:{c:u.jersey.main,d:u.jersey.main},m=czMk('#ffffff',c.c,'WHITE');return{helmet:m.helmet,jersey:m.jersey,pants:m.pants,socks:m.socks,gloves:u.gloves,shoes:u.shoes,outline:u.outline}}catch(e){return null}}
/* v5.90 (#569 1): two more looks at the pair, on both engines. The guard above asks for 25, enough side by side but not for small men on a phone (two purples, two blues): under 42 in normal vision the
   opponent takes its second or its WHITE uniform if that one is clearly further away. Then the rest of the body: when BOTH teams wear pale pants (or pale helmets), the opponent wears his jersey color there. */
const NEAR=42,pale=h=>{const[L,a,b]=lab76(h);return L>74&&Math.hypot(a,b)<46};
function uniFar(me,fx,c){const j=me.jersey.main,n0=dE76(j,fx.u.jersey.main);if(n0>=NEAR)return fx;let best=null,bn=NEAR;
 for(const u of c){if(!u)continue;const n=dE76(j,u.jersey.main),d=jClose(j,u.jersey.main);if(n>=bn&&(d>=25||d>=fx.dE)){bn=n;best={u,sw:true,dE:d}}}return best||fx}
function uniBody(me,u){const j=u.jersey.main;if(pale(j))return u;const o=Object.assign({},u);
 if(pale(me.pants.main)&&pale(u.pants.main))o.pants=Object.assign({},u.pants,{main:j,stripe:u.pants.main});
 if(pale(me.helmet.shell)&&pale(u.helmet.shell))o.helmet=Object.assign({},u.helmet,{shell:j,stripe:u.helmet.shell,logo:u.helmet.shell});
 return o}
/* what the opponent wears against me: his own look, or the second or WHITE one when the two are too close. v6.26 (#656): the pages before a game ask too, so they show what he wears; a uniform the player picked for him (pk) is worn as it is */
function uniOpp(me,o0,opp,oc,on){const alt=oppAlt(opp,o0,oc,me);let fx=uniFix(me,o0,alt,on);   /* v3.58: online the room decides (olGuestAlt) */
 if(!on)return fx;const w=whiteLook(opp,o0,oc);if(fx.dE<25&&w){const d=jClose(me.jersey.main,w.jersey.main);if(d>fx.dE+1e-9)fx={u:w,sw:true,dE:d}}
 fx=uniFar(me,fx,[o0,alt,w]);fx.u=uniBody(me,fx.u);return fx}
function unisSet(){
 try{const me=S.uni,o0=G.opp.uni||defaultUni(G.oc,true),fx=uniOpp(me,o0,G.opp,G.oc,!G.online&&!G.opp.pk);
  const ol=outlineRule(me,fx.u,true);
  RUNU={g:G,me:Object.assign({},me,{outline:ol.a}),opp:Object.assign({},fx.u,{outline:ol.b}),sw:fx.sw,dE:fx.dE}}catch(e){RUNU=null}
 resetSprites()}
function uniOf(side){
 if(RUNU&&(RUNU.g===(G.lvr||G)||RUNU.g&&G.opp&&G.opp===RUNU.g.opp)&&!(typeof DS!=='undefined'&&DS.on))return side==='me'?RUNU.me:RUNU.opp;
 return side==='me'?S.uni:G.opp.uni}

/* ===== pd.js ===== */

/* ---------- play designer: the playbook screen ----------
   A play = {name, p:[4 x {x,y,t,d,f}]} for WR1, WR2, WR3 and the RB.
   x,y are the alignment (x in yards from the line of scrimmage, negative = behind it; y is the
   field width 0..40). t is a route type from the route tree, d its depth, f = 1 flips the break
   direction. Plays live in S.plays and save with the franchise.
   routePath(spec,x,y) turns a spec into game-ready points, the hook for play calling later. */
const RT=[
 {t:'flat',n:1,l:'FLAT',d:10},{t:'slant',n:2,l:'SLANT',d:9},{t:'comeback',n:3,l:'COMEBACK',d:14},
 {t:'curl',n:4,l:'CURL',d:10},{t:'out',n:5,l:'OUT',d:10},{t:'in',n:6,l:'IN',d:10},
 {t:'corner',n:7,l:'CORNER',d:12},{t:'post',n:8,l:'POST',d:12},{t:'go',n:9,l:'GO',d:22},
 {t:'hitch',n:0,l:'HITCH',d:6},{t:'opt',n:'O',l:'OPTION',d:5},{t:'sluggo',n:'L',l:'SLUGGO',d:22},{t:'stgo',n:'U',l:'STUTTER-GO',d:22},{t:'outup',n:'K',l:'OUT-AND-UP',d:22},{t:'block',n:'B',l:'BLOCK',d:0}];   /* v4.18: the double moves (keys L, U, K) */   /* v4.09: OPTION (ors.js) */
const RTD={};for(const r of RT)RTD[r.t]=r;
RTD.run={t:'run',n:'R',l:'RUN',d:0};   /* v3.20: the ball carrier's route on a RUN play (not in RT, so the designer's route grid never offers it) */
const RUN_UP=4,PL=['WR 1','WR 2','WR 3','RB','TE'],DSC=12.4,DX=x=>(x+10)*DSC,PSPD=6.8;
let MAXP=120;   /* v3.04: 120 (was 80 from v2.84, 40 before). v2.53: let, because the one playbook (pbk.js) can hold more plays than 40 after the merge */
const DS={on:false,i:0,sel:0,drag:null,prev:null,ts:0,ents:null};
const curPlay=()=>S.plays[DS.i];

/* route tree -> points. Break direction: "outside" is toward the nearest sideline, FLIP reverses it */
/* #706 (owner, Dec 29: 'the receivers are just running out of bounds'): a route is drawn and run inside the field. E = the farthest x a route may use (RT_IN, 2 yd inside the back line; undefined = no end line, the
   design board and the book). A route that would pass E keeps its shape on the yards there are: a post or corner breaks sooner (RTF.brk of the room), every other stem is pressed together past half the room, so men at different
   depths stay at different depths; a deep route from outside becomes a FADE to the back corner, from inside he goes straight up and then along the back line toward his side (#762: he stopped there). One that fits is untouched (a stem: one that breaks in the front half of the room). */
const RT_IN=108,RTF={brk:.42,min:3.5,side:14,fade:4.5,half:.5,deep:.8},RTF_ST=new Set(['hitch','curl','comeback','out','in','opt']);
function rtFit(sp,x,y,E){const D=sp.d,rm=E-x-1,h=Math.max(1.6,rm*RTF.half),k=rm*RTF.deep-h,f=d=>d<=h?d:h+k*(1-Math.exp(-(d-h)/k)),o=(y<20?-1:1)*(sp.f?-1:1),pts=[];let cont=false,px=x,py=y;
 const add=(dx,dy)=>{px+=dx;py=clamp(py+dy,2,38);pts.push({x:px,y:py})},b=Math.min(D,Math.max(RTF.min,rm*RTF.brk)),
  up=()=>{const s=y<20?-1:1;if(Math.abs(y-20)>=RTF.side){const w=E-.4-px;add(w*.4,0);add(w*.6,s*RTF.fade)}else{const w=E-1.6-px;add(w,0);add(0,s*5)}};
 switch(sp.t){
  case'go':up();break;
  case'sluggo':add(Math.min(2,rm*.2),0);add(Math.min(2.5,rm*.2),-o*1.6);up();break;
  case'stgo':add(Math.min(5,rm*.4),0);add(-.7,0);up();break;
  case'outup':add(Math.min(5,rm*.4),0);add(.5,o*3);up();break;
  case'post':case'corner':{add(b,0);const w=E-.4-px,c=sp.t==='corner';add(w,c?o*Math.max(5,w*9/8):-o*Math.max(5.5,w*1.3));if(!c)add(0,-o*3);break}
  case'hitch':add(f(D-(pxNew()?0:Math.min(0,sp.x))),0);add(-1.5,0);break;
  case'curl':add(f(D),0);add(-Math.min(3.5,f(D)*.4),-o*1.5);break;
  case'comeback':add(f(D),0);add(-Math.min(4.5,f(D)*.45),o*3);break;
  case'out':add(f(D),0);add(0,o*8);cont=py>2&&py<38;break;
  case'in':add(f(D),0);add(0,-o*12);cont=true;break;
  case'opt':add(f(D),0);if(typeof OPT_ON!=='undefined'&&!OPT_ON)add(-1.5,0);break;
  case'slant':{add(2,0);const w=Math.min(D*.8,E-.4-px);add(w,-o*D*.5);add(0,-o*3);break}
  default:return null}
 return{pts,cont}}
const rtRn=p=>p.run||(p.scr?{scr:1}:null);   /* #761: what routePath needs to know of the play: a run, or a screen */
function routePath(sp,x,y,rn,E){
 if(E!=null){const q=routePath(sp,x,y,rn),n=q.pts.length,a=n&&q.pts[n-1],b=n>1?q.pts[n-2]:{x,y};   /* 5 more yards for a man who keeps going (the arrow) */
  if(n&&(RTF_ST.has(sp.t)&&sp.d>(E-x-1)*RTF.half||Math.max(...q.pts.map(p=>p.x),q.cont&&a.x-b.x>.5?a.x+5*(a.x-b.x)/(Math.hypot(a.x-b.x,a.y-b.y)||1):a.x)>E))return rtFit(sp,x,y,E)||q;return q}
 const D=sp.d,o=(y<20?-1:1)*(sp.f?-1:1),pts=[];let cont=true,px=x,py=y;
 const add=(dx,dy)=>{px+=dx;py=clamp(py+dy,2,38);pts.push({x:px,y:py})};
 switch(sp.t){
  case'go':if(sp.b!=null&&!pxNew()){add(4,0);add(8,o*sp.b);add(Math.max(2,D-12),0)}else add(D,0);break;   /* #855: b = he bends b yd to his sideline (minus: to the middle) between 4 and 12 yd, then up; on PIXEL only, GRIDIRON's pack runs its own */
  case'sluggo':add(2,0);add(2.5,-o*1.6);add(D,o*1.6);break;   /* v4.18: double moves (dm.js): a slant fake, then up */
  case'stgo':add(5,0);add(-.7,0);add(D,0);break;   /* stutter-go: a hitch fake (he chops back), then up */
  case'outup':add(5,0);add(.5,o*3);add(D,0);break;   /* out-and-up: an out fake, then up */
  case'flat':   /* #761: 2 yd past the line, out toward the sideline, and there he settles; close to the goal he goes over the goal line. On a screen he turns up the field as before */
   if(rn&&rn.scr){add(1.5,0);add(1.5,o*D);break}
   {const l0=x-sp.x,fx=l0+(l0>=93?Math.max(2,101-l0):2);add(1.5,0);pts.push({x:fx,y:py=o<0?Math.min(y,Math.max(4,py-D)):Math.max(y,Math.min(40-4,py+D))});const e=o<0?4:40-4;if(Math.abs(e-py)>.5)pts.push({x:fx,y:e})}cont=false;break;
  case'slant':add(2,0);add(D*.8,-o*D*.5);break;
  case'hitch':add(D-(pxNew()?0:Math.min(0,sp.x)),0);add(-1.5,0);cont=false;break;   /* #893: a hitch's depth counts from the LINE, not from the man (a back 5 yd deep stopped 2.5 yd behind the line); on PIXEL only, GRIDIRON's pack runs its own */
  case'opt':if(typeof OPT_ON!=='undefined'&&!OPT_ON){add(D+1,0);add(-1.5,0)}else add(D,0);cont=false;break;   /* v4.09: an OPTION route: the stem; the read happens on the field (ors.js). Off: a hitch at d+1 */
  case'curl':add(D,0);add(-3.5,-o*1.5);cont=false;break;
  case'comeback':add(D,0);add(-4.5,o*3);cont=false;break;
  case'out':add(D,0);add(0,o*8);if(py<=2||py>=38)cont=false;break;   /* v4.37 (Bots #92): at the sideline he stops, instead of drifting out of bounds */
  case'in':add(D,0);add(0,-o*12);break;
  case'corner':add(D,0);add(8,o*9);if(py<=2||py>=38)cont=false;break;   /* v4.37: the same at the sideline */
  case'post':add(D,0);add(10,-o*6);break;
  case'run':if(rn&&rn.h){const hx=x-sp.x+rn.h[0],hy=clamp(20+rn.h[1],2,38);pts.push({x:hx,y:hy},{x:hx+RUN_UP,y:hy})}else cont=false;break;   /* v3.20: a RUN carrier: the hole (los + h[0], the ball's y + h[1]) and then RUN_UP yards upfield; thumbnails pass the play's run field (rn), the game overrides the points with the real hole (pc.js setRoutes) */
  default:cont=false}
 return{pts,cont}}
/* a saved play as the game would use it for receiver i with the line of scrimmage at los (GRIDIRON's pack makes its own routes from the names) */
const rtEnd=()=>typeof penOn==='function'&&penOn()?undefined:RT_IN;
function playToRoute(play,i,los){const s=play.p[i],r=routePath(s,los+s.x,s.y,rtRn(play),rtEnd());return{x:los+s.x,y:s.y,path:r.pts,cont:r.cont,route:s.t}}

/* v3.06: HASH STARTS. hashDy(play,bd) = how far each of the five receivers moves in y when the ball is bd yards off the middle: the whole set shifts by bd, then the short side is squeezed: nobody closer than 2.5 yards to a sideline (y 2.5 to 37.5) and nobody closer than 1.5 yards to another receiver (the designer's own spacing, legal()), pushed apart in the play's own left to right order. playToRouteDy builds the route from the play's OWN y (so out, flat, slant and the rest keep the side they were drawn with) and moves the whole route by dy. bd 0 never comes here (setRoutes uses playToRoute). */
function hashDy(play,bd){
 const lo=2.5,hi=37.5,xs=play.p.map(s=>s.x),y0=play.p.map(s=>s.y),ys=y0.map(y=>clamp(y+bd,lo,hi)),ord=y0.map((y,i)=>i).sort((a,b)=>y0[a]-y0[b]||a-b);
 for(let it=0;it<80;it++){let moved=false;
  for(let a=0;a<5;a++)for(let b=a+1;b<5;b++){const i=ord[a],j=ord[b],dx=xs[i]-xs[j],need=Math.sqrt(Math.max(0,2.25-dx*dx));
   if(need<=0)continue;const gap=need+.001-(ys[j]-ys[i]);   /* i is the lower y of the two in the play's own order */
   if(gap>0){moved=true;let a1=ys[i]-gap/2,b1=ys[j]+gap/2;if(a1<lo){b1+=lo-a1;a1=lo}if(b1>hi){a1-=b1-hi;b1=hi}ys[i]=clamp(a1,lo,hi);ys[j]=clamp(b1,lo,hi)}}
  if(!moved)break}
 return ys.map((y,i)=>Math.round(y*1000)/1000-y0[i])}
function playToRouteDy(play,i,los,dy,bd){const s=play.p[i],r=routePath(s,los+s.x,s.y,rtRn(play),rtEnd());
 /* #855: men who fan out (b) keep the drawn yards between their lanes; near the sideline all of them give the same way */
 if(s.b!=null&&bd&&r.pts.length===3&&s.t==='go'&&!pxNew()){const o=s.y<20?-1:1,L=play.p.filter(q=>q.b!=null).map(q=>q.y+o*q.b),sh=o>0?Math.min(bd,37-Math.max(...L)):Math.max(bd,3-Math.min(...L)),y=s.y+o*s.b+sh;
  return{x:los+s.x,y:s.y+dy,path:r.pts.map((p,k)=>({x:p.x,y:k?y:s.y+dy})),cont:r.cont,route:s.t}}
 return{x:los+s.x,y:s.y+dy,path:r.pts.map(p=>({x:p.x,y:clamp(p.y+dy,2,38)})),cont:r.cont,route:s.t}}

const mkSpec=(t,x,y)=>({x,y,t,d:RTD[t].d,f:0});
const BASE=[[-1,5],[-1,35],[-1,28],[-5,15.5],[-1,11]];
/* an entry of a play is a route type, or [type, depth, flip] */
const mkPlay=(name,a)=>({name,p:a.map((e,i)=>{const[t,d,f]=Array.isArray(e)?e:[e];const s=mkSpec(t,BASE[i][0],BASE[i][1]);if(d)s.d=d;if(f)s.f=1;return s})});
const seedPlays=()=>[];   /* v3.05: a new book starts as the 59 library plays only (fixPlays adds them); no extra starter plays */
/* plays saved before the tight end was added get a TE curl */
function fixPlays(){if(!Array.isArray(S.plays))return;let ch=0;for(const p of S.plays)while(p.p.length<5){p.p.push(mkSpec('curl',BASE[4][0],BASE[4][1]));ch=1}
 /* v3.05: the library is the 59 plays. Every book below libv 4 gets each library play it lacks, BY NAME, in library order, while there is room (MAXP); nothing is removed or changed, a play the player edited keeps his version. v1.43/v1.59: names already there are skipped. */
 if((S.libv||0)<4){for(const q of NFLC)if(!S.plays.some(p=>p.name===q.name)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=4;ch=1}
 /* v3.14: libv 5 = the tidy (pbTidy, below NFLC): the 20 old library plays and the old starters go if the player never edited them; the book becomes the 59 in library order, then his own plays */
 if((S.libv||0)<5){pbTidy(S.plays);S.libv=5;ch=1}
 /* v3.15: libv 6 = the 3 MAX PROTECT plays (library plays 60-62): each one the book lacks is added BY NAME at the end while there is room (MAXP); nothing removed or changed, an edited play keeps his version, a book that deleted them gets them back once */
 if((S.libv||0)<6){for(const q of NFLC.slice(59))if(!S.plays.some(p=>p.name===q.name)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=6;ch=1}
 /* v3.20: libv 7 = the 6 RUN and PLAY ACTION plays (library plays 63-68): each one the book lacks is added BY NAME at the end while there is room (MAXP), in library order; nothing removed or changed, an edited play keeps his version, a book that deleted them gets them back once */
 if((S.libv||0)<7){for(const q of NFLC.slice(62))if(!S.plays.some(p=>p.name===q.name)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=7;ch=1}
/* v3.24: libv 8 = JET SWEEP's hole moves from [1,-14] (flat, 22 yards out) to [5,-6] (6 yards outside, 5 past the line: he angles upfield). A JET SWEEP in the book that is still exactly the play v3.20 shipped (OLDJET: same name, same spots, routes and run field) is replaced by the new library play, in place (same position, so S.call and favorites stay right); a renamed copy, a play with another name or a book without it is left alone. */
if((S.libv||0)<8){const q=NFLC.find(x=>x.name==='JET SWEEP');if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name==='JET SWEEP'&&pbLibSame(p,OLDJET))S.plays[i]=JSON.parse(JSON.stringify(q))}S.libv=8;ch=1}
/* v3.77: libv 9 = POWER and QB SNEAK (owner, Dec 11): each one the book lacks is added BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<9){for(const nm of['POWER','QB SNEAK']){const q=NFLC.find(x=>x.name===nm);if(q&&!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=9;ch=1}
/* v3.81: libv 10 = READ OPTION (Bots chat, Dec 11): added BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<10){const q=NFLC.find(x=>x.name==='READ OPTION');if(q&&!S.plays.some(p=>p.name==='READ OPTION')&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=10;ch=1}
/* v4.08: libv 11 = SINGLE WING, added BY NAME at the end while there is room (MAXP); nothing removed or changed */
/* v4.09: libv 12 = the three OPTION routes: a book's TRIPS STICK, EMPTY SPACING and STICK NOD that are still exactly the old library play (OLDOPT) become the new one; an edited one stays */
if((S.libv||0)<12){for(const nm of Object.keys(OLDOPT)){const q=NFLC.find(x=>x.name===nm);if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name===nm&&pbLibSame(p,OLDOPT[nm]))S.plays[i]=JSON.parse(JSON.stringify(q))}}S.libv=12;ch=1}
if((S.libv||0)<11){const q=NFLC.find(x=>x.name==='SINGLE WING');if(q&&!S.plays.some(p=>p.name==='SINGLE WING')&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)));S.libv=11;ch=1}
/* v4.18: libv 13 = the double moves, INSIDE ZONE, STRETCH and HAIL MARY: each one the book lacks is added BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<13){for(const nm of DM_LIB){const q=NFLC.find(x=>x.name===nm);if(!q)continue;const o=OLDLIB.find(x=>x.name===nm);for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name===nm&&o&&pbSameP(p,o))S.plays[i]=JSON.parse(JSON.stringify(q))}if(!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=13;ch=1}   /* HAIL MARY and OUT AND UP were library plays before v3.05 (OLDLIB): an unedited old copy becomes the new play */
if((S.libv||0)<14){for(const o of OLD14){const q=NFLC.find(x=>x.name===o.name);if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name===o.name&&pbLibSame(p,o))S.plays[i]=JSON.parse(JSON.stringify(q))}}S.libv=14;ch=1}   /* v4.62: libv 14, see OLD14 */
/* v4.80 (Bots #180): libv 15 = the screen flag. Every play in the book named as one of the 5 library screens gets scr:1, edited or not (the RB check-release skips scr plays, p2.js); the flag stays on when the player edits the play. */
if((S.libv||0)<15){for(const p of S.plays)if(p&&SCR_PLAYS.includes(p.name))p.scr=1;S.libv=15;ch=1}
/* v4.93 (#208): libv 16 = the rollout plays SPRINT OUT, ROLL SMASH, BOOTLEG join the book when there is room */
if((S.libv||0)<16){for(const nm of['SPRINT OUT','ROLL SMASH','BOOTLEG']){const q=NFLC.find(x=>x.name===nm);if(q&&!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=16;ch=1}
/* #706: libv 17 = the eight red zone plays, each one the book lacks BY NAME at the end while there is room (MAXP); nothing removed or changed */
if((S.libv||0)<17){for(const nm of RZ_SET){const q=NFLC.find(x=>x.name===nm);if(q&&!S.plays.some(p=>p.name===nm)&&S.plays.length<MAXP)S.plays.push(JSON.parse(JSON.stringify(q)))}S.libv=17;ch=1}
/* #751: libv 18 = JET SWEEP goes around the end (the man starts beside the QB, the hole is at the line, 9 yd out). One in the book that is still exactly the play v3.24 to v6.44 shipped (OLDJET2) becomes the new one, in place; an edited one stays */
if((S.libv||0)<18){const q=NFLC.find(x=>x.name==='JET SWEEP');if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name==='JET SWEEP'&&pbLibSame(p,OLDJET2))S.plays[i]=JSON.parse(JSON.stringify(q))}S.libv=18;ch=1}
/* #855 (the owner, Dec 30): libv 19 = TIGHT VERTS fans out: the outer man bends 4 yd to the sideline, the inner one 4 yd to the middle. One in the book that he never changed becomes the new one; an edited one stays */
if((S.libv||0)<19){const q=NFLC.find(x=>x.name==='TIGHT VERTS');if(q)for(let i=0;i<S.plays.length;i++){const p=S.plays[i];if(p&&p.name==='TIGHT VERTS'&&pbLibSame(p,q))S.plays[i]=JSON.parse(JSON.stringify(q))}S.libv=19;ch=1}
 pbCallFix();
 if(ch)save()}
/* what the RANDOM call picks from: real NFL pass concepts, drawn with the route tree. Order is
   WR 1 (wide left), WR 2 (wide right), WR 3 (right slot), RB, TE (left, next to the tackle). */
/* v2.88: the library is stored as FULL plays, the same layout as a player's own play: {name, p:[ {x,y,t,d,f} x5 ]} for WR 1, WR 2, WR 3, RB, TE (this order). x = yards from the line (-1 to -9, negative = behind it), y = 0..40 across, t = route type, d = depth, f = 1 flips the break, a block is t:'block', d:0, f:0. mkPlay stays for the starter plays and the designer's NEW PLAY. */
const RZ_SET=new Set(['BACK LINE','STACK SPLIT','BACK SHOULDER','TE POP','SWITCH','RUB SLANT','BACK ANGLE','DOUBLE CROSS']);   /* #706 */
const SCR_PLAYS=['BUBBLE SCREEN','BUNCH SCREEN','2TE RB SCREEN','SPLIT SCREEN','WIDE SWING'];   /* v4.80 (#180): the screens: scr:1 below and libv 15 */
const NFLC=[
{name:'CORNER POST',ds:'Corner + post deep: beats Cover 3.',p:[{x:-1,y:5,t:'corner',d:14,f:0},{x:-1,y:35,t:'post',d:14,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:8,f:0}]},
{name:'TE SEAM',ds:'TE runs the deep middle; outs vs man.',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'out',d:8,f:0},{x:-1,y:28,t:'curl',d:9,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:22,f:0}]},
{name:'DEEP CROSS',ds:'Deep crossers: good vs man coverage.',p:[{x:-1,y:5,t:'in',d:14,f:0},{x:-1,y:35,t:'in',d:10,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'WHEEL',ds:'RB wheel up the sideline: vs the blitz.',p:[{x:-1,y:5,t:'curl',d:10,f:0},{x:-1,y:35,t:'curl',d:10,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'go',d:16,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'DOUBLE POST',ds:'Two posts deep: beats Cover 3.',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'post',d:14,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'CURL COMEBACK',ds:'Sideline comebacks: beats man.',p:[{x:-1,y:5,t:'curl',d:14,f:0},{x:-1,y:35,t:'comeback',d:16,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'out',d:6,f:0}]},
{name:'BUBBLE SCREEN',scr:1,ds:'Quick throw outside: beats a blitz.',p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'block',d:0,f:0},{x:-1,y:28,t:'flat',d:3,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'FLOOD',ds:'Flood one side: beats Cover 3.',p:[{x:-1,y:5,t:'post',d:12,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:6,f:1},{x:-1,y:11,t:'in',d:5,f:0}]},
{name:'SAIL',ds:'Three levels outside: beats Cover 3.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'out',d:10,f:0},{x:-1,y:28,t:'corner',d:14,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'out',d:6,f:0}]},
{name:'SMASH',ds:'Corner + hitch: beats man coverage.',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'corner',d:12,f:0}]},   /* v4.62 (Bots #161): the card says what it beats (man; it doesn't beat Cover 2) */
{name:'FOUR VERTS',ds:'Deep shots: beats Cover 3 and Cover 0.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'LEVELS',ds:'Two in-cuts: hits holes in a zone.',p:[{x:-1,y:5,t:'in',d:13,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'flat',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'DAGGER',ds:'Go clears it, dig behind: vs Cover 3.',p:[{x:-1,y:5,t:'curl',d:10,f:0},{x:-1,y:35,t:'in',d:15,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:18,f:0}]},
{name:'COMEBACKS',ds:'Comebacks outside: beats Cover 3.',p:[{x:-1,y:5,t:'comeback',d:16,f:0},{x:-1,y:35,t:'comeback',d:16,f:0},{x:-1,y:28,t:'comeback',d:14,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'MESH',ds:'Crossers: good vs man and the blitz.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'TRIPS SNAG',ds:'Quick snag triangle: beats Cover 3.',p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:33,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'flat',d:6,f:0}]},
{name:'TRIPS FLOOD',ds:'Trips flood one side: beats Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:37,t:'corner',d:16,f:0},{x:-2,y:33,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:29.5,t:'flat',d:5,f:0}]},
{name:'TRIPS Y-CROSS',ds:'Deep crosser from trips: vs Cover 3.',p:[{x:-1,y:4,t:'in',d:5,f:0},{x:-1,y:37,t:'go',d:24,f:0},{x:-2,y:33,t:'curl',d:9,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'in',d:16,f:0}]},
{name:'TRIPS STICK',ds:'Quick stick throws: beats the blitz.',p:[{x:-1,y:3,t:'go',d:22,f:0},{x:-1,y:37,t:'slant',d:9,f:0},{x:-2,y:7,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'opt',d:5,f:0}]},   /* v4.09: the TE's stick is an OPTION route */
{name:'TRIPS WHEEL',ds:'Post + wheel deep: beats Cover 3.',p:[{x:-1,y:3,t:'post',d:16,f:0},{x:-1,y:37,t:'in',d:5,f:0},{x:-2,y:7,t:'go',d:18,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'curl',d:10,f:0}]},
{name:'BUNCH MESH',ds:'Bunch rubs: beats man coverage.',p:[{x:-1,y:4,t:'in',d:6,f:0},{x:-1,y:33.5,t:'corner',d:13,f:0},{x:-3,y:31,t:'in',d:4,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:35.5,t:'flat',d:5,f:0}]},
{name:'BUNCH CORNER',ds:'Outside throws from a bunch: vs man.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:33.5,t:'out',d:16,f:0},{x:-3,y:31,t:'out',d:5,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-3,y:35.5,t:'corner',d:24,f:0}]},
{name:'BUNCH SCREEN',scr:1,ds:'Screen behind a bunch: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:33.5,t:'block',d:0,f:0},{x:-3,y:31,t:'flat',d:3,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-3,y:35.5,t:'block',d:0,f:0}]},
{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'stgo',d:22,f:0},{x:-1,y:37,t:'stgo',d:22,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'opt',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]},   /* v4.09: the slot's hitch is an OPTION route; v4.62 (Bots #161): the two outside hitches are hitch-and-go (stutter-go) */
{name:'EMPTY DIG',ds:'Deep dig in the middle: vs Cover 3.',p:[{x:-1,y:4,t:'in',d:15,f:0},{x:-1,y:37,t:'curl',d:10,f:0},{x:-2,y:33,t:'go',d:22,f:0},{x:-2,y:29.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'in',d:4,f:0}]},
{name:'EMPTY TOSSER',ds:'Slants + flats: quick vs the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'slant',d:8,f:0},{x:-2,y:33,t:'slant',d:6,f:0},{x:-2,y:29.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'flat',d:4,f:0}]},
{name:'STACK SWITCH',ds:'Stack release, deep corner: vs man.',p:[{x:-1,y:7.5,t:'in',d:6,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:7.5,t:'corner',d:16,f:0}]},
{name:'STACK SHOT',ds:'Deep post + dig: beats Cover 3.',p:[{x:-1,y:7.5,t:'post',d:18,f:0},{x:-1,y:37,t:'in',d:16,f:0},{x:-2,y:32,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:7.5,t:'hitch',d:5,f:0}]},
{name:'HEAVY SHOT',ds:'Post + corner deep: beats Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:36,t:'corner',d:16,f:0},{x:-2,y:30.5,t:'in',d:8,f:0},{x:-8,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'curl',d:8,f:0}]},
{name:'HEAVY SEAMS',ds:'Two seams deep: beats Cover 0.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:36,t:'hitch',d:6,f:0},{x:-2,y:30.5,t:'go',d:20,f:0},{x:-8,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'go',d:20,f:0}]},
{name:'Y-OVER',ds:'TE crosses deep: the middle vs zone.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:8.5,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:28.5,t:'in',d:14,f:0}]},
{name:'TE SHALLOW',ds:'Shallow crosser: good vs man.',p:[{x:-1,y:4,t:'in',d:14,f:0},{x:-1,y:37,t:'post',d:16,f:0},{x:-2,y:8.5,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'hitch',d:4,f:0},{x:-1,y:28.5,t:'in',d:4,f:0}]},
{name:'SPREAD SPOT',ds:'Corners + hitches: beats man and the blitz.',p:[{x:-1,y:3.5,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:32.5,t:'corner',d:10,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'corner',d:10,f:0}]},
{name:'SPREAD MILLS',ds:'Post over a dig: hits the middle vs the blitz.',p:[{x:-1,y:3.5,t:'curl',d:12,f:0},{x:-1,y:37,t:'post',d:18,f:0},{x:-2,y:32.5,t:'in',d:12,f:0},{x:-5,y:15.5,t:'hitch',d:4,f:0},{x:-2,y:8.5,t:'flat',d:5,f:0}]},
{name:'STICK NOD',ds:'Two go routes, quick sticks: vs blitz.',p:[{x:-1,y:3.5,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32.5,t:'opt',d:5,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'hitch',d:5,f:0}]},   /* v4.09: the trips-side slot reads (OPTION) */
{name:'2TE MESH',ds:'Short crossers: good vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'curl',d:12,f:0},{x:-1,y:28.5,t:'in',d:4,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:11.5,t:'in',d:6,f:0}]},
{name:'2TE POSTS',ds:'Four deep: beats Cover 0 and Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:37,t:'post',d:16,f:0},{x:-1,y:28.5,t:'go',d:20,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'go',d:20,f:0}]},
{name:'2TE RB SCREEN',scr:1,ds:'RB screen: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-1,y:28.5,t:'block',d:0,f:0},{x:-5,y:15.5,t:'flat',d:3,f:0},{x:-1,y:11.5,t:'block',d:0,f:0}]},
{name:'TIGHT CROSSERS',ds:'Crossers from a tight set: vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:32.5,t:'corner',d:14,f:0},{x:-2,y:30.5,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:28.5,t:'in',d:12,f:0}]},
{name:'TIGHT VERTS',ds:'Verticals from tight: deep vs Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:32.5,t:'go',d:24,f:0,b:4},{x:-2,y:30.5,t:'go',d:22,f:0,b:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'go',d:20,f:0,b:-4}]},
{name:'TIGHT RUBS',ds:'Quick rubs: beats man and the blitz.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:32.5,t:'hitch',d:5,f:0},{x:-2,y:30.5,t:'slant',d:6,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'flat',d:4,f:0}]},
{name:'BUNCH L HILO',ds:'High-low in the middle: vs zone.',p:[{x:-1,y:9.5,t:'out',d:6,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-3,y:7.5,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-2.5,y:11.5,t:'in',d:12,f:0}]},
{name:'BUNCH L SHOT',ds:'Deep shots from a bunch: vs Cover 3.',p:[{x:-1,y:9.5,t:'go',d:24,f:0},{x:-1,y:37,t:'in',d:10,f:0},{x:-3,y:7.5,t:'corner',d:16,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-2.5,y:11.5,t:'post',d:14,f:0}]},
{name:'TIGHT L OVER',ds:'Deep over route: the middle vs zone.',p:[{x:-1,y:7.5,t:'go',d:24,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-2,y:9.5,t:'in',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:11.5,t:'in',d:14,f:0}]},
{name:'TIGHT L QUICKS',ds:'Quick slants from tight: vs the blitz.',p:[{x:-1,y:7.5,t:'slant',d:8,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:9.5,t:'slant',d:6,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'flat',d:4,f:0}]},
{name:'TWINS MILLS',ds:'Posts over digs: the middle of Cover 3.',p:[{x:-1,y:9,t:'post',d:16,f:0},{x:-1,y:31,t:'post',d:16,f:0},{x:-1,y:28.5,t:'in',d:10,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'in',d:10,f:0}]},
{name:'TWINS SWITCH',ds:'Outs under go routes: vs man.',p:[{x:-1,y:9,t:'go',d:22,f:0},{x:-1,y:31,t:'go',d:22,f:0},{x:-1,y:28.5,t:'out',d:8,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'out',d:8,f:0}]},
{name:'STACKS MESH',ds:'Mesh + corners: vs man coverage.',p:[{x:-1,y:9,t:'in',d:5,f:0},{x:-3,y:29,t:'corner',d:14,f:0},{x:-1,y:29,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-3,y:9,t:'corner',d:14,f:0}]},
{name:'STACKS VERTS',ds:'Two deep from stacks: beats Cover 0.',p:[{x:-1,y:9,t:'hitch',d:5,f:0},{x:-3,y:29,t:'go',d:22,f:0},{x:-1,y:29,t:'hitch',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-3,y:9,t:'go',d:22,f:0}]},
{name:'SPLIT FLARE',ds:'Curls + flats: safe short throws vs Cover 3.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:37,t:'curl',d:10,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'in',d:8,f:0}]},
{name:'SPLIT SEAMS',ds:'Three deep: beats Cover 3.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-5,y:15.5,t:'hitch',d:4,f:0},{x:-1,y:28.5,t:'go',d:18,f:0}]},
{name:'SPLIT SLANTS',ds:'Two slants: a fast throw vs the blitz.',p:[{x:-1,y:4,t:'slant',d:8,f:0},{x:-1,y:37,t:'slant',d:8,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'curl',d:8,f:0}]},
{name:'SPLIT SCREEN',scr:1,ds:'Split-back screen: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-5,y:15.5,t:'flat',d:3,f:0},{x:-1,y:11.5,t:'block',d:0,f:0}]},
{name:'WING CROSS',ds:'Crossers under a deep post: vs man.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:31,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'in',d:12,f:0}]},
{name:'WING FLAT',ds:'Flats + out: the sideline vs man.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:31,t:'flat',d:4,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'out',d:10,f:0}]},
{name:'DBL WING MESH',ds:'Double mesh: crossers vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-2,y:11.5,t:'in',d:5,f:0},{x:-2,y:31,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'corner',d:14,f:0}]},
{name:'DBL WING DEEP',ds:'Three deep from wings: vs Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-2,y:11.5,t:'go',d:20,f:0},{x:-2,y:31,t:'go',d:20,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'curl',d:8,f:0}]},
{name:'WIDE SWING',scr:1,ds:'RB swings outside: vs the blitz.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-4,y:30,t:'flat',d:5,f:0},{x:-4,y:10,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'in',d:10,f:0}]},
{name:'WIDE CROSS',ds:'Twin posts + crossers: vs Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-4,y:30,t:'in',d:6,f:0},{x:-4,y:10,t:'in',d:6,f:0},{x:-1,y:28.5,t:'go',d:18,f:0}]},
/* v3.15 MAX PROTECT (library plays 60-62; owner Dec 10: "te should be able to be included in max protect"): the back and/or the tight end stay in to block (7 or 6 blockers with the 5 linemen), see protT in df.js. They beat the blitz and 3rd-and-long pressure (longer sack clock) and lose to drop-8 and two-high zones (only 3-4 receivers against 7-8 droppers) and to quick-down short yardage (slow routes). Base alignment, so the defense meets nothing new. */
{name:'MAX POST DIG',ds:'Max protect: post + dig, time to throw vs the blitz.',p:[{x:-1,y:5,t:'post',d:18,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'in',d:14,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'MAX SHOT',ds:'Max protect: deep shots vs the blitz.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'corner',d:18,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'MAX LEVELS',ds:'Max protect: mid throws vs pressure.',p:[{x:-1,y:5,t:'in',d:14,f:0},{x:-1,y:35,t:'out',d:12,f:0},{x:-1,y:28,t:'curl',d:12,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:10,f:0}]},
/* v3.20 RUN PLAYS AND PLAY ACTION (library plays 63-68; owner, Dec 10: "add some more run plays"). run:{k,c,h}: k = dive | toss | draw | jet, c = the ball carrier's index (3 = RB, 2 = WR3), h = [dx, dy] the hole, dx yards past the line, dy from the ball's y (FLIP mirrors dy); the carrier's route is 'run'. pa:1 = a play-action pass (the QB fakes for PA_T, the linebackers and near safeties step up for PA_FREEZE, see p2.js). Base alignment; the defense meets nothing new. */
{name:'DIVE',ds:'Inside run: short yardage.',run:{k:'dive',c:3,h:[1,-2.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'TOSS',ds:'Outside run: gets to the edge.',run:{k:'toss',c:3,h:[0,-11]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'DRAW',ds:'Delayed run: beats a hard pass rush.',run:{k:'draw',c:3,h:[1,0]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'curl',d:12,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'curl',d:10,f:0}]},
{name:'JET SWEEP',ds:'Fast sweep to the edge: vs prevent.',run:{k:'jet',c:2,h:[1,-9]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-3.5,y:24,t:'run',d:0,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'PA POST',ds:'Fake run, then deep: vs run defenses.',pa:1,p:[{x:-1,y:5,t:'post',d:18,f:0},{x:-1,y:35,t:'curl',d:14,f:0},{x:-1,y:28,t:'in',d:12,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'PA SEAMS',ds:'Fake run, seams deep: vs run defenses.',pa:1,p:[{x:-1,y:5,t:'out',d:12,f:0},{x:-1,y:35,t:'out',d:12,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'POWER',ds:'Guard pulls and leads: vs bear fronts.',run:{k:'power',c:3,h:[1,-4.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-6.5,y:20,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'QB SNEAK',ds:'QB push behind center: 1 yard to go.',run:{k:'sneak',c:-1,h:[1,0]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:20,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'READ OPTION',ds:'QB reads the end: he crashes, keep it; he stays, give it.',run:{k:'read',c:3,h:[1,3]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:18.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},   /* v3.81: READ OPTION (libv 10) */
/* v4.08 SINGLE WING (owner, Dec 12; bulletin #43; libv 11). Strong side LEFT, where the library's TE stands (FLIP mirrors it): the QB is the tailback, 5 yd deep and 1 yd to the weak side,
   and takes a direct snap; the fullback (RB, 4 yd deep) and the blocking back (WR 2, behind the tackle-TE gap) lead off tackle with the backside guard pulling (as POWER);
   the TE and the wingback (WR 3, outside the TE) block down; WR 1 is the split end on the weak side, running a go. The QB carries (c -1). */
{name:'SINGLE WING',ds:'Direct snap to the tailback, two backs lead off tackle.',run:{k:'wing',c:-1,h:[1,-7.5]},p:[{x:-1,y:35,t:'go',d:22,f:0},{x:-2,y:12.5,t:'block',d:0,f:0},{x:-2,y:9,t:'block',d:0,f:0},{x:-4,y:19.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
/* v4.18 (#66): libv 13. nai:1 = not in the computer's picks yet (NFLR, DEFENSE ONLY, the brain) until Bots tunes them; sit:'end' = HAIL MARY, shown in the last 0:10 of a half (Build) */
{name:'SLUGGO',ds:'Slant fake, then deep: beats man and corners who jump the slant.',nai:1,p:[{x:-1,y:5,t:'sluggo',d:22,f:0},{x:-1,y:35,t:'sluggo',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'STUTTER GO',ds:'Hitch fake, then deep: beats man and squatting corners.',nai:1,p:[{x:-1,y:5,t:'stgo',d:22,f:0},{x:-1,y:35,t:'stgo',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'OUT AND UP',ds:'Out fake, then deep: beats corners who jump the out.',nai:1,p:[{x:-1,y:5,t:'outup',d:22,f:0},{x:-1,y:35,t:'outup',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'INSIDE ZONE',ds:'Inside run: hit the other inside gap.',nai:1,run:{k:'dive',c:3,h:[1,1.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'STRETCH',ds:'Outside run: quick to the edge.',nai:1,run:{k:'toss',c:3,h:[0,-7]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'HAIL MARY',ds:'Everyone deep: the last play of a half.',nai:1,sit:'end',p:[{x:-1,y:5,t:'go',d:24,f:0},{x:-1,y:35,t:'go',d:24,f:0},{x:-1,y:28,t:'go',d:24,f:0},{x:-5,y:15.5,t:'go',d:22,f:0},{x:-1,y:11,t:'go',d:24,f:0}]},
{name:'SPRINT OUT',ds:'QB sprints out, flat-out-corner: beats the blitz.',qp:{k:'roll',s:1},p:[{x:-1,y:5,t:'in',d:12,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:8,f:1},{x:-1,y:11,t:'go',d:18,f:0}]},   /* v4.93 (#208): rollouts; qp = the QB's path (p2.js ROLL / BOOT) */
{name:'ROLL SMASH',ds:'Roll out, hitch under a corner: beats the blitz and drop 8.',qp:{k:'roll',s:1},p:[{x:-1,y:5,t:'go',d:20,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:8,f:1},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'BOOTLEG',ds:'Fake the run, QB boots the other way.',pa:1,qp:{k:'boot',s:1},p:[{x:-1,y:5,t:'in',d:15,f:0},{x:-1,y:35,t:'comeback',d:14,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:3,f:0}]},
/* #706 (owner, Dec 29: 'consider if we need just whole new plays for the red zone') THE RED ZONE SET, libv 17: drawn for the short field, offered inside the 10 only and first there (RZ_SET, pc.js); nai:1 = the computer does not call them.
   Measured on both engines: claude/pixel-pigskin-red-zone-set.md */
{name:'BACK LINE',ds:'TE along the back line, a man in front: vs zone.',nai:1,p:[{x:-1,y:4,t:'hitch',d:4,f:0},{x:-1,y:36,t:'corner',d:4,f:0},{x:-1,y:28,t:'in',d:4,f:0},{x:-5,y:24.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:11,f:0}]},
{name:'STACK SPLIT',ds:'Two pairs split in and out: beats man.',nai:1,p:[{x:-1,y:6,t:'slant',d:9,f:0},{x:-1,y:34,t:'slant',d:9,f:0},{x:-3,y:34,t:'corner',d:4,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-3,y:6,t:'corner',d:4,f:0}]},
{name:'BACK SHOULDER',ds:'Go deep, stop, turn to the sideline: beats man.',nai:1,p:[{x:-1,y:4,t:'comeback',d:12,f:0},{x:-1,y:36,t:'comeback',d:12,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:10,f:0}]},
{name:'TE POP',ds:'Fake run, TE pops up behind them: vs run defenses.',nai:1,pa:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:29,t:'flat',d:8,f:0},{x:-7,y:20.5,t:'block',d:0,f:0},{x:-1,y:11.5,t:'post',d:3,f:0}]},
{name:'SWITCH',ds:'Outside man in, inside man out: beats man.',nai:1,p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:32.5,t:'corner',d:4,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:9,f:0}]},
{name:'RUB SLANT',ds:'Slant behind a teammate: beats man.',nai:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:33,t:'flat',d:8,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'post',d:3,f:0}]},
{name:'BACK ANGLE',ds:'RB out, then up the middle: beats a slow linebacker.',nai:1,p:[{x:-1,y:5,t:'corner',d:4,f:0},{x:-1,y:35,t:'corner',d:4,f:0},{x:-1,y:28,t:'out',d:7,f:0},{x:-5,y:15.5,t:'slant',d:14,f:0},{x:-1,y:11,t:'out',d:7,f:0}]},
{name:'DOUBLE CROSS',ds:'Two men cross at two depths: beats man.',nai:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'corner',d:4,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:8,f:0}]}];
const OLDJET={name:'JET SWEEP',run:{k:'jet',c:2,h:[1,-14]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'run',d:0,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},   /* v3.24: the JET SWEEP v3.20 to v3.23 shipped */
 OLDJET2={name:'JET SWEEP',run:{k:'jet',c:2,h:[5,-6]},p:OLDJET.p};   /* #751: the one v3.24 to v6.44 shipped */
/* v4.09: the three plays as shipped before their OPTION routes (for libv 12) */
/* v5.04 (#200): ONE SOURCE for an offensive play's words: its own line (pcDs = the library ds, or the note on a play of your own). playLine = the card line
   ("Corner + post deep: beats Cover 3." -> "Beats Cover 3."), playBeats = what it beats ("Cover 3"). The play cards, BOOK, the play and concept windows and PLAY CALL's
   Beats line all read these two; the concept table (ofx.js) carries no beats text of its own any more. */
function playLine(p){let s=String(pcDs(p)||'').trim();const i=s.indexOf(':');if(i>0&&i<s.length-3)s=s.slice(i+1).trim();return s?s[0].toUpperCase()+s.slice(1):''}
function playBeats(p){const d=String(pcDs(p)||''),m=d.match(/\b(?:beats|vs\.?|against)\b\s*([^.]*)/i);if(m)return m[1].trim();
 const c=d.match(PLAY_TGT);return c?c[0].trim():''}   /* v5.05 (#221): a line that names its target another way ('the middle of Cover 3', 'holes in a zone') gives that name */
const PLAY_TGT=/\b(?:cover \d(?:\s+(?:and|or)\s+cover \d)?|man coverage|zones?|man|the blitz|blitz(?:es)?|drop 8|two-deep|one-high)\b/i;
const OLDOPT={'TRIPS STICK':{name:'TRIPS STICK',ds:'Quick stick throws: beats the blitz.',p:[{x:-1,y:3,t:'go',d:22,f:0},{x:-1,y:37,t:'slant',d:9,f:0},{x:-2,y:7,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'hitch',d:5,f:0}]},
 'EMPTY SPACING':{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'hitch',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]},
 'STICK NOD':{name:'STICK NOD',ds:'Two go routes, quick sticks: vs blitz.',p:[{x:-1,y:3.5,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32.5,t:'hitch',d:5,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'hitch',d:5,f:0}]}};
const DM_LIB=['SLUGGO','STUTTER GO','OUT AND UP','INSIDE ZONE','STRETCH','HAIL MARY'];
/* v6.59 (#833, #839, the owner) NOT ON PIXEL FOR NOW: play -> the one that stands in for it there ('' = none). A play comes back by deleting its line here; one more goes by adding one. GRIDIRON keeps them all.
   The plays stay in the library, in every playbook and save, and an online snap of an older version still runs; on PIXEL nobody is offered one, suggested one or calls one. A play he changed himself is his and stays.
   Asked through pxOut(play or name) only: sitOk (pc.js) and penCallOk (penew.js) say no for it in a game, ofxHas (ofx.js) for the lists. A star, a call or a card that names one shows its twin (pxTwin, pxIdx), the save is not changed.
   The defenses' list is PX_DEF in df.js. */
const PX_OUT=new Map(Object.entries({
 'SINGLE WING':'','READ OPTION':'','POWER':'DIVE','INSIDE ZONE':'DIVE','TOSS':'STRETCH','JET SWEEP':'STRETCH',
 'BUBBLE SCREEN':'WIDE SWING','BUNCH SCREEN':'WIDE SWING','2TE RB SCREEN':'WIDE SWING','SPLIT SCREEN':'WIDE SWING',
 'STUTTER GO':'SLUGGO','TIGHT L OVER':'TIGHT CROSSERS','DEEP CROSS':'DOUBLE POST','DAGGER':'FOUR VERTS','TRIPS SNAG':'TRIPS STICK','BUNCH CORNER':'TRIPS FLOOD','STACK SHOT':'STICK NOD',
 'BUNCH L SHOT':'TIGHT VERTS','TRIPS Y-CROSS':'TRIPS WHEEL','MESH':'2TE MESH','CURL COMEBACK':'COMEBACKS','SAIL':'FLOOD','HEAVY SHOT':'MAX SHOT','STACKS MESH':'DBL WING MESH','TIGHT RUBS':'TIGHT L QUICKS',
 'STACK SWITCH':'','TWINS SWITCH':'','WHEEL':'','BUNCH MESH':''}));
/* a kind of run all of whose library plays are out (the read, the wing, the pulling guard, the jet man) is out with every copy a player made of it */
const PX_OUTK=new Set(NFLC.filter(p=>p.run&&NFLC.every(q=>!q.run||q.run.k!==p.run.k||PX_OUT.has(q.name))).map(p=>p.run.k));
const pxAll=()=>{PX_OUT.clear();PX_OUTK.clear()};   /* for the tests of the plays themselves */
/* does he play GRIDIRON: in a game what that game runs on (RANKED, online and DEFENSE ONLY are PIXEL), else the ENGINE he has set */
const pxNew=()=>{try{return G&&G.mode!=='over'?penOn():typeof n3Pick==='function'&&n3Pick()==='new'}catch(e){return false}};
const pxOut=p=>!!p&&(typeof p==='string'?PX_OUT.has(p):PX_OUT.has(p.name)&&!pbMine(p)||!!p.run&&PX_OUTK.has(p.run.k))&&!pxNew();
/* a name out of his book -> itself, its twin, or '' ; a book index -> the same, or -1 */
const pxIdx=i=>{const L=S&&S.plays,p=L&&L[i];if(!p)return-1;if(!pxOut(p))return i;const t=PX_OUT.get(p.name),j=t?L.findIndex(q=>q&&q.name===t):-1;return j>=0&&!pxOut(L[j])?j:-1};
const pxTwin=n=>{const i=S&&S.plays?S.plays.findIndex(p=>p&&p.name===n):-1;if(i<0)return n;const j=pxIdx(i);return j<0?'':S.plays[j].name};
const NFLR=NFLC.filter(q=>!q.run&&(!q.pa||q.qp)&&!q.nai);   /* v4.93 (#208): the 3 rollout plays (BOOTLEG too) are in the computer's book, one draw each */   /* v4.18: not the plays marked nai (new, not tuned for the computer yet) */   /* v3.20: the 62 pass plays, in library order: what RANDOM draws from and what DEFENSE ONLY's opponent calls (a seeded game with no run or play-action call plays as before) */
/* v3.14 THE TIDY (owner, Dec 10, 2026: "shouldn't that just be the 59"). OLDLIB = the 20 library plays that left the library in v3.05, word for word as v3.04 shipped them; OLDSEED = the old starter plays (v3.04 seedPlays) FOUR GOS, DEEP SHOTS and the starter versions of QUICK SLANTS and CURL FLAT. A play is "never edited" when its NAME is one of those and all five of its receivers match a shipped version of that name exactly (x, y, route type, depth and flip). pbTidy(list) takes those out of the book, in place, and puts the book in order: the 59 in library order (the player's own version if he edited one; a missing library play is added by name), then every other play (his own designs, edited old plays, anything odd) in the order it had. It is idempotent: a second run changes nothing. Never touches a route. Returns how many it removed. Runs from fixPlays (libv 5), and after a book arrives from the account, a RESTORE MINE, and a merge from an imported league. */
/* v4.62: libv 14 (Bots #161) = SMASH, SPREAD SPOT, TRIPS SNAG (card words) and EMPTY SPACING (outside hitch-and-go): a book's play that is still exactly the v4.61 library play (OLD14) becomes the new one; an edited one stays */
const OLD14=[{name:'SMASH',ds:'Corner + hitch: beats Cover 2.',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'corner',d:12,f:0}]},{name:'TRIPS SNAG',ds:'Quick snag triangle: beats the blitz.',p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:33,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'flat',d:6,f:0}]},{name:'SPREAD SPOT',ds:'Corners + hitches: beats Cover 2.',p:[{x:-1,y:3.5,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:32.5,t:'corner',d:10,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'corner',d:10,f:0}]},{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'opt',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]}];   /* the v4.61 library copies, for libv 14 */
const OLDLIB=[
{name:'HAIL MARY',p:[{x:-1,y:5,t:'go',d:30,f:0},{x:-1,y:35,t:'go',d:30,f:0},{x:-1,y:28,t:'go',d:28,f:0},{x:-5,y:15.5,t:'go',d:22,f:0},{x:-1,y:11,t:'go',d:26,f:0}]},
{name:'STICK',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'flat',d:8,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'CURL FLAT',p:[{x:-1,y:5,t:'curl',d:12,f:0},{x:-1,y:35,t:'curl',d:12,f:0},{x:-1,y:28,t:'flat',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'flat',d:10,f:0}]},
{name:'YANKEE',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'in',d:16,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:6,f:0}]},
{name:'QUICK SLANTS',p:[{x:-1,y:5,t:'slant',d:9,f:0},{x:-1,y:35,t:'slant',d:9,f:0},{x:-1,y:28,t:'slant',d:7,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'HITCHES',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'DRIVE',p:[{x:-1,y:5,t:'in',d:6,f:0},{x:-1,y:35,t:'in',d:12,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'SLANT AND GO',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'slant',d:8,f:0},{x:-1,y:28,t:'slant',d:8,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'TRIPS BUNCH',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'slant',d:8,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'SCISSORS',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'in',d:8,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'DRAGON',p:[{x:-1,y:5,t:'in',d:12,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:6,f:1},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'DOUBLE MOVE',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'comeback',d:14,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'SHALLOW',p:[{x:-1,y:5,t:'in',d:5,f:0},{x:-1,y:35,t:'in',d:5,f:0},{x:-1,y:28,t:'in',d:8,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'in',d:5,f:0}]},
{name:'OUT AND UP',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'go',d:24,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'BOOT',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'flat',d:6,f:1},{x:-1,y:28,t:'in',d:10,f:0},{x:-5,y:15.5,t:'curl',d:6,f:0},{x:-1,y:11,t:'out',d:8,f:0}]},
{name:'TE SCREEN',p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'block',d:0,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'flat',d:3,f:0}]},
{name:'FADE STOP',p:[{x:-1,y:5,t:'go',d:16,f:0},{x:-1,y:35,t:'hitch',d:10,f:0},{x:-1,y:28,t:'go',d:16,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'hitch',d:8,f:0}]},
{name:'POST WHEEL',p:[{x:-1,y:5,t:'post',d:12,f:0},{x:-1,y:35,t:'curl',d:10,f:0},{x:-1,y:28,t:'go',d:16,f:0},{x:-5,y:15.5,t:'go',d:18,f:0},{x:-1,y:11,t:'out',d:8,f:0}]},
{name:'ALL CURLS',p:[{x:-1,y:5,t:'curl',d:12,f:0},{x:-1,y:35,t:'curl',d:12,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'curl',d:6,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'ALL OUTS',p:[{x:-1,y:5,t:'out',d:10,f:0},{x:-1,y:35,t:'out',d:10,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:11,t:'out',d:8,f:0}]}];
const OLDSEED=[mkPlay('QUICK SLANTS',['slant','slant','slant','flat','hitch']),mkPlay('FOUR GOS',['go','go','go','flat','go']),mkPlay('CURL FLAT',['curl','curl','out','flat','flat']),mkPlay('DEEP SHOTS',['post','corner','go','hitch','curl'])];
const PB_OLD='pixelPigskin.playbook.old';let PB_OLDW=false;   /* the book as it was before the first tidy: one key, kept for one more session, then dropped (pbRead) */
const pbSameP=(a,b)=>{if(!a||!b||!Array.isArray(a.p)||!Array.isArray(b.p)||a.p.length!==5||b.p.length!==5)return false;
 for(let i=0;i<5;i++){const x=a.p[i],y=b.p[i];if(!x||!y||x.t!==y.t||Math.abs(x.x-y.x)>1e-6||Math.abs(x.y-y.y)>1e-6||Math.abs((x.d||0)-(y.d||0))>1e-6||!!x.f!==!!y.f)return false}return true};
const pbIsOldShipped=p=>{if(!p||typeof p.name!=='string')return false;if(NFLC.some(q=>q.name===p.name))return false;return OLDLIB.some(q=>q.name===p.name&&pbSameP(p,q))||OLDSEED.some(q=>q.name===p.name&&pbSameP(p,q))};
function pbTidy(list,only){if(!Array.isArray(list))return 0;
 for(const p of list)if(p&&Array.isArray(p.p))while(p.p.length<5&&p.p.length>0)p.p.push(mkSpec('curl',BASE[4][0],BASE[4][1]));
 const old=list.slice(),drop=old.filter(pbIsOldShipped),keepMap=new Map();
 for(const q of NFLC){const h=old.find(p=>p&&p.name===q.name&&!drop.includes(p));keepMap.set(q.name,h||null)}
 const have=new Set(NFLC.map(q=>keepMap.get(q.name)).filter(Boolean)),rest=old.filter(p=>!drop.includes(p)&&!have.has(p));
 if(only){if(!drop.length||have.size<59)return 0;   /* a book that arrives (account, RESTORE MINE, import): only the old plays go, nothing is added or moved, and only when the 59 are all there (a book the player cut down on purpose is left alone) */
  const keep=old.filter(p=>!drop.includes(p));return pbTidyDo(list,old,keep,drop.length)}
 let room=Math.max(0,MAXP-have.size-rest.length);   /* a missing library play is added only while there is room (as v3.05) */
 const lib=[];for(const q of NFLC){const h=keepMap.get(q.name);if(h)lib.push(h);else if(room>0){room--;lib.push(JSON.parse(JSON.stringify(q)))}}
 const next=[...lib,...rest];
 return pbTidyDo(list,old,next,drop.length)}
/* v3.22 RESTORE (BOOK): pbLibRestore(list) puts every library play back to its shipped version (a play with the same name is replaced in place; a missing one is added, in library order, while there is room) and keeps every other play. pbRestore(list,name) restores just that one library play. Returns how many plays were replaced or added. Never touches the order of the player's own plays or S.call. */
const pbLibSame=(p,q)=>pbSameP(p,q)&&JSON.stringify(p.run||null)===JSON.stringify(q.run||null)&&!!p.pa===!!q.pa;
function pbLibRestore(list,name){if(!Array.isArray(list))return 0;let n=0;
 for(const q of NFLC){if(name&&q.name!==name)continue;const i=list.findIndex(p=>p&&p.name===q.name);
  if(i>=0&&!pbLibSame(list[i],q)){list[i]=JSON.parse(JSON.stringify(q));n++}}
 if(!name){const miss=NFLC.filter(q=>!list.some(p=>p&&p.name===q.name)).length,len=list.length;pbTidy(list);n+=Math.max(0,Math.min(miss,MAXP-len))}
 return n}
function pbTidyDo(list,old,next,n){
 if(next.length===old.length&&next.every((p,i)=>p===old[i]))return 0;
 if(n>0&&!lsGet(PB_OLD)){if(!lsSet(PB_OLD,JSON.stringify({v:1,t:Date.now(),libv:(typeof PBK!=='undefined'?PBK.libv:0)|0,plays:old})))return 0;PB_OLDW=true}   /* no backup, no cleanup: tried again next load */
 if(typeof PBK!=='undefined'&&!Array.isArray(PBK.on))PBK.on=old.map(p=>p&&p.name);   /* the order the saved calls were made in (see pbCallFix) */
 list.splice(0,list.length,...next);
 if(n>0&&typeof PBK!=='undefined')PBK.tidyN=(PBK.tidyN|0)+n;
 try{if(S&&S.plays===list)pbCallFix()}catch(e){quiet('pd:pbTidyDo',e)}
 return n}
/* a save's S.call is an index into the book; the tidy changes the order. S.callN is the NAME of the called play, written whenever a call is made; a call made before (no callN) is read through the order the book had at the first tidy (PBK.on). A call whose play is gone becomes RANDOM (-1). */
function pbCallFix(){if(!S||!Array.isArray(S.plays)||!(S.call>=0))return;
 let nm=S.callN;
 if(nm===undefined){if(!Array.isArray(PBK.on))return;nm=PBK.on[S.call]}
 else if(S.plays[S.call]&&S.plays[S.call].name===nm)return;
 const i=nm?S.plays.findIndex(p=>p&&p.name===nm):-1;
 if(i<0){S.call=-1;delete S.callN}else{S.call=i;S.callN=nm}}

function openDesigner(){
 if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());
 pbUse();   /* v2.53: the one playbook (pbk.js) */
 fixPlays();DS.i=clamp(DS.i,0,S.plays.length-1);DS.sel=0;DS.prev=null;DS.ts=0;DSG._d.pg=-1;DSG._d.box=false;
 DS.on=true;show('pd');dsPanel()}
function closeDesigner(){const bk=DS.bk;DS.bk=false;DS.on=false;DS.prev=null;if(bk&&S)openBook();else renderHub()} /* v2.03: opened from BOOK (DS.bk) -> BACK returns to BOOK; v2.05: the hub PLAYBOOK row opens BOOK, so the hub is only the fallback */

function legal(i,x,y){
 {const pl=curPlay();if(pl&&pl.run&&pl.run.k==='wing')return Math.hypot(x+6,y-21)>=1.2&&Math.hypot(x+6,y-19)>=1.2}   /* v4.08: SINGLE WING's spots (the blocking back and wingback tight to the line, the fullback by the deep tailback) are its own: a per-play exception, as v3.77 did for SNEAK and POWER */
 if(x>-2.5&&Math.abs(y-20)<7.5)return false;            /* the O-line box */
 {const pl=curPlay(),rn=pl&&pl.run,qx=rn&&rn.k==='sneak'?-1.2:-5;if(Math.hypot(x-qx,y-20)<(rn&&i===rn.c?1.4:1.8))return false}   /* the QB (v3.77: under center on a QB SNEAK; a run play's carrier may line up 1.5 yards behind him, the pistol of POWER) */
 return curPlay().p.every((s,j)=>j===i||Math.hypot(s.x-x,s.y-y)>=1.5)}

/* ----- the page is dsg.js (DSG.page) ----- */
const dsPanel=()=>DSG.page();
function dsEdit(){save();DS.prev=null;dsPanel()}
function setRoute(t){if(curPlay().run)return;const s=curPlay().p[DS.sel];if(s.t!==t){s.t=t;s.d=RTD[t].d}dsEdit()}
function dsDepth(n){const s=curPlay().p[DS.sel];if(s.t==='block'||curPlay().run)return;s.d=clamp(s.d+n,3,24);dsEdit()}
function dsFlip(){const s=curPlay().p[DS.sel];if(s.t==='block'||curPlay().run)return;s.f=s.f?0:1;dsEdit()}
function dsAct(b){
 try{const a=b.dataset.a;if(a==='new'||a==='copy')usgEdit(o=>usgInc(o.pb,'nw'));else if(b.dataset.t||a==='dm'||a==='dp'||a==='flip')usgEdit(o=>usgInc(o.pb,'ed'))}catch(e){quiet('pd:dsAct',e)}   /* v3.50 usage */
 const d=b.dataset,pl=S.plays;
 if(d.s!=null){DS.sel=+d.s;dsPanel()}
 else if(d.t)setRoute(d.t);
 else if(d.a==='back')closeDesigner();
 else if(d.a==='dm')dsDepth(-1);
 else if(d.a==='dp')dsDepth(1);
 else if(d.a==='flip')dsFlip();
 else if(d.a==='new'&&pl.length<MAXP){pl.push(mkPlay('PLAY '+(pl.length+1),['go','go','go','flat','curl']));DS.i=pl.length-1;DS.sel=0;dsEdit()}
 else if(d.a==='copy'&&pl.length<MAXP){const src=curPlay(),c=JSON.parse(JSON.stringify(src)),nm=new Set(pl.map(p=>p&&p.name));let k=2,t;do{t=(src.name.slice(0,12)+' '+k).slice(0,14);k++}while(nm.has(t)&&k<100);c.name=t;delete c.ud;pl.push(c);DS.i=pl.length-1;DS.sel=0;dsEdit()}   /* v4.35: a free name (COPY & EDIT's rule), and the designer stays on the copy */
 else if(d.a==='use'){S.call=DS.i;S.callN=(S.plays[DS.i]||{}).name;PC.nxt=S.callN||null;save();dsPanel()}   /* v3.18: the next snap starts with this play (a one-time pick) */
 else if(d.a==='prev'){DS.prev=DS.prev?null:{t:-.4};dsPanel()}}
function dsDel(){const pl=S.plays;if(pl.length<2)return;if(S.call===DS.i){S.call=-1;delete S.callN}else if(S.call>DS.i)S.call--;const gone=pl[DS.i].name;pl.splice(DS.i,1);favDrop(gone);DS.i=Math.min(DS.i,pl.length-1);DS.sel=0;dsEdit()}
$('pd').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&DS.on&&!b.disabled&&(b.dataset.a||b.dataset.t))dsAct(b)});
$('pd').addEventListener('input',e=>{if(DS.on&&e.target.id==='pdDs'){const v=e.target.value.replace(/[<>]/g,'').slice(0,40);if(v!==e.target.value)e.target.value=v;const p=curPlay();if(v.trim())p.ud=v;else delete p.ud;save();return}   /* v3.72: the optional note of a play of my own (40 characters) */
 if(!DS.on||e.target.id!=='pdName')return;
 const v=e.target.value.toUpperCase().replace(/[^A-Z0-9 \-]/g,'');if(v!==e.target.value)e.target.value=v;
 {const o=curPlay().name;curPlay().name=v||'UNNAMED';favRename(o,curPlay().name)}save()});
function dsKey(e){
 const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='SELECT')return;
 const k=e.key.toLowerCase();
 if(k==='escape')closeDesigner();
 else if(/^[1-9]$/.test(k))setRoute(RT[+k-1].t);
 else if(k==='0')setRoute('hitch');
 else if(k==='b')setRoute('block');
 else if(k==='o')setRoute('opt');else if(k==='l')setRoute('sluggo');else if(k==='u')setRoute('stgo');else if(k==='k')setRoute('outup');   /* v4.18 */
 else if(k==='tab'||k==='n'){DS.sel=(DS.sel+1)%5;dsPanel();e.preventDefault()}
 else if(k==='+'||k==='=')dsDepth(1);
 else if(k==='-')dsDepth(-1);
 else if(k==='f')dsFlip();
 else if(k===' '){DS.prev=DS.prev?null:{t:-.4};dsPanel();e.preventDefault()}}

/* ----- drawing ----- */
function dsPos(s,dist){
 const r=routePath(s,s.x,s.y,rtRn(curPlay())),P=[{x:s.x,y:s.y},...r.pts];let left=dist,vx=1,vy=0;
 for(let k=1;k<P.length;k++){const a=P[k-1],b=P[k],L=Math.hypot(b.x-a.x,b.y-a.y);if(L<1e-6)continue;
  vx=(b.x-a.x)/L;vy=(b.y-a.y)/L;if(left<=L)return{x:a.x+vx*left,y:a.y+vy*left,m:1,vx};left-=L}
 const e=P[P.length-1];
 if(r.cont&&P.length>1){const x=e.x+vx*left,y=clamp(e.y+vy*left,1.5,38.5);return{x:Math.min(x,25.5),y,m:x<25.5?1:0,vx}}
 return{x:e.x,y:e.y,m:0,vx:1}}

/* ===== pc.js ===== */

/* ---------- play calling ----------
   Before each snap you can open the call sheet (the CHANGE button on the call card, the PLAYS button or C) and pick a play from the
   playbook, or RANDOM. S.call is the playbook index of the called play (-1 or missing = random).
   v3.18 CALL A PLAY v2: each snap starts with the call set to SUGGESTION 1 (S.dcall SUGGESTED, the default), or KEEP LAST (the old behavior: the last pick stays).
   G.cs = where this snap's call comes from: 'SUG' | 'PICK' | 'RND' (per snap, in G, never saved); G.ci = the picked index; G.flip = the play is mirrored for this snap; G.sg = the top 3 suggestions, scored once per pre-snap.
   S.call always holds the index of the play that will be used (the default is written at the pre-snap, a tap writes it at once), so every old reader of S.call sees the right play. setRoutes() lines the receivers up and gives them their routes. */
const PC={on:false,g:null,rec:[],cnt:{},nxt:null},DEFA=[[-1,5],[-1,35],[-1.2,28],[-5,15.5],[-1,11]];
const cdMode=()=>S&&S.dcall==='KEEP'?'KEEP':'SUGGESTED';   /* v6.27 (#671): RANDOM is gone, no screen sets it */
/* the new call logic is on for: my offense (not DEFENSE ONLY), the setting SUGGESTED, and a book of 3 plays or more; otherwise everything is as before v3.18 (S.call sticks) */
const cdOn=()=>!!G&&!G.dfo&&G.cs!==undefined&&cdMode()!=='KEEP'&&!!S&&Array.isArray(S.plays)&&S.plays.length>=3;
function sugCached(){if(!G)return[];if(!G.sg)G.sg=sugTop3Sheet();return G.sg}
/* v5.02 (#216, Build): the suggestion comes from the plays on the player's own CALL A PLAY sheet (sy.js sugSheet); the engine alone has no sheet and uses the whole book. i stays the S.plays index. */
function sugTop3Sheet(){const L=typeof sugSheet==='function'?sugSheet():null;if(!L||L.length<3)return sugTop3();return sugTop3(L.map(i=>S.plays[i])).map(c=>Object.assign(c,{i:L[c.i]}))}
const sugIdx=()=>{if(window.__NOSUG)return-1;const t=sugCached();return t.length?t[0].i:-1};
/* FLIP: the play mirrored left to right (y -> 40 - y for every receiver); d and f stay, so routePath breaks to the mirrored side (the break side comes from y < 20) */
const flipPlay=pl=>pl?Object.assign({},pl,{p:pl.p.map(s=>Object.assign({},s,{y:40-s.y}))},pl.run?{run:Object.assign({},pl.run,{h:[pl.run.h[0],-pl.run.h[1]]})}:null,pl.qp?{qp:Object.assign({},pl.qp,{s:-pl.qp.s})}:null):pl;   /* v4.93 (#208): a ROLL / BOOT side mirrors too */   /* v3.20: a run play's hole mirrors too (dy) */
/* #833: a play that is not on PIXEL can't be the call there, wherever it was set: pxIdx (pd.js) gives its twin, or -1 */
function cdSync(){const i=G.cs==='SUG'?sugIdx():G.cs==='PICK'?G.ci:-1;
 if(i>=0&&S.plays[i]){S.call=i;S.callN=S.plays[i].name}else{S.call=-1;delete S.callN}G.s0=S.call}
/* called at every pre-snap (p2.js setPresnap), before formation() */
function callInit(){
 if(!G||G.dfo||!S)return;pbUse();fixPlays();
 G.flip=false;G.ckFlip=false;G.sg=null;const m=cdMode();   /* #850: ckFlip too, or ckReset right after this turned the new down's play round: a CHECK > FLIP lasted into the next down */
 if(m==='KEEP'||S.plays.length<3){const c=pxIdx(S.call);G.cs=c>=0?'PICK':'RND';G.ci=c;G.s0=S.call;PC.nxt=null;return}
 G.cs='SUG';G.ci=-1;
 if(PC.nxt){const j=pxIdx(S.plays.findIndex(p=>p.name===PC.nxt));PC.nxt=null;if(j>=0){G.cs='PICK';G.ci=j}}   /* CALL THIS PLAY in the designer: the next snap starts with it */
 cdSync()}
function callPlay(){
 if(DVF)return DVF;   /* v3.62 */
 if(G&&G.dfo)return G.dfo.cp||null; /* v2.58: DEFENSE ONLY: the brain's call (null = a random concept) */
 pbUse();   /* v2.53: the one playbook (pbk.js) */
 if(cdOn()&&S.call!==G.s0){   /* an outside write to S.call (an old reader and writer, a test, a bot) is this snap's pick; its name goes into S.callN before fixPlays can read the old one */
  G.s0=S.call;G.ci=pxIdx(S.call);G.cs=G.ci>=0?'PICK':'RND';if(G.cs==='PICK')S.callN=S.plays[S.call].name;else delete S.callN}
 fixPlays();
 if(cdOn()){const i=pxIdx(G.cs==='SUG'?sugIdx():G.ci);return i>=0?S.plays[i]:null}
 const i=pxIdx(S.call);return i>=0?S.plays[i]:null}
/* where the call comes from right now: 'SUG' | 'PICK' | 'RND' (a suggestion with nothing to suggest, or a random call, is 'RND') */
const cdIdx=()=>{if(!S||!Array.isArray(S.plays))return-1;return pxIdx(!cdOn()?S.call:G.cs==='SUG'?sugIdx():G.ci)};   /* the index of the play in use, without the outside-write check of callPlay (the draw loop reads it every frame) */
function cdSrc(){if(!G||G.dfo||G.cs===undefined)return null;return cdIdx()<0?'RND':cdOn()&&G.cs==='SUG'?'SUG':'PICK'}
/* the call is made: i = playbook index, -1 = RANDOM */
function cdSet(i){i=pxIdx(i);const ok=i>=0;S.call=ok?i:-1;if(ok)S.callN=S.plays[i].name;else delete S.callN;
 if(G&&G.cs!==undefined){G.s0=S.call;G.cs=ok?'PICK':'RND';G.ci=S.call}
 if(!cdOn()&&ok){sugSit();sugNote(S.plays[i])}   /* the old way: the recent list takes a pick at the tap; with v3.18 it takes the play that was snapped (callSnap) */
 save()}
/* the snap (p2.js snap(), before memAdd): the play used counts as a called play for the recent list, so the same spot rotates to another play and the defense's last 8 calls (G.mem) see the real call */
function callSnap(type){if(!G||G.dfo||!cdOn())return;const p=callPlay();if(p&&(type==='pass'||p.run)){sugSit();sugNote(p)}}
const callName=()=>{const p=callPlay();return p?p.name:'RANDOM'+(G&&G.cpt?': '+G.cpt.name:'')};
function setRoutes(keep){
 const cp=G&&G.ckRun?(NFLC.find(q=>q.name==='DIVE')||callPlay()):callPlay();let pl=cp||(keep&&G.cpt?G.cpt:(G.cpt=pick(rzNow()?NFLC.filter(q=>isRz(q)||NFLR.includes(q)&&sitOk(q)):NFLR.filter(q=>q.name!=='HAIL MARY'&&!pxOut(q)))));if(cp)G.cpt=null;   /* v4.09: a CHECK to RUN plays DIVE this down */
 const l=G.los;if(G.flip&&pl)pl=flipPlay(pl);pl=PIQ.fitPlay(pl);   /* v3.18: FLIP mirrors y before anything else (hashDy, playToRoute, r.yb) reads it */
 const bd=BD(),dy=pl&&bd?hashDy(pl,bd):null;   /* v3.06: hash start: the set moves with the ball (pd.js hashDy); bd 0 is exactly the old path */
 G.recs.forEach((r,i)=>{
  r.hot=0;r.sitHot=0;r.sit=null;r.dn=null;r.optBr=null;r.optT=0;r.chkd=0;r.chkBr=null;r.cky0=null;r.sfd=0;r.sfBr=null;   /* v4.09 (ors.js) */
  if(pl){const q=dy?playToRouteDy(pl,i,l,dy[i],bd):playToRoute(pl,i,l);r.x=r.x0=clamp(q.x,-9.5,108);r.y=r.y0=q.y;r.yb=pl.p[i].y;r.path=q.path;r.cont=q.cont;r.pi=0;r.route=q.route;r.rd=pl.p[i].d}
  else{r.x=r.x0=Math.max(-9.5,l+DEFA[i][0]);r.y=r.y0=DEFA[i][1];delete r.yb;mkRoute(r,i)}});
 /* v3.20: a RUN play: G.rn = {name, k, c, hole} (the hole in game yards: los + dx, the ball's y + dy, already mirrored by FLIP); the carrier's route points ARE the hole and RUN_UP yards upfield, so the arrow on the field is where he goes */
 G.rn=null;G.plUsed=pl;G.qp=pl&&pl.qp&&!pl.run?{k:pl.qp.k,s:pl.qp.s}:null;   /* v4.93 (#208): the QB path of a ROLL / BOOT play (p2.js qpSnap) */   /* v4.09: the play as run (flipped): HOT comes from its read order */
 if(pl&&pl.run){const h=pl.run.h,hole={x:l+h[0],y:clamp((G.qb&&pl.run.k!=='wing'?G.qb.y:20+bd)+h[1],2,38)};   /* v4.08: SINGLE WING's hole is measured from the ball (its QB stands 1 yd off it) */G.rn={name:pl.name,k:pl.run.k,c:pl.run.c,hole,hy0:hole.y,g:null};
  if(pl.run.c>=0){const r=G.recs[pl.run.c];r.path=[{x:hole.x,y:hole.y},{x:hole.x+RUN_UP,y:hole.y}];r.cont=true;r.pi=0;r.route='run'}}   /* v3.77: c = -1 = the QB carries (QB SNEAK): no receiver route */
 if(G.qb){G.qb.x=G.qb.x0=l+(G.rn&&G.rn.k==='sneak'?-1.2:G.rn&&G.rn.k==='wing'?-6:FM.qb[0]);if(G.rn&&G.rn.k==='wing'){const by=20+bd;G.qb.y=G.qb.y0=clamp(by+(G.rn.hole.y<by?1:-1),2,38);G.qbW=1}else if(G.qbW){G.qb.y=G.qb.y0=20+bd;G.qbW=0}}}   /* v4.08: SINGLE WING's tailback: 5 yd behind the line's backs, 1 yd to the weak side */   /* v3.77: on QB SNEAK the QB lines up under center (line - 1.2) before the snap; every other play, the shotgun spot */

/* #706: near the goal the call sheet's cards show the routes as they will be run from this spot */
const rtCard=()=>{const e=G&&G.mode==='presnap'&&G.poss!=='op'&&PC.on?rtEnd():undefined;return e==null?e:e-G.los};
function thumb(c,play,flip){
 if(flip&&play)play=flipPlay(play);
 const x=c.getContext('2d'),w=c.width,h=c.height,X=v=>(v+9.5)*3,Y=v=>v*h/40;
 x.fillStyle=FPAL.turf;x.fillRect(0,0,w,h);x.fillStyle=FPAL.turf2;for(let k=1;k<7;k+=2)x.fillRect(X(-9.5+k*5)+.5,0,15,h);
 if(!play){x.fillStyle='#ffd400';x.font='28px "Press Start 2P",monospace';x.textAlign='center';x.fillText('?',w/2,h/2+10);return}
 x.fillStyle=FPAL.losDiag;x.fillRect(X(0)-1,0,2,h);
 x.fillStyle=myC().d;for(const y of FM.ol)x.fillRect(X(-1)-2,Y(y)-2,5,5);   /* v4.29: the tighter line */
 const wg=play.run&&play.run.k==='wing',qx=play.run&&play.run.k==='sneak'?-1.6:wg?-6:-5,qy=wg?(play.run.h[1]<0?21:19):20;x.fillStyle='#f4f4f8';x.fillRect(X(qx)-2,Y(qy)-2,5,5);   /* v4.08: SINGLE WING's deep tailback */
 if(wg){const hy=clamp(20+play.run.h[1],2,38);x.strokeStyle=x.fillStyle=FPAL.run;x.lineWidth=1.6;x.beginPath();x.moveTo(X(qx),Y(qy));x.lineTo(X(0),Y(hy));x.lineTo(X(2.5),Y(hy));x.stroke();x.beginPath();x.moveTo(X(2.5)+4,Y(hy));x.lineTo(X(2.5)-2,Y(hy)-3.5);x.lineTo(X(2.5)-2,Y(hy)+3.5);x.fill();
  x.strokeStyle='#f4f4f8';x.lineWidth=1;x.setLineDash([2,2]);for(const i of[3,1]){const s=play.p[i];x.beginPath();x.moveTo(X(s.x),Y(s.y));x.lineTo(X(-.5),Y(hy));x.lineTo(X(1.5),Y(hy));x.stroke()}x.setLineDash([])}   /* v3.77: under center on a QB SNEAK */
 if(play.run&&play.run.k==='sneak'){x.strokeStyle=x.fillStyle=FPAL.run;x.lineWidth=1.6;x.beginPath();x.moveTo(X(qx),Y(20));x.lineTo(X(1.6),Y(20));x.stroke();x.beginPath();x.moveTo(X(1.6)+4,Y(20));x.lineTo(X(1.6)-2,Y(20)-3.5);x.lineTo(X(1.6)-2,Y(20)+3.5);x.fill()}
 if(play.run&&play.run.k==='power'){const hy=clamp(20+play.run.h[1],2,38),gy=Math.abs(17-hy)>Math.abs(23-hy)?17:23;x.strokeStyle=x.fillStyle='#f4f4f8';x.lineWidth=1;x.setLineDash([2,2]);x.beginPath();x.moveTo(X(-1),Y(gy));x.lineTo(X(-2.4),Y(gy));x.lineTo(X(-2.4),Y(hy));x.lineTo(X(.8),Y(hy));x.stroke();x.setLineDash([])}   /* v3.77: POWER's pulling guard, thin and dashed */
 if(play.run&&play.run.k==='read'){const sg=Math.sign(play.run.h[1])||1,ky=clamp(20-sg*9,2,38);x.strokeStyle=x.fillStyle=FPAL.run;x.lineWidth=1.4;x.setLineDash([3,3]);x.beginPath();x.moveTo(X(-5),Y(20));x.lineTo(X(-1.5),Y(ky));x.lineTo(X(3),Y(ky));x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(X(3)+4,Y(ky));x.lineTo(X(3)-2,Y(ky)-3.5);x.lineTo(X(3)-2,Y(ky)+3.5);x.fill()}   /* v3.81 READ OPTION: the QB's keep, dashed, around the far end */
 play.p.forEach((s,i)=>{
  const r=routePath(s,s.x,s.y,rtRn(play),rtCard());x.strokeStyle=x.fillStyle=s.t==='run'?FPAL.run:RC[i];x.lineWidth=1.6;   /* v3.20: the run arrow is yellow (#ffd400) */
  x.fillRect(X(s.x)-2.5,Y(s.y)-2.5,6,6);
  if(!r.pts.length){x.fillRect(X(s.x)+4,Y(s.y)-4,2,8);return}
  x.beginPath();x.moveTo(X(s.x),Y(s.y));let px=X(s.x),py=Y(s.y),lx=px,ly=py;
  for(const p of r.pts){px=lx;py=ly;lx=X(p.x);ly=Y(p.y);x.lineTo(lx,ly)}x.stroke();
  const a=Math.atan2(ly-py,lx-px);
  if(s.t==='opt'){x.beginPath();for(const da of[-1.1,0,1.1]){x.moveTo(lx,ly);x.lineTo(lx+Math.cos(a+da)*5,ly+Math.sin(a+da)*5)}x.stroke()}   /* v4.09: an OPTION route ends in a three-way fork */
  else if(r.cont){x.beginPath();x.moveTo(lx+Math.cos(a)*4,ly+Math.sin(a)*4);x.lineTo(lx+Math.cos(a+2.5)*4,ly+Math.sin(a+2.5)*4);x.lineTo(lx+Math.cos(a-2.5)*4,ly+Math.sin(a-2.5)*4);x.fill()}
  else{x.beginPath();x.moveTo(lx+Math.cos(a+1.571)*3.5,ly+Math.sin(a+1.571)*3.5);x.lineTo(lx+Math.cos(a-1.571)*3.5,ly+Math.sin(a-1.571)*3.5);x.stroke()}});
 if(typeof roThumb==='function')roThumb(x,play,X,Y)}   /* v4.04: the read order (ro.js) */
/* ---------- v3.10: SUGGESTED PLAYS. The top of the call sheet shows the 3 plays of the player's own book that best fit the down, distance, spot, clock and score, each with a one-line reason. Scored from each play's own routes (routePath), never from names, never from the defense, and without Math.random (ties are broken by a small hash of the situation). The recent list lives in PC, not in S or G, so nothing here is saved. ---------- */
const SUG_LATE=.13;   /* "late" = the last 13% of a quarter's length in the half (about 2 minutes of a 15 minute quarter) */
const SUG_SIDE=new Set(['out','corner','comeback','flat']),SUG_MID=new Set(['in','curl','slant','hitch','post']);
const ORDN=['1ST','2ND','3RD','4TH'];
function sugSit(){const down=G.down||1,need=Math.max(1,Math.round(G.fd>=100?100-G.los:G.fd-G.los)),room=100-G.los,h=G.qLen*2,secondHalf=G.clock<=h,tl=toTl(),late=!G.ot&&tl<=SUG_LATE*G.qLen,diff=G.me-G.op;
 const trail=late&&(!secondHalf||diff<=0),lead=late&&secondHalf&&diff>0;
 if(PC.g!==G){PC.g=G;PC.rec=[];PC.cnt={}}
 return{down,need,room,secondHalf,late,diff,trail,lead,back:room>=90,fd10:need>=10&&down===1,recent:PC.rec.slice()}}
/* eff = yards past the line where the catch happens, from the real route points (measured from the line): the end of the first leg for a go, in, out, curl, comeback and hitch; a flat counts 1.5; a post or corner counts at the break plus about 3; a slant at its end */
function sugEff(sp){if(sp.t==='block')return null;const pt=routePath(sp,sp.x,sp.y).pts;if(!pt.length)return null;const end=pt[pt.length-1].x;
 if(sp.t==='sluggo'||sp.t==='stgo'||sp.t==='outup')return{t:'go',d:sp.d,e:end,end};   /* v4.18: a double move counts as a go */
 const e=sp.t==='flat'?1.5:sp.t==='post'||sp.t==='corner'?pt[0].x+3:sp.t==='slant'?end:pt[0].x;return{t:sp.t,d:sp.d,e,end}}
function sugFeat(pl){const R=pl.p.map(sugEff).filter(Boolean),blocks=pl.p.filter(s=>s.t==='block').length;
 return{R,screen:blocks>=2,side:R.filter(r=>SUG_SIDE.has(r.t)&&r.e>=3).length,mid:R.filter(r=>SUG_MID.has(r.t)).length,deep:R.filter(r=>r.e>=18).length,
  quick:R.filter(r=>r.e<=6&&r.t!=='flat').length,bands:new Set(R.map(r=>r.e<7?0:r.e<15?1:2)).size}}
function sugWin(s){const need=Math.min(s.need,20);let lo,hi;
 if(need<=3){lo=2;hi=8}else if(s.down===1&&need>=10){lo=5;hi=16}   /* 5, not 6: a route's real catch is about a yard shallower than its depth number (the receiver starts a yard behind the line) */else if(need<=12){lo=need-1;hi=need+6}else{lo=need-1;hi=need+12}return{lo,hi,need}}
function sugScore(pl,s,jit){const f=sugFeat(pl);let sc=0;const{lo,hi,need}=sugWin(s),room=s.room;
 const fit=f.R.filter(r=>r.e>=lo&&r.e<=hi&&(need>3||r.t!=='flat')).length;sc+=1.4*Math.min(fit,3);
 if(need<=3||s.back)sc+=(s.back?.9:.5)*f.quick;
 if(s.down===1&&need>=10&&!s.late)sc+=.4*Math.min(f.bands,3);
 if(need<=5&&!s.trail)sc-=.5*f.deep;
 if(room<=25)sc-=1.0*f.R.filter(r=>r.end>room+10).length;   /* a route that finishes past the back of the end zone (10 yards) */
 if(room<=8){f.R.forEach(r=>{if(r.t==='slant'||r.t==='out'||(r.t==='corner'&&r.e<=14))sc+=.5});if(f.screen)sc-=3;sc-=.5*f.deep}
 if(s.back)sc-=.5*f.deep;
 if(s.trail){sc+=.9*Math.min(f.side,3);if(f.side<2)sc-=.8;if(f.screen)sc-=1.5;sc-=.3*f.mid;if(s.diff<=-9)sc+=.6*f.deep}
 if(s.lead){sc+=.6*f.mid+.5*(f.screen?1:0);sc-=.8*f.deep;sc-=.4*f.side}
 if(s.down===3&&need>=9&&!s.late)sc+=.3*f.deep;
 if(isRz(pl)&&rzNow()){sc=RZ_SUG+(RZ_JIT-1)*jit;if(room>=7&&RZ_FAR[penOn()?'nw':'px'].includes(pl.name))sc-=2}   /* #706: drawn for this space, so first; they score about alike, so the order is mixed instead of judged by the first-down rules above */
 s.recent.forEach((n,i)=>{if(pl.name===n)sc-=SUG_REC[i]||0});sc-=Math.min(SUG_GAMEX,SUG_GAMEP*(PC.cnt[pl.name]||0));sc+=sugFav(pl);   /* v5.08: favorites and their variations (sugFav); a longer memory and a per-game count, so the default doesn't keep landing on the same few plays */
 return{sc:sc+jit,f,fit}}
const sugSim=(a,b)=>a.p.filter((r,i)=>b.p[i]&&r.t===b.p[i].t&&Math.abs((r.d||0)-(b.p[i].d||0))<=2).length;
/* the tie-break: a small hash of the spot, the down, the clock second and the size of the book (and the play's place in it); never Math.random, so a seeded game is untouched */
/* v5.08 (owner, Dec 16: "make sure it has good variety. mix in some small portion of run plays. at level 8 and above, include qb rolls"; Henry took the default on all 62 snaps of
   two v5.05 games, and 5 plays were 40% of them). VARIETY: the last SUG_RECN plays called each cost SUG_REC[i]; every earlier call of a play this game costs SUG_GAMEP (up to SUG_GAMEX);
   the tie-break hash is SUG_JIT wide (was .05). RUNS: on an ordinary down (1st and 8+, or 2nd and 3 to 6; not late, not far behind, not inside the 5) with no run in the last SUG_RUN_GAP
   calls, a run is the default about SUG_RUN_P of the time (by the hash of the spot, no random draws), else it shows in slot 3; the run rotates over DIVE, INSIDE ZONE, TOSS, STRETCH,
   POWER, JET SWEEP and READ OPTION (whatever the sheet has). ROLLOUTS: from level SUG_QP_LV up, plays with a QB path rank with the passes again (below it they never show, #223),
   at most one in SUG_QP_GAP calls. */
const SUG_RECN=8,SUG_REC=[1.3,1.1,.9,.7,.55,.4,.3,.2],SUG_GAMEP=.15,SUG_GAMEX=1.2,SUG_JIT=.45,SUG_RUN_GAP=6,SUG_RUN_P=.45,SUG_QP_LV=8,SUG_QP_GAP=4,SUG_RUNK=['dive','toss','power','jet','read'];
/* v5.08 (owner, Dec 16: "if he sets any to favorites, suggest those more often. but give them with variations, especially at higher levels"). A FAVORITE scores SUG_FAV more.
   Once a favorite has been called in the last few calls (1 at levels 1-4, 3 at 5-7, 5 at 8-10: the better defenses read a habit sooner), it rests and its VARIATIONS take the
   boost instead (SUG_FAV_VAR x): plays that run at least two of its routes from the same spots (sugSim), a different look at the same idea. */
const SUG_FAV=.9,SUG_FAV_VAR=.75;
const sugFavGap=()=>{const L=S&&S.diff|0;return L>=8?5:L>=5?3:1};
function sugFav(pl){let fav;try{fav=favNow()}catch(e){fav=S&&S.fav}if(!Array.isArray(fav)||!fav.length)return 0;
 const rec=PC.rec.slice(0,sugFavGap());
 if(fav.includes(pl.name))return rec.includes(pl.name)?0:SUG_FAV;
 for(const n of rec){if(!fav.includes(n))continue;const f=(S.plays||[]).find(q=>q.name===n);if(f&&f.p&&pl.p&&sugSim(f,pl)>=2)return SUG_FAV*SUG_FAV_VAR}
 return 0}
function sugNote(p){PC.rec.unshift(p.name);PC.rec.length=Math.min(PC.rec.length,SUG_RECN);PC.cnt[p.name]=(PC.cnt[p.name]||0)+1}
const sugRecPl=(f,k)=>PC.rec.slice(0,k||SUG_RECN).some(n=>{const q=(S.plays||[]).find(x=>x.name===n)||(typeof NFLC!=='undefined'?NFLC.find(x=>x.name===n):null);return q&&f(q)});
const sugQpOk=()=>!!S&&(S.diff|0)>=SUG_QP_LV&&!PC.rec.slice(0,SUG_QP_GAP).some(n=>{const q=(S.plays||[]).find(x=>x.name===n);return q&&q.qp});
/* v5.93 (#588): THE FIRST SUGGESTIONS DIFFER FROM GAME TO GAME. The tie-break had nothing of the game in it, so every game at the 25 opened with the same three. Now the game's own number is in the hash,
   and for the first SUG_OPEN calls it reaches a little further down the list. The DAILY keeps the same suggestions for everybody. */
const SUG_OPEN=3,SUG_JIT0=1.1;
const sugSeed=()=>{try{return !G||G.daily||(S&&S.id==='daily')   ||(typeof OL!=='undefined'&&OL.on)?0:gameSeed()|0}catch(e){quiet('pc:sugSeed',e);return 0}};
function sugJit(i){let h=(Math.round(G.los*4)*73856093)^((G.down||1)*19349663)^(Math.floor(G.clock)*83492791)^(S.plays.length*2654435761)^((i+1)*40503)^sugSeed();h=Math.imul(h^(h>>>15),2246822519);h=Math.imul(h^(h>>>13),3266489917);h^=h>>>16;return((h>>>0)%1000)/1000*(PC.rec.length<SUG_OPEN&&sugSeed()?SUG_JIT0:SUG_JIT)}
/* v4.19 (#69): HAIL MARY (sit:'end') is only offered in the last 0:10 of a half */
const sitEndNow=()=>{try{if(!G)return false;const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h);return G.clock-line<=10}catch(e){return false}};
/* #706 INSIDE THE 10: the red zone plays (RZ_SET, pd.js) are offered there only; a library play with two or more routes that need more field than there is (rzDeep) is not offered there. A play of his own is always his to call.
   By name and routes, nothing is saved. rzNow counts a two-point try too. */
const RZ_ROOM=10,RZ_SUG=9,RZ_JIT=4,RZ_FAR={px:['BACK ANGLE','SWITCH'],nw:['RUB SLANT','TE POP']};   /* RZ_FAR: from 7 yd and more these score least on that engine (150 tries a play and spot, #706) */
const rzNow=()=>!!G&&!G.dfo&&G.poss!=='op'&&100-G.los<=RZ_ROOM,isRz=p=>!!p&&!p.run&&RZ_SET.has(p.name);
const rzDeep=p=>!!p&&!p.run&&!isRz(p)&&NFLC.some(q=>q.name===p.name)&&!pbMine(p)&&sugFeat(p).R.filter(r=>r.end>RZ_ROOM+8).length>=2;
const sitOk=p=>!p||!pxOut(p)&&(p.sit==='end'?sitEndNow():isRz(p)?rzNow():!(rzNow()&&rzDeep(p)));
/* #859: on GRIDIRON these two are only a version of a better play (SLUGGO, 2TE MESH): the game never offers them by itself. He can call them (Y, the card's page), and a starred one is offered as every favorite is */
const SUG_VER=new Set(['STUTTER GO','BUNCH MESH']),sugVer=p=>!!p&&SUG_VER.has(p.name)&&pxNew()&&!favHas(p.name);
function sugTop3(book){book=book||S.plays;if(!G||!S||!book||book.length<3)return[];const s=sugSit();
 const qpOk=sugQpOk(),all=book.map((p,i)=>p.run||(p.pa&&!p.qp&&!isRz(p))||(p.qp&&!qpOk)/* v5.05 (#223): below level SUG_QP_LV a QB-path play (SPRINT OUT, ROLL SMASH, BOOTLEG) is never suggested; v5.08: from level 8 it ranks with the passes, at most one in SUG_QP_GAP calls */||!sitOk(p)||sugVer(p)?null:({p,i,...sugScore(p,s,sugJit(i))})).filter(c=>c&&c.f.R.length>=2).sort((a,b)=>b.sc-a.sc||a.i-b.i),out=[];   /* v3.20: the pass ranking never sees a run play or a play-action play (they come in below, by their own rules) */   /* v5.05 (#223): nor a play with a QB path (SPRINT OUT, ROLL SMASH, BOOTLEG): never suggested, so never the PLAY CALL default or a CHECK swap; still on the sheet (SUG_QP is gone) */
 for(const c of all){if(out.every(o=>sugSim(o.p,c.p)<3))out.push(c);if(out.length===3)break}
 out.forEach(c=>{const w=sugWhy(c,s);c.tag=w.tag;c.mk=w.mk});return sugExtra(book,s,out)}
/* v3.20: THE RUNS AND PLAY ACTION IN THE SUGGESTIONS. Passing stays first: at most ONE run play, never in slot 1 (except DIVE at 1 yard or less to go). 2 or less to go, or goal to go inside the 5: DIVE or TOSS (they alternate with my run count G.nrun, so it is no tell). 2nd or 3rd and 7 or more: DRAW in slot 3. A play-action pass takes slot 2 on 1st and 10 or 2nd and 3 or less when I have run SUG_PA_RUNS times or more this game. Found by the play's run.k and pa field, never by name; a book without them just gets the passes. No random numbers. */
const SUG_PA_RUNS=3,RUN_MK={dive:'RUN INSIDE',toss:'RUN OUTSIDE',draw:'FAKE PASS, THEN HANDOFF',jet:'WR SWEEP',power:'GUARD PULLS, RUN INSIDE',sneak:'QB PUSH',read:'QB READS THE END'};
function sugExtra(book,s,out){
 const kind=k=>{const i=book.findIndex(p=>p.run&&p.run.k===k);return i<0||!penCallOk(book[i])?null:{p:book[i],i,sc:0,f:sugFeat(book[i])}};   /* v5.43: a NEW game never suggests a play its engine can't run (penew.js) */
 const alt=(G.nrun|0)%2,list=out.slice();let run=null,slot=2,tag='';
 if(s.need<=2||s.room<=5){const r3=((G.nrun|0)>>1)%3,ins=(r3===2?kind('read'):r3===1?kind('power'):kind('dive'))||kind('dive')||kind('power')||kind('read');   /* v3.81: READ OPTION alternates with DIVE and POWER (never at 1 yard to go: that slot stays QB SNEAK's) */   /* v3.77: POWER shows where DIVE does, alternating with it */
  run=s.need<=1?(kind('sneak')||kind('dive')||kind('toss')):(alt?kind('toss'):ins)||ins||kind('toss');slot=s.need<=1&&run?0:2;tag='SHORT YARDAGE RUN'}   /* v3.77: at 1 yard or less, QB SNEAK takes the short-yardage slot */
 else if((s.down===2||s.down===3)&&s.need>=7){run=kind('draw');slot=2;tag='DRAW VS THE PASS RUSH'}
 else if(!s.late&&s.room>5&&!(s.trail&&s.diff<=-9)&&((s.down===1&&s.need>=8)||(s.down===2&&s.need>=3&&s.need<=6))&&!sugRecPl(q=>q.run,SUG_RUN_GAP)){   /* v5.08: an ordinary-down run */
  const pool=book.map((p,i)=>p.run&&SUG_RUNK.includes(p.run.k)&&!p.nai&&sitOk(p)&&penCallOk(p)?{p,i,sc:0,f:sugFeat(p)}:null).filter(Boolean);
  if(pool.length){const h=sugJit(-7)/SUG_JIT;run=pool[((G.nrun|0)+Math.floor(h*97))%pool.length];slot=PC.rec.length>=SUG_RUN_GAP&&h<SUG_RUN_P?0:2;tag=s.down===1?'MIX IN THE RUN':'RUN TO SET UP 3RD AND SHORT'}}
 if(run){run.tag=tag;run.mk=RUN_MK[run.p.run.k]||'';if(slot===0)list.unshift(run);else if(list.length>=3)list[2]=run;else list.push(run)}
 if((G.nrun|0)>=SUG_PA_RUNS&&((s.down===1&&s.need>=10)||(s.down===2&&s.need<=3))&&list.length>=2&&!(list[1]&&list[1].p.run)){
  const pa=book.map((p,i)=>p.pa&&!p.qp&&sitOk(p)?({p,i,...sugScore(p,s,sugJit(i))}):null).filter(c=>c&&c.f.R.length>=2).sort((a,b)=>b.sc-a.sc||a.i-b.i)[0];
  if(pa&&!list.some(c=>c.i===pa.i)){pa.tag='PLAY ACTION AFTER THE RUNS';pa.mk='FAKE + '+sugMake(pa.f);list[1]=pa}}
 return list.slice(0,3)}
const sugPl=(n,t)=>n>1?(t==='hitch'?'HITCHES':t==='go'?'GOES':t.toUpperCase()+'S'):t.toUpperCase();
function sugMake(f){const m=new Map();f.R.forEach(r=>m.set(r.t,(m.get(r.t)||0)+1));const a=[...m].sort((x,y)=>y[1]-x[1]).slice(0,2);return a.map(([t,n])=>(n>1?n+' ':'')+sugPl(n,t)).join(' + ')}
function sugWhy(c,s){const f=c.f,dn=ORDN[Math.min(s.down,4)-1]+' & '+(G.fd>=100?'GOAL':s.need);let tag;
 if(s.room<=8)tag='Near the goal: quick breaks, no wasted depth';
 else if(s.back&&f.quick>=2)tag='BACKED UP: QUICK RELEASE, NO SACK';
 else if(s.trail&&s.diff<=-9&&f.deep>=1)tag='Far behind: deep routes for big yards';
 else if(s.trail&&f.side>=2)tag='Need the clock: sideline routes stop it';
 else if(s.lead&&f.mid>=3)tag='Ahead: catches in bounds run the clock';
 else if(s.need<=3)tag=dn+': QUICK THROWS FOR THE FIRST';
 else if(s.down===1&&s.need>=10&&f.bands>=3)tag='First down: short, mid and deep options';
 else if(s.need<=12&&c.fit>=2)tag=dn+': '+c.fit+' ROUTES BREAK AT THE STICKS';
 else if(s.need>12&&c.fit>=2)tag=dn+': '+c.fit+' ROUTES RUN PAST THE STICKS';
 else tag='BALANCED CALL FOR THIS SPOT';
 return{tag,mk:sugMake(f)}}
/* ---------- v3.18: THE TYPE and THE FORMATION GROUP of a play, from the play's own spots and routes (never from names), and FAVORITES. Used by the call sheet, BOOK > OFFENSE and the Bots chat. ----------
   playType(play): the first rule that matches wins: SCREEN (2 or more block routes and one of them more than PT_WIDE yards from the QB: the protBl rule) / SIDELINE (2 or more out or comeback routes) / DEEP (2 or more routes with eff of PT_DEEP or more; eff is the v3.10 scorer's own number, sugEff) / QUICK (the average eff of the real routes is PT_QUICK or less) / MIDDLE. playMax(play) = the separate tag MAX: protBl would count 1 or more blockers (a block route within PT_MAXR yards of the QB, and no screen).
   formGroup(play): the sum of the 5 distances between the play's starting spots (WR1, WR2, WR3, RB, TE) and each known alignment; the closest alignment wins if the sum is under PT_FORM yards, else OTHER. The mirror image of an alignment counts too, so FLIP never changes the group. */
const PT_WIDE=12,PT_DEEP=19,PT_QUICK=7.5,PT_MAXR=9.5,PT_FORM=4;
function playType(pl){const R=pl.p.map(sugEff).filter(Boolean),bl=pl.p.filter(s=>s.t==='block');
 if(pl.run)return'RUN';   /* v3.20: a play with a run field is a RUN, before everything else */
 if(bl.length>=2&&bl.some(s=>Math.abs(s.y-20)>PT_WIDE))return'SCREEN';
 if(pl.p.filter(s=>s.t==='out'||s.t==='comeback').length>=2)return'SIDELINE';
 if(R.filter(r=>r.e>=PT_DEEP).length>=2)return'DEEP';
 if(R.length&&R.reduce((a,r)=>a+r.e,0)/R.length<=PT_QUICK)return'QUICK';
 return'MIDDLE'}
function playMax(pl){if(pl.run||pl.pa)return false;   /* v3.20: a run play and a play-action pass carry their own tag (RUN type, + PA), never MAX */
 const bl=pl.p.filter(s=>s.t==='block');if(!bl.length||bl.some(s=>Math.abs(s.y-20)>PT_WIDE))return false;return bl.some(s=>Math.abs(s.y-20)<=PT_MAXR)}
const FORMS=[['BASE',[[-1,5],[-1,35],[-1,28],[-6.5,20],[-1,11]]],['BASE',[[-1,5],[-1,35],[-1,28],[-5,20],[-1,11]]],   /* v3.77: BASE with the back straight behind the QB (POWER's pistol, QB SNEAK) */
 ['BASE',[[-1,5],[-1,35],[-1,28],[-5,15.5],[-1,11]]],['BASE',[[-1,4],[-1,37],[-2,8.5],[-5,24.5],[-1,28.5]]],   /* base, TE RIGHT 2x2 */
 ['TRIPS',[[-1,4],[-1,37],[-2,33],[-5,15.5],[-1,29.5]]],['TRIPS',[[-1,3],[-1,37],[-2,7],[-5,24.5],[-1,10.5]]],['TRIPS',[[-1,4],[-1,33.5],[-3,31],[-5,15.5],[-3,35.5]]],['TRIPS',[[-1,4],[-1,32.5],[-2,30.5],[-5,15.5],[-1,28.5]]],
 ['TRIPS',[[-1,9.5],[-1,37],[-3,7.5],[-5,24.5],[-2.5,11.5]]],['TRIPS',[[-1,7.5],[-1,37],[-2,9.5],[-5,24.5],[-1,11.5]]],['TRIPS',[[-1,7.5],[-1,37],[-2,32],[-5,15.5],[-3,7.5]]],   /* trips R, trips L, bunch R, tight trips R, tight bunch L, tight trips L, stack left */
 ['SPREAD',[[-1,4],[-1,37],[-2,33],[-2,29.5],[-2,8.5]]],['SPREAD',[[-1,3.5],[-1,37],[-2,32.5],[-5,15.5],[-2,8.5]]],['SPREAD',[[-1,9],[-1,31],[-1,28.5],[-7,20.5],[-1,11.5]]],['SPREAD',[[-1,9],[-3,29],[-1,29],[-7,20.5],[-3,9]]],   /* empty 3x2, spread 2x2, double twins, double stack */
 ['HEAVY',[[-1,4],[-1,36],[-2,30.5],[-8,20.5],[-1,11.5]]],['HEAVY',[[-1,4],[-1,37],[-1,28.5],[-5,15.5],[-1,11.5]]],   /* heavy (deep back), two TE */
 ['BACKS',[[-1,4],[-1,37],[-5,24.5],[-5,15.5],[-1,28.5]]],['BACKS',[[-1,4],[-1,37],[-5,24.5],[-5,15.5],[-1,11.5]]],['BACKS',[[-1,4],[-1,37],[-2,31],[-7,20.5],[-1,28.5]]],['BACKS',[[-1,4],[-2,11.5],[-2,31],[-7,20.5],[-1,28.5]]],['BACKS',[[-1,4],[-1,37],[-4,30],[-4,10],[-1,28.5]]]];   /* split backs TE R and L, wing back right, double wing, wide backs */
function formGroup(pl){if(pl&&pl.run&&pl.run.k==='wing')return'SINGLE WING';   /* v4.08 */
 if(pl&&pl.run&&pl.run.k==='jet')return'BASE';   /* #751: the jet man is drawn where he is at the snap, the formation is BASE */
 if(!pl||!Array.isArray(pl.p)||pl.p.length!==5)return'OTHER';let best=1e9,g='OTHER';
 for(const[n,a]of FORMS)for(const m of[0,1]){let s=0;for(let i=0;i<5;i++){const q=pl.p[i];s+=Math.hypot(q.x-a[i][0],q.y-(m?40-a[i][1]:a[i][1]))}if(s<best){best=s;g=n}}
 return best<PT_FORM?g:'OTHER'}
const FGS=['BASE','TRIPS','SPREAD','HEAVY','BACKS','SINGLE WING','OTHER'];
const TYSH={QUICK:'QUICK',MIDDLE:'MID',DEEP:'DEEP',SIDELINE:'SIDE',SCREEN:'SCREEN',RUN:'RUN'};
const playTag=pl=>TYSH[playType(pl)]+' · '+formGroup(pl)+(playMax(pl)?' + MAX':'')+(pl.pa?' + PA':'');
/* MINE = a play the player designed or edited: not a library play (a name in NFLC) with all 5 spots exactly as shipped (x, y, route, depth, flip: the same pbSameP test the v3.14 tidy uses to know a play was never edited) */
const pbMine=p=>!NFLC.some(q=>q.name===p.name&&pbSameP(q,p));
/* FAVORITES: S.fav = play NAMES, one array that is also PBK.fav (pbk.js), written into the playbook key with the book. Rename moves the name, delete removes it. */
const favList=()=>{pbUse();return S.fav||(S.fav=PBK.fav||(PBK.fav=[]))};
/* #839: on PIXEL the star of a play that is out there stands on its twin; the list itself is not changed until he taps the star */
const favNow=()=>[...new Set(favList().map(pxTwin).filter(Boolean))];
const favHas=n=>!!S&&Array.isArray(S.plays)&&favNow().includes(n);
function favToggle(n){const l=favList();if(favHas(n)){for(let i=l.length-1;i>=0;i--)if(l[i]===n||pxTwin(l[i])===n)l.splice(i,1)}else if(!l.includes(n))l.push(n);save()}
function favRename(o,n){if(!S||!Array.isArray(S.fav)||o===n)return;const i=S.fav.indexOf(o);if(i>=0&&!S.plays.some(p=>p.name===o))S.fav[i]=n}
function favDrop(n){if(!S||!Array.isArray(S.fav))return;const i=S.fav.indexOf(n);if(i>=0&&!S.plays.some(p=>p.name===n))S.fav.splice(i,1)}
function openCalls(){try{tutMove('calls')}catch(e){quiet('pc:openCalls',e)}
 if(!G||G.mode!=='presnap'||PC.on)return;   /* v3.80: a second open, from a stray tap through to PLAYS, changes nothing */
 PLC.reset();callPlay();PC.on=true;show('pcs');PLC.paint();try{$('pcs').querySelector('.kcb.on,.kcb').focus({preventScroll:true})}catch(x){quiet('pc:openCalls',x)}}   /* the sheet itself is plc.js (v5.98); it is on the screen first, so the pictures know their size */
function closeCalls(){PC.on=false;show(null)}
/* a play is called from the sheet or its info page: i = playbook index, -1 = PICK ONE FOR ME; fl = mirrored for this snap */
function pcCall(i,fl){i=pxIdx(i);cdSet(i);if(G)G.flip=!!fl;if(i>=0&&S.plays[i])PLC.count(S.plays[i].name);closeCalls();applyCall()}
function applyCall(keep){if(G&&G.mode==='presnap'){setRoutes(keep);alignDef();updCtl()}}
function cdFlip(){if(!G||G.mode!=='presnap'||G.dfo)return;G.flip=!G.flip;applyCall(1)}
/* ----- v3.69 TAP THE GAP (game logic only: p4.js draws the markers and handles the taps, dfo.js picks for the computer).
   Inside runs (DIVE, DRAW): 4 gaps halfway between neighboring linemen (their real spots, so they follow the hash), x = the play's own hole x.
   Outside runs (TOSS, JET SWEEP): 2 edges, the play's own hole and its mirror across the ball; the mirror flips the whole play (cdFlip).
   G.rn.g = the chosen inside gap (0-3, lowest y first) or null = the play's default hole (G.rn.hy0). ----- */
const GAP_IN=['dive','draw','power','wing'];   /* v4.08: SINGLE WING picks among its three strong-side gaps */   /* v3.77: POWER is an inside run (the puller is always the guard farther from the chosen gap); QB SNEAK has no gaps */
const gapInside=()=>!!(G&&G.rn&&GAP_IN.indexOf(G.rn.k)>=0);
function runGaps(){
 if(!G||!G.rn||!G.rn.hole||!G.ol||G.ol.length<2||G.rn.k==='sneak')return[];const rn=G.rn,x=rn.hole.x;
 if(rn.k==='wing'){const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),by=20+BD(),s=rn.hy0<by?-1:1,te=G.recs[4]?G.recs[4].y:(s<0?ys[0]-3:ys[4]+3),t=s<0?ys[0]:ys[4],n=s<0?ys[1]:ys[3];   /* v4.08: B gap, off tackle (default), outside the TE */
  return[{i:0,x,y:(t+n)/2},{i:1,x,y:(t+te)/2},{i:2,x,y:clamp(te+s*1.8,2,38)}].sort((a,b)=>a.y-b.y).map((g,k)=>Object.assign(g,{i:k}))}
 if(gapInside()){const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),out=[];for(let i=0;i+1<ys.length;i++)out.push({i,x,y:(ys[i]+ys[i+1])/2});return out}
 const by=G.qb?G.qb.y:20,own=rn.hole.y,mir=clamp(2*by-own,2,38);
 return[{i:0,x,y:Math.min(own,mir),flip:own>mir},{i:1,x,y:Math.max(own,mir),flip:own<=mir}]}
/* sets the hole (and the carrier's path, as setRoutes does); i = null goes back to the play's default */
function gapSet(i){
 const rn=G&&G.rn;if(!rn)return false;const gs=runGaps(),g=i==null?null:gs.find(q=>q.i===i);if(i!=null&&!g)return false;
 rn.g=g?g.i:null;rn.hole.y=g?g.y:rn.hy0;
 const r=G.recs[rn.c];if(r){r.path=[{x:rn.hole.x,y:rn.hole.y},{x:rn.hole.x+RUN_UP,y:rn.hole.y}];r.cont=true;r.pi=0}
 return true}
/* a tap on a gap: inside, the same gap again goes back to the default; outside, the far edge flips the play. Returns true when something changed. Never snaps. */
function gapTap(i){
 if(!G||G.mode!=='presnap'||!G.rn||G.dfo)return false;const g=runGaps().find(q=>q.i===i);if(!g)return false;
 if(gapInside())return gapSet(G.rn.g===i?null:i);
 if(g.flip){cdFlip();return true}return false}
/* the arrow keys: one gap left or right (inside), or the other edge (outside) */
function gapStep(d){
 if(!G||G.mode!=='presnap'||!G.rn||G.dfo)return false;
 if(!gapInside()){const g=runGaps().find(q=>q.flip);return g?gapTap(g.i):false}
 const gs=runGaps();if(!gs.length)return false;const cur=G.rn.g;
 if(cur==null){const y=G.rn.hy0,n=d>0?gs.find(q=>q.y>y+.01):gs.slice().reverse().find(q=>q.y<y-.01);return n?gapSet(n.i):false}
 const n=clamp(cur+d,0,gs.length-1);return n!==cur?gapSet(n):false}
/* DEFENSE ONLY: the computer's offense reads the box. Inside: weight exp(-0.8 n) by the defenders within 2 yards sideways and 5 yards of the line at each gap. Outside: flip (60%) when the other edge has 2 or more fewer defenders outside the tackle (8 yards deep, 12 yards wide). */
function gapComputer(){
 if(!G||!G.rn||!G.defs||G.rn.k==='sneak')return;const l=G.los;
 if(gapInside()){const gs=runGaps();if(!gs.length)return;const w=gs.map(g=>Math.exp(-.8*G.defs.filter(d=>Math.abs(d.y-g.y)<=2&&d.x-l<=5).length));let t=w.reduce((a,b)=>a+b,0),r=Math.random()*t;for(let k=0;k<gs.length;k++){r-=w[k];if(r<=0){gapSet(gs[k].i);return}}gapSet(gs[gs.length-1].i);return}
 const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),lo=ys[0],hi=ys[ys.length-1],own=G.rn.hole.y>=(G.qb?G.qb.y:20)?1:-1;
 const cnt=s=>G.defs.filter(d=>d.x-l<=8&&(s>0?d.y>hi&&d.y-hi<=12:d.y<lo&&lo-d.y<=12)).length;
 if(cnt(-own)<=cnt(own)-2&&Math.random()<.6)return'flip'}   /* FLIP: the same call, mirrored; a random call keeps its play (keep) */
/* a play's own line */
const pcDs=p=>{try{return playDs(p,NFLC,pbMine(p))}catch(e){return''}};

/* ===== ro.js ===== */
/* ----- v4.04 READ ORDER (bulletin #38; claude/pixel-pigskin-prompt-read-order.md, rules from claude/pixel-pigskin-qb-reads.md). Screen only: nothing here changes a play.
   readOrder(play) computes the QB's progression from the routes, so designed plays get it too:
   TIMING: quick = hitch, slant, flat, an in or out of 6 yd or less; deep = go, post, corner, wheel or 16+ yd; else intermediate.
   CK (check-down): the RB on a short route (flat, hitch, curl or 6 yd or less), else the TE on 8 yd or less (not a go), else the shortest route when 3+ others are left.
   FRONTSIDE: the side of the route the play is named for (RO_W); with several, the one on the side with more route depth; no match: the side with more route depth.
   ORDER: the named route, the rest of the frontside by timing (quicker first, ties deeper first), the backside by timing, then CK.
   QUICK GAME (every route quick, the RB aside): by timing only. SCREEN: the screen receiver first (RB SCREEN: the RB; else the shortest flat of 3 yd or less), then by timing, no CK.
   HOT: the quickest route on the frontside, else the quickest anywhere, else the CK. Receivers: p[0..2] WRs, p[3] the RB, p[4] the TE. Setting SHOW READ ORDER (V240 'ro'). ----- */
const RO_W={CORNER:'corner',POST:'post',POSTS:'post',CURL:'curl',COMEBACK:'comeback',COMEBACKS:'comeback',SLANT:'slant',SLANTS:'slant',OUT:'out',OUTS:'out',HITCH:'hitch',HITCHES:'hitch',
 SEAM:'seam',SEAMS:'seam',CROSS:'in',CROSSERS:'in',DIG:'in',DRIVE:'in',SHALLOW:'in',MESH:'in',FLAT:'flat',FLARE:'flat',FLOOD:'out',SAIL:'out',SMASH:'corner',FADE:'go',VERTS:'go',GO:'go',
 WHEEL:'wheel',STICK:'hitch',SPACING:'hitch',OPTION:'opt',SLUGGO:'sluggo',STUTTER:'stgo',UP:'outup'};   /* v4.18: the double moves */   /* v4.09: STICK and SPACING also match an OPTION route (below) */
const roTier=s=>{const t=s.t,d=s.d||0;if(t==='go'||t==='sluggo'||t==='stgo'||t==='outup'||t==='post'||t==='corner'||t==='wheel'||d>=16)return 2;if(t==='hitch'||t==='slant'||t==='flat'||((t==='in'||t==='out'||t==='opt')&&d<=6))return 0;return 1};
const roOn=()=>{try{return styShows('readOrder')&&v24On('ro')}catch(e){return true}};   /* v4.57 (#135): read-order badges are COACH only */
function readOrder(pl){try{
 if(!pl||!Array.isArray(pl.p)||pl.run)return null;
 const R=pl.p.map((s,i)=>({s,i})).filter(o=>o.s&&o.s.t&&o.s.t!=='block'&&o.s.t!=='run');if(!R.length)return null;
 const name=String(pl.name||'').toUpperCase(),words=name.split(/[^A-Z0-9]+/).filter(Boolean),cmp=(a,b)=>roTier(a.s)-roTier(b.s)||(b.s.d||0)-(a.s.d||0)||a.i-b.i;
 const side=o=>o.s.y<20?-1:1,dep=(L,sd)=>L.filter(o=>side(o)===sd).reduce((a,o)=>a+(o.s.d||0),0);
 let order,ck=null,fs=null;
 if(/SCREEN/.test(name)){let f=/RB SCREEN/.test(name)?R.find(o=>o.i===3):R.filter(o=>o.s.t==='flat'&&(o.s.d||0)<=3).sort((a,b)=>(a.s.d||0)-(b.s.d||0))[0];
  if(!f)f=R.slice().sort(cmp)[0];order=[f,...R.filter(o=>o!==f).sort(cmp)];fs=side(f)}
 else{const rb=R.find(o=>o.i===3),te=R.find(o=>o.i===4);
  if(rb&&(['flat','hitch','curl'].includes(rb.s.t)||(rb.s.d||0)<=6))ck=rb;else if(te&&(te.s.d||0)<=8&&te.s.t!=='go')ck=te;
  else if(R.length>=4)ck=R.slice().sort((a,b)=>(a.s.d||0)-(b.s.d||0)||a.i-b.i)[0];
  const rest=R.filter(o=>o!==ck);
  if(rest.filter(o=>o.i!==3).every(o=>roTier(o.s)===0)){order=rest.sort(cmp);fs=order.length?side(order[0]):-1}
  else{let pr=null;
   for(const w of words){const m=RO_W[w];if(!m)continue;const c=rest.filter(o=>m==='seam'?o.s.t==='go'&&(o.i===4||o.i===2):m==='wheel'?o.i===3&&o.s.t==='go':o.s.t===m||(m==='hitch'&&o.s.t==='opt'));
    if(c.length){pr=c.slice().sort((a,b)=>dep(rest,side(b))-dep(rest,side(a))||a.i-b.i)[0];break}}
   fs=pr?side(pr):(dep(rest,1)>dep(rest,-1)?1:-1);
   order=[...(pr?[pr]:[]),...rest.filter(o=>o!==pr&&side(o)===fs).sort(cmp),...rest.filter(o=>o!==pr&&side(o)!==fs).sort(cmp)]}}
 const qk=a=>a.filter(o=>roTier(o.s)===0).sort((a,b)=>(a.s.d||0)-(b.s.d||0)||a.i-b.i)[0];
 const hot=qk(order.filter(o=>side(o)===fs))||qk(order)||ck||null;
 const lab=o=>(o.i===3?'RB ':o.i===4?'TE ':'')+o.s.t;
 const list=order.map((o,k)=>({i:o.i,n:k+1,lab:lab(o)}));
 const line=[...list.map(e=>e.n+' '+e.lab),...(ck?['CK '+lab(ck)]:[])].join(' · ');
 return{list,ck:ck?ck.i:null,hot:hot?hot.i:null,line,blitz:hot?'Blitz: throw the '+lab(hot)+' now':''}}catch(e){return null}}
/* the numbers on a play card's canvas: x = its 2d context, X / Y its coordinate maps (pc.js thumb) */
function roThumb(x,play,X,Y){try{if(!roOn())return;const r=readOrder(play);if(!r)return;
 const tip=i=>{const s=play.p[i],q=routePath(s,s.x,s.y,rtRn(play),rtCard());const e=q.pts.length?q.pts[q.pts.length-1]:{x:s.x,y:s.y};return[X(e.x),Y(e.y)]};
 x.save();x.font='bold 8px sans-serif';x.textAlign='center';x.textBaseline='middle';
 const done=[];const dot=(i,t,bg)=>{let[px,py]=tip(i);px=clamp(px+5,5,x.canvas.width-5);py=clamp(py-5,5,x.canvas.height-5);for(let k=0;k<4&&done.some(q=>Math.hypot(q[0]-px,q[1]-py)<11);k++)py=py+11>x.canvas.height-5?py-22:py+11;done.push([px,py]);   /* two route ends close together: the second one steps aside */
 x.fillStyle=bg;x.beginPath();x.arc(px,py,t.length>1?6.5:5,0,6.283);x.fill();x.fillStyle=bg==='#ffd400'?'#101820':'#fff';x.fillText(t,px,py+.5)};
 for(const e of r.list)dot(e.i,String(e.n),e.i===r.hot?'#ff8a3d':'#1b2a44');
 if(r.ck!=null)dot(r.ck,'CK',r.ck===r.hot?'#ff8a3d':'#2e9e4f');
 x.restore()}catch(e){quiet('ro:roThumb',e)}}
/* the line under the call sheet's selected play */
function roLineHtml(p){if(!roOn())return'';const r=readOrder(p);if(!r)return'';return`<div class="roln">${hmEsc(r.line)}${r.blitz?` · <i class="rohot">${hmEsc(r.blitz)}</i>`:''}</div>`}
/* CASUAL: the numbers over the receivers for the first second after a play is called, then they fade (drawOverlay, pre-snap). ROF.k = the play shown, ROF.t = when */
const ROF={k:'',t:0};
function roField(){try{if(!G||G.dfo||G.mode!=='presnap'||!roOn()||!styShows('firstTips'))return;const p=typeof callPlay==='function'?callPlay():null;if(!p||p.run)return;
 const k=p.name+'|'+(G.flip?1:0),now=performance.now();if(k!==ROF.k){ROF.k=k;ROF.t=now}const a=1-Math.max(0,(now-ROF.t)/1000-1)/.6;if(a<=0)return;
 const r=readOrder(G.flip?flipPlay(p):p);if(!r)return;cx.save();cx.globalAlpha=Math.max(0,Math.min(1,a));
 const mk=(i,t,bg)=>{const c=G.recs[i];if(!c)return;const X=sx(c.x),Y=sy(c.y)-20;cx.fillStyle=bg;cx.beginPath();cx.arc(X,Y,7,0,6.283);cx.fill();txt(t,X,Y+3,7,'#fff','center')};
 for(const e of r.list)mk(e.i,String(e.n),e.i===r.hot?'#ff8a3d':'#1b2a44');if(r.ck!=null)mk(r.ck,'CK',r.ck===r.hot?'#ff8a3d':'#2e9e4f');cx.restore()}catch(e){quiet('ro:roField',e)}}

/* ===== ors.js ===== */
/* ----- v4.09 SMARTER OFFENSE, FIRST FOUR (owner, Dec 12; bulletin #44; claude/pixel-pigskin-prompt-offense-reads.md, claude/pixel-pigskin-offense-smarts-plan.md).
   Quick rules, no model. Every number is a starting knob.
   A. SIT IN THE HOLE (SIT_ON): a hitch, curl or comeback, or an in/dig of 8+ yd, with no man defender on him, looks for open space at his route's end (holeSpot): spots up to
      SIT_MAXY yd each way and from the end to 1 yd short, scored by the distance to the nearest zone or deep defender 0.5 s ahead; he settles on the best (the drawn end on a tie)
      and may drift up to SIT_DRIFT more, rechecking every SIT_RE s. A dig runs across until the middle third gives him SIT_DIG yd of room, then settles.
   B. OPTION ROUTE 'opt' (OPT_ON): a stem to d, a plant (OPT_PLANT s), one read, then: zone = settle in the hole (OPT_MAXY each way, d to d+2); man with inside leverage = break out;
      outside leverage = break in; a cushion of OPT_CUSH+ yd = sit and come back 1 yd (a hitch). On a disguised snap he misreads man / zone with OPT_MISREAD (from G.rs).
      Off: 'opt' plays as a hitch at d+1. The route line redraws to the branch, and the lead (predictRec) follows his path.
   C. AUTOMATIC HOT (HOT_AUTO): after the snap, real rushers (G.rush) > blockers (5 + RB / TE on 'block') = the play's HOT receiver (ro.js readOrder) breaks off: an outside
      receiver to a slant at HOT_SLANT, a slot or TE to a sit at HOT_SIT (holeSpot, 2 yd window), the RB to a flat at HOT_FLAT. Orange line. Both teams. CASUAL: a one-time tip.
   D. CHECK (ors UI: the CHECK button by PLAY, key A): FLIP, RUN (DIVE this down; tap the gap), HOT (the HOT conversion now, again to undo), BACK. This down only. Not online.
   Every draw from G.rs happens only when an option route reads a disguised snap, so with the flags off and no option routes the game is the old one. ----- */
let SIT_ON=true,OPT_ON=true,HOT_AUTO=true;
const SIT_MAXY=2,SIT_DRIFT=1,SIT_RE=.3,SIT_DIG=3.5,OPT_PLANT=.25,OPT_MAXY=4,OPT_MISREAD=.2,OPT_CUSH=3,HOT_SLANT=3,HOT_SIT=4,HOT_FLAT=2,HOT_TIP=()=>tx('tip.hot');
const orsMan=r=>(G.cover||[]).find(c=>c[1]===r);
/* the room at a spot: the distance to the nearest zone (or deep) defender, 0.5 s ahead */
function holeScore(x,y){let b=99;for(const z of G.zone||[]){const d=z[0];const px=d.x+(d.vx||0)*.5,py=d.y+(d.vy||0)*.5;b=Math.min(b,Math.hypot(px-x,py-y))}return b}
/* the best spot near (bx, by): x from bx+dLo to bx+dHi, y within maxY; the drawn spot keeps a tie (a new spot must be .25 yd roomier) */
function holeSpot(bx,by,maxY,dLo,dHi){let best={x:bx,y:by,s:holeScore(bx,by)};
 for(let dx=dLo;dx<=dHi+1e-6;dx+=.5)for(let dy=-maxY;dy<=maxY+1e-6;dy+=.5){const x=bx+dx,y=clamp(by+dy,2,38),s=holeScore(x,y);if(s>best.s+.25)best={x,y,s}}return best}
const SIT_T=new Set(['hitch','curl','comeback']);
/* called by routeStep each frame on a pass play (before he moves) */
function orsStep(r,dt){try{const p=G.play;if(!p||p.type!=='pass'||r.route==='block'||r.route==='run')return;
 if(CHK_ON&&!r.chkd)orsChk(r);   /* D: coverage checks */
 if(SF_ON&&!r.sfd)sfStep(r);   /* E: SMASH + FLOOD reads */
 /* B: the option route's read */
 if(r.route==='opt'&&OPT_ON&&!r.optBr&&r.pi>=r.path.length){r.optT=(r.optT||0)+dt;if(r.optT<OPT_PLANT)return;orsOptRead(r);return}
 if(PIQ.recv(r,dt))return;
 /* A: sit in the hole */
 if(r.sit){r.sit.t+=dt;if(r.sit.t>=SIT_RE&&r.pi>=r.path.length-1){r.sit.t=0;const s=holeSpot(r.sit.ax,r.sit.ay,r.sit.dr,-r.sit.dr,0),cur=r.path[r.path.length-1];if(s.s>holeScore(cur.x,cur.y)+.25){cur.x=s.x;cur.y=s.y}}return}
 if(!SIT_ON||orsMan(r))return;
 if((SIT_T.has(r.route)||r.sitHot)&&!r.cont&&r.pi>=r.path.length&&r.path.length){const e=r.path[r.path.length-1],w=r.sitHot?2:SIT_MAXY,s=holeSpot(e.x,e.y,w,-1,0);
  r.path.push({x:s.x,y:s.y});r.sit={t:0,ax:s.x,ay:s.y,dr:SIT_DRIFT};return}
 if(r.route==='in'&&(r.rd|0)>=8&&r.cont&&r.pi>=2&&Math.abs(r.y-(20+BD()))<7&&holeScore(r.x,r.y)>=SIT_DIG){r.path.length=r.pi;r.path.push({x:r.x,y:r.y});r.cont=false;r.sit={t:0,ax:r.x,ay:r.y,dr:SIT_DRIFT}}}catch(e){quiet('ors:orsStep',e)}}
/* D: COVERAGE CHECKS (v4.42, Bots #106, offense smarts #6). On the deep concepts in CHK_PLAYS, an INSIDE receiver (someone on his side is wider; never the RB)
   on a go or a post reads the safeties once, CHK_D yd past the line. NOBODY DEEP (hi 0): the go runs straight on (#743). ONE HIGH: the go bends away from the middle safety, up to 4 yd wider over 10, but only as far as he stays 6 yd from the man outside him if that one runs deep too (#743: he ran into him);
   the post becomes a dig (2 yd up, then flat across, as an 'in' so the sit-in-the-hole rule applies). TWO HIGH: the go splits the safeties (aims at the middle, mid+-1,
   16 yd on); the post stays. A disguised snap: he reads the shown look with chance CHK_MIS (from G.rs, only then). The route line and the throw lead follow r.path. */
const CHK_ON=true,CHK_D=8,CHK_MIS=.2,
 CHK_PLAYS=new Set(['FOUR VERTS','HEAVY SEAMS','SPLIT SEAMS','TIGHT VERTS','STACKS VERTS',
  'LEVELS','EMPTY DIG','MAX LEVELS','SPREAD MILLS','TWINS MILLS','MAX POST DIG','DAGGER',
  'DOUBLE POST','2TE POSTS','STACK SHOT','HEAVY SHOT','CORNER POST','MAX SHOT','BUNCH L SHOT','TRIPS WHEEL','WIDE CROSS']);   /* v4.47 (Bots #118): DBL WING DEEP taken out (its two wing gos made it too good) */
/* E: SMASH + FLOOD READS (v4.47, Bots #117). Each reads once at his break (route depth - .5 yd from where he lined up), only on these plays.
   SMASH family: a corner vs TWO HIGH runs a flatter corner (SM_DX yd deeper over 9 wide; was 8): he lands under the half safety. One high: as drawn.
   FLOOD family: a middle out (d 7-16) vs ONE HIGH and not in man runs out 5 yd and sits in the hole (sitHot: section A finds the spot within 2 yd). Else as drawn.
   A disguised snap: he reads the shown look with chance SF_MIS (from G.rs, only then). r.sfBr: 'flatcorner' / 'sit'. */
const SF_ON=true,SF_MIS=.2,SM_DX=4,SM_PLAYS=new Set(['SMASH','SPREAD SPOT','TRIPS SNAG']),FL_PLAYS=new Set(['FLOOD','TRIPS FLOOD','SAIL','BUNCH CORNER']);
function sfStep(r){if(r.sfd)return;const pl=G.plUsed,i=G.recs.indexOf(r);if(!pl||i===3){r.sfd=1;return}
 const sm=SM_PLAYS.has(pl.name)&&r.route==='corner',fl=FL_PLAYS.has(pl.name)&&r.route==='out'&&(r.rd|0)>=7&&(r.rd|0)<=16;if(!sm&&!fl){r.sfd=1;return}
 const D=(r.rd|0)||10,x0=r.x0!=null?Math.min(r.x0,G.los):G.los;if(r.x-x0<D-.5)return;   /* at his break: depth is from where he lined up (a receiver off the ball starts 1 yd back; the Bots patch measured from the line, so his break at line+9 never reached line+9.5) */r.sfd=1;let d=G.def;if(G.look&&G.look!==G.def&&grn()<SF_MIS)d=G.look;const hi=(d&&d.hi)|0,mid=20+BD(),o=Math.sign(r.y-mid)||1;
 if(sm){if(hi>=2){r.path.length=Math.min(r.pi,r.path.length);r.path.push({x:r.x+SM_DX,y:clamp(r.y+o*9,2,38)});r.cont=true;r.sfBr='flatcorner'}}
 else if(hi<=1&&!orsMan(r)){r.path.length=Math.min(r.pi,r.path.length);r.path.push({x:r.x+.5,y:clamp(r.y+o*5,2,38)});r.cont=false;r.sitHot=true;r.sfBr='sit'}}
function orsChk(r){if(r.chkd)return;if(r.cky0==null)r.cky0=r.y;const l=G.los;if(r.x-l<CHK_D)return;r.chkd=1;
 const i=G.recs.indexOf(r);if(i===3||(r.route!=='go'&&r.route!=='post'))return;const pl=G.plUsed;if(!pl||!CHK_PLAYS.has(pl.name))return;
 const mid=20+BD(),y0=o=>o.cky0!=null?o.cky0:o.y0,so=Math.sign(y0(r)-mid)||1;
 if(!G.recs.some((o,j)=>o!==r&&j!==3&&Math.sign(y0(o)-mid)===so&&Math.abs(y0(o)-mid)>Math.abs(y0(r)-mid)+.5))return;   /* the widest on his side never checks */
 let d=G.def;if(G.look&&G.look!==G.def&&grn()<CHK_MIS)d=G.look;const hi=(d&&d.hi)|0;
 const wd=G.recs.filter((o,j)=>o!==r&&j!==3&&Math.sign(y0(o)-mid)===so&&Math.abs(y0(o)-mid)>Math.abs(y0(r)-mid)+.5&&o.path&&o.path.some(a=>a.x>r.x+2)).map(o=>Math.abs(o.y-r.y)),ln=Math.max(0,Math.min(4,...wd.map(g=>g-6)));
 if(!hi&&r.route==='go'){r.chkBr='0go';return}   /* nobody deep in the middle: straight on */
 r.chkBr=(hi>=2?'2':'1')+r.route;if(hi>=2&&r.route==='post'){r.chkd=2;return}
 r.path.length=Math.min(r.pi,r.path.length);
 if(hi>=2){r.path.push({x:r.x+4,y:clamp(r.y-so*2,2,38)},{x:r.x+16,y:clamp(mid+so,2,38)});r.cont=true}
 else if(r.route==='go'){const y=clamp(r.y+so*ln,2,38);r.path.push({x:r.x+10,y},{x:r.x+20,y});r.cont=true}
 else{r.path.push({x:r.x+2,y:r.y},{x:r.x+2,y:clamp(r.y-so*12,2,38)});r.cont=true;r.route='in';r.rd=r.x+2-l}}
function orsOptRead(r){let man=orsMan(r);
 if(G.look&&G.def&&G.look!==G.def&&grn()<OPT_MISREAD)man=man?null:[null,r];   /* a disguised snap can fool him */
 const mid=20+BD(),so=Math.sign(r.y-mid)||1;
 if(!man){const s=holeSpot(r.x,r.y,OPT_MAXY,0,2);r.path.push({x:s.x,y:s.y});r.cont=false;r.sit={t:0,ax:s.x,ay:s.y,dr:SIT_DRIFT};r.optBr='sit'}
 else{const d=man[0];
  if(d&&d.x-r.x>=OPT_CUSH){r.path.push({x:r.x-1,y:r.y});r.cont=false;r.optBr='hitch'}
  else if(d&&Math.abs(d.y-mid)<Math.abs(r.y-mid)){r.path.push({x:r.x+1,y:clamp(r.y+so*6,2,38)});r.cont=true;r.optBr='out'}
  else{r.path.push({x:r.x+2,y:clamp(r.y-so*6,2,38)});r.cont=true;r.optBr='in'}}}
/* C: the HOT conversion of receiver i (pre or post snap); l = the line */
function orsHotConvert(i){const r=G.recs[i];if(!r)return false;const l=G.los,mid=20+BD(),so=Math.sign(r.y-mid)||1;
 if(i===3)r.path=[{x:Math.max(r.x,l-1)+1,y:r.y},{x:l+HOT_FLAT,y:clamp(r.y+(r.y<mid?-1:1)*6,2,38)}],r.cont=true;
 else if(i<=1&&Math.abs(r.y-mid)>=9)r.path=[{x:l+HOT_SLANT,y:r.y},{x:l+HOT_SLANT+6,y:clamp(r.y-so*5,2,38)}],r.cont=true;
 else{r.path=[{x:l+HOT_SIT,y:r.y}];r.cont=false;r.sitHot=1}
 r.pi=0;r.hot=1;r.route=r.route==='block'?'hot':r.route;return true}
function orsHotIdx(){try{const pl=G.plUsed;if(!pl||pl.run)return -1;const o=readOrder(pl);return o&&o.hot!=null?o.hot:-1}catch(e){return -1}}
/* after the snap of a pass play (p2.js snap) */
function orsSnap(p){try{if(!HOT_AUTO||!p||p.type!=='pass'||p.dr||G.ckHot)return;const bl=5+G.recs.filter(r=>r.route==='block').length;if((G.rush||[]).length<=bl)return;
 const i=orsHotIdx();if(i<0||G.recs[i].route==='block')return;if(orsHotConvert(i)){p.hotI=i;
  try{if(!G.dfo&&styShows('firstTips')&&lsGet('pixelPigskin.hottip')!=='1'){lsSet('pixelPigskin.hottip','1');G.tipTxt=null;G.hotMsg=performance.now()}}catch(e){quiet('ors:orsSnap',e)}}}catch(e){quiet('ors:orsSnap',e)}}
/* D: CHECK */
function ckCan(){return!!(G&&G.mode==='presnap'&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&G.poss!=='opp'&&!(typeof gpKick==='function'&&gpKick())&&(callPlay()||G.ckRun))}
function ckDo(k){if(!ckCan()&&k!=='back')return;
 if(k==='flip'){G.flip=!G.flip;G.ckFlip=!G.ckFlip;G.ckHot=false;applyCall(1)}
 else if(k==='run'){G.ckRun=!G.ckRun;G.ckHot=false;applyCall()}
 else if(k==='hot'){if(G.ckHot){G.ckHot=false;applyCall(1)}else{const i=orsHotIdx();if(i>=0&&G.recs[i].route!=='block'&&orsHotConvert(i))G.ckHot=true}}
 else if(k==='back'){if(G.ckFlip){G.flip=!G.flip;G.ckFlip=false}G.ckRun=false;G.ckHot=false;applyCall()}
 else if(k==='swap'){const L=ckAlts().filter(i=>S.plays[i]),cur=L.indexOf(G.ckSw),nx=cur+1<L.length?L[cur+1]:-1;G.ckHot=false;G.ckRun=false;
  if(nx<0){ckBack();G.ckSw=-1}else{if(G.ckSw==null||G.ckSw<0)G.ckOrig={cs:G.cs,ci:G.ci,s0:G.s0,call:S.call,callN:S.callN};cdSet(nx);G.ckSw=nx}applyCall()}   /* v4.39: SWAP: called play -> suggestion A -> suggestion B -> called play */
 ckDraw()}
/* a new down: a check never carries over (p2.js formation) */
function ckReset(){if(!G)return;if(G.ckFlip){G.flip=!G.flip;G.ckFlip=false}G.ckRun=false;G.ckHot=false;G.ckOpen=false;G.ckSw=-1;G.ckAlt=null;G.ckOrig=null}
/* v4.39: the play the next SWAP tap gives (null when there is nothing to swap to) */
function ckSwapNext(){try{const L=ckAlts().filter(i=>S.plays[i]);if(!L.length)return null;const cur=L.indexOf(G.ckSw),nx=cur+1<L.length?L[cur+1]:-1;if(nx>=0)return S.plays[nx];const o=G.ckOrig;const oi=o?(o.cs==='SUG'?sugIdx():o.ci):-1;return S.plays[oi]||null}catch(e){return null}}
/* v4.39: back to the play that was called before the CHECK switched it */
function ckBack(){const o=G.ckOrig;if(!o)return;S.call=o.call;if(o.callN)S.callN=o.callN;else delete S.callN;G.cs=o.cs;G.ci=o.ci;G.s0=o.s0;G.ckOrig=null}
/* v4.39 (owner: "don't need the back button on check. make it a toggle for the other 2 suggested plays"): the two suggestions that are not the called play, fixed when the CHECK opens on this down */
function ckAlts(){try{if(G.ckAlt)return G.ckAlt;const base=G.ckOrig?(G.ckOrig.cs==='SUG'?sugIdx():G.ckOrig.ci):cdIdx();G.ckAlt=sugTop3Sheet().map(c=>c.i).filter(i=>i!==base).slice(0,2);return G.ckAlt}catch(e){return[]}}
function ckDraw(){try{const b=document.getElementById('bChk'),m=document.getElementById('ckm');if(!b||!m)return;const on=styShows('check')&&GMD&&ckCan()&&!(typeof PC!=='undefined'&&PC.on)&&!(typeof UI!=='undefined'&&UI.scr&&UI.scr!=='game');   /* v4.11: not over the CALL A PLAY sheet or another screen */
 ctlWant('bChk',on);{const bt=G&&(G.ckFlip||G.ckRun||G.ckHot||G.ckSw>=0||G.mot||G.motUsed)?'CHECK *':'CHECK';   /* v4.49: a motion counts as a check */if(b.textContent!==bt)b.textContent=bt}
 const op=on&&!!G.ckOpen;ctlWant('ckm',op);
 if(op){const sw=ckSwapNext(),swl=sw?'SWAP TO <span class="ckn">'+hmEsc(plTitle(sw.name))+'</span>':'';const h=[['flip','FLIP',G.ckFlip],['run','RUN',G.ckRun],['hot','HOT',G.ckHot]].map(([k,t,a])=>`<button type="button" class="btn ${a?'':'alt'}" data-ck="${k}" aria-pressed="${!!a}">${t}</button>`).join('')+((()=>{try{return styShows('motion')&&typeof motCan==='function'&&motCan()}catch(x){return false}})()?`<button type="button" class="btn alt" data-ck="motion">MOTION</button>`:'')+(sw?`<button type="button" class="btn nock ${G.ckSw>=0?'':'alt'} ckp" data-ck="swap" aria-pressed="${G.ckSw>=0}">${swl}</button>`:'');   /* v4.39 (owner: "the back button becomes a toggle for the other plays. call it something else"): BACK is SWAP: each tap goes to the next of the other two suggested plays, then back to your call; it names the play the next tap gives */if(m._h!==h){m.innerHTML=h;m._h=h}}else m._h=''}catch(e){quiet('ors:ckDraw',e)}}   /* v4.28: rewrite only when it changes (it ran every frame, so a tap's press and release landed on different buttons and nothing happened) */
/* the orange tip line after a HOT conversion (CASUAL, once) */
function orsDraw(){try{if(!G||!G.hotMsg)return;const t=(performance.now()-G.hotMsg)/1000;if(t>3){G.hotMsg=0;return}txt((G.tipTxt||HOT_TIP()).toUpperCase(),W/2,FT+40,7,'#ff8a3d','center')}catch(e){quiet('ors:orsDraw',e)}}
try{document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#bChk')){if(ckCan()){G.ckOpen=!G.ckOpen;ckDraw()}return}const c=t.closest('[data-ck]');if(c&&c.dataset.ck==='motion'){G.ckOpen=false;ckDraw();try{INP.motion()}catch(x){quiet('ors:on click',x)}try{updCtl()}catch(x){quiet('ors:on click',x)}return}   /* v4.59 (#137): MOTION is a choice inside CHECK */
 if(c){ckDo(c.dataset.ck);if(c.dataset.ck==='back')G.ckOpen=false;ckDraw();try{updCtl()}catch(x){quiet('ors:on click',x)}}});
 document.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t.closest&&(t.closest('#bChk')||t.closest('#ckm')))e.stopPropagation()},true);
 addEventListener('keydown',e=>{if((e.key==='a'||e.key==='A')&&!(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))&&ckCan()){G.ckOpen=!G.ckOpen;ckDraw();e.preventDefault()}})}catch(e){quiet('ors:start',e)}

/* ===== df.js ===== */

/* ---------- defenses ----------
   The AI picks one of five schemes at random before every snap (G.def). A scheme gives each of the
   3 linebackers and 4 defensive backs an alignment (al) and an assignment (as):
     as:null     -> rushes the passer (the 4 linemen always rush)
     as:{m:i}    -> man coverage on receiver i (0-2 = WR 1-3, 3 = the RB, 4 = the TE, who is only covered by zones or left open)
     as:{z:[depth,y,halfWidth]} -> drops to a zone `depth` yards past the line, centered at y; a receiver
                    who enters the zone gets covered, otherwise the defender holds the spot
   dbw / lbw = how many seconds after the snap the backs and linebackers hold before closing on a run.
   The shape of every scheme is in this table so more can be added, or the user can call them later. */
const AT=(x,y)=>(l,R,b)=>({x:l+x,y:y+(b||0)}),ACROSS=(i,x)=>(l,R)=>({x:l+x,y:R[i].y});   /* v3.06: AT takes the hash start shift b (BD(), 0 in the middle) as its third argument; ACROSS already follows the receiver, who has been shifted */
const DEFD=[   /* v5.04 (#200): each classic carries best: its BEST AGAINST line, the one line its card shows (it was dc.js DC_HINT, a table only the card read) */
 {id:'c1',name:'COVER 1 MAN',tx:'Steady. Forces turnovers on passes, a little soft on runs.',best:'Tight man, one deep safety',hi:1,dbw:.9,lbw:.4,
  lb:[{al:AT(4.5,11),as:{m:3}},{al:AT(4.5,20),as:{z:[9,15,6]}},{al:AT(4.5,26),as:{z:[9,26,6]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 {id:'c3',name:'COVER 3',tx:'Safe on passes: fewer TD, more FG. Lets runs through.',best:'Deep balls, few blitzers',hi:1,dbw:1.1,lbw:.4,
  lb:[{al:AT(4.5,9),as:{z:[7,9,7]}},{al:AT(4.5,17),as:{z:[9,17,5.5]}},{al:AT(4.5,23),as:{z:[9,23,5.5]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:ACROSS(2,5),as:{z:[7,31,7]}},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'t2',name:'TAMPA 2',tx:'Strong on passes: fewer TD, more FG. Soft on runs.',best:'Stops short passes over the middle',hi:2,dbw:1,lbw:.4,
  lb:[{al:AT(4.5,13),as:{z:[8,13,6]}},{al:AT(4.5,20),as:{z:[18,20,6]}},{al:AT(4.5,27),as:{z:[8,27,6]}}],
  db:[{al:ACROSS(0,5),as:{z:[5,6,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c4',name:'COVER 4',tx:'The best pass defense of all: fewer TD, more FG. The worst against runs.',best:'Four deep: stops long passes',hi:2,dbw:.6,lbw:.4,
  lb:[{al:AT(4.5,10),as:{z:[8,10,7]}},{al:AT(4.5,20),as:{z:[8,20,7]}},{al:AT(4.5,30),as:{z:[8,30,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[18,5,6]}},{al:ACROSS(1,8),as:{z:[18,35,6]}},{al:AT(9,15),as:{z:[18,15,6]}},{al:AT(9,25),as:{z:[18,25,6]}}]},
 {id:'c0',name:'0 BLITZ',tx:'Stops runs, most turnovers, but a catch can be a TD.',best:'All-out rush, risky vs deep passes',hi:0,dbw:1.2,lbw:.2,
  lb:[{al:AT(2.5,14),as:null},{al:AT(2.5,20),as:null},{al:AT(2.5,26),as:null}],
  db:[{al:ACROSS(0,4),as:{m:0}},{al:ACROSS(1,4),as:{m:1}},{al:ACROSS(2,4),as:{m:2}},{al:AT(5,15.5),as:{m:3}}]},
 /* ---- more coverages (v1.30) ---- */
 {id:'c2',name:'COVER 2',tx:'Strong on passes: fewer TD, more FG. Of the zones, the best against runs.',best:'Short passes outside, two deep safeties',hi:2,dbw:1,lbw:.4,
  lb:[{al:AT(4.5,12),as:{z:[7,12,5.5]}},{al:AT(4.5,20),as:{z:[12,20,5]}},{al:AT(4.5,28),as:{z:[7,28,5.5]}}],
  db:[{al:ACROSS(0,5),as:{z:[5,6,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c2m',name:'COVER 2 MAN',tx:'The best man cover on passes, but runs get through.',best:'Man underneath, two deep helpers',hi:2,dbw:1,lbw:.5,
  lb:[{al:AT(4.5,13),as:{m:4}},{al:AT(4.5,20),as:{m:3}},{al:AT(4.5,27),as:{m:2}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c6',name:'COVER 6',tx:'Strong on passes: fewer TD, more FG. Soft on runs, but safer than COVER 4.',best:'Cover 4 on one side, Cover 2 on the other',hi:2,dbw:.8,lbw:.4,
  lb:[{al:AT(4.5,10),as:{z:[8,10,7]}},{al:AT(4.5,20),as:{z:[8,20,7]}},{al:AT(4.5,29),as:{z:[8,29,6]}}],
  db:[{al:ACROSS(0,8),as:{z:[18,5,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(9,15),as:{z:[18,14,6]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'pv',name:'PREVENT',tx:'Best when you lead late, a bad call early.',best:'Protects a late lead, gives up short',hi:2,w:.35,dbw:1.8,lbw:1,
  lb:[{al:AT(5,10),as:{z:[13,10,7]}},{al:AT(5,20),as:{z:[13,20,7]}},{al:AT(5,30),as:{z:[13,30,7]}}],
  db:[{al:ACROSS(0,10),as:{z:[26,6,7]}},{al:ACROSS(1,10),as:{z:[26,34,7]}},{al:AT(15,14),as:{z:[24,14,7]}},{al:AT(15,26),as:{z:[24,26,7]}}]},
 /* ---- blitzes (v1.30): who rushes is in the as:null entries ---- */
 {id:'b1',name:'COVER 1 BLITZ',tx:'The mildest blitz: a small edge on runs.',best:'5 rush, man behind one safety',hi:1,dbw:.9,lbw:.3,
  lb:[{al:AT(4.5,11),as:{m:3}},{al:AT(2.5,20),as:null},{al:AT(4.5,26),as:{z:[8,22,7]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 {id:'fz',name:'FIRE ZONE',tx:'Good on runs, more turnovers, safer than man blitzes.',best:'Zone blitz: 5 rush, 3 deep',hi:1,dbw:1.1,lbw:.3,
  lb:[{al:AT(2.5,14),as:null},{al:AT(4.5,17),as:{z:[8,13,7]}},{al:AT(4.5,24),as:{z:[8,26,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:ACROSS(2,5),as:{z:[7,31,7]}},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'six',name:'6-MAN PRESSURE',tx:'Strong on runs, many turnovers, risky on big plays.',best:'6 rushers, risky vs quick throws',hi:1,dbw:1,lbw:.25,
  lb:[{al:AT(2.5,14),as:null},{al:AT(4.5,20),as:{m:3}},{al:AT(2.5,26),as:null}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 /* v1.57: CORNER BLITZ was removed: a corner or deep safety no longer blitzes straight from the secondary. A back that does blitz (SAFETY BLITZ, 46 BEAR) lines up at linebacker depth and never disguises. */
 {id:'sb',name:'SAFETY BLITZ',tx:'A modest edge on runs, some turnovers, fewer FG.',best:'A safety rushes for quick pressure',hi:1,dbw:1,lbw:.3,
  lb:[{al:AT(4.5,9),as:{z:[7,9,7]}},{al:AT(4.5,20),as:{z:[9,20,6]}},{al:AT(4.5,31),as:{z:[7,31,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:AT(5,24),as:null},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'bear',name:'46 BEAR',tx:'The run stopper. Six at the line.',best:'Crowds the line to stop the run',hi:0,dbw:1.2,lbw:.1,
  lb:[{al:AT(4,12),as:{m:3}},{al:AT(2.5,18),as:null},{al:AT(4.5,26),as:{z:[10,22,8]}}],
  db:[{al:ACROSS(0,6.5),as:{m:0}},{al:ACROSS(1,6.5),as:{m:1}},{al:AT(2.5,23),as:null},{al:ACROSS(2,6.5),as:{m:2}}]}];
/* ===== v3.07: ONE LIST OF 11 PLAYERS per scheme (d.p = [{r:'DL'|'LB'|'DB',al,as}]). The role sets the sprite and the stance only; any role can rush (as:null), cover a receiver, drop into a zone or play a deep zone. The 14 originals convert one for one: their 4 linemen become 4 DL entries at the old FM spots with as:null; lb and db carry over. G.dl, G.lb and G.db stay arrays but their lengths follow the scheme (fitRoster). BASIC = the 14 originals, ADVANCED = all 43 (S.dfx). ===== */
for(const d of DEFD){d.fam=DC_FAM[d.id];d.p=[...FM.dl.map(y=>({r:'DL',al:AT(FM.dlx,y),as:null})),...d.lb.map(s=>({r:'LB',al:s.al,as:s.as})),...d.db.map(s=>({r:'DB',al:s.al,as:s.as}))]}
/*DEF43 BEGIN*/const DEF43_SRC="### tite: 3-3-5 TITE, COVER 3\nfam Z · tilt like c3 · mirror by strength\nWHAT: Three down linemen pinch the guards, three linebackers stack behind them, and five defensive backs cover. Rushes 3 and drops 8.\nBEST: Spread and empty sets, passing downs.\nWEAK: Power runs at the edge of a 3-man line.\nDL x1.3 dy+0 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+4.5 : rush\nLB x4.5 dy-4.5 : zone d7 dy-5 w5\nLB x6 dy+0 : man RB\nLB x4.5 dy+5 : zone d7 dy+7 w5\nDB x5 dy-8.5 : zone d6 dy-10 w5\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+4 : deep d19 y20 w8\n\n### okie1: 3-4 OKIE, COVER 1\nfam M · tilt like c1 · numbers like bear · mirror by strength\nWHAT: A nose and two 5-technique ends. Both outside linebackers stand up on the edge and rush, and the inside linebackers take the RB and TE in man.\nBEST: TE sets and runs between the tackles.\nWEAK: Empty and trips: a linebacker ends up on a slot.\nDL x1.3 dy+0 : rush\nDL x1.3 dy-6.8 : rush\nDL x1.3 dy+6.8 : rush\nLB x1.5 dy+9.5 : rush\nLB x1.5 dy-9 : rush\nLB x4.5 dy-3 : man RB\nLB x4.5 dy+4 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### mint6: MINT FRONT, COVER 6 BY HASH\nfam Z · tilt like c6 · mirror by field\nWHAT: Nose plus two 4i tackles, with an edge rusher to the short side. Quarters to the wide side where the trips are, and Cover 2 to the short side.\nBEST: Trips and 3x1 sets to the field, deep shots.\nWEAK: Runs into the short side: the corner sits in the flat.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x1.5 dy-8.5 : rush\nLB x4.5 dy-2.5 : zone d7 dy-3 w5\nLB x4.5 dy+4.5 : zone d7 dy+6 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 dy+14 : deep d18 y35 w6\nDB x11 dy+12 : deep d18 y26 w6\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x12 dy-6 : deep d19 y9 w9\n\n### mable: NICKEL 4-2-5, COVER 3 MABLE\nfam Z · tilt like c3 · mirror by strength\nWHAT: Against trips the short-side corner plays the lone receiver man to man. The other seven play 3-deep match on the trips side: three cover three.\nBEST: Trips, especially to the field.\nWEAK: An isolated star receiver beats the corner alone.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : zone d6 dy-5 w6\nLB x4.5 dy+2 : zone d7 dy+2 w5\nDB x7 over W#1 : man W#1\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x6 dy+10.5 : zone d8 dy+10 w5\nDB x8 dy+14 : deep d19 y34 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### lurk: COVER 1 ROBBER (LURK)\nfam M · tilt like c1 · mirror by strength\nWHAT: Man on all five receivers with one deep safety. The Mike sits low in the middle at 9 yards and jumps crossing routes.\nBEST: Mesh, shallow and dig routes over the middle.\nWEAK: Double moves: only one safety is deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3 : man RB\nLB x6 dy+1 : zone d9 dy+2 w5\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### banjo: COVER 1 BANJO VS BUNCH\nfam M · tilt like c1 · mirror by strength\nWHAT: Three defenders face the bunch and switch on release: one takes the first man out, one the first man in, one the deepest. No one chases through a rub.\nBEST: Bunch, stacks and tight trips.\nWEAK: Takes time to read. A fast in/out pair can get both open.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3 : man RB\nLB x5 dy+3 : zone d8 dy+3 w5\nDB x7 over W#1 : man W#1\nDB x6 dy+14 : banjo S#1\nDB x6 dy+11 : banjo S#3\nDB x9 dy+14 : banjo S#2\nDB x13 dy+7 : deep d20 y22 w10\n\n### creep: CREEPER (SIMULATED PRESSURE)\nfam P · tilt like fz · numbers like c3 · mirror by strength\nWHAT: Still a 4-man rush, but the nickel blitzes from the slot and the short-side end drops into the flat. The QB sees pressure and the hot throw is covered.\nBEST: Quick throws and hot reads against the blitz.\nWEAK: A back who picks up the blitzer.\nDL x1.3 dy-7.2 : zone d5 dy-9 w5\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3.5 : zone d7 dy-3 w5\nLB x4.5 dy+4 : zone d7 dy+5 w5\nDB x2 dy+14 : rush\nDB x6 dy+10 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### drop8: DIME DROP 8, COVER 3\nfam Z · tilt like c3 · mirror by strength\nWHAT: Three rush and eight drop: three deep, five underneath spread across the field so every window has a defender in it.\nBEST: Empty sets and 3rd and long.\nWEAK: Runs and draws. A good QB gets time.\nDL x1.3 dy-3 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+3 : rush\nLB x5 dy-3 : zone d7 dy-3 w5\nLB x6 dy+4 : zone d8 dy+4 w5\nDB x5 dy-8 : zone d6 dy-10 w5\nDB x5 dy+12 : zone d7 dy+11 w5\nDB x5 dy+14 : zone d6 dy+14 w5\nDB x8 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x13 dy+5 : deep d19 y20 w8\n\n### under: 4-3 UNDER, COVER 3 SKY\nfam Z · tilt like c3 · mirror by strength\nWHAT: The Sam linebacker stands on the line outside the tight end, so runs to that side meet an extra man. The strong safety rolls down behind him. Three play deep, four underneath.\nBEST: TE, 2-TE and unbalanced lines.\nWEAK: Four verticals: only three deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-2.2 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+6.2 : rush\nLB x1.5 dy+10 : zone d6 dy+14 w6\nLB x4.5 dy+4 : zone d7 dy+4 w5\nLB x4.5 dy-2.5 : zone d6 dy-8 w6\nDB x6 dy+9 : zone d8 dy+9 w5\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### firex: FIRE X, END DROPS (ZONE BLITZ)\nfam P · tilt like fz · mirror by strength\nWHAT: Mike and Will cross through the A and B gaps while the short-side end drops into the flat. Five rush, with Cover 3 behind: three deep and three under.\nBEST: Hot throws to the short side, and runs inside.\nWEAK: A quick seam to the field after the Sam has left the hook.\nDL x1.3 dy-7.2 : zone d6 dy-7 w7\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : rush\nLB x4.5 dy+0 : rush\nLB x4.5 dy+6 : zone d7 dy+3 w7\nDB x6 dy+12 : zone d6 dy+12 w7\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+4 : deep d19 y20 w8\n\n### mug: DOUBLE A-GAP MUG, TACKLE DROP\nfam P · tilt like b1 · mirror by strength\nWHAT: Both linebackers stand in the A gaps, so six show at the line. Both muggers rush, five in all, so the RB and the TE are the hot reads. A tackle drops into the hole under the slants. Cover 1 behind.\nBEST: Runs, and protections that must block six: the QB has to guess.\nWEAK: A quick throw over the dropping tackle, to a seam.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3.8 : zone d6 dy+1 w4\nDL x1.3 dy+3.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### bfire: BOUNDARY FIRE, FIELD END DROPS\nfam P · tilt like fz · mirror by strength\nWHAT: Pressure comes from the short side, away from trips: the Will and the boundary safety blitz. The field end drops under the trips to wall off the inside receiver. Cover 3 behind.\nBEST: Runs, and trips to the field with the RB blocking the wrong way.\nWEAK: A quick throw to the lone receiver on the short side.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : zone d6 dy+10 w5\nLB x4.5 dy-4 : rush\nLB x4.5 dy+2 : zone d7 dy+2 w5\nDB x4 dy-8.5 : rush\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### gl62: GOAL LINE 6-2, COVER 0\nfam B · tilt like bear · mirror by strength · goal line · short yardage / goal line only for the AI\nWHAT: Six down linemen fill every gap from tight end to tight end, so no blocker is free to climb. Two linebackers and three backs play man with no safety: the end zone is the deep help.\nBEST: Runs and QB sneaks from inside the 3.\nWEAK: Play-action to a tight end or the wing in the flat.\nDL x1.3 dy-9.2 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy-1.5 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+9.2 : rush\nLB x3 dy-5.5 : man W#2\nLB x3.5 dy+1 : man RB\nDB x3 over W#1 : man W#1\nDB x3.5 over S#1 : man S#1\nDB x4.5 over S#2 : man S#2\n\n### gap8: GAP-8, 7 DOWN, SHORT YARDAGE\nfam B · tilt like bear · mirror by strength · short yardage / goal line only for the AI\nWHAT: Seven on the ball: every gap plus both edges. The end over the right tight end is a green dog: he rushes if the TE blocks and covers him if he releases. Two linebackers fill and take the TE left and the RB.\nBEST: 4th and 1 and 3rd and 1 runs, anywhere on the field.\nWEAK: Any pass that gets past the line: there is no deep help at all.\nDL x1.3 dy-9.2 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy-1.5 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+9.2 : greendog S#2\nDL x1.3 dy+13 : rush\nLB x3 dy-5.5 : man W#2\nLB x3.5 dy+1 : man RB\nDB x3 over W#1 : man W#1\nDB x4 over S#1 : man S#1\n\n### sky: COVER 3 SKY, BY HASH\nfam Z · tilt like c3 · mirror by field\nWHAT: The strong safety rolls down to the field, the wide side picked from the hash. The four underneath zones are set on the receivers, not on fixed spots. The boundary corner stays deep.\nBEST: Every 2x2 set, with the ball on either hash.\nWEAK: Four verticals: only three deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-7 : zone d6 dy-9 w6\nLB x4.5 dy-2 : zone d7 dy-2 w5\nLB x4.5 dy+4 : zone d7 dy+7 w5\nDB x6 dy+13 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### t2mint: TAMPA 2 FROM A MINT FRONT\nfam Z · tilt like t2 · mirror by strength\nWHAT: Three down linemen with a standing edge rusher, still 4 rush. The Mike runs the deep middle. A nickel takes the slot side of the trips, so the curl zones match the receivers.\nBEST: Trips and seam routes.\nWEAK: Runs at the 3-man interior.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x1.5 dy-8.5 : rush\nLB x4.5 dy-3 : zone d7 dy-3 w5\nLB x4.5 dy+2 : deep d18 y20 w6\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x5 dy-12 : zone d5 dy-10 w6\nDB x5 dy+14 : zone d5 dy+14 w6\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### c4solo: COVER 4, SOLO VS TRIPS\nfam Z · tilt like c4 · mirror by strength\nWHAT: Against 3x1 the corner on the lone receiver's side goes man (Solo). The backside safety swings over to the third receiver in the trips. The field side keeps quarters.\nBEST: Trips, where Cover 4 was outnumbered.\nWEAK: A great single receiver against the corner alone.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : zone d7 dy-4 w6\nLB x4.5 dy+2 : zone d7 dy+4 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 over W#1 : man W#1\nDB x10 dy-3 : zone d14 dy+6 w6\nDB x8 dy+14 : deep d18 y35 w6\nDB x9 dy+12 : deep d18 y27 w6\n\n### c0mug: 0 BLITZ, A-GAP MUG\nfam P · tilt like c0 · mirror by strength\nWHAT: Both LBs stand in the A gaps and six rush. Every receiver has a man named by where he stands, and a safety walks down on the RB. No one leaves the rush to find the TE.\nBEST: Runs and quick timing throws that must be blocked.\nWEAK: Any receiver who beats his man: there is no help.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3.8 : rush\nDL x1.3 dy+3.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x5 over RB : man RB\nDB x5 over W#1 : man W#1\nDB x5 over S#1 : man S#1\nDB x5 over S#2 : man S#2\nDB x5 over W#2 : man W#2\n\n### c2d8: COVER 2, 3-DOWN DROP 8\nfam Z · tilt like c2 · mirror by strength\nWHAT: Three linemen rush and eight drop: two deep halves with six underneath. Every short window has a defender in it.\nBEST: 3rd and long and quick passing teams.\nWEAK: Runs and a QB with time.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x4.5 dy-5.5 : zone d7 dy-5 w5\nLB x5 dy+0 : zone d8 dy+1 w5\nLB x4.5 dy+6 : zone d7 dy+7 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x5 dy+14 : zone d5 dy+14 w5\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### 2mrat: 2-MAN RAT\nfam M · tilt like c2m · mirror by strength\nWHAT: A tackle drops into the middle as a rat. The other five take all five receivers by position, with two deep. Crossing routes and QB runs run into him.\nBEST: Mesh, shallow and scrambling QBs.\nWEAK: A 3-man rush gives the QB time to wait.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : zone d5 dy+0 w4\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-5 : man W#2\nLB x4.5 dy-1.5 : man RB\nDB x6 over W#1 : man W#1\nDB x6 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### c6hash: COVER 6 THAT FOLLOWS THE HASH\nfam Z · tilt like c6 · mirror by field\nWHAT: Quarters go to the wide side and Cover 2 to the short side, wherever the ball is. Here the ball is on the RIGHT hash, so the quarters side flips to the left, where the trips are.\nBEST: Trips into the wide side.\nWEAK: Runs into the short side.\nDL x1.3 dy+9 : rush\nDL x1.3 dy+1.2 : rush\nDL x1.3 dy-1.8 : rush\nDL x1.3 dy-7.2 : rush\nLB x4.5 dy+4 : zone d7 dy+5 w5\nLB x4.5 dy-2 : zone d7 dy-3 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 dy+14 : deep d18 y35 w6\nDB x11 dy+12 : deep d18 y26 w6\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x12 dy-6 : deep d19 y9 w9\n\n### pvspy: PREVENT, END SPIES\nfam V · tilt like pv · mirror by strength\nWHAT: Three rush. One end drops to 5 yards in the middle to stop draws and QB scrambles. The rest stay deep, as before.\nBEST: Protecting a late lead.\nWEAK: Takes even longer to get a sack.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : zone d5 dy+0 w4\nLB x5 dy-5 : zone d13 dy-5 w7\nLB x5 dy+5 : zone d13 dy+5 w7\nLB x5 dy+14 : zone d13 dy+14 w7\nDB x10 dy-12 : deep d24 y6 w7\nDB x10 dy+14 : deep d24 y34 w7\nDB x15 dy-1 : deep d22 y14 w7\nDB x15 dy+11 : deep d22 y26 w7\n\n### b1drop: COVER 1 BLITZ, END DROPS\nfam P · tilt like b1 · mirror by strength\nWHAT: Both inside LBs blitz. The short-side end drops and takes the RB, and the Sam takes the TE. Five rush, still Cover 1, with nobody left in a zone.\nBEST: Runs, and teams that block the RB on blitzes. Forces turnovers.\nWEAK: The RB beating a lineman in space.\nDL x1.3 dy-7.2 : man RB\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : rush\nLB x4.5 dy+1 : rush\nLB x4.5 dy+6 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### fzdrop: FIRE ZONE, END DROPS\nfam P · tilt like fz · mirror by strength\nWHAT: The nickel blitzes from the field slot and the Will from the B gap. The field end drops into the middle hook. Five rush, three deep and three under.\nBEST: Hot throws to the slot, and runs.\nWEAK: A quick out to the slot whose man blitzed.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : zone d6 dy+4 w5\nLB x4.5 dy-3 : rush\nLB x4.5 dy-5 : zone d6 dy-9 w6\nDB x2 dy+14 : rush\nDB x6 dy+12 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### sixrb: 6 SHOW, TACKLE ON THE RB\nfam P · tilt like six · mirror by strength\nWHAT: Six show at the line with both LBs in the A gaps. One tackle drops: he takes the RB if he releases, or rats if he stays in. Five rush with one deep.\nBEST: Runs, and max-protection teams that keep 6 in for 5 rushers.\nWEAK: A screen to the RB if the tackle is slow.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3 : man RB\nDL x1.3 dy+3 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### sbdrop: SAFETY BLITZ, END DROPS\nfam P · tilt like sb · mirror by strength\nWHAT: The short-side safety blitzes off the edge, away from the trips. The end on that side drops into the flat he left. Cover 3 behind.\nBEST: Runs, and trips to the field. Forces turnovers.\nWEAK: A quick throw to the backside receiver.\nDL x1.3 dy-7.2 : zone d6 dy-9 w5\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-3 : zone d7 dy-3 w5\nLB x4.5 dy+3 : zone d7 dy+5 w5\nDB x4 dy-10 : rush\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### bear2: BEAR FRONT THAT SLIDES TO STRENGTH\nfam B · tilt like bear · mirror by strength\nWHAT: The front covers the center and both guards, then slides with the offense: here it moves one gap toward the extra tackle. A LB stands on the line on the strong side; the SS covers the weak side's #2. Cover 0.\nBEST: Unbalanced lines and power runs.\nWEAK: Any route that beats man coverage.\nDL x1.3 dy-4 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+7.5 : rush\nLB x1.8 dy+10.3 : rush\nLB x4 dy+0 : man RB\nLB x4.5 dy+12 : man S#3\nDB x6 over W#2 : man W#2\nDB x6.5 over S#2 : man S#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\n";/*DEF43 END*/
/* the new schemes (data: claude/pixel-pigskin-defense-43-schemes.md). al: dy = yards across from the BALL, mirrored to the strong side (or the field side); over = across from a receiver named by where he stands (S#1 = the strong side's outside receiver, W#1 the weak side's, RB = a back 4 or more yards deep). as: man / banjo / greendog name a receiver; zr = an underneath zone (depth, dy from the ball, half width); dp = a deep zone at an ABSOLUTE spot (y mirrors as 40-y). */
function dfParse(src){
 const out=[];
 for(const blk of src.split(/^### /m).slice(1)){
  const L=blk.split('\n'),h=L[0].match(/^(\w+): (.+)$/),meta=L[1],id=h[1],like=meta.match(/tilt like (\w+)/)[1],o=DEFD.find(d=>d.id===like);
  const P=[],names=new Set();let what='',best='',weak='';
  for(const ln of L.slice(2)){
   if(ln.startsWith('WHAT: ')){what=ln.slice(6);continue}if(ln.startsWith('BEST: ')){best=ln.slice(6);continue}if(ln.startsWith('WEAK: ')){weak=ln.slice(6);continue}
   const m=ln.match(/^(DL|LB|DB) x([\d.]+) (?:dy([+-][\d.]+)|over ([SW]#\d|RB)) : (.+)$/);if(!m)continue;
   const x=+m[2],dy=m[3]!=null?+m[3]:null,nm=m[4]||null,j=m[5];let as=null,q;
   if(j==='rush')as=null;
   else if(q=j.match(/^man (\S+)$/)){as={mn:q[1]};names.add(q[1])}
   else if(q=j.match(/^banjo (\S+)$/)){as={bj:q[1]};names.add(q[1])}
   else if(q=j.match(/^greendog (\S+)$/)){as={gd:q[1]};names.add(q[1])}
   else if(q=j.match(/^zone d([\d.]+) dy([+-][\d.]+) w([\d.]+)$/))as={zr:[+q[1],+q[2],+q[3]]};
   else if(q=j.match(/^deep d([\d.]+) y([\d.]+) w([\d.]+)$/))as={dp:[+q[1],+q[2],+q[3]]};
   if(nm)names.add(nm);
   P.push({r:m[1],al:nm?((l,R,b,X)=>({x:l+x,y:R[X.ix(nm)].y})):((l,R,b,X)=>({x:l+x,y:X.by+X.dir*dy})),as})}
  const nums=(meta.match(/numbers like (\w+)/)||[])[1]||like;   /* v4.83 (Bots #191): 'numbers like X' = the THEIR DRIVE numbers (DC_T row, the BOOK 'Good vs' tag) when they differ from the scheme it plays like */
  const d={id,name:h[2],fam:meta.match(/^fam (\w)/)[1],like,nums,mir:/mirror by field/.test(meta)?'F':'S',sy:/short yardage/.test(meta),nw:1,names:[...names],
   tx:best,what,best,weak,hi:o.hi,dbw:o.dbw,lbw:o.lbw,p:P};
  if(o.w)d.w=o.w;
  d.lb=P.filter(s=>s.r==='LB');d.db=P.filter(s=>s.r==='DB');out.push(d)}
 return out}
for(const d of dfParse(DEF43_SRC)){DEFD.push(d);DC_FAM[d.id]=d.fam;if(DC_T[d.nums])DC_T[d.id]=DC_T[d.nums]}
/* v3.26 (owner, Dec 10): NOSE RAT (rat1) and COVER 1 RAT (c1rat) are cut from ADVANCED (their blocks are deleted from DEF43_SRC / df43.txt). A saved value that still names one (a last call, a league or replay row, a forced scheme) is read as COVER 1. */
/* v3.30: FIRE X and MUG keep their fifth rusher: the v1.62 pickup no longer pulls a blitzer off the rush for the tight end (he is the hot read) */
const KEEP5=['firex','mug'];
const DEF_RETIRED={rat1:'c1',c1rat:'c1'},defId0=id=>(id&&DEF_RETIRED[id])||id,defId=id=>{id=defId0(id);try{return dfxAdv()?pxDef(id):dfBasicId(id)}catch(e){return id}};   /* v4.05: in BASIC an old or ADVANCED id reads as its BASIC card */
const DC_LIKE={},DC_NUMS={};for(const d of DEFD)if(d.nw){DC_LIKE[d.id]=d.like;DC_NUMS[d.id]=d.nums}   /* v4.83: DC_NUMS = the classic id whose THEIR DRIVE numbers it uses (league drives) */
/* v4.05 BASIC 15 (bulletin #41; claude/pixel-pigskin-prompt-basic-15.md, claude/pixel-pigskin-defense-menu-review.md): BASIC is 15 real choices, in this order.
   COVER 2 plays as TAMPA 2 and FIRE ZONE as SAFETY BLITZ half the time (DEF_VAR, dfVar, seeded); 6 SHOW, TAMPA 2 and SAFETY BLITZ leave the BASIC list (ADVANCED unchanged).
   Old ids read in BASIC: t2 -> c2, sb -> fz, six -> c0, an ADVANCED-only id -> its BASIC card through its 'like' chain (dfBasicId). */
const DEF_BASIC_IDS=['c2','fz','c4','c6','c3','under','drop8','c1','c2m','2mrat','b1','c0','bear','gl62','pv'];
const DEF_BASIC=DEF_BASIC_IDS.map(id=>DEFD.find(d=>d.id===id)).filter(Boolean);
/* v4.06 (bulletin #41, the 2:00 PM additions): more cards have variants, with weights; the two rats cut in v3.26 come back as COVER 1 variants ONLY (DEF_VONLY: no card in BASIC
   or ADVANCED; their blocks from backups\v3.26 df43.txt). BEAR's SLIDE BEAR (bear2) is only for unbalanced lines, which the game doesn't have, so BEAR plays as BEAR. */
const DEFVAR_SRC="### c1rat: COVER 1 RAT\nfam M \u00b7 tilt like c1 \u00b7 mirror by strength\nWHAT: A tackle drops to 5 yards in the middle as a rat, and the Mike blitzes in his place, so it is still a 4-man rush. The Will takes the RB and the Sam takes the TE, both by man.\nBEST: Crossers and QB scrambles, the weak spots of Cover 1.\nWEAK: A slant inside a corner while the rat watches the QB.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : zone d5 dy+0 w4\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : man RB\nLB x4.5 dy+1 : rush\nLB x4.5 dy+6 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### rat1: NOSE RAT, COVER 1\nfam M \u00b7 tilt like c1 \u00b7 mirror by strength\nWHAT: The nose backs out at the snap and sits in the middle at 5 yards as a rat: he spies the QB and takes away the quick inside throw. Both edges and both ends rush, and five cover man.\nBEST: Empty sets and a running QB.\nWEAK: A fast inside receiver beating his man over the top.\nDL x1.3 dy-6.8 : rush\nDL x1.3 dy+0 : zone d5 dy+0 w4\nDL x1.3 dy+6.8 : rush\nLB x1.5 dy-9 : rush\nLB x1.5 dy+9 : rush\nLB x5 dy-6 : man W#2\nLB x5 dy+14 : man S#2\nDB x6 over S#3 : man S#3\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+5 : deep d20 y20 w10\n";
const DEF_VONLY=dfParse(DEFVAR_SRC);for(const d of DEF_VONLY){DC_FAM[d.id]=d.fam;if(DC_T[d.nums])DC_T[d.id]=DC_T[d.nums]}
const DEF_VAR={c2:[['c2',50],['t2',50]],fz:[['fz',50],['sb',50]],c1:[['c1',40],['c1rat',15],['rat1',15],['lurk',15],['okie1',15]],c6:[['c6',50],['c6hash',25],['mint6',25]],
 b1:[['b1',60],['b1drop',40]],c0:[['c0',60],['c0mug',40]],gl62:[['gl62',50],['gap8',50]]};
const DEF_VNAME={c4solo:'SOLO',sky:'SKY',t2:'TAMPA 2',sb:'SAFETY BLITZ',c1rat:'COVER 1 RAT',rat1:'NOSE RAT',lurk:'ROBBER',okie1:'OKIE',c6hash:'COVER 6 BY HASH',mint6:'MINT',b1drop:'END DROPS',c0mug:'MUG',gap8:'GAP-8'};
const DEF_BMAP={t2:'c2',sb:'fz',six:'c0',c1rat:'c1',rat1:'c1',lurk:'c1',okie1:'c1',c6hash:'c6',mint6:'c6',b1drop:'b1',c0mug:'c0',gap8:'gl62',bear2:'bear'};
const dfScheme=id=>DEFD.find(x=>x.id===id)||DEF_VONLY.find(x=>x.id===id);
function dfBasicId(id){if(!id)return id;for(let k=0;k<5;k++){if(DEF_BASIC_IDS.includes(id))return id;const n=DEF_BMAP[id]||DC_LIKE[id];if(!n)return id;id=n}return id}
/* the version a BASIC card plays this snap, by DEF_VAR's weights from G.rs (one draw, only for a card with variants; v4.05 had COVER 2 / TAMPA 2 and FIRE ZONE / SAFETY BLITZ only). The version is the TAMPA 2 / SAFETY BLITZ scheme with the card's
   name in front ("COVER 2 (TAMPA 2)") and .card = the card's id; the computer's choice and the books count the card. ADVANCED and other cards: unchanged, no draw. */
/* #859 (the owner, Dec 30) GRIDIRON, both playbooks: COVER 3 plays as SKY BY HASH some of the time, drawn as the BASIC cards' versions are; COVER 4 plays SOLO whenever three men stand on one side (dfTrips, from alignDef, so a new
   formation at the line counts too; no draw). Their own cards are gone there (NW_DEF): an old call, note or save reads as COVER 3 / COVER 4. PIXEL has its own list (PX_DEF) and none of this; nor has the quiz, whose answers were measured on the plain ones. */
const DEF_VARN={c3:[['c3',70],['sky',30]]},NW_DEF=new Map([['c4solo','c4'],['sky','c3']]),dfQuiz=()=>{try{return typeof QPX!=='undefined'&&!!QPX.quizOn()}catch(e){return false}};
const dfNew=()=>pxNew()&&!dfQuiz();
function dfVarOf(d,id){const b=dfScheme(id),c=d.card?DEFD.find(x=>x.id===d.card)||d:d;if(!b)return d;const v=Object.create(b);v.name=c.name+' ('+(DEF_VNAME[id]||b.name)+')';v.card=c.id;return v}
function dfTrips(){if(!G||!G.def||!G.recs||(G.def.card||G.def.id)!=='c4'||!dfNew())return false;const o=G.def,X=defCtx(G.recs,G.los,BD(),null),want=X.S.length>=3?'c4solo':'c4';if(o.id===want)return false;
 G.def=want==='c4'?DEFD.find(x=>x.id==='c4'):dfVarOf(o,want);if(!G.look||G.look===o||G.look.id===o.id)G.look=G.def;return true}
function dfVar(d){try{const w=PIQ.version(d);if(w)return w;const L=d&&(!dfxAdv()&&DEF_VAR[d.id]||DEF_VAR.c2&&DEF_VARN[d.id]&&dfNew()&&DEF_VARN[d.id]);   /* DEF_VAR is empty while PRACTICE's VARY is off (trnVaryOff) */
 if(!L)return d;let t=0;for(const e of L)t+=e[1];let r=grn()*t,id=L[0][0];for(const e of L){r-=e[1];if(r<0){id=e[0];break}}
 if(id===d.id)return d;const b=dfScheme(id);if(!b)return d;const v=Object.create(b);v.name=d.name+' ('+(DEF_VNAME[id]||b.name)+')';v.card=d.id;return v}catch(e){return d}}
/* the active set: BASIC (DEF_BASIC, 15 since v4.05; the 14 originals before) or ADVANCED (all 41). Online games always use BASIC. */
const dfxAdv=()=>{try{return!!S&&S.dfx==='advanced'&&!OL.on}catch(e){return false}};
/* v6.59 (#839, the owner) DEFENSES NOT ON PIXEL FOR NOW: id -> the one an old call, note or save that names it gets there. Only their own ADVANCED cards go: a BASIC card still plays its versions (DEF_VAR). GRIDIRON keeps them all. A defense comes back by deleting it here. */
const PX_DEF=new Map(Object.entries({tite:'c3',c4solo:'c4',c2d8:'c2',banjo:'c1',sky:'c3',t2mint:'t2',b1drop:'b1',mug:'b1',c0mug:'c0',mint6:'c6',okie1:'c1',c6hash:'c6',sbdrop:'sb',fzdrop:'fz',firex:'fz',sixrb:'six',bear2:'bear',pvspy:'pv',gap8:'gl62'}));
const DEFD_PX=DEFD.filter(d=>!PX_DEF.has(d.id)),DEFD_NW=DEFD.filter(d=>!NW_DEF.has(d.id)),pxDef=id=>{if(pxNew())return NW_DEF.has(id)&&!dfQuiz()?NW_DEF.get(id):id;return PX_DEF.has(id)?PX_DEF.get(id):id};
const dfAll=()=>pxNew()?dfQuiz()?DEFD:DEFD_NW:DEFD_PX;   /* every defense there is on this engine */
const DFA=()=>dfxAdv()?dfAll():DEF_BASIC;
const dfPers=d=>{const n={DL:0,LB:0,DB:0};for(const s of d.p)n[s.r]++;return n.DL+'-'+n.LB+'-'+n.DB};
const dfRush=d=>d.p.filter(s=>!s.as).length;
/* who is who: the receivers named by where they stand (S#1 the strong side's outside receiver, S#2 the next one in, W#1, W#2 the same on the weak side, RB a back 4 or more yards behind the line), the strong side (more receivers, the TE counts; a tie goes to the field side; ball in the middle and a tie = the right), and dir = +1 or -1, the way "+dy" points (the strong side, or the field side for a "mirror by field" scheme). R = the five receivers {x,y} (x absolute or from the line with l = 0), bd = the hash shift. */
function defCtx(R,l,bd,D){
 const by=20+bd;let rb=-1;
 if(R[3]&&l-R[3].x>=4)rb=3;else for(let i=0;i<R.length;i++)if(l-R[i].x>=4){rb=i;break}
 const P=[],N=[];R.forEach((r,i)=>{if(i!==rb)(r.y>=by?P:N).push(i)});
 const srt=a=>a.sort((p,q)=>Math.abs(R[q].y-by)-Math.abs(R[p].y-by)||p-q);srt(P);srt(N);
 const fd=bd>0?-1:bd<0?1:0,st=P.length>N.length?1:N.length>P.length?-1:((D&&(D.id==='bear2'||D.id==='under')&&R[4]&&rb!==4?(R[4].y>=by?1:-1):0)||fd||1)   /* v3.64 BALANCE 11 change 2: 46 BEAR 2 on a balanced set sets its strength to the TE's side; #883: UNDER too, its Sam stands by the tight end */,dir=D&&D.mir==='F'&&fd?fd:st,S=st>0?P:N,W=st>0?N:P,map={};
 const has=nm=>{if(nm==='RB')return rb>=0?rb:null;const m=nm.match(/^([SW])#(\d)$/);if(!m)return null;const v=(m[1]==='S'?S:W)[+m[2]-1];return v==null?null:v};
 const nms=(D&&D.names)||[];for(const nm of nms){const v=has(nm);if(v!=null)map[nm]=v}
 const used=new Set(Object.values(map)),spare=[0,1,2,3,4].filter(i=>i<R.length&&!used.has(i)).sort((p,q)=>(p===rb)-(q===rb)||Math.abs(R[q].y-by)-Math.abs(R[p].y-by)||p-q);
 for(const nm of nms)if(map[nm]==null)map[nm]=spare.length?spare.shift():(rb>=0?rb:3);
 const ix=nm=>{if(map[nm]!=null)return map[nm];const v=has(nm);return v!=null?v:(rb>=0?rb:3)};
 return{by,dir,st,rb,S,W,ix}}
/* the roster follows the scheme: DL 3 to 7, 11 in all (BASIC schemes are 4-3-4, so nothing changes there) */
function fitRoster(D){
 if(!D||!D.p||!G)return;
 const n={DL:0,LB:0,DB:0};for(const s of D.p)n[s.r]++;
 const arr={DL:G.dl,LB:G.lb,DB:G.db},side=G.dfo?'me':'op';let ch=false;
 for(const k of['DL','LB','DB']){const a=arr[k];while(a.length>n[k]){a.pop();ch=true}
  while(a.length<n[k]){const e=mk(k,Math.min(G.los+4,109),20);dress(e,side,a.length);a.push(e);ch=true}}
 if(ch)G.defs=[...G.dl,...G.lb,...G.db]}
/* a new scheme can ask for two defenders on one spot (a dy far past the sideline clamps): push them apart across the field until every pair is a yard apart */
function sepDef(a){
 for(let it=0;it<60;it++){let mv=false;
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
   if(d>=1.52)continue;mv=true;const g=(1.56-d)/2+.02,sg=Math.abs(dy)<1e-6?(j%2?1:-1):(dy>0?1:-1);
   p.y=clamp(p.y-sg*g,1.5,38.5);q.y=clamp(q.y+sg*g,1.5,38.5)}
  if(!mv)break}
 for(const d of a){d.x0=d.x;d.y0=d.y}}
/* v3.13 PROTECTION counts rushers against blockers (the owner's rock-paper-scissors goal, claude/pixel-pigskin-counter-chart.md). blockers = the 5 linemen plus any receiver on a block route within 7 yards of the QB (screen blockers out wide do not count); spare = blockers - rushers. A 4-man rush against 5 linemen (spare 1) is 1.0, as before. Equal, or more rushers than blockers: .85 (#732: the one too many is not blocked at all, p2.js rushInit). Each extra blocker adds .1, up to 1.4. RUSHT stays for anything that reads it. */
const PROT={step:.1,max:1.4};
/* v3.16: the receivers protT counts as blockers (a block route within 9.5 yards of the QB; none at all on a screen). protT and blockFree use the same list. */
function protBl(){const by=G.qb?G.qb.y:20,bl=G.recs.filter(r=>r.route==='block'),off=r=>r.yb!=null?r.yb-20:r.y-by;   /* off = how far from the QB as the play is drawn (r.yb, set in setRoutes): a hash start squeezes the short side, and a wide screen blocker pushed to the sideline would look closer than 12 yards */
 return bl.some(r=>Math.abs(off(r))>12)?[]:bl.filter(r=>Math.abs(off(r))<=9.5)}
/* v3.16 (owner, Dec 10): a man defender on a back or tight end who stays in to block is not wasted. BLK_READ seconds after the snap (a read delay) he lets him go and drops to a short hole (BLK_DEP yards past the ball, centered on the ball's y, see blockFree) and plays it as a zone defender (zoneStep). Before the snap he is on his man as normal (the defense cannot know). He never rushes (protT is set at the snap and stays). Only the blockers protT counts: a screen's wide blockers keep their man defender. No random numbers. */
const BLK_READ=.5,BLK_DEP=6,BLK_W=6,BLK_SIDE=3;
function blockFree(p){if(p.bf||p.t<BLK_READ)return;p.bf=1;p.fr=[];
 const fr=[];for(const r of p.pbl||[]){const i=G.cover.findIndex(c=>c[1]===r);if(i<0)continue;fr.push(G.cover[i][0]);G.cover.splice(i,1)}
 /* v3.17: the hole is centered on the ball's y at the snap (G.qb.y: it follows the hash starts) and is not moved toward the blocker. One freed defender takes the center; two take 3 yards to each side of the ball at the same depth (the one lower on the field takes the lower side, so they do not cross). */
 fr.sort((a,b)=>a.y-b.y);const cy=G.qb?G.qb.y:20,off=fr.length===2?[-BLK_SIDE,BLK_SIDE]:fr.map((_,k)=>(k-(fr.length-1)/2)*2*BLK_SIDE);
 fr.forEach((d,k)=>{G.zone.push([d,{dep:BLK_DEP,y:clamp(cy+off[k],2,38),w:BLK_W}]);p.fr.push(d)})}
function protT(){const by=G.qb?G.qb.y:20,rush=G.rush.length,blk=5+protBl().length,sp=blk-rush;   /* v3.15: a blocker counts within 9.5 yards (was 7: the inline TE sits 8.5-9 away); any blocker wider than 12 yards = a screen, no blockers count */return Math.min(PROT.max,1+PROT.step*(Math.max(sp,0)-1))}   /* #834: one rule; even or too few blockers: .9 (was .85 by hand) */
let DEFFORCE=null,LOOKFORCE=null;
/* v2.41: THEIR BLITZ. The defending team's record (styOpp, p4/lg.js) has blitz -1..+1. With blitz 0 (every team without a personality) defLean is exactly 1, the sums and the one random draw are what they were, so seeded games play as before.
   blitz > 0: a scheme that sends an extra rusher (a linebacker or back with as:null) gets weight x(1 + .5 x blitz) (a full blitz team: 1.5x). blitz < 0: a pure zone scheme (no rusher, no man cover) gets x(1 + .5 x |blitz|) (GROUND AND POUND, -.2: 1.1x). */
function defBlitz(){try{const o=typeof styOpp==='function'?styOpp():null;return o&&typeof o.blitz==='number'?o.blitz:0}catch(e){return 0}}
/* v3.07: R = how many rush BEYOND the four down linemen (a 3-man rush is -1), M = how many cover a man (banjo and green dog count), Z = the zone droppers; the originals give the same numbers as before */
function defRMZ(s){if(s.rmz)return s.rmz;let n=0,M=0,Z=0;for(const x of (s.p||[{},{},{},{},...s.lb,...s.db])){if(!x.as)n++;else if(x.as.m!=null||x.as.mn!=null||x.as.bj!=null||x.as.gd!=null)M++;else Z++}return s.rmz={R:n-4,M,Z}}
function defLean(s,b){if(!b)return 1;const{R,M}=defRMZ(s);
 if(b>0)return R>0?1+.5*b:1;return R===0&&M===0?1-.5*b:1}
/* v2.56: THEY NOTICE HOW YOU PLAY. G.mem keeps my last 8 snaps of THIS game as [r,d,name]: r = 'p' pass or 'r' run, d = 1 for a pass whose called play goes MEM_DEEP yards or more past the line, name = the called play (the random call's own play when the call is RANDOM). It rides in the mid-game snapshot (gs.js), never in a save, and a new game starts it empty. Not kept in an online game (OL.on).
   Before each of my snaps pickWeighted leans the family weights by what the last snaps looked like (nothing before the 3rd snap; nothing for a mixed caller):
   t = 0 below 5 of 8 one way, .5 at 5 of 8, 1 at 8 of 8. The favored family gets x(1 + (LV-1) t), LV = 1.1 at level 1 up to 1.6 at level 10 (level 5: 1.32). passes: zone, man and PREVENT; runs: 46 BEAR and the pressure schemes; deep passes: every two-deep scheme (hi 2). The same play 3 of the last 4: the cards that are best against it get x(1 + 1.5 (LV-1)) (1.15 at level 1, 1.9 at level 10) and the next three x(1 + .75 (LV-1)). All of it stacks with the v2.41 blitz lean. The hint line (G.lh) shows at 6 of 8 one way (75% with 6 or 7 snaps kept) or the same play 3 of 4; the same-play line comes first, then deep, pass, run. */
const MEM_N=8,MEM_DEEP=15;
function memAdd(type){try{if(!G||OL.on)return;const cp=callPlay(),n=cp?cp.name:(G.cpt?G.cpt.name:'');
 const m=G.mem||(G.mem=[]);m.push([type==='pass'?'p':'r',type==='pass'&&playDepth()>=MEM_DEEP?1:0,String(n||'').slice(0,24)]);while(m.length>MEM_N)m.shift();
 try{const pl=cp||G.cpt,k=type==='run'?'run':pl?playType(pl):'SHORT',ty=[tnOffType(k)];if(type!=='run'&&pl&&playMax(pl))ty.push('MAX');tnLog(G.tnO||(G.tnO={}),tnSits(tnCtx()),ty);if(type!=='run'&&pl)tnLogP(G.tnO,tnSits(tnCtx()),pl.name);cnSnapO(ty[0],tnSits(tnCtx()),type!=='run'&&pl?pl.name:'')}catch(e){quiet('df:memAdd',e)}   /* v3.96: the coach's note log (cn.js) */   /* v3.88: the tendency book (tn.js) */
 }catch(e){quiet('df:memAdd',e)}}
/* v3.88: the situation of the coming snap, for the tendency book */
function tnCtx(){const hr=G.ot?G.clock:G.clock>G.qLen*2?G.clock-G.qLen*2:G.clock;return{down:G.down,togo:Math.max(0,G.fd-G.los),los:G.los,hr,qLen:G.qLen}}
const tnLv=()=>{try{if(!G||OL.on)return 0;const l=tnLevel(DIFF());return l===1&&rkB()>=RKB.tn2?2:l}catch(e){return 0}};   /* v5.18: the ranked bot's strong read from rkB .4 (rating 700) */
const MEM_BEST={pd:[['c4','c6'],['t2','pv','c2']],ps:[['t2','c3'],['c4','c2','c6']],ru:[['c0','bear','six'],['fz','sb','b1']]};
function memLean(){
 if(!G||OL.on)return null;const m=G.mem;if(!Array.isArray(m)||m.length<3)return null;
 const N=m.length;let P=0,D=0;for(const x of m){if(x[0]==='p')P++;if(x[1])D++}
 const R=N-P,lv=1.1+(DIFF()-1)*.5/9,t=c=>{const p=c/N;return p<.625?0:.5+.5*Math.min(1,(p-.625)/.375)};
 const tp=t(P),tr=t(R),td=t(D);
 let same=null;{const last=m.slice(-4),c={};for(const x of last)if(x[2])c[x[2]]=(c[x[2]]||0)+1;
  for(const n in c)if(c[n]>=3){const mine=last.filter(x=>x[2]===n),pa=mine.filter(x=>x[0]==='p').length,dp=mine.filter(x=>x[1]).length;
   same=pa*2>=mine.length?(dp*2>=pa?MEM_BEST.pd:MEM_BEST.ps):MEM_BEST.ru;break}}
 if(!tp&&!tr&&!td&&!same)return null;
 const f=x=>1+(lv-1)*x,S=1+1.5*(lv-1),S2=1+.75*(lv-1),strong=c=>N>=6&&c/N>=.75;
 let hint=null;
 if(same)hint="THEY'VE SEEN THAT PLAY";else if(strong(D))hint="THEY'RE SITTING DEEP";else if(strong(P))hint="THEY'RE EXPECTING THE PASS";else if(strong(R))hint="THEY'RE EXPECTING THE RUN";
 const mult=s=>{let w=1;const fam=DC_FAM[s.id];
  if(tp&&(fam==='Z'||fam==='M'||fam==='V'))w*=f(tp);
  if(tr&&(fam==='P'||fam==='B'))w*=f(tr);
  if(td&&s.hi>=2)w*=f(td);
  if(same){if(same[0].includes(s.id))w*=S;else if(same[1].includes(s.id))w*=S2}
  return w};
 return{mult,hint}}
/* the schemes the computer may pick right now: the active set, and the goal-line fronts only on 3rd or 4th and 2 or less, or inside their 5 */
const dfSy=()=>!!G&&(G.down>=3&&Math.max(0,G.fd-G.los)<=2||G.los>=95),dfAI=c=>{const sy=dfSy(),rz=!!G&&!G.dfo&&(G.los>=80||COACH.pv&&!!G.recs&&!pvOK(c||dfCtx(false)));return DFA().filter(d=>(!d.sy||sy)&&!(rz&&(d.fam||DC_FAM[d.id])==='V'))};   /* #698, #716: PREVENT guards the field behind it; inside the 20 there is none, whoever picks (level 5 picks by weights and still called it) */
/* v3.13: every pick, at every level, also leans by the SITUATION (defSit: down and distance, the clock and score, what you have called lately): weight x e^(SIT_K x score), the score held to -3..4, so a good call for the spot is a few times likelier and a bad one rarer; nothing is forced. */
const SIT_K=.5;
/* COACH IQ: PREVENT belongs to a lead late in a half with field behind it. Ahead by 3 or less at the end of the game a field goal is enough for the other side, so from the 45 on he plays ordinary defense */
const fgBeats=c=>c.ld>0&&c.ld<=3&&c.los>=45&&(G.half||G.clock<=G.qLen*2);
const pvOK=c=>c.ld>0&&c.hr<=G.qLen*(c.ld>=9?2/3:1/3)&&!fgBeats(c);
function pickWeighted(mine,only){const b=defBlitz(),L=tnLv()?null:memLean(),c=G&&G.recs&&!G.dfo?dfCtx(!!mine):null;if(G&&L)G.lh=L.hint;let t=0;const A=only?dfAI(c).filter(only):dfAI(c),W=s=>(mine&&c&&!dfSpecialOK(s,c)?0:1)*(G&&G.htA==='deep'&&(s.hi|0)>=2?HT_DEEP:1)*(s.w||1)*defLean(s,b)*(L?L.mult(s):1)*(c?Math.exp((SIT_K+RKB.sit*rkB())*clamp(defSit(s,c),-3,4)):1);if(!A.length)return pickWeighted(mine);for(const s of A)t+=W(s);let r=grn()*t;for(const s of A){r-=W(s);if(r<=0)return s}return A[0]}
/* v3.88: the share of the pick weights a test gets (the counter family's base share, without the read) */
function pwShare(test){const b=defBlitz(),c=G&&G.recs&&!G.dfo?dfCtx(false):null,A=dfAI(),W=s=>(s.w||1)*defLean(s,b)*(c?Math.exp(SIT_K*clamp(defSit(s,c),-3,4)):1);let t=0,k=0;for(const s of A){const w=W(s);t+=w;if(test(s))k+=w}return t?k/t:0}
/* ---------- difficulty (v1.51): 1-10, 5 is the normal game. It only changes the defense ---------- */
const DIFF0=()=>clamp(Math.round(S.diff||5),1,10),DIFF=()=>clamp(DIFF0()-ezDrop(),1,10),rkOf=()=>G?G.rk||G.ko||null:null,DK=()=>DIFF()-5+(rkOf()&&rkOf().frac||0);   /* #622: rkOf = a RANKED game's or a KNOCKOUT game's rating record (ko.js); a round easier than level 1 has a frac under 0 */   /* v5.14 (#245): a ranked game at rating 437 plays level 4 moved .37 toward level 5 */   /* v3.40: DIFF is the level the game plays (the PLAY NOW game and the first league game play lower, tu.js ezDrop); DIFF0 is the saved setting */
/* v5.18 RANKED v3 JOB C (#265, owner: 'smarter bot at higher ranks'): from PLATINUM (rating 500) the ranked bot coaches smarter, ramping to full at 1000 (rkB() 0 -> 1):
   - the tendency read: the strong read (2 of the last 3 count) from rkB >= RKB.tn2; it reads faster (fade, fewer snaps needed) and calls the counter more (TN_CAP + RKB.cap);
   - the smart scheme picker takes its best call more often (+RKB.smart), the situation rules weigh more (SIT_K + RKB.sit), and it disguises more (+RKB.disg);
   - in exchange its OFFENSE's drives get less of the level's scoring boost (simOpp and the drive tilt use DKO() = DK() - RKB.trade x rkB()), so each 100 of rating
     stays about the same step for the bots (claude/pixel-pigskin-ranked-curve-265.md). Only ranked games (G.rk); every other game is unchanged. */
const RKB={on:true,lo:500,hi:1000,tn2:.4,cap:.10,fade:.10,minW:1,smart:.15,sit:.3,disg:.08,trade:.25};
const rkB=()=>RKB.on&&rkOf()&&rkOf().r!=null?clamp((rkOf().r-RKB.lo)/(RKB.hi-RKB.lo),0,1):0;
const DKO=()=>DK()-RKB.trade*rkB();
/* v2.65 LEVEL 5 = EVEN: EVEN = opponent-scoring offset; + makes the game easier, - harder; about 1.3 points of margin per unit; level 5 equal teams is set from the BOTS chat's level-even report (claude/pixel-pigskin-bots-level-even.md). It is used in TWO places only (simOpp and the drive context tilt in p3.js; the DIFFICULTY card shows the shifted number) and moves ONLY the opponent's scoring, not DK() itself or the five defense terms. Change it here. */
const EVEN=-1;
/* v3.71 DIFFICULTY YOU CAN SEE: five names over the ten levels (the numbers and the game logic are unchanged). LV_WHAT says only what the level really changes (dSpd, dReact, dSack, dDisg, the smarter calls, the opponent's drives). */
const DNAMES=['ROOKIE','ROOKIE','AMATEUR','AMATEUR','PRO','PRO','ALL-PRO','ALL-PRO','LEGEND','LEGEND'],lvName=n=>DNAMES[clamp(Math.round(+n||5),1,10)-1],dName=()=>lvName(DIFF0()),lvTxt=(n,d)=>lvName(n)+' · '+(d?(+n).toFixed(1):clamp(Math.round(+n||5),1,10));   /* v5.83 (#513): one form everywhere, the name then the number: "PRO · 5" */
const LV_WHAT="Higher levels: defenders are faster, react quicker, rush the passer harder, disguise more and call smarter defenses, and the other team's drives score more. Your own players don't change.";
const LV_LINE={ROOKIE:'Lots of open receivers. Good for learning.',AMATEUR:'Forgiving. Mistakes are usually not punished.',PRO:'The normal game.','ALL-PRO':'Tight coverage and more pressure.',LEGEND:'Every mistake is punished.'};
/* the level a game is playing at right now, as a label: "PRO", or "AMATEUR (first game)" while the first league game (or PLAY NOW) plays below the setting */
function lvNow(){try{const d0=DIFF0();if(!G)return lvTxt(d0);const soft=G.tut&&TUT.on&&TUT.soft,e=soft?Math.max(1,d0-(d0<=5?2:1)):DIFF(),f=G.ez&&e<d0;return lvTxt(e)+(f?' (first game)':'')}catch(e){return''}}   /* v5.83: the guided first drive's soft defense doesn't change the game's level */
/* the level the NEXT league game will play at (the GAME card): the first league game plays easier (tu.js ezDrop: two levels at 5 and below, else one) */
function lvNext(){try{const d=DIFF0();if(fgDue())return lvTxt(Math.max(1,d-(d<=5?2:1)))+' (first game)';return lvTxt(d)}catch(e){return''}}
/* the blowout question (logic only): a = the league's record {h:[margins], n:games since the last question, kk:KEEP IT answers in a row, ss:season it stopped}. Returns 'down', 'up' or ''. */
function lvAdjAsk(a,margin,season,style,diff){
 a.h=(a.h||[]).concat(margin).slice(-2);a.n=(a.n|0)+1;if(a.ss!=null&&a.ss!==season){a.ss=null;a.kk=0}
 if(style==='coach'||a.ss!=null||(a.n<3&&a.asked))return'';
 const two=a.h.length===2,dn=margin<=-21||two&&a.h.every(x=>x<=-14),up=margin>=21||two&&a.h.every(x=>x>=14);
 const q=dn&&diff>1?'down':up&&diff<10?'up':'';if(q){a.n=0;a.asked=1;a.h=[]}return q}
function lvAdjAnswer(a,keep,season){if(keep){a.kk=(a.kk|0)+1;if(a.kk>=2)a.ss=season}else a.kk=0}
/* #893 (Dec 30): set once more, after men who hold (#874) and the first man at the spot (#885). Level 5: top speed stays .93, reaction 1.35 -> 1.6, CT.on .53 -> .66 (p2.js). A level more: .015 as before, .10 (.07). Below level 5 a level moves more, .03 and .15, or a beginner who doesn't look yet loses more than he wins at level 1. Slower men at level 5 would do it too, but every deep ball behind them is then a touchdown */
/* #904 (Dec 31): once more, now that everybody goes to a ball in the air and a late man takes the angle (p2.js airAim): reaction 1.6 -> 1.8; above level 5 a level moves less, .01 and .06 (level 10 was won 3 of 100 times); below it more of the help is reaction (.25) and less is speed (.02), so one deep ball every down pays less at level 1 */
/* v6.61 (#846): the levels, set again on the right rules (#823, #824, #834, #836). LVD = [level 5, a level more, below level 5]: top speed, reaction delay; the sack clock stays as it was. Fitted so that a good and a simple passer win about as often as on live v6.41 at levels 1 to 10; a level moves less than before because the rules now do more */
const LVD={sp:[.93,.01,.02],re:[1.8,-.06,-.25]},lvd=a=>a[0]+DK()*a[DK()<0?2:1];
const dSpd=()=>G&&G.dfo?1:lvd(LVD.sp);     /* top speed of every defender */
const dReact=()=>G&&G.dfo?1:lvd(LVD.re);    /* defenders' reaction delay multiplier */
const SK_CAP=2;   /* v4.85 (Bots #202, owner: L9-10 rush too fast): the level's pass-rush speed-up stops at L7 (DK() capped at 2) */
const dSack=()=>G&&G.dfo?1:1-.05*Math.min(DK(),SK_CAP);     /* sack clock multiplier: lower = quicker pass rush */
const dDisg=()=>clamp((DISGUISE+.08*DK()+RKB.disg*rkB())*(typeof dsDis==='function'?dsDis():1),.1,.92);   /* v4.12: x the style's disguise (ds.js) */  /* how often the defense shows a disguised look */
/* smarter play calls: a defense score from the down, the distance, the field position and how deep your called play goes */
/* how deep the called play's routes go. Only memAdd reads it (it files the snap AFTER the call as long or short); pickDef and the pickers never do (v3.13). */
function playDepth(){let m=0;for(const r of G.recs){if(!r.path)continue;let x=r.x0;for(const p of r.path)x=Math.max(x,p.x);m=Math.max(m,x-G.los)}return m}
/* v3.13: the computer's defense does NOT look at the play you called (playDepth is gone from the call; G.mem is how it reads you: your LAST snaps, never this one). The context is what the defense can see: down, distance, field, the clock and the score, and what you have been doing. mine = the defense is MY side (AUTO on the defense phone), else the computer's. The lead is the defense's own. */
function dfCtx(mine){const hr=G.ot?G.clock:G.clock>G.qLen*2?G.clock-G.qLen*2:G.clock,ld=mine?G.me-G.op:G.op-G.me,m=Array.isArray(G.mem)?G.mem:[];
 let lg=0,sh=0;if(!tnLv())for(const x of m){if(x[0]==='p'){if(x[1])lg++;else sh++}}   /* v3.88: from level 3 the tendency book reads instead (one reader, not two) */   /* my last 8 snaps: a long throw (15+ yards) or a short one (a pass that went less than 15: quick game, middle, screens) */
 return{togo:Math.max(0,G.fd-G.los),los:G.los,down:G.down,hr,ld,late:hr<=G.qLen*2/3&&ld?(ld>0?1:-1):0,lg,sh}}
/* v3.13 SITUATION: one line per rule, first-guess weights (the owner tweaks after playing). R = rushers beyond four (a 3-man rush is -1), M = man cover, two = two-high. Nothing is forced; the sum is a score the pickers add to. */
const GL_Z=[.1,.3];
function defSit(d,c){
 const{R,M,Z}=defRMZ(d),two=d.hi>=2?1:0,fam=d.fam||DC_FAM[d.id],dr8=R<0?1:0,pr=Math.max(0,R);let s=0;
 if(c.down>=3&&c.togo>=7)s+=.6*two+.6*dr8+.5*pr;   /* 3rd or 4th and 7+: drop-8, two-high and pressure all up (the defense mixes) */
 if((c.down>=3&&c.togo<=2)||c.los>=95)s+=.8*(d.sy?1:0)+.4*M;   /* short yardage or inside the 5: the goal-line fronts and man */
 if(c.los>=90)s-=(c.los>=95?GL_Z[1]:GL_Z[0])*Z;   /* #698: few soft zones near the goal (NFL man cover: 88% inside the 5, 50% from the 6 to the 10, 25% in the open field) */
 if(COACH.pv&&fgBeats(c));else if((c.ld>=1&&c.ld<=8&&c.hr<=G.qLen/3)||(c.ld>=9&&c.hr<=G.qLen*2/3))s+=2.6*(fam==='V'?1:0)+1.2*dr8-1.5*pr;   /* a lead late: prevent and drop-8 strongly up, pressure strongly down */
 else if(c.ld<0&&c.hr<=G.qLen*2/3)s+=.6*pr; /* v4.42 (#101): late in a half = the last 2/3 of a quarter (was 120 s) */   /* trailing late: pressure up */
 if(c.lg>=5)s+=.5*two+.5*dr8;else if(c.sh>=5)s+=.4*M+.4*pr;   /* 5 of my last 8 were long: two-high and drop-8; 5 of 8 short or screens: man and pressure */
 return s}
/* smarter play calls: a defense score from the down, the distance, the field position, the clock and the score */
function defScore(d,c){
 const{R,M,Z}=defRMZ(d);
 const two=d.hi>=2?1:0;let s=0;
 if(c.down>=3&&c.togo>=7){}else if(c.togo>=8)s+=.8*two+.1*Z-1*R;else if(c.togo<=3)s+=.6*R+.3*M-.8*two;   /* v3.13: 3rd or 4th and 7+ is the mix in defSit */
 if(c.los>=88)s+=.4*M-.6*two+.3*R;
 if(c.late>0)s+=.5*two-.4*R;else if(c.late<0)s+=.4*R-.3*two; /* t4: late in a half, the defense that leads sits back, the one that trails brings pressure */
 return s+defSit(d,c)}
/* v3.07: the smart pickers see the active set; the goal-line fronts (gap8, gl62) are candidates only on 3rd or 4th and 2 or less, or inside the 5 */
/* #698: PREVENT guards the field behind it; inside the 20 there is none (an easy defense's bad call was PREVENT on 1 play in 4 inside the 5) */
function dfCand(c){return dfAI(c).map(d=>({d,s:defScore(d,c)+grn()*.3})).sort((a,b)=>b.s-a.s)}
function pickDef(){return dfVar(pickDef0())}   /* v4.05: the card, then the version it plays */
/* COACH IQ: two moments where the clock decides the call, on every level, before habits, style and score.
   LAST: one play is left before the half or the end, and a field goal is out of reach (or doesn't help): nobody gets behind them.
   RUN: he is behind by two scores at most in the last half quarter and I only want the clock to run: he crowds the line, 4 times in 5. Before, a top level sent eight men into coverage there: 1st and 10 rewards fewer rushers. A pass beats it, and that is the choice I have. */
const CO_DEF={last:{pv:5,drop8:3,c4:2},run:{bear:3,under:3,c3:1.5,b1:1,c0:1}},CO_RUNP=.8;
function coachDef(){if(!COACH.dc||!G||!G.recs||G.dfo||G.tut||G.trn||G.online||OL.on||G.pat||G.ot)return null;const c=dfCtx(false),h2=G.half||G.clock<=G.qLen*2;
 const last=c.hr<=5&&!(h2&&c.ld<0)&&(c.los<57||c.los<80&&h2&&c.ld>=4),run=!last&&h2&&c.ld<0&&c.ld>=-16&&G.clock<=G.qLen*.5&&!(c.down>=3&&c.togo>=7)&&!dfSy();
 if(!last&&!(run&&grn()<CO_RUNP))return null;const W=CO_DEF[last?'last':'run'],L=DFA().map(d=>[d,W[dfxAdv()?dfBasicId(d.id):d.id]||0]).filter(x=>x[1]);let t=0;for(const x of L)t+=x[1];if(!t)return null;
 let u=grn()*t;for(const x of L){u-=x[1];if(u<0)return x[0]}return L[L.length-1][0]}
function pickDef0(){
 if(G){G.lh=null;G.tnPP=null}   /* v4.00: tnPP = the play read fired this snap; v2.56: the lean hint (see pickWeighted) */
 if(G&&G.tut&&TUT.on&&TUT.soft)return DEFD.find(d=>d.id==='c3');   /* v3.46: the guided drive: a 4-man rush and soft zone (COVER 3), no blitz, no disguise, until the first score */
 if(DEFFORCE)return DFA().find(d=>d.id===defId(DEFFORCE))||pickWeighted();
 try{const r=coachDef();if(r)return r}catch(e){quiet('df:coachDef',e)}
 try{const r=tnPick();if(r)return r}catch(e){quiet('df:pickDef0',e)}   /* v3.88: the tendency read (tn.js) */
 try{const r=dsPick();if(r)return r}catch(e){quiet('df:pickDef0',e)}   /* v4.12: the opponent's defensive style (ds.js) */
 return pickDefBase()}
/* the pick without the tendency read (v3.88: split out so the read can measure its base share) */
function pickDefBase(){
 const k=DK();if(k===0||!G.recs)return pickWeighted();
 const c=dfCtx(false);
 const cand=dfCand(c);
 if(k>0){if(grn()<Math.min(.75+RKB.smart*rkB(),k*.15+RKB.smart*rkB()))return cand[grn()<.7?0:1].d}
 else if(grn()<-k*.12)return cand[cand.length-1-(grn()<.5?1:0)].d; /* an easy defense sometimes makes a bad call */
 return pickWeighted()}
/* v3.88 THE TENDENCY READ: from level 3, when the book has a read for the coming snap's situation, the counter family is called outright with the chance tnQ, so that
   the counter ends near TN_CAP (40% mild, 50% at the top two levels) of the picks, never much more. The situation rules come first: no read at the goal line or short
   yardage fronts (dfSy), and none when the defense leads late (prevent). G.tnR keeps the read for the halftime line and the tests. */
const TN_HINT={SHORT:'A SHORT PASS',MIDDLE:'A PASS OVER THE MIDDLE',LONG:'A DEEP PASS',SCREEN:'A SCREEN',RUN:'THE RUN'};
/* #874 PIXEL: what would be called without the read, the team's style too (dsPick), as pickDef0 does it. Without the style the count was wrong at the top levels: the smart picks alone are half man or drop-8, so a habit was never answered there with those, and the style then called something else */
const tnBase=()=>{let r=null;try{r=dsPick()}catch(e){quiet('df:tnBase',e)}return r||pickDefBase()};
function tnPick(){const lv=tnLv();if(G)G.tnPP=null;if(!lv||!G||!G.recs||G.dfo||G.tut)return null;
 const c=dfCtx(false);if(dfSy()||c.late>0)return null;
 try{const pr=tnReadPlay(G.tnO,tnSits(tnCtx()));G.tnRP=pr;   /* v4.00: a favorite PLAY first; its counter if it's available and legal here, else the next one, else the type read */
  if(pr){const t0=tnPlTest(pr.play),test=t0&&(s=>{const{R,M}=defRMZ(s);return t0(s.fam||DC_FAM[s.id],s.hi|0,R,M)&&dfSpecialOK(s,c)});   /* #870, #893: answered with every call that is good against that kind of play */
   if(test){const lh="THEY'RE EXPECTING "+pr.play;G.lh=lh;let k=0;const N=TN.samp;for(let i=0;i<N;i++)if(test(pxNew()?pickDefBase():tnBase()))k++;G.lh=lh;
    if(grn()<tnQ(TN_CAP[lv]+RKB.cap*rkB()+(G.htP&&G.htP===pr.play?HT_CAP:0),k/N)){const d=pickWeighted(false,test);if(d&&test(d)){G.tnPP=pr.play;return d}}return null}}}catch(e){quiet('df:tnPick',e)}
 const rd=tnRead(G.tnO,tnSits(tnCtx()),lv===2,TN_OFF);G.tnR=rd;if(!rd)return null;
 const t0=tnCounterDef(rd.type);if(!t0)return null;const test=s=>{const{R,M}=defRMZ(s);return t0(s.fam||DC_FAM[s.id],s.hi|0,R,M)&&dfSpecialOK(s,c)};
 G.lh="THEY'RE EXPECTING "+(TN_HINT[rd.type]||'IT');
 let k=0;const N=TN.samp,lh=G.lh;for(let i=0;i<N;i++)if(test(pxNew()?pickDefBase():tnBase()))k++;G.lh=lh;   /* the counter's share without the read, measured (the smart picker and the weights both count) */
 const q=tnQ(TN_CAP[lv]+RKB.cap*rkB(),k/N);if(grn()<q)return pickWeighted(false,test);
 return null}
/* v2.22-t4: AUTO on the defense phone. It does not know the offense's play (that stays secret), so it scores only what the phone does know:
   down, distance, field position, the clock and the score. Most picks follow the best two; the rest stay random so it is not predictable. */
/* v3.68: the SPECIAL calls only where they belong (the defense phone's AUTO online and DEFENSE ONLY): PREVENT only when my side leads in the last 2 minutes of a half; the bear / goal-line fronts only at the goal line (5 yards or less) or on short yardage (2 or less) */
function dfSpecialOK(d,c){if(!c)return true;const f=d.fam||DC_FAM[d.id];if(f==='V')return c.hr<=G.qLen*2/3&&c.ld>0;if(f==='B')return(100-c.los)<=5||c.togo<=2;return true}
function pickSit(){
 if(DEFFORCE)return DFA().find(d=>d.id===defId(DEFFORCE))||pickWeighted();
 const c=dfCtx(true);
 const cand=dfCand(c).filter(x=>dfSpecialOK(x.d,c));
 if(grn()<clamp(.55+.05*DK(),.25,.8))return cand[grn()<.65?0:1].d;
 return pickWeighted(true)}
/* DISGUISE: before the snap the defense lines up in a "look" (the alignment of another scheme) and at the
   snap the defenders rotate into the scheme they really play (G.def). Roughly half the snaps are disguised.
   LOOKS lists believable looks for each real scheme: two-high shells rotate into one-high and the reverse. */
const DISGUISE=.5;
/* looks are always a plain base shell. A two-high real defense (hi 2) usually shows a one-high look and the
   reverse; blitzes, man and zero schemes show a base shell too, so pressure comes from a normal-looking front */
const SHELLS=['c1','c3','t2','c4','c2'];
function pickLook(real){
 if(LOOKFORCE==='none'||G&&G.tut&&TUT.on&&TUT.soft)return real;
 if(real.p.some(s=>s.r==='DB'&&!s.as))return real;   /* a back who rushes is already at linebacker depth: no disguise */
 if(LOOKFORCE){const f=DEFD.find(d=>d.id===defId0(LOOKFORCE));return f||real}
 if(grn()>=dDisg())return real;
 const hi=id=>DEFD.find(d=>d.id===id).hi>=2,rh=real.hi>=2;
 const opp=SHELLS.filter(id=>id!==real.id&&hi(id)!==rh),any=SHELLS.filter(id=>id!==real.id);
 const id=pick(opp.length&&grn()<.7+.04*DK()?opp:any);return DEFD.find(d=>d.id===id)||real}
/* v4.02 DEFENDERS WHO CHEAT (bulletin #35; claude/pixel-pigskin-prompt-safety-mistakes.md). At most one mistake a snap, only on the computer's defense:
   SAFETY UP ('S'): one deep-zone defender (a zone 15+ yd deep, zone schemes only, Tampa 2's mike included) lines up and plays CHEAT_DY yd shallower
   (his spot, his landmark and the start of his cushion). CORNER INSIDE ('C'): one of the two widest DBs lines up CHEAT_IN yd inside (toward the ball);
   in zone his zone's center moves inside, in man he plays CHEAT_IN yd inside his receiver all route (d.chIn). Breaking on the ball is unchanged.
   The chance a snap by level is CHEAT_P (L1..L10), half each kind (whichever exists). CHEAT_K scales it: 0 = off, and then no draw at all (the old game).
   Not on disguised snaps (skipped: carrying it through the rotation is messy), goal-line fronts, prevent, inside the opponent's 15, DEFENSE ONLY, online or the guided drive.
   Drawn from G.rs (grn). G.chk = the kind, G.chzD = the scheme, G.chz = the scheme slot (corner: chosen in alignDef from G.chc), G.chD = the defender, G.chDy = the corner's shift. */
/* v4.03 (bulletin #39): a third kind, LB CROWD ('L'): every off-ball LB (2.5+ yd off the line) lines up CHEAT_LB yd closer (no closer than 1.5 yd, never on a teammate),
   and on pass plays his zone is CHEAT_LB yd shallower (min 1.5). The kind split is CHEAT_SPLIT (SAFETY UP 40, CORNER INSIDE 40, LB CROWD 20), whichever exists.
   Like the others it is rolled at every snap's set-up, so it shows on run and play-action snaps too. G.chLB = the LBs who crowd. */
const CHEAT_P=[.35,.30,.25,.22,.18,.15,.12,.09,.07,.05],CHEAT_DY=5,CHEAT_IN=6,CHEAT_LB=4,CHEAT_SPLIT=[.4,.8];let CHEAT_K=1;
function chDeep(D){const o=[];(D.p||[]).forEach((s,i)=>{const a=s.as;if(!a)return;const z=a.z||a.zr||a.dp;if(z&&z[0]>=15)o.push(i)});return o}
function chPick(){if(!G)return;G.chk=null;G.chz=null;G.chzD=null;G.chD=null;G.chDy=0;G.chTp=0;G.chLB=null;
 if(G.dfo||G.tut||(typeof OL!=='undefined'&&OL.on)||!G.recs)return;const D=G.def;if(!D||!D.p||(G.look&&G.look!==D))return;
 const f=D.fam||DC_FAM[D.id];if(f==='B'||f==='V'||G.los>=85)return;
 const pr=CHEAT_P[clamp(DIFF(),1,10)-1]*CHEAT_K*(typeof dsCh==='function'?dsCh():1);   /* v4.12: x the style's cheats (ds.js) */if(!(pr>0))return;
 if(grn()>=pr)return;const ix=f==='Z'?chDeep(D):[],cb=(D.p||[]).filter(s=>s.r==='DB').length>=2;const lb=(D.p||[]).some(s=>s.r==='LB'),rk=grn(),SP=typeof dsSplit==='function'?dsSplit():CHEAT_SPLIT;let k=rk<SP[0]?'S':rk<SP[1]?'C':'L';   /* v4.03: three kinds */
 if(k==='L'&&!lb)k='C';if(k==='S'&&!ix.length)k='C';if(k==='C'&&!cb)k=ix.length?'S':lb?'L':null;if(!k)return;
 G.chk=k;G.chzD=D;if(k==='S')G.chz=ix[Math.min(ix.length-1,Math.floor(grn()*ix.length))];else G.chc=grn()<.5?0:1}
/* #698 (owner, Dec 29: 'press at goal line etc?'): HOW DEEP A DEFENDER GOES. One rule for the line-up, the zones and the man cover: the field ends at 110, and near the goal nobody needs the back of the end zone.
   DF_DEEP = [yards to go, farthest x at the line-up, farthest x of a man with nobody to cover]; NFL, deepest back past the line: inside the 5 5.7 at the snap and 7.0 at the throw, from the 6 to the 10 8.7 and 10.7.
   DF_IN = the farthest x while covering somebody. */
const DF_IN=108.4,DF_DEEP=[[5,103,104],[10,102,103.5],[20,106,106]];
const dfDeep=k=>{const g=100-G.los;for(const q of DF_DEEP)if(g<=q[0])return q[k];return k===1?109:108};
/* #799: last of all, no two men on one spot: over a stack both men in man line up across from receivers who stand right behind each other. Any two (not both linemen) closer than STK_MIN go a yard and a half apart, side by side (deeper would look like a corner who stands off). */
const STK_MIN=1;
function stkSep(a){const dl=G.dl||[];for(let it=0;it<20;it++){let mv=false;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],pl=dl.includes(p),ql=dl.includes(q);if(pl&&ql)continue;const dx=q.x-p.x,dy=q.y-p.y;if(Math.hypot(dx,dy)>=STK_MIN)continue;mv=true;
  const g=Math.sqrt(Math.max(0,2.25-dx*dx))-Math.abs(dy)+.01,s=Math.abs(dy)<1e-6?1:Math.sign(dy);p.y=clamp(p.y-(pl?0:ql?s*g:s*g/2),1.5,38.5);q.y=clamp(q.y+(ql?0:pl?s*g:s*g/2),1.5,38.5);p.y0=p.y;q.y0=q.y}if(!mv)break}}
function alignDef(){
 const rs0=G.rs;let tr=false;try{tr=dfTrips()}catch(e){quiet('df:dfTrips',e)}
 const l=G.los,R0=G.def,D=G.look||R0,cx=dfDeep(1),cl=x=>Math.min(x,cx);
 fitRoster(R0);if(tr)G.rs=rs0;   /* #859: SOLO has a fifth DB; dressing him draws numbers, and a new call at the line must draw none */
 /* v3.07: all 11 come from the scheme's list (the look's list when a look is shown; both have 11, paired in order DL, LB, DB). The 14 originals give the same spots as the old FM table plus the old LB and DB spots. */
 const bd=BD(),X=defCtx(G.recs,l,bd,D),all=G.defs;
 D.p.forEach((s,i)=>{const d=all[i];if(!d)return;const q=s.al(l,G.recs,bd,X);d.x=d.x0=cl(q.x);d.y=d.y0=clamp(q.y,1.5,38.5);d.vx=d.vy=0;if(s.r==='DL'){const by=20+bd;d.y=d.y0=by+(d.y-by)*DL_K}
  /* #753: the sign: the linebackers near the goal line */
  const gl=s.r==='LB'&&s.as&&(s.as.z?s.as.z[0]<15:s.as.zr)?zGoal(D):0;if(gl&&(gl<0||gl<=8))d.x=d.x0=l+(gl<0?Math.min(d.x-l,Math.max(1.5,-gl)):Math.max(3.5,gl))});   /* v4.29: the defensive line squeezes in with the tighter offensive line (p2.js OL_K) */
 try{rotAlign(D,all)}catch(e){quiet('df:alignDef',e)}   /* v4.10: the deep defenders rotate to the trips (rob.js) */
 G.chD=null;G.chDy=0;G.chLB=null;if(G.chk&&G.chzD===R0&&D===R0){   /* v4.02: the defender who cheats */
  if(G.chk==='L'){const m=[];D.p.forEach((s,i)=>{const d=all[i];if(s.r!=='LB'||!d||d.x-l<2.5)return;   /* v4.03: the LBs crowd the line */
    for(const dx of[CHEAT_LB,CHEAT_LB-1,CHEAT_LB-2]){const nx=Math.max(l+1.5,d.x-dx);if(all.every(e=>e===d||Math.hypot(e.x-nx,e.y-d.y)>=1.2)){d.x=d.x0=nx;m.push(d);break}}});
   if(m.length){G.chLB=m;G.chD=m[0]}}
  else if(G.chk==='S'){const d=all[G.chz];if(d){for(const k of[0,1,2]){const nx=Math.max(l+3,d.x-CHEAT_DY+k);if(all.every(e=>e===d||Math.hypot(e.x-nx,e.y-d.y)>=1.2)){d.x=d.x0=nx;G.chD=d;break}}}}   /* v4.12: never onto a teammate (5 yd up, else 4, else 3, else no cheat); the rotation to trips can put an LB under him */
  else{const by=20+bd,w=[];D.p.forEach((s,i)=>{if(s.r==='DB'&&all[i]&&Math.abs(all[i].y-by)>=8)w.push(i)});w.sort((a,b)=>Math.abs(all[b].y-by)-Math.abs(all[a].y-by));const two=w.slice(0,2).sort((a,b)=>all[a].y-all[b].y);
   const i=two[Math.min(two.length-1,G.chc|0)];if(i!=null){const d=all[i],s=Math.sign(by-d.y)||1,y0=d.y;   /* he never lands on a teammate: 6 yd, else 4, else no cheat */
   for(const dy of[CHEAT_IN,CHEAT_IN-2]){const ny=clamp(y0+s*dy,1.5,38.5);if(all.every(e=>e===d||Math.hypot(e.x-d.x,e.y-ny)>=1.5)){d.y=d.y0=ny;G.chz=i;G.chDy=ny-y0;G.chD=d;break}}}}}
 if(D.nw||cx<109)sepDef(all);   /* #698: with the deep men closer, no two on one spot, in the first 14 schemes too */
 try{tlAlign(D,all,l,bd)}catch(e){quiet('df:alignDef',e)}
 try{clAlign(D,all,l,bd)}catch(e){quiet('df:alignDef',e)}try{dbAlign(D,all,l)}catch(e){quiet('df:alignDef',e)}   /* #673: PIXEL's corners tight or off (rob.js) */
 try{motReapply()}catch(e){quiet('df:alignDef',e)}
 stkSep(all);try{PIQ.line()}catch(e){quiet('df:iq',e)}}   /* v4.48: after a CHECK > SWAP the motion man and the defenders who moved stay on their motion spots (mo.js) */   /* v4.11: the blitz tell / bluff walk-up and the safety clue (tl.js), after the spacing */
/* hand out the assignments at the snap of a pass */
function assignDef(){
 const D=G.def;fitRoster(D);G.cover=[];G.zone=[];G.rush=[];G.bjs=null;
 const bd=BD(),X=defCtx(G.recs,G.los,bd,D),ros=G.defs,bj=[];
 const go=(d,a)=>{if(!a){G.rush.push(d);return}
  if(a.m!=null)G.cover.push([d,G.recs[a.m]]);
  else if(a.mn!=null)G.cover.push([d,G.recs[X.ix(a.mn)]]);
  else if(a.z)G.zone.push([d,{dep:a.z[0],y:bd?clamp(a.z[1]+bd,2,38):a.z[1],w:a.z[2]}]);   /* v3.06: a zone's center moves with the ball */
  else if(a.zr)G.zone.push([d,{dep:a.zr[0],y:clamp(X.by+X.dir*a.zr[1],2,38),w:a.zr[2]}]);   /* v3.07: an underneath zone is measured from the ball and mirrors with the strength */
  else if(a.dp)G.zone.push([d,{dep:a.dp[0],y:X.dir>0?a.dp[1]:40-a.dp[1],w:a.dp[2]}]);       /* v3.07: a deep zone sits at an absolute spot (mirrored as 40-y) */
  else if(a.bj!=null){G.cover.push([d,G.recs[X.ix(a.bj)]]);bj.push(d)}
  else if(a.gd!=null){const r=G.recs[X.ix(a.gd)];if(r.route==='block')G.rush.push(d);else G.cover.push([d,r])}}   /* green dog: he rushes when his man blocks, covers him when he goes out */
 /* v3.42 BALANCE 10: with a disguised look the 11 stand on the LOOK's spots, so each real job goes to the defender of the same role (DL, LB, DB) nearest the spot the real scheme would have used (least total distance per role group, every order tried; at most 7). No look: unchanged. */
 let rr=ros;
 if(G.look&&G.look!==D){rr=ros.slice();const sp=D.p.map(s=>s.al(G.los,G.recs,bd,X)),grp={};
  D.p.forEach((s,i)=>{if(ros[i])(grp[s.r]=grp[s.r]||[]).push(i)});
  for(const k in grp){const I=grp[k],ds=I.map(i=>ros[i]);let best=null,bc=1e9;
   const pm=(a,u)=>{if(a.length===I.length){let c=0;for(let j=0;j<a.length;j++){const q=sp[I[j]],d=ds[a[j]];c+=Math.hypot(d.x-q.x,d.y-q.y)}if(c<bc){bc=c;best=a.slice()}return}
    for(let j=0;j<I.length;j++)if(!u[j]){u[j]=1;a.push(j);pm(a,u);a.pop();u[j]=0}};
   pm([],[]);I.forEach((i,j)=>rr[i]=ds[best[j]])}}
 D.p.forEach((s,i)=>go(rr[i],s.as));
 try{rotAssign()}catch(e){quiet('df:assignDef',e)}   /* v4.10: the deep zones rotate to the trips (rob.js) */
 if(G.chD&&G.chzD===D&&rr===ros){const z=G.zone.find(q=>q[0]===G.chD);   /* v4.02: the cheat carries into his job */
  if(G.chk==='S'){if(z&&z[1].dep>=15){z[1].dep-=CHEAT_DY;z[1].ch=CHEAT_DY}}
  else if(G.chk==='L'){for(const d of G.chLB||[]){const q=G.zone.find(e=>e[0]===d);if(q){const o=q[1].dep,n=Math.max(1.5,o-CHEAT_LB);q[1].ch=(q[1].ch||0)+(o-n);q[1].dep=n}}}   /* v4.03: their zones 4 yd shallower */
  else if(z)z[1].y=clamp(z[1].y+G.chDy,2,38);else if(G.cover.some(c=>c[0]===G.chD))G.chD.chIn=G.chDy}
 if(bj.length>=2)G.bjs={d:bj,y0:bj.map(d=>G.cover.find(c=>c[0]===d)[1].y),done:0,by:X.by,dir:X.dir};
 /* v1.46: if no defender is on the RB, the linebacker closest to him drops his zone and covers him man to man */
 const rb=G.recs[3];
 if(!G.cover.some(c=>c[1]===rb)){let best=null,bd=99;for(const z of G.zone){if(!G.lb.includes(z[0]))continue;const q=Math.abs(z[0].y-rb.y);if(q<bd){bd=q;best=z}}
  if(best){G.zone.splice(G.zone.indexOf(best),1);G.cover.push([best[0],rb])}}
 /* v1.62: the tight end gets a defender too. Measured before: he was the open man twice as often as a wide receiver (49% vs about 24% more than 4.5 yards from anyone, 70 to 84% against the blitzing schemes) because no scheme covers him man to man. The nearest linebacker who is in a zone drops it and covers him; if every linebacker is rushing or on the RB, the nearest blitzer comes off the rush (as long as 5 or more still rush) */
 const te=G.recs[4];
 /* #738: not when he runs deep into a deep man's zone; then the linebacker keeps his own */
 const teD=(te.path||[]).slice().sort((a,b)=>b.x-a.x)[0],teO=teD&&teD.x>=G.los+12&&G.zone.some(a=>a[1].dep>=15&&Math.abs(teD.y-a[1].y)<a[1].w);
 if(!teO&&!G.cover.some(c=>c[1]===te)){let best=null,bd=99;
  for(const z of G.zone){if(!G.lb.includes(z[0]))continue;const q=Math.abs(z[0].y-te.y);if(q<bd){bd=q;best=z}}
  if(best){G.zone.splice(G.zone.indexOf(best),1);G.cover.push([best[0],te])}
  else{let bl=null,b2=99;for(const lb of G.lb)if(G.rush.includes(lb)){const q=Math.abs(lb.y-te.y);if(q<b2){b2=q;bl=lb}}
   if(bl&&G.rush.length>=5&&!KEEP5.includes(D&&D.id)){G.rush.splice(G.rush.indexOf(bl),1);G.cover.push([bl,te])}}}
 /* v3.64 (BALANCE CHANGES 11, change 1): man defenders swap receivers when that saves 3+ yards in all (sideways counts double; banjo pair left alone; up to 7 men, every order tried); then a man defender 12+ yards across from his man (8+ from the RB, #738: his flat goes away from him, COVER 1 BLITZ) trades jobs with a non-DL rusher within 6 yards of that man (8 for the RB) */
 {const bjs=G.bjs?G.bjs.d:[];const M=G.cover.filter(c=>!bjs.includes(c[0]));const cost=(d,r)=>Math.abs(d.y-r.y)+.5*Math.abs(d.x-r.x);if(M.length>=2&&M.length<=7){const ds=M.map(c=>c[0]),rs=M.map(c=>c[1]);let base=0;M.forEach(c=>base+=cost(c[0],c[1]));let best=null,bc=base-3;const pm=(a,u)=>{if(a.length===rs.length){let t=0;for(let j=0;j<a.length;j++)t+=cost(ds[j],rs[a[j]]);if(t<bc){bc=t;best=a.slice()}return}for(let j=0;j<rs.length;j++)if(!u[j]){u[j]=1;a.push(j);pm(a,u);a.pop();u[j]=0}};pm([],[]);if(best)M.forEach((c,j)=>{c[1]=rs[best[j]]})}
   for(const c of G.cover){if(bjs.includes(c[0]))continue;const r=c[1];if(Math.abs(c[0].y-r.y)<(r===rb?8:12))continue;let sw=null,sd=r===rb?8:6;for(const q of G.rush){if(G.dl.includes(q))continue;const dy=Math.abs(q.y-r.y);if(dy<sd){sd=dy;sw=q}}if(sw){G.rush.splice(G.rush.indexOf(sw),1,c[0]);c[0]=sw}}}
 /* v3.09 (BALANCE CHECK): the 29 new schemes only. A receiver nobody is on (no man defender, and his route never enters a zone by zoneStep's own test: a flat behind the line never does) gets the nearest underneath zone defender man to man, as v1.46 and v1.62 do for the RB and the TE. BASIC never comes here. */
 if(D.nw){const l=G.los,pts=r=>{const o=[{x:r.x,y:r.y}];let a=o[0];for(const q of (r.path||[])){const n=Math.max(1,Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)));for(let k=1;k<=n;k++)o.push({x:a.x+(q.x-a.x)*k/n,y:a.y+(q.y-a.y)*k/n});a=q}return o};
  const on=r=>G.cover.some(c=>c[1]===r)||G.zone.some(zz=>{const z=zz[1],dp=z.dep>=15,xa=dp?l+z.dep-9:l+1,xb=dp?1e9:l+z.dep+4;return pts(r).some(p=>Math.abs(p.y-z.y)<z.w&&p.x>=xa&&p.x<=xb)});
  for(let pass=0;pass<2;pass++)for(const r of G.recs){if(r.route==='block'||on(r))continue;
   let best=null,bd=99;for(const z of G.zone){if(z[1].dep>=15)continue;const q=Math.abs(z[0].y-r.y);if(q<bd){bd=q;best=z}}
   if(best){G.zone.splice(G.zone.indexOf(best),1);G.cover.push([best[0],r])}}}
 try{PIQ.vary()}catch(e){quiet('df:vary',e)}}
/* v3.07 BANJO: 0.5 s after the snap the defenders of one group re-match by where the receivers went: the one who broke farthest OUT of the group goes to the outside defender, the one who broke farthest IN to the inside defender, the third to the deep defender. Called every frame of a pass from p2.js. */
function banjoStep(p){
 const B=G.bjs;if(!B||B.done||p.t<.5)return;B.done=1;
 const cs=B.d.map(d=>G.cover.find(c=>c[0]===d)).filter(Boolean);if(cs.length<2)return;
 const rs=cs.map(c=>c[1]),out=r=>B.dir*(r.y-B.by);
 const ds=cs.slice().sort((a,b)=>b[0].x0-a[0].x0),deep=ds[0],rest=ds.slice(1).sort((a,b)=>out({y:b[0].y0})-out({y:a[0].y0}));   /* deepest defender, then outside before inside */
 const rr=rs.slice().sort((a,b)=>out(b)-out(a)),mid=rr.length>2?rr.splice(1,rr.length-2):[];   /* rr = [farthest out, ..., farthest in]; mid = the receivers between */
 const order=[...rest.slice(0,1),...rest.slice(1)];
 if(cs.length===2){order[0][1]=rr[0];deep[1]=rr[rr.length-1];return}
 order[0][1]=rr[0];order[1][1]=rr[rr.length-1];deep[1]=mid[0]}
/* zone defenders: cover a receiver who enters the zone, else drop to the spot */
/* v3.25 (balance-changes-5): in the four fake blitzes the dropping lineman is slow (DROP_DL of normal speed in every zone move, including breaking on the ball) so a short throw is not always covered. Other schemes unchanged. */
const FAKE_BLITZ=['creep','bfire','fzdrop','sbdrop'],DROP_DL=.55;
/* #726: the men underneath guard the line that counts when it is 5 to 13 yd away: the goal line on any down, the sticks on 3rd and 4th; what is caught 4 yd or more short of it they leave and tackle */
/* #753 (owner, Dec 29: whether they guard the goal line or play in front of it comes from the call, so you have to read it). 13 yd or less from the goal line: TWO deep safeties (d.hi 2) = the men underneath stand ON the line (+ its distance); one or none = they come up and play IN FRONT of it, 3 yd short, so the end zone behind them is open (a minus). alignDef lines the linebackers up the same way, by the look he is shown. */
const zGoal=D=>{const g=100-G.los;return g>13?0:((D&&D.hi)|0)>=2?g:-Math.max(1.5,g-3)};
const zHold=()=>{const t=G.fd-G.los,z=zGoal(G.def);return z||(G.down>=3&&t>=5&&t<=13?t:0)};
function zoneStep(d,z,p,dt){
 if(G.def&&FAKE_BLITZ.includes(G.def.id)&&G.dl&&G.dl.includes(d))dt*=DROP_DL;
 const l=G.los;
 if(p.phase==='air'){const q=airAim(d,p,d.spd/COV_K);steer(d,q[0],q[1],d.spd/COV_K,45,dt);mv(d,dt);return}   /* #726: a zone man looks at the QB: he sees the ball at once and runs at his own full speed */
 if(p.dbl&&p.dbl.d===d&&dbStep(d,p,dt))return;   /* #694: the second man on the favorite receiver (rob.js) */
 if(d.cl&&clStep(d,z,p,dt))return;   /* #673: a tight corner takes the short route first (rob.js) */
 if(p.rob&&robStep(d,p,dt))return;   /* v4.10: the robber jumps read #1's lane (rob.js) */
 const deep=z.dep+(z.ch||0)>=15,h0=deep?0:zHold(),hl=Math.max(0,h0),hd=h0<0?Math.min(z.dep,-h0):h0&&100-l<=13?h0:Math.max(z.dep,h0);if(hd!==z.dep)z={...z,dep:hd};   /* #726 */
 const xa=deep?l+z.dep-9:hl?l+hl-4:l+1,xb=l+z.dep+(deep?14:4);
 let tgt=null,bd=99;
 /* v1.62: a deep zone defender picks the deepest receiver in his area (not just the nearest), stays 2.5 yards over the top of him and closes at 90% speed (was 55%); shallow zones close at 65% */
 /* v2.68: a deep zone defender takes the DEEPEST receiver in his zone, however far away (the 9-yard distance gate and the nearness weighting are gone: two receivers on one side no longer pulled him up to the short one); a shorter route only gets him when nobody is deeper. Shallow zones are unchanged */
 /* v2.93: a DEEP zone defender has no back edge to his box (a go route that ran past it used to be dropped, and he steered back toward the line) and keeps a LOCK on his receiver (d.zl, tied to this play so it is clear at every snap): he keeps him while he stays past xa and within 4 yards of the box sides, and only a deeper receiver in the box takes the lock. Shallow zones are unchanged */
 if(deep&&d.zl&&d.zl.p!==p)d.zl=null;
 if(p.t>d.delay+.3){
  if(deep){
   const lk=d.zl&&d.zl.r;
   /* v3.32: he looks 3 yards wider than his box for receivers past 10 yards. #912: he stays with the deepest one, and between two as deep takes the one nearest to him; until then the man who looked most open counted too, so a corner left the go man for the dig 7 yd inside */
   {let bs=-99;for(const r of G.recs){if(r.route==='block'||!(Math.abs(r.y-z.y)<z.w+(r.x>=l+10?3:0)&&r.x>=xa))continue;const sc=(r.x-l)-.05*Math.abs(r.y-d.y);if(sc>bs){bs=sc;tgt=r}}}
   if(lk&&lk.x>=xa&&Math.abs(lk.y-z.y)<z.w+4&&(!tgt||tgt.x<=lk.x))tgt=lk;
   d.zl=tgt?{p,r:tgt}:null}
  else for(const r of G.recs){const dy=Math.abs(r.y-z.y);if(r.route==='block'||r.x<xa||r.vx>3&&zPass(d,r)||!(dy<z.w||dy<z.w+3&&!zoneOther(d,r))||!(r.x<=xb||r.x<=l+z.dep+11&&!zoneOther(d,r)&&!zPass(d,r)))continue;const q=dst(d,r);if(q<bd){bd=q;tgt=r}}}
 /* v2.93: he holds his cushion (up to 4 yards) and never comes back toward the receiver: 2.5 yards over the top at least, plus a little for a receiver still running away */
 if(tgt&&deep){ /* v2.99: a second receiver in the same box at least 10 yards out: aim between the two, 60% toward the deeper one; and run at least as fast as a man DB on that receiver */
  let oth=null;for(const r of G.recs)if(r!==tgt&&Math.abs(r.y-z.y)<z.w&&r.x>=xa&&r.x>=l+10&&(!oth||r.x>oth.x))oth=r;
  const ay=tgt.y; /* v3.32: he plays the one receiver instead of splitting two */
  /* v3.01: while the receiver comes at him (vx>3) he is never pulled forward */ steer(d,Math.min(DF_IN,Math.max(tgt.x+(z.ch?-1:1),Math.min(dfDeep(2),Math.max(tgt.vx>3?d.x:Math.min(d.x,tgt.x+4),tgt.x+(z.ch?-1:CUSH)+Math.max(0,tgt.vx||0)/6)))),ay,d.spd,24,dt)   /* #716: he holds his ground until his receiver is CUSH yd away (he ran back from the snap); a safety who came up (z.ch) is passed before he turns */}
 else if(tgt)steer(d,tgt.vx>3&&d.x>tgt.x+.5?Math.max(tgt.x+.5,d.x):tgt.x+.5,tgt.y,d.spd,24,dt); /* v3.01: a receiver running past a shallow zone defender no longer pulls him forward */
 else if(deep){   /* #763 (owner: 'they drop a lot deeper than line to gain'): he drops over the deepest receiver near his zone, 7 yd while that one still runs, 5 once he stops, never past his own depth; before, to a fixed spot 18 yd deep whatever they did */
  let o=null;for(const r of G.recs)if(r.route!=='block'&&Math.abs(r.y-z.y)<z.w+4&&(!o||r.x>o.x))o=r;
  const w=Math.max(d.x0,Math.min(l+z.dep,o?o.x+(o.vx>3?7:5):l+10));steer(d,Math.min(w,d.x0+p.t*8,dfDeep(2)),z.y,d.spd*(w<d.x?.5:1),22,dt)} /* v2.99: a deep zone drops at 8 yd/s and .9 speed (was 6 and .7) */
 else{ /* v3.35: with nobody to cover, he sinks under the nearest receiver running past him in his lane (up to 6 yards deeper than his zone, 40% toward that receiver, .75 speed) instead of standing on his spot */
  let v=null;for(const r of G.recs)if(r.route!=='block'&&Math.abs(r.y-z.y)<z.w+3&&r.x>l+z.dep&&(!v||r.x<v.x))v=r;
  if(v&&p.t>.6)steer(d,Math.min(v.x-1,l+z.dep+6,dfDeep(2)),z.y*.6+v.y*.4,d.spd,22,dt);else steer(d,Math.min(l+z.dep,d.x0+p.t*6,dfDeep(2)),z.y,d.spd,22,dt)}
 mv(d,dt)}
/* v2.99: true when another pass defender (zone or man) is within 5 yards of receiver r; a shallow zone defender only trails a deep route up to l+dep+11 when nobody else is on him */
function zoneOther(d,r){for(const a of G.zone)if(a[0]!==d&&dst(a[0],r)<5)return true;for(const a of G.cover)if(a[0]!==d&&dst(a[0],r)<5)return true;return false}
/* #738: a deep zone man has him: a short zone lets him go once he runs deep and takes the short man in or beside his zone */
const zPass=(d,r)=>G.zone.some(a=>a[0]!==d&&a[1].dep>=15&&Math.abs(r.y-a[1].y)<a[1].w+2&&a[0].x>r.x-1);

/* v2.62: DIFFICULTY IN THIS GAME: every factor the level and the upgrades apply right now (SETTINGS in a game, and the leave-game panel) */
function dfCard(){
 try{
  if(!S)return'';
  const k=DK(),pc=x=>(x>=0?'+':'')+Math.round(x*100)+'%',lv=x=>(x>=0?'+':'')+(Math.round(x*10)/10)+' LEVELS',sh=upShift(),t=teamPower(),ex=!!S.sbx,
  row=(a,b,c)=>`<div class="dfr"><span>${sc(a)}</span><b>${sc(b)}</b></div>${c?`<div class="sm spdn">${sc(c)}</div>`:''}`;
  return`<div class="stg dfc"><div class="sm stt">${sc('DIFFICULTY IN THIS GAME')}</div>`+
   row('LEVEL',dName()+' ('+DIFF0()+')','5 is the normal game. It changes the defense and how much the other team scores.')+
   (devOn()?   /* v3.37: the detail rows are for the developer switch */
   row('DEFENDER SPEED',pc(dSpd()/LVD.sp[0]-1))+row('DEFENDER REACTION',dReact()===LVD.re[0]?'NORMAL':pc(LVD.re[0]/dReact()-1)+' QUICKER')+row('PASS RUSH',pc(1/dSack()-1)+' QUICKER')+row('DISGUISED LOOKS',Math.round(dDisg()*100)+'% OF PLAYS')+
   row('OPPONENT SCORING',lv(k-EVEN),'Their drives score more as the level goes up.'):'')+
   (ex?row('UPGRADES','NOT USED','A scrimmage ignores upgrades.'):row('UPGRADES',lv(Math.max(0,sh)),'Upgrades make opponents play harder.'+(t>0?' Your upgrades count as '+Math.round(t)+' credits.':'')))+
   (!ex&&sh<0?row('HELP FOR A WEAK TEAM',lv(sh),'Your team is weaker than the league, so the opponent plays a little easier.'):'')+
   `</div>`}catch(e){return''}}

/* ===== rob.js ===== */
/* ----- v4.10 (Gameplay job #49) ROBBER + ROTATE TO TRIPS (owner, Dec 12; claude/pixel-pigskin-prompt-robber-trips.md, claude/pixel-pigskin-defense-smarts-plan.md).
   Logic only: no drawing, no page, no storage (the CASUAL tips reuse ors.js's tip line: G.hotMsg + G.tipTxt, drawn by orsDraw).
   1. ROBBER (ROB_ON schemes: COVER 1 ROBBER 'lurk', COVER 3 'c3', 2-MAN RAT '2mrat'; in BASIC the c3 and 2mrat cards and the c1 card when its ROBBER version plays):
      at the snap of a pass, the underneath zone defender (depth under 15) nearest the break point of the play's READ #1 (ro.js readOrder), within ROB_R yd, is the robber.
      From max(.3, break time - ROB_T) s (break time by read #1's timing: quick .8, intermediate 1.45, deep 2.05) he drives at full speed to a spot ROB_IN yd in front of
      read #1 (his spot plus ROB_LEAD s of his velocity) on the line from the QB, and stays on that lane until the throw; then the normal break on the ball applies.
      He never goes to the route's end point (the Bots prototype did, and he left his zone chasing crossers).
   2. ROTATE TO TRIPS (ROT_TRIPS yd): 3+ eligible receivers on one side of the ball (the RB doesn't count), a zone scheme with deep zones (no man jobs; not bear / goal line;
      not inside the opponent's 10): every deep zone (15+) and the deep defenders' pre-snap spots move ROT_TRIPS yd toward the trips, kept ROT_IN yd inside the sideline.
      Underneath zones don't move.
   Neither draws from G.rs, so with ROB_ON=[] and ROT_TRIPS=0 the game is the v4.09 game. Not online (both phones skip it), not in the guided drive. ----- */
let ROB_ON=['lurk','c3','2mrat'],ROT_TRIPS=5;
const ROB_T=.35,ROB_R=12,ROB_LEAD=.4,ROB_IN=1.5,ROB_BT=[.8,1.45,2.05],ROT_IN=4;
const ROB_TIP=()=>tx('tip.robber'),ROT_TIP=()=>tx('tip.rotate');
const robOff=()=>!G||G.tut||(typeof OL!=='undefined'&&OL.on);
/* the side of the trips: -1 / 1, or 0 (D = the real scheme) */
function rotSide(D){try{if(!(ROT_TRIPS>0)||robOff()||!G.recs||!D||!D.p||G.los>=90)return 0;
 const f=D.fam||DC_FAM[D.id];if(f==='B')return 0;if(defRMZ(D).M>0||!chDeep(D).length)return 0;
 const by=20+BD();let a=0,b=0;G.recs.forEach((r,i)=>{if(i===3)return;const dy=r.y-by;if(dy<-.5)a++;else if(dy>.5)b++});
 return b>=3?1:a>=3?-1:0}catch(e){return 0}}
const rotY=(y,s)=>clamp(y+s*ROT_TRIPS,ROT_IN,40-ROT_IN);
/* alignDef (df.js): the deep defenders of the shown look line up rotated (G.rot) */
function rotAlign(D,all){G.rot=rotSide(G.def);if(!G.rot)return;const ix=chDeep(D),mv=ix.map(i=>all[i]).filter(Boolean);
 /* the deepest first; a defender never lands within 1.5 yd of a teammate (5 yd, else 4, else 3, else he stays) */
 mv.sort((a,b)=>G.rot*(b.y-a.y));for(const d of mv){const y0=d.y;for(const k of[0,1,2]){const ny=clamp(y0+G.rot*(ROT_TRIPS-k),ROT_IN,40-ROT_IN);if(all.every(e=>e===d||Math.hypot(e.x-d.x,e.y-ny)>=1.5)){d.y=d.y0=ny;break}}}}
/* assignDef (df.js): the deep zones move with them */
function rotAssign(){const s=rotSide(G.def);G.rot=s;if(!s)return;for(const z of G.zone)if(z[1].dep>=15)z[1].y=rotY(z[1].y,s)}
/* p2.js snap, after assignDef: pick the robber (p.rob) and set the CASUAL rotation tip */
function robSnap(p){try{if(!p||p.type!=='pass'||p.dr||robOff())return;
 if(G.rot&&!G.dfo&&G.poss!=='opp')robTip('rot');
 const D=G.def;if(!D||!ROB_ON.includes(D.id))return;const pl=G.plUsed,o=pl?readOrder(pl):null;if(!o||!o.list.length)return;
 const i=o.list[0].i,r=G.recs[i];if(!r||r.route==='block')return;const bp=(r.path&&r.path[0])||{x:r.x,y:r.y};
 let best=null,bd=ROB_R;for(const z of G.zone){if(z[1].dep>=15)continue;const q=Math.hypot(z[0].x-bp.x,z[0].y-bp.y);if(q<bd){bd=q;best=z[0]}}
 if(!best)return;const tr=roTier(pl.p[i]||{});p.rob={d:best,i,i2:o.list.slice(1,3).map(e=>e.i),t0:Math.max(.3,ROB_BT[tr]-ROB_T)}}catch(e){quiet('rob:robSnap',e)}}
/* zoneStep (df.js), before the zone rules, while the ball is not yet thrown: true = the robber moved this frame */
function robStep(d,p,dt){const R=p.rob;if(!R||R.d!==d||p.phase!=='back'||p.t<R.t0)return false;const r=G.recs[R.i],q=G.qb;if(!r||!q)return false;
 const tx=r.x+(r.vx||0)*ROB_LEAD,ty=r.y+(r.vy||0)*ROB_LEAD,ux=tx-q.x,uy=ty-q.y,L=Math.hypot(ux,uy)||1;
 steer(d,tx-ux/L*ROB_IN,clamp(ty-uy/L*ROB_IN,.5,39.5),d.spd,40,dt);mv(d,dt);R.on=1;return true}
/* the coach's note flags for this snap (cn.js cnEnd): rb 'i' = they robbed read #1, 'o' = completed to read #2 / #3 past the robber; rt 'i' / 'o' the same for the rotation */
function robNote(e,kind,x){try{const p=G.play;if(!p||p.type!=='pass'||!p.land)return;const pk=kind==='int'||kind==='pick6',cm=!!p.ct&&!pk&&kind!=='fumble',tg=p.it,yd=kind==='td'?100-e.los:(+x||e.los)-e.los;
 const R=p.rob;if(R&&R.on&&tg){const rr=G.recs[R.i];
  if(tg===rr&&(pk||kind==='incomplete')&&(p.wby===R.d||Math.hypot(R.d.x-p.land.x,R.d.y-p.land.y)<3)){e.rb='i';robTip('rob')}
  else if(cm&&R.i2.some(i=>G.recs[i]===tg))e.rb='o'}
 if(G.rot&&tg){const by=20+BD(),sd=Math.sign((tg.y0!=null?tg.y0:tg.y)-by)||0;
  if(sd===-G.rot&&cm&&yd>=15)e.rt='o';else if(sd===G.rot&&(pk||kind==='incomplete'||(cm&&yd<=2)))e.rt='i'}}catch(e){quiet('rob:robNote',e)}}
/* CASUAL: a one-time tip on ors.js's tip line */
function robTip(k){try{if(G.dfo||!styShows('firstTips'))return;const key='pixelPigskin.'+k+'tip';if(lsGet(key)==='1')return;lsSet(key,'1');G.tipTxt=k==='rob'?ROB_TIP():ROT_TIP();G.hotMsg=performance.now()}catch(e){quiet('rob:robTip',e)}}
/* ----- #673 (owner, Dec 28: 'seems like playing too far off and letting all short stuff through') PIXEL'S CORNERS: TIGHT OR OFF, EVERY PLAY.
   Logic only, PIXEL only: on GRIDIRON the pack does this itself, so every function here gives today's game there (clOff).
   1. clPick (p2.js formation): each outside corner gets his own look for the down: 'T' tight (about 2 yd), 'O' off (about 9.5 yd) or none (the call's own 5 to 8). More tight on 3rd and short, against a player who keeps
      throwing short and from a MAN PRESS team; more off on 3rd and long, for a late lead and against deep throws. Levels 1 to 3 stand tight less often. It draws nothing: a hash of the game's random state.
   2. clAlign (df.js alignDef): he stands there before the snap, so the player can read it.
   3. clStep (df.js zoneStep): a tight corner in a zone runs with his receiver first, for CL_CARRY yd, from underneath: the short route is his, over the top he can be beaten. Then his zone's own rules go on.
   4. #716: every defender runs at his own speed (p2.js snap); how a corner stands says how far he keeps after the snap: tight 0, else CUSH, off CUSH_O (cuOf), in man and in a zone. clSit: CL_SITN of the last 6 throws were short (G.sht).
   CL_ON=false: the game before. ----- */
let CL_ON=true,CL_T=.42,CL_O=.22,CL_TX=2,CL_OX=9.5,CL_CARRY=11,CL_NX=[7,.35,4.5],CL_SITN=4;
const clGame=()=>!!G&&CL_ON&&!penOn()&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on);
const clLv=()=>clamp(5+DK(),1,11);
const clSit=()=>clGame()&&Array.isArray(G.sht)&&G.sht.filter(x=>x===1).length>=CL_SITN;
/* #716: how far a man defender (and an off corner in a zone) keeps from a receiver who runs at him: CUSH yd, CUSH_O for a corner who stands off and in PREVENT. A tight corner keeps none (p2.js). */
const CUSH=3,CUSH_O=7,cuOf=d=>G.def&&G.def.fam==='V'?CUSH_O:CUSH;
/* every throw: 1 = short (under 9 yd past the line), 2 = 16+ yd, 0 = between; the last 6 */
function clThrow(L){try{if(!clGame()||G.poss!=='me')return;const a=G.sht||(G.sht=[]),d=L.x-G.los;a.push(d<9?1:d>=16?2:0);while(a.length>6)a.shift()}catch(e){quiet('rob:clThrow',e)}}
function clPick(){if(!G)return;G.cl=null;if(!clGame()||CHEAT_K===0||!G.recs||G.pat)return;const g=100-G.los,f=G.def&&(G.def.fam||DC_FAM[G.def.id]);if(!f||f==='B'&&g>10||f==='V')return;
 const tg=Math.max(0,G.fd-G.los),c=dfCtx(false),dp=(G.sht||[]).filter(x=>x===2).length,sty=typeof dsNow==='function'?dsNow():null;let t=CL_T,o=CL_O;
 if(G.down>=3&&tg<=3){t+=.28;o-=.16}else if(G.down>=3&&tg>=8){t-=.14;o+=.2}
 if(clSit())t+=.2;else if(dp>=3){t-=.1;o+=.18}
 if(sty==='man')t+=.12;else if(sty==='bend')o+=.12;
 if(c.late>0){t-=.15;o+=.25}
 if(g<=10){t=g<=5?CL_GT[1]:CL_GT[0];o=CL_GO}   /* #698: near the goal there is nothing behind them to protect */
 t=clamp(t*clamp(.4+.2*(clLv()-1),.4,1),.04,.75);o=clamp(o,.04,.6);if(t+o>.95)o=.95-t;
 const roll=k=>{const u=(dsHash((G.rs|0)+':cl:'+k)>>>4)%10000/10000;const f=g>10&&!clSit()?PIQ.stand(u):undefined;return f!==undefined?f:u<t?'T':u<t+o?'O':null};
 G.cl=[roll('a'),roll('b'),roll('s')]}
/* no draws: the same every time the men line up for this down. Looks by receiver: the outside one on each side (G.cl[0], [1]), then the slot (G.cl[2]); no look = CL_NX yd at most, closer at higher levels */
/* the room a corner gives when he has no special look: closer at higher levels in the open field, and near the goal the NFL's 5 yd (6 to 10 to go) and 3.5 (1 to 5) */
const CL_GT=[.3,.4],CL_GO=.06,CL_GC=[[5,3.5],[10,5]];
const clRoom=l=>{let x=Math.max(CL_NX[2],CL_NX[0]-CL_NX[1]*(clLv()-1));for(const q of CL_GC)if(100-l<=q[0]){x=Math.min(x,q[1]);break}return x};
function clAlign(D,all,l,bd){for(const d of all){d.cl=null;d.clr=null}const C=G.cl||(l>=90&&clGame()&&!G.pat?[null,null,null]:null);if(!C)return;const by=20+bd,used=new Set(),W=[];
 [-1,1].forEach((s,k)=>{let r=null;G.recs.forEach((q,i)=>{if(i<3&&l-q.x<4&&s*(q.y-by)>=7&&(!r||s*(q.y-r.y)>0))r=q});if(r)W.push([r,C[k]])});
 G.recs.forEach((q,i)=>{if(i<3&&l-q.x<4&&!W.some(w=>w[0]===q))W.push([q,C[2]])});
 for(const[r,w]of W){let d=null,b=2.6;D.p.forEach((q,i)=>{const e=all[i];if(!e||used.has(e)||q.r!=='DB'||e===G.chD||e===G.tlD||e.x-l<3.2||e.x-l>11)return;const m=Math.abs(e.y-r.y);if(m<b){b=m;d=e}});if(!d)continue;used.add(d);
  const x=Math.min(dfDeep(1),l+(w==='T'?CL_TX:w==='O'?CL_OX:Math.min(d.x-l,clRoom(l))));if(w==='O'&&d.x>=x||!all.every(e=>e===d||Math.hypot(e.x-x,e.y-d.y)>=1.5))continue;
  d.x=d.x0=x;d.cl=w||null;d.clr=r}}
function clStep(d,z,p,dt){const r=d.clr,l=G.los;if(!r||r.route==='block'||p.phase!=='back'&&p.phase!=='air'||d.clx===p)return false;
 if(r.x>l+CL_CARRY||Math.abs(r.y-z.y)>z.w+5){d.clx=p;return false}
 if(z.dep<15&&r.vx>3&&r.x>l+4&&zPass(d,r)){d.clx=p;return false}   /* #738: a deep man has him: he stays with his short zone */
 if(p.t<d.delay)return true;
 if(d.cl==='O')steer(d,Math.min(DF_IN,z.dep<15?Math.max(d.x0,l+z.dep):DF_IN,Math.max(d.x,r.x+CUSH_O+Math.max(0,r.vx)/6)),r.y,d.spd,36,dt);else steer(d,r.x+(r.vx>3?-.3+r.vx/6:.5),r.y,d.spd,36,dt);mv(d,dt);return true}   /* #874: r.vx/6: who follows a point lags a sixth of a second */
/* ----- #694 (#588; owner, Dec 29: 'proceed with 588. can you add it to pixel also?') TWO MEN ON THE FAVORITE RECEIVER. Logic only.
   WHO AND WHEN, both engines: dbLog (p3.js applyPlay) keeps the last DB_N throws (receiver, yards downfield; G.tgl, saved with the game). dbPick (p2.js formation) rolls once a down: the more one of WR1 to TE gets, the more often they double him
      (DB_P), more at higher levels, on 3rd and long and with a late lead, never on a BLITZ or PREVENT call; G.dbt={who, i, how}: 'under' = hit short, a second man underneath; 'over' = hit deep, a safety over the top.
      On GRIDIRON DEFENSE GAMBLES scales it (1 = never, 3 = as is) and pe.js sends it (setup.def.dbl); the pack plays it.
   HOW, PIXEL: dbAlign (df.js alignDef): the helper leans to him before the snap, unless the look is a disguise; dbSnap (p2.js snap, after the jobs are out): the nearest zone man of that kind helps; dbStep (df.js zoneStep) plays it.
      His zone stays empty: that is the price. Nobody in a zone fits = no double.
   It draws nothing (a hash). DB_ON=false: the game before. ----- */
let DB_ON=true,DB_P=[.18,1.6,.38,.7],DB_REACH=[16,20],DB_LEAN=[6,7];let DB_UX=1.2,DB_OX=1.5;const DB_N=8,DB_MIN=4,DB_FAR=17;
const dbGame=()=>!!G&&DB_ON&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&CHEAT_K!==0;
const dbZ=a=>a&&(a.z||a.zr||a.dp)||null;
/* the favorite: {who, share, dep} or null; a newer throw counts a little more */
function dbFav(){const a=G&&G.tgl;if(!Array.isArray(a)||a.length<DB_MIN)return null;const w={};let sum=0;a.forEach((e,i)=>{const k=Math.pow(.92,a.length-1-i);sum+=k;const q=w[e[0]]||(w[e[0]]={k:0,n:0,d:0});q.k+=k;q.n++;q.d+=k*e[1]});
 let b=null;for(const s in w)if(s!=='RB'&&w[s].n>=3&&(!b||w[s].k>w[b].k))b=s;return b&&w[b].k/sum>=DB_P[2]?{who:b,share:w[b].k/sum,dep:w[b].d/w[b].k}:null}
function dbPick(){if(!G)return;G.dbt=null;if(PIQ.on&&PIQ.learn&&!penOn()||!dbGame()||!G.recs||G.pat||G.los>=88)return;const f=G.def&&(G.def.fam||DC_FAM[G.def.id]);if(!f||f==='B'||f==='V')return;const v=dbFav();if(!v)return;
 let k=1;if(penOn()){const g=typeof peGamble==='function'?peGamble():3;if(!(g>1))return;k=Math.min(1.6,Math.sqrt((g-1)/2))}
 const lv=clLv(),tg=Math.max(0,G.fd-G.los);let p=(DB_P[0]+DB_P[1]*(v.share-DB_P[2]))*clamp(.3+.14*(lv-1),.3,1.15)*k;if(G.down>=3&&tg>=5)p+=.1*k;if(dfCtx(false).late>0)p+=.1*k;
 const h=dsHash((G.rs|0)+':db:'+G.los+':'+G.down);if((h>>>4)%10000/10000>=Math.min(DB_P[3],p))return;
 const i=G.recs.findIndex(r=>PE_SLOT[plSlot(r)]===v.who);if(i<0||G.recs[i].route==='block')return;G.dbt={who:v.who,i,how:v.dep<11?'under':'over'}}
/* GRIDIRON: what the pack gets; nothing on a run, a try, or without DEFENSE GAMBLES (the quiz) */
const dbSend=type=>G&&G.dbt&&penOn()&&type!=='run'&&!G.pat&&peGamble()>1?{who:G.dbt.who,how:G.dbt.how}:null;
/* the helper among L = [[defender, dep, y]]: the nearest underneath man or the nearest deep man; never one who already cheats, tells or plays a corner's look on him */
function dbHelp(L,o2){const r=G.recs[G.dbt.i],ov=o2||G.dbt.how==='over';let b=null,bd=DB_REACH[ov?1:0];for(const[d,dep]of L){if((dep>=15)!==ov||d===G.chD||d===G.tlD||d.clr===r||G.dl&&G.dl.includes(d))continue;const q=Math.abs(d.y-r.y);if(q<bd){bd=q;b=d}}return b||ov?b:dbHelp(L,true)}   /* nobody underneath fits (man coverage): the deep man */
function dbAlign(D,all,l){if(G.dbt)G.dbt.d=null;if(!G.dbt||penOn()||D!==G.def)return;const r=G.recs[G.dbt.i],L=[];D.p.forEach((s,i)=>{const z=dbZ(s.as);if(z&&all[i])L.push([all[i],z[0]])});const d=dbHelp(L);if(!d)return;
 const m=DB_LEAN[G.dbt.how==='over'?1:0],s=Math.sign(r.y-d.y)||1;for(const k of[0,1.5,3]){const ny=clamp(d.y+s*Math.min(m-k,Math.max(0,Math.abs(r.y-d.y)-1)),1.5,38.5);if(all.every(e=>e===d||Math.hypot(e.x-d.x,e.y-ny)>=1.5)){d.y=d.y0=ny;G.dbt.d=d;return}}}
function dbSnap(p){p.dbl=null;if(!G.dbt||penOn()||p.type!=='pass'||p.dr||!dbGame())return;const r=G.recs[G.dbt.i];if(!r||r.route==='block')return;
 const own=G.zone.find(z=>z[0]===G.dbt.d);let d=own?own[0]:dbHelp(G.zone.map(z=>[z[0],z[1].dep]));if(!d||p.rob&&p.rob.d===d)return;const z=G.zone.find(q=>q[0]===d);p.dbl={d,r,how:z&&z[1].dep>=15?'over':'under',who:G.dbt.who}}
/* true = he moved this frame. Underneath: between the QB and the receiver until he is DB_FAR yd out; over the top: DB_OX yd deeper, never pulled forward by a man running at him */
function dbStep(d,p,dt){const B=p.dbl,r=B.r,q=G.qb;if(p.phase!=='back')return false;if(p.t<d.delay)return false;
 if(B.how==='under'){if(r.x-G.los>DB_FAR)return false;const ax=r.x+(r.vx||0)*.2,ay=r.y+(r.vy||0)*.3,ux=ax-q.x,uy=ay-q.y,n=Math.hypot(ux,uy)||1;steer(d,Math.max(G.los+1,ax-ux/n*DB_UX),clamp(ay-uy/n*DB_UX,.5,39.5),d.spd*.95,34,dt)}
 else steer(d,Math.min(109,Math.max(r.x+DB_OX+(r.vx>3?r.vx*.2:0),r.vx>3?d.x:Math.min(d.x,G.los+11))),r.y,d.spd,28,dt);
 mv(d,dt);B.on=1;return true}
/* every play of mine, both engines, from its result (p3.js applyPlay): a throw is logged, and the coach's note (the newest G.cnL entry) learns what the double did: 'i' = thrown at him anyway, no catch; 'o' = 8+ yd to somebody else.
   GRIDIRON tells no landing spot for a miss, so the route says short or deep */
const DB_DEEP=/^(GO|POST|CORNER|WHEEL|SEAM|FADE)/;
function dbLog(r){try{const f=r&&r.rc;if(!f||!f.pass||!f.tgt||!DB_ON||G.poss==='opp'||G.pat||r.kind==='sack'||!/^(WR|TE|RB)/.test(f.tgt))return;const k=r.kind,l=G.los,dep=f.ctx!=null?Math.round(f.ctx-l):r.dep!=null?r.dep:DB_DEEP.test(f.route||'')?18:7;
 const q=r.eng&&r.eng.dbl,B=q&&q.help?q:r.dbl?{who:r.dbl}:null,e=G.cnL&&G.cnL[G.cnL.length-1];
 if(B&&e&&e.s==='o'&&e.los===l){const cm=k!=='int'&&k!=='pick6'&&k!=='incomplete'&&k!=='fumble',yd=k==='td'?100-l:(+r.x||l)-l;if(f.tgt===B.who){if(!cm){e.db='i';e.dw=B.who}}else if(cm&&yd>=8){e.db='o';e.dw=B.who}}
 if(!dbGame())return;const a=G.tgl||(G.tgl=[]);a.push([f.tgt,dep]);while(a.length>DB_N)a.shift()}catch(q){quiet('rob:dbLog',q)}}

/* ===== tl.js ===== */
/* ----- v4.11 (Gameplay job #52) BLITZ TELLS (and bluffs) + the 2ND-HALF PLAN (owner, Dec 12; claude/pixel-pigskin-prompt-tells-halftime.md). Logic only: no drawing, no page, no storage
   (the one-time CASUAL tip uses ors.js's tip line: G.tipTxt + G.hotMsg; the "!" over the walked-up defender is Build's: G.tlD pre-snap).
   1. TELLS, rolled once per snap's set-up (tlPick, after chPick) from G.rs, shown in alignDef (tlAlign):
      - a REAL BLITZ (an LB or DB rusher, 5+ rushers): with TELL_P[level] that rusher walks up: an LB to TELL_LB yd off the ball in his gap, a DB to TELL_DB yd.
        The simulated-pressure schemes (FAKE_BLITZ: CREEPER and the DROP versions) always show it.
      - a COVERAGE snap: with BLUFF_P[level] one off-ball LB (else a nickel) walks up the same way and bails at the snap to his own job (he starts closer, so he's late).
      - the CLUE: on a real MAN blitz the middle deep defender walks down TELL_SDN yd with TELL_CLUE; on a bluff he stays deep with TELL_CLUE (walks down 1 - TELL_CLUE).
      Not on: bear / goal-line fronts, prevent, DEFENSE ONLY, online, the guided drive. TELL_ON=false: no draws, the old game.
   2. THE 2ND-HALF PLAN (htPlan, at halftime; levels 3+ where the read is on): from the 1st-half coach's log (cn.js G.cnL, e.h = 1):
      - the shipped pass play with the most yards (HT_MIN+ calls, HT_YD+ yd): in the 2nd half its answer gets +HT_CAP on the read's cap when the play read fires on it (G.htP);
      - if the area that gained the most was DEEP (20+ yd in the air, HT_DYD+ yd): two-high calls weigh HT_DEEP more in the 2nd half (G.htA = 'deep').
      The halftime line says it (tnl / tryl) and G.htFact is the recap's one fact. HT_ON=false: nothing. ----- */
let TELL_ON=true,HT_ON=true;
const TELL_P=[.85,.78,.70,.62,.55,.50,.45,.42,.38,.35],BLUFF_P=[.05,.075,.10,.125,.15,.175,.20,.217,.233,.25],TELL_CLUE=.75,TELL_LB=1.5,TELL_DB=3,TELL_SDN=4;
const HT_CAP=.10,HT_DEEP=1.2,HT_MIN=3,HT_YD=30,HT_DYD=40;
const TELL_TIP=()=>tx('tip.blitz');   /* v4.57 (#135): CASUAL words (CASUAL has no CHECK) */
const tlOff=()=>!TELL_ON||!G||G.dfo||G.tut||G.online||(typeof OL!=='undefined'&&OL.on)||!G.recs;
/* the real scheme's walk-up candidates: LB / DB players who rush (or green-dog) */
const tlRushers=D=>(D.p||[]).map((s,i)=>({s,i})).filter(o=>o.s.r!=='DL'&&(!o.s.as||o.s.as.gd!=null)).map(o=>o.i);
/* p2.js formation, after chPick: G.tl = {k:'T' (a tell) | 'B' (a bluff), i (the real rusher's slot, for 'T'), real (a real blitz, not simulated), man (a man blitz), clue (the safety walks down)} or null */
function tlPick(){if(!G)return;G.tl=null;G.tlD=null;if(tlOff())return;const D=G.def;if(!D||!D.p)return;const f=D.fam||DC_FAM[D.id];if(f==='B'||f==='V')return;
 const lv=clamp(DIFF(),1,10)-1,{R,M}=defRMZ(D),ix=tlRushers(D),fake=FAKE_BLITZ.includes(D.id);
 if(ix.length&&(R>0||fake)){if(grn()>=(fake?1:TELL_P[lv]))return;const man=!fake&&M>=3;G.tl={k:'T',i:ix[0],real:!fake,man,clue:man?grn()<TELL_CLUE:false,def:D}}
 else if(R<=0&&!ix.length){if(grn()>=BLUFF_P[lv])return;G.tl={k:'B',real:false,man:false,clue:grn()>=TELL_CLUE,def:D}}}
/* alignDef (df.js), after the cheats: the walk-up and the clue on the shown look's players (no draws: the same every time it's called) */
function tlAlign(D,all,l,bd){const T=G.tl;G.tlD=null;if(!T||T.def!==G.def||tlOff())return;   /* only for the scheme it was rolled for */const by=20+bd,free=(d,x,y)=>all.every(e=>e===d||Math.hypot(e.x-x,e.y-y)>=1.5);
 const put=(d,x,y)=>{for(const dx of[0,1])for(const dy of[0,1,-1,2,-2,3,-3]){const ny=clamp(y+dy,1.5,38.5);if(free(d,x+dx,ny)){d.x=d.x0=x+dx;d.y=d.y0=ny;return true}}return false};   /* v4.25: 1.5 yd from every teammate (BALANCE CHECK v4.24 pile-ups); a step deeper or 3 yd over if he must, else no walk-up */
 let d=null,x=0,y=0;
 if(T.k==='T'){const R=G.def,s=R.p[T.i];if(!s)return;const sp=s.al(l,G.recs,bd,defCtx(G.recs,l,bd,R));let b=99;
  D.p.forEach((q,j)=>{const e=all[j];if(!e||q.r!==s.r)return;const k=Math.hypot(e.x-sp.x,e.y-sp.y);if(k<b){b=k;d=e}});
  if(d){x=l+(s.r==='LB'?TELL_LB:TELL_DB);y=sp.y}}
 else{let b=99;D.p.forEach((q,j)=>{const e=all[j];if(!e||q.r!=='LB'||e.x-l<2.5)return;const k=Math.abs(e.y-by);if(k<b){b=k;d=e}});
  if(d){x=l+TELL_LB;y=d.y}else{D.p.forEach((q,j)=>{const e=all[j];if(!e||q.r!=='DB'||e.x-l>=8||e.x-l<TELL_DB)return;const k=Math.abs(e.y-by);if(k<b){b=k;d=e}});if(d){x=l+TELL_DB;y=d.y}}}
 if(!d||!put(d,Math.min(d.x,x),y))return;G.tlD=d;
 if(T.clue){let s=null,b=99;for(const j of chDeep(D)){const e=all[j];if(!e||e===d)continue;const k=Math.abs(e.y-by);if(k<b){b=k;s=e}}if(s)put(s,Math.max(l+5,s.x-TELL_SDN),s.y)}}   /* #892: the tip (tlTip) comes when the line-up is ready, not here: here the new down's play isn't known yet */
/* #892: the tip says what works against extra rushers, a quick throw or a screen; it waits (the key stays) until he has a play of that kind called. Over a DIVE or a CORNER POST it told a new player the opposite of his own call */
function tlTipFits(){const p=callPlay()||G&&G.cpt;return !!p&&!p.run&&['QUICK','SCREEN'].includes(playType(p))}
function tlTip(){try{if(!styShows('firstTips')||!tlTipFits()||lsGet('pixelPigskin.telltip')==='1')return;lsSet('pixelPigskin.telltip','1');G.tipTxt=TELL_TIP();G.hotMsg=performance.now()}catch(e){quiet('tl:tlTip',e)}}
/* cn.js cnEnd: the coach's note flags (e.tl: 'o' = you read a real blitz and gained 8+, 'i' = a real tell you didn't answer ended in a sack or a pick,
   'b' = you checked against a bluff and lost yards), plus the area (e.ar) and the half (e.h) for the halftime plan */
function tlNote(e,kind,x){try{const p=G.play;if(!p)return;e.h=G.half?2:1;const yd=kind==='td'?100-e.los:(+x||e.los)-e.los,pk=kind==='int'||kind==='pick6';
 if(p.type==='run'||p.dr)e.ar='run';else if(p.land){e.ar=p.land.x-e.los>=20?'deep':Math.abs(p.land.y-(20+BD()))>=9?'out':'mid'}
 const T=G.tl;if(!T||!G.tlD)return;const pl=G.plUsed,scr=!!(pl&&/SCREEN/i.test(pl.name||'')),hot=p.hotI!=null&&p.it&&G.recs[p.hotI]===p.it,ans=!!(G.ckHot||G.ckRun||scr||hot);
 if(T.k==='T'&&T.real){if(ans&&yd>=8&&!pk&&kind!=='fumble')e.tl='o';else if(!ans&&(pk||kind==='sack'))e.tl='i'}
 else if(ans&&(G.ckHot||G.ckRun)&&yd<0)e.tl='b'}catch(e2){quiet('tl:tlNote',e2)}}
/* p3.js showHalf: the plan, or null. {line, try} */
function htPlan(){try{G.htP=null;G.htA=null;G.htFact=null;if(!HT_ON||!G||G.dfo||G.tut||G.online||(typeof OL!=='undefined'&&OL.on)||!tnLv())return null;
 const L=(G.cnL||[]).filter(e=>e.s==='o'&&e.h===1);if(!L.length)return null;
 const by={},ar={};for(const e of L){if(e.pn&&tnHasC(e.pn)){const q=by[e.pn]||(by[e.pn]={n:0,y:0});q.n++;q.y+=e.y|0}if(e.ar)ar[e.ar]=(ar[e.ar]||0)+(e.y|0)}
 let P=null;for(const k in by){const q=by[k];if(q.n>=HT_MIN&&q.y>=HT_YD&&(!P||q.y>by[P].y))P=k}
 const top=Object.keys(ar).sort((a,b)=>ar[b]-ar[a])[0],deep=top==='deep'&&ar.deep>=HT_DYD;
 if(!P&&!deep)return null;const parts=[];let tr=null,fact=[];
 if(P){G.htP=P;const id=defId(tnPlFirst(P)),dn=cnDefName(id),alt=cnBeats(id,P);
  parts.push(`THEY'LL SIT ON YOUR ${P} (${by[P].y} YD IN THE 1ST HALF) WITH ${dn}`);if(alt.length)tr=alt.join(' OR ');fact.push(`sitting on ${P} with ${dn}`)}
 if(deep){G.htA='deep';parts.push(P?'AND GIVE MORE SAFETY HELP DEEP':'MORE SAFETY HELP DEEP');if(!tr)tr='UNDERNEATH THROWS';fact.push('more safety help deep')}
 G.htFact='The defense adjusted at halftime: '+fact.join(' and ')+'.';
 return{line:'2ND HALF: '+parts.join(', ')+'.',try:tr}}catch(e){return null}}

/* ===== ds.js ===== */
/* ----- v4.12 (Gameplay job #50) DEFENSIVE PERSONALITIES (owner, Dec 12; claude/pixel-pigskin-prompt-def-personalities.md, claude/pixel-pigskin-defense-smarts-plan.md). Logic only:
   no drawing, no page, no storage. Build draws the scouting card (dsScout) and saves each league team's style (team.dsty = dsStyleOf(team)).
   THE STYLE of this game's opponent (dsGame, kept in G.dsty): G.opp.dsty if the league saved one; else in a league game a stable hash of the team (dsStyleOf);
   in an exhibition a hash of the team and the game's random state at the first pick (no draw from G.rs). Not online, DEFENSE ONLY or the guided drive.
   THE CALL (dsPick, in pickDef0 after the tendency read): no change on short yardage / goal line (dfSy) or late in a half when they lead or trail (the prevent and pressure leans); else 70% (DS_MIX) from the
   style's card weights, 30% the normal pick. In BASIC the card plays its versions as always (dfVar); in ADVANCED a card's weight is shared evenly among its schemes.
   Disguise x dis (dDisg), cheats x ch (chPick), and RUN-STOPPER's cheats are half LB CROWD. PERSONALITY=false: no draws, the old game. ----- */
let PERSONALITY=true;
const DS_MIX=.7,DS_TIP=()=>tx('tip.scout');
const DS_BAL={c2:.12,c3:.14,c4:.10,c1:.12,c2m:.08,fz:.08,b1:.08,c0:.06,drop8:.06,under:.08,c6:.08};
const DS_STY={
 blitz:{name:'BLITZ-HAPPY',w:{c0:.20,b1:.20,fz:.30,drop8:.15,c2m:.15},dis:1,ch:1.3,plays:['screens','DBL WING DEEP','COMEBACKS','LEVELS'],kind:'screens and quick throws',
  line:'They bring pressure, most of all on 3rd down.',feat:e=>e.f==='BLITZ',fw:'blitzed'},
 /* v4.47 (Bots #112): bend has no pv share: dsPick ignores the prevent rule, so prevent comes only from the late-half picker */
 bend:{name:"BEND-DON'T-BREAK",w:{c2:.20,c4:.30,c6:.10,c3:.25,drop8:.15},dis:1,ch:.7,plays:['COMEBACKS','WIDE SWING','DBL WING DEEP','STICK NOD'],kind:'comebacks and swings underneath',
  line:'They keep everything in front of them and make you go the long way.',feat:e=>e.f==='ZONE'||e.f==='TWO'||e.f==='PREVENT',fw:'sat back in zone'},
 man:{name:'MAN PRESS',w:{c1:.20,c2m:.35,'2mrat':.30,b1:.05,c4:.10},dis:.7,ch:1,plays:['EMPTY TOSSER','BUNCH SCREEN','EMPTY DIG','2TE MESH'],kind:'bunch sets, rubs and crossers',
  line:'They press your receivers and play man all over the field.',feat:e=>e.f==='MAN',fw:'played man'},
 run:{name:'RUN-STOPPER',w:{bear:.25,under:.30,c3:.20,'2mrat':.15,c2:.10},dis:1,ch:1,lb:1,plays:['screens','2TE MESH','COMEBACKS','play-action'],kind:'screens and play-action',
  line:'They load the box to stop the run.',feat:e=>['bear','under','c3','2mrat','c2'].includes(e.d),fw:'loaded the box'},
 disg:{name:'DISGUISE-HEAVY',w:DS_BAL,dis:2,ch:.6,plays:[],kind:'reading it after the snap: progressions and hot routes',
  line:'They show one thing and play another.',feat:e=>true,fw:'disguised'},
 bal:{name:'BALANCED',w:DS_BAL,dis:1,ch:1,plays:['COMEBACKS','2TE MESH','LEVELS'],kind:'a bit of everything',
  line:'They mix it up with no clear habit.',feat:e=>true,fw:'mixed it up'}};
const DS_KEYS=['blitz','bend','man','run','disg','bal'];
const dsHash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
/* the style a league team keeps (Build saves it as team.dsty when the league is made) */
function dsStyleOf(team){if(!team)return'bal';if(team.dsty&&DS_STY[team.dsty])return team.dsty;return DS_KEYS[dsHash(team.id!=null?team.id:team.name)%DS_KEYS.length]}
const dsOff=()=>!PERSONALITY||!G||G.dfo||G.tut||G.online||(typeof OL!=='undefined'&&OL.on);
/* this game's style key, or null */
function dsGame(){if(dsOff()||G.dsty==='off')return null;   /* 'off': no style this game (tests) */if(G.dsty&&DS_STY[G.dsty])return G.dsty;const o=G.opp||{};
 G.dsty=o.dsty&&DS_STY[o.dsty]?o.dsty:G.exh?DS_KEYS[dsHash((o.name||'')+':'+(G.rs|0))%DS_KEYS.length]:dsStyleOf(o);return G.dsty}
/* v5.93 (#588, owner Dec 27: 'make defense more varied ... so not same play over and over') THE STYLE CHANGES DURING THE GAME. G.dsty stays the team's own style (scouting line, league, coach note).
   Their first drive on the field is always their own style; every later drive it is their own DS_OWN of the time, else one of the other five. DS_FDS first downs in one drive and they change at once: what they did
   wasn't working. No draws: a hash of the game's seed and the drive (G.dsv, saved with the game), so a resumed game goes on the same. RANKED and the DAILY keep one style a game. DS_VARY=false: the old game. */
let DS_VARY=true;const DS_OWN=.5,DS_FDS=2;
const dsHold=()=>!DS_VARY||!!rkOf()||!!G.daily||(!!S&&S.id==='daily');
function dsNow(){const k=dsGame();if(!k||dsHold())return k;const dr=(G.ost&&G.ost.dr)|0,fd=(G.st&&G.st.fdn)|0;let v=G.dsv;
 const pick=(t,not)=>{const h=dsHash(v.g+':'+t+':'+k);if(k!==not&&h%1000<DS_OWN*1000)return k;const L=DS_KEYS.filter(x=>x!==k&&x!==not);return L[(h>>>12)%L.length]};
 if(!v||!DS_STY[v.k]||v.o!==k)v=G.dsv={g:gameSeed(),o:k,d:dr,k,f:fd,n:0};
 else if(v.d!==dr){v.d=dr;v.f=fd;v.n=0;v.k=pick(dr,null)}
 else if(fd-v.f>=DS_FDS){v.f=fd;v.n++;v.k=pick(dr+'.'+v.n,v.k)}
 return v.k}
/* one number for this game, the same after a resume; no draw from G.rs */
function gameSeed(){if(typeof G.gsd!=='number')G.gsd=dsHash((typeof G.dseed==='number'?G.dseed:G.rs|0)+':'+((G.opp&&G.opp.name)||''));return G.gsd}
const dsCur=()=>{const k=dsNow();return k?DS_STY[k]:null};
/* df.js pickDef0: the style's call, or null for the normal pick */
function dsPick(){const st=dsCur();if(!st||!G.recs)return null;if(dfSy())return null;const c=dfCtx(false);if(c.late&&!(COACH.pv&&fgBeats(c)))return null;   /* v4.17 (#61): late in a half, leading or trailing, the normal pick decides (prevent / pressure leans) */
 if(grn()>=DS_MIX)return null;const A=dfAI();let t=0;const L=[];for(const id in st.w){const ms=A.filter(d=>(dfxAdv()?dfBasicId(d.id):d.id)===id);if(!ms.length)continue;L.push([ms,st.w[id]]);t+=st.w[id]}
 if(!t)return null;let r=grn()*t;for(const[ms,w]of L){r-=w;if(r<0)return ms.length>1?ms[Math.min(ms.length-1,Math.floor(grn()*ms.length))]:ms[0]}return L[L.length-1][0][0]}
const dsDis=()=>{const s=dsCur();return s?s.dis:1},dsCh=()=>{const s=dsCur();return s?s.ch:1};
/* chPick: RUN-STOPPER's cheats are half LB CROWD */
const dsSplit=()=>{const s=dsCur();return s&&s.lb?[.25,.5]:CHEAT_SPLIT};
/* the plays in my book that beat a style (2-3), or [] */
function dsBeats(key,book){const st=DS_STY[key];if(!st||!Array.isArray(book))return[];const o=[];book=book.filter(p=>!pxOut(p)&&!sugVer(p));
 for(const w of st.plays){if(o.length>=3)break;const m=w==='screens'?book.filter(p=>p&&/SCREEN/i.test(p.name||'')):w==='play-action'?book.filter(p=>p&&p.pa):book.filter(p=>p&&p.name===w);
  for(const p of m){if(o.length>=3)break;if(!o.includes(p.name)){o.push(p.name);if(w==='screens'||w==='play-action')break}}}return o}
/* the scouting card's line: {key, name, line, plays, text}. Before a hand-played game: dsScout(dsGame() or dsStyleOf(team), my book, their name) */
function dsScout(key,book,team){const st=DS_STY[key];if(!st)return null;const pl=dsBeats(key,book||[]);
 const hurt=pl.length?(pl.length===1?pl[0]:pl.slice(0,-1).join(', ')+' and '+pl[pl.length-1])+(pl.length>1?' hurt them.':' hurts them.'):cap1(st.kind)+(key==='disg'?' beat them.':' hurt them.');
 return{key,name:st.name,line:st.line,plays:pl,text:'SCOUTING: '+(team?String(team).toUpperCase()+' · ':'')+st.name+'. '+st.line+' '+hurt}}
/* cn.js coachNote: did I attack the style? A finding, or null (filled only where no other finding is) */
function dsNote(L){try{const k=G&&G.dsty,st=k&&DS_STY[k];if(!st||!L.length)return null;const book=(S&&S.plays)||[];const bt=dsBeats(k,book);
 const vs=L.filter(st.feat),mine=L.filter(e=>e.pn&&(bt.includes(e.pn)||(st.plays.includes('screens')&&/SCREEN/i.test(e.pn)))),y=mine.reduce((a,e)=>a+(e.y|0),0);
 if(mine.length>=2&&y>=25)return{k:'work',key:'DS',text:`They ${st.fw} ${vs.length} times; your ${bt.length?bt.slice(0,2).join(' and '):st.kind} went for ${y} yards.`,try:null};
 if(vs.length>=8&&mine.length<=1&&bt.length)return{k:'hurt',key:'DS',text:`They were ${st.name} and you rarely went at it. ${bt.slice(0,2).join(' and ')} beat that.`,try:`${bt.slice(0,2).join(' OR ')} AGAINST A ${st.name} DEFENSE`};
 return null}catch(e){return null}}

/* ===== dm.js ===== */
/* ----- v4.18 (Gameplay job #66) DOUBLE MOVES: the BITE (Bots, Dec 12; claude/pixel-pigskin-prompt-double-moves.md, prototype D:\PigskinBots\np\dbl2.js / dbl3.js). Logic only.
   The routes (pd.js routePath): sluggo (slant fake, then up), stgo (stutter-go: hitch fake, then up), outup (out fake, then up). Elsewhere they count as a go of depth d.
   THE BITE: when a receiver on one of them reaches path index 2 (the end of the fake), each MAN defender on him (G.cover) within BITE_R yd rolls once (G.rs, stored on the play):
   with BITE_P[level] x BITE_RT[route] (x BITE_CH for the cheating corner G.chD) + the setup bonus (BITE_SET for each of the last 10 calls that ran the fake's route with that same
   outside receiver, at most BITE_SETCAP) he drives at full speed for BITE_T s toward a point 3 yd past the fake's end in the fake's direction; then man rules resume.
   Zone defenders don't bite (Bots: it changed almost nothing). DM_ON=false: no bites (the routes still draw and play as plain paths). Only these routes roll, so a game with
   the old plays is the same game. ----- */
let DM_ON=true;
const BITE_P=[.45,.43,.41,.39,.37,.35,.33,.30,.27,.25],BITE_R=5,BITE_T=.5,BITE_CH=1.6,BITE_SET=.04,BITE_SETCAP=.20;
const BITE_RT={sluggo:1,stgo:.7,outup:2.0};   /* v4.29: outup 1.3 -> 2.0 (Bots tuning Dec 13) */ //   /* per-route multipliers (start values, not measured: stgo measured strongest, outup weakest) */
const DM_T=new Set(['sluggo','stgo','outup']),DM_FAKE={sluggo:['slant'],stgo:['hitch','curl'],outup:['out']};
/* p2.js snap: remember the outside receivers' routes (the setup bonus reads the last 10) */
function dmSnap(p){try{if(!G||!p||p.type!=='pass')return;const pl=G.plUsed;if(!pl||!pl.p)return;const h=G.dmH||(G.dmH=[]);h.push([pl.p[0]&&pl.p[0].t,pl.p[1]&&pl.p[1].t]);if(h.length>11)h.shift()}catch(e){quiet('dm:dmSnap',e)}}
function dmChance(d,r){const i=G.recs.indexOf(r),lv=clamp(DIFF(),1,10)-1;let q=BITE_P[lv]*(BITE_RT[r.route]||1)*(d===G.chD?BITE_CH:1);
 if(i===0||i===1){const f=DM_FAKE[r.route]||[],h=(G.dmH||[]).slice(0,-1).slice(-10);q+=Math.min(BITE_SETCAP,BITE_SET*h.filter(e=>f.includes(e[i])).length)}return q}
/* p2.js man coverage, before the normal man rule: true = he is biting this frame */
function dmStep(d,r,p,dt){if(!DM_ON||!r||!DM_T.has(r.route))return false;const S=p.bt||(p.bt=new Map());
 if(!S.has(d)){if(r.pi<2||!r.path||r.path.length<2)return false;let b=null;
  if(Math.hypot(d.x-r.x,d.y-r.y)<BITE_R&&(p.dmR=(p.dmR|0)+1)&&grn()<dmChance(d,r)){   /* p.dmR = rolls this snap */const o=r.path[0],a=r.path[1],ux=a.x-o.x,uy=a.y-o.y,L=Math.hypot(ux,uy)||1;b={u:p.t+BITE_T,x:a.x+ux/L*3,y:clamp(a.y+uy/L*3,.5,39.5)};(p.bites||(p.bites=[])).push(d)}
  S.set(d,b)}
 const b=S.get(d);if(!b||p.t>=b.u)return false;steer(d,b.x,b.y,d.spd,60,dt);mv(d,dt);return true}

/* ===== mo.js ===== */
/* ---------- v4.48 PRE-SNAP MOTION (Gameplay, Bots #119; claude/pixel-pigskin-prompt-motion.md). Logic only: no drawing, no page, no storage.
   motCan() = the MOTION button may show (my offense, pre-snap, a play called, not online / DEFENSE ONLY / a try / a fake, once a down).
   motTap() (INP.motion, key M): the slot (WR3), or the TE when the slot is the widest on his side, jogs flat about MOT_DY (3) yd toward the other side of the ball over MOT_OUT s, then (v4.55, Bots #129, MOT_BACK) jogs back to his own spot by MOT_T s
   and sets; the snap waits until he is set. He stays there and his route runs from there (shifted; mirrored if he crossed the ball, so an out still breaks to his new sideline).
   The defense reacts from the REAL scheme (G.def, the jobs assignDef would hand out now):
     man: the defender who has him walks across with him (that's the tell); zone: nobody follows, the underneath zone defenders on his new side bump MOT_BUMP yd toward him;
     rushers stay put. The bluff (chance MOT_BLUFF0 at L1 .. MOT_BLUFF1 at L10, one grn() draw, only on a tap):
     man bluff: his man stays, the nearest underneath defender bumps over (looks like zone); at the snap those two swap jobs.
     zone bluff: the nearest underneath zone defender runs with him (looks like man) and keeps his zone at the snap.
   A CHECK > SWAP after the motion keeps it: alignDef calls motReapply(), which puts the motion man and the defenders who moved back on their motion spots.
   Events: MOTION {i,y0,ty} when he starts, MOTION_SET {i} when he sets, TIP {k:'motion',text} each tap (the screen decides CASUAL / once). G.mot is the state (Build: dotted path, CHECK *). */
const MOT_ON=true,MOT_BACK=true,MOT_OUT=.8,MOT_T=1.6,MOT_DY=3,MOT_BUMP=1.5,MOT_GAP=1.5,MOT_NUM=7,MOT_BLUFF0=.05,MOT_BLUFF1=.25;   /* v4.51 (Bots #123): 3 yd (was 7): a 7 yd move broke the next play's spacing; 3 yd keeps the tell */
const MOT_TIP=()=>tx('tip.motion');
const M_TY=(ty,s,o)=>ty+s*o;
const motBluffP=()=>MOT_BLUFF0+(MOT_BLUFF1-MOT_BLUFF0)*(clamp(DIFF(),1,10)-1)/9;
function motCan(o){try{return !!(MOT_ON&&G&&G.mode==='presnap'&&G.poss==='me'&&!G.dfo&&!G.online&&!OL.on&&!G.pat&&!G.fake&&!G.mot&&(callPlay()||G.cpt)&&(o&&o.who!=null||motWho()>=0))}catch(e){return false}}
/* who moves: WR3 (index 2) if someone on his side is wider, else the TE (index 4) if he is; never the RB, never a blocker */
function motWho(){const mid=20+BD(),R=G.recs;
 for(const i of[2,4]){const r=R[i];if(!r||r.route==='block'||r.route==='run')continue;const s=Math.sign(r.y-mid)||1;
  if(R.some((o,j)=>o!==r&&j!==3&&Math.sign(o.y-mid)===s&&Math.abs(o.y-mid)>Math.abs(r.y-mid)+.5))return i}
 return -1}
/* the jobs assignDef would hand out right now, without keeping them */
function motJobs(){const keep=[G.cover,G.zone,G.rush,G.bjs];let o=null;try{assignDef();o={cover:G.cover.slice(),zone:G.zone.slice(),rush:G.rush.slice()}}catch(e){quiet('mo:motJobs',e)}[G.cover,G.zone,G.rush,G.bjs]=keep;return o}
const motUnder=(J,d)=>J.zone.some(z=>z[0]===d&&z[1].dep<15);
/* v5.98 (#620) o (the quiz only, qz.js): {who: the receiver, dy: how far, out / T: seconds out / until he is set, bluff: true / false = decided by the quiz, no draw}. calm: everybody goes back to where he stood and the snap forgets it, so the play is the one without motion. A second run starts from the same places as the first. */
function motUndo(){const M=G&&G.mot;if(!M||!M.done||!M.calm)return false;G.mot=null;return true}
function motTap(o){if(!motCan(o))return false;
 const i=o&&o.who!=null?o.who:motWho(),r=G.recs[i],mid=20+BD(),y0=r.y,dir=Math.sign(mid-y0)||1;
 /* the spot: MOT_DY yd toward the other side, never past the far numbers, never within MOT_GAP of another receiver (stop short) */
 let ty=clamp(y0+dir*(o&&o.dy||MOT_DY),MOT_NUM,40-MOT_NUM);
 const clear=y=>G.recs.every((o,j)=>j===i||Math.hypot(o.x-r.x,o.y-y)>=MOT_GAP);
 while(Math.abs(ty-y0)>.5&&!clear(ty))ty-=dir*.5;if(Math.abs(ty-y0)<=.5)return false;
 const rs0=G.rs,J=motJobs()||{cover:[],zone:[],rush:[]},man=J.cover.find(c=>c[1]===r&&!J.rush.includes(c[0])),hon=man?'man':'zone';
 const bl=o&&o.bluff!=null?!!o.bluff:grn()<motBluffP(),shift=ty-y0;   /* the one draw, only on a tap */
 const mv=[];   /* [defender index, x1, y1]: where the defenders who react end up */
 const di=d=>G.defs.indexOf(d),deep=d=>J.zone.some(z=>z[0]===d&&z[1].dep>=15);
 const near=(ex,zo)=>{let b=null,bd=1e9;for(const d of G.defs){if(d===ex||G.dl.includes(d)||J.rush.includes(d)||deep(d))continue;if(!motUnder(J,d)&&(zo||!J.cover.some(c=>c[0]===d)))continue;
   const q=Math.abs(d.y-ty)+.3*Math.abs(d.x-r.x);if(q<bd){bd=q;b=d}}return b};
 const follow=d=>{if(d){const o=d.y-y0,s=Math.sign(o)||-dir;mv.push([di(d),d.x,clamp(M_TY(ty,s,Math.min(1,Math.abs(o))),1.5,38.5),1])}};   /* he walks with him about 1 yd off (keeps his leverage side), at his own depth */
 const bump=d=>{if(d){const s=Math.sign(ty-d.y);mv.push([di(d),d.x,clamp(d.y+s*Math.min(MOT_BUMP,Math.abs(ty-d.y)),1.5,38.5)])}};
 let swap=null,shown,keepZ=null;
 if(hon==='man'&&!bl){follow(man[0]);shown='man'}
 else if(hon==='man'&&near(man[0])){const b=near(man[0]);bump(b);swap=[di(man[0]),di(b)];shown='zone'}
 else if(hon==='man'){follow(man[0]);shown='man'}   /* nobody to pass him to: the honest look */
 else if(!bl||!near(null,true)||o&&Math.abs(near(null,true).y-y0)>8){for(const z of J.zone){const d=z[0];if(z[1].dep>=15||G.dl.includes(d))continue;if(Math.abs(d.y-ty)<8)bump(d)}shown='zone'}
 else{const d=near(null,true);follow(d);const z=d&&J.zone.find(q=>q[0]===d);if(z)keepZ={k:di(d),z:Object.assign({},z[1])};shown='man'}
 /* #799: the ones who stay moved (no followers) stop short of a teammate: nobody ends within a yard and a half of another */
 {const end=k=>{const m=mv.find(q=>q[0]===k&&!q[3]);return m?{x:m[1],y:m[2]}:G.defs[k]};
  for(const m of mv)if(!m[3]){const d=G.defs[m[0]],hit=()=>G.defs.some((q,k)=>{if(k===m[0])return false;const e=end(k);return Math.hypot(e.x-m[1],e.y-m[2])<1.5});let g=0;while(hit()&&Math.abs(m[2]-d.y)>.01&&g++<40)m[2]=Math.abs(m[2]-d.y)<=.25?d.y:m[2]-Math.sign(m[2]-d.y)*.25}}
 G.motN=(G.motN|0)+1;G.mot={rs0,n:G.motN,calm:!!o,out:o&&o.out||MOT_OUT,T:o&&o.T||MOT_T,i,y0,ty,x:r.x,t:0,done:false,honest:hon,bluff:shown!==hon,shown,swap,keepZ,mv:mv.map(([k,x1,y1,fo])=>({k,x0:G.defs[k].x,y0:G.defs[k].y,x1,y1,f:!!fo}))};
 engEmit('MOTION',{i,y0,ty});if(!o)engEmit('TIP',{k:'motion',text:MOT_TIP()});
 return true}
/* one pre-snap frame of the motion (eng.js gameStep) */
/* v4.55 there and back (MOT_BACK): out over MOT_OUT (the tells happen here), back to his own spot by MOT_T. A defender who follows him (man, or the zone bluff)
   walks back with him; the zone bump stays where it went. Without MOT_BACK: out over MOT_T and he stays (v4.48). */
const motE=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
function motStep(dt){const M=G.mot;if(!M||M.done)return;M.t=Math.min((M.T||MOT_T),M.t+dt);const r=G.recs[M.i];
 const out=MOT_BACK?motE(M.t/(M.out||MOT_OUT)):motE(M.t/(M.T||MOT_T)),back=MOT_BACK?motE((M.t-(M.out||MOT_OUT))/((M.T||MOT_T)-(M.out||MOT_OUT))):0,e=out*(1-back);
 r.y=M.y0+(M.ty-M.y0)*e;for(const m of M.mv){const d=G.defs[m.k];if(d){const k=m.f||M.calm?e:out;d.x=m.x0+(m.x1-m.x0)*k;d.y=m.y0+(m.y1-m.y0)*k}}
 if(M.t>=(M.T||MOT_T)){M.done=true;motSet();engEmit('MOTION_SET',{i:M.i})}}
/* he sets: his route runs from the new spot; the defenders' set spots become their own (x0/y0) */
function motSet(){const M=G.mot,r=G.recs[M.i],mid=20+BD(),cross=Math.sign(M.y0-mid)!==Math.sign(M.ty-mid);
 if(M.calm){r.y=r.y0=M.y0;for(const m of M.mv){const d=G.defs[m.k];if(d){d.x=m.x0;d.y=m.y0}}return}
 if(MOT_BACK){r.y=r.y0=M.y0;for(const m of M.mv){const d=G.defs[m.k];if(d){const x=m.f?m.x0:m.x1,y=m.f?m.y0:m.y1;d.x=d.x0=x;d.y=d.y0=y}}return}   /* back home: his route runs from his own spot (no shift) */
 if(Math.abs(r.y0-M.ty)>.05){if(r.path)r.path=r.path.map(p=>({x:p.x,y:clamp(cross?M.ty-(p.y-M.y0):p.y+(M.ty-M.y0),2,38)}));r.y=r.y0=M.ty}
 for(const m of M.mv){const d=G.defs[m.k];if(d){d.x=d.x0=m.x1;d.y=d.y0=m.y1}}}
/* after alignDef (a CHECK > SWAP after the motion, or the snap's DIVE re-route): back on the motion spots */
function motReapply(){const M=G&&G.mot;if(!M||!M.done||M.calm)return;const r=G.recs[M.i];
 if(MOT_BACK){for(const m of M.mv){const d=G.defs[m.k];if(d&&!m.f){d.x=d.x0=m.x1;d.y=d.y0=m.y1}}return}   /* there and back: only the zone bumps stay moved */
 if(!r||r.route==='block'||r.route==='run'){return}
 if(Math.abs(r.y0-M.ty)>.05){M.y0=r.y0;motSet()}else for(const m of M.mv){const d=G.defs[m.k];if(d){d.x=d.x0=m.x1;d.y=d.y0=m.y1}}}
/* the snap: the snap waits until he is set (motBusy); after assignDef the man bluff swaps the two jobs */
const motBusy=()=>!!(G&&G.mot&&!G.mot.done);
function motSnap(){const M=G.mot;if(!M)return;if(M.calm){G.motUsed=M;G.mot=null;return}try{if(M.swap){const a=G.defs[M.swap[0]],b=G.defs[M.swap[1]],r=G.recs[M.i];
  const ca=G.cover.find(c=>c[0]===a&&c[1]===r);if(ca){const cb=G.cover.find(c=>c[0]===b),zb=G.zone.find(z=>z[0]===b),rb=G.rush.indexOf(b);
   ca[0]=b;if(cb)cb[0]=a;else if(zb)zb[0]=a;else if(rb>=0)G.rush[rb]=a;else G.zone.push([a,{dep:6,y:a.y,w:6}])}}
  if(M.keepZ){const d=G.defs[M.keepZ.k];if(d){G.cover=G.cover.filter(c=>c[0]!==d);const ri=G.rush.indexOf(d);if(ri>=0)G.rush.splice(ri,1);   /* zone bluff: the one who ran with him keeps his zone */
   const z=G.zone.find(q=>q[0]===d);if(z)z[1]=Object.assign({},M.keepZ.z);else G.zone.push([d,Object.assign({},M.keepZ.z)])}}}catch(e){quiet('mo:motSnap',e)}
 G.motUsed=M;G.mot=null}

/* ===== kn.js ===== */
/* ---------- v4.55 KNEEL (Gameplay, Build #128 / #127 idea; gate per Bots, Dec 14). Logic only: no drawing, no page.
   The QB takes the snap and goes down at the line - 1 yd: no fumble, no injury, no random draw; it ends as an in-bounds run (endPlay 'tackle'), so the clock runs
   as after any in-bounds run (the 5 s run-off, which ticks in the pre-snap late in a half) and it counts as a QB rush of -1.
   kneelOK()  = the PLAYS sheet may show KNEEL: my offense, pre-snap, leading, not online / DEFENSE ONLY / a try / a fake / overtime,
                and late in the half (time left <= qLen/3) or kneelSug().
   kneelSug() = mark it SUGGESTED: the half ends on kneels. Each kneel on downs before 4th takes KNEEL_T (5 s: the run-off; the live kneel itself runs no clock),
                a 4th-down kneel gives the ball back (turnover on downs comes before the run-off), so: time left (after any run-off still ticking) <= KNEEL_T x (4 - down);
                v4.56 (Bots #133): their timeouts no longer counted (the computer never calls one while I have the ball); only in the 2nd half, or the 1st half inside my own 40;
                and kneelOK is never true on 4th down.
   kneelSnap() (INP.call('kneel')) snaps it; kneelStep() is the live frame (eng.js). Event: SNAP {type:'run', kneel:true}. */
const KNEEL_ON=true,KNEEL_T=5,KNEEL_DUR=.8,KNEEL_YD=1;
function kneelHalfLeft(){const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h);return G.clock-line-(G.roP>0?G.roP:0)}
function kneelBase(){try{return !!(KNEEL_ON&&G&&G.mode==='presnap'&&G.poss==='me'&&!G.dfo&&!G.online&&!OL.on&&!G.pat&&!G.fake&&!G.ot&&!G.trn&&G.me>G.op&&G.clock>0)}catch(e){return false}}
function kneelSug(){if(!kneelBase())return false;const need=KNEEL_T*Math.max(0,4-G.down-oppToKneel());   /* COACH IQ: he calls his timeouts now, each stops one run-off */   /* v4.56 (Bots #133): their timeouts dropped: the computer never calls one while I have the ball, so they never stop a run-off */
 const h2=G.half||G.clock<=G.qLen*2;return (h2||G.los<40)&&kneelHalfLeft()<=need}   /* v4.56: 2nd half, or the 1st half inside my own 40 (don't kneel away a likely field goal before halftime) */
function kneelOK(){return kneelBase()&&G.down<4&&((kneelH2()&&kneelHalfLeft()<=G.qLen/3)||kneelSug())}   /* v4.58 (Bots #152): in the 1st half only when suggested (a kneel whenever shown gave away field goals before the half) */
const kneelH2=()=>G.half||G.clock<=G.qLen*2;   /* v4.56 (#133): never on 4th down (a kneel there is a turnover on downs) */
function kneelSnap(){if(!kneelOK())return false;
 G.sn=1;G.rn=null;G.mot=null;REC_CP=null;
 if(G.roP>0){G.clock=Math.max(0,G.clock-G.roP);G.roP=0}   /* the rest of the run-off at the snap, as snap() does */
 const q=G.qb;q.nm=S.names.qb;
 G.play={type:'run',t:0,phase:'run',thrown:false,tgt:null,ball:null,runner:q,T:0,kneel:1};G.ro=0;G.rev=null;G.recap=null;RC_SHOW=false;OL.rcPend=null;G.bullet=false;
 engEmit('SNAP',{type:'run',kneel:true});G.mode='live';updCtl();
 try{pcsSnap('run')}catch(e){quiet('kn:kneelSnap',e)}try{usgSnapOwn()}catch(e){quiet('kn:kneelSnap',e)}
 return true}
/* the live frame: nobody else moves; the QB is down at the line - 1 after KNEEL_DUR */
function kneelStep(dt){const p=G.play;p.t+=dt;const q=G.qb,tx=G.los-KNEEL_YD;q.x+=(tx-q.x)*Math.min(1,dt*6);
 if(p.t>=KNEEL_DUR){q.x=tx;endPlay('tackle',tx)}}

/* ===== qs.js ===== */
/* qs.js v4.94 (#209, owner: 'yes' to the two-finger scramble): THE QB SCRAMBLE and THE SCRAMBLE DRILL. Engine only (no drawing, no sound, no pop-ups).
   Input (the one input object, eng.js INP): INP.qbMove(mx,my,aiming) = the move finger / arrows / left stick as a field direction (mx downfield, my across, length 0..1; 0,0 = let go);
   INP.qbJuke(dx,dy) = a flick / Space / RT: one burst. Touch maps screen to field (side view directly, behind view through bqMap) before it calls these.
   While the QB has the ball before the throw (pass play, phase 'back'), a move input takes over his drop / rollout path (p.sc):
   - speed (SCR.spd0 + SCR.spdK x QB rating) x SCR.aimSpd while the aim finger is down; letting go slows him over SCR.stop s and he sets.
   - a juke: SCR.juke yd over SCR.jukeT s, cooldown SCR.cool; a free rusher within SCR.missR yd who is closing can miss (chance SCR.miss0 + SCR.missK x rating), then he is stunned SCR.back s.
   - moving away from rushers gives the rushers on the side he leaves QRUSH.far s (once, like a rollout); the sack meter keeps counting for the ones still coming.
   - past the line he becomes a runner (p.phase 'run', the aim is cancelled, INP.steer steers him like the RB, the same tackling); out of bounds behind the line ends the play there (a short loss, not a sack).
   - throwing while he moves uses #208's scatter (QMISS; back across his body = moving one way, throwing to the other side).
   THE SCRAMBLE DRILL (SCR_DRILL): once he is scrambling (SCR.scrD yd from his set spot, or outside the tackles, for SCR.scrT s), receivers who have not caught it:
   deep (route depth >= SCR.deep): keep going; an ended route turns into a go along its side. Short on his side: work to the sideline with him, SCR.lead yd ahead across, SCR.sx yd past the line.
   Short on the far side: come back across at their depth. Changed receivers keep their drill path (r.drill); if he sets for SCR.set s, the others keep their routes.
   The bot QB (brain.js) may scramble near a sack only when SCR_BOT is on (off: the seeded games are unchanged). */
const SCR={hold:.15,full:40,swipe:25,aimSpd:.85,juke:2,jukeT:.25,cool:.6,spd0:7.5,spdK:.3,stop:.2,missR:1.5,miss0:.3,missK:.04,back:.5,scrD:3,scrT:.4,set:1,deep:12,lead:5,sx:4.5,cross:3},SCR_DRILL=true;
let SCR_BOT=false;   /* the computer / bot QB scrambles near a sack (brain.js); off by default */
const QS={mx:0,my:0,aim:false};
function qsOk(){const p=G&&G.play;return!!(p&&G.mode==='live'&&p.type==='pass'&&p.phase==='back'&&!p.dr&&G.qb)}
function qsStart(p,q){if(p.sc)return p.sc;p.sc={x0:q.x,y0:q.y,out:0,still:0,drill:false,side:0,rb:false};if(p.qp)p.qp.t1=Math.min(p.qp.t1,p.t);q.vx=q.vx||0;q.vy=q.vy||0;return p.sc}
function qsMove(mx,my,aim){mx=+mx||0;my=+my||0;const L=Math.hypot(mx,my);if(L>1){mx/=L;my/=L}QS.mx=mx;QS.my=my;QS.aim=!!aim;
 if((mx||my)&&qsOk()){qsStart(G.play,G.qb);return true}
 /* v5.11 (#231): past the line the move finger is p4-loop.js's runner swipe (ctrl.ptr / ctrl.sv, cleared when the finger lifts) and the arrow keys are ctrl.dir (cleared on keyup), as for the RB. qs.js never writes ctrl.dir: on a phone nothing ever cleared it, and every later runner drifted one way. */
 return false}
function qsJuke(dx,dy){if(!qsOk())return false;const p=G.play,q=G.qb,sc=qsStart(p,q);if(q.jcd>0)return false;const L=Math.hypot(dx,dy)||1;q.jx=dx/L;q.jy=dy/L;q.jt=SCR.jukeT;q.jcd=SCR.cool;engEmit('JUKE_TRY');
 let hit=false;for(const r of(p.rs||[])){const d=r.d;if(!d.free)continue;const dd=dst(d,q),cl=(d.vx||0)*(q.x-d.x)+(d.vy||0)*(q.y-d.y)>0;if(dd<SCR.missR&&cl){const R=RRT();if(grn()<clamp(SCR.miss0+SCR.missK*(R.qb||4),.2,.8)){d.qsh=SCR.back;hit=true}}}
 if(hit)engEmit('JUKE',{x:q.x,y:q.y});return true}
function qsRunner(p,q){const R=RRT();p.type='run';p.phase='run';p.runner=q;if(S.names&&S.names.qb)q.nm=S.names.qb;q.spd=OPT.qbs*.9+(R.qb||4)*.1;q.rating=R.qb||4;q.jk=0;q.inv=0;q.mv=false;p.pz=0;p.rn=null;p.qsRun=1;for(const d of G.defs){d.spd=d.spdFull||d.spd;d.wait=0;d.lock=0}
 engEmit('QB_RUN',{x:q.x,y:q.y})}   /* he crossed the line: a runner now, no throw. v6.40 (#713): with his name, or the banner and his stats said 'undefined' */
function qsStep(p,q,dt){const sc=p.sc,R=RRT(),by=20+BD();
 if(q.jcd>0)q.jcd-=dt;
 const top=(SCR.spd0+SCR.spdK*(R.qb||4))*(QS.aim?SCR.aimSpd:1);if(q.jt>0){q.jt-=dt;q.vx=q.jx*SCR.juke/SCR.jukeT;q.vy=q.jy*SCR.juke/SCR.jukeT}   /* the juke: SCR.juke yd in SCR.jukeT s */
 else if(QS.mx||QS.my){const k=Math.min(1,dt*10);q.vx+=(QS.mx*top-q.vx)*k;q.vy+=(QS.my*top-q.vy)*k}
 else{const v=Math.hypot(q.vx,q.vy),nv=Math.max(0,v-top*dt/SCR.stop);if(v>0){q.vx*=nv/v;q.vy*=nv/v}}   /* let go: he slows to a stop in about SCR.stop s and sets */
 q.x+=q.vx*dt;q.y+=q.vy*dt;
 const sp=Math.hypot(q.vx,q.vy);q.mv=sp>1;
 if(q.y<=.4||q.y>=39.6||q.x<=EL_BACK){endPlay('oob',q.x);return}   /* #711: the end line behind him ends it too: a safety */   /* out of bounds behind the line: the play ends there, not a sack */
 if(q.x>G.los+.2){qsRunner(p,q);return}
 /* the rush: moving away from one side gives that side's rushers a rollout's time (once) */
 const off=q.y-sc.y0;if(!sc.rb&&Math.abs(off)>2){sc.rb=true;sc.side=Math.sign(off);for(const r of(p.rs||[]))if(!r.d.free&&Math.sign(r.d.y0-by)===-sc.side){const tb=r.tb+QRUSH.far;if(p.t>r.ta){const g=Math.min(.99,(p.t-r.ta)/Math.max(.1,r.tb-r.ta));r.ta=(p.t-g*tb)/(1-g)}r.tb=tb}}   /* #738: he goes on from where he is; with only a later tb he jumped a yard back to the line */
 /* scrambling? (for the drill) */
 const away=Math.hypot(q.x-sc.x0,q.y-sc.y0)>SCR.scrD||Math.abs(q.y-by)>2*OL_SP;
 if(away&&sp>1)sc.out+=dt;else if(!sc.drill)sc.out=0;
 if(sp<.5)sc.still+=dt;else sc.still=0;
 if(SCR_DRILL&&!sc.drill&&sc.out>=SCR.scrT){sc.drill=true;sc.side=Math.sign(q.y-by)||sc.side||1;qsDrill(p,q)}
 else if(sc.drill&&sc.still<SCR.set)qsDrill(p,q)}
function qsDrill(p,q){const l=G.los,s=Math.sign(q.vy)||(q.y>=20+BD()?1:-1);
 G.recs.forEach((r,i)=>{if(r.route==='block'||r.caught)return;
  if(!r.drill){if(r.dn==null)return;   /* #721: he runs his route to its end first (r.dn, routeStep); only then he works with the QB */
   const ex=Math.max(r.dn,r.x)-l;r.dk=ex>=SCR.deep?'deep':Math.sign(r.y-q.y)===s||Math.abs(r.y-q.y)<3?'near':'far';r.drill=1;r.cont=r.dk==='deep';
   if(r.dk==='deep'){if(r.pi>=r.path.length)r.path=[{x:Math.min(r.x+40,109),y:r.y}],r.pi=0}
   else if(r.dk==='far'){r.path=[{x:Math.max(r.x,l+SCR.cross),y:clamp(q.y+s*SCR.cross,2,38)}];r.pi=0}}
  if(r.dk==='near'){r.path=[{x:l+SCR.sx,y:clamp(q.y+s*SCR.lead,1.5,38.5)}];r.pi=0}})}   /* the short ones on his side work with him, every frame */

/* ===== dfo.js ===== */
/* ---------- v2.58 DEFENSE ONLY (TEST): an exhibition mode where you only play defense.
   The computer's offense (brain.js 1.3, embedded unchanged as BRAIN) has the ball every possession from its own 25, with the OPPONENT team's ratings; your team is the defense (your DEFENSE rating).
   It runs on the game's own live play (snap, rush, coverage, catch contests, tackles, interceptions, fumbles) with the sides swapped; only the drive bookkeeping is here (dfoEnd). Kicks resolve by themselves.
   Before each snap you pick the defense on the CALL YOUR DEFENSE cards (dc.js), then the brain reads the lined-up defense and calls (offense), and snaps after DFO_PRE seconds.
   STAGE 2: one defender is yours (a ring). While your finger is down he runs toward it at his own speed; let go and he goes back to his job in the scheme. A tackle, a sack and the catch contests use the game's own rules.
   Never saved, never resumed, never sent as stats: it only runs in an EXHIBITION on a throwaway league copy (S.sbx), G.dfo marks it. Normal games never touch any of this (every hook is guarded by G.dfo). ---------- */
const DFO_N=8,DFO_PRE=1.6,DFO_MID=5;                                                  /* 8 possessions; seconds between your call and the snap; G.defs index of the middle linebacker */
const DFO_SK=['casual','casual','default','default','strong','strong','strong','strong','strong','strong']; /* the brain's preset by LEVEL: 1-2 casual, 3-4 default, 5-10 strong (waits, dodges; DFO_Q below). The `tester` preset is left out: against this defense it never waits and threw 4.9 interceptions a game */
/* #783, #804 (Check, Dec 29 and 30), by level: [he waits for his man, s; he lets go when a rusher is within, yd; he misses the spot by up to, yd]. So he is sacked on 4 to 8 passes in 100, and scores more the higher the level.
   Before: 5 to 7 waited for a pocket that no longer lasts so long; 8 to 10 (`bomber`) threw deep early and were easier to stop than 5; 1 to 4 threw so soon that nobody ever got to him. 1 and 2 (`casual`) also take longer to let go, so they wait less; 10 lets go a little quicker (RT) */
/* #834, Dec 30: measured once more on the new coverage, blitz, catch and pick: points a drive at levels 1 to 10 about 1.1 1.3 1.5 1.7 2.0 2.1 2.3 2.5 2.6 2.8 since #846 (the NFL about 2; #904, Dec 31: 8, 9 and 10 had become one level, so 8 misses by more and 10 waits less: 5 to 10 about 1.8 2.0 2.15 2.3 2.45 2.6), sacked on 4 to 7 in 100, picked 15 to 7%. A LIST: measure it again when the play changes */
const DFO_Q=[[1,1.4,2.4],[1,1.4,1.6],[1.3,1.4,2.1],[1.3,1.4,1.9],[1.3,1.4,1.3],[1.3,1.4,1.1],[1.3,1.4,.8],[1.3,1.4,.6],[1.35,1.45,.2],[1.4,1.42,0]];
const dfoBrain=()=>{const l=DIFF()-1,q=DFO_Q[l],o={MINWAIT:q[0],FEEL:q[1],AIMERR:q[2]};if(l===9)o.RT='0.09,0.22';return BRAIN.makeBrain({skill:DFO_SK[l],rng:()=>grn(),params:o})};
const dfoSt0=()=>({poss:0,pts:0,stops:0,sacks:0,ints:0,fum:0,plays:0,yds:0,tds:0,fgs:0,fgm:0,punts:0,downs:0,defTD:0,tkl:0,first:0});
const dfoXy=d=>({x:d.x,y:d.y,vx:d.vx,vy:d.vy,k:d.k});
/* the brain's playbook: every concept except HAIL MARY, as bot10 builds it (the route end points as the game draws them) */
function dfoPbk(){return NFLR.filter(q=>q.name!=='HAIL MARY'&&!pxOut(q)).map(q=>({name:q.name,routes:q.p.filter(s=>s.t!=='block').map(s=>{let end;try{const r=routePath(s,s.x,s.y);end=r.pts&&r.pts.length?r.pts[r.pts.length-1]:{x:s.x+(s.d||0),y:s.y}}catch(e){end={x:(s.d||0),y:s.y}}return{t:s.t,d:s.d,y:s.y,end}})}))}
/* the offense's ratings are the opponent's single OFF number, the defense is yours: RO() and RR() (p1.js, p2.js) read these while G.dfo is set */
function dfoRatings(off,def){return{r:{qb:off,wr:off,rb:off,ol:off,def,k:off},ro:{qb:{arm:off,acc:off},wr:[0,1,2].map(()=>({spd:off,cat:off})),te:{spd:off,cat:off},k:{acc:off,rng:off}}}}
function dfoStart(auto){
 const ex=EXH;EXH=null;if(!ex||!S)return;
 const o=ex.o,off=+o.off||5,def=+S.r.def||5,rt=dfoRatings(off,def);
 const D={n:0,N:DFO_N,brain:null,pbk:null,cp:null,act:null,pref:DFO_MID,sel:null,hold:null,auto:auto!==false,tch:null,T:0,pre:null,sw:0,st:dfoSt0(),r:rt.r,ro:rt.ro,o,home:ex.home,last:null};
 G={opp:Object.assign({},o,{def}),oc:o.col||COLORS[o.ci],label:'DEFENSE ONLY (TEST)',exh:true,dfo:D,home:ex.home,qLen:S.qLen,clock:S.qLen*3,me:0,op:0,los:25,down:1,fd:35,mode:'banner',ot:false,play:null,bn:null,kick:null,t:0,poss:'opp',
  st:{att:0,comp:0,pyd:0,ryd:0,to:0,ints:0,sacks:0,fdn:0,ptd:0,rtd:0,xp:[0,0],fg:[0,0],tp:[0,0]},qs:{me:[0,0,0,0,0],op:[0,0,0,0,0]},pl:{},ost:{dr:0,pl:0,yd:0,td:0,fg:0,to:0,pt:0},half:false,first:'opp',bp:{x:25,y:20,z:0},ro:0,rs:rngSeed()}; /* v3.93: rs = the game's random stream (eng.js grn) */ /* no G.to: no timeouts */
 try{usgStart()}catch(e){quiet('dfo:dfoStart',e)}try{pdaStart()}catch(e){quiet('dfo:dfoStart',e)}D.pbk=dfoPbk();D.brain=dfoBrain();D.brain.newGame();
 if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());G.opp.uni=G.opp.uni||defaultUni(G.oc,true);unisSet();
 FLIP=driveL();show(null);formation();cam.x=camTarget();
 if(typeof TRN!=='undefined'&&TRN.on)showBanner('PRACTICE','YOU PLAY DEFENSE',1,dfoNext,'#ffd400',true);   /* v6.21: PRACTICE has no possessions */
 else showBanner('DEFENSE ONLY (TEST)',(ex.home===false?'AT ':'VS ')+o.name+'\nYOU DEFEND EVERY SNAP · '+DFO_N+' POSSESSIONS',2,dfoNext,'#ffd400',true)}
function dfoNext(){
 const D=G.dfo;if(G.trn){trnDfoSpot();return dfoUp()}   /* v4.13: TRAINING ROOM (trn.js) */
 if(D.n>=D.N){dfoOver();return}
 D.n++;G.los=25;G.down=1;G.fd=35;G.bd=0;D.cp=null;
 showBanner('POSSESSION '+D.n+' OF '+D.N,'THEIR BALL AT THEIR OWN 25',1,dfoUp,'#ffd400')}
/* the next snap: line up, then the CALL YOUR DEFENSE cards (AUTO is highlighted; CALL IT keeps it) */
function dfoUp(){
 const D=G.dfo;formation();G.poss='opp';D.sel=dfoSelFor();D.hold=null;D.tch=null;D.sw=0;
 DC.start=G.los;dcAsk(G.los)}
/* v3.07: the defender you steer is remembered by role and place (the middle linebacker at first), because the number of linemen follows the scheme */
function dfoSelFor(){const D=G.dfo,k=D.prefK||{k:'LB',i:1},a=G[k.k.toLowerCase()]||G.lb;return a[Math.min(k.i,a.length-1)]||G.lb[1]||G.defs[0]}
const dfoSpot=x=>x<=50?'THEIR '+Math.round(x):'YOUR '+Math.round(100-x);
const dfoDD=()=>ORD[Math.min(G.down,4)-1]+' & '+togo();
const dfoLine=()=>dfoDD()+' AT '+dfoSpot(G.los)+(G.trn?'':' · POSSESSION '+G.dfo.n+' OF '+G.dfo.N);
/* called by dcGo (dc.js) with the scheme id: the defense is set, the brain looks at it and calls, then the pre-snap seconds run (tap a defender to steer him) */
function dfoCalled(sch,sel){
 const D=G.dfo;G.dcLast=sel==='auto'?null:sel;
 G.def=dfVar(DEFD.find(d=>d.id===defId(sch))||G.def);G.look=G.def;   /* v4.05: a BASIC card plays its version */alignDef();D.sel=dfoSelFor(); /* v3.07: the roster follows the scheme, so the defender you steer is found again by role */
 D.act=D.brain.offense(dfoObsPre());
 try{dfoTn(D)}catch(e){quiet('dfo:dfoCalled',e)}   /* v3.88: the computer's offense reads my defense calls (tn.js), then my call goes in the book */
 if(D.act.type==='pass'){D.cp=D.act.play?(NFLC.find(q=>q.name===D.act.play)||null):null;G.flip=false;setRoutes();alignDef()}
 else if(D.act.type==='run'&&!D.act.runPlay){D.cp=dfoRunPlay();if(D.cp){G.flip=false;setRoutes();alignDef();if(gapComputer()==='flip'){G.flip=true;setRoutes();alignDef()}}}   /* v3.69: it picks a gap (inside) or flips the play (outside) by reading the box; G.flip is set the way the call sheet does, then the routes and the defense are set again */   /* v3.20: the computer's run is one of the 4 run plays */
 if(G.trn)try{trnDfoCall(D)}catch(e){quiet('dfo:dfoCalled',e)}   /* v4.13: TRAINING ROOM: the computer runs the chosen play (trn.js) */
 G.mode='presnap';D.T=DFO_PRE;updCtl()}
/* v3.20: THE COMPUTER'S RUN PLAY (DEFENSE ONLY's offense; the brain's run rate is unchanged, only what the run is). 3rd or 4th and 2 or less, or inside the 3: DIVE 60, TOSS 40. 2nd or 3rd and 7 or more: DRAW 50, TOSS 25, JET SWEEP 25. Otherwise DIVE 35, TOSS 30, JET SWEEP 25, DRAW 10. The bots and the balance harness call snap('run') themselves and keep the plain run. (The drive sim odTry only writes 'Run +N', so it has no play to pick.) */
function dfoRunPlay(){
 const tg=Math.max(1,G.fd>=100?100-G.los:G.fd-G.los),W=((G.down>=3&&tg<=1)||100-G.los<=1?[['sneak',45],['dive',30],['toss',25]]:(G.down>=3&&tg<=2)||100-G.los<=3?[['dive',30],['power',30],['toss',40]]:(G.down===2||G.down===3)&&tg>=7?[['draw',50],['toss',25],['jet',25]]:[['dive',17.5],['power',17.5],['toss',20],['read',10],['jet',25],['draw',10]]).filter(w=>!PX_OUTK.has(w[0]));   /* v3.81: TOSS gives 10 points to READ OPTION on normal downs */   /* v3.77: QB SNEAK at 1 yard (3rd/4th, or the goal line); POWER takes half of DIVE's share elsewhere */
 let x=grn()*W.reduce((a,w)=>a+w[1],0),k=W[0][0];for(const[n,w]of W){if(x<w){k=n;break}x-=w}
 return NFLC.find(q=>q.run&&q.run.k===k&&!pxOut(q))||null}
function dfoPreTick(dt){
 const D=G.dfo;D.T-=dt;if(D.T>0)return;
 const a=D.act;
 if(a.type==='fg'||a.type==='punt'){dfoKick(a.type);return}
 D.pre=G.defs.map(d=>({x:d.x,y:d.y,k:d.k}));
 ctrl.ptr=false;ctrl.sv=0;ctrl.dir=0;D.sw=0;D.hold=null;
 snap(a.type)}
/* ---------- what the brain sees: the same fields bot10 builds (brain-interface.md), from the game state, as plain code ---------- */
/* v3.88 THE COMPUTER'S OFFENSE READS YOU (DEFENSE ONLY; the only mode with a live computer offense: the computer's drives in a normal game are simulated, and an online
   game is two people). Before my call goes in the book, the book of my earlier calls in this situation is read; with a read, a pass the brain picked is swapped, with the
   chance tnQ, for a play that beats it: LONG against man, SHORT against zone, two-high or prevent, a max-protect pass against a heavy blitz. Same level strengths and cap as the defense. */
function dfoTn(D){const lv=tnLv(),cx=tnCtx(),sits=tnSits(cx),d=G.def;
 if(lv&&D.act&&D.act.type==='pass'){const rd=tnRead(G.tnD,sits,lv===2,TN_DEF);G.tnR=rd;
  if(rd&&grn()<tnQ(TN_CAP[lv],.25)){const want=tnCounterOff(rd.type),L=want==='MAX'?NFLC.filter(q=>!q.run&&!q.pa&&!q.nai&&q.name!=='HAIL MARY'&&!pxOut(q)&&playMax(q)):NFLR.filter(q=>q.name!=='HAIL MARY'&&!pxOut(q)&&tnOffType(playType(q))===want);
   if(L.length){const q=L[Math.floor(grn()*L.length)];D.act=Object.assign({},D.act,{play:q.name});D.tnSwap=want}}}
 if(d){const{R,M}=defRMZ(d),ft=tnDefTypes(d.fam||DC_FAM[d.id],d.hi|0,R,M);tnLog(G.tnD||(G.tnD={}),sits,ft);
  try{const a=D.act||{},q=a.play&&NFLC.find(x=>x.name===a.play);cnSnapD(ft[0],a.type==='run'||q&&q.run?'RUN':q?tnOffType(playType(q)):'SHORT',sits)}catch(e){quiet('dfo:dfoTn',e)}}}   /* v3.96: the coach's note log (cn.js) */
function dfoObsPre(){return{mode:'presnap',down:G.down,los:G.los,fd:G.fd,clock:G.clock,qLen:G.qLen,pat:false,score:{me:G.op,op:G.me},playbook:G.dfo.pbk,defenders:G.defs.map(dfoXy),receivers:G.recs.map((r,i)=>({id:i,x:r.x,y:r.y,route:r.route}))}}
function dfoObsLive(){const p=G.play,D=G.dfo,q=p.runner;
 return{phase:p.phase==='run'?'run':'back',type:p.type,t:p.t,los:G.los,qb:{x:G.qb.x,y:G.qb.y,arm:RO().qb.arm},bullet:false,ballSpeed:airSpd(G.los),defenders:G.defs.map(dfoXy),preSnap:{defenders:D.pre},
  receivers:G.recs.map((r,i)=>{const pa=r.path||[],a=pa[pa.length-1],b=pa[pa.length-2]||{x:r.x0,y:r.y0};return{id:i,x:r.x,y:r.y,spd:r.spd,route:r.route,path:pa.slice(r.pi||0),cont:!!r.cont,lastLeg:[b,a]}}),
  runner:q?{x:q.x,y:q.y,vx:q.vx,vy:q.vy,spd:q.spd,jcd:q.jcd}:null,qp:p.qp?{k:p.qp.k,s:p.qp.s,set:p.t>=p.qp.t1,ids:p.qp.ids.slice()}:null,scrOk:SCR_BOT}}   /* v4.93 (#208): a ROLL / BOOT play: the side, whether the QB is set, the roll-side receivers (brain.js reads only those) */
/* ---------- the live play: before updateLive the brain throws / steers / jukes and your defender moves; after it your defender's own step is undone and the tackle, sack and AUTO SWITCH are checked ---------- */
/* v6.81 (#938, 16) the stick, the D-pad and the arrows (or WASD) move your man, as a finger held on the field does; let go and he goes for the QB. Only a mouse or a finger could steer him */
const DFK=new Set(),DFKY={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]};
addEventListener('keydown',e=>{const k=String(e.key).toLowerCase();if(DFKY[k]&&G&&G.dfo&&!e.ctrlKey&&!e.metaKey&&!e.altKey)DFK.add(k)});addEventListener('keyup',e=>DFK.delete(String(e.key).toLowerCase()));addEventListener('blur',()=>DFK.clear());
function dfoHand(D,m){try{let x=0,y=0;const p=gpPad();if(p){const on=i=>!!(p.buttons[i]&&(p.buttons[i].pressed||p.buttons[i].value>.5));x=on(14)?-1:on(15)?1:gpAx(p.axes[0]);y=on(12)?-1:on(13)?1:gpAx(p.axes[1])}for(const k of DFK){x+=DFKY[k][0];y+=DFKY[k][1]}
 x=clamp(x,-1,1);y=clamp(y,-1,1);if(!x&&!y){if(D.byHand){D.byHand=false;D.tch=null}return}D.byHand=true;D.tch=dfoField({x:sx(m.x)+x*90,y:sy(m.y)-6+y*90})}catch(e){quiet('dfo:hand',e)}}
function dfoBefore(dt){
 const D=G.dfo,p=G.play;if(!p||p.phase==='done')return;
 const b=D.brain;
 if(p.type==='pass'&&p.phase==='back'){const a=b.tick(dfoObsLive());if(a&&a.throw)throwAt(a.throw.x,a.throw.y);else if(a&&a.scr&&SCR_BOT)qsMove(a.scr.x,a.scr.y,false)}
 else if(p.phase==='run'&&p.runner){const a=b.tick(dfoObsLive());if(a){ctrl.ptr=true;ctrl.sv=clamp(+a.steer||0,-1,1);if(a.juke)juke()}}
 D.m0=null;D.hold=null;
 const m=D.sel;if(m&&(p.phase==='back'||p.phase==='air'||p.phase==='run'))dfoHand(D,m);
 if(m&&D.tch&&(p.phase==='back'||p.phase==='air'||p.phase==='run')){
  dfoFree(m,p);m.wait=0;m.delay=0;D.hold=m;
  if(m.stun>0){m.stun-=dt;m.vx*=.9;m.vy*=.9;mv(m,dt)}
  else{steer(m,D.tch.x,D.tch.y,m.spd||8,32,dt);mv(m,dt)}
  D.m0={x:m.x,y:m.y,vx:m.vx,vy:m.vy}}}
/* a rusher you take over has beaten his block as of now (he is a free rusher, the game's own rule); when you let go he goes straight for the QB */
function dfoFree(m,p){if(p.rs&&p.phase==='back')for(const r of p.rs)if(r.d===m&&!m.free)r.tb=Math.min(r.tb,p.t)}
function dfoAfter(dt){
 const D=G.dfo,p=G.play,m=D.sel;if(!p)return;
 if(D.m0&&m){m.x=D.m0.x;m.y=D.m0.y;m.vx=D.m0.vx;m.vy=D.m0.vy;D.m0=null}
 if(p.phase==='done')return;
 /* a sack by your defender: he reaches the QB before the throw */
 if(m&&D.tch&&p.phase==='back'&&p.type==='pass'&&dst(m,G.qb)<1){sackAnim(G.qb);endPlay('sack',G.qb.x-grnd(0,1.2));return}
 /* AUTO SWITCH: after the throw or the handoff, control goes to the defender nearest the ball */
 if(D.auto&&!D.sw){let at=null;
  if(p.phase==='air'&&p.land)at=p.land;else if(p.type==='run'&&p.t>=.3&&p.runner)at=p.runner;
  if(at){let nd=null,bd=1e9;for(const d of G.defs){const q=dst(d,at);if(q<bd){bd=q;nd=d}}if(nd){D.sel=nd;D.sw=1}}}}
/* ---------- the end of a play: the drive bookkeeping that endPlay (p3.js) does for your offense ---------- */
function dfoEnd(kind,x){
 const D=G.dfo,p=G.play,l=G.los,S0=D.st;if(!p||p.phase==='done')return;
 if(kind==='sack')engEmit('D_SACK',{x:G.qb.x,y:G.qb.y});   /* v4.18: the user's defense gets the sack pop */
 BN_PRE=(kind==='tackle'||kind==='sack'||kind==='fumble'||(kind==='int'&&p.ret))?.8:kind==='pick6'?.5:0;
 const rn=p.runner;p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;
 G.bp=p.ret?{x:p.ret.car.x,y:p.ret.car.y,z:0}:{x:rn?rn.x:G.qb.x,y:rn?rn.y:20+BD(),z:0};
 ctrl.ptr=false;ctrl.sv=0;D.hold=null;D.m0=null;
 S0.plays++;if(p.tk&&p.tk===D.sel)S0.tkl++;
 if(kind==='td'){const y=Math.round(100-l),xp=grn()<oppXp();S0.yds+=y;S0.tds++;S0.pts+=xp?7:6;G.op+=xp?7:6;engEmit('D_THEY_SCORE',{pts:xp?7:6});
  dfoDrive('TOUCHDOWN · THEY SCORE',xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED','#ff6b6b',true);return}
 if(kind==='pick6'){S0.ints++;S0.defTD++;G.me+=6;engEmit('D_PICK_SIX');
  dfoDrive('PICK SIX!','YOUR DEFENSE SCORES 6','#4ee08a',false);return}
 if(kind==='int'){S0.ints++;engEmit('D_TAKEAWAY',{kind});dfoDrive('INTERCEPTED!','THEY LOSE THE BALL','#4ee08a',false);return}
 if(kind==='fumble'){S0.fum++;engEmit('D_TAKEAWAY',{kind});dfoDrive('FUMBLE!','THEY LOSE THE BALL','#4ee08a',false);return}
 let gain=0,title;
 if(kind==='incomplete'){title='INCOMPLETE'}
 else{gain=Math.round(x-l);if(kind==='sack')S0.sacks++;S0.yds+=gain}
 const nl=l+gain;
 if(nl<=0&&kind!=='incomplete'){G.me+=2;dfoDrive('SAFETY!','YOUR DEFENSE SCORES 2','#4ee08a',false);return}
 if(kind!=='incomplete')title=kind==='sack'?'SACK! '+gain+' YDS':gain>0?'+'+gain+' YDS':gain===0?'NO GAIN':gain+' YDS';
 let sub;
 if(kind!=='incomplete')G.bd=hashBd(G.bp.y); /* v3.06: same hash rule as p3.js endPlay */
 if(kind!=='incomplete'&&nl>=G.fd){G.down=1;G.los=nl;G.fd=Math.min(100,nl+10);S0.first++;title='FIRST DOWN! '+(gain>0?'+'+gain:gain);sub=ORD[0]+' & '+togo()+' · '+dfoSpot(nl)}
 else{G.los=nl;G.down++;
  if(G.down>4){S0.downs++;dfoDrive('TURNOVER ON DOWNS','YOUR DEFENSE HOLDS','#4ee08a',false);return}
  sub=ORD[G.down-1]+' & '+togo()+' · '+dfoSpot(nl)}
 showBanner(title,sub,.9,dfoUp)}
/* a possession is over: points for them (or not), a stop when they did not score, then the next one */
function dfoDrive(title,sub,col,scored){
 const D=G.dfo;D.st.poss++;if(!scored)D.st.stops++;
 D.last={title,scored};
 showBanner(title,sub,1.7,dfoNext,col)}
/* kicks resolve by themselves: a punt ends the possession; a field goal is good by the game's own chance (kMake, the offense's kicker, v3.27) */
function dfoKick(type){
 const D=G.dfo,S0=D.st;
 if(type==='punt'){S0.punts++;dfoDrive('THEY PUNT','POSSESSION OVER','#4ee08a',false);return}
 if(grn()<kMake(fgDist(),RO().k.acc,RO().k.rng,false,windAl(true))){S0.fgs++;S0.pts+=3;G.op+=3;engEmit('D_THEY_SCORE',{pts:3});dfoDrive('FIELD GOAL IS GOOD',fgDist().toFixed(0)+' YARDS · THEY SCORE 3','#ff6b6b',true)}
 else{S0.fgm++;dfoDrive('FIELD GOAL MISSED',fgDist().toFixed(0)+' YARDS · NO GOOD','#4ee08a',false)}}
/* ---------- the end card ---------- */
function dfoOver(){
 const D=G.dfo,s=D.st;G.mode='over';updCtl();show(null);try{recGameEnd()}catch(e){quiet('dfo:dfoOver',e)}try{pdaEnd()}catch(e){quiet('dfo:dfoOver',e)}
 const ypp=s.plays?(s.yds/s.plays).toFixed(1):'0.0',o=G.opp;
 $('post').innerHTML=`<div class="sm">${sc(`DEFENSE ONLY (TEST) · DOES NOT COUNT`)}</div><h1 style="font-size:1.6em">${sc(`THEY SCORED ${G.op}`)}</h1>
  <div class="sm">${sc(`${hmEsc(tn(S.name.slice(0,12)))} DEFENSE VS ${hmEsc(tn(o.name.slice(0,12)))} OFFENSE · LEVEL ${DIFF()}`)}</div>
  <p>${sc(`POINTS ALLOWED ${G.op} · STOPS ${s.stops} OF ${s.poss}`)}</p>
  <p>${sc(`SACKS ${s.sacks} · INTERCEPTIONS ${s.ints}${s.fum?' · FUMBLES '+s.fum:''} · TACKLES BY YOUR DEFENDER ${s.tkl}`)}</p>
  <p>${sc(`YARDS ALLOWED A PLAY ${ypp} (${s.yds} YDS ON ${s.plays} PLAYS)`)}</p>
  ${G.me?`<p style="color:#4ee08a">${sc(`YOUR DEFENSE SCORED ${G.me}`)}</p>`:''}
  <div class="row"><button class="btn" id="bAgain">PLAY AGAIN</button><button class="btn xs alt" id="bPostGo">BACK</button></div>`;
 $('bAgain').onclick=()=>{EXH={o:D.o,home:D.home};dfoStart(D.auto)};
 $('bPostGo').onclick=()=>{if(S&&S.sbx)xhLeave();else renderHub()};
 try{cnPost(G.op<=7)}catch(e){quiet('dfo:dfoOver',e)}   /* v3.96: the COACH'S NOTE card (cn.js) */
 recPost();pdaPost();show('post')}
/* ---------- your finger: tap a defender before the snap to switch the ring; while it is down in the live play he runs toward it ---------- */
const dfoField=q=>({x:FLIP?cam.x+(W-q.x)/PPY:cam.x+q.x/PPY,y:clamp((q.y-FT)/UNIT,.3,39.7)});
function dfoPtr(e,k){
 const D=G&&G.dfo;if(!D)return;
 if(k===2){D.tch=null;D.dn=false;return}
 if(k===1&&!D.dn)return;
 const q=pt(e);
 if(G.mode==='presnap'){if(k!==0)return;D.dn=true;let bd=1e9,bi=-1;
  G.defs.forEach((d,i)=>{const dd=Math.hypot(sx(d.x)-q.x,sy(d.y)-6-q.y);if(dd<bd){bd=dd;bi=i}});
  if(bi>=0&&bd<56){D.pref=bi;{const e=G.defs[bi],a=G[e.k.toLowerCase()];D.prefK={k:e.k,i:a.indexOf(e)}}D.sel=G.defs[bi]}
  return}
 if(G.mode!=='live')return;
 D.dn=true;D.tch=dfoField(q);
 if(k===0){try{cv.setPointerCapture(e.pointerId)}catch(_){/*fine: pointer gone*/}}}
/* the ring under your defender (and a dot where your finger is), drawn on the top layer */
function dfoDraw(){
 const D=G&&G.dfo,m=D&&D.sel;if(!m||G.mode==='banner'||G.mode==='dcall'||G.mode==='over')return;
 const x=Math.round(sx(m.x)),y=Math.round(sy(m.y)),pu=1+Math.sin(G.t*6)*.08;
 cx.save();cx.strokeStyle='#000';cx.lineWidth=4.5;cx.beginPath();cx.ellipse(x,y+1,15*pu,7*pu,0,0,6.2832);cx.stroke();
 cx.strokeStyle=D.tch?'#4ee08a':'#ffd400';cx.lineWidth=2.5;cx.beginPath();cx.ellipse(x,y+1,15*pu,7*pu,0,0,6.2832);cx.stroke();
 if(D.tch&&G.mode==='live'){const fx0=sx(D.tch.x),fy0=sy(D.tch.y);cx.fillStyle='rgba(78,224,138,.55)';cx.beginPath();cx.arc(fx0,fy0,6,0,6.2832);cx.fill();cx.strokeStyle='#fff';cx.lineWidth=1.5;cx.stroke()}
 cx.restore()}

/* ===== eng.js ===== */
/* ----- v3.90 THE GAME ENGINE (refactor stage 1, claude/pixel-pigskin-refactor-plan.md): the game-state half of the frame. No drawing, no page.
   gameStep(dt) moves the game on by dt seconds: game time, the late-game run-off, then the mode: the live play (and DEFENSE ONLY's brain around it, the online play stream),
   DEFENSE ONLY's pre-snap, kicks, the kick-aim meter, the park walk and banners. update() in p4.js calls it between the watchers of the frame-start state and the camera. ----- */
function gameStep(dt){
 if(!G)return;G.t+=dt;
 if(G.eng&&G.mode==='presnap'){penReady();penWait(dt)}   /* v5.43 (#344): a NEW game lines the play up before the snap (penew.js) */
 if(G.mode==='presnap'&&G.iqp)PIQ.pre(dt);
 if(G.roP>0){if(G.mode==='presnap'){const d=Math.min(G.roP,dt);G.roP-=d;G.clock=Math.max(0,G.clock-d)}else if(G.mode!=='banner'&&G.mode!=='toask'){G.clock=Math.max(0,G.clock-G.roP);G.roP=0}}   /* v3.60: the late-game run-off ticks during the pre-snap */
 if(G.mode==='live'&&G.play&&G.play.kneel)kneelStep(dt*gameSpeed());   /* v4.55: KNEEL (kn.js) */
 else if(G.mode==='live')peStep(dt);   /* v5.41 (#331): the live play goes through the play engine (pe.js); CLASSIC's step is the old code, DEFENSE ONLY's brain included */
 else if(G.mode==='presnap'&&G.mot&&!G.mot.done)motStep(dt)   /* v4.48: the motion man jogs and sets (mo.js) */
 else if(G.dfo&&G.mode==='presnap')dfoPreTick(dt*gameSpeed())
 else if(G.mode==='kick')updateKick(dt);
 else if(G.mode==='kickaim'&&G.ka&&ctrl.kaim)G.ka.rt=(G.ka.rt||0)+dt; /* v3.28: the RUSH meter runs while the finger is down */
 else if(G.mode==='park')parkStep(dt);
 else if(G.mode==='banner'&&PEN.kj)penKoTick();   /* pack 63 (#646) */
 else if(G.mode==='banner'&&G.bn){if(G.bn.pre>0)G.bn.pre-=dt;else{G.bn.a+=dt;G.bn.left-=dt;if(G.bn.left<=0){const f=G.bn.fn;G.bn=null;f&&f()}}}}
/* v3.90 stage 2: the engine's events. The engine decides, then hands the screen one event; the screen code (scr.js) listens. One listener per event; emit is synchronous
   (so the timing is the same as when the engine drew the screen itself) and returns the listener's answer. No listener (a bot, Node): nothing is shown. */
const ENG={on:{}};
function engOn(ev,fn){ENG.on[ev]=fn}
function engEmit(ev,d){const f=ENG.on[ev];return f?f(d):undefined}
/* v3.90 stage 3: THE ONE INPUT OBJECT. Touch and the keyboard (p4.js), a controller and a bot fill it; the engine reads nothing else.
   INP.steer is the steering state the live play reads every frame (the old ctrl object, same fields: dir = keys, ptr/sv/swp/swg/swt = the swipe, kaim = the kick drag).
   The actions take effect at once, exactly when the old direct calls did: snap, throw (a receiver, or a spot x,y), juke, bullet, keep (READ OPTION), fake (fake field goal),
   gap/gapStep (the run gap), call (a kick or try choice), kick (the kick drag), kickAim (the RUSH meter starts), skip (a banner with recap lines), timeout. */
const INP={steer:ctrl,
 skipPush:()=>{if(G&&G.bn&&G.bn.pre>0)G.bn.pre=0},chTold:()=>{if(G)G.chTp=1},   /* v5.68 (#433): the two writes p4.js still made itself: a tap past the touchdown push-in, and 'the cheater tip was shown' */

 snap:k=>G&&G.dfo?false:snap(k),snapTo:ri=>{if(G&&G.dfo)return;snap('pass');if(G.mode==='live'&&G.play&&ri>=0)G.play.qt=ri},   /* snapTo: a tap on a receiver snaps a pass and throws to him as soon as the QB can (v3.46) */
throw:(a,b)=>peAct('throw',a,b),juke:()=>peAct('juke'),bullet:()=>peAct('bullet'),keep:()=>peAct('keep'),fake:()=>fakeKeep(),   /* v5.41 (#331): the in-play actions go through the play engine (pe.js); CLASSIC calls what these called before */
 gap:i=>gapTap(i),gapStep:d=>gapStep(d),
 call:c=>c==='kneel'?kneelSnap():(c==='deep'||c==='onside')?(G&&G.mode==='kickoff'?(c==='deep'?kickDeep():kickOnside()):false):(c==='xp'||c==='two')?(G&&G.mode==='patchoice'?(c==='xp'?startKickAim('xp'):goForTwo()):false):doKick(c),   /* v4.58 (shake-out #154): a kickoff choice only at the kickoff, a try choice only at the try (doKick already needs the pre-snap); INP.snap does nothing in DEFENSE ONLY */
 kick:(dx,dy)=>kickFire(dx,dy),kickAim:()=>{if(G&&G.ka)G.ka.rt=0},skip:()=>{if(G&&G.bn)G.bn.left=0},timeout:()=>engTimeout(),motion:()=>motTap(),
 qbMove:(mx,my,aim)=>peAct('qbMove',mx,my,aim),qbJuke:(dx,dy)=>peAct('qbJuke',dx,dy),
 stick:(x,y)=>peAct('stick',x,y),pump:i=>peAct('pump',i),pack:o=>peAct('pack',o)};   /* v5.43 (#344): NEW's own actions (penew.js): a full stick, a pump fake, any pack action; CLASSIC has none, so they do nothing */   /* v4.94 (#209): the QB scramble (qs.js): the move finger / arrows / left stick as a field direction, and a flick / Space / RT juke */   /* v4.48: MOTION (mo.js; key M / the button) */
/* v3.90 stage 3: TIMEOUTS, the game half (was in p4.js). toLeft = mine left now (0 when they can't be used), toTl = seconds left in this half. engTimeout = call one before a snap:
   the run-off after my last play is given back. The screen's own guard (no sheet or screen up) is doTimeout in p4.js, which calls this. */
const toLeft=()=>G&&G.to&&!G.ot&&!G.online&&!OL.on&&toIsOn()?G.to.me:0;
const toTl=()=>{const h=G.qLen*2;return G.clock-(G.half||G.clock<=h?0:h)}; /* seconds left in this half */
function engTimeout(){if(!G||G.dfo||G.mode!=='presnap'||G.pat||G.toUsed||!(toLeft()>0)||!(G.clock>0))return false;   /* v5.61 (#410): ONE timeout a stoppage: more taps on TIMEOUT before the snap do nothing */
 G.toUsed=1;G.to.me--;if(G.roP>0)G.roP=0;else if(G.ro>0)G.clock=Math.min(G.qLen*4,G.clock+G.ro);G.ro=0;   /* v3.60: a visible run-off stops where it is */
 return true}
{const s0=setPresnap;setPresnap=function(){if(G)G.toUsed=0;return s0.apply(this,arguments)}}   /* v5.61 (#410): each new stoppage (the next pre-snap) may take one timeout */
/* v3.93 stage 4: THE GAME'S RANDOM STREAM. Every roll of the play code (p2, p3, df, dfo) is grn(): the next number 0..1 of G.rs, a mulberry32 state kept as a plain integer in G,
   so a saved game resumes the same stream and a seed replays a whole game. G.rs is seeded when a game is made (startGame, dfoStart) from Math.random (rngSeed).
   No game, or a game without rs (an online game's copy, an old saved game): Math.random, as before. Menus, looks, names and the online room code keep Math.random. */
function grn(){if(!G||typeof G.rs!=='number')return Math.random();const a=G.rs=(G.rs+0x6D2B79F5)|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const rngSeed=()=>(Math.random()*4294967296)>>>0;
/* the game-stream twins of p1.js rnd(a,b) and ri(a,b) (a number in [a,b), a whole number a..b), for the play code */
const grnd=(a,b)=>a+grn()*(b-a),gri=(a,b)=>Math.floor(grnd(a,b+1));
/* v3.92 stage 3: RAIN (was in p4.js): the weather setting (hp.js flWxGet: 0 off, 1 always, else a 1-in-4 roll once per game). Rain makes the wind stronger (p3.js windNew) and is drawn by p4.js (WXG.tint). */
const WXG={g:null,r:false,n:0,tint:''};
function wxRoll(seed){let h=Math.imul((seed|0)^0x9e3779b9,0x85ebca6b);h^=h>>>13;h=Math.imul(h,0xc2b2ae35);h^=h>>>16;return(h>>>0)%4===0}
function wxRain(){const m=flWxGet();if(m===0||m===3||!G)return false;   /* v4.22: SNOW (3) is looks only: no wind change */if(m===1)return true;
 if(WXG.g!==G){WXG.g=G;WXG.r=wxRoll(typeof G.rs==='number'?(G.rs^0x5bd1e995):(Date.now()^Math.imul(++WXG.n,2654435761))|0)}   /* v3.93: from the game's stream when it has one (a seed replays the weather too), else the clock */return WXG.r}
/* v5.36 (#300 stage 2, Gameplay's review #313: claude/pixel-pigskin-online-stage2-review.md): THE BETWEEN-PLAYS STATE, one export and one import.
   engState() = the game between snaps from THIS phone's side (me / op, first and poss 'me'|'opp'); engLoad(st) puts one back.
   Online (ol.js olSt / olApply) maps it to the room's seats h / g; save/resume, tests and bots can use the same pair with no seat idea.
   engLoad has NO side effects: it sets fields only (no formation, banner, event or sound) and clamps what it reads, so an old copy loads (missing bd = 0, missing otf = none).
   Clock to 0.1 s and spots to whole yards, so two phones agree to the digit. bd = the hash the next snap starts from (v3.06); otf = who had the ball first in overtime.
   LEFT OUT ON PURPOSE (do not add): timeouts (off online), the run-off G.ro / G.roP (offline only), wind, onside kicks, G.rev (the last-call line). The box stats stay on each phone. */
function engState(){const r=Math.round;return{me:G.me,op:G.op,qme:G.qs.me.slice(0,5),qop:G.qs.op.slice(0,5),clock:r(G.clock*10)/10,los:r(G.los),down:G.down,fd:r(G.fd),
 half:!!G.half,ot:!!G.ot,pat:!!G.pat,first:G.first==='opp'?'opp':'me',poss:G.poss==='opp'?'opp':'me',bd:isFinite(+G.bd)?clamp(Math.round(+G.bd*2)/2,-HASH_Y,HASH_Y):0,otf:G.ot&&(G.otf==='me'||G.otf==='opp')?G.otf:null}}
function engLoad(st){if(!G||!st||typeof st!=='object')return false;
 const n=(v,a,b,d)=>v!==null&&v!==''&&isFinite(+v)?clamp(+v,a,b):d,f5=q=>{const a=Array.isArray(q)?q.slice(0,5):[];while(a.length<5)a.push(0);return a.map(x=>n(x,0,200,0)|0)},side=v=>v==='opp'?'opp':'me';
 G.me=n(st.me,0,200,0)|0;G.op=n(st.op,0,200,0)|0;G.qs.me=f5(st.qme);G.qs.op=f5(st.qop);
 G.clock=n(st.clock,0,600,0);G.los=n(st.los,-5,110,25);G.down=n(st.down,1,4,1)|0;G.fd=n(st.fd,-5,120,35);
 G.half=!!st.half;G.ot=!!st.ot;G.pat=!!st.pat;G.first=side(st.first);G.poss=side(st.poss);G.bd=n(st.bd,-HASH_Y,HASH_Y,0);G.otf=G.ot&&(st.otf==='me'||st.otf==='opp')?st.otf:null;return true}

/* ===== pe.js ===== */
/* v5.41 (#331) THE PLAY CONNECTION, step 1. Logic only. The game talks to the engine that plays the snap through a PLAY SETUP (peSetup, at the snap; draws no number)
   and a PLAY RESULT (CLASSIC's: classicResult, p3.js; the bookkeeping: applyPlay). Field lists: the engine guide. Only CLASSIC is in the game; tests/pe-same.js adds DUMMY.
   DEFENSE ONLY (and the TRAINING ROOM's FLIP SIDES), the fake field goal and online always use CLASSIC (peNow); kicks and kneel never come here. */
const PE={list:{},cur:'classic',setup:null};
const PE_SLOT=['QB','RB','WR1','WR2','WR3','TE','K'];   /* = GL_SLOT (gl.js, page only) */
function peAdd(e){PE.list[e.id]=e}
const peNow=()=>{const e=PE.list[G&&G.eng==='new'&&penOn()?'new':PE.cur];return e&&!(G&&(G.dfo||G.trn&&!penOn()||G.online||G.fake||OL.on))?e:PE.list.classic};
function peStep(dt){peNow().step(dt)}
function peAct(a,b,c,d){const f=peNow().act[a];return f?f(b,c,d):undefined}
function peSnap(type){let s=null;try{s=peSetup(type)}catch(e){quiet('pe:peSnap',e)}PE.setup=s;const e=peNow();if(e.start)e.start(s)}
function pePlayEnd(r){if(!G||G.mode!=='live'||!r)return;engEmit('WHISTLE',{kind:r.kind});if(G.trn)return trnEnd(r.kind,r.x);applyPlay(r)}   /* v5.91: the TRAINING ROOM: the play just ends (trn.js), as in p3.js endPlay */
/* an engine that does not tick the clock live: updateLive's rule in one go (stops at the quarter line) */
function peClock(s){if(!(s>0)||G.pat||G.hold||G.dfo)return;const fl=G.ot?0:G.qLen*(Math.ceil(G.clock/G.qLen-1e-9)-1);let nc=G.clock-s;if(fl>0&&nc<=fl){nc=fl;G.hold=true}G.clock=Math.max(0,nc)}
/* v5.43 (#344): the CHECK hot route: i = the phone's receiver (G.recs: WR1 WR2 WR3 RB TE), slot, and the route it became (ors.js orsHotConvert) */
function peHot(){if(!G.ckHot||!G.recs)return null;const i=G.recs.findIndex(r=>r.hot);if(i<0)return null;const r=G.recs[i];return{i,slot:PE_SLOT[plSlot(r)],type:i===3?'flat':r.sitHot?'hitch':'slant'}}
let PE_CALL=null;   /* v5.60 (#400): set only while penNextSetup builds the next play's setup from the suggested call (penew.js) */
const pePlain=v=>v==null?null:JSON.parse(JSON.stringify(v));
/* v5.81 (#492, Gameplay): the level a STADIUM play is played at is the game's own DIFF(), as in PIXEL: the first league game (G.ez, tu.js ezDrop) plays one level lower, or two at 5 and below.
   A game without G.ez (every exhibition, every other league game) sends S.diff exactly as before. HELP FOR A WEAK TEAM (upShift) needs nothing here: in PIXEL it moves only the
   opponent's drives (simOpp and lg-drive's tilt), and on STADIUM their drives are those same simulators, so it already applies. */
const peLevel=()=>{try{return DIFF()}catch(e){return(S&&S.diff)|0}};
/* v5.95 (#588, Gameplay) DEFENSE GAMBLES (pack 55+, setup.def.gamble): how far STADIUM's corners go on a play: up tight or well off, and clearly inside or outside. 1 = as before,
   10 = the most; it reads the setting n3gamble (set.js, 1 to 10), 3 while that row isn't there. It is in EVERY setup (the next line-up and the shift too), so the men walk to where they play.
   No field at all (null) = the pack's plays as before: PIXEL, RANKED and online (penOn is false), and the quiz (its answers were measured without it). Older packs don't read it. */
const PE_GAMBLE=3;
function peGamble(){if(!penOn()||typeof QPX!=='undefined'&&QPX.quizOn())return null;if(G.ko||G.daily||S&&S.id==='daily')return PE_GAMBLE;   /* #622, #675: KNOCKOUT and DAILY are the same game for everybody */
 const n=Math.round(Number(typeof setGet==='function'?setGet('n3gamble'):PE_GAMBLE));return n>=1?Math.min(10,n):PE_GAMBLE}
/* v5.95 (#588, Gameplay; the owner's "players moving before the snap to disguise too") WHO MOVES BEFORE THE SNAP, setup.def.move (a pack that knows it; older ones don't read it).
   MEASURED on pack 58: a man out of place at the snap costs the defense nearly nothing (he runs back), and a disguise is worth under .5 yd a throw. So moving isn't a trade of yards; it is
   something to READ: wait a moment and part of the disguise comes off, but some moves are bluffs. At every level a man who moves tells the truth more often than not.
   {key, list:[{who, do, t, hold, dx, bluff}]}; who = the pack's role (LB1.., DB1.., in the scheme's own order), t = seconds after they are lined up, dx = yards (+ = away from the ball):
     HOME  on a disguised play: from t on he walks from the look's place to the place he really plays from
     FROM  he lines up dx yards off his real place and walks to it from t on (a safety who comes down or drops, a blitzer who comes up late)
     SHOW  a linebacker walks up to the line at t, stays hold s, walks back; STEP the same for a safety, dx yards (bluffs)
   key = the same number for the whole down: a new call (CHECK, PLAY CALL) must not start the walk again. DEFENSE GAMBLES sets how often and how far, the level how late and how often a bluff.
   null = nobody moves: GAMBLES 1 or not sent, a run, a try, a kick, inside their 12, prevent. Draws no game number (its own hash). Corners don't: they have their own looks. */
function peMoves(gm,type,lv){if(!(gm>1)||type==='run'||G.pat||G.los>=88||G.mode==='kick')return null;const D=G.def;if(!D||!D.p||D.fam==='V')return null;
 let h=2166136261;for(const c of[gameSeed()|0,G.op,G.me,G.st&&G.st.att|0,G.ost&&G.ost.dr|0,G.ost&&G.ost.pl|0,G.los,G.down,D.id,G.look&&G.look.id].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);const key=h>>>0;
 const u=()=>{h=Math.imul(h^h>>>15,2246822507);h^=h>>>13;h=Math.imul(h,3266489909);h^=h>>>16;return(h>>>0)/4294967296},one=a=>a[Math.min(a.length-1,Math.floor(u()*a.length))];u();
 const k=Math.sqrt((gm-1)/9),L=clamp(lv||5,1,10);if(u()>=.75*k)return null;
 const n={},M=D.p.map(s=>{const r=s.r+(n[s.r]=(n[s.r]|0)+1),a=s.as,z=a&&(a.dp||a.zr||a.z);return{r,pos:s.r,rush:!a,deep:!!z&&z[0]>=15,zone:!!z}});
 const dis=!!(G.look&&G.look!==D&&G.look.id!==D.id),S=M.filter(m=>m.pos==='DB'&&m.deep),mid=S.slice(-(D.hi>=2?2:1)),B=M.filter(m=>m.rush&&m.pos!=='DL'),Z=M.filter(m=>m.pos==='LB'&&m.zone&&!m.deep);   /* a scheme lists its safeties last */
 const r1=x=>Math.round(x*10)/10,t=r1(.5+.15*L+.8*u()),far=r1(4+4*k),list=[],bl=u()<.2+.025*(L-1);
 if(bl){const c=(Z.length?['SHOW']:[]).concat(mid.length?['STEP']:[]);if(!c.length)return null;const d=one(c);list.push(d==='SHOW'?{who:one(Z).r,do:d,t:r1(.4+.4*u()),hold:r1(.8+.8*u()),dx:0,bluff:1}:{who:one(mid).r,do:d,t:r1(.4+.4*u()),hold:r1(.8+.8*u()),dx:-far,bluff:1})}
 else if(dis){if(!mid.length)return null;list.push({who:one(mid).r,do:'HOME',t,hold:0,dx:0,bluff:0});if(B.length&&u()<.5)list.push({who:one(B).r,do:'HOME',t:r1(t+.3),hold:0,dx:0,bluff:0})}
 else{const c=(B.length?['B']:[]).concat(mid.length?['S']:[]);if(!c.length)return null;list.push(one(c)==='B'?{who:one(B).r,do:'FROM',t,hold:0,dx:4,bluff:0}:{who:one(mid).r,do:'FROM',t,hold:0,dx:-far,bluff:0})}
 return{key,list}}
/* v5.98 (#620, Gameplay) MOTION. call.motion is the pack's receiver number (WR1 WR2 WR3 TE RB); before v5.98 the phone's own number went out, so a tight end in motion came out as the back.
   call.mo = {who, dy, out, all, bluff, calm, key}: how it looks (a pack that knows it, PPNEW.motion >= 2): who jogs dy yd (+ = down the screen's y) for out s and is back in his own spot at all s; the man who has him goes with him, in a zone
   the near ones only lean; bluff = the other way round, decided here; calm = the quiz: nobody is late because of it, the play is the one without motion. key = the same for this one run. */
function peMot(){const M=G.mot;return{who:PE_SLOT[plSlot(G.recs[M.i])],dy:Math.round((M.ty-M.y0)*10)/10,out:M.out||MOT_OUT,all:M.T||MOT_T,bluff:M.bluff?1:0,calm:M.calm?1:0,key:M.n|0}}
/* #862 (the owner, Dec 30: 'so everything doesn't seem the same') A LEAGUE GAME ON GRIDIRON: all 22 starters of both teams go out by name and rating, linemen too; a hurt man's place has the man who plays for him (stdFitTeam).
   Only to a pack that reads both teams (PPNEW.ro): pack 75 reads the opponent's alone, that would be unfair. what the game adds to the opponent's two numbers (the team's edge) goes on each of his men, so he is as strong as before. Any other game: null, nothing is sent. */
function peMen(){try{const P=penOn()&&penPack(),L=S&&S.lg&&S.std,o=G.opp;if(!P||!P.ro||!L||!L.teams||!o||G.exh||G.ko||G.daily||G.dfo)return null;const A=L.teams[S.stm|0],B=L.teams[o.id];if(!A||!B||A===B||!A.ro||!B.ro||o.name&&B.name&&o.name!==B.name)return null;
 const men=(t,f)=>t.ro.filter(q=>q.sl<(STD.STARTERS[q.ps]||1)).map(q=>{const d=f?f(q.ps):0,rt={};for(const k in q.rt)rt[k]=d?clamp(Math.round((q.rt[k]+d)*10)/10,1,10):q.rt[k];return{id:q.id,nm:q.nm,ps:q.ps,sl:q.sl,st:0,rt}});
 const b=stdFitTeam(B),e=STD.derive(b),dO=Number.isFinite(o.off)?o.off-e.off:0,dD=Number.isFinite(o.def)?o.def-e.def:0;return{me:men(stdFitTeam(A)),them:men(b,p=>p==='K'?0:/^(DL|LB|DB)$/.test(p)?dD:dO)}}catch(e){quiet('pe:peMen',e);return null}}
function peSetup(type){
 const l=G.los,o=G.opp||{},q=G.qLen||1,cp=PE_CALL||(G.mode==='presnap'?callPlay():typeof REC_CP!=='undefined'?REC_CP:null)||G.cpt||null,rn=G.rn||null,sp=e=>e?{x:Math.round((e.x-l)*10)/10,y:Math.round(e.y*10)/10}:null;
 const them={name:o.name,id:o.id,off:o.off,def:o.def,ci:o.ci};if(o.ro)them.ro=pePlain(o.ro);const men=peMen();if(men)them.ro=men.them;
 const mt=G.mot||G.motUsed,rs=mt&&typeof mt.rs0==='number'?mt.rs0:typeof G.rs==='number'?G.rs:0;   /* v5.98 (#620): a tap on MOTION draws a number; the line-up keeps its own, so nobody shifts because of it */
 let h=Math.imul(rs^0x2545f491,0x9e3779b1);h^=h>>>15;
 const gm=peGamble(),mv=peMoves(gm,type,peLevel()),db=dbSend(type);
 return{v:1,engine:peNow().id,type,
  teams:{me:men?Object.assign(pePlain(RRT()),{ro:men.me}):pePlain(RRT()),them,roster:pePlain(RO()),names:pePlain(S&&S.names)},
  call:{name:cp?cp.name:null,trick:cp&&cp.trick||null,...(type!=='run'&&isRz(cp)?{play:{name:cp.name,...(cp.pa?{pa:1}:{}),p:cp.p.map(s=>({x:s.x,y:s.y,t:s.t,d:s.d,f:s.f}))}}:{}),   /* #706: the red zone plays go out as data, the pack's own list doesn't have them */
   run:type==='run',kind:PE_CALL?(cp.run&&cp.run.k)||null:rn?rn.k||null:null,pa:PE_CALL?!!cp.pa:!!(G.play&&G.play.pa),draw:PE_CALL?!!(cp.run&&cp.run.k==='draw'):!!(G.play&&G.play.dr),flip:!!G.flip,motion:G.mot?(G.mot.i===4?3:G.mot.i===3?4:G.mot.i):null,...(G.mot?{mo:peMot()}:GPB.on()?{motion:GPB.who()===4?3:GPB.who(),mo:GPB.mo()}:{}),   /* #850: a real motion, all the way across (pack with PPNEW.motion 3): the pack does all of it */check:G.ckRun?'run':G.ckHot?'hot':G.ckFlip?'flip':null,swap:(G.ckSw|0)>=0,hot:peHot(),   /* v5.43: G.ckAlt is SWAP's list cache and G.ckOpen is never set, so neither is a check; a SWAP is simply the new call */
   spots:{qb:sp(G.qb),ol:(G.ol||[]).map(sp),recs:(G.recs||[]).map((r,i)=>Object.assign(sp(r),{slot:PE_SLOT[plSlot(r)],route:r.route||null}))}},
  def:{id:G.def?G.def.id:null,name:G.def?G.def.name:null,look:G.look?G.look.id:null,slant:G.slant0|0,...(gm?{gamble:gm}:{}),...(mv?{move:mv}:{}),...(db?{dbl:db}:{}),...penShift(type)},   /* #853: shift = he has done something on this down (penew.js) */   /* #694: dbl = two men on the favorite receiver (rob.js dbPick) */
  spot:{los:l,down:G.down,togo:G.fd-l,fd:G.fd,pat:!!G.pat,hash:HASH_Y?clamp((+G.bd||0)/HASH_Y,-1,1):0},
  moment:{clock:G.clock,toQ:G.ot?G.clock:G.clock-q*(Math.ceil(G.clock/q-1e-9)-1),me:G.me,op:G.op,home:G.home,level:G&&G.ez?peLevel():G&&G.ko?clamp(G.ko.lv+(G.ko.frac||0),1,10):G&&G.daily?G.daily.c.lv:(S&&S.diff)|0,ot:!!G.ot,half:!!G.half,seed:h>>>0}}}
/* CLASSIC: what gameStep's live branch and the INP actions called before */
peAdd({id:'classic',
 step:dt=>{if(G.dfo){const d2=dt*gameSpeed();dfoBefore(d2);updateLive(d2);if(G&&G.dfo)dfoAfter(d2)}else{updateLive(dt*gameSpeed());if(OL.on)lkTick(dt)}},
 act:{throw:(a,b)=>typeof a==='number'?throwAt(a,b):throwTo(a),juke:()=>juke(),bullet:()=>toggleBullet(),keep:()=>optTap(),qbMove:(mx,my,aim)=>qsMove(mx,my,aim),qbJuke:(dx,dy)=>qsJuke(dx,dy)}});

/* ===== penew.js ===== */
/* v5.43 (#344) engine NEW: the PC engine's play pack (PPNEW, loaded later) through pe.js. Exhibition only (G.eng). Missing pack or an unsupported call: that snap is
   CLASSIC (PEN.fb). penReady lines the play up before the snap. The clock moves on screen and is charged once at the whistle. clockK .7: CLASSIC plays average
   1.75 game s, pack-1 plays 2.55 real s (measured, #344). Detail: the engine guide. */
const PEN={label:'NEW',clockK:.61,film:null,p:null,sig:'',cl:false,acts:[],el:0,c0:0,h0:false,kind:'lob',dir:0,fb:0,why:{},nd:0};   /* v5.50 (#367, Build): clockK .7 -> .61: NEW now steps at real time (no GAME SPEED), so a play lasts 2.89 s instead of about 1.75; .61 keeps a NEW play's clock cost at CLASSIC's 1.75 s (pe-new's own even value) */
const penPack=()=>typeof PPNEW!=='undefined'&&PPNEW&&PPNEW.ver===1?PPNEW:null;
/* v5.80 (#485): a league game too. Build sets G.eng 'new' on a league game only when the league's engine is STADIUM and the pack is loaded, so old leagues never get here. */
/* v5.91 (#439 stage C1, Build): the TRAINING ROOM too (your play; FLIP SIDES is G.dfo and stays CLASSIC) */
const penOn=()=>!!(G&&G.eng==='new'&&!G.rk&&!G.dfo&&!G.online&&!OL.on);
let PEN_DEFS=null;const penDefs=()=>{const P=penPack();if(!P)return null;if(!PEN_DEFS)try{PEN_DEFS=new Set(P.list().defs)}catch(e){PEN_DEFS=new Set()}return PEN_DEFS};
const PEN_NO=new Set(['read','wing']);
function penCallOk(pl){if(!penOn())return!pxOut(pl);const k=pl&&pl.run&&pl.run.k;return !(k&&PEN_NO.has(k))}
/* an unknown defense plays as its card (DEF_BMAP) */
function penDef(d){try{const L=penDefs();if(!penOn()||!d||!L||L.has(d.id))return d;const c=DEF_BMAP[d.id];const o=c&&L.has(c)?(DFA().find(x=>x.id===c)||DEFD.find(x=>x.id===c)):null;if(o){PEN.nd++;return o}}catch(e){quiet('penew:penDef',e)}return d}
function penSig(){const cp=typeof callPlay==='function'?callPlay():null;return[G.los,G.down,G.fd,G.bd,G.pat?1:0,cp?cp.name:'',G.flip?1:0,G.mot?G.mot.i+':'+(G.mot.done?1:0):GPB.on()?'go'+(G.goN|0):'',G.ckRun?1:0,G.ckHot?1:0,G.ckSw,G.def&&G.def.id,G.look&&G.look.id,G.rn&&G.rn.hole?Math.round(G.rn.hole.y*2):''].join('|')}
function penReady(){if(!penOn()||G.mode!=='presnap'||G.fake)return;const s=penSig();if(s===PEN.sig)return;PEN.sig=s;const e=peNow();if(e.ready)e.ready(peSetup(G.rn?'run':'pass'))}
/* v5.95 (#611) THE DEFENSE WALKS BEFORE THE SNAP (pack 59+, setup.def.move: pe.js peMoves). Time must run in the pack while the men are lined up. Only on a play where somebody has
   something to do (play.moves), so every other play and every older pack is not touched; not under a sheet or MENU, not while the men still walk up. Without the page (bots) nothing runs here. */
function penWait(dt){const p=PEN.p;if(!p||!p.moves||!(dt>0)||typeof n3Pre!=='function')return;try{if(n3Pre()&&!gpLayer()&&!n3Walk())p.step(dt,[])}catch(e){quiet('penew:penWait',e)}}
/* v5.52 (#370, Build at the owner's word): NEW sends your QB TYPE (S.qbt, n3.js) as teams.me.qbType; pack 11+ reads it, older packs ignore it. CLASSIC never sees it. */
/* v5.56 (#390): and your POCKET (SETTINGS > NEW, n3Pocket: EASY / NORMAL / NFL) as moment.pocket; pack 12+ reads it, missing = NORMAL (by level). */
/* v5.60 (#400) THE NEXT PLAY'S LINE-UP. At the whistle of a play the drive goes on from (its banner then calls continueDrive), penNextSetup() does the next down's real
   pre-snap work now (callInit + formation: the CPU's defense and look are picked now and are the ones used at the snap; setPresnap skips them, so there are no extra
   draws and the game is identical with or without it), and returns the setup for the SUGGESTED play (sugIdx, CASUAL's PLAY CALL pick, in every mode). null when
   there is no next line-up: a score, a try, a turnover, a kick, a half or the game ending, a fake, online. penSetupFor() is the setup for what is called now, in the
   pre-snap (after a PLAY CALL, CHECK, motion or flip), for the shift (PPNEW.between(set state, setup, {shift:true})). Both draw nothing. */
function penNextSetup(){if(G&&G.pnx)return G.pnx.su;
 if(!penOn()||G.mode!=='banner'||!G.bn||G.bn.fn!==continueDrive||G.clock<=0||halfDue()||G.pat||G.fake)return null;
 callInit();formation();const i=sugIdx(),sp=i>=0&&S.plays[i]?S.plays[i]:null,cur=callPlay();
 PE_CALL=sp||cur;let su=null;try{su=peSetup(PE_CALL&&PE_CALL.run?'run':'pass')}finally{PE_CALL=null}
 if(su&&sp&&cur!==sp)su.call.spots=null;   /* the men on G are the mode's own call; the pack lines the suggested play up from its name */
 G.pnx={los:G.los,down:G.down,fd:G.fd,su,sug:sp?sp.name:null};return su}
function penSetupFor(){if(!penOn()||G.mode!=='presnap')return null;const cp=callPlay();return peSetup(cp&&cp.run?'run':'pass')}
/* v5.72 (#437) A HOT ROUTE LASTS TO THE SNAP. A hot route (n3.js n3Hot: a controller's RB + a receiver, keys 1-5) is an action on the lined-up play, PEN.p.
   penReady makes a new PEN.p whenever penSig changes, and some of those changes keep the same play: MOTION (the man going, then set), a CHECK FLIP, the CPU's look.
   v5.71 lost the hot route then (the new PEN.p had the called routes again). Now the HOT actions sent to PEN.p before the snap are kept (PEN.hots), and a new PEN.p for
   the SAME play (same spot, down, distance and call; not a run) gets them again. A new call, a CHECK SWAP / RUN or a new down clears them; so does the snap. */
function penHotKey(){const cp=typeof callPlay==='function'?callPlay():null;return[G.los,G.down,G.fd,cp?cp.name:'',G.ckRun?1:0,G.rn?1:0].join('|')}
function penHotKeep(p){if(!p||p.__hk)return p;const s0=p.step;p.__hk=1;
 p.step=function(dt,acts){try{if(acts&&!PEN.hre&&p.state&&p.state.phase==='pre')for(const a of acts)if(a&&a.t==='HOT'){if(!PEN.hots||PEN.hk!==penHotKey()){PEN.hots=[];PEN.hk=penHotKey()}PEN.hots.push(Object.assign({},a))}}catch(e){quiet('penew:step',e)}return s0.apply(p,arguments)};return p}
function penHotRe(p){try{if(!p||!PEN.hots||!PEN.hots.length)return;if(PEN.hk!==penHotKey()||G.rn){PEN.hots=null;return}PEN.hre=1;const ev=p.step(0,PEN.hots.map(a=>Object.assign({},a)));if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev)}catch(e){quiet('penew:penHotRe',e)}finally{PEN.hre=0}}
function penPlay(su){const P=penPack();if(!P||!su){return{no:P?'no setup':'the play pack is not loaded'}}try{if(su.teams&&su.teams.me&&typeof n3QbType==='function')su.teams.me.qbType=n3QbType();if(su.moment&&typeof n3Pocket==='function')su.moment.pocket=G&&(G.ko||G.daily)?'NORMAL':n3Pocket();const c=P.check(su);if(!c.supported)return{no:c.reason};const p=P.play(su,{clockK:PEN.clockK});return p&&p.supported?{p:penHotKeep(p)}:{no:p&&p.reason||'?'}}catch(e){return{no:'pack error: '+e.message}}}
const penFall=why=>{PEN.cl=true;PEN.fb++;PEN.why[why]=(PEN.why[why]|0)+1};
/* phone receiver order WR1 WR2 WR3 RB TE -> the pack's WR1 WR2 WR3 TE RB; phone y -> lab y (the pack's ppnY inverse) */
const penRi=i=>i===3?4:i===4?3:i;
const PEN_W=160/3,PEN_HL=3.08;
/* v5.52 (#374) SEND LAST PLAY: the last NEW play's film (pack 11+: play.film(), JSON text, about 5-25 KB; PPNEW.replay(film) plays it again exactly).
   Kept at every whistle, also when the pack broke mid-play. penFilmShare() hands it to the share sheet as a .json file, else copies it; it resolves 'shared',
   'copied', 'saved' (a download) or 'none'. The PC engine chat reads it with tools/pack/film_look.js. */
function penFilmKeep(){try{const f=PEN.p&&PEN.p.film&&PEN.p.film();PEN.film=f?{txt:typeof f==='string'?f:JSON.stringify(f),pack:penPack()?penPack().pack:null,v:typeof APP_VERSION!=='undefined'?APP_VERSION:'',los:G.los,down:G.down,at:Date.now()}:null}catch(e){PEN.film=null}}
async function penFilmShare(){const f=PEN.film;if(!f||typeof navigator==='undefined')return'none';
 const nm='pixel-pigskin-play-v'+f.v+'-pack'+f.pack+'-'+new Date(f.at).toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';
 try{const file=new File([f.txt],nm,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'Pixel Pigskin play'});return'shared'}}catch(e){if(e&&e.name==='AbortError')return'none'}
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(f.txt);return'copied'}}catch(e){/*fine: no clipboard here, so it is saved as a file next*/}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([f.txt],{type:'application/json'}));a.download=nm;document.body.appendChild(a);a.click();a.remove();return'saved'}catch(e){quiet('penew:penFilmShare',e)}return'none'}
function penLy(y){const d=y-20,a=Math.abs(d),s=Math.sign(d),m=PEN_W/2,q=a<=5?a*PEN_HL/5:PEN_HL+(a-5)*(m-PEN_HL)/15;return m+s*Math.min(m,q)}
/* #775 (owner, Dec 29: no more fumbles): a pack that still has them: the ball stays in his arms and the tackle counts. Before the view sees the step: the event turns into a plain hit, the end into a run or a catch */
function penNoFum(p,ev){if(FUM_ON||!ev)return;for(const e of ev)if(e&&(e.type==='FUMBLE'||e.type==='FUMBLE_KEPT')){const s=p.state,b=s&&s.ball,r=s&&s.players&&s.players.find(q=>q.id===e.runner);e.type='CONTACT';
 if(s&&s.outcome==='FUMBLE'){s.outcome=s.run||(r&&r.pos==='QB')?'RUSH':'COMPLETE';if(b&&r){b.state='carried';b.carrier=r.id}}}}
peAdd({id:'new',
 ready:su=>{const r=penPlay(su);PEN.p=r.p||null;PEN.rdy=r.no||null;penHotRe(PEN.p)},
 start:su=>{PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.h0=!!G.hold;PEN.dir=0;PEN.kind='lob';
  if(!PEN.p||penSig()!==PEN.sig||!!(su&&su.call&&su.call.run)!==!!PEN.p.state.run){   /* v5.98 (#626): the RUN button on a called pass: the men lined up are the pass's, so the run is made now */
   const r=penPlay(su);PEN.p=r.p||null;if(!PEN.p){penFall(r.no||'?');return}penHotRe(PEN.p)}
  PEN.sig='';PEN.hots=null;const e0=PEN.p.step(0,[{t:'SNAP'}]);if(e0&&e0.length&&typeof n3Ev==='function')n3Ev(e0)},   /* v5.45 (#353): the view gets each step's events (n3.js) */
 step:dt=>{if(PEN.cl||!PEN.p){PE.list.classic.step(dt);return}
  const d=dt,a=PEN.acts;PEN.acts=[];   /* v5.50 (#367, Build): NEW steps at real time; GAME SPEED (0.5-1.0, CLASSIC's tuning) made the PC engine, already at NFL speed, play at about 60%: slow motion */
  if((ctrl.dir|0)!==PEN.dir){PEN.dir=ctrl.dir|0;a.push({t:'STEER',x:PEN.dir?.6:0,y:PEN.dir*.8})}
  try{const ev=PEN.p.step(d,a);penNoFum(PEN.p,ev);if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el};penFilmKeep();PEN.p=null;penFall('pack error');return}   /* the pack broke mid-play: CLASSIC plays this snap from the snap (its play was set up and is still at t 0); the clock keeps what it showed */
  PEN.el+=d;
  if(!G.pat){const q=G.qLen,fl=G.ot?0:q*(Math.ceil(PEN.c0/q-1e-9)-1);G.clock=Math.max(fl>0?fl:0,PEN.c0-Math.floor(PEN.el*PEN.clockK*100)/100)}
  if(!PEN.p.done())return;
  penFilmKeep();let r=null;try{r=PEN.p.result();if(r&&r.kind==='fumble'&&!FUM_ON)r.kind='tackle'}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el}}PEN.p=null;if(!r){penFall('pack error');return}try{const q=r.eng&&r.eng.shift,d=q&&q.real&&DEFD.find(x=>x.id===q.to);if(d)G.def=d}catch(e){quiet('penew:shift',e)}   /* #853: they really changed the call: its name after the play, and the tips and habits count it */
  G.clock=PEN.c0;G.hold=PEN.h0;if(G.play)G.play.phase='done';pePlayEnd(r)},
 act:{throw:(a,b)=>{if(PEN.cl)return PE.list.classic.act.throw(a,b);if(typeof a==='number')PEN.acts.push({t:'THROW_AT',x:a+10,y:penLy(b),kind:PEN.kind});else{const i=G.recs.indexOf(a);if(i>=0)PEN.acts.push({t:'THROW',target:penRi(i),kind:PEN.kind})}return true},
  juke:()=>{if(PEN.cl)return PE.list.classic.act.juke();PEN.acts.push({t:'JUKE'});return true},
  bullet:()=>{if(PEN.cl)return PE.list.classic.act.bullet();PEN.kind=PEN.kind==='bullet'?'lob':'bullet';G.bullet=PEN.kind==='bullet';return true},
  keep:()=>PEN.cl?PE.list.classic.act.keep():false,
  qbMove:(mx,my)=>{if(PEN.cl)return PE.list.classic.act.qbMove(mx,my);PEN.acts.push({t:'QBMOVE',x:+mx||0,y:+my||0});return true},
  qbJuke:(dx,dy)=>{if(PEN.cl)return PE.list.classic.act.qbJuke(dx,dy);PEN.acts.push({t:'JUKE'});return true},
  stick:(x,y)=>{if(PEN.cl)return false;PEN.acts.push({t:'QBMOVE',x:+x||0,y:+y||0},{t:'STEER',x:+x||0,y:+y||0});return true},
  pump:i=>{if(PEN.cl)return false;PEN.acts.push({t:'PUMP',target:penRi(i|0)});return true},
  pack:o=>{if(PEN.cl||!o||typeof o.t!=='string')return false;PEN.acts.push(o);return true}}});

/* v5.77 (#457) FIELD GOALS AND EXTRA POINTS ON STADIUM (pack 28+). On STADIUM a field goal or an extra point is a pack play: the kick screen opens as before
   (G.mode 'kickaim', G.ka, the kick formation), with G.ka.pen = 1 and PEN.p = the pack's kick play (state.kick, phase pre). The pack's drag (PPNEW.touch), pad
   (PPNEW.kickInput) and KICKS AUTO send their actions through INP.pack / PEN.acts; INP.kick(dx, dy) (the old pull: the bots, tests) is turned into the pack's KICK
   (power dy / 140, aim -dx / 100, as kickFire reads them). Each frame penKickStep steps the play; when it is over, penKickEnd books it exactly as kickFire does (the
   made / tried count, the LAST PLAY label, 5 s off the clock for a field goal) and hands it to updateKick, so the points, the next spot, the banners and the recap are
   PIXEL's own. Packs before 28 have no kick play: their kicks stay PIXEL's. The SAFE / BLOCK call is drawn as PIXEL draws it (the same dice) and sent as kick.call; kBlockChance's number rides as kick.blockP. A pack that refuses
   the kick or breaks mid-kick: that kick is PIXEL's (PEN.fb, PEN.why). A fake field goal, PIXEL games and every other kick are unchanged. */
const penKickOk=t=>{try{if(!penOn()||(t!=='fg'&&t!=='xp')||G.fake)return false;const P=penPack();return!!(P&&P.check&&(+P.pack||0)>=28)}catch(e){return false}};   /* packs before 28 have no kick play */
{const s0=startKickAim;startKickAim=function(type){if(!penKickOk(type))return s0.apply(this,arguments);
 const dist=type==='xp'?33:fgDist(),wind=(G.wind&&!OL.on&&!G.online)?G.wind.c+Math.round(grnd(-1,1)*2)/2:Math.round(grnd(-6,6)*2)/2,al=windAl();
 const bp=kBlockChance(type,dist),kd=grn()<bp?'BLOCK':'SAFE';
 kickFormation(type==='xp'?110-dist+7:G.los,kd==='BLOCK');
 let p=null,no='?';try{const su=peSetup('pass');su.kick={type,wind:{c:G.wind?G.wind.c:wind,a:al},call:kd,blockP:bp,k:{acc:RO().k.acc,rng:RO().k.rng}};if(type==='xp')su.spot.los=85;
  const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 G.ka={type,dist,wind,al,kd,rt:0,maxR:40+RO().k.rng*3.5+al};G.mode='kickaim';ctrl.kaim=null;
 if(p){G.ka.pen=1;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null}else{PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1}
 updCtl();if(kicksAuto()&&!(G.tut&&TUT.on)){if(p)PEN.acts.push({t:'KICK',auto:1});else autoKick()}}}
{const k0=kickFire;kickFire=function(dx,dy){const a=G&&G.ka;if(a&&a.pen&&G.mode==='kickaim'){if(a.type==='puntret'||a.type==='koret')PEN.acts.push({t:'SNAP'},{t:'AUTO'});else PEN.acts.push({t:'KICK',power:clamp(dy/140,.05,1),aim:clamp(-dx/100,-1,1)});return}return k0.apply(this,arguments)}}
function penKickStep(dt){const a=G.ka;if(!PEN.p){a.pen=0;return}const acts=PEN.acts;PEN.acts=[];let ev=null;
 try{ev=PEN.p.step(dt,acts)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:PEN.p.setup||null,t:PEN.el};PEN.p=null;a.pen=0;penKickPixel();return}
 if(ev&&ev.length&&typeof n3Ev==='function')n3Ev(ev);PEN.el+=dt;
 if(!PEN.p.done())return;penFilmKeep();let r=null;try{r=PEN.p.result()}catch(e){PEN.err=(PEN.err|0)+1}PEN.p=null;
 if(!r){a.pen=0;penKickPixel();return}if(a.type==='punt')penPuntEnd(r);else if(a.type==='puntret')penRetEnd(r);else if(a.type==='ko')penKoEnd(r);else if(a.type==='koret')penKoRetEnd(r);else penKickEnd(r)}
/* the pack broke mid-kick: PIXEL kicks it with a fair pull (the bots' pull) */
function penKickPixel(){const a=G.ka;if(!a)return;if(a.type==='punt'){G.ka=null;G.mode='presnap';PEN.fbK=1;doKick('punt');return}if(a.type==='puntret'){const x=a.next;G.ka=null;PEN.od=null;startMyDrive(x);return}if(a.type==='ko'){G.ka=null;G.mode='banner';PEN.ko0(25);return}if(a.type==='koret'){G.ka=null;G.mode='banner';PEN.myDrive(25);return}const pw=Math.min(1,a.dist/a.maxR*1.04),ao=-a.wind*a.dist*.014;kickFire(-ao*10,140*pw)}
function penKickEnd(r){const a=G.ka;if(!a)return;const t=a.type,blk=!!r.blocked,ok=!!r.good&&!blk,sx=t==='xp'?110-a.dist:G.los-7;
 G.st[t==='xp'?'xp':'fg'][1]++;if(ok)G.st[t==='xp'?'xp':'fg'][0]++;
 G.rev={n:(t==='xp'?'EXTRA POINT':'FIELD GOAL')+({SAFE:'',BLOCK:' VS A BLOCK TRY',RUSH:' VS A RUSH'}[a.kd]||''),l:null};
 G.kick=blk?{type:t,dist:a.dist,t:0,dur:.01,ok:false,blk:1,sx,fx:sx+2.5,fy:20}:{type:t,dist:a.dist,t:0,dur:.01,ok,sx,fx:110,fy:20,pen:r};
 PEN.kick=r;G.ka=null;ctrl.kaim=null;G.mode='kick';if(t==='fg'){const fl=G.fgl==='half'?G.qLen*2:0;G.clock=Math.max(fl,G.clock-5);G.fgl=null}engEmit('KICK',{type:'fg'})}
{const g0=gameStep;gameStep=function(dt){try{if(G&&G.mode==='kickaim'&&G.ka&&G.ka.pen)penKickStep(Math.min(.05,+dt||0))}catch(e){quiet('penew:gameStep',e)}return g0.apply(this,arguments)}}

/* v5.77 (#459) PUNTS AND PUNT RETURNS ON STADIUM (pack 29+). MY PUNT: doKick('punt' | 'short') on STADIUM opens a pack punt (PUNT DEEP and SHORT are one punt there:
   the drag's power decides) the same way as a field goal: G.mode 'kickaim', G.ka = {type: 'punt', pen: 1}, PEN.p = the punt play. At its end (penPuntEnd) the result's x
   (where the ball is next, MY yards) gives them the ball at their own 100 - x; a return touchdown is theirs (6, their extra point simulated as after a pick six); 4 s off
   the clock, as PIXEL's punt. THEIR PUNT: their simulated drive (simOpp / lg-drive's simOppDrv, unchanged) still decides THAT they punt and from where; when it ends in a
   punt, startMyDrive does not place my ball at the simulator's spot: a pack PUNT RETURN is played from their punt line (their last play's spot, in my yards 100 - line),
   and its x is my new spot (a touchback 20; a return touchdown is mine: scoreTD). No extra clock (the drive's time already has the punt). The bots' kick pull, INP.kick,
   is the pack's SNAP + AUTO on a return (a return starts with a SNAP: the tap). KICKS AUTO: {t: 'KICK', auto: 1} on my punt, SNAP + {t: 'AUTO'} on theirs. A refused or broken punt or return is PIXEL's (my punt: doKick
   as before; theirs: the simulator's spot). Online, PIXEL games and packs before 29: unchanged. */
const penPuntOk=()=>{try{if(!penOn()||G.fake)return false;const P=penPack();return!!(P&&P.check&&(+P.pack||0)>=29)}catch(e){return false}};
{const d0=doKick;doKick=function(type){if(!((type==='punt'||type==='short')&&!PEN.fbK&&penPuntOk()&&G&&G.mode==='presnap'&&!(OL.on&&OL.wd)))return(PEN.fbK=0,d0.apply(this,arguments));
 hnKick();let p=null,no='?';const al=windAl(),R=40+RO().k.rng*3.5+al;
 try{const su=peSetup('pass');su.kick={type:'punt',wind:{c:G.wind?G.wind.c:0,a:al}};const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 if(!p){PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1;return d0.apply(this,arguments)}
 G.ka={type:'punt',dist:R,wind:0,al,kd:'SAFE',rt:0,maxR:R,pen:1};G.mode='kickaim';ctrl.kaim=null;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null;
 updCtl();if(kicksAuto()&&!(G.tut&&TUT.on))PEN.acts.push({t:'KICK',auto:1})}}
const PEN_PEND={RETURN:'PUNT RETURNED',RETURN_OOB:'PUNT RETURNED OUT OF BOUNDS',RETURN_TD:'PUNT RETURNED FOR A TOUCHDOWN',FAIR_CATCH:'FAIR CATCH',DOWNED:'PUNT DOWNED',OOB:'PUNT OUT OF BOUNDS',TOUCHBACK:'PUNT · TOUCHBACK',BLOCKED:'PUNT IS BLOCKED!',NO_KICK:'NO PUNT'};
function penPuntRc(r){try{G.recap={kind:'punt',dist:Math.round(+r.gross||+r.net||0)};RC_SHOW=true}catch(e){G.recap=null}}
function penPuntEnd(r){const a=G.ka;G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';G.clock=Math.max(0,G.clock-4);engEmit('KICK',{type:'punt'});penPuntRc(r);
 const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x<=0){const xp=!G.ot&&grn()<oppXp(),pts=G.ot?6:xp?7:6;addSc('op',pts);engEmit('THEY_SCORE',{pts,how:'punt'});if(!G.ot&&G.clock>0)gsWrite({k:'me',x:25});
  showBanner('PUNT RETURNED FOR A TOUCHDOWN','THEIR BALL CARRIER WENT ALL THE WAY\n'+(G.ot?'':xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{if(G.ot){endGame();return}if(G.clock<=0){timeUp();return}startMyDrive(25)},'#ff6b6b');return}
 const st=clamp(100-x,1,99),net=Math.round(+r.net||0);gsWrite({k:'opp',x:st});
 showBanner(r.end==='BLOCKED'?PEN_PEND.BLOCKED:r.end==='TOUCHBACK'?PEN_PEND.TOUCHBACK:(PEN_PEND[r.end]||'PUNT')+(net>0&&r.end!=='TOUCHBACK'?' · NET '+net+' YDS':''),oppBall(st),1.6,()=>oppPossession(st),r.end==='BLOCKED'?'#ff6b6b':undefined)}
/* their drive: the simulators' result is kept (unchanged) so the punt can be handed over */
{const a0=simOpp;simOpp=function(start){const s=a0.apply(this,arguments);try{PEN.od=s;PEN.odS=start}catch(e){quiet('penew:simOpp',e)}return s}}
{const a1=simOppDrv;simOppDrv=function(start){const s=a1.apply(this,arguments);try{PEN.od=s;PEN.odS=start}catch(e){quiet('penew:simOppDrv',e)}return s}}
function penPuntLine(s,start){try{if(s.drv&&s.pl&&s.pl.length){const L=s.pl[s.pl.length-1];if(L&&L.tg==='punt'||L&&+L.sp>0)return clamp(+L.sp,1,95)}return clamp(Math.min(start+(+s.yd||0),92),1,95)}catch(e){return null}}
{const m0=startMyDrive;startMyDrive=function(x){const s=PEN.od,st=PEN.odS;PEN.od=null;
 if(s&&(s.kind==='td'||s.kind==='fg')&&x===25&&penKoOk())return penKoRet(x,m0);   /* v5.80: after their score they kick off to me */
 if(!s&&x===25&&!G.ot&&penKoOk())return penKoRet(x,m0);   /* v5.80: the 2nd half, after a pick six or a punt / kickoff return touchdown, a resume before their kickoff */
 if(!(s&&s.kind==='pt'&&s.sub==='punt'&&penPuntOk()&&G&&!G.dfo&&!G.online))return m0.apply(this,arguments);
 const line=penPuntLine(s,st);if(line==null)return m0.apply(this,arguments);
 const L=clamp(100-line,5,99);let p=null,no='?';
 try{G.rev=null;G.ro=0;newSeries(L);formation();G.poss='me';const su=peSetup('pass');su.spot.los=L;su.kick={type:'puntret',wind:{c:G.wind?G.wind.c:0,a:windAl(true)},k:oppK()};const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 if(!p){PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1;return m0.apply(this,arguments)}
 G.ka={type:'puntret',dist:0,wind:0,al:0,kd:'SAFE',rt:0,maxR:1,pen:1,next:x};G.mode='kickaim';ctrl.kaim=null;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null;
 updCtl();if(kicksAuto()&&!(G.tut&&TUT.on))PEN.acts.push({t:'SNAP'},{t:'AUTO'})}
 PEN.myDrive=m0}
function penRetEnd(r){const a=G.ka;G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';penPuntRc(r);const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x>=100){G.los=Math.min(99,G.los);scoreTD();return}
 const n=clamp(x,1,99),ry=Math.round(+r.retYds||0);gsWrite({k:'me',x:n});
 showBanner((PEN_PEND[r.end]||'PUNT')+(ry>0&&/RETURN/.test(r.end||'')?' '+ry+' YDS':''),myBall(n),1.2,()=>PEN.myDrive(n))}


/* v5.80 (#465, #466) KICKOFFS AND KICKOFF RETURNS ON STADIUM (pack 30+). PIXEL shows no kickoff: every drive after one starts at the 25. On STADIUM a kickoff is a
   pack play (the NFL's 2025-26 kickoff; drives then start at about the 30). MINE (kick: {type: 'ko'}): kickDeep (after my score, when I don't go onside), the 2nd half when
   they receive, and the opening kick when they receive. THEIRS (kick: {type: 'koret'}, my man returns it): after their touchdown or field goal, the 2nd half when I
   receive, the opening kick when I receive, after a pick six or a return touchdown. KICKS AUTO (the default): PPNEW.kickNow settles it at once, nothing to watch, one
   result line (1 s); MANUAL: the kick screen as a punt (G.mode 'kickaim', G.ka.type 'ko' / 'koret', G.ka.pen = 1; a return starts with a tap, SNAP). The result's x is
   where the ball is next in MY yards: their ball at 100 - x after mine, mine at x after theirs; a return touchdown scores (theirs: 6 + their extra point, as after a
   pick six; mine: scoreTD). Kickoffs take no clock (secs 0). Unchanged: the onside choice (PIXEL's), after a safety (PIXEL's free kick from the 40), overtime (PIXEL's
   25), online, PIXEL games and packs before 30. A refused or broken kickoff is PIXEL's (the 25). */
const penKoOk=()=>{try{if(!penOn()||!G||G.ot||G.online||G.dfo||G.trn||G.clock<=0||(G.tut&&TUT.on))return false;const P=penPack();return!!(P&&P.check&&(+P.pack||0)>=30)}catch(e){return false}};
const PEN_KOEND={RETURN:'RETURNED',RETURN_OOB:'RETURNED OUT OF BOUNDS',RETURN_TD:'RETURNED FOR A TOUCHDOWN',TOUCHBACK:'TOUCHBACK',OOB:'OUT OF BOUNDS',SHORT:'SHORT OF THE 20'};
function penKoSu(t){const su=peSetup('pass');su.kick=t==='ko'?{type:'ko',wind:{c:G.wind?G.wind.c:0,a:windAl()}}:{type:'koret',wind:{c:G.wind?G.wind.c:0,a:windAl(true)},k:oppK()};su.spot.los=t==='ko'?35:65;su.spot.hash=0;return su}   /* v5.93 (#582): kicked from the kicker's own 35, in MY yards: 35 for mine, 65 for theirs. Before, the last play's spot went to the pack (my kickoff after a touchdown came from their goal line, theirs always from my 25) */
/* settle (AUTO: kickNow) or open the kick screen (MANUAL); false = PIXEL's */
function penKoGo(t,next){let su=null;try{su=penKoSu(t)}catch(e){PEN.fb=(PEN.fb|0)+1;PEN.why['ko setup: '+e.message]=1;return false}
 const P=penPack(),auto=kicksAuto()&&typeof P.kickNow==='function';
 if(auto&&typeof P.kickJob==='function'&&!window.__ENGINE){G.ka={type:t,pen:0,next};PEN.kj={job:P.kickJob(su),t,su,g:G};G.mode='banner';return true}   /* pack 63+ (#646): the kick is worked out in slices, penKoTick, so no frame waits for it */
 if(auto){let k=null;try{k=P.kickNow(su)}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:su,t:0};return false}
  if(!k||k.supported===false||!k.result){PEN.fb=(PEN.fb|0)+1;const w=k&&k.reason||'?';PEN.why[w]=(PEN.why[w]|0)+1;return false}
  try{PEN.p={film:k.film};penFilmKeep()}catch(e){quiet('penew:penKoGo',e)}PEN.p=null;G.ka={type:t,pen:0,next};
  if(t==='ko')penKoEnd(k.result);else penKoRetEnd(k.result);return true}
 let p=null,no='?';try{const r=penPlay(su);p=r.p||null;no=r.no||'?'}catch(e){no='pack error: '+e.message}
 if(!p){PEN.fb=(PEN.fb|0)+1;PEN.why[no]=(PEN.why[no]|0)+1;return false}
 G.ka={type:t,dist:0,wind:0,al:0,kd:'SAFE',rt:0,maxR:1,pen:1,next};G.mode='kickaim';ctrl.kaim=null;PEN.p=p;PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.c0=G.clock;PEN.sig='';PEN.hots=null;
 updCtl();return true}
/* one slice a frame (eng.js gameStep); at its end the same way on as kickNow above; refused or broken = PIXEL's */
function penKoTick(){const j=PEN.kj;if(!j||j.g!==G||G.mode!=='banner'||G.bn){PEN.kj=null;return}
 let k=null;try{if(!j.job.go(8))return;k=j.job.out}catch(e){PEN.err=(PEN.err|0)+1;PEN.last={msg:String(e&&e.message||e),setup:j.su,t:0}}PEN.kj=null;
 if(!k||k.supported===false||!k.result){PEN.fb=(PEN.fb|0)+1;const w=k&&k.reason||'?';PEN.why[w]=(PEN.why[w]|0)+1;penKickPixel();return}
 try{PEN.p={film:k.film};penFilmKeep()}catch(e){quiet('penew:penKoTick',e)}PEN.p=null;
 if(j.t==='ko')penKoEnd(k.result);else penKoRetEnd(k.result)}
/* MY kickoff: oppPossession(25) when a kickoff is due */
{const o0=oppPossession;PEN.ko0=o0;oppPossession=function(start){
 const open=G&&!G.pko&&!G.half&&G.clock===G.qLen*4&&G.ost&&G.ost.dr===0&&G.me===0&&G.op===0;
 const due=PEN.koDue||open;PEN.koDue=0;if(G)G.pko=1;
 if(!(due&&start===25&&penKoOk()))return o0.apply(this,arguments);
 G.rev=null;G.poss='opp';G.mode='banner';if(!penKoGo('ko',25))return o0.apply(this,arguments)}}
{const k0=kickDeep;kickDeep=function(){PEN.koDue=1;return k0.apply(this,arguments)}}
{const h0=secondHalf;secondHalf=function(){PEN.koDue=G&&G.first==='me'?1:0;PEN.od=null;return h0.apply(this,arguments)}}
/* THEIR kickoff to me (startMyDrive above sends it here) */
function penKoRet(x,m0){PEN.myDrive=m0;G.rev=null;G.ro=0;newSeries(25);formation();G.poss='me';G.mode='banner';
 if(!penKoGo('koret',25))return m0(x);
 if(G.ka&&G.ka.pen&&kicksAuto()&&!(G.tut&&TUT.on))PEN.acts.push({t:'SNAP'},{t:'AUTO'})}
/* the opening kick when I receive: PIXEL goes straight to the snap at the 25 */
{const p0=setPresnap;setPresnap=function(){if(G&&!G.pko&&G.first==='me'&&!G.half&&!G.ot&&G.clock===G.qLen*4&&G.me===0&&G.op===0&&G.ost&&G.ost.dr===0&&G.los===25&&G.down===1&&penKoOk()){G.pko=1;PEN.od=null;return startMyDrive(25)}if(G)G.pko=1;return p0.apply(this,arguments)}}
function penKoLine(r,mine){const e=PEN_KOEND[r.end]||'KICKOFF',ry=Math.round(+r.retYds||0);return'KICKOFF · '+e+(ry>0&&/^RETURN/.test(r.end||'')&&r.end!=='RETURN_TD'?' '+ry+' YDS':'')}
function penKoEnd(r){G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';engEmit('KICK',{type:'ko'});const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x<=0){const xp=grn()<oppXp(),pts=xp?7:6;addSc('op',pts);engEmit('THEY_SCORE',{pts,how:'kickoff'});if(G.clock>0)gsWrite({k:'me',x:25});
  showBanner('KICKOFF RETURNED FOR A TOUCHDOWN','THEIR RETURNER WENT ALL THE WAY\n'+(xp?'EXTRA POINT IS GOOD':'EXTRA POINT MISSED'),2.4,()=>{if(G.clock<=0){timeUp();return}PEN.od=null;startMyDrive(25)},'#ff6b6b');return}
 const st=clamp(100-x,1,99);gsWrite({k:'opp',x:st});
 PEN.sbo=penKoLine(r,1);PEN.ko0(st)}   /* v5.81 (#504): no banner of its own: the line rides in their OPPONENT DRIVE banner */
function penKoRetEnd(r){G.ka=null;ctrl.kaim=null;PEN.kick=r;G.mode='banner';engEmit('KICK',{type:'koret'});const x=clamp(Math.round(+r.x||0),0,100);
 if(r.td||x>=100){G.los=99;scoreTD();return}
 const n=clamp(x,1,99);gsWrite({k:'me',x:n});
 PEN.sbx={a:penKoLine(r,0),b:myBall(n)};PEN.myDrive(n)}   /* one banner: startMyDrive's own YOUR BALL banner carries the kickoff line */
{const b0=showBanner;showBanner=function(a,b){const x=PEN.sbx;if(x){PEN.sbx=null;if(a==='YOUR BALL'){const r=[].slice.call(arguments);r[0]=x.a;r[1]=x.b;r[2]=Math.max(+r[2]||0,1);return b0.apply(this,r)}}return b0.apply(this,arguments)}}

/* v5.80 (#485) A NEW GAME OR A RESUMED ONE STARTS CLEAN: league games come one after another in one session, so nothing of the last game's last play, kick or drive
   may carry over (PEN.p would still hold the last play's finished state at the first line-up). PEN.film (SEND LAST PLAY) and the counts (fb, why, nd) stay. */
function penFresh(){PEN.p=null;PEN.sig='';PEN.cl=false;PEN.acts=[];PEN.el=0;PEN.h0=false;PEN.od=null;PEN.odS=null;PEN.koDue=0;PEN.sbx=null;PEN.kick=null;PEN.hots=null;PEN.last=null}
onGameStart('fresh',{before(){penFresh()}});
{const r0=gsResume;gsResume=function(){penFresh();return r0.apply(this,arguments)}}

/* v5.81 (#498) COACH TIPS ON STADIUM. PIXEL's pre-snap tell tip (tl.js tlTip, once a phone, CASUAL's firstTips) fires when PIXEL draws a WALK-UP: a linebacker or
   back who creeps up, sometimes as a bluff. STADIUM draws the pack's own line-up, so there is no walk-up and the tip never fired. On STADIUM it now fires at the line-up
   when the call is a REAL extra-rusher read (G.tl.k 'T' and real: the scheme sends 5+, and the pack plays that scheme), at PIXEL's own odds by level (tl.js tlPick);
   never on a bluff, since nothing on the field would show one. Its own once-a-phone key, so a player who learned the walk-up in PIXEL still gets STADIUM's read once.
   Words: TELL_TIP() (the text pack's), as PIXEL ("They're sending extra rushers! A quick throw or a screen works well."). It rides PIXEL's tip line (G.tipTxt + G.hotMsg); where it shows
   on STADIUM (the tips bar) = Build. PIXEL's other one-time tips (HOT, ROBBER, ROTATION) come from PIXEL's own play and defense, which STADIUM doesn't run. */
const PEN_TELLKEY='pixelPigskin.telltipS';
function penTellTip(){try{if(!penOn()||!G||G.poss!=='me'||G.pat)return;const T=G.tl;if(!T||T.k!=='T'||!T.real)return;
 if(!styShows('firstTips')||!tlTipFits()||lsGet(PEN_TELLKEY)==='1')return;lsSet(PEN_TELLKEY,'1');G.tipTxt=typeof TELL_TIP==='function'?TELL_TIP():TELL_TIP;G.hotMsg=performance.now()}catch(e){quiet('penew:penTellTip',e)}}
{const t0=tlTip;tlTip=function(){if(penOn())return;return t0.apply(this,arguments)}}   /* STADIUM: no PIXEL walk-up tip (a bluff's would be untrue) */
{const g0=gameStep;gameStep=function(){const r=g0.apply(this,arguments);try{const m=G&&G.mode;if(m==='presnap'&&PEN.tpm!=='presnap'){penTellTip();if(G.tlD)tlTip()}PEN.tpm=m}catch(e){quiet('penew:gameStep',e)}return r}}   /* when the line-up is ready to snap: the defense on the field is the one read */


/* v5.81 (#504) ONE BANNER FOR EVERY KICKOFF. PC engine timed the opening kick on v5.79 when I receive: COIN TOSS, then the toss's own YOUR BALL (0.9 s), then
   startMyDrive's YOUR BALL with the kickoff line: one banner too many (1.1 s). Now the toss's YOUR BALL banner starts the kickoff instead, so the one YOUR BALL banner
   that follows carries "KICKOFF · RETURNED 30 YDS". My own kickoff (after my score, the opening kick and the 2nd half when they receive) showed a 1 s line of its
   own before their drive; now that line goes at the top of their OPPONENT DRIVE banner, so a kickoff adds no banner anywhere (PIXEL shows none). */
{const b0=showBanner;showBanner=function(a,b,secs,fn){
 if(a==='YOUR BALL'&&fn===setPresnap&&G&&!G.pko&&G.first==='me'&&!G.half&&!G.ot&&G.clock===G.qLen*4&&G.me===0&&G.op===0&&G.ost&&G.ost.dr===0&&G.los===25&&penKoOk()){G.pko=1;PEN.od=null;return startMyDrive(25)}
 const o=PEN.sbo;if(o){PEN.sbo=null;if(a==='OPPONENT DRIVE'){const r=[].slice.call(arguments);r[1]=o+'\n'+(b||'');return b0.apply(this,r)}}
 return b0.apply(this,arguments)}}


/* v5.82 (#476 C 3, Gameplay) TRICK PLAYS IN THE PLAY CALL (STADIUM ARCADE with FUN). The pack lists its trick plays in PPNEW.list().tricks, in the phone's play form
   ({id, name, ds, p}: today the FLEA FLICKER). They are not in the playbook and are never saved in S.plays: a trick is called for ONE snap.
   penTricks() = the tricks that can be called now (STADIUM, my offense, not a 2-point try, not RANKED, ONLINE or DEFENSE ONLY), each {id, name, ds, p, trick}; [] otherwise.
   Whether the TRICK card shows at all is Build's (STYLE ARCADE, FUN on, TRICK PLAYS on: the pack refuses a trick without them).
   penTrickCall(id) calls it for this snap: callPlay() then returns it, so the call card, the routes on the field and the setup all see it (pe.js sends call.name and
   call.trick). Any other pick (cdSet), the next line-up (callInit) or a new game clears it. If the pack still refuses it, the snap falls back to PIXEL like any refused
   play, and PIXEL runs its routes as a plain pass. */
PEN.trk=null;
/* #806, #803 (owner, Dec 30: 'yes, follow your recs') RUNS ONLY GRIDIRON CAN BLOCK: COUNTER, TRAP (PPNEW.gap, pack 74+), SPLIT ZONE (PPNEW.split, pack 75+). They go the same way as a trick: called for ONE snap, not in the playbook,
   never saved in S.plays, so PIXEL, the quiz, the computer and old books never see them. PLAY CALL shows them at the end of RUNS. need = the pack's own flag; run.k = what PIXEL runs if the pack breaks (POWER, DIVE); h = where the pack's hole is. */
const PEN_RUNS=[{id:'counter',need:'gap',name:'COUNTER',ds:'Two linemen lead him: not vs 46 BEAR.',run:{k:'power',c:3,h:[1,-4.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-6.5,y:20,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
 {id:'trap',need:'gap',name:'TRAP',ds:'Let a lineman in, then hit him sideways.',run:{k:'dive',c:3,h:[1,-1.3]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
 {id:'szone',need:'split',name:'SPLIT ZONE',ds:'Tight end kicks out the far end: cut it back.',run:{k:'dive',c:3,h:[1,1.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]}];
function penRuns(){try{if(!penOn()||!G||G.poss!=='me'||G.pat||G.online||G.dfo||(typeof OL!=='undefined'&&OL.on))return[];const P=penPack();return P?PEN_RUNS.filter(t=>P[t.need]):[]}catch(e){return[]}}
function penTricks(){try{if(!penOn()||!G||G.poss!=='me'||G.pat||G.rk||G.online||G.dfo||(typeof OL!=='undefined'&&OL.on))return[];const P=penPack(),L=P&&typeof P.list==='function'?P.list():null;
 return((L&&L.tricks)||[]).filter(t=>t&&t.id&&Array.isArray(t.p)&&t.p.length===5).map(t=>({id:t.id,name:t.name,ds:t.ds||'',p:t.p.map(q=>Object.assign({},q)),trick:t.id}))}catch(e){return[]}}
function penTrickCall(id){const t=penTricks().concat(penRuns()).find(x=>x.id===id||x.name===id);if(!t)return false;PEN.trk=t;try{G.flip=false;if(G.mode==='presnap')formation()}catch(e){quiet('penew:penTrickCall',e)}return true}
{const c0=callPlay;callPlay=function(){if(PEN.trk&&penOn()&&G&&G.poss==='me'&&!G.pat){if(G.rn&&!PEN.trk.run)G.rn=null;return PEN.trk}return c0.apply(this,arguments)}}   /* a trick is a pass: no run hole left from the play before */
{const q0=peSetup;peSetup=function(type){if(PEN.trk&&penOn()&&G&&G.poss==='me'&&!G.pat){if(PEN.trk.run)type='run';else{G.rn=null;type='pass'}}return q0.apply(this,[type].concat([].slice.call(arguments,1)))}}   /* the snap's type comes from the play before it: a trick is always a pass */
{const i0=callInit;callInit=function(){PEN.trk=null;return i0.apply(this,arguments)}}
{const s0=cdSet;cdSet=function(){PEN.trk=null;return s0.apply(this,arguments)}}
{const f0=penFresh;penFresh=function(){PEN.trk=null;return f0.apply(this,arguments)}}

/* v5.82 (#530, #522, Gameplay) COACH ONLY: the computer's QB runs the plays you call (pack 41+). The pack plays it when the setup asks (pk.js sends QUICK PLAY's
   QB: COACH ONLY as setup.opts.coach; the play then has state.coach), but it waits for SNAP like any play. So on such a line-up the hand-off snaps by itself
   PEN_COACH_WAIT (1.25 s) after the men are set: time to read the look and CHECK; a CHECK, a new call or a flip re-sets the men and starts the wait again;
   the call sheet or a pause holds it; SNAP still snaps at once. Kicks, 4th-down choices and the two-point choice stay the player's (they are not coach plays). */
const PEN_COACH_WAIT=1.25;
function penCoachTick(dt){if(!penOn()||!G||G.mode!=='presnap'||G.poss!=='me'){PEN.cT=0;return}
 const st=PEN.p&&PEN.p.state;if(!st||!st.coach){PEN.cT=0;return}
 if((typeof PC!=='undefined'&&PC.on)||G.paused||G.pause)return;
 if(PEN.cSig!==PEN.sig){PEN.cSig=PEN.sig;PEN.cT=0}
 PEN.cT=(PEN.cT||0)+(+dt||0);if(PEN.cT>=PEN_COACH_WAIT){PEN.cT=0;PEN.cN=(PEN.cN|0)+1;snap(G.rn?'run':'pass')}}
{const g0=gameStep;gameStep=function(dt){const r=g0.apply(this,arguments);try{penCoachTick(dt)}catch(e){quiet('penew:gameStep',e)}return r}}

/* v5.84 (#542 item 3, Gameplay) THE HALFBACK PASS'S STATS (pack 42+, ARCADE with FUN and TRICK PLAYS): on that play the result says passer 'RB'. The team's passing (G.st: att, comp,
   pyd, ptd, ints) counts it as before, so team totals, drives and leagues don't change; what the back threw is ALSO kept in G.st.hb {key, att, comp, yd, td, ints}, the back's
   key as in G.pl (plKey). The QB's own line is G.st minus G.st.hb (penQbLine()); the back's is G.st.hb. A sack of the back counts as the team's sack, not an attempt. */
function penQbLine(){const s=G&&G.st;if(!s)return null;const h=s.hb||{att:0,comp:0,yd:0,td:0,ints:0};return{att:s.att-h.att,comp:s.comp-h.comp,yd:s.pyd-h.yd,td:s.ptd-h.td,ints:s.ints-h.ints}}
{const a0=applyPlay;applyPlay=function(r){
 if(!(r&&r.passer==='RB'&&r.type==='pass'&&G&&!G.pat&&penOn()))return a0.apply(this,arguments);
 const s=G.st,b={comp:s.comp,yd:s.pyd,td:s.ptd,ints:s.ints};
 const res=a0.apply(this,arguments);
 try{const n=S.names||{},h=s.hb||(s.hb={key:plKey({nm:n.rb,k:'RB'}),att:0,comp:0,yd:0,td:0,ints:0});
  if(r.kind!=='sack')h.att++;h.comp+=s.comp-b.comp;h.yd+=s.pyd-b.yd;h.td+=s.ptd-b.td;h.ints+=s.ints-b.ints;PEN.hbN=(PEN.hbN|0)+1}catch(e){quiet('penew:applyPlay',e)}
 return res}}

/* #850 (owner, Dec 30: 'have an actual distinct option. eg better against man. could have 4 to cycle through'; plan: claude/pixel-pigskin-motion-buttons-plan.md) GRIDIRON'S BUTTONS BEFORE THE SNAP, the rules only; the screen, the words' look and the buttons are Build's (#851).
     GPB.round()      -> [{ name, w, on }]: X's round, 4 plays at most, fixed on this down. w = 'Your call', 'Beats man', 'Beats zone', 'Run inside', 'Run outside'. [] = no round now
     GPB.next()       -> the next one is called (true = done)          GPB.canNext()
     GPB.lineup()     -> the same idea from its next formation (Y)      GPB.canLineup()   false: only one, the button is faint
     GPB.flip()       -> the play mirrored, at once (Y held)            GPB.flipped()
     GPB.motion()     -> motion on / off (LB)                           GPB.canMotion()   false: a run, nobody to send, or a pack without it     GPB.on()  it is on
   A pass called: his call, beats man, beats zone, a run. A run called: his run, the other kind of run, beats man, beats zone. Only plays that can be called now; an empty place is left out.
   MOTION: on by itself for GO_PLAYS; LB turns it off, or on for another play. Nothing here waits: the ball can be snapped while he runs. His bluff is as frequent as before (motBluffP). No game number (G.rs) is drawn.
   PIXEL, RANKED, DEFENSE ONLY and online never get here (penOn). The two lists, a LIST: plays whose own card says the same (vs man / vs zone, Cover 2 or 3) AND that gain more than the average pass there.
   Measured on Dec 31 on TEST 50 (pack 95's engine), level 5, all 71 passes, 9 defenses, a pick = -20, TWO WAYS, and a play must hold up in both: to the one man who is best on the play (1.6 and 2.1 s, 50 line-ups a pair),
   and to whoever has the most room (1.3, 1.8 and 2.1 s, 60 a pair). One way alone is wrong: WING FLAT and TIGHT L OVER were good the first way only. Measure again after a pack that changes coverage; MAN2, ZONE2: the spare ones. */
const GPB=(()=>{
 const MAN=['WING CROSS','TIGHT CROSSERS','STACK SWITCH','STACKS MESH','SWITCH'],ZONE=['Y-OVER','BUNCH L HILO','TWINS MILLS','HEAVY SHOT','CORNER POST'],MAN2=['2TE MESH','TWINS SWITCH'],ZONE2=['FOUR VERTS','DBL WING DEEP'],
  IN=['DIVE','INSIDE ZONE','TRAP','POWER'],OUT=['STRETCH','TOSS','COUNTER','JET SWEEP'];
 const GO_PLAYS=new Set();   /* v6.67 (#896, owner, Dec 30: 'forget about the ten. Take that out. It\'s not right.'): nobody goes in motion by himself; LB sends a man */
 let step=false;   /* our own call, not the player's */
 const pre=()=>penOn()&&G.mode==='presnap'&&G.poss==='me'&&!G.pat&&!G.fake;
 const now=()=>PE_CALL||callPlay()||G.cpt||null,cur=()=>{const p=now();return p?p.name:''};   /* PE_CALL: the next down's line-up, made while the banner still shows (penNextSetup) */
 const rnd=k=>dsHash(gameSeed()+':'+(G.goF|0)+':'+G.los+':'+G.down+':'+k);
 /* what can be called now: a play of his book, or a run only GRIDIRON has */
 const can=n=>{const i=S.plays.findIndex(p=>p&&p.name===n);if(i>=0)return sitOk(S.plays[i])&&penCallOk(S.plays[i])?{name:n,i}:null;const t=penRuns().find(t=>t.name===n);return t?{name:n,trk:t.id}:null};
 const draw=(L,L2,k,not)=>{for(const A of[L,L2||[]]){const o=A.filter(n=>!not.includes(n)).map(can).filter(Boolean);if(o.length)return o[rnd(k)%o.length]}return null};
 const kind=n=>IN.includes(n)?'in':OUT.includes(n)?'out':'';
 const make=()=>{const p=now(),n=cur(),not=[n];if(!p)return null;
  const you={name:n,w:'Your call',you:1,s:{cs:G.cs,ci:G.ci,s0:G.s0,call:S.call,callN:S.callN,trk:PEN.trk&&PEN.trk.id,flip:!!G.flip,cpt:G.cpt||null}},add=(x,w)=>{if(x){not.push(x.name);L.push(Object.assign(x,{w}))}},L=[you];
  const man=()=>add(draw(MAN,MAN2,'m',not),'Beats man'),zone=()=>add(draw(ZONE,ZONE2,'z',not),'Beats zone'),run=q=>{const x=draw(q==='in'?IN:OUT,null,'r',not)||draw(q==='in'?OUT:IN,null,'r',not);add(x,x&&kind(x.name)==='in'?'Run inside':'Run outside')};
  if(p.run){run(kind(n)==='out'||p.run.k==='draw'?'in':'out');man();zone()}
  else{man();zone();const tg=Math.min(G.fd,100)-G.los;run(tg<=2?'in':rnd('k')%2?'in':'out')}
  return{L,k:0}};
 const get=()=>{if(!pre())return null;if(!G.gpr)G.gpr=make();return G.gpr};
 const back=s=>{S.call=s.call;if(s.callN)S.callN=s.callN;else delete S.callN;G.cs=s.cs;G.ci=s.ci;G.s0=s.s0};   /* his own call as it was, a suggestion too */
 const call=x=>{const R=G.gpr;step=true;try{G.goOff=null;G.ckFlip=G.ckRun=G.ckHot=false;const tk=x.trk||x.you&&!x.moved&&x.s.trk;if(tk){PEN.trk=penRuns().concat(penTricks()).find(t=>t.id===tk)||null;G.flip=false;applyCall()}   /* not penTrickCall: that lines everybody up anew and the defense would pick again */
  else if(x.you&&!x.moved){PEN.trk=null;back(x.s);G.flip=x.s.flip;G.cpt=x.s.cpt;applyCall(1)}else{G.flip=false;cdSet(x.i);applyCall()}}finally{step=false;G.gpr=R}return true};
 const vers=()=>{if(!pre()||typeof trnVers!=='function')return[];try{return trnVers(cur()).filter(n=>n===cur()||can(n))}catch(e){quiet('penew:vers',e);return[]}};
 /* who runs: motWho's rule on the play itself (WR3 if somebody on his side is wider, else the tight end) */
 const who=()=>{if(G.mode==='live'&&G.goS)return G.goS.w;const p=now(),R=p&&p.p;if(!R)return-1;for(const i of[2,4]){const r=R[i];if(!r||r.t==='block'||r.t==='run')continue;const s=Math.sign(r.y-20)||1;if(R.some((o,j)=>j!==i&&j!==3&&Math.sign(o.y-20)===s&&Math.abs(o.y-20)>Math.abs(r.y-20)+.5))return i}return-1};
 const room=()=>{const P=penPack(),p=now();return(pre()||!!PE_CALL&&penOn()&&G.poss==='me'&&!G.pat&&!G.fake)&&!!P&&P.motion>=3&&!!p&&!p.run&&!PEN.trk&&!G.ckRun&&!G.mot&&who()>=0};
 const o={
  round(){const R=get();return R&&R.L.length>1?R.L.map((x,i)=>({name:x.name,w:x.w,on:i===R.k})):[]},
  canNext(){const R=get();return!!R&&R.L.length>1},
  next(){const R=get();if(!R||R.L.length<2)return false;penActed();R.k=(R.k+1)%R.L.length;return call(R.L[R.k])},
  canLineup:()=>vers().length>1,
  lineup(){const L=vers();if(L.length<2)return false;const n=L[(L.indexOf(cur())+1)%L.length],x=can(n),R=get();if(!x)return false;penActed();if(R){const y=R.L[R.k],own=y.you&&n===(y.own||(y.own=y.name));R.L[R.k]=Object.assign({},y,own?{name:n,moved:0}:{name:n,i:x.i,trk:x.trk,moved:1});return call(R.L[R.k])}return call(x)},
  flip(){if(!pre()||!ckCan())return false;ckDo('flip');return true},flipped:()=>!!(G&&G.flip),
  canMotion:()=>{try{return room()}catch(e){return false}},
  on(){try{if(G.mode==='live')return!!G.goS;return room()&&(G.goOff==null?GO_PLAYS.has(cur()):!G.goOff)}catch(e){return false}},
  motion(){if(!room())return false;penActed();G.goOff=o.on();G.goN=(G.goN|0)+1;return true},
  who,mo:()=>G.mode==='live'&&G.goS?G.goS.mo:({who:who()===4?'TE':'WR3',go:1,bluff:rnd('b'+(G.goN|0))%1000<motBluffP()*1000?1:0,key:(G.goN|0)*1000+[...cur()].reduce((h,c)=>(h*31+c.charCodeAt(0))%1000,7)}),   /* #850: the play is in the key: another motion play called on the same down sends its man too */
  /* KEEP (THE NEXT PLAY = the last call): what X or Y called was for this snap only */
  over(){const R=G&&G.gpr;if(R&&(R.k||R.L[0].moved)&&R.L[0].s&&!R.L[0].s.trk)back(R.L[0].s)},clear(){if(!step&&G){G.gpr=null;G.goOff=null}},plays:GO_PLAYS};
 return o})();
/* #853 (the owner, Dec 30) THE DEFENSE SHIFTS, sometimes, and only after HE did something on this down: a motion (also the play's own), X, Y, FLIP, CHECK's RUN and SWAP. The page only says so, setup.def.shift = {key}, one key per down, and goes on saying
   it on that down; the pack (PPNEW.shift 2; 1 = TEST 22, which can crash at the snap, #867: it gets nothing) decides if, when and whether it is real. Not in the quiz, not while PRACTICE's VARY is off, not on a try, a kick or a fake. */
function penActed(){if(G&&G.mode==='presnap'&&penOn())G.sft=G.goF|0}
function penShift(type){try{const P=penOn()&&penPack();if(!P||!(P.shift>=2)||!(G.goF>0)||G.poss!=='me'||G.pat||G.fake||G.mode==='kickaim'||dfQuiz()||!DEF_VAR.c2)return{};
 if(type!=='run'&&GPB.on())G.sft=G.goF|0;return G.sft===(G.goF|0)?{shift:{key:gameSeed()+':'+G.goF+':'+G.los+':'+G.down}}:{}}catch(e){quiet('penew:penShift',e);return{}}}
{const c0=ckDo;ckDo=function(k){if(ckCan()&&/^(flip|run|swap)$/.test(k))penActed();return c0.apply(this,arguments)}}
{const f0=formation;formation=function(){GPB.clear();if(G){G.goS=null;G.goF=(G.goF|0)+1;G.goN=(G.goN|0)+1}return f0.apply(this,arguments)}}
{const s0=snap;snap=function(){if(G&&G.mode==='presnap')G.goS=GPB.on()?{w:GPB.who(),mo:GPB.mo()}:null;return s0.apply(this,arguments)}}   /* the play the pack has lined up is the one that is snapped: the same setup */
{const c0=cdSet;cdSet=function(){GPB.clear();return c0.apply(this,arguments)}}
{const i0=callInit;callInit=function(){try{if(penOn()&&cdMode()==='KEEP')GPB.over()}catch(e){quiet('penew:callInit',e)}return i0.apply(this,arguments)}}
{const m0=motTap;motTap=function(o){if(!o&&GPB.canMotion())return GPB.motion();return m0.apply(this,arguments)}}   /* CHECK's MOTION, key M and PRACTICE: the same switch. The old jog, which holds the snap, stays for PIXEL, an older pack and the quiz */

/* ===== rpf.js ===== */
/* rpf.js v5.18 (#257, owner: 'would it be helpful to create something that would make replays so you could analyse them. like the 3d work and simulation engine work are doing'):
   ONE REPLAY FORMAT. Engine only: no drawing, no storage, no upload (the page decides when to record and where it goes). Off unless rpfStart() is called; nothing changes in a game while off.
   It reads the game, it never changes it: no random draws, no writes to G, S or ctrl.
   A REPLAY (rpfStart ... rpfStop returns it, plain JSON):
     {fmt:'pp-replay', v:1, app, id, src, t0 (ms), level, style, flip, plays:[PLAY...], ev:[game events between plays], end:{me, op, clock, over}}
   A PLAY:
     h: the header at the snap: n, down, togo, los, fd, clock, qLen, me, op, poss, play (the called play's name), run, pa, def {id, name, fam}, level, bq (BEHIND QB on), kneel,
        in0: the steering at the snap {dir, ptr, sv, aim, down} (an input left over from the last play shows here),
     who: the players in frame order [{id, side 'O'|'D', pos, route}], the same names the PC 3D page uses (id, side, pos);
     routes: {receiver id: [[x,y]...]} as drawn at the snap; a later route change is an event ROUTE {id, path};
     f: frames every RPF.dt (0.1 s of play time): [t, [x,y]*players (in tenths of a yard, ints), ball [x,y,z (tenths), holder index or -1, state 0 held / 1 air / 2 carried / 3 loose],
        steer [dir, ptr?sv*10:null, aim 0/1, down 0/1], cam (BEHIND QB only: 1 = the QB is on the screen, 0 = off, null = not known)];
     ev: the engine's events with their play time [t, NAME, data] (SNAP, THROW with aim / ring / land / scatter, CATCH, INCOMPLETE, TACKLE, SACK, INT, TOUCHDOWN, PLAY_END, ...),
        n3 = the PC 3D page's name where it has one (INT -> INTERCEPTION, an out-of-bounds incomplete -> OUT_OF_BOUNDS, TACKLE / SACK -> WHISTLE);
     inp: the player's inputs as they reach the engine (INP): [t, kind, args] (snap, throw (a spot, or a receiver's index), juke, bullet, keep, fake, gap, call, kick, timeout, motion, qbMove (when it changes), qbJuke);
     end: {kind, gain, x, why, clock, me, op, t} when the play is over.
   About 10-30 KB a play as JSON, and it gzips well. D:\PigskinBots\replay\analyze.js reads it. */
const RPF_V=1,RPF={on:false,g:null,p:null,nt:0,dt:.1,max:400,last:null,mv:null,pin:null};
const rpq=v=>Math.round((+v||0)*10);   /* tenths of a yard */
const rpr=v=>Math.round((+v||0)*100)/100;
function rpfStyle(){try{return localStorage.getItem('pixelPigskin.style')||null}catch(e){return null}}
function rpfStart(o){o=o||{};RPF.on=true;RPF.p=null;RPF.last=null;RPF.mv=null;
 RPF.g={fmt:'pp-replay',v:RPF_V,app:typeof APP_VERSION!=='undefined'?APP_VERSION:'?',id:(S&&S.id?S.id:'x')+'-'+Date.now().toString(36),src:o.src||'phone',t0:Date.now(),
  level:typeof DIFF==='function'&&S?DIFF():null,style:rpfStyle(),flip:typeof FLIP!=='undefined'?!!FLIP:null,plays:[],ev:[],end:null};return RPF.g}
function rpfStop(){if(!RPF.g)return null;rpfClose();const g=RPF.g;try{g.end={me:G?G.me:null,op:G?G.op:null,clock:G?rpr(G.clock):null,over:!!(G&&G.mode==='over')}}catch(e){quiet('rpf:rpfStop',e)}RPF.on=false;RPF.g=null;RPF.p=null;return g}
function rpfNow(){return RPF.g}
/* v5.25 (Build, #289 4): h.play names what ran: a RUN tap on a called pass reads 'RUN (from TE SEAM)'; h.called keeps the called play */
/* the players in a fixed order: QB, the five receivers, the line, the eleven defenders */
function rpfWho(){const L=[];if(!G)return L;if(G.qb)L.push([G.qb,'QB','O','QB']);
 (G.recs||[]).forEach((r,i)=>L.push([r,(r.k||'R')+(r.n||i+1),'O',r.k||'R']));(G.ol||[]).forEach((o,i)=>L.push([o,'OL'+(i+1),'O','OL']));(G.defs||[]).forEach((d,i)=>L.push([d,'D'+(i+1)+(d.k?'-'+d.k:''),'D',d.k||'D']));return L}
function rpfSteer(){const c=typeof ctrl!=='undefined'?ctrl:{};return{dir:c.dir||0,ptr:c.ptr?1:0,sv:c.ptr?rpr(c.sv||0):0,aim:c.aim?1:0,down:c.down?1:0}}
function rpfOpen(){const p=G.play;rpfClose();if(!RPF.g)return;if(RPF.g.plays.length>=RPF.max)return;
 const L=rpfWho(),cp=typeof REC_CP!=='undefined'&&REC_CP?REC_CP:null,routes={};
 L.forEach(([o,id,side])=>{if(side==='O'&&o.path&&o.route&&o.route!=='block')routes[id]=o.path.map(a=>[rpr(a.x),rpr(a.y)])});
 RPF.p={ref:p,who:L,paths:L.map(([o])=>o.path),play:{h:{n:RPF.g.plays.length+1,down:G.down,togo:rpr(Math.min(G.fd,100)-G.los),los:rpr(G.los),fd:rpr(G.fd),clock:rpr(G.clock),qLen:G.qLen,me:G.me,op:G.op,poss:G.poss||'me',
   play:cp&&(p.type==='run')===!!cp.run?cp.name:(p.type==='run'?'RUN':'PASS')+(cp?' (from '+cp.name+')':''),called:cp?cp.name:null,run:p.type==='run'?1:0,pa:p.pa?1:0,def:G.def?{id:G.def.id,name:G.def.name||null,fam:G.def.fam||null}:null,level:typeof DIFF==='function'?DIFF():null,
   bq:typeof bqOn==='function'&&bqOn()?1:0,kneel:p.kneel?1:0,pat:G.pat?1:0,ot:G.ot?1:0,in0:rpfSteer()},
  who:L.map(([o,id,side,pos])=>({id,side,pos,route:o.route||null})),routes,f:[],ev:[],inp:[],end:null}};
 if(RPF.pin){RPF.p.play.inp.push(RPF.pin);RPF.pin=null}RPF.nt=0;RPF.g.plays.push(RPF.p.play)}
function rpfClose(){const P=RPF.p;if(!P)return;if(!P.play.end)P.play.end={t:rpr(P.ref.t),kind:P.ref.endKind||null,why:P.ref.why||null,clock:G?rpr(G.clock):null,me:G?G.me:null,op:G?G.op:null};RPF.p=null}
/* is the QB on the screen in BEHIND QB? (page only: bq.js's projection; the engine has none) */
function rpfCam(){try{if(typeof bqOn!=='function'||!bqOn()||typeof bqP!=='function'||typeof bqLat!=='function'||!G.qb)return null;const s=bqP(G.qb.x,bqLat(G.qb.y),.5);if(!s)return 0;
 const w=typeof W!=='undefined'?W:640,h=typeof H!=='undefined'?H:360;return s.x>=0&&s.x<=w&&s.y>=0&&s.y<=h?1:0}catch(e){return null}}
function rpfFrame(){const P=RPF.p,p=P.ref,pos=[];P.who.forEach(([o])=>{pos.push(rpq(o.x),rpq(o.y))});
 let b;if(p.ball)b=[rpq(p.ball.x),rpq(p.ball.y),rpq(p.ball.z),-1,1];
 else{const c=p.runner||(p.phase==='back'||p.phase==='pre'?G.qb:null),i=c?P.who.findIndex(w=>w[0]===c):-1;b=c?[rpq(c.x),rpq(c.y),0,i,p.runner?2:0]:[0,0,0,-1,3]}
 const s=rpfSteer();P.play.f.push([rpr(p.t),pos,b,[s.dir,s.ptr?Math.round(s.sv*10):null,s.aim,s.down],P.play.h.bq?rpfCam():null]);
 /* a route changed after the snap (hot route, sight adjust, the scramble drill): note the new path once */
 P.who.forEach(([o,id,side],i)=>{if(side==='O'&&o.path&&o.path!==P.paths[i]){P.paths[i]=o.path;P.play.ev.push([rpr(p.t),'ROUTE',{id,drill:o.drill?1:0,path:o.path.map(a=>[rpr(a.x),rpr(a.y)])}])}})}
/* after every gameStep: frames for the live play, and the play's end */
function rpfTick(){if(!RPF.on||!RPF.g||!G)return;const p=G.play;
 if(G.mode==='live'&&p){if(!RPF.p||RPF.p.ref!==p)rpfOpen();if(RPF.p&&p.t>=RPF.nt-1e-6){rpfFrame();RPF.nt=Math.max(RPF.nt+RPF.dt,p.t)}}
 else if(RPF.p){rpfFrame();rpfClose()}}
const RPF_N3={INT:'INTERCEPTION',TACKLE:'WHISTLE',SACK:'WHISTLE',THROW:'THROW',CATCH:'CATCH'};
function rpfData(d){if(!d||typeof d!=='object')return d==null?null:d;const o={};for(const k in d){const v=d[k];if(typeof v==='number')o[k]=rpr(v);else if(typeof v==='string'||typeof v==='boolean')o[k]=v}return o}
function rpfEv(ev,d){if(!RPF.on||!RPF.g)return;
 if(ev==='SNAP'&&G&&G.play&&(!RPF.p||RPF.p.ref!==G.play))rpfOpen();
 const P=RPF.p&&G&&G.play===RPF.p.ref?RPF.p:null,t=P?rpr(P.ref.t):null,o=rpfData(d);
 if(ev==='THROW'&&P){const p=P.ref,a=RPF.last;o.land={x:rpr(p.land.x),y:rpr(p.land.y)};o.sg=rpr(p.sg||0);o.away=p.away?1:0;o.qb={x:rpr(G.qb.x),y:rpr(G.qb.y)};
  if(a&&a.p===p&&a.spot){o.aim={x:rpr(a.x),y:rpr(a.y)};o.ring=a.ring}else if(a&&a.p===p&&a.r!=null)o.to=a.r;if(!o.ring&&p.aw)o.ring={x:rpr(p.aw.x),y:rpr(p.aw.y),away:p.aw.away?1:0};   /* a bot's or a receiver tap's throw: the spot the one aim rule chose */o.it=p.it?(P.who.find(w=>w[0]===p.it)||[])[1]||null:null}
 if(ev==='CATCH'&&P&&d){let bw=null,bd=1e9;for(const w of P.who){if(w[2]!=='O')continue;const dd=Math.hypot(w[0].x-d.x,w[0].y-d.y);if(dd<bd){bd=dd;bw=w}}o.who=bw?bw[1]:null}   /* the catcher (CATCH comes before p.runner is set) */
 if(ev==='PLAY_END'&&P){P.ref.endKind=d&&d.kind||null;P.play.end={t,kind:o.kind||null,gain:o.gain,x:o.x,why:P.ref.why||null,clock:rpr(G.clock),me:G.me,op:G.op}}
 let n3=RPF_N3[ev]||null;if(ev==='INCOMPLETE'&&P&&(P.ref.why==='OUT OF BOUNDS'||P.ref.why==='THROWN AWAY'))n3='OUT_OF_BOUNDS';
 const row=[t,ev,o];if(n3&&n3!==ev)row.push(n3);(P?P.play.ev:RPF.g.ev).push(P?row:[rpr(G?G.clock:0),ev,o])}
function rpfInp(k,args){if(!RPF.on||!RPF.g||!G)return;const p=G.play,P=RPF.p&&p===RPF.p.ref?RPF.p:null;
 if(k==='throw'&&p){const a0=args[0];if(typeof a0==='number'){let ring=null;try{const t=aimPoint(a0,args[1]);ring={x:rpr(t.x),y:rpr(t.y),away:t.away?1:0}}catch(e){quiet('rpf:rpfInp',e)}RPF.last={p,spot:1,x:a0,y:args[1],ring}}
  else RPF.last={p,r:G.recs?G.recs.indexOf(a0):-1}}
 if(k==='qbMove'){const key=args.map(rpr).join(',');if(key===RPF.mv)return;RPF.mv=key}
 const a=args.map(v=>typeof v==='number'?rpr(v):typeof v==='string'||typeof v==='boolean'?v:v&&G.recs&&G.recs.indexOf(v)>=0?'R'+G.recs.indexOf(v):null);
 const row=[P?rpr(p.t):null,k,a];if(P)P.play.inp.push(row);else if((k==='snap'||k==='snapTo')&&G.mode==='presnap')RPF.pin=[0,k,a];   /* the snap input: it belongs to the play it starts */
 else RPF.g.ev.push([rpr(G.clock),'INPUT',{k,a,mode:G.mode}])}
/* the hooks: every engine event, every input and every step pass through here first (off: one flag test each) */
{const e0=engEmit;engEmit=function(ev,d){if(RPF.on){try{rpfEv(ev,d)}catch(e){quiet('rpf:engEmit',e)}}return e0(ev,d)}}
{const g0=gameStep;gameStep=function(dt){g0(dt);if(RPF.on){try{rpfTick()}catch(e){quiet('rpf:gameStep',e)}}}}
for(const k of ['snap','snapTo','throw','juke','bullet','keep','fake','gap','gapStep','call','kick','timeout','motion','qbMove','qbJuke']){const f=INP[k];if(typeof f!=='function')continue;
 INP[k]=function(...a){if(RPF.on){try{rpfInp(k,a)}catch(e){quiet('rpf:k',e)}}return f.apply(this,a)}}
try{if(typeof window!=='undefined'&&typeof queueMicrotask==='function')queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RPF,rpfStart,rpfStop,rpfNow})}catch(e){quiet('rpf:start',e)}})}catch(e){quiet('rpf:start',e)}   /* the page (Build: RECORD NEXT GAME) and the tests */

/* ----- the engine's API (headless). The screen events go to the caller: HALF gives a cont() to go on, FINAL ends the game, ASK_DEFENSE is answered NO.
   PPENGINE.newGame(opts) makes a franchise and an exhibition game; PPENGINE.step(dt) moves it on; PPENGINE.INP is the input object; PPENGINE.G() / S() read the state.
   selfTest(seed) plays a whole game with a simple bot (the tests' bot: 40% runs, the most open receiver after 1.2 s) and returns the final score. ----- */
const HL0={half:null,over:false};
engOn('HALF',d=>{HL0.half=d.cont});engOn('FINAL',()=>{HL0.over=true});engOn('ASK_DEFENSE',d=>{toAnswer(false,d.start)});engOn('PLAY_RESULT',()=>false);
function engNew(o){o=o||{};HL0.half=null;HL0.over=false;newFranchise(o.name||'ENGINE',o.ci|0);S.dcall='KEEP';
 EXH={o:o.opp||{name:'OPPONENT',id:9,off:5,def:5,ci:1,col:null},home:true,psty:null,eng:o.eng||null};if(o.dfo){dfoStart(true);return G}startGame();return G}
function engBot(rn){const g=G;if(!g)return;
 if(g.mode==='half'&&HL0.half){const c=HL0.half;HL0.half=null;c();return}
 if(g.mode==='dcall'){dcSelect('auto');dcGo();return}
 if(g.dfo)return;
 if(g.mode==='kickoff')INP.call('deep');else if(g.mode==='patchoice')INP.call(rn()<.5?'two':'xp');
 else if(g.mode==='kickaim'){const a=g.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;INP.kick(-ao*10,140*pw)}
 else if(g.mode==='presnap'){if(g.down===4){INP.call(g.los>=55?'fg':'punt')}else INP.snap(rn()<.4?'run':'pass')}
 else if(g.mode==='live'&&g.play&&g.play.phase==='back'&&g.play.type==='pass'&&g.play.t>1.2){let best=null,bd=-1;for(const r of g.recs){let dd=99;for(const d of g.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-g.los)*.08;if(sc>bd){bd=sc;best=r}}INP.throw(best)}}
/* Dec 12 (bulletin #27): the bots' hooks, exported officially (the same list the Bots' engload.js patched in), so a rename in the game shows up here, in one place.
   setDef / setLook force the computer's next defense call and its look (an id, or null for its own pick); setHash: hash starts on/off; setEXH: the next exhibition's opponent;
   toAnswer(yes, start): the answer to THEIR BALL (late-game timeouts on their drive); the API answers NO by itself unless you replace on('ASK_DEFENSE'). */
const ENG_HOOKS={pbList,applyCall,closeCalls,throwAt,predictRec,airSpd,juke,NFLC,routePath,DEFD,kickDeep,doKick,startKickAim,goForTwo,kickFire,snap,formation,defCtx,alignDef,assignDef,
 engOn,newFranchise,gameStep,startGame,toAnswer,ctrl,window,
 setCtrl:c=>Object.assign(ctrl,c),setDef:id=>{DEFFORCE=id||null},setLook:id=>{LOOKFORCE=id||null},setHash:v=>{HASHSTART=!!v},setEXH:v=>{EXH=v}};
root.PPENGINE={version:APP_VERSION,newGame:engNew,step:gameStep,INP,G:()=>G,S:()=>S,on:engOn,bot:engBot,hooks:ENG_HOOKS,state:engState,load:engLoad,   /* v5.36: the between-plays state export / import (eng.js) */

 selfTest(seed,dfo){if(seed!=null){let s=(seed>>>0)%2147483647||1;Math.random=()=>(s=(s*48271)%2147483647)/2147483647}
  engNew({dfo:!!dfo});let n=0;while(G&&G.mode!=='over'&&n++<300000){engBot(Math.random);gameStep(.033)}
  return{over:!!G&&G.mode==='over',me:G&&G.me,op:G&&G.op,steps:n}}};
})(typeof globalThis!=='undefined'?globalThis:this);
