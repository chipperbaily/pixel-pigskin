/* Gameplay #66 DOUBLE MOVES + new library plays. usage: node v418dm.js <new engine.js> <v4.17 engine.js>
   checks: (1) seeded games (and DEFENSE ONLY) identical to v4.17: the bite rolls only on the new routes, and the new plays are not in the computer's picks;
   (2) the three routes' paths; (3) SLUGGO vs COVER 1: some man defenders bite (toward the fake, then recover), from G.rs (the same seed gives the same bites), more at L1 than L10;
   DM_ON=false: no bites; zone: no bites; (4) the library: the six plays, libv 13, in the book by name, not in NFLR; read order puts a deep double move first. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/home/claude/w2/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.g=g;return E}
function game(E,seed,dfo){E.newGame({dfo:!!dfo});E.G().rs=seed;let n=0,rnd=(()=>{let s=seed;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();
 while(E.G().mode!=='over'&&n++<40000){E.bot(rnd);E.step(.033)}const G=E.G();return [G.me,G.op,n,G.st.comp,G.st.att,G.st.pyd].join(',')}
const T0=fs.readFileSync(NEW,'utf8'),O=fs.readFileSync(OLD,'utf8');
const T=T0.replace("let DM_ON=true;","let DM_ON=true;globalThis.__dm=()=>({setOn:v=>{DM_ON=v},NFLR,readOrder,G,S});");
for(const sd of [20261211,777,31]){const a=game(load(T0),sd),b=game(load(O),sd);ok(a===b,'seed '+sd+' identical to v4.17 ('+a+')')}
{const a=game(load(T0),4242,true),b=game(load(O),4242,true);ok(a===b,'DEFENSE ONLY identical to v4.17 ('+a+')')}
const E=load(T),H=E.hooks,X=()=>E.g.__dm();
/* (2) paths, from a receiver at x 0, y 5 (outside = toward y 0, o=-1) */
{const P=t=>H.routePath({t,d:22,f:0},0,5).pts.map(q=>[+q.x.toFixed(2),+q.y.toFixed(2)].join(',')).join(' ');
 ok(P('sluggo')==='2,5 4.5,6.6 26.5,5','sluggo: '+P('sluggo'));ok(P('stgo')==='5,5 4.3,5 26.3,5','stgo: '+P('stgo'));ok(P('outup')==='5,5 5.5,2 27.5,2','outup: '+P('outup'));
 ok(['sluggo','stgo','outup'].every(t=>H.routePath({t,d:22,f:0},0,5).cont),'all three keep going at the end, like a go')}
/* (4) library */
{E.newGame({});const S=E.S(),lib=H.NFLC.map(q=>q.name),six=['SLUGGO','STUTTER GO','OUT AND UP','INSIDE ZONE','STRETCH','HAIL MARY'];
 ok(six.every(n=>lib.includes(n)),'the six plays are in the library');ok((S.libv|0)>=13,'libv '+S.libv);const bk=H.pbList().map(q=>q.name);ok(six.every(n=>bk.includes(n)),'the book has them by name');
 ok(!X().NFLR.some(q=>six.includes(q.name)),'none is in the computer\'s picks (NFLR)');
 const ro=X().readOrder(H.NFLC.find(q=>q.name==='SLUGGO'));const f=H.NFLC.find(q=>q.name==='SLUGGO').p[ro.list[0].i];ok(f.t==='sluggo','SLUGGO read #1 is a sluggo ('+ro.list.map(e=>H.NFLC.find(q=>q.name==='SLUGGO').p[e.i].t).join(' > ')+')');
 ok(H.NFLC.find(q=>q.run&&q.run.k==='dive').name==='DIVE'&&H.NFLC.find(q=>q.run&&q.run.k==='toss').name==='TOSS','DIVE and TOSS stay the first dive / toss (the computer\'s run lookups)')}
/* (3) the bite: snaps of a play vs a forced defense */
function snaps(name,def,lv,N,seed,on){const E=load(T),H=E.hooks;E.newGame({});E.S().diff=lv;E.G().rs=seed;if(on===false)E.g.__dm().setOn(false);let n=0,b=0,rolls=0,moved=[],k=0;const G=E.G(),S=E.S();
 while(n<N&&k++<200000&&G.mode!=='over'){H.setDef(def);
  if(G.mode==='presnap'&&G.down<4){const i=H.pbList().findIndex(q=>q.name===name);S.call=i;H.applyCall();E.INP.snap('pass');n++;let bit=null,x0=null,t=0;
   while(G.mode==='live'&&t<4){E.step(.033);t+=.033;const p=G.play;if(p&&p.bt){rolls=Math.max(rolls,0);if(p.bites&&p.bites.length&&!bit){bit=p.bites[0];x0={x:bit.x,y:bit.y,t:p.t}}}
    if(bit&&x0&&p&&p.t>x0.t+.3&&!x0.d){x0.d=1;moved.push(Math.hypot(bit.x-x0.x,bit.y-x0.y))}if(p&&p.t>3&&p.phase==='back')E.INP.throw(G.recs[2])}
   if(G.play)rolls+=G.play.dmR|0;if(bit)b++}
  else E.bot(()=>.5);E.step(.033)}
 return{n,b,rolls,moved}}
{const a=snaps('SLUGGO','c1',1,40,7),a2=snaps('SLUGGO','c1',1,40,7),z=snaps('SLUGGO','c10',10,40,7),off=snaps('SLUGGO','c1',1,40,7,false),zone=snaps('SLUGGO','c3',1,40,7),st=snaps('STUTTER GO','c1',1,40,7),ou=snaps('OUT AND UP','c1',1,40,7);
 ok(a.n>=20&&a.b>=2&&a.rolls>a.b,'SLUGGO vs COVER 1 at L1: a bite on '+a.b+' of '+a.n+' snaps ('+a.rolls+' rolls)');
 ok(a.b===a2.b&&a.rolls===a2.rolls,'the same seed gives the same bites');
 ok(a.moved.length&&Math.max(...a.moved)>1.5,'a biting defender drives toward the fake ('+a.moved.slice(0,4).map(v=>v.toFixed(1)).join(', ')+' yd in 0.3 s)');
 ok(off.b===0&&off.rolls===0,'DM_ON off: no bites ('+off.rolls+' rolls)');ok(zone.b===0,'COVER 3 (zone): no bites');
 ok(st.b>0&&ou.b>0,'STUTTER GO '+st.b+' and OUT AND UP '+ou.b+' bites of 40 (multipliers x0.7 / x1.3)')}
{const R=(lv)=>[11,12,13,14].map(s=>snaps('SLUGGO','c1',lv,40,s)).reduce((a,o)=>({b:a.b+o.b,rolls:a.rolls+o.rolls}),{b:0,rolls:0}),r1=R(1),r10=R(10);ok(r1.b/Math.max(1,r1.rolls)>r10.b/Math.max(1,r10.rolls),'bite rate per roll: L1 '+Math.round(100*r1.b/Math.max(1,r1.rolls))+'% ('+r1.rolls+' rolls), L10 '+Math.round(100*r10.b/Math.max(1,r10.rolls))+'% ('+r10.rolls+') (45% / 25% + setup)')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
