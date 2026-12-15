/* Gameplay #191 (Bots): 3-4 OKIE is good vs the run (bear's numbers), CREEPER good vs the pass (c3's); the other 4.3 tags unchanged; league drives use the same numbers (DC_NUMS). usage: node v483tag.js [engine.js] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__x={DEFD,DC_T,dcTags,DC_NUMS,DC_LIKE};root.PPENGINE={');const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const X=g.__x;
ok(X.dcTags('okie1')[0]==='RUN'&&X.DC_T.okie1===X.DC_T.bear,'3-4 OKIE: Good vs the run (bear\'s numbers)');
ok(X.dcTags('creep')[0]==='PASS'&&X.DC_T.creep===X.DC_T.c3,'CREEPER: Good vs the pass (c3\'s numbers)');
ok(X.DC_LIKE.okie1==='c1'&&X.DC_LIKE.creep==='fz','both still play like their schemes (BASIC card mapping unchanged)');
ok(X.DC_NUMS.okie1==='bear'&&X.DC_NUMS.creep==='c3'&&X.DC_NUMS.mug==='b1','league drives use the same numbers');
const keep={under:'PASS',mug:'RUN',bfire:'RUN',b1drop:'RUN',sixrb:'RUN',sbdrop:'RUN'};for(const k in keep)ok(X.dcTags(k)[0]===keep[k],k+' keeps Good vs '+keep[k]);
for(const k of['mug','bfire','b1drop','sixrb','sbdrop'])ok(/^Runs, and /.test(X.DEFD.find(d=>d.id===k).best),k+': BEST line starts with runs');
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
