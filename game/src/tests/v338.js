const PPV=require('./ver.js');
/* v3.38 check (Dec 10, 2026): BALANCE 9 short catches. usage: node v338.js (NODE_PATH=/tmp/nm/node_modules) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX='/home/claude/pp/index.html',src=fs.readFileSync(IDX,'utf8');
ok(PPV.ver('3.38').test(src)&&PPV.sw('108').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.38, sw.js pp-v108');
ok(/QUICK_X=8,QUICK_PC=\.03,QUICK_R=4/.test(src)&&/-\(L\.x-G\.los<QUICK_X\?Math\.max\(0,QUICK_R-dd\)\*QUICK_PC:0\),\.1,\.98\)/.test(src),'1: the catch chance has the contested short-catch term after the bullet term');
ok(/r\.inv=\(r\.x-G\.los>=12\|\|r\.x-G\.los<QUICK_X\|\|G\.def&&G\.def\.fam==='M'\?0:\.25\)/.test(src),'2: the untouchable moment is only for catches 8 to 12 yards out against zone');
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
function rate(depth,gap,N,zone){
 const E=make({index:IDX}),{pp,w}=E;w.Math.random=lcg(11);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();let c=0,inv=0,runs=0;
 for(let i=0;i<N;i++){
  G.clock=300;G.mode='presnap';pp.setPresnap();G.los=40;pp.snap('pass');const p=G.play;if(!p){continue}const L={x:G.los+depth,y:20};
  G.recs.forEach((r,k)=>{r.x=L.x+(k?30:0);r.y=20+(k?5:0)});const r0=G.recs[0];
  G.defs.forEach((d,k)=>{d.x=L.x+(k?40:gap*0+gap);d.y=20;if(k)d.y=35});G.defs[0].x=L.x+gap;
  G.def=G.def||{};G.def.fam=zone?'Z':'M';if(zone)G.def.fam='Z';
  p.ball={x:L.x,y:L.y,z:0,sx:L.x-10,sy:20,d0:10,t:1,fl:0,dur:1};p.land={x:L.x,y:L.y};p.phase='air';p.tt=1;
  const comp0=G.st.comp;try{pp.resolveCatch()}catch(e){}
  if(G.st.comp>comp0){c++;if(p.runner&&p.runner.inv>0)inv++}
 }
 return{c,inv,N}}
(async()=>{
 const N=1500;
 const a=rate(5,1.0,N,true),b=rate(5,3.8,N,true);
 console.log('   short 1.0 yd',a,' short 3.8 yd',b);
 ok(a.c>0&&b.c>0,'3: the catch test ran');
 ok(b.c/N-a.c/N>.04,'4: a defender 1 yd away lowers a short catch by more than 4 points against 3.8 yd ('+(a.c/N).toFixed(2)+' vs '+(b.c/N).toFixed(2)+')');
 ok(a.inv===0,'5: no untouchable moment after a short catch against zone ('+a.inv+')');
 const c0=rate(10,1.0,N,true),c1=rate(10,1.0,N,true);
 console.log('   8-12 yd zone',c0);
 ok(c0.c>0&&c0.inv>0,'6: a catch 10 yards out against zone still gets the untouchable moment ('+c0.inv+' of '+c0.c+')');
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
