/* v3.05: validates every NFLC play with the designer's OWN code: pd.js is run as it is in a vm (legal, routePath, RTD, MAXP...), nothing copied.
   The few rules that live inside pd.js event handlers (drag bounds -9..-1 and 2..38, name filter /[^A-Z0-9 \-]/, maxlength 14) are read out of pd.js text and applied from there. */
const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(process.env.PD||'/home/claude/pp/pd.js','utf8');
const ctx={Math,console,JSON,Array,Object,Number,String};vm.createContext(ctx);
vm.runInContext('const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));var S={plays:[]};'+src.split('/* ----- the page is dsg.js')[0].replace(/function openDesigner[\s\S]*?function closeDesigner[^\n]*\n/,'')+'\nthis.__x={NFLC,RTD,routePath,legal,DS,S:()=>S,MAXP:()=>MAXP,mkSpec,BASE,seedPlays};',ctx);
const X=ctx.__x;
/* rules read from the designer text */
const dsg=fs.readFileSync((process.env.PD||'/home/claude/pp/pd.js').replace(/pd\.js$/,'dsg.js'),'utf8');
const drag=dsg.match(/\*2\)\/2,(-?\d+),(-?\d+)\),ny=clamp\([\s\S]*?\*2\)\/2,(-?\d+),(-?\d+)\)/);
const nameRe=(src+dsg).match(/replace\(\/(\[\^A-Z0-9 \\-\])\/g/),maxl=dsg.match(/id="pdName" maxlength="(\d+)"/);
const XMIN=+drag[1],XMAX=+drag[2],YMIN=+drag[3],YMAX=+drag[4],NMAX=+maxl[1];
let bad=[],names=new Set();
if(!(XMIN===-9&&XMAX===-1&&YMIN===2&&YMAX===38&&NMAX===14&&nameRe))bad.push('designer rules differ from the brief: '+[XMIN,XMAX,YMIN,YMAX,NMAX]);
const N=X.NFLC.length;
X.NFLC.forEach((q,qi)=>{
  const nm=q.name,why=m=>bad.push(nm+': '+m);
  if(names.has(nm))why('duplicate name');names.add(nm);
  if(nm.length>NMAX||nm!==nm.toUpperCase().replace(/[^A-Z0-9 \-]/g,''))why('name rule');
  if(!Array.isArray(q.p)||q.p.length!==5)return why('not 5 players');
  X.S().plays=[q];X.DS.i=0;
  if(q.run){const r=q.run;if(!(['dive','toss','draw','jet','power','sneak','read','wing'].includes(r.k)&&r.c>=(r.k==='sneak'||r.k==='wing'?-1:0)&&r.c<=4&&Array.isArray(r.h)&&r.h.length===2&&isFinite(r.h[0])&&isFinite(r.h[1])))why('run field');else if(r.c<0?q.p.some(z=>z.t==='run'):(q.p[r.c].t!=='run'||q.p.filter(z=>z.t==='run').length!==1))why('the carrier must be the one run route (none when the QB carries)')}
  else if(q.p.some(z=>z.t==='run'))why('run route without a run field');
  if(q.pa!==undefined&&q.pa!==1)why('pa field');
  q.p.forEach((s,i)=>{
    const keys=Object.keys(s).join();if(keys!=='x,y,t,d,f')why('spec keys '+keys);
    if(!X.RTD[s.t])why('route type '+s.t+' missing');
    if(!(s.x>=XMIN&&s.x<=XMAX&&s.y>=YMIN&&s.y<=YMAX))why('WR'+i+' alignment '+s.x+','+s.y+' out of range');
    if(!X.legal(i,s.x,s.y))why('player '+i+' not legal (O-line box, QB or within 1.5 yd of another receiver)');
    if(s.t==='block'||s.t==='run'){if(s.d!==0||s.f!==0)why('block or run spec')}
    else{if(!(s.d>=3&&s.d<=24))why('depth '+s.d);if(s.f!==0&&s.f!==1)why('flip')}
    try{const r=X.routePath(s,s.x,s.y,q.run);if(s.t!=='block'&&!r.pts.length)why('no route points')}catch(e){why('routePath threw '+e.message)}
  });
});
console.log('plays',N,'unique names',names.size,'MAXP',X.MAXP(),'seed',X.seedPlays().length);
if(N!==81)bad.push('count '+N);   /* v4.18: + the 6 */   /* v4.08: + SINGLE WING */
console.log(bad.length?'FAIL\n'+bad.join('\n'):'ALL 81 VALID');process.exit(bad.length?1:0);
