/* own names hidden (#556): 40 names stay in this file, 15 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let musicOn,MU,musFanGain,musSecEnd,MP,musWant,musStop,musFam,musSwap,musTick,musHype,musFan,musRow,musSync,musSet;
{musSecEnd=musSecEnd$;musWant=musWant$;musStop=musStop$;musSwap=musSwap$;musTick=musTick$;musHype=musHype$;musFan=musFan$;musRow=musRow$;musSync=musSync$;musSet=musSet$;
/* ---------- v4.20 MENU MUSIC (bulletin #68, prompt claude/pixel-pigskin-prompt-music.md; tunes ported from claude/pixel-pigskin-music-sketch.html). src/mus.js.
   All Web Audio, no music files, original tunes. Sound only: no grn() or Math.random (the reverb noise comes from sndRnd), nothing saved but the MUSIC row.
   STYLES: A BROADCAST (title; 16 bars = the sketch's 8 + an answer that lifts to the end), the MENU LOOP = M1 WARM GROOVE (16) then M2 BRASS GROOVE (16), alternating,
   B STADIUM STOMP (8 bars, played once, never looped) in two hype spots: NEXT GAME the first time it opens for a game, and HALFTIME.
   WHERE: musWant() every MU_TICK ms: title screen = A; menus = the loop (moving between menus does not restart it); the game screen, the final screen, replays,
   a hidden page, SOUND OFF and MUSIC OFF = none (a fade of MU_FADE s; the #65 crowd takes over at kickoff).
   FANFARES (A style, over the crowd): musFan('win' | 'champ'); false when SOUND or EFFECTS is off.
   SCHEDULER: one bar at a time, MU_AHEAD s ahead (no whole loop of nodes at once). Each section has its own gain (dry + reverb send), so a fade also fades its tail.
   ---------- */
const MUSIC_VOL=.3,MENU_SOFT=.7,HYPE_VOL=.9,MU_FADE=1,MU_AHEAD=1.2,MU_TICK=200,MU_K='pixelPigskin.music';
musicOn=()=>volGet('music')>0;   /* v4.21: the MUSIC slider (snd.js volGet); 0 = off */
MU={went:0,pend:null,bus:null,rev:null,nb:null,sec:null,cur:null,P:null,bar:0,t:0,next:'M1',hype:0,hyKey:'',fan:null,last:''};
const mf=m=>440*Math.pow(2,(m-69)/12);
const MN=s=>{const t={C:0,D:2,E:4,F:5,G:7,A:9,B:11},m=s.match(/^([A-G])(b|#)?(\d)$/);return 12*(+m[3]+1)+t[m[1]]+(m[2]==='b'?-1:m[2]==='#'?1:0)};
function musBus(){const a=sndAC();if(!a)return null;const o=sndOut();if(!o)return null;
 if(!MU.bus){MU.mv=a.createGain();MU.mv.gain.value=volGain('music');MU.mv.connect(o);MU.bus=a.createGain();MU.bus.gain.value=1;MU.bus.connect(MU.mv);MU.fb=a.createGain();MU.fb.gain.value=musFanGain();MU.fb.connect(o);   /* v4.21: mv = the MUSIC volume; bus = the loop (ducked by fanfares and the roar); fb = the fanfares, which follow EFFECTS, not MUSIC (v5.84, #514) */
  try{const n=Math.floor(a.sampleRate*2.2),b=a.createBuffer(2,n,a.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(sndRnd()*2-1)*Math.pow(1-i/n,3.5)}
   MU.rev=a.createConvolver();MU.rev.buffer=b;const g=a.createGain();g.gain.value=.3;MU.rev.connect(g);g.connect(MU.mv);MU.frev=a.createConvolver();MU.frev.buffer=b;const h=a.createGain();h.gain.value=.3;MU.frev.connect(h);h.connect(MU.fb)}catch(e){MU.rev=null}
  const n=a.sampleRate,nb=a.createBuffer(1,n,a.sampleRate),d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=sndRnd()*2-1;MU.nb=nb}
 return MU.bus}
/* v5.84 (#514): a fanfare is as loud as it was with MUSIC at its old default (18), scaled by EFFECTS */
musFanGain=()=>18/VOL_MUSIC0*volGet('fx')/100;
/* a section: dry gain + reverb send, faded together */
function musSec(vol,fadeIn,fan){const a=AC,b0=musBus();if(!b0)return null;const b=fan?MU.fb:b0;const g=a.createGain(),r=a.createGain(),t=a.currentTime;
 g.gain.setValueAtTime(fadeIn?.0001:vol,t);if(fadeIn)g.gain.linearRampToValueAtTime(vol,t+fadeIn);r.gain.value=1;g.connect(b);r.connect(g);if(MU.rev){const rs=a.createGain();rs.gain.value=1;r.disconnect();r.connect(rs);rs.connect(fan?MU.frev:MU.rev);r._rs=rs}
 return{g,r,vol}}
function musSecEnd$(s,fade){if(!s)return;try{const t=AC.currentTime;s.g.gain.cancelScheduledValues(t);s.g.gain.setValueAtTime(s.g.gain.value,t);s.g.gain.linearRampToValueAtTime(.0001,t+fade);
 if(s.r._rs){s.r._rs.gain.setValueAtTime(1,t);s.r._rs.gain.linearRampToValueAtTime(.0001,t+fade)}setTimeout(()=>{try{s.g.disconnect();s.r.disconnect();s.r._rs&&s.r._rs.disconnect()}catch(e){/*fine: sound*/}},(fade+3)*1000)}catch(e){quiet('mus:musSecEnd$',e)}}
/* the instruments (from the sketch), into section S */
let MS=null;
function mo(node,rev){node.connect(MS.g);if(rev){const r=AC.createGain();r.gain.value=rev;node.connect(r);r.connect(MS.r)}}
function brass(t,m,dur,vol,rev,bright){rev=rev==null?.5:rev;bright=bright||2600;const a=AC,fl=a.createBiquadFilter(),g=a.createGain();fl.type='lowpass';fl.Q.value=1.5;
 fl.frequency.setValueAtTime(350,t);fl.frequency.linearRampToValueAtTime(bright,t+.06);fl.frequency.setTargetAtTime(bright*.55,t+.08,.25);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.035);g.gain.setTargetAtTime(vol*.75,t+.06,.2);g.gain.setTargetAtTime(0,t+Math.max(.05,dur-.05),.04);
 for(const det of[-8,0,8]){const o=a.createOscillator();o.type='sawtooth';o.frequency.value=mf(m);o.detune.value=det;o.connect(fl);o.start(t);o.stop(t+dur+.25)}fl.connect(g);mo(g,rev)}
const chord=(t,ns,dur,vol,rev,br)=>ns.forEach(n=>brass(t,n,dur,vol,rev,br));
function mnz(t,dur,vol,type,fr,rev,q){const a=AC,s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=MU.nb;fl.type=type;fl.frequency.value=fr;fl.Q.value=q||1;
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);mo(g,rev);s.start(t,sndRnd()*.5);s.stop(t+dur+.02)}
function mos(t,type,f0,f1,dur,vol,rev,glide){const a=AC,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+(glide||.1));
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);mo(g,rev);o.start(t);o.stop(t+dur+.02)}
const MD={k:(t,v)=>{v=v==null?1:v;mos(t,'sine',140,45,.35,.9*v,0,.12);mnz(t,.015,.25*v,'highpass',3000)},
 s:(t,v,r)=>{v=v==null?1:v;mnz(t,.18,.5*v,'bandpass',1900,r==null?.6:r);mos(t,'triangle',220,160,.1,.3*v,0,.05)},
 g:(t,v)=>mnz(t,.05,.12*(v==null?1:v),'bandpass',2200,.1),h:(t,v)=>mnz(t,.03,.1*(v==null?1:v),'highpass',8500),
 c:(t,v)=>mnz(t,2,.3*(v==null?1:v),'highpass',5500,.6),
 clap:(t,v)=>{v=v==null?1:v;for(const d of[0,.012,.024])mnz(t+d,.09,.35*v,'bandpass',1200,.5,1.2);mnz(t+.03,.25,.15*v,'bandpass',1400,.8)},
 timp:(t,m,v)=>{v=v==null?1:v;mos(t,'sine',mf(m)*1.04,mf(m),1.2,.7*v,.6,.05);mnz(t,.06,.15*v,'lowpass',400,.3)}};
function ep(t,m,dur,vol){const a=AC,g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.setTargetAtTime(vol*.35,t+.01,.25);g.gain.setTargetAtTime(0,t+Math.max(.04,dur-.04),.05);
 for(const[r,v]of[[1,1],[2,.25],[3.01,.08]]){const o=a.createOscillator();o.type='sine';o.frequency.value=mf(m)*r;const og=a.createGain();og.gain.value=v;o.connect(og);og.connect(g);o.start(t);o.stop(t+dur+.15)}mo(g,.35)}
function sbass(t,m,dur,vol){const a=AC,o=a.createOscillator(),g=a.createGain(),fl=a.createBiquadFilter();o.type='triangle';o.frequency.value=mf(m);fl.type='lowpass';fl.frequency.value=700;
 g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(vol*.6,t+.02,.15);g.gain.setTargetAtTime(0,t+Math.max(.03,dur-.03),.03);o.connect(fl);fl.connect(g);mo(g,0);o.start(t);o.stop(t+dur+.1);
 const s=a.createOscillator(),sg=a.createGain();s.type='sine';s.frequency.value=mf(m);sg.gain.setValueAtTime(vol*.8,t);sg.gain.setTargetAtTime(0,t+Math.max(.03,dur-.03),.03);s.connect(sg);mo(sg,0);s.start(t);s.stop(t+dur+.1)}
function mbass(t,m,dur,vol){const a=AC,fl=a.createBiquadFilter(),g=a.createGain();fl.type='lowpass';fl.frequency.setValueAtTime(900,t);fl.frequency.setTargetAtTime(220,t+.01,.08);
 g.gain.setValueAtTime(vol,t);g.gain.setTargetAtTime(0,t+Math.max(.03,dur-.03),.03);
 for(const[ty,det]of[['sawtooth',-6],['square',6]]){const o=a.createOscillator();o.type=ty;o.frequency.value=mf(m);o.detune.value=det;o.connect(fl);o.start(t);o.stop(t+dur+.1)}
 const s=a.createOscillator();s.type='sine';s.frequency.value=mf(m);s.connect(g);s.start(t);s.stop(t+dur+.1);fl.connect(g);mo(g,0)}
/* a melody as events: [beat, midi, beats] */
const mev=(seq,b0)=>{const out=[];let b=b0||0;for(const[n,l]of seq){if(n!=='-')out.push([b,MN(n),l]);b+=l}return out};
/* ---- A BROADCAST (116 bpm), 16 bars ---- */
const A_CH=[['C3','E4','G4','C5'],['C3','E4','G4','C5'],['Bb2','D4','F4','Bb4'],['F2','F4','A4','C5'],['C3','E4','G4','C5'],['C3','E4','G4','C5'],['Ab2','Eb4','Ab4','C5'],['G2','D4','G4','B4'],
 ['C3','E4','G4','C5'],['C3','E4','G4','C5'],['Bb2','D4','F4','Bb4'],['F2','F4','A4','C5'],['F2','F4','A4','C5'],['D3','D4','F4','A4'],['G2','D4','G4','B4'],['C3','E4','G4','C5']].map(c=>c.map(MN));
const A_M1=[['C5',1.5],['G4',.5],['C5',1],['E5',1],['G5',3],['E5',1],['F5',1.5],['D5',.5],['Bb4',1],['D5',1],['C5',3],['-',1],
 ['C5',1.5],['G4',.5],['C5',1],['E5',1],['G5',2],['A5',1],['G5',1],['Ab5',2],['G5',1],['Eb5',1],['D5',2],['G5',2]];
const A_M2=[['C5',1.5],['G4',.5],['C5',1],['E5',1],['G5',3],['E5',1],['F5',1.5],['D5',.5],['Bb4',1],['D5',1],['C5',3],['-',1],
 ['A5',1.5],['G5',.5],['F5',1],['E5',1],['D5',1.5],['E5',.5],['F5',1],['A5',1],['G5',2],['E5',1],['D5',1],['C5',4]];   /* the answer: same start, lifts home */
function aBar(t,b,bt,o){o=o||{};const ns=A_CH[b];brass(t,ns[0],4*bt*.95,.07,.3,900);
 [[0,1.4],[1.5,1.4],[3,1]].forEach(([x,l])=>chord(t+x*bt,ns.slice(1),l*bt,.028,.5,2200));
 MD.timp(t,ns[0]+12,b%8===0?1.2:.9);MD.k(t,.7);MD.k(t+2*bt,.6);MD.s(t+bt,.8);MD.s(t+3*bt,.8);
 for(let i=0;i<16;i++)if(i%4)MD.g(t+i*bt/4,.5+(i%2?0:.3));
 if(b%8===0)MD.c(t,b?.6:1);
 if(b===7){for(let i=0;i<8;i++)MD.timp(t+2*bt+i*bt/4,ns[0]+12,.4+i*.05)}
 if(b===15||o.roll){for(let i=0;i<8;i++)MD.timp(t+2*bt+i*bt/4,ns[0]+12,.5+i*.06);MD.c(t+4*bt-.01,.6)}}
const aMel=(x,m,d)=>{brass(x,m,d,.075,.7,3400);brass(x,m-12,d,.03,.4,2000)};
/* ---- M1 WARM GROOVE (96 bpm), 16 bars: the tune on soft brass, then on piano an octave lower ---- */
const M1_CH=[['C3',['E4','G4','C5']],['A2',['E4','A4','C5']],['F2',['F4','A4','C5']],['G2',['F4','B4','D5']],['C3',['E4','G4','C5']],['E2',['E4','G4','B4']],['F2',['F4','A4','C5']],['G2',['D4','G4','B4']]].map(([r,c])=>[MN(r),c.map(MN)]);
const M1_M=[['C5',1.5],['G4',.5],['C5',1],['E5',1],['E5',3],['D5',1],['C5',1.5],['A4',.5],['C5',1],['F5',1],['D5',3],['-',1],
 ['E5',1.5],['D5',.5],['E5',1],['G5',1],['G5',2],['E5',1],['D5',1],['C5',1],['D5',1],['E5',1],['F5',1],['D5',2],['B4',1],['D5',1]];
function m1Bar(t,b,bt){const[R,ch]=M1_CH[b%8];
 [0,1.5,2.5].forEach(x=>ch.forEach(n=>ep(t+x*bt,n,(x===0?1.4:x===1.5?1:1.4)*bt,.05)));
 [[0,R],[1,R+7],[2,R+12],[3,R+7+(b%2?2:0)]].forEach(([x,m])=>sbass(t+x*bt,m,bt*.9,.2));
 MD.k(t,.55);MD.k(t+2.5*bt,.35);mnz(t+bt,.06,.25,'bandpass',3500,.2,3);mnz(t+3*bt,.06,.25,'bandpass',3500,.2,3);
 for(let i=0;i<16;i++)mnz(t+i*bt/4,.04,i%2?.04:.07,'highpass',6000)}
/* ---- M2 BRASS GROOVE (102 bpm), 16 bars: the horn tune, then again with a softer section and a new last phrase ---- */
const M2_CH=[['A2',['A3','C4','E4']],['F2',['A3','C4','F4']],['C3',['G3','C4','E4']],['G2',['G3','B3','D4']]].map(([r,c])=>[MN(r),c.map(MN)]);
const M2_M=[['A4',.5],['C5',.5],['E5',1],['D5',.5],['C5',.5],['A4',1],['C5',.5],['A4',.5],['F4',1],['A4',2],['G4',.5],['C5',.5],['E5',1],['G5',1],['E5',1],['D5',3],['-',1],
 ['A4',.5],['C5',.5],['E5',1],['D5',.5],['C5',.5],['A4',1],['C5',1],['F5',1],['E5',1],['C5',1],['E5',.5],['D5',.5],['C5',1],['G5',2],['G5',.5],['F5',.5],['D5',1],['B4',2]];
const M2_M2=M2_M.slice(0,-4).concat([['E5',.5],['D5',.5],['C5',1],['A4',2]]);
function m2Bar(t,b,bt){const[R,ch]=M2_CH[b%4];
 [[0,R],[.75,R],[1.5,R+12],[2,R+7],[2.75,R+7],[3.5,R+10]].forEach(([x,m])=>sbass(t+x*bt,m,bt*.45,.2));
 MD.k(t,.8);MD.k(t+1.5*bt,.5);MD.k(t+2.5*bt,.6);MD.s(t+bt,.6,.4);MD.s(t+3*bt,.6,.4);
 for(let i=0;i<8;i++)MD.h(t+i*bt/2,i%2?.45:.8);ch.forEach(n=>{ep(t+.5*bt,n,.6*bt,.04);ep(t+2.5*bt,n,.6*bt,.04)})}
/* ---- B STADIUM STOMP (100 bpm), 8 bars, once ---- */
const B_BS=[[33,33,45,33,36,33,40,43],[33,33,45,33,36,33,40,43],[29,29,41,29,33,29,36,40],[31,31,43,31,35,31,38,43]];
const B_CH=[['A3','C4','E4'],['A3','C4','E4'],['A3','C4','F4'],['G3','B3','D4']].map(c=>c.map(MN));
function bBar(t,b,bt){const i=b%4;B_BS[i].forEach((m,j)=>mbass(t+j*bt/2,m,bt/2*.9,.16));
 for(let j=0;j<4;j++)MD.k(t+j*bt,1.05);MD.clap(t+bt);MD.clap(t+3*bt);for(let j=0;j<16;j++)MD.g(t+j*bt/4,j%2?.35:.55);for(let j=0;j<8;j++)MD.h(t+j*bt/2+bt/4,.7);
 const ch=B_CH[i];if(i===0||i===2){chord(t,ch,bt*.7,.05,.6,3000);chord(t,ch.map(x=>x+12),bt*.7,.025,.6,3500)}chord(t+3.5*bt,ch,bt*.4,.045,.5,3000);
 if(b===3||b===7){MD.s(t+3*bt,.8);MD.s(t+3.25*bt,.9);MD.s(t+3.5*bt,1);MD.s(t+3.75*bt,1.1)}if(b===0)MD.c(t,.8)}
/* the pieces: bars, bpm, the bar function and the melody events with their voice */
MP={
 A:{bars:16,bt:60/116,bar:aBar,ev:mev(A_M1,0).concat(mev(A_M2,32)),mel:aMel,vol:1},
 M1:{bars:16,bt:60/96,bar:m1Bar,ev:mev(M1_M,0).map(e=>e.concat(0)).concat(mev(M1_M,32).map(e=>e.concat(1))),mel:(x,m,d,p)=>{if(p){ep(x,m,d,.07)}else{brass(x,m,d,.05,.6,1500);ep(x,m+12,d,.025)}},vol:MENU_SOFT},
 M2:{bars:16,bt:60/102,bar:m2Bar,ev:mev(M2_M,0).map(e=>e.concat(0)).concat(mev(M2_M2,32).map(e=>e.concat(1))),mel:(x,m,d,p)=>{brass(x,m,d,.06,.6,2400);if(p){ep(x,m+12,d,.03);brass(x,m-12,d,.02,.4,1400)}else{brass(x,m-5,d,.035,.5,1800);brass(x,m-12,d,.025,.4,1400)}},vol:MENU_SOFT},
 B:{bars:8,bt:60/100,bar:bBar,ev:[],mel:null,vol:HYPE_VOL}};
function musBarGo(P,t,b){const bt=P.bt;try{P.bar(t,b,bt);if(P.mel)for(const e of P.ev)if(e[0]>=b*4&&e[0]<b*4+4)P.mel(t+(e[0]-b*4)*bt,e[1],e[2]*bt*.95,e[3])}catch(e){quiet('mus:musBarGo',e)}}
/* ---- where it plays ---- */
const musTtl=()=>{try{const e=document.getElementById('ttl');return !!(e&&e.classList.contains('on'))}catch(e){return false}};
function musWant$(){try{if(muted||!musicOn()||document.hidden)return null;if(musTtl())return MU.went?'A':null;   /* v4.25: HOME is quiet until you first go into the menus */
 if(typeof RPL!=='undefined'&&RPL.el&&RPL.el.classList.contains('on'))return null;   /* v4.37 fix: only while the replay is open */if(MU.show)return'B';   /* v4.22: the pregame run-out (amb.js) */
 if(typeof GMD!=='undefined'&&GMD)return null;const s=UI.scr||'';if(!s||s==='post')return null;
 MU.went=1;if(MU.hype)return'B';if(s==='half'&&G&&G.mode!=='over')return null;
 if(s==='hub'&&S){const k=[S.name,S.season,S.week,S.phase,S.lg?1:0].join('|');if(k!==MU.hyKey){MU.hyKey=k;MU.hype=1;return'B'}}   /* NEXT GAME: B the first time it opens for a game */
 return'MENU'}catch(e){return null}}
/* start a piece in a fresh section (crossfade from the old one) */
function musStart(name,t0){const a=AC;if(!a||!musBus())return;musSecEnd(MU.sec,.8);const P=MP[name];MU.sec=musSec(MUSIC_VOL*P.vol,.5);MS=MU.sec;MU.cur=name;MU.P=P;MU.bar=0;MU.t=t0||a.currentTime+.08;MU.last=name;if(name==='M1'||name==='M2')MU.next=name==='M1'?'M2':'M1'}
function musStop$(fade){MU.pend=null;if(!MU.sec)return;musSecEnd(MU.sec,fade==null?MU_FADE:fade);MU.sec=null;MU.cur=null;MU.P=null;MU.hype=0}
/* v4.25: HOME (A) <-> the menus (M1/M2) never cut: the piece playing finishes, then the next starts on its downbeat (MU.pend) */
musFam=x=>x==='M1'||x==='M2'?'MENU':x;
function musSwap$(name,t0){const a=AC;if(!a||!musBus())return;const old=MU.sec;
 if(old){try{const v=old.vol;old.g.gain.cancelScheduledValues(a.currentTime);old.g.gain.setValueAtTime(v,Math.max(a.currentTime,t0));old.g.gain.linearRampToValueAtTime(.0001,Math.max(a.currentTime,t0)+2.5);setTimeout(()=>{try{old.g.disconnect();old.r.disconnect();old.r._rs&&old.r._rs.disconnect()}catch(e){/*fine: sound*/}},(Math.max(0,t0-a.currentTime)+5)*1000)}catch(e){quiet('mus:musSwap$',e)}}
 const P=MP[name];MU.sec=musSec(MUSIC_VOL*P.vol,0);MS=MU.sec;MU.cur=name;MU.P=P;MU.bar=0;MU.t=t0;MU.last=name;MU.pend=null;if(name==='M1'||name==='M2')MU.next=name==='M1'?'M2':'M1'}
function musTick$(){try{if(!AC||AC.state!=='running'){return}const w=musWant();
 if(!w){MU.pend=null;if(MU.cur)musStop();return}
 const cf=musFam(MU.cur);
 if(MU.cur&&(w==='A'||w==='MENU')&&(cf==='A'||cf==='MENU')&&w!==cf){MU.pend=w}   /* wait for the piece to end */
 else if(MU.cur&&w===cf)MU.pend=null;
 else if(w==='A'&&MU.cur!=='A')musStart('A');
 else if(w==='B'&&MU.cur!=='B')musStart('B');
 else if(w==='MENU'&&MU.cur!=='M1'&&MU.cur!=='M2')musStart(MU.next==='M2'?'M2':'M1');
 if(!MU.P)return;MS=MU.sec;const now=AC.currentTime;if(MU.t<now-.5)MU.t=now+.08;   /* a stalled tick (throttled page) skips ahead, never piles up */
 let n=0;while(MU.P&&MU.t<now+MU_AHEAD&&n++<4){musBarGo(MU.P,MU.t,MU.bar);MU.t+=4*MU.P.bt;MU.bar++;
  if(MU.bar>=MU.P.bars){const c=MU.cur;
   if(MU.pend&&(c==='A'||c==='M1'||c==='M2')){const p=MU.pend;musSwap(p==='A'?'A':(MU.next==='M2'?'M2':'M1'),MU.t);continue}
   if(c==='A'){MU.bar=0}
   else if(c==='M1'||c==='M2'){const nx=c==='M1'?'M2':'M1';MU.P=MP[nx];MU.cur=nx;MU.bar=0;MU.last=nx;MU.next=nx==='M1'?'M2':'M1'}   /* M1, then M2, then M1: same section, no restart */
   else if(c==='B'){MU.hype=0;const t=MU.t;MU.P=null;MU.cur=null;const w2=musWant();if(w2==='MENU')musStart('M1',t);else musStop(1.5)}}}}catch(e){quiet('mus:musTick$',e)}}
setInterval(musTick,MU_TICK);
document.addEventListener('visibilitychange',()=>{try{if(document.hidden)musStop(.2)}catch(e){quiet('mus:on visibilitychange',e)}});
/* halftime: B once (scr.js showHalfShow) */
function musHype$(){try{if(!musicOn()||muted)return;MU.hype=1}catch(e){quiet('mus:musHype$',e)}}
/* ---- fanfares: 'win' (about 4-5 s), 'champ' (about 8 s). False when SOUND or EFFECTS is off. The touchdown has its own sound: snd.js sndTd (v5.88). ---- */
function musFan$(k){try{if(muted||!volGet('fx'))return false;const a=sndAC();if(!a||!musBus())return false;if(a.state==='suspended'&&a.resume)a.resume();
 if(MU.fan)musSecEnd(MU.fan,.2);const sec=musSec(MUSIC_VOL*1.2,0,1);MU.fan=sec;const keep=MS;MS=sec;const bt=60/116;let t=a.currentTime+.05;
 {const bars=k==='champ'?[12,13,14,15]:[14,15],ev=MP.A.ev;bars.forEach((b,j)=>{const t0=t+j*4*bt;aBar(t0,b,bt);for(const e of ev)if(e[0]>=b*4&&e[0]<b*4+4)aMel(t0+(e[0]-b*4)*bt,e[1],e[2]*bt*.95)});
  const tE=t+bars.length*4*bt,C=[MN('C5'),MN('E5'),MN('G5'),MN('C6')];chord(tE,C,4*bt,.045,.7,3400);brass(tE,MN('C3'),4*bt,.08,.3,900);MD.c(tE,1);MD.timp(tE,MN('C3'),1.2);
  if(k==='champ'){chord(tE,C.map(x=>x+12),4*bt,.02,.7,3800);for(let i=0;i<12;i++)MD.s(tE+i*bt/4,.3+i*.05,.4);MD.c(tE+4*bt-.02,.8)}}
 MS=keep;MU.last='fan:'+k;try{sndDuck(k==='win'?6.5:10.5)}catch(e){quiet('mus:musFan$',e)}return true}   /* v4.21: the crowd bed and the loop dip under it */catch(e){return false}}
/* SETTINGS > MUSIC: a slider since v4.21 (snd.js volRow; 0 = off), hidden while SOUND is OFF */
function musRow$(){return volRow('music','mzw','MUSIC','MENU music and a title theme. Off until you turn it up. The fanfare when you score or win goes with EFFECTS.')}
function musSync$(){crowdSync()}
function musSet$(on){volSet('music',on?(volGet('music')||VOL_ON.music):0);if(on){try{sndWake();musTick()}catch(e){quiet('mus:musSet$',e)}}}
document.addEventListener('click',e=>{try{if(e.target.closest&&e.target.closest('[data-snd]')&&muted)musStop(.15)}catch(x){quiet('mus:on click',x)}});
}
