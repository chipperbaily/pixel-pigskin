/* replay/analyze.js (Gameplay, #257): reads Pixel Pigskin replays (rpf.js format, fmt 'pp-replay' v1) and says what happened, play by play, then FLAGS oddities.
   usage: node analyze.js <replay.json | folder> [...]      (a .json.gz works too)      env: QUIET=1 = flags only; JSON=1 = the result as JSON
   FLAGS (each has a test in test.js, from a hand-made replay that shows it):
     STUCK_INPUT    an input that outlives its play: steering (keys) still on at two snaps in a row, or a swipe / aim finger already down at the snap (the #231 bug)
     AIM_MISMATCH   the aim circle vs the landing spot more than AIM_TOL yd apart beyond the throw's scatter (the #229 bug)
     QB_OFF_CAMERA  BEHIND QB: the QB with the ball off the screen for CAM_N frames or more
     OFF_FIELD      a player more than OFF_Y yd past a sideline or OFF_X past an end line
     OVERLAP        two players of the same team on the same spot (within OVL_D yd) for OVL_N frames or more (not in a pile at the ball)
     TELEPORT       a player moving more than TP_V yd/s between two frames
     ROUTE_OFF      a receiver more than RT_D yd off his drawn route for RT_N frames, before the ball is thrown or handed off (route changes are followed)
     OOB_CATCH      a catch at or past the sideline strip (y <= .8 or >= 39.2) or past the end line
     CLOCK          the clock going up during a play, or between plays with no timeout / half / overtime, or below 0
     TIE            a game that ended tied (ranked never ties)
   Thresholds are below; the tests use the same ones. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const T={AIM_TOL:1.5,CAM_N:3,OFF_Y:3,OFF_X:12,OVL_D:.25,OVL_N:10,PILE_R:2.5,TP_V:25,RT_D:3,RT_N:6,RT_T0:.4,RT_END:1.5};
const yd=v=>v/10;
function load(f){let b=fs.readFileSync(f);if(/\.gz$/.test(f))b=zlib.gunzipSync(b);const j=JSON.parse(b.toString('utf8'));
 if(j&&j.fmt==='pp-replay')return j;if(j&&j.replay&&j.replay.fmt==='pp-replay')return j.replay;throw new Error(f+': not a pp-replay file')}
const fx=v=>(Math.round(v*10)/10).toFixed(1);
function clk(s,qLen){if(s==null)return'?';const q=qLen||90,qn=Math.max(1,Math.min(4,4-Math.floor((s-1e-6)/q))),left=s-(4-qn)*q,m=Math.floor(left/60),sec=Math.floor(left%60);return'Q'+qn+' '+m+':'+String(sec).padStart(2,'0')}
function spot(los){return los==null?'?':los<50?'OWN '+Math.round(los):los>50?'OPP '+Math.round(100-los):'50'}
const DN=['','1st','2nd','3rd','4th'];
function distSeg(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy;let t=L?((px-ax)*dx+(py-ay)*dy)/L:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-ax-t*dx,py-ay-t*dy)}
function distPath(x,y,pts){let d=1e9;for(let i=1;i<pts.length;i++)d=Math.min(d,distSeg(x,y,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]));return pts.length===1?Math.hypot(x-pts[0][0],y-pts[0][1]):d}
/* one play: the plain-words line and its flags */
function playLine(P,qLen){const h=P.h,e=P.end||{},ev=P.ev||[];const parts=[];
 const th=ev.find(r=>r[1]==='THROW'),ca=ev.find(r=>r[1]==='CATCH');
 parts.push(clk(h.clock,qLen)+' '+(h.pat?'TRY (after a TD) ':'')+(DN[h.down]||h.down+'th')+' & '+(h.togo>=100-h.los?'GOAL':Math.round(h.togo))+' at '+spot(h.los)+': '+(h.play||'?')+(h.pa?' (play-action)':'')+(h.def?' vs '+(h.def.name||h.def.id):''));
 if(h.kneel)parts.push('kneel');
 if(th){const d=th[2]||{};parts.push((d.away?'THROWN AWAY':'pass')+(d.it?' to '+d.it:'')+(d.ring?' (circle '+fx(d.ring.x-h.los)+' yd downfield, y '+fx(d.ring.y)+' → landed y '+fx(d.land.y)+')':d.land?' (landed '+fx(d.land.x-h.los)+' yd downfield)':'')+' at '+fx(th[0])+' s')}
 if(ca)parts.push('caught by '+(ca[2].who||'?')+' at '+fx(ca[2].x-h.los)+' yd');
 for(const r of ev){if(['INT','SACK','TOUCHDOWN','TURNOVER','SAFETY','QB_RUN','BROKEN_TACKLE','TIP','INCOMPLETE'].includes(r[1]))parts.push(r[1].toLowerCase().replace('_',' ')+(r[1]==='INCOMPLETE'&&e.why?' ('+e.why+')':''))}
 const kd=e.kind||((ev.filter(r=>['TOUCHDOWN','TWO_PT','INT','TURNOVER','SAFETY','KICK_RESULT'].includes(r[1])).pop()||[])[1]||'?').toLowerCase();
 parts.push('→ '+kd+(e.gain!=null?(e.gain>=0?' +':' ')+Math.round(e.gain):'')+(e.t!=null?', '+fx(e.t)+' s':''));
 return parts.join(' · ')}
function analyze(g){const flags=[],lines=[],qLen=(g.plays[0]&&g.plays[0].h.qLen)||90;
 const add=(code,n,msg)=>flags.push({code,play:n,msg});
 let prevDir=0,prevEnd=null;
 g.plays.forEach((P,pi)=>{const h=P.h,n=h.n||pi+1,F=P.f||[],who=P.who||[],ev=P.ev||[],inp=P.inp||[];lines.push(n+'. '+playLine(P,qLen));
  /* STUCK_INPUT */
  const in0=h.in0||{};
  if(in0.dir&&prevDir===in0.dir)add('STUCK_INPUT',n,'arrow-key steering '+in0.dir+' was on at this snap and at the last one');
  if(in0.ptr||in0.aim)add('STUCK_INPUT',n,'a '+(in0.aim?'throw-aim':'swipe')+' finger was already down at the snap');
  prevDir=in0.dir||0;
  /* AIM_MISMATCH */
  for(const r of ev)if(r[1]==='THROW'&&r[2]&&r[2].ring&&r[2].land){const d=r[2],gap=Math.hypot(d.ring.x-d.land.x,d.ring.y-d.land.y),lim=(d.sg||0)*Math.SQRT2+T.AIM_TOL;
   if(gap>lim)add('AIM_MISMATCH',n,'the circle was at '+fx(d.ring.x)+','+fx(d.ring.y)+' but the ball landed at '+fx(d.land.x)+','+fx(d.land.y)+' ('+fx(gap)+' yd; scatter allows '+fx(lim-T.AIM_TOL)+')')}
  /* QB_OFF_CAMERA */
  if(h.bq){let run=0,worst=0;for(const f of F){const held=f[2]&&f[2][4]===0&&f[2][3]===0;if(held&&f[4]===0){run++;worst=Math.max(worst,run)}else run=0}
   if(worst>=T.CAM_N)add('QB_OFF_CAMERA',n,'BEHIND QB: the QB with the ball was off the screen for '+worst+' frames ('+fx(worst/10)+' s)')}
  /* per-player checks */
  const nP=who.length,off=new Set(),tp=new Set();let ovl={};
  for(let fi=0;fi<F.length;fi++){const f=F[fi],pos=f[1],b=f[2];
   for(let i=0;i<nP;i++){const x=yd(pos[2*i]),y=yd(pos[2*i+1]);
    if((y<-T.OFF_Y||y>40+T.OFF_Y||x<-T.OFF_X||x>110+T.OFF_X)&&!off.has(i)){off.add(i);add('OFF_FIELD',n,who[i].id+' at '+fx(x)+','+fx(y)+' ('+fx(f[0])+' s)')}
    if(fi>0){const g0=F[fi-1],dt=f[0]-g0[0];if(dt>=.05){const v=Math.hypot(x-yd(g0[1][2*i]),y-yd(g0[1][2*i+1]))/dt;if(v>T.TP_V&&!tp.has(i)){tp.add(i);add('TELEPORT',n,who[i].id+' moved '+fx(v*dt)+' yd in '+fx(dt)+' s at '+fx(f[0])+' s')}}}}
   const bx=yd(b[0]),by=yd(b[1]),now={};
   for(let i=0;i<nP;i++)for(let j=i+1;j<nP;j++){if(who[i].side!==who[j].side)continue;const xi=yd(pos[2*i]),yi=yd(pos[2*i+1]),xj=yd(pos[2*j]),yj=yd(pos[2*j+1]);
    if(Math.hypot(xi-xj,yi-yj)<=T.OVL_D&&Math.hypot(xi-bx,yi-by)>T.PILE_R){const k=i+'-'+j;now[k]=(ovl[k]||0)+1;if(now[k]===T.OVL_N)add('OVERLAP',n,who[i].id+' and '+who[j].id+' on the same spot for '+T.OVL_N+'+ frames from '+fx(F[fi-T.OVL_N+1][0])+' s')}}
   ovl=now}
  /* ROUTE_OFF: before the throw / handoff, follow route changes */
  const routes=Object.assign({},P.routes||{}),tEnd=Math.min(...[ev.find(r=>r[1]==='THROW'),ev.find(r=>r[1]==='QB_RUN'),ev.find(r=>r[1]==='SACK')].filter(Boolean).map(r=>r[0]),(P.end&&P.end.t)||1e9);
  if(!h.run&&!h.kneel){const start={},done={},bad={};
   for(const f of F){if(f[0]>=tEnd)break;for(const r of ev)if(r[1]==='ROUTE'&&Math.abs(r[0]-f[0])<.051&&r[2]){routes[r[2].id]=r[2].drill?null:r[2].path;start[r[2].id]=null}
    who.forEach((w,i)=>{const pth=routes[w.id];if(!pth||!pth.length||done[w.id])return;const x=yd(f[1][2*i]),y=yd(f[1][2*i+1]);if(!start[w.id])start[w.id]=[x,y];
     const pts=[start[w.id]].concat(pth),last=pth[pth.length-1];if(Math.hypot(x-last[0],y-last[1])<=T.RT_END){done[w.id]=1;return}
     if(f[0]<T.RT_T0)return;const d=distPath(x,y,pts);if(d>T.RT_D){bad[w.id]=(bad[w.id]||0)+1;if(bad[w.id]===T.RT_N)add('ROUTE_OFF',n,w.id+' ('+(w.route||'?')+') was '+fx(d)+' yd off his route at '+fx(f[0])+' s')}else bad[w.id]=0})}}
  /* OOB_CATCH */
  for(const r of ev)if(r[1]==='CATCH'&&r[2]){const c=r[2];if(c.y<=.8||c.y>=39.2||c.x>=109.2)add('OOB_CATCH',n,'caught at '+fx(c.x)+','+fx(c.y)+' (out of bounds)')}
  /* CLOCK */
  if(P.end&&P.end.clock!=null&&h.clock!=null&&P.end.clock>h.clock+.05)add('CLOCK',n,'the clock went up during the play ('+fx(h.clock)+' → '+fx(P.end.clock)+')');
  if((P.end&&P.end.clock<0)||h.clock<0)add('CLOCK',n,'the clock is below 0');
  if(prevEnd&&h.clock!=null&&prevEnd.clock!=null&&h.clock>prevEnd.clock+.5){const half=prevEnd.clock>2*h.qLen&&h.clock>2*h.qLen?false:prevEnd.clock<=2*(h.qLen||90)&&h.clock<=2*(h.qLen||90)?false:true;
   const to=(g.ev||[]).some(r=>r[1]==='INPUT'&&r[2]&&r[2].k==='timeout'&&r[0]>=prevEnd.clock-.01&&r[0]<=h.clock+.01);const ot=(h.ot&&!prevEnd.ot)||(h.clock<=60.01&&prevEnd.clock<=.5);
   if(!half&&!to&&!ot&&h.clock-prevEnd.clock>(prevEnd.ro||0)+.5)add('CLOCK',n,'the clock went up between plays ('+fx(prevEnd.clock)+' → '+fx(h.clock)+') with no timeout')}
  prevEnd=P.end?Object.assign({ot:h.ot},P.end):null});
 if(g.end&&g.end.over&&g.end.me===g.end.op)add('TIE',null,'the game ended tied '+g.end.me+'-'+g.end.op);
 return{id:g.id,app:g.app,src:g.src,plays:g.plays.length,end:g.end,lines,flags}}
function report(r){const out=[];out.push('REPLAY '+r.id+'  v'+r.app+'  '+(r.src||'')+'  '+r.plays+' plays'+(r.end?'  final '+r.end.me+'-'+r.end.op:''));
 if(!process.env.QUIET)out.push(...r.lines.map(l=>'  '+l));
 out.push(r.flags.length?'FLAGS ('+r.flags.length+'):':'FLAGS: none');for(const f of r.flags)out.push('  '+f.code+(f.play!=null?' play '+f.play:'')+': '+f.msg);return out.join('\n')}
function files(a){const st=fs.statSync(a);return st.isDirectory()?fs.readdirSync(a).filter(f=>/\.json(\.gz)?$/.test(f)).sort().map(f=>path.join(a,f)):[a]}
if(require.main===module){const args=process.argv.slice(2);if(!args.length){console.log('usage: node analyze.js <replay.json | folder> ...');process.exit(2)}
 const all=[];for(const a of args)for(const f of files(a)){const r=analyze(load(f));all.push(r);if(!process.env.JSON)console.log(report(r)+'\n')}
 if(process.env.JSON)console.log(JSON.stringify(all,null,1));
 const n=all.reduce((s,r)=>s+r.flags.length,0);if(all.length>1&&!process.env.JSON)console.log('TOTAL: '+all.length+' games, '+all.reduce((s,r)=>s+r.plays,0)+' plays, '+n+' flags');}
module.exports={analyze,load,report,T};
