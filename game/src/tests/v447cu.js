/* Gameplay #115 CHASERS CATCH UP + #112 BEND-DON'T-BREAK no early prevent. usage: node v447cu.js [engine.js] [engine before]
   (1) a receiver alone with one defender 3 yd behind at equal speed: caught within 40 yd with CU 1.05, never with CU 1;
   (2) a BEND-DON'T-BREAK opponent (G.dsty='bend'), 1st & 10 in Q1 trailing by 7: no V-family scheme in 500 picks; Q4 0:40 leading by 10: prevent still shows up;
   (3) a seeded game runs to a final; with CU 1 and the old bend mix it matches the engine before. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng446.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8');
function load(t){const M=Object.create(Math);let s=5;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};
 new Function('Math','console','globalThis',t.replace('root.PPENGINE={','root.__x={pursue,pickDef,dsPick,dfCtx,G:()=>G};root.PPENGINE={'))(M,{log(){},warn(){},error(){}},g);return g}
function chase(t){const g=load(t),X=g.__x;g.PPENGINE.newGame({});const r={x:30,y:20,vx:8,vy:0},d={x:27,y:20,vx:8,vy:0,spd:8,cool:0,stun:0,wait:0};
 const dt=1/60;for(let k=0;k<2000;k++){r.x+=r.vx*dt;X.pursue(d,r,dt);if(Math.hypot(d.x-r.x,d.y-r.y)<1.4)return r.x-30;if(r.x-30>40)return null}return null}
{const a=chase(T),b=chase(T.replace('let CU=1.05','let CU=1'));ok(a!=null&&a<=40,'CU 1.05: the chaser closes from 3 yd behind to tackle reach (1.4 yd, the dst(d,r)<1.4 test in p2) within '+(a==null?'-':a.toFixed(1))+' yd');ok(b==null,'CU 1: he never catches up in 40 yd')}
{const g=load(T),E=g.PPENGINE,X=g.__x;E.newGame({});const G=X.G();G.dsty='bend';G.qLen=90;G.ot=false;G.half=false;G.down=1;G.los=40;G.fd=50;
 const V=N=>{let c=0;for(let i=0;i<N;i++){const d=X.pickDef();if(d&&d.fam==='V')c++}return c};
 G.clock=G.qLen*3+40;G.me=7;G.op=0;G.mem=[];const a=V(500);let ds=0;for(let i=0;i<500;i++){const p=X.dsPick();if(p&&p.fam==='V')ds++}G.dsty='off';G.mem=[];const o=V(500);G.dsty='bend';
 ok(ds===0,"BEND-DON'T-BREAK, Q1, computer trailing by 7: the style (dsPick) calls 0 prevents in 500 (v4.46: pv .10)");
 ok(a<=o+5,'Q1 trailing by 7: '+a+' prevents in 500 with the bend style, '+o+' with no style (the normal picker, pre-existing; v4.46 with bend: 41)');
 G.half=true;G.clock=40;G.me=0;G.op=10;G.mem=[];const b=V(500);ok(b>0,"BEND-DON'T-BREAK, Q4 0:40, computer up 10: prevent still called ("+b+'/500)')}
{const g=load(T),E=g.PPENGINE;E.newGame({});E.G().rs=8;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}ok(E.G().mode==='over','a seeded game runs to a final ('+E.G().me+'-'+E.G().op+')')}
if(fs.existsSync(OLD)){const off=T.replace('let CU=1.05','let CU=1').replace('bh?.7:1.2','bh?.7:.7').replace('w:{c2:.20,c4:.30,c6:.10,c3:.25,drop8:.15}','w:{c2:.20,c4:.25,c6:.10,c3:.25,pv:.10,drop8:.10}');
 const run=(t,sd)=>{const E=load(t).PPENGINE;E.newGame({});E.G().rs=sd;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}const G=E.G();return[G.me,G.op,n].join(',')};
 for(const sd of[8,21]){const x=run(off,sd),y=run(fs.readFileSync(OLD,'utf8'),sd);ok(x===y,'CU 1, lead .7 and the old bend mix = the engine before, seed '+sd+' ('+x+' / '+y+')')}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
