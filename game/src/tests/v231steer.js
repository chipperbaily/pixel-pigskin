/* v5.11 (#231, owner: 'on running, seem to only run to the right. can't steer runner anymore ... started after a qb run'):
   a QB scramble that crosses the line must leave no steering behind. qs.js used to set ctrl.dir (the arrow-key value) from the move finger;
   on a phone nothing cleared it, so every later runner drifted one way and swipes did nothing.
   Checks, touch and keys: scramble across the line with the move input held, let go, next play a RUN: ctrl.dir is 0 and a swipe / arrow steers both ways.
   usage: node v231steer.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const toPresnap=p=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}return false});
 const open=async touch=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:!!touch});
  await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1;window.__TAPHOLDOFF=1});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toPresnap(p);return{c,p}};
 /* a pass snap with the defense pushed far back, so the QB can reach the line */
 const snapPass=p=>p.evaluate(()=>{const pp=window.__pp,S=pp.S(),G=pp.G();const i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0)pp.callPlay(i);pp.INP.snap('pass');for(const d of G.defs){d.x+=25}return G.play&&G.play.phase});
 const snapRun=p=>p.evaluate(()=>{const pp=window.__pp,S=pp.S();const i=S.plays.findIndex(q=>q.run&&(q.name==='DIVE'||q.name==='INSIDE ZONE'));if(i>=0)pp.callPlay(i);pp.INP.snap('run');return pp.G().play&&pp.G().play.type});
 const geo=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),r=cv.getBoundingClientRect(),k=r.width/cv.width;return{x:r.left+pp.sx(G.qb.x)*k,y:r.top+(pp.sy(G.qb.y)-(pp.geo().ft||0))*r.height/cv.height,sgy:Math.sign(pp.sy(G.qb.y+1)-pp.sy(G.qb.y)),sgx:Math.sign(pp.sx(G.qb.x+1)-pp.sx(G.qb.x)),L:r.left,T:r.top,W:r.width,H:r.height}});
 const ev=(p,type,id,x,y)=>p.evaluate(([type,id,x,y])=>{const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:true});(type==='pointerup'?window:document.getElementById('c')).dispatchEvent(e)},[type,id,x,y]);
 const st=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G(),c=pp.ctrl(),pl=G.play,r=pl&&pl.runner;return{mode:G.mode,ph:pl&&pl.phase,qsRun:!!(pl&&pl.qsRun),dir:c.dir||0,ptr:!!c.ptr,sv:c.sv||0,ry:r?r.y:null,rvy:r?r.vy:null}});
 const waitRun=async p=>{for(let i=0;i<60;i++){const s=await st(p);if(s.ph==='run'&&s.qsRun)return s;if(s.mode!=='live')return s;await p.waitForTimeout(50)}return st(p)};
 /* steer a run play both ways; returns [y change while steering down-screen, while steering up-screen] in screen terms (+ = down the screen) */
 const runBoth=async(p,how)=>{const g=await geo(p);let out=[];
  for(const sg of [1,-1]){if(sg===1){ok(await snapRun(p)==='run',how+': next play is a RUN');await p.waitForTimeout(450)}
   const s0=await st(p);if(s0.mode!=='live'||s0.ph!=='run'){out.push(NaN);continue}
   if(how==='touch'){const x=g.L+g.W*.5,y=g.T+g.H*.5;await ev(p,'pointerdown',21,x,y);await p.waitForTimeout(30);for(let k=1;k<=4;k++){await ev(p,'pointermove',21,x,y+sg*12*k);await p.waitForTimeout(30)}await p.waitForTimeout(120);const s1=await st(p);await ev(p,'pointerup',21,x,y+sg*48);out.push((s1.ry-s0.ry)*g.sgy)}
   else{const k=sg>0?'ArrowDown':'ArrowUp';await p.keyboard.down(k);await p.waitForTimeout(260);const s1=await st(p);await p.keyboard.up(k);out.push((s1.ry-s0.ry)*g.sgy)}
   await p.waitForTimeout(60)}
  return out};
 for(const how of ['touch','keys']){const{c,p}=await open(how==='touch');
  ok(await snapPass(p)==='back',how+': a pass play in its drop-back');await p.waitForTimeout(200);const g=await geo(p);
  /* the move input held toward the line and down the screen (|my| > .3: the old code turned that into ctrl.dir) */
  if(how==='touch'){const ax=g.x-140*g.sgx,ay=g.y;await ev(p,'pointerdown',7,ax,ay);await p.waitForTimeout(40);await ev(p,'pointermove',7,ax+50*g.sgx,ay+40*g.sgy);}
  else{await p.keyboard.down(g.sgx>0?'ArrowRight':'ArrowLeft');await p.keyboard.down('ArrowDown')}
  const s1=await waitRun(p);ok(s1.ph==='run'&&s1.qsRun,how+': the scrambling QB crossed the line and is a runner ('+s1.ph+')');
  await p.waitForTimeout(250);
  if(how==='touch')await ev(p,'pointerup',7,g.x,g.y);else{await p.keyboard.up(g.sgx>0?'ArrowRight':'ArrowLeft');await p.keyboard.up('ArrowDown')}
  await p.waitForTimeout(80);const s2=await st(p);ok(s2.dir===0&&!s2.ptr&&s2.sv===0,how+': after letting go nothing still steers (dir '+s2.dir+', swipe '+s2.ptr+' '+s2.sv+')');
  ok(await toPresnap(p),how+': the play ends');const s3=await st(p);ok(s3.dir===0,how+': at the next snap ctrl.dir is 0 ('+s3.dir+')');
  const [dn,up]=await runBoth(p,how);ok(dn>.4,how+': steering down the screen moves the runner down ('+(dn||0).toFixed(2)+' yd)');ok(up<-.4,how+': steering up the screen moves the runner up ('+(up||0).toFixed(2)+' yd)');
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
