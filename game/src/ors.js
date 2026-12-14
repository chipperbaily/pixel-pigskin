/* ----- v4.09 SMARTER OFFENSE, FIRST FOUR (owner, Dec 12; bulletin #44; claude/pixel-pigskin-prompt-offense-reads.md, claude/pixel-pigskin-offense-smarts-plan.md).
   Quick rules, no model. Every number is a starting knob.
   A. SIT IN THE HOLE (SIT_ON): a hitch, curl or comeback, or an in/dig of 8+ yd, with no man defender on him, looks for open space at his route's end (holeSpot): spots up to
      SIT_MAXY yd each way and from the end to 1 yd short, scored by the distance to the nearest zone or deep defender 0.5 s ahead; he settles on the best (the drawn end on a tie)
      and may drift up to SIT_DRIFT more, rechecking every SIT_RE s. A dig runs across until the middle third gives him SIT_DIG yd of room, then settles.
   B. OPTION ROUTE 'opt' (OPT_ON): a stem to d, a plant (OPT_PLANT s), one read, then: zone = settle in the hole (OPT_MAXY each way, d to d+2); man with inside leverage = break out;
      outside leverage = break in; a cushion of OPT_CUSH+ yd = sit and come back 1 yd (a hitch). On a disguised snap he misreads man / zone with OPT_MISREAD (from G.rs).
      Off: 'opt' plays as a hitch at d+1. The route line redraws to the branch, and the lead (predictRec) follows his path.
   C. AUTOMATIC HOT (HOT_AUTO): after the snap, real rushers (G.rush) > blockers (5 + RB / TE on 'block') = the play's HOT receiver (ro.js readOrder) breaks off: an outside
      receiver to a slant at HOT_SLANT, a slot or TE to a sit at HOT_SIT (holeSpot, 2 yd window), the RB to a flat at HOT_FLAT. Orange line. Both teams. CASUAL: a one-time tip.
   D. CHECK (ors UI: the CHECK button by PLAY, key A): FLIP, RUN (DIVE this down; tap the gap), HOT (the HOT conversion now, again to undo), BACK. This down only. Not online.
   Every draw from G.rs happens only when an option route reads a disguised snap, so with the flags off and no option routes the game is the old one. ----- */
let SIT_ON=true,OPT_ON=true,HOT_AUTO=true;
const SIT_MAXY=2,SIT_DRIFT=1,SIT_RE=.3,SIT_DIG=3.5,OPT_PLANT=.25,OPT_MAXY=4,OPT_MISREAD=.2,OPT_CUSH=3,HOT_SLANT=3,HOT_SIT=4,HOT_FLAT=2,HOT_TIP='BLITZ! Your HOT receiver broke off: throw it now.';
const orsMan=r=>(G.cover||[]).find(c=>c[1]===r);
/* the room at a spot: the distance to the nearest zone (or deep) defender, 0.5 s ahead */
function holeScore(x,y){let b=99;for(const z of G.zone||[]){const d=z[0];const px=d.x+(d.vx||0)*.5,py=d.y+(d.vy||0)*.5;b=Math.min(b,Math.hypot(px-x,py-y))}return b}
/* the best spot near (bx, by): x from bx+dLo to bx+dHi, y within maxY; the drawn spot keeps a tie (a new spot must be .25 yd roomier) */
function holeSpot(bx,by,maxY,dLo,dHi){let best={x:bx,y:by,s:holeScore(bx,by)};
 for(let dx=dLo;dx<=dHi+1e-6;dx+=.5)for(let dy=-maxY;dy<=maxY+1e-6;dy+=.5){const x=bx+dx,y=clamp(by+dy,2,38),s=holeScore(x,y);if(s>best.s+.25)best={x,y,s}}return best}
const SIT_T=new Set(['hitch','curl','comeback']);
/* called by routeStep each frame on a pass play (before he moves) */
function orsStep(r,dt){try{const p=G.play;if(!p||p.type!=='pass'||r.route==='block'||r.route==='run')return;
 /* B: the option route's read */
 if(r.route==='opt'&&OPT_ON&&!r.optBr&&r.pi>=r.path.length){r.optT=(r.optT||0)+dt;if(r.optT<OPT_PLANT)return;orsOptRead(r);return}
 /* A: sit in the hole */
 if(r.sit){r.sit.t+=dt;if(r.sit.t>=SIT_RE&&r.pi>=r.path.length-1){r.sit.t=0;const s=holeSpot(r.sit.ax,r.sit.ay,r.sit.dr,-r.sit.dr,0),cur=r.path[r.path.length-1];if(s.s>holeScore(cur.x,cur.y)+.25){cur.x=s.x;cur.y=s.y}}return}
 if(!SIT_ON||orsMan(r))return;
 if((SIT_T.has(r.route)||r.sitHot)&&!r.cont&&r.pi>=r.path.length&&r.path.length){const e=r.path[r.path.length-1],w=r.sitHot?2:SIT_MAXY,s=holeSpot(e.x,e.y,w,-1,0);
  r.path.push({x:s.x,y:s.y});r.sit={t:0,ax:s.x,ay:s.y,dr:SIT_DRIFT};return}
 if(r.route==='in'&&(r.rd|0)>=8&&r.cont&&r.pi>=2&&Math.abs(r.y-(20+BD()))<7&&holeScore(r.x,r.y)>=SIT_DIG){r.path.length=r.pi;r.path.push({x:r.x,y:r.y});r.cont=false;r.sit={t:0,ax:r.x,ay:r.y,dr:SIT_DRIFT}}}catch(e){}}
function orsOptRead(r){let man=orsMan(r);
 if(G.look&&G.def&&G.look!==G.def&&grn()<OPT_MISREAD)man=man?null:[null,r];   /* a disguised snap can fool him */
 const mid=20+BD(),so=Math.sign(r.y-mid)||1;
 if(!man){const s=holeSpot(r.x,r.y,OPT_MAXY,0,2);r.path.push({x:s.x,y:s.y});r.cont=false;r.sit={t:0,ax:s.x,ay:s.y,dr:SIT_DRIFT};r.optBr='sit'}
 else{const d=man[0];
  if(d&&d.x-r.x>=OPT_CUSH){r.path.push({x:r.x-1,y:r.y});r.cont=false;r.optBr='hitch'}
  else if(d&&Math.abs(d.y-mid)<Math.abs(r.y-mid)){r.path.push({x:r.x+1,y:clamp(r.y+so*6,2,38)});r.cont=true;r.optBr='out'}
  else{r.path.push({x:r.x+2,y:clamp(r.y-so*6,2,38)});r.cont=true;r.optBr='in'}}}
/* C: the HOT conversion of receiver i (pre or post snap); l = the line */
function orsHotConvert(i){const r=G.recs[i];if(!r)return false;const l=G.los,mid=20+BD(),so=Math.sign(r.y-mid)||1;
 if(i===3)r.path=[{x:Math.max(r.x,l-1)+1,y:r.y},{x:l+HOT_FLAT,y:clamp(r.y+(r.y<mid?-1:1)*6,2,38)}],r.cont=true;
 else if(i<=1&&Math.abs(r.y-mid)>=9)r.path=[{x:l+HOT_SLANT,y:r.y},{x:l+HOT_SLANT+6,y:clamp(r.y-so*5,2,38)}],r.cont=true;
 else{r.path=[{x:l+HOT_SIT,y:r.y}];r.cont=false;r.sitHot=1}
 r.pi=0;r.hot=1;r.route=r.route==='block'?'hot':r.route;return true}
function orsHotIdx(){try{const pl=G.plUsed;if(!pl||pl.run)return -1;const o=readOrder(pl);return o&&o.hot!=null?o.hot:-1}catch(e){return -1}}
/* after the snap of a pass play (p2.js snap) */
function orsSnap(p){try{if(!HOT_AUTO||!p||p.type!=='pass'||p.dr||G.ckHot)return;const bl=5+G.recs.filter(r=>r.route==='block').length;if((G.rush||[]).length<=bl)return;
 const i=orsHotIdx();if(i<0||G.recs[i].route==='block')return;if(orsHotConvert(i)){p.hotI=i;
  try{if(!G.dfo&&styCur()==='casual'&&lsGet('pixelPigskin.hottip')!=='1'){lsSet('pixelPigskin.hottip','1');G.tipTxt=null;G.hotMsg=performance.now()}}catch(e){}}}catch(e){}}
/* D: CHECK */
function ckCan(){return!!(G&&G.mode==='presnap'&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&G.poss!=='opp'&&!G.pat&&!(typeof gpKick==='function'&&gpKick())&&(callPlay()||G.ckRun))}
function ckDo(k){if(!ckCan()&&k!=='back')return;
 if(k==='flip'){G.flip=!G.flip;G.ckFlip=!G.ckFlip;G.ckHot=false;applyCall(1)}
 else if(k==='run'){G.ckRun=!G.ckRun;G.ckHot=false;applyCall()}
 else if(k==='hot'){if(G.ckHot){G.ckHot=false;applyCall(1)}else{const i=orsHotIdx();if(i>=0&&G.recs[i].route!=='block'&&orsHotConvert(i))G.ckHot=true}}
 else if(k==='back'){if(G.ckFlip){G.flip=!G.flip;G.ckFlip=false}G.ckRun=false;G.ckHot=false;applyCall()}
 ckDraw()}
/* a new down: a check never carries over (p2.js formation) */
function ckReset(){if(!G)return;if(G.ckFlip){G.flip=!G.flip;G.ckFlip=false}G.ckRun=false;G.ckHot=false;G.ckOpen=false}
function ckDraw(){try{const b=document.getElementById('bChk'),m=document.getElementById('ckm');if(!b||!m)return;const on=GMD&&ckCan()&&!(typeof PC!=='undefined'&&PC.on)&&!(typeof UI!=='undefined'&&UI.scr&&UI.scr!=='game');   /* v4.11: not over the CALL A PLAY sheet or another screen */
 b.classList.toggle('hide',!on);b.classList.toggle('l',CBS==='l');b.classList.toggle('r',CBS!=='l');{const bt=G&&(G.ckFlip||G.ckRun||G.ckHot)?'CHECK *':'CHECK';if(b.textContent!==bt)b.textContent=bt}
 const op=on&&!!G.ckOpen;m.classList.toggle('hide',!op);m.classList.toggle('l',CBS==='l');m.classList.toggle('r',CBS!=='l');
 if(op){const h=[['flip','FLIP',G.ckFlip],['run','RUN',G.ckRun],['hot','HOT',G.ckHot],['back','BACK',false]].map(([k,t,a])=>`<button type="button" class="btn ${a?'':'alt'}" data-ck="${k}" aria-pressed="${!!a}">${t}</button>`).join('');if(m._h!==h){m.innerHTML=h;m._h=h}}else m._h=''}catch(e){}}   /* v4.28: rewrite only when it changes (it ran every frame, so a tap's press and release landed on different buttons and nothing happened) */
/* the orange tip line after a HOT conversion (CASUAL, once) */
function orsDraw(){try{if(!G||!G.hotMsg)return;const t=(performance.now()-G.hotMsg)/1000;if(t>3){G.hotMsg=0;return}txt((G.tipTxt||HOT_TIP).toUpperCase(),W/2,FT+40,7,'#ff8a3d','center')}catch(e){}}
try{document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#bChk')){if(ckCan()){G.ckOpen=!G.ckOpen;ckDraw()}return}const c=t.closest('[data-ck]');if(c){ckDo(c.dataset.ck);if(c.dataset.ck==='back')G.ckOpen=false;ckDraw()}});
 document.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t.closest&&(t.closest('#bChk')||t.closest('#ckm')))e.stopPropagation()},true);
 addEventListener('keydown',e=>{if((e.key==='a'||e.key==='A')&&!(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))&&ckCan()){G.ckOpen=!G.ckOpen;ckDraw();e.preventDefault()}})}catch(e){}
