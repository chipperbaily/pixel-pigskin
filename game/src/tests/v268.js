const PPV=require('./ver.js');
/* v2.68 suite: (1) a deep-zone defender stays over the top of the DEEPEST receiver in his zone (no 9-yard gate), (2) once a pass is in the air the nearest receiver and the nearest defender steer to the landing spot at any distance, a throw past the QB's range (limitThrow) lands on the range circle and the receiver gets there. Run against the v2.67 build (PP_INDEX=...) to see 1 and 2 fail. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const OLD=!!process.env.PP_INDEX;
const live=E=>{const{pp}=E;for(let i=0;i<4000&&pp.G().mode!=='presnap';i++)pp.update(.05);const G=pp.G();G.los=30;G.down=1;G.fd=40;pp.snap('pass');for(let i=0;i<22;i++)pp.update(.033);return G};
(async()=>{
 const src=fs.readFileSync(process.env.PP_INDEX||'/home/claude/pp/index.html','utf8');
 ok(OLD||PPV.ver('2.68').test(src),'APP_VERSION 2.68');
 ok(OLD||PPV.sw('38').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'sw.js CACHE_VERSION pp-v38');
 /* 1: deep zone */
 {const E=make({}),{w,pp}=E;seeded(w,2681);pp.newFranchise('RS',0);pp.startGame();const G=live(E),l=G.los,p=G.play,d=G.db[0];
  p.t=3;p.phase='back';d.delay=0;
  const place=(rs,dep,y,wd,dx)=>{G.recs.forEach((r,i)=>{r.x=l+60;r.y=2;r.vx=r.vy=0});rs.forEach(([i,x,yy])=>{G.recs[i].x=l+x;G.recs[i].y=yy});d.x=l+(dx==null?dep:dx);d.y=y;d.vx=d.vy=0;d.spd=10;
   for(let i=0;i<8;i++)pp.zoneStep(d,{dep,y,w:wd},p,.033);return{vx:d.vx,vy:d.vy,dx:d.x-(l+(dx==null?dep:dx))}};
  let o=place([[0,12,18],[1,30,24]],19,20,10);
  ok(o.vx>0&&o.dx>0,'1: short route near him (7 yd) and a deep one far away (12 yd): the deep zone defender goes over the top of the DEEP one (moved '+o.dx.toFixed(2)+')');
  o=place([[0,11,22],[1,24,27],[2,33,12]],19,20,10);
  ok(o.vx>0,'1: three receivers in the zone: he goes deep (the one at 33 past the line)');
  o=place([[0,12,18]],19,20,10);
  ok(o.vx<0,'1: only a short route in the zone: he comes up for it');
  o=place([[0,12,18],[1,30,35]],19,20,10);
  ok(o.vx<0,'1: the deep receiver is outside his width (y 35): he stays with the short one');
  o=place([[0,12,18],[1,36,24]],19,20,10);
  ok(o.vx>0,'1: v2.93: a receiver past where the back of the zone used to be (36 yd) is still his: he goes with the deep one, he is no longer dropped');
  o=place([[0,12,18],[1,26,22]],26,20,7,26);
  ok(o.vx>0||o.dx>-.5,'1: a deeper zone (26 yd) with a 12-yd and a 26-yd route: he does not drop on the short one ('+o.dx.toFixed(2)+')');
  /* shallow zones keep the nearest receiver within 6 */
  o=place([[0,9,17],[1,12,24]],8,20,7);
  ok(o.vy<0,'1: a shallow zone still takes the NEAREST receiver (vy '+o.vy.toFixed(2)+')');
  E.w.close()}
 /* 2: steering to the landing spot at any distance */
 {const E=make({}),{w,pp}=E;seeded(w,2682);pp.newFranchise('RS',0);pp.startGame();const G=live(E),q=G.qb,l=G.los,p=G.play;
  for(const d of G.defs){d.x=l+3;d.vx=d.vy=0}
  for(const r of G.recs){r.x=l+4;r.vx=r.vy=0}
  const tx=q.x+36,ty=34;
  pp.throwAt(tx,ty);ok(p.phase==='air','2: the throw is in the air');
  pp.update(.033);const L={...p.land};
  const dmin=a=>Math.min(...a.map(o=>Math.hypot(o.x-L.x,o.y-L.y)));
  ok(dmin(G.recs)>10&&dmin(G.defs)>10,'2: set-up: every receiver and defender is more than 10 yards from the landing spot ('+dmin(G.recs).toFixed(0)+' and '+dmin(G.defs).toFixed(0)+')');
  ok(p.trks&&p.trks.length>=1,'2: the nearest receiver is steering to the ball');
  ok(p.dtrks&&p.dtrks.length>=1,'2: the nearest defender is steering to the ball');
  const nr=G.recs.reduce((a,b)=>Math.hypot(a.x-L.x,a.y-L.y)<Math.hypot(b.x-L.x,b.y-L.y)?a:b);
  const cands=[...G.cover.map(c=>c[0]),...G.zone.map(z=>z[0])];const nd=cands.reduce((a,b)=>Math.hypot(a.x-L.x,a.y-L.y)<Math.hypot(b.x-L.x,b.y-L.y)?a:b);
  ok(p.trks&&p.trks[0]===nr,'2: and it is the NEAREST receiver');ok(p.dtrks&&p.dtrks[0]===nd,'2: and the NEAREST defender (zone or man)');
  const r0=Math.hypot(nr.x-L.x,nr.y-L.y),d0=Math.hypot(nd.x-L.x,nd.y-L.y);
  let g=0;while(G.mode==='live'&&G.play&&G.play.phase==='air'&&g++<600)pp.update(.033);
  const r1=Math.hypot(nr.x-L.x,nr.y-L.y),d1=Math.hypot(nd.x-L.x,nd.y-L.y);
  ok(r1<r0-3,'2: the receiver closed on the ball ('+r0.toFixed(1)+' to '+r1.toFixed(1)+' yd)');ok(d1<d0-3,'2: the defender closed on the ball ('+d0.toFixed(1)+' to '+d1.toFixed(1)+' yd)');
  E.w.close()}
 /* 3: a throw past the QB's range lands on the range circle and the receiver is there */
 {let stay=0,tot=0,maxd=0;
  for(let s=0;s<6;s++){const E=make({}),{w,pp}=E;seeded(w,2683+s);pp.newFranchise('RS',0);pp.startGame();const G=live(E),q=G.qb,p=G.play;
   const r=G.recs[0];r.x=q.x+44;r.y=20;r.path=[];r.pi=0;r.vx=r.vy=0;r.cont=false;
   pp.throwTo(r);if(p.phase!=='air'){E.w.close();continue}
   pp.update(.033);const L=p.land,dist=Math.hypot(L.x-q.x,L.y-q.y);
   tot++;maxd=Math.max(maxd,dist);
   let g=0;while(G.mode==='live'&&G.play&&G.play.phase==='air'&&g++<600)pp.update(.033);
   if(Math.hypot(r.x-L.x,r.y-L.y)<2)stay++;
   E.w.close()}
  ok(tot>=4,'3: '+tot+' throws to a receiver 44 yards from the QB');
  ok(maxd<=48,'3: no throw landed past the range ring (farthest '+maxd.toFixed(1)+' yd, a receiver at 44 yd)');
  ok(stay===tot,'3: the receiver is at the landing spot (within 2 yd) when the ball arrives, '+stay+' of '+tot)}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' PASSED');process.exit(fails?1:0)})();
