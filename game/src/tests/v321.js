const PPV=require('./ver.js');
/* v3.21 check (Dec 10, 2026): no untouchable moment (r.inv) after a catch against man coverage (p2.js resolveCatch). usage: node v321.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html';
ok(PPV.ver('3.22').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('92').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.22, sw.js pp-v92');
/* throw to a receiver at a set depth against a forced defense; return r.inv at the catch, or null (no catch) */
function trial(def,depth,seed){const PN=depth>=12?'DAGGER':'SMASH';const E=make({index:IDX}),{pp,w}=E;let k=seed;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};
 pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.setDef(def);pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();G.los=30;G.down=1;G.fd=40;G.bd=0;pp.setPresnap();const i=pp.S().plays.findIndex(p=>p.name===PN);pp.cdSet(i<0?0:i);pp.applyCall();
 pp.snap('pass');const p=G.play;let r=null,inv=null,famOk=G.def&&G.def.id===def,fam=G.def&&G.def.fam;
 for(let t=0;t<1500&&G.mode==='live';t++){pp.update(.02);
  if(p.phase==='back'&&!p.thrown&&p.t>.9){const c=G.recs.filter(x=>x.route!=='block').sort((a,b)=>Math.abs((a.x-G.los)-depth)-Math.abs((b.x-G.los)-depth))[0];if(c)pp.throwTo(c)}
  if(p.phase==='run'&&p.type==='pass'&&inv==null){inv=p.runner.inv;r=p.runner;break}}
 E.w.close();return{inv,fam,famOk,ex:r?r.x-30:null}}
(async()=>{
 const R={};for(const[def,dp]of[['c1',6],['c2m',6],['c3',6],['c2',6],['c1',16],['c3',16]]){const got=[];for(let s=1;s<=30&&got.length<2;s++){const t=trial(def,dp,918273+s*7);if(t.inv!=null&&(dp<12||t.ex>=12))got.push(t)}R[def+dp]=got}
 const sh=(k)=>R[k].map(t=>t.inv+'@'+(t.ex!=null?t.ex.toFixed(0):'?')+t.fam).join(' ');
 console.log(Object.keys(R).map(k=>k+': '+sh(k)).join('\n'));
 ok(R.c16.length&&R.c16.every(t=>t.inv===0&&t.fam==='M'),'1: a short catch against COVER 1 (man): no untouchable moment (inv 0)');
 ok(R.c2m6.length&&R.c2m6.every(t=>t.inv===0&&t.fam==='M'),'1: a short catch against COVER 2 MAN: inv 0');
 ok(R.c36.length&&R.c36.every(t=>t.inv===.25&&t.fam==='Z'),'2: a short catch against COVER 3 (zone): inv .25 as before');
 ok(R.c26.length&&R.c26.every(t=>t.inv===.25),'2: and against COVER 2 (zone): .25');
 ok(R.c116.length&&R.c116.every(t=>t.inv===0&&t.ex>=12)&&R.c316.length&&R.c316.every(t=>t.inv===0&&t.ex>=12),'3: a catch 12+ yards out: inv 0 against both (as before)');
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
