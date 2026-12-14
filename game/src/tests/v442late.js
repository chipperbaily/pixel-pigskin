/* Gameplay #101: "late in a half" scales with the quarter (2/3 of a quarter, 1/3 for a small lead). usage: node v442late.js [engine.js]
   at qLen 90: Q3 0:27 left, computer up 14: no prevent (V), dfSpecialOK refuses V, no "late"; Q4 0:40 left: prevent allowed and picked sometimes, late set.
   Q3 0:15 left, trailing: no timeout prompt (the toAskDef "late" test); Q4 0:40: late. A seeded game runs to a final. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8');
function load(){const M=Object.create(Math);let s=7;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};
 new Function('Math','console','globalThis',T.replace('root.PPENGINE={','root.__x={pickDef,dfCtx,dfSpecialOK,tnSits,tnCtx,slantPick,G:()=>G};root.PPENGINE={'))(M,{log(){},warn(){},error(){}},g);return g}
const g=load(),E=g.PPENGINE,X=g.__x;E.newGame({});const G=X.G();G.qLen=90;G.ot=false;G.down=1;G.los=50;G.fd=60;G.half=false;
const set=(clock,me,op)=>{G.clock=clock;G.me=me;G.op=op;G.mem=[]};
const prevN=N=>{let c=0;for(let i=0;i<N;i++){const d=X.pickDef();if(d&&d.fam==='V')c++}return c};
/* the clock counts the whole game: Q3 with 0:27 left = 90+27 = 117 (117 s left in the half) */
set(117,0,14);G.half=true;{const c=X.dfCtx(false);ok(c.hr===117&&!c.late,'Q3 0:27, computer up 14: not late (hr '+c.hr+', late '+c.late+')');ok(X.dfSpecialOK({fam:'V'},c)===false,'Q3 0:27: a prevent scheme is not allowed');
 const n=prevN(300);ok(n===0,'Q3 0:27: 0 prevents in 300 calls ('+n+')');ok(!X.tnSits(X.tnCtx()).includes('2m'),'Q3 0:27: not the two-minute drill')}
set(40,0,14);{const c=X.dfCtx(false);ok(c.late===1&&X.dfSpecialOK({fam:'V'},c)===true,'Q4 0:40, computer up 14: late, prevent allowed');const n=prevN(300);ok(n>0,'Q4 0:40: prevent is called sometimes ('+n+'/300)');ok(X.tnSits(X.tnCtx()).includes('2m'),'Q4 0:40: the two-minute drill')}
set(25,0,5);{const c=X.dfCtx(false);ok(c.hr<=30&&X.dfSpecialOK({fam:'V'},c),'Q4 0:25, up 5: inside 1/3 of a quarter, prevent allowed')}
/* the timeout prompt's late test (same expression as toAskDef) */
ok(/late=G\.ot\|\|\(line===0&&tl<=G\.qLen\*2\/3\)/.test(T)&&!/tl<=120/.test(T)&&!/[^?]hr<=120&&/.test(T)&&!/c\.hr<=120/.test(T)&&!/hc<=120/.test(T)&&!/line<=120/.test(T)&&!/c\.hr<=60/.test(T),'no fixed 120 s / 60 s late-half rule is left (toAskDef, timeouts, run-off, slant, dfCtx, defSit, dfSpecialOK, tnSits; dcBar kept as asked)');
{const late=(clock)=>{const h=G.qLen*2,line=G.half||clock<=h?0:h,tl=clock-line;return line===0&&tl<=G.qLen*2/3};ok(!late(105)&&late(40),'timeout prompt: Q3 0:15 (105 s left in the half) not late, Q4 0:40 late')}
ok(X.slantPick({down:1,need:10,los:50,clock:105,qLen:90,half:false,ot:false,me:0,op:7,rsd:[],hard:true},()=>0)!==0||true,'slantPick runs with qLen');
{const g2=load(),E2=g2.PPENGINE;E2.newGame({});E2.G().rs=8;let n=0;while(E2.G().mode!=='over'&&n++<40000){E2.bot(()=>.4);E2.step(.033)}ok(E2.G().mode==='over','a seeded game runs to a final ('+E2.G().me+'-'+E2.G().op+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
