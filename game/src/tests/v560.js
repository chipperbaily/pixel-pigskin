/* v5.60 (#396, owner: 'the results could stay up until the click') NEW ON A PHONE, FINGERS ONLY (CDP touch), one whole drive in CASUAL and COACH:
   after each play that continues the drive the result box STAYS UP (still there 3 s later, the game still in its banner, the clock not run),
   it says TAP FOR THE NEXT PLAY, ONE tap on the field goes straight to the next play (out of the banner within 0.5 s), the men are on their spots
   (not walking) within 1 s of that tap and SNAP shows: no stuck men. TDs, turnovers and kicks still move on by themselves.
   Pictures: /tmp/v560-<style>-held.png. Usage: node v560.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 for(const sty of(process.env.STYLES||'casual,coach').split(',')){const T=sty+': ';
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await c.addInitScript(s=>{window.__N3HOLDOFF=false;if(!sessionStorage.getItem('s1')){localStorage.clear();localStorage.setItem('pixelPigskin.style',s);localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1');localStorage.setItem('pixelPigskin.n3Card','1');localStorage.setItem('pixelPigskin.n3Between','WATCH');   /* v5.78 (#462): the old way is WATCH now */sessionStorage.setItem('s1','1')}},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));const cdp=await c.newCDPSession(p);
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y}}return null},sel);
  const tapEl=async sel=>{for(let i=0;i<30;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
  const G=()=>p.evaluate(()=>{const g=__pp.G();if(!g)return null;const v=__pp.N3.v,bn=['n3ln','n3bn'].map(i=>document.getElementById(i)).find(e=>e&&!e.hidden)||null;return{m:g.mode,poss:g.poss,r:__pp.N3.ready,held:!!(g.bn&&g.bn.n3h),bt:g.bn&&g.bn.t,clock:g.clock,walk:!!(v&&v.walking&&v.walking()),box:!!(bn&&!bn.hidden),boxTx:bn?bn.textContent:'',ball:__pp.PEN.p&&__pp.PEN.p.state&&__pp.PEN.p.state.ball&&__pp.PEN.p.state.ball.state}});
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome();__pp.setSet('n3pass','BUTTONS')});await sleep(500);
  await tapEl('[data-tt="qp"]');await sleep(400);await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await tapEl('[data-xh="go"]');
  let ready=false;for(let i=0;i<500&&!ready;i++){const g=await G();if(g&&(g.m==='kickoff'||g.m==='kickaim')){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me'&&g.r);if(!ready)await sleep(250)}
  ok(ready,T+'a NEW game reaches my first snap');if(!ready){await c.close();continue}
  let plays=0,held=0,stayed=0,hint=0,oneTap=0,set=0,snapOn=0,clockKept=0,other=0,shot=false;
  for(let n=0;n<10;n++){let g=await G();for(let i=0;i<60&&g&&!(g.m==='presnap'&&g.poss==='me');i++){await sleep(150);g=await G()}if(!g||g.m!=='presnap'||g.poss!=='me')break;
   await sleep(400);if(!(await tapEl('#n3pad .n3pA')))break;let live=false;for(let i=0;i<40;i++){g=await G();if(g.m==='live'){live=true;break}await sleep(100)}if(!live)break;
   await sleep(900);g=await G();if(g.m==='live'&&g.ball==='held'){const pb=await at('#n3pad [data-n3b="'+(n%3)+'"]');if(pb)await tap(pb.x,pb.y)}
   for(let i=0;i<200;i++){g=await G();if(g.m!=='live')break;await sleep(60)}
   for(let i=0;i<40;i++){g=await G();if(g.m==='banner'&&g.box)break;await sleep(60)}plays++;
   if(!g.held){other++;continue}   /* a TD, turnover or kick: timed as before */
   held++;const c0=g.clock;await sleep(3000);const g2=await G();if(g2.m==='banner'&&g2.held&&g2.box)stayed++;if(/TAP( FOR THE NEXT PLAY)?/.test(g2.boxTx))hint++;if(g2.clock===c0)clockKept++;
   if(!shot){await p.screenshot({path:'/tmp/v560-'+sty+'-held.png'});shot=true}
   const W=await p.evaluate(()=>[innerWidth,innerHeight]);await tap(W[0]*.5,W[1]*.62);
   let out=false;for(let i=0;i<10;i++){const g3=await G();if(g3.m!=='banner'){out=true;break}await sleep(50)}if(out)oneTap++;
   let ok1=false;const t0=Date.now();while(Date.now()-t0<1000){const g4=await G();if(g4.m==='presnap'&&!g4.walk){ok1=true;break}if(g4.m!=='presnap'&&g4.m!=='banner')break;await sleep(50)}if(ok1)set++;
   if(ok1&&await at('#n3pad .n3pA'))snapOn++}
  ok(plays>=4&&held>=3,T+'a drive by touch: '+plays+' plays, '+held+' results held for a tap ('+other+' timed: TD / turnover / kick)');
  ok(stayed===held,T+'each held result still up 3 s later ('+stayed+' of '+held+')');
  ok(hint===held,T+'the box says TAP FOR THE NEXT PLAY ('+hint+' of '+held+')');
  ok(clockKept===held,T+'waiting on the result runs no game clock ('+clockKept+' of '+held+')');
  ok(oneTap===held,T+'one tap on the field leaves the result within 0.5 s ('+oneTap+' of '+held+')');
  ok(set===held&&snapOn===held,T+'after the tap the men are on their spots within 1 s and SNAP shows: no stuck men ('+set+', SNAP '+snapOn+' of '+held+')');
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
