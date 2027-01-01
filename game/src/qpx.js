/* ---------- v5.85 (#540: #525 ONE DRIVE, #522 COACH ONLY, #523 READ THE COVERAGE): the screens for three Gameplay drops. One name (#527): QPX.
   ONE DRIVE (od.js) and QB: ME / COACH ONLY (penew.js, the pack's own QB) are two rows on SCRIMMAGE > MORE; nothing on HOME, nothing in RANKED, leagues or online (#537).
     QPX.P, QPX.save()  the two choices (SCRIMMAGE > OPTIONS, qpt.js)      QPX.best()  the best ONE DRIVE in words
     QPX.exh(EXH)      what a quick game carries: EXH.od, EXH.coach (xh.js xhGo, scr.js PLAY AGAIN)
   The QUIZ (qz.js) is a door of the TRAINING ROOM (htp.js); it runs on PRACTICE's reps (trn.js): QPX.quizGo(), QPX.quizOn(), QPX.quizEnd(kind, gain). ---------- */
const QPX=(()=>{
 const KEY='pixelPigskin.qpx';let P={od:0,co:0};
 try{const o=JSON.parse(lsGet(KEY)||'null');if(o&&o.v===1)P={od:o.od?1:0,co:o.co?1:0}}catch(e){/*fine: storage*/}
 const save=()=>lsSet(KEY,JSON.stringify({v:1,od:P.od,co:P.co}));
 /* the best ONE DRIVE, while it is picked */
 const best=()=>{const b=P.od&&OD.best();return b&&b.won?`Your best: won with ${b.left} s left`:''};
 const exh=x=>{x.od=P.od;x.coach=P.co&&x.eng==='new'?1:0;return x};
 /* the start of a quick game takes what its EXH carries; every other game (RANKED, DAILY, TRAINING ROOM, leagues, online) has neither */
 onGameStart('quick',{before(c){const x=c.qx=EXH;c.qok=!!(x&&!(typeof OL!=='undefined'&&OL.on));if(c.qok&&x.od)OD.arm()},after(c){const x=c.qx;if(c.qok&&x.coach&&G&&G.exh&&G.eng==='new')G.coach=1;body()}});
 {const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);if(r&&G&&G.coach)r.coach=true;return r}}
 /* with COACH ONLY the throw controls have nothing to do: the pads stay away */
 function body(){try{const a=$('app');a.classList.toggle('qpco',!!(G&&G.coach));if(!Q)a.classList.remove('qpqz')}catch(e){quiet('qpx:body',e)}}
 {const g0=gameReset;gameReset=function(){const r=g0.apply(this,arguments);body();return r}}
 /* ---- ONE DRIVE: the end screen ---- */
 const WHY={td:'Touchdown!',fg:'A field goal wasn\'t enough. You needed a touchdown.',lost:'They got the ball back before you scored.',score:'They took the ball and scored.',time:'Time ran out before you scored.'};
 function odEnd(r){const go=()=>odShow(r);try{showBanner(r.won?'YOU DID IT!':'DRIVE OVER',r.won?'TOUCHDOWN':String(WHY[r.why]||'').toUpperCase(),1.6,go,r.won?'#ffd400':null)}catch(e){go()}}
 function odShow(r){if(!G)return;const o=G.opp,x={o,home:G.home,first:'me',psty:G.psty||null,eng:G.eng||null,coach:G.coach||0,od:1},b=r.best;G.mode='over';
  $('post').innerHTML=`<div class="sm">ONE DRIVE${n3Game()?' · '+N3.label:''}</div><h1 class="${r.won?'win':'lose'}" style="font-size:2em;${r.won?'color:var(--c-good);text-shadow:none':''}">${r.won?'WON!':'LOST'}</h1><div class="qpsc">${hmEsc(S.name)} ${G.me} - ${G.op} ${hmEsc(o.name)}</div>
  <p class="qpwy">${hmEsc(WHY[r.why]||'')}</p><p class="qpst"><b>${r.left} s</b> left · <b>${r.plays}</b> play${r.plays===1?'':'s'}</p><p class="sm">${b?(b.won?`Your best: won with ${b.left} s left, in ${b.plays} play${b.plays===1?'':'s'}`:'No win yet'):''}</p>
  <div class="row pagn"><button class="btn" id="qpAgain">AGAIN</button><button class="btn alt" id="qpHome">HOME</button></div>`;
  try{if(r.won)musFan('win')}catch(e){quiet('qpx:odShow',e)}
  $('qpAgain').onclick=()=>n3Start(()=>{x.eng=n3Eng();if(x.eng!=='new')x.coach=0;EXH=x;startGame()});$('qpHome').onclick=()=>{XH.fromHome=1;xhLeave()};show('post')}
 OD.onEnd=odEnd;
 /* ---- READ THE COVERAGE ---- */
 let Q=null;   /* {step, run, best, r: the round, ph: name | throw | play | done, say, keep: PRACTICE's own choices} */
 const NUM=['1','2','3','4','5'];
 /* v6.59 (#838, 2): on GRIDIRON the men carry X, Y, A, B, RB on a touch screen or with a controller: so do the answers and the words */
 const mk=i=>{try{if(Q&&Q.eng)return String(n3Glyphs()[n3KeyT(i)]||NUM[i]);const g=gpLabel(i);return g?g[0]:NUM[i]}catch(e){return NUM[i]}};
 function quizGo(){TRN.from='hp';const k=Q?Q.keep:{play:TRN.play,def:TRN.def,vary:TRN.vary,spot:TRN.spot,flip:TRN.flip};
  /* v5.93 (#589): on the ENGINE setting, as PRACTICE: STADIUM loads its pack first; its questions are its own (qz.js THS), measured on SIM at level 5 with VARY OFF */
  const go=e=>{Q={step:1,run:0,r:null,ph:'',say:'',keep:k,eng:e==='new'?'new':null};deal();trnClose();trnRun(Q.eng);if(!G){quizOff();return}S.dfx='advanced';if(Q.eng)S.diff=5;lineUp()};
  if(n3Pick()==='new'&&n3CanOffer())n3Start(()=>go(n3Eng()));else go(null)}
 {const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);if(r&&Q&&Q.eng){r.style='sim';r.learn=null;r.opts=Object.assign({},r.opts,{style:'sim'})}return r}}
 function deal(){Q.r=Q.eng?QZ.next(Q.step,Q.eng):QZ.next(Q.step);Q.mine='';Q.ph='name';Q.say='';const t=Q.r.throw;Object.assign(TRN,{play:t?t.play:'SUG',def:Q.r.def.id,vary:false,spot:'25',flip:false})}
 function lineUp(){try{$('app').classList.add('qpqz')}catch(e){quiet('qpx:lineUp',e)}trnAgain();draw()}
 function quizOff(){if(!Q)return;Object.assign(TRN,Q.keep);trnSave();Q=null;try{$('app').classList.remove('qpqz');const e=$('qpqz');if(e)e.remove()}catch(e){quiet('qpx:quizOff',e)}}
 function right(ok){if(ok){Q.run++;QZ.streak(Q.run)}else Q.run=0;Q.step=Q.run>=8?3:Q.run>=3?2:ok?Q.step:Math.max(1,Q.step-1)}
 function draw(){let e=$('qpqz');if(!Q||!G||!G.trn){if(e)e.remove();return}if(!e){e=document.createElement('div');e.id='qpqz';e.setAttribute('role','dialog');e.setAttribute('aria-label','Read the coverage');$('app').appendChild(e)}
  e.classList.toggle('lk',Q.ph!=='try');e.classList.toggle('end',Q.ph==='done');e.classList.toggle('try',Q.ph==='try');e.classList.toggle('row5',Q.ph==='throw'&&!!Q.eng&&n3Bh(N3.cam));   /* v5.93: also while the picked throw runs: a tap then threw to somebody else */const r=Q.r,b=(a,v,t,y)=>`<button type="button" class="btn ${y?'':'alt'}" data-qpz="${a}" data-v="${hmEsc(v)}">${t}</button>`;
  const top=`<div class="qpt">STREAK ${Q.run} · STEP ${Q.step}</div>`;let h='';
  if(Q.ph==='name')h=`<div class="qpmr"><b>What is it?</b><button type="button" class="btn alt" data-qpz="mo"${QZ.motion.can(r)?'':' disabled'}>MOTION</button></div>${r.name.choices.map(c=>b('nm',c,c)).join('')}`;
  else if(Q.ph==='throw')h=`<b>${Q.ok?'Right':'No'}: ${hmEsc(Q.as||r.name.answer)}. <br>Who will be open?</b><div class="qpn">${NUM.map((n,i)=>b('th',i,mk(i))).join('')}</div>`;
  else if(Q.ph==='done')h=`<b>${hmEsc(Q.r.def.name)}</b><p>${hmEsc(Q.say)}</p>${Q.mine?`<p class="qpmy">You: ${hmEsc(Q.mine)}</p>`:''}<div class="qpe3">${rplHas()?b('wa','','WATCH AGAIN'):''}${Q.r.throw?b('ty','','TRY IT MYSELF'):''}${b('nx','','NEXT',1)}</div>`;
  else if(Q.ph==='try')h='';
  e.innerHTML=`<div class="qpp">${h?top+h:''}<button type="button" class="btn alt qpx" data-qpz="off">DONE</button></div>`;try{trnTop()}catch(x){quiet('qpx:draw',x)}}
 function pick(a,v){if(!Q||!G)return;
  if(a==='nm'&&Q.ph==='name'){const w=QZ.nameIt(Q.r,v);right(w.right);Q.ok=w.right;Q.as=w.as;Q.say=w.why;Q.ph=Q.r.throw?'throw':'done';draw()}
  else if(a==='th'&&Q.ph==='throw'){const w=QZ.pickThrow(Q.r,+v);if(!w.right){Q.run=0}else if(Q.ok)right(true);Q.say=num(w.why);Q.rt=w.right;Q.ph='play';Q.to=+v;draw();qzSnap()}
  else if(a==='mo')motion();
  else if(a==='nx'&&Q.ph==='done'){deal();lineUp()}
  /* v5.93 (#589, owner: 'have replay option ... also a try it button, so can run it yourself') the same play against the same defense, his throw; the streak doesn't change */
  else if(a==='wa'&&Q.ph==='done')rplOpen();
  else if(a==='ty'&&Q.ph==='done'){Q.ph='try';Q.t=0;Q.thr=0;trnAgain(true);draw()}}
 /* v5.99 (#620): MOTION while it asks for the coverage: the button, key M, RB on a controller; he may run it again. The first time a line on the field says what it is for. Greyed while he jogs and on GRIDIRON until the pack shows it (qz.js mCan) */
 const MK='pixelPigskin.qzMo';
 function motion(){if(!Q||Q.ph!=='name'||!QZ.motion.can(Q.r))return false;const r=Q.r;if(!QZ.motion.go(r))return false;try{lsSet(MK,'1')}catch(e){/*fine: storage*/}moGrey();const w=setInterval(()=>{if(QZ.motion.busy())return;clearInterval(w);if(Q&&Q.r===r)moGrey()},150);return true}
 /* an answer while the man still jogs: the snap waits for him */
 function qzSnap(){if(!Q||Q.ph!=='play'||!G||G.mode!=='presnap')return;if(QZ.motion.busy()){setTimeout(qzSnap,60);return}snap('pass')}
 function moGrey(){const b=document.querySelector('#qpqz [data-qpz=mo]');if(b)b.disabled=!QZ.motion.can(Q.r)}
 {const m0=motGo;motGo=function(){if(Q){motion();return true}return m0.apply(this,arguments)}}   /* the game's own motion never runs in the quiz */
 /* the play runs with the throw the player picked, at the time the rounds were measured (PIXEL 1.6 s, GRIDIRON 2.1 s) */
 {const g0=gameStep;gameStep=function(dt){const r=g0.apply(this,arguments);try{if(Q&&Q.eng&&Q.ph==='play'&&!Q.thr&&G&&G.mode==='live'&&PEN.p&&PEN.p.state.t>=2.1){Q.thr=1;PEN.acts.push({t:'THROW',target:n3KeyT(Q.to)})}   /* STADIUM: the engine's own clock */
  if(Q&&!Q.eng&&Q.ph==='play'&&G&&G.mode==='live'&&G.play&&G.play.phase==='back'&&!Q.thr){Q.t=(Q.t||0)+(+dt||0);if(Q.t>=1.6){Q.thr=1;throwTo(G.recs[Q.to])}}}catch(e){quiet('qpx:gameStep',e)}return r}}
 /* v5.88 (#555 11): the words use the numbers on the buttons, and a right pick that still went wrong says so kindly */
 const num=t=>t.replace(/\b(WR1|WR2|WR3|RB|TE)'s/g,m=>{const t=mk(QZ.SLOT.indexOf(m.slice(0,-2)));return(/^\d$/.test(t)?'number ':'')+t+"'s"});
 const told=t=>Q.rt&&/intercept/i.test(t)?'Good read, bad luck: this one was picked off. ':Q.rt&&/incomplete|sack/i.test(t)?'Good read, it just didn\'t connect this time. ':t;
 function quizEnd(tips){if(!Q)return false;Q.t=0;Q.thr=0;if(Q.ph==='try'){const t=tips&&tips[0]||'';Q.mine=t.charAt(0)+t.slice(1).toLowerCase();Q.ph='done';draw();return true}Q.say=told(tips&&tips[0]?tips[0].charAt(0)+tips[0].slice(1).toLowerCase()+' ':'')+Q.say;Q.ph='done';draw();return true}
 {const b0=trnBar;trnBar=function(tips){if(quizEnd(tips))return;return b0.apply(this,arguments)}}
 {const l0=trnLeave;trnLeave=function(){quizOff();return l0.apply(this,arguments)}}{const c0=trnCleanup;trnCleanup=function(){if(Q&&!(G&&G.trn))quizOff();return c0.apply(this,arguments)}}
 {const t0=trnTop;trnTop=function(){const r=t0.apply(this,arguments);if(Q){const e=$('trnt');if(e)e.textContent=Q.ph==='name'?QZ.motion.can(Q.r)&&!lsGet(MK)?'Send a man in motion and watch who follows.':'READ THE COVERAGE':'It is '+Q.r.def.name}return r}}   /* never the answer before the pick */
 document.addEventListener('click',e=>{try{const t=e.target.closest&&e.target.closest('[data-qpx],[data-qpz]');if(!t)return;
  if(t.dataset.qpx){P[t.dataset.qpx]=+t.dataset.v;save();renderHome();const b=document.querySelector(`#qproot [data-qpx="${t.dataset.qpx}"][data-v="${t.dataset.v}"]`);if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}return}
  const a=t.dataset.qpz;if(a==='go')quizGo();else if(a==='off')trnLeave();else pick(a,t.dataset.v)}catch(x){quiet('qpx:on click',x)}});
 return{best,save,exh,panel:()=>{if(!Q||Q.ph==='try'||Q.ph==='play'||GPZ.on||document.body.classList.contains('rplon'))return null;return $('qpqz')},quizOn:()=>Q,asks:()=>!!Q&&Q.ph!=='try',P}})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{OD,QZ,QPX})}catch(e){quiet('qpx:start',e)}})}catch(e){quiet('qpx:start',e)}
