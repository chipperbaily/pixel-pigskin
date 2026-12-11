'use strict';
/* def-brain.js  (BOTS chat B, Nov 23 2026)  TEST TOOLING ONLY: never touches the game.
   A defensive bot for CALL YOUR DEFENSE (stage 1). Before each OPPONENT drive the game asks for one of 14 schemes (or AUTO);
   nothing is played live. So the whole bot is:   defense(obs) -> {scheme}
   scheme is one of SCHEMES ('c3' ... 'pv') or 'auto' (no call: the drive is rolled with no tilt, like CALL YOUR DEFENSE OFF).

   OBSERVATION-ONLY. obs holds what a person can see on the pick screen and on the earlier drive banners / play-by-play:
     ball        'opp' always in this stage (the human defends only the opponent's drives)
     down, toGo  1 and 10 at the start of a drive (the screen shows no other situation, so this is a constant today)
     los         where the opponent starts, yards from ITS OWN goal line (25 = its 25); yardsToGoal = 100 - los
     quarter     1 to 4 (5 = overtime);  clock = seconds left in the game;  halfClock = seconds left in this half;  qLen = seconds in a quarter
     scoreMe, scoreOpp, diff (= scoreOpp - scoreMe);  late = clock <= 1.2 quarters (the game's own "late" line, shown by the clock)
     hist        what has happened in THIS game: {n, styles:{PASS,RUN}, plays:{run:{n,yds},pass:{n,yds,inc,sack,int}}, drives:[...]}
                 per drive: start, call (what I called), style (PASS or RUN: the banner says "THEY PASSED/RAN IT"; null after an AUTO call),
                 kind (td|fg|pt|to|cut), sub, plays, yds, pts, late, diff, desc[] (the play lines of the play-by-play, if shown)
   NEVER in obs: the opponent's hidden tendency (dcTend), the style of the coming drive, the rolled probabilities, the difficulty level.

   POLICIES (makeDefense({policy, seed})):
     'random'         uniform over the 14 schemes (today's CYD bot in bot8.js). Uses its own seeded stream.
     'auto'           always AUTO: no call (the neutral drive). A reference, not a bot.
     'fixed:<id>'     the same scheme every drive (also {policy:'fixed', scheme:'c3'}); 14 ids.
     'rules'          a textbook situation table (see RULES below): late lead -> prevent, two-minute -> cover 4, red zone -> 6-man pressure,
                      short field -> bear, long field -> cover 3, trailing-late opponent leading -> bear, else cover 2. No learning.
     'adaptive'       learns the opponent's pass share from the drives of THIS game (Beta(3,3) prior, drives played in the late-game window
                      do not count: the game itself swings the style there), then picks the scheme with the best expected value
                      over PASS and RUN, using a value table of the game's published call factors (the design doc, not a rolled number).
                      A late game with the opponent behind -> likely PASS (.85), opponent ahead -> likely RUN (.25).
     'adaptive2' / 'adaptive2-tags'  (round 2) the same two learners with the value table of the NEW per-scheme tilt table (DC_F2); the old names keep the old (family) table.
     'adaptive-tags'  the same learner, but the value table comes only from the BEST VS / WEAK VS lines printed on every card
                      (what a player sees): a pass-stopper or a run-stopper; ties go to the card order of the menu.
     'pvlate:<base>'  a decomposition policy for the report: PREVENT when the opponent is behind in the late window (the one rule every other good policy contains), else <base>
                      ('random' or one scheme id, e.g. 'pvlate:bear'). Measures how much of a good policy is that single rule.
   Not a policy: the ORACLE in def-bot.js (it reads the hidden style; a ceiling for the report, not a bot).
   Randomness: only 'random' draws, from mulberry32(seed). The others are deterministic functions of obs. */

const SCHEMES=['c3','c2','t2','c4','c6','c1','c2m','c0','b1','fz','six','sb','bear','pv']; /* the menu order of the game: ZONE, MAN, PRESSURE, SPECIAL */
const NAMES={c3:'COVER 3',c2:'COVER 2',t2:'TAMPA 2',c4:'COVER 4',c6:'COVER 6',c1:'COVER 1 MAN',c2m:'COVER 2 MAN',c0:'0 BLITZ',b1:'COVER 1 BLITZ',fz:'FIRE ZONE',six:'6-MAN PRESSURE',sb:'SAFETY BLITZ',bear:'46 BEAR',pv:'PREVENT'};
const FAMILY={c3:'Z',c2:'Z',t2:'Z',c4:'Z',c6:'Z',c1:'M',c2m:'M',c0:'P',b1:'P',fz:'P',six:'P',sb:'P',bear:'B',pv:'V'}; /* Z zone, M man, P pressure, B bear, V prevent: the game's DC_FAM */

/* the game's published factors on [pTD, pFG, pTO] by family and drive style (design doc, v1.83; DC_F in the game). Used only as a value table. */
const DC_F={Z:{PASS:[.95,1,1],RUN:[1.12,1,1]},M:{PASS:[.90,1,1.15],RUN:[1.10,1,.95]},P:{PASS:[1.10,.90,1.45],RUN:[.88,1,1.15]},B:{PASS:[1.07,1,1],RUN:[.85,1,1.20]}};
const DC_C4RUN=[1.18,1,1],DC_PV_LATE=[.60,1.40,.90],DC_PV_EARLY=[1.30,1.10,.80];
function factors(id,style,lateLead){const f=FAMILY[id];if(f==='V')return lateLead?DC_PV_LATE:DC_PV_EARLY;if(id==='c4'&&style==='RUN')return DC_C4RUN;return DC_F[f][style]||DC_F[f].PASS}
const DC_F2={c3:{PASS:[0.95,1,1],RUN:[1.158,1,1.01]},c2:{PASS:[0.968,1.015,1.02],RUN:[1.09,1.01,1]},t2:{PASS:[0.952,1.015,1.01],RUN:[1.1,1.01,1]},c4:{PASS:[0.932,0.985,0.985],RUN:[1.168,0.99,0.99]},c6:{PASS:[0.948,0.985,0.985],RUN:[1.144,0.99,1]},c1:{PASS:[0.94,0.97,1.19],RUN:[1.07,1,0.97]},c2m:{PASS:[0.86,1.03,1.11],RUN:[1.13,1,0.93]},c0:{PASS:[1.17,0.84,1.62],RUN:[0.83,0.97,1.21]},b1:{PASS:[1.04,0.91,1.42],RUN:[0.94,1,1.15]},fz:{PASS:[1.09,0.95,1.34],RUN:[0.88,1.01,1.11]},six:{PASS:[1.13,0.88,1.52],RUN:[0.85,1,1.17]},sb:{PASS:[1.07,0.92,1.35],RUN:[0.9,1.02,1.11]},bear:{PASS:[1.07,1,1],RUN:[0.85,1,1.2]}};/* round-2 per-scheme table (def-tilt-new.json, spec claude/pixel-pigskin-scheme-tilt-spec.md); Prevent keeps DC_PV_LATE / DC_PV_EARLY */
function factors2(id,style,lateLead){if(FAMILY[id]==='V')return lateLead?DC_PV_LATE:DC_PV_EARLY;return DC_F2[id][style]||DC_F2[id].PASS}
/* value of a call in points for my side: minus the opponent's expected points on a typical drive, plus a small credit for a turnover.
   Base chances of a typical drive (design note: about .30 touchdown, .13 field goal, .10 turnover); a touchdown is worth 6.93 with the kick. */
const BASE={td:.30,fg:.13,to:.10},TO_VALUE=1.0;
function util(id,style,lateLead){const f=factors(id,style,lateLead);return-(6.93*BASE.td*f[0]+3*BASE.fg*f[1])+TO_VALUE*BASE.to*f[2]}
function util2(id,style,lateLead){const f=factors2(id,style,lateLead);return-(6.93*BASE.td*f[0]+3*BASE.fg*f[1])+TO_VALUE*BASE.to*f[2]}
function tags2(id){if(FAMILY[id]==='V')return null;const a=factors2(id,'PASS',false)[0],b=factors2(id,'RUN',false)[0];return a<=b?['PASS','RUN']:['RUN','PASS']}
function tagUtil2(id,style,lateLead){if(FAMILY[id]==='V')return lateLead?2:-2;const t=tags2(id);return t[0]===style?1:-1}
/* what the cards print: BEST VS / WEAK VS (the game's dcTags: the style with the lower touchdown factor is the one the card is best against) */
function tags(id){const f=FAMILY[id];if(f==='V')return null;const a=factors(id,'PASS',false)[0],b=factors(id,'RUN',false)[0];return a<=b?['PASS','RUN']:['RUN','PASS']}
function tagUtil(id,style,lateLead){const f=FAMILY[id];if(f==='V')return lateLead?2:-2;const t=tags(id);return t[0]===style?1:-1}

/* ---------- small helpers a runner needs to build obs and to keep the history ---------- */
function newHist(){return{n:0,styles:{PASS:0,RUN:0},plays:{run:{n:0,yds:0},pass:{n:0,yds:0,inc:0,sack:0,int:0}},drives:[]}}
/* the play lines the game shows ("Run +5", "Pass +12", "Pass incomplete", "Sack -7", "Pass intercepted", "Fumble, lost", ...) -> counts and yards by play type */
function parsePlays(desc){const o={run:{n:0,yds:0},pass:{n:0,yds:0,inc:0,sack:0,int:0}};
 for(const d of desc||[]){let m;
  if((m=/^Run ([+-]?\d+)/.exec(d))){o.run.n++;o.run.yds+=+m[1]}
  else if((m=/^Pass ([+-]?\d+)/.exec(d))){o.pass.n++;o.pass.yds+=+m[1]}
  else if(/^Pass incomplete/.test(d)){o.pass.n++;o.pass.inc++}
  else if((m=/^Sack ([+-]?\d+)/.exec(d))){o.pass.n++;o.pass.sack++;o.pass.yds+=+m[1]}
  else if(/^Pass intercepted/.test(d)){o.pass.n++;o.pass.int++}}
 return o}
function addDrive(h,d){
 h.n++;if(d.style==='PASS'||d.style==='RUN')h.styles[d.style]++;
 const p=parsePlays(d.desc);for(const k of['n','yds'])h.plays.run[k]+=p.run[k];for(const k of['n','yds','inc','sack','int'])h.plays.pass[k]+=p.pass[k];
 h.drives.push({start:d.start,call:d.call||null,style:d.style||null,kind:d.kind,sub:d.sub||null,plays:d.plays|0,yds:d.yds|0,pts:d.pts|0,late:!!d.late,diff:d.diff|0,desc:d.desc||[]});return h}
function makeObs(o){
 const q=o.qLen,c=o.clock,los=Math.max(1,Math.min(99,Math.round(o.start)));
 const quarter=o.ot?5:c>3*q?1:c>2*q?2:c>q?3:4,halfClock=o.ot?c:(o.half||c<=2*q?c:c-2*q);
 return{ball:'opp',down:1,toGo:10,los,yardsToGoal:100-los,quarter,clock:c,halfClock,qLen:q,ot:!!o.ot,scoreMe:o.me,scoreOpp:o.op,diff:o.op-o.me,late:!o.ot&&c<=1.2*q,hist:o.hist||newHist()}}

/* ---------- policies ---------- */
function mulberry32(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* RULES: a textbook table. First line that fits wins. down and distance do not exist at the start of a drive, so "long yardage" is a LONG FIELD
   (the opponent starts at its own 20 or worse) and "short yardage" a SHORT FIELD (40 yards or less to go). Two-minute = the last half quarter of a half,
   unless the opponent is ahead. */
function rules(obs){
 const late=obs.late,oppTrail=obs.diff<0,oppLead=obs.diff>0,twoMin=obs.halfClock<=.5*obs.qLen&&!oppLead;
 if(late&&oppTrail)return'pv';              /* late lead: protect it */
 if(twoMin)return'c4';                      /* two-minute: four deep */
 if(obs.yardsToGoal<=25)return'six';        /* red zone: pressure */
 if(obs.yardsToGoal<=40)return'bear';       /* short yardage: stack the box */
 if(obs.los<=20)return'c3';                 /* long yardage: keep everything in front */
 if(late&&oppLead)return'bear';             /* they will run the clock */
 return'c2'}
/* ADAPTIVE: p = my estimate of the chance the coming drive is a PASS drive */
function passShare(obs){const d=obs.hist.drives.filter(x=>!x.late&&(x.style==='PASS'||x.style==='RUN')),n=d.length,k=d.filter(x=>x.style==='PASS').length;return(k+3)/(n+6)}
function adaptive(obs,mode,v2){
 const docs=mode==='docs';const U=v2?util2:util,TU=v2?tagUtil2:tagUtil;let p=passShare(obs);
 if(obs.late&&obs.diff<0)p=docs?.85:.8;else if(obs.late&&obs.diff>0)p=docs?.25:.3;
 const lateLead=obs.late&&obs.diff<0;let best=null,bv=-1e9;
 for(const id of SCHEMES){const v=docs?p*U(id,'PASS',lateLead)+(1-p)*U(id,'RUN',lateLead):p*TU(id,'PASS',lateLead)+(1-p)*TU(id,'RUN',lateLead);
  if(v>bv+1e-9){bv=v;best=id}}
 return best}

function makeDefense(cfg){
 cfg=cfg||{};let pol=String(cfg.policy||'random').toLowerCase(),fixed=cfg.scheme||null;
 let pvBase=null;
 if(pol.startsWith('pvlate:')){pvBase=pol.slice(7);pol='pvlate';if(pvBase!=='random'&&!SCHEMES.includes(pvBase))throw new Error('unknown base '+pvBase)}
 if(pol.startsWith('fixed:')){fixed=pol.slice(6);pol='fixed'}
 if(pol==='fixed'&&!SCHEMES.includes(fixed))throw new Error('unknown scheme '+fixed);
 if(!['random','auto','fixed','rules','adaptive','adaptive-tags','adaptive2','adaptive2-tags','pvlate'].includes(pol))throw new Error('unknown policy '+pol);
 const rng=mulberry32(cfg.seed|0);
 return{policy:pol==='fixed'?'fixed:'+fixed:pol==='pvlate'?'pvlate:'+pvBase:pol,
  defense(obs){
   if(!obs||obs.ball!=='opp')return{scheme:'auto'};
   switch(pol){
    case'random':return{scheme:SCHEMES[Math.floor(rng()*SCHEMES.length)]};
    case'auto':return{scheme:'auto'};
    case'fixed':return{scheme:fixed};
    case'rules':return{scheme:rules(obs)};
    case'pvlate':{const x=pvBase==='random'?SCHEMES[Math.floor(rng()*SCHEMES.length)]:pvBase;return{scheme:obs.late&&obs.diff<0?'pv':x}}
    case'adaptive':return{scheme:adaptive(obs,'docs')};
    case'adaptive-tags':return{scheme:adaptive(obs,'tags')};
    case'adaptive2':return{scheme:adaptive(obs,'docs',true)};
    case'adaptive2-tags':return{scheme:adaptive(obs,'tags',true)};}}}}

const API={makeDefense,SCHEMES,NAMES,FAMILY,factors,util,tags,newHist,addDrive,parsePlays,makeObs,mulberry32,DC_F2,factors2,util2,POLICIES:['random','auto','fixed:<id>','rules','adaptive','adaptive-tags','adaptive2','adaptive2-tags','pvlate:<base>']};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else if(typeof window!=='undefined')window.DefBrain=API;
