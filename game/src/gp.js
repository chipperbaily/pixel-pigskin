/* v4.71 (#147) XBOX-STYLE CONTROLLER IN QUICK PLAY (exhibition games only). Screen side. Polls navigator.getGamepads() once a frame while an exhibition
   game is up (not DEFENSE ONLY, online or the tutorial) and turns button DOWN edges into the same keys the keyboard uses (or the same INP call), so a press
   behaves exactly like the matching key. Standard mapping: A0 B1 X2 Y3 LB4 RB5 LT6 RT7 View8 Menu9 LS10 D-pad 12-15, left stick axes 0/1. */
const GP_DZ=.25,GP_RAMP=1.0,GP_AIMX=60,GP_NAV_REP=.28;   /* stick dead zone; seconds of holding A for a full-power kick; sideways kick aim at full stick; menu repeat */
const GP={prev:[],ready:false,last:false,axY:0,aHold:0,nav:0,idx:0};
const gpOk=()=>{try{return !!(G&&(G.exh||n3Game())&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&!G.tut)}catch(e){return false}};
function gpKey(k,up){try{dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{key:k,bubbles:true}))}catch(e){quiet('gp:gpKey',e)}}
/* the open sheet or screen whose buttons the D-pad walks (null = the field) */
function gpLayer(){try{{const c=document.getElementById('ckm');if(c&&c.offsetWidth&&G&&G.ckOpen)return c}   /* v5.68 (#412): the open CHECK row */
  for(const id of['xp','gpz','gpl','pcs','dcs','hp']){const e=document.getElementById(id);if(e&&e.classList.contains('on')&&getComputedStyle(e).display!=='none')return e}
  return document.querySelector('#app .screen.on')||null}catch(e){return null}}
function gpBtns(L){return[...L.querySelectorAll('button:not([disabled]),[data-p],summary')].filter(b=>b.offsetParent!==null&&b.getBoundingClientRect().width>4)}
function gpFocus(L,step){const bs=gpBtns(L);if(!bs.length)return;let i=bs.indexOf(document.activeElement);
 if(i<0){const y=bs.find(b=>/\bbtn\b/.test(b.className)&&!/\balt\b/.test(b.className));i=y?bs.indexOf(y):0;if(step)step=0}else i=(i+step+bs.length)%bs.length;
 try{document.body.classList.add('kb');bs[i].focus({preventScroll:false})}catch(e){quiet('gp:gpFocus',e)}}
function gpLabel(i){return GP.last&&gpOk()?[['A','#4ee08a'],['B','#ff6b6b'],['X','#4ea3ff'],['Y','#ffd400'],['RB','#ffffff']][i]||null:null}
function gpPress(b,pad){const g=G,L=gpLayer();GP.last=true;try{USG.ctl='gamepad'}catch(e){quiet('gp:gpPress',e)}
 if(!GP.ready){GP.ready=true;try{moment('TOAST','CONTROLLER READY')}catch(e){quiet('gp:gpPress',e)}}
 if(b===9){gpKey('Escape');return}
 if(typeof n3PadMine==='function'&&n3PadMine())return;   /* v5.68 (#412): on NEW's field the presses are the pack's (they used to throw twice: once here, to CLASSIC's order of receivers) */
 if(L){   /* a sheet or a screen inside the game: D-pad walks, A presses, B backs */
  if(b===12||b===14)return gpFocus(L,-1);if(b===13||b===15)return gpFocus(L,1);
  if(b===0){const a=document.activeElement;if(a&&L.contains(a)&&a!==document.body)a.click();else gpFocus(L,0);return}
  if(b===1){if(L.id==='ckm'){G.ckOpen=false;ckDraw()}else gpKey('Escape');return}return}
 if(!g)return;
 if(g.mode==='kickoff'){if(b===0)gpKey('1');else if(b===1)gpKey('2');return}
 if(g.mode==='patchoice'){if(b===0)gpKey('1');else if(b===1)gpKey('2');return}
 if(g.mode==='kickaim'){if(typeof n3Kick==='function'&&n3Kick()){if(b===0)n3KickSkip();return}if(b===0){GP.aHold=performance.now();try{INP.kickAim()}catch(e){quiet('gp:gpPress',e)}}return}
 if(g.bn&&g.mode!=='live'&&g.mode!=='presnap'){if(b===0)gpKey('Enter');return}   /* a banner or recap: A skips */
 if(g.mode==='presnap'){if(b===0)gpKey(g.rn?'r':'p');else if(b===2)gpKey('r');else if(b===14)gpKey('ArrowLeft');else if(b===15)gpKey('ArrowRight');
  else if(b===8)gpKey('c');else if(b===3)gpKey('a');else if(b===5){try{if(typeof motGo==='function')motGo()}catch(e){quiet('gp:gpPress',e)}}return}
 if(g.mode==='live'){const p=g.play;
  if(p&&p.phase==='back'){const i=[0,1,2,3,5].indexOf(b);if(i>=0&&i<g.recs.length){if(g.fake&&b===0){try{INP.fake()}catch(e){quiet('gp:gpPress',e)}return}gpKey(String(i+1));return}}
  if(b===4)gpKey('b');else if(b===7)gpKey(' ');else if(b===6)gpKey('k');else if(b===12){gpKey('ArrowUp')}else if(b===13){gpKey('ArrowDown')}}}
function gpRelease(b){if(b===12||b===13)gpKey('ArrowUp',true);
 if(b===0&&GP.aHold){const t=(performance.now()-GP.aHold)/1000;GP.aHold=0;try{if(G&&G.mode==='kickaim'){const pad=gpPad(),sx=pad?gpAx(pad.axes[0]):0;INP.kick(-sx*GP_AIMX,140*Math.min(1,Math.max(.05,t/GP_RAMP)))}}catch(e){quiet('gp:gpRelease',e)}}}
const gpAx=v=>Math.abs(v||0)<GP_DZ?0:v;
function gpPad(){try{const ps=navigator.getGamepads?navigator.getGamepads():[];for(const p of ps)if(p&&p.connected!==false)return p}catch(e){quiet('gp:gpPad',e)}return null}
function gpFrame(){try{if(!gpOk()){GP.prev=[];return}const pad=gpPad();if(!pad)return;const now=pad.buttons.map(x=>!!(x&&(x.pressed||x.value>.5)));
  now.forEach((on,i)=>{if(on&&!GP.prev[i])gpPress(i,pad);else if(!on&&GP.prev[i])gpRelease(i)});GP.prev=now;
  /* the left stick steers the runner (past the dead zone = full up / down, like W / S) and walks a sheet's buttons */
  const y=gpAx(pad.axes[1]),d=y<0?-1:y>0?1:0,L=gpLayer();
  if(L){const t=performance.now()/1000;if(d&&t>GP.nav){GP.nav=t+GP_NAV_REP;gpFocus(L,d)}if(!d)GP.nav=0}
  else if(typeof n3PadMine==='function'&&n3PadMine()){GP.axY=0;return}
  else if(d!==GP.axY){if(d)gpKey(d<0?'ArrowUp':'ArrowDown');else gpKey('ArrowUp',true)}
  GP.axY=L?0:d}catch(e){quiet('gp:gpFrame',e)}}
function gpLoop(){try{gpFrame();if(typeof n3PadPre==='function'&&n3Game()&&N3.v)n3PadPre()}catch(e){quiet('gp:gpLoop',e)}requestAnimationFrame(gpLoop)}
requestAnimationFrame(gpLoop);   /* v5.89 (#557): not while the page is still loading, so the files after this one can hide their own names */
/* a touch or a key gives the receivers their numbers back */
try{addEventListener('pointerdown',()=>{GP.last=false},true);addEventListener('keydown',e=>{if(e.isTrusted)GP.last=false},true)}catch(e){quiet('gp:start',e)}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{GP,gpLayer,gpFrame,gpLabel,gpOk,gpCtrl:()=>ctrl})}catch(e){quiet('gp:start',e)}});
