const PPV=require('./ver.js');
/* v3.30 check (Dec 10, 2026): BALANCE CHANGES 6: FIRE X and MUG really send 5. usage: node v330.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v329/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.30').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('100').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.30, sw.js pp-v100');
function sig(index,def,seed){const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx=/^(c[0-9]|c2m|bear|t2|b1|fz|six|sb|pv)$/.test(def)?'basic':'advanced';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();pp.setDef(def);Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null});pp.setPresnap();
 pp.cdSet(0);pp.applyCall();pp.snap('pass');
 const te=G.recs[4],rush=G.rush.length,teCov=G.cover.some(c=>c[1]===te),teLb=G.cover.some(c=>c[1]===te&&G.lb.includes(c[0])),rbCov=G.cover.some(c=>c[1]===G.recs[3]),lbRush=G.lb.filter(l=>G.rush.includes(l)).length;
 let k=0,pos=null;while(G.mode==='live'&&k++<3000){pp.update(.02);if(k===25)pos=G.defs.map(d=>d.x.toFixed(3)+','+d.y.toFixed(3)).join(';')}
 const r={rush,teCov,teLb,rbCov,lbRush,pos,errs:E.errs.length,end:G.mode+':'+G.los+':'+G.down};E.w.close();return r}
(async()=>{
 for(const seed of[77,78,79]){
  for(const d of['firex','mug']){const a=sig(IDX,d,seed),b=sig(PREV,d,seed);
   ok(a.rush===5&&!a.teLb&&a.errs===0&&b.rush===4,'1: '+d+' seed '+seed+': 5 rush and no rusher pulled back for the TE (rush '+a.rush+', a linebacker on the TE '+a.teLb+'; v3.29: rush '+b.rush+', linebacker on the TE '+b.teLb+')')}}
 {const a=sig(IDX,'mug',77);ok(a.lbRush===2,'2: MUG: both linebackers rush (LB rushers '+a.lbRush+'; the TE stays with his man DB, the RB with the dropping tackle by the v3.09 rule)')}
 for(const d of['c3','b1','c0','b1drop','c0mug']){const a=sig(IDX,d,77),b=sig(PREV,d,77);ok(a.pos===b.pos&&a.end===b.end&&a.rush===b.rush&&a.teCov===b.teCov&&a.errs===0,'3: '+d+' identical to v3.29 on the seeded snap (rush '+a.rush+')')}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
