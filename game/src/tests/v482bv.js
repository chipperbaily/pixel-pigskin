/* Gameplay #186 item 7: every defense card's description agrees with its "Best vs" line (dcTags). For the 13 classic schemes (not PREVENT, not the 4.3 set): the first of "pass"/"run" in the description is the Best vs. usage: node v482bv.js [engine.js] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__x={DEFD,DC_FAM,dcTags};root.PPENGINE={');const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const X=g.__x;
for(const d of X.DEFD){if(d.nw||X.DC_FAM[d.id]==='V'||!X.DC_FAM[d.id])continue;const b=X.dcTags(d.id)[0],m=/pass|run/i.exec(d.tx||''),w=m?m[0].toUpperCase():'-';ok(w===b,d.name+': Best vs '+b+', the description leads with '+w+' ("'+d.tx+'")')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
