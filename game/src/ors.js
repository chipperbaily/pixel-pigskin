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
const SIT_MAXY=2,SIT_DRIFT=1,SIT_RE=.3,SIT_DIG=3.5,OPT_PLANT=.25,OPT_MAXY=4,OPT_MISREAD=.2,OPT_CUSH=3,HOT_SLANT=3,HOT_SIT=4,HOT_FLAT=2,HOT_TIP=()=>tx('tip.hot');
const orsMan=r=>(G.cover||[]).find(c=>c[1]===r);
/* the room at a spot: the distance to the nearest zone (or deep) defender, 0.5 s ahead */
function holeScore(x,y){let b=99;for(const z of G.zone||[]){const d=z[0];const px=d.x+(d.vx||0)*.5,py=d.y+(d.vy||0)*.5;b=Math.min(b,Math.hypot(px-x,py-y))}return b}
/* the best spot near (bx, by): x from bx+dLo to bx+dHi, y within maxY; the drawn spot keeps a tie (a new spot must be .25 yd roomier) */
function holeSpot(bx,by,maxY,dLo,dHi){let best={x:bx,y:by,s:holeScore(bx,by)};
 for(let dx=dLo;dx<=dHi+1e-6;dx+=.5)for(let dy=-maxY;dy<=maxY+1e-6;dy+=.5){const x=bx+dx,y=clamp(by+dy,2,38),s=holeScore(x,y);if(s>best.s+.25)best={x,y,s}}return best}
const SIT_T=new Set(['hitch','curl','comeback']);
/* called by routeStep each frame on a pass play (before he moves) */
function orsStep(r,dt){try{const p=G.play;if(!p||p.type!=='pass'||r.route==='block'||r.route==='run')return;
 if(CHK_ON&&!r.chkd)orsChk(r);   /* D: coverage checks */
 if(SF_ON&&!r.sfd)sfStep(r);   /* E: SMASH + FLOOD reads */
 /* B: the option route's read */
 if(r.route==='opt'&&OPT_ON&&!r.optBr&&r.pi>=r.path.length){r.optT=(r.optT||0)+dt;if(r.optT<OPT_PLANT)return;orsOptRead(r);return}
 if(PIQ.recv(r,dt))return;
 /* A: sit in the hole */
 if(r.sit){r.sit.t+=dt;if(r.sit.t>=SIT_RE&&r.pi>=r.path.length-1){r.sit.t=0;const s=holeSpot(r.sit.ax,r.sit.ay,r.sit.dr,-r.sit.dr,0),cur=r.path[r.path.length-1];if(s.s>holeScore(cur.x,cur.y)+.25){cur.x=s.x;cur.y=s.y}}return}
 if(!SIT_ON||orsMan(r))return;
 if((SIT_T.has(r.route)||r.sitHot)&&!r.cont&&r.pi>=r.path.length&&r.path.length){const e=r.path[r.path.length-1],w=r.sitHot?2:SIT_MAXY,s=holeSpot(e.x,e.y,w,-1,0);
  r.path.push({x:s.x,y:s.y});r.sit={t:0,ax:s.x,ay:s.y,dr:SIT_DRIFT};return}
 if(r.route==='in'&&(r.rd|0)>=8&&r.cont&&r.pi>=2&&Math.abs(r.y-(20+BD()))<7&&holeScore(r.x,r.y)>=SIT_DIG){r.path.length=r.pi;r.path.push({x:r.x,y:r.y});r.cont=false;r.sit={t:0,ax:r.x,ay:r.y,dr:SIT_DRIFT}}}catch(e){quiet('ors:orsStep',e)}}
/* D: COVERAGE CHECKS (v4.42, Bots #106, offense smarts #6). On the deep concepts in CHK_PLAYS, an INSIDE receiver (someone on his side is wider; never the RB)
   on a go or a post reads the safeties once, CHK_D yd past the line. NOBODY DEEP (hi 0): the go runs straight on (#743). ONE HIGH: the go bends away from the middle safety, up to 4 yd wider over 10, but only as far as he stays 6 yd from the man outside him if that one runs deep too (#743: he ran into him);
   the post becomes a dig (2 yd up, then flat across, as an 'in' so the sit-in-the-hole rule applies). TWO HIGH: the go splits the safeties (aims at the middle, mid+-1,
   16 yd on); the post stays. A disguised snap: he reads the shown look with chance CHK_MIS (from G.rs, only then). The route line and the throw lead follow r.path. */
const CHK_ON=true,CHK_D=8,CHK_MIS=.2,
 CHK_PLAYS=new Set(['FOUR VERTS','HEAVY SEAMS','SPLIT SEAMS','TIGHT VERTS','STACKS VERTS',
  'LEVELS','EMPTY DIG','MAX LEVELS','SPREAD MILLS','TWINS MILLS','MAX POST DIG','DAGGER',
  'DOUBLE POST','2TE POSTS','STACK SHOT','HEAVY SHOT','CORNER POST','MAX SHOT','BUNCH L SHOT','TRIPS WHEEL','WIDE CROSS']);   /* v4.47 (Bots #118): DBL WING DEEP taken out (its two wing gos made it too good) */
/* E: SMASH + FLOOD READS (v4.47, Bots #117). Each reads once at his break (route depth - .5 yd from where he lined up), only on these plays.
   SMASH family: a corner vs TWO HIGH runs a flatter corner (SM_DX yd deeper over 9 wide; was 8): he lands under the half safety. One high: as drawn.
   FLOOD family: a middle out (d 7-16) vs ONE HIGH and not in man runs out 5 yd and sits in the hole (sitHot: section A finds the spot within 2 yd). Else as drawn.
   A disguised snap: he reads the shown look with chance SF_MIS (from G.rs, only then). r.sfBr: 'flatcorner' / 'sit'. */
const SF_ON=true,SF_MIS=.2,SM_DX=4,SM_PLAYS=new Set(['SMASH','SPREAD SPOT','TRIPS SNAG']),FL_PLAYS=new Set(['FLOOD','TRIPS FLOOD','SAIL','BUNCH CORNER']);
function sfStep(r){if(r.sfd)return;const pl=G.plUsed,i=G.recs.indexOf(r);if(!pl||i===3){r.sfd=1;return}
 const sm=SM_PLAYS.has(pl.name)&&r.route==='corner',fl=FL_PLAYS.has(pl.name)&&r.route==='out'&&(r.rd|0)>=7&&(r.rd|0)<=16;if(!sm&&!fl){r.sfd=1;return}
 const D=(r.rd|0)||10,x0=r.x0!=null?Math.min(r.x0,G.los):G.los;if(r.x-x0<D-.5)return;   /* at his break: depth is from where he lined up (a receiver off the ball starts 1 yd back; the Bots patch measured from the line, so his break at line+9 never reached line+9.5) */r.sfd=1;let d=G.def;if(G.look&&G.look!==G.def&&grn()<SF_MIS)d=G.look;const hi=(d&&d.hi)|0,mid=20+BD(),o=Math.sign(r.y-mid)||1;
 if(sm){if(hi>=2){r.path.length=Math.min(r.pi,r.path.length);r.path.push({x:r.x+SM_DX,y:clamp(r.y+o*9,2,38)});r.cont=true;r.sfBr='flatcorner'}}
 else if(hi<=1&&!orsMan(r)){r.path.length=Math.min(r.pi,r.path.length);r.path.push({x:r.x+.5,y:clamp(r.y+o*5,2,38)});r.cont=false;r.sitHot=true;r.sfBr='sit'}}
function orsChk(r){if(r.chkd)return;if(r.cky0==null)r.cky0=r.y;const l=G.los;if(r.x-l<CHK_D)return;r.chkd=1;
 const i=G.recs.indexOf(r);if(i===3||(r.route!=='go'&&r.route!=='post'))return;const pl=G.plUsed;if(!pl||!CHK_PLAYS.has(pl.name))return;
 const mid=20+BD(),y0=o=>o.cky0!=null?o.cky0:o.y0,so=Math.sign(y0(r)-mid)||1;
 if(!G.recs.some((o,j)=>o!==r&&j!==3&&Math.sign(y0(o)-mid)===so&&Math.abs(y0(o)-mid)>Math.abs(y0(r)-mid)+.5))return;   /* the widest on his side never checks */
 let d=G.def;if(G.look&&G.look!==G.def&&grn()<CHK_MIS)d=G.look;const hi=(d&&d.hi)|0;
 const wd=G.recs.filter((o,j)=>o!==r&&j!==3&&Math.sign(y0(o)-mid)===so&&Math.abs(y0(o)-mid)>Math.abs(y0(r)-mid)+.5&&o.path&&o.path.some(a=>a.x>r.x+2)).map(o=>Math.abs(o.y-r.y)),ln=Math.max(0,Math.min(4,...wd.map(g=>g-6)));
 if(!hi&&r.route==='go'){r.chkBr='0go';return}   /* nobody deep in the middle: straight on */
 r.chkBr=(hi>=2?'2':'1')+r.route;if(hi>=2&&r.route==='post'){r.chkd=2;return}
 r.path.length=Math.min(r.pi,r.path.length);
 if(hi>=2){r.path.push({x:r.x+4,y:clamp(r.y-so*2,2,38)},{x:r.x+16,y:clamp(mid+so,2,38)});r.cont=true}
 else if(r.route==='go'){const y=clamp(r.y+so*ln,2,38);r.path.push({x:r.x+10,y},{x:r.x+20,y});r.cont=true}
 else{r.path.push({x:r.x+2,y:r.y},{x:r.x+2,y:clamp(r.y-so*12,2,38)});r.cont=true;r.route='in';r.rd=r.x+2-l}}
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
  try{if(!G.dfo&&styShows('firstTips')&&lsGet('pixelPigskin.hottip')!=='1'){lsSet('pixelPigskin.hottip','1');G.tipTxt=null;G.hotMsg=performance.now()}}catch(e){quiet('ors:orsSnap',e)}}}catch(e){quiet('ors:orsSnap',e)}}
/* D: CHECK */
function ckCan(){return!!(G&&G.mode==='presnap'&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&G.poss!=='opp'&&!(typeof gpKick==='function'&&gpKick())&&(callPlay()||G.ckRun))}
function ckDo(k){if(!ckCan()&&k!=='back')return;
 if(k==='flip'){G.flip=!G.flip;G.ckFlip=!G.ckFlip;G.ckHot=false;applyCall(1)}
 else if(k==='run'){G.ckRun=!G.ckRun;G.ckHot=false;applyCall()}
 else if(k==='hot'){if(G.ckHot){G.ckHot=false;applyCall(1)}else{const i=orsHotIdx();if(i>=0&&G.recs[i].route!=='block'&&orsHotConvert(i))G.ckHot=true}}
 else if(k==='back'){if(G.ckFlip){G.flip=!G.flip;G.ckFlip=false}G.ckRun=false;G.ckHot=false;applyCall()}
 else if(k==='swap'){const L=ckAlts().filter(i=>S.plays[i]),cur=L.indexOf(G.ckSw),nx=cur+1<L.length?L[cur+1]:-1;G.ckHot=false;G.ckRun=false;
  if(nx<0){ckBack();G.ckSw=-1}else{if(G.ckSw==null||G.ckSw<0)G.ckOrig={cs:G.cs,ci:G.ci,s0:G.s0,call:S.call,callN:S.callN};cdSet(nx);G.ckSw=nx}applyCall()}   /* v4.39: SWAP: called play -> suggestion A -> suggestion B -> called play */
 ckDraw()}
/* a new down: a check never carries over (p2.js formation) */
function ckReset(){if(!G)return;if(G.ckFlip){G.flip=!G.flip;G.ckFlip=false}G.ckRun=false;G.ckHot=false;G.ckOpen=false;G.ckSw=-1;G.ckAlt=null;G.ckOrig=null}
/* v4.39: the play the next SWAP tap gives (null when there is nothing to swap to) */
function ckSwapNext(){try{const L=ckAlts().filter(i=>S.plays[i]);if(!L.length)return null;const cur=L.indexOf(G.ckSw),nx=cur+1<L.length?L[cur+1]:-1;if(nx>=0)return S.plays[nx];const o=G.ckOrig;const oi=o?(o.cs==='SUG'?sugIdx():o.ci):-1;return S.plays[oi]||null}catch(e){return null}}
/* v4.39: back to the play that was called before the CHECK switched it */
function ckBack(){const o=G.ckOrig;if(!o)return;S.call=o.call;if(o.callN)S.callN=o.callN;else delete S.callN;G.cs=o.cs;G.ci=o.ci;G.s0=o.s0;G.ckOrig=null}
/* v4.39 (owner: "don't need the back button on check. make it a toggle for the other 2 suggested plays"): the two suggestions that are not the called play, fixed when the CHECK opens on this down */
function ckAlts(){try{if(G.ckAlt)return G.ckAlt;const base=G.ckOrig?(G.ckOrig.cs==='SUG'?sugIdx():G.ckOrig.ci):cdIdx();G.ckAlt=sugTop3Sheet().map(c=>c.i).filter(i=>i!==base).slice(0,2);return G.ckAlt}catch(e){return[]}}
function ckDraw(){try{const b=document.getElementById('bChk'),m=document.getElementById('ckm');if(!b||!m)return;const on=styShows('check')&&GMD&&ckCan()&&!(typeof PC!=='undefined'&&PC.on)&&!(typeof UI!=='undefined'&&UI.scr&&UI.scr!=='game');   /* v4.11: not over the CALL A PLAY sheet or another screen */
 ctlWant('bChk',on);{const bt=G&&(G.ckFlip||G.ckRun||G.ckHot||G.ckSw>=0||G.mot||G.motUsed)?'CHECK *':'CHECK';   /* v4.49: a motion counts as a check */if(b.textContent!==bt)b.textContent=bt}
 const op=on&&!!G.ckOpen;ctlWant('ckm',op);
 if(op){const sw=ckSwapNext(),swl=sw?'SWAP TO <span class="ckn">'+hmEsc(plTitle(sw.name))+'</span>':'';const h=[['flip','FLIP',G.ckFlip],['run','RUN',G.ckRun],['hot','HOT',G.ckHot]].map(([k,t,a])=>`<button type="button" class="btn ${a?'':'alt'}" data-ck="${k}" aria-pressed="${!!a}">${t}</button>`).join('')+((()=>{try{return styShows('motion')&&typeof motCan==='function'&&motCan()}catch(x){return false}})()?`<button type="button" class="btn alt" data-ck="motion">MOTION</button>`:'')+(sw?`<button type="button" class="btn nock ${G.ckSw>=0?'':'alt'} ckp" data-ck="swap" aria-pressed="${G.ckSw>=0}">${swl}</button>`:'');   /* v4.39 (owner: "the back button becomes a toggle for the other plays. call it something else"): BACK is SWAP: each tap goes to the next of the other two suggested plays, then back to your call; it names the play the next tap gives */if(m._h!==h){m.innerHTML=h;m._h=h}}else m._h=''}catch(e){quiet('ors:ckDraw',e)}}   /* v4.28: rewrite only when it changes (it ran every frame, so a tap's press and release landed on different buttons and nothing happened) */
/* the orange tip line after a HOT conversion (CASUAL, once) */
function orsDraw(){try{if(!G||!G.hotMsg)return;const t=(performance.now()-G.hotMsg)/1000;if(t>3){G.hotMsg=0;return}txt((G.tipTxt||HOT_TIP()).toUpperCase(),W/2,FT+40,7,'#ff8a3d','center')}catch(e){quiet('ors:orsDraw',e)}}
try{document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;if(t.closest('#bChk')){if(ckCan()){G.ckOpen=!G.ckOpen;ckDraw()}return}const c=t.closest('[data-ck]');if(c&&c.dataset.ck==='motion'){G.ckOpen=false;ckDraw();try{INP.motion()}catch(x){quiet('ors:on click',x)}try{updCtl()}catch(x){quiet('ors:on click',x)}return}   /* v4.59 (#137): MOTION is a choice inside CHECK */
 if(c){ckDo(c.dataset.ck);if(c.dataset.ck==='back')G.ckOpen=false;ckDraw();try{updCtl()}catch(x){quiet('ors:on click',x)}}});
 document.addEventListener('pointerdown',e=>{const t=e.target;if(t&&t.closest&&(t.closest('#bChk')||t.closest('#ckm')))e.stopPropagation()},true);
 addEventListener('keydown',e=>{if((e.key==='a'||e.key==='A')&&!(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='TEXTAREA'))&&ckCan()){G.ckOpen=!G.ckOpen;ckDraw();e.preventDefault()}})}catch(e){quiet('ors:start',e)}
