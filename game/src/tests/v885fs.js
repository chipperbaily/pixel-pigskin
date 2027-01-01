/* #885, #883 (Gameplay, Dec 30) PIXEL. Node only, about 20 s.  node v885fs.js [engine.js]
   1 a ball that comes down where a defender has stood for SEE_MAN s or more, before the receiver, is caught much less often than the others;
   2 4-3 UNDER with two receivers on each side: Sam stands on the line on the tight end's side (with three on one side he goes with them). */
const fs=require('fs'),path=require('path'),F=process.argv[2]||path.join(__dirname,'..','engine.js');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const T=fs.readFileSync(F,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */.replace('root.PPENGINE={',()=>'root.__ev=c=>eval(c);root.PPENGINE={');let s0=1;const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=()=>{s0=(s0*16807)%2147483647;return(s0-1)/2147483646};
const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);const P=g.PPENGINE,ev=g.__ev;
ev("globalThis.__r=[];{const r0=resolveCatch;resolveCatch=function(){const p=G.play,w=!!(p.fd&&p.ft>=SEE_MAN&&dst(p.fd,p.land)<1),d=p.land.x-G.los;if(!p.away&&d>=8)globalThis.__c={w,c:0};const o=r0.apply(this,arguments);if(globalThis.__c){globalThis.__c.c=G.play&&G.play.phase==='run'?1:0;globalThis.__r.push(globalThis.__c);globalThis.__c=null}return o}}");
const und=[];ev("globalThis.__side=()=>{const c=G.ol[2].y,te=G.recs.find(r=>r.k==='TE'),w=G.recs.filter(r=>r.x>G.los-4),up=w.filter(r=>r.y>c).length,sam=G.defs.filter(d=>d.k==='LB'&&d.x-G.los<2.5)[0];return te&&sam&&G.def&&G.def.id==='under'&&up*2===w.length?Math.sign(te.y-c)===Math.sign(sam.y-c):null}");
for(let i=0;i<40;i++){P.newGame({opp:{name:'X',id:9,off:5,def:5,ci:1,dsty:'bal'}});ev('S.diff=5');ev(i<24?'DEFFORCE=null':"DEFFORCE='under'");let s=7+i*13,n=0,m='';const rn=()=>{s=(s*48271)%2147483647;return s/2147483647};
 while(P.G().mode!=='over'&&n++<60000){const G=P.G();if(i>=24&&G.mode==='presnap'&&m!=='presnap'&&G.poss==='me'&&!G.pat){const q=ev('globalThis.__side()');if(q!=null)und.push(q)}m=G.mode;P.bot(rn);P.step(1/30)}}
const R=g.__r,a=R.filter(x=>x.w),b=R.filter(x=>!x.w),av=x=>x.reduce((t,c)=>t+c.c,0)/x.length;
ok(a.length>60&&b.length>60&&av(a)<av(b)-.15&&av(a)>.08,`1 8 yd deep or more: caught where a defender waited ${(100*av(a)).toFixed(0)}% of ${a.length}, elsewhere ${(100*av(b)).toFixed(0)}% of ${b.length}`);
const u=und.filter(x=>x).length/und.length;ok(und.length>100&&u>.8,`2 UNDER: Sam is on the tight end's side on ${(100*u).toFixed(0)}% of ${und.length} line-ups`);
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
