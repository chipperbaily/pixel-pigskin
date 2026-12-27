/* own names hidden (#556): 28 names stay in this file. A new name another file needs: add it to the let line. */
{/* v4.70 (#146) AMBIANCE PACK 3: the game gets louder when it matters, and weather you can hear. Screen side only (not in engine.js): it reads G and
   listens to engine events through the same engEmit wrap as crumb.js; no sound call is added to an engine file, no game random is used (sndRnd).
   No setting: it follows SOUND, CROWD, MUSIC and PRESENTATION as they are. */
/* ----- STAKES: 0 (sleepy) to 1 (packed). The constants first; the update note has the example table. */
const STK_Q=[0,.05,.08,.12,.28],STK_OT=.6,STK_CLOSE=8,STK_BLOW=14,STK_CLOSE_Q4=.22,STK_LAST2=.25,STK_RZ=.08,STK_BIGDOWN=.1,STK_PO=.15,STK_TITLE=.3,STK_BASE=.12;
const STK_TITLE_RE=/CHAMPIONSHIP|FINAL|TITLE|BOWL/i,STK_PO_RE=/PLAYOFF|SEMIFINAL|CHAMPIONSHIP|FINAL|BOWL|WILD CARD|QUARTERFINAL|TITLE|ROUND/i;
/* pure: g = {q (1-4, 5 = OT), qLeft (s left in the quarter), me, op, down, los (0-100 toward their goal), pre (before a snap), kind ('reg'|'po'|'title')} */
function stkOf(g){let s=STK_BASE+(g.q>=5?STK_OT:STK_Q[Math.max(1,Math.min(4,g.q))]);const d=Math.abs((g.me|0)-(g.op|0));
 if(g.q>=3&&d>=STK_BLOW)s=Math.min(s,.08);   /* a blowout in the second half is sleepy whatever else */
 else{if(g.q>=4&&d<=STK_CLOSE)s+=STK_CLOSE_Q4;if((g.q===4||g.q===2)&&g.qLeft<=120&&d<=STK_CLOSE)s+=g.q===4?STK_LAST2:STK_LAST2*.4;
  if(g.los>=80)s+=STK_RZ;if(g.pre&&g.down>=3)s+=STK_BIGDOWN}
 if(g.kind==='title')s+=STK_TITLE;else if(g.kind==='po')s+=STK_PO;return Math.max(0,Math.min(1,s))}
function stkKind(){try{const l=String(G&&G.label||'');if(STK_TITLE_RE.test(l))return'title';if(STK_PO_RE.test(l)||(S&&S.phase==='playoff'))return'po'}catch(e){quiet('stk:stkKind',e)}return'reg'}
function stkNow(){try{if(!G||G.dfo)return 0;const ql=qLbl(G),q=G.ot?5:(+String(ql).replace(/\D/g,'')||1),qLeft=G.ot?G.clock:Math.max(0,G.clock-(4-Math.min(4,q))*G.qLen);
  return stkOf({q,qLeft,me:G.me,op:G.op,down:G.down,los:G.los,pre:G.mode==='presnap'||G.mode==='dcall',kind:stkKind()})}catch(e){return 0}}
const STK={v:0,t:0,beat:0,nb:0,pat:0,rain:null,rainG:null};
const stkOk=()=>{try{return sndCrowdOk()&&GMD&&!G.online&&!OL.on&&!G.trn&&!(typeof TRN!=='undefined'&&TRN.on)&&!G.tut}catch(e){return false}};
/* ----- 1. the crowd follows STAKES: the bed up to 2x (a playoff game a little fuller), cheers and groans up to 1.5x; on the road YOUR big downs get loud (no hush) */
{const lv0=sndLevel;sndLevel=function(){let L=lv0();try{if(!stkOk())return L;const k=STK.v=stkNow(),g=G;
  if(g.mode==='presnap'&&g.down>=3&&!g.pat){if(!sndAway())return L;L=CROWD_BASE*1.6}   /* at home the crowd hushes for your big downs (unscaled, as before); on the road it gets loud */
  L*=1+k*(stkKind()==='reg'?1:1.1);const w=wxLook();if(w==='rain')L*=.88;else if(w==='snow')L*=.78}catch(e){quiet('stk:sndLevel',e)}return L}}
{const clip0=sndClip;sndClip=function(k,vol,o){try{o=o||{};if(o.bus==='c'&&G&&stkOk())vol*=1+.5*(STK.v||stkNow());   /* cheers, groans, roars */
  if(G&&wxLook()==='snow'&&!o.lp&&/^(whistle|big|thud)/.test(k))o.lp=3200}catch(e){quiet('stk:sndClip',e)}return clip0(k,vol,o)}}   /* snow: the whistle and hits a touch duller */
/* ----- weather: the crowd bed is muffled in rain and snow (a lowpass on its way out); rain adds a soft hiss bed on the crowd bus */
{const bs0=sndBedStart;sndBedStart=function(){bs0();try{const w=G&&wxLook();if(!SND.bedG||!w)return;const a=AC,f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=w==='rain'?2800:2200;f.Q.value=.5;
  SND.bedG.disconnect();SND.bedG.connect(f);f.connect(sndDest(0,1,'bed'));SND.wx=w}catch(e){quiet('stk:sndBedStart',e)}}}
function stkRainOn(){if(STK.rain||!AC)return;try{const a=AC,s=a.createBufferSource();s.buffer=sndNoiseBuf();s.loop=true;const hp=a.createBiquadFilter();hp.type='highpass';hp.frequency.value=2200;
  const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=9000;const g=a.createGain();g.gain.value=.0001;s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(sndDest(0,0,'c'));
  s.start(a.currentTime,sndRnd()*1.5);g.gain.setTargetAtTime(.016,a.currentTime,.8);STK.rain=s;STK.rainG=g}catch(e){STK.rain=null}}
function stkRainOff(f){const s=STK.rain,g=STK.rainG;STK.rain=null;STK.rainG=null;if(!s)return;try{const t=AC.currentTime;g.gain.setTargetAtTime(.0001,t,(f||.5)/3);s.stop(t+(f||.5)+.1)}catch(e){/*fine: sound*/}}
/* ----- the late big-down build: a drumline (follows MUSIC) while the play is called; when THEY have the ball (your defense is calling) the crowd adds stomp-stomp-clap.
   It stops at the snap. PRESENTATION QUICK skips it. */
const STK_BUILD=.55,STK_BPM=132;
function stkBuildWanted(){try{if(!stkOk()||(typeof presQuick==='function'&&presQuick()))return null;const g=G;if(!(g.mode==='presnap'||g.mode==='dcall')||g.pat||g.down<3)return null;
  if(stkNow()<STK_BUILD)return null;return g.mode==='dcall'||g.poss==='opp'?'def':'off'}catch(e){return null}}
function stkSnare(v,at){sndNoise(v,.07,'highpass',2600,0,{at,q:.6})}
function stkStomp(v,at){sndNoise(v,.16,'lowpass',140,90,{at,bus:'c',q:.8})}
function stkClap(v,at){sndNoise(v,.09,'bandpass',1400,1700,{at,bus:'c',q:.9})}
function stkStep(){try{const w=stkBuildWanted();if(!w){STK.nb=0;return}const a=AC;if(!a||a.state!=='running')return;const now=a.currentTime,beat=60/STK_BPM/2;   /* eighth notes */
  if(!STK.nb||STK.nb<now)STK.nb=now+.05;
  const mv=(()=>{try{return Math.min(1,volGet('music')/35)}catch(e){return 0}})(),cr=(()=>{try{return crowdOn()?1:0}catch(e){return 0}})();
  while(STK.nb<now+.25){const i=STK.beat++%8,t=STK.nb-now;
   if(mv>0){const acc=i===0||i===4;stkSnare((acc?.05:.028)*mv,t);if(i===7)stkSnare(.02*mv,t+beat/2)}   /* a snare roll pattern, accents on 1 and 3 */
   if(w==='def'&&cr){if(i===0||i===2)stkStomp(.09,t);else if(i===4)stkClap(.07,t)}   /* stomp, stomp, CLAP (no voices, no words) */
   STK.nb+=beat}}catch(e){quiet('stk:stkStep',e)}}
/* ----- the tick: STAKES, the rain bed, the build */
setInterval(()=>{try{if(!G||!GMD||typeof AC==='undefined'||!AC){stkRainOff(.3);return}STK.v=stkNow();
  if(stkOk()&&G.mode!=='over'&&wxLook()==='rain'&&SND.bed)stkRainOn();else stkRainOff(.6);
  if(SND.bed&&SND.wx!==(wxLook()||undefined)&&wxLook())sndBedStop(.5);   /* the weather changed under a running bed (a new game): it restarts muffled */
  stkStep()}catch(e){quiet('stk:start',e)}},60);
/* ----- big moments late get a bigger roar; a windy kick gets a gust */
function stkMoment(ev,d){try{if(!G)return;
  if(ev==='KICK'||ev==='KICK_AIM_GO'){const mph=G.wind?(typeof windMph==='function'?windMph(G.wind.c,G.wind.a):Math.hypot(G.wind.c||0,G.wind.a||0)):0;   /* v4.73 (#155): the same mph the wind line says */if(mph>=6&&!muted&&AC){const v=Math.min(.09,.03+.006*(mph-6));sndNoise(v,1.1,'bandpass',500,1400,{atk:.35,q:.4})}return}
  if(!stkOk()||STK.v<.6)return;
  if(ev==='TOUCHDOWN'||ev==='D_PICK_SIX'||ev==='D_TAKEAWAY'||ev==='BIG_PLAY'){const lead=(G.me|0)-(G.op|0);if(ev!=='TOUCHDOWN'||lead>=0&&lead<=7)sndFan(true,true)}}catch(e){quiet('stk:stkMoment',e)}}
try{const em0=engEmit;engEmit=function(ev,d){const r=em0(ev,d);stkMoment(ev,d);return r}}catch(e){quiet('stk:start',e)}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{stkOf,stkNow,STK,stkBuildWanted,stkKind})}catch(e){quiet('stk:start',e)}});
}
