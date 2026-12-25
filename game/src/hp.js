/* ----- FADING TIPS + IN-GAME HELP (v1.79) -----
   Tip counters live ONLY in localStorage 'pixelPigskin.hints' = {v:1,c:{pre,fourth,aim,run}}: never in a league save, a backup code, a mid-game snapshot, a cloud copy or a report.
   A counter is how many times that tip has already been used up: pre = snaps, fourth = 4th downs played, aim = passes, run = runs.
   Strength: fewer than 3 uses = full, 3 or 4 uses = half, 5 or more = hidden. The pulsing QB / RB boxes are not tips and always stay. ----- */
const HN_KEY='pixelPigskin.hints',HN_ZERO=()=>({pre:0,fourth:0,aim:0,run:0,box:0,tend:0,opt:0});   /* v3.81: opt = READ OPTION meshes with the KEEP tip shown */   /* v3.79: box = run snaps with the box count shown, tend = times the tendency line showed */
let HN=null;const HNL={aim:null,run:null}; /* HNL: the strength a pass or run tip had when its snap was taken (the counter moves at the snap) */
function hnGet(){if(HN)return HN;HN=HN_ZERO();try{const o=JSON.parse(localStorage.getItem(HN_KEY)||'null');if(o&&o.c&&typeof o.c==='object')for(const k in HN){const n=Math.floor(+o.c[k]);if(n>0&&n<1e6)HN[k]=n}}catch(e){}return HN}
function hnPut(){try{localStorage.setItem(HN_KEY,JSON.stringify({v:1,c:hnGet()}))}catch(e){}}
function hnStr(k){const n=hnGet()[k];return n<3?1:n<5?.5:0}
/* v3.79: the run-reading tips fade slower than hnStr's 3/5: full below `full` uses, half below `half`, then gone (box 6/10, tend 4/8) */
function hnStrN(k,full,half){const n=hnGet()[k]|0;return n<full?1:n<half?.5:0}
const HNB={box:false,tend:false,opt:false};   /* set when the line was drawn this pre-snap; the snap counts it */
function hnSnap(type){const h=hnGet();if(type==='run'){if(HNB.box)h.box++;if(HNB.tend)h.tend++}HNB.box=HNB.tend=false;HNL.aim=type==='pass'?hnStr('aim'):null;HNL.run=type==='run'?hnStr('run'):null;
 h.pre++;if(type==='pass')h.aim++;else h.run++;if(G&&G.down===4)h.fourth++;hnPut()}
function hnKick(){if(G&&G.down===4){hnGet().fourth++;hnPut()}}
function hnReset(){HN=HN_ZERO();HNL.aim=HNL.run=null;try{localStorage.removeItem(HN_KEY);localStorage.removeItem('pixelPigskin.tut')}catch(e){}}   /* v3.40: SHOW TIPS AGAIN brings the guided drive back too */
/* where a tip may be drawn: never over the QB, a receiver or the ball. Rectangles are in canvas pixels. */
function hnBoxes(skip){const a=[],add=e=>{if(e&&e!==skip){const x=sx(e.x),y=sy(e.y);a.push([x-12,y-34,x+12,y+8])}};
 if(!G)return a;add(G.qb);(G.recs||[]).forEach(r=>add(r));
 {const c=cbRect();if(c)a.push([c.x0,c.y0,c.x1,c.y1])} /* v2.06: the corner button */
 try{const b=curBall();if(b&&b!==skip){const x=sx(b.x),y=sy(b.y);a.push([x-5,y-12-(b.z||0)*5,x+5,y+3])}}catch(e){}
 return a}
function hnFree(r,skip){return!hnBoxes(skip).some(b=>r[0]<b[2]&&r[2]>b[0]&&r[1]<b[3]&&r[3]>b[1])}
let HNX=[];   /* v2.56: the rectangles of the hint lines already drawn this frame, so the how-to tip never lands on the lean hint (reset at the top of drawOverlay) */
/* draw tip text at the first free spot of cs = [[x,y,align],...] (y is the text baseline). Returns true when drawn; when every spot is taken the word is simply left out. */
function hnText(s,size,col,str,cs,skip){
 if(!(str>0))return false;const w=s.length*size;
 for(const[x,y,al]of cs){const x0=al==='center'?x-w/2:al==='right'?x-w:x;const rr=[x0,y-size,x0+w,y+2];if(hnFree(rr,skip)&&!HNX.some(b=>rr[0]<b[2]&&rr[2]>b[0]&&rr[1]<b[3]&&rr[3]>b[1])){HNX.push(rr);cx.globalAlpha=str;rstrip(s,x,y,size,al); /* v2.46: on a dark half-opaque strip */ txt(s,x,y,size,col,al);cx.globalAlpha=1;return true}}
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
 return stRow('dfxw','DEFENSE PLAYBOOK',[['basic','BASIC'],['advanced','ADVANCED']].map(x=>`<button class="btn xs ${(x[0]==='advanced')===adv?'sel':'alt'}" data-dfx="${x[0]}" aria-pressed="${(x[0]==='advanced')===adv}">${x[1]}</button>`).join(''),'Basic: '+DEF_BASIC.length+' defenses. Advanced: '+DEFD.length+' defenses (more choices, not stronger). Online games use BASIC.')}
/* v3.18: DEFAULT CALL. S.dcall 'SUGGESTED' (default: each snap starts with suggestion 1), 'RANDOM', or 'KEEP' (KEEP LAST: the last pick stays, as before v3.18). Part of the save. */
const DCL=[['SUGGESTED','SUGGESTED'],['RANDOM','RANDOM'],['KEEP','KEEP LAST']];
function dcallRow(){const m=cdMode();return stRow('cdw','DEFAULT CALL',DCL.map(x=>`<button class="btn xs ${x[0]===m?'sel':'alt'}" data-dcall="${x[0]}" aria-pressed="${x[0]===m}">${x[1]}</button>`).join(''),'What a snap starts with. Suggested = the top play the game recommends for the down and distance (the top of the call sheet): just snap and KEEP PLAYING. Random is a random play. Keep last keeps the play you picked last. A play you tap counts for that snap only (except with keep last).')}
function dcallSync(){try{const m=cdMode();document.querySelectorAll('.cdw [data-dcall]').forEach(b=>{const v=b.dataset.dcall===m;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dcall]');if(b&&S){const v=b.dataset.dcall;S.dcall=v==='RANDOM'||v==='KEEP'?v:'SUGGESTED';save();dcallSync()}}catch(x){}});
function dfxSync(){try{const adv=!!S&&S.dfx==='advanced';document.querySelectorAll('.dfxw [data-dfx],.dfxs [data-dfx]').forEach(b=>{const v=(b.dataset.dfx==='advanced')===adv;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dfx]');if(b&&S){S.dfx=b.dataset.dfx==='advanced'?'advanced':'basic';save();dfxSync();dfxApply()}}catch(x){}});
function spdMulAt(n){n=clamp(+n||SPD_DEF,1,SPD_N);const i=Math.floor(n),f=n-i;return i>=SPD_N?SPD_MUL[SPD_N-1]:SPD_MUL[i-1]+(SPD_MUL[i]-SPD_MUL[i-1])*f}   /* v5.14 (#245): a speed with a decimal sits between its two steps */
function gameSpeed(){if(!spdLoaded)spdLoad();return spdMulAt(spdN)||SPD_MUL[SPD_DEF-1]}
/* v5.14 (#245, owner): the game speed follows the LEVEL: 3.0 at level 1, +0.4 a level, 5.0 at level 6 and up. Choosing a level sets it (the slider still changes it afterwards) */
const spdOfLevel=l=>Math.round(clamp(3+.4*((+l||1)-1),3,5)*10)/10;
function spdLevel(l){try{spdSet(spdOfLevel(l))}catch(e){}}
function spdName(){if(!spdLoaded)spdLoad();return spdN+' OF '+SPD_N}
/* one builder for every settings row (v1.83: GAME SPEED and CALL YOUR DEFENSE share it) and one SETTINGS group for every place they show */
/* v2.71 B2: a choice row = the label in a left column and the controls in a right column that starts at the same x on every row; a long label wraps to two lines; a control that does not fit goes under its label, left-aligned. cls 'g2' = the controls as a 2 x 2 block. */
const crow=(label,ctl,cls)=>`<div class="row crow${cls?' '+cls:''}"><span class="sm">${sc(`${label}`)}</span><div class="cc">${ctl}</div></div>`;
function stRow(cls,label,btns,note){return`<div class="stw ${cls}">${crow(label,btns)}<div class="sm spdn">${sc(`${note}`)}</div></div>`}
function spdRow(){if(!spdLoaded)spdLoad();
 return stRow('spdw','CLASSIC: GAME SPEED',`<span class="spdc"><span class="spde">SLOWER</span><input class="spdr" type="range" min="1" max="${SPD_N}" step="0.1" value="${spdN}" data-spd aria-label="Game speed, 1 slowest to ${SPD_N} fastest" aria-valuetext="${spdN} of ${SPD_N}"><span class="spde">FASTER</span><span class="spdv" aria-hidden="true">${spdN}</span></span>`,'Slowest is 1. Fastest is 10, the original speed. The game clock follows the speed, so slower also makes each quarter take longer in real time.')}
/* every row on the page follows the current choice, in place (keyboard focus stays on the slider) */
function spdSync(){try{document.querySelectorAll('.spdw .spdr').forEach(r=>{if(+r.value!==spdN)r.value=spdN;r.setAttribute('aria-valuetext',spdN+' of '+SPD_N)});document.querySelectorAll('.spdw .spdv').forEach(v=>{v.textContent=spdN})}catch(e){}}
function spdSet(n){n=Math.round(+n*10)/10;if(!isFinite(n)||n<1||n>SPD_N)return;if(!spdLoaded)spdLoad();spdN=n;
 ssv('speed',n); /* blocked or full: the choice still holds for this session (set.js), no error */
 spdSync()}
document.addEventListener('input',e=>{try{const r=e.target&&e.target.closest&&e.target.closest('.spdr');if(r)spdSet(r.value)}catch(x){}});
/* ----- CALL YOUR DEFENSE, the setting (v1.83). A per-device preference in localStorage 'pixelPigskin.defcall' = {v:1,on:0|1}. Default OFF.
   Missing, unreadable or unknown = OFF. If storage is blocked or full the choice stays in memory for the session. Never part of a league save,
   backup code, export, cloud copy, report log or the mid-game snapshot. It only changes a flag: it takes effect at the next opponent possession. ----- */
const DC_KEY='pixelPigskin.defcall';
let dcOn=0,dcLoaded=false;
function dcLoad(){dcLoaded=true;dcOn=sgv('defcall',dcOn)}
function dcIsOn(){if(!dcLoaded)dcLoad();return dcOn===1}
function dcRow(){const on=dcIsOn();
 return stRow('dcw','CALL YOUR DEFENSE',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-dcs="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'You pick a defense each time the opponent has the ball. Off = auto.')}
function dcSync(){try{const on=dcIsOn();document.querySelectorAll('.dcw [data-dcs]').forEach(b=>{const v=b.dataset.dcs==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function dcSet(v){if(!dcLoaded)dcLoad();dcOn=v?1:0;
 ssv('defcall',dcOn);
 dcSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dcs]');if(b)dcSet(b.dataset.dcs==='1')}catch(x){}});
/* ----- UPRIGHT PLAY (ROTATED SCREEN), v1.89. A per-device preference in localStorage 'pixelPigskin.upright' = {v:1,on:0|1}. Default OFF.
   OFF: a touch phone held upright shows TURN YOUR PHONE SIDEWAYS and the game waits (p4.js, TURN). ON: the old CSS rotation (v1.58) plays the game sideways while the phone is upright.
   Missing, unreadable or unknown = OFF. If storage is blocked or full the choice stays in memory for the session. Never part of a league save, backup code, export, cloud copy or report log. ----- */
const UP_KEY='pixelPigskin.upright';
let upCur=0,upLoaded=false;
function upLoad(){upLoaded=true;upCur=sgv('upright',upCur)}
function upOn(){return false}   /* v4.69 (#153, owner: "drop upright button"): UPRIGHT PLAY is gone; an upright phone only gets TURN YOUR PHONE SIDEWAYS. The old key is ignored (a game saved upright resumes sideways). */
function upRow(){const on=upOn();
 /* v4.54 (#127 14): AUTO / FLIP lives here only, under UPRIGHT PLAY (it was loose on HOW TO PLAY and NEW LEAGUE) */
 const rp=typeof rotPref==='function'?rotPref():1,turn=(typeof coarse!=='function'||coarse())?stRow('rotw'+(on?'':' rothide'),'UPRIGHT PLAY TURNS',[[1,'AUTO'],[-1,'FLIP']].map(([v,t])=>`<button class="btn xs ${rp===v?'sel':'alt'}" data-rotp="${v}" aria-pressed="${rp===v}">${t}</button>`).join(''),'Which way the field turns when you play with the phone upright.'):'';
 return stRow('upw','UPRIGHT PLAY (ROTATED SCREEN)',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-up="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),"Plays sideways while the phone is upright. The phone's own buttons stay upright.")+turn}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rotp]');if(b){setRotPref(+b.dataset.rotp);document.querySelectorAll('[data-rotp]').forEach(x=>{const v=+x.dataset.rotp===rotPref();x.classList.toggle('sel',v);x.classList.toggle('alt',!v);x.setAttribute('aria-pressed',v)})}}catch(x){}});
function upSync(){try{const on=upOn();document.querySelectorAll('.rotw').forEach(w=>w.classList.toggle('rothide',!on));document.querySelectorAll('.upw [data-up]').forEach(b=>{const v=b.dataset.up==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function upSet(v){if(!upLoaded)upLoad();upCur=v?1:0;
 ssv('upright',upCur);
 upSync();try{fit();mrotUI()}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-up]');if(b&&(b.dataset.up==='1'||b.dataset.up==='0'))upSet(b.dataset.up==='1') /* v2.46: the UPGRADES buttons carry data-up too (rb, ol, def) and must not touch this setting */}catch(x){}});
/* ----- PLAY DETAIL, v1.98. A per-device preference in localStorage 'pixelPigskin.detail' = {v:1,on:0|1}. Default ON (the extra PLAY RECAP lines under a result banner).
   Missing, unreadable or unknown = ON. If storage is blocked or full the choice stays in memory for the session. Never part of a league save, backup code, export, cloud copy, report log or the
   mid-game snapshot. It only changes what is drawn: G is not touched (G.recap is built either way). ----- */
const DT_KEY='pixelPigskin.detail';
let dtCur=1,dtLoaded=false;
function dtLoad(){dtLoaded=true;dtCur=sgv('detail',dtCur)}
function dtIsOn(){if(!dtLoaded)dtLoad();return dtCur===1}
function dtRow(){const on=dtIsOn();
 return stRow('dtw','PLAY DETAIL',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-dt="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'The result banner also shows the play, the defense and who made the stop.')}
function dtSync(){try{const on=dtIsOn();document.querySelectorAll('.dtw [data-dt]').forEach(b=>{const v=b.dataset.dt==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function dtSet(v){if(!dtLoaded)dtLoad();dtCur=v?1:0;
 ssv('detail',dtCur);
 dtSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dt]');if(b)dtSet(b.dataset.dt==='1')}catch(x){}});
/* ----- TEAM COLOR AUTO-FIX, v2.09 (UI step 7). The preference itself (afIsOn, AF_KEY) lives in ps.js with the uniform rule. ON: if the other team's jersey looks too much like yours, it wears its second uniform. OFF: exact uniforms; the side outlines stay either way. Read at the next kickoff. ----- */
function afRow(){const on=afIsOn();
 return stRow('afw','TEAM COLOR AUTO-FIX',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-af="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'When on, the other team wears its second uniform if its jersey looks too much like yours. Your team never changes. Takes effect at the next kickoff.')}
function afSync(){try{const on=afIsOn();document.querySelectorAll('.afw [data-af]').forEach(b=>{const v=b.dataset.af==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function afSet(v){if(!afLoaded)afLoad();afCur=v?1:0;
 ssv('autofix',afCur);
 afSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-af]');if(b)afSet(b.dataset.af==='1')}catch(x){}});
/* ----- FIELD LOOK, v2.17; v2.90: four rows. A per-device preference: localStorage 'pixelPigskin.fieldlook' = {v:2,look,mid,ez,wx}: look 0 CLEAN / 1 WORN; mid 0 NONE / 1 PANTHER / 2 MONOGRAM / 3 STAR / 4 SHIELD (the midfield decoration; STAR is the ring and star the field has always had at midfield, so the default looks exactly like the old CLEAN); ez 0 STRIPES / 1 SOLID / 2 SLASHES / 3 CHEVRONS / 4 CHECKER / 5 DIAMONDS (the end zone pattern); wx 0 OFF / 1 RAIN / 2 RANDOM (about 1 game in 4). Defaults {look 0, mid 3, ez 0, wx 0}. A v:1 key {v:1,look:0|1|2} migrates: 0 = CLEAN + STAR, 1 = WORN + STAR, 2 = WORN + PANTHER (the old looks, unchanged). Missing, unreadable or out of range = the default; blocked storage keeps it in memory; never in a save, backup, export, cloud copy or report. The field picture (p4.js) rebuilds itself when a choice changes. ----- */
const FL_KEY='pixelPigskin.fieldlook',FL_NAMES=['CLEAN','WORN'],FM_NAMES=['NONE','PANTHER','MONOGRAM','STAR','SHIELD'],FE_NAMES=['STRIPES','SOLID','SLASHES','CHEVRONS','CHECKER','DIAMONDS'],FX_NAMES=['OFF','RAIN','RANDOM'];
let flCur=0,flMid=3,flEz=0,flWx=0,flLoaded=false;
const flIn=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
function flLoad(){flLoaded=true;const o=sgv('field',null);if(o){flCur=o.look;flMid=o.mid;flEz=o.ez;flWx=o.wx;if(o.v1)flWrite()}}   /* v4.46: set.js (enc field); a v1 look keeps its exact look and is written back as v2 */
function flWrite(){ssv('field',{look:flCur,mid:flMid,ez:flEz,wx:flWx})}
function flGet(){if(!flLoaded)flLoad();return flCur}
function flMidGet(){if(!flLoaded)flLoad();return flMid}
function flEzGet(){if(!flLoaded)flLoad();return flEz}
function flWxGet(){if(!flLoaded)flLoad();return flWx}
const flBtns=(names,k,att)=>names.map((n,i)=>`<button class="btn xs ${i===k?'sel':'alt'}" data-${att}="${i}" aria-pressed="${i===k}">${n}</button>`).join('');
function flRow(){const k=flGet(),m=flMidGet(),e=flEzGet(),w=flWxGet();
 return stRow('flw','FIELD LOOK',flBtns(FL_NAMES,k,'fl'),'The field you play on. Clean is the normal turf. Worn adds worn grass down the middle and along the sidelines. Takes effect at once.')
 +stRow('fmw','MIDFIELD',flBtns(FM_NAMES,m,'fm'),'What is painted at midfield, faint. Star is the ring and star the field always had. Monogram and shield use your team colors.')
 +stRow('few','END ZONE',flBtns(FE_NAMES,e,'fe'),'The pattern in the end zones. Both end zones show the home team.')
 +stRow('fww','WEATHER',[[0,'OFF'],[1,'RAIN'],[3,'SNOW'],[2,'RANDOM']].map(([i,n])=>`<button class="btn xs ${i===w?'sel':'alt'}" data-fx="${i}" aria-pressed="${i===w}">${n}</button>`).join(''),'Rain: darker, wetter turf and falling streaks. Snow: a light dusting and a few flakes (looks only). Random: about 1 game in 4 has weather, decided at kickoff (in a league, snow late in the season and in the playoffs).')
 +(typeof ambRows==='function'?ambRows():'')}   /* v4.22: SNOW (wx 3) and the NIGHT GAMES / SHOWS rows (amb.js) */
function flSync(){try{const set=(sel,att,k)=>document.querySelectorAll(sel+' [data-'+att+']').forEach(b=>{const v=+b.getAttribute('data-'+att)===k;b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')});
 set('.flw','fl',flGet());set('.fmw','fm',flMidGet());set('.few','fe',flEzGet());set('.fww','fx',flWxGet())}catch(e){}}
function flSet(v){if(!flLoaded)flLoad();flCur=v===1?1:0;flWrite();flSync()}
function flSetMid(v){if(!flLoaded)flLoad();flMid=flIn(v,5)?v:3;flWrite();flSync()}
function flSetEz(v){if(!flLoaded)flLoad();flEz=flIn(v,6)?v:0;flWrite();flSync()}
function flSetWx(v){if(!flLoaded)flLoad();flWx=flIn(v,4)?v:0;flWrite();flSync()}
document.addEventListener('click',e=>{try{const t=e.target.closest;if(!t)return;let b=e.target.closest('[data-fl]');if(b)return flSet(+b.dataset.fl);b=e.target.closest('[data-fm]');if(b)return flSetMid(+b.dataset.fm);b=e.target.closest('[data-fe]');if(b)return flSetEz(+b.dataset.fe);b=e.target.closest('[data-fx]');if(b)flSetWx(+b.dataset.fx)}catch(x){}});
/* ----- PARK VIEW, v2.20. A per-device preference in localStorage 'pixelPigskin.parkview' = {v:1,on:0|1}. Default OFF since v2.74 (the short zoomed-out look at the park before the game and when the ball changes hands, p4.js, is now opt-in). Missing, unreadable or unknown = OFF.
   If storage is blocked or full the choice stays in memory. Never part of a save, backup code, export, cloud copy or report. It only changes what is drawn and how long the game waits: G is not touched. ----- */
/* ----- v4.31 (bulletin #78) PRESENTATION: FULL / QUICK / CUSTOM, one row first on DISPLAY / SOUND (device key pixelPigskin.pres, default FULL).
   FULL = the game as it comes (every row at its own setting; the rows are hidden). QUICK = no shows or slow moments: the pregame and halftime shows, the touchdown push-in,
   the final pull-out, park shots and the hit-stop are off; PLAY CAM zoom, night, weather, sound stay as set. CUSTOM shows the rows (PLAY CAM, PARK VIEW, SHOW, NIGHT GAMES, WEATHER).
   A device that had turned SHOW, NIGHT GAMES, PLAY CAM or HIGHLIGHTS off before starts on CUSTOM. CASUAL style sees FULL / QUICK only. ----- */
const PRES_K='pixelPigskin.pres';
function presMode(){try{if(typeof setGet!=='function')return'full';const r=setRaw('pres');if(r==='full'||r==='quick'||r==='custom')return r;   /* v4.46: set.js */
 const v=(sgv('shows',1)===0||sgv('night',1)===0||sgv('playcam',1)===0||sgv('hl',1)===0)?'custom':'full';ssv('pres',v);return v}catch(e){return'full'}}
const presQuick=()=>presMode()==='quick';
function presBody(){try{document.body.classList.toggle('prsc',presMode()==='custom')}catch(e){}}
function presRow(){const m=presMode(),cas=!styShows('customPresentation'),opts=[['full','FULL'],['quick','QUICK']].concat(cas?[]:[['custom','CUSTOM']]);presBody();
 return stRow('presw','PRESENTATION',opts.map(([v,t])=>`<button class="btn xs ${m===v?'sel':'alt'}" data-pres="${v}" aria-pressed="${m===v}">${t}</button>`).join(''),cas?'Full: every show and replay moment. Quick: skips the shows so games move faster.':'Full: every show and replay moment. Quick: skips the shows so games move faster. Custom: pick each one below (play cam, park view, shows, night games, weather).')}   /* v4.57 (#135): plain words; CUSTOM only where it shows */
try{document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-pres]');if(!b)return;ssv('pres',b.dataset.pres);document.querySelectorAll('[data-pres]').forEach(x=>{const on=x.dataset.pres===b.dataset.pres;x.classList.toggle('sel',on);x.classList.toggle('alt',!on);x.setAttribute('aria-pressed',on?'true':'false')});presBody()}catch(x){}})}catch(e){}
try{presBody()}catch(e){}
const PV_KEY='pixelPigskin.parkview';let pvCur=0,pvLoaded=false;
function pvLoad(){pvLoaded=true;pvCur=sgv('parkview',pvCur)}
function pvIsOn(){if(!pvLoaded)pvLoad();return pvCur===1}
function pvRow(){const on=pvIsOn();
 return stRow('pvw','PARK VIEW',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-pv="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'When on (off is the default), a short zoomed-out look at the park plays before the game and when the ball changes hands. Tap to skip it. The clock waits. Takes effect at once.')}
function pvSync(){try{const on=pvIsOn();document.querySelectorAll('.pvw [data-pv]').forEach(b=>{const v=b.dataset.pv==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function pvSet(v){if(!pvLoaded)pvLoad();pvCur=v?1:0;
 ssv('parkview',pvCur);
 pvSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-pv]');if(b)pvSet(b.dataset.pv==='1')}catch(x){}});
/* ----- v2.40: TIMEOUTS and HIT EFFECTS, two per-device on/off settings in localStorage ('pixelPigskin.timeouts', 'pixelPigskin.hitfx') = {v:1,on:0|1}. Default ON; missing, unreadable or unknown = ON. Never part of a save, backup code, export, cloud copy or report. ----- */
const V240={to:{key:'pixelPigskin.timeouts',cls:'tow',label:'TIMEOUTS',cur:1,ld:false,note:'3 timeouts a half. Call one from the MENU before a snap, or from the clock button in the last 2 minutes. Not in online games or overtime.'},
 sn:{key:'pixelPigskin.scouting',cls:'snw',label:'SCOUTING NOTE',cur:1,ld:false,note:'A line under the opponent\'s name says how that team plays (only for a team with a personality).'},
 hx:{key:'pixelPigskin.hitfx',cls:'hxw',label:'HIT EFFECTS',cur:1,ld:false,note:'When on, a tackled player flashes white and the field shakes a little. Always off when your device asks for reduced motion. Takes effect at once.'},
 /* v3.80: COLOR HELP, default OFF: my players' helmets get a thin white ring, so my team never relies on color alone (the jersey-clash check already compares the colors as a deuteranope and a protanope see them, since v2.52) */
 /* v3.89: AI-WRITTEN RECAPS, default ON: the recap cards are written by Gemini when online (ai.js); off, the phone's own recap always shows */
 ar:{key:'pixelPigskin.airecap',cls:'aiw',label:'AI RECAPS',   /* v3.97: key ar (was ai, which the settings' short lines use for COMPUTER TEAMS IMPROVE) */cur:1,ld:false,note:'You always get a short story of the game. On: when you are online, AI writes it (up to 20 a day); only the score, stats and names are sent. Off: the game writes it and nothing is sent.'}   /* v4.57: plain words */,
 /* v3.96: COACH'S NOTES, default ON: after a game, a card says what beat you and what to try (cn.js) */
 cn:{key:'pixelPigskin.coach',cls:'cnw',label:"COACH'S NOTES",cur:1,ld:false,note:"After each game, a note says what beat you and what to try, from that game's plays. At halftime, a try: line."},
 /* v4.04: SHOW READ ORDER, default ON: the QB's read order (1, 2, 3, HOT, CK) on the play cards, the call sheet line, the designer and, in CASUAL, over the receivers (ro.js) */
 ro:{key:'pixelPigskin.readorder',cls:'rdw',label:'SHOW READ ORDER',cur:1,ld:false,note:'The play cards show where the QB looks: 1, 2, 3 in order, hot = the quick throw against a blitz, ck = the check-down. Also in the PLAYBOOK designer.'},
 cb:{key:'pixelPigskin.cbhelp',cls:'cbw',label:'COLOR HELP',cur:0,ld:false,note:'For red-green color blindness. When on, your players wear a thin white ring around the helmet, so you can tell your team without the colors. The jersey clash check always looks at the colors as a red-green color-blind player sees them too.'}};
const v24Id=o=>o.key.replace('pixelPigskin.','');   /* v4.46: the registry id (set.js) is the key's last part */
function v24Load(k){const o=V240[k];o.ld=true;o.cur=sgv(v24Id(o),o.cur)}
function v24On(k){const o=V240[k];if(!o.ld)v24Load(k);return o.cur===1}
function v24Row(k){const o=V240[k],on=v24On(k);
 return stRow(o.cls,o.label,[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-v24="${k}${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),o.note)}
function v24Sync(){try{for(const k in V240){const on=v24On(k);document.querySelectorAll('.'+V240[k].cls+' [data-v24]').forEach(b=>{const v=b.dataset.v24===k+(on?'1':'0');b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}}catch(e){}}
function v24Set(k,v){const o=V240[k];if(!o.ld)v24Load(k);o.cur=v?1:0;
 ssv(v24Id(o),o.cur);
 if(k==='cb')try{resetSprites()}catch(e){}
 v24Sync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-v24]');if(b){const d=b.dataset.v24;v24Set(d.slice(0,2),d[2]==='1')}}catch(x){}});
/* ----- THEME, v2.47. A per-device preference: localStorage 'pixelPigskin.theme' = {v:1,t:'dark'|'light'|'phone'} (read and written by window.ppTheme, the small script at the top of the page, so the class lt is on <html> before the first paint). Default DARK; PHONE follows the device's light/dark setting and its changes. Menus only; the game screen keeps its colors. Never part of a save, backup, export, cloud copy or report. ----- */
const TH_NAMES=[['dark','DARK'],['light','LIGHT'],['retro','RETRO'],['phone','PHONE']];   /* v5.07 (#225 A): RETRO, black and yellow with an NES-green field */
function thGet(){try{return window.ppTheme?window.ppTheme.get():'dark'}catch(e){return'dark'}}
function thRow(){const k=thGet();
 return stRow('thw','THEME',TH_NAMES.map(x=>`<button class="btn xs ${x[0]===k?'sel':'alt'}" data-th="${x[0]}" aria-pressed="${x[0]===k}">${x[1]}</button>`).join(''),'Dark is the night look. Light is paper. Retro is black and yellow with a bright green field. Phone follows your phone\'s own light or dark setting. Takes effect at once.')}
function thSync(){try{const k=thGet();document.querySelectorAll('.thw [data-th]').forEach(b=>{const v=b.dataset.th===k;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function thRedraw(){try{fpalSync()}catch(e){}try{tmSync()}catch(e){}try{const s=UI.scr;if(s==='hub')renderHub();else if(s==='exh')openExh();thSync()}catch(e){}}
function thSet(v){try{if(window.ppTheme)window.ppTheme.set(v)}catch(e){}thRedraw()}
window.__ppThemeChanged=thRedraw;
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-th]');if(b)thSet(b.dataset.th)}catch(x){}});
/* v5.13 (#232): PLAYOFFS IN RECORD, OFF / ON */
function prRow(){const on=poRecOn();
 return stRow('prw','PLAYOFFS IN RECORD',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-prc="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'Off: your playoff record shows next to the season record (12-5 · PLAYOFFS 1-0). On: playoff wins and losses are added to it (13-5). Standings and seeding always use the regular season.')}
function prSet(v){ssv('porec',v?1:0);try{HS_C&&Object.keys(HS_C).forEach(k=>delete HS_C[k])}catch(e){}try{shDraw()}catch(e){}try{document.querySelectorAll('.prw [data-prc]').forEach(b=>{const s=b.dataset.prc==='1'===!!v;b.classList.toggle('alt',!s);b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-prc]');if(b)prSet(b.dataset.prc==='1')}catch(x){}});
/* v5.10 (#225 B): TEAM COLORS, ON / OFF (hs.js tmSync does the work) */
function tmRow(){const on=tmIsOn();
 return stRow('tmw','TEAM COLORS',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-tmc="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'When on, the header, the main buttons, the selected tab and the scoreboard stripe take your team\'s colors, on top of any theme. A color that would be hard to read is adjusted. Takes effect at once.')}
function tmSet(v){ssv('teamcol',v?1:0);try{tmSync();shDraw()}catch(e){}try{document.querySelectorAll('.tmw [data-tmc]').forEach(b=>{const s=b.dataset.tmc==='1'===!!v;b.classList.toggle('alt',!s);b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-tmc]');if(b)tmSet(b.dataset.tmc==='1')}catch(x){}});
const toIsOn=()=>v24On('to'),hxIsOn=()=>v24On('hx');
/* v2.49 SOUND and BUZZ rows (THIS DEVICE group) and the touchdown confetti (a burst of pixel squares in a layer under the corner buttons; off with reduced motion; its own number generator so no game roll moves) */
const SNB=(c,l,on,a)=>[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-${a}="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join('');
function sndRow(){return stRow('snw','SOUND',SNB('snw','SOUND',!muted,'snd'),'The cheers and beeps. A crowd roar plays on a touchdown, a big play or a takeaway.'+(keyOn()?' the M key does the same.':'')+(muted?' Effects, crowd and music show here when sound is on.':''))}   /* v4.74 (#156) */
function sndSync(){try{document.querySelectorAll('.snw [data-snd]').forEach(b=>{const v=(b.dataset.snd==='1')===!muted;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function bzRow(){return bzCan()?stRow('bzw','BUZZ',SNB('bzw','BUZZ',BZON,'bz'),'Your phone buzzes a little on tackles, sacks, turnovers and touchdowns.'):''}
function bzSync(){try{document.querySelectorAll('.bzw [data-bz]').forEach(b=>{const v=(b.dataset.bz==='1')===BZON;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const a=e.target.closest&&e.target.closest('[data-snd]'),b=e.target.closest&&e.target.closest('[data-bz]');if(a){sndSet(a.dataset.snd==='1');sndSync();if(!muted)sfx('catch');try{document.querySelectorAll('.snw .spdn').forEach(n=>{const t=document.createElement('div');t.innerHTML=sndRow();const m=t.querySelector('.spdn');if(m)n.innerHTML=m.innerHTML})}catch(x){}}   /* v4.76 (#170): the SOUND line follows the switch at once */if(b){bzSet(b.dataset.bz==='1');bzSync();if(BZON)buzz(20)}}catch(x){}});
function sqRow(){return stRow('sqw','Share game stats',SNB('sqw','',sqRead().on===1,'sq'),`Sends your games' stats (scores, yards, made-up player names) to the game's owner. No saves, no email.`)}
function sqSync(){try{const on=sqRead().on===1;document.querySelectorAll('.sqw [data-sq]').forEach(b=>{const v=(b.dataset.sq==='1')===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-sq]');if(b){sqSet(b.dataset.sq==='1');sqSync()}}catch(x){}});
/* ----- ZOOM LOCK, v2.82 (owner, Dec 1, 2026: "option to lock zoom, so can't pinch zoom in app"). A per-device preference in localStorage 'pixelPigskin.zoomlock' = {v:1,on:0|1}. Default OFF (pinch zoom stays available for anyone who needs it).
   ON: the viewport meta gets maximum-scale=1,user-scalable=no (Chrome, Android, desktop), iOS gesturestart / gesturechange are cancelled (iOS Safari ignores the meta), a pinch that iOS reports as a touch scale change is cancelled (listener added only while ON),
   and Ctrl + wheel does not zoom. One-finger taps, drags and two fingers on different buttons are not touched. Never part of a league save, backup code, export, cloud copy or report. ----- */
const ZL_KEY='pixelPigskin.zoomlock',ZL_VP='width=device-width,initial-scale=1,viewport-fit=cover',ZL_VP_ON='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
let zlCur=0,zlLoaded=false;
function zlLoad(){zlLoaded=true;zlCur=sgv('zoomlock',zlCur)}
function zlOn(){if(!zlLoaded)zlLoad();return zlCur===1}
const zlStop=e=>{try{if(zlOn()&&e.cancelable!==false)e.preventDefault()}catch(x){}};
const zlTouch=e=>{try{if(e.touches&&e.touches.length>1&&e.scale!==undefined&&e.scale!==1&&e.cancelable!==false)e.preventDefault()}catch(x){}};
const zlWheel=e=>{try{if(zlOn()&&e.ctrlKey)e.preventDefault()}catch(x){}};
function zlApply(){try{const m=document.querySelector('meta[name=viewport]');if(m)m.setAttribute('content',zlOn()?ZL_VP_ON:ZL_VP);
  document.removeEventListener('touchmove',zlTouch,{passive:false});if(zlOn())document.addEventListener('touchmove',zlTouch,{passive:false});
  document.documentElement.classList.toggle('zl',zlOn())}catch(e){}}
try{for(const ev of['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,zlStop,{passive:false});window.addEventListener('wheel',zlWheel,{passive:false});zlApply()}catch(e){}
/* v5.40 (#322): BATTERY SAVER (SETTINGS > DEVICE, this phone): about 30 frames a second all the time and lighter figures (p4-loop.js fpsMs, FIG.cap 2) */
function batRow(){const on=setGet('battery')===1;
 return stRow('batw','BATTERY SAVER',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-bat="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'On: the game draws about 30 times a second and the players a little softer, so the phone lasts longer. Off: smoother, up to 60.')}
function batApply(){try{const on=setGet('battery')===1;if(on){if(!FIG.cap0)FIG.cap0=FIG.cap;FIG.cap=Math.min(FIG.cap,2)}else if(FIG.cap0){FIG.cap=FIG.cap0;FIG.cap0=0}}catch(e){}}
function batSet(v){setSet('battery',v?1:0);batApply();try{fit()}catch(e){}try{document.querySelectorAll('.batw [data-bat]').forEach(b=>{const s=(b.dataset.bat==='1')===!!v;b.classList.toggle('alt',!s);b.classList.toggle('sel',s);b.setAttribute('aria-pressed',s?'true':'false')})}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-bat]');if(b&&(b.dataset.bat==='1'||b.dataset.bat==='0'))batSet(b.dataset.bat==='1')}catch(x){}});
try{setTimeout(batApply,0)}catch(e){}
function zlRow(){const on=zlOn();
 return stRow('zlw','LOCK ZOOM',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-zl="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'On: pinching the screen does not zoom the game. Off: pinch zoom works as it does on any web page.')}
function zlSync(){try{const on=zlOn();document.querySelectorAll('.zlw [data-zl]').forEach(b=>{const v=b.dataset.zl==='1'===on;b.classList.toggle('alt',!v);b.classList.toggle('sel',!!v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){}}
function zlSet(v){if(!zlLoaded)zlLoad();zlCur=v?1:0;
 ssv('zoomlock',zlCur);
 zlApply();zlSync()}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-zl]');if(b&&(b.dataset.zl==='1'||b.dataset.zl==='0'))zlSet(b.dataset.zl==='1')}catch(x){}});
let CFX=7;
function confetti(){if(RM())return;const e=$('cf');if(!e||!G)return;const cols=[myC().c,'#ffd400','#fff',G.oc?G.oc.c:'#e33'],W0=e.clientWidth||640,H0=e.clientHeight||360;e.textContent='';
 for(let i=0;i<40;i++){CFX=(CFX*1103515245+12345)&0x7fffffff;const r=CFX/0x7fffffff;CFX=(CFX*1103515245+12345)&0x7fffffff;const r2=CFX/0x7fffffff,d=document.createElement('i');d.style.left=Math.round(W0*(.1+.8*r))+'px';d.style.background=cols[i%cols.length];e.appendChild(d);
  try{d.animate([{transform:'translate('+Math.round((r2-.5)*60)+'px,'+Math.round(H0*.12)+'px)',opacity:1},{transform:'translate('+Math.round((r2-.5)*180)+'px,'+Math.round(H0*(.55+.4*r))+'px) rotate('+Math.round(r*540)+'deg)',opacity:0}],{duration:900+Math.round(r2*300),easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'})}catch(x){}}
 setTimeout(()=>{try{e.textContent=''}catch(x){}},1300)}
const stSync=()=>{spdSync();dcSync();dfxSync();dtSync();upSync();zlSync();afSync();flSync();pvSync();v24Sync();sndSync();bzSync();sqSync();thSync()};
/* ----- the ? overlay ----- */
const HP={on:false};
/* v2.49 HOW TO PLAY CARDS: ONE function builds the cards for the HELP tab (hm.js hmHelp) and the in-game MENU > HOW TO PLAY panel (below), so the two never differ. where = 'MENU' (in a game), 'MORE' (the shell) or '' (the home screen, where the settings follow right below). Text only; the controls are the v2.46 ones. */
function hpCards(where){const K=s=>keyOn()?s:'';   /* v3.37: key hints only on a device with a real keyboard (or after a key was pressed) */
 const C=[['P','PASS',`Drag the QB back and let go. Pull away from where you want the ball to go. The ring shows where it lands: green = open, yellow = tight, red = covered. To cancel, let go near where you started. To scramble, hold another finger anywhere else: the QB runs toward it; flick it to juke${K(' (OR ARROW KEYS TO MOVE, SPACE TO JUKE)')}. The numbers are your receivers: tap one to throw to him${K(' (OR PRESS 1-5 ON A KEYBOARD)')}${!styShows('bullet')?'.':`; the BULLET button${K(' (OR B)')} throws harder.`}`]   /* v4.78 (#172): CASUAL never names BULLET */,
 ['R','RUN',`Tap the RB, then swipe up or down to steer and keep your finger down. Tap the JUKE button${K(' (OR SPACE)')} to dodge. Tap the corner button${K(' (OR PRESS C)')} to CALL A PLAY; your call stays until you change it. Defenses can slant their line now: if they keep beating you to one side, run the other way. Two new RUN PLAYS: power (a guard pulls and leads through the hole) and QB sneak (the surest yard in football, but a stacked line can stop it). New players get a box count before RUN PLAYS and a heads-up when the defense might slant; after every run you see if their line slanted into it or away. In all plays: single wing, a direct snap to a deep tailback who follows two lead backs and a pulling guard off tackle.`],
 ['K','KICK',`Pull down from anywhere: pull farther for more power. Straight down aims straight; pull sideways to aim (pulling left aims right). The wind arrow shows how the wind pushes the ball. After a touchdown: kick for 1 point or go for 2.`],
 ['4','4TH DOWN',`Tap the corner button: punt, field goal (only when in your kicker's range) or go for it. The % is for a good kick. Past midfield, punt short drops the ball inside their 14 with no return. Hold the pull too long and the kick can be blocked. The defense sometimes sends everyone: a fake beats that. You can also drag the QB or tap the RB to go for it. In the last 30 seconds of a half you can kick a field goal on any down.`],
 ['D','DEFENSE',`When the other team has the ball the computer plays the drive. Turn on CALL YOUR DEFENSE in SETTINGS to pick a scheme before each drive. When you defend every snap (DEFENSE ONLY, or a friend online), slant your line to guess where the run is going.`]];
 /* v4.53 (#126 20): the newer controls get their cards too */
 C.push(['G','TAP THE GAP',`On an inside run, tap a gap between your linemen before the snap to pick the hole. The RUN box on the carrier snaps it.`],
  ['C','CHECK',`Before the snap, CHECK changes the play at the line: FLIP it to the other side, RUN or HOT, or SWAP TO one of the suggested plays. A check lasts one down.`],
  ['M','MOTION',`Before the snap, MOTION${K(' (OR PRESS M)')} sends your slot a few yards across. If a defender follows him, it is probably man; if the defense shifts, zone. Then CHECK > SWAP to the play that beats it.`],
  ['Y','CALL YOUR DEFENSE',`With CALL YOUR DEFENSE on (SETTINGS), you pick the scheme before each of their drives. AUTO is the computer's suggestion; the i on a card says what it stops and what beats it.`]);
 const tail=(where==='MENU'?'Settings are in MENU > SETTINGS.':'Settings are in SETTINGS.')+' Ranked: <button type="button" class="hpl" data-rk="how">How ranked works</button>.'+   /* v5.17 (#255 B) */' What the game keeps and sends: <a class="pvl" href="privacy.html" target="_blank" rel="noopener">Privacy</a>.'+(typeof n3CanOffer==='function'&&n3CanOffer()?' '+N3.label+' (on a computer), the 3D field: '+hmEsc(N3_CREDIT):'');   /* v5.45 (#353): the 3D credit line */ /* already in sentence case (sc would lower MORE) */
 return`<div class="hpcs">${C.map(c=>`<div class="hpc"><i class="hpi" aria-hidden="true">${c[0]}</i><h4>${c[1]}</h4><p>${sc(c[2])}</p></div>`).join('')}</div><p class="hpn">${tail}</p>${keyOn()?'<p class="hpn hpk">P pass snap · R run · 1-5 quick throw · B bullet · C play call · K punt · F field goal · up/down or W/S steer · space or shift juke · M mute</p>':''}`}
/* v5.68 (#413): NEW's controls, written once: this list is in HOW TO PLAY and on the card before the first NEW game (n3.js). Each row: letter, title, words (HTML). */
function hpNew(){const g=(()=>{try{return PPNEW.glyphs.slice()}catch(e){return['X','Y','B','A','RB']}})(),L=g.slice(0,-1).join(', ')+' or '+g[g.length-1],t=n3Touch();
 return(t?[['S','Snap','Tap SNAP, or drag back from the QB and let go. It works while the men are still walking up.'],
   ['T','Throw',(n3Pass()==='PULL'?'<b>PULL:</b> press on the QB or the right side and drag away from where the ball should go; let go to throw (short is a bullet, far is a lob).':`<b>BUTTONS:</b> tap ${L} for a bullet, hold it for a lob; the tags show the same letters.`)+' You can also tap a receiver\'s tag.'],
   ['M','Move and run','Drag on the left side to move the QB and steer the runner. Tap the right side to juke.'],
   ['C','Choices','THROWS (under CAMERA, or in SETTINGS): BY CAMERA uses PULL with the SIDE and CLASSIC cameras and BUTTONS behind the QB, or lock PULL or BUTTONS.']]
  :[['K','Keyboard','Space snaps. 1 to 5 throw to that receiver (Shift for a lob); before the snap they change his route. Arrows or WASD move the QB, then steer the runner. Space or J jukes. V turns the camera.'],
   ['T','Mouse','Click a receiver\'s tag to throw to him, or drag to aim a lob where you let go.']])
 .concat([['P','Controller',`A snaps. X makes it a run, B opens the plays, Y kicks on 4th down. D-pad left or right swaps the play, up or down opens CHECK. Hold RB and press a receiver's button (LB for the back) to change his route. Then ${L} throw to that receiver: tap for a bullet, hold to lock on, hold RT as you let go for a lob, double-tap for a pump fake. The left stick moves and steers, A jukes on a run. A goes on after a result. START is the menu.`],
  ['F','Kicks','Kicks use the 2D field, as in CLASSIC.']])}
const hpNewHtml=()=>{try{return n3CanOffer()?`<h4>${N3.label}: THE CONTROLS</h4><div class="hpcs">${hpNew().map(c=>`<div class="hpc"><i class="hpi" aria-hidden="true">${c[0]}</i><h4>${c[1].toUpperCase()}</h4><p>${c[2]}</p></div>`).join('')}</div>`:''}catch(e){return''}};
const HP_TAIL=`<h4>ON A PHONE</h4><p>${sc(`HOLD YOUR PHONE SIDEWAYS. IF THE GAME ASKS YOU TO TURN IT AND NOTHING HAPPENS, TURN OFF THE ROTATION LOCK IN CONTROL CENTER.`)}</p>
<h4>LINKED LEAGUE</h4><p>${sc(`A LINKED LEAGUE IS A LEAGUE YOUR COMMISSIONER RUNS FOR SEVERAL FRIENDS. MY LEAGUES, JOIN LEAGUE: TYPE THE 5-DIGIT CODE (OLDER LEAGUES: 6 LETTERS AND DIGITS), PICK AN OPEN TEAM.`)}</p>
<p>${sc(`PLAY YOUR GAME AS USUAL. WHEN IT ENDS THE RESULT IS SENT TO THE COMMISSIONER. NO CONNECTION: IT WAITS ON YOUR DEVICE AND IS SENT LATER. THE LEAGUE MOVES ON WHEN THE COMMISSIONER MOVES IT, AND HIS RESULT IS THE REAL ONE.`)}</p>
<p>${sc(`UPGRADES YOU BUY GO TO YOUR TEAM IN THE CLOUD. LEAVE LEAGUE FREES YOUR TEAM AND KEEPS THE LEAGUE ON THIS DEVICE AS A LOCAL LEAGUE.`)}</p>`;
const HP_TEXT=()=>`<div class="hph"><h1 class="mh">HOW TO PLAY</h1><button class="btn" data-hp="close">CLOSE</button></div><div class="hpt">${hpCards('MENU')}${hpNewHtml()}${HP_TAIL}</div>`;
function hpPanel(){let e=$('hp');
 if(!e){e=scrOvMake('hp');   /* v4.89 (#205) */
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();hpClose()}}); /* keys typed here never reach the game */
  e.addEventListener('click',x=>{if(x.target.closest&&x.target.closest('[data-hp=close]'))hpClose()});
 }
 e.innerHTML=HP_TEXT();   /* each time: the words follow THROWS and the device */
 return e}
function hpOpen(fromMenu){if(HP.on||PC.on||XP.on)return;if(fromMenu!==true&&(!G||G.mode!=='presnap'))return;try{usgScr('how to play')}catch(e){} /* from the HOW TO PLAY tab it opens over the home screen and touches no game state */

 try{const e=hpPanel();stSync();HP.on=true;scrOvShow('hp');document.body.classList.toggle('hpon',!!(typeof G!=='undefined'&&G&&GMD))}catch(x){HP.on=false}}   /* v4.37 (owner): HOW TO PLAY from the game menu hides the game's buttons (body.hpon) */
function hpClose(){if(!HP.on)return;HP.on=false;try{document.body.classList.remove('hpon')}catch(x){}try{scrOvHide('hp')}catch(x){}}   /* v4.89 (#205) */
