/* ---------- v4.48 PRE-SNAP MOTION (Gameplay, Bots #119; claude/pixel-pigskin-prompt-motion.md). Logic only: no drawing, no page, no storage.
   motCan() = the MOTION button may show (my offense, pre-snap, a play called, not online / DEFENSE ONLY / a try / a fake, once a down).
   motTap() (INP.motion, key M): the slot (WR3), or the TE when the slot is the widest on his side, jogs flat about MOT_DY (3) yd toward the other side of the ball over MOT_OUT s, then (v4.55, Bots #129, MOT_BACK) jogs back to his own spot by MOT_T s
   and sets; the snap waits until he is set. He stays there and his route runs from there (shifted; mirrored if he crossed the ball, so an out still breaks to his new sideline).
   The defense reacts from the REAL scheme (G.def, the jobs assignDef would hand out now):
     man: the defender who has him walks across with him (that's the tell); zone: nobody follows, the underneath zone defenders on his new side bump MOT_BUMP yd toward him;
     rushers stay put. The bluff (chance MOT_BLUFF0 at L1 .. MOT_BLUFF1 at L10, one grn() draw, only on a tap):
     man bluff: his man stays, the nearest underneath defender bumps over (looks like zone); at the snap those two swap jobs.
     zone bluff: the nearest underneath zone defender runs with him (looks like man) and keeps his zone at the snap.
   A CHECK > SWAP after the motion keeps it: alignDef calls motReapply(), which puts the motion man and the defenders who moved back on their motion spots.
   Events: MOTION {i,y0,ty} when he starts, MOTION_SET {i} when he sets, TIP {k:'motion',text} each tap (the screen decides CASUAL / once). G.mot is the state (Build: dotted path, CHECK *). */
const MOT_ON=true,MOT_BACK=true,MOT_OUT=.8,MOT_T=1.6,MOT_DY=3,MOT_BUMP=1.5,MOT_GAP=1.5,MOT_NUM=7,MOT_BLUFF0=.05,MOT_BLUFF1=.25;   /* v4.51 (Bots #123): 3 yd (was 7): a 7 yd move broke the next play's spacing; 3 yd keeps the tell */
const MOT_TIP=()=>tx('tip.motion');
const M_TY=(ty,s,o)=>ty+s*o;
const motBluffP=()=>MOT_BLUFF0+(MOT_BLUFF1-MOT_BLUFF0)*(clamp(DIFF(),1,10)-1)/9;
function motCan(o){try{return !!(MOT_ON&&G&&G.mode==='presnap'&&G.poss==='me'&&!G.dfo&&!G.online&&!OL.on&&!G.pat&&!G.fake&&!G.mot&&(callPlay()||G.cpt)&&(o&&o.who!=null||motWho()>=0))}catch(e){return false}}
/* who moves: WR3 (index 2) if someone on his side is wider, else the TE (index 4) if he is; never the RB, never a blocker */
function motWho(){const mid=20+BD(),R=G.recs;
 for(const i of[2,4]){const r=R[i];if(!r||r.route==='block'||r.route==='run')continue;const s=Math.sign(r.y-mid)||1;
  if(R.some((o,j)=>o!==r&&j!==3&&Math.sign(o.y-mid)===s&&Math.abs(o.y-mid)>Math.abs(r.y-mid)+.5))return i}
 return -1}
/* the jobs assignDef would hand out right now, without keeping them */
function motJobs(){const keep=[G.cover,G.zone,G.rush,G.bjs];let o=null;try{assignDef();o={cover:G.cover.slice(),zone:G.zone.slice(),rush:G.rush.slice()}}catch(e){quiet('mo:motJobs',e)}[G.cover,G.zone,G.rush,G.bjs]=keep;return o}
const motUnder=(J,d)=>J.zone.some(z=>z[0]===d&&z[1].dep<15);
/* v5.98 (#620) o (the quiz only, qz.js): {who: the receiver, dy: how far, out / T: seconds out / until he is set, bluff: true / false = decided by the quiz, no draw}. calm: everybody goes back to where he stood and the snap forgets it, so the play is the one without motion. A second run starts from the same places as the first. */
function motUndo(){const M=G&&G.mot;if(!M||!M.done||!M.calm)return false;G.mot=null;return true}
function motTap(o){if(!motCan(o))return false;
 const i=o&&o.who!=null?o.who:motWho(),r=G.recs[i],mid=20+BD(),y0=r.y,dir=Math.sign(mid-y0)||1;
 /* the spot: MOT_DY yd toward the other side, never past the far numbers, never within MOT_GAP of another receiver (stop short) */
 let ty=clamp(y0+dir*(o&&o.dy||MOT_DY),MOT_NUM,40-MOT_NUM);
 const clear=y=>G.recs.every((o,j)=>j===i||Math.hypot(o.x-r.x,o.y-y)>=MOT_GAP);
 while(Math.abs(ty-y0)>.5&&!clear(ty))ty-=dir*.5;if(Math.abs(ty-y0)<=.5)return false;
 const rs0=G.rs,J=motJobs()||{cover:[],zone:[],rush:[]},man=J.cover.find(c=>c[1]===r&&!J.rush.includes(c[0])),hon=man?'man':'zone';
 const bl=o&&o.bluff!=null?!!o.bluff:grn()<motBluffP(),shift=ty-y0;   /* the one draw, only on a tap */
 const mv=[];   /* [defender index, x1, y1]: where the defenders who react end up */
 const di=d=>G.defs.indexOf(d),deep=d=>J.zone.some(z=>z[0]===d&&z[1].dep>=15);
 const near=(ex,zo)=>{let b=null,bd=1e9;for(const d of G.defs){if(d===ex||G.dl.includes(d)||J.rush.includes(d)||deep(d))continue;if(!motUnder(J,d)&&(zo||!J.cover.some(c=>c[0]===d)))continue;
   const q=Math.abs(d.y-ty)+.3*Math.abs(d.x-r.x);if(q<bd){bd=q;b=d}}return b};
 const follow=d=>{if(d){const o=d.y-y0,s=Math.sign(o)||-dir;mv.push([di(d),d.x,clamp(M_TY(ty,s,Math.min(1,Math.abs(o))),1.5,38.5),1])}};   /* he walks with him about 1 yd off (keeps his leverage side), at his own depth */
 const bump=d=>{if(d){const s=Math.sign(ty-d.y);mv.push([di(d),d.x,clamp(d.y+s*Math.min(MOT_BUMP,Math.abs(ty-d.y)),1.5,38.5)])}};
 let swap=null,shown,keepZ=null;
 if(hon==='man'&&!bl){follow(man[0]);shown='man'}
 else if(hon==='man'&&near(man[0])){const b=near(man[0]);bump(b);swap=[di(man[0]),di(b)];shown='zone'}
 else if(hon==='man'){follow(man[0]);shown='man'}   /* nobody to pass him to: the honest look */
 else if(!bl||!near(null,true)||o&&Math.abs(near(null,true).y-y0)>8){for(const z of J.zone){const d=z[0];if(z[1].dep>=15||G.dl.includes(d))continue;if(Math.abs(d.y-ty)<8)bump(d)}shown='zone'}
 else{const d=near(null,true);follow(d);const z=d&&J.zone.find(q=>q[0]===d);if(z)keepZ={k:di(d),z:Object.assign({},z[1])};shown='man'}
 /* #799: the ones who stay moved (no followers) stop short of a teammate: nobody ends within a yard and a half of another */
 {const end=k=>{const m=mv.find(q=>q[0]===k&&!q[3]);return m?{x:m[1],y:m[2]}:G.defs[k]};
  for(const m of mv)if(!m[3]){const d=G.defs[m[0]],hit=()=>G.defs.some((q,k)=>{if(k===m[0])return false;const e=end(k);return Math.hypot(e.x-m[1],e.y-m[2])<1.5});let g=0;while(hit()&&Math.abs(m[2]-d.y)>.01&&g++<40)m[2]=Math.abs(m[2]-d.y)<=.25?d.y:m[2]-Math.sign(m[2]-d.y)*.25}}
 G.motN=(G.motN|0)+1;G.mot={rs0,n:G.motN,calm:!!o,out:o&&o.out||MOT_OUT,T:o&&o.T||MOT_T,i,y0,ty,x:r.x,t:0,done:false,honest:hon,bluff:shown!==hon,shown,swap,keepZ,mv:mv.map(([k,x1,y1,fo])=>({k,x0:G.defs[k].x,y0:G.defs[k].y,x1,y1,f:!!fo}))};
 engEmit('MOTION',{i,y0,ty});if(!o)engEmit('TIP',{k:'motion',text:MOT_TIP()});
 return true}
/* one pre-snap frame of the motion (eng.js gameStep) */
/* v4.55 there and back (MOT_BACK): out over MOT_OUT (the tells happen here), back to his own spot by MOT_T. A defender who follows him (man, or the zone bluff)
   walks back with him; the zone bump stays where it went. Without MOT_BACK: out over MOT_T and he stays (v4.48). */
const motE=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
function motStep(dt){const M=G.mot;if(!M||M.done)return;M.t=Math.min((M.T||MOT_T),M.t+dt);const r=G.recs[M.i];
 const out=MOT_BACK?motE(M.t/(M.out||MOT_OUT)):motE(M.t/(M.T||MOT_T)),back=MOT_BACK?motE((M.t-(M.out||MOT_OUT))/((M.T||MOT_T)-(M.out||MOT_OUT))):0,e=out*(1-back);
 r.y=M.y0+(M.ty-M.y0)*e;for(const m of M.mv){const d=G.defs[m.k];if(d){const k=m.f||M.calm?e:out;d.x=m.x0+(m.x1-m.x0)*k;d.y=m.y0+(m.y1-m.y0)*k}}
 if(M.t>=(M.T||MOT_T)){M.done=true;motSet();engEmit('MOTION_SET',{i:M.i})}}
/* he sets: his route runs from the new spot; the defenders' set spots become their own (x0/y0) */
function motSet(){const M=G.mot,r=G.recs[M.i],mid=20+BD(),cross=Math.sign(M.y0-mid)!==Math.sign(M.ty-mid);
 if(M.calm){r.y=r.y0=M.y0;for(const m of M.mv){const d=G.defs[m.k];if(d){d.x=m.x0;d.y=m.y0}}return}
 if(MOT_BACK){r.y=r.y0=M.y0;for(const m of M.mv){const d=G.defs[m.k];if(d){const x=m.f?m.x0:m.x1,y=m.f?m.y0:m.y1;d.x=d.x0=x;d.y=d.y0=y}}return}   /* back home: his route runs from his own spot (no shift) */
 if(Math.abs(r.y0-M.ty)>.05){if(r.path)r.path=r.path.map(p=>({x:p.x,y:clamp(cross?M.ty-(p.y-M.y0):p.y+(M.ty-M.y0),2,38)}));r.y=r.y0=M.ty}
 for(const m of M.mv){const d=G.defs[m.k];if(d){d.x=d.x0=m.x1;d.y=d.y0=m.y1}}}
/* after alignDef (a CHECK > SWAP after the motion, or the snap's DIVE re-route): back on the motion spots */
function motReapply(){const M=G&&G.mot;if(!M||!M.done||M.calm)return;const r=G.recs[M.i];
 if(MOT_BACK){for(const m of M.mv){const d=G.defs[m.k];if(d&&!m.f){d.x=d.x0=m.x1;d.y=d.y0=m.y1}}return}   /* there and back: only the zone bumps stay moved */
 if(!r||r.route==='block'||r.route==='run'){return}
 if(Math.abs(r.y0-M.ty)>.05){M.y0=r.y0;motSet()}else for(const m of M.mv){const d=G.defs[m.k];if(d){d.x=d.x0=m.x1;d.y=d.y0=m.y1}}}
/* the snap: the snap waits until he is set (motBusy); after assignDef the man bluff swaps the two jobs */
const motBusy=()=>!!(G&&G.mot&&!G.mot.done);
function motSnap(){const M=G.mot;if(!M)return;if(M.calm){G.motUsed=M;G.mot=null;return}try{if(M.swap){const a=G.defs[M.swap[0]],b=G.defs[M.swap[1]],r=G.recs[M.i];
  const ca=G.cover.find(c=>c[0]===a&&c[1]===r);if(ca){const cb=G.cover.find(c=>c[0]===b),zb=G.zone.find(z=>z[0]===b),rb=G.rush.indexOf(b);
   ca[0]=b;if(cb)cb[0]=a;else if(zb)zb[0]=a;else if(rb>=0)G.rush[rb]=a;else G.zone.push([a,{dep:6,y:a.y,w:6}])}}
  if(M.keepZ){const d=G.defs[M.keepZ.k];if(d){G.cover=G.cover.filter(c=>c[0]!==d);const ri=G.rush.indexOf(d);if(ri>=0)G.rush.splice(ri,1);   /* zone bluff: the one who ran with him keeps his zone */
   const z=G.zone.find(q=>q[0]===d);if(z)z[1]=Object.assign({},M.keepZ.z);else G.zone.push([d,Object.assign({},M.keepZ.z)])}}}catch(e){quiet('mo:motSnap',e)}
 G.motUsed=M;G.mot=null}
