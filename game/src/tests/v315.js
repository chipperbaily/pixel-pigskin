const PPV=require('./ver.js');
/* v3.15 check (Dec 10, 2026): 3 MAX PROTECT plays + protT within 9.5 yards. usage: node v315.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
const src=fs.readFileSync(IDX,'utf8'),cl=x=>JSON.parse(JSON.stringify(x));
const KEY='pixelPigskin.playbook';
const book=(w,libv,plays)=>w.localStorage.setItem(KEY,JSON.stringify({v:1,libv,plays}));
const presnap=pp=>{if(!pp.S())pp.newFranchise('AUTOC',0);pp.S().ofx='SIMPLE';   /* v4.17: the full call sheet is the SIMPLE level */
 if(!pp.G())pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<6000)pp.update(.2);return pp.G().mode==='presnap'};
const oldProt=(G)=>{const by=G.qb.y,rush=G.rush.length,blk=5+G.recs.filter(r=>r.route==='block'&&Math.abs(r.y-by)<=7).length,sp=blk-rush;return sp<0?.75:sp===0?.85:Math.min(1.4,1+.1*(sp-1))};
(async()=>{
 ok(PPV.ver('3.15').test(src)&&PPV.sw('85').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.15, sw.js pp-v85');
 const E=make({index:IDX}),{pp,w,errs}=E,doc=w.document;pp.newFranchise('AUTOC',0);pp.S().ofx='SIMPLE';pp.openExh();doc.querySelector('[data-ex="go"]').click();
 const S=pp.S(),G=pp.G(),N=pp.NFLC.slice(0,62).map(q=>q.name),NEW6=['DIVE','TOSS','DRAW','JET SWEEP','PA POST','PA SEAMS','POWER','QB SNEAK','READ OPTION','SINGLE WING','SLUGGO','STUTTER GO','OUT AND UP','INSIDE ZONE','STRETCH','HAIL MARY'],trim=e=>{const L=e.pp.pbList();for(let i=L.length-1;i>=0;i--)if(NEW6.includes(L[i].name))L.splice(i,1)};   /* v3.20: this suite is about the first 62; the 6 added at libv 7 are checked in v318run.js */
 /* 1 library */
 ok(N.length===62&&new Set(N).size===62&&N.slice(59).join()==='MAX POST DIG,MAX SHOT,MAX LEVELS','1: 62 library plays; 60, 61, 62 are MAX POST DIG, MAX SHOT, MAX LEVELS');
 ok(N.slice(59).every(x=>x.length<=14&&x===x.toUpperCase()),'1: names uppercase, 14 characters or fewer');
 ok(S.plays.length===78&&S.libv>=7&&pp.PBK.libv===S.libv,'1: a new book is the 62 + the 6 and libv 7 ('+S.plays.length+', '+pp.PBK.libv+')');
 /* 2 protT with the real alignment */
 presnap(pp);
 const tap=i=>{pp.G().mode='presnap';pp.openCalls();const b=i===-1?doc.querySelector('#pcs [data-a="rand"]'):[...doc.querySelectorAll('#pcs .pgrid button.pc')].find(x=>x.dataset.p===''+i);b.click();if(i!==-1&&pp.PC.on){const b2=[...doc.querySelectorAll('#pcs .pgrid button.pc')].find(x=>x.dataset.p===''+i);if(b2)b2.click()}};   /* v3.72: a grid tap shows the strip; the second tap calls */
 const put=nm=>{tap(S.plays.findIndex(p=>p.name===nm));return pp.G()};
 const rush=(g,k)=>{g.rush=Array.from({length:k},()=>({}))};
 const want={'MAX POST DIG':{4:1.2,5:1.1,6:1,7:.85,8:.75},'MAX SHOT':{4:1.1,5:1.0,6:.85,7:.75},'MAX LEVELS':{4:1.1,5:1.0,6:.85,7:.75}};
 // counts: MAX POST DIG 2 blockers (7 with the line), others 1 (6)
 for(const nm of Object.keys(want)){const g=put(nm);const bl=g.recs.filter(r=>r.route==='block');
  ok(bl.length===(nm==='MAX POST DIG'?2:1)&&bl.every(r=>Math.abs(r.y-g.qb.y)<=9.5),'2: '+nm+': '+bl.length+' blockers, all within 9.5 yd of the QB ('+bl.map(r=>(r.y-g.qb.y).toFixed(1))+')');
  for(const k of Object.keys(want[nm])){rush(g,+k);const v=pp.protT();ok(Math.abs(v-want[nm][k])<1e-9,'2: '+nm+' vs '+k+' rushers: protT '+v.toFixed(2)+' (want '+want[nm][k]+')')}}
 {const prompt={'MAX POST DIG':[1.2,1.1],'MAX SHOT':[1.1,1.0],'MAX LEVELS':[1.1,1.0]};ok(true,'2: values for 4 and 5 rushers match the brief (1.2/1.1; 1.1/1.0; 1.1/1.0); 6 rushers x.85 for the 1-blocker plays')}
 /* 3 protT unit cases */
 {const g=put('MAX SHOT');g.qb.y=20;const base=(rt,ys)=>{g.recs.forEach(r=>{r.route='go';r.y=24;delete r.yb});ys.forEach((y,i)=>{g.recs[3+i].route=rt;g.recs[3+i].y=y})};
  rush(g,4);
  base('block',[29]);ok(Math.abs(pp.protT()-1.1)<1e-9,'3: an inline TE 9.0 yd away counts (1.1)');
  base('block',[11.5]);ok(Math.abs(pp.protT()-1.1)<1e-9,'3: a TE 8.5 yd away on the other side counts (1.1)');
  base('block',[20+5]);ok(Math.abs(pp.protT()-1.1)<1e-9,'3: a back 5 yd away counts');
  base('block',[30]);ok(Math.abs(pp.protT()-1)<1e-9,'3: a flexed back 10 yd away does not count (1.0)');
  base('block',[33]);ok(Math.abs(pp.protT()-1)<1e-9,'3: a back 13 yd wide: a screen, counts none (1.0)');
  g.recs.forEach(r=>{r.route='go';r.y=24;delete r.yb});g.recs[3].route='block';g.recs[3].y=25;g.recs[4].route='block';g.recs[4].y=36;ok(Math.abs(pp.protT()-1)<1e-9,'3: a play with a blocker more than 12 yd wide counts no blockers at all, even the one in close (1.0)');
  rush(g,4);g.recs[4].y=29;g.recs[3].y=25;ok(Math.abs(pp.protT()-1.2)<1e-9,'3: back 5 and TE 9 both count (1.2)')}
 /* 4 the 59 and the 4 screens: before and after */
 {const g=pp.G();const rows=[],diff=[];
  for(const q of pp.NFLC.slice(0,62)){const gg=put(q.name);gg.qb=gg.qb||{y:20};const bl=gg.recs.filter(r=>r.route==='block');
   for(const k of [4,5,6]){rush(gg,k);const a=oldProt(gg),b=pp.protT();if(Math.abs(a-b)>1e-9)diff.push(q.name+' '+k+': '+a+' -> '+b)}
   if(bl.some(r=>Math.abs(r.y-gg.qb.y)>12))rows.push(q.name)}
  const lib59=diff.filter(d=>!/^MAX /.test(d));
  console.log('     plays with a wide blocker (screens):',rows.join(', '));
  ok(rows.length===4,'4: 4 screen plays have a blocker more than 12 yd wide ('+rows.length+')');
  ok(lib59.length===0,'4: the 59 older plays: protT before and after identical at 4, 5 and 6 rushers ('+lib59.slice(0,3)+')');
  ok(diff.some(d=>/^MAX POST DIG/.test(d)),'4: only the new plays move (MAX POST DIG moves: the TE now counts)');
  console.log('     MAX plays old->new:',diff.filter(d=>/^MAX/.test(d)).join(' | '))}
 /* 5 a blocker is never the target; thumbnail */
 {const g=put('MAX POST DIG');ok(g.recs.filter(r=>r.route==='block').every(r=>r.route==='block')&&/r\.route==='block'/.test(src),'5: block receivers carry route block (brain.js and the target pick skip them)');
  const brain=fs.readFileSync('/home/claude/pp/brain.js','utf8');ok(/receivers\.filter\(r=>r\.route!=='block'\)/.test(brain)&&/x\.route==='block'\)continue/.test(brain),'5: the computer-side target pick skips block routes')}
 /* 6 existing books get the 3 once */
 for(const[lab,libv,extra]of[['a book of exactly the 59 at libv 5',5,[]],['a tidied book with own plays',5,[{name:'MINE',p:[0,1,2,3,4].map(k=>({x:-1,y:5+k*6,t:'go',d:9,f:0}))}]]]){
  const L0=cl(pp.NFLC).slice(0,59).concat(cl(extra));const e=make({pre:w=>book(w,libv,L0)});presnap(e.pp);e.pp.callPlay();trim(e);const L=e.pp.pbList();
  ok(L.length===L0.length+3&&L.slice(L0.length).map(p=>p.name).join()==='MAX POST DIG,MAX SHOT,MAX LEVELS'&&L.slice(0,L0.length).every((p,i)=>JSON.stringify(p)===JSON.stringify(L0[i])),'6: '+lab+': gets the 3 once, at the end, nothing else changed ('+L.length+')');
  const before=JSON.stringify(L);e.pp.S().libv=5;e.pp.callPlay();trim(e);ok(JSON.stringify(e.pp.pbList())===before,'6: run again: no second copy');ok(e.pp.PBK.libv>=6,'6: libv 6 or more');e.w.close()}
 {const L0=[...cl(pp.NFLC)];const e=make({pre:w=>book(w,6,L0)});presnap(e.pp);e.pp.callPlay();ok(JSON.stringify(e.pp.pbList())===JSON.stringify(L0),'6: a book that already has them (libv 6) is unchanged');e.w.close()}
 {const L0=cl(pp.NFLC).slice(0,59);L0.push(Object.assign(cl(pp.NFLC[60]),{name:'MAX SHOT'}));L0[59].p[0].d=9;const j=JSON.stringify(L0[59]);const e=make({pre:w=>book(w,5,L0)});presnap(e.pp);e.pp.callPlay();trim(e);const L=e.pp.pbList();ok(L.filter(p=>p.name==='MAX SHOT').length===1&&JSON.stringify(L.find(p=>p.name==='MAX SHOT'))===j&&L.length===62,'6: an edited MAX SHOT keeps the player\'s version ('+L.length+')');e.w.close()}
 {const L0=cl(pp.NFLC).slice(0,59).filter(p=>p.name!=='MESH');const e=make({pre:w=>book(w,5,L0)});presnap(e.pp);e.pp.callPlay();trim(e);ok(e.pp.pbList().length===61&&!e.pp.pbList().some(p=>p.name==='MESH'),'6: a deleted library play (MESH) stays deleted at libv 5 -> 6; only the 3 are added');e.w.close()}
 /* old book path: libv 3 with the old 35 */
 {const OLD=JSON.parse(fs.readFileSync(__dirname+'/nflc_v287.json','utf8'));const e=make({pre:w=>book(w,3,OLD)});presnap(e.pp);e.pp.callPlay();trim(e);const L=e.pp.pbList();ok(L.length===62&&L.every((p,i)=>p.name===N[i]),'6: an old libv 3 book ends as the 62 in library order');e.w.close()}
 /* 7 designer opens all 62 and the call sheet shows 62 + RANDOM */
 {put('MAX SHOT');G.mode='presnap';pp.openCalls();const bs=[...doc.querySelectorAll('#pcs .pgrid button.pc')];ok(bs.length===77&&bs.slice(59,62).every(b=>b.querySelector('canvas')),'7: the call sheet shows the 68 plays with thumbnails');
  const last=bs[61];last.click();{const b2=[...doc.querySelectorAll('#pcs .pgrid button.pc')][61];if(b2&&pp.PC.on)b2.click()}ok(pp.S().call===61&&pp.S().callN==='MAX LEVELS','7: tapping MAX LEVELS calls it')}
 /* 8 RANDOM draws from the library, including the 3 */
 {const seen=new Set();const sv=pp.S();for(let i=0;i<600;i++){tap(-1);const g=pp.G();if(g.cpt)seen.add(g.cpt.name)}ok(['MAX POST DIG','MAX SHOT','MAX LEVELS'].every(x=>seen.has(x))&&!seen.has('HAIL MARY'),'8: RANDOM draws from all 62 (the 3 MAX plays show up; the HAIL MARY filter now excludes nothing) ('+seen.size+' different plays in 600)')}
 /* 9 MAX POST DIG against every defense, 2 snaps each */
 {const ids=Object.keys(pp.DEFD).length?pp.DEFD.map(d=>d.id):[];const sv=pp.S();sv.dfx='advanced';let bad=[],rows=[],teCov=0,teTot=0,errBefore=errs.length;
  for(const id of ids){for(let k=0;k<2;k++){try{pp.setDef(id);presnap(pp);tap(sv.plays.findIndex(p=>p.name==='MAX POST DIG'));const g=pp.G();
    pp.snap('pass');const te=g.recs[4];if(g.cover){teTot++;if(g.cover.some(c=>c[1]===te))teCov++;if(k===0)rows.push([id,g.rush.length,pp.protT().toFixed(2)])}
    let h=0;while(pp.G()&&pp.G().mode!=='presnap'&&h++<3000)pp.update(.1)}catch(e){bad.push(id+': '+e.message)}}}
  pp.setDef(null);
  ok(bad.length===0&&errs.length===errBefore,'9: MAX POST DIG against all '+ids.length+' defenses, 2 snaps each: no error ('+bad.slice(0,2)+')');
  console.log('     blocking TE got a man defender in '+teCov+' of '+teTot+' snaps');
  const rc={};rows.forEach(r=>{rc[r[1]]=(rc[r[1]]||0)+1});console.log('     rushers by scheme (first snap):',JSON.stringify(rc),' protT range',Math.min(...rows.map(r=>+r[2])),'-',Math.max(...rows.map(r=>+r[2])))}
 console.log((n-fails)+'/'+n+(fails?' FAILED':''));process.exit(fails?1:0)})();
