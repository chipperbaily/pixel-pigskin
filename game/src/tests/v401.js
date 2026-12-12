/* v4.01 (Dec 12, 2026) QB SNEAK FREEZE FIX (bulletin #37): a sneak's carrier is the QB (G.rn.c = -1); drawSnapHints and the pre-snap tap read G.recs[-1].
   checks: with a REAL canvas (Chrome, not the stub), QB SNEAK draws pre-snap frames with no error; the RUN box tap on the QB snaps it and the sneak plays. usage: node v401.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('SNEAK',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};const i=S.plays.findIndex(q=>q.name==='QB SNEAK');o.i=i;
  G.mode='presnap';G.play=null;pp.formation();pp.cdSet(i);pp.applyCall();o.c=G.rn&&G.rn.c;o.los=G.los;o.down=G.down;
  const e0=[];const oe=window.onerror;window.onerror=(m)=>{e0.push(String(m))};
  for(let k=0;k<20;k++){try{pp.render()}catch(e){e0.push(String(e))}}o.drawErr=e0.slice(0,2);window.onerror=oe;
  /* the QB's spot on the screen: pt() is linear, so solve it from two points */
  const a=pp.pt({clientX:0,clientY:0}),bb=pp.pt({clientX:100,clientY:100});
  const tx=pp.sx(G.qb.x),ty=pp.sy(G.qb.y)-6;o.cx=(tx-a.x)*100/(bb.x-a.x);o.cy=(ty-a.y)*100/(bb.y-a.y);return o});
 ok(r.i>=0&&r.c===-1,'1: QB SNEAK is in the book and its carrier is the QB (G.rn.c = '+r.c+')');
 ok(!r.drawErr.length,'2: 20 pre-snap frames with a real canvas draw with no error '+r.drawErr.join(' | '));
 await p.waitForTimeout(400);const e1=errs.length;
 await p.evaluate(({x,y})=>{const cv=document.getElementById('c');for(const t of['pointerdown','pointerup'])cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,bubbles:true,pointerType:'touch',isPrimary:true}))},{x:r.cx,y:r.cy});
 const s=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();const m0=G.mode,run=!!(G.play&&G.play.runner===G.qb||G.mode==='live');let g=0;while(G.mode==='live'&&g++<600)pp.update(.03);return{m0,run,mode:G.mode,los:G.los,down:G.down}});
 ok(s.m0==='live'&&errs.length===e1,'3: a tap on the QB\'s RUN box snaps the sneak (mode '+s.m0+', errors '+(errs.length-e1)+')');
 ok(s.mode!=='live'&&(s.down!==r.down||s.los!==r.los),'4: the sneak plays out (spot '+r.los+' -> '+s.los+', down '+r.down+' -> '+s.down+')');
 ok(!errs.length,'5: no page errors at all '+errs.slice(0,2).join(' | '));
 await b.close();console.log(`\nv401: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
