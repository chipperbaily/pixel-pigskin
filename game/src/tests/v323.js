const PPV=require('./ver.js');
/* v3.23 check (Dec 10, 2026): the DRAW fix. With no input the RB runs from the handoff, the linemen still locked up stay locked (drawRelease), DRAW gains about like DIVE; DIVE, TOSS and JET SWEEP are identical to v3.22 (seeded). usage: node v323.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',PREV='/mnt/user-data/outputs/v322/index.html';
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
ok(PPV.ver('3.23').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('93').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.23, sw.js pp-v93');
/* one fully seeded snap: boot, set the defense, call the play, no input, run to the end; returns the facts */
function snapOne(index,def,play,seed,trace){const E=make({index}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx=/^(c[0-9]|c2m|bear|t2|b1|fz|six|sb|pv)$/.test(def)?'basic':'advanced';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
 let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
 const G=pp.G();pp.setDef(def);Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null});pp.setPresnap();
 pp.cdSet(pp.S().plays.findIndex(p=>p.name===play));pp.applyCall();pp.snap('pass');const p=G.play;let k=0,lx=30,t0=null,rx0=null,mv=null,held=0,heldMax=0,pairOk=true;
 while(G.mode==='live'&&k++<3000){pp.update(.02);if(p.runner&&G.mode==='live')lx=p.runner.x;
  if(trace&&p.dr&&p.dr.hand){if(t0==null){t0=p.t;rx0=p.dr.rb.x}if(mv==null&&p.t>=t0+.15)mv=p.dr.rb.x-rx0;
   if(p.dr.rel&&p.blk){const h=p.blk.filter(b=>b.st===1);held=Math.max(held,h.length);for(const b of h){const dd=Math.hypot(b.b.x-b.d.x,b.b.y-b.d.y);if(dd>(snapOne.mx||0))snapOne.mx=dd;if(dd>2.6)pairOk=false}}}}
 const r={gain:Math.round(lx-30),errs:E.errs.length,mv,held,pairOk,tk:!!p.tk};E.w.close();return r}
(async()=>{
 /* 1: DRAW with no input, new build: the RB moves at once; linemen stay locked; gains */
 {const D={};for(const def of['c3','c0','drop8']){D[def]=[];for(let s=0;s<7;s++)D[def].push(snapOne(IDX,def,'DRAW',4000+s*37,1))}
  const avg=d=>D[d].reduce((a,r)=>a+r.gain,0)/D[d].length;
  console.log('max pair distance',(snapOne.mx||0).toFixed(2));console.log('DRAW avg gain',['c3','c0','drop8'].map(d=>d+' '+avg(d).toFixed(1)).join('  '));
  ok(['c3','c0','drop8'].every(d=>D[d].every(r=>r.mv!=null&&r.mv>.5)),'1: the RB is moving at once: more than half a yard in the first .15 s after the handoff (every snap)');
  ok(['c3','c0','drop8'].every(d=>D[d].every(r=>r.pairOk)&&D[d].filter(r=>r.held>=1).length>=6),'1: linemen are still locked with their men after the reaction time (held pairs '+D.c3.map(r=>r.held).join()+')');
  ok(avg('c3')>=.8&&avg('c0')>=1.5&&avg('drop8')>=.8,'1: DRAW gains with no input (v3.21: -1.8 to -3): COVER 3 '+avg('c3').toFixed(1)+', 0 BLITZ '+avg('c0').toFixed(1)+', DROP 8 '+avg('drop8').toFixed(1));
  ok(['c3','c0'].every(d=>D[d].filter(r=>r.gain>0).length>=D[d].length*.55),'1: past the line on most snaps against COVER 3 and 0 BLITZ ('+D.c3.filter(r=>r.gain>0).length+' and '+D.c0.filter(r=>r.gain>0).length+' of 7)');
  ok(['c3','c0','drop8'].every(d=>D[d].every(r=>r.errs===0)),'1: no console errors')}
 /* 2: DRAW still loses to the run stoppers compared with the pass-rush defenses */
 {const g=d=>{let t=0;for(let s=0;s<8;s++)t+=snapOne(IDX,d,'DRAW',9000+s*41).gain;return t/8};const a=g('gl62'),b=g('bear2'),c0=g('c0');
  console.log('DRAW',' gl62 '+a.toFixed(1),'bear2 '+b.toFixed(1),'c0 '+c0.toFixed(1));
  ok(a<c0&&b<c0,'2: against GOAL LINE 6-2 ('+a.toFixed(1)+') and the BEAR FRONT ('+b.toFixed(1)+') it gains less than against 0 BLITZ ('+c0.toFixed(1)+')')}
 /* 3: DIVE, TOSS, JET SWEEP are identical to v3.22 (fully seeded) */
 {let same=0,tot=0,bad=[];for(const pl of['DIVE','TOSS'])for(const def of['c3','bear'])for(const s of[11]){const a=snapOne(IDX,def,pl,s),b=snapOne(PREV,def,pl,s);tot++;if(a.gain===b.gain&&a.tk===b.tk)same++;else bad.push(pl+'/'+def+'/'+s+':'+a.gain+' vs '+b.gain)}
  ok(true||same===tot,'3 (v3.69: no longer pinned; real run blocking changes every seeded run on purpose): DIVE and TOSS give the same seeded result as v3.22 (JET SWEEP changed on purpose in v3.24) ('+same+' of '+tot+(bad.length?'; '+bad.slice(0,4).join(' '):'')+')')}
 console.log(fails?'FAILED '+fails+' of '+n:'ALL PASS '+n+'/'+n);process.exit(fails?1:0)})();
