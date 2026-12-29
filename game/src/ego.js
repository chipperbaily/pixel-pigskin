/* ---------- v6.26 (#660) EACH GAME KEEPS ITS OWN MODE AND DIFFICULTY, AND WHICH WAY YOU DRIVE ----------
   PIXEL and GRIDIRON each remember CASUAL / STANDARD / COACH, the difficulty and what the mode sets. The settings themselves stay where they are; EGO puts the right ones in place when the game at hand changes.
   One name: EGO.
     EGO.eng()     'classic' or 'new', the game at hand: the one being played, else the open league's, else the setting ENGINE; in a league's SETTINGS the one looked at (EGO.look)
     EGO.sync()    the values of that game are in place (nothing to do when it is the same as before)      EGO.look(v)  SETTINGS of a league look at the other game, the league stays as it is ('' = its own)
     EGO.drive(v)  DRIVE TO THE, 'LEFT' or 'RIGHT': at once between plays, else at the next line-up
   Kept as pixelPigskin.engown = {at, classic, new}, each {style, lv, v: {what the mode sets}}. The first time both are what the player has. ---------- */
const EGO=(()=>{
const K='pixelPigskin.engown',KS=['kicks','up','to','dt','dc','pres','hl'],MIG='pixelPigskin.v626';let M=null,peek='',wait=false;
const load=()=>{if(M)return;try{M=JSON.parse(lsGet(K)||'null')}catch(e){M=null}if(!M||typeof M!=='object')M={at:''}};
const inLg=()=>hsHasLg()&&!UI.hm&&!/^(menu|xex)$/.test(UI.scr);
function egEng(){try{if(!n3CanOffer())return'classic';if(G)return GMN.cur();if(scrOvOn('rk'))return'classic';if(inLg())return peek||lgEngOf(S);return n3Pick()}catch(e){return'classic'}}
const now=()=>{const v={};for(const k of KS)v[k]=STY_IO[k][0]();return{style:setRaw('style'),lv:XH.diff,v}};
function egSync(){try{if(TRN.on||G&&G.tut||'engine'in SET_OV)return;load();const e=egEng();if(M.at===e)return;if(!M.at){M.at=e;return}
 M[M.at]=now();M.at=e;const n=M[e];if(n){if(STYLES[n.style]&&n.style!==setRaw('style')){for(const k of KS)if(n.v&&n.v[k]!=null)STY_IO[k][1](n.v[k]);ssv('style',n.style)}if(n.lv>=1&&n.lv<=10&&n.lv!==XH.diff){XH.diff=n.lv;xhSave()}}
 lsSet(K,JSON.stringify(M))}catch(e){quiet('ego:sync',e)}}
function egLook(v){peek=v&&inLg()&&v!==lgEngOf(S)?v:'';egSync()}
setOn(s=>{if(s.id==='engine')egSync();else if(s.id==='pdshare')sqSet(s.v?1:0)});   /* HELP IMPROVE THE GAME is one answer, wherever it was given */
{const s0=show;show=function(id){if(id!=='gset')peek='';const r=s0.apply(this,arguments);setTimeout(egSync,0);return r}}   /* later: RANKED and the DAILY borrow the level while they start */
/* ----- DRIVE TO THE ----- */
function egTurn(){wait=false;try{FLIP=driveL();cam.x=camTarget();updCtl();if(N3.v&&typeof N3.v.flip==='function')N3.v.flip(n3VFlip());if(n3Game())n3Vis(!!(N3.cv&&!N3.cv.hidden))}catch(e){quiet('ego:turn',e)}}
function drive(v){if(v)setSet('drive',v);if(!G||!S)return;if(/^(live|kick|kickaim)$/.test(G.mode))wait=true;else egTurn()}
{const s0=setPresnap;setPresnap=function(){if(wait)egTurn();return s0.apply(this,arguments)}}
const driveRow=()=>stRow('drw','DRIVE TO THE',['LEFT','RIGHT'].map(k=>`<button type="button" class="btn xs ${(setGet('drive')===k)?'sel':'alt'}" data-drv="${k}" aria-pressed="${setGet('drive')===k}">${k}</button>`).join(''),'Which way your offense goes on the screen.');
document.addEventListener('click',e=>{try{const c=e.target.closest;if(!c)return;let b=e.target.closest('[data-drv]');if(b)drive(b.dataset.drv);else if(b=e.target.closest('[data-n3lk]'))setSet('n3look',b.dataset.n3lk);else if(b=e.target.closest('[data-imp]')){const v=b.dataset.imp==='1'?1:0;ssv('pdshare',v)}}catch(x){quiet('ego:click',x)}});
/* ----- once, on the first start with v6.26: the old switches become the new ones. A NO stays a no; test tools start OFF ----- */
function egMove(){try{if(lsGet(MIG))return;lsSet(MIG,'1');const off=k=>{try{return JSON.parse(lsGet('pixelPigskin.'+k)||'{}').on===0}catch(e){return false}},P=PK_K;
 if(off('airecap'))v24Set('cn',false);
 if(sqRead().on!==1||!pdaOn())ssv('pdshare',0);
 if(lsGet('pixelPigskin.pres')==='custom')ssv('pres','full');
 const c=lsGet(P+'cam_preset');if(c==='broadcast'||c==='custom'){if(devOn())setSet('camx',c==='custom'?'OWN':'TV');lsDel(P+'cam_preset')}else if(c==='pixel')lsDel(P+'cam_preset');
 for(const k of['pixelPigskin.parkview','pixelPigskin.fbk','pixelPigskin.rateask',P+'cam_tryout'])lsDel(k);
 if(lsGet('pixelPigskin.fieldsrc')==='MINE'){const o=JSON.parse(lsGet('pixelPigskin.fieldlook')||'null')||{},t=rtGet();if(o.v===2&&Number.isInteger(o.mid)&&rtOpen(RTX.RT_MID[o.mid][1])&&Number.isInteger(o.ez)&&rtOpen(RTX.RT_EZ[o.ez][1]))rtSet(Object.assign({},t,{mid:o.mid,ez:o.ez,em:0,x:Object.assign({},t.x,{mid:undefined,ez:undefined})}))}
 let x=null;try{x=JSON.parse(lsGet(XH_KEY)||'null')}catch(e){x=null}let r=!!x&&x.flip===false||lsGet('pixelPigskin.n3Flip')==='1'&&n3SetCam()==='classic'&&n3Pick()==='new';const l=hsLastIdx(rdVis()),s=l&&loadSlot(l.id);if(s)r=s.flip===false;if(r)setSet('drive','RIGHT')}catch(e){quiet('ego:migrate',e)}}
queueMicrotask(()=>{try{egMove();if(window.__pp)Object.assign(window.__pp,{EGO})}catch(e){quiet('ego:start',e)}});
return{eng:egEng,sync:egSync,look:egLook,drive,driveRow,move:egMove,lgOwn:()=>peek?lgEngNm(lgEngOf(S)):''}})();
