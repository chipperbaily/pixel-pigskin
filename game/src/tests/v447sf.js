/* Gameplay #117 SMASH + FLOOD READS and #118 (DBL WING DEEP out of CHK_PLAYS). usage: node v447sf.js [engine.js] [engine before]
   SMASH vs COVER 2: the corner ends shallower than drawn; vs COVER 3: unchanged. FLOOD's out vs COVER 3: sitHot, stops ~5 yd out; vs COVER 1: unchanged.
   DBL WING DEEP: nobody checks. SF_ON false (and DBL WING DEEP back in) = the engine before on 2 seeds. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng447a.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(t){const M=Object.create(Math);let s=3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',t)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
const T=fs.readFileSync(NEW,'utf8');
function run(t,defName,playName){const E=load(t),H=E.hooks;E.newGame({});const G=E.G(),S=E.S();const D=H.DEFD.find(d=>d.name===defName);H.setDef(D.id);
 let k=0;while(G.mode!=='presnap'&&k++<4000){E.bot(()=>.5);E.step(.033)}
 S.call=H.pbList().findIndex(q=>q.name===playName);H.applyCall();G.look=G.def;const st=G.recs.map(r=>({route:r.route,rd:r.rd,y0:r.y}));const drawn=G.recs.map(r=>r.path.map(p=>[p.x,p.y]));E.INP.snap('pass');(G.rush||[]).concat(G.dl||[]).forEach(d=>d.wait=99);   /* test only: no rush, so the QB is never sacked before the breaks */
 for(let t=0;t<3.5&&G.mode==='live';t+=.033)E.step(.033);
 return{st,drawn,rec:G.recs.map(r=>({route:r.route,sfBr:r.sfBr,sitHot:r.sitHot,chkBr:r.chkBr,path:r.path.map(p=>[p.x,p.y]),x:r.x,y:r.y}))}}
const L=load(T),names=L.hooks.NFLC.map(p=>p.name);ok(['SMASH','SPREAD SPOT','TRIPS SNAG','FLOOD','TRIPS FLOOD','SAIL','BUNCH CORNER'].every(n=>names.includes(n)),'the 7 SMASH / FLOOD family plays are in the library');
{const a=run(T,'COVER 2','SMASH'),b=run(T,'COVER 3','SMASH');const ci=a.st.findIndex(s=>s.route==='corner');
 const ea=a.rec[ci].path[a.rec[ci].path.length-1],ed=a.drawn[ci][a.drawn[ci].length-1];
 ok(ci>=0&&a.rec[ci].sfBr==='flatcorner','SMASH vs COVER 2: the corner (receiver '+ci+') flattens');
 ok(ci>=0&&!b.rec[ci].sfBr,'SMASH vs COVER 3: the corner runs as drawn')}
for(const pn of['FLOOD','SAIL','TRIPS FLOOD','BUNCH CORNER']){const a=run(T,'COVER 3',pn),b=run(T,'COVER 1 MAN',pn);const oi=a.st.findIndex(s=>s.route==='out'&&(s.rd|0)>=7&&(s.rd|0)<=16);
 if(oi<0){console.log('     '+pn+': no middle out (d 7-16)');continue}
 const r=a.rec[oi],last=r.path[r.path.length-1];
 ok(r.sfBr==='sit'&&r.sitHot,pn+' vs COVER 3: the middle out (receiver '+oi+') sits in the hole (path ends '+(Math.abs(last[1]-a.st[oi].y0)).toFixed(1)+' yd from his start y)');
 ok(!b.rec[oi].sfBr,pn+' vs COVER 1 MAN: the out runs as drawn')}
{const a=run(T,'COVER 2','DBL WING DEEP');ok(!a.rec.some(r=>r.chkBr),'DBL WING DEEP: no coverage check any more (#118)')}
if(fs.existsSync(OLD)){const off=T.replace('const SF_ON=true','const SF_ON=false').replace("'CORNER POST','MAX SHOT'","'CORNER POST','DBL WING DEEP','MAX SHOT'");
 const g=(t,sd)=>{const E=load(t);E.newGame({});E.G().rs=sd;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}const G=E.G();return[G.me,G.op,n].join(',')};
 for(const sd of[8,21]){const x=g(off,sd),y=g(fs.readFileSync(OLD,'utf8'),sd);ok(x===y,'SF_ON false + DBL WING DEEP back = the engine before, seed '+sd+' ('+x+' / '+y+')')}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
