/* v5.49 (#364) NEW ON A PHONE, FINGERS ONLY: every action is a real touch (Chrome's touch input, CDP Input.dispatchTouchEvent); the page is only READ. Built on v545's server. Was: v5.45 NEW ON THE SCREEN ('n3.js'). Serves the page (and play3d/<pack>/) on localhost in Chrome with WebGL (SwiftShader), then:
   1 the QUICK PLAY set-up offers CLASSIC / NEW on a computer (1180x820, a mouse) and, from v5.48, on a touch phone with 3D; CLASSIC is the default;
   2 NEW: KICK OFF loads the pack (its own cache), the game is G.eng 'new', the 3D field shows in the field's place before the snap and in the play;
   3 a whole NEW game by a bot (60 s quarters) reaches the final: no page error, quarter scores add up to the score, NEW plays were played (CLASSIC fallbacks counted),
     the final screen says NEW, no highlights or replay in it;
   4 leave mid-game, a CLASSIC game (no 3D, eng null), then NEW again (a fresh view);
   5 the pack blocked: KICK OFF with NEW says so in one line and PLAY CLASSIC starts a CLASSIC game.
   usage: node v545.js [page dir]   (default: the full page in ../; N3_ROOT=../rel for the release copy) */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const FULL=process.argv.includes('--full')||!!process.env.V545_FULL,ARG=process.argv.slice(2).filter(a=>a!=='--full');   /* v5.47 (#361): short by default (8 NEW snaps, about 4 min in all); --full = the whole game (beta and full releases only) */
const ROOT=path.resolve(ARG[0]||process.env.N3_ROOT||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const URL=()=>'http://localhost:'+srv.address().port+'/';
const INIT=()=>{window.__gt=0;let __l=0;const __f=t=>{if(__l)window.__gt+=Math.min(.05,(t-__l)/1000);__l=t;requestAnimationFrame(__f)};requestAnimationFrame(__f);localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.qs','1');window.__INST=1};   /* a returning player: HOME's QUICK PLAY opens the set-up; the NEW controls card is shown */
/* one bot step: kicks, their drives, banners, the snap (hurry first), a throw at 1.4 s on passes */
const BOT=`window.__bot=async(stop,maxMs)=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now(),o={snaps:0,new3d:0,shown:0,thr:0};let thrown=null;
 while(performance.now()-t0<maxMs){const G=pp.G();if(!G)break;const md=G.mode;if(stop(G,o))break;
  try{if(md==='kickoff')pp.kickDeep();else if(md==='pbp'){pp.pbpSkip();pp.pbpGo()}else if(md==='patchoice')pp.startKickAim('xp');else if(md==='kickaim')pp.kickFire(0,140);else if(md==='toask')pp.toAnswer(false,0);
   else if(md==='half'){const h=document.getElementById('bHalf');if(h)h.click()}else if(md==='dcall'){try{pp.dcAutoPick()}catch(e){}}
   else if(md==='presnap'&&!G.bn&&!(pp.BEAT&&pp.BEAT.on)){const N=pp.N3;if(G.down===4){pp.INP.call&&pp.INP.call('punt')}else if(N.v&&N.ready&&N.v.walking())N.v.hurry();else if(!N.v||!N.ready||pp.PEN.p||!pp.penOnNow()){pp.snap(G.rn?'run':'pass');o.snaps++;thrown=null}}
   else if(md==='live'&&pp.PEN.p){const st=pp.PEN.p.state;if(st.phase==='live'){o.new3d++;if(st.t>1.4&&st.ball.state==='held'&&thrown!==st){pp.INP.pack({t:'THROW',target:(o.thr++)%3,kind:'bullet'});thrown=st}}}
   if(G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null}catch(e){}
  const c=document.getElementById('n3gl');if(c&&!c.hidden)o.shown++;await W(40)}return o}`;
async function setup(p,pick){await p.goto(URL());await p.waitForFunction(()=>window.__pp);await p.evaluate(BOT);
 return p.evaluate(async pick=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.HOME.tab='ex';pp.renderHome();await W(400);pp.XH.q=60;
  const o={go:!!document.querySelector('[data-xh="go"]'),choice:!!document.querySelector('[data-xh="engN"]'),def:document.querySelector('[data-xh="engC"]')&&document.querySelector('[data-xh="engC"]').getAttribute('aria-pressed')};
  if(pick){const b=document.querySelector('[data-xh="'+(pick==='new'?'engN':'engC')+'"]');if(b)b.click();await W(200)}return o},pick)}
const kick=async p=>{await p.evaluate(()=>document.querySelector('[data-xh="go"]').click());await p.waitForFunction(()=>{const G=__pp.G();return G&&(G.eng!=='new'||__pp.N3.ready)||document.querySelector('#n3ld:not([hidden]) [data-n3="classic"]')},null,{timeout:240000})};

const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const GAPS={};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[];const sizes=process.env.SIZES?process.env.SIZES.split(',').map(x=>x.split('x').map(Number)):[[844,390],[667,375]];
 for(const [w,h] of sizes){const T=w+'x'+h+': ';
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});await c.addInitScript(INIT);const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));
  const cdp=await c.newCDPSession(p);
  const touch=async(pts,ms=30)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1]}]});for(let i=1;i<pts.length;i++){await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pts[i][0],y:pts[i][1]}]})}await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const tap=(x,y)=>touch([[x,y]],40);
  const hold=async(x,y,ms)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(ms);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const line=(x0,y0,x1,y1,n=8)=>Array.from({length:n+1},(_,i)=>[x0+(x1-x0)*i/n,y0+(y1-y0)*i/n]);
  /* the centre of the first visible element for a selector (or matching text); null if none on screen */
  const at=(sel,txt)=>p.evaluate(([sel,txt])=>{for(const e of document.querySelectorAll(sel)){if(txt&&!new RegExp(txt).test(e.textContent))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||e.closest('[hidden],[data-ctl-off]'))continue;
    if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;const x=r.left+r.width/2,y=r.top+r.height/2,top=document.elementFromPoint(x,y);if(top&&!(e===top||e.contains(top)))continue;return{x,y,r:[r.left,r.top,r.width,r.height]}}return null},[sel,txt]);
  const tapEl=async(sel,txt)=>{const q=await at(sel,txt);if(!q)return false;await tap(q.x,q.y);return true};
  const G=()=>p.evaluate(()=>{const g=__pp.G();if(!g)return null;const st=__pp.PEN.p&&__pp.PEN.p.state;return{mode:g.mode,poss:g.poss,down:g.down,los:g.los,me:g.me,op:g.op,bn:!!g.bn,eng:g.eng,pat:!!g.pat,
    ph:st&&st.phase,ball:st&&st.ball&&st.ball.state,ready:__pp.N3.ready,card:!!document.getElementById('n3card'),ld:!!document.querySelector('#n3ld:not([hidden])'),pc:!!(__pp.PC&&__pp.PC.on),walk:(()=>{try{return !!__pp.N3.B||__pp.N3.v.walking()}catch(e){return false}})()}});
  await p.goto(URL());await p.waitForFunction(()=>window.__pp);await sleep(800);
  await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome()});await sleep(500);   /* the device's state only (a player with a league, as the owner): every action below is a touch */
  /* 1. HOME > QUICK PLAY: the set-up */
  ok(await tapEl('[data-tt="qp"]'),T+'HOME: tapped QUICK PLAY');await sleep(600);
  const ko=await at('[data-xh="go"]'),nw=await at('[data-xh="engN"]'),mo=await at('[data-xh="more"]');
  ok(ko&&nw&&mo&&Math.abs(nw.y-ko.y)<30&&Math.abs(mo.y-ko.y)<30,T+'the set-up shows CLASSIC / NEW and MORE on screen, in the bar beside KICK OFF (NEW y '+(nw&&Math.round(nw.y))+', MORE '+(mo&&Math.round(mo.y))+', KICK OFF '+(ko&&Math.round(ko.y))+')');
  const sw=await p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('#menu,#menu *,#xex,#xex *,#mbody')){if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='hidden'&&getComputedStyle(e).overflowX!=='clip'&&e.clientWidth>0&&!/^(SELECT|OPTION|CANVAS)$/.test(e.tagName))o.push(e.id||e.className||e.tagName)}return{o:o.slice(0,4),doc:document.documentElement.scrollWidth-innerWidth}});
  ok(!sw.o.length&&sw.doc<=0,T+'nothing on the set-up scrolls sideways '+JSON.stringify(sw));
  await tapEl('[data-xh="engN"]');await sleep(300);await tapEl('[data-xh="more"]');await sleep(300);
  ok(await p.evaluate(()=>{const e=document.querySelector('[data-n3p]');if(!e)return false;e.scrollIntoView();return document.querySelectorAll('[data-n3p]').length===3}),T+'MORE has NEW: THROWS (BY CAMERA / PULL / BUTTONS)');await p.evaluate(()=>{const s=document.getElementById('mbody');if(s)s.scrollTop=0});
  await tapEl('[data-xh="go"]');
  /* 2. the pack loads; the card says how to snap; GOT IT */
  for(let i=0;i<400;i++){const g=await G();if(g&&g.card)break;await sleep(250)}
  const card=await p.evaluate(()=>(document.getElementById('n3card')||{}).textContent||'');
  ok(/drag back from the QB/i.test(card)&&/BUTTONS/.test(card),T+'the card says how to snap and throw: '+card.slice(0,90));
  const cam0=await at('#n3cam');ok(!cam0,T+'the CAMERA button is hidden while the card is up');
  await tapEl('[data-n3c="ok"]');await sleep(300);
  /* 3. one whole drive with the fingers: snaps (drag back), throws (the BUTTONS pad), steering (the left side), kicks by the game's own taps */
  let snaps=0,throws=0,steers=0,started=false,ended='',tagR=null,padSeen=0,camOver=0,t0=Date.now(),tW=0;const gaps=[],rates=[];let passes=0;
  while(Date.now()-t0<420000){const g=await G();if(!g){ended='no game';break}
   if(g.ld||g.card){const k=await at('[data-n3c="ok"]');if(k)await tap(k.x,k.y);await sleep(300);continue}
   if(started&&(g.poss!=='me'||g.pat||g.mode==='patchoice'||g.mode==='kickaim'&&g.pat)){ended=g.pat||g.mode==='patchoice'?'touchdown':'possession over ('+g.mode+')';break}
   if(g.bn){await sleep(250);continue}
   if(g.mode==='kickoff'||g.mode==='kickaim'||(g.mode==='presnap'&&g.down===4&&g.poss==='me')){   /* the game's kick screens, by touch: the KICK sheet, then the pull-down aim */
    if(await tapEl('#bPlay')){await sleep(300)}const k=await at('[data-gp]','KICK|PUNT|FIELD');if(k){await tap(k.x,k.y);await sleep(400)}
    const g2=await G();if(g2&&g2.mode==='kickaim'){await touch(line(w*.5,h*.45,w*.5,h*.85,10),35);await sleep(1500)}if(g2&&g2.mode==='presnap'&&g2.down===4){ended='4th down kick';break}continue}
   if(g.mode==='presnap'&&g.poss==='me'&&g.ready&&!g.pc){
    if(!started){started=true}
    if(tW){if(g.bn){await sleep(50);continue}gaps.push(await p.evaluate(()=>window.__gt)-tW);tW=0}   /* #366: whistle to ready (no banner; v5.65: a snap works while the men still walk, v565b) */
    /* the receiver tags are small (lab size) */
    if(tagR===null)tagR=await p.evaluate(()=>{const o=__pp.N3.ov;return o.clientWidth?o.width/o.clientWidth:0});
    const cam=await at('#n3cam');const hud=await p.evaluate(()=>['bMenu','bPlay','gh'].map(id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return[r.left,r.top,r.width,r.height]}));
    if(cam&&hud.some(r=>r&&cam.x>r[0]&&cam.x<r[0]+r[2]&&cam.y>r[1]&&cam.y<r[1]+r[3]))camOver++;
    /* SNAP: drag back from the QB */
    const qb=await p.evaluate(()=>{const N=__pp.N3,st=N.dr||N.st,q=st&&st.players.find(x=>x.pos==='QB'&&x.side==='off');if(!q)return null;const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1),s=N.v.project(q.x,q.y,1.2);
     const b=N.v.project(q.x-8,q.y,1.2);return s?{x:r.left+s.x/k,y:r.top+s.y/k,bx:r.left+b.x/k,by:r.top+b.y/k}:null});
    if(!qb||qb.x<w*.2||qb.y<5||qb.x>w*.8||qb.y>h-5){await sleep(100);continue}   /* v5.65: he is still walking in from off the screen (only here: this script's results are timed, a player's tap cuts to the line-up) */
    const L=Math.hypot(qb.bx-qb.x,qb.by-qb.y)||1,ux=(qb.bx-qb.x)/L,uy=(qb.by-qb.y)/L,cl=(v,a,b2)=>Math.max(a,Math.min(b2,v));
    await touch(line(qb.x,qb.y,cl(qb.x+ux*70,5,w-5),cl(qb.y+uy*70,5,h-5),8),30);
    let live=false;for(let i=0;i<80;i++){const s=await G();if(s&&s.mode==='live'){live=true;break}await sleep(100)}
    if(!live){ok(false,T+'drag back from the QB did not snap (mode '+(await G()).mode+') from '+JSON.stringify(qb));break}
    snaps++;
    {const a0=await p.evaluate(()=>({el:__pp.PEN.el,t:window.__gt}));await sleep(700);const a1=await p.evaluate(()=>({el:__pp.PEN.el,t:window.__gt,m:__pp.G().mode}));if(a1.m==='live'&&a1.el>a0.el&&a1.t>a0.t)rates.push((a1.el-a0.el)/(a1.t-a0.t))}   /* #367: play seconds per second of the game loop (real time at 20+ fps; headless frames are slower) */
    /* pass: wait for the drop, then the BUTTONS pad (B = WR3, or X) */
    let s=await G();for(let i=0;i<30&&s&&s.mode==='live'&&s.ball==='held';i++){await sleep(100);s=await G()}
    if(s&&s.mode==='live'&&s.ball==='held'){passes++;const pb=await at('#n3pad [data-n3b="0"]');if(pb){padSeen++;await tap(pb.x,pb.y);throws++}}
    /* after a catch or on a run: steer with the left side for a moment */
    for(let i=0;i<40;i++){s=await G();if(!s||s.mode!=='live')break;if(s.ball==='carried'){const n=await p.evaluate(()=>{window.__stc=0;const o=__pp.INP.pack;if(!o.__w){const f=a=>{if(a&&a.t==='STEER'&&(a.x||a.y))window.__stc++;return o(a)};f.__w=1;__pp.INP.pack=f}return 1});
      await touch(line(w*.2,h*.6,w*.2+40,h*.6-50,8),40);const c2=await p.evaluate(()=>window.__stc);if(c2>0)steers++;break}await sleep(100)}
    for(let i=0;i<150;i++){s=await G();if(!s||s.mode!=='live')break;await sleep(50)}tW=await p.evaluate(()=>window.__gt);
    continue}
   await sleep(250)}
  ok(started&&snaps>=1&&ended,T+'one whole drive with fingers only: '+snaps+' snaps (each by a drag back from the QB), '+throws+' BUTTONS throws, '+steers+' steered runs; ended: '+(ended||'time ran out'));
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  ok(rates.length&&Math.abs(avg(rates)-1)<.15,T+'NEW plays at real time (per second of the game loop): '+avg(rates).toFixed(2)+' play s per real s ('+rates.map(x=>x.toFixed(2)).join(' ')+')');
  GAPS[w]=gaps;console.log('     whistle to ready, NEW: '+gaps.map(x=>x.toFixed(1)).join(' ')+' s (avg '+avg(gaps).toFixed(1)+')');
  ok(passes===0?true:padSeen>=1&&throws>=1,T+(passes===0?'(every snap of this drive was a run: the pad is checked at the other size)':'the BUTTONS pad showed while the QB held the ball and its tap threw ('+throws+' of '+passes+' pass snaps)'));
  ok(tagR>0.9&&tagR<1.1,T+'the tag layer is drawn at its own size, so the tags are the lab\'s size (layer px / css px '+(tagR&&tagR.toFixed(2))+')');
  ok(camOver===0,T+'the CAMERA button never sat over MENU, PLAY CALL or the scoreboard');
  /* 4. MENU hides the CAMERA button */
  const mn=await at('#bMenu');if(mn){await tap(mn.x,mn.y);await sleep(400);ok(!(await at('#n3cam'))&&!(await at('#n3pad [data-n3b]')),T+'MENU open: no CAMERA button and no pad');const rs=await at('[data-pz="resume"]');if(rs)await tap(rs.x,rs.y)}
  await p.screenshot({path:'/tmp/v549-'+w+'.png'});await c.close()
  if(w===sizes[0][0]){   /* 5. SIDE camera: AUTO = PULL; the first snap and its throw by one press-drag-release from the QB */
   const c2=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});await c2.addInitScript(()=>{localStorage.setItem('pixelPigskin.n3Cam','side');localStorage.setItem('pixelPigskin.n3Card','1')});await c2.addInitScript(INIT);
   const p2=await c2.newPage();p2.on('pageerror',e=>errs.push(T+'pull: '+e.message));const cdp2=await c2.newCDPSession(p2);
   const tp=async(x,y)=>{await cdp2.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp2.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
   const at2=sel=>p2.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||e.closest('[hidden],[data-ctl-off]'))continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))return{x,y}}return null},sel);
   await p2.goto(URL());await p2.waitForFunction(()=>window.__pp);await sleep(800);await p2.evaluate(()=>{__pp.newFranchise('OF',0);__pp.openHome()});await sleep(500);
   for(const sel of['[data-tt="qp"]','[data-xh="engN"]','[data-xh="go"]']){const q=await at2(sel);if(q)await tp(q.x,q.y);await sleep(500)}
   let pr=false;for(let i=0;i<600;i++){const g=await p2.evaluate(()=>{const g=__pp.G();return g&&{mode:g.mode,poss:g.poss,ready:__pp.N3.ready,bn:!!g.bn,down:g.down}});
    if(g&&g.mode==='presnap'&&g.poss==='me'&&g.ready&&!g.bn){pr=true;break}
    if(g&&g.mode==='kickoff'){const q=await at2('#bPlay');if(q){await tp(q.x,q.y);await sleep(300)}const k2=await p2.evaluate(()=>{for(const e of document.querySelectorAll('[data-gp]')){if(/KICK/.test(e.textContent)){const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}}}return null});if(k2){await tp(k2.x,k2.y);await sleep(400)}}
    if(g&&g.mode==='kickaim'){await cdp2.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:w*.5,y:h*.45}]});for(let j=1;j<=10;j++){await sleep(35);await cdp2.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:w*.5,y:h*(.45+.04*j)}]})}await cdp2.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(1500)}
    await sleep(250)}
   if(!pr)ok(false,T+'SIDE / PULL: no offensive snap came up');
   else{const info=await p2.evaluate(()=>{const N=__pp.N3,st=N.dr||N.st,q=st&&st.players.find(x=>x.pos==='QB'&&x.side==='off');const r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1),s=N.v.project(q.x,q.y,1.2),b=N.v.project(q.x-8,q.y,1.2);return{cam:N.cam,x:r.left+s.x/k,y:r.top+s.y/k,bx:r.left+b.x/k,by:r.top+b.y/k}});
    const L=Math.hypot(info.bx-info.x,info.by-info.y)||1,ux=(info.bx-info.x)/L,uy=(info.by-info.y)/L,cl=(v,a,b2)=>Math.max(a,Math.min(b2,v));
    await cdp2.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:info.x,y:info.y}]});
    for(let i=1;i<=6;i++){await sleep(30);await cdp2.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cl(info.x+ux*12*i,5,w-5),y:cl(info.y+uy*12*i,5,h-5)}]})}
    let held=false;for(let i=0;i<40;i++){const s2=await p2.evaluate(()=>{const g=__pp.G(),st=__pp.PEN.p&&__pp.PEN.p.state;return{mode:g.mode,ball:st&&st.ball.state,walk:(()=>{try{return !!__pp.N3.B||__pp.N3.v.walking()}catch(e){return false}})()}});if(s2.mode==='live'&&s2.ball==='held'&&!s2.walk){held=true;await sleep(900);break}await sleep(100)}
    await cdp2.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:cl(info.x+ux*110,5,w-5),y:cl(info.y+uy*110,5,h-5)}]});await sleep(60);
    const aim=await p2.evaluate(()=>!!__pp.N3.aim);
    await cdp2.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(500);
    const af=await p2.evaluate(()=>{const g=__pp.G(),st=__pp.PEN.p&&__pp.PEN.p.state;return{mode:g.mode,ball:st&&st.ball.state}});
    ok(info.cam==='side'&&held&&aim&&(af.mode!=='live'||af.ball!=='held'),T+'SIDE camera, AUTO = PULL: one press on the QB, drag back (it snaps), hold, let go: it threw (aim line '+aim+', ball '+af.ball+')')}
   await c2.close()}}
 /* CLASSIC on the same build: whistle to ready (measurement only, so the snap is the game's own call) */
 {const c3=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c3.addInitScript(INIT);const p3=await c3.newPage();await p3.goto(URL());await p3.waitForFunction(()=>window.__pp);await sleep(600);
  const cg=await p3.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('OF',0);pp.HOME.tab='ex';pp.renderHome();await W(300);const c=document.querySelector('[data-xh="engC"]');if(c)c.click();await W(200);document.querySelector('[data-xh="go"]').click();
   const gaps=[];let tW=0;for(let n=0;n<5;n++){for(let i=0;i<600;i++){const G=pp.G();if(G.mode==='presnap'&&G.poss==='me'&&!G.bn){if(tW){gaps.push(window.__gt-tW);tW=0}break}try{if(G.mode==='kickoff')pp.kickDeep();if(G.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(G.mode==='patchoice')pp.startKickAim('xp');if(G.mode==='kickaim')pp.kickFire(0,140);if(G.mode==='dcall')pp.dcAutoPick()}catch(e){}await W(20)}
    const G=pp.G();if(G.poss!=='me')break;pp.snap('run');for(let i=0;i<600&&G.mode==='live';i++)await W(20);tW=window.__gt}return gaps});
  const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,nw=[].concat(...Object.values(GAPS));
  console.log('     whistle to ready, CLASSIC: '+cg.map(x=>x.toFixed(1)).join(' ')+' s (avg '+avg(cg).toFixed(1)+')');
  ok(nw.length&&cg.length&&avg(nw)<=avg(cg)+1.0,'NEW lines up in CLASSIC\'s rhythm: whistle to ready NEW '+avg(nw).toFixed(1)+' s vs CLASSIC '+avg(cg).toFixed(1)+' s');await c3.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
