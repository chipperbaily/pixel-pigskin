/* v5.61 (#410, owner: 'you can call multiple time outs in one play ... if you tap the button multiple times') FINGERS ONLY (CDP touch), CLASSIC on a phone:
   in the last 2 minutes of the half, five fast taps on TIMEOUT use ONE timeout (3 -> 2), the button goes away until the next stoppage, MENU > TIMEOUT is gone too;
   after the next play the button is back and two taps use one more (2 -> 1). Usage: node v561.js [index.html] */
const {chromium}=require('playwright'),path=require('path');
const IDX=path.resolve(process.argv[2]||path.join(__dirname,'..','index.html'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
 await c.addInitScript(()=>{window.__PBPOFF=true;localStorage.clear();localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1')});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await c.newCDPSession(p);
 const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(30);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;return{x:r.left+r.width/2,y:r.top+r.height/2}}return null},sel);
 const G=()=>p.evaluate(()=>{const g=__pp.G();return g?{m:g.mode,poss:g.poss,to:g.to&&g.to.me,clock:g.clock}:null});
 await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);await sleep(600);
 await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.startGame()});
 let ready=false;for(let i=0;i<600&&!ready;i++){const g=await G();if(g&&(g.m==='kickoff'||g.m==='kickaim'||g.m==='patchoice')){const k=await at('#bPlay');if(k)await tap(k.x,k.y);await sleep(300);continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me');if(!ready)await sleep(150)}
 if(!ready)console.log('DBG',JSON.stringify(await p.evaluate(()=>{const g=__pp.G();return g&&{m:g.mode,poss:g.poss,bn:g.bn&&g.bn.t,clock:g.clock,me:g.me,op:g.op}})));ok(ready,'a CLASSIC game reaches my snap');
 /* the scene: 60 s left in the 2nd quarter (the TIMEOUT button shows in the last 2 minutes) */
 await p.evaluate(()=>{const g=__pp.G();g.clock=g.qLen*2+60;g.to.me=3;__pp.updCtl()});await sleep(400);
 const t0=(await G()).to;let q=await at('#bTo');ok(!!q,'TIMEOUT shows in the last 2 minutes ('+t0+' left)');
 if(q){for(let i=0;i<5;i++){await tap(q.x,q.y);await sleep(60)}}await sleep(500);
 const t1=(await G()).to;ok(t1===t0-1,'five fast taps on TIMEOUT use ONE timeout ('+t0+' -> '+t1+')');
 ok(!(await at('#bTo')),'the TIMEOUT button is gone until the next stoppage');
 await p.evaluate(()=>{try{__pp.pzOpen()}catch(e){}});await sleep(400);ok(!(await at('[data-pz="to"]')),'MENU has no TIMEOUT either');await p.evaluate(()=>{try{__pp.pzClose()}catch(e){}});await sleep(300);
 /* the next play, then the next pre-snap */
 await p.evaluate(()=>{__pp.snap('run')});let back=false;for(let i=0;i<300;i++){const g=await G();if(g.m==='presnap'&&g.poss==='me'){back=true;break}if(g.m==='banner')await p.evaluate(()=>__pp.INP.skip());await sleep(100)}
 ok(back,'the next play is run and the next pre-snap comes');
 await p.evaluate(()=>{const g=__pp.G();if(!(g.clock>g.qLen*2))g.clock=g.qLen*2+50;__pp.updCtl()});await sleep(400);q=await at('#bTo');ok(!!q,'TIMEOUT is back at the next stoppage');
 if(q){await tap(q.x,q.y);await sleep(60);await tap(q.x,q.y);await sleep(400)}const t2=(await G()).to;ok(t2===t1-1,'two taps there use one more ('+t1+' -> '+t2+')');
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
