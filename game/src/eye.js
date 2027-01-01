/* ---------- v6.70 (#875, owner, Dec 30: 'what if had toggle between normal view and qb eyes'; 'build both') THE EYES, PRACTICE on GRIDIRON only ----------
   One press from the camera he plays with to the runner's eyes (on a pass the QB's), one more back. The view does it (N3.v.eyes, pack 77+); an older pack has no button.
   By touch the eye under REDO (prc.js); key V held .35 s; the controller's VIEW held before the snap (a pack that takes viewHold) and pressed in a play (held there too with a pack that has viewLive, short is the camera). A short V still turns the camera. TUNE picks RUNNER'S EYES or OVER HIS SHOULDER (TRN.x.eye).
   One name: EYE.   EYE.ok()  can be used now   EYE.live()  VIEW short / held in a play   EYE.on()   EYE.tap()  there or back   EYE.give()  tell the view what is picked   EYE.down(e)  key V, true = taken   EYE.html()  the button ---------- */
const EYE=(()=>{
const D={on:false,v:null,t:0,used:false};
const eyHas=()=>!!(N3.v&&typeof N3.v.eyes==='function'),eyOk=()=>{try{return!!(TRN.on&&G&&G.trn&&!G.dfo&&n3Game()&&N3.ready&&eyHas()&&n3SetCam()!=='classic'&&!n3RplOn()&&!QPX.quizOn())}catch(e){return false}};
const eyLive=()=>{try{return typeof PPNEW!=='undefined'&&!!PPNEW.viewLive}catch(e){return false}};   /* v6.75: the pack tells short and held apart in a play too (TEST 34 on) */
const eyWord=()=>trnX('eye')==='shoulder'?'over his shoulder':'his eyes';
function eyGive(){try{if(!eyHas())return;D.v=N3.v;N3.v.eyes({on:D.on,run:trnX('eye')==='shoulder'?'shoulder':'eyes'})}catch(e){quiet('eye:give',e)}}
function eyTap(){if(!eyOk())return;D.on=!D.on;eyGive();try{PRC.draw()}catch(e){quiet('eye:tap',e)}}
/* PRACTICE ends: the normal camera; a new view: told again */
setInterval(()=>{try{if(D.on&&!TRN.on){D.on=false;eyGive()}else if(D.on&&eyOk()&&D.v!==N3.v)eyGive()}catch(e){quiet('eye:loop',e)}},200);
function eyDown(e){if(!eyOk())return false;if(!e.repeat){D.used=false;clearTimeout(D.t);D.t=setTimeout(()=>{D.used=true;eyTap()},350)}return true}
addEventListener('keyup',e=>{try{if(String(e.key).toLowerCase()!=='v'||!D.t)return;clearTimeout(D.t);D.t=0;if(!D.used&&N3.ready&&eyOk())n3Cam()}catch(x){quiet('eye:key',x)}},true);
const PIC='<svg width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M2 10Q14 -4 26 10Q14 24 2 10Z"/><circle cx="14" cy="10" r="3.6" fill="currentColor"/></svg>';
const eyHtml=()=>eyOk()?`<button type="button" class="prr prey${D.on?' on':''}" data-prc="eye" aria-pressed="${D.on}" aria-label="${D.on?'Back to the normal camera':'See the play through '+eyWord()}">${PIC}</button>`:'';
return{ok:eyOk,live:eyLive,has:eyHas,on:()=>D.on,tap:eyTap,give:eyGive,down:eyDown,html:eyHtml}})();
