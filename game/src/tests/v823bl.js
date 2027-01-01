/* v6.59 (#823, PIXEL CAUSES' cause, Gameplay's draft) A BLITZ GETS THERE IN TIME ON PIXEL. Node only, about 45 s. node v823bl.js [engine.js]
   Nobody throws; the sack is timed on the game's own clock (1.6 = 2.3 s at level 5), plain passes without extra blockers, 600 sacks a call (200 were too few: red by chance, #983).
   1 level 5: six men (0 BLITZ) come clearly sooner than five (FIRE ZONE, COVER 1 BLITZ), five sooner than four (COVER 2, COVER 3); until v6.58 six took nearly as long as five;
   2 a quick throw is the answer: nobody is sacked by 1.2 s, at level 5 and 10; 3 every call is harder at level 10 than at level 1. */
const fs=require('fs'),path=require('path');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(path.resolve(process.argv[2]||path.join(__dirname,'../engine.js')),'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */.replace('function pickDef0(){','function pickDef0(){if(root.__fd){const d=DFA().find(x=>x.id===root.__fd);if(d)return d}').replace('root.PPENGINE={','root.__q={S:()=>S,ev:x=>eval(x)};root.PPENGINE={');
function held(df,lv,N){const g={__fd:df};let s=77+lv;const M=Object.create(Math);M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE,Q=g.__q,set=()=>{Q.S().diff=lv;Q.S().dfx='advanced'};E.newGame({eng:null});set();
 const P=Q.S().plays.map((p,i)=>[p,i]).filter(([p])=>!p.run&&!p.pa&&!p.qp&&!/SCREEN|HAIL|^MAX|SLUGGO|STUTTER|OUT AND/.test(p.name)).map(x=>x[1]),ts=[];let k=0,n=0,on=0,last=0;
 E.on('PLAY_END',d=>{if(on&&d.kind==='sack')ts.push(last);on=0});
 while(ts.length<N&&n++<900000){const G=E.G();if(G.mode==='over'){E.newGame({eng:null});set();on=0;continue}
  if(G.mode==='presnap'&&G.poss==='me'){if(G.pat||G.down>=4){E.bot(M.random);E.step(1/60);continue}Q.ev('cdSet('+P[k++%P.length]+')');E.INP.snap('pass');on=1;E.step(1/60);continue}
  if(G.mode==='live'&&on){if(G.play&&G.play.phase==='back')last=G.play.t;else on=0}
  if(G.mode!=='live')E.bot(M.random);E.step(1/60)}
 ts.sort((a,b)=>a-b);return{m:ts[ts.length>>1],q:ts.filter(t=>t<=1.2).length/ts.length,t16:ts.filter(t=>t<=1.6).length/ts.length}}
const N=600,R={};for(const lv of[1,5,10])for(const d of['c2','c3','fz','b1','c0'])R[d+lv]=held(d,lv,N);const a=(L,lv)=>L.reduce((x,d)=>x+R[d+lv].m,0)/L.length,f=x=>x.toFixed(2);
{const x=[a(['c2','c3'],5),a(['fz','b1'],5),a(['c0'],5)];ok(x[1]<=x[0]-.25&&x[2]<=x[1]-.08&&x[2]<=x[0]-.4,'1 held, level 5: four men '+f(x[0])+' s, five '+f(x[1])+', six '+f(x[2]))}
ok(['c2','c3','fz','b1','c0'].every(d=>R[d+5].q<=.01&&R[d+10].q<=.02),'2 nobody is sacked by 1.2 s');
ok(['c2','c3','fz','b1','c0'].every(d=>R[d+10].m<R[d+1].m-.2),'3 sooner at level 10 than at level 1: '+['c2','c3','fz','b1','c0'].map(d=>d+' '+[1,5,10].map(l=>f(R[d+l].m)).join(' / ')).join(', '));
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
