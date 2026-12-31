/* v5.45 (#353, PC EXHIBITION job D) NEW ON THE SCREEN ('n3.js'). Serves the page (and play3d/<pack>/) on localhost in Chrome with WebGL (SwiftShader), then:
   1 the QUICK PLAY set-up offers CLASSIC / NEW on a computer (1180x820, a mouse) and, from v5.48, on a touch phone with 3D; CLASSIC is the default;
   2 NEW: KICK OFF loads the pack (its own cache), the game is G.eng 'new', the 3D field shows in the field's place before the snap and in the play;
   3 a whole NEW game by a bot (60 s quarters) reaches the final: no page error, quarter scores add up to the score, NEW plays were played (CLASSIC fallbacks counted),
     the final screen, with HIGHLIGHTS and REPLAY LAST PLAY;
   4 leave mid-game, a CLASSIC game (no 3D, eng null), then NEW again (a fresh view);
   5 the pack blocked: KICK OFF with NEW says so in one line and PLAY CLASSIC starts a CLASSIC game.
   usage: node v545.js [page dir]   (default: the full page in ../; N3_ROOT=../rel for the release copy) */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const FULL=process.argv.includes('--full')||!!process.env.V545_FULL,ARG=process.argv.slice(2).filter(a=>a!=='--full');   /* v5.47 (#361): short by default (8 NEW snaps, about 4 min in all); --full = the whole game (beta and full releases only) */
const ROOT=path.resolve(ARG[0]||process.env.N3_ROOT||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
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
 const errs=[],watch=p=>{p.on('pageerror',e=>errs.push(e.message))};
 /* 1: a phone (touch, 3D) gets the choice too (v5.48, #360; it had none before) */
 {const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(INIT);const p=await c.newPage();watch(p);const r=await setup(p,null);ok(r.go&&r.choice,'a phone with touch and 3D: QUICK PLAY has the CLASSIC / NEW choice (v5.48, #360)');await c.close()}
 const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(INIT);const p=await c.newPage();watch(p);
 let r=await setup(p,null);ok(r.go&&r.choice&&r.def==='true','a computer: the choice is there, CLASSIC by default');
 r=await setup(p,'new');await kick(p);
 r=await p.evaluate(()=>({eng:__pp.G().eng,ready:__pp.N3.ready,cache:null}));ok(r.eng==='new'&&r.ready,'NEW: KICK OFF loaded the pack, the game is NEW and the players are ready');
 r=await p.evaluate(async()=>(await caches.keys()).filter(k=>/^pp3d-pack-/.test(k)));ok(r.length===1,'the pack sits in its own cache: '+r.join());
 /* 3: a whole NEW game */
 const t0=Date.now();const g=await p.evaluate(F=>__bot(F?(G=>G.mode==='over'):((G,o)=>o.snaps>=8||G.mode==='over'),F?1500000:300000),FULL);
 if(FULL)await p.waitForFunction(()=>document.querySelector('#post.on'),null,{timeout:15000}).catch(()=>{});   /* v6.73: the final whistle's camera comes first (sbd.js) */
 r=await p.evaluate(()=>{const G=__pp.G(),q=G.qs||{me:[],op:[]},sum=a=>(a||[]).reduce((x,y)=>x+(+y||0),0);const post=document.getElementById('post');
  return{mode:G.mode,me:G.me,op:G.op,qme:sum(q.me||q[0]),qop:sum(q.op||q[1]),fb:__pp.PEN.fb,why:__pp.PEN.why,nd:__pp.PEN.nd,err:__pp.PEN.err||0,st:G.st,lbl:post&&post.textContent.slice(0,80),hl:!!document.getElementById('bHl'),rpl:__pp.rplHas?__pp.rplHas():false}});
 if(FULL)ok(r.mode==='over','a whole NEW game reached the final ('+Math.round((Date.now()-t0)/1000)+' s): '+r.me+'-'+r.op);else ok(g.snaps>=8,'short form: '+g.snaps+' NEW snaps by the bot ('+Math.round((Date.now()-t0)/1000)+' s), score '+r.me+'-'+r.op+' (--full plays the whole game)');
 if(FULL)ok(!q0(r)||(r.qme===r.me&&r.qop===r.op),'quarter scores add up to the score ('+r.qme+'-'+r.qop+')');
 ok(g.new3d>(FULL?50:8)&&g.shown>(FULL?50:8),'NEW plays were played and drawn in 3D (live frames '+g.new3d+', 3D frames '+g.shown+', snaps '+g.snaps+')');
 ok(r.st.comp<=r.st.att,'box: '+r.st.comp+'/'+r.st.att+' passing, '+r.st.pyd+' yd, rushing '+r.st.ryd+' yd');
 console.log('     CLASSIC fallbacks: '+r.fb+' '+JSON.stringify(r.why)+', pack errors '+r.err+', defenses swapped '+r.nd);
 if(FULL){ok(/YOU WIN|YOU LOSE|YOU LOST|TOUGH ONE|ALL EVEN|TIE|FINAL/i.test(r.lbl||''),'the final screen shows (v5.95: no engine name on it): '+(r.lbl||'').slice(0,40));ok(!!r.hl&&!!r.rpl,'after a GRIDIRON game: HIGHLIGHTS and REPLAY LAST PLAY (v5.78, #442) '+JSON.stringify([!!r.hl,!!r.rpl]))}
 if(!FULL)await p.evaluate(()=>__pp.xhLeave());
 /* 4: leave mid-game, CLASSIC, NEW again */
 r=await setup(p,'new');await kick(p);await p.evaluate(()=>__bot((G,o)=>o.snaps>=2,120000));
 const m1=await p.evaluate(()=>{try{return __pp.N3.v.memory()}catch(e){return null}});
 await p.evaluate(()=>__pp.xhLeave());await p.waitForTimeout(300);
 r=await p.evaluate(()=>({gl:!!document.getElementById('n3gl'),v:!!__pp.N3.v}));ok(!r.gl&&!r.v,'leaving the NEW game freed the 3D view');
 r=await setup(p,'classic');await kick(p);await p.evaluate(()=>__bot((G,o)=>o.snaps>=2,120000));
 r=await p.evaluate(()=>({eng:__pp.G().eng,gl:!!document.getElementById('n3gl')}));ok(!r.eng&&!r.gl,'then a CLASSIC game: eng '+r.eng+', no 3D field');
 await p.evaluate(()=>__pp.xhLeave());await p.waitForTimeout(300);
 r=await setup(p,'new');await kick(p);const g2=await p.evaluate(()=>__bot((G,o)=>o.snaps>=2,120000));
 const m2=await p.evaluate(()=>{try{return __pp.N3.v.memory()}catch(e){return null}});
 ok(__ok(g2),'and NEW again: a fresh view, '+g2.snaps+' snaps, 3D frames '+g2.shown+(m1&&m2?' (memory '+JSON.stringify(m1)+' -> '+JSON.stringify(m2)+')':''));
 await p.evaluate(()=>__pp.xhLeave());await c.close();
 /* 5: the pack blocked */
 {const c2=await b.newContext({viewport:{width:1100,height:760}});await c2.addInitScript(INIT);await c2.route('**/play3d/**',x=>x.abort());const p2=await c2.newPage();watch(p2);
  await setup(p2,'new');await p2.evaluate(()=>document.querySelector('[data-xh="go"]').click());
  await p2.waitForSelector('#n3ld:not([hidden]) [data-n3="classic"]',{timeout:60000}).catch(()=>{});
  const t=await p2.evaluate(()=>{const e=document.getElementById('n3ld');return e&&!e.hidden?e.textContent:''});ok(/could not load/.test(t)&&/PLAY PIXEL/.test(t),'pack blocked: one line, and PLAY PIXEL: '+t.slice(0,70));
  await p2.click('[data-n3="classic"]');await p2.waitForFunction(()=>__pp.G(),null,{timeout:20000}).catch(()=>{});
  const e2=await p2.evaluate(()=>({g:!!__pp.G(),eng:__pp.G()&&__pp.G().eng}));ok(e2.g&&!e2.eng,'PLAY CLASSIC starts a CLASSIC game');await c2.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
function q0(r){return r.qme!=null}
function __ok(g){return g&&g.snaps>=2&&g.shown>0}
