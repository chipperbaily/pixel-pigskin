/* ----- v3.40 FIRST FIVE MINUTES: PLAY NOW, the guided first drive, an easier first game -----
   Device keys (next to the tip counters 'pixelPigskin.hints'; never in a save, backup, cloud copy or report):
   pixelPigskin.tut = '1' once the tutorial was finished or skipped; pixelPigskin.fg = '1' once the first league game was played; pixelPigskin.fgq = '1' once "Want it harder?" was answered.
   SHOW TIPS AGAIN (hnReset) clears pixelPigskin.tut too. The guided drive is the EXHIBITION quick game with fixed choices (tutGo); its text sits in the field tip's place (the canvas tip is hidden while a step waits). */
const TUT_KEY='pixelPigskin.tut',FG_KEY='pixelPigskin.fg',FGQ_KEY='pixelPigskin.fgq';
const tuGet=k=>{try{return localStorage.getItem(k)==='1'}catch(e){return true}},tuSet=k=>{try{localStorage.setItem(k,'1')}catch(e){/*fine: storage*/}};
const TUT={on:false,step:0,soft:false,xp:0,done:false,ring:0};
const TU_STEPS=[
 ['pass',()=>tx('first.pass')],
 ['quick',()=>tx('first.quick')],
 ['run',()=>tx(styShows('runBtn')?'first.run.btn':'first.run')],
 ['call',()=>tx('first.call')],
 ['score',()=>''],
 ['xp',()=>tx('first.xp')]];
const tutDone=()=>tuGet(TUT_KEY);
const tutPlayNow=()=>{try{return !tutDone()&&rdVis().length===0&&!OL.on}catch(e){return false}};
/* v6.39 (#697): what he plays with now: a controller, the keys, a mouse or a finger. The hints say his buttons, and change when he picks up another */
const tuDev=()=>{try{if(GP.last&&gpPad())return'pad';if(TUT.key)return'key';return TUT.mouse||!TUT.ptr&&!matchMedia('(pointer:coarse)').matches?'mouse':'touch'}catch(e){return'touch'}};
addEventListener('pointerdown',e=>{TUT.ptr=1;TUT.key=0;TUT.mouse=e.pointerType==='mouse'},true);addEventListener('keydown',e=>{if(e.isTrusted)TUT.key=1},true);
const tuTx=k=>{const d=tuDev(),id={pass:'pass',quick:'quick',run:'run',call:'call',xp:'xp',pat:'pat',d4:'d4'}[k];if(d==='pad'||d==='key'){const w=tx('tut.'+d+'.'+(id==='quick'?'pass':id));if(w)return w}
 const w=k==='pat'?'Tap PLAY CALL, then KICK.':k==='d4'?'4th down: tap PLAY CALL. The yellow button is the suggested choice.':TU_STEPS.find(s=>s[0]===k)[1]();return d==='mouse'?w.replace(/\bTap\b/g,'Click').replace(/\btap\b/g,'click').replace(/, then swipe up or down to steer/,', then drag up or down to steer'):w};
const tuKey=()=>TU_STEPS[TUT.step]?TU_STEPS[TUT.step][0]:'';
/* the guided drive and the first league game play below the level setting (S.diff never changes): one level, or two at 5 and below, never under 1. The soft tutorial defense plays at level 1. */
const ezDrop=()=>{if(!G||!G.ez)return 0;if(TUT.on&&TUT.soft&&G.tut)return 9;const d=Math.round(S&&S.diff||5);return d<=5?2:1};
function tutGo(){
 if(OL.on)return;let from='home';try{if((typeof HP!=='undefined'&&HP.on)||(UI&&(UI.scr==='help'||(UI.scr==='menu'&&HOME.tab==='help'))))from='help'}catch(e){quiet('tu:tutGo',e)}try{ttlHide()}catch(e){quiet('tu:tutGo',e)}
 const keep={src:XH.src,me:XH.me,opp:XH.opp,diff:XH.diff,q:XH.q};
 XH.src='NFL';XH.me=0;XH.opp=1;let s=null;try{s=xhBuild()}catch(e){s=null}Object.assign(XH,keep);
 if(!s)return;
 s.r={qb:7,wr:7,rb:7,ol:7,def:7,k:7};s.qLen=90;
 const o=s.lg.teams[1];
 XH.prev=S;S=s;resetSprites();
 EXH={o:{name:o.name,off:3,def:3,col:o.col,uni:lgUni(o),id:o.id},home:true,first:'me',psty:null};
 Object.assign(TUT,{on:true,step:0,soft:true,xp:0,done:false,ring:0,from});   /* v4.68 (#151): leaving goes back to HOW TO PLAY or HOME */
 startGame();G.tut=1;G.ez=1}
/* moves the game reports (snap, throwAt, throwTo, openCalls) */
function tutMove(m){if(!TUT.on||!G||!G.tut)return;const k=tuKey();
 if(k==='pass'&&m==='drag'){TUT.ring=performance.now();TUT.step=1}
 else if((k==='quick'||k==='pass'&&/pad|key/.test(tuDev()))&&m==='tap'){TUT.step=2;TUT.ring=0}   /* a button or a key throws both ways at once: one lesson */
 else if(k==='run'&&m==='run')TUT.step=3;
 else if(k==='call'&&(m==='calls'||m==='snap'))TUT.step=4;
 tutDraw()}
function tutSkip(){if(!TUT.on)return;TUT.on=false;TUT.soft=false;tuSet(TUT_KEY);try{styEnsure()}catch(e){quiet('tu:tutSkip',e)}tutDraw()}
function tutEnd(){const first=TUE.wants();TUT.on=false;TUT.soft=false;TUT.done=!first;tuSet(TUT_KEY);try{styEnsure()}catch(e){quiet('tu:tutEnd',e)}tutDraw();if(first)TUE.open()}   /* v6.01: the first time YOU GOT IT! and his colors (tue.js) */
/* v5.78 (#468, owner: "make sure exit tutorial is big obvious button"): EXIT TUTORIAL stands in the top right corner, under the scoreboard, at every step, the opening show included (v5.83, #513: it moved from corner to corner). One tap: the tutorial is done, and the SCRIMMAGE set-up opens
   (or HOW TO PLAY, when it was started there), as LEAVE GAME does (ex.js xpLeave). Shown and hidden by ctl.js like the other game buttons */
function tutXBtn(){try{const on=!!(TUT.on&&G&&G.tut);let b=document.getElementById('tutx');if(!b){if(!on)return;b=document.createElement('button');b.type='button';b.id='tutx';b.className='bt';b.textContent='EXIT TUTORIAL';
  b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>{e.stopPropagation();if(TUT.on)xpLeave()});document.getElementById('app').appendChild(b)}
 if(b)b.classList.toggle('kk',!!on&&/^kick/.test(G.mode)&&G.mode!=='kickoff');   /* v6.76 (#913, 17): under the line about the wind */
 ctlWant('tutx',on)}catch(e){quiet('tu:tutXBtn',e)}}
/* "if any other kind of game has been played, clear quick game as if tutorial had been finished": any game that is not the tutorial counts, from its kickoff; and once at start-up for a phone that has played before (tutOld) */
function tutOther(){try{if(!G||G.tut||TUT.on||TUT.og===G)return;TUT.og=G;if(!tutDone())tuSet(TUT_KEY);if(!tuGet(FG_KEY))tuSet(FG_KEY);lsSet(QS_KEY,'1')}catch(e){quiet('tu:tutOther',e)}}
function tutOld(){try{const K='pixelPigskin.tutOld';if(localStorage.getItem(K)==='1')return;localStorage.setItem(K,'1');if(tutDone())return;
  const has=k=>{const v=localStorage.getItem(k);return!!v&&v.length>2},u=usgGet().g||{};
  if(rdVis().length||has('pixelPigskin.daily')||has('pixelPigskin.ranked')||Object.keys(u).some(m=>m!=='tutorial'&&u[m]&&u[m][0]>0)){tuSet(TUT_KEY);tuSet(FG_KEY);lsSet(QS_KEY,'1')}}catch(e){quiet('tu:tutOld',e)}}
try{queueMicrotask(tutOld)}catch(e){quiet('tu:start',e)}
/* called every frame from the game loop */
function tutTick(){
 tutOther();tutXBtn();
 const el=document.getElementById('tut');
 if(!TUT.on&&!TUT.done){if(el&&el.dataset.s)tutDraw();return}
 if(!G||!G.tut){if(TUT.on||TUT.done){TUT.on=false;TUT.done=false;tutDraw()}return}
 if(TUT.on){
  tuPass();
  const xp=(G.mode==='kickaim'&&G.ka&&G.ka.type==='xp')||(G.mode==='kick'&&G.kick&&G.kick.type==='xp')||G.pat;
  if((G.mode==='patchoice'||xp)&&TUT.step<5){TUT.step=5;TUT.soft=false;TUT.ring=0}
  if(TUT.step===5){if(xp)TUT.xp=1;else if(TUT.xp&&G.mode!=='patchoice'){tutEnd();return}}
 }
 tutDraw()}
/* v6.09 (#630 3): while he learns to throw, the suggested play is a pass (it could be DIVE or TOSS, where a tap on a receiver does nothing). And in the RUN lesson one with the back behind the QB, so that RUN is there. A play he picked himself stays. */
function tuPass(){try{if(G.mode!=='presnap'||G.poss!=='me'||!/^(pass|quick|run)$/.test(tuKey())||PC.on||cdSrc()!=='SUG')return;const p=callPlay(),rn=tuKey()==='run',bad=()=>rn&&!rbBack();if(!p||!p.run&&!bad())return;
 const ok=q=>q&&!q.run&&!q.pa&&!q.qp&&sitOk(q),L=sugTop3Sheet().filter(c=>ok(c.p)).map(c=>c.i);S.plays.forEach((q,i)=>{if(ok(q))L.push(i)});for(const i of L){cdSet(i);applyCall();if(!bad())break}}catch(e){quiet('tu:tuPass',e)}}
/* v3.46: the step on screen now: the taught steps, plus two helper steps that teach nothing new (4th down, the extra-point choice) */
const tuCur=()=>{if(!TUT.on||!G||!G.tut)return null;const k=tuKey();
 if(G.mode==='patchoice'&&!PC.on&&!GPZ.on&&!(GPL.on))return{k:'pat',t:tuTx('pat')};
 if(k==='xp')return G.mode==='kickaim'&&G.ka&&G.ka.type==='xp'?{k,t:tuTx(k)}:null;
 if(G.mode!=='presnap'||G.poss!=='me'||G.dfo||PC.on||GPZ.on)return null;
 if(G.down===4)return(GPL.on)?null:{k:'d4',t:tuTx('d4')};
 return k!=='score'?{k,t:tuTx(k)}:null};
const tuWait=()=>!!tuCur();
function tutDraw(){
 let el=document.getElementById('tut');
 if(!el){el=document.createElement('div');el.id='tut';el.className='tut';(document.getElementById('app')||document.body).appendChild(el);
  el.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tu]');if(!b)return;e.stopPropagation();const a=b.dataset.tu;
   if(a==='skip')tutSkip();else if(a==='fin'){TUT.done=false;tutDraw()}else if(a==='lg'){TUT.done=false;tutDraw();tutLeague()}})}
 let st='',html='';
 if(TUT.done&&G&&G.tut){st='ready';html=`<div class="tuc tur" role="dialog" aria-label="Tutorial done"><b>You're ready.</b><div class="row"><button class="btn alt" data-tu="fin">FINISH THIS GAME</button><button class="btn" data-tu="lg">START A LEAGUE</button></div></div>`}
 else if(tuWait()){const c=tuCur(),k=c.k,t=c.t;st=k;
  html=`<div class="tuh tuh-${k}" aria-hidden="true"${/pad|key/.test(tuDev())?' style="visibility:hidden"':''}><i></i></div><div class="tuc tus" role="status"><span class="tut-t">${t}</span></div>`}
 else if(TUT.on&&TUT.ring&&performance.now()-TUT.ring<3500&&G&&G.tut){st='ring';html=`<div class="tuc tus" role="status"><span class="tut-t">Green is open, yellow is tight, red is covered.</span></div>`}
 const dv=st?tuDev():'';if(el.dataset.s!==st||el.dataset.d!==dv){el.dataset.s=st;el.dataset.d=dv;el.innerHTML=html;el.classList.toggle('on',!!st)}
 if(st){try{const g=document.getElementById('gh'),b=g&&g.getBoundingClientRect();if(b&&b.height)el.style.setProperty('--tuy',Math.round(b.bottom+4)+'px')}catch(e){quiet('tu:tutDraw',e)}}   /* v3.46: just under the scoreboard */
 if(st&&st!=='ready'&&st!=='ring')tuPlace(el,st)}
/* the hand goes on the player it is about (canvas pixels to page pixels), the text in the field tip's place near the bottom of the field */
function tuPlace(el,k){try{
 const h=el.querySelector('.tuh');if(!h||!G)return;const r=cv.getBoundingClientRect(),fx=r.width/cv.width,fy=r.height/cv.height;
 let x=r.left+r.width/2,y=r.top+r.height/2;
 const at=e=>{x=r.left+sx(e.x)*fx;y=r.top+(sy(e.y)-FT+HR-6)*fy};   /* v6.09: the canvas starts at the field's top edge (ptc, p4-loop.js); the hand stood 57 px under the man on a phone */
 if(k==='pass')at(G.qb);else if(k==='quick')at(G.recs[0]);else if(k==='run'&&!styShows('runBtn'))at(G.recs[3]);
 if(k==='call'||k==='run'&&styShows('runBtn')||k==='d4'||k==='pat'){const b=document.getElementById(k==='run'?'bRun':'bPlay');if(b){const q=b.getBoundingClientRect();x=q.left+q.width/2;y=q.top+q.height/2}}
 h.style.left=Math.round(x)+'px';h.style.top=Math.round(y)+'px';
 const back=sx(G.los-4)<sx(G.los)?-1:1;h.style.setProperty('--bk',back*36+'px')}catch(e){quiet('tu:tuPlace',e)}}
function tutLeague(){try{if(S&&S.sbx)xhLeave()}catch(e){quiet('tu:tutLeague',e)}try{HOME.qk=null;if(!HOME.qk)hmQuickApply(true)}catch(e){quiet('tu:tutLeague',e)}hmOpen('new')}
/* the first league game: easier, then one question on the final screen */
/* v3.80: the first-game easing is for the first season only: a league simmed past its first season has no "(first game)" any more */
function fgSsn(){try{return S&&S.std?(+S.std.ssn||1):(+(S&&S.season)||1)}catch(e){return 1}}
function fgDue(){return!!(S&&(S.lg||S.std)&&!S.sbx&&!tuGet(FG_KEY)&&fgSsn()<=1)}
function fgStart(){if(G&&!G.exh&&!G.tut&&!OL.on&&!G.online&&fgDue()){G.ez=1;G.ezLg=1}}
/* v3.46: "Want it harder?" only after a win; after a loss by 14 or more "Want it easier?"; otherwise nothing. Either is asked once. */
/* v3.71: the level question after a blowout (it replaces the v3.46 first-game question; same buttons and look). The rules are df.js lvAdjAsk: a loss by 21+ (or two by 14+) asks "easier", a win by 21+ (or two by 14+) asks "harder"; one question every 3 hand-played games at most; two KEEP IT answers in a row stop it for the season; never in COACH style. Only hand-played league games reach this screen (simmed games never ask). */
function fgPost(){if(!G||G.exh||G.tut||OL.on||G.online||!S||S.sbx)return'';if(G.ezLg)tuSet(FG_KEY);
 let q='';try{S.adj=S.adj||{};q=lvAdjAsk(S.adj,(G.me|0)-(G.op|0),S.season|0,styCur(),DIFF0());save()}catch(e){q=''}
 if(q==='up')return`<div class="fgq" id="fgq"><span class="sm">Want it harder?</span><button class="btn xs alt" data-fg="keep">KEEP IT</button><button class="btn xs alt" data-fg="up">HARDER</button></div>`;
 if(q==='down')return`<div class="fgq" id="fgq"><span class="sm">Want it easier?</span><button class="btn xs alt" data-fg="keep">KEEP IT</button><button class="btn xs alt" data-fg="down">EASIER</button></div>`;
 return''}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-fg]');if(!b)return;tuSet(FGQ_KEY);
 if(S){S.adj=S.adj||{};lvAdjAnswer(S.adj,b.dataset.fg==='keep',S.season|0)}
 if(b.dataset.fg==='up'&&S){S.diff=clamp(Math.round(S.diff||5)+1,1,10);spdLevel(S.diff)}if(b.dataset.fg==='down'&&S){S.diff=clamp(Math.round(S.diff||5)-1,1,10);spdLevel(S.diff)}if(S)save();const q=document.getElementById('fgq');if(q)q.remove()}catch(x){quiet('tu:on click',x)}});
/* v3.71: "Level: PRO" on the GAME card opens SETTINGS on the league tab, where the level row is */
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-lvgo]');if(!b)return;GSP.open('lg')}catch(x){quiet('tu:on click',x)}});
