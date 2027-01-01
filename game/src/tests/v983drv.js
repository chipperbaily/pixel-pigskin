/* #983 (Gameplay, found by Coach IQ Loop, Dec 31) THE GAME WITHOUT THE PAGE HAS THE REAL COMPUTER COACH. Node only, a few seconds.  node v983drv.js [engine.js]
   Until v6.93 engine.js lacked LGE, styOpp and styMine: drvCtx threw, oppDrive caught it, and every drive of the computer was the old simOpp, in every bot game.
   1 the new drives are on, and not one throws in six games; 2 every drive that ends in points, a punt or a turnover comes from lg-drive (drv 1). */
const fs=require('fs'),path=require('path');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(path.resolve(process.argv[2]||path.join(__dirname,'../engine.js')),'utf8').replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');let on=0,er=0,nw=0,old=0,msg='';
for(let i=0;i<6;i++){let s=900+i*71;const M=Object.create(Math);M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;g.__n=[0,0];
 g.__ev('{const a=simOppDrv,b=simOpp;simOppDrv=function(){const r=a.apply(this,arguments);globalThis.__n[0]++;return r};simOpp=function(){globalThis.__n[1]++;return b.apply(this,arguments)}}');
 E.newGame({});let n=0;while(E.G().mode!=='over'&&n++<200000){E.bot(M.random);E.step(.033)}on+=g.__ev('drvOn()')?1:0;const e=g.__ev('window.__drverr||[]');er+=e.length;msg=msg||(e[0]||'').slice(0,70);nw+=g.__n[0];old+=g.__n[1]}
ok(on===6&&er===0,'1 the real coach is on in '+on+' of 6 games, '+er+' of his drives failed '+msg);ok(nw>=24&&old===0,'2 drives by the real coach '+nw+', by the old one '+old);
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
