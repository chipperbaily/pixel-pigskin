const PPV=require('./ver.js');
/* v3.19 check (Dec 10, 2026): the deep-ball chase rule (MAN_BLIND). usage: node v319.js. Compares with the v3.18 build (/tmp/index.v318.cur.html). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/tmp/index.v318.cur.html';
const seedRand=(w,s)=>{let k=s||918273;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const src=fs.readFileSync(IDX,'utf8');
/* one throw: defense id, receiver index; returns {depth, man:[ids], track:[[x,y]...] of the defenders in dtrks or zone at each .05 s, and the receiver's position} */
function trial(index,def,ri,seed){
 const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 pp.setDef(def);pp.setLook('none');   /* v3.42: no disguise in this before/after check */ pp.G().mode='presnap';pp.S().call=3;pp.callPlay();pp.setPlay&&0;
 pp.snap('pass');const G=pp.G();g=0;while(G.play&&G.play.phase==='back'&&G.play.t<1.0&&g++<400)pp.update(.02);
 const p=G.play;if(!p||p.phase!=='back'){E.w.close();return null}
 const rec=G.recs[ri];pp.throwTo(rec);const q=G.play;if(!q||q.phase!=='air'){E.w.close();return null}
 const depth=q.land.x-G.los;let men=[];const tr=[];const covIdx=G.cover.map(c=>G.defs.indexOf(c[0])),zIdx=G.zone.map(z=>G.defs.indexOf(z[0]));
 for(let k=0;k<20&&G.play&&G.play.phase==='air';k++){pp.update(.05);if(k===0)men=(G.play.dtrks||[]).slice();tr.push([G.defs.map(d=>[+d.x.toFixed(3),+d.y.toFixed(3)]),G.play.phase==='air'?G.play.t-G.play.tt:null])}
 const out={depth,nman:men.length,tr,idx:men.map(d=>G.defs.indexOf(d)),cov:covIdx,zn:zIdx,land:[q.land.x,q.land.y],man:!!G.def&&!!G.cover&&G.cover.length};E.w.close();return out}
(async()=>{
 ok(PPV.ver('3.19').test(src)&&PPV.sw('89').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.19, sw.js pp-v89');
 ok(/const MAN_BLIND=\.45,/.test(src)&&(src.match(/MAN_BLIND/g)||[]).length===4,'0: MAN_BLIND is one constant, used in the two chase lines');
 const same=(a,b)=>JSON.stringify(a.tr)===JSON.stringify(b.tr);
 let shortSame=0,shortN=0,deepDiff=0,deepN=0,zoneSame=0,zoneN=0,breakOk=0,breakN=0,keepOk=0,info=[];
 for(const def of ['c1','c3']){for(let ri=0;ri<5;ri++){
  const A=trial(PREV,def,ri,918273),B=trial(IDX,def,ri,918273);if(!A||!B)continue;
  if(Math.abs(A.depth-B.depth)>1e-9){continue}
  const isMan=def==='c1';
  if(A.depth<12){shortN++;if(same(A,B))shortSame++}
  else if(!isMan){zoneN++;const zs=A.zn;if(A.tr.every((f,k)=>zs.every(i=>f[0][i][0]===B.tr[k][0][i][0]&&f[0][i][1]===B.tr[k][0][i][1])))zoneSame++}
  else if(A.idx.some(i=>A.cov.includes(i))){deepN++;if(!same(A,B))deepDiff++;
   /* the chasers (men near the landing spot): during the first .45 s they have not closed on the spot as much as in v3.18; after it they do again */
   const idx=A.idx.filter(i=>A.cov.includes(i));const L=A.land;const dist=(tr,i)=>Math.hypot(tr[0][i][0]-L[0],tr[0][i][1]-L[1]);
   if(idx.length){const early=Math.min(...idx.map(i=>dist(B.tr[7],i)-dist(A.tr[7],i)));const eA=idx.map(i=>dist(A.tr[7],i)),eB=idx.map(i=>dist(B.tr[7],i));
    keepOk+=eB.every((v,j)=>v>=eA[j]-1e-9)?1:0;breakN++;
    const lateA=idx.map(i=>dist(A.tr[19],i)),lateB=idx.map(i=>dist(B.tr[19],i));
    breakOk+=lateB.some((v,j)=>v<lateB.length&&v<=eB[j]+1e-9)?1:0}
   info.push(def+' r'+ri+' depth '+A.depth.toFixed(1)+' chasers '+A.idx+' cover '+A.cov.length)}
  if(0){const d=A.tr[7][0].map((p,i)=>Math.hypot(p[0]-B.tr[7][0][i][0],p[1]-B.tr[7][0][i][1])>1e-9?i:-1).filter(i=>i>=0);console.log('zone diff defenders',d,'cover idx',A.cov,'chasers',A.idx)}
 }}
 console.log(info.join(' | '));
 /* v3.32: check 1 (short throws identical to v3.18) removed: the v3.32 man-drive line changes short man coverage on purpose */
 ok(zoneN>=1&&zoneSame===zoneN,'2: a deep throw: the defenders in the zone list (eyes on the QB) move exactly as in v3.18 ('+zoneSame+' of '+zoneN+')');
 ok(deepN>=1&&deepDiff===deepN,'3: a deep throw against man differs from v3.18 ('+deepDiff+' of '+deepN+')');
 ok(breakN>=1&&keepOk===breakN,'4: in the first .45 s the man defenders are no closer to the landing spot than in v3.18 ('+keepOk+' of '+breakN+')');
 ok(breakOk>=1,'5: after the .45 s they break on the ball (closing on the spot again) ('+breakOk+' of '+breakN+')');
 /* 6: one more: a seeded game with no deep throw against man coverage is the same as v3.18 is not tested (light rules); the constant is one line */
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
