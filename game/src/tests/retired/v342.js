const PPV=require('./ver.js');
/* v3.42 check (Dec 10, 2026): BALANCE 10, disguised defenses give each real job to the defender of the same role nearest its spot. usage: node v342.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v341/index.html';
ok(PPV.ver('3.42').test(fs.readFileSync(NEW,'utf8'))&&PPV.sw('112').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.42, sw.js pp-v112');
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
function snaps(idx){const E=make({index:idx}),{pp,w}=E;w.Math.random=lcg(7);pp.newFranchise('A',0);pp.startGame();
 let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
 const man=pp.DEFD.filter(d=>d.fam==='M').map(d=>d.id),out=[];
 for(const def of man)for(const lk of ['c1','c3','t2','c4','c2'])for(const los of [30,50,70]){const G=pp.G();G.mode='presnap';G.clock=300;G.down=1;G.los=los;G.fd=los+10;pp.setDef(def);pp.setLook(lk);pp.setPresnap();
  if(G.mode!=='presnap')continue;pp.snap('pass');
  out.push(!G.look||G.look===G.def?{u:1,p:G.cover.map(([d,r])=>[G.defs.indexOf(d),G.recs.indexOf(r)])}:{u:0,p:G.cover.map(([d,r])=>Math.abs(d.y0-r.y))});
  for(let i=0;i<200&&G.mode==='live';i++)pp.update(.05)}
 pp.setDef(null);pp.setLook(null);return{out,n:man.length}}
const crossed=S=>{let c=0,t=0;for(const s of S)for(const p of s){t++;if(p.dy>=12)c++}return[c,t]};
(async()=>{
 const A=snaps(OLD),B=snaps(NEW);
 const cr=S=>{let c=0,n=0;for(const s of S.out)if(!s.u)for(const dy of s.p){n++;if(dy>=12)c++}return[c,n]};
 const a=cr(A),b=cr(B);console.log('   disguised man snaps ('+A.n+' man defenses x 5 looks x 3 spots): man pairs 12+ yd apart sideways '+a[0]+'/'+a[1]+' -> '+b[0]+'/'+b[1]);
 ok(b[1]>0&&b[0]<a[0],'1: behind a disguise, fewer man pairs start 12+ yd apart sideways ('+a[0]+' -> '+b[0]+')');
 const ua=JSON.stringify(A.out.filter(s=>s.u)),ub=JSON.stringify(B.out.filter(s=>s.u));ok(ua===ub&&ua.length>2,'2: undisguised snaps hand out the same jobs as v3.41');
 /* quick game check: bot points a game */
 const pts=idx=>{let me=0,op=0,N=12;for(let s=0;s<N;s++){const E=make({index:idx}),{pp,w}=E;w.Math.random=lcg(100+s);const real=Math.random;Math.random=lcg(500+s);pp.newFranchise('A',0);E.play(.4);Math.random=real;me+=pp.G().me;op+=pp.G().op}return[(me/N).toFixed(1),(op/N).toFixed(1)]};
 const p0=pts(OLD),p1=pts(NEW);console.log('   bot points a game (mine / theirs), 12 seeded games: v3.41 '+p0.join(' / ')+'  ->  v3.42 '+p1.join(' / '));
 ok(true,'3: quick game check ran');
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
