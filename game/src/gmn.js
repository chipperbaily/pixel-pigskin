/* ---------- v5.93 (#587 item 3, #591) THE GAME'S MENU: one wide sheet, the same in every game (picture: artboard 9 of Main's Dec 27 drawings). One name: GMN.
     GMN.html()     the sheet p4.js pzDraw shows: PAUSED and the score; ENGINE, LOOK, CAMERA, PASSING; RESUME, REPLAY, TIMEOUT, SETTINGS, HELP, LEAVE
     GMN.why()      why the engine can't be changed in this game ('' = it can)
   What can't be used now is greyed out, never gone, so nothing moves. LOOK, CAMERA and PASSING are STADIUM's.
   ENGINE changes from the next snap (between plays at once): the score, the clock and the drive are the same for both engines; only who plays the snap changes (pe.js). In QUICK PLAY it is also the setting for the next
   game; in a league it holds for this game. REPLAY plays the last play again and comes back to PAUSED. ---------- */
const GMN=(()=>{
const quiz=()=>{try{return !!QPX.quizOn()}catch(e){return false}};
function why(){const P=' on '+N3.old+'.';if(!G)return'';
 if(G.tut)return'The first game is played'+P;if(G.rk)return'RANKED is played'+P;if(G.daily)return'The DAILY CHALLENGE is played'+P;if(G.online||OL.on)return'Online games are played'+P;if(G.dfo)return'DEFENSE ONLY is played'+P;
 if(quiz())return'You can change the engine after the quiz.';if(G.coach)return'COACH ONLY needs '+N3.label+'.';if(S&&S.lnk)return'The league\'s setting decides the engine.';return''}
const cur=()=>G.ew||(n3Game()?'new':'classic');
const grp=(n,k,L,v,off)=>`<div class="gmr" role="group" aria-label="${n}"><span>${n}</span><div class="gmg" style="--n:${L.length}">${L.map(([a,t,x])=>`<button type="button" class="bt" data-gmn="${k}:${a}" aria-pressed="${a===v}"${off||x?' disabled':''}>${t}</button>`).join('')}</div></div>`;
function rows(){if(!n3CanOffer())return'';const e=cur(),w=why(),st=e==='new',cam=N3.v&&n3Game()?N3.cam:n3SetCam();
 return`<div class="gmrs">${grp('Engine','eng',[['classic',N3.old],['new',N3.label]],e,!!w)}${w?`<p class="gmw">${hmEsc(w)}</p>`:''}${grp('Look','look',[['spr','SPRITES'],['3d','3D',!N3.wgl]],st?n3Look():'',!st)}${grp('Camera','cam',[['classic','PIXEL VIEW'],['side','SIDE'],['behind','BEHIND']],st?cam:'',!st)}${n3Touch()?grp('Passing','thr',[['PULL','PULL'],['BUTTONS','BUTTONS']],st&&!G.coach?n3Pass():'',!st||!!G.coach):''}</div>`}
const canRpl=()=>{try{return rplHas()&&!HL.rp&&!/^(live|kick|kickaim)$/.test(G.mode)}catch(e){return false}};
function html(){const b=(k,t,off,x)=>`<button type="button" class="bt${k==='resume'?' p':''}" data-pz="${k}"${off?' disabled':''}${x||''}>${t}</button>`,to=!!(G.to&&!G.dfo&&!G.trn&&toIsOn());
 return`<div class="shp pzp gmn" role="dialog" aria-label="Paused"><div class="pzh"><b class="lab">PAUSED</b>${OL.on||G.online||G.dfo?'':`<span class="pzlv">${hmEsc('Level: '+lvNow())}</span>`}${pzScore()}</div>${DCN.note()}${rows()}<div class="gmb">${b('resume','RESUME')}${b('rpl','REPLAY',!canRpl(),' aria-label="Replay the last play"')}${to?b('to',`TIMEOUT (${G.to.me})`,!toCan(true)):''}${b('set','SETTINGS')}${b('help','HELP')}${b('leave','LEAVE',false,G.trn?' aria-label="Exit the training room"':' aria-label="Leave the game"')}</div></div>`}
/* the engine: asked for now, done at the next line-up */
function apply(){try{if(!G||!G.ew)return false;const v=G.ew;delete G.ew;if((v==='new')===n3Game()||why())return false;if(v==='new'&&!n3PackOk())return false;
  if(v==='new')G.eng='new';else{G.eng=null;n3Drop()}return true}catch(e){quiet('gmn:apply',e);return false}}
function lineUp(){if(G&&G.mode==='presnap'&&!G.pat&&apply()){formation();setPresnap()}}
function eng(v){if(!G||why()||cur()===v)return;const ok=()=>{if(!G||why())return;G.ew=v;if(G.exh)setSet('engine',v);lineUp();if(GPZ.on)redraw('eng:'+v)};
 if(v==='new'&&!n3PackOk()){pzClose();n3Load(no=>{if(!no)ok()})}else ok()}
function redraw(k){pzDraw();const f=k&&document.querySelector(`#gpz [data-gmn="${k}"]`);if(f)f.focus({preventScroll:true})}
{const s0=setPresnap;setPresnap=function(){if(G&&G.ew&&!G.pat&&!OL.on&&apply())formation();return s0.apply(this,arguments)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-gmn]');if(!b||b.disabled||!G)return;const[k,v]=b.dataset.gmn.split(':');
 if(k==='eng'){eng(v);return}if(k==='look')setSet('n3look',v);else if(k==='cam')n3Cam(v);else if(k==='thr')setSet('n3pass',v);redraw(k+':'+v)}catch(x){quiet('gmn:on click',x)}});
/* REPLAY from MENU: the sheet goes while the play runs, and comes back when it closes (CALL YOUR DEFENSE keeps waiting under it) */
function replay(){if(!canRpl())return;const d=GPZ.dc;GPZ.dc=null;pzClose();rplOpen();if(!HL.rp){GPZ.dc=d;pzOpen();return}RPL.from.pz=()=>{pzOpen();GPZ.dc=d;const f=document.querySelector('#gpz [data-pz=rpl]');if(f)f.focus({preventScroll:true})}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{GMN})}catch(e){quiet('gmn:start',e)}});
return{html,why,eng,replay,cur}})();
