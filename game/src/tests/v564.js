/* v5.64 (#420 step 3, #393) NEW's LOOK: 3D / SPRITES, FINGERS ONLY (CDP touch), at 844x390 and 667x375:
   QUICK PLAY > NEW > MORE has LOOK and CAMERA; SPRITES then KICK OFF loads engine.js + sprite.js only (no view.js, no view-data.js); a drive in SPRITES through all three
   cameras (snap, a throw by PULL or a letter button, a tag tap, the held result, one tap to the next play); the men wear the game's CLASSIC uniforms; MENU > SETTINGS > LOOK: 3D
   changes the look at that line-up without leaving the game, and back; a phone without WebGL still gets NEW, drawn with SPRITES (3D greyed out).
   Pictures: /tmp/v564-<camera>-<w>.png. Usage: node v564.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const init=()=>{window.__N3HOLDOFF=false;if(!sessionStorage.getItem('s1')){localStorage.clear();localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1');localStorage.setItem('pixelPigskin.n3Card','1');sessionStorage.setItem('s1','1')}};
 const noGL=()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t){return /webgl/.test(t)?null:g.apply(this,arguments)}};
 for(const [w,h,gl] of [[844,390,1],[667,375,1],[844,390,0]]){const T=w+'x'+h+(gl?'':' no WebGL')+': ';
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});await c.addInitScript(init);if(!gl)await c.addInitScript(noGL);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));const cdp=await c.newCDPSession(p);const got=[];p.on('request',r=>{const m=r.url().match(/play3d\/\d+\/([\w.-]+)/);if(m)got.push(m[1])});
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y,tx:e.textContent}}return null},sel);
  const tapEl=async sel=>{for(let i=0;i<30;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
  const G=()=>p.evaluate(()=>{const g=__pp.G();if(!g)return null;const N=__pp.N3,bn=document.getElementById('n3bn');return{m:g.mode,poss:g.poss,r:N.ready,cam:N.cam,flip:!!N.flip,held:!!(g.bn&&g.bn.n3h),box:!!(bn&&!bn.hidden),ball:__pp.PEN.p&&__pp.PEN.p.state&&__pp.PEN.p.state.ball&&__pp.PEN.p.state.ball.state}});
  const scr=(id,z)=>p.evaluate(([id,z])=>{const N=__pp.N3,st=N.st;if(!st)return null;const q=id==='QB'?st.players.find(x=>x.pos==='QB'&&x.side==='off'):st.players.find(x=>x.id===id);if(!q)return null;const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1),s=N.v.project(q.x,q.y,z);return s?{x:r.left+s.x/k,y:r.top+s.y/k}:null},[id,z]);
  /* kicks and THEIR drive are not this feature: passed by the game's own calls (as v551 / v554 do) */
  const theirs=()=>p.evaluate(()=>{const pp=__pp,G=pp.G();if(!G)return;const md=G.mode;try{if(md==='kickoff')pp.kickDeep();else if(md==='pbp'){pp.pbpSkip();pp.pbpGo()}else if(md==='patchoice')pp.startKickAim('xp');else if(md==='kickaim')pp.kickFire(0,140);else if(md==='toask')pp.toAnswer(false,0);else if(md==='half'){const h=document.getElementById('bHalf');if(h)h.click()}else if(md==='dcall')pp.dcAutoPick()}catch(e){}});
  const shot=n=>p.screenshot({path:'/tmp/v564-'+n+'-'+w+(gl?'':'-nogl')+'.png'});
  const info=()=>p.evaluate(()=>{const N=__pp.N3;return{look:N.look,cam:N.cam,sp:!!N.v&&typeof N.v.tagAt==='function',ctx:N.cv&&N.cv.width+'x'+N.cv.height,err:N.err||null}});
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome()});await sleep(500);   /* the device: a team */
  await tapEl('[data-tt="qp"]');await sleep(400);const hasNew=await p.evaluate(()=>{__pp.setSet('engine','new');__pp.renderHome();return __pp.n3CanOffer()});await sleep(300);await tapEl('[data-xh="more"]');await sleep(400);
  const more=await p.evaluate(()=>({look:[...document.querySelectorAll('[data-n3lk]')].map(e=>e.textContent+(e.disabled?' off':'')),cam:[...document.querySelectorAll('[data-n3cs]')].map(e=>e.textContent)}));
  ok(hasNew&&more.look.join()===(gl?'3D,SPRITES':'3D off,SPRITES')&&more.cam.length===3,T+'QUICK PLAY > NEW > MORE has LOOK ('+more.look.join(' / ')+') and CAMERA ('+more.cam.join(' / ')+')');
  await p.evaluate(()=>{const e=document.querySelector('[data-n3lk="spr"]');e&&e.scrollIntoView({block:'center'})});await sleep(300);await shot('more');
  if(gl){await tapEl('[data-n3lk="spr"]');await sleep(300)}
  ok(await p.evaluate(()=>{const e=document.querySelector('[data-n3lk="spr"]');return !!e&&e.classList.contains('sel')}),T+'SPRITES is selected');
  await tapEl('[data-xh="go"]');
  let ready=false;for(let i=0;i<500&&!ready;i++){const g=await G();if(g&&(g.m==='kickoff'||g.m==='kickaim')){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me'&&g.r);if(!ready)await sleep(250)}
  const i0=await info();ok(ready&&i0.look==='spr',T+'a NEW game in SPRITES reaches my first snap ('+JSON.stringify(i0)+')');if(!ready){await c.close();continue}
  ok([...new Set(got)].sort().join()==='engine.js,sprite.js',T+'it loaded only '+[...new Set(got)].join(' and '));
  const camTo=async k=>{for(let i=0;i<4;i++){if((await G()).cam===k)return true;if(!(await tapEl('#n3cam')))return false;await sleep(350)}return(await G()).cam===k};
  const chips=[];let chip=0,plays=0,thr=0,tagT=0,held=0,next=0;const cams={};
  for(let n=0;n<(gl?5:2);n++){let g=await G();for(let i=0;i<300&&!(g.m==='presnap'&&g.poss==='me');i++){await theirs();await sleep(200);g=await G()}if(g.m!=='presnap'||g.poss!=='me')break;
   const k=['classic','behind','side'][n%3];if(await camTo(k))cams[k]=1;await sleep(700);const ch=await p.evaluate(()=>(document.getElementById('n3thr')||{}).textContent);if(ch===(k==='behind'?'THROWS: BUTTONS (BY CAMERA)':'THROWS: PULL (BY CAMERA)'))chip++;chips.push(ch);if(n<3)await shot(k);
   if(!(await tapEl('#n3snap')))break;let live=false;for(let i=0;i<60;i++){g=await G();if(g.m==='live'){live=true;break}await sleep(100)}if(!live)break;
   await sleep(850);g=await G();if(n===0)await shot('live');
   if(g.m==='live'&&g.ball==='held'){
    if(n%2===1){const id=await p.evaluate(()=>{const st=__pp.N3.st;return st&&st.targets&&st.targets[0]});const q=id&&await scr(id,2.2);if(q){await tap(q.x,q.y);await sleep(400);const a=await G();if(a.m!=='live'||a.ball!=='held')tagT++}}
    else if(k==='behind'){const q=await at('#n3pad [data-n3b="0"]');if(q){await tap(q.x,q.y);await sleep(400);const a=await G();if(a.m!=='live'||a.ball!=='held')thr++}}
    else{const q=await scr('QB',1.2);if(q){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x,y:q.y}]});await sleep(30);for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:Math.max(3,Math.min(w-3,q.x+i*12)),y:Math.min(h-3,q.y+i*10)}]});await sleep(20)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(400);const a=await G();if(a.m!=='live'||a.ball!=='held')thr++}}}
   for(let i=0;i<300;i++){g=await G();if(g.m!=='live')break;await sleep(60)}
   for(let i=0;i<40;i++){g=await G();if(g.m==='banner'&&g.box)break;await sleep(60)}plays++;
   if(!g.held)continue;held++;await sleep(500);await tap(w*.5,h*.62);for(let i=0;i<20;i++){const q=await G();if(q.m==='presnap'){next++;break}if(q.m!=='banner')break;await sleep(100)}}
  ok(plays>=2,T+'a drive in SPRITES by touch: '+plays+' plays, cameras '+Object.keys(cams).join(' '));
  ok(thr+tagT>=1,T+'throws in SPRITES: PULL / letter button '+thr+', tag tap '+tagT);
  ok(chips.length>0&&chip===chips.length,T+'#417: the THROWS chip names the control in use and follows CAMERA ('+[...new Set(chips)].join(' | ')+')');
  ok(next===held,T+'each held result: one tap to the next play ('+next+' of '+held+')');
  if(gl){let q=null;for(let i=0;i<100&&!(q=await at('#n3thr'));i++)await sleep(200);const lk=[];for(let i=0;i<3&&q;i++){await tap(q.x,q.y);await sleep(300);lk.push(await p.evaluate(()=>document.getElementById('n3thr').textContent))}
   ok(lk[0]==='THROWS: PULL'&&lk[1]==='THROWS: BUTTONS'&&/BY CAMERA/.test(lk[2]||''),T+'#417: tapping it locks PULL, then BUTTONS, then BY CAMERA ('+lk.join(' > ')+')')}
  if(gl){   /* LOOK in the game: 3D, then back */
   let g=await G();for(let i=0;i<200&&!(g.m==='presnap'&&g.poss==='me');i++){await theirs();await sleep(200);g=await G()}
   if(g.m==='presnap'&&g.poss==='me'){for(const [k,nm] of [['3d','3D'],['spr','SPRITES']]){
     await tapEl('#bMenu');await sleep(300);await tapEl('[data-pz="set"]');await sleep(500);
     for(let i=0;i<8&&!(await at('[data-n3lk="'+k+'"]'));i++){await p.evaluate(k=>{const e=document.querySelector('#pzs [data-n3lk="'+k+'"]');if(e)e.scrollIntoView({block:'center'});else{}},k);await sleep(200);if(!(await at('[data-n3lk="'+k+'"]'))){const t=await at('[data-pzt="new"]');if(t)await tap(t.x,t.y);else await p.evaluate(()=>{const e=document.querySelector('[data-pzt="new"]');e&&e.scrollIntoView({block:'center',inline:'center'})})}await sleep(300)}
     const t=await tapEl('[data-n3lk="'+k+'"]');await sleep(300);if(k==='3d')await shot('settings');
     for(let i=0;i<4&&(await p.evaluate(()=>__pp.pzOn()));i++){const q=await at('[data-pz="resume"]')||await at('#bMenu')||await at('[data-pz="back"]');if(q)await tap(q.x,q.y);await sleep(400)}
     let r=null;for(let i=0;i<240;i++){r=await p.evaluate(()=>({look:__pp.N3.look,r:__pp.N3.ready,m:__pp.G()&&__pp.G().mode,on:__pp.pzOn()}));if(r.look===k&&r.r)break;await sleep(250)}
     await sleep(600);ok(t&&r.look===k&&r.r&&r.m==='presnap',T+'MENU > SETTINGS > LOOK: '+nm+' changes the look at this line-up ('+JSON.stringify(r)+')');await shot('swap-'+k)}
    if(await tapEl('#n3snap')){let live=false;for(let i=0;i<60;i++){if((await G()).m==='live'){live=true;break}await sleep(100)}ok(live,T+'and the next snap plays')}}
   else ok(true,T+'(no line-up left in this game to change the LOOK on: '+g.m+')')}
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
