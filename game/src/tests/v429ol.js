/* Gameplay #76 O-LINE TIGHTER (owner, Dec 13). usage: node v429ol.js <new engine.js>
   checks: the five OL spots span 7 yd tackle to tackle (1.75 yd apart, on the hash too); the DL squeezes in by DL_K 0.70 (v4.35) (a 4-3 end lines up just outside the tackle);
   the inside run gaps sit between the new spots; a seeded game runs to a final. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
const T=fs.readFileSync(NEW,'utf8').replace("let PERSONALITY=true;","let PERSONALITY=false;globalThis.__g=()=>({runGaps,FM});");
const E=(()=>{const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);const e=g.PPENGINE;e.g=g;return e})();
E.newGame({});const G=E.G(),S=E.S(),H=E.hooks;let k=0;while(G.mode!=='presnap'&&k++<3000){E.bot(()=>.5);E.step(.033)}
const HY=+((/const HASH_Y=([\d.]+)/.exec(T)||[0,6])[1]);   /* v5.41: the hash limit from the engine (HASH_Y, 5 since v5.39; was 6) */
for(const bd of [0,-HY,HY]){G.bd=bd;H.setDef('c2');H.formation();const ys=G.ol.map(o=>o.y).sort((a,b)=>a-b),span=ys[4]-ys[0];ok(Math.abs(span-7)<.01&&Math.abs(ys[2]-(20+bd))<.01,'hash '+bd+': OL '+ys.map(v=>v.toFixed(2)).join(' ')+' (span '+span.toFixed(2)+' yd)')}
{G.bd=0;H.setDef('c3');H.formation();const dl=G.dl.map(d=>+(d.y-20).toFixed(2)).sort((a,b)=>a-b);
 const O=process.argv[3]||'/tmp/eng428.js';if(fs.existsSync(O)){const E0=load(fs.readFileSync(O,'utf8').replace("let PERSONALITY=true;","let PERSONALITY=false;"));E0.newGame({});const G0=E0.G();let k=0;while(G0.mode!=='presnap'&&k++<3000){E0.bot(()=>.5);E0.step(.033)}G0.bd=0;E0.hooks.setDef('c3');E0.hooks.formation();
  const d0=G0.dl.map(d=>d.y-20).sort((a,b)=>a-b);ok(d0.every((v,i)=>Math.abs(v*.70-dl[i])<.02),'COVER 3 front squeezes in by DL_K 0.70 (v4.35): '+d0.map(v=>v.toFixed(2)).join(', ')+' -> '+dl.join(', ')+' (tackles at -3.5 / 3.5)')}}
{const i=H.pbList().findIndex(q=>q.name==='DIVE');S.call=i;H.applyCall();const gs=E.g.__g().runGaps().map(g=>+(g.y-20).toFixed(3));ok(gs.length===4&&gs.join()==='-2.625,-0.875,0.875,2.625','DIVE gaps halfway between the new spots: '+gs.join(', '))}
{const E2=load(T);E2.newGame({});E2.G().rs=4;let n=0;while(E2.G().mode!=='over'&&n++<40000){E2.bot(()=>.4);E2.step(.033)}ok(E2.G().mode==='over','a seeded game runs to a final ('+E2.G().me+'-'+E2.G().op+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
