/* Gameplay #119 PRE-SNAP MOTION (mo.js), v4.55 THERE AND BACK (#129; replaces v448mot). usage: node v455mot.js [engine.js] [engine before]
   COVER 1 MAN + MOTION: the slot's man defender walks with him (same lateral offset, within 1.5 yd), at the snap he still has him; COVER 3 + MOTION: nobody moves more than 1.5 yd,
   the deep three don't move; man bluff: his man stays, another defender covers him after the snap; zone bluff: one underneath defender follows, keeps his zone;
   the route shifts with him; the snap waits until he is set; bluff rate at L10 ~ .25 and L1 ~ .05 over 400 seeds; no tap = the engine before (seeded). */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng447sf.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */;
function load(t,seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',t)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
const bl=p=>T.replace('MOT_BLUFF0=.05,MOT_BLUFF1=.25','MOT_BLUFF0='+p+',MOT_BLUFF1='+p);
function setup(t,def,play,seed,diff){const E=load(t,seed),H=E.hooks;E.newGame({});const G=E.G(),S=E.S();if(diff)S.diff=diff;if(seed)G.rs=seed;H.setDef(H.DEFD.find(d=>d.name===def).id);
 let k=0;while(G.mode!=='presnap'&&k++<4000){E.bot(()=>.5);E.step(.033)}S.call=S.plays.findIndex(q=>q.name===play);H.applyCall();G.look=G.def;return{E,G,S,H}}
function motion(o){const{E,G}=o;const before=G.defs.map(d=>({x:d.x,y:d.y})),r0=G.recs.map(r=>({y:r.y,path:r.path.map(p=>p.y)}));const ok1=E.INP.motion();
 const M=G.mot;let busy=false,mid=null,mx=0;if(M){E.INP.snap('pass');busy=G.mode==='presnap'}
 for(let t=0;t<2;t+=.02){E.step(.02);if(M&&!mid&&M.t>=.8-1e-9)mid={r:G.recs[M.i].y,d:G.defs.map(d=>({x:d.x,y:d.y}))};if(M)mx=Math.max(mx,...G.defs.map((d,j)=>Math.hypot(d.x-before[j].x,d.y-before[j].y)))}
 return{ok:ok1,M,before,r0,busy,mid,mx}}
/* 1. honest man */
{const o=setup(bl(0),'COVER 1 MAN','MESH'),G=o.G;const m=motion(o),M=m.M;
 ok(m.ok&&M&&M.done,'COVER 1 MAN: MOTION runs out and back and he sets (slot '+(M&&M.i)+' '+(M&&M.y0.toFixed(1))+' -> '+(M&&M.ty.toFixed(1))+' -> back)');
 ok(m.mid&&Math.abs(m.mid.r-M.ty)<.05,'at the turn (0.8 s) he is out at '+(m.mid&&m.mid.r.toFixed(2)));
 ok(m.busy,'the snap waits while he is moving');
 const r=G.recs[M.i],k=M.mv.length===1?M.mv[0].k:-1,d=G.defs[k],dm=m.mid&&m.mid.d[k];
 ok(M.honest==='man'&&M.shown==='man'&&d&&dm&&Math.abs(dm.y-m.mid.r)<=1.01,'COVER 1 MAN: exactly one defender (his man) walks out with him, 1 yd off at the turn ('+(dm?(dm.y-m.mid.r).toFixed(1):'-')+' yd)');
 ok(d&&Math.abs(d.y-m.before[k].y)<.01&&Math.abs(r.y-M.y0)<.01,'both are back on their own spots when he sets');
 ok(r.path.every((p,j)=>Math.abs(p.y-m.r0[M.i].path[j])<.01),'his route runs from his own spot (no shift)');
 o.E.INP.snap('pass');ok(G.mode==='live'&&G.cover.some(c=>c[0]===d&&c[1]===r),'after the snap his man still has him');}
/* 2. honest zone */
{const o=setup(bl(0),'COVER 3','MESH'),G=o.G;const m=motion(o),M=m.M;
 const mx=m.mx;ok(M.mv.every(q=>{const d=G.defs[q.k];return Math.abs(d.y-q.y1)<.01}),'COVER 3: the zone bump stays where it went');
 ok(M&&M.honest==='zone'&&M.shown==='zone'&&mx<=1.5+1e-6,'COVER 3: nobody follows; the most any defender moved: '+mx.toFixed(2)+' yd ('+M.mv.length+' bumped)');
 o.E.INP.snap('pass');const deepD=G.zone.filter(z=>z[1].dep>=15).map(z=>z[0]);ok(deepD.length>=3&&deepD.every(d=>{const j=G.defs.indexOf(d);return Math.hypot(d.x-m.before[j].x,d.y-m.before[j].y)<.01}),'COVER 3: the deep three never moved ('+deepD.length+' deep)')}
/* 3. man bluff */
{const o=setup(bl(1),'COVER 1 MAN','MESH'),G=o.G;const m=motion(o),M=m.M,r=G.recs[M.i];
 const jobs=o.E;const man0=(()=>{const keep=null;return null})();
 ok(M.honest==='man'&&M.bluff&&M.shown==='zone'&&M.swap,'man bluff: his man passes him off ('+M.mv.length+' defender bumps over)');
 const a=G.defs[M.swap[0]],b=G.defs[M.swap[1]];ok(Math.abs(a.y-m.before[M.swap[0]].y)<.01,'man bluff: his real man stays put');
 o.E.INP.snap('pass');ok(G.cover.some(c=>c[0]===b&&c[1]===r)&&!G.cover.some(c=>c[0]===a&&c[1]===r),'man bluff: after the snap the defender who bumped over covers him')}
/* 4. zone bluff */
{const o=setup(bl(1),'COVER 3','MESH'),G=o.G;const m=motion(o),M=m.M,r=G.recs[M.i];const k=M.mv[0]&&M.mv[0].k,d=G.defs[k];
 ok(M.honest==='zone'&&M.bluff&&M.shown==='man'&&M.mv.length===1&&d,'zone bluff: one underneath defender runs with him');
 o.E.INP.snap('pass');ok(G.zone.some(z=>z[0]===d)&&!G.cover.some(c=>c[0]===d&&c[1]===r),'zone bluff: he keeps his zone after the snap')}
/* 5. bluff rates */
for(const[lv,want]of[[10,.25],[1,.05]]){let n=0,b=0;for(let sd=1;sd<=400;sd++){const o=setup(T,'COVER 3','MESH',sd*7919,lv);o.G.rs=sd*7919;if(o.E.INP.motion()){n++;if(o.G.mot.bluff)b++}}
 ok(n>=380&&Math.abs(b/n-want)<.05,'L'+lv+': bluff '+(b/n).toFixed(3)+' over '+n+' taps (want '+want+')')}
/* 6. once a down, not on DEFENSE ONLY; a CHECK > SWAP keeps him on his spot */
{const o=setup(bl(0),'COVER 1 MAN','MESH'),G=o.G;motion(o);ok(o.E.INP.motion()===false,'one MOTION a down');const M=G.mot;o.H.applyCall();ok(Math.abs(G.recs[M.i].y-M.y0)<.01,'after re-applying the call (CHECK > SWAP) he is on his own spot')}
/* 7. no tap = before */
if(fs.existsSync(OLD)){const g=(t,sd)=>{const E=load(t);E.newGame({});E.G().rs=sd;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}const G=E.G();return[G.me,G.op,n].join(',')};
 for(const sd of[8,21]){const x=g(T,sd),y=g(fs.readFileSync(OLD,'utf8'),sd);ok(x===y,'no MOTION: the same game as before, seed '+sd+' ('+x+' / '+y+')')}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
