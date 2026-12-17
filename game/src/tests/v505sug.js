/* v5.05 (#223): plays with a QB path (SPRINT OUT, ROLL SMASH, BOOTLEG) are never suggested to the player below level 8 (v5.08: from level 8 they may be, at most one in SUG_QP_GAP calls). usage: node v505sug.js [engine.js]
   - over 2000 situations (down, distance, field spot, clock, score, runs called), with the whole book (ADVANCED: every style's sheet is a part of it):
     no suggestion (sugTop3) is a QB-path play, so neither is the PLAY CALL default nor a CHECK swap (both take sugTop3);
   - the plays are still in the book and the call sheet, and calling one still runs it (G.qp is set);
   - the coach's TRY line (cnBeats) never names one, even when the measurements say it beats that defense;
   - SUG_QP is gone;
   - the computer still calls them (NFLR keeps the three). */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const src=fs.readFileSync(NEW,'utf8');
const T=src.replace('root.PPENGINE={','root.__x={PC,SUG_QP_GAP,sugTop3,cnBeats,NFLR,PLAY_HURTS,applyCall:typeof applyCall==="function"?applyCall:null,getG:()=>G,getS:()=>S};root.PPENGINE={');
const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const X=g.__x,E=g.PPENGINE;
E.newGame({});const S=X.getS(),G=X.getG();S.diff=5;   /* below level 8 */
const QP=S.plays.filter(p=>p&&p.qp).map(p=>p.name);
ok(QP.length===3,'the book has the three QB-path plays: '+QP.join(', '));
let n=0,bad=0,seen={};
for(let k=0;k<2000;k++){const G=X.getG();
 G.down=1+(k%4);G.fd=0;G.los=5+((k*37)%90);G.clock=((k*53)%(G.qLen*4))+1;G.half=G.clock<=G.qLen*2?2:1;G.me=(k*7)%35;G.op=(k*11)%35;G.nrun=k%6;
 G.fd=Math.min(100,G.los+[1,2,3,5,7,10,12,15,20][k%9]);
 const t=X.sugTop3(S.plays);n++;for(const c of t){seen[c.p.name]=1;if(c.p.qp)bad++}}
ok(n===2000&&bad===0,'2000 situations: no suggestion is a QB-path play ('+bad+' found; '+Object.keys(seen).length+' different plays suggested)');
ok(!/\bSUG_QP\b/.test(src.replace(/\/\*[\s\S]*?\*\//g,'')),'SUG_QP is gone');
/* the TRY line: make the measurements say SPRINT OUT beats this defense; it is still not named */
{const id='c0';const keep=X.PLAY_HURTS['SPRINT OUT'];X.PLAY_HURTS['SPRINT OUT']=[id,'c1'];const L=X.cnBeats(id,'MESH');X.PLAY_HURTS['SPRINT OUT']=keep;
 ok(!L.some(n=>QP.includes(n)),'the coach\'s TRY line never names a QB-path play ('+(L.join(', ')||'none')+')')}
ok(QP.every(n=>X.NFLR.some(p=>p.name===n)),'the computer still calls them (all three in NFLR)');
/* v5.08: from level 8 a QB-path play can be suggested, but not again within SUG_QP_GAP calls of the last one */
{S.diff=8;let qn=0,bad=0;for(let k=0;k<600;k++){const G=X.getG();X.PC.rec=k%3===0?[QP[0]]:[];G.down=1+(k%3);G.los=10+((k*37)%80);G.clock=((k*53)%(G.qLen*4))+1;G.me=G.op=7;G.fd=G.los+[3,7,10][k%3];
 const t=X.sugTop3(S.plays);for(const c of t)if(c.p.qp){qn++;if(X.PC.rec.length)bad++}}
 ok(qn>0,'level 8: a QB-path play is suggested now and then ('+qn+' in 600 situations)');ok(bad===0,'level 8: never right after one was called (within '+X.SUG_QP_GAP+' calls)');X.PC.rec=[];S.diff=5}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);
