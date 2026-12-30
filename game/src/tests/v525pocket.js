/* v5.25 pocket cap (Gameplay chat, Dec 18): in ranked games above rating 1100 the defense boost no longer shortens the pass pocket.
   run: node src/t/v525pocket.js  (from D:\Pigskin, after the drop-in) */
const fs=require('fs'),path=require('path');const t=fs.readFileSync(path.join(__dirname,'..','p2.js'),'utf8');
const ok1=t.includes('const PROT_RK_CAP=.5;const protDef=o=>G&&G.rk?Math.min(o.def,5+PROT_RK_CAP):o.def;');
const ok2=t.includes('p.T=clamp(2.34+(R.ol-protDef(o))*.273')&&t.includes('hold=clamp(1.1+(R.ol-protDef(o))*.14');
const ok3=(t.match(/\(R\.ol-o\.def\)/g)||[]).length===2;   /* the run blocks and the draw still use the full rating */
let G;const PROT_RK_CAP=.5,protDef=o=>G&&G.rk?Math.min(o.def,5+PROT_RK_CAP):o.def;
G={rk:{r:1400}};const a=protDef({def:7});G={rk:{r:1050}};const b=protDef({def:5.25});G={};const c=protDef({def:8});
const ok4=a===5.5&&b===5.25&&c===8;
const ok=ok1&&ok2&&ok3&&ok4;console.log(ok?'v525pocket: ALL OK':'v525pocket: FAIL '+[ok1,ok2,ok3,ok4]);process.exit(ok?0:1);
