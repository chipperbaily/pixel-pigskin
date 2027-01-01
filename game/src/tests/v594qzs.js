/* v5.93 (#589, Gameplay) READ THE COVERAGE ON GRIDIRON. Node only, about 4 min. node v594qzs.js <built engine.js> <pack engine.js> [line-ups a play, 120] [seed]
   1 every round of steps 1-3 on GRIDIRON: four different choices, the answer among them; PIXEL's rounds (no engine given) are its own;
   2 THE THROW IS RIGHT ON FRESH SEEDS: the phone lines the play up against that defense (its own looks and disguises), then the same line-up is played once for each receiver through the pack, SIM, level 5, thrown at
     2.1 s (an interception = -45, a sack = -7): the round's man is the best one (one or two of the 26 may miss by chance: 120 throws are still noisy);
     COVER 3 SKY and COVER 4 SOLO are often swapped for their plain versions in a game (the quiz turns that off), so those plays get about 45 line-ups: 30 are enough here;
   3 the right man is spread. */
const fs=require('fs'),path=require('path');const[,,PHONE,PACK,NN,SEED]=process.argv,N=+NN||120,P0=require(path.resolve(PACK));let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
let T=fs.readFileSync(PHONE,'utf8');T=T.replace(/const QZ=\(\(\)=>\{[\s\S]*?SLOT\}\}\)\(\);/,'');T=T.replace('root.PPENGINE={',()=>fs.readFileSync(path.join(__dirname,'..','qz.js'),'utf8')+'\nroot.__x={QZ,S:()=>S,setDiff:v=>{S.diff=v},setDef:id=>{DEFFORCE=id||null},cd:i=>cdSet(i),su:()=>penSetupFor(),ri:i=>penRi(i)};root.PPENGINE={');
const h=t=>{let a=2166136261;for(const c of t)a=Math.imul(a^c.charCodeAt(0),16777619);return a>>>0},boot=M=>{globalThis.PPNEW=P0;const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);g.PPENGINE.newGame({eng:'new'});return g};
const QZ=boot(Math).__x.QZ,rounds=[];
for(const st of[1,2,3]){const n=QZ.round(st,0,'new').of;let good=0;for(let i=0;i<n;i++){const r=QZ.round(st,i,'new'),c=r.name.choices;rounds.push(r);if(r.throw&&c.length===4&&new Set(c).size===4&&c.includes(r.name.answer)&&r.name.answer===QZ.fam(r.def.id))good++}
 ok(good===n,'1 step '+st+': '+good+' of '+n+' GRIDIRON rounds have four choices, the right answer and a throw')}
{const a=QZ.round(3,0).throw,b=QZ.round(3,0,'new').throw;ok(a&&b&&a.play+a.slot!==b.play+b.slot,'1 PIXEL and GRIDIRON have their own rounds ('+QZ.round(3,0).of+', '+QZ.round(3,0,'new').of+')')}
const U=new Map();for(const r of rounds)U.set(r.def.id+'|'+r.throw.play,r);let held=0,wr=0;const miss=[];
for(const[k,r]of U){const[df,pl]=k.split('|');let s=(h(k+'|'+(SEED||'v594'))%2147483646)+1;const M=Object.create(Math);M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};
 const g=boot(M),E=g.PPENGINE,X=g.__x;X.S().dfx='advanced';X.setDiff(5);X.setDef(df);const pi=X.S().plays.findIndex(p=>p.name===pl),res=[0,0,0,0,0];let n=0,c=0;
 while(n<N&&c++<200000){const G=E.G();if(G.mode==='over'){E.newGame({eng:'new'});X.setDiff(5);X.setDef(df);continue}if(!(G.mode==='presnap'&&G.poss==='me'&&!G.pat)){E.bot(M.random);E.step(.033);continue}
  const st=E.state();st.los=20+Math.floor(M.random()*45);st.fd=st.los+10;st.down=1;E.load(st);X.cd(pi);const su=X.su();if(!su||su.call.name!==pl||su.def.id!==df){wr++;E.bot(M.random);E.step(.033);continue}if(su&&su.call.name===pl&&su.def.id===df){su.learn=null;su.style='sim';su.opts=Object.assign({},su.opts||{},{style:'sim'});su.moment.seed=Math.floor(M.random()*4294967295);
   for(let q=0;q<5;q++){const p=P0.play(JSON.parse(JSON.stringify(su)),{});p.step(1/60,[{t:'SNAP'}]);let i=0,th=0;while(!p.done()&&i++<1500){const a=[];if(!th&&p.state.t>=2.1){a.push({t:'THROW',target:X.ri(q)});th=1}p.step(1/60,a)}const e=(p.result().eng)||{};res[q]+=/^INTERCEPT/.test(e.outcome)?-45:e.outcome==='SACKED'?-7:+e.yds||0}n++}
  E.bot(M.random);E.step(.033);let z=0;while(E.G().mode==='presnap'&&z++<200){E.bot(M.random);E.step(.033)}}
 const b=r.throw.slot,sec=Math.max(...res.filter((v,i)=>i!==b));if(n>=Math.min(N,30)&&res[b]>sec)held++;else miss.push(pl+' vs '+df+' '+QZ.SLOT[b]+' '+(res[b]/n).toFixed(1)+', next '+(sec/n).toFixed(1)+' ('+n+' line-ups)')}
ok(held>=U.size-2,'2 fresh seeds: the right man is the best one in '+held+' of '+U.size+' plays'+(miss.length?' (not: '+miss.join('; ')+')':''));
const cs=[1,2,3].map(st=>{const a=[0,0,0,0,0];for(const r of rounds.slice(st===1?0:st===2?QZ.round(1,0,'new').of:QZ.round(1,0,'new').of+QZ.round(2,0,'new').of).slice(0,QZ.round(st,0,'new').of))a[r.throw.slot]++;return a});
ok(cs.every(a=>Math.max(...a)<=a.reduce((x,y)=>x+y)/2),'3 right man by step (WR1 WR2 WR3 RB TE): '+cs.map((a,i)=>(i+1)+': '+a.join(' ')).join(' · '));
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
