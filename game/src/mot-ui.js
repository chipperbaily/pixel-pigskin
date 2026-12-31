/* ---------- v4.49 (bulletin #119 / #121, Build part of pre-snap MOTION). Screen side only (the engine is mo.js).
   - The MOTION button (#bMot) sits right above CHECK, same size and side, and shows only when motCan() says a motion is allowed (my offense, pre-snap, a play called,
     not online, not DEFENSE ONLY, not a try, once a down). It hides while the CHECK menu is open, the call sheet is up, or another screen is on. Tap = INP.motion().
   - Key M = MOTION while the button is showing; otherwise M still mutes the sound (p4.js).
   - While he moves, his path is a dotted line from where he started to where he sets (G.mot {i, y0, ty, x, t, done}). The defender who follows him gets no marker:
     the player reads it from the field.
   - CHECK shows "CHECK *" after a motion (ors.js ckDraw), as after FLIP.
   - The CASUAL tip comes from the engine's TIP {k:'motion'} event (fx-listen.js: CASUAL only, once per device). ---------- */
function motOn(){try{return !!((styShows('motion')||TRN.on&&G&&G.trn)&&GMD&&G&&typeof motCan==='function'&&motCan()&&!(typeof PC!=='undefined'&&PC.on)&&!(typeof UI!=='undefined'&&UI.scr&&UI.scr!=='game')&&!G.ckOpen)}catch(e){return false}}
function motBtn(){try{const b=document.getElementById('bMot');if(!b)return;const on=false;   /* v4.59 (#137): MOTION lives inside CHECK; the button by the field is gone (key M still works) */ctlWant('bMot',on)}catch(e){quiet('mot-ui:motBtn',e)}}
function motPath(){try{const M=G&&G.mot;if(!M||M.done)return;const x=sx(M.x),a=sy(M.y0),b=sy(M.ty);cx.save();cx.strokeStyle='rgba(255,255,255,.85)';cx.lineWidth=2;cx.setLineDash([3,4]);
 cx.beginPath();cx.moveTo(x,a);cx.lineTo(x,b);cx.stroke();cx.setLineDash([]);cx.fillStyle='rgba(255,255,255,.85)';cx.fillRect(x-3,b-1,6,2);cx.restore()}catch(e){quiet('mot-ui:motPath',e)}}
function motGo(){try{if(GPB.canMotion()&&n3Pre()&&!gpLayer()){GPB.motion();return true}if(motOn()){INP.motion();motBtn();return true}}catch(e){quiet('mot-ui:motGo',e)}return false}
try{document.addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('#bMot')){e.preventDefault();motGo()}});
 document.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t.closest&&t.closest('#bMot'))e.stopPropagation()},true)}catch(e){quiet('mot-ui:start',e)}
