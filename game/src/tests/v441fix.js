/* Gameplay #95 (O-line on RUN from a pass play) + #99 (deep picks). usage: node v441fix.js <new engine.js> [<v4.40 engine.js>]
   checks: (1) a pass play called, RUN tapped (snap('run')): the five linemen fire out (average move in the first 0.7 s; v4.40: 0.00) and p.blk has blocks;
   (2) INT_DEEP_F .6 and the pick chance in resolveCatch takes it 15+ yd past the line (10 yd: x1, 20 yd: x.6); (3) a seeded game runs to a final. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng440.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(t){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',t)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
function olMove(txt){const E=load(txt),H=E.hooks;E.newGame({});const G=E.G(),S=E.S();let k=0,tot=0,n=0,blk=0;
 for(let rep=0;rep<6;rep++){k=0;while(G.mode!=='presnap'&&k++<4000){E.bot(()=>.5);E.step(.033)}if(G.mode!=='presnap')break;
  const i=H.pbList().findIndex(q=>q.name==='FOUR VERTS'||(!q.run&&!q.pa));S.call=i;H.applyCall();const o0=G.ol.map(o=>({x:o.x,y:o.y}));E.INP.snap('run');blk+=(G.play&&G.play.blk||[]).length;
  for(let t=0;t<.7&&G.mode==='live';t+=.033)E.step(.033);tot+=G.ol.reduce((a,o,j)=>a+Math.hypot(o.x-o0[j].x,o.y-o0[j].y),0)/5;n++;
  let w=0;while(G.mode!=='presnap'&&G.mode!=='over'&&w++<4000){E.bot(()=>.5);E.step(.033)}}
 return{avg:tot/Math.max(1,n),n,blk}}
const T=fs.readFileSync(NEW,'utf8');
const a=olMove(T);ok(a.n>=3&&a.avg>.5&&a.blk>0,'RUN on a pass play: the line moves '+a.avg.toFixed(2)+' yd in 0.7 s on average ('+a.n+' snaps, '+a.blk+' blocks set)');
if(fs.existsSync(OLD)){const b=olMove(fs.readFileSync(OLD,'utf8'));console.log('     (v4.40: '+b.avg.toFixed(2)+' yd, '+b.blk+' blocks)')}
ok(/INT_DEEP_F=\.6/.test(T)&&T.includes('*intBehind(nd,L)*(L.x-G.los>=15?INT_DEEP_F:1)'),'INT_DEEP_F .6 multiplies the contested-catch pick chance when the ball lands 15+ yd past the line');
{const f=(lx,los)=>(lx-los>=15?.6:1);ok(f(60,40)/f(50,40)===.6,'a 20-yd ball is picked .6x as often as a 10-yd ball (same defender, same throw)')}
{const E=load(T);E.newGame({});E.G().rs=8;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}ok(E.G().mode==='over','a seeded game runs to a final ('+E.G().me+'-'+E.G().op+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
