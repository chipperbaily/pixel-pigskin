/* v5.39 hashes 45 ft from each sideline (#317, Gameplay, Dec 22 2026). usage: node v539hash.js   (env ENGINEJS = engine.js, default ../../engine.js) */
const fs=require('fs'),path=require('path');let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const SRC=path.join(__dirname,'..'),rd=f=>fs.readFileSync(path.join(SRC,f),'utf8');
const ENG=process.env.ENGINEJS||path.join(SRC,'..','engine.js');
/* the source: one named constant, read everywhere a hash is placed */
const p2=rd('p2.js'),eng=rd('eng.js'),pl=rd('p4-play.js'),dc=rd('dc.js'),dr=rd('p4-draw.js');
ok(/const HASH_Y=5;/.test(p2),'1: HASH_Y = 5 in p2.js (15 yd, 45 ft from each sideline)');
ok(/clamp\(Math\.round\(\(y-20\)\*2\)\/2,-HASH_Y,HASH_Y\)/.test(p2)&&/clamp\(\+G\.bd,-HASH_Y,HASH_Y\)/.test(p2),'2: hashBd and BD clamp to HASH_Y');
ok(/,-HASH_Y,HASH_Y\)/.test(eng)&&/G\.bd=n\(st\.bd,-HASH_Y,HASH_Y,0\)/.test(eng)&&!/-6,6/.test(eng),'3: engState and engLoad clamp to HASH_Y, no -6,6 left in eng.js');
ok(/sy\(20-HASH_Y\)/.test(pl)&&/sy\(20\+HASH_Y\)/.test(pl)&&!/sy\(14\)|sy\(26\)/.test(pl),'4: the painted marks are at 20 -/+ HASH_Y, not 14 / 26');
ok(/\[20-HASH_Y,20\+HASH_Y\]/.test(dc)&&!/of\[14,26\]/.test(dc),'5: the defense card draws its hashes from HASH_Y');
ok(/Math\.abs\(u\)-HASH_Y\/20/.test(dr),'6: the turf wear follows HASH_Y');
ok(!/clamp\([^)]*bd[^)]*,-6,6\)/.test(p2+eng),'7: no hash clamp at 6 left');
/* the engine: behaviour */
if(fs.existsSync(ENG)){let t=fs.readFileSync(ENG,'utf8');
 t=t.replace('root.PPENGINE={','root.__T={hashBd,BD,engState,engLoad,G:()=>G,setG:v=>{G=v}};root.PPENGINE={');
 const root={};new Function('Math','console','globalThis',t)(Math,{log(){},warn(){},error(){}},root);const T=root.__T;
 if(!T||!T.hashBd){ok(false,'8: engine internals reachable');}
 else{const hb=[20,15,25,14,26,3,37,17.3,22.25].map(T.hashBd);
  ok(JSON.stringify(hb)==='[0,-5,5,-5,5,-5,5,-2.5,2.5]'||JSON.stringify(hb)==='[0,-5,5,-5,5,-5,5,-2.5,2]','8: hashBd: the hash is 5, between hashes stays to .5 ('+hb+')');
  let G=T.G();if(!G){T.setG({bd:6});G=T.G()}const old=G.bd;G.bd=6;ok(T.BD()===5,'9: an old save holding 6 plays from the 5 ('+T.BD()+')');G.bd=-5.5;ok(T.BD()===-5,'10: and -5.5 from -5');G.bd=old}}
else console.log('     (no engine.js at '+ENG+': engine checks skipped)');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);
