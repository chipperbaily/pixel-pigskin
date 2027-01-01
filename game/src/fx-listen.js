/* ---------- v4.43 (bulletin #103, stage 1): ENGINE EVENTS -> PRESENTATION. The engine files (p2, p3, dfo, ...) no longer call sound, crowd, music, buzz or pop-up words:
   at each football moment they call engEmit(EVENT, data), and these listeners make exactly the calls the engine used to make, in the same place in the frame.
   This file is screen-side (index.html only; engine.js has no listeners, so the headless engine is silent). A new presentation feature listens here (or adds an
   event in the engine and lists it in claude/pixel-pigskin-engine-guide.md, Events). engOn keeps one listener per event: add to the function below, don't replace it. ---------- */
/* pop: the floating word on the field (was p2.js); the watching phone gets the same word (lkFxSend, online) */
const pop=(t,x,y,c)=>{moment('CALLOUT',t,{x,y,c});try{if(OL.on)lkFxSend(t,x,y,c)}catch(e){quiet('fx-listen:pop',e)}};   /* v4.45: through the moments queue (mq.js) */
/* PIXEL IQ: the quick word for why (iq.js PIQ.word) stands over the man who did it, still, a little longer, with a ring round him */
const iqSay=(k,c)=>{try{if(OL.on||penOn())return;for(const w of[].concat(PIQ.word(k,c)||[]))fx.push({t:w.t,x:w.x,y:w.y,c:'#ffe27a',life:2.4,dy:0,h:1,d:w.d?{x:w.d.x,y:w.d.y}:null})}catch(e){quiet('fx-listen:iqSay',e)}};
const FXL={
 BANNER:d=>{moment('BANNER',d.t)},   /* v4.45: a banner holds the top area (mq.js) */
 /* v4.47 (#110): a play-smarts tip (Gameplay emits TIP {k:'hot'|'rob'|'rot'|'tell', text} each time it happens). CASUAL only, once per device per kind
    (pixelPigskin.<k>tip, the keys the one-time tips always used); DEFENSE ONLY skips all but the tell tip, as before. Drawn by the moments queue (TIP). */
 /* v4.49 (#121): MOTION {i,y0,ty} / MOTION_SET {i}: the dotted path is drawn from G.mot (mot-ui.js); nothing else to show yet (no sound, no marker on the defender) */
 MOTION:()=>{},MOTION_SET:()=>{},
 TIP:d=>{try{if(!d||!d.k||!d.text)return;if(typeof styShows!=='function'||!styShows('firstTips'))return;if(d.k!=='tell'&&G&&G.dfo)return;const key='pixelPigskin.'+d.k+'tip';if(lsGet(key)==='1')return;lsSet(key,'1');moment('TIP',d.text)}catch(e){quiet('fx-listen:TIP',e)}},
 SNAP:()=>{sfx('snap')},
 BROKEN_TACKLE:d=>{pop('BROKEN!',d.x,d.y-2,d.mine?'#4ee08a':'#ff6b6b')},
 JUKE_TRY:()=>{sfx('juke')},
 JUKE:d=>{pop('JUKE!',d.x,d.y-2,'#ffd400')},
 INT:d=>{pop('INTERCEPTED!',d.x,d.y-2,'#ff6b6b');iqSay('int');sfx('bad');try{sndHitStop()}catch(e){quiet('fx-listen:INT',e)}},
 TACKLE:()=>{sfx('tackle');buzz(20)},
 THROW:()=>{sfx('throw')},
 INCOMPLETE:d=>{pop(d&&d.away?'THROWN AWAY':'INCOMPLETE',d.x,Math.max(1,Math.min(39,d.y))-2,'#ff6b6b');iqSay('incomplete')},   /* v5.11 (#229): a throw-away says so, on the field */
 CATCH:d=>{iqSay('catch',G.play&&G.play.wc);sfx('catch');try{sndSlap(d.x)}catch(e){quiet('fx-listen:CATCH',e)}},
 WHISTLE:d=>{try{sndWhistle();if(d.kind==='fumble')sndHitStop()}catch(e){quiet('fx-listen:WHISTLE',e)}},
 TURNOVER:d=>{if(!d.pick6)sfx('bad');buzz(60);try{sndFan(false)}catch(e){quiet('fx-listen:TURNOVER',e)}},
 SACK:()=>{buzz(60)},
 PLAY_END:d=>{try{if(d.kind==='sack'){pop('SACK!',d.qx,d.qy-2,'#ff6b6b');iqSay('sack');sndFan(false)}else if(d.kind!=='incomplete'&&d.gain>=20)pop('BIG GAIN!',d.x,d.ry-2,'#ffd400');else if(d.run&&d.kind!=='incomplete'&&d.gain<0)pop('STUFFED!',d.x,d.ry-2,'#ff6b6b')}catch(e){quiet('fx-listen:PLAY_END',e)}},
 BIG_PLAY:()=>{roar()},
 FIRST_DOWN:d=>{sfx('catch');try{sndFan(true,d.yds>=20)}catch(e){quiet('fx-listen:FIRST_DOWN',e)}},
 DOWNS:()=>{sfx('bad')},
 TOUCHDOWN:()=>{sndTd();roar()},
 TD_PARTY:()=>{buzz([60,40,60]);try{confetti()}catch(e){quiet('fx-listen:TD_PARTY',e)}},
 TWO_PT:d=>{sfx(d.good?'td':'bad')},
 ONSIDE:d=>{sfx(d.ok?'td':'bad')},
 SAFETY:()=>{sfx('bad')},
 THEY_SCORE:()=>{sfx('bad')},
 OPP_DRIVE:d=>{if(d.pts){sfx('bad');try{sndFan(false)}catch(e){quiet('fx-listen:OPP_DRIVE',e)}}if(d.kind==='to'){roar();buzz(60)}},
 KICK:()=>{sfx('throw')},
 KICK_RESULT:d=>{sfx(d.ok?'td':'bad')},
 D_SACK:d=>{try{pop('SACK!',d.x,d.y-2,'#4ee08a')}catch(e){quiet('fx-listen:D_SACK',e)}},
 D_THEY_SCORE:d=>{sfx('bad');if(d.pts>3)buzz(60)},
 D_PICK_SIX:()=>{sndTd();roar()},
 D_TAKEAWAY:()=>{sfx('catch')}};
for(const k in FXL)engOn(k,FXL[k]);
