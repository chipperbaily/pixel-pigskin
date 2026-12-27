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
