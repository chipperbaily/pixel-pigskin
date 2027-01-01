/* Gameplay #52 BLITZ TELLS + 2ND-HALF PLAN. usage: node v411tl.js <new engine.js> <v4.09 engine.js>
   checks: (1) with TELL_ON / HT_ON off (and #49's ROB_ON=[] / ROT_TRIPS=0) a seeded game repeats exactly (the v4.09 pin was retired in v4.33); (2) tells on real blitzes at the level's rate (L1 vs L10),
   bluffs on coverage snaps, the safety clue about 75% true, the walked-up defender at 1.5 yd and nobody on a teammate; (3) a 1st half that leans on COMEBACKS gives the 2nd-half
   line naming it and a higher counter rate after the half; a deep 1st half gives the deep line and more two-high calls. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/home/claude/w/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.g=g;return E}
function game(E,seed,dfo,def,after,diff){E.newGame({dfo:!!dfo});if(diff)E.S().diff=diff;E.G().rs=seed;if(def)E.hooks.setDef(def);let n=0,rnd=(()=>{let s=seed;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();
 while(E.G().mode!=='over'&&n++<40000){E.bot(rnd);E.step(.033);if(after)after(E)}const G=E.G();return [G.me,G.op,n,G.st.comp,G.st.att,G.st.pyd].join(',')}
const T0=fs.readFileSync(NEW,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */;   /* v4.33: no old engine needed any more */
const T=T0.replace("let TELL_ON=true,HT_ON=true;","let TELL_ON=true,HT_ON=true;globalThis.__tl=()=>({htPlan,pickDef,tnLog,tnLogP,tnSits,tnCtx,G,S,dfBasicId});");
const off=T0.replace("let TELL_ON=true,HT_ON=true;","let TELL_ON=false,HT_ON=false;").replace("let ROB_ON=['lurk','c3','2mrat'],ROT_TRIPS=5;","let ROB_ON=[],ROT_TRIPS=0;").replace("let PERSONALITY=true;","let PERSONALITY=false;");   /* later jobs' switches too */
for(const sd of [20261211,777]){const a=game(load(off),sd),b=game(load(off),sd);ok(a===b,'all off: seed '+sd+' : the same seed twice gives the same game ('+a+') (v4.33: the pin to v4.09 is retired; v4.29 moved the line)')}
{const a=game(load(off),4242,true),b=game(load(off),4242,true);ok(a===b,'all off: DEFENSE ONLY : the same seed twice gives the same game ('+a+') (v4.33: the pin to v4.09 is retired; v4.29 moved the line)')}
/* (2) tell and bluff rates: watch each new snap's set-up */
function rates(def,diff,seeds,adv){let n=0,t=0,b=0,cl=0,up=[],bad=0;for(const sd of seeds){const E=load(T);let last=null;
 game(E,sd,false,def,E2=>{const G=E2.G();if(adv)E2.S().dfx='advanced';E2.hooks.setDef(def);if(G.mode==='presnap'&&G.def&&G.defs&&G.bp!==last&&G.down<4){last=G.bp;n++;const tl=G.tl;if(tl){if(tl.k==='T')t++;else b++;if(tl.clue)cl++;
   if(G.tlD){up.push(G.tlD.x-G.los);for(const e of G.defs)if(e!==G.tlD&&Math.hypot(e.x-G.tlD.x,e.y-G.tlD.y)<1.1)bad++}}}},diff)}
 return{n,t,b,cl,up,bad}}
const S=[1,2,3,4,5,6,7,8];   /* 8 games: 3 gave about 20 bluffs, too few for a 25% share */
const c0L1=rates('c0',1,S),c0L10=rates('c0',10,S),c3L10=rates('c3',10,S),c3L1=rates('c3',1,S),cr=rates('creep',5,S,1);
const pc=(a,b)=>b?Math.round(100*a/b):0;
ok(c0L1.n>30&&Math.abs(pc(c0L1.t,c0L1.n)-85)<=12,'0 BLITZ at L1: a tell on '+pc(c0L1.t,c0L1.n)+'% of '+c0L1.n+' snaps (85%)');
ok(Math.abs(pc(c0L10.t,c0L10.n)-35)<=12,'0 BLITZ at L10: a tell on '+pc(c0L10.t,c0L10.n)+'% of '+c0L10.n+' snaps (35%)');
ok(c0L1.t>0&&Math.abs(pc(c0L1.cl,c0L1.t)-75)<=15,'0 BLITZ (man): the safety clue on '+pc(c0L1.cl,c0L1.t)+'% of tells (75%; 0 BLITZ has no deep safety, so this is the BLITZ card set)');
ok(Math.abs(pc(c3L10.b,c3L10.n)-25)<=10&&c3L10.t===0,'COVER 3 at L10: a bluff on '+pc(c3L10.b,c3L10.n)+'% of '+c3L10.n+' snaps (25%), no real tells');
ok(pc(c3L1.b,c3L1.n)<=12,'COVER 3 at L1: a bluff on '+pc(c3L1.b,c3L1.n)+'% (5%)');
ok(c3L10.b>0&&pc(c3L10.cl,c3L10.b)<=40,'bluffs: the safety walks down on '+pc(c3L10.cl,c3L10.b)+'% (25%: both stay deep 75%)');
ok(cr.n>0&&cr.t===cr.n,'CREEPER always shows it ('+cr.t+' of '+cr.n+')');
const ups=[...c0L1.up,...c3L10.up];ok(ups.length&&ups.every(u=>u>=1.49&&u<=3.01),'the walked-up defender stands '+Math.min(...ups).toFixed(1)+' to '+Math.max(...ups).toFixed(1)+' yd off the ball ('+ups.length+' snaps)');
ok(c0L1.bad+c3L10.bad===0,'nobody walks up onto a teammate');
/* b1 has a deep safety: the clue on man blitzes */
{const r=rates('b1',1,S);ok(r.t>0&&Math.abs(pc(r.cl,r.t)-75)<=15,'COVER 1 BLITZ (man): the safety walks down on '+pc(r.cl,r.t)+'% of tells (75%)')}
/* (3) the 2nd-half plan */
{const E=load(T);E.newGame({});E.S().diff=5;let g=0;const G=E.G();while(G.mode!=='presnap'&&g++<3000){E.bot(()=>.5);E.step(.033)}const X=E.g.__tl();
 G.cnL=[];for(let k=0;k<4;k++)G.cnL.push({s:'o',h:1,pn:'COMEBACKS',y:18,ar:'out'});for(let k=0;k<6;k++)G.cnL.push({s:'o',h:1,pn:'MESH',y:3,ar:'mid'});
 const h=X.htPlan();ok(h&&/COMEBACKS \(72 YD/.test(h.line)&&G.htP==='COMEBACKS','the 2nd-half line: '+(h&&h.line)+(h&&h.try?' TRY: '+h.try:'')+' | fact: '+G.htFact);
 /* the counter rate on a COMEBACKS read, before and after the plan */
 G.dsty='bal';G.me=G.op=0;G.tnO=G.tnO||{};G.down=1;G.fd=G.los+10;const sits=X.tnSits(X.tnCtx());for(let k=0;k<8;k++){X.tnLog(G.tnO,sits,['SHORT']);X.tnLogP(G.tnO,sits,'COMEBACKS')}
 const L=['c1','c2m','lurk','banjo'],N=20000,rate=p=>{G.htP=p;let k=0;for(let i=0;i<N;i++){const d=X.pickDef();if(L.includes(d.card||d.id))k++}return k/N};
 const a=rate(null),b=rate('COMEBACKS');ok(b>a+.02,'COMEBACKS counters: '+Math.round(a*100)+'% before the plan, '+Math.round(b*100)+'% after');
 G.tnO={}; G.cnL=[];for(let k=0;k<4;k++)G.cnL.push({s:'o',h:1,pn:'X',y:22,ar:'deep'});G.cnL.push({s:'o',h:1,pn:'Y',y:4,ar:'run'});const h2=X.htPlan();ok(h2&&/SAFETY HELP DEEP/.test(h2.line)&&G.htA==='deep','deep 1st half: '+(h2&&h2.line)+' TRY: '+(h2&&h2.try));
 G.tnO={};const two=p=>{G.htA=p;let k=0;for(let i=0;i<N;i++){const d=X.pickDef();if((d.hi|0)>=2)k++}return k/N};const t0=two(null),t1=two('deep');ok(t1>t0,'two-high calls: '+Math.round(t0*100)+'% before, '+Math.round(t1*100)+'% after');
 G.cnL=[{s:'o',h:1,pn:'MESH',y:4,ar:'mid'}];ok(X.htPlan()===null,'nothing stood out: no plan line')}
/* a whole game through HALF: the line rides on tnl / tryl */
{let seen=null,tried=0;for(const sd of [5,6,7,8]){const E=load(T);E.on('HALF',d=>{seen=seen||d.tnl;d.cont()});game(E,sd,false,null,null,5);tried++}
 console.log('     (halftime lines in '+tried+' bot games: '+(seen||'none stood out')+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
