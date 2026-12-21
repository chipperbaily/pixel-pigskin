/* replay/test.js (Gameplay, #257): one test per analyzer flag, each from a hand-made replay that shows it, plus a clean replay that must show none,
   plus (if ENGINEJS is set) a recorded engine game checked for its shape and size.   usage: [ENGINEJS=<engine.js>] node test.js */
'use strict';
const {analyze,T}=require('./analyze.js');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
/* a clean pass play: QB drops, WR1 runs a 10-yd out (straight up, then to the sideline), throw at 1.5 s caught on the ring, tackled at 2.5 s */
function who(){const w=[{id:'QB',side:'O',pos:'QB'},{id:'WR1',side:'O',pos:'WR',route:'out'},{id:'RB4',side:'O',pos:'RB',route:'block'}];
 for(let i=1;i<=3;i++)w.push({id:'D'+i+'-DB',side:'D',pos:'DB'});return w}
function play(n,mod){const los=30,W=who(),f=[],ev=[],inp=[];
 for(let k=0;k<=25;k++){const t=k/10,qb=[los-Math.min(5,t*5),20],wr=t<1?[los+t*10,10]:[los+10,10-Math.min(8,(t-1)*8)],rb=[los-3,22];
  const ds=[[los+8,12],[los+12,20],[los+8,28]].map(([x,y])=>[x+t,y]);const pos=[qb,wr,rb,...ds].flatMap(([x,y])=>[Math.round(x*10),Math.round(y*10)]);
  const ball=t<1.5?[pos[0],pos[1],0,0,0]:t<2?[Math.round((qb[0]+(los+10-qb[0])*(t-1.5)/.5)*10),Math.round((20+(4-20)*(t-1.5)/.5)*10),20,-1,1]:[pos[2],pos[3],0,1,2];
  f.push([t,pos,ball,[0,null,0,0],null])}
 ev.push([0,'SNAP',{type:'pass'}],[1.5,'THROW',{x:40,y:4,aim:{x:40,y:4},ring:{x:40,y:4,away:0},land:{x:40.3,y:4.2},sg:.6,away:0,it:'WR1'},'THROW'],[2,'CATCH',{x:40,y:4,who:'WR1'}],[2.5,'TACKLE',{x:41},'WHISTLE'],[2.5,'PLAY_END',{kind:'tackle',gain:11,x:41}]);
 inp.push([0,'snap',['pass']],[1.5,'throw',[40,4]]);
 const P={h:{n,down:1,togo:10,los,fd:los+10,clock:300-n*20,qLen:90,me:0,op:0,poss:'me',play:'SAIL',run:0,pa:0,def:{id:'c3',name:'COVER 3'},level:5,bq:0,kneel:0,pat:0,in0:{dir:0,ptr:0,sv:0,aim:0,down:0}},
  who:W,routes:{WR1:[[los,10],[los+10,10],[los+10,2]]},f,ev,inp,end:{t:2.5,kind:'tackle',gain:11,x:41,clock:300-n*20-5,me:0,op:0}};if(mod)mod(P);return P}
function game(mods,end){return{fmt:'pp-replay',v:1,app:'test',id:'t',src:'test',plays:mods.map((m,i)=>play(i+1,m)),ev:[],end:end||{me:7,op:3,clock:0,over:true}}}
const codes=r=>r.flags.map(f=>f.code);
/* 0 clean */
{const r=analyze(game([null,null,null]));ok(r.flags.length===0,'clean game: no flags ('+codes(r).join(',')+')');ok(/SAIL vs COVER 3/.test(r.lines[0])&&/caught by WR1/.test(r.lines[0]),'clean game: plain-words line ('+r.lines[0]+')')}
/* each flag: the hand-made replay shows it, and only it */
const only=(r,c)=>codes(r).length>0&&codes(r).every(x=>x===c);
{const r=analyze(game([P=>{P.h.in0.dir=1},P=>{P.h.in0.dir=1}])),r1=analyze(game([P=>{P.h.in0.dir=1},null]));
 ok(only(r,'STUCK_INPUT'),'STUCK_INPUT: arrow steering on at two snaps in a row ('+codes(r)+')');ok(r1.flags.length===0,'STUCK_INPUT: a key held at one snap only is not flagged')}
{const r=analyze(game([P=>{P.h.in0.ptr=1;P.h.in0.sv=1}]));ok(only(r,'STUCK_INPUT'),'STUCK_INPUT: a swipe finger already down at the snap ('+codes(r)+')')}
{const r=analyze(game([P=>{P.ev[1][2].land={x:40.4,y:6.8}}]));ok(only(r,'AIM_MISMATCH'),'AIM_MISMATCH: circle at y 4, landed at 6.8 with scatter .6 ('+codes(r)+')');
 const r2=analyze(game([P=>{P.ev[1][2].land={x:40.6,y:4.7}}]));ok(r2.flags.length===0,'AIM_MISMATCH: a landing inside the scatter is fine')}
{const r=analyze(game([P=>{P.h.bq=1;P.f.forEach((f,i)=>{f[4]=i>=3&&i<=8?0:1})}]));ok(only(r,'QB_OFF_CAMERA'),'QB_OFF_CAMERA: BEHIND QB, QB off the screen 6 frames while he holds it ('+codes(r)+')');
 const r2=analyze(game([P=>{P.h.bq=1;P.f.forEach((f,i)=>{f[4]=i>=20?0:1})}]));ok(r2.flags.length===0,'QB_OFF_CAMERA: off the screen after the throw is fine')}
{const r=analyze(game([P=>{P.f[12][1][7]=Math.round(-4*10)}]));ok(codes(r).includes('OFF_FIELD'),'OFF_FIELD: a defender at y -4 ('+codes(r)+')')}
{const r=analyze(game([P=>{P.f.forEach(f=>{f[1][8]=f[1][6];f[1][9]=f[1][7]})}]));ok(only(r,'OVERLAP'),'OVERLAP: two defenders on one spot all play ('+codes(r)+')')}
{const r=analyze(game([P=>{P.f[10][1][10]+=60;for(let k=11;k<P.f.length;k++)P.f[k][1][10]+=60}]));ok(only(r,'TELEPORT'),'TELEPORT: a defender jumps 6 yd in one frame ('+codes(r)+')')}
{const r=analyze(game([P=>{P.f.forEach(f=>{f[1][3]+=Math.round(Math.max(0,Math.min(6,(f[0]-.2)*8))*10)})}]));ok(only(r,'ROUTE_OFF'),'ROUTE_OFF: WR1 6 yd off his out before the throw ('+codes(r)+')');
 const r2=analyze(game([P=>{P.f.forEach(f=>{f[1][3]+=Math.round(Math.max(0,Math.min(6,(f[0]-.2)*8))*10)});P.ev.push([.5,'ROUTE',{id:'WR1',drill:1,path:[[40,16]]}]);P.ev.sort((a,b)=>a[0]-b[0])}]));ok(r2.flags.length===0,'ROUTE_OFF: a route changed to the scramble drill is followed, not flagged')}
{const r=analyze(game([P=>{P.ev[2][2]={x:40,y:39.5,who:'WR1'}}]));ok(only(r,'OOB_CATCH'),'OOB_CATCH: a catch at y 39.5 ('+codes(r)+')');
 const r2=analyze(game([P=>{P.ev[2][2]={x:111.6,y:6,who:'WR1'}}]));ok(only(r2,'OOB_CATCH'),'OOB_CATCH: a catch past the end line ('+codes(r2)+')')}
{const r=analyze(game([P=>{P.end.clock=P.h.clock+3}]));ok(only(r,'CLOCK'),'CLOCK: the clock goes up during a play ('+codes(r)+')');
 const r2=analyze(game([null,P=>{P.h.clock=300}]));ok(only(r2,'CLOCK'),'CLOCK: the clock goes up between plays with no timeout ('+codes(r2)+')')}
{const r=analyze(game([null],{me:10,op:10,clock:0,over:true}));ok(only(r,'TIE'),'TIE: a game ended 10-10 ('+codes(r)+')')}
/* a recorded engine game: shape and size */
if(process.env.ENGINEJS){const {recGame}=require('./rec.js');const g=recGame(3,5),j=JSON.stringify(g),zl=require('zlib').gzipSync(j).length,per=j.length/g.plays.length;
 ok(g.fmt==='pp-replay'&&g.plays.length>10&&g.end&&g.end.over,'engine game recorded: '+g.plays.length+' plays, final '+g.end.me+'-'+g.end.op);
 const P=g.plays.find(p=>!p.h.run&&p.ev.some(r=>r[1]==='THROW'));ok(P&&P.who.length===22&&P.f.length>5&&P.f[0][1].length===44,'a pass play: 22 players, frames every 0.1 s ('+(P&&P.f.length)+' frames)');
 ok(P&&P.ev.find(r=>r[1]==='THROW')[2].land&&P.ev.find(r=>r[1]==='SNAP'),'events with play time: SNAP, THROW with the landing spot');
 ok(per<30000,'size: '+(per/1024).toFixed(1)+' KB a play as JSON, '+(zl/1024).toFixed(0)+' KB gzipped for the game');
 const r=analyze(g);ok(r.lines.length===g.plays.length,'the analyzer reads it ('+r.flags.length+' flags)')}
/* #311: collected games (gameRecs: z = base64 of the gzipped replay; rate, done/part, final, FEEDBACK flags) */
{const fs=require('fs'),os=require('os'),zl=require('zlib'),path=require('path'),{loadAll,report}=require('./analyze.js');
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'col-')),put=(n,s)=>{const f=path.join(dir,n);fs.writeFileSync(f,s);return f};
 const g=game([null,null,null]);g.rate=3;g.done=false;g.part=2;g.final=[7,3];g.flags=[0];g.plays[0].flag={why:'BAD TACKLE',at:1.2};
 const z=zl.gzipSync(JSON.stringify(g)).toString('base64'),doc={z,t:1797860000000,v:'5.33',from:'a@b.c',mode:'quick',snaps:3,flags:1,kb:4};
 const [r1]=loadAll(put('one.json',JSON.stringify(doc)));const a1=analyze(r1),t1=report(a1);
 ok(a1.col&&a1.col.rate===3&&!a1.col.done&&a1.col.part===2&&a1.col.feedback.length===1,'collected doc: unpacked, rate 3, partial after 2 quarters, 1 FEEDBACK mark');
 ok(/RATED: TOO HARD/.test(t1)&&/PARTIAL \(2 quarters played\)/.test(t1)&&/play 1 at 1.2: BAD TACKLE/.test(t1)&&/sent from v5.33/.test(t1),'collected doc: the report shows rating, partial, feedback and version');
 ok(a1.plays===3&&a1.end&&a1.end.me===7,'collected doc: a partial game uses its final score');
 const g2=game([null]);g2.rate=2;g2.done=true;const d2={z:zl.gzipSync(JSON.stringify(g2)).toString('base64'),mode:'ranked'};
 ok(loadAll(put('list.json',JSON.stringify([doc,d2]))).length===2,'an export as a list: 2 games');
 ok(loadAll(put('docs.json',JSON.stringify({docs:[{id:'abc',data:doc},{id:'def',data:d2}]}))).map(r=>r._doc.id).join()==='abc,def','an export as {docs:[{id,data}]}: ids kept');
 ok(loadAll(put('map.json',JSON.stringify({abc:doc,def:d2}))).length===2,'an export as {id: doc}: 2 games');
 ok(loadAll(put('z.txt',z))[0].rate===3,'a text file holding just the base64 z');
 let msg='';try{loadAll(put('old.json',JSON.stringify({z:zl.gzipSync(JSON.stringify({fmt:1,snaps:[]})).toString('base64')})))}catch(e){msg=e.message}
 ok(/old REC/.test(msg),'an old REC document is named as such ('+msg+')');
 const a3=analyze(game([null]));ok(a3.col===null&&!/COLLECTED/.test(report(a3)),'a plain replay shows no COLLECTED block');
 fs.rmSync(dir,{recursive:true,force:true})}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
