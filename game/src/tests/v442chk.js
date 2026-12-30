/* Gameplay #106 COVERAGE CHECKS (ors.js orsChk). usage: node v442chk.js <new engine.js> [<engine before, e.g. v4.41+#105>]
   FOUR VERTS: vs a two-high shell (COVER 2) a slot's go turns to the middle by 16 yd past the read; vs a one-high (COVER 3) it leans outward, up to 4 yd, but never into the wide man (#743);
   the widest receiver on each side and the RB never change; CHK_ON false = the old engine's game (seeded). */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng442.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(t){const M=Object.create(Math);let s=3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',t)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
const T=fs.readFileSync(NEW,'utf8');
function run(defName,playName){const E=load(T),H=E.hooks;E.newGame({});const G=E.G(),S=E.S();const D=H.DEFD.find(d=>d.name===defName);H.setDef(D.id);
 let k=0;while(G.mode!=='presnap'&&k++<4000){E.bot(()=>.5);E.step(.033)}
 const i=H.pbList().findIndex(q=>q.name===playName);S.call=i;H.applyCall();G.look=G.def;const mid=G.recs.map(r=>r.y);E.INP.snap('pass');
 const st=G.recs.map(r=>({y0:r.y,route:r.route}));const rd={};
 for(let t=0;t<4&&G.mode==='live';t+=.033){E.step(.033);G.recs.forEach((r,j)=>{if(r.chkBr&&!rd[j])rd[j]={x:r.x,y:r.y,br:r.chkBr}})}
 return{G,st,rd,hi:D.hi,ret:G.recs.map(r=>({path:r.path.map(p=>[p.x,p.y]),chkBr:r.chkBr,route:r.route}))}}
for(const[def,want]of[['COVER 2','2'],['TAMPA 2','2'],['COVER 3','1']]){
 const a=run(def,'FOUR VERTS'),G=a.G,mid=20,ix=Object.keys(a.rd).map(Number);
 ok(ix.length>=1,def+' (hi '+a.hi+'): '+ix.length+' slot(s) checked ('+ix.map(j=>a.rd[j].br).join(',')+')');
 for(const j of ix){const r=a.rd[j],end=a.ret[j].path[a.ret[j].path.length-1],so=Math.sign(a.st[j].y0-mid)||1;
  if(want==='2')ok(r.br==='2go'&&Math.abs(end[1]-mid)<=2.5&&end[0]-r.x>=15,def+': slot '+j+' splits the safeties (ends y '+end[1].toFixed(1)+', '+(end[0]-r.x).toFixed(1)+' yd past the read)');
  else{const w=a.st.map((x,k)=>({k,d:(x.y0-mid)*so})).filter(o=>o.k!=j&&o.k!==3&&o.d>(a.st[j].y0-mid)*so+.5).map(o=>Math.abs(a.G.recs[o.k].y0-a.st[j].y0));ok(r.br==='1go'&&(end[1]-r.y)*so>=-.01&&(end[1]-r.y)*so<=4.01&&(Math.min(...w)>8||(end[1]-r.y)*so<=Math.max(0,Math.min(...w)-5)),def+': slot '+j+' leans outward only as far as his wide man leaves room ('+((end[1]-r.y)*so).toFixed(1)+' yd wider, the wide man '+Math.min(...w).toFixed(0)+' yd off, #743)')}}
 const sides=[1,-1].map(s=>a.st.map((x,j)=>({j,d:(x.y0-mid)*s})).filter(o=>o.d>0&&o.j!==3).sort((p,q)=>q.d-p.d)[0]).filter(Boolean).map(o=>o.j);
 ok(sides.every(j=>!a.ret[j].chkBr)&&!a.ret[3].chkBr,def+': the widest receivers ('+sides+') and the RB never check')}
{let bad=0,n=0;for(const pn of['FOUR VERTS','SPLIT SEAMS'])for(const q of['0 BLITZ']){const a=run(q,pn);a.ret.forEach((r,j)=>{if(r.chkBr){n++;if(r.chkBr!=='0go')bad++}})}ok(n>0&&!bad,'0 BLITZ, nobody deep: the inside go runs straight on ('+n+', #743)')}
for(const pn of['DOUBLE POST','DAGGER','LEVELS','MAX POST DIG','2TE POSTS','CORNER POST','EMPTY DIG']){const a=run('COVER 3',pn),b=run('COVER 2',pn),dg=a.ret.filter(r=>r.chkBr==='1post'),st=b.ret.filter(r=>r.chkBr==='2post');console.log('     '+pn+': vs C3 '+a.ret.map(r=>r.chkBr||'-')+' / vs C2 '+b.ret.map(r=>r.chkBr||'-'));if(dg.length||st.length)ok(dg.every(r=>r.route==='in')&&st.every(r=>r.route==='post'),pn+': a checking post becomes a dig (in) vs one high, stays a post vs two high')}
{const a=run('COVER 2','SPLIT SLANTS');ok(a.G.plUsed&&a.G.plUsed.name==='SPLIT SLANTS'&&!a.ret.some(r=>r.chkBr),'SPLIT SLANTS (not a deep concept): nobody checks')}   /* v5.37 (#310): SLANTS is SPLIT SLANTS since the library grew; with no match the call fell to a vertical play */
if(fs.existsSync(OLD)){const off=T.replace('const CHK_ON=true','const CHK_ON=false');const g=(t,seed)=>{const E=load(t);E.newGame({});E.G().rs=seed;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}const G=E.G();return[G.me,G.op,n].join(',')};
 for(const sd of[8,21]){const x=g(off,sd),y=g(fs.readFileSync(OLD,'utf8'),sd);ok(x===y,'CHK_ON false = the old engine, seed '+sd+' ('+x+' / '+y+')')}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
