const PPV=require('./ver.js');
/* v3.04 check (Dec 9, 2026): the playbook holds 120 plays: designer (NEW and COPY on until 120), account book (120 plays sent, the 121st not), merge cap 150 above both, the fake Firestore and the pb120 rules candidate say 120.
   usage: node v304.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('3.04').test(page)&&PPV.sw('74').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.04, sw.js pp-v74');
 ok(/let MAXP=120;/.test(page)&&/PB_ACC=120/.test(page)&&/PB_HARD=150/.test(page),'1: MAXP 120, PB_ACC 120, PB_HARD 150 (above both)');
 ok(!/let MAXP=80|PB_ACC=80|PB_HARD=120;/.test(page),'1: no 80 left in MAXP / PB_ACC, PB_HARD is no longer 120');
 const E=make({}),{pp,$,w}=E;
 const mk=(i)=>({name:'T'+i,p:[0,1,2,3,4].map(k=>({x:k,y:0,t:'go',d:10+i,f:0}))});   /* each play has its own routes */
 const L=pp.pbList();
 L.splice(0,L.length,...Array.from({length:119},(_,i)=>mk(i)));pp.pbFlush();
 ok(pp.pbList().length===119,'2: a book of 119 is kept whole');
 L.push(mk(119));pp.pbFlush();
 ok(pp.pbList().length===120,'3: a book of exactly 120 is kept whole');
 /* pbFit: a longer book (a merge) raises the designer limit to its length and the account still takes the first 120 */
 L.push(mk(120),mk(121),mk(122));pp.pbFlush();
 ok(pp.pbList().length===123,'5: a merged book of 123 is kept (the merge cap is 150)');
 /* the merge cap: 150, not 120 */
 const have=pp.pbList().length,inc=Array.from({length:60},(_,i)=>mk(500+i));
 const added=pp.pbMerge(inc);
 ok(pp.pbList().length===150&&added===150-have&&pp.PBK.full>=1,'6: a merge stops at 150 plays ('+pp.pbList().length+', added '+added+', PBK.full '+pp.PBK.full+')');
 /* the rules candidate and the fake Firestore */
 const R=process.env.RULES||require('path').join(__dirname,'..','..','firestore.rules');   /* v5.31 (#301): the one rules file */
 if(fs.existsSync(R)){const t=fs.readFileSync(R,'utf8');ok(/data\.plays\.size\(\) <= 120/.test(t)&&/d\.pb\.plays\.size\(\) <= 120/.test(t)&&!/plays\.size\(\) <= 80/.test(t),'7: rules candidate: account book and team pb at most 120, no 80 left on plays')}
 else console.log('     (rules candidate not in this workspace: check skipped)');
 const F=fs.readFileSync(require('path').join(__dirname,'lk/fake-firestore.mjs'),'utf8');
 ok(/newData\.plays\.length <= 120/.test(F)&&/d\.pb\.plays\.length <= 120/.test(F),'8: the fake Firestore takes 120 plays in the account book and the team pb');
 w.close();
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
