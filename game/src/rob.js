/* ----- v4.10 (Gameplay job #49) ROBBER + ROTATE TO TRIPS (owner, Dec 12; claude/pixel-pigskin-prompt-robber-trips.md, claude/pixel-pigskin-defense-smarts-plan.md).
   Logic only: no drawing, no page, no storage (the CASUAL tips reuse ors.js's tip line: G.hotMsg + G.tipTxt, drawn by orsDraw).
   1. ROBBER (ROB_ON schemes: COVER 1 ROBBER 'lurk', COVER 3 'c3', 2-MAN RAT '2mrat'; in BASIC the c3 and 2mrat cards and the c1 card when its ROBBER version plays):
      at the snap of a pass, the underneath zone defender (depth under 15) nearest the break point of the play's READ #1 (ro.js readOrder), within ROB_R yd, is the robber.
      From max(.3, break time - ROB_T) s (break time by read #1's timing: quick .8, intermediate 1.45, deep 2.05) he drives at full speed to a spot ROB_IN yd in front of
      read #1 (his spot plus ROB_LEAD s of his velocity) on the line from the QB, and stays on that lane until the throw; then the normal break on the ball applies.
      He never goes to the route's end point (the Bots prototype did, and he left his zone chasing crossers).
   2. ROTATE TO TRIPS (ROT_TRIPS yd): 3+ eligible receivers on one side of the ball (the RB doesn't count), a zone scheme with deep zones (no man jobs; not bear / goal line;
      not inside the opponent's 10): every deep zone (15+) and the deep defenders' pre-snap spots move ROT_TRIPS yd toward the trips, kept ROT_IN yd inside the sideline.
      Underneath zones don't move.
   Neither draws from G.rs, so with ROB_ON=[] and ROT_TRIPS=0 the game is the v4.09 game. Not online (both phones skip it), not in the guided drive. ----- */
let ROB_ON=['lurk','c3','2mrat'],ROT_TRIPS=5;
const ROB_T=.35,ROB_R=12,ROB_LEAD=.4,ROB_IN=1.5,ROB_BT=[.8,1.45,2.05],ROT_IN=4;
const ROB_TIP=()=>tx('tip.robber'),ROT_TIP=()=>tx('tip.rotate');
const robOff=()=>!G||G.tut||(typeof OL!=='undefined'&&OL.on);
/* the side of the trips: -1 / 1, or 0 (D = the real scheme) */
function rotSide(D){try{if(!(ROT_TRIPS>0)||robOff()||!G.recs||!D||!D.p||G.los>=90)return 0;
 const f=D.fam||DC_FAM[D.id];if(f==='B')return 0;if(defRMZ(D).M>0||!chDeep(D).length)return 0;
 const by=20+BD();let a=0,b=0;G.recs.forEach((r,i)=>{if(i===3)return;const dy=r.y-by;if(dy<-.5)a++;else if(dy>.5)b++});
 return b>=3?1:a>=3?-1:0}catch(e){return 0}}
const rotY=(y,s)=>clamp(y+s*ROT_TRIPS,ROT_IN,40-ROT_IN);
/* alignDef (df.js): the deep defenders of the shown look line up rotated (G.rot) */
function rotAlign(D,all){G.rot=rotSide(G.def);if(!G.rot)return;const ix=chDeep(D),mv=ix.map(i=>all[i]).filter(Boolean);
 /* the deepest first; a defender never lands within 1.5 yd of a teammate (5 yd, else 4, else 3, else he stays) */
 mv.sort((a,b)=>G.rot*(b.y-a.y));for(const d of mv){const y0=d.y;for(const k of[0,1,2]){const ny=clamp(y0+G.rot*(ROT_TRIPS-k),ROT_IN,40-ROT_IN);if(all.every(e=>e===d||Math.hypot(e.x-d.x,e.y-ny)>=1.5)){d.y=d.y0=ny;break}}}}
/* assignDef (df.js): the deep zones move with them */
function rotAssign(){const s=rotSide(G.def);G.rot=s;if(!s)return;for(const z of G.zone)if(z[1].dep>=15)z[1].y=rotY(z[1].y,s)}
/* p2.js snap, after assignDef: pick the robber (p.rob) and set the CASUAL rotation tip */
function robSnap(p){try{if(!p||p.type!=='pass'||p.dr||robOff())return;
 if(G.rot&&!G.dfo&&G.poss!=='opp')robTip('rot');
 const D=G.def;if(!D||!ROB_ON.includes(D.id))return;const pl=G.plUsed,o=pl?readOrder(pl):null;if(!o||!o.list.length)return;
 const i=o.list[0].i,r=G.recs[i];if(!r||r.route==='block')return;const bp=(r.path&&r.path[0])||{x:r.x,y:r.y};
 let best=null,bd=ROB_R;for(const z of G.zone){if(z[1].dep>=15)continue;const q=Math.hypot(z[0].x-bp.x,z[0].y-bp.y);if(q<bd){bd=q;best=z[0]}}
 if(!best)return;const tr=roTier(pl.p[i]||{});p.rob={d:best,i,i2:o.list.slice(1,3).map(e=>e.i),t0:Math.max(.3,ROB_BT[tr]-ROB_T)}}catch(e){quiet('rob:robSnap',e)}}
/* zoneStep (df.js), before the zone rules, while the ball is not yet thrown: true = the robber moved this frame */
function robStep(d,p,dt){const R=p.rob;if(!R||R.d!==d||p.phase!=='back'||p.t<R.t0)return false;const r=G.recs[R.i],q=G.qb;if(!r||!q)return false;
 const tx=r.x+(r.vx||0)*ROB_LEAD,ty=r.y+(r.vy||0)*ROB_LEAD,ux=tx-q.x,uy=ty-q.y,L=Math.hypot(ux,uy)||1;
 steer(d,tx-ux/L*ROB_IN,clamp(ty-uy/L*ROB_IN,.5,39.5),d.spd,40,dt);mv(d,dt);R.on=1;return true}
/* the coach's note flags for this snap (cn.js cnEnd): rb 'i' = they robbed read #1, 'o' = completed to read #2 / #3 past the robber; rt 'i' / 'o' the same for the rotation */
function robNote(e,kind,x){try{const p=G.play;if(!p||p.type!=='pass'||!p.land)return;const pk=kind==='int'||kind==='pick6',cm=!!p.ct&&!pk&&kind!=='fumble',tg=p.it,yd=kind==='td'?100-e.los:(+x||e.los)-e.los;
 const R=p.rob;if(R&&R.on&&tg){const rr=G.recs[R.i];
  if(tg===rr&&(pk||kind==='incomplete')&&(p.wby===R.d||Math.hypot(R.d.x-p.land.x,R.d.y-p.land.y)<3)){e.rb='i';robTip('rob')}
  else if(cm&&R.i2.some(i=>G.recs[i]===tg))e.rb='o'}
 if(G.rot&&tg){const by=20+BD(),sd=Math.sign((tg.y0!=null?tg.y0:tg.y)-by)||0;
  if(sd===-G.rot&&cm&&yd>=15)e.rt='o';else if(sd===G.rot&&(pk||kind==='incomplete'||(cm&&yd<=2)))e.rt='i'}}catch(e){quiet('rob:robNote',e)}}
/* CASUAL: a one-time tip on ors.js's tip line */
function robTip(k){try{if(G.dfo||!styShows('firstTips'))return;const key='pixelPigskin.'+k+'tip';if(lsGet(key)==='1')return;lsSet(key,'1');G.tipTxt=k==='rob'?ROB_TIP():ROT_TIP();G.hotMsg=performance.now()}catch(e){quiet('rob:robTip',e)}}
/* ----- #673 (owner, Dec 28: 'seems like playing too far off and letting all short stuff through') PIXEL'S CORNERS: TIGHT OR OFF, EVERY PLAY.
   Logic only, PIXEL only: on GRIDIRON the pack does this itself, so every function here gives today's game there (clOff).
   1. clPick (p2.js formation): each outside corner gets his own look for the down: 'T' tight (about 2 yd), 'O' off (about 9.5 yd) or none (the call's own 5 to 8). More tight on 3rd and short, against a player who keeps
      throwing short and from a MAN PRESS team; more off on 3rd and long, for a late lead and against deep throws. Levels 1 to 3 stand tight less often. It draws nothing: a hash of the game's random state.
   2. clAlign (df.js alignDef): he stands there before the snap, so the player can read it.
   3. clStep (df.js zoneStep): a tight corner in a zone runs with his receiver first, for CL_CARRY yd, from underneath: the short route is his, over the top he can be beaten. Then his zone's own rules go on.
   4. #716: every defender runs at his own speed (p2.js snap); how a corner stands says how far he keeps after the snap: tight 0, else CUSH, off CUSH_O (cuOf), in man and in a zone. clSit: CL_SITN of the last 6 throws were short (G.sht).
   CL_ON=false: the game before. ----- */
let CL_ON=true,CL_T=.42,CL_O=.22,CL_TX=2,CL_OX=9.5,CL_CARRY=11,CL_NX=[7,.35,4.5],CL_SITN=4,CL_QX=10,CL_Q=[.02,.011,.03,.015];
const clGame=()=>!!G&&CL_ON&&!penOn()&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on);
const clLv=()=>clamp(5+DK(),1,11);
const clSit=()=>clGame()&&Array.isArray(G.sht)&&G.sht.filter(x=>x===1).length>=CL_SITN;
/* #716: how far a man defender (and an off corner in a zone) keeps from a receiver who runs at him: CUSH yd, CUSH_O for a corner who stands off and in PREVENT. A tight corner keeps none (p2.js). */
const CUSH=3,CUSH_O=7,cuOf=d=>d.cl==='O'||G.def&&G.def.fam==='V'?CUSH_O:CUSH;
/* a short catch with a man on him (p2.js QUICK_PC, v3.38): harder at higher levels, harder still against the corner who stood tight; nobody within 4 yd = as before */
const clQx=()=>clGame()?CL_QX:QUICK_X,clQpc=d=>clGame()?Math.max(QUICK_PC,CL_Q[0]+CL_Q[1]*(clLv()-1)+(d&&d.cl==='T'?CL_Q[2]:0)+(clSit()?CL_Q[3]:0)):QUICK_PC;
/* the catches this takes away are balls knocked down, not more picks: the pick chance after a missed short catch goes down as the miss goes up (pc = the catch chance now) */
const clPk=(L,dd,nd,pc)=>{if(!clGame()||L.x-G.los>=CL_QX||dd>=QUICK_R)return 1;const o=L.x-G.los<QUICK_X?QUICK_PC:0,a=1-Math.min(.98,pc+(QUICK_R-dd)*(clQpc(nd)-o));return clamp(a/Math.max(.02,1-pc),.2,1)};
/* every throw: 1 = short (under 9 yd past the line), 2 = 16+ yd, 0 = between; the last 6 */
function clThrow(L){try{if(!clGame()||G.poss!=='me')return;const a=G.sht||(G.sht=[]),d=L.x-G.los;a.push(d<9?1:d>=16?2:0);while(a.length>6)a.shift()}catch(e){quiet('rob:clThrow',e)}}
function clPick(){if(!G)return;G.cl=null;if(!clGame()||CHEAT_K===0||!G.recs||G.pat)return;const g=100-G.los,f=G.def&&(G.def.fam||DC_FAM[G.def.id]);if(!f||f==='B'&&g>10||f==='V')return;
 const tg=Math.max(0,G.fd-G.los),c=dfCtx(false),dp=(G.sht||[]).filter(x=>x===2).length,sty=typeof dsNow==='function'?dsNow():null;let t=CL_T,o=CL_O;
 if(G.down>=3&&tg<=3){t+=.28;o-=.16}else if(G.down>=3&&tg>=8){t-=.14;o+=.2}
 if(clSit())t+=.2;else if(dp>=3){t-=.1;o+=.18}
 if(sty==='man')t+=.12;else if(sty==='bend')o+=.12;
 if(c.late>0){t-=.15;o+=.25}
 if(g<=10){t=g<=5?CL_GT[1]:CL_GT[0];o=CL_GO}   /* #698: near the goal there is nothing behind them to protect */
 t=clamp(t*clamp(.4+.2*(clLv()-1),.4,1),.04,.75);o=clamp(o,.04,.6);if(t+o>.95)o=.95-t;
 const roll=k=>{const u=(dsHash((G.rs|0)+':cl:'+k)>>>4)%10000/10000;return u<t?'T':u<t+o?'O':null};
 G.cl=[roll('a'),roll('b'),roll('s')]}
/* no draws: the same every time the men line up for this down. Looks by receiver: the outside one on each side (G.cl[0], [1]), then the slot (G.cl[2]); no look = CL_NX yd at most, closer at higher levels */
/* the room a corner gives when he has no special look: closer at higher levels in the open field, and near the goal the NFL's 5 yd (6 to 10 to go) and 3.5 (1 to 5) */
const CL_GT=[.3,.4],CL_GO=.06,CL_GC=[[5,3.5],[10,5]];
const clRoom=l=>{let x=Math.max(CL_NX[2],CL_NX[0]-CL_NX[1]*(clLv()-1));for(const q of CL_GC)if(100-l<=q[0]){x=Math.min(x,q[1]);break}return x};
function clAlign(D,all,l,bd){for(const d of all){d.cl=null;d.clr=null}const C=G.cl||(l>=90&&clGame()&&!G.pat?[null,null,null]:null);if(!C)return;const by=20+bd,used=new Set(),W=[];
 [-1,1].forEach((s,k)=>{let r=null;G.recs.forEach((q,i)=>{if(i<3&&l-q.x<4&&s*(q.y-by)>=7&&(!r||s*(q.y-r.y)>0))r=q});if(r)W.push([r,C[k]])});
 G.recs.forEach((q,i)=>{if(i<3&&l-q.x<4&&!W.some(w=>w[0]===q))W.push([q,C[2]])});
 for(const[r,w]of W){let d=null,b=2.6;D.p.forEach((q,i)=>{const e=all[i];if(!e||used.has(e)||q.r!=='DB'||e===G.chD||e===G.tlD||e.x-l<3.2||e.x-l>11)return;const m=Math.abs(e.y-r.y);if(m<b){b=m;d=e}});if(!d)continue;used.add(d);
  const x=Math.min(dfDeep(1),l+(w==='T'?CL_TX:w==='O'?CL_OX:Math.min(d.x-l,clRoom(l))));if(w==='O'&&d.x>=x||!all.every(e=>e===d||Math.hypot(e.x-x,e.y-d.y)>=1.5))continue;
  d.x=d.x0=x;d.cl=w||null;d.clr=r}}
function clStep(d,z,p,dt){const r=d.clr,l=G.los;if(!r||r.route==='block'||p.phase!=='back'&&p.phase!=='air'||d.clx===p)return false;
 if(r.x>l+CL_CARRY||Math.abs(r.y-z.y)>z.w+5){d.clx=p;return false}
 if(z.dep<15&&r.vx>3&&r.x>l+4&&zPass(d,r)){d.clx=p;return false}   /* #738: a deep man has him: he stays with his short zone */
 if(p.t<d.delay)return true;
 if(d.cl==='O')steer(d,Math.min(DF_IN,z.dep<15?Math.max(d.x0,l+z.dep):DF_IN,Math.max(d.x,r.x+CUSH_O+Math.max(0,r.vx)/6)),r.y,d.spd,36,dt);else steer(d,r.x+(r.vx>3?-.3:.5),r.y,d.spd,36,dt);mv(d,dt);return true}
/* ----- #694 (#588; owner, Dec 29: 'proceed with 588. can you add it to pixel also?') TWO MEN ON THE FAVORITE RECEIVER. Logic only.
   WHO AND WHEN, both engines: dbLog (p3.js applyPlay) keeps the last DB_N throws (receiver, yards downfield; G.tgl, saved with the game). dbPick (p2.js formation) rolls once a down: the more one of WR1 to TE gets, the more often they double him
      (DB_P), more at higher levels, on 3rd and long and with a late lead, never on a BLITZ or PREVENT call; G.dbt={who, i, how}: 'under' = hit short, a second man underneath; 'over' = hit deep, a safety over the top.
      On GRIDIRON DEFENSE GAMBLES scales it (1 = never, 3 = as is) and pe.js sends it (setup.def.dbl); the pack plays it.
   HOW, PIXEL: dbAlign (df.js alignDef): the helper leans to him before the snap, unless the look is a disguise; dbSnap (p2.js snap, after the jobs are out): the nearest zone man of that kind helps; dbStep (df.js zoneStep) plays it.
      His zone stays empty: that is the price. Nobody in a zone fits = no double.
   It draws nothing (a hash). DB_ON=false: the game before. ----- */
let DB_ON=true,DB_P=[.18,1.6,.38,.7],DB_REACH=[16,20],DB_LEAN=[6,7];let DB_UX=1.2,DB_OX=1.5;const DB_N=8,DB_MIN=4,DB_FAR=17;
const dbGame=()=>!!G&&DB_ON&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&CHEAT_K!==0;
const dbZ=a=>a&&(a.z||a.zr||a.dp)||null;
/* the favorite: {who, share, dep} or null; a newer throw counts a little more */
function dbFav(){const a=G&&G.tgl;if(!Array.isArray(a)||a.length<DB_MIN)return null;const w={};let sum=0;a.forEach((e,i)=>{const k=Math.pow(.92,a.length-1-i);sum+=k;const q=w[e[0]]||(w[e[0]]={k:0,n:0,d:0});q.k+=k;q.n++;q.d+=k*e[1]});
 let b=null;for(const s in w)if(s!=='RB'&&w[s].n>=3&&(!b||w[s].k>w[b].k))b=s;return b&&w[b].k/sum>=DB_P[2]?{who:b,share:w[b].k/sum,dep:w[b].d/w[b].k}:null}
function dbPick(){if(!G)return;G.dbt=null;if(!dbGame()||!G.recs||G.pat||G.los>=88)return;const f=G.def&&(G.def.fam||DC_FAM[G.def.id]);if(!f||f==='B'||f==='V')return;const v=dbFav();if(!v)return;
 let k=1;if(penOn()){const g=typeof peGamble==='function'?peGamble():3;if(!(g>1))return;k=Math.min(1.6,Math.sqrt((g-1)/2))}
 const lv=clLv(),tg=Math.max(0,G.fd-G.los);let p=(DB_P[0]+DB_P[1]*(v.share-DB_P[2]))*clamp(.3+.14*(lv-1),.3,1.15)*k;if(G.down>=3&&tg>=5)p+=.1*k;if(dfCtx(false).late>0)p+=.1*k;
 const h=dsHash((G.rs|0)+':db:'+G.los+':'+G.down);if((h>>>4)%10000/10000>=Math.min(DB_P[3],p))return;
 const i=G.recs.findIndex(r=>PE_SLOT[plSlot(r)]===v.who);if(i<0||G.recs[i].route==='block')return;G.dbt={who:v.who,i,how:v.dep<11?'under':'over'}}
/* GRIDIRON: what the pack gets; nothing on a run, a try, or without DEFENSE GAMBLES (the quiz) */
const dbSend=type=>G&&G.dbt&&penOn()&&type!=='run'&&!G.pat&&peGamble()>1?{who:G.dbt.who,how:G.dbt.how}:null;
/* the helper among L = [[defender, dep, y]]: the nearest underneath man or the nearest deep man; never one who already cheats, tells or plays a corner's look on him */
function dbHelp(L,o2){const r=G.recs[G.dbt.i],ov=o2||G.dbt.how==='over';let b=null,bd=DB_REACH[ov?1:0];for(const[d,dep]of L){if((dep>=15)!==ov||d===G.chD||d===G.tlD||d.clr===r||G.dl&&G.dl.includes(d))continue;const q=Math.abs(d.y-r.y);if(q<bd){bd=q;b=d}}return b||ov?b:dbHelp(L,true)}   /* nobody underneath fits (man coverage): the deep man */
function dbAlign(D,all,l){if(G.dbt)G.dbt.d=null;if(!G.dbt||penOn()||D!==G.def)return;const r=G.recs[G.dbt.i],L=[];D.p.forEach((s,i)=>{const z=dbZ(s.as);if(z&&all[i])L.push([all[i],z[0]])});const d=dbHelp(L);if(!d)return;
 const m=DB_LEAN[G.dbt.how==='over'?1:0],s=Math.sign(r.y-d.y)||1;for(const k of[0,1.5,3]){const ny=clamp(d.y+s*Math.min(m-k,Math.max(0,Math.abs(r.y-d.y)-1)),1.5,38.5);if(all.every(e=>e===d||Math.hypot(e.x-d.x,e.y-ny)>=1.5)){d.y=d.y0=ny;G.dbt.d=d;return}}}
function dbSnap(p){p.dbl=null;if(!G.dbt||penOn()||p.type!=='pass'||p.dr||!dbGame())return;const r=G.recs[G.dbt.i];if(!r||r.route==='block')return;
 const own=G.zone.find(z=>z[0]===G.dbt.d);let d=own?own[0]:dbHelp(G.zone.map(z=>[z[0],z[1].dep]));if(!d||p.rob&&p.rob.d===d)return;const z=G.zone.find(q=>q[0]===d);p.dbl={d,r,how:z&&z[1].dep>=15?'over':'under',who:G.dbt.who}}
/* true = he moved this frame. Underneath: between the QB and the receiver until he is DB_FAR yd out; over the top: DB_OX yd deeper, never pulled forward by a man running at him */
function dbStep(d,p,dt){const B=p.dbl,r=B.r,q=G.qb;if(p.phase!=='back')return false;if(p.t<d.delay)return false;
 if(B.how==='under'){if(r.x-G.los>DB_FAR)return false;const ax=r.x+(r.vx||0)*.2,ay=r.y+(r.vy||0)*.3,ux=ax-q.x,uy=ay-q.y,n=Math.hypot(ux,uy)||1;steer(d,Math.max(G.los+1,ax-ux/n*DB_UX),clamp(ay-uy/n*DB_UX,.5,39.5),d.spd*.95,34,dt)}
 else steer(d,Math.min(109,Math.max(r.x+DB_OX+(r.vx>3?r.vx*.2:0),r.vx>3?d.x:Math.min(d.x,G.los+11))),r.y,d.spd,28,dt);
 mv(d,dt);B.on=1;return true}
/* every play of mine, both engines, from its result (p3.js applyPlay): a throw is logged, and the coach's note (the newest G.cnL entry) learns what the double did: 'i' = thrown at him anyway, no catch; 'o' = 8+ yd to somebody else.
   GRIDIRON tells no landing spot for a miss, so the route says short or deep */
const DB_DEEP=/^(GO|POST|CORNER|WHEEL|SEAM|FADE)/;
function dbLog(r){try{const f=r&&r.rc;if(!f||!f.pass||!f.tgt||!DB_ON||G.poss==='opp'||G.pat||r.kind==='sack'||!/^(WR|TE|RB)/.test(f.tgt))return;const k=r.kind,l=G.los,dep=f.ctx!=null?Math.round(f.ctx-l):r.dep!=null?r.dep:DB_DEEP.test(f.route||'')?18:7;
 const q=r.eng&&r.eng.dbl,B=q&&q.help?q:r.dbl?{who:r.dbl}:null,e=G.cnL&&G.cnL[G.cnL.length-1];
 if(B&&e&&e.s==='o'&&e.los===l){const cm=k!=='int'&&k!=='pick6'&&k!=='incomplete'&&k!=='fumble',yd=k==='td'?100-l:(+r.x||l)-l;if(f.tgt===B.who){if(!cm){e.db='i';e.dw=B.who}}else if(cm&&yd>=8){e.db='o';e.dw=B.who}}
 if(!dbGame())return;const a=G.tgl||(G.tgl=[]);a.push([f.tgt,dep]);while(a.length>DB_N)a.shift()}catch(q){quiet('rob:dbLog',q)}}
