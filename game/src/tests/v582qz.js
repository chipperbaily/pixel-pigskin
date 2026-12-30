/* v5.82 (#523, Gameplay) READ THE COVERAGE. Node only, about 1 min. node v582qz.js <built engine.js with qz.js> <pack engine.js>
   1 every round of steps 1-3: four different choices, the answer among them, the answer = the defense's own family;
   2 THE THROW IS RIGHT ON FRESH SEEDS: every round's play against its defense on PIXEL at level 5, each receiver thrown to at 1.6 s (200 snaps each, interceptions counted, seeds the
     table didn't use): the round's receiver is the best one (the margin is printed);
   3 nameIt / pickThrow say right and wrong, with a why line; 4 the best streak is kept. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;globalThis.PPNEW=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]},key:()=>null,length:0};
let SRC=fs.readFileSync(PHONE,'utf8');if(!SRC.includes('const QZ=(()=>{'))SRC=SRC.replace('root.PPENGINE={',()=>fs.readFileSync(require('path').join(__dirname,'..','qz.js'),'utf8')+'\nroot.PPENGINE={');   /* the quiz is a page file, not in engine.js: put it in for this test */
if(!SRC.includes('const QZ=(()=>{')){console.log('FAIL qz.js is not in this engine');process.exit(1)}
const S2=SRC.replace('function pickDef(){','function pickDef(){if(root.__fd){const d=DEFD.find(x=>x.id===root.__fd);if(d)return d}').replace('root.PPENGINE={','root.__q={QZ,S:()=>S,G:()=>G,cdSet:i=>cdSet(i)};root.PPENGINE={');
const g0={};new Function('Math','console','globalThis',S2)(Math,{log(){},warn(){},error(){}},g0);g0.PPENGINE.newGame({eng:null});const QZ=g0.__q.QZ;
/* 1 */
const rounds=[];for(const st of[1,2,3]){const n=QZ.round(st,0).of;let good=0;for(let i=0;i<n;i++){const r=QZ.round(st,i);rounds.push(r);const c=r.name.choices;if(c.length===4&&new Set(c).size===4&&c.includes(r.name.answer)&&r.name.answer===QZ.fam(r.def.id))good++}
 ok(good===n,'1 step '+st+': '+good+' of '+n+' rounds have four choices with the right answer ('+QZ.labels(st).join(', ')+')')}
/* 2 */
const T=new Map();for(const r of rounds)if(r.throw)T.set(r.def.id+'|'+r.throw.play,r);let held=0,tot=0,T1=0;const miss=[];
for(const[k,r]of T){const[df,pl]=k.split('|');const g={__fd:df};let s=(pl.length*131+df.length*17+977)>>>0;const M=Object.create(Math);M.random=()=>{s=(s*48271+3)%2147483647;return s/2147483647};
 new Function('Math','console','globalThis',S2)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE,Q=g.__q;E.newGame({eng:null});Q.S().diff=5;const pi=Q.S().plays.findIndex(p=>p.name===pl);
 const res=[[],[],[],[],[]];let cur=null,k2=0,n=0,t0=0,l0=25;E.on('PLAY_END',d=>{if(cur!==null){res[cur].push(d.kind==='int'||d.kind==='pick6'?-45:d.kind==='sack'?-7:+d.gain||0);cur=null}});
 E.on('TURNOVER',d=>{if(cur!==null&&d&&(d.kind==='int'||d.kind==='pick6')){res[cur].push(-45);cur=null}});E.on('TOUCHDOWN',()=>{if(cur!==null){res[cur].push(100-l0);cur=null}});   /* v5.89: PLAY_END never comes for these two, so the old test dropped them */
 while(k2<1000&&n++<400000){const G=E.G();if(G.mode==='over'){E.newGame({eng:null});Q.S().diff=5;continue}
  if(G.mode==='presnap'&&G.poss==='me'){if(G.down>=4||G.pat){E.bot(M.random);E.step(.033);continue}Q.cdSet(pi);G.flip=false;const tg=k2%5;l0=G.los;E.INP.snap('pass');t0=0;E.step(.033);if(E.G().mode==='live'){cur=tg;k2++}continue}
  if(G.mode==='live'&&cur!==null&&G.poss==='me'){t0+=.033;if(t0>=1.6&&!G.thrown&&G.recs&&G.recs[cur]){E.INP.throw(G.recs[cur]);G.thrown=1}}
  if(G.mode!=='live')E.bot(M.random);E.step(.033);if(E.G().mode!=='live')E.G().thrown=0}
 const av=res.map(a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:-99),b=r.throw.slot,second=Math.max(...av.filter((v,i)=>i!==b));tot++;if(av[b]-second>=1)T1++;
 if(av[b]>second)held++;else miss.push(pl+' vs '+df+': '+QZ.SLOT[b]+' '+av[b].toFixed(1)+', next '+second.toFixed(1))}
ok(held>=tot-2,'2 fresh seeds: the round\'s receiver is the best one in '+held+' of '+tot+' plays ('+T1+' by 1 yd a throw or more)'+(miss.length?' (not: '+miss.join('; ')+')':''));
/* 2b the right man is spread: nobody is right in more than half of a step's throws; a play not in the book is left out */
{const c=[1,2,3].map(st=>{const h=[0,0,0,0,0];let n=0;for(const r of rounds)if(r.step===st&&r.throw){h[r.throw.slot]++;n++}return{st,h,n}});ok(c.every(x=>x.n>=5&&Math.max(...x.h)<=x.n/2),'2b right man by step (WR1 WR2 WR3 RB TE): '+c.map(x=>x.st+': '+x.h.join(' ')).join(', '));
 const P=g0.__q.S(),k=P.plays;P.plays=k.filter(p=>p.name!=='WIDE CROSS');const n=QZ.round(3,0).of;let seen=0;for(let i=0;i<n;i++){const r=QZ.round(3,i);if(r.throw&&r.throw.play==='WIDE CROSS')seen++}P.plays=k;ok(seen===0&&n>=14,'2b a play not in the book is never asked')}
/* 3 */
{const B=rounds.filter(x=>x.name.answer==='BLITZ'),two=['c0','b1'],g=B.filter(r=>{const m=QZ.nameIt(r,'MAN'),b=QZ.nameIt(r,'BLITZ'),want=two.includes(r.def.id);return b.right&&b.as==='BLITZ'&&m.right===want&&(want?m.as==='MAN, and a BLITZ'&&/^Right: MAN, and a BLITZ\. Every receiver has a man on him/.test(m.why):/^It was BLITZ/.test(m.why))&&!QZ.nameIt(r,'2-MAN').right});
 const N=rounds.filter(x=>x.name.answer!=='BLITZ'&&x.name.answer!=='MAN');ok(B.length&&g.length===B.length&&N.every(r=>!QZ.nameIt(r,'MAN').right),'3 MAN is right too against 0 BLITZ and COVER 1 BLITZ, not against a zone blitz or a zone ('+B.map(r=>r.def.id).join(' ')+')')}
{const r=rounds.find(x=>x.throw);const a=QZ.nameIt(r,r.name.answer),w=QZ.nameIt(r,r.name.choices.find(c=>c!==r.name.answer)),p=QZ.pickThrow(r,r.throw.slot),q=QZ.pickThrow(r,(r.throw.slot+1)%5);
 ok(a.right&&!w.right&&p.right&&!q.right&&[a,w,p,q].every(x=>x.why.length>20),'3 right and wrong both answered, with a why: "'+w.why+'" / "'+q.why+'"')}
/* 4 */
ok(QZ.streak()===0&&QZ.streak(4)===4&&QZ.streak(2)===4&&QZ.streak()===4,'4 the best streak is kept (4, then 2 keeps 4)');
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
