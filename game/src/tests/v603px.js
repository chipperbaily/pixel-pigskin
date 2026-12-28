/* v5.96 (#603, Gameplay) WHY IT HAPPENED IN PIXEL (p3.js rcWhy, G.rcw). Node only, about 15 s. node v603px.js [built engine.js] [an older engine.js: the same seeded games]
   Three QBs over levels 1-10: the usual bot, one who holds the ball, one who throws to anybody. 1 every kind of reason comes, each only where it fits; 2 a reason agrees with the recap's own facts;
   3 plain catches and short runs have none; 4 not saved, not in G.recap; 5 STADIUM's plays leave it empty; 6 with the older engine: the same games, play for play. */
const fs=require('fs'),path=require('path');const F=process.argv[2]||path.join(__dirname,'..','engine.js'),OLD=process.argv[3];let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const boot=(f,s)=>{const T=fs.readFileSync(f,'utf8').replace('root.PPENGINE={','root.__ev=c=>eval(c);root.PPENGINE={');const g={},M=Object.create(Math);M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);g.M=M;return g};
const run=(f,how,N)=>{const g=boot(f,77),E=g.PPENGINE,M=g.M,o=[];E.newGame({});let pm=null,n=0,sc=[];for(let i=0;i<5e6&&n<N;i++){const G=E.G();if(!G||G.mode==='over'){if(G)sc.push(G.me+'-'+G.op);E.newGame({});g.__ev('S.diff='+(1+n%10));pm=null;continue}
  if(pm==='live'&&G.mode!=='live'&&G.recap){n++;o.push(JSON.parse(JSON.stringify({r:G.recap,w:G.rcw===undefined?null:G.rcw})))}pm=G.mode;const b=G.mode==='live'&&G.play&&G.play.type==='pass'&&G.play.phase==='back';
  if(how==='hold'&&b&&G.play.t<9){}else if(how==='any'&&b&&G.play.t>1.1)E.INP.throw(G.recs[Math.floor(M.random()*5)]);else E.bot(M.random);E.step(.033)}return{o,sc}};
const A=run(F,'bot',1500),B=run(F,'hold',900),C=run(F,'any',1500),all=[...A.o,...B.o,...C.o].filter(x=>x.w),by={};
const FIT={HELD_IT_TOO_LONG:['sack'],BLOCK_BEATEN:['sack'],BLITZ_GOT_HIM:['sack','run','fumble'],FREE_BLITZER:['sack'],NOBODY_BLOCKED_HIM:['sack'],SAFETY_HELP:['incomplete','int','pick6'],DROPPED:['incomplete'],INTO_COVERAGE:['incomplete','int','pick6'],ON_THE_RUN:['incomplete','int','pick6'],LOST_YOUR_MAN:['complete','td','fumble'],BROKE_TACKLES:['complete','run','td','fumble'],BIG_HOLE:['run','td','fumble']};
let wrong=0,lie=0;for(const{r,w}of all)for(const c of w.why){by[c]=(by[c]|0)+1;if(!FIT[c]||!FIT[c].includes(r.kind))wrong++;
 if(c==='DROPPED'&&r.why!=='DROPPED'||c==='HELD_IT_TOO_LONG'&&r.ttt<3.3||c==='BLOCK_BEATEN'&&r.ttt>=3.5||c==='BLITZ_GOT_HIM'&&r.by==='DL'||c==='SAFETY_HELP'&&r.by!=='S'||c==='INTO_COVERAGE'&&w.thr.open!=='covered'||c==='ON_THE_RUN'&&!w.thr.moving||c==='BROKE_TACKLES'&&w.after.missed<2||c==='BIG_HOLE'&&r.gain<10||c==='LOST_YOUR_MAN'&&r.air<8)lie++}
ok(Object.keys(by).length>=10&&!wrong,'1 '+all.length+' plays, reasons: '+Object.entries(by).sort((a,b)=>b[1]-a[1]).map(e=>e.join(' ')).join(', '));ok(!lie,'2 every one agrees with the recap');
const pl=all.filter(x=>(x.r.kind==='run'||x.r.kind==='complete')&&x.r.gain<8),pn=pl.filter(x=>!x.w.why.length).length;ok(pn/pl.length>.93,'3 '+Math.round(100*pn/pl.length)+'% of the plain catches and runs have no reason');
ok(B.o.filter(x=>x.r.kind==='sack').every(x=>x.w&&x.w.why.length===1&&x.w.sack),'3 every sack has one');
ok(!all.some(x=>'rcw'in x.r||'w'in x.r)&&!/'rcw'/.test(fs.readFileSync(path.join(__dirname,'../gs.js'),'utf8')),'4 not saved, not in the recap that goes online');
{const g=boot(F,3);ok(g.__ev("G=null;1")===1,'5 loads')}
{const g=boot(F,5);g.PPENGINE.newGame({});const r=g.__ev("G.rcw={why:['X']};G.def=G.def||DEFD[0];rcFrom('tackle',G.los+4,{pass:true,rn:true,ctx:G.los+3});String(G.rcw)");ok(r==='null','5 a result from another engine leaves it empty')}
if(OLD)for(const how of['bot','hold','any']){const a=run(F,how,500),b=run(OLD,how,500);ok(JSON.stringify(a.o.map(x=>x.r))===JSON.stringify(b.o.map(x=>x.r))&&a.sc.join()===b.sc.join(),'6 '+how+': 500 plays the same as before')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
