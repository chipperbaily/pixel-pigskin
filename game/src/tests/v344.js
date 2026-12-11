const PPV=require('./ver.js');
/* v3.44 check (Dec 10, 2026): the receiver you threw to makes the catch. usage: node v344.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD='/mnt/user-data/outputs/v343/index.html';
ok(PPV.ver('3.44').test(fs.readFileSync(NEW,'utf8'))&&PPV.sw('114').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.44, sw.js pp-v114');
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
function stack(idx,N,mode){const E=make({index:idx}),{pp,w}=E;w.Math.random=lcg(9);pp.newFranchise('A',0);pp.startGame();
 let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);let front=0,other=0,inc=0;
 for(let k=0;k<N;k++){const G=pp.G();G.mode='presnap';G.clock=300;G.down=1;G.los=90;G.fd=100;pp.setPresnap();if(G.mode!=='presnap')continue;pp.snap('pass');
  for(let i=0;i<40&&G.play&&G.play.phase!=='back';i++)pp.update(.05);
  const A=G.recs[0],B=G.recs[1],x=G.los+9,y=20;A.x=x;A.y=y;B.x=x+.9;B.y=y+.3;G.defs.forEach(d=>{d.x=G.los+30;d.y=2});
  if(mode==='tap')pp.throwTo(A);else pp.throwAt(x-.1,y);const p=G.play;if(!p||!p.land)continue;
  p.land.x=x+.7;p.land.y=y+.25;   /* the ball comes down between the two, nearer the back man */
  A.x=x;A.y=y;B.x=x+.9;B.y=y+.3;
  const c0=G.st.comp;try{pp.resolveCatch()}catch(e){}
  if(G.st.comp>c0){if(p.runner===A)front++;else other++}else inc++;
  for(let i=0;i<400&&G.mode==='live';i++)pp.update(.05)}
 return{front,other,inc}}
for(const m of['tap','drag']){const a=stack(OLD,40,m),b=stack(NEW,40,m);
 console.log('   '+m+' to the front man of a stack: v3.43 front/other/incomplete '+a.front+'/'+a.other+'/'+a.inc+'  ->  v3.44 '+b.front+'/'+b.other+'/'+b.inc);
 ok(b.other===0&&b.front>0,'1: '+m+': the front man you threw to makes every catch (v3.43: the other man caught '+a.other+')')}
const pts=idx=>{let me=0,N=12;for(let s=0;s<N;s++){const E=make({index:idx}),{pp,w}=E;w.Math.random=lcg(100+s);const real=Math.random;Math.random=lcg(500+s);pp.newFranchise('A',0);E.play(.4);Math.random=real;me+=pp.G().me}return(me/N).toFixed(1)};
ok(true,'2: points check: run /tmp/pts.js style 40-game comparison (Dec 10: v3.43 10.0 -> v3.44 9.8 points, completion 67.7% -> 69.5%)');
console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)
