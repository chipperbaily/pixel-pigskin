/* #698 #706 #711 #712 (Gameplay) NEAR THE GOAL on PIXEL, play by play. Node only, seconds.  node v698gl.js [engine.js]
   1 every route of the library fits the field from every spot, and one that fits anyway is untouched; the breaks stay (a post or corner still turns), men at different depths stay at different depths; GRIDIRON gets the old ones;
   2 where he runs: no receiver past the back line; a throw led to him comes down where a catch counts, a throw-away still goes out;
   3 the defense: nobody lines up or stands idle at the back of the end zone, corners inside the 10 stand close (the open field as before), PREVENT isn't a call there;
   4 the QB out of the back of his end zone, or over the sideline beside it: the play ends, a safety; in the open field the sideline is no safety. */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(F,'utf8').replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');
const boot=seed=>{let s=seed;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);g.PPENGINE.newGame({});return g};
const g=boot(698),E=v=>g.__ev(v),C=g.PPENGINE;E('G.eng=null;G.tut=null;G.pat=null;S.diff=5');
/* 1 */
{const r=E(`(()=>{let far=0,ch=0,flat=0,ord=0,n=0,pen=0;const end=(q,c)=>{const P=[...q.path],a=P[P.length-1],b=P.length>1?P[P.length-2]:{x:q.x,y:q.y};if(c&&P.length){const h=Math.hypot(a.x-b.x,a.y-b.y)||1;P.push({x:a.x+(a.x-b.x)/h*5,y:a.y})}return Math.max(q.x,...P.map(p=>p.x))};
 for(const p of NFLC){if(p.run)continue;for(let los=5;los<100;los++){for(let i=0;i<5;i++){const s=p.p[i],q=playToRoute(p,i,los),o=routePath(s,los+s.x,s.y,typeof rtRn==='function'?rtRn(p):p.run),oq={x:los+s.x,y:s.y,path:o.pts,cont:o.cont};n++;
  if(end(q,q.cont)>RT_IN+.01)far++;if(end(oq,o.cont)<=RT_IN&&!(RTF_ST.has(s.t)&&s.d>(RT_IN-los-s.x-1)*.5)&&JSON.stringify(q.path)!==JSON.stringify(o.pts))ch++;
  if((s.t==='post'||s.t==='corner')&&!(q.path.length>1&&Math.abs(q.path[1].y-q.path[0].y)>=Math.min(1.9,Math.abs(o.pts[1].y-o.pts[0].y))&&q.path[0].x-q.x>=3))flat++;
  for(let j=0;j<i;j++){const u=p.p[j],K=['out','in','curl','hitch','comeback'];if(K.includes(s.t)&&K.includes(u.t)&&s.x===u.x&&s.d>u.d&&!(q.path[0].x>playToRoute(p,j,los).path[0].x))ord++}}}}
 G.eng='new';const on=penOn();for(const p of NFLC)if(!p.run&&JSON.stringify(playToRoute(p,0,95).path)!==JSON.stringify(routePath(p.p[0],95+p.p[0].x,p.p[0].y,p.run).pts))pen++;G.eng=null;return{far,ch,flat,ord,n,pen:on?pen:-1}})()`);
 ok(r.far===0,`1 ${r.n} routes from the 5 to their 1: ${r.far} past the back line`);ok(r.ch===0,'1 a route that fits is untouched ('+r.ch+')');ok(r.flat===0,'1 posts and corners still break ('+r.flat+')');ok(r.ord===0,'1 the deeper man stays the deeper man ('+r.ord+')');ok(r.pen===0,'1 GRIDIRON: the routes as before')}
/* 2, 3 */
const step=C.step,pass=E('S.plays.map((p,i)=>p.run?-1:i).filter(i=>i>=0)');const set=(los,i)=>{E(`G.rs=(G.rs+7919*${i+1})|0;G.mode='presnap';G.poss='me';G.play=null;G.clock=G.qLen*3+40;G.me=G.op=7;G.los=${los};G.down=1;G.fd=${los>=90?100:los+10};S.call=${pass[i%pass.length]};formation()`)};
{let off=0,bk=0,back=0,T=0,ow=0,n=0,pv=0;for(const los of[91,95,97,99])for(let i=0;i<150;i++){set(los,i);n++;if(E("(G.def.fam||DC_FAM[G.def.id])==='V'"))pv++;if(E('G.defs.some(d=>d.x>dfDeep(1)+1.01)'))back++;
  E("INP.snap('pass')");let fb=0,fo=0,k=0;while(E("G.mode==='live'&&G.play.phase==='back'&&G.play.t<2.4")&&k++<200){step(1/30);if(E('G.recs.some(r=>r.x>109)'))fo=1;if(E('G.play.t>1&&G.defs.some(d=>d.x>105.5&&!G.recs.some(r=>Math.hypot(r.x-d.x,r.y-d.y)<4.5))'))fb=1}
  if(E("G.mode==='live'&&G.play.phase==='back'")){E("INP.throw(G.recs.filter(r=>r.route!=='block')["+i+"%G.recs.filter(r=>r.route!=='block').length])");if(E('!!G.play.land')){T++;if(E('G.play.land.x>=CATCH_END'))ow++}}off+=fo;bk+=fb;E("G.play=null;G.mode='presnap'")}
 ok(off===0,'2 receivers past the back line: '+off+' of '+n);ok(T>150&&ow<T*.03,`2 late throws led out of the end zone: ${ow} of ${T}`);ok(back===0,'3 lined up at the back: '+back);ok(bk<n*.12,`3 idle at the back of the end zone: ${bk} of ${n}`);ok(pv<n*.03,'3 PREVENT near the goal: '+pv+' of '+n);
 set(97,0);E("INP.snap('pass')");step(1/30);ok(E('aimPoint(115,20).oob'),'2 a throw-away past the end line still goes out')}
{const mid=los=>{const a=[];for(let i=0;i<200;i++){set(los,i);a.push(...E(`[0,1].map(i=>{const r=G.recs[i];return Math.min(99,...G.defs.filter(d=>Math.abs(d.y-r.y)<3.5).map(d=>d.x-G.los))})`))}a.sort((x,y)=>x-y);return a[a.length>>1]},m=[60,92,97].map(mid);ok(m[2]<=3.6&&m[1]<=5.1,`3 the corner's room, the middle: their 40 ${m[0].toFixed(1)}, their 8 ${m[1].toFixed(1)}, their 3 ${m[2].toFixed(1)}`)}
{let c=0;for(let i=0;i<400;i++){set([91,95,99][i%3],i);if(E('G.defs.some((a,i)=>G.defs.some((b,j)=>j>i&&Math.hypot(a.x-b.x,a.y-b.y)<1))'))c++}ok(c===0,'3 two defenders on one spot: '+c+' of 400')}
{let p=0;for(let i=0;i<300;i++){E(`G.los=${i%2?95:88};S.diff=1`);if(E("dfCand(dfCtx(false)).some(c=>(c.d.fam||DC_FAM[c.d.id])==='V')"))p++}E('G.los=60');ok(p===0&&E("dfCand(dfCtx(false)).some(c=>(c.d.fam||DC_FAM[c.d.id])==='V')||!dfAI().some(d=>(d.fam||DC_FAM[d.id])==='V')"),'3 PREVENT is no call inside the 20, still one outside');E('S.diff=5')}
/* 4 */
for(const[nm,los,mx,my,sf]of[['straight back',6,-1,0,1],['straight back',30,-1,0,1],['the sideline beside his end zone',4,-.4,.9,1],['the sideline at midfield',50,0,1,0]]){set(los,3);E("INP.snap('pass')");let k=0;const op=E('G.op');while(E("G.mode==='live'")&&k++<900){E(`INP.qbMove(${mx},${my},false)`);step(1/30)}
 ok(k<900&&(E('G.op')-op===2)===!!sf,`4 the QB runs, ${nm}, from his ${los}: ${k<900?'over after '+(k/30).toFixed(1)+' s':'never ends'}, ${E('G.op')-op===2?'a safety':'no safety'}`);E("G.play=null;G.mode='presnap'")}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
