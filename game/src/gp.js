/* v4.71 (#147) XBOX-STYLE CONTROLLER IN SCRIMMAGE (exhibition games only). Screen side. Polls navigator.getGamepads() once a frame while an exhibition
   game is up (not DEFENSE ONLY or online) and turns button DOWN edges into the same keys the keyboard uses (or the same INP call), so a press
   behaves exactly like the matching key. Standard mapping: A0 B1 X2 Y3 LB4 RB5 LT6 RT7 View8 Menu9 LS10 D-pad 12-15, left stick axes 0/1. */
const GP_DZ=.25,GP_NAV_REP=.28;   /* stick dead zone; menu repeat */
const GP={prev:[],ready:false,last:false,axY:0,nav:0,idx:0};
const gpOk=()=>{try{return !!(G&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on))}catch(e){return false}};   /* v6.39 (#697): the tutorial too */
function gpKey(k,up){try{dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{key:k,bubbles:true}))}catch(e){quiet('gp:gpKey',e)}}
/* the open sheet or screen whose buttons the D-pad walks (null = the field) */
function gpLayer(){try{const n=document.getElementById('n3card');if(n)return n;   /* v5.92: the first STADIUM game's card: no press goes past it */{const t=PRC.panel();if(t)return t}{const t=QPX.panel();if(t)return t}{const c=document.getElementById('ckm');if(c&&c.offsetWidth&&G&&G.ckOpen)return c}   /* v5.68 (#412): the open CHECK row */
  for(const id of['xp','gpz','gpl','pcs','dcs','hp']){const e=document.getElementById(id);if(e&&e.classList.contains('on')&&getComputedStyle(e).display!=='none')return e}
  return document.querySelector('#app .screen.on')||null}catch(e){return null}}
function gpBtns(L){return[...L.querySelectorAll('button:not([disabled]),[data-p],summary')].filter(b=>b.offsetParent!==null&&b.getBoundingClientRect().width>4)}
function gpFocus(L,step){const bs=gpBtns(L);if(!bs.length)return;let i=bs.indexOf(document.activeElement);
 if(i<0){const y=bs.find(b=>/\bbtn\b/.test(b.className)&&!/\balt\b/.test(b.className));i=y?bs.indexOf(y):0;if(step)step=0}else i=(i+step+bs.length)%bs.length;
 try{document.body.classList.add('kb');bs[i].focus({preventScroll:false})}catch(e){quiet('gp:gpFocus',e)}}
function gpLabel(i){return GP.last&&gpOk()?[['A','#4ee08a'],['B','#ff6b6b'],['X','#4ea3ff'],['Y','#ffd400'],['RB','#ffffff']][i]||null:null}
function gpPress(b,pad){const g=G,L=gpLayer();GP.last=true;OSC.took();try{USG.ctl='gamepad'}catch(e){quiet('gp:gpPress',e)}
 if(!GP.ready){GP.ready=true;try{moment('TOAST','CONTROLLER READY')}catch(e){quiet('gp:gpPress',e)}}
 if(b===9){PNAV.start();return}   /* START: MENU, wherever the game is */
 if(FUNG.rp&&!GPZ.on){if(b===0)gpKey('Enter');return}   /* the automatic replay: A skips it, also on GRIDIRON, where the pack owns the field */
 if(typeof n3PadMine==='function'&&n3PadMine()&&!L&&!GPZ.on)return;   /* v5.68 (#412): on NEW's field the presses are the pack's (they used to throw twice: once here, to CLASSIC's order of receivers) */
 if(PNAV.menu())return PNAV.pad(b);   /* v5.92 (#575): every menu, sheet and panel: pad.js */
 if(L){   /* the open CHECK row on the field: the D-pad walks it, A presses, B closes it */
  if(b===12||b===14)return gpFocus(L,-1);if(b===13||b===15)return gpFocus(L,1);
  if(b===0){const a=document.activeElement;if(a&&L.contains(a)&&a!==document.body)a.click();else gpFocus(L,0);return}
  if(b===1){if(L.id==='ckm'){G.ckOpen=false;ckDraw()}else gpKey('Escape');return}return}
 if(!g)return;
 if(g.mode==='pbp'){const k={0:'Enter',1:'Escape',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'}[b];if(k)PNAV.key(k);return}   /* v5.92 (#575): their drive: A goes on */
 if(g.mode==='kickoff'){if(b===0)gpKey('1');else if(b===1)gpKey('2');return}
 if(g.mode==='patchoice'){if(b===0)gpKey('1');else if(b===1)gpKey('2');return}
 if(g.mode==='kickaim'){if(typeof n3Kick==='function'&&n3Kick())return;if(b===0)HND.down('pad');return}
 if(PGS.on&&PGS.fin){if(b===0)PGS.fin(true);return}   /* the coin toss */
  if(PS.on){if(b===0)parkSkip();return}   /* the park look: the controller's A does not reach the listener on the document */
  if(g.bn&&g.mode!=='live'&&g.mode!=='presnap'){if(b===0)gpKey('Enter');return}   /* a banner or recap: A skips */
 if(g.mode==='trnw'){if(b===0)PRC.skip();else if(b===2)gpRedo();return}
 if(g.mode==='presnap'){if(PRC.ready()&&b>=12){PRC.step(b<14?'def':'play',b===12||b===14?-1:1);return}if(b===0)gpKey(g.rn?'r':'p');else if(b===2)gpKey('r');else if(b===14)gpKey('ArrowLeft');else if(b===15)gpKey('ArrowRight');
  else if(b===8||b===1&&!n3Game())gpKick()?gpOpen():gpKey('c');else if(b===3)G.down===4&&gpKick()?gpOpen():gpKey('a');else if(b===5){try{if(typeof motGo==='function')motGo()}catch(e){quiet('gp:gpPress',e)}}return}
 if(g.mode==='live'){const p=g.play;
  if(p&&p.phase==='back'){const i=[0,1,2,3,5].indexOf(b);if(i>=0&&i<g.recs.length){if(g.fake&&b===0){try{INP.fake()}catch(e){quiet('gp:gpPress',e)}return}gpKey(String(i+1));return}}
  if(b===4)gpKey('b');else if(b===7)gpKey(' ');else if(b===6)gpKey('k');else if(b===12){gpKey('ArrowUp')}else if(b===13){gpKey('ArrowDown')}}}
function gpRelease(b){if(b===12||b===13)gpKey('ArrowUp',true);
 if(b===0)HND.up('pad')}
const gpAx=v=>Math.abs(v||0)<(typeof PADS!=='undefined'?PADS.dz(1):GP_DZ)?0:v;
function gpPad(){try{return window.PPPAD.read()}catch(e){quiet('gp:gpPad',e)}return null}   /* v5.93 (#596): the one controller of the whole game, its buttons where a standard one has them (padhub.js) */
/* v6.78 (#938, 10): playing defense, and online: the field isn't the controller's, but START opens MENU, and in PRACTICE A goes on and the D-pad picks (START did nothing there: no way out without a mouse) */
function gpFew(){const p=G&&gpPad();if(!p){GP.prev=[];return}const now=p.buttons.map(x=>!!(x&&(x.pressed||x.value>.5)));now.forEach((on,b)=>{if(!on||GP.prev[b])return;GP.last=true;if(b===9)PNAV.start();else if(b===0&&G.mode==='trnw')PRC.skip();else if(b===2&&G.mode==='trnw')gpRedo();else if(b>=12&&b<=15&&PRC.ready())PRC.step(b<14?'def':'play',b===12||b===14?-1:1)});GP.prev=now}
/* v6.80 (#938, 13) his controller goes off in a game: the game stands still and PAUSED says why (owner's yes, Dec 31). Not when he has taken the mouse or the keys since, and not online */
addEventListener('gamepaddisconnected',()=>setTimeout(gpGone,60));
function gpGone(){try{if(!G||!GP.last||gpPad()||GPZ.on||G.online||OL.on)return;pzOpen();if(!GPZ.on)return;GPZ.off=1;pzDraw();pzHdr();const f=$('gpz').querySelector('[data-pz=resume]');if(f)f.focus({preventScroll:true})}catch(e){quiet('gp:gpGone',e)}}
/* v6.82 (#938, 17; owner's yes, Dec 31): after a practice play X does REDO; not in the first moment, X also throws and stiff-arms */
function gpRedo(){if(!GP.tw||performance.now()-GP.tw<350)return;const e=document.querySelector('[data-prc="redo"]');if(e)e.click()}
function gpFrame(){try{GP.tw=G&&G.mode==='trnw'?GP.tw||performance.now():0;const mn=PNAV.menu();if(!mn&&!gpOk()){gpFew();return}const pad=gpPad();if(!pad)return;const now=pad.buttons.map(x=>!!(x&&(x.pressed||x.value>.5)));
  now.forEach((on,i)=>{if(on&&!GP.prev[i])gpPress(i,pad);else if(!on&&GP.prev[i])gpRelease(i)});GP.prev=now;PNAV.zoom(!mn&&now[7]);
  if(mn){const x=gpAx(pad.axes[0]),y=gpAx(pad.axes[1]),d=now[12]?'u':now[13]?'d':now[14]?'l':now[15]?'r':Math.abs(y)>.5&&Math.abs(y)>=Math.abs(x)?(y<0?'u':'d'):Math.abs(x)>.5?(x<0?'l':'r'):'',was=PNAV.now();GP.last=true;   /* v5.92: the stick and a held D-pad */
   if(PNAV.hold(d)&&!(d!==was&&(now[12]||now[13]||now[14]||now[15])))PNAV.dir(d);GP.axY=0;return}
  /* the left stick steers the runner (past the dead zone = full up / down, like W / S) and walks a sheet's buttons */
  const y=gpAx(pad.axes[1]),d=y<0?-1:y>0?1:0,L=gpLayer();
  if(L){const t=performance.now()/1000;if(d&&t>GP.nav){GP.nav=t+GP_NAV_REP;gpFocus(L,d)}if(!d)GP.nav=0}
  else if(typeof n3PadMine==='function'&&n3PadMine()){GP.axY=0;return}
  else if(d!==GP.axY&&!PRC.ready()){if(d)gpKey(d<0?'ArrowUp':'ArrowDown');else gpKey('ArrowUp',true)}
  GP.axY=L?0:d}catch(e){quiet('gp:gpFrame',e)}}
function gpLoop(){try{gpFrame();if(typeof n3PadPre==='function'&&n3Game()&&N3.v)n3PadPre()}catch(e){quiet('gp:gpLoop',e)}requestAnimationFrame(gpLoop)}
requestAnimationFrame(gpLoop);   /* v5.89 (#557): not while the page is still loading, so the files after this one can hide their own names */
/* a touch or a key gives the receivers their numbers back */
try{addEventListener('pointerdown',()=>{GP.last=false},true);addEventListener('keydown',e=>{if(e.isTrusted)GP.last=false},true)}catch(e){quiet('gp:start',e)}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{GP,gpLayer,gpFrame,gpLabel,gpOk,gpCtrl:()=>ctrl})}catch(e){quiet('gp:start',e)}});
