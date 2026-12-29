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
   4. The men underneath close faster (clUnd before the throw, clAir near the landing spot), more at higher levels and when they sit on short throws (clSit: CL_SITN of the last 6 throws were short, G.sht).
   CL_ON=false: the game before. ----- */
let CL_ON=true,CL_T=.42,CL_O=.22,CL_TX=2,CL_OX=9.5,CL_CARRY=11,CL_NX=[7,.35,4.5],CL_SITN=4,CL_CU=[4,.25],CL_BK=.5,CL_QX=10,CL_Q=[.02,.011,.03,.015],CL_UND=[.65,.03],CL_AIR=[.80,.02],CL_SIT=[.06,.05];
const clGame=()=>!!G&&CL_ON&&!penOn()&&!G.dfo&&!G.tut&&!G.online&&!(typeof OL!=='undefined'&&OL.on);
const clLv=()=>clamp(5+DK(),1,11);
const clSit=()=>clGame()&&Array.isArray(G.sht)&&G.sht.filter(x=>x===1).length>=CL_SITN;
const clUnd=()=>clGame()?Math.min(1,CL_UND[0]+CL_UND[1]*(clLv()-1)+(clSit()?CL_SIT[0]:0)):.65;
const clAir=()=>clGame()?Math.min(1.05,CL_AIR[0]+CL_AIR[1]*(clLv()-1)+(clSit()?CL_SIT[1]:0)):.8;
/* how fast a man defender backs off from a receiver running at him: he lets him come to CL_CU yd (closer at higher levels), so a hitch, a slant or an out is met; a corner who plays off keeps his cushion */
const clBail=(d,r)=>clGame()&&d.cl!=='O'&&G.def&&G.def.fam!=='V'&&d.x-r.x>Math.max(1.6,CL_CU[0]-CL_CU[1]*(clLv()-1))?.8-(.8-CL_BK)*clamp((clLv()-1)/4,0,1):.8;
/* a short catch with a man on him (p2.js QUICK_PC, v3.38): harder at higher levels, harder still against the corner who stood tight; nobody within 4 yd = as before */
const clQx=()=>clGame()?CL_QX:QUICK_X,clQpc=d=>clGame()?Math.max(QUICK_PC,CL_Q[0]+CL_Q[1]*(clLv()-1)+(d&&d.cl==='T'?CL_Q[2]:0)+(clSit()?CL_Q[3]:0)):QUICK_PC;
/* the catches this takes away are balls knocked down, not more picks: the pick chance after a missed short catch goes down as the miss goes up (pc = the catch chance now) */
const clPk=(L,dd,nd,pc)=>{if(!clGame()||L.x-G.los>=CL_QX||dd>=QUICK_R)return 1;const o=L.x-G.los<QUICK_X?QUICK_PC:0,a=1-Math.min(.98,pc+(QUICK_R-dd)*(clQpc(nd)-o));return clamp(a/Math.max(.02,1-pc),.2,1)};
/* every throw: 1 = short (under 9 yd past the line), 2 = 16+ yd, 0 = between; the last 6 */
function clThrow(L){try{if(!clGame()||G.poss!=='me')return;const a=G.sht||(G.sht=[]),d=L.x-G.los;a.push(d<9?1:d>=16?2:0);while(a.length>6)a.shift()}catch(e){quiet('rob:clThrow',e)}}
function clPick(){if(!G)return;G.cl=null;if(!clGame()||CHEAT_K===0||!G.recs||G.pat||G.los>=88)return;const f=G.def&&(G.def.fam||DC_FAM[G.def.id]);if(!f||f==='B'||f==='V')return;
 const tg=Math.max(0,G.fd-G.los),c=dfCtx(false),dp=(G.sht||[]).filter(x=>x===2).length,sty=typeof dsNow==='function'?dsNow():null;let t=CL_T,o=CL_O;
 if(G.down>=3&&tg<=3){t+=.28;o-=.16}else if(G.down>=3&&tg>=8){t-=.14;o+=.2}
 if(clSit())t+=.2;else if(dp>=3){t-=.1;o+=.18}
 if(sty==='man')t+=.12;else if(sty==='bend')o+=.12;
 if(c.late>0){t-=.15;o+=.25}
 t=clamp(t*clamp(.4+.2*(clLv()-1),.4,1),.04,.75);o=clamp(o,.04,.6);if(t+o>.95)o=.95-t;
 const roll=k=>{const u=(dsHash((G.rs|0)+':cl:'+k)>>>4)%10000/10000;return u<t?'T':u<t+o?'O':null};
 G.cl=[roll('a'),roll('b'),roll('s')]}
/* no draws: the same every time the men line up for this down. Looks by receiver: the outside one on each side (G.cl[0], [1]), then the slot (G.cl[2]); no look = CL_NX yd at most, closer at higher levels */
function clAlign(D,all,l,bd){for(const d of all){d.cl=null;d.clr=null}const C=G.cl;if(!C)return;const by=20+bd,used=new Set(),W=[];
 [-1,1].forEach((s,k)=>{let r=null;G.recs.forEach((q,i)=>{if(i<3&&l-q.x<4&&s*(q.y-by)>=7&&(!r||s*(q.y-r.y)>0))r=q});if(r)W.push([r,C[k]])});
 G.recs.forEach((q,i)=>{if(i<3&&l-q.x<4&&!W.some(w=>w[0]===q))W.push([q,C[2]])});
 for(const[r,w]of W){let d=null,b=2.6;D.p.forEach((q,i)=>{const e=all[i];if(!e||used.has(e)||q.r!=='DB'||e===G.chD||e===G.tlD||e.x-l<3.2||e.x-l>11)return;const m=Math.abs(e.y-r.y);if(m<b){b=m;d=e}});if(!d)continue;used.add(d);
  const x=Math.min(109,l+(w==='T'?CL_TX:w==='O'?CL_OX:Math.min(d.x-l,Math.max(CL_NX[2],CL_NX[0]-CL_NX[1]*(clLv()-1)))));if(w==='O'&&d.x>=x||!all.every(e=>e===d||Math.hypot(e.x-x,e.y-d.y)>=1.5))continue;
  d.x=d.x0=x;d.cl=w||null;d.clr=r}}
function clStep(d,z,p,dt){const r=d.clr,l=G.los;if(!r||r.route==='block'||p.phase!=='back'||d.clx===p)return false;
 if(r.x>l+CL_CARRY||Math.abs(r.y-z.y)>z.w+5){d.clx=p;return false}
 if(p.t<d.delay)return true;
 steer(d,r.x+(r.vx>3?-.3:.5),r.y,(r.spd||d.spd)*PRE_DEF,36,dt);mv(d,dt);return true}
