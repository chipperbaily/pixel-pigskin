/* ---------- v5.87 (#535 1) STADIUM'S PLAY SOUNDS: the pack has no sound code, so a STADIUM play was silent until the whistle. This listens to the pack's play events (n3Ev, n3.js) and makes PIXEL's own calls (fx-listen.js): the snap, the throw, the
   catch, the hit, a juke, a pick, with the buzz where the phone has one. No pop-up words (the view and the result say them) and nothing the shared code already plays (whistle, crowd, first down, touchdown). One name: N3S. ---------- */
const N3S=(()=>{
 const S={snd:0,last:'',at:0,log:[]};
 const play=(n,b)=>{const t=performance.now();if(S.last===n&&t-S.at<120)return;S.last=n;S.at=t;S.snd++;if(S.log.length<200)S.log.push(n);sfx(n);if(b)buzz(b)};
 const F={SNAP:()=>play('snap'),THROW:()=>play('throw'),PITCH:()=>play('throw'),PITCH_BACK:()=>play('throw'),CATCH:e=>{play('catch');try{sndSlap(isFinite(e.x)?+e.x:G.los)}catch(x){quiet('n3s:CATCH',x)}},CONTACT:()=>play('tackle',20),QB_HIT:()=>play('tackle',20),SACK:()=>play('tackle',60),
  FUMBLE:()=>play('tackle',60),BATTED:()=>play('catch'),INTERCEPTION:()=>{play('bad',60);try{sndHitStop()}catch(x){quiet('n3s:INTERCEPTION',x)}},JUKE:()=>play('juke')};
 {const e0=n3Ev;n3Ev=function(ev){const r=e0.apply(this,arguments);try{if(G&&!G.lv&&!HL.rp&&PEN.p&&!(PEN.p.setup&&PEN.p.setup.kick))for(const e of ev){const f=F[e&&(e.type||e.t)];if(f)f(e)}}catch(x){quiet('n3s:n3Ev',x)}return r}}
 return S})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{N3S})}catch(e){quiet('n3s:start',e)}})}catch(e){quiet('n3s:start',e)}
