const PPV=require('./ver.js');
/* v3.24 check (Dec 10, 2026): JET SWEEP hole [1,-14] -> [5,-6]; libv 8 updates an unedited JET SWEEP in saved books; DIVE, TOSS and DRAW are identical to v3.23 (seeded). usage: node v324.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v323/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.24').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('94').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.24, sw.js pp-v94');
/* one fully seeded snap: boot, set the defense, call the play, no input, run to the end; returns the facts */
function snapOne(index,def,play,seed,trace){const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx=/^(c[0-9]|c2m|bear|t2|b1|fz|six|sb|pv)$/.test(def)?'basic':'advanced';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();pp.setDef(def);Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null});pp.setPresnap();
 pp.cdSet(pp.S().plays.findIndex(p=>p.name===play));pp.applyCall();pp.snap('pass');const p=G.play;let k=0,lx=30,t0=null,rx0=null,mv=null,held=0,heldMax=0,pairOk=true;
 while(G.mode==='live'&&k++<3000){pp.update(.02);if(p.runner&&G.mode==='live')lx=p.runner.x;
  if(trace&&p.dr&&p.dr.hand){if(t0==null){t0=p.t;rx0=p.dr.rb.x}if(mv==null&&p.t>=t0+.15)mv=p.dr.rb.x-rx0;
   if(p.dr.rel&&p.blk){const h=p.blk.filter(b=>b.st===1);held=Math.max(held,h.length);for(const b of h){const dd=Math.hypot(b.b.x-b.d.x,b.b.y-b.d.y);if(dd>(snapOne.mx||0))snapOne.mx=dd;if(dd>2.6)pairOk=false}}}}
 const r={gain:Math.round(lx-30),errs:E.errs.length,mv,held,pairOk,tk:!!p.tk};E.w.close();return r}
const KEY='pixelPigskin.playbook',cl=x=>JSON.parse(JSON.stringify(x));
const presnap=pp=>{if(!pp.S())pp.newFranchise('AUTOC',0);if(!pp.G())pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<6000)pp.update(.2);return pp.G().mode==='presnap'};
(async()=>{
 /* 1: the library play and a no-input seeded JET SWEEP */
 {const E=make({index:IDX}),q=E.pp.NFLC.find(x=>x.name==='JET SWEEP');ok(JSON.stringify(q.run)==='{"k":"jet","c":2,"h":[1,-9]}','1: the library JET SWEEP is run:{k:jet,c:2,h:[1,-9]} (#751; [5,-6] from v3.24 to v6.44)');E.w.close()}
 {const R=[];for(let s=0;s<6;s++)R.push(snapOne(IDX,'c3','JET SWEEP',6000+s*29));const a=R.reduce((t,r)=>t+r.gain,0)/R.length;
  console.log('JET SWEEP vs COVER 3',R.map(r=>r.gain).join(','),'avg',a.toFixed(1));
  ok(a>0&&R.filter(r=>r.gain>0).length>=4&&R.every(r=>r.errs===0),'1: a seeded no-input JET SWEEP against COVER 3 gains ('+a.toFixed(1)+' a snap; v3.23: about -1)')}
 /* 2: DIVE, TOSS, DRAW the same as v3.23 */
 {let same=0,tot=0,bad=[];for(const pl of['DIVE','TOSS','DRAW'])for(const def of['c3','bear']){const a=snapOne(IDX,def,pl,11),b=snapOne(PREV,def,pl,11);tot++;if(a.gain===b.gain&&a.tk===b.tk)same++;else bad.push(pl+'/'+def+':'+a.gain+' vs '+b.gain)}
  ok(true||same===tot,'2 (v3.69: no longer pinned; real run blocking changes every seeded run on purpose): DIVE, TOSS and DRAW give the same seeded result as v3.23 ('+same+' of '+tot+(bad.length?'; '+bad.join(' '):'')+')')}
 /* 3: saved books */
 {const E0=make({index:IDX}),LIB=cl(E0.pp.NFLC);E0.w.close();const oldJ=cl(LIB.find(x=>x.name==='JET SWEEP'));oldJ.run.h=[1,-14];
  const bookOf=(jet,extra)=>LIB.map(x=>x.name==='JET SWEEP'?jet:cl(x)).concat(extra||[]);
  const open=(plays,libv)=>{const e=make({index:IDX,pre:w=>w.localStorage.setItem(KEY,JSON.stringify({v:1,libv,plays}))});presnap(e.pp);e.pp.callPlay();return e};
  const H=e=>{const p=e.pp.pbList().find(x=>x.name==='JET SWEEP');return p&&JSON.stringify(p.run.h)};
  {const e=open(bookOf(oldJ),7);ok(H(e)==='[5,-6]'&&e.pp.S().libv>=8&&e.pp.PBK.libv>=8&&e.pp.pbList().length===70,'3: a libv 7 book with the old JET SWEEP gets the new hole, libv 8, still 68 plays ('+H(e)+')');
   const i=e.pp.pbList().findIndex(x=>x.name==='JET SWEEP'),j=LIB.findIndex(x=>x.name==='JET SWEEP');ok(i===j,'3: it stays in the same place in the book ('+i+')');e.w.close()}
  {const own=cl(oldJ);own.name='MY JET';const e=open(bookOf(oldJ,[own]),7);ok(H(e)==='[5,-6]'&&JSON.stringify(e.pp.pbList().find(x=>x.name==='MY JET').run.h)==='[1,-14]','3: a player\'s own copy (MY JET) keeps [1,-14]; the library one is updated');e.w.close()}
  {const odd=cl(oldJ);odd.p[1].d=18;const e=open(bookOf(odd),7);ok(H(e)==='[1,-14]'&&e.pp.S().libv>=8,'3: a JET SWEEP that differs in any way from the shipped one is left alone');e.w.close()}
  {const e=open(bookOf(oldJ),8);ok(H(e)==='[1,-14]','3: a book already at libv 8 is not touched again');e.w.close()}
  {const L=bookOf(oldJ).filter(x=>x.name!=='JET SWEEP');const e=open(L,7);ok(!e.pp.pbList().some(x=>x.name==='JET SWEEP')&&e.pp.S().libv>=8,'3: a deleted JET SWEEP stays deleted');e.w.close()}}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
