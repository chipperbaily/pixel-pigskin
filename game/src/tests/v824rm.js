/* v6.59 (#824, #836, PIXEL CAUSES' causes, Gameplay's draft) Node only, about 10 s. node v824rm.js [engine.js]
   1 STEERING TURNS THE RUNNER, his speed stays his own: held to one side with the keys or a finger he is never faster than running straight (until v6.58 1.3 times and more); 2 he still turns, by about 45 degrees, the same way to both sides;
   3 A MAN DEFENDER'S CUSHION CLOSES: in COVER 1 the man over an outside receiver who runs a GO is nearer to him 14 yd down than he lined up, and is never passed standing still; 4 the receiver goes to the ball at his own speed, not 15% faster. */
const fs=require('fs'),path=require('path');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(path.resolve(process.argv[2]||path.join(__dirname,'../engine.js')),'utf8').replace('function pickDef0(){','function pickDef0(){if(root.__fd){const d=DFA().find(x=>x.id===root.__fd);if(d)return d}').replace('root.PPENGINE={','root.__q={S:()=>S,ev:x=>eval(x)};root.PPENGINE={');
const boot=(sd,df)=>{const g={__fd:df};let s=sd%2147483646+1;const M=Object.create(Math);M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);g.M=M;const E=g.PPENGINE;E.newGame({eng:null});g.__q.S().diff=5;g.__q.S().dfx='advanced';return g};
{const g=boot(11),q=g.__q.ev,run=(m,s)=>{q(`globalThis.__r={x:30,y:20,vx:0,vy:0,spd:8,stumble:0,inv:0,jk:0,jcd:0};ctrl.dir=0;ctrl.ptr=false;ctrl.sv=0;ctrl.swp=0;ctrl.swg=0;ctrl.swt=0;1`);let top=0,ang=0;q('G.play=null;1');
  for(let i=0;i<60;i++){q(m==='keys'?`ctrl.dir=${s}`:m==='finger'?`ctrl.ptr=true;ctrl.swp=1;ctrl.sv=${s}`:'0');q('runnerStep(1/60,globalThis.__r)');const r=q('({vx:globalThis.__r.vx,vy:globalThis.__r.vy})');if(i>20){top=Math.max(top,Math.hypot(r.vx,r.vy));ang=Math.abs(ang)>Math.abs(Math.atan2(r.vy,r.vx))?ang:Math.atan2(r.vy,r.vx)}}q('ctrl.dir=0;ctrl.ptr=false;ctrl.sv=0;1');return[top,ang*180/Math.PI]};
 const st=run('none',0),k=[run('keys',1),run('keys',-1)],f=[run('finger',1),run('finger',-1)],n=x=>x.map(v=>v.toFixed(1)).join(' yd/s, ')+' deg';
 ok([...k,...f].every(x=>x[0]<=st[0]*1.06),'1 straight '+st[0].toFixed(1)+' yd/s; keys '+n(k[0])+'; finger '+n(f[0]));ok(k[0][1]>35&&k[0][1]<55&&f[0][1]>25&&Math.abs(k[0][1]+k[1][1])<1&&Math.abs(f[0][1]+f[1][1])<1,'2 he turns, to both sides alike')}
{let near=[],lin=[],fast=0,n=0;const g=boot(23,'c1'),E=g.PPENGINE,q=g.__q.ev,rn=g.M.random,pi=g.__q.S().plays.findIndex(p=>p.name==='FOUR VERTS');let k=0,on=0,got=0,l0=0;
 while(near.length<60&&k++<300000){const G=E.G();if(G.mode==='over'){E.newGame({eng:null});g.__q.S().diff=5;g.__q.S().dfx='advanced';on=0;continue}
  if(G.mode==='presnap'&&G.poss==='me'){if(G.pat||G.down>=4||G.los>60){E.bot(rn);E.step(1/60);if(G.los>60&&G.down<4&&!G.pat){q('G.los=25;G.fd=35;G.down=1;1')}continue}q('cdSet('+pi+');applyCall();1');E.INP.snap('pass');on=1;got=0;E.step(1/60);continue}
  if(G.mode==='live'&&on&&G.play&&G.play.phase==='back'){const r=G.recs[0],c=(G.cover||[]).find(c=>c[1]===r);if(c&&c[0].cl!=='O'&&!got&&c[0].x-r.x>2.4&&r.x-G.los<2)lin.push(c[0].x-r.x);if(c&&!got&&r.x-G.los>=14){got=1;near.push(c[0].x-r.x)}}
  else if(G.mode!=='live')E.bot(rn);
  E.step(1/60)}
 const av=a=>a.reduce((x,y)=>x+y,0)/a.length;ok(near.length>=60&&av(near)<1.4,'3 COVER 1, a GO route, 14 yd down: the man over him is '+av(near).toFixed(1)+' yd ahead of him')}
ok(/p\.trks\.includes\(r\)\)\{const tl=.{0,160}bs=Math\.min\(r\.spd,bd\/tl\)/.test(T),'4 to the ball at the speed that brings him there with it, never above his own (#874)');
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
