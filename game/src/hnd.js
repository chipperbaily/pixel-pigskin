/* ---------- COMPUTER LOOP: WHAT HE HOLDS, and PIXEL's own kick with a controller or keys ----------
   HND.who()    'pad' a controller, 'key' the keyboard, '' a mouse or a finger: whichever he used last. Hints that name a button ask here
   HND.tip()    PIXEL's line before the snap in the words of what he holds, or null (the usual words)
   HND.kick()   the three lines under PIXEL's kick, or null
   HND.down(k) / HND.up(k)   A (gp.js) or Space is held for power and let go. It draws the same pull a finger makes (ctrl.kaim), so POWER, RUSH and the dots show, and the kick is the finger's own INP.kick
   GRIDIRON's kicks are the pack's (n3k.js), nothing here touches them ---------- */
const HND=(()=>{
const S={t:0,by:'',keys:new Set()},RAMP=1,AIM=60,SIDE={arrowleft:-1,a:-1,arrowright:1,d:1};
const who=()=>{try{if(gpOk()&&GP.last&&gpPad())return'pad';return keyOn()&&!n3Touch()?'key':''}catch(e){return''}};
const mine=()=>{try{return!!(G&&G.mode==='kickaim'&&G.ka&&!G.ka.pen&&!GPZ.on&&!gpLayer())}catch(e){return false}};
const side=()=>{if(S.by==='pad'){const p=gpPad();return p?gpAx(p.axes[0]):0}let x=0;for(const k of S.keys)x+=SIDE[k];return Math.max(-1,Math.min(1,x))};
const pull=()=>({dx:-side()*AIM,dy:140*Math.min(1,Math.max(.05,(performance.now()-S.t)/1000/RAMP))});
function hndDown(by){if(!mine()||S.t||ctrl.kaim)return false;S.t=performance.now();S.by=by;INP.kickAim();hndTick();return true}
function hndUp(by){if(!S.t||S.by!==by)return false;const q=mine()?pull():null;S.t=0;ctrl.kaim=null;if(q)INP.kick(q.dx,q.dy);return true}
function hndTick(){if(!S.t)return;if(!mine()){S.t=0;ctrl.kaim=null;return}const q=pull(),n=KN();ctrl.kaim={px:0,py:0,cx:q.dx/n,cy:q.dy/n};requestAnimationFrame(hndTick)}
addEventListener('keydown',e=>{try{if(!mine()||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(a.tagName))return;const k=e.key.toLowerCase();if(k!==' '&&!SIDE[k])return;
 KEYUSED=true;if(k===' '){if(!e.repeat)hndDown('key')}else S.keys.add(k);e.preventDefault();e.stopImmediatePropagation()}catch(x){quiet('hnd:keydown',x)}},true);
addEventListener('keyup',e=>{try{const k=e.key.toLowerCase();S.keys.delete(k);if(k===' '&&hndUp("key")){e.preventDefault();e.stopImmediatePropagation()}}catch(x){quiet('hnd:keyup',x)}},true);
addEventListener('blur',()=>{S.keys.clear();if(S.t&&S.by==='key'){S.t=0;ctrl.kaim=null}});
function hndTip(){const w=who();if(!w||!G||n3Game()||G.dfo)return null;const p=w==='pad';
 if(G.down===4){if(G.daily&&G.daily.c.k==='RZ')return null;return p?['4th down: VIEW or Y to kick, A or X to go for it','4th: VIEW or Y to kick']:fgInRange()?['4th down: K punts, F kicks a field goal, P or R goes for it','4th: K punt, F field goal']:['4th down: K punts, P or R goes for it','4th: K punts']}
 if(G.rn)return gapShow()?p?['Left and right pick the hole. A runs.']:['Left and Right pick the hole. R runs.']:p?['A runs the play.']:['R runs the play.'];
 const m=p?'the letter over your man':'your man\'s number';return rbBack()?p?['A passes: then press '+m+'. X runs.','A = pass. X = run.']:['P passes: then press '+m+'. R runs.','P = pass. R = run.']:[(p?'A':'P')+' snaps: then press '+m+'.',(p?'A':'P')+' = snap.']}
const kick=()=>{const w=who();return w?w==='pad'?['Hold A for power. Let go to kick.','The left stick aims. Wind pushes the ball.','Green line = minimum.']:['Hold SPACE for power. Let go to kick.','Left and Right aim. Wind pushes the ball.','Green line = minimum.']:null};
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{HND})}catch(e){quiet('hnd:start',e)}});
return{who,tip:()=>{const h=hndTip();return h&&h.length<2?[h[0],h[0]]:h},kick,down:hndDown,up:hndUp}})();
