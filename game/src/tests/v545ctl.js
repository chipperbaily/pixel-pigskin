/* v5.45 (#353) NEW controls in the page ('n3.js'): key 1 throws, a click on a receiver's tag throws to him, a drag aims a lob (PULL), V and the CAMERA button turn the camera. usage: node v545ctl.js [page dir] */
/* v5.45 (#353, PC EXHIBITION job D) NEW ON THE SCREEN ('n3.js'). Serves the page (and play3d/<pack>/) on localhost in Chrome with WebGL (SwiftShader), then:
   1 the QUICK PLAY set-up offers CLASSIC / NEW on a computer (1180x820, a mouse), not on a phone-sized window; CLASSIC is the default;
   2 NEW: KICK OFF loads the pack (its own cache), the game is G.eng 'new', the 3D field shows in the field's place before the snap and in the play;
   3 a whole NEW game by a bot (60 s quarters) reaches the final: no page error, quarter scores add up to the score, NEW plays were played (CLASSIC fallbacks counted),
     the final screen says NEW, no highlights or replay in it;
   4 leave mid-game, a CLASSIC game (no 3D, eng null), then NEW again (a fresh view);
   5 the pack blocked: KICK OFF with NEW says so in one line and PLAY CLASSIC starts a CLASSIC game.
   usage: node v545.js [page dir]   (default: the full page in ../; N3_ROOT=../rel for the release copy) */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||process.env.N3_ROOT||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const URL=()=>'http://localhost:'+srv.address().port+'/';
const INIT=()=>{window.__N3HOLDOFF=true;   /* v5.60: whole games by script (the result-box hold is v560's) */localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.n3Card','1');window.__INST=1};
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
  const o={go:!!document.querySelector('[data-xh="go"]'),choice:__pp.n3CanOffer(),def:String(__pp.setGet('engine')==='classic')};
  if(pick){__pp.setSet('engine',pick==='new'?'new':'classic');__pp.renderHome();await W(200)}return o},pick)}
const kick=async p=>{await p.evaluate(()=>document.querySelector('[data-xh="go"]').click());await p.waitForFunction(()=>{const G=__pp.G();return G&&(G.eng!=='new'||__pp.N3.ready)||document.querySelector('#n3ld:not([hidden]) [data-n3="classic"]')},null,{timeout:240000})};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(INIT);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p,'new');await kick(p);
 const toLive=async()=>{await p.evaluate(()=>__bot(G=>G.mode==='presnap'&&__pp.PEN.p&&!G.bn&&!__pp.N3.v.walking(),60000));await p.evaluate(()=>{__pp.snap('pass')});await p.waitForFunction(()=>__pp.PEN.p&&__pp.PEN.p.state.phase==='live'&&__pp.PEN.p.state.t>1.3,null,{timeout:20000})};
 for(const how of['key','click','drag']){await toLive();const st0=await p.evaluate(()=>__pp.PEN.p.state.ball.state);
  if(how==='key')await p.keyboard.press('1');
  else{const box=await p.evaluate(()=>{const r=document.getElementById('n3gl').getBoundingClientRect(),st=__pp.PEN.p.state,N=__pp.N3,T=st.targets||[];const id=T[0]&&T[0].id||T[0],pl=st.players.find(q=>q.id===id),k=N.ov.width/r.width,s=N.v.project(pl.x,pl.y,2.2);return{x:r.left+s.x/k,y:r.top+s.y/k,cx:r.left+r.width/2,cy:r.top+r.height*0.7}});
   await p.evaluate(()=>{if(__pp.QBOX.on())document.querySelector('#qbox [data-qbx="1"]').click()});/* '3D runs slowly', only on a slow machine: KEEP 3D */if(how==='click')await p.mouse.click(box.x,box.y);else{await p.mouse.move(box.cx,box.cy);await p.mouse.down();await p.mouse.move(box.cx+40,box.cy-160,{steps:5});await p.mouse.up()}}
  await p.waitForTimeout(700);const r=await p.evaluate(()=>{const P=__pp.PEN.p;return P?{b:P.state.ball.state,t:P.state.t}:{done:1}});ok(r.done||r.b!=='held','throw by '+how+': ball '+st0+' -> '+(r.b||'play over'))}
 const c0=await p.evaluate(()=>__pp.N3.cam);await p.keyboard.press('v');await p.waitForTimeout(100);const c1=await p.evaluate(()=>__pp.N3.cam);ok(c0!==c1,'V turns the camera: '+c0+' -> '+c1);
 const c2=await p.evaluate(c0=>{for(let i=0;i<3&&__pp.N3.cam!==c0;i++)__pp.n3Cam();return __pp.N3.cam},c0);   /* three cameras since v5.62 */ok(c2===c0,'CAMERA (a tap in MENU) turns it back: '+c2);
 await p.screenshot({path:'/tmp/n3t/k.png'});ok(errs.length===0,'no page errors '+errs.slice(0,2).join('|'));await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});