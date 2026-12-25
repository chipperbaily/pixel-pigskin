/* v5.53 (#374), v5.70 (#413 merge 6): REPLAY LAST PLAY in a NEW game, fingers only on a phone: the same viewer as CLASSIC (caption, AGAIN, SLOW, SAVE OR SEND), the film plays to the same end, CAMERA for the replay
   only, PLAY FILE = the pack's film; CLOSE gives the same line-up back; also from the final screen. MENU has no last-play button in either engine. Usage: node v553.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const U='http://localhost:'+srv.address().port+'/';
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2,permissions:['clipboard-read','clipboard-write'],origin:U.slice(0,-1)});await c.grantPermissions(['clipboard-read','clipboard-write'],{origin:U.slice(0,-1)});
 await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1')});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await c.newCDPSession(p);
 const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y}}return null},sel);
 const tapEl=async sel=>{for(let i=0;i<40;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
 const G=()=>p.evaluate(()=>{const g=__pp.G();return g?{mode:g.mode,poss:g.poss,bn:!!g.bn,ready:__pp.N3.ready,card:!!document.getElementById('n3card')}:null});
 await p.goto(U);await p.waitForFunction(()=>window.__pp);await sleep(800);await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome()});await sleep(500);
 ok(await tapEl('[data-tt="qp"]'),'HOME: QUICK PLAY');await sleep(500);await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await tapEl('[data-xh="go"]');
 /* to my first snap (kicks by the game's own taps) */
 let snapped=false;for(let i=0;i<600&&!snapped;i++){const g=await G();if(!g){await sleep(250);continue}if(g.card){await tapEl('[data-n3c="ok"]');continue}
  if(g.mode==='kickoff'||g.mode==='kickaim'){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}
  if(g.mode==='presnap'&&g.poss==='me'&&g.ready&&!g.bn){const s=await at('#n3snap');if(s){await tap(s.x,s.y);snapped=true}}await sleep(250)}
 ok(snapped,'one snap by the SNAP button');
 for(let i=0;i<200;i++){const g=await G();if(g&&g.mode!=='live'&&!g.bn)break;await sleep(100)}
 /* the next line-up, then REPLAY */
 for(let i=0;i<480;i++){const g=await G();if(g.mode==='presnap'&&g.poss==='me'&&g.ready&&!g.bn)break;if(g.mode==='kickoff'||g.mode==='kickaim'){if(await at('#bPlay'))await tapEl('#bPlay')}else if(g.bn||g.mode==='pbp')await tap(300,250);await sleep(250)}   /* a strip sack gives them the ball first */
 const S0=await p.evaluate(()=>{const g=__pp.G();window.__P0=__pp.PEN.p;return{clk:g.clock,down:g.down,los:g.los,cam:__pp.N3.cam,cap:__pp.HL.last&&__pp.HL.last.cap}});
 await tapEl('#bMenu');await sleep(400);ok(!(await at('[data-pz="film"]')),'MENU has no second last-play button');await tapEl('[data-pz="resume"]');await sleep(400);
 ok(await tapEl('#bRpl'),'NEW: the REPLAY chip is there before the snap');await sleep(700);
 const R=()=>p.evaluate(()=>{const e=document.getElementById('rplov'),n=__pp.N3R;return{on:!!e&&e.classList.contains('on'),cap:e?(e.querySelector('.rplcap')||{}).textContent:'',b:e?[...e.querySelectorAll('button')].map(x=>x.textContent):[],t:__pp.HL.rp?__pp.HL.rp.t:null,ph:n.p&&n.p.state.phase,ball:n.p&&n.p.state.ball?[n.p.state.ball.x,n.p.state.ball.y]:null,len:n.len,err:n.err,cam:__pp.N3.cam}});
 let r=await R();ok(r.on&&/^Q1 · 1st & 10 · /.test(r.cap)&&r.cap===S0.cap,'the viewer opens with the caption: '+r.cap+(r.err||''));ok(['AGAIN','SLOW','SAVE OR SEND','PLAY FILE'].every(x=>r.b.includes(x))&&r.b.some(x=>/^CAMERA: /.test(x)),'its buttons: '+r.b.join(', '));await p.screenshot({path:'/tmp/v553-a.png'});
 for(let i=0;i<200;i++){r=await R();if(r.t>=r.len+1.1)break;await sleep(100)}
 const end=await p.evaluate(()=>{const f=JSON.parse(__pp.PEN.film.txt),q=window.PPNEW.replay(f),a=__pp.N3R.p;return{same:JSON.stringify(q.result())===JSON.stringify(a.result()),ph:a.state.phase}});ok(end.same&&end.ph==='dead','it plays to the same end as the game saw ('+r.len.toFixed(1)+' s)');await p.screenshot({path:'/tmp/v553-b.png'});
 await tapEl('[data-rpl="slow"]');await tapEl('[data-rpl="again"]');await sleep(150);const t1=(await R()).t,w1=Date.now();await sleep(900);const t2=(await R()).t,rt=(t2-t1)/((Date.now()-w1)/1000);ok(t1<r.len/2&&rt>.25&&rt<.65,'AGAIN starts over, SLOW is half speed ('+rt.toFixed(2)+')');
 await tapEl('[data-rpl="cam"]');await sleep(300);const c1=(await R());ok(c1.cam!==S0.cam&&c1.b.includes('CAMERA: '+{behind:'BEHIND',side:'SIDE',classic:'CLASSIC'}[c1.cam]),'CAMERA turns it ('+S0.cam+' to '+c1.cam+')');await sleep(500);await p.screenshot({path:'/tmp/v553-c.png'});
 await tapEl('[data-rpl="film"]');let ft='';for(let i=0;i<40;i++){ft=(await R()).b.find(x=>/^(SENT|COPIED|SAVED|NOT SENT)$/.test(x))||'';if(ft)break;await sleep(100)}ok(/^(SENT|COPIED|SAVED)$/.test(ft),'PLAY FILE: '+ft);
 if(ft==='COPIED')ok(await p.evaluate(async()=>await navigator.clipboard.readText()===__pp.PEN.film.txt),'the file is the pack\'s own film');
 await p.evaluate(()=>{window.__dl=null;const o=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){if(this.download)window.__dl=this.download;else o.call(this)};navigator.canShare=undefined});await tapEl('[data-rpl="save"]');let dl=null;for(let i=0;i<300;i++){dl=await p.evaluate(()=>window.__dl&&{n:window.__dl,k:__pp.RPL.blobN});if(dl)break;await sleep(100)}ok(!!dl&&/^pigskin-play-.*\.(mp4|webm)$/.test(dl.n)&&dl.k>20000,'SAVE OR SEND makes a video: '+JSON.stringify(dl));
 await tapEl('#bRpl');await sleep(500);const S1=await p.evaluate(()=>{const g=__pp.G();return{clk:g.clock,down:g.down,los:g.los,cam:__pp.N3.cam,mode:g.mode,same:__pp.PEN.p===window.__P0,on:!!document.querySelector('#rplov.on')}});ok(!S1.on&&S1.mode==='presnap'&&S1.same&&S1.clk===S0.clk&&S1.down===S0.down&&S1.los===S0.los&&S1.cam===S0.cam,'CLOSE: the same line-up, clock and camera');
 const sn=await at('#n3snap');ok(!!sn,'SNAP is back');if(sn){await tap(sn.x,sn.y);for(let i=0;i<40;i++){if((await G()).mode==='live')break;await sleep(50)}ok((await G()).mode==='live','and the next play snaps')}
 for(let i=0;i<200;i++){const g=await G();if(g.mode!=='live')break;await sleep(100)}
 await p.evaluate(()=>{const g=__pp.G();g.me=7;g.op=3;__pp.endGameNow()});await sleep(1200);ok(await tapEl('#bRplP'),'the final screen has REPLAY LAST PLAY');for(let i=0;i<150;i++){r=await R();if(r.t>.5)break;await sleep(200)}ok(r.on&&r.t>.5,'and it plays there too');await p.screenshot({path:'/tmp/v553-d.png'});await tapEl('#bRpl');await sleep(400);ok(await p.evaluate(()=>!document.querySelector('#rplov.on')&&!!document.querySelector('#post.on')),'CLOSE goes back to the final screen');
 /* CLASSIC: no SEND LAST PLAY in MENU */
 const c2=await b.newContext({viewport:{width:1280,height:800}});await c2.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});const p2=await c2.newPage();await p2.goto(U);await p2.waitForFunction(()=>window.__pp);await sleep(600);
 const cl=await p2.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('OF',0);pp.HOME.tab='ex';pp.renderHome();await W(300);__pp.setSet('engine','classic');document.querySelector('[data-xh="go"]').click();
  for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='presnap'&&g.poss==='me')break;try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}await W(25)}
  pp.snap('run');for(let i=0;i<400;i++){const g=pp.G();if(g.mode==='presnap'&&!g.bn)break;await W(25)}pp.pzOpen();await W(200);return!!document.querySelector('[data-pz="film"]')});
 ok(!cl,'CLASSIC: MENU has no SEND LAST PLAY');await c2.close();
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
