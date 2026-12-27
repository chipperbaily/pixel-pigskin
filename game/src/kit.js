/* v4.65 (#148) EVERY TAP FEELS THE SAME (screen side; not in engine.js). A tap on a button, a tab or a tappable card gives one tiny tick (SOUND on)
   and a 6 ms buzz (BUZZ on, a phone that can). Never on the field during a live play (steering, throwing), never on text boxes or sliders. */
const KIT={t:0};
function kitTapTarget(e){try{const t=e.target&&e.target.closest?e.target.closest('button,[role=tab],summary,.kt-card,[data-pb]'):null;
 if(!t||t.disabled||t.closest('#gpz,#cfg,#ctp,#c'))return null;if(t.matches('input,select,textarea'))return null;return t}catch(x){return null}}
function kitLive(){try{return typeof G!=='undefined'&&G&&GMD&&(G.mode==='live'||G.mode==='kickaim')}catch(e){return false}}
function kitTick(){try{if(muted||!AC||AC.state!=='running')return;const now=AC.currentTime;if(now-KIT.t<.04)return;KIT.t=now;
 const o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.value=1650;g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(.022,now+.002);g.gain.exponentialRampToValueAtTime(.0001,now+.028);
 let out=null;try{out=sndDest(0,0,'fx')}catch(x){quiet('kit:kitTick',x)}o.connect(g);g.connect(out||AC.destination);o.start(now);o.stop(now+.035)}catch(e){quiet('kit:kitTick',e)}}
function kitTap(e){if(kitLive())return;const t=kitTapTarget(e);if(!t)return;kitTick();try{if(!(typeof G!=='undefined'&&G&&G.lv))buzz(6)}catch(x){quiet('kit:kitTap',x)}}
try{document.addEventListener('pointerdown',kitTap,{passive:true,capture:true})}catch(e){quiet('kit:start',e)}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{KIT,kitTapTarget,kitLive,kitTick})}catch(e){quiet('kit:start',e)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{lyNow,styShows,STY_TABLE})}catch(e){quiet('kit:start',e)}});   /* v4.68: the play-style layer for tests */
