/* v3.62 (Dec 11, 2026) NO HANDOFF TO A WIDE RB: the RUN box on a pass play only when the RB is in the backfield (3.5+ yards deep, within 6 yards of the ball sideways).
   usage: NODE_PATH=/tmp/nm/node_modules node v362.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[2-9]|[7-9]\d))"/.test(fs.readFileSync('/home/claude/pp/index.html','utf8')),'0: version 3.62 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G(),S=pp.S(),idx=nm=>S.plays.findIndex(q=>q.name===nm);
  const test=(nm,bd,flip)=>{const i=idx(nm);if(i<0)return null;G.bd=bd;G.flip=flip;pp.formation();pp.cdSet(i);pp.applyCall();const items=pp.gpItems().map(x=>x[0]);return{back:pp.rbBack(),run:items.some(t=>/^(GO FOR IT: )?RUN/.test(t))}};
  const out={};for(const nm of ['EMPTY SPACING','WIDE SWING','CORNER POST','HEAVY SHOT','TWINS MILLS']){out[nm]=[];for(const bd of [-6,0,6])for(const fl of [false,true])out[nm].push(test(nm,bd,fl))}
  /* the whole library: which plays lose the RUN box */
  const lost=[];for(const q of S.plays){if(q.run||/^(BUBBLE|BUNCH|2TE RB|SPLIT) SCREEN$/.test(q.name))continue;const i=idx(q.name);G.bd=0;G.flip=false;pp.formation();pp.cdSet(i);pp.applyCall();if(!pp.rbBack())lost.push(q.name)}
  /* a bot asks for the plain run on EMPTY SPACING: DIVE */
  G.bd=0;G.flip=false;pp.formation();pp.cdSet(idx('EMPTY SPACING'));pp.applyCall();pp.snap('run');const dive={type:G.play&&G.play.type,rn:G.rn&&G.rn.name,k:G.rn&&G.rn.k};
  let k=0;while(G.mode!=='presnap'&&k++<4000)pp.update(.05);
  /* run plays unchanged: their own RUN box */
  const runs=['DIVE','STRETCH','DRAW'].map(nm=>{const i=idx(nm);if(i<0)return[nm,'missing'];pp.cdSet(i);pp.applyCall();return[nm,!!G.rn&&G.rn.name===nm]});
  return{out,lost,dive,runs}});
 console.log(JSON.stringify(r.out));for(const nm of ['EMPTY SPACING','WIDE SWING'])ok(r.out[nm]&&r.out[nm].every(x=>x&&!x.back&&!x.run),nm+': no RUN box and no RUN choice from the left, middle and right hash, plain and FLIPPED');
 for(const nm of ['CORNER POST','HEAVY SHOT','TWINS MILLS'])ok(r.out[nm]&&r.out[nm].every(x=>x&&x.back&&x.run),nm+': keeps the RUN box everywhere');
 console.log('   pass-only now: '+r.lost.join(', '));
 ok(r.lost.length===5&&['EMPTY SPACING','EMPTY DIG','EMPTY TOSSER','WIDE SWING','WIDE CROSS'].every(x=>r.lost.includes(x)),'exactly five plays lose the RUN box (EMPTY SPACING, EMPTY DIG, EMPTY TOSSER, WIDE SWING, WIDE CROSS)');
 ok(r.dive.type==='run'&&r.dive.rn==='DIVE','a bot\'s plain run on EMPTY SPACING runs DIVE '+JSON.stringify(r.dive));
 ok(r.runs.every(x=>x[1]===true),'run plays keep their own RUN box '+JSON.stringify(r.runs));
 ok(!errs.length,'no page errors '+errs.slice(0,1));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(1)});
