/* v4.08 (Dec 12, 2026) SINGLE WING (bulletin #43; pd.js library + libv 11, pc.js setRoutes / gaps / card, p2.js runner / blocking, p4.js arrow). usage: node v408.js
   checks: the library has it at the end (libv 11), group RUN, formation SINGLE WING; books get it once by name; not a starter, not suggested, not in RANDOM; from the left hash,
   the middle and the right hash, plain and flipped: the QB lines up 5 yd deep, 1 yd weak, the three strong-side gaps, the snap goes to the QB and he carries, the leads and the
   guard pull, the carry is the QB's; the field arrow and the card draw with no error. */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>__pp.pxAll&&__pp.pxAll());   /* #833: this test is about the plays themselves, also those that are not on PIXEL for now */
 
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('WING',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const HY=+((/const HASH_Y=([\d.]+)/.exec(require('fs').readFileSync('/home/claude/pp/index.html','utf8'))||[0,6])[1]);   /* v5.41: the hash limit (HASH_Y, 5 since v5.39; was 6) */
 const r=await p.evaluate((HY)=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};const lib=pp.NFLC;o.last=lib[lib.length-1].name;o.names=lib.map(q=>q.name);o.libv=S.libv;o.inBook=S.plays.filter(q=>q.name==='SINGLE WING').length;
  const w=S.plays.find(q=>q.name==='SINGLE WING');o.type=pp.playType(w);o.form=pp.formGroup(w);o.starter=pp.starterIdx().some(i=>S.plays[i].name==='SINGLE WING');o.rand=pp.NFLR.some(q=>q.name==='SINGLE WING');
  const i=S.plays.indexOf(w);o.runs=[];
  for(const bd of[-HY,0,HY])for(const fl of[false,true]){G.mode='presnap';G.play=null;G.bd=bd;G.flip=fl;G.los=35;G.down=1;G.fd=45;pp.formation();pp.cdSet(i);pp.applyCall();
   const q={bd,fl,qx:+(G.qb.x-G.los).toFixed(2),qdy:+(G.qb.y-(20+bd)).toFixed(2),c:G.rn&&G.rn.c,gaps:pp.runGaps().map(g=>+g.y.toFixed(1)),hole:+(G.rn.hole.y).toFixed(1)};
   for(let k=0;k<3;k++)pp.render();pp.gapSet(0);q.hole0=+G.rn.hole.y.toFixed(1);pp.gapSet(null);
   const st0=JSON.stringify(G.st);pp.snap('run');const P=G.play;q.runner=P&&P.runner===G.qb;q.leads=P&&P.blk?P.blk.filter(k=>k.st===-1||k.lead).length:0;
   let g=0,maxX=-99;while(G.mode==='live'&&g++<500){pp.update(.03);if(G.qb.x>maxX)maxX=G.qb.x}q.end=G.mode;q.gain=+(maxX-35).toFixed(1);q.st=JSON.stringify(G.st)!==st0;o.runs.push(q)}
  o.qbStat=JSON.stringify(G.pl&&G.pl[S.names.qb]||G.pl&&Object.values(G.pl)[0]||null).slice(0,160);o.qbn=S.names.qb;
  /* the card picture */
  const cv=document.createElement('canvas');cv.width=100;cv.height=76;let e=null;try{pp.thumb(cv,w)}catch(x){e=String(x)}o.thumb=e;
  o.sug=(()=>{try{return pp.sugTop3?pp.sugTop3().map(c=>c.p.name):[]}catch(x){return['ERR '+x]}})();
  return o},HY);
 const lib0=r.names||[];ok(lib0.includes('SINGLE WING')&&r.libv>=11&&r.inBook===1,'1: SINGLE WING is in the library (v4.18: no longer the last), libv '+r.libv+', in the book once');
 ok(r.type==='RUN'&&r.form==='SINGLE WING'&&!r.starter&&!r.rand,'2: group RUN, formation SINGLE WING, not a starter, not in RANDOM');
 for(const q of r.runs)ok(q.qx===-6&&Math.abs(q.qdy)===1&&q.c===-1&&q.gaps.length===3&&q.hole0===q.gaps[0]&&q.runner&&q.leads>=3&&q.end!=='live',`3: bd ${q.bd} flip ${q.fl}: QB ${q.qx} deep, ${q.qdy} across; gaps ${q.gaps.join('/')} (default ${q.hole}); the QB carries, ${q.leads} lead/pull blockers, ${q.gain} yd, ended ${q.end}`);
 ok(r.runs.every(q=>q.fl?q.hole>20+q.bd:q.hole<20+q.bd),'4: the hole is on the strong side (left plain, right flipped)');
 ok(!r.thumb,'5: the card picture draws '+(r.thumb||''));
 ok(!r.sug.includes('SINGLE WING'),'6: never suggested ('+r.sug.join(', ')+')');
 ok(!errs.length,'7: no page errors '+errs.slice(0,2).join(' | '));
 console.log('   QB stats',r.qbn,r.qbStat);
 await b.close();console.log(`\nv408: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
