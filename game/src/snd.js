/* ---------- v4.18 AMBIANCE PACK 1 (bulletin #65, prompt claude/pixel-pigskin-prompt-ambiance-pack.md). src/snd.js (+ src/snd-data.js, the embedded clips).
   Sound and drawing only: no grn() or Math.random draws (variety comes from sndRnd, its own number maker), nothing saved, the sim plays the same.
   0 BASICS: every sound goes through one master gain (MASTER_VOL) and a compressor (sndOut). The recorded clips (CC0, list in sounds-src\USED.txt) are decoded once
     after the first tap (sndDecode). A clip that is missing or will not decode falls back to a made sound (never silence where a sound used to be).
     Each sound gets a little pitch and volume variety (SND_VAR), crowd / whistle / HUT a short stadium echo (ECHO_MIX), and gentle left/right panning by the
     play's spot (PAN_MAX; centred when the phone is upright). iPhone: navigator.audioSession.type = 'playback' while SOUND is ON (where Safari has it).
   1 LIVING CROWD: a quiet bed (CROWD_BASE) in a hand-played game, louder while a runner is loose or a deep ball is up (CROWD_SWELL), hushed before a 3rd or 4th
     down snap (CROWD_HUSH); a cheer, a groan, the roar on top. Away games swap the cheers and groans. Not in the Training Room, DEFENSE ONLY, replays or menus
     (it fades out whenever the game frame stops: menu, pause, final screen, page hidden). SETTINGS > CROWD ON/OFF (device key pixelPigskin.crowd).
   2 SET... HUT: "SET" once the pre-snap has sat SET_AFTER s (never waited for), "HUT" on the snap itself. A whistle WHISTLE_DELAY s after each play ends.
   3 HITS BY SIZE: the CAMERA MOMENTS hit size (cm.js cmHitSize: 0 arm tackle .. 1 big hit or sack) picks a soft thud or a pad crack; a catch adds a slap.
   4 HIT-STOP: a hit over HITSTOP_MIN, a sack, a pick or a forced fumble holds the frame HITSTOP_MS (p4.js frame skips update). Follows PLAY CAM; never pre-snap.
   ---------- */
const CROWD_LAYER=.72,MASTER_VOL=1,CROWD_BASE=.045,CROWD_SWELL=.11,CROWD_HUSH=.018,CROWD_AWAY=.6,CHEER_VOL=.17,GROAN_VOL=.16,ROAR_VOL=.24,WHISTLE_VOL=.09,WHISTLE_DELAY=.18,HUT_VOL=.11,SET_AFTER=1.1,
 HIT_BIG_VOL=.34,HIT_SM_VOL=.2,SLAP_VOL=.13,SND_VAR=.08,ECHO_MIX=.16,PAN_MAX=.35,HITSTOP_MS=80,HITSTOP_MIN=.7;
const CROWD_K='pixelPigskin.crowd';
/* v4.21 (#70) SOUND SETTINGS: three volumes, 0-100 each (device keys pixelPigskin.vol.fx / .crowd / .music), each its own gain into the master; 0 = off.
   EFFECTS = hits, whistle, HUT, slap, the beeps and the fanfares; CROWD = the bed, cheers, groans and the roar; MUSIC = the menu music (mus.js).
   MUSIC is OFF until the player turns it on (v5.84, #514); it then comes in at VOL_ON.music (18). VOL_MUSIC0 is the slider's place for full loudness (MUSIC_VOL); 100 is about 3x that. The old CROWD / MUSIC ON-OFF keys carry over (OFF = 0).
   PLAY SOUND ON SILENT (pixelPigskin.silent, default OFF): navigator.audioSession.type 'ambient' (respects the silent switch, plays alongside the phone's own music)
   or 'playback' (ON). Where audioSession does not exist the row is hidden and nothing changes.
   DUCK: a fanfare or the roar lowers the crowd bed and the menu music to DUCK_TO for its length (sndDuck). */
const VOL_K='pixelPigskin.vol.',VOL_DEF={fx:100,crowd:100,music:0},VOL_ON={fx:100,crowd:100,music:18},VOL_MUSIC0=35,SIL_K='pixelPigskin.silent',DUCK_TO=.4;
function volGet(k){return sgv('vol.'+k,VOL_DEF[k])}   /* v4.46: set.js (enc vol; the old CROWD / MUSIC off keys still read as 0) */
const volGain=k=>k==='music'?volGet('music')/VOL_MUSIC0:volGet(k)/100;
function volSet(k,v){v=Math.max(0,Math.min(100,Math.round(+v||0)));ssv('vol.'+k,v);volApply();if(k==='crowd'&&!v)sndBedStop(.3);if(k==='music'&&!v){try{musStop(.15)}catch(e){quiet('snd:volSet',e)}}if(k==='fx'&&!v){try{if(MU.fan){musSecEnd(MU.fan,.15);MU.fan=null}}catch(e){quiet('snd:volSet',e)}}}
function volApply(){try{if(!AC)return;const t=AC.currentTime;if(SND.fx)SND.fx.gain.setTargetAtTime(volGain('fx'),t,.03);if(SND.cb)SND.cb.gain.setTargetAtTime(volGain('crowd'),t,.03);
 if(typeof MU!=='undefined'){if(MU.mv)MU.mv.gain.setTargetAtTime(volGain('music'),t,.03);if(MU.fb)MU.fb.gain.setTargetAtTime(musFanGain(),t,.03)}}catch(e){quiet('snd:volApply',e)}}
const silOn=()=>sgv('silent',0)===1;
const silCan=()=>{try{return !!navigator.audioSession}catch(e){return false}};
function silApply(){try{if(navigator.audioSession&&!muted)navigator.audioSession.type=silOn()?'playback':'ambient'}catch(e){quiet('snd:silApply',e)}}
function silSet(on){ssv('silent',on?1:0);silApply()}
const SND={out:null,echo:null,buf:{},dec:0,bed:null,bedG:null,bedT:0,lvl:0,tick:0,hit:0,hitT:0,set:0,pre:0,hs:0,ns:2463534242};
const crowdOn=()=>volGet('crowd')>0;
function crowdSet(on){volSet('crowd',on?(volGet('crowd')||100):0)}
/* own little number maker (xorshift), so no game roll moves */
function sndRnd(){let x=SND.ns;x^=x<<13;x^=x>>>17;x^=x<<5;SND.ns=x>>>0;return SND.ns/4294967296}
function sndAC(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C()}return AC}
function sndOut(){const a=sndAC();if(!a)return null;
 if(!SND.out){const m=a.createGain();m.gain.value=MASTER_VOL;let c=null;try{c=a.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=12;c.ratio.value=4;c.attack.value=.004;c.release.value=.2}catch(e){c=null}
  if(c){m.connect(c);c.connect(a.destination)}else m.connect(a.destination);SND.out=m;
  SND.fx=a.createGain();SND.fx.gain.value=volGain('fx');SND.fx.connect(m);SND.cb=a.createGain();SND.cb.gain.value=volGain('crowd');SND.cb.connect(m);
  SND.duck=a.createGain();SND.duck.gain.value=1;SND.duck.connect(SND.cb);   /* the bed goes through the duck */
  try{const n=Math.floor(a.sampleRate*.7),b=a.createBuffer(2,n,a.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++){const t=i/n;d[i]=(sndRnd()*2-1)*Math.pow(1-t,3)*(i<a.sampleRate*.012?0:1)}}
   const mk=bus=>{const cv=a.createConvolver();cv.buffer=b;const g=a.createGain();g.gain.value=ECHO_MIX;cv.connect(g);g.connect(bus);return cv};SND.efx=mk(SND.fx);SND.ecb=mk(SND.cb);SND.echo=SND.efx}catch(e){SND.echo=null}}
 silApply();   /* v4.21: 'ambient' unless PLAY SOUND ON SILENT */
 if(!SND.dec)sndDecode();return SND.out}
/* the embedded clips (snd-data.js), decoded once; a failure leaves that cue on its made sound */
/* v4.63 (#144): the clips are a JSON text block after the game script (build.sh), parsed here at the first tap instead of compiled at start */
function sndData(){try{if(typeof SND_DATA!=='undefined')return SND_DATA;const e=document.getElementById('snddata');if(e)return JSON.parse(e.textContent);return SND.ext||null}catch(e){return null}}
/* v5.43 (#337 B): the release copy carries no #snddata; its clips are their own file, SND_FILE (snd-<hash>.json, set by rel.js), fetched once the start-up screen
   has gone (sndFetch from p4.js's last line) and kept by sw.js under its own name, so a game release doesn't download them again. Offline on a first visit the
   fetch fails quietly: the game plays with its made sounds and says nothing. The full build (index.html) still has #snddata and never fetches. */
function sndFetch(){try{if(SND.ext||typeof window.SND_FILE==='undefined'||document.getElementById('snddata')||typeof fetch!=='function')return;
 const F=window.SND_FILE,CN=(typeof IS_BETA!=='undefined'&&IS_BETA)?'pixel-pigskin-sndb':'pixel-pigskin-snd';   /* the same cache names as sw.js SNDC */
 fetch(F).then(r=>{if(!r.ok)return null;try{if(window.caches){const cp=r.clone();window.caches.open(CN).then(c=>c.match(F).then(hit=>hit?0:c.keys().then(ks=>Promise.all(ks.filter(k=>/\/snd-[0-9a-f]{8}\.json$/.test(k.url)&&!k.url.endsWith('/'+F)).map(k=>c.delete(k)))).then(()=>c.put(F,cp)))).catch(()=>{})}}catch(e){quiet('snd:sndFetch',e)}return r.json()})   /* on a first visit sw.js may not control the page yet: keep the file in its cache from here too, so the next start offline has sound */
  .then(d=>{if(!d)return;SND.ext=d;if(AC&&!SND.dec)sndDecode()}).catch(()=>{})}catch(e){quiet('snd:sndFetch',e)}}
function sndDecode(){if(!AC)return;const D=sndData();if(!D){if(typeof window.SND_FILE==='undefined')SND.dec=1;return}SND.dec=1;
 for(const k of Object.keys(D)){try{const s=atob(D[k]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  const p=AC.decodeAudioData(u.buffer,b=>{SND.buf[k]=b},()=>{});if(p&&p.catch)p.catch(()=>{})}catch(e){quiet('snd:sndDecode',e)}}}
/* the first tap or key wakes the sound (iPhone needs it in a gesture) */
function sndWake(){try{if(muted)return;const a=sndAC();if(!a)return;if(a.state==='suspended'&&a.resume)a.resume();sndOut()}catch(e){/*fine: sound*/}}
['pointerdown','keydown','touchend'].forEach(t=>{try{document.addEventListener(t,sndWake,{passive:true})}catch(e){quiet('snd:start',e)}});
/* left/right by the play's spot; centred when the phone is upright */
function sndPan(x){try{if(!G||innerHeight>innerWidth||x==null)return 0;return clamp((x-(G.los||0)-8)/35,-1,1)*PAN_MAX}catch(e){return 0}}
function sndDest(pan,echo,bus){const a=AC,o=sndOut();if(!o)return null;const cr=bus==='c'||bus==='bed';let d=bus==='bed'?SND.duck:cr?SND.cb:SND.fx;if(!d)d=o;const ev=cr?SND.ecb:SND.efx;
 if(pan&&a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=pan;p.connect(o);d=p}
 if(echo&&ev){const s=a.createGain();s.gain.value=1;s.connect(d);s.connect(ev);d=s}return d}
/* a recorded clip: true if it played */
function sndClip(k,vol,o){o=o||{};const b=SND.buf[k];if(!b||muted)return false;try{const a=AC,d=sndDest(o.pan||0,o.echo,o.bus);if(!d)return false;
 const s=a.createBufferSource();s.buffer=b;s.playbackRate.value=(o.rate||1)*(o.flat?1:1+(sndRnd()-.5)*SND_VAR);
 const g=a.createGain(),t=a.currentTime+(o.at||0),v=vol*(1+(sndRnd()-.5)*SND_VAR*2),dur=o.dur||b.duration;
 g.gain.setValueAtTime(v,t);if(o.dur){g.gain.setValueAtTime(v,t+Math.max(.01,dur-.06));g.gain.linearRampToValueAtTime(.0001,t+dur)}
 let n=s;if(o.lp){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);n=f}n.connect(g);g.connect(d);s.start(t,o.off||0);s.stop(t+dur+.05);SND.last=k;return true}catch(e){return false}}   /* SND.last: the last cue, for the checks */
/* made sounds */
let SND_NB=null;
function sndNoiseBuf(){if(SND_NB)return SND_NB;const a=AC,n=Math.floor(a.sampleRate*2),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);let p=0;for(let i=0;i<n;i++){p=p*.6+(sndRnd()*2-1)*.4;d[i]=p*1.6}SND_NB=b;return b}
function sndNoise(vol,dur,ft,f0,f1,o){o=o||{};try{const a=AC,d=sndDest(o.pan||0,o.echo,o.bus);if(!d)return;const s=a.createBufferSource();s.buffer=sndNoiseBuf();s.loop=true;
 const f=a.createBiquadFilter();f.type=ft;f.Q.value=o.q||.7;const t=a.currentTime+(o.at||0);f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.exponentialRampToValueAtTime(f1,t+dur);
 const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+(o.atk||.01));g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(f);f.connect(g);g.connect(d);s.start(t,sndRnd()*1.5);s.stop(t+dur+.05)}catch(e){quiet('snd:sndNoise',e)}}
function sndTone(f0,f1,vol,dur,ty,o){o=o||{};try{const a=AC,d=sndDest(o.pan||0,o.echo);if(!d)return;const s=a.createOscillator();s.type=ty||'sine';const t=a.currentTime+(o.at||0);
 s.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)s.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.006);
 g.gain.exponentialRampToValueAtTime(.0001,t+dur);let n=s;if(o.f1){const b1=a.createBiquadFilter(),b2=a.createBiquadFilter(),m=a.createGain();b1.type=b2.type='bandpass';b1.frequency.value=o.f1;b2.frequency.value=o.f2;b1.Q.value=b2.Q.value=5;s.connect(b1);s.connect(b2);b1.connect(m);b2.connect(m);n=m}
 n.connect(g);g.connect(d);s.start(t);s.stop(t+dur+.05)}catch(e){quiet('snd:sndTone',e)}}
/* a barked syllable: a breath or hiss, the vowel (two formants), a hard stop */
function sndBark(h,f1,f2,p,at){const o={echo:1,at};if(h==='s')sndNoise(HUT_VOL*.5,.09,'highpass',4500,0,o);else sndNoise(HUT_VOL*.6,.05,'bandpass',1500,0,o);
 sndTone(p*1.1,p*.85,HUT_VOL*2.2,.13,'sawtooth',{echo:1,at:(at||0)+.04,f1,f2});sndNoise(HUT_VOL*.5,.02,'highpass',3000,0,{echo:1,at:(at||0)+.17})}
/* ---- cues ---- */
const sndCan=()=>{try{return !muted&&!!sndOut()}catch(e){return false}};
/* v4.28: the made-in-code SET / HUT voice is off (owner: it sounded like a clipped "check"); SND_VOICE=1 brings it back. The snap still has its thud/whistle cues. */
const SND_VOICE=0;
function sndHut(){if(!sndCan())return;SND.set=1;SND.last='hut';if(SND_VOICE)sndBark('h',640,1190,128+sndRnd()*14)}
function sndSetCall(){if(!sndCan())return;SND.set=1;SND.last='set';if(SND_VOICE)sndBark('s',530,1840,136+sndRnd()*10)}
function sndWhistle(){if(!sndCan())return;if(sndClip('whistle',WHISTLE_VOL,{echo:1,at:WHISTLE_DELAY,dur:.42}))return;
 SND.last='whistle*';const o={echo:1,at:WHISTLE_DELAY};sndTone(2790,2760,WHISTLE_VOL*.5,.38,'sine',o);sndTone(2860,2830,WHISTLE_VOL*.4,.38,'sine',o)}
/* the hit: k = 0 .. 1 */
function sndHit(k,x){if(!sndCan())return;SND.hitT=(AC&&AC.currentTime)||0;const pan=sndPan(x),big=k>=.55,i=Math.floor(sndRnd()*3);
 if(sndClip((big?'big':'thud')+i,big?HIT_BIG_VOL*(.75+.25*k):HIT_SM_VOL*(.6+.6*k),{pan}))return;
 SND.last=big?'big*':'thud*';if(big){sndNoise(.16,.14,'lowpass',2200,500,{pan});sndTone(150,60,.18,.14,'sine',{pan})}else{sndNoise(.09,.09,'lowpass',1000,300,{pan});sndTone(110,70,.08,.09,'sine',{pan})}}
function sndSlap(x){if(!sndCan())return;sndClip('slap',SLAP_VOL,{pan:sndPan(x)})}
/* v6.71 (#853, owner: 'maybe include a sound effect sometimes'): the defense shifts into another look: a linebacker claps twice, about every other time. Recorded claps (the slap, a little deeper, far off); no made-up voice, that one was off since v4.28 */
function sndShift(){if(!sndCan()||sndRnd()>=.5)return;const o={rate:.8,echo:1,pan:(sndRnd()-.5)*.5};if(sndClip('slap',SLAP_VOL*1.5,{...o,at:.12}))sndClip('slap',SLAP_VOL*1.8,{...o,at:.42})}
/* the crowd */
const sndAway=()=>{try{return G&&G.home===false}catch(e){return false}};
/* v4.28: the crowd plays in the TRAINING ROOM too (owner: muting EFFECTS there left no sound at all) */
const sndCrowdOk=()=>{try{return !muted&&crowdOn()&&G&&!G.dfo&&!(RPL&&RPL.el&&RPL.el.classList.contains('on'))&&!(HL&&HL.rp)}catch(e){return false}};
/* good = good for the user: the home crowd cheers it, an away crowd groans */
function sndFan(good,big){if(!sndCrowdOk()||!sndOut())return;const c=sndAway()?!good:good,v=sndAway()?CROWD_AWAY:1;
 if(c){if(!sndClip('cheer',CHEER_VOL*v*(big?1.2:1),{echo:1,dur:big?3.4:2.2,bus:'c'}))(SND.last='cheer*',sndNoise(CHEER_VOL*.5*v,1.5,'bandpass',1100,1500,{echo:1,atk:.2,q:.5,bus:'c'}))}
 else if(!sndClip('groan',GROAN_VOL*v,{echo:1,lp:1800,bus:'c'})){SND.last='groan*';sndNoise(GROAN_VOL*.5*v,1.4,'lowpass',900,280,{echo:1,atk:.15,bus:'c'})}}
function sndRoar(){if(muted||!sndOut()||!crowdOn())return !!(muted||!crowdOn());const v=sndAway()?.45:1;const r=sndClip('roar',ROAR_VOL*v,{echo:1,bus:'c'});if(r)sndDuck(2.4);return r}   /* v4.21: on the crowd bus (CROWD 0 = no roar); it ducks the bed */
/* v5.88 (#535 4, owner: "Use sound c") THE TOUCHDOWN SOUND, the game's own: a short pixel fanfare with a drum (snd/td.m4a, made in code), always at the same pitch. EFFECTS volume. Before the clips are ready: the old three beeps */
const TD_VOL=.3;
function sndTd(){if(!sndCan())return;if(sndClip('td',TD_VOL,{flat:1})){sndDuck(1.8);return}sfx('td')}
/* lower the crowd bed and the menu music for a while */
function sndDuck(sec){try{if(!AC)return;const t=AC.currentTime;for(const g of [SND.duck,typeof MU!=='undefined'?MU.bus:null]){if(!g)continue;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(DUCK_TO,t+.12);g.gain.setValueAtTime(DUCK_TO,t+Math.max(.2,sec-.4));g.gain.linearRampToValueAtTime(1,t+sec)}}catch(e){quiet('snd:sndDuck',e)}}
function sndBedStart(){if(SND.bed||!sndCrowdOk())return;const a=AC;if(!a||!sndOut())return;try{
 const s=a.createBufferSource(),b=SND.buf.crowd,b2=b&&SND.buf.crowd2;const g=a.createGain();g.gain.value=.0001;
 /* v4.30 (bulletin #81): two voice-free layers of different lengths (17.2 s and 23.0 s) at random offsets, so the bed only lines up again after minutes; each at CROWD_LAYER so the sum keeps the old level */
 if(b){const k=b2?CROWD_LAYER:1;const mk=(bf,src)=>{src.buffer=bf;src.loop=true;src.loopStart=0;src.loopEnd=bf.duration;const lg=a.createGain();lg.gain.value=k;src.connect(lg);lg.connect(g)};mk(b,s);
  if(b2){const s2=a.createBufferSource();mk(b2,s2);s2.start(a.currentTime,sndRnd()*(b2.duration-.5));SND.bed2=s2}}
 else{s.buffer=sndNoiseBuf();s.loop=true;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.4;s.connect(f);f.connect(g)}
 const d=sndDest(0,1,'bed');g.connect(d);s.start(a.currentTime,b?sndRnd()*(b.duration-.5):0);SND.bed=s;SND.bedG=g;SND.lvl=0;SND.rec=b?(b2?2:1):0}catch(e){SND.bed=null}}
function sndBedStop(fade){const s=SND.bed,s2=SND.bed2,g=SND.bedG;SND.bed=null;SND.bed2=null;SND.bedG=null;if(!s)return;try{const t=AC.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(.0001,t,(fade||.4)/3);s.stop(t+(fade||.4)+.1);if(s2)s2.stop(t+(fade||.4)+.1)}catch(e){/*fine: sound*/}}
/* the crowd's level for this frame */
function sndLevel(){const g=G;if(!g)return 0;const base=g.mode==='presnap'&&g.down>=3&&!g.pat?CROWD_HUSH:CROWD_BASE;
 if(g.mode!=='live'||!g.play)return base;const p=g.play;
 if(p.phase==='air'&&p.deep)return sndAway()?base*.8:CROWD_SWELL;
 const c=(p.ret&&p.ret.car)||(p.phase!=='back'&&p.phase!=='air'&&p.runner)||null;if(!c)return base;
 const dir=p.ret?-1:1;let open=true;for(const d of (p.ret?[g.qb,...(g.recs||[]),...(g.ol||[])]:(g.defs||[]))){if(!d||d===c||d.fall!=null)continue;const ax=(d.x-c.x)*dir;if(ax>-1&&ax<5&&Math.abs(d.y-c.y)<6){open=false;break}}
 if(!open)return base*1.3;return (sndAway()===!p.ret)?base*.8:CROWD_SWELL}
/* every game frame (p4.js frame): the bed, SET */
function sndTick(dt){SND.tick=performance.now();if(!G)return;
 if(G.mode==='presnap'){SND.pre+=dt;if(!SND.set&&SND.pre>=SET_AFTER&&!G.online&&!OL.on&&!G.pat)sndSetCall()}else{SND.pre=0;SND.set=0}
 if(!sndCrowdOk()||G.mode==='over'){if(SND.bed)sndBedStop(.6);return}
 if(!SND.bed){if(AC&&AC.state==='running')sndBedStart();if(!SND.bed)return}
 if((!SND.rec&&SND.buf.crowd)||(SND.rec===1&&SND.buf.crowd2)){sndBedStop(.8);return}   /* the recorded loop has just decoded: swap the made noise for it */
 const L=sndLevel();if(Math.abs(L-SND.lvl)>.002){SND.lvl=L;try{SND.bedG.gain.setTargetAtTime(L,AC.currentTime,L>CROWD_BASE?.35:.6)}catch(e){quiet('snd:sndTick',e)}}}
/* the game frame stopped (menu, pause, final screen, hidden page): fade the bed out */
setInterval(()=>{try{if(SND.bed&&(performance.now()-SND.tick>350||document.hidden||(typeof GPZ!=='undefined'&&GPZ.on)))sndBedStop(.8)}catch(e){quiet('snd:start',e)}},250);
document.addEventListener('visibilitychange',()=>{try{if(document.hidden)sndBedStop(.2)}catch(e){quiet('snd:on visibilitychange',e)}});
/* 4: hit-stop (page only: the screen frame skips update while it runs) */
function sndHitStop(){try{if(!pcOn()||(typeof presQuick==='function'&&presQuick())||!G||G.mode!=='live')return;SND.hs=performance.now()+HITSTOP_MS}catch(e){quiet('snd:sndHitStop',e)}}
const sndHsOn=()=>SND.hs>0&&performance.now()<SND.hs;
/* SETTINGS: EFFECTS, CROWD (and MUSIC in mus.js) sliders, hidden while SOUND is OFF; PLAY SOUND ON SILENT where the phone has it */
function volRow(k,cls,label,note){const v=volGet(k);return stRow(cls+(muted?' crh':''),label,`<input type="range" class="vrng" min="0" max="100" step="5" value="${v}" data-vol="${k}" aria-label="${label} VOLUME" aria-valuetext="${v ? v : 'OFF'}"><span class="vnum" data-vn="${k}">${v||'OFF'}</span>${vmuBtn(k,v,label)}`,note)}
/* v4.25 MUTE on each sound row: one tap to 0, a second tap back to the level it had (pixelPigskin.vol.<k>.last) */
const vmuBtn=(k,v,label)=>`<button type="button" class="btn xs ${v?'alt':'sel'} vmu" data-vmu="${k}" aria-pressed="${!v}" aria-label="${v?'Mute':'Unmute'} ${String(label||k).toLowerCase()}">${v?'MUTE':'MUTED'}</button>`;
/* v4.40 (bulletin #98, owner: "have the music half the volume, by default"): MUSIC comes on at 18 (half of the old 35; volGain still counts 35 as the old full level). A level a player set stays. v5.84 (#514): the default is off. */
function volMute(k){const v=volGet(k);if(v>0){try{localStorage.setItem(VOL_K+k+'.last',String(v))}catch(e){quiet('snd:volMute',e)}volSet(k,0)}else{let l=0;try{l=+localStorage.getItem(VOL_K+k+'.last')||0}catch(e){/*fine: storage*/}volSet(k,l>0?l:VOL_ON[k]);try{sndWake()}catch(e){quiet('snd:volMute',e)}}
 try{crowdSync()}catch(e){quiet('snd:volMute',e)}try{musTick()}catch(e){quiet('snd:volMute',e)}volPaint();return volGet(k)}
function volPaint(){try{document.querySelectorAll('[data-vmu]').forEach(b=>{const k=b.dataset.vmu,v=volGet(k),lab=(b.getAttribute('aria-label')||'').replace(/^(Mute|Unmute) /,'');b.textContent=v?'MUTE':'MUTED';b.classList.toggle('alt',!!v);b.classList.toggle('sel',!v);b.setAttribute('aria-pressed',String(!v));b.setAttribute('aria-label',(v?'Mute ':'Unmute ')+lab)});
 document.querySelectorAll('[data-vol]').forEach(r=>{const v=volGet(r.dataset.vol);if(+r.value!==v)r.value=v;r.setAttribute('aria-valuetext',v?String(v):'OFF')});document.querySelectorAll('[data-vn]').forEach(x=>{const v=volGet(x.dataset.vn);x.textContent=v||'OFF'})}catch(e){quiet('snd:volPaint',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-vmu]');if(!b)return;e.preventDefault();volMute(b.dataset.vmu)}catch(x){quiet('snd:on click',x)}});
const fxRow=()=>volRow('fx','fxw','EFFECTS','Hits, the whistle, the snap count, the beeps, and the fanfare when you score or win. 0 turns them off.');
function crowdRow(){return volRow('crowd','cdw','CROWD','A crowd you can hear all game: it cheers, groans and goes quiet before a big down. 0 turns it off.')}
function silRow(){return silCan()?stRow('slw'+(muted?' crh':''),'PLAY SOUND ON SILENT',SNB('slw','',silOn(),'sil'),'On: the game plays even with the ring switch on silent, and pauses your own music. Off: it follows the switch and plays alongside your music.'):''}
function crowdSync(){try{document.querySelectorAll('.stw.cdw,.stw.fxw,.stw.mzw,.stw.slw').forEach(e=>e.classList.toggle('crh',muted));
 document.querySelectorAll('[data-vol]').forEach(r=>{const k=r.dataset.vol,v=volGet(k);if(+r.value!==v)r.value=v;r.setAttribute('aria-valuetext',v?String(v):'OFF')});document.querySelectorAll('[data-vn]').forEach(s=>{const v=volGet(s.dataset.vn);s.textContent=v||'OFF'});
 document.querySelectorAll('.slw [data-sil]').forEach(b=>{const v=(b.dataset.sil==='1')===silOn();b.classList.toggle('alt',!v);b.classList.toggle('sel',v);b.setAttribute('aria-pressed',v?'true':'false')})}catch(e){quiet('snd:crowdSync',e)}}
document.addEventListener('input',e=>{try{const r=e.target.closest&&e.target.closest('[data-vol]');if(!r)return;volSet(r.dataset.vol,r.value);crowdSync();try{musTick()}catch(x){quiet('snd:on input',x)};volPaint()}catch(x){quiet('snd:on input',x)}});
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-sil]');if(b){silSet(b.dataset.sil==='1');crowdSync()}if(e.target.closest&&e.target.closest('[data-snd]')){crowdSync();if(muted)sndBedStop(.2);else silApply()}}catch(x){quiet('snd:on click',x)}});
