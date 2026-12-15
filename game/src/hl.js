/* ----- v3.49 GAME HIGHLIGHTS (src/hl.js). After a game you played: your 3 best plays again, about 5 s each.
   CAPTURE (always on unless SETTINGS > DISPLAY > HIGHLIGHTS is OFF; device key pixelPigskin.hl, '0' = off): the recorder's idea (rec.js), its own small copy.
   Read-only hooks like the recorder's: hlSnap at the end of snap(), hlTick at the end of update() (one frame every 0.1 play seconds), hlEnd at endPlay (before anything moves).
   No random draw, no change to the update order. Independent of COLLECT PLAY DATA (that recorder keeps everything, as before).
   One frame = a Float32Array: [t, phase, ball x, ball y, ball z, QB x, QB y, then x,y of every receiver, defender and lineman].
   Per snap only the current live play is held; when it ends it is scored and kept only if it is in the top 3 so far (a tie: the later play). So at most 3 + 1 plays are in memory.
   Nothing is written to storage. Only my own offensive snaps; not online, not in the tutorial game, not in DEFENSE ONLY. Kicks are not captured.
   REPLAY: the final screen's HIGHLIGHTS button. The field is drawn by the game's own render(), with G swapped for a COPY built from the saved frame for the time of the draw only
   (the live G, the camera and the game's state are put back right after every frame). Gone when the player leaves the final screen. ----- */
const HL_K='pixelPigskin.hl',HL_DT=.1,HL_PH=['back','air','run','jet','ret','done','pa'];
const HL={cur:null,top:[],rp:null,ms:0,n:0,g:null,last:null};   /* v4.14: last = the most recent live snap (offense or defense), for REPLAY LAST PLAY (rpl.js) */
const hlOn=()=>sgv('hl',1)!==0;   /* v4.46: set.js */
const hlOk=()=>!!(G&&hlOn()&&!G.tut&&!G.dfo&&!(OL&&OL.on)&&!G.online);
const hlLastOk=()=>!!(G&&!G.tut&&!(OL&&OL.on)&&!G.online);   /* v4.14: the last play is kept with HIGHLIGHTS off too, and in DEFENSE ONLY */
function hlFrame(force){const c=HL.cur;if(!c||G.play!==c.p)return;const p=c.p,t=p.t||0;
 if(!force&&c.fr.length&&t-c.lt<HL_DT-1e-6)return;c.lt=t;
 const b=p.ball&&p.phase==='air'?p.ball:(p.ret&&p.ret.car)?p.ret.car:(p.runner||G.qb),R=G.recs,D=G.defs,O=G.ol;
 const f=new Float32Array(7+2*(R.length+D.length+O.length));let k=0;
 f[k++]=t;f[k++]=Math.max(0,HL_PH.indexOf(p.phase));f[k++]=b.x;f[k++]=b.y;f[k++]=b.z||0;f[k++]=G.qb.x;f[k++]=G.qb.y;
 for(const r of R){f[k++]=r.x;f[k++]=r.y}for(const d of D){f[k++]=d.x;f[k++]=d.y}for(const o of O){f[k++]=o.x;f[k++]=o.y}
 c.fr.push(f)}
function hlSnap(){try{if(!G||!G.play)return;const top=hlOk()&&G.poss==='me';if(!top&&!hlLastOk())return;   /* v4.14 */const t0=performance.now();
 HL.g=G;HL.n++;
 HL.cur={top,dfo:!!G.dfo,p:G.play,fr:[],lt:-1,n:HL.n,q:qLbl(G),down:G.down,los:G.los,fd:G.fd,me:G.me,op:G.op,clock:G.clock,half:G.half,ot:G.ot,   /* v4.53 (#126 8): the scoreboard shows the play's clock, score and down */
  qb:Object.assign({},G.qb),recs:G.recs.map(r=>Object.assign({},r)),defs:G.defs.map(d=>Object.assign({},d)),ol:G.ol.map(o=>Object.assign({},o))};
 hlFrame(1);HL.ms+=performance.now()-t0}catch(e){HL.cur=null}}
function hlTick(){const c=HL.cur;if(!c)return;if(!G||G.play!==c.p){HL.cur=null;return}hlFrame(0)}
/* recs order WR1 WR2 WR3 RB TE -> the box-score slots */
const HL_SLOT=[2,3,4,1,5];
function hlName(r){try{const i=G.recs.indexOf(r);if(i>=0)return String(glSlotName(HL_SLOT[i])).toUpperCase();if(r===G.qb)return String(glSlotName(0)).toUpperCase()}catch(e){}return''}
function hlEnd(kind,x){const c=HL.cur;if(!c||!G||G.play!==c.p)return;const t0=performance.now();HL.cur=null;
 try{hlFrame(1);c.fr.push(c.fr[c.fr.length-1]);   /* the last frame twice: the play holds a moment */
  const p=c.p,l=c.los,pass=p.type==='pass'&&!p.dr&&!!p.ct,td=kind==='td',it=kind==='int'||kind==='pick6',fu=kind==='fumble',sk=kind==='sack';
  const gain=td?Math.round(100-l):(kind==='incomplete'||it)?0:Math.round((+x||l)-l),conv=c.down===4&&!it&&kind!=='incomplete'&&(td||l+gain>=c.fd);
  let s=0;if(td)s+=10+gain/10;if(it||fu)s+=8;if(gain>=25)s+=gain/4;if(sk)s+=4;if(conv)s+=5;
  const who=hlName(p.runner||null);
  try{HL.last=Object.assign({},c,{g:G,s,cap:hlLastCap(c,kind,gain,pass,who)});delete HL.last.p}catch(e){}   /* v4.14: REPLAY LAST PLAY (rpl.js) */
  if(s<=0||!c.top)return;
  const what=td?(gain+'-yd TD '+(pass?'pass to ':'run by ')+who):it?'INTERCEPTION':fu?'FUMBLE':sk?'SACK':gain>=25?(gain+'-yd '+(pass?'pass to ':'run by ')+who):'4th-down conversion';
  c.s=s;c.cap=c.q+' · '+what.replace(/ (to|by) $/,'');delete c.p;
  const T=HL.top;T.push(c);T.sort((a,b)=>b.s-a.s||b.n-a.n);while(T.length>3)T.pop()   /* the dropped play's frames go with it */
 }catch(e){}finally{HL.ms+=performance.now()-t0}}
function hlClear(){HL.cur=null;HL.top=[];HL.g=null;HL.last=null;if(HL.rp)hlClose(true)}
/* v4.14: the last play's caption: "Q2 · 3rd & 6 · 18-yd pass to R. NOLAN", "Q4 · 2nd & 10 · SACK", "Q3 · 1st & 10 · 4-yd run" */
function hlLastCap(c,kind,gain,pass,who){const ord=['1st','2nd','3rd','4th'][Math.min(4,c.down|0||1)-1],tg=c.fd>=100?'Goal':Math.max(1,Math.round(c.fd-c.los));
 let w;if(kind==='td')w=gain+'-yd TD '+(pass?'pass':'run')+(who?(pass?' to ':' by ')+who:'');else if(kind==='int'||kind==='pick6')w='INTERCEPTION';else if(kind==='fumble')w='FUMBLE';
 else if(kind==='sack')w='SACK';else if(kind==='incomplete')w='INCOMPLETE';else w=(gain>=0?gain+'-yd ':'loss of '+(-gain)+' on a ')+(pass?'pass':'run')+(pass&&who&&gain>=0?' to '+who:'');
 return c.q+' · '+ord+' & '+tg+' · '+w}
/* ----- the replay ----- */
function hlPost(){HL.cur=null;   /* v4.69: a play still being captured when the game ends is dropped (nothing half-captured on the final screen) */
 try{rplPost()}catch(e){}try{if(!HL.top.length||HL.g!==G||!hlOn())return;const post=$('post'),rows=post.querySelectorAll('.row'),row=rows[rows.length-1];if(!row||post.querySelector('#bHl'))return;
 const b=document.createElement('button');b.className='btn alt';b.id='bHl';b.dataset.hl='go';b.textContent='HIGHLIGHTS';row.insertBefore(b,row.firstChild)}catch(e){}}
function hlGo(){if(!HL.top.length||HL.rp)return;const L=HL.top.slice().sort((a,b)=>a.n-b.n);
 HL.rp={L,i:0,t:0,last:performance.now(),cam:null};
 let e=$('hlov');if(!e){e=document.createElement('div');e.id='hlov';e.className='hlov';(document.getElementById('app')||document.body).appendChild(e)}
 e.innerHTML='<div class="hlcap" id="hlcap" role="status"></div><div class="row hlb"><button class="btn xs alt" data-hl="skip">SKIP</button><button class="btn xs alt" data-hl="close">CLOSE</button></div>';e.classList.add('on');
 show(null);hlCap();requestAnimationFrame(hlStep)}
function hlCap(){const r=HL.rp,e=$('hlcap');if(r&&e)e.textContent=r.L[r.i].cap+'   ('+(r.i+1)+' of '+r.L.length+')'}
const HL_SEC=5;
function hlStep(now){const r=HL.rp;if(!r)return;const dt=Math.min(.1,Math.max(0,(now-r.last)/1000));r.last=now;r.t+=dt;
 if(r.t>=HL_SEC){r.i++;r.t=0;r.cam=null;if(r.i>=r.L.length)return hlClose();hlCap()}
 requestAnimationFrame(hlStep)}
function hlSkip(){const r=HL.rp;if(!r)return;r.i++;r.t=0;r.cam=null;if(r.i>=r.L.length)return hlClose();hlCap()}
function hlClose(keep){if(HL.rp&&HL.rp.mode==='last')return rplClose();HL.rp=null;const e=$('hlov');if(e){e.classList.remove('on');e.innerHTML=''}if(!keep&&G&&G.mode==='over')show('post')}
/* the copy of G for one frame of the replay */
function hlG(){const r=HL.rp,c=r.L[r.i],fr=c.fr,last=fr[fr.length-1],T=last[0]||.1,tt=r.mode==='last'?Math.min(T,r.t):Math.min(T,r.t/HL_SEC*T*1.1);   /* v4.14: the last play runs at its own speed (rpl.js) */
 let f=fr[0];for(const x of fr){if(x[0]<=tt+1e-6)f=x;else break}
 const set=(a,o,k)=>{a.x=f[k];a.y=f[k+1]};
 const qb=Object.assign({},c.qb,{x:f[5],y:f[6]}),recs=c.recs.map(o=>Object.assign({},o)),defs=c.defs.map(o=>Object.assign({},o)),ol=c.ol.map(o=>Object.assign({},o));
 let k=7;for(const a of recs){set(a,0,k);k+=2}for(const a of defs){set(a,0,k);k+=2}for(const a of ol){set(a,0,k);k+=2}
 const ph=HL_PH[f[1]|0]||'run',ball={x:f[2],y:f[3],z:f[4]};
 const play={type:'pass',phase:ph==='done'?'run':ph,t:f[0],ball:ph==='air'?ball:null,runner:null,k:0};
 if(ph!=='air'&&ph!=='back'){let b=qb,bd=1e9;for(const a of [qb,...recs,...defs]){const d=Math.hypot(a.x-ball.x,a.y-ball.y);if(d<bd){bd=d;b=a}}play.runner=b}
 const g=Object.assign({},HL.g,{qb,recs,defs,ol,play,mode:'live',los:c.los,fd:c.fd,down:c.down,me:c.me,op:c.op,lv:null,lvPre:null,dfOv:null,rn:null,bn:null,ka:null});
 const tgt=clamp((ph==='air'?ball.x+6:ph==='back'?qb.x+16:ball.x+9)-9-camBehind(),-10,110-VW);
 r.cam=r.cam==null?tgt:r.cam+(tgt-r.cam)*.12;return g}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hl]');if(!b)return;const a=b.dataset.hl;
 if(a==='go')hlGo();else if(a==='skip')hlSkip();else if(a==='close')hlClose()}catch(x){}});
/* leaving the final screen: the highlights go */
document.addEventListener('click',e=>{try{if(!HL.top.length)return;const b=e.target.closest&&e.target.closest('#post button');if(b&&!b.dataset.hl&&!b.dataset.rpl&&!b.dataset.rt&&!b.dataset.aws&&b.id!=='bRec'&&b.id!=='bRecSend'&&b.id!=='bBox')setTimeout(()=>{if(!$('post').classList.contains('on'))hlClear()},0)}catch(x){}});
/* SETTINGS > DISPLAY */
function hlRow(){const on=hlOn();return stRow('hlw','HIGHLIGHTS',[[0,'OFF'],[1,'ON']].map(x=>`<button class="btn xs ${(x[0]===1)===on?'sel':'alt'}" data-hlo="${x[0]}" aria-pressed="${(x[0]===1)===on}">${x[1]}</button>`).join(''),'Keeps your 3 best plays to watch after the game. Off saves a little phone work.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hlo]');if(!b)return;const on=b.dataset.hlo==='1';ssv('hl',on?1:0);if(!on){HL.cur=null;HL.top=[]}
 const w=b.closest('.stw');if(w)w.querySelectorAll('button').forEach(x=>{const v=x===b;x.classList.toggle('sel',v);x.classList.toggle('alt',!v);x.setAttribute('aria-pressed',v?'true':'false')})}catch(x){}});
/* v4.53 (#126 8): during a highlight or replay, the scoreboard reads the clip's own clock, score and down (p4.js ghUpdate); everything else is the live game */
function hlBoardG(){try{const r=HL.rp;if(!r||!r.L||!G)return G;const c=r.L[r.i];if(!c||c.clock==null)return G;const g=Object.create(G);Object.assign(g,{clock:c.clock,me:c.me,op:c.op,down:c.down,fd:c.fd,los:c.los,half:c.half,ot:c.ot,mode:'presnap',pat:false});return g}catch(e){return G}}
