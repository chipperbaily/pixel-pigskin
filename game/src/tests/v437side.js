/* Gameplay #92 (Bots): outs and corners stop at the sideline. usage: node v437side.js <new engine.js>
   checks: an out from y 5 (break toward the near sideline) ends at y 2 and stops (cont false); an out from the slot (y 28, 8 yd out to 36) still keeps going;
   a corner from y 35 stops at y 38; a seeded game runs to a final. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',fs.readFileSync(NEW,'utf8'))(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
const E=load(),R=E.hooks.routePath,f=r=>r.pts.map(q=>q.x.toFixed(1)+','+q.y.toFixed(1)).join(' ')+(r.cont?' (goes on)':' (stops)');
{const r=R({t:'out',d:10,f:0},0,5);ok(!r.cont&&r.pts[r.pts.length-1].y===2,'out from y 5: '+f(r))}
{const r=R({t:'out',d:10,f:0},0,28);ok(r.cont&&r.pts[r.pts.length-1].y===36,'out from the slot (y 28): '+f(r))}
{const r=R({t:'corner',d:12,f:0},0,35);ok(!r.cont&&r.pts[r.pts.length-1].y===38,'corner from y 35: '+f(r))}
{const r=R({t:'corner',d:12,f:0},0,24);ok(r.cont,'corner from y 24 (ends at 33): '+f(r))}
{E.newGame({});E.G().rs=6;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}ok(E.G().mode==='over','a seeded game runs to a final ('+E.G().me+'-'+E.G().op+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)
