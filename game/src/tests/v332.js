const PPV=require('./ver.js');
/* v3.32 check (Dec 10, 2026): BALANCE CHANGES 7: man defenders drive on short routes; deep zone defenders take the most dangerous deep receiver. usage: node v332.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v331/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.32').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('102').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.32, sw.js pp-v102');
const tap=(E,nm)=>{const pp=E.pp,doc=E.w.document,S=pp.S();pp.G().mode='presnap';pp.openCalls();const i=S.plays.findIndex(p=>p.name===nm);[...doc.querySelectorAll('#pcs .pgrid button.pc')].find(x=>x.dataset.p===''+i).click()};
const dst=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* one seeded snap of PLAY against DEF; returns measurements at the times asked */
function snapAt(index,play,def,seed,times){const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx='basic';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();pp.setDef(def);Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null});pp.setPresnap();pp.cdSet(0);tap(E,play);pp.snap('pass');
 const out={};let k=0;const p=G.play;p.T=8;p.rs=null; /* the QB is kept clean (the sack time is moved out) so the deep routes can finish */
 while(G.play===p&&k++<400){pp.update(.02);const t=p.t;for(const T of times)if(out[T]===undefined&&t>=T){
   out[T]={man:G.cover.map(([d,r])=>[d,r]).filter(([d,r])=>r.route!=='block').map(([d,r])=>({r:r.name||'',dx:+(d.x-r.x).toFixed(2),dist:+dst(d,r).toFixed(2),rx:r.x-G.los})),
           nearest:G.recs.map(r=>{let m=99;for(const d of G.defs)m=Math.min(m,dst(d,r));return +m.toFixed(2)}),
           deep:G.zone.filter(z=>z[1].dep>=15).map(z=>({dep:z[1].dep,dx:+(z[0].x-G.los).toFixed(1),dy:+z[0].y.toFixed(1)})),recs:G.recs.map(r=>({x:+(r.x-G.los).toFixed(1),y:+r.y.toFixed(1)}))}}}
 const errs=E.errs.length;E.w.close();return{out,errs}}
(async()=>{
 /* 1: short routes against COVER 1 (CURL FLAT is no longer in the book: WING FLAT and TE SHALLOW stand in) */
 let better=0,total=0;const rows=[];
 for(const [pl,seed] of [['WING FLAT',11],['WING FLAT',12],['TE SHALLOW',13],['TE SHALLOW',14]]){const a=snapAt(IDX,pl,'c1',seed,[1.5]),b=snapAt(PREV,pl,'c1',seed,[1.5]);
  const A=a.out[1.5],B=b.out[1.5];if(!A||!B)continue;
  const sa=A.man.reduce((s,m)=>s+m.dist,0),sb=B.man.reduce((s,m)=>s+m.dist,0);rows.push([seed,sa.toFixed(1),sb.toFixed(1)]);total++;if(sa<=sb+.01)better++;
  ok(a.errs===0,'1: seed '+seed+' no errors')}
 console.log('WING FLAT / TE SHALLOW vs COVER 1, sum of man-to-receiver distances at 1.5 s (new, v3.31): '+JSON.stringify(rows));
 ok(total>=3&&better===total&&rows.some(r=>+r[1]<+r[2]-.3),'1: the man defenders are closer to their receivers at 1.5 s in every seeded snap ('+better+' of '+total+') and clearly closer in at least one');
 /* 2: FOUR VERTS against COVER 2: each deep safety plays ONE receiver (v3.32) instead of splitting two; by 3.0 s he is lined up within 2 yards of a receiver (not between two) */
 const lined=(o)=>{const deep=o.deep,recs=o.recs.filter(r=>r.x>=10);let c=0;for(const d of deep)if(recs.some(r=>Math.abs(r.y-d.dy)<=2))c++;return[c,deep.length]};
 const r2=[];for(const seed of [21,22,23,24]){const a=snapAt(IDX,'FOUR VERTS','c2',seed,[3.0]),b=snapAt(PREV,'FOUR VERTS','c2',seed,[3.0]);
  const A=a.out[3.0],B=b.out[3.0];if(!A||!B){ok(false,'2: seed '+seed+' reached 3.0 s');continue}
  const la=lined(A),lb=lined(B),w8=m=>Math.max(...m.recs.map((r,i)=>r.x>=12?m.nearest[i]:0));
  r2.push([seed,la.join('/'),lb.join('/'),w8(A),w8(B)]);ok(a.errs===0,'2: seed '+seed+' no errors')}
 console.log('FOUR VERTS vs COVER 2 at 3.0 s: [seed, safeties lined up on a receiver new, v3.31, loneliest deep receiver yards new, v3.31] '+JSON.stringify(r2));
 ok(r2.length===4&&r2.every(r=>r[1].split('/')[0]===r[1].split('/')[1])&&r2.some(r=>+r[1].split('/')[0]>+r[2].split('/')[0]),'2: in every seeded snap both safeties are lined up over a receiver at 3.0 s, and in at least one that is more than in v3.31');
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
