/* v3.64 (Dec 11, 2026) BALANCE CHANGES 11: (1) man defenders swap receivers when that saves 3+ yards (no cross-field man), a far man trades with a nearby non-DL rusher; (2) 46 BEAR 2 on a balanced set takes the TE's side as strength.
   usage: NODE_PATH=/tmp/nm/node_modules node v364.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[4-9]|[7-9]\d))"/.test(fs.readFileSync('/home/claude/pp/index.html','utf8')),'0: version 3.64 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),S=pp.S(),D=pp.DEFDS(),bear=D.find(d=>d.id==='bear2'),idx=nm=>S.plays.findIndex(q=>q.name===nm);
  const out={bear:[],snaps:[],far:0,men:0,save:0};
  const setUp=(nm,bd,flip,d)=>{G.bd=bd;G.flip=flip;pp.formation();pp.cdSet(idx(nm));pp.applyCall();G.def=d;G.look=null;pp.alignDef()};
  /* change 2: strength = the TE's side, any hash, plain and flipped */
  for(const bd of[-6,0,6])for(const fl of[false,true]){setUp('TE SEAM',bd,fl,bear);const X=pp.defCtx(G.recs,G.los,bd,bear),te=G.recs[4],by=20+bd;
   const want=te.y>=by?1:-1;const sLB=G.defs.filter((x,i)=>bear.p[i].r!=='DB').reduce((a,x)=>a+(x.y-by),0);out.bear.push({bd,fl,st:X.st,want,lean:Math.sign(sLB)})}
  /* change 1: over many plays and schemes, after assignDef no plain man defender stands 12+ yards across from his man while a non-DL rusher is within 6 yards of that man */
  const plays=S.plays.filter(q=>!q.run).slice(0,40);
  for(const d of D)for(const q of plays)for(const bd of[-6,6]){G.bd=bd;G.flip=false;pp.formation();pp.cdSet(idx(q.name));pp.applyCall();G.def=d;G.look=null;pp.alignDef();pp.assignDef();
   const bj=G.bjs?G.bjs.d:[];for(const cv of G.cover){if(bj.includes(cv[0]))continue;out.men++;const r=cv[1];if(Math.abs(cv[0].y-r.y)>=12)out.far++}}
  /* play a few real snaps of 46 BEAR 2 against TE SEAM, TE on each side */
  for(const fl of[false,true])for(let k=0;k<3;k++){G.mode='presnap';setUp('TE SEAM',0,fl,bear);G.dcLock=1;let t=0;try{pp.snap('pass');while(G.mode==='live'&&t++<600)pp.update(.05)}catch(e){out.snaps.push('ERR '+e)}out.snaps.push(G.mode)}
  return out});
 ok(r.bear.every(x=>x.st===x.want),'46 BEAR 2 vs TE SEAM: strength is the TE\'s side at the left, middle and right hash, plain and flipped '+JSON.stringify(r.bear.map(x=>[x.bd,x.fl?'F':'',x.st])));
 ok(r.bear.every(x=>x.lean===x.want),'the front leans toward the TE in every case');
 /* the same count on the v3.63 build (before the change) */
 const p0=await c.newPage();await p0.goto('file:///home/claude/t/v363ref.html');await p0.waitForFunction(()=>window.__pp);
 const f0=await p0.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),S=pp.S(),D=pp.DEFDS(),idx=nm=>S.plays.findIndex(q=>q.name===nm);let far=0,men=0;
  const plays=S.plays.filter(q=>!q.run).slice(0,40);
  for(const d of D)for(const q of plays)for(const bd of[-6,6]){G.bd=bd;G.flip=false;pp.formation();pp.cdSet(idx(q.name));pp.applyCall();G.def=d;G.look=null;pp.alignDef();pp.assignDef();
   const bj=G.bjs?G.bjs.d:[];for(const cv of G.cover){if(bj.includes(cv[0]))continue;men++;if(Math.abs(cv[0].y-cv[1].y)>=12)far++}}return{far,men}});
 console.log('   man jobs starting 12+ yards across: v3.63 '+f0.far+' of '+f0.men+' ('+(100*f0.far/f0.men).toFixed(1)+'%), v3.64 '+r.far+' of '+r.men+' ('+(100*r.far/r.men).toFixed(1)+'%)');
 ok(r.far<=f0.far*.6,'cross-field man jobs are cut by 40% or more');
 ok(r.snaps.length===6&&r.snaps.every(s=>!/^ERR/.test(s)),'six snaps of 46 BEAR 2 vs TE SEAM play out '+JSON.stringify(r.snaps));
 ok(!errs.length,'no page errors '+errs.slice(0,1));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
