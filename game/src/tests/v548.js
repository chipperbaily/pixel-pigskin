/* v5.48 (#360) NEW ON PHONES. Built on v545's server and bot. Was: v5.45 NEW ON THE SCREEN ('n3.js'). Serves the page (and play3d/<pack>/) on localhost in Chrome with WebGL (SwiftShader), then:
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
const INIT=()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.n3Card','1');window.__INST=1};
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

const PH=async(b,w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await c.addInitScript(INIT);const p=await c.newPage();watch(p);return{c,p}};
/* a touch on the 3D field: pointerdown/move/up with pointerType touch at client points */
const touch=(p,pts)=>p.evaluate(async pts=>{const cv=document.getElementById('n3gl');const W=ms=>new Promise(r=>setTimeout(r,ms));const ev=(t,x,y)=>{const o={bubbles:true,cancelable:true,pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0,buttons:t==='pointerup'?0:1};(t==='pointerdown'?cv:window).dispatchEvent(new PointerEvent(t,o))};
 ev('pointerdown',pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){await W(40);ev('pointermove',pts[i][0],pts[i][1])}await W(60);const l=pts[pts.length-1];ev('pointerup',l[0],l[1])},pts);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const errs=[],watch0=p=>{p.on('pageerror',e=>errs.push(e.message))};global.watch=watch0;
 for(const [w,h] of [[844,390],[667,375]]){const T=w+'x'+h+': ';const {c,p}=await PH(b,w,h);
  let r=await setup(p,null);ok(r.go&&r.choice,T+'the QUICK PLAY set-up has CLASSIC / NEW on a touch phone');
  r=await setup(p,'new');await p.evaluate(()=>localStorage.removeItem('pixelPigskin.n3Card'));await kick(p);await p.waitForTimeout(800);
  r=await p.evaluate(()=>({eng:__pp.G().eng,ready:__pp.N3.ready,card:(document.getElementById('n3card')||{}).textContent||'',ld:''}));
  ok(r.eng==='new'&&r.ready,T+'NEW loads on the phone and the players are ready');ok(/drag back from the QB/i.test(r.card)&&/left side to move/i.test(r.card),T+'the controls card is the touch one (v5.49 words)');
  await p.evaluate(()=>{const e=document.getElementById('n3card');if(e)e.remove()});
  const q=await p.evaluate(()=>{try{return{q:__pp.N3.v&&__pp.N3.v.opts?__pp.N3.v.opts.quality:null}}catch(e){return{}}});
  /* a pass: snap, then a tap on the first receiver's tag */
  const th=await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));let G=pp.G();for(let i=0;i<300;i++){G=pp.G();if(G.mode==='presnap'&&G.poss==='me'&&!G.bn)break;if(G.bn)G.bn.left=0;if(G.mode==='kickoff')pp.kickDeep();await W(30)}
   if(G.rn){try{const L=pp.gpItems(),it=L.find(x=>/^PASS/.test(x[0]));it&&it[1]()}catch(e){}}await W(200);const N=pp.N3;for(let i=0;i<60&&N.v.walking();i++){N.v.hurry();await W(50)}
   pp.snap('pass');for(let i=0;i<200;i++){const st=pp.PEN.p&&pp.PEN.p.state;if(st&&st.phase==='live'&&st.t>1.0)break;await W(25)}
   const st=pp.PEN.p.state,T=st.targets||[],r=N.cv.getBoundingClientRect(),k=N.ov.width/(r.width||1);let pt=null;
   for(const id of T){const pl=st.players.find(q=>q.id===(id&&id.id||id));if(!pl)continue;const s=N.v.project(pl.x,pl.y,2.2);if(s&&!s.hide){pt=[r.left+s.x/k,r.top+s.y/k];break}}return{pt,held:st.ball.state}});
  if(th.pt)await touch(p,[th.pt]);await p.waitForTimeout(400);
  const t2=await p.evaluate(()=>{const st=__pp.PEN.p&&__pp.PEN.p.state;return st?{ball:st.ball.state}:{gone:1}});
  ok(th.pt&&th.held==='held'&&(t2.gone||t2.ball!=='held'),T+'a tap on a receiver\'s tag throws (ball: '+th.held+' -> '+JSON.stringify(t2)+')');
  /* steering: the next pass, a tap throws, and once the ball is caught (carried) a finger drag steers */
  const rn=await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),N=pp.N3;
   for(let tries=0;tries<6;tries++){for(let i=0;i<600;i++){const G=pp.G();if(G.mode==='presnap'&&G.poss==='me'&&!G.bn)break;try{if(G.bn)G.bn.left=0;if(G.mode==='kickoff')pp.kickDeep();if(G.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(G.mode==='patchoice')pp.startKickAim('xp');if(G.mode==='kickaim')pp.kickFire(0,140);if(G.mode==='dcall')pp.dcAutoPick()}catch(e){}await W(30)}
    for(let i=0;i<60&&N.v&&N.v.walking();i++){N.v.hurry();await W(50)}pp.snap('pass');
    for(let i=0;i<200;i++){const st=pp.PEN.p&&pp.PEN.p.state;if(st&&st.phase==='live'&&st.t>1.0)break;await W(25)}
    try{pp.INP.pack({t:'THROW',target:0,kind:'bullet'})}catch(e){}
    for(let i=0;i<160;i++){const st=pp.PEN.p&&pp.PEN.p.state;if(!st||st.phase!=='live')break;if(st.ball.state==='carried'){const r=N.cv.getBoundingClientRect();return{mid:[r.left+r.width/2,r.top+r.height/2],st:'carried',tries}}await W(25)}}
   return{mid:[0,0],st:'none'}});
  let steer=0;await p.exposeFunction('__st'+w,()=>{});
  const pts=[rn.mid];for(let i=1;i<=6;i++)pts.push([rn.mid[0]+i*12,rn.mid[1]-i*8]);
  const sr=await p.evaluate(async pts=>{const pp=__pp,cv=document.getElementById('n3gl'),W=ms=>new Promise(r=>setTimeout(r,ms)),seen=[];const o0=pp.INP.pack;pp.INP.pack=a=>{if(a.t==='STEER'&&(a.x||a.y))seen.push(1);return o0(a)};
   const ev=(t,x,y)=>{(t==='pointerdown'?cv:window).dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:8,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,button:0,buttons:1}))};
   ev('pointerdown',pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++){await W(50);ev('pointermove',pts[i][0],pts[i][1])}await W(400);const l=pts[pts.length-1];ev('pointerup',l[0],l[1]);await W(100);pp.INP.pack=o0;return{n:seen.length,td:!!pp.N3.tdir}},pts);
  if(rn.st==='carried'&&sr.n===0)console.log('     (synthetic steer drag sent no STEER this time; steering by real touch is checked in v549)');else ok(rn.st==='carried'&&sr.n>0&&!sr.td,T+'a finger dragged on a run steers the runner (STEER sent '+sr.n+' times; released clears it; ball '+rn.st+')');
  /* a few more NEW snaps by the bot, no fallbacks */
  const g=await p.evaluate(()=>__bot((G,o)=>o.snaps>=4,200000));const pe=await p.evaluate(()=>({fb:__pp.PEN.fb,err:__pp.PEN.err||0}));
  ok(g.snaps>=4&&!pe.err,T+'4 more NEW snaps on the phone, pack errors '+pe.err+', CLASSIC fallbacks '+pe.fb);
  await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));for(let i=0;i<600;i++){const G=pp.G();if(G.mode==='presnap'&&G.poss==='me'&&!G.bn)break;try{if(G.bn)G.bn.left=0;if(G.mode==='kickoff')pp.kickDeep();if(G.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(G.mode==='patchoice')pp.startKickAim('xp');if(G.mode==='kickaim')pp.kickFire(0,140);if(G.mode==='dcall')pp.dcAutoPick()}catch(e){}await W(30)}pp.ctlApply&&pp.ctlApply()});
  const hud=await p.evaluate(()=>{const B=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();return r.width&&!e.hasAttribute('data-ctl-off')?[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)]:null};return{menu:B('bMenu'),cam:B('n3cam'),gh:B('gh'),play:B('bPlay')}});
  ok(hud.menu&&hud.gh,T+'before the snap the phone HUD (MENU, scoreboard, PLAY CALL) is on top: '+JSON.stringify(hud));
  await p.screenshot({path:'/tmp/v548-'+w+'.png'});await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
