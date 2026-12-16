/* Gameplay #202 (Bots, owner: L9-10 rush too fast, DBs don't track the ball): the sack clock stops speeding up past 2 steps (L7); MAN_BLIND .30; a man DB underneath breaks on the ball at 1.1 x with no PRE_DEF. Same engine as Bots' rt.js (SKCAP=2 MB=.3 UND=1.1 NOPD=1). usage: node v485rush.js [engine.js] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const src=fs.readFileSync(NEW,'utf8');
ok(/const SK_CAP=2;/.test(src)&&/1-\.05\*Math\.min\(DK\(\)\+DD\(\),SK_CAP\)/.test(src),'dSack: 1 - .05 x min(DK()+DD(), 2)');
ok(/const MAN_BLIND=\.30,MAN_UND=1\.1,/.test(src),'MAN_BLIND .30, MAN_UND 1.1');
ok(src.includes('G.wrS*(r.x>d.x+.5?MAN_UND:1.15)*dTrk()')&&!src.includes('*PRE_DEF*dTrk()'),'the man DB on the ball: 1.1 x underneath, no PRE_DEF once it is thrown');
const T=src.replace('root.PPENGINE={','root.__x={dSack,setG:v=>{G=v},DK:()=>DK(),DD:()=>DD()};root.PPENGINE={');const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.newGame({});const X=g.__x;
const s0=X.dSack();ok(s0>0.89&&s0<=1.0001,'dSack in a new game is between .90 and 1 ('+s0.toFixed(3)+')');
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
