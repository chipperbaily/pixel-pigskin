/* ---------- THE GAME'S MENU (v5.93 #587, #591; v5.99 by Art's drawing, ready\clean-5): one screen, the same in every game. One name: GMN.
     GMN.html()     what p4.js pzDraw shows: PAUSED and the score; RESUME, TIMEOUT, REPLAY, WHY?; PIXEL | GRIDIRON, Camera, 3D players, Throwing (v6.26, #656); SETTINGS, HOW TO PLAY, LEAVE
     GMN.why()      why the engine can't be changed in this game ('' = it can)
     GMN.eng(v)     'classic' or 'new' from the next snap (between plays at once): the score, the clock and the drive are the same for both engines; only who plays the snap changes (pe.js).
                    In a quick game it is also the setting for the next one; in a league it holds for this game.   GMN.cur()  the engine of this game, or the one asked for
   What can't be used now is greyed out, never gone, so nothing moves. REPLAY plays the last play again and comes back to PAUSED. ---------- */
const GMN=(()=>{
const quiz=()=>{try{return !!QPX.quizOn()}catch(e){return false}};
function why(){const P=' on '+N3.old+'.';if(!G)return'';
 if(G.tut)return'The first game is played'+P;if(G.rk)return'RANKED is played'+P;if(G.ko)return'KNOCKOUT stays on the one it began with.';if(G.daily)return'DAILY stays on the one it began with.';if(G.online||OL.on)return'Online games are played'+P;if(G.dfo)return'DEFENSE ONLY is played'+P;
 if(quiz())return'You can change the engine after the quiz.';if(G.coach)return'COACH ONLY needs '+N3.label+'.';if(S&&S.lnk)return'The league\'s setting decides the engine.';return''}
const cur=()=>G.ew||(n3Game()?'new':'classic');
const canRpl=()=>{try{return rplHas()&&!HL.rp&&!/^(live|kick|kickaim)$/.test(G.mode)}catch(e){return false}};
const ic=p=>`<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="3.4" aria-hidden="true">${p}</svg>`,RP=ic('<path d="M10 8A12 12 0 1 1 5 17M4 3V11H12"/><path d="M14 12L23 17.5L14 23Z"/>'),WH=ic('<path d="M10 12C10 3 24 3 24 11C24 17 17 16 17 23"/><path d="M17 28V32" stroke-width="4.4"/>');
/* one choice with arrows; off = the grey words */
const pick=(id,n,L,v,off)=>{const i=Math.max(0,L.findIndex(x=>x[0]===v)),to=d=>`${id}:${L[(i+d+L.length)%L.length][0]}`,a=d=>`<button type="button" class="sga" data-gmn="${to(d)}" data-gmd="${d}" aria-label="${n}: ${d<0?'back':'next'}">${STP.AR(d)}</button>`;
 return`<div class="sgt${off?' off':''}" role="group" aria-label="${n}"><span class="sgn">${n}</span><div class="sgc">${off?`<i class="sgx">${off}</i>`:`${a(-1)}<b class="sgv" role="status">${L[i][1]}</b>${a(1)}`}</div></div>`};
function html(){const w=why(),st=cur()==='new',to=!!(G.to&&!G.dfo&&!G.trn&&toIsOn()),n=to?G.to.me|0:0;
 const b=(k,t,off,i,x)=>`<button type="button" class="gmk" data-pz="${k}"${off?' disabled':''}${x||''}>${i}<b>${t}</b></button>`,f=(k,t,x)=>`<button type="button" class="kbt" data-pz="${k}"${x||''}>${t}</button>`;
 return`<div class="shp pzp gmn" role="dialog" aria-label="Paused"><div class="pzh"><h1>PAUSED</h1>${OL.on||G.online||G.dfo?'':`<span class="pzlv">${hmEsc(lvNow())}</span>`}${pzScore()}</div>${GPZ.off?'<p role="status" style="margin:0;padding:10px 12px;background:var(--c-ttlbtn);color:var(--c-dark);font-weight:700;font-size:18px;text-align:center">Your controller went off. Switch it on, then press RESUME.</p>':''}${DCN.note()}
 <div class="gm1"><button type="button" class="kgo" data-pz="resume">RESUME</button>${PRC.tune(1)?b('tune','TUNE',G.mode==='live','<svg width="30" height="26" viewBox="0 0 30 26" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M2 5H28M2 13H28M2 21H28"/><path d="M10 1V9M20 9V17M8 17V25" stroke-width="5"/></svg>',' aria-label="Tune the practice"'):b('to','TIMEOUT',!to||!toCan(true),`<span class="gmt" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i<n?'y':''}"></i>`).join('')}</span>`,` aria-label="Timeout, ${n} left"`)}${b('rpl','REPLAY',!canRpl(),RP,' aria-label="Replay the last play"')}${b('xpl','WHY?',!XPL.last(),WH,' aria-label="Why the last play ended like that"')}</div>
 ${n3CanOffer()||w?`<div class="gmx"><div class="egt" role="group" aria-label="The game">${[['classic',N3.old],['new',N3.label]].map(([k,n])=>`<button type="button" class="eg${k===cur()?' y':w?' no':''}" data-gmn="eg:${k}" aria-pressed="${k===cur()}"${w&&k!==cur()?' disabled':''}>${n}</button>`).join('')}</div>${st?pick('cam','Camera',[['classic','PIXEL VIEW'],['side','SIDE'],['behind','BEHIND'],...(CSTY.qb()?[['qb','QB']]:[])],n3CamNow())+(N3.wgl?pick('d3','3D players',[['spr','OFF'],['3d','ON']],n3Look()):'')+(n3Touch()&&!G.coach?pick('thr','Throwing',[['PULL','PULL'],['BUTTONS','BUTTONS']],n3Pass()):''):pick('bq','Camera',[['side','SIDE'],['behind','BEHIND QB']],bqPref()?'behind':'side')}</div>${w?`<p class="gmw">${hmEsc(w)}</p>`:''}`:''}
 <div class="gm3">${f('set','SETTINGS')}${f('help','HOW TO PLAY')}${trnFree()?'<button type="button" class="kbt lvp" data-pz="leave">LEAVE PRACTICE</button>':f('leave','LEAVE',G.trn?' aria-label="Leave the quiz"':' aria-label="Leave the game"')}</div></div>`}
/* the engine: asked for now, done at the next line-up */
function apply(){try{if(!G||!G.ew)return false;const v=G.ew;delete G.ew;if((v==='new')===n3Game()||why())return false;if(v==='new'&&!n3PackOk())return false;
  if(v==='new')G.eng='new';else{G.eng=null;n3Drop()}return true}catch(e){quiet('gmn:apply',e);return false}}
function lineUp(){if(G&&G.mode==='presnap'&&!G.pat&&apply()){formation();setPresnap()}}
function eng(v){if(!G||why()||cur()===v)return;const ok=()=>{if(!G||why())return;G.ew=v;if(G.exh)setSet('engine',v);lineUp();if(GPZ.on&&GPZ.v==='main')redraw('eg:'+v);else STP.sync()};
 if(v==='new'&&!n3PackOk()){pzClose();n3Load(no=>{if(!no)ok()})}else ok()}
function redraw(k,d){pzDraw();const f=k&&document.querySelector(/:/.test(k)?`#gpz [data-gmn="${k}"]`:k==='eg'?`#gpz [data-gmn="eg:${cur()}"]`:`#gpz [data-gmn^="${k}:"][data-gmd="${d||1}"]`);if(f)f.focus({preventScroll:true})}
{const s0=setPresnap;setPresnap=function(){if(G&&G.ew&&!G.pat&&!OL.on&&apply())formation();return s0.apply(this,arguments)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-gmn]');if(!b||b.disabled||!G)return;const[k,v]=b.dataset.gmn.split(':');
 if(k==='eg')eng(v);else if(k==='cam')n3Cam(v);else if(k==='d3')setSet('n3look',v);else if(k==='bq')bqSet(v==='behind');else if(k==='thr')setSet('n3pass',v);if(GPZ.on)redraw(k,b.dataset.gmd)}catch(x){quiet('gmn:on click',x)}});
/* REPLAY from MENU: the sheet goes while the play runs, and comes back when it closes (CALL YOUR DEFENSE keeps waiting under it) */
function replay(){if(!canRpl())return;const d=GPZ.dc;GPZ.dc=null;pzClose();rplOpen();if(!HL.rp){GPZ.dc=d;pzOpen();return}RPL.from.pz=()=>{try{ghUpdate()}catch(e){quiet('gmn:replay',e)}   /* #610 4: the scoreboard's clock is the game's again before PAUSED reads it */
 pzOpen();GPZ.dc=d;const f=document.querySelector('#gpz [data-pz=rpl]');if(f)f.focus({preventScroll:true})}}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{GMN})}catch(e){quiet('gmn:start',e)}});
return{html,why,canRpl,eng,replay,cur}})();
