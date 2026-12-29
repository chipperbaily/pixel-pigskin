/* v5.65 (#396 + #402 + #418) NEW BETWEEN PLAYS IS THE ENGINE'S, FINGERS ONLY (CDP touch), one whole drive in CASUAL (the SHIFT after CHECK > SWAP is in v565b), on the current play pack (18+):
   at each held result the engine's PPNEW.between moves the men to the SUGGESTED next play behind the box (N3.B running, the men's spots change, some walk);
   one tap cuts to the line-up (set within 0.5 s, SNAP shows); in COACH, CHECK > SWAP in the pre-snap is a SHIFT (between with shift:true) that sets and hands over
   to the called play, which then snaps; no engine motion during the live play; no errors. Usage: node v565.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0,short=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 for(const sty of(process.env.STYLES||'casual,casual,casual').split(',')){const T=sty+': ';
  const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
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
  let same=0,unsh=0,plays=0,held=0,btw=0,moved=0,walked=0,cut=0,shifts=0,shiftSet=0,shiftSnap=0,liveB=0,stayed=0,hint=0,oneTap=0,set=0,snapOn=0,clockKept=0,other=0,shot=false;
  for(let n=0;n<10;n++){let g=await G();for(let i=0;i<60&&g&&!(g.m==='presnap'&&g.poss==='me');i++){await sleep(150);g=await G()}if(!g||g.m!=='presnap'||g.poss!=='me')break;
   await sleep(400);
   if(sty==='coach'&&(n===1||n===3)){if(await tapEl('#bChk')){await sleep(400);const n0=(await G()).nsh;const sp=await p.evaluate(()=>{const s=__pp.N3.dr;window.__s0=s.players.map(q=>[q.id,q.x,q.y]);return 1});if(await tapEl('[data-ck="swap"]')){let sh=false,st=false;for(let i=0;i<80;i++){const q=await G();if(q.shift||q.nsh>n0)sh=true;if(sh&&!q.B&&q.onPlay){st=true;break}await sleep(100)}if(!sh){const need=await p.evaluate(()=>{const s=__pp.PEN.p&&__pp.PEN.p.state;if(!s)return -1;const m={};for(const q of window.__s0)m[q[0]]=q;let d=0;for(const q of s.players){const o=m[q.id];d=Math.max(d,o?Math.hypot(o[1]-q.x,o[2]-q.y):99)}return d});if(need>=0&&need<=.5)same++;else unsh++}if(sh)shifts++;if(st)shiftSet++;await sleep(300);const z=await at('#n3pad .n3pA');if(z){await tap(z.x,z.y);for(let i=0;i<30;i++){const q=await G();if(q.m==='live'){shiftSnap++;break}await sleep(100)}}g=await G();if(g.m==='live'){for(let i=0;i<200;i++){g=await G();if(g.m!=='live')break;await sleep(60)}for(let i=0;i<40;i++){g=await G();if(g.m==='banner'&&g.box)break;await sleep(60)}plays++;if(!g.held){other++;continue}held++;const W2=await p.evaluate(()=>[innerWidth,innerHeight]);await tap(W2[0]*.5,W2[1]*.62);await sleep(600);continue}}else{const bk=await at('#ckbk,[data-ck="back"]');if(bk)await tap(bk.x,bk.y)}}}
   if(!(await tapEl('#n3pad .n3pA')))break;let live=false;for(let i=0;i<40;i++){g=await G();if(g.m==='live'){live=true;break}await sleep(100)}if(!live)break;
   await sleep(900);g=await G();if(g.m==='live'&&g.ball==='held'){const pb=await at('#n3pad [data-n3b="'+(n%3)+'"]');if(pb)await tap(pb.x,pb.y)}
   for(let i=0;i<200;i++){g=await G();if(g.m!=='live')break;if(g.B)liveB++;await sleep(60)}
   for(let i=0;i<40;i++){g=await G();if(g.m==='banner'&&g.box)break;await sleep(60)}plays++;
   if(!g.held){other++;continue}   /* a TD, turnover or kick: timed as before */
   held++;const c0=g.clock;let sp0=null,isB=false,mv=false,wk=false;for(let i=0;i<30;i++){const q=await G();if(q.B){isB=true;if(sp0==null)sp0=q.spot;else if(q.spot!==sp0)mv=true;if(q.walkers>0)wk=true}await sleep(100)}if(isB)btw++;if(mv)moved++;if(wk)walked++;const g2=await G();if(g2.m==='banner'&&g2.held&&g2.box)stayed++;if(/TAP FOR THE NEXT PLAY/.test(g2.boxTx))hint++;if(g2.clock===c0)clockKept++;
   if(!shot){await p.screenshot({path:'/tmp/v565-'+sty+'-held.png'});shot=true}
   const W=await p.evaluate(()=>[innerWidth,innerHeight]);await tap(W[0]*.5,W[1]*.62);
   let out=false;for(let i=0;i<10;i++){const g3=await G();if(g3.m!=='banner'){out=true;break}await sleep(50)}if(out)oneTap++;
   let ok1=false;const t0=Date.now();while(Date.now()-t0<1000){const g4=await G();if(g4.m==='presnap'&&!g4.walk){ok1=true;break}if(g4.m!=='presnap'&&g4.m!=='banner')break;await sleep(50)}if(ok1)set++;{const q=await G();if(q.m==='presnap'&&(!q.B||q.bset))cut++}
   if(ok1&&await at('#n3pad .n3pA'))snapOn++}
  const h=held-shiftSnap;   /* the plays after a shift are held too but were tapped straight away */
  if((plays<4||h<2)&&!fails){short++;console.log('     '+T+'the drive ended after '+plays+' plays (a score or a turnover): another game');await c.close();if(short<6)continue;ok(false,'six short drives in a row');break}
  ok(plays>=4&&h>=2,T+'a drive by touch: '+plays+' plays, '+held+' results held ('+other+' timed: TD / turnover / kick)');
  ok(btw===h,T+'at each held result the engine moves the men to the next line-up (PPNEW.between running: '+btw+' of '+h+')');
  ok(moved===h&&walked>=h-1,T+'behind the box the men move ('+moved+' of '+h+') and walk back to their spots ('+walked+' of '+h+')');
  ok(oneTap===h&&set===h&&cut===h&&snapOn===h,T+'one tap: out of the result in 0.5 s ('+oneTap+'), lined up within 1 s ('+set+'), the engine motion done ('+cut+'), SNAP shows ('+snapOn+') of '+h);
  if(sty==='coach')ok(shifts+same>=1&&!unsh&&shiftSet===shifts&&shiftSnap===shifts+same,T+'CHECK > SWAP in the pre-snap: the men SHIFT to the new call ('+shifts+'; same spots, nobody has to move: '+same+'; missed: '+unsh+'), set and hand over to it ('+shiftSet+'), and it snaps ('+shiftSnap+')');
  ok(liveB===0,T+'no engine between-plays motion during a live play ('+liveB+' frames)');
  ok(!(await G()).berr,T+'no between-plays error ('+((await G()).berr||'none')+')');
  await c.close();break}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
