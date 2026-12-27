
/* ---------- play calling ----------
   Before each snap you can open the call sheet (the CHANGE button on the call card, the PLAYS button or C) and pick a play from the
   playbook, or RANDOM. S.call is the playbook index of the called play (-1 or missing = random).
   v3.18 CALL A PLAY v2: each snap starts with the call set to SUGGESTION 1 (S.dcall SUGGESTED, the default), or RANDOM, or KEEP LAST (the old behavior: the last pick stays).
   G.cs = where this snap's call comes from: 'SUG' | 'PICK' | 'RND' (per snap, in G, never saved); G.ci = the picked index; G.flip = the play is mirrored for this snap; G.sg = the top 3 suggestions, scored once per pre-snap.
   S.call always holds the index of the play that will be used (the default is written at the pre-snap, a tap writes it at once), so every old reader of S.call sees the right play. setRoutes() lines the receivers up and gives them their routes. */
const PC={on:false,g:null,rec:[],cnt:{},nxt:null},DEFA=[[-1,5],[-1,35],[-1.2,28],[-5,15.5],[-1,11]];
const cdMode=()=>S&&S.dcall==='RANDOM'?'RANDOM':S&&S.dcall==='KEEP'?'KEEP':'SUGGESTED';
/* the new call logic is on for: my offense (not DEFENSE ONLY), the setting SUGGESTED or RANDOM, and a book of 3 plays or more; otherwise everything is as before v3.18 (S.call sticks) */
const cdOn=()=>!!G&&!G.dfo&&G.cs!==undefined&&cdMode()!=='KEEP'&&!!S&&Array.isArray(S.plays)&&S.plays.length>=3;
function sugCached(){if(!G)return[];if(!G.sg)G.sg=sugTop3Sheet();return G.sg}
/* v5.02 (#216, Build): the suggestion comes from the plays on the player's own CALL A PLAY sheet (sy.js sugSheet); the engine alone has no sheet and uses the whole book. i stays the S.plays index. */
function sugTop3Sheet(){const L=typeof sugSheet==='function'?sugSheet():null;if(!L||L.length<3)return sugTop3();return sugTop3(L.map(i=>S.plays[i])).map(c=>Object.assign(c,{i:L[c.i]}))}
const sugIdx=()=>{if(window.__NOSUG)return-1;const t=sugCached();return t.length?t[0].i:-1};
/* FLIP: the play mirrored left to right (y -> 40 - y for every receiver); d and f stay, so routePath breaks to the mirrored side (the break side comes from y < 20) */
const flipPlay=pl=>pl?Object.assign({},pl,{p:pl.p.map(s=>Object.assign({},s,{y:40-s.y}))},pl.run?{run:Object.assign({},pl.run,{h:[pl.run.h[0],-pl.run.h[1]]})}:null,pl.qp?{qp:Object.assign({},pl.qp,{s:-pl.qp.s})}:null):pl;   /* v4.93 (#208): a ROLL / BOOT side mirrors too */   /* v3.20: a run play's hole mirrors too (dy) */
function cdSync(){const i=G.cs==='SUG'?sugIdx():G.cs==='PICK'?G.ci:-1;
 if(i>=0&&S.plays[i]){S.call=i;S.callN=S.plays[i].name}else{S.call=-1;delete S.callN}G.s0=S.call}
/* called at every pre-snap (p2.js setPresnap), before formation() */
function callInit(){
 if(!G||G.dfo||!S)return;pbUse();fixPlays();
 G.flip=false;G.sg=null;const m=cdMode();
 if(m==='KEEP'||S.plays.length<3){G.cs=S.call>=0&&S.call<S.plays.length?'PICK':'RND';G.ci=S.call>=0?S.call:-1;G.s0=S.call;PC.nxt=null;return}
 G.cs=m==='RANDOM'?'RND':'SUG';G.ci=-1;
 if(PC.nxt){const j=S.plays.findIndex(p=>p.name===PC.nxt);PC.nxt=null;if(j>=0){G.cs='PICK';G.ci=j}}   /* CALL THIS PLAY in the designer: the next snap starts with it */
 cdSync()}
function callPlay(){
 if(DVF)return DVF;   /* v3.62 */
 if(G&&G.dfo)return G.dfo.cp||null; /* v2.58: DEFENSE ONLY: the brain's call (null = a random concept) */
 pbUse();   /* v2.53: the one playbook (pbk.js) */
 if(cdOn()&&S.call!==G.s0){   /* an outside write to S.call (an old reader and writer, a test, a bot) is this snap's pick; its name goes into S.callN before fixPlays can read the old one */
  G.s0=S.call;G.cs=S.call>=0&&S.call<S.plays.length?'PICK':'RND';G.ci=G.cs==='PICK'?S.call:-1;if(G.cs==='PICK')S.callN=S.plays[S.call].name;else delete S.callN}
 fixPlays();
 if(cdOn()){const i=G.cs==='SUG'?sugIdx():G.ci;return i>=0&&i<S.plays.length?S.plays[i]:null}
 return S.call>=0&&S.call<S.plays.length?S.plays[S.call]:null}
/* where the call comes from right now: 'SUG' | 'PICK' | 'RND' (a suggestion with nothing to suggest, or a random call, is 'RND') */
const cdIdx=()=>{if(!S||!Array.isArray(S.plays))return-1;if(!cdOn())return S.call>=0&&S.plays[S.call]?S.call:-1;const i=G.cs==='SUG'?sugIdx():G.ci;return S.plays[i]?i:-1};   /* the index of the play in use, without the outside-write check of callPlay (the draw loop reads it every frame) */
function cdSrc(){if(!G||G.dfo||G.cs===undefined)return null;return cdIdx()<0?'RND':cdOn()&&G.cs==='SUG'?'SUG':'PICK'}
/* the call is made: i = playbook index, -1 = RANDOM */
function cdSet(i){const ok=i>=0&&S.plays[i];S.call=ok?i:-1;if(ok)S.callN=S.plays[i].name;else delete S.callN;
 if(G&&G.cs!==undefined){G.s0=S.call;G.cs=ok?'PICK':'RND';G.ci=S.call}
 if(!cdOn()&&ok){sugSit();sugNote(S.plays[i])}   /* the old way: the recent list takes a pick at the tap; with v3.18 it takes the play that was snapped (callSnap) */
 save()}
/* the snap (p2.js snap(), before memAdd): the play used counts as a called play for the recent list, so the same spot rotates to another play and the defense's last 8 calls (G.mem) see the real call */
function callSnap(type){if(!G||G.dfo||!cdOn())return;const p=callPlay();if(p&&(type==='pass'||p.run)){sugSit();sugNote(p)}}
const callName=()=>{const p=callPlay();return p?p.name:'RANDOM'+(G&&G.cpt?': '+G.cpt.name:'')};
function setRoutes(keep){
 const cp=G&&G.ckRun?(NFLC.find(q=>q.name==='DIVE')||callPlay()):callPlay();let pl=cp||(keep&&G.cpt?G.cpt:(G.cpt=pick(NFLR.filter(q=>q.name!=='HAIL MARY'))));if(cp)G.cpt=null;   /* v4.09: a CHECK to RUN plays DIVE this down */
 const l=G.los;if(G.flip&&pl)pl=flipPlay(pl);   /* v3.18: FLIP mirrors y before anything else (hashDy, playToRoute, r.yb) reads it */
 const bd=BD(),dy=pl&&bd?hashDy(pl,bd):null;   /* v3.06: hash start: the set moves with the ball (pd.js hashDy); bd 0 is exactly the old path */
 G.recs.forEach((r,i)=>{
  r.hot=0;r.sitHot=0;r.sit=null;r.optBr=null;r.optT=0;r.chkd=0;r.chkBr=null;r.cky0=null;r.sfd=0;r.sfBr=null;   /* v4.09 (ors.js) */
  if(pl){const q=dy?playToRouteDy(pl,i,l,dy[i]):playToRoute(pl,i,l);r.x=r.x0=clamp(q.x,-9.5,108);r.y=r.y0=q.y;r.yb=pl.p[i].y;r.path=q.path;r.cont=q.cont;r.pi=0;r.route=q.route;r.rd=pl.p[i].d}
  else{r.x=r.x0=Math.max(-9.5,l+DEFA[i][0]);r.y=r.y0=DEFA[i][1];delete r.yb;mkRoute(r,i)}});
 /* v3.20: a RUN play: G.rn = {name, k, c, hole} (the hole in game yards: los + dx, the ball's y + dy, already mirrored by FLIP); the carrier's route points ARE the hole and RUN_UP yards upfield, so the arrow on the field is where he goes */
 G.rn=null;G.plUsed=pl;G.qp=pl&&pl.qp&&!pl.run?{k:pl.qp.k,s:pl.qp.s}:null;   /* v4.93 (#208): the QB path of a ROLL / BOOT play (p2.js qpSnap) */   /* v4.09: the play as run (flipped): HOT comes from its read order */
 if(pl&&pl.run){const h=pl.run.h,hole={x:l+h[0],y:clamp((G.qb&&pl.run.k!=='wing'?G.qb.y:20+bd)+h[1],2,38)};   /* v4.08: SINGLE WING's hole is measured from the ball (its QB stands 1 yd off it) */G.rn={name:pl.name,k:pl.run.k,c:pl.run.c,hole,hy0:hole.y,g:null};
  if(pl.run.c>=0){const r=G.recs[pl.run.c];r.path=[{x:hole.x,y:hole.y},{x:hole.x+RUN_UP,y:hole.y}];r.cont=true;r.pi=0;r.route='run'}}   /* v3.77: c = -1 = the QB carries (QB SNEAK): no receiver route */
 if(G.qb){G.qb.x=G.qb.x0=l+(G.rn&&G.rn.k==='sneak'?-1.2:G.rn&&G.rn.k==='wing'?-6:FM.qb[0]);if(G.rn&&G.rn.k==='wing'){const by=20+bd;G.qb.y=G.qb.y0=clamp(by+(G.rn.hole.y<by?1:-1),2,38);G.qbW=1}else if(G.qbW){G.qb.y=G.qb.y0=20+bd;G.qbW=0}}}   /* v4.08: SINGLE WING's tailback: 5 yd behind the line's backs, 1 yd to the weak side */   /* v3.77: on QB SNEAK the QB lines up under center (line - 1.2) before the snap; every other play, the shotgun spot */

function thumb(c,play,flip){
 if(flip&&play)play=flipPlay(play);
 const x=c.getContext('2d'),w=c.width,h=c.height,X=v=>(v+9.5)*3,Y=v=>v*h/40;
 x.fillStyle=FPAL.turf;x.fillRect(0,0,w,h);x.fillStyle=FPAL.turf2;for(let k=1;k<7;k+=2)x.fillRect(X(-9.5+k*5)+.5,0,15,h);
 if(!play){x.fillStyle='#ffd400';x.font='28px "Press Start 2P",monospace';x.textAlign='center';x.fillText('?',w/2,h/2+10);return}
 x.fillStyle=FPAL.losDiag;x.fillRect(X(0)-1,0,2,h);
 x.fillStyle=myC().d;for(const y of FM.ol)x.fillRect(X(-1)-2,Y(y)-2,5,5);   /* v4.29: the tighter line */
 const wg=play.run&&play.run.k==='wing',qx=play.run&&play.run.k==='sneak'?-1.6:wg?-6:-5,qy=wg?(play.run.h[1]<0?21:19):20;x.fillStyle='#f4f4f8';x.fillRect(X(qx)-2,Y(qy)-2,5,5);   /* v4.08: SINGLE WING's deep tailback */
 if(wg){const hy=clamp(20+play.run.h[1],2,38);x.strokeStyle=x.fillStyle=FPAL.run;x.lineWidth=1.6;x.beginPath();x.moveTo(X(qx),Y(qy));x.lineTo(X(0),Y(hy));x.lineTo(X(2.5),Y(hy));x.stroke();x.beginPath();x.moveTo(X(2.5)+4,Y(hy));x.lineTo(X(2.5)-2,Y(hy)-3.5);x.lineTo(X(2.5)-2,Y(hy)+3.5);x.fill();
  x.strokeStyle='#f4f4f8';x.lineWidth=1;x.setLineDash([2,2]);for(const i of[3,1]){const s=play.p[i];x.beginPath();x.moveTo(X(s.x),Y(s.y));x.lineTo(X(-.5),Y(hy));x.lineTo(X(1.5),Y(hy));x.stroke()}x.setLineDash([])}   /* v3.77: under center on a QB SNEAK */
 if(play.run&&play.run.k==='sneak'){x.strokeStyle=x.fillStyle=FPAL.run;x.lineWidth=1.6;x.beginPath();x.moveTo(X(qx),Y(20));x.lineTo(X(1.6),Y(20));x.stroke();x.beginPath();x.moveTo(X(1.6)+4,Y(20));x.lineTo(X(1.6)-2,Y(20)-3.5);x.lineTo(X(1.6)-2,Y(20)+3.5);x.fill()}
 if(play.run&&play.run.k==='power'){const hy=clamp(20+play.run.h[1],2,38),gy=Math.abs(17-hy)>Math.abs(23-hy)?17:23;x.strokeStyle=x.fillStyle='#f4f4f8';x.lineWidth=1;x.setLineDash([2,2]);x.beginPath();x.moveTo(X(-1),Y(gy));x.lineTo(X(-2.4),Y(gy));x.lineTo(X(-2.4),Y(hy));x.lineTo(X(.8),Y(hy));x.stroke();x.setLineDash([])}   /* v3.77: POWER's pulling guard, thin and dashed */
 if(play.run&&play.run.k==='read'){const sg=Math.sign(play.run.h[1])||1,ky=clamp(20-sg*9,2,38);x.strokeStyle=x.fillStyle=FPAL.run;x.lineWidth=1.4;x.setLineDash([3,3]);x.beginPath();x.moveTo(X(-5),Y(20));x.lineTo(X(-1.5),Y(ky));x.lineTo(X(3),Y(ky));x.stroke();x.setLineDash([]);x.beginPath();x.moveTo(X(3)+4,Y(ky));x.lineTo(X(3)-2,Y(ky)-3.5);x.lineTo(X(3)-2,Y(ky)+3.5);x.fill()}   /* v3.81 READ OPTION: the QB's keep, dashed, around the far end */
 play.p.forEach((s,i)=>{
  const r=routePath(s,s.x,s.y,play.run);x.strokeStyle=x.fillStyle=s.t==='run'?FPAL.run:RC[i];x.lineWidth=1.6;   /* v3.20: the run arrow is yellow (#ffd400) */
  x.fillRect(X(s.x)-2.5,Y(s.y)-2.5,6,6);
  if(!r.pts.length){x.fillRect(X(s.x)+4,Y(s.y)-4,2,8);return}
  x.beginPath();x.moveTo(X(s.x),Y(s.y));let px=X(s.x),py=Y(s.y),lx=px,ly=py;
  for(const p of r.pts){px=lx;py=ly;lx=X(p.x);ly=Y(p.y);x.lineTo(lx,ly)}x.stroke();
  const a=Math.atan2(ly-py,lx-px);
  if(s.t==='opt'){x.beginPath();for(const da of[-1.1,0,1.1]){x.moveTo(lx,ly);x.lineTo(lx+Math.cos(a+da)*5,ly+Math.sin(a+da)*5)}x.stroke()}   /* v4.09: an OPTION route ends in a three-way fork */
  else if(r.cont){x.beginPath();x.moveTo(lx+Math.cos(a)*4,ly+Math.sin(a)*4);x.lineTo(lx+Math.cos(a+2.5)*4,ly+Math.sin(a+2.5)*4);x.lineTo(lx+Math.cos(a-2.5)*4,ly+Math.sin(a-2.5)*4);x.fill()}
  else{x.beginPath();x.moveTo(lx+Math.cos(a+1.571)*3.5,ly+Math.sin(a+1.571)*3.5);x.lineTo(lx+Math.cos(a-1.571)*3.5,ly+Math.sin(a-1.571)*3.5);x.stroke()}});
 if(typeof roThumb==='function')roThumb(x,play,X,Y)}   /* v4.04: the read order (ro.js) */
/* ---------- v3.10: SUGGESTED PLAYS. The top of the call sheet shows the 3 plays of the player's own book that best fit the down, distance, spot, clock and score, each with a one-line reason. Scored from each play's own routes (routePath), never from names, never from the defense, and without Math.random (ties are broken by a small hash of the situation). The recent list lives in PC, not in S or G, so nothing here is saved. ---------- */
const SUG_LATE=.13;   /* "late" = the last 13% of a quarter's length in the half (about 2 minutes of a 15 minute quarter) */
const SUG_SIDE=new Set(['out','corner','comeback','flat']),SUG_MID=new Set(['in','curl','slant','hitch','post']);
const ORDN=['1ST','2ND','3RD','4TH'];
function sugSit(){const down=G.down||1,need=Math.max(1,Math.round(G.fd>=100?100-G.los:G.fd-G.los)),room=100-G.los,h=G.qLen*2,secondHalf=G.clock<=h,tl=toTl(),late=!G.ot&&tl<=SUG_LATE*G.qLen,diff=G.me-G.op;
 const trail=late&&(!secondHalf||diff<=0),lead=late&&secondHalf&&diff>0;
 if(PC.g!==G){PC.g=G;PC.rec=[];PC.cnt={}}
 return{down,need,room,secondHalf,late,diff,trail,lead,back:room>=90,fd10:need>=10&&down===1,recent:PC.rec.slice()}}
/* eff = yards past the line where the catch happens, from the real route points (measured from the line): the end of the first leg for a go, in, out, curl, comeback and hitch; a flat counts 1.5; a post or corner counts at the break plus about 3; a slant at its end */
function sugEff(sp){if(sp.t==='block')return null;const pt=routePath(sp,sp.x,sp.y).pts;if(!pt.length)return null;const end=pt[pt.length-1].x;
 if(sp.t==='sluggo'||sp.t==='stgo'||sp.t==='outup')return{t:'go',d:sp.d,e:end,end};   /* v4.18: a double move counts as a go */
 const e=sp.t==='flat'?1.5:sp.t==='post'||sp.t==='corner'?pt[0].x+3:sp.t==='slant'?end:pt[0].x;return{t:sp.t,d:sp.d,e,end}}
function sugFeat(pl){const R=pl.p.map(sugEff).filter(Boolean),blocks=pl.p.filter(s=>s.t==='block').length;
 return{R,screen:blocks>=2,side:R.filter(r=>SUG_SIDE.has(r.t)&&r.e>=3).length,mid:R.filter(r=>SUG_MID.has(r.t)).length,deep:R.filter(r=>r.e>=18).length,
  quick:R.filter(r=>r.e<=6&&r.t!=='flat').length,bands:new Set(R.map(r=>r.e<7?0:r.e<15?1:2)).size}}
function sugWin(s){const need=Math.min(s.need,20);let lo,hi;
 if(need<=3){lo=2;hi=8}else if(s.down===1&&need>=10){lo=5;hi=16}   /* 5, not 6: a route's real catch is about a yard shallower than its depth number (the receiver starts a yard behind the line) */else if(need<=12){lo=need-1;hi=need+6}else{lo=need-1;hi=need+12}return{lo,hi,need}}
function sugScore(pl,s,jit){const f=sugFeat(pl);let sc=0;const{lo,hi,need}=sugWin(s),room=s.room;
 const fit=f.R.filter(r=>r.e>=lo&&r.e<=hi&&(need>3||r.t!=='flat')).length;sc+=1.4*Math.min(fit,3);
 if(need<=3||s.back)sc+=(s.back?.9:.5)*f.quick;
 if(s.down===1&&need>=10&&!s.late)sc+=.4*Math.min(f.bands,3);
 if(need<=5&&!s.trail)sc-=.5*f.deep;
 if(room<=25)sc-=1.0*f.R.filter(r=>r.end>room+10).length;   /* a route that finishes past the back of the end zone (10 yards) */
 if(room<=8){f.R.forEach(r=>{if(r.t==='slant'||r.t==='out'||(r.t==='corner'&&r.e<=14))sc+=.5});if(f.screen)sc-=3;sc-=.5*f.deep}
 if(s.back)sc-=.5*f.deep;
 if(s.trail){sc+=.9*Math.min(f.side,3);if(f.side<2)sc-=.8;if(f.screen)sc-=1.5;sc-=.3*f.mid;if(s.diff<=-9)sc+=.6*f.deep}
 if(s.lead){sc+=.6*f.mid+.5*(f.screen?1:0);sc-=.8*f.deep;sc-=.4*f.side}
 if(s.down===3&&need>=9&&!s.late)sc+=.3*f.deep;
 s.recent.forEach((n,i)=>{if(pl.name===n)sc-=SUG_REC[i]||0});sc-=Math.min(SUG_GAMEX,SUG_GAMEP*(PC.cnt[pl.name]||0));sc+=sugFav(pl);   /* v5.08: favorites and their variations (sugFav); a longer memory and a per-game count, so the default doesn't keep landing on the same few plays */
 return{sc:sc+jit,f,fit}}
const sugSim=(a,b)=>a.p.filter((r,i)=>b.p[i]&&r.t===b.p[i].t&&Math.abs((r.d||0)-(b.p[i].d||0))<=2).length;
/* the tie-break: a small hash of the spot, the down, the clock second and the size of the book (and the play's place in it); never Math.random, so a seeded game is untouched */
/* v5.08 (owner, Dec 16: "make sure it has good variety. mix in some small portion of run plays. at level 8 and above, include qb rolls"; Henry took the default on all 62 snaps of
   two v5.05 games, and 5 plays were 40% of them). VARIETY: the last SUG_RECN plays called each cost SUG_REC[i]; every earlier call of a play this game costs SUG_GAMEP (up to SUG_GAMEX);
   the tie-break hash is SUG_JIT wide (was .05). RUNS: on an ordinary down (1st and 8+, or 2nd and 3 to 6; not late, not far behind, not inside the 5) with no run in the last SUG_RUN_GAP
   calls, a run is the default about SUG_RUN_P of the time (by the hash of the spot, no random draws), else it shows in slot 3; the run rotates over DIVE, INSIDE ZONE, TOSS, STRETCH,
   POWER, JET SWEEP and READ OPTION (whatever the sheet has). ROLLOUTS: from level SUG_QP_LV up, plays with a QB path rank with the passes again (below it they never show, #223),
   at most one in SUG_QP_GAP calls. */
const SUG_RECN=8,SUG_REC=[1.3,1.1,.9,.7,.55,.4,.3,.2],SUG_GAMEP=.15,SUG_GAMEX=1.2,SUG_JIT=.45,SUG_RUN_GAP=6,SUG_RUN_P=.45,SUG_QP_LV=8,SUG_QP_GAP=4,SUG_RUNK=['dive','toss','power','jet','read'];
/* v5.08 (owner, Dec 16: "if he sets any to favorites, suggest those more often. but give them with variations, especially at higher levels"). A FAVORITE scores SUG_FAV more.
   Once a favorite has been called in the last few calls (1 at levels 1-4, 3 at 5-7, 5 at 8-10: the better defenses read a habit sooner), it rests and its VARIATIONS take the
   boost instead (SUG_FAV_VAR x): plays that run at least two of its routes from the same spots (sugSim), a different look at the same idea. */
const SUG_FAV=.9,SUG_FAV_VAR=.75;
const sugFavGap=()=>{const L=S&&S.diff|0;return L>=8?5:L>=5?3:1};
function sugFav(pl){let fav;try{fav=favList()}catch(e){fav=S&&S.fav}if(!Array.isArray(fav)||!fav.length)return 0;
 const rec=PC.rec.slice(0,sugFavGap());
 if(fav.includes(pl.name))return rec.includes(pl.name)?0:SUG_FAV;
 for(const n of rec){if(!fav.includes(n))continue;const f=(S.plays||[]).find(q=>q.name===n);if(f&&f.p&&pl.p&&sugSim(f,pl)>=2)return SUG_FAV*SUG_FAV_VAR}
 return 0}
function sugNote(p){PC.rec.unshift(p.name);PC.rec.length=Math.min(PC.rec.length,SUG_RECN);PC.cnt[p.name]=(PC.cnt[p.name]||0)+1}
const sugRecPl=(f,k)=>PC.rec.slice(0,k||SUG_RECN).some(n=>{const q=(S.plays||[]).find(x=>x.name===n)||(typeof NFLC!=='undefined'?NFLC.find(x=>x.name===n):null);return q&&f(q)});
const sugQpOk=()=>!!S&&(S.diff|0)>=SUG_QP_LV&&!PC.rec.slice(0,SUG_QP_GAP).some(n=>{const q=(S.plays||[]).find(x=>x.name===n);return q&&q.qp});
/* v5.94 (#588): THE FIRST SUGGESTIONS DIFFER FROM GAME TO GAME. The tie-break had nothing of the game in it, so every game at the 25 opened with the same three. Now the game's own number is in the hash,
   and for the first SUG_OPEN calls it reaches a little further down the list. The DAILY keeps the same suggestions for everybody. */
const SUG_OPEN=3,SUG_JIT0=1.1;
const sugSeed=()=>{try{return !G||G.daily||(S&&S.id==='daily')   ||(typeof OL!=='undefined'&&OL.on)?0:gameSeed()|0}catch(e){quiet('pc:sugSeed',e);return 0}};
function sugJit(i){let h=(Math.round(G.los*4)*73856093)^((G.down||1)*19349663)^(Math.floor(G.clock)*83492791)^(S.plays.length*2654435761)^((i+1)*40503)^sugSeed();h=Math.imul(h^(h>>>15),2246822519);h=Math.imul(h^(h>>>13),3266489917);h^=h>>>16;return((h>>>0)%1000)/1000*(PC.rec.length<SUG_OPEN&&sugSeed()?SUG_JIT0:SUG_JIT)}
/* v4.19 (#69): HAIL MARY (sit:'end') is only offered in the last 0:10 of a half */
const sitEndNow=()=>{try{if(!G)return false;const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h);return G.clock-line<=10}catch(e){return false}};
const sitOk=p=>!p||p.sit!=='end'||sitEndNow();
function sugTop3(book){book=book||S.plays;if(!G||!S||!book||book.length<3)return[];const s=sugSit();
 const qpOk=sugQpOk(),all=book.map((p,i)=>p.run||(p.pa&&!p.qp)||(p.qp&&!qpOk)/* v5.05 (#223): below level SUG_QP_LV a QB-path play (SPRINT OUT, ROLL SMASH, BOOTLEG) is never suggested; v5.08: from level 8 it ranks with the passes, at most one in SUG_QP_GAP calls */||!sitOk(p)?null:({p,i,...sugScore(p,s,sugJit(i))})).filter(c=>c&&c.f.R.length>=2).sort((a,b)=>b.sc-a.sc||a.i-b.i),out=[];   /* v3.20: the pass ranking never sees a run play or a play-action play (they come in below, by their own rules) */   /* v5.05 (#223): nor a play with a QB path (SPRINT OUT, ROLL SMASH, BOOTLEG): never suggested, so never the PLAY CALL default or a CHECK swap; still on the sheet (SUG_QP is gone) */
 for(const c of all){if(out.every(o=>sugSim(o.p,c.p)<3))out.push(c);if(out.length===3)break}
 out.forEach(c=>{const w=sugWhy(c,s);c.tag=w.tag;c.mk=w.mk});return sugExtra(book,s,out)}
/* v3.20: THE RUNS AND PLAY ACTION IN THE SUGGESTIONS. Passing stays first: at most ONE run play, never in slot 1 (except DIVE at 1 yard or less to go). 2 or less to go, or goal to go inside the 5: DIVE or TOSS (they alternate with my run count G.nrun, so it is no tell). 2nd or 3rd and 7 or more: DRAW in slot 3. A play-action pass takes slot 2 on 1st and 10 or 2nd and 3 or less when I have run SUG_PA_RUNS times or more this game. Found by the play's run.k and pa field, never by name; a book without them just gets the passes. No random numbers. */
const SUG_PA_RUNS=3,RUN_MK={dive:'RUN INSIDE',toss:'RUN OUTSIDE',draw:'FAKE PASS, THEN HANDOFF',jet:'WR SWEEP',power:'GUARD PULLS, RUN INSIDE',sneak:'QB PUSH',read:'QB READS THE END'};
function sugExtra(book,s,out){
 const kind=k=>{const i=book.findIndex(p=>p.run&&p.run.k===k);return i<0||!penCallOk(book[i])?null:{p:book[i],i,sc:0,f:sugFeat(book[i])}};   /* v5.43: a NEW game never suggests a play its engine can't run (penew.js) */
 const alt=(G.nrun|0)%2,list=out.slice();let run=null,slot=2,tag='';
 if(s.need<=2||s.room<=5){const r3=((G.nrun|0)>>1)%3,ins=(r3===2?kind('read'):r3===1?kind('power'):kind('dive'))||kind('dive')||kind('power')||kind('read');   /* v3.81: READ OPTION alternates with DIVE and POWER (never at 1 yard to go: that slot stays QB SNEAK's) */   /* v3.77: POWER shows where DIVE does, alternating with it */
  run=s.need<=1?(kind('sneak')||kind('dive')||kind('toss')):(alt?kind('toss'):ins)||ins||kind('toss');slot=s.need<=1&&run?0:2;tag='SHORT YARDAGE RUN'}   /* v3.77: at 1 yard or less, QB SNEAK takes the short-yardage slot */
 else if((s.down===2||s.down===3)&&s.need>=7){run=kind('draw');slot=2;tag='DRAW VS THE PASS RUSH'}
 else if(!s.late&&s.room>5&&!(s.trail&&s.diff<=-9)&&((s.down===1&&s.need>=8)||(s.down===2&&s.need>=3&&s.need<=6))&&!sugRecPl(q=>q.run,SUG_RUN_GAP)){   /* v5.08: an ordinary-down run */
  const pool=book.map((p,i)=>p.run&&SUG_RUNK.includes(p.run.k)&&!p.nai&&sitOk(p)&&penCallOk(p)?{p,i,sc:0,f:sugFeat(p)}:null).filter(Boolean);
  if(pool.length){const h=sugJit(-7)/SUG_JIT;run=pool[((G.nrun|0)+Math.floor(h*97))%pool.length];slot=PC.rec.length>=SUG_RUN_GAP&&h<SUG_RUN_P?0:2;tag=s.down===1?'MIX IN THE RUN':'RUN TO SET UP 3RD AND SHORT'}}
 if(run){run.tag=tag;run.mk=RUN_MK[run.p.run.k]||'';if(slot===0)list.unshift(run);else if(list.length>=3)list[2]=run;else list.push(run)}
 if((G.nrun|0)>=SUG_PA_RUNS&&((s.down===1&&s.need>=10)||(s.down===2&&s.need<=3))&&list.length>=2&&!(list[1]&&list[1].p.run)){
  const pa=book.map((p,i)=>p.pa&&!p.qp?({p,i,...sugScore(p,s,sugJit(i))}):null).filter(c=>c&&c.f.R.length>=2).sort((a,b)=>b.sc-a.sc||a.i-b.i)[0];
  if(pa&&!list.some(c=>c.i===pa.i)){pa.tag='PLAY ACTION AFTER THE RUNS';pa.mk='FAKE + '+sugMake(pa.f);list[1]=pa}}
 return list.slice(0,3)}
const sugPl=(n,t)=>n>1?(t==='hitch'?'HITCHES':t==='go'?'GOES':t.toUpperCase()+'S'):t.toUpperCase();
function sugMake(f){const m=new Map();f.R.forEach(r=>m.set(r.t,(m.get(r.t)||0)+1));const a=[...m].sort((x,y)=>y[1]-x[1]).slice(0,2);return a.map(([t,n])=>(n>1?n+' ':'')+sugPl(n,t)).join(' + ')}
function sugWhy(c,s){const f=c.f,dn=ORDN[Math.min(s.down,4)-1]+' & '+(G.fd>=100?'GOAL':s.need);let tag;
 if(s.room<=8)tag='Near the goal: quick breaks, no wasted depth';
 else if(s.back&&f.quick>=2)tag='BACKED UP: QUICK RELEASE, NO SACK';
 else if(s.trail&&s.diff<=-9&&f.deep>=1)tag='Far behind: deep routes for big yards';
 else if(s.trail&&f.side>=2)tag='Need the clock: sideline routes stop it';
 else if(s.lead&&f.mid>=3)tag='Ahead: catches in bounds run the clock';
 else if(s.need<=3)tag=dn+': QUICK THROWS FOR THE FIRST';
 else if(s.down===1&&s.need>=10&&f.bands>=3)tag='First down: short, mid and deep options';
 else if(s.need<=12&&c.fit>=2)tag=dn+': '+c.fit+' ROUTES BREAK AT THE STICKS';
 else if(s.need>12&&c.fit>=2)tag=dn+': '+c.fit+' ROUTES RUN PAST THE STICKS';
 else tag='BALANCED CALL FOR THIS SPOT';
 return{tag,mk:sugMake(f)}}
function sugLine(){const s=sugSit(),q=G.ot?'OT':'Q'+qNow(),ql=G.ot?'':G.clock-G.qLen*(4-qNow()),tm=G.ot?'':' '+Math.floor(Math.max(0,ql)/60)+':'+String(Math.floor(Math.max(0,ql)%60)).padStart(2,'0');
 return(G.pat?'TWO-POINT TRY':ORDN[Math.min(s.down,4)-1]+' & '+(G.fd>=100?'GOAL':s.need))+' · '+spotTxt(G.los)+' · '+q+tm+' · '+(s.diff>0?'UP '+s.diff:s.diff<0?'DOWN '+(-s.diff):'TIED')}
/* ---------- v3.18: THE TYPE and THE FORMATION GROUP of a play, from the play's own spots and routes (never from names), and FAVORITES. Used by the call sheet, BOOK > OFFENSE and the Bots chat. ----------
   playType(play): the first rule that matches wins: SCREEN (2 or more block routes and one of them more than PT_WIDE yards from the QB: the protBl rule) / SIDELINE (2 or more out or comeback routes) / DEEP (2 or more routes with eff of PT_DEEP or more; eff is the v3.10 scorer's own number, sugEff) / QUICK (the average eff of the real routes is PT_QUICK or less) / MIDDLE. playMax(play) = the separate tag MAX: protBl would count 1 or more blockers (a block route within PT_MAXR yards of the QB, and no screen).
   formGroup(play): the sum of the 5 distances between the play's starting spots (WR1, WR2, WR3, RB, TE) and each known alignment; the closest alignment wins if the sum is under PT_FORM yards, else OTHER. The mirror image of an alignment counts too, so FLIP never changes the group. */
const PT_WIDE=12,PT_DEEP=19,PT_QUICK=7.5,PT_MAXR=9.5,PT_FORM=4;
function playType(pl){const R=pl.p.map(sugEff).filter(Boolean),bl=pl.p.filter(s=>s.t==='block');
 if(pl.run)return'RUN';   /* v3.20: a play with a run field is a RUN, before everything else */
 if(bl.length>=2&&bl.some(s=>Math.abs(s.y-20)>PT_WIDE))return'SCREEN';
 if(pl.p.filter(s=>s.t==='out'||s.t==='comeback').length>=2)return'SIDELINE';
 if(R.filter(r=>r.e>=PT_DEEP).length>=2)return'DEEP';
 if(R.length&&R.reduce((a,r)=>a+r.e,0)/R.length<=PT_QUICK)return'QUICK';
 return'MIDDLE'}
function playMax(pl){if(pl.run||pl.pa)return false;   /* v3.20: a run play and a play-action pass carry their own tag (RUN type, + PA), never MAX */
 const bl=pl.p.filter(s=>s.t==='block');if(!bl.length||bl.some(s=>Math.abs(s.y-20)>PT_WIDE))return false;return bl.some(s=>Math.abs(s.y-20)<=PT_MAXR)}
const FORMS=[['BASE',[[-1,5],[-1,35],[-1,28],[-6.5,20],[-1,11]]],['BASE',[[-1,5],[-1,35],[-1,28],[-5,20],[-1,11]]],   /* v3.77: BASE with the back straight behind the QB (POWER's pistol, QB SNEAK) */
 ['BASE',[[-1,5],[-1,35],[-1,28],[-5,15.5],[-1,11]]],['BASE',[[-1,4],[-1,37],[-2,8.5],[-5,24.5],[-1,28.5]]],   /* base, TE RIGHT 2x2 */
 ['TRIPS',[[-1,4],[-1,37],[-2,33],[-5,15.5],[-1,29.5]]],['TRIPS',[[-1,3],[-1,37],[-2,7],[-5,24.5],[-1,10.5]]],['TRIPS',[[-1,4],[-1,33.5],[-3,31],[-5,15.5],[-3,35.5]]],['TRIPS',[[-1,4],[-1,32.5],[-2,30.5],[-5,15.5],[-1,28.5]]],
 ['TRIPS',[[-1,9.5],[-1,37],[-3,7.5],[-5,24.5],[-2.5,11.5]]],['TRIPS',[[-1,7.5],[-1,37],[-2,9.5],[-5,24.5],[-1,11.5]]],['TRIPS',[[-1,7.5],[-1,37],[-2,32],[-5,15.5],[-3,7.5]]],   /* trips R, trips L, bunch R, tight trips R, tight bunch L, tight trips L, stack left */
 ['SPREAD',[[-1,4],[-1,37],[-2,33],[-2,29.5],[-2,8.5]]],['SPREAD',[[-1,3.5],[-1,37],[-2,32.5],[-5,15.5],[-2,8.5]]],['SPREAD',[[-1,9],[-1,31],[-1,28.5],[-7,20.5],[-1,11.5]]],['SPREAD',[[-1,9],[-3,29],[-1,29],[-7,20.5],[-3,9]]],   /* empty 3x2, spread 2x2, double twins, double stack */
 ['HEAVY',[[-1,4],[-1,36],[-2,30.5],[-8,20.5],[-1,11.5]]],['HEAVY',[[-1,4],[-1,37],[-1,28.5],[-5,15.5],[-1,11.5]]],   /* heavy (deep back), two TE */
 ['BACKS',[[-1,4],[-1,37],[-5,24.5],[-5,15.5],[-1,28.5]]],['BACKS',[[-1,4],[-1,37],[-5,24.5],[-5,15.5],[-1,11.5]]],['BACKS',[[-1,4],[-1,37],[-2,31],[-7,20.5],[-1,28.5]]],['BACKS',[[-1,4],[-2,11.5],[-2,31],[-7,20.5],[-1,28.5]]],['BACKS',[[-1,4],[-1,37],[-4,30],[-4,10],[-1,28.5]]]];   /* split backs TE R and L, wing back right, double wing, wide backs */
function formGroup(pl){if(pl&&pl.run&&pl.run.k==='wing')return'SINGLE WING';   /* v4.08 */
 if(!pl||!Array.isArray(pl.p)||pl.p.length!==5)return'OTHER';let best=1e9,g='OTHER';
 for(const[n,a]of FORMS)for(const m of[0,1]){let s=0;for(let i=0;i<5;i++){const q=pl.p[i];s+=Math.hypot(q.x-a[i][0],q.y-(m?40-a[i][1]:a[i][1]))}if(s<best){best=s;g=n}}
 return best<PT_FORM?g:'OTHER'}
const FGS=['BASE','TRIPS','SPREAD','HEAVY','BACKS','SINGLE WING','OTHER'],TYS=[['ALL','ALL'],['QUICK','QUICK'],['MIDDLE','MID'],['DEEP','DEEP'],['SIDELINE','SIDE'],['SCREEN','SCREEN'],['RUN','RUN'],['MAX','MAX']];
const TYSH={QUICK:'QUICK',MIDDLE:'MID',DEEP:'DEEP',SIDELINE:'SIDE',SCREEN:'SCREEN',RUN:'RUN'};
const playTag=pl=>TYSH[playType(pl)]+' · '+formGroup(pl)+(playMax(pl)?' + MAX':'')+(pl.pa?' + PA':'');
/* MINE = a play the player designed or edited: not a library play (a name in NFLC) with all 5 spots exactly as shipped (x, y, route, depth, flip: the same pbSameP test the v3.14 tidy uses to know a play was never edited) */
const pbMine=p=>!NFLC.some(q=>q.name===p.name&&pbSameP(q,p));
/* FAVORITES: S.fav = play NAMES, one array that is also PBK.fav (pbk.js), written into the playbook key with the book. Rename moves the name, delete removes it. */
const favList=()=>{pbUse();return S.fav||(S.fav=PBK.fav||(PBK.fav=[]))};
const favHas=n=>!!S&&Array.isArray(S.plays)&&favList().includes(n);
function favToggle(n){const l=favList(),i=l.indexOf(n);if(i>=0)l.splice(i,1);else l.push(n);save()}
function favRename(o,n){if(!S||!Array.isArray(S.fav)||o===n)return;const i=S.fav.indexOf(o);if(i>=0&&!S.plays.some(p=>p.name===o))S.fav[i]=n}
function favDrop(n){if(!S||!Array.isArray(S.fav))return;const i=S.fav.indexOf(n);if(i>=0&&!S.plays.some(p=>p.name===n))S.fav.splice(i,1)}
/* the filters: one state for the call sheet and BOOK, in memory only (gone when the app closes) */
const PF={ty:'ALL',fg:'ALL',fav:false,mine:false,open:false,cn:'ALL',copen:false};   /* v4.38 (bulletin #93): CONCEPT (cn) unfolds like FORMATION; the old type row lives in its By type part */
/* v4.40: a concept's plays; SITUATIONAL takes HAIL MARY's too */
function pfCon(c){const L=OFF_CONCEPTS;if(c.k!=='SITUATIONAL')return c.plays;const h=L.find(x=>x.k==='HAIL MARY');return h?c.plays.concat(h.plays):c.plays}
function pfMatch(p){if(PF.cn&&PF.cn!=='ALL'){const c=(typeof OFF_CONCEPTS!=='undefined'?OFF_CONCEPTS:[]).find(x=>x.k===PF.cn);if(!c||!pfCon(c).includes(p.name))return false}if(PF.ty==='MAX'){if(!playMax(p))return false}else if(PF.ty!=='ALL'&&playType(p)!==PF.ty)return false;
 if(PF.fg!=='ALL'&&formGroup(p)!==PF.fg)return false;if(PF.fav&&!favHas(p.name))return false;if(PF.mine&&!pbMine(p))return false;return true}
function pfTap(k){if(k==='fo'){PF.open=!PF.open;if(PF.open)PF.copen=false}else if(k==='cn'){PF.copen=!PF.copen;if(PF.copen)PF.open=false}else if(k.startsWith('cn:')){PF.cn=k.slice(3);PF.ty='ALL';PF.copen=false}else if(k==='fav')PF.fav=!PF.fav;else if(k==='mine')PF.mine=!PF.mine;
 else if(k==='ty:ALL'){PF.ty='ALL';PF.fg='ALL';PF.fav=false;PF.mine=false;PF.open=false;PF.cn='ALL';PF.copen=false}   /* ALL clears every filter, so NO PLAYS - TAP ALL always gets the plays back */
 else if(k.startsWith('ty:')){PF.ty=k.slice(3);PF.cn='ALL';PF.copen=false}else if(k.startsWith('fg:')){PF.fg=k.slice(3);PF.open=false}}
function pfRows(){const cnt={};for(const p of S.plays){const g=formGroup(p);cnt[g]=(cnt[g]||0)+1}
 const b=(on,a,l,x)=>`<button type="button" class="btn xs nock ${on?'sel':'alt'}" data-pf="${a}" aria-pressed="${on}"${x||''}>${l}</button>`;
 const ty=TYS.find(x=>x[0]===PF.ty),cl=PF.cn!=='ALL'?PF.cn:PF.ty!=='ALL'?(ty?ty[1]:PF.ty):'ALL',cons=(typeof OFF_CONCEPTS!=='undefined'?OFF_CONCEPTS:[]).filter(c=>c.k!=='HAIL MARY'&&pfCon(c).some(n=>S.plays.some(p=>p.name===n)));   /* v4.40: HAIL MARY is part of SITUATIONAL */
 /* v4.38 (bulletin #93): ONE row: FORMATION + CONCEPT + FAVS + MINE; the always-on type row is gone (its types are the By type part of the CONCEPT list) */
 return`<div class="pff">${b(PF.fg!=='ALL','fo',(PF.fg==='ALL'?'FORMATION':PF.fg)+(PF.open?' ▴':' ▾'),' aria-expanded="'+PF.open+'" aria-label="Formation: '+PF.fg+'"')}${b(cl!=='ALL','cn',(cl==='ALL'?'CONCEPT':cl)+(PF.copen?' ▴':' ▾'),' aria-expanded="'+PF.copen+'" aria-label="Concept: '+cl+'"')}${b(PF.fav,'fav','<i class="star'+(PF.fav?' on':'')+'"></i> FAVS')}${b(PF.mine,'mine','MINE')}</div>`+
  (PF.open?`<div class="pfl" role="group" aria-label="FORMATION">${['ALL',...FGS].map(g=>b(PF.fg===g,'fg:'+g,g+' '+(g==='ALL'?S.plays.length:cnt[g]||0))).join('')}</div>`:'')+
  (PF.copen?`<div class="pfl pfcn" role="group" aria-label="CONCEPT">${b(cl==='ALL','ty:ALL','ALL')}${cons.map(c=>b(PF.cn===c.k,'cn:'+c.k,c.k)).join('')}</div><div class="pfl pfty" role="group" aria-label="By type"><span class="sm pfh2">By type</span>${TYS.filter(x=>x[0]!=='ALL'&&x[0]!=='SCREEN').map(([k,l])=>b(PF.ty===k,'ty:'+k,l)).join('')}</div>`:'')}
function sugHtml(){if(window.__NOSUG||!G||G.dfo||!S.plays||S.plays.length<3)return'';const t=sugCached();if(!t.length)return'';const cp=callPlay(),cur=cp?S.plays.indexOf(cp):-1;
 return`<div class="sm sugs">${sc(sugLine())}</div><h4 class="sugh">SUGGESTED</h4><div class="pgrid pcbig ofsug">${t.map(c=>pcBig(c.i,cur,true)).join('')}</div>`}   /* v4.80 (#183 item 3): ADVANCED's SUGGESTED uses the kit PLAY CARD (it was the old small side-by-side card) */
function pcsDraw(){const e=$('pcs'),y=e.scrollTop,cp=callPlay(),cur=cp?S.plays.indexOf(cp):-1,src=cdSrc(),fl=!!(G&&G.flip);let L=starterIdx();S.plays.forEach((p,i)=>{if(p&&/HAIL MARY/.test(p.name)&&!L.includes(i)&&sitOk(p))L.push(i)});   /* v4.57 (#135): STARTER / ALL PLAYS removed: SIMPLE is the starter list; v4.60: HAIL MARY joins it at the end of a half (sitOk) */   /* v3.41: STARTER / ALL PLAYS tabs; the setting CALL A PLAY OPENS ON picks the first one */
 const bar=G&&!G.dfo?`<details class="pcopt"${src==='RND'||fl?' open':''}><summary class="btn xs alt">OPTIONS</summary>${(()=>{try{return ofxSwitch().replace('ofxs dfxs','ofxs dfxs kt-tabs')}catch(x){return''}})()}<div class="row pcr"><button type="button" class="btn alt ${src==='RND'?'on':''}" data-a="rand">RANDOM</button><button type="button" class="btn alt ${fl?'on':''}" data-a="flip" aria-pressed="${fl}">FLIP: ${fl?'ON':'OFF'}</button></div></details>`:'';   /* v4.65 (#148 KIT): RANDOM and FLIP under OPTIONS (open when one is on) */
 const ox=(()=>{try{return ofxSheet(cur)}catch(x){return null}})();   /* v4.17: BASIC concept cards / ADVANCED concept groups (ofx.js) */
 if(ox!==null){e.innerHTML=`<div class="pch"><h3>PLAY CALL</h3><button class="btn alt" data-a="close">CLOSE</button></div>${ofxSug(cur)||sugHtml()}${bar}${ox}${pcStrip()}<div class="row"><button class="btn alt" data-a="close">CLOSE</button><span class="sm">${sc(`DESIGN NEW PLAYS IN THE PLAYBOOK, BETWEEN GAMES`)}</span></div>`;
  e.querySelectorAll('canvas[data-gi],canvas[data-sg]').forEach(c=>thumb(c,S.plays[+(c.dataset.gi!=null?c.dataset.gi:c.dataset.sg)],fl));try{pcBigPaint(e,fl)}catch(x){quiet('pc:pcsDraw',x)}e.scrollTop=y;nmFit(e);return}
 const cas=styShows('sugFirst'),sg=cas?(()=>{try{const t=sugCached();return t.length?t[0].i:-1}catch(x){return-1}})():-1;if(sg>=0)L=[sg].concat(L.filter(i=>i!==sg));   /* v4.57 (#135): CASUAL: one grid, the suggested play first */
 if(cas){L=pcCas(L);e.innerHTML=`<div class="pch"><h3>PLAY CALL</h3><button class="btn alt" data-a="close">CLOSE</button></div><div class="pgrid pcbig pccas">${L.map(i=>pcBig(i,cur,i===sg)).join('')}</div>`;pcCasFit(e);try{pcBigPaint(e,fl)}catch(x){quiet('pc:pcsDraw',x)}e.scrollTop=0;nmFit(e);return}
 e.innerHTML=`<div class="pch"><h3>PLAY CALL</h3><button class="btn alt" data-a="close">CLOSE</button></div>${sugHtml()+bar}${L.length?`<div class="pgrid pcbig">${L.map(i=>pcBig(i,cur,i===sg)).join('')}</div>`:''}
 ${pcStrip()}<div class="row"><button class="btn alt" data-a="close">CLOSE</button><span class="sm">${sc(`DESIGN NEW PLAYS IN THE PLAYBOOK, BETWEEN GAMES`)}</span></div>`;
 e.querySelectorAll('canvas[data-gi],canvas[data-sg]').forEach(c=>thumb(c,S.plays[+(c.dataset.gi!=null?c.dataset.gi:c.dataset.sg)],fl));try{pcBigPaint(e,fl)}catch(x){quiet('pc:pcsDraw',x)}e.scrollTop=y;nmFit(e)}   /* v4.47 (#111): the big cards (ofx.js pcBig) */
/* v5.83 (#513): CASUAL's plays on one screen: eight cards, picture and name, the suggested play first. L = the sheet, suggestion first; the kinds are mixed (two runs, the rest passes).
   The suggestion still picks from the whole sheet, so nothing is out of the game */
function pcCas(L){const want={RUN:2,QUICK:2,DEEP:2,MIDDLE:1,SCREEN:1},n={},out=[],ty=i=>{try{const p=S.plays[i];return p.run?'RUN':playType(p)}catch(e){return''}};
 for(const i of L){const t=ty(i);if(out.length<8&&(!out.length||/HAIL MARY/.test(S.plays[i].name)||(n[t]||0)<(want[t]||0))){out.push(i);n[t]=(n[t]||0)+1}}
 for(const i of L)if(out.length<8&&!out.includes(i))out.push(i);
 return out}
/* the cards fill the sheet: 4 x 2 sideways, 2 x 4 upright; the picture is drawn in the shape it has */
function pcCasFit(e){try{const g=e.querySelector('.pccas'),n=g.children.length,W=innerWidth,H=innerHeight,cols=W>H?4:2,rw=Math.ceil(n/cols);g.style.gridTemplateColumns=`repeat(${cols},minmax(0,1fr))`;
  const top=g.getBoundingClientRect().top,h=Math.max(64,Math.min(220,Math.floor((H-top-14-(rw-1)*8)/rw)-32)),w=g.children[0].getBoundingClientRect().width-4;g.style.setProperty('--pch',h+'px');
  g.querySelectorAll('canvas').forEach(c=>{c.width=Math.round(w*2);c.height=Math.round(h*2)})}catch(x){quiet('pc:pcCasFit',x)}}
function openCalls(){try{tutMove('calls')}catch(e){quiet('pc:openCalls',e)}
 if(!G||G.mode!=='presnap'||PC.on)return;   /* v3.80: an open sheet keeps its tab and the play you tapped (a second open, from a stray tap through to PLAYS, used to reset it to SUGGESTED) */
 PC.tab=callTab0();PC.sel=null;PC.sugK=null;
 callPlay();PC.on=true;pcsDraw();show('pcs');try{const e=$('pcs');if(e.querySelector('.pccas')){pcCasFit(e);pcBigPaint(e,!!G.flip);nmFit(e)}}catch(x){quiet('pc:openCalls',x)}}   /* the cards are sized once the sheet is on the screen */
function closeCalls(){PC.on=false;show(null)}
function applyCall(keep){if(G&&G.mode==='presnap'){setRoutes(keep);alignDef();updCtl()}}
function cdFlip(){if(!G||G.mode!=='presnap'||G.dfo)return;G.flip=!G.flip;applyCall(1)}
/* ----- v3.69 TAP THE GAP (game logic only: p4.js draws the markers and handles the taps, dfo.js picks for the computer).
   Inside runs (DIVE, DRAW): 4 gaps halfway between neighboring linemen (their real spots, so they follow the hash), x = the play's own hole x.
   Outside runs (TOSS, JET SWEEP): 2 edges, the play's own hole and its mirror across the ball; the mirror flips the whole play (cdFlip).
   G.rn.g = the chosen inside gap (0-3, lowest y first) or null = the play's default hole (G.rn.hy0). ----- */
const GAP_IN=['dive','draw','power','wing'];   /* v4.08: SINGLE WING picks among its three strong-side gaps */   /* v3.77: POWER is an inside run (the puller is always the guard farther from the chosen gap); QB SNEAK has no gaps */
const gapInside=()=>!!(G&&G.rn&&GAP_IN.indexOf(G.rn.k)>=0);
function runGaps(){
 if(!G||!G.rn||!G.rn.hole||!G.ol||G.ol.length<2||G.rn.k==='sneak')return[];const rn=G.rn,x=rn.hole.x;
 if(rn.k==='wing'){const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),by=20+BD(),s=rn.hy0<by?-1:1,te=G.recs[4]?G.recs[4].y:(s<0?ys[0]-3:ys[4]+3),t=s<0?ys[0]:ys[4],n=s<0?ys[1]:ys[3];   /* v4.08: B gap, off tackle (default), outside the TE */
  return[{i:0,x,y:(t+n)/2},{i:1,x,y:(t+te)/2},{i:2,x,y:clamp(te+s*1.8,2,38)}].sort((a,b)=>a.y-b.y).map((g,k)=>Object.assign(g,{i:k}))}
 if(gapInside()){const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),out=[];for(let i=0;i+1<ys.length;i++)out.push({i,x,y:(ys[i]+ys[i+1])/2});return out}
 const by=G.qb?G.qb.y:20,own=rn.hole.y,mir=clamp(2*by-own,2,38);
 return[{i:0,x,y:Math.min(own,mir),flip:own>mir},{i:1,x,y:Math.max(own,mir),flip:own<=mir}]}
/* sets the hole (and the carrier's path, as setRoutes does); i = null goes back to the play's default */
function gapSet(i){
 const rn=G&&G.rn;if(!rn)return false;const gs=runGaps(),g=i==null?null:gs.find(q=>q.i===i);if(i!=null&&!g)return false;
 rn.g=g?g.i:null;rn.hole.y=g?g.y:rn.hy0;
 const r=G.recs[rn.c];if(r){r.path=[{x:rn.hole.x,y:rn.hole.y},{x:rn.hole.x+RUN_UP,y:rn.hole.y}];r.cont=true;r.pi=0}
 return true}
/* a tap on a gap: inside, the same gap again goes back to the default; outside, the far edge flips the play. Returns true when something changed. Never snaps. */
function gapTap(i){
 if(!G||G.mode!=='presnap'||!G.rn||G.dfo)return false;const g=runGaps().find(q=>q.i===i);if(!g)return false;
 if(gapInside())return gapSet(G.rn.g===i?null:i);
 if(g.flip){cdFlip();return true}return false}
/* the arrow keys: one gap left or right (inside), or the other edge (outside) */
function gapStep(d){
 if(!G||G.mode!=='presnap'||!G.rn||G.dfo)return false;
 if(!gapInside()){const g=runGaps().find(q=>q.flip);return g?gapTap(g.i):false}
 const gs=runGaps();if(!gs.length)return false;const cur=G.rn.g;
 if(cur==null){const y=G.rn.hy0,n=d>0?gs.find(q=>q.y>y+.01):gs.slice().reverse().find(q=>q.y<y-.01);return n?gapSet(n.i):false}
 const n=clamp(cur+d,0,gs.length-1);return n!==cur?gapSet(n):false}
/* DEFENSE ONLY: the computer's offense reads the box. Inside: weight exp(-0.8 n) by the defenders within 2 yards sideways and 5 yards of the line at each gap. Outside: flip (60%) when the other edge has 2 or more fewer defenders outside the tackle (8 yards deep, 12 yards wide). */
function gapComputer(){
 if(!G||!G.rn||!G.defs||G.rn.k==='sneak')return;const l=G.los;
 if(gapInside()){const gs=runGaps();if(!gs.length)return;const w=gs.map(g=>Math.exp(-.8*G.defs.filter(d=>Math.abs(d.y-g.y)<=2&&d.x-l<=5).length));let t=w.reduce((a,b)=>a+b,0),r=Math.random()*t;for(let k=0;k<gs.length;k++){r-=w[k];if(r<=0){gapSet(gs[k].i);return}}gapSet(gs[gs.length-1].i);return}
 const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),lo=ys[0],hi=ys[ys.length-1],own=G.rn.hole.y>=(G.qb?G.qb.y:20)?1:-1;
 const cnt=s=>G.defs.filter(d=>d.x-l<=8&&(s>0?d.y>hi&&d.y-hi<=12:d.y<lo&&lo-d.y<=12)).length;
 if(cnt(-own)<=cnt(own)-2&&Math.random()<.6)return'flip'}   /* FLIP: the same call, mirrored; a random call keeps its play (keep) */
$('pcs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!PC.on)return;
 if(b.dataset.a==='close')closeCalls();
 else if(b.dataset.a==='rand'){cdSet(-1);closeCalls();applyCall()}
 else if(b.dataset.a==='flip'){cdFlip();pcsDraw()}
 else if(b.dataset.a==='tab'){PC.tab=b.dataset.t==='STARTER'?'STARTER':'ALL';pcsDraw()}
 else if(b.dataset.pf!=null){pfTap(b.dataset.pf);pcsDraw()}
 else if(b.dataset.a==='callit'){const i=PC.sel;if(i!=null&&S.plays[i]){cdSet(i);closeCalls();applyCall()}}
   /* v4.28 (owner): ONE tap calls a play everywhere on the sheet (the v3.72 tap-then-CALL IT strip is gone) */
 else if(b.dataset.p!=null){cdSet(+b.dataset.p);closeCalls();applyCall()}});

/* ----- v3.72 CLARITY: play descriptions and names that never break mid-word ----- */
const pcDs=p=>{try{return playDs(p,NFLC,pbMine(p))}catch(e){return''}};
const pcNm=n=>String(n||'').split(' ').map(w=>`<i class="nw">${hmEsc(w)}</i>`).join(' ');   /* each word stays whole (a hyphen too: TRIPS Y-CROSS); nmFit shrinks a word that is wider than its card */
function pcStrip(){const i=PC.sel,p=i!=null?S.plays[i]:null;if(!p)return'';const mk=(()=>{try{return sugMake(sugFeat(p))}catch(e){return''}})(),d=pcDs(p);
 return`<div class="pcstrip" role="status"><span class="pcst"><b>${hmEsc(p.name)}</b>${mk?' · '+sc(mk):''}${d?' · '+hmEsc(d):''}${typeof roLineHtml==='function'?roLineHtml(p):''}</span><button type="button" class="btn" data-a="callit">CALL IT</button></div>`}
function nmFit(root){try{root.querySelectorAll('.nw').forEach(w=>{const box=w.parentElement;if(!box)return;let f=1;w.style.fontSize='';
 while(f>0.55&&w.offsetWidth>box.clientWidth+0.5){f-=0.08;w.style.fontSize=f+'em'}})}catch(e){quiet('pc:nmFit',e)}}
