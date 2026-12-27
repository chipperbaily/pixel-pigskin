/* ---------- v4.97 (#206 D): THEIR DRIVE STAYS IN THE STADIUM (CASUAL) ----------
   CASUAL never leaves the field for their drive: no full-screen table and no full-width banner. A small panel over the field shows the drive
   (THEIR DRIVE, a yard strip with the ball moving from where they started to where it ended, about 1.8 s), then one plain line
   (YOUR D HELD · PUNT / THEY SCORED · TOUCHDOWN ...) and the score, and goes on to YOUR BALL by itself about 1.4 s later.
   A tap on the panel goes on at once; "See their drive" opens the play-by-play table (scr.js pbpOpen), which then waits for CONTINUE as always.
   Reduced motion: the ball is at its end at once. It is the same PLAY_RESULT path as the table (scr.js): the engine's `done` runs exactly once.
   STANDARD and COACH keep the table (PLAY DETAIL ON) or the banner (OFF), as before. */
const DRV={on:0,g:null,d:null,tm:[],wd:0};
const DRV_MOVE=1800,DRV_HOLD=1400;
function drvClear(){for(const t of DRV.tm)clearTimeout(t);DRV.tm=[];clearInterval(DRV.wd);DRV.wd=0;DRV.on=0;DRV.g=null;DRV.d=null;
 const e=document.getElementById('drvf');if(e){e.classList.remove('on','fin');e.innerHTML=''}}
function drvLine(s){const k=s.sub;
 if(k==='td')return['THEY SCORED','TOUCHDOWN','t'];if(k==='fg')return['THEY SCORED','FIELD GOAL','t'];
 if(k==='punt')return['YOUR D HELD','PUNT','g'];if(k==='fgm')return['YOUR D HELD','KICK MISSED','g'];
 if(k==='cut')return['TIME RAN OUT',s.endOf==='half'?'END OF THE HALF':'END OF THE GAME','a'];
 return['TURNOVER','YOUR D GOT IT','g']}
function drvOpen(d){const{s}=d;drvClear();
 let e=document.getElementById('drvf');if(!e){const pb=document.getElementById('pbp');if(!pb||!pb.parentNode)return false;e=document.createElement('div');e.id='drvf';e.setAttribute('role','status');e.setAttribute('aria-live','polite');pb.parentNode.insertBefore(e,pb.nextSibling)}
 DRV.on=1;DRV.g=G;DRV.d=d;d.begin();
 const me=S.name,op=G.opp.name,c1=myC().c,c2=G.oc.c,st=clamp(s.pl&&s.pl.length?s.pl[0].sp:(s.start!=null?s.start:25),0,100),end=clamp(s.kind==='td'||s.sub==='td'?100:(s.spEnd!=null?s.spEnd:st),0,100),[a,b,col]=drvLine(s),cut=s.sub==='cut';
 e.innerHTML=`<div class="dvh"><span class="dvt">THEIR DRIVE</span><span class="dvn">${hmEsc(s.plays?pbpPl(s.plays):'')}</span></div>`+
  `<div class="ys"><span class="ez l" style="background:${c2}"><b>${hmEsc(abPair(me,op)[1])}</b></span><span class="ez r" style="background:${c1}"><b>${hmEsc(abPair(me,op)[0])}</b></span>${[...Array(11)].map((_,k)=>`<u style="left:${(10+k*10)/120*100}%"></u>`).join('')}<span class="yb" id="dvYB"></span><span class="dm" id="dvDM"></span></div>`+
  `<div class="dvr"><span class="dva ${col}">${a}</span><span class="dvb">${b}${cut?'':' · YOUR BALL'}</span><span class="dvs">${hmEsc(abPair(me,op)[0])} ${G.me} · ${hmEsc(abPair(me,op)[1])} ${G.op+(s.pts||0)}</span></div>`+
  (s.pl&&s.pl.length?`<button type="button" class="dvlk" id="dvLk">See their drive</button>`:'');
 const yb=e.querySelector('#dvYB'),dm=e.querySelector('#dvDM');
 const put=x=>{yb.style.left=(10+Math.min(st,x))/120*100+'%';yb.style.width=Math.abs(x-st)/120*100+'%';dm.style.left=(10+x)/120*100+'%'};
 const rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||DCN.seen();
 e.classList.add('on');
 if(rm){put(end);e.classList.add('fin');DRV.tm.push(setTimeout(drvEnd,DRV_HOLD+600))}
 else{put(st);const t0=performance.now();const step=()=>{if(!DRV.on||DRV.g!==G)return;const u=Math.min(1,(performance.now()-t0)/DRV_MOVE),k=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;put(st+(end-st)*k);if(u<1)requestAnimationFrame(step);else e.classList.add('fin')};requestAnimationFrame(step);
  DRV.tm.push(setTimeout(drvEnd,DRV_MOVE+DRV_HOLD))}
 DRV.wd=setInterval(()=>{const ap=document.getElementById('app');if(DRV.on&&(G!==DRV.g||!G||G.mode!=='pbp'||!ap||!ap.classList.contains('gm')))drvClear()},100);
 return true}
/* v5.02 (#215 4): the points of the drive on show, for the scoreboard (p4.js), so it agrees with the panel's score line */
function drvPts(){try{return DRV.on&&DRV.g===G&&DRV.d&&DRV.d.s?(DRV.d.s.pts|0):0}catch(e){return 0}}
const drvEnd=()=>{const g=DRV.g;pzWait(()=>{if(DRV.g===g)drvGo()})};
function drvGo(){if(!DRV.on)return;const d=DRV.d,g=DRV.g;drvClear();if(g!==G||!G)return;try{d.done&&d.done()}catch(x){window.__pbperr=(window.__pbperr||[]).concat(String(x&&x.stack||x));if(G&&G.mode==='pbp')G.mode='banner'}}
function drvTable(){if(!DRV.on)return;const d=DRV.d;drvClear();pbpOpen(Object.assign({},d,{full:1,begin:()=>{}}))}   /* the mode is already 'pbp' */
document.addEventListener('click',x=>{if(!DRV.on)return;const t=x.target;if(t.closest&&t.closest('#dvLk')){x.preventDefault();drvTable();return}if(t.closest&&t.closest('#drvf'))drvGo()},true);
document.addEventListener('keydown',x=>{if(!DRV.on||GPZ.on)return;if(x.key==='Escape'){x.preventDefault();x.stopImmediatePropagation();pzOpen();return}   /* v5.92 (#575) */if(x.key==='Enter'||x.key===' '){x.preventDefault();x.stopImmediatePropagation();drvGo()}},true);
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{DRV,drvOpen,drvGo,drvTable})}catch(e){quiet('drv:start',e)}})}catch(e){quiet('drv:start',e)}
