/* ---------- v6.65 (#851, the owner's yes to step 1, Dec 30: 'make sure it gets labelled on the screen. for buttons on small screen and controller. with lb and rb too') GRIDIRON'S BUTTONS BEFORE THE SNAP ----------
   Plan: claude/pixel-pigskin-motion-buttons-plan.md. The rules are Gameplay's GPB (penew.js), what a press means is the pack's (PPNEW.input with pad2), the letters X Y B A RB are osc.js; here is what joins them:
   A snap, B play call (4th down: with a KICKS tab), X CHECK (the next play), Y FORMATION (owner, Dec 30: 'not "next play" but "check"; not "line up" but formation'), Y held flip, LB motion, RB held + a letter another route, VIEW the camera. No CHECK menu there.
   At the lower left LB and, under it, X's four plays with a word each; the one that is on is white, a tap calls it. Only where the letters are (a controller, or BUTTONS on a touch screen), on a pack that sends a man all the way across
   (PPNEW.motion 3, PPNEW.pad 2: pack 76+), not in the QUIZ. With PULL, with mouse and keys and on PIXEL everything is as before.
     PBT.has()       the pack and the game can do it (also under a sheet)      PBT.on()   the buttons are up now       PBT.words(pc)  the words for osc.js, or null
     PBT.tap(i)      a letter was tapped: true = done here                     PBT.ui(u)  the controller said it: true = done here
     PBT.el() / PBT.draw(ph)  the part at the lower left                       PBT.name() what he plays now when X or Y changed it (PRACTICE's row)
     PBT.hole(st)    the names of the two hole buttons on a run (#856, #863)   PBT.kicks()  the KICKS tab's cards ---------- */
const PBT=(()=>{
const HOLD=300,S={y:0,ate:false,key:'',mt:0,el:null,w:300,pk:'',fk:''};
const has=()=>{try{const P=penPack();return!!P&&P.motion>=3&&P.pad>=2&&penOn()&&!QPX.quizOn()&&!!G&&G.poss==='me'&&!G.dfo&&!G.pat}catch(e){return false}};
const on=()=>{try{return has()&&n3Pre()&&!gpLayer()&&!!OSC.phase()}catch(e){return false}};
const go=()=>{const m=PEN.p&&PEN.p.state&&PEN.p.state.motion;return!!(m&&m.kind==='GO')};
/* faint = no job at this line-up. Motion that is on, but the pack found no room for it, is faint too */
const can={x:()=>GPB.canNext(),y:()=>GPB.canLineup(),f:()=>ckCan(),m:()=>GPB.canMotion()&&(!GPB.on()||go()||PEN.sig!==penSig())};
const act={x:()=>GPB.next(),y:()=>GPB.lineup(),f:()=>GPB.flip(),m:()=>GPB.motion(),b(){G.ckOpen=false;openCalls()}};
function pbtRun(k){if(!on())return false;try{G.ckOpen=false;if(k==='b'||can[k]())act[k]();PRC.draw()}catch(e){quiet('pbt:'+k,e)}return true}
const UI={NEXT:'x',LINEUP:'y',FLIP:'f',MOTION:'m',CALLSHEET:'b'};
function pbtUi(u){if(!on())return false;if(UI[u.t]){pbtRun(UI[u.t]);return true}if((u.t==='CONCEPT'||u.t==='DEFENSE')&&PRC.ready())return false;return u.t!=='VIEW'}   /* the D-pad is PRACTICE's only; LT has no job yet */
const words=pc=>on()?[can.x()?'CHECK':'',can.y()?'FORMA-\nTION':'','PLAY\nCALL','SNAP',G.rn?'':pc?'HOLD:\nROUTE':'ROUTE']:null;
/* a finger: Y flips after HOLD ms, while it is still down; then letting go does nothing */
function pbtTap(i){if(!on())return false;if(i===1){if(S.ate)S.ate=false;else pbtRun('y');return true}if(i===0||i===2){pbtRun(i?'b':'x');return true}return false}
const off=()=>{clearTimeout(S.y);S.y=0};
addEventListener('pointerdown',e=>{off();S.ate=false;if(!(e.target.closest&&e.target.closest('[data-n3b="1"]'))||!on()||OSC.phase()!=='pre')return;S.y=setTimeout(()=>{S.y=0;if(on()&&can.f()){S.ate=true;pbtRun('f')}},HOLD)},true);
for(const t of['pointerup','pointercancel'])addEventListener(t,off,true);
/* ----- the part at the lower left ----- */
function pbtEl(){const e=document.createElement('div');e.id='n3pre';e.setAttribute('role','group');e.setAttribute('aria-label','Motion and the next plays');S.key=S.pk=S.fk='';S.el=e;
 e.addEventListener('pointerdown',x=>x.stopPropagation());
 e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('[data-pbt]');if(!b)return;x.preventDefault();x.stopPropagation();b.blur();if(b.dataset.pbt==='m')pbtRun('m');else if(on()){const L=GPB.round(),n=L.length,at=L.findIndex(q=>q.on),to=+b.dataset.pbt;for(let k=0;k<(to-at+n)%n;k++)GPB.next();PRC.draw()}});return e}
/* a name too long for its box gets smaller, then it is cut with dots */
function pbtFit(e){for(const b of e.querySelectorAll('.pbp b')){let f=0;b.style.fontSize='';const z=parseFloat(getComputedStyle(b).fontSize);while((b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)&&f<3){f+=.5;b.style.setProperty('font-size',z-f+'px','important')}}}
function pbtDraw(ph){const e=S.el;if(!e||!e.isConnected)return;if(ph!=='pre'||!on())return;const L=GPB.round(),lit=GPB.on()&&go(),ok=can.m();
 const k=L.map(x=>x.name+x.w+x.on).join('|')+lit+ok+innerWidth;if(k!==S.key){S.key=k;
  e.innerHTML=`<button type="button" class="pbl${lit?' on':''}${ok?'':' na'}" data-pbt="m" aria-pressed="${lit}" aria-disabled="${!ok}" aria-label="Motion">LB<small>MOTION</small></button>`+(L.length?`<div class="pbs">${L.map((x,i)=>`<button type="button" class="pbp" data-pbt="${i}" aria-pressed="${x.on}"><b>${hmEsc(plTitle(x.name))}</b><small>${x.w}</small></button>`).join('')}</div>`:'');S.mt=0;S.hd=null}
 const t=performance.now();if(t-S.mt>400){S.mt=t;pbtPlace(e)}pbtWord(e,t)}
/* v6.67 (#851): the view writes 'nobody went with him' on the grass where the man in motion ends; if that is behind the four plays, they step aside while it can be read (from a little before the word comes, at .3 of his way, until 2 s after he is there, the view's PP_MO) */
function pbtWord(e,t){const s=e.querySelector('.pbs');if(!s)return;const st=PEN.p&&PEN.p.state,m=st&&st.motion;let h=false,at=null;if(m&&m.kind==='GO'&&m.path&&m.path.length>1&&m.by==null){const z1=m.done||m.k>=1;if(!z1)S.mp=null;else if(S.mp!==m.path){S.mp=m.path;S.md=t}
  if(z1?t-S.md<2050+(m.done?0:400):m.on&&m.k>=.15){const z=m.path[m.path.length-1],q=N3.v.project(z.x,z.y,0),r=N3.ov.getBoundingClientRect(),b=s.getBoundingClientRect();if(q&&!q.hide){const x=r.left+q.x*r.width/N3.ov.width,y=r.top+q.y*r.height/N3.ov.height;h=x+110>b.left&&x-110<b.right&&y+60>b.top&&y-20<b.bottom;at=[x,y]}}}
 if(S.hd!==h){S.hd=h;s.style.visibility=h?'hidden':''}
 /* v6.76 (#913, 4): the letters at the right that lie on the word get faint as long; they still work */
 for(const b of document.querySelectorAll('#n3pad .n3pb,#n3pad .osf')){let f=false;if(at){const r=b.getBoundingClientRect();f=r.width>0&&at[0]+84>r.left&&at[0]-84<r.right&&at[1]+28>r.top&&at[1]-10<r.bottom}const v=f?'.14':'';if((b.dataset.ft||'')!==v){b.dataset.ft=v;b.style.setProperty('opacity',v,v?'important':'')}}}
/* the wide receiver at the near sideline, on the screen (SIDE) */
function pbtNear(){const st=N3.dr||N3.st,r=N3.ov.getBoundingClientRect();return['WR1','WR2'].map(w=>st&&st.players.find(z=>z.side==='off'&&(z.role===w||z.slot===w||z.id===w))).filter(Boolean).map(z=>N3.v.project(z.x,z.y,1)).filter(z=>z&&!z.hide).map(z=>({x:r.left+z.x*r.width/N3.ov.width,y:r.top+z.y*r.height/N3.ov.height})).sort((a,b)=>b.y-a.y)[0]||null}
/* where it stands: beside PRACTICE's map on a big screen; seen from the side it leaves the wide man at the near sideline free. New only with a new line, camera or size, so nothing moves while he looks */
function pbtPlace(e){const s=e.querySelector('.pbs'),p=$('n3pad'),b=e.querySelector('.pbl');if(!p||!b||!N3.ov||!N3.v)return;const q=p.getBoundingClientRect();if(!q.width)return;const kb=q.width/240,mw=PRMAP.right(),r=N3.ov.getBoundingClientRect(),app=e.parentNode.getBoundingClientRect();
 const k=[G.los,N3.cam,innerWidth,innerHeight,Math.round(mw),driveL()].join();if(k!==S.pk){S.pk=k;e.style.left='';let L=mw?mw+12:b.getBoundingClientRect().left,R=q.left+50*kb-8;
  if(!n3Bh(N3.cam)){const M=pbtNear();
   if(M&&M.y>r.bottom-170*kb){if(R-M.x-24*kb>=236*kb)L=Math.max(L,M.x+24*kb);else if(M.x-24*kb-L>=236*kb)R=Math.min(R,M.x-24*kb)}}
  S.w=Math.max(200,Math.min(560,Math.floor((R-L)/kb)));e.style.left=Math.round(L-app.left-b.offsetLeft*kb)+'px';S.fk=''}
 if(s&&S.fk!==S.key){S.fk=S.key;s.style.width=S.w+'px';s.classList.toggle('nr',S.w<300);s.classList.toggle('wd',S.w>=440&&!n3Touch());for(const x of s.querySelectorAll('small'))x.textContent=S.w<300?x.textContent.replace(/^Run (.)/,(a,c)=>c.toUpperCase()).replace(/^Beats/,'Vs'):x.textContent;pbtFit(e)}}
/* PRACTICE's row names the play that is lined up */
const name=()=>{try{if(!on())return'';const x=GPB.round().find(x=>x.on);return x?x.name:''}catch(e){return''}};
/* ----- the runs: X and B pick the hole (#856); the name stands at the arrow when he presses (#863) ----- */
{const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);try{const P=penPack();if(r&&P&&P.holes)r.holeOk=true}catch(e){quiet('pbt:setup',e)}return r}}
function pbtHole(st){if(!st||!st.holes)return null;if(OSC.has()||N3.inp&&N3.inp.mode&&N3.inp.mode()==='pad')return{L:'X',R:'B'};return n3Touch()?null:{L:'Q',R:'E'}}
const pic=d=>`<i class="kcd kc0" aria-hidden="true"><svg viewBox="0 0 200 90" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round">${d}</svg></i>`,ball=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="9" ry="6" fill="#7a3b12" stroke-width="2"/>`,PIC={fg:pic('<path d="M150 82V52M126 14V52H174V14"/><path d="M30 76Q86 10 138 30" stroke-width="3" stroke-dasharray="2 9"/>'+ball(30,78)),punt:pic('<path d="M24 76Q100 -34 172 66M172 66l-3 -16M172 66l-16 -5" stroke-width="4"/>'+ball(24,78)),kn:pic('<circle cx="100" cy="45" r="26"/><path d="M100 30V46L111 53"/>')};
/* ----- PLAY CALL's KICKS tab: 4th down, and late in a half in range ----- */
const kicks=()=>{try{if(!has()||G.mode!=='presnap'||!gpKick())return[];return gpItems().filter(x=>!/^(GO FOR IT|RUN|PASS|PLAY CALL)/.test(x[0])).map(x=>{const t=x[0].replace(/ \[.*$/,''),sug=/ - SUGGESTED/.test(t),q=/^(FIELD GOAL) (\d+) YD - (\d+)%/.exec(t);
 return{n:q?q[1]:t.replace(/ - SUGGESTED.*/,''),w:q?q[2]+' yards, good '+q[3]+' in 100':{PUNT:'Kick it away.','PUNT DEEP':'As far as he can.','PUNT SHORT':'Down near their goal line.',FAKE:'Line up for the kick, then run or throw.',KNEEL:'Let the clock run.'}[t.replace(/ - SUGGESTED.*/,'')]||'',go:x[1],sug,pic:PIC[/^F(IELD|AKE)/.test(t)?'fg':/^PUNT/.test(t)?'punt':'kn']}})}catch(e){quiet('pbt:kicks',e);return[]}};
/* with PULL the CHECK menu stays; its MOTION is there in every play style now, and key M */
styGo=()=>{try{return GPB.canMotion()}catch(e){return false}};
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PBT})}catch(e){quiet('pbt:start',e)}});
return{near:pbtNear,has,on,words,tap:pbtTap,ui:pbtUi,el:pbtEl,draw:pbtDraw,name,hole:pbtHole,kicks}})();
