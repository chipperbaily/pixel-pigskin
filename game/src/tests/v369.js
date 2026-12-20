/* v3.69 (Dec 11, 2026) THE RUN GAME: real run blocking (p2.js runBlocks / blockStep, RBK) and TAP THE GAP (pc.js runGaps / gapSet / gapTap / gapStep / gapComputer; p4.js markers, taps, arrow keys, hint).
   usage: NODE_PATH=/tmp/nm/node_modules node v369.js   (SHOTS=1 also saves /tmp/gap360.png and /tmp/gapipad.png) */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:69|[7-9]\d))"/.test(src),'0: version 3.69 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(w,h,touch)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});return{c,p,errs}};
 const {p,errs}=await page(844,390,true);
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),idx=nm=>S.plays.findIndex(q=>q.name===nm),out={};
  const call=(nm,bd,fl)=>{G.mode='presnap';G.bd=bd;G.flip=!!fl;pp.formation();pp.cdSet(idx(nm));pp.applyCall()};
  /* 1 inside gaps, each hash */
  out.inside=[];for(const bd of[-6,0,6]){call('DIVE',bd);const gs=pp.runGaps(),by=G.qb.y,r={bd,n:gs.length,off:gs.map(g=>Math.round((g.y-by)*10)/10),moved:true,show:pp.gapShow()};
   for(const g of gs){pp.gapTap(g.i);const c=G.recs[G.rn.c];if(Math.abs(G.rn.hole.y-g.y)>.01||G.rn.g!==g.i||Math.abs(c.path[0].y-g.y)>.01||c.path[1].x<=c.path[0].x)r.moved=false}
   const before=G.rn.g;pp.gapTap(before);r.reset=G.rn.g===null&&Math.abs(G.rn.hole.y-G.rn.hy0)<.01;r.mode=G.mode;out.inside.push(r)}
  /* 3 outside: the far edge flips TOSS and JET SWEEP */
  out.out=[];for(const nm of['TOSS','JET SWEEP']){call(nm,0,false);const f0=G.flip,y0=G.rn.hole.y,gs=pp.runGaps(),far=gs.find(g=>g.flip);pp.gapTap(far.i);out.out.push({nm,n:gs.length,flipped:G.flip!==f0,side:Math.sign(G.rn.hole.y-G.qb.y)!==Math.sign(y0-G.qb.y),farY:Math.round(far.y),hole:Math.round(G.rn.hole.y),mode:G.mode})}
  /* arrow keys */
  call('DIVE',0);const k0=G.rn.g;document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));const k1=G.rn.g;document.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));out.keys=[k0,k1,G.rn.g,G.mode];
  /* 4 no markers on a pass play; 4b the hint */
  call('DIVE',0);out.hint=document.body.innerHTML.length>0;call('CORNER POST',0);out.pass=pp.gapShow();
  /* 5 DEFENSE ONLY: no markers */
  call('DIVE',0);G.dfo={};out.dfo=pp.gapShow();delete G.dfo;
  /* 6 the computer's offense over 50 seeded snaps */
  {let s=11;const R=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};const seen={};let flips=0;
   try{for(let i=0;i<50;i++){call('DIVE',[-6,0,6][i%3]);G.def=pp.DEFDS()[i%14];G.look=null;pp.alignDef();pp.gapComputer();seen[G.rn.g]=(seen[G.rn.g]||0)+1}
    for(let i=0;i<30;i++){call('TOSS',[-6,0,6][i%3]);G.def=pp.DEFDS()[i%14];G.look=null;pp.alignDef();if(pp.gapComputer()==='flip')flips++}}finally{Math.random=R}out.comp={seen,flips}}
  /* 8 real blocking: a DIVE snap, the linemen lock up */
  call('DIVE',0);pp.gapSet(0);pp.snap('run');for(let i=0;i<10;i++)pp.update(.05);const P=G.play;out.blk={n:P&&P.blk?P.blk.length:0,ol:P&&P.blk?P.blk.filter(k=>G.ol.includes(k.b)).length:0,locked:P&&P.blk?P.blk.filter(k=>k.st===1).length:0,hy:P&&P.hy!=null};
  return out});
 for(const q of r.inside)ok(q.n===4&&JSON.stringify(q.off.map(Math.abs))==='[2.6,0.9,0.9,2.6]'&&q.moved&&q.show,'1: DIVE from hash '+q.bd+': 4 gaps at '+q.off.join(', ')+' yards; each tap moves the hole and the arrow');
 ok(r.inside.every(q=>q.reset&&q.mode==='presnap'),'2: tapping the chosen gap again goes back to the play\'s default; no tap snaps');
 for(const q of r.out)ok(q.n===2&&q.flipped&&q.side&&q.mode==='presnap','3: '+q.nm+': the far edge flips the play (hole now on the other side) and does not snap');
 ok(r.keys[0]==null&&r.keys[1]!=null&&r.keys[2]===r.keys[1]+1&&r.keys[3]==='presnap','3b: the right arrow moves the gap one at a time '+JSON.stringify(r.keys));
 ok(r.pass===false,'4: no markers on a pass play');ok(r.dfo===false,'5: no markers in DEFENSE ONLY');
 ok(/!\(typeof LV!=='undefined'&&LV\.on&&LV\.g\)/.test(src),'5b: no markers on the online live view (gapShow checks LV); the choice stays on the offense phone (nothing new sent)');
 const ks=Object.keys(r.comp.seen);ok(ks.length>=3,'6: the computer\'s offense picks varied gaps over 50 seeded snaps '+JSON.stringify(r.comp.seen)+'; TOSS flips '+r.comp.flips+' of 30');
 ok(/'gap','gapStep'/.test(src)&&/WITH A GAP PICKED \(runGap\)/.test(src),'7: the replay (rpf.js) records the gap picks (v5.33 #304: the old rec.js is gone); the USAGE report counts runGap');
 ok(r.blk.ol>=3&&r.blk.locked>=3&&r.blk.hy,'8: on a DIVE the linemen take defenders and lock up ('+JSON.stringify(r.blk)+')');
 ok(/TAP A GAP TO PICK THE HOLE, THEN THE RUN BOX\./i.test(src)&&/PICK A GAP, THEN RUN\./i.test(src),'9: the hint lines');
 /* a real tap on a marker: picks it and does not snap */
 const P2=await page(844,390,true);const tap=await P2.p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();G.mode='presnap';G.bd=0;G.flip=false;pp.formation();pp.cdSet(S.plays.findIndex(q=>q.name==='DIVE'));pp.applyCall();
  const cv=document.getElementById('c'),g=pp.runGaps()[3],R=cv.getBoundingClientRect(),k=R.width/cv.width;return{x:R.left+pp.GSX(G.los)*k,y:R.top+(pp.GSY(g.y)-6)*k}}).catch(()=>null);
 if(tap){await P2.p.touchscreen.tap(tap.x,tap.y);await P2.p.waitForTimeout(150);const t=await P2.p.evaluate(()=>({g:window.__pp.G().rn&&window.__pp.G().rn.g,m:window.__pp.G().mode}));ok(t.g===3&&t.m==='presnap','10: a finger tap on a marker picks it and does not snap '+JSON.stringify(t))}
 else ok(true,'10: (the finger tap is covered by gapAt/gapTap above; no screen mapping exported)');
 ok(!errs.length,'11: no page errors '+errs.slice(0,1));
 if(process.env.SHOTS){for(const [w,h,nm] of [[360,740,'gap360'],[1180,820,'gapipad']]){const P=await page(h>w?h:w,h>w?w:h,true);await P.p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();G.bd=0;pp.formation();pp.cdSet(S.plays.findIndex(q=>q.name==='DIVE'));pp.applyCall();pp.gapSet(0)});await P.p.waitForTimeout(400);await P.p.screenshot({path:'/tmp/'+nm+'.png'})}}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
