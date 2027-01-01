/* ----- v3.49 GAME HIGHLIGHTS and v4.14 REPLAY LAST PLAY (rpl.js): their plays come from THE game recording (v5.35, bulletin #312, owner: option B).
   rec.js records every game not online in the replay format (rpf.js): every live play's frames, every 0.1 s of play time. This file keeps no frames of its own any more
   (the old hlSnap / hlTick / hlFrame copy is gone). It adds only what the drawing needs and the replay file does not carry: at each snap, a copy of the players as they
   are drawn (numbers, colors, sides, the play's header), held on the recorded play as play.vis, which is NOT enumerable, so it never goes into the JSON that is sent
   or saved. When a play ends (hlEnd, at endPlay) it is scored; the 3 best of my own snaps are the HIGHLIGHTS, the latest live snap is REPLAY LAST PLAY. play.vis is
   dropped from every other play, so at most 3 + 1 + the current play hold it.
   Not online (no recording), not in the tutorial game, not in DEFENSE ONLY (its last play is kept). Kicks are not live plays and are not captured.
   REPLAY: the field is drawn by the game's own render(), with G swapped for a COPY built from the recorded frame for the time of the draw only. ----- */
const HL_K='pixelPigskin.hl',HL_PH=['back','air','run','jet','ret','done','pa'];
const HL={top:[],rp:null,ms:0,n:0,g:null,last:null};
const hlOn=()=>sgv('hl',1)!==0;   /* v4.46: set.js */
const hlOk=()=>!!(G&&hlOn()&&!G.tut&&!G.dfo&&!(OL&&OL.on)&&!G.online);
const hlLastOk=()=>!!(G&&!G.tut&&!(OL&&OL.on)&&!G.online);   /* v4.14: the last play is kept with HIGHLIGHTS off too, and in DEFENSE ONLY */
/* what the drawing needs, on the recorded play (not enumerable: never in the replay JSON) */
function hlVis(play){if(!play||!G||!hlLastOk())return;const t0=performance.now();HL.g=G;HL.n++;
 Object.defineProperty(play,'vis',{value:{top:hlOk()&&G.poss==='me',dfo:!!G.dfo,n:HL.n,q:qLbl(G),down:G.down,los:G.los,fd:G.fd,me:G.me,op:G.op,clock:G.clock,half:G.half,ot:G.ot,
  qb:Object.assign({},G.qb),recs:G.recs.map(r=>Object.assign({},r)),defs:G.defs.map(d=>Object.assign({},d)),ol:G.ol.map(o=>Object.assign({},o))},enumerable:false,configurable:true,writable:true});
 HL.ms+=performance.now()-t0}
const hlKept=play=>!!play&&(HL.top.some(c=>c.rp===play)||(HL.last&&HL.last.rp===play));
function hlDrop(play){try{if(play&&play.vis&&!hlKept(play))delete play.vis}catch(e){quiet('hl:hlDrop',e)}}
/* a recorded play opens (rpf.js rpfOpen, at the SNAP event): copy the players; the play before it lets go of its copy unless it is kept */
try{queueMicrotask(()=>{try{const o0=rpfOpen;rpfOpen=function(){const prev=RPF.p&&RPF.p.play;const out=o0.apply(this,arguments);try{hlDrop(prev);if(RPF.p&&RPF.p.play!==prev)hlVis(RPF.p.play)}catch(e){quiet('hl:rpfOpen',e)}return out}}catch(e){quiet('hl:start',e)}})}catch(e){quiet('hl:start',e)}
/* the recorded frames in the drawing's layout: [t, phase, ball x, y, z, QB x, y, then x,y of every receiver, defender and lineman] (rpf keeps QB, receivers, line, defenders, in tenths) */
function hlFrames(c){const P=c.rp,v=P&&P.vis;if(!v)return[];const f=P.f||[];if(c._fr&&c._fr.n===f.length)return c._fr.a;
 const nR=v.recs.length,nO=v.ol.length,nD=v.defs.length,a=[];
 let lb=null;for(const x of f){const pos=x[1],o=new Float32Array(7+2*(nR+nD+nO));let k=0;
  let b=x[2];const st=b[4];if(st===3&&b[3]<0)b=lb||[pos[0],pos[1],0];else lb=b;   /* a loose ball has no spot in the file: keep the last one */
  o[k++]=x[0];o[k++]=st===1?1:st===0?0:2;o[k++]=b[0]/10;o[k++]=b[1]/10;o[k++]=(b[2]||0)/10;o[k++]=pos[0]/10;o[k++]=pos[1]/10;
  const at=i=>{o[k++]=pos[2*i]/10;o[k++]=pos[2*i+1]/10};
  for(let i=0;i<nR;i++)at(1+i);for(let i=0;i<nD;i++)at(1+nR+nO+i);for(let i=0;i<nO;i++)at(1+nR+i);a.push(o)}
 if(a.length)a.push(a[a.length-1]);   /* the last frame twice: the play holds a moment */
 Object.defineProperty(c,'_fr',{value:{n:f.length,a},enumerable:false,configurable:true,writable:true});return a}
/* recs order WR1 WR2 WR3 RB TE -> the box-score slots */
const HL_SLOT=[2,3,4,1,5];
function hlName(r){try{const i=G.recs.indexOf(r);if(i>=0)return String(glSlotName(HL_SLOT[i],glNames())).toUpperCase();if(r===G.qb)return String(glSlotName(0,glNames())).toUpperCase()}catch(e){quiet('hl:hlName',e)}return''}
function hlEnd(kind,x){if(n3Game()){HL.last=null;return}   /* v5.70 (#413): NEW keeps its own film (n3.js n3Last); this is a snap CLASSIC played for it */
 const R=typeof RPF!=='undefined'?RPF.p:null;if(!R||!G||R.ref!==G.play||!R.play.vis)return;const t0=performance.now();
 try{const v=R.play.vis,c=Object.assign({},v,{rp:R.play});Object.defineProperty(c,'fr',{get(){return hlFrames(this)},enumerable:false,configurable:true});
  const p=R.ref,l=c.los,pass=p.type==='pass'&&!p.dr&&!!p.ct,td=kind==='td',it=kind==='int'||kind==='pick6',fu=kind==='fumble',sk=kind==='sack';
  const gain=td?Math.round(100-l):(kind==='incomplete'||it)?0:Math.round((+x||l)-l),conv=c.down===4&&!it&&kind!=='incomplete'&&(td||l+gain>=c.fd);
  const who=hlName(p.runner||null),sc=hlScore({kind,gain,down:c.down,fd:c.fd,los:l,pass,who}),s=sc.s;
  const old=HL.last&&HL.last.rp;
  try{const L=Object.assign({},c,{g:G,s,cap:hlLastCap(c,kind,gain,pass,who)});Object.defineProperty(L,'fr',{get(){return hlFrames(this)},enumerable:false,configurable:true});HL.last=L}catch(e){quiet('hl:hlEnd',e)}   /* v4.14: REPLAY LAST PLAY (rpl.js) */
  if(c.top)hlTop(c,sc);
  if(old&&old!==R.play)hlDrop(old)
 }catch(e){quiet('hl:hlEnd',e)}finally{HL.ms+=performance.now()-t0}}
/* how good a play is for the HIGHLIGHTS, and what it is called there; one rule for both engines (v5.78, #442) */
function hlScore(o){const k=o.kind,g=o.gain,td=k==='td',it=k==='int'||k==='pick6',fu=k==='fumble',sk=k==='sack',conv=o.down===4&&!it&&k!=='incomplete'&&(td||o.los+g>=o.fd),by=o.pass?'pass to ':'run by ';
 let s=0;if(td)s+=10+g/10;if(it||fu)s+=8;if(g>=25)s+=g/4;if(sk)s+=4;if(conv)s+=5;
 return{s,what:td?g+'-yd TD '+by+o.who:it?'INTERCEPTION':fu?'FUMBLE':sk?'SACK':g>=25?g+'-yd '+by+o.who:'4th-down conversion'}}
/* keep it when it is one of the 3 best; the play it pushes out lets go of its copy (its frames stay in the recording) */
function hlTop(c,sc){if(!(sc.s>0))return;const h=c.nw?Object.assign({},c):c;h.s=sc.s;h.cap=c.q+' · '+sc.what.replace(/ (to|by) $/,'');HL.g=G;const T=HL.top;T.push(h);T.sort((a,b)=>b.s-a.s||b.n-a.n);while(T.length>3)hlDrop(T.pop().rp)}
function hlClear(){HL.top=[];HL.g=null;HL.last=null;if(HL.rp)hlClose(true)}
/* v4.14: the last play's caption: "Q2 · 3rd & 6 · 18-yd pass to R. NOLAN", "Q4 · 2nd & 10 · SACK", "Q3 · 1st & 10 · 4-yd run" */
/* what a play was, for the caption: a run or a pass, how far, who; one reading for both engines */
function hlLastCap(c,kind,gain,pass,who){const ord=['1st','2nd','3rd','4th'][Math.min(4,c.down|0||1)-1],tg=c.fd>=100?'Goal':Math.max(1,Math.round(c.fd-c.los));
 let w;if(kind==='td')w=gain+'-yd TD '+(pass?'pass':'run')+(who?(pass?' to ':' by ')+who:'');else if(kind==='int'||kind==='pick6')w='INTERCEPTION';else if(kind==='fumble')w='FUMBLE';
 else if(kind==='sack')w='SACK';else if(kind==='incomplete')w='INCOMPLETE';else w=(gain>=0?gain+'-yd ':'loss of '+(-gain)+' on a ')+(pass?'pass':'run')+(pass&&who&&gain>=0?' to '+who:'');
 return c.q+' · '+ord+' & '+tg+' · '+w}
/* ----- the replay ----- */
function hlPost(){
 try{rplPost()}catch(e){quiet('hl:hlPost',e)}try{if(!HL.top.some(c=>!!c.nw===n3Game())||HL.g!==G||!hlOn())return;const post=$('post'),rows=post.querySelectorAll('.row'),row=rows[rows.length-1];if(!row||post.querySelector('#bHl'))return;
 const b=document.createElement('button');b.className='btn alt';b.id='bHl';b.dataset.hl='go';b.textContent='HIGHLIGHTS';row.insertBefore(b,row.firstChild)}catch(e){quiet('hl:hlPost',e)}}
function hlGo(){if(!HL.top.length||HL.rp)return;const nw=n3Game(),L=HL.top.filter(c=>!!c.nw===nw).sort((a,b)=>a.n-b.n);if(!L.length)return;   /* v5.93: a game that changed its engine shows the plays of the engine it ended on */
 HL.rp={L,i:0,t:0,last:performance.now(),cam:null,nw:!!L[0].nw};if(L[0].nw)n3RplStart(L[0]);
 let e=$('hlov');if(!e){e=document.createElement('div');e.id='hlov';e.className='hlov';(document.getElementById('app')||document.body).appendChild(e)}
 e.innerHTML='<div class="hlcap" id="hlcap" role="status"></div><div class="row hlb"><button class="btn xs alt" data-hl="skip">SKIP</button><button class="btn xs alt" data-hl="close">CLOSE</button></div>';e.classList.add('on');
 show(null);hlCap();requestAnimationFrame(hlStep)}
function hlCap(){const r=HL.rp,e=$('hlcap');if(r&&e)e.textContent=r.L[r.i].cap+'   ('+(r.i+1)+' of '+r.L.length+')'}
const HL_SEC=5;
function hlStep(now){const r=HL.rp;if(!r)return;const dt=Math.min(.1,Math.max(0,(now-r.last)/1000));r.last=now;r.t+=dt;if(r.nw&&!n3RplFrame(r.t))r.t=0;   /* STADIUM: the pack's film at its own speed (n3.js) */
 if(r.t>=(r.nw?n3RplLen()+.6:HL_SEC+PXL.tail(r.L[r.i])))return hlSkip(1)
 requestAnimationFrame(hlStep)}
function hlSkip(on){const r=HL.rp;if(!r)return;r.i++;r.t=0;r.cam=null;if(r.i>=r.L.length)return hlClose();if(r.nw)n3RplStart(r.L[r.i]);hlCap();if(on)requestAnimationFrame(hlStep)}
function hlClose(keep){if(HL.rp&&HL.rp.mode==='last')return RPL.box&&!RPL.rec?rplPanel(false):rplClose();   /* v6.77: B and Escape: out of the SAVE box first */
 if(HL.rp&&HL.rp.nw)n3RplEnd();HL.rp=null;const e=$('hlov');if(e){e.classList.remove('on');e.innerHTML=''}if(!keep&&G&&G.mode==='over')show('post')}
/* the copy of G for one frame of the replay */
/* v5.79 (#479, owner on the first clip: 'low frame rate'): the recording holds a frame every 0.1 s; a replay draws the men and the ball BETWEEN two of them, so it moves on every screen frame.
   A man (or the ball) who is more than 3 yards away in the next frame (6 for the ball) is not slid: that is a cut, not a run */
function hlMix(a,b,t){if(!b||!(b[0]>a[0])||b[0]-a[0]>.4||t<=a[0])return a;const w=Math.min(1,(t-a[0])/(b[0]-a[0])),o=Float32Array.from(a);o[0]=t;
 const mv=(i,far)=>{const dx=b[i]-a[i],dy=b[i+1]-a[i+1];if(Math.hypot(dx,dy)<=far){o[i]=a[i]+dx*w;o[i+1]=a[i+1]+dy*w;return true}return false};if(mv(2,6))o[4]=a[4]+(b[4]-a[4])*w;for(let i=5;i+1<a.length;i+=2)mv(i,3);return o}
function hlG(){const r=HL.rp,c=r.L[r.i],fr=c.fr,last=fr[fr.length-1],T=last[0]||.1,tt=r.mode==='last'?Math.min(T,r.t):Math.min(T,r.t/HL_SEC*T*1.1);   /* v4.14: the last play runs at its own speed (rpl.js) */
 let f=fr[0],f2=null;for(const x of fr){if(x[0]<=tt+1e-6)f=x;else{f2=x;break}}f=hlMix(f,f2,tt);
 const set=(a,o,k)=>{a.x=f[k];a.y=f[k+1]};
 const qb=Object.assign({},c.qb,{x:f[5],y:f[6]}),recs=c.recs.map(o=>Object.assign({},o)),defs=c.defs.map(o=>Object.assign({},o)),ol=c.ol.map(o=>Object.assign({},o));
 let k=7;for(const a of recs){set(a,0,k);k+=2}for(const a of defs){set(a,0,k);k+=2}for(const a of ol){set(a,0,k);k+=2}
 const ph=HL_PH[f[1]|0]||'run',ball={x:f[2],y:f[3],z:f[4]};
 const play={type:'pass',phase:ph==='done'?'run':ph,t:f[0],ball:ph==='air'?ball:null,runner:null,k:0};
 if(ph!=='air'&&ph!=='back'){let b=qb,bd=1e9;for(const a of [qb,...recs,...defs]){const d=Math.hypot(a.x-ball.x,a.y-ball.y);if(d<bd){bd=d;b=a}}play.runner=b}
 const g=Object.assign({},HL.g,{qb,recs,defs,ol,play,mode:'live',los:c.los,fd:c.fd,down:c.down,me:c.me,op:c.op,lv:null,lvPre:null,dfOv:null,rn:null,bn:null,ka:null,hotMsg:0,tipTxt:null});
 const tgt=clamp((ph==='air'?ball.x+6:ph==='back'?qb.x+16:ball.x+9)-9-camBehind(),Math.min(-10,c.los-camBehind()),Math.max(110-VW,c.los-camBehind()));
 r.cam=r.cam==null?tgt:r.cam+(tgt-r.cam)*.12;return PXL.tape(g,r,c,T)}   /* PXL: who falls, dives, misses and blocks (pxl.js) */
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hl]');if(!b)return;const a=b.dataset.hl;
 if(a==='go')hlGo();else if(a==='skip')hlSkip();else if(a==='close')hlClose()}catch(x){quiet('hl:on click',x)}});
/* leaving the final screen: the highlights go */
document.addEventListener('click',e=>{try{if(!HL.top.length)return;const b=e.target.closest&&e.target.closest('#post button');if(b&&!b.dataset.hl&&!b.dataset.rpl&&!b.dataset.rt&&!b.dataset.aws&&b.id!=='bRpuSend'&&b.id!=='bRpuSave'&&b.id!=='bBox')setTimeout(()=>{if(!$('post').classList.contains('on'))hlClear()},0)}catch(x){quiet('hl:on click',x)}});
/* SETTINGS > DISPLAY */
function hlRow(){const on=hlOn();return stRow('hlw','HIGHLIGHTS',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-hlo="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'Shows your 3 best plays to watch after the game.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hlo]');if(!b)return;const on=b.dataset.hlo==='1';ssv('hl',on?1:0);if(!on){const T=HL.top;HL.top=[];T.forEach(c=>hlDrop(c.rp))}
 const w=b.closest('.stw');if(w)w.querySelectorAll('button').forEach(x=>{const v=x===b;x.classList.toggle('sel',v);x.classList.toggle('alt',!v);x.setAttribute('aria-pressed',v?'true':'false')})}catch(x){quiet('hl:on click',x)}});
/* v4.53 (#126 8): during a highlight or replay, the scoreboard reads the clip's own clock, score and down (p4.js ghUpdate); everything else is the live game */
function hlBoardG(){try{const r=HL.rp;if(!r||!r.L||!G)return G;const c=r.L[r.i];if(!c||c.clock==null)return G;const g=Object.create(G);Object.assign(g,{clock:c.clock,me:c.me,op:c.op,down:c.down,fd:c.fd,los:c.los,half:c.half,ot:c.ot,mode:'presnap',pat:false});return g}catch(e){return G}}
