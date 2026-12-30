/* Gameplay #202 (Bots, owner: L9-10 rush too fast, DBs don't track the ball): the sack clock stops speeding up past 2 steps (L7); MAN_BLIND .30; a man DB underneath breaks on the ball at 1.1 x with no PRE_DEF. Same engine as Bots' rt.js (SKCAP=2 MB=.3 UND=1.1 NOPD=1). usage: node v485rush.js [engine.js] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const src=fs.readFileSync(NEW,'utf8');
ok(/const SK_CAP=2;/.test(src)&&/1-\.05\*Math\.min\(DK\(\),SK_CAP\)/.test(src),'dSack: 1 - .05 x min(DK(), 2)');
ok(/const SEE_MAN=\.25,/.test(src)&&!/\bMAN_(BLIND|UND)=/.test(src),'SEE_MAN .25; MAN_BLIND and MAN_UND are gone (#726)');
ok(src.includes('p.t-p.tt>=SEE_MAN*dReact()')&&src.includes('d.spd/COV_K,45,dt')&&!src.includes('dTrk'),'#726: the man DB sees the ball SEE_MAN s late, then runs to it at his own full speed');
const T=src.replace('root.PPENGINE={','root.__x={dSack,setG:v=>{G=v},DK:()=>DK()};root.PPENGINE={');const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.newGame({});const X=g.__x;
const s0=X.dSack();ok(s0>0.89&&s0<=1.0001,'dSack in a new game is between .90 and 1 ('+s0.toFixed(3)+')');
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
