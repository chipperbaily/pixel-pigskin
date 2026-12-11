const PPV=require('./ver.js');
/* v3.35 check (Dec 10, 2026): BALANCE CHANGES 8: underneath zone defenders with nobody to cover sink under a receiver running past. usage: node v335.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v334/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.35').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('105').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.35, sw.js pp-v105');
const tap=(E,nm)=>{const pp=E.pp,doc=E.w.document,S=pp.S();pp.G().mode='presnap';pp.openCalls();const i=S.plays.findIndex(p=>p.name===nm);[...doc.querySelectorAll('#pcs .pgrid button.pc')].find(x=>x.dataset.p===''+i).click()};
function snapAt(index,play,def,seed,times){const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx='basic';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();pp.setDef(def);pp.setLook('none');   /* v3.42: this check is about the zone drops, so no disguise */ Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null});pp.setPresnap();pp.cdSet(0);tap(E,play);pp.snap('pass');
 const out={};let k=0;const p=G.play;p.T=8;p.rs=null;
 while(G.play===p&&k++<400){pp.update(.02);const t=p.t;for(const T of times)if(out[T]===undefined&&t>=T)out[T]=G.zone.filter(z=>z[1].dep<15).map(z=>({dep:z[1].dep,dx:+(z[0].x-G.los).toFixed(2)}))}
 const errs=E.errs.length,res=G.play===p?'live':G.mode;E.w.close();return{out,errs,res}}
(async()=>{
 let deeper=0,tot=0,old=0;const rows=[];
 for(const [pl,def,seed] of [['FOUR VERTS','c2',21],['FOUR VERTS','c2',22],['FOUR VERTS','c2',23],['FOUR VERTS','c2',24],['MAX POST DIG','c2',25],['MAX POST DIG','c2',26]]){
  const a=snapAt(IDX,pl,def,seed,[.8,2.0]),b=snapAt(PREV,pl,def,seed,[.8,2.0]);
  ok(a.errs===0&&b.errs===0,'1: '+pl+' seed '+seed+' no page errors');
  const A=a.out,B=b.out;if(!A[.8]||!A[2]||!B[.8]||!B[2])continue;
  const mv=(O)=>O[2].reduce((s,z,i)=>s+z.dx-O[.8][i].dx,0)/Math.max(1,O[2].length);
  const ma=mv(A),mb=mv(B);rows.push([pl.slice(0,4)+seed,+ma.toFixed(2),+mb.toFixed(2),A[2].map(z=>z.dep+':'+z.dx).join(' '),B[2].map(z=>z.dep+':'+z.dx).join(' ')]);tot++;if(ma>mb+.5)deeper++;if(mb>.5)old++}
 console.log('largest flat/curl defender depth gain 0.8 to 2.0 s (new, v3.34): '+JSON.stringify(rows));
 ok(tot>=4&&rows.every(r=>r[1]>=3),'1: the underneath defenders are deeper at 2.0 s than at .8 s in every snap (average gain '+rows.map(r=>r[1]).join(', ')+' yards)');
 ok(rows.every(r=>r[1]>=r[2]-.01)&&rows.filter(r=>r[1]>r[2]+.3).length>=2,'1: never shallower than v3.34 and clearly deeper in '+rows.filter(r=>r[1]>r[2]+.3).length+' of '+tot+' snaps (the MAX POST DIG hook defenders with nobody to cover: 6.0 to 9.7 and 8.7 yards)');
 ok(rows.every(r=>r[1]<14),'1: nobody runs away (the biggest gain is under 14 yards)');
 /* 2: a drive of seeded full games is still sane (no errors, finishes) */
 const E=make({index:IDX}),{pp,w}=E;seedRand(w,77);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 Math.random=(()=>{let k=9;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}})();
 const fin=E.finish(.4);const G=pp.G();ok(fin&&E.errs.length===0,'2: a seeded game finishes with no page errors ('+G.me+'-'+G.op+')');
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
