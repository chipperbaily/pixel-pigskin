/* v5.80 (#465, #466, Gameplay) GRIDIRON KICKOFFS AND KICKOFF RETURNS through the pack (pack 30+). Node only, about 40 s.
   node v580ko.js <built engine.js> <pack engine.js>
   With KICKS AUTO (kickNow, nothing to watch) and MANUAL (the bots kick and return through INP.kick), 8 GRIDIRON games each:
   1 every game reaches a final; 2 both kinds happen (my kickoff, their kickoff to me);
   3 after my kickoff their drive starts at 100 - x; after theirs my drive starts at x;
   4 every touchdown or field goal (not in overtime, not as time ran out) is followed by a kickoff; so are the opening kick and the 2nd half;
   5 on AUTO no kickoff waits on the kick screen; 6 drives after kickoffs start near the NFL's 30, not PIXEL's 25 every time (MANUAL: the bot's returner only runs
     straight, which PC engine measured at about the 26, so its bar is 25.5);
   7 a missed field goal of theirs is not played as a punt return. A pack before 30: SKIP. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
if((+P0.pack||0)<30){console.log('SKIP: pack '+P0.pack+' has no kickoffs (30+)');process.exit(0)}
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const SRC=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__x={PEN,G:()=>G};{const q=oppDrive;oppDrive=function(st,c){(root.__od=root.__od||[]).push({st:st,t:G.clock});return q.apply(this,arguments)};const q2=simOpp;simOpp=function(){const s=q2.apply(this,arguments);(root.__sd=root.__sd||[]).push(s);return s}}kicksAuto=()=>root.__auto;root.PPENGINE={');
function game(seed,auto){globalThis.PPNEW=P0;const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={__auto:auto};
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(){}},g);
 return run(g,M)}
function run(g,M){const E=g.PPENGINE,X=g.__x;let n=0,lastK=null,ev=[],waitKo=0,pendMe=null,pendOpp=null,meStarts=[],oppStarts=[],koW=0,odN=0;
 E.newGame({eng:'new'});
 while(E.G().mode!=='over'&&n++<150000){const G=E.G();
  const inKo=G.mode==='kickaim'&&G.ka&&(G.ka.type==='ko'||G.ka.type==='koret');if(inKo){koW++;if(g.__auto)waitKo++}
  if(!(g.__auto&&G.mode==='kickaim'))E.bot(M.random);E.step(.033);const K=X.PEN.kick;
  if(K&&K!==lastK){lastK=K;if(K.kind==='ko'||K.kind==='koret'){ev.push({k:K.kind,x:Math.round(K.x),td:!!K.td,clock:G.clock});if(!K.td){if(K.kind==='ko')pendOpp=Math.max(1,Math.min(99,100-Math.round(K.x)));else pendMe=Math.max(1,Math.min(99,Math.round(K.x)))}}}
  const od=g.__od||[];if(od.length>odN){for(let i=odN;i<od.length;i++){if(pendOpp!=null){oppStarts.push([od[i].st,pendOpp]);pendOpp=null}}odN=od.length}
  if(pendMe!=null&&G.mode==='presnap'&&G.poss==='me'){meStarts.push([G.los,pendMe]);pendMe=null}}
 const G=E.G();return{over:G.mode==='over',ev,meStarts,oppStarts,waitKo,koW,G,sd:g.__sd||[],PEN:X.PEN}}
for(const auto of[true,false]){const tag=auto?'AUTO':'MANUAL';let over=0,ko=0,kr=0,mS=[],oS=[],wait=0,koW=0,tdK=0,starts=[],err=0,fb=0,scoreN=0,expect=0;
 for(let i=1;i<=8;i++){const r=game(i*7919+(auto?0:13),auto);if(r.over)over++;ko+=r.ev.filter(e=>e.k==='ko').length;kr+=r.ev.filter(e=>e.k==='koret').length;
  mS.push(...r.meStarts);oS.push(...r.oppStarts);wait+=r.waitKo;koW+=r.koW;tdK+=r.ev.filter(e=>e.td).length;err+=r.PEN.err|0;fb+=r.PEN.fb|0;
  starts.push(...r.meStarts.map(a=>a[0]),...r.oppStarts.map(a=>a[0]));
  /* expected kickoffs: the opening kick and the 2nd half, plus every score (both teams' TDs and FGs) not in overtime; minus those after which time ran out */
  const st=r.G.st,os=r.G.ost;scoreN+=2+(st.ptd|0)+(st.rtd|0)+(st.fg?st.fg[0]:0)+(os.td|0)+(os.fg|0)}
 ok(over===8,tag+': 8 of 8 games reach a final ('+over+')');
 ok(ko>5&&kr>5,tag+': both kinds: '+ko+' kickoffs of mine, '+kr+' of theirs returned by me');
 ok(oS.length>0&&oS.every(a=>a[0]===a[1]),tag+': after my kickoff their drive starts at 100 - x ('+oS.filter(a=>a[0]===a[1]).length+' of '+oS.length+')');
 ok(mS.length>0&&mS.every(a=>a[0]===a[1]),tag+': after their kickoff my drive starts at x ('+mS.filter(a=>a[0]===a[1]).length+' of '+mS.length+')');
 ok(ko+kr>=scoreN*0.85&&ko+kr<=scoreN+2,tag+': kickoffs '+(ko+kr)+' for '+scoreN+' kickoff moments (opening, 2nd half, scores; a few fall at the end of a half)');
 if(auto)ok(wait===0,tag+': no kickoff waited on the kick screen ('+wait+' frames)');else ok(koW>0,tag+': MANUAL kickoffs were played on the kick screen ('+koW+' frames)');
 const av=starts.reduce((a,b)=>a+b,0)/Math.max(1,starts.length),n25=starts.filter(x=>x===25).length;
 ok(av>(auto?27:25.5)&&av<34&&n25<starts.length*.3,tag+': drives after kickoffs start at '+av.toFixed(1)+' on average ('+n25+' of '+starts.length+' at the 25)');
 ok(err===0,tag+': no pack errors ('+err+'), fallbacks '+fb);
 console.log('     NOTE '+tag+': return touchdowns '+tdK)}
/* 7 their missed field goal: a missed FG (kind pt, sub fgm) must not become a pack punt return */
{let miss=0,asRet=0;for(let i=1;i<=6;i++){globalThis.PPNEW=P0;const M=Object.create(Math);let s=i*104729;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={__auto:true};
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE,X=g.__x;E.newGame({eng:'new'});let n=0,lastK=null,sdN=0,wantNo=false;
 while(E.G().mode!=='over'&&n++<150000){const G=E.G();if(G.mode!=='kickaim')E.bot(M.random);E.step(.033);const sd=g.__sd||[];if(sd.length>sdN){const d=sd[sd.length-1];sdN=sd.length;if(d.sub==='fgm'){miss++;wantNo=true}else wantNo=false}
  const K=X.PEN.kick;if(K&&K!==lastK){lastK=K;if(K.kind==='puntret'&&wantNo)asRet++}if(G.mode==='presnap'&&G.poss==='me')wantNo=false}}
 ok(asRet===0,'7 their missed field goals are not played as punt returns ('+asRet+' of '+miss+' misses)')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);
