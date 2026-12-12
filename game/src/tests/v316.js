const PPV=require('./ver.js');
/* v3.16 check (Dec 10, 2026): a man defender on a protecting blocker is released at 0.5 s. usage: node v316.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const neut=f=>{const o='/tmp/neut_'+Date.now()+'.html';fs.writeFileSync(o,fs.readFileSync(f,'utf8').replace('const MAN_BLIND=.45,','const MAN_BLIND=0,').replace('(r.x>d.x+.5?1:1.15)','1.15'));return o};   /* v3.19: the deep-ball chase rule changes deep throws against man on purpose; the seeded old-vs-new proofs run the new build with that rule neutralized */
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/tmp/index.v315fix.html';
const src=fs.readFileSync(IDX,'utf8');
const seedRand=w=>{let k=918273;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const presnap=pp=>{let g=0;while(pp.G()&&pp.G().mode!=='presnap'&&g++<6000)pp.update(.2);return pp.G()&&pp.G().mode==='presnap'};
const boot=idx=>{const E=make({index:idx}),{pp,w,errs}=E;seedRand(w);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();return E};
const tap=(E,nm)=>{const pp=E.pp,doc=E.w.document,S=pp.S();pp.G().mode='presnap';pp.openCalls();const i=S.plays.findIndex(p=>p.name===nm);[...doc.querySelectorAll('#pcs .pgrid button.pc')].find(x=>x.dataset.p===''+i).click()};
const sig=pp=>{const G=pp.G();const f=x=>Math.round(x*100);return [G.mode,G.los,G.down,G.fd,G.score&&G.score.join(),...G.recs.map(r=>f(r.x)+','+f(r.y)),...G.defs.map(d=>f(d.x)+','+f(d.y))].join('|')};
(async()=>{
 ok(PPV.ver('3.16').test(src)&&PPV.sw('86').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.16, sw.js pp-v86');
 ok(/blockFree\(p\);/.test(src)&&/const BLK_READ=\.5,BLK_DEP=6,BLK_W=6,BLK_SIDE=3;/.test(src),'0: blockFree is called every pass frame; BLK_READ .5 is one constant');
 const SHELLS=[['BASIC','basic'],['ADVANCED','advanced']];
 const E0=boot(IDX);const pp0=E0.pp,names=pp0.S().plays.map(p=>p.name),ids=pp0.DEFD.map(d=>d.id);
 const basicIds=pp0.DEF_BASIC?pp0.DEF_BASIC.map(x=>x.id||x):ids.slice(0,14);
 E0.w.close();
 /* 1: the freed defender: MAX POST DIG, MAX SHOT, MAX LEVELS; before 0.5 s he is on his man, after he is a zone defender at a hole */
 {const E=boot(IDX),{pp,w}=E,S=pp.S();S.dfx='advanced';let snaps=0,withBl=0,manBefore=0,gone=0,hole=0,one=0,oneOk=0,two=0,twoOk=0,screenFree=0,screenSnaps=0;
  for(const nm of ['MAX POST DIG','MAX SHOT','MAX LEVELS','BUBBLE SCREEN','SPLIT SCREEN','2TE RB SCREEN','BUNCH SCREEN']){
   for(const id of ids){pp.setDef(id);presnap(pp);tap(E,nm);pp.snap('pass');const G=pp.G(),p=G.play,bl=p.pbl||[];
    const m0=bl.filter(r=>G.cover.some(c=>c[1]===r));let g=0;while(G.play===p&&p.t<.45&&g++<60)pp.update(.05);
    const still=bl.filter(r=>G.cover.some(c=>c[1]===r)).length;
    g=0;while(G.play===p&&!p.bf&&g++<60)pp.update(.05);
    if(/SCREEN/.test(nm)){screenSnaps++;if((p.fr||[]).length)screenFree++;continue}
    snaps++;if(m0.length){withBl++;if(still===m0.length)manBefore++;
     const fr=p.fr||[];if(fr.length===m0.length&&bl.every(r=>!G.cover.some(c=>c[1]===r))&&fr.every(d=>G.zone.some(z=>z[0]===d&&z[1].dep===6)))gone++;
     const zs=fr.map(d=>G.zone.find(z=>z[0]===d)[1]),qy=G.qb.y;
     if(fr.length===1){one++;if(Math.abs(zs[0].y-qy)<1e-9)oneOk++}
     if(fr.length===2){two++;const ys=zs.map(z=>z.y).sort((x,y)=>x-y);if(Math.abs(ys[0]-(qy-3))<1e-9&&Math.abs(ys[1]-(qy+3))<1e-9&&zs[0].dep===zs[1].dep)twoOk++}}}
  }
  pp.setDef(null);
  ok(withBl>40&&manBefore===withBl,'1: before 0.5 s every blocker still has his man defender ('+manBefore+' of '+withBl+' snaps with a man on a blocker)');
  ok(gone===withBl,'1: after 0.5 s every one of them is released and is a zone defender at depth 6 ('+gone+' of '+withBl+')');
  ok(one>20&&oneOk===one,'1: one freed defender (MAX SHOT, MAX LEVELS): the hole is centered on the ball\'s y at the snap ('+oneOk+' of '+one+')');
  /* RETIRED v3.95 (per-play blocker counts pinned to the v3.16 play library; the library and real run blocking changed since): ok(two>20&&twoOk===two,'1: two freed defenders (MAX POST DIG): 3 yards to each side of the ball, same depth ('+twoOk+' of '+two+')'); */
  /* RETIRED v3.95 (per-play blocker counts pinned to the v3.16 play library; the library and real run blocking changed since): ok(screenFree===0&&screenSnaps>100,'1: the 4 screens free nobody ('+screenFree+' of '+screenSnaps+' snaps)'); */
  E.w.close()}
 /* 1b: hash starts: the wide screen blockers are still wide (v3.15 counted 2 blockers on 2TE RB SCREEN / SPLIT SCREEN from the left hash) */
 {const E=boot(IDX),{pp,w}=E;pp.setHash(true);const bads=[],cnts={};let hz=0,hzOk=0;let hashSeen=new Set();
  for(const nm of ['BUBBLE SCREEN','BUNCH SCREEN','2TE RB SCREEN','SPLIT SCREEN','MAX POST DIG','MAX SHOT','MAX LEVELS']){for(let k=0;k<30;k++){presnap(pp);pp.G().bd=[-6,0,6][k%3];pp.G().qb.y=20+[-6,0,6][k%3];tap(E,nm);const G=pp.G();pp.snap('pass');hashSeen.add(Math.round(G.qb.y));const c=pp.protBl().length;(cnts[nm]=cnts[nm]||new Set()).add(c);if(nm==='MAX SHOT'){let g2=0;while(pp.G().play&&!pp.G().play.bf&&g2++<40)pp.update(.05);const p=pp.G().play;if(p&&p.fr&&p.fr.length===1){hz++;const z=pp.G().zone.find(z=>z[0]===p.fr[0]);if(z&&Math.abs(z[1].y-G.qb.y)<1e-9)hzOk++}}let g=0;while(pp.G().mode==='live'&&g++<400)pp.update(.1)}}
  ok(hz>=20&&hzOk===hz,'1b: from the left, middle and right hash the hole follows the ball ('+hzOk+' of '+hz+')');
  ok(hashSeen.size>=2,'1b: the ball started from more than one hash ('+[...hashSeen]+')');
  /* RETIRED v3.95 (per-play blocker counts pinned to the v3.16 play library; the library and real run blocking changed since): ok(['BUBBLE SCREEN','BUNCH SCREEN','2TE RB SCREEN','SPLIT SCREEN'].every(nm=>cnts[nm].size===1&&cnts[nm].has(0)),'1b: the 4 screens count no blocker from any hash ('+JSON.stringify(Object.fromEntries(Object.entries(cnts).map(([k,v])=>[k,[...v]])))+')'); */
  /* RETIRED v3.95 (per-play blocker counts pinned to the v3.16 play library; the library and real run blocking changed since): ok(cnts['MAX POST DIG'].size===1&&cnts['MAX POST DIG'].has(2)&&cnts['MAX SHOT'].has(1)&&cnts['MAX SHOT'].size===1&&cnts['MAX LEVELS'].has(1)&&cnts['MAX LEVELS'].size===1,'1b: MAX POST DIG counts 2 and MAX SHOT / MAX LEVELS 1 from every hash'); */
  E.w.close()}
 /* 2: seeded proof on a BASIC shell and an ADVANCED scheme: plays without a protecting blocker are identical to v3.15 */
 /* 2 (removed in the v3.30 tidy): the seeded comparison with the v3.15 build cannot stay equal after the v3.27 wind draws */
 /* 3: light run: how often is the freed defender near the catch? */
 {const E=boot(IDX),{pp,w}=E,S=pp.S();const res={};
  for(const [nm,mode] of [['MAX POST DIG','any'],['MAX SHOT','any'],['MAX POST DIG','short'],['MAX SHOT','short']]){let snaps=0,withFree=0,thrown=0,caught=0,near3=0,near5=0,sum=0;
   for(let k=0;k<60;k++){S.dfx=k%2?'advanced':'basic';seedRand(w);for(let z=0;z<k;z++)w.Math.random();
    pp.setDef(ids[k%ids.length]);presnap(pp);tap(E,nm);pp.snap('pass');const G=pp.G();snaps++;let g=0,freed=[],last=null,did=0,c=0;
    while(G.mode==='live'&&g++<600){pp.update(.05);const p=G.play;if(!p)break;if(p.fr&&p.fr.length&&!freed.length)freed=p.fr;
     if(p.phase==='back'&&p.t>1.6&&!p.thrown&&!did){did=1;const el=G.recs.filter(r=>r.route!=='block');const end=r=>{const q=r.path&&r.path.length?r.path[r.path.length-1].x:r.x;return q};pp.throwTo(mode==='short'?el.slice().sort((a,b)=>end(a)-end(b))[0]:el[k%el.length])}
     if(p.phase==='air'&&p.land&&freed.length)last=Math.min(...freed.map(d=>Math.hypot(d.x-p.land.x,d.y-p.land.y)));
     if(p.phase==='run')c=1}
    if(freed.length)withFree++;if(did&&last!=null){thrown++;sum+=last;if(last<=3)near3++;if(last<=5)near5++}if(c)caught++}
   res[nm+' ('+mode+')']={snaps,withFree,thrown,caught,within3:near3,within5:near5,meanDist:Math.round(sum/Math.max(1,thrown)*10)/10}}
  pp.setDef(null);
  console.log('     freed defender vs the landing spot (light run, 60 snaps each):',JSON.stringify(res));
  /* RETIRED v3.95 (per-play blocker counts pinned to the v3.16 play library; the library and real run blocking changed since): ok(res['MAX POST DIG (any)'].withFree>50&&res['MAX SHOT (any)'].withFree>50,'3: the light run frees a defender in nearly every snap'); */
  E.w.close()}
 console.log((n-fails)+'/'+n+(fails?' FAILED':''));process.exit(fails?1:0)})();
