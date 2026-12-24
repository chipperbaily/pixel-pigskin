/* v5.53 (#374) SEND LAST PLAY, fingers only on a phone: a NEW game, one snap by the SNAP button, then MENU has SEND LAST PLAY; a tap copies the film (clipboard
   allowed here), which is the pack's own film text that PPNEW.replay plays again to a play end. CLASSIC's MENU has no such button. Usage: node v553.js [root] */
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
 ok(await tapEl('[data-tt="qp"]'),'HOME: QUICK PLAY');await sleep(500);await tapEl('[data-xh="engN"]');await sleep(200);await tapEl('[data-xh="go"]');
 /* to my first snap (kicks by the game's own taps) */
 let snapped=false;for(let i=0;i<600&&!snapped;i++){const g=await G();if(!g){await sleep(250);continue}if(g.card){await tapEl('[data-n3c="ok"]');continue}
  if(g.mode==='kickoff'||g.mode==='kickaim'){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}
  if(g.mode==='presnap'&&g.poss==='me'&&g.ready&&!g.bn){const s=await at('#n3snap');if(s){await tap(s.x,s.y);snapped=true}}await sleep(250)}
 ok(snapped,'one snap by the SNAP button');
 for(let i=0;i<200;i++){const g=await G();if(g&&g.mode!=='live'&&!g.bn)break;await sleep(100)}
 ok(await tapEl('#bMenu'),'MENU');await sleep(400);
 const fb=await at('[data-pz="film"]');ok(!!fb,'MENU has SEND LAST PLAY after a NEW play');
 if(fb){await tap(fb.x,fb.y);let t='';for(let i=0;i<40;i++){t=await p.evaluate(()=>(document.getElementById('pzfm')||{}).textContent||'');if(t&&t!=='Sending...')break;await sleep(100)}
  ok(/^(Copied: paste it in the PC engine chat\.|Saved as a file\.|Sent\.)$/.test(t),'a tap answers in one line: '+t);
  if(/^Copied/.test(t)){const rp=await p.evaluate(async()=>{const txt=await navigator.clipboard.readText();let ok2=false,n=txt.length;try{JSON.parse(txt);const r=window.PPNEW.replay(txt);ok2=!!r}catch(e){return'err '+e.message}return{n,ok2,same:txt===__pp.PEN.film.txt}});
   ok(rp&&rp.ok2&&rp.same,'the copied film is the pack\'s own film text and PPNEW.replay reads it ('+JSON.stringify(rp)+')')}}
 await c.close();
 /* CLASSIC: no SEND LAST PLAY in MENU */
 const c2=await b.newContext({viewport:{width:1280,height:800}});await c2.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});const p2=await c2.newPage();await p2.goto(U);await p2.waitForFunction(()=>window.__pp);await sleep(600);
 const cl=await p2.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('OF',0);pp.HOME.tab='ex';pp.renderHome();await W(300);document.querySelector('[data-xh="engC"]').click();document.querySelector('[data-xh="go"]').click();
  for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='presnap'&&g.poss==='me')break;try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}await W(25)}
  pp.snap('run');for(let i=0;i<400;i++){const g=pp.G();if(g.mode==='presnap'&&!g.bn)break;await W(25)}pp.pzOpen();await W(200);return!!document.querySelector('[data-pz="film"]')});
 ok(!cl,'CLASSIC: MENU has no SEND LAST PLAY');await c2.close();
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
