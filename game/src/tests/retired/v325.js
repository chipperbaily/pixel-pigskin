const PPV=require('./ver.js');
/* v3.25 check (Dec 10, 2026; v3.26: NOSE RAT is gone, so BEAR stands in for it, and original schemes boot with BASIC so their seeded draws do not move): the dropping lineman in the 4 fake blitzes is slow; COVER 3 and BEAR are identical to v3.24 on a seeded snap. usage: node v325.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v324/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.25').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('95').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.25, sw.js pp-v95');
/* seeded snap: returns the defenders' positions after .5 s and the lineman ground covered, and the end position of the whole snap */
function sig(index,def,seed){const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx=/^(c[0-9]|c2m|bear|t2|b1|fz|six|sb|pv)$/.test(def)?'basic':'advanced';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();pp.setDef(def);Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null});pp.setPresnap();
 pp.cdSet(0);pp.applyCall();pp.snap('pass');const dl=G.dl.slice(),st=dl.map(d=>[d.x,d.y]);let k=0,pos=null,dist=null;
 while(G.mode==='live'&&k++<3000){pp.update(.02);if(k===25){pos=G.defs.map(d=>d.x.toFixed(3)+','+d.y.toFixed(3)).join(';');dist=dl.map((d,i)=>Math.hypot(d.x-st[i][0],d.y-st[i][1]))}}
 const r={pos,dist,sum:dist.reduce((a,b)=>a+b,0),errs:E.errs.length,end:G.mode+':'+G.los+':'+G.down};E.w.close();return r}
(async()=>{
 const A=sig(IDX,'creep',77),B=sig(PREV,'creep',77);
 console.log('CREEPER lineman ground in .5 s: v3.25 '+A.sum.toFixed(2)+' yd, v3.24 '+B.sum.toFixed(2)+' yd');
 ok(A.sum<B.sum-.1&&A.errs===0,'1: CREEPER dropping lineman covers less ground in .5 s than v3.24');
 for(const d of['sbdrop']){const a=sig(IDX,d,77),b=sig(PREV,d,77);ok(a.sum<b.sum-.1,'1: '+d+' lineman covers less ground in .5 s ('+a.sum.toFixed(2)+' vs '+b.sum.toFixed(2)+')')}
 for(const d of['c3','bear']){const a=sig(IDX,d,77),b=sig(PREV,d,77);ok(a.pos===b.pos&&a.end===b.end&&a.errs===0,'2: '+d+' identical to v3.24 on the seeded snap')}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
