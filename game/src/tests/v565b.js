/* v5.65 (#418) COACH, FINGERS ONLY: a drag back from the QB at random moments (while the men walk, right after CHECK > SWAP) always snaps; the open CHECK row is clear of
   the QB, SNAP and the other buttons on four screens. Usage: STYLES=coach node v565b.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const W0=+(process.env.W||667),H0=+(process.env.H||375);const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 for(const sty of(process.env.STYLES||'coach').split(',')){const T=sty+': ';
  const c=await b.newContext({viewport:{width:W0,height:H0},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await c.addInitScript(s=>{window.__N3HOLDOFF=false;if(!sessionStorage.getItem('s1')){localStorage.clear();localStorage.setItem('pixelPigskin.style',s);localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.qs','1');localStorage.setItem('pixelPigskin.n3Card','1');sessionStorage.setItem('s1','1')}},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));const cdp=await c.newCDPSession(p);
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y}}return null},sel);
  const tapEl=async sel=>{for(let i=0;i<30;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
  const G=()=>p.evaluate(()=>{const g=__pp.G();if(!g)return null;const N=__pp.N3,B=N.B,bs=B&&B.b.state;const v=__pp.N3.v,bn=document.getElementById('n3bn');return{m:g.mode,poss:g.poss,r:__pp.N3.ready,held:!!(g.bn&&g.bn.n3h),bt:g.bn&&g.bn.t,clock:g.clock,walk:!!(v&&v.walking&&v.walking()),box:!!(bn&&!bn.hidden),boxTx:bn?bn.textContent:'',ball:__pp.PEN.p&&__pp.PEN.p.state&&__pp.PEN.p.state.ball&&__pp.PEN.p.state.ball.state,B:!!B,shift:!!(B&&B.shift),bset:!!(B&&B.b.set()),walkers:bs?(bs.players||[]).filter(q=>q.btw==='walk').length:0,spot:bs?(bs.players||[]).slice(0,22).map(q=>Math.round(q.x*2)+','+Math.round(q.y*2)).join(' '):'',nsh:N.nsh|0,onPlay:!!(__pp.PEN.p&&N.st===__pp.PEN.p.state),berr:N.berr||null}});
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome();__pp.setSet('n3pass','BUTTONS')});await sleep(500);
  await tapEl('[data-tt="qp"]');await sleep(400);await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await tapEl('[data-xh="go"]');
  let ready=false;for(let i=0;i<500&&!ready;i++){const g=await G();if(g&&(g.m==='kickoff'||g.m==='kickaim')){if(await at('#bPlay'))await tapEl('#bPlay');await sleep(300);continue}ready=!!(g&&g.m==='presnap'&&g.poss==='me'&&g.r);if(!ready)await sleep(250)}
  ok(ready,T+'a NEW game reaches my first snap');if(!ready){await c.close();continue}


  {
  let did=0,same=0,unsh=0,n=0,late=[],miss=0,sh=0,wk=0;const T0=Date.now();
  while(n<+(process.env.N||9)&&Date.now()-T0<230000){
   await p.evaluate(()=>{const g=__pp.G();if(g){g.clock=Math.max(g.clock,300)}});
   let g=await G();if(!g)break;
   if(g.held){await sleep(Math.random()*1500);const W=await p.evaluate(()=>[innerWidth,innerHeight]);await tap(W[0]*.5,W[1]*.62);for(let i=0;i<30;i++){g=await G();if(g.m!=='banner')break;await sleep(20)}}
   if(g.m!=='presnap'||g.poss!=='me'){if(g.m==='kickoff'||g.m==='kickaim'||g.m==='pbp'||g.m==='dcall'||g.poss!=='me'){await p.evaluate(()=>{try{const g=__pp.G();if(g.mode==='kickoff')__pp.kickDeep();if(g.mode==='pbp'){__pp.pbpSkip&&__pp.pbpSkip();__pp.pbpGo&&__pp.pbpGo()}}catch(e){}})}await sleep(150);continue}
   const fourth=await p.evaluate(()=>{const g=__pp.G();if(g.down>=3){g.down=1;g.fd=Math.min(99,g.los+10)}return 0});
   let r=0;const mode=n%3;if(mode===1&&await at('#bChk')){await tapEl('#bChk');await sleep(80);const n0=await p.evaluate(()=>{const N=__pp.N3;window.__s0=(N.dr||N.st).players.map(q=>[q.id,q.x,q.y]);window.__p0=__pp.PEN.p;return N.nsh|0});await tapEl('[data-ck="swap"]');sh++;
    let r=null;for(let i=0;i<15;i++){r=await p.evaluate(n0=>{const N=__pp.N3,s=__pp.PEN.p&&__pp.PEN.p!==window.__p0&&__pp.PEN.p.state;if(!s)return null;const m={};for(const q of window.__s0)m[q[0]]=q;let d=0;for(const q of s.players){const o=m[q.id];d=Math.max(d,o?Math.hypot(o[1]-q.x,o[2]-q.y):99)}return{d,sh:(N.nsh|0)>n0||!!N.B}},n0);if(r&&(r.sh||r.d<=.5))break;await sleep(20)}
    if(r&&r.sh)did++;else if(r&&r.d<=.5)same++;else unsh++}
   await sleep(Math.random()*(mode===2?1200:150));
   const q0=await p.evaluate(()=>{const N=__pp.N3;const st=N.dr||N.st,q=st&&st.players.find(x=>x.pos==='QB'&&x.side==='off');if(!q)return null;const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1),a=N.v.project(q.x,q.y,1.2),b=N.v.project(q.x-8,q.y,1.2);return a?{x:r.left+a.x/k,y:r.top+a.y/k,bx:r.left+b.x/k,by:r.top+b.y/k,B:!!N.B,pre:__pp.G().mode,bn:!!__pp.G().bn}:null});
   if(!q0||q0.pre!=='presnap'){await sleep(100);continue}if(q0.x<0||q0.y<0||q0.x>W0||q0.y>H0){await sleep(100);continue}   /* #590: the camera cuts to a new drive */if(q0.B)wk++;
   const L=Math.hypot(q0.bx-q0.x,q0.by-q0.y)||1,ux=(q0.bx-q0.x)/L,uy=(q0.by-q0.y)/L;
   const X=v=>Math.max(5,Math.min(W0-5,v)),Y=v=>Math.max(5,Math.min(H0-5,v));
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q0.x,y:q0.y}]});for(let k=1;k<=8;k++){await sleep(25);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:X(q0.x+ux*9*k),y:Y(q0.y+uy*9*k)}]})}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
   const t0=Date.now();let live=false;while(Date.now()-t0<4000){g=await G();if(g.m!=='presnap'){live=true;break}await sleep(30)}
   n++;if(!live){miss++;console.log('MISS',n,JSON.stringify(q0),await p.evaluate(()=>{const N=__pp.N3,P=__pp.PEN,g=__pp.G();return JSON.stringify({sw:N.sw,B:!!N.B,rdy:P.rdy,p:!!P.p,cl:P.cl,bn:!!g.bn,mo:g.mo,m:g.mode,poss:g.poss,down:g.down,ov:!!document.querySelector('#menu:not([hidden])'),top:(e=>e&&(e.id||e.className||e.tagName))(document.elementFromPoint(innerWidth/2,innerHeight/2)),cv:N.cv.hidden})}));await p.screenshot({path:'/tmp/miss'+miss+'.png'});await tapEl('#n3pad .n3pA')}else late.push(Date.now()-t0);
   for(let i=0;i<150;i++){g=await G();if(g.m!=='live')break;await sleep(60)}await sleep(200)}
  late.sort((a,b)=>a-b);ok(n>=6&&!miss,T+n+' drags at random moments (mid-walk, right after CHECK > SWAP): every one snapped; '+[n].join(''));ok(did>=1&&!unsh,T+'CHECK > SWAP: the men SHIFT to the new call ('+did+'; nobody has to move '+same+'; missed '+unsh+')');console.log('    ',n,'drags,',miss,'missed, during a walk',wk,', swaps',sh,'; drag to live ms median',late[late.length>>1],'max',late[late.length-1],JSON.stringify(await G()).slice(0,200));
}
  for(let i=0;i<40;i++){const g=await G();if(g.held){const W=[W0,H0];await tap(W[0]*.5,W[1]*.62)}if(g.m==='presnap'&&g.poss==='me')break;await sleep(250)}
  /* v5.90 (#571): a fresh line-up first (the drags above may have ended the drive) */
  for(let k=0;k<5;k++){await p.evaluate(()=>{const g=__pp.G();g.bn=null;g.pat=false;g.poss='me';g.clock=Math.max(g.clock,150);__pp.newSeries(30);g.mode='presnap';__pp.formation();__pp.setPresnap()});await sleep(1500);if(await p.evaluate(()=>{const g=__pp.G(),N=__pp.N3;return g.mode==='presnap'&&!!(N.dr||N.st)}))break}
  for(const[w,h]of[[667,375],[844,390],[375,812],[1180,820]])for(const hand of['r','l']){await p.setViewportSize({width:w,height:h});await sleep(500);
   const r=await p.evaluate(async hand=>{const g=__pp.G();try{__pp.FLIPset(hand==='r');g.ckOpen=false;await new Promise(r=>setTimeout(r,300))}catch(e){}g.ckOpen=true;await new Promise(r=>setTimeout(r,400));const m=document.getElementById('ckm');const R=e=>{const q=e.getBoundingClientRect();return[q.left,q.top,q.right,q.bottom].map(Math.round)};const hit=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
    const N=__pp.N3;for(let i=0;i<80&&!(N.dr||N.st);i++)await new Promise(r=>setTimeout(r,100));   /* between two plays there are no men yet */const st=N.dr||N.st,q=st.players.find(x=>x.pos==='QB'&&x.side==='off'),rc=N.cv.getBoundingClientRect(),k=N.ov.width/rc.width,s=N.v.project(q.x,q.y,1.2),qr=[rc.left+s.x/k-22,rc.top+s.y/k-22,rc.left+s.x/k+22,rc.top+s.y/k+22].map(Math.round);
    const bs=[...m.querySelectorAll('button')].map(R),o=['n3pad','bChk','bPlay'].map(i=>document.getElementById(i)).filter(e=>e&&!e.hidden&&e.offsetWidth);const bad=[];for(const x of bs){if(hit(x,qr))bad.push('QB');for(const e of o)if(hit(x,R(e)))bad.push(e.id);if(x[0]<0||x[1]<0||x[2]>innerWidth||x[3]>innerHeight)bad.push('off screen')}
    return{side:m.className,n:bs.length,bs,qr,bad}},hand);await p.screenshot({path:'/tmp/ck-'+w+hand+'.png'});ok(r.n>=4&&!r.bad.length,w+'x'+h+' '+hand+': '+JSON.stringify(r))}
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
