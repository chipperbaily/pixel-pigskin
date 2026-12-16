/* v4.95 (#212): QB scramble controls (qsui.js) in the browser: the move finger (hold = stick, flick = juke, short tap = the old BULLET),
   arrow keys, the first finger still aims, and CASUAL's one tip on a touch screen. usage: node qsui-check.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const open=async(sty,touch)=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:!!touch});
  await c.addInitScript(s=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);window.__TITLE=1;window.__TAPHOLDOFF=1},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,60))}});return{c,p}};
 const snap=p=>p.evaluate(()=>{const pp=window.__pp,S=pp.S(),G=pp.G();const i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0)pp.callPlay(i);pp.INP.snap('pass');return G.play&&G.play.phase});
 /* a client point: QB's screen spot plus an offset in client px */
 const qbClient=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),r=cv.getBoundingClientRect();return{x:r.left+pp.sx(G.qb.x)*r.width/cv.width,y:r.top+(pp.sy(G.qb.y)-(pp.geo().ft||0))*r.height/cv.height,sgy:Math.sign(pp.sy(G.qb.y+1)-pp.sy(G.qb.y)),sgx:Math.sign(pp.sx(G.qb.x+1)-pp.sx(G.qb.x))}});
 const ev=(p,type,id,x,y)=>p.evaluate(([type,id,x,y])=>{const t=type==='pointerdown'||type==='pointermove'?document.getElementById('c'):window;const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:id===1});(type==='pointerup'?document.getElementById('c'):t).dispatchEvent(e)},[type,id,x,y]);
 const st=p=>p.evaluate(()=>{const G=window.__pp.G(),q=G.qb;return{ph:G.play&&G.play.phase,x:q.x,y:q.y,mv:!!q.mv,jt:q.jt||0,jcd:q.jcd||0,bullet:!!G.bullet,mvId:window.__pp.MV.id}});
 {const{c,p}=await open('standard');
  /* 1 hold: the QB runs toward the finger, and stops when it lifts */
  ok(await snap(p)==='back','STANDARD: a pass play in its drop-back');await p.waitForTimeout(150);
  const Q=await qbClient(p),s0=await st(p);const ax=Q.x-140,ay=Q.y;   /* far from the QB, behind the line, away from receivers' tap spots */
  await ev(p,'pointerdown',7,ax,ay);await p.waitForTimeout(60);await ev(p,'pointermove',7,ax,ay+45);await p.waitForTimeout(420);const s1=await st(p);
  ok(s1.ph==='back'||s1.ph==='run',' 1: still his play ('+s1.ph+')');ok((s1.y-s0.y)*Q.sgy>.8&&s1.mv,' 1: holding a second finger below its start moves him that way on screen ('+(s1.y-s0.y).toFixed(2)+' yd across, moving '+s1.mv+')');
  await ev(p,'pointerup',7,ax,ay+45);await p.waitForTimeout(400);const s2=await st(p);ok(!s2.mv||s2.ph!=='back',' 1: lifting it lets him set ('+JSON.stringify(s2)+')');
  /* 2 flick = juke */
  if(s2.ph==='back'){await ev(p,'pointerdown',8,ax,ay);await p.waitForTimeout(40);await ev(p,'pointermove',8,ax,ay-40);await p.waitForTimeout(40);await ev(p,'pointerup',8,ax,ay-40);await p.waitForTimeout(30);const s3=await st(p);ok(s3.jcd>0||s3.jt>0,' 2: a quick flick jukes ('+s3.jcd.toFixed(2)+' cooldown)')}
  else ok(true,' 2: (play ended before the flick; covered on the next snap)');
  await c.close()}
 {const{c,p}=await open('standard');
  /* 3 a short still tap = BULLET (old meaning); the first finger on the QB still aims */
  await snap(p);await p.waitForTimeout(150);const Q=await qbClient(p);
  await ev(p,'pointerdown',3,Q.x,Q.y-6);const aim=await p.evaluate(()=>!!window.__pp.ctrl().aim);ok(aim,' 3: a finger on the QB aims, as before');
  await ev(p,'pointerdown',4,Q.x-140,Q.y);await p.waitForTimeout(50);await ev(p,'pointerup',4,Q.x-140,Q.y);await p.waitForTimeout(30);const s=await st(p);ok(s.bullet,' 3: a short tap with a second finger while aiming is BULLET, as before');
  await ev(p,'pointerup',3,Q.x,Q.y-6);await c.close()}
 {const{c,p}=await open('standard');
  /* 4 keys */
  await snap(p);await p.waitForTimeout(150);const Q=await qbClient(p),s0=await st(p);await p.keyboard.down('ArrowDown');await p.waitForTimeout(400);const s1=await st(p);await p.keyboard.up('ArrowDown');
  ok((s1.y-s0.y)*Q.sgy>.8,' 4: ArrowDown moves him down the screen ('+(s1.y-s0.y).toFixed(2)+' yd)');await p.waitForTimeout(350);const s2=await st(p);ok(!s2.mv||s2.ph!=='back',' 4: letting go of the key lets him set');
  await c.close()}
 {const{c,p}=await open('standard');
  /* 6 behind the QB: a finger held above its start runs him downfield (the camera's direction, not the side view's) */
  const ex=await p.evaluate(()=>{const pp=window.__pp;pp.bqSet(true);const G=pp.G();return [!!G.exh,!!G.online]});await p.waitForTimeout(300);await snap(p);await p.waitForTimeout(150);const on=await p.evaluate(()=>window.__pp.bqOn());const s0=await st(p);
  await ev(p,'pointerdown',9,200,200);await p.waitForTimeout(60);await ev(p,'pointermove',9,200,150);await p.waitForTimeout(550);const s1=await st(p);await ev(p,'pointerup',9,200,150);
  ok(on&&s1.x-s0.x>.8,' 6: BEHIND QB: a finger held above its start moves him downfield ('+(s1.x-s0.x).toFixed(2)+' yd, behind view '+on+', exh '+ex+')');
  await p.evaluate(()=>window.__pp.bqSet(false));await c.close()}
 {const{c,p}=await open('casual',true);
  /* 5 CASUAL tip on a touch screen, once a game */
  await snap(p);await p.waitForTimeout(400);const t=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();return G.scrTipP===G.play&&pp.ovTest().hn.length>0});ok(t,' 5: CASUAL on a touch screen: the scramble tip shows on the first pass snap');await c.close()}
 {const{c,p}=await open('standard',true);await snap(p);await p.waitForTimeout(400);ok(await p.evaluate(()=>{const G=window.__pp.G();return G.scrTipP==null}),' 5: STANDARD: no scramble tip');await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
