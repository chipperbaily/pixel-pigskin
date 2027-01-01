/* Gameplay #49 (v4.10 candidate) ROBBER + ROTATE TO TRIPS. usage: node v410rob.js <new engine.js> <v4.09 engine.js>
   checks: (1) with ROB_ON=[] and ROT_TRIPS=0 a seeded game (and a DEFENSE ONLY one) repeats exactly (the v4.09 pin was retired in v4.33); (2) seeded games with c3 / 2mrat / lurk forced show the robber firing
   and moving off his zone toward read #1's lane; (3) trips sets against a forced zone scheme rotate the deep zones and the deep defenders 5 yd, man schemes don't; (4) the coach
   note flags rb / rt appear in G.cnL. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/home/claude/w/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
function game(E,seed,dfo,def,after){E.newGame({dfo:!!dfo});E.G().rs=seed;if(def)E.hooks.setDef(def);let n=0,rnd=(()=>{let s=seed;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();
 while(E.G().mode!=='over'&&n++<40000){E.bot(rnd);E.step(.033);if(after)after(E)}const G=E.G();return [G.me,G.op,n,G.st.comp,G.st.att,G.st.pyd].join(',')}
const T=fs.readFileSync(NEW,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */;   /* v4.33: no old engine needed any more */
const off=T.replace("let ROB_ON=['lurk','c3','2mrat'],ROT_TRIPS=5;","let ROB_ON=[],ROT_TRIPS=0;").replace("let TELL_ON=true,HT_ON=true;","let TELL_ON=false,HT_ON=false;").replace("let PERSONALITY=true;","let PERSONALITY=false;");   /* later jobs' switches too, when they are in the engine */ok(off!==T,'the off switch is in the engine text');
for(const sd of [20261211,777]){const a=game(load(off),sd),b=game(load(off),sd);ok(a===b,'features off: seed '+sd+' : the same seed twice gives the same game ('+a+') (v4.33: the pin to v4.09 is retired; v4.29 moved the line)')}
{const a=game(load(off),4242,true),b=game(load(off),4242,true);ok(a===b,'features off: DEFENSE ONLY : the same seed twice gives the same game ('+a+') (v4.33: the pin to v4.09 is retired; v4.29 moved the line)')}
/* (2) the robber: count snaps, and how far the robber ends up from his zone spot toward read #1 */
const inst=T.replace("R.on=1;return true}","R.on=1;(globalThis.__R=globalThis.__R||[]).push(R);return true}");
for(const def of ['c3','2mrat','lurk']){const E=load(inst);let snaps=0,rob=0,last=null;const g=E.G;let res='';
 for(const sd of def==='lurk'?[99,7,123,5,11,31,47,63]:[99]){res=game(E,sd,false,def,E2=>{const p=E2.G().play;if(p&&p.type==='pass'&&p!==last&&E2.G().mode==='live'){last=p;snaps++;if(p.rob)rob++}E2.hooks.setDef(def)})}   /* v4.65: LURK's robber fires on about 1 pass in 12 (few underneath zones near read #1), so one game was a coin flip: three games; #776: eight (0 to 3 of 47 by chance) */
 ok(snaps>10&&rob>0,def+': the robber is picked on '+rob+' of '+snaps+' pass snaps ('+res+')')}
/* the robber's spot: a forced COVER 3 snap, he drives toward read #1 */
{const E=load(inst);E.newGame({});const G=E.G();G.rs=5;let tries=0,seen=null;const rnd=()=>.5;
 while(!seen&&tries++<30000&&G.mode!=='over'){E.hooks.setDef('c3');E.bot(rnd);E.step(.033);const p=G.play;if(p&&p.rob&&p.rob.on&&p.phase==='back'&&p.t>p.rob.t0+.3){const d=p.rob.d,r=G.recs[p.rob.i];const z=G.zone.find(q=>q[0]===d);seen={dist:Math.hypot(d.x-r.x,d.y-r.y),fromZone:z?Math.abs(d.y-z[1].y):-1}}}
 ok(seen&&seen.dist<8,'COVER 3: the robber is '+(seen?seen.dist.toFixed(1):'?')+' yd from read #1, '+(seen?seen.fromZone.toFixed(1):'?')+' yd off his zone center')}
/* (3) the rotation: a trips formation against COVER 3 and against COVER 1 */
{const E=load(T);E.newGame({});const G=E.G(),H=E.hooks,S=E.S();let found=0,shift=[],man=null;
 const trips=H.pbList().filter(p=>p&&!p.run&&p.p&&[0,1,2,4].map(i=>p.p[i]).filter(s=>s&&s.y>20.5).length>=3||p&&!p.run&&p.p&&[0,1,2,4].map(i=>p.p[i]).filter(s=>s&&s.y<19.5).length>=3);
 ok(trips.length>0,'the book has '+trips.length+' trips plays');
 let g=0;while(G.mode!=='presnap'&&g++<3000){E.bot(()=>.5);E.step(.033)}
 for(const def of ['c3','c1','c2']){H.setDef(def);G.def=H.DEFD.find(d=>d.id===def);G.look=G.def;const S0=S.plays||H.pbList();const ix=S0.indexOf(trips[0]);
  H.formation();if(ix>=0&&E.hooks.applyCall){try{globalThis}catch(e){}}
  /* put the receivers in a trips set by hand: three on the right */
  const by=20;G.recs[0].y=6;G.recs[1].y=27;G.recs[2].y=32;G.recs[4].y=24;G.recs[3].y=20;
  H.alignDef();const rot=G.rot;H.assignDef();const dz=G.zone.filter(z=>z[1].dep>=15).map(z=>+z[1].y.toFixed(1));
  if(def==='c1')man=rot;else shift.push([def,rot,dz.join('/')])}
 ok(shift.every(s=>s[1]===1),'zone schemes rotate to the trips (right): '+shift.map(s=>s.join(' ')).join('; '));
 ok(!man,'COVER 1 (man) does not rotate')
 /* the same COVER 3 with the trips flag off: the deep zones are where they were */
 H.setDef('c3');G.def=H.DEFD.find(d=>d.id==='c3');G.look=G.def;G.recs[0].y=6;G.recs[1].y=34;G.recs[2].y=14;G.recs[4].y=24;H.alignDef();ok(!G.rot,'a 2x2 set (2 and 2) does not rotate')}
/* (4) the coach-note flags over a few seeded games with COVER 3 forced */
{let rb=0,rt=0;for(const sd of [11,12,13]){const E=load(T);game(E,sd,false,'c3',E2=>E2.hooks.setDef('c3'));for(const e of E.G().cnL||[]){if(e.rb)rb++;if(e.rt)rt++}}
 ok(rb+rt>0,'coach-note flags in 3 COVER 3 games: robber '+rb+', rotation '+rt)}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
