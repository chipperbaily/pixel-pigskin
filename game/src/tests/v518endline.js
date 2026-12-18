/* v5.18 (owner: 'send the catch fix'): a catch past the end line is incomplete (OUT OF BOUNDS), the same .8-yd strip as the sidelines (CATCH_END 109.2).
   Engine scenario: a pass in the red zone, one receiver moved to a spot, the throw put on him with no scatter. usage: node v518endline.js */
const fs=require('fs');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const src=fs.readFileSync(__dirname+'/../engine.js','utf8').replace('root.PPENGINE={','root.__x={throwAt,AIMS:v=>{AIM_SCAT=v},aimPoint,CATCH_END};root.PPENGINE={');
function one(rx,ry,seed){const g={};const M=Object.create(Math);let k=seed;M.random=()=>{k=(k*16807)%2147483647;return k/2147483647};new Function('Math','console','globalThis',src)(M,{log(){},warn(){},error(){}},g);
 const E=g.PPENGINE,X=g.__x;E.newGame({opp:{name:'T',id:'t',off:5,def:5,dsty:'bal',ci:3}});let n=0;while(E.G().mode!=='presnap'&&n++<5000){E.bot(()=>.5);E.step(.033)}
 const G=E.G();G.los=95;G.fd=105;G.down=1;E.INP.snap('pass');for(const d of G.defs)d.x-=30;X.AIMS(0);
 for(let i=0;i<20;i++)E.step(.033);const r=G.recs[0];r.x=rx;r.y=ry;r.path=[{x:rx,y:ry}];r.pi=0;X.throwAt(rx,ry);
 let m=0;while(G.play&&G.play.phase==='air'&&m++<400){r.x=rx;r.y=ry;E.step(.02)}const p=G.play;return{why:p&&p.why,comp:G.st.comp,phase:p&&p.phase,me:G.me}}
const a=one(108,20,7),b=one(110.6,20,7),c=one(109.4,20,7),d=one(111.5,30,7);
ok(a.comp===1,'a catch at x 108 (in the end zone) is caught ('+JSON.stringify(a)+')');
ok(b.comp===0&&b.why==='OUT OF BOUNDS','a catch at x 110.6 (past the end line) is OUT OF BOUNDS ('+JSON.stringify(b)+')');
ok(c.comp===0&&c.why==='OUT OF BOUNDS','a catch at x 109.4 (in the .8-yd strip) is OUT OF BOUNDS, like the sidelines ('+JSON.stringify(c)+')');
ok(d.comp===0,'a catch at x 111.5 is not caught ('+JSON.stringify(d)+')');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
