/* ---------- v5.14 (#245) RANKED, version 1. Design: claude/pixel-pigskin-prompt-ranked-v1.md ----------
   One rating on this phone (pixelPigskin.ranked = {v:1, r: null before placement, hist: last games newest first}). No cloud, no leaderboard.
   RATING = LEVEL x 100: rating 437 plays the level 4 bot with every difficulty term (DK, df.js) moved .37 of the way to level 5. Floor 100, no ceiling:
   above 1000 the bot is level 10 and its team's offense and defense go up .5 for every 100 points.
   PLACEMENT: the first game is at rating 200 (level 2); it places you at 200 + 5 x margin (margin -20..+20), so 100..300.
   A GAME: margin m (-20..+20, no ties); s = .6 + .4 m/20 on a win, .4 - .4 |m|/20 on a loss; change = round(K (s - .5)); K up 80 -> 40 from rating 100 to 1000,
   K down 40 -> 60 (flat beyond). FORFEIT = a loss by 20.
   THE GAME: SCRIMMAGE's throwaway league (xhGo) with fixed settings: both teams flat 5, no upgrades, 90 s quarters, the player's own playbook, offense
   only (no CALL YOUR DEFENSE), game speed 3 + .4 (rating/100 - 1) between 3 and 5, sudden-death overtime again and again until someone scores,
   no credits, no league touched. A game in progress is kept (the throwaway league in pixelPigskin.rkS, the snapshot in pixelPigskin.g.ranked, gs.js)
   for RESUME; a snapshot that can't be resumed is dropped and not counted. */
const RK_KEY='pixelPigskin.ranked',RKS_KEY='pixelPigskin.rkS',RK_ID='ranked';
const RK_RANKS=[['COPPER','#d9714a','#8f3a1c'],['BRONZE','#b48a4e','#6b4f22'],['SILVER','#c8ccd2','#7d838c'],['GOLD','#f2c230','#a07c10'],['PLATINUM','#dfe6ee','#8fa3b5'],
 ['EMERALD','#2fbf71','#137a45'],['DIAMOND','#8fe3ff','#3b9fc4'],['ALL-PRO','#3b6cff','#1d3a9e'],['LEGEND','#b04cff','#6a1fa8'],['HALL OF FAME','#ffd84a','#9c6b00']];
const RKD={st:null,arm:null};
function rkLoad(){if(RKD.st)return RKD.st;let o=null;try{o=JSON.parse(lsGet(RK_KEY)||'null')}catch(e){o=null}
 if(!o||o.v!==1||!(o.r===null||(typeof o.r==='number'&&isFinite(o.r)))||!Array.isArray(o.hist))o={v:1,r:null,hist:[]};
 if(!(o.g>=0&&Number.isInteger(o.g)))o.g=o.r==null?0:Math.max(1,o.hist.length);   /* v5.16: ranked games played (the account rating compares it); a v5.14 rating counts its history */
 RKD.st=o;return o}
function rkSave(){try{lsSet(RK_KEY,JSON.stringify(RKD.st))}catch(e){/*fine: storage*/}}
const rkRankIx=r=>r==null?-1:clamp(Math.floor(r/100)-1,0,9);
const rkRankName=r=>r==null?'PLACEMENT':RK_RANKS[rkRankIx(r)][0];
const rkLevel=r=>clamp(r/100,1,10);   /* the bot level as a number (4.37) */
const rkSpeed=r=>clamp(3+.4*(r/100-1),3,5);   /* the game speed curve (also normal games: spdLevel) */
const rkBoost=r=>r>1000?.5*(r-1000)/100:0;
function rkK(r,win){const t=clamp((r-100)/900,0,1);return win?80-40*t:40+20*t}
/* v5.25 (#286, owner: close wins worth more): a WIN goes from the win-by-1 value to the win-by-20 value at that rating (straight line in the margin);
   both come from the anchors below, a straight line in the rating between them, flat above 1000. LOSSES unchanged (rkK down curve). */
const RK_WIN=[[100,20,40],[500,15,31],[800,12,27],[1000,6,20]];
function rkWin(r,m){const A=RK_WIN;let a=A[0],b=A[0];if(r>=A[A.length-1][0])a=b=A[A.length-1];else for(let i=1;i<A.length;i++)if(r<=A[i][0]){a=A[i-1];b=A[i];break}
 const t=b[0]===a[0]?0:clamp((r-a[0])/(b[0]-a[0]),0,1),w1=a[1]+(b[1]-a[1])*t,w20=a[2]+(b[2]-a[2])*t;return Math.round(w1+(w20-w1)*(clamp(m,1,20)-1)/19)}
function rkDelta(r,me,op){const m=clamp(me-op,-20,20);if(m>0)return rkWin(r,m);const s=.4-.4*Math.abs(m)/20;return Math.round(rkK(r,false)*(s-.5))}
const rkPlace=(me,op)=>Math.max(100,200+5*clamp(me-op,-20,20));
/* the result of one game (or a forfeit): the new rating, history, and what the post screen says */
/* what other files do with it: the ONE list, see partList in p2.js. c = {me, op, how} and, after, a = what is returned */
const RKRES=partList(['board',   /* wl.js   before: games played before this one */
 'season',   /* sea.js   the season's best rank; no season change in the middle */
 'stats',    /* rks.js   the career numbers */
 'career',   /* rkc.js   wins, streak, best win, RANK PROTECTED (it may change a.r1) */
 'history',  /* rkl.js   the peak */
 'send']);   /* fd.js    after, first of all: the result goes to the account */
const onRankedResult=(name,part)=>RKRES.add(name,part);
function rkApply(me,op,how){LVE.counted('rk');const c={me,op,how};try{RKRES.before(c);c.a=rkApplyCore(me,op,how);RKRES.after(c)}finally{RKRES.done(c)}return c.a}
function rkApplyCore(me,op,how){const st=rkLoad(),r0=st.r,pl=r0==null,r1=pl?rkPlace(me,op):Math.max(100,r0+rkDelta(r0,me,op)),lv=pl?2:rkLevel(r0);
 st.r=r1;st.g=(st.g|0)+1;st.hist.unshift({me,op,lv:Math.round(lv*100)/100,d:pl?null:r1-r0,r:r1,pl:pl?1:0,ff:how==='ff'?1:0,t:Date.now()});st.hist=st.hist.slice(0,20);rkSave();
 return{r0,r1,pl,lv,up:!pl&&rkRankIx(r1)>rkRankIx(r0),down:!pl&&rkRankIx(r1)<rkRankIx(r0)}}
let rkBadge;   /* rkb.js draws the badges */
/* ---- a game in progress ---- */
function rkSaved(){try{const t=lsGet(RKS_KEY);if(!t)return null;const o=JSON.parse(t);return o&&o.v===1&&o.S&&o.rk?o:false}catch(e){return false}}
function rkDrop(){try{lsDel(RKS_KEY)}catch(e){/*fine: storage*/}try{lsDel(GSK+RK_ID)}catch(e){/*fine: storage*/}}
function rkCanResume(){const o=rkSaved();if(!o)return false;try{const p0=S;S=o.S;const g=gsPeek(RK_ID);S=p0;return !!g&&g.exh}catch(e){return false}}
/* ---- start, resume, forfeit, leave ---- */
function rkGo(){const st=rkLoad();if(rkSaved())return;   /* one ranked game at a time */
 const r=st.r==null?200:st.r,lv=Math.floor(rkLevel(r)),rk={r,lv,frac:r<1000?rkLevel(r)-lv:0,boost:rkBoost(r),spd:rkSpeed(r),pl:st.r==null?1:0};
 const sv={q:XH.q,diff:XH.diff,site:XH.site,me:XH.me,opp:XH.opp};
 XH.q=90;XH.diff=lv;XH.site=true;XH.me=null;XH.opp=null;RKD.arm=rk;
 try{scrOvHide('rk');ttlHide();xhGo(true)}finally{RKD.arm=null;Object.assign(XH,sv)}}
onGameStart('ranked',{before(c){const rk=c.rk=RKD.arm;
 if(rk&&S&&S.sbx){S.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete S.ro;S.id=RK_ID;S.diff=rk.lv;S.qLen=90;
  if(EXH&&EXH.o){EXH.o.off=5+rk.boost;EXH.o.def=5+rk.boost}
  /* v5.28 (#299): a real coin toss in RANKED (an exhibition always gave the player the opening kick); the other team receives the 2nd half (secondHalf reads G.first), RESUME keeps G.first (gs.js) */
  if(EXH&&!(EXH.first==='me'||EXH.first==='opp'))EXH.first=LVE.start('rk',rk.pl?0:rk.r,()=>window.__RKFIRST==='me'||window.__RKFIRST==='opp'?window.__RKFIRST:Math.random()<.5?'me':'opp')}   /* window.__RKFIRST: tests only */
 },after(c){const rk=c.rk;LVE.started();
 if(rk&&G&&S&&S.id===RK_ID){G.rk=rk;G.label='RANKED';try{lsSet(RKS_KEY,JSON.stringify({v:1,S,rk}))}catch(e){/*fine: storage*/}}
 }});
function rkResume(){const o=rkSaved();if(!o)return;
 const p0=S;S=o.S;let g=null;try{g=gsPeek(RK_ID)}catch(e){g=false}
 if(!g||!g.exh){S=p0;rkDrop();rkOpen('That game could not be resumed. It does not count.');return}
 XH.prev=p0;scrOvHide('rk');ttlHide();resetSprites();gsResume();if(G){G.rk=o.rk;G.label='RANKED'}}
function rkForfeit(){if(!rkSaved())return;rkDrop();const a=rkApply(0,20,'ff');rkOpen('Forfeit: a loss by 20, '+(a.pl?'placed at '+a.r1:rkNum(a.r1-a.r0)+' points')+'.')}
/* back from a ranked game (the post screen, SAVE AND EXIT or FORFEIT on the leave panel): the real league comes back, the RANKED screen opens */
function rkLand(msg){try{gameReset()}catch(e){quiet('rk:rkLand',e)}if(S&&S.sbx){S=XH.prev;XH.prev=null}XH.cache={};show('menu');rkOpen(msg)}
/* ---- RANKED and KNOCKOUT (rkOf, df.js) ---- */
/* ---- no ties: a tie at the end of regulation or of an overtime goes to another sudden-death overtime ---- */
{const e0=endGame;endGame=function(){if(rkOf()&&!OL.on&&G.me===G.op){rkOT();return}return e0.apply(this,arguments)}}
function rkOT(){G.ot=true;G.rkOt=(G.rkOt||0)+1;G.clock=60;G.los=25;G.down=1;G.fd=35;G.bd=0;G.rev=null;formation();
 showBanner(G.rkOt>1?'OVERTIME '+G.rkOt:'OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. YOU GET THE BALL AT YOUR 25.\n1:00 ON THE CLOCK. STILL TIED: ANOTHER OVERTIME.',4,setPresnap,'#ffd400')}
{const t0=timeUp;timeUp=function(){if(rkOf()&&G.me===G.op){rkOT();return}return t0.apply(this,arguments)}}
/* ---- offense only, the rating's speed ---- */
{const d0=dcIsOn;dcIsOn=function(){if(rkOf())return false;return d0.apply(this,arguments)}}
{const s0=gameSpeed;gameSpeed=function(){if(rkOf())return spdMulAt(rkOf().spd);return s0.apply(this,arguments)}}
/* ---- the end of a ranked game: the rating moves once, then the post screen says how ---- */
onEndShow('ranked',{before(c){const d=c.d;if(!(G&&G.rk&&d&&d.exh))return;c.rk=1;if(!G.rkDone){G.rkDone=rkApply(d.gm,d.go,'game');rkDrop()}},
 after(c){if(!c.rk)return;const a=G.rkDone;
 $('post').innerHTML=`<div class="rkpost">${RKP.result(a)}</div><p>${sc(`PASSING ${G.st.comp}/${G.st.att} FOR ${G.st.pyd} YDS · RUSHING ${G.st.ryd} YDS · TURNOVERS ${G.st.to}`)}</p>
 <div class="row"><button class="btn alt" id="bBox">GAME STATS</button><button class="btn" id="bRkBack">RANKED</button></div>`;
 $('bBox').onclick=()=>GST.open(GST.now());
 $('bRkBack').onclick=()=>rkLand();show('post');RKP.upSoon(a)}});
/* ---- the leave box in a ranked game (ex.js): SAVE AND LEAVE (resume later) or forfeit (a loss by 20), which asks once more ---- */
XPK.push(()=>G&&G.rk?{b:['SAVE AND LEAVE','data-rkx="save"'],link:LVE.free(G)?[LVE.LINK,'data-rkx="free"']:['Forfeit, a loss by 20','data-rkx="ff"']}:null);
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rkx]');if(!b||!G||!G.rk)return;
 if(b.dataset.rkx==='save'){if(G.mode==='presnap')gsWrite();xpClose();rkLand('Saved. RESUME it when you are ready.')}
 else if(b.dataset.rkx==='free'){if(!LVE.free(G))return;rkDrop();xpClose();rkLand(LVE.SAY)}
 else if(b.dataset.rkx==='ff')RKP.askFf(()=>{rkDrop();const a=rkApply(0,20,'ff');xpClose();rkLand('Forfeit: a loss by 20, '+(a.pl?'placed at '+a.r1:rkNum(a.r1-a.r0)+' points')+'.')})}catch(x){quiet('rk:on click',x)}});
/* ---- the RANKED screen: rkl.js ---- */
function rkOpen(msg){styFresh();if(GSP.at('rk')){GSP.close();return}const e=scrOvMake('rk');e.innerHTML=RKP.html(msg);try{ttlHide()}catch(x){quiet('rk:rkOpen',x)}scrOvShow('rk');const b=e.querySelector('.stgo');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rk:rkOpen',x)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rk]');if(!b)return;const a=b.dataset.rk;
 if(a==='play')rkGo();else if(a==='resume')rkResume();else if(a==='ouni'){const r=rkLoad().r,q=RKP.foe(r==null?200:r);GSP.nextFoe('rk','rk:'+q.v.ix,q.b,q.f.u);rkOpen();const n=document.querySelector('#rk [data-rk=ouni]');if(n)n.focus({preventScroll:true})}else if(a==='home'){scrOvHide('rk');openHome()}}catch(x){quiet('rk:on click',x)}});
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKD,spdOfLevel,spdLevel,spdMulAt,gameSpeed:()=>gameSpeed(),DKnow:()=>DK(),dcIsOnNow:()=>dcIsOn(),endGameNow:()=>endGame(),gsWriteNow:()=>gsWrite(),xpOpenNow:()=>xpOpen(),rkLoad,rkSave,rkApply,rkDelta,rkPlace,rkGo,rkResume,rkForfeit,rkOpen,rkSaved,rkBadge,rkRankName,rkSpeed,rkLevel,rkK})}catch(e){quiet('rk:start',e)}})}catch(e){quiet('rk:start',e)}
