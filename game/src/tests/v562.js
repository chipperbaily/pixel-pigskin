/* v5.62 (#420, owner: 'when does top view like classic come to new' ... 'do it') NEW's CAMERA: CLASSIC, FINGERS ONLY (CDP touch), at 844x390 and 667x375:
   the CAMERA chip on the field steps BEHIND > SIDE > CLASSIC and says CAMERA: CLASSIC; FLIP FIELD shows in CLASSIC and a tap flips it and back; then a drive in
   CLASSIC: SNAP, throws by PULL (a drag back from the QB) and by a tap on a receiver's tag, each result held until a tap, the next play; the choice is saved.
   Pictures: /tmp/v562-new-classic-<w>.png beside /tmp/v562-classic-<w>.png (a CLASSIC game), side by side in /tmp/v562-side-<w>.png. Usage: node v562.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 for(const [w,h] of [[844,390],[667,375]]){const T=w+'x'+h+': ';
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await c.addInitScript(()=>{window.__N3HOLDOFF=false;if(!sessionStorage.getItem('s1')){localStorage.clear();localStorage.setItem('pixelPigskin.n3Between','WATCH');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1');localStorage.setItem('pixelPigskin.n3Card','1');sessionStorage.setItem('s1','1')}});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));const cdp=await c.newCDPSession(p);
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y,tx:e.textContent}}return null},sel);
  const tapEl=async sel=>{for(let i=0;i<30;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
  const G=()=>p.evaluate(()=>{const g=__pp.G();if(!g)return null;const N=__pp.N3,bn=document.getElementById('n3bn');return{m:g.mode,poss:g.poss,r:N.ready,cam:N.cam,flip:!!N.flip,held:!!(g.bn&&g.bn.n3h),box:!!(bn&&!bn.hidden),ball:__pp.PEN.p&&__pp.PEN.p.state&&__pp.PEN.p.state.ball&&__pp.PEN.p.state.ball.state}});
  const scr=(id,z)=>p.evaluate(([id,z])=>{const N=__pp.N3,st=N.st;if(!st)return null;const q=id==='QB'?st.players.find(x=>x.pos==='QB'&&x.side==='off'):st.players.find(x=>x.id===id);if(!q)return null;const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1),s=N.v.project(q.x,q.y,z);return s?{x:r.left+s.x/k,y:r.top+s.y/k}:null},[id,z]);
  const port=srv.address().port;
  /* a CLASSIC game's picture first (the look NEW's CLASSIC camera is measured against) */
  await p.goto('http://localhost:'+port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(ps=>{__pp.newFranchise('OF',0);__pp.openHome();__pp.setSet('n3pass',ps)},process.env.PASS||'PULL');   /* PASS=AUTO: BY CAMERA (pack 22+: CLASSIC pulls) */await sleep(500);
  await tapEl('[data-tt="qp"]');await sleep(400);await tapEl('[data-xh="go"]');
  for(let i=0;i<300;i++){const g=await G();if(g&&(g.m==='kickoff'||g.m==='kickaim')){await tapEl('#bPlay');await sleep(300);continue}if(g&&g.m==='presnap'&&g.poss==='me')break;await sleep(200)}
  await sleep(800);await p.screenshot({path:'/tmp/v562-classic-'+w+'.png'});
  /* NEW */
  await p.evaluate(()=>{try{__pp.xhLeave&&__pp.xhLeave()}catch(e){}__pp.openHome()});await sleep(600);
  await tapEl('[data-tt="qp"]');await sleep(400);await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await tapEl('[data-xh="go"]');
  let ready=false;for(let i=0;i<500&&!ready;i++){const g=await G();if(g&&(g.m==='kickoff'||g.m==='kickaim')){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me'&&g.r);if(!ready)await sleep(250)}
  ok(ready,T+'a NEW game reaches my first snap');if(!ready){await c.close();continue}
  let steps=[];for(let i=0;i<3;i++){const g=await G();steps.push(g.cam);if(g.cam==='classic')break;await p.evaluate(()=>__pp.n3Cam());await sleep(400)}
  const g0=await G(),lab={tx:await p.evaluate(()=>'CAMERA: '+(/CAMERA <small>([^<]*)/.exec(__pp.n3MenuRow())||[])[1])};steps.push(g0.cam);
  ok(g0.cam==='classic'&&lab&&/CAMERA: PIXEL VIEW/.test(lab.tx),T+'CAMERA in MENU steps to CLASSIC ('+steps.join(' > ')+', chip "'+(lab&&lab.tx)+'")');
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.n3Cam'))==='classic',T+'the choice is saved (SETTINGS > NEW: CAMERA shows it too)');
  await sleep(1200);await p.screenshot({path:'/tmp/v562-new-classic-'+w+'.png'});
  const dir=()=>p.evaluate(()=>{const N=__pp.N3,st=N.st;if(!st)return null;const q=st.players.find(x=>x.pos==='QB'&&x.side==='off');const a=N.v.project(q.x,q.y,0),b=N.v.project(q.x+10,q.y,0);return a&&b?{left:b.x<a.x,classicLeft:!!__pp.FLIPG()}:null});
  const d0=await dir();ok(!!d0&&d0.left===d0.classicLeft,T+'CAMERA CLASSIC: your offense goes the way it does in CLASSIC ('+(d0&&d0.left?'right to left':'left to right')+', CLASSIC '+(d0&&d0.classicLeft?'right to left':'left to right')+')');
  const f0=g0.flip,fl=await p.evaluate(()=>/data-n3m="flip"/.test(__pp.n3MenuRow()));let fl1=null,fl2=null;if(fl){await p.evaluate(()=>__pp.n3Flip());await sleep(600);fl1=(await G()).flip;globalThis.__d1=await dir();await p.evaluate(()=>__pp.n3Flip());await sleep(600);fl2=(await G()).flip}
  ok(!!fl&&fl1===!f0&&fl2===f0,T+'FLIP FIELD shows in CLASSIC, a tap flips the field and a tap flips it back');
  {const d1=globalThis.__d1;ok(!!d1&&d0&&d1.left===!d0.left,T+'FLIP FIELD turns CLASSIC round from there')}
  let plays=0,pull=0,tagT=0,held=0,next=0;
  for(let n=0;n<4;n++){let g=await G();for(let i=0;i<80&&!(g.m==='presnap'&&g.poss==='me');i++){await sleep(150);g=await G()}if(g.m!=='presnap'||g.poss!=='me')break;
   await sleep(500);if(!(await tapEl('#n3pad .n3pA')))break;let live=false;for(let i=0;i<40;i++){g=await G();if(g.m==='live'){live=true;break}await sleep(100)}if(!live)break;
   await sleep(900);g=await G();
   if(g.m==='live'&&g.ball==='held'){
    if(n%2===0){const q=await scr('QB',1.2);if(q){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q.x,y:q.y}]});await sleep(30);for(let i=1;i<=6;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:q.x-i*12,y:Math.min(h-3,q.y+i*10)}]});await sleep(20)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(400);const a=await G();if(a.m!=='live'||a.ball!=='held')pull++}}
    else{const id=await p.evaluate(()=>{const st=__pp.N3.st;return st&&st.targets&&st.targets[0]});const q=id&&await scr(id,2.2);if(q){await tap(q.x,q.y);await sleep(400);const a=await G();if(a.m!=='live'||a.ball!=='held')tagT++}}}
   for(let i=0;i<200;i++){g=await G();if(g.m!=='live')break;await sleep(60)}
   for(let i=0;i<40;i++){g=await G();if(g.m==='banner'&&g.box)break;await sleep(60)}plays++;
   if(!g.held)continue;held++;await sleep(800);await tap(w*.5,h*.62);for(let i=0;i<20;i++){const q=await G();if(q.m==='presnap'){next++;break}if(q.m!=='banner')break;await sleep(100)}}
  ok(plays>=3,T+'a drive in CLASSIC by touch: '+plays+' plays');
  ok(pull>=1&&tagT>=1,T+'throws in CLASSIC: by PULL ('+pull+') and by a tap on a tag ('+tagT+')');
  ok(held>=2&&next===held,T+'each result held until a tap, one tap to the next play ('+next+' of '+held+')');
  await c.close();
  try{const {execSync}=require('child_process');execSync(`python3 -c "from PIL import Image;a=Image.open('/tmp/v562-classic-${w}.png');b=Image.open('/tmp/v562-new-classic-${w}.png');c=Image.new('RGB',(a.width+b.width+20,max(a.height,b.height)),'white');c.paste(a,(0,0));c.paste(b,(a.width+20,0));c.save('/tmp/v562-side-${w}.png')"`)}catch(e){}}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
