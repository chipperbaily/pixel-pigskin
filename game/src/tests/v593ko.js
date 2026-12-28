/* v5.93 (#582 item 1, Gameplay) GRIDIRON kickoffs are kicked from the kicker's own 35. Node only, about 1 min: node v593ko.js [built engine.js] [pack engine.js, 30+]
   Whole games with KICKS AUTO and MANUAL: every kickoff setup the pack gets has spot.los 35 (mine) or 65 (theirs, in my yards), the opening kick, the 2nd half and after scores alike; the kick goes 45 yards or more;
   drives start near the NFL's 30 for both teams. Red on v5.92. */
const fs=require('fs'),path=require('path');const H=path.join(__dirname,'..');let PHONE=process.argv[2]||path.join(H,'engine.js'),PACK=process.argv[3];
if(!PACK){const d=[path.join(H,'play3d'),path.join(H,'..','play3d')].filter(x=>fs.existsSync(x));for(const x of d)for(const n of fs.readdirSync(x).filter(n=>+n>=30).sort((a,b)=>b-a))if(!PACK&&fs.existsSync(path.join(x,n,'engine.js')))PACK=path.join(x,n,'engine.js')}
if(!PACK){console.log('SKIP: no play pack here');process.exit(0)}
const P0=require(path.resolve(PACK));let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const SRC=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__x={PEN,G:()=>G};kicksAuto=()=>root.__auto;root.PPENGINE={');
for(const auto of[true,false]){const S=[],R=[];let over=0,err=0;const N=auto?16:8;
 for(let i=1;i<=N;i++){const P=Object.create(P0),see=su=>{const k=su&&su.kick;if(k&&(k.type==='ko'||k.type==='koret'))S.push({t:k.type,los:su.spot.los,h:su.spot.hash})};
  P.kickNow=function(su,o){see(su);return P0.kickNow(su,o)};P.play=function(su,o){see(su);return P0.play(su,o)};globalThis.PPNEW=P;
  const M=Object.create(Math);Object.getOwnPropertyNames(Math).forEach(k=>M[k]=Math[k]);let s=i*7919;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={__auto:auto};new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(){}},g);
  const E=g.PPENGINE;E.newGame({eng:'new'});let n=0,last=null;while(E.G().mode!=='over'&&n++<150000){E.bot(M.random);E.step(.033);const K=g.__x.PEN.kick;if(K&&K!==last){last=K;if(K.kind==='ko'||K.kind==='koret')R.push({t:K.kind,x:+K.x,td:!!K.td,g:+K.gross||0,end:K.end})}}
  if(E.G().mode==='over')over++;err+=g.__x.PEN.err|0}
 const tag=auto?'AUTO':'MANUAL';ok(over===N&&!err,tag+': '+over+' of '+N+' games to the end, pack errors '+err);
 for(const[t,w,who]of[['ko',35,'mine'],['koret',65,'theirs']]){const a=S.filter(x=>x.t===t),b=a.filter(x=>x.los!==w||x.h!==0),r=R.filter(x=>x.t===t),k=r.filter(x=>!x.td),av=k.reduce((q,x)=>q+(t==='ko'?100-x.x:x.x),0)/Math.max(1,k.length),sh=r.filter(x=>x.g<45&&x.end!=='OOB').length;
  ok(a.length>0&&!b.length,tag+': '+who+', '+a.length+' kickoffs, all from their own 35 ('+b.length+' wrong'+(b.length?': los '+b.slice(0,6).map(x=>x.los).join(' '):'')+')');
  if(auto){ok(sh===0,tag+': '+who+', '+sh+' of '+r.length+' kicks shorter than 45 yards');ok(av>26&&av<34,tag+': '+who+', drives after them start at '+av.toFixed(1))}}}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
