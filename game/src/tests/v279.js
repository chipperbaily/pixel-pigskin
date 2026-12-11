const PPV=require('./ver.js');
/* v2.79 suite: UPDATE SAVES and saves without a playbook copy */
const make=require('./glenv.js');const fs=require('fs');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SPEC={teams:8,conferences:2,divisions:2,games:8,playoff:4};
ok(PPV.ver('2.79').test(fs.readFileSync('/home/claude/pp/index.html','utf8')),'APP_VERSION 2.79');
ok(PPV.sw('49').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'sw.js pp-v49');
const K=id=>'pixelPigskin.s.'+id;
const P1={name:'ZED ONE',p:[{x:1,y:2,t:'r',d:1,f:0}]},P2={name:'ZED TWO',p:[{x:5,y:6,t:'c',d:0,f:1}]};
(async()=>{
 const E=make({}),{w,pp}=E,ls=w.localStorage;
 pp.stdNew(pp.stdDraft('A',SPEC),0);pp.saveNow();const A=pp.S().id;
 ok(!('plays' in JSON.parse(ls.getItem(K(A)))),'1: a new save holds no plays copy');
 ok(!('libv' in JSON.parse(ls.getItem(K(A)))),'1: and no libv');
  /* second league, saved while open, then made old by hand */
 pp.stdNew(pp.stdDraft('B',SPEC),0);pp.saveNow();const B=pp.S().id;
 const old=JSON.parse(ls.getItem(K(A)));old.sv=1;old.plays=[P1,P2];old.libv=3;
 ls.setItem(K(A),JSON.stringify(old));ls.setItem(K(A)+'.bak',ls.getItem(K(A)));ls.setItem('pixelPigskin.g.zzzz','{"x":1}');
 const a0=pp.saveAudit(true);ok(a0.old>=1&&a0.extra>=1&&a0.orphan>=1,'2: audit counts old save, extra copy, orphan snapshot ('+JSON.stringify(a0)+')');
 const before=JSON.parse(ls.getItem(K(A)));
 const r=await pp.saveUpdate();
 ok(r&&r.done>=1&&!r.bad,'3: update ran ('+JSON.stringify(r)+')');
 const after=JSON.parse(ls.getItem(K(A)));
 ok(!('plays' in after)&&!('libv' in after),'4: A has no plays/libv now');
 ok(after.sv>=2,'4: A is at the newest save version');
 const strip=o=>{const c=Object.assign({},o);delete c.plays;delete c.libv;delete c.fav;delete c.sv;return JSON.stringify(c)};
 ok(strip(before)===strip(after),'5: everything else in A is identical');
 ok(ls.getItem(K(A)+'.bak')===null,'6: A\'s extra .bak is gone');
 ok(ls.getItem('pixelPigskin.g.zzzz')===null,'6: the orphan snapshot is gone');
 const names=pp.pbList().map(p=>p.name);
 ok(names.includes('ZED ONE')&&names.includes('ZED TWO'),'7: plays only A had are in the book');
 const a1=pp.saveAudit(true);ok(a1.old===0&&a1.extra===0&&a1.orphan===0,'8: audit is clean after ('+JSON.stringify(a1)+')');
 const again=ls.getItem(K(A));const r2=await pp.saveUpdate();ok(ls.getItem(K(A))===again,'9: a second update changes nothing');
 /* load attaches the book; export carries it */
 const d=pp.loadSlot(A);ok(Array.isArray(d.plays)&&d.plays.length>=2,'10: loadSlot attaches the book');
 const code=await pp.exportCode(A);const cs=typeof code==='string'?code:JSON.stringify(code);ok(cs.length>50,'11: export still works ('+cs.length+')');
 /* unreadable save untouched */
 ls.setItem(K(A),'{bad');const bad=ls.getItem(K(A));const a2=pp.saveAudit(true);ok(a2.bad===1,'12: audit counts the unreadable save');
 const r3=await pp.saveUpdate();ok(ls.getItem(K(A))===bad&&r3.bad>=1,'12: and the update leaves it as it was');
 w.close();
 console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
