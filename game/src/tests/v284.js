const PPV=require('./ver.js');
/* v2.84 suite, moved to 120 in v3.04: the playbook holds 120 plays (designer, account book), the merge cap is 150, and the pb120 rules candidate says 120 (the same two lines the pb80 one changed). */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.84').test(page),'0: APP_VERSION is 2.84 or later');
 ok(PPV.sw('54').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: sw.js is pp-v54 or later');
 
 ok(/let MAXP=120;/.test(page)&&/PB_ACC=120/.test(page)&&/PB_HARD=150/.test(page)&&!/PLAYS_MAX/.test(page),'1: designer MAXP and account cap are 120, merge cap 150 (v2.88: no league cap, no playbook in the league)');
 ok(!/let MAXP=(40|80)|PB_ACC=(40|80)|PLAYS_MAX = 40/.test(page),'1: no 40 or 80 is left in those');
 const E=make({}),{pp}=E;
 const mk=(i)=>({name:'T'+i,p:[0,1,2,3,4].map(k=>({x:k,y:0,t:'go',d:10,f:0}))});
 const L=pp.pbList();L.splice(0,L.length,...Array.from({length:85},(_,i)=>mk(i)));pp.pbFlush();
 ok(pp.pbList().length===85,'2: a book of 85 plays is kept as it is (the designer limit is only for new plays) ('+pp.pbList().length+')');
 ok(pp.pbList().slice(0,120).length===85,'3: (v2.88: no league copy) the whole book of 85 is there');
 L.splice(0,L.length,...Array.from({length:60},(_,i)=>mk(i)));pp.pbFlush();
 ok(pp.pbList().length===60,'3: 60 plays stay whole (the old cap cut them to 40)');
 const key=JSON.parse(E.w.localStorage.getItem('pixelPigskin.playbook'));
 ok(key.plays.length===60&&JSON.stringify(key).length<40000,'4: 60 plays on the device: '+JSON.stringify(key).length+' characters');
 /* the rules (firestore.rules) */
 const R=fs.readFileSync(process.env.RULES||require('path').join(__dirname,'..','..','firestore.rules'),'utf8')   /* v5.31 (#301): the one rules file */;
 ok(/data\.plays\.size\(\) <= 120/.test(R)&&/d\.pb\.plays\.size\(\) <= 120/.test(R),'5: rules: account playbook and team pb both at most 120');
 ok(!/plays\.size\(\) <= 80/.test(R),'5: rules: no 80 left on plays');
 ok(!/plays\.size\(\) <= 40/.test(R),'5: rules: no 40 left on plays');
 const R2=fs.readFileSync(process.env.RULES||require('path').join(__dirname,'..','..','firestore.rules'),'utf8');
 const strip=s=>s.split('\n').filter(l=>!/^\s*\/\//.test(l)).join('\n');
 const d=strip(R2).split('\n'),e=strip(R).split('\n');let diff=0;for(let i=0;i<Math.max(d.length,e.length);i++)if(d[i]!==e[i])diff++;
 ok(diff===2,'5: the candidate differs from admin-reports (the newest) in exactly 2 code lines ('+diff+')');
 E.w.close();
 console.log('v284: '+(n-fails)+' passed, '+fails+' failed');process.exit(fails?1:0)})();
