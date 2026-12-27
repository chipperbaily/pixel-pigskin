/* ---------- v4.92 (#206 B): CASUAL BETWEEN-PLAY BEAT ----------
   About 3 s from the whistle to ready (PRESENTATION QUICK: about 1 s), skippable with a tap anywhere:
   the result shows at the spot (dbx.js); the players jog back from where the play ended toward the new line; the offense walks up the last yards;
   a short SET freeze (with the SET call); the player snaps when ready (HUT on the snap). On a first down the orange chain sticks move to the new line.
   Drawing only: the game's own positions are set by formation() as before; while the beat runs, render() draws each player (and the line and the
   chains) at an in-between spot, then puts the real values back. A snap or a tap ends it at once. CASUAL only (STY_TABLE beat).
   VOICE: SET and HUT use recorded clips when the build has them (src/snd/set.m4a, hut.m4a, optional hut2.m4a / hut3.m4a, read by mksnd.py), else the
   browser's text-to-speech as a placeholder (a deep, short voice), off when the sound is muted. The old made-in-code voice (SND_VOICE) stays off. */
const BEAT={on:null,arm:false,last:null};
const beatRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const beatWant=()=>{try{return styShows('beat')&&GMD&&G&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&!G.trn&&!n3Game()&&!beatRM()}catch(e){return false}};
const beatEnts=()=>[[G.qb],G.recs||[],G.ol||[],G.defs||[]];
const beatSnap=()=>beatEnts().map(L=>L.map(e=>e?{x:e.x,y:e.y}:null));
{const c0=continueDrive;continueDrive=function(){BEAT.arm=beatWant();return c0.apply(this,arguments)}}
{const f0=formation;formation=function(){if(!BEAT.arm)return f0.apply(this,arguments);BEAT.arm=false;
 const from=beatSnap(),l0=BEAT.last&&BEAT.last.g===G?BEAT.last:null;const r=f0.apply(this,arguments);
 try{const quick=(typeof presMode==='function'&&presMode()==='quick');BEAT.on={g:G,t0:performance.now(),dur:quick?1000:2900,from,los0:l0?l0.los:G.los,fd0:l0?l0.fd:G.fd,set:false}}catch(e){BEAT.on=null}
 return r}}
function beatK(){const b=BEAT.on;if(!b)return-1;if(!G||b.g!==G||G.mode!=='presnap'){BEAT.on=null;return-1}const k=(performance.now()-b.t0)/b.dur;if(k>=1){BEAT.on=null;return-1}return k}
const beatEase=t=>t<0?0:t>1?1:t*t*(3-2*t);
{const r0=render;render=function(){const k=beatK();
 if(k<0){try{if(G&&G.mode==='presnap'&&!BEAT.on)BEAT.last={g:G,los:G.los,fd:G.fd}}catch(e){quiet('beat:render',e)}return r0.apply(this,arguments)}
 const b=BEAT.on,E=beatEnts(),saved=[],jog=.58,walk=.82,fdMove=b.fd0!==G.fd;
 if(k>=walk&&!b.set){b.set=true;b.say=true;try{sndSetCall()}catch(e){quiet('beat:render',e)}b.say=false}
 try{E.forEach((L,gi)=>L.forEach((e,i)=>{const f=b.from[gi]&&b.from[gi][i];if(!e||!f||!isFinite(f.x))return;saved.push([e,e.x,e.y]);const off=gi===3?0:-3;   /* the offense jogs to 3 yd behind its spot, then walks up; the defense goes straight to its spot */
   if(k<jog){const t=beatEase(k/jog);e.x=f.x+(e.x+off-f.x)*t;e.y=f.y+(e.y-f.y)*t}else if(k<walk){const t=beatEase((k-jog)/(walk-jog));e.x=e.x+off*(1-t)}}));
  if(fdMove&&k<jog){const t=beatEase(k/jog);saved.push([G,'los',G.los],[G,'fd',G.fd]);G.los=b.los0+(G.los-b.los0)*t;G.fd=b.fd0+(G.fd-b.fd0)*t}}catch(e){quiet('beat:render',e)}
 try{return r0.apply(this,arguments)}finally{for(const s of saved){if(s[0]===G&&typeof s[1]==='string')G[s[1]]=s[2];else{s[0].x=s[1];s[0].y=s[2]}}}}}
/* a tap anywhere skips the beat (and does nothing else) */
document.addEventListener('pointerdown',e=>{try{if(BEAT.on&&G&&G.mode==='presnap'){BEAT.on=null;e.stopPropagation();e.preventDefault()}}catch(x){quiet('beat:on pointerdown',x)}},true);
/* VOICE: recorded clips when present, else text-to-speech (CASUAL) */
function beatSay(w){try{if(typeof muted!=='undefined'&&muted)return;if(!window.speechSynthesis||!styShows('beat'))return;const u=new SpeechSynthesisUtterance(w);u.pitch=.4;u.rate=1.15;u.volume=.9;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){quiet('beat:beatSay',e)}}
function beatClip(k){try{const ks=k==='hut'?['hut','hut2','hut3'].filter(x=>SND.buf[x]):SND.buf[k]?[k]:[];if(!ks.length)return false;return sndClip(ks[Math.floor(Math.random()*ks.length)],.8)}catch(e){return false}}
/* v5.11 (#230, owner: 'turn off the Hut word before plays for now. not the right timing'): BEAT_HUT=false plays no HUT at all (no speech, no hut clip, no synth bark); the code and the hut.m4a / hut2 / hut3 slots stay, so true brings it back */
const BEAT_HUT=false;
{const h0=sndHut;sndHut=function(){if(!BEAT_HUT){try{if(sndCan()){SND.set=1;SND.last='hut'}}catch(e){quiet('beat:sndHut',e)}return}const r=h0.apply(this,arguments);try{if(sndCan()&&styShows('beat')&&!beatClip('hut'))beatSay('Hut!')}catch(e){quiet('beat:sndHut',e)}return r}}
{const s0=sndSetCall;sndSetCall=function(){if(BEAT.on&&!BEAT.on.say)return;   /* during the beat SET comes at the freeze, not on the usual timer */const r=s0.apply(this,arguments);try{if(sndCan()&&styShows('beat')&&!beatClip('set'))beatSay('Set')}catch(e){quiet('beat:sndSetCall',e)}return r}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{BEAT,beatK})}catch(e){quiet('beat:start',e)}})}catch(e){quiet('beat:start',e)}
