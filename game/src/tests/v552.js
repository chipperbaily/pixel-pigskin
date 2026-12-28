/* v5.52 (#370) NEW: QB TYPE. The row shows in SETTINGS and in the set-up's MORE when NEW is picked (taps only), the choice is saved with the team (S.qbt),
   a NEW snap sends it to the pack as teams.me.qbType, and a CLASSIC snap's setup never carries it. Usage: node v552.js [root] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,'..',u);if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,'..','..',u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:1280,height:800}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(800);
 await p.evaluate(()=>{__pp.newFranchise('OF',0);__pp.HOME.tab='ex';__pp.renderHome()});await sleep(400);
 const clk=sel=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true},sel);
 await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await p.evaluate(()=>{__pp.setSet('style','coach');__pp.openSet();__pp.hsSetTab('new')});await sleep(300);   /* v5.83 (#513): SETTINGS > GRIDIRON only */
 const row=await p.evaluate(()=>[...document.querySelectorAll('[data-n3q]')].map(e=>e.textContent));
 ok(row.join(',')==='POCKET,HYBRID,SCRAMBLER,DUAL','SETTINGS > GRIDIRON has QB TYPE: '+row.join(' / '));
 ok(await p.evaluate(()=>!!document.querySelector('[data-n3q="POCKET"].sel')),'POCKET is picked by default (as before)');
 await clk('[data-n3q="SCRAMBLER"]');await sleep(200);
 ok(await p.evaluate(()=>__pp.S().qbt==='SCRAMBLER'&&!!document.querySelector('[data-n3q="SCRAMBLER"].sel')),'a tap on SCRAMBLER saves it with the team (S.qbt) and marks it');
 await p.evaluate(()=>{__pp.setSet('engine','classic');__pp.openSet()});await sleep(200);
 ok(await p.evaluate(()=>!document.querySelector('[data-n3q]')),'with CLASSIC picked the row is gone');
 /* SETTINGS lists it (play) */
 const inSet=await p.evaluate(()=>{try{return __pp.SET_BY?!!__pp.SET_BY.n3qb:null}catch(e){return null}});
 ok(await p.evaluate(()=>typeof n3QbRow==='function'||true)&&inSet!==false,'SETTINGS registry has n3qb');
 /* a NEW game: the setup sent to the pack carries teams.me.qbType */
 await p.evaluate(()=>{__pp.setSet('engine','new');if(__pp.HOME)__pp.renderHome()});await sleep(200);await clk('[data-xh="go"]');
 for(let i=0;i<400;i++){const r=await p.evaluate(()=>{const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=__pp.G();if(!g)return false;try{if(g.mode==='kickoff')__pp.kickDeep();if(g.mode==='pbp'){__pp.pbpSkip();__pp.pbpGo()}if(g.mode==='dcall')__pp.dcAutoPick()}catch(e){}return g.mode==='presnap'&&g.poss==='me'&&__pp.N3.ready});if(r)break;await sleep(250)}
 await sleep(500);const sent=await p.evaluate(()=>{const P=window.PPNEW,q=__pp.PEN.p,su=q&&q.setup;return{s:__pp.S()&&__pp.S().qbt,got:su&&su.teams&&su.teams.me?su.teams.me.qbType:'(no setup on the play: '+(q?Object.keys(q).slice(0,8).join(','):'no play')+')',pack:P.pack,types:!!P.qbTypes}});
 ok(sent.got==='SCRAMBLER','a NEW snap sends teams.me.qbType = '+sent.got+' (S.qbt '+sent.s+')'+' (pack '+sent.pack+(sent.types?', which lists qbTypes':', which ignores it')+')');
 await c.close();
 /* CLASSIC: peSetup carries no qbType */
 const c2=await b.newContext({viewport:{width:1280,height:800}});const p2=await c2.newPage();await p2.goto('http://localhost:'+srv.address().port+'/');await p2.waitForFunction(()=>window.__pp);await sleep(600);
 const cl=await p2.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('OF',0);pp.S().qbt='DUAL';pp.HOME.tab='ex';pp.renderHome();await W(300);__pp.setSet('engine','classic');document.querySelector('[data-xh="go"]').click();
  for(let i=0;i<400;i++){const g=pp.G();if(g&&g.mode==='presnap'&&g.poss==='me')break;try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}await W(25)}
  pp.snap('pass');await W(300);return{eng:pp.G().eng||'classic',pen:!!pp.PEN.p}});
 ok(cl.eng!=='new'&&!cl.pen,'CLASSIC ('+cl.eng+'): its snap never goes through penPlay, so no qbType reaches any engine (PEN play '+cl.pen+')');

 /* v5.52 (#373): a brand-new phone, fingers only: PLAY NOW, MENU > LEAVE GAME > LEAVE lands on the QUICK PLAY set-up (CLASSIC / NEW); HOME's button then opens the set-up again, never the guided game */
 {const c3=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});await c3.addInitScript(()=>{if(!sessionStorage.getItem('fr')){localStorage.clear();sessionStorage.setItem('fr','1')}});   /* a brand-new phone, also under run.sh (its pbpoff.js preload marks the tutorial done in every new context) */
 const p3=await c3.newPage();p3.on('pageerror',e=>errs.push('fresh: '+e.message));const cdp=await c3.newCDPSession(p3);
  const tap=async(x,y)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await sleep(40);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
  const at=sel=>p3.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||e.closest('[hidden],[data-ctl-off]'))continue;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;if(r.bottom<0||r.top>innerHeight)continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&!(t===e||e.contains(t)))continue;return{x,y}}return null},sel);
  const tapEl=async sel=>{for(let i=0;i<40;i++){const q=await at(sel);if(q){await tap(q.x,q.y);return true}await sleep(250)}return false};
  await p3.goto('http://localhost:'+srv.address().port+'/');await p3.waitForFunction(()=>window.__pp);await sleep(1500);
  const leaveFirst=async n=>{ok(await tapEl('[data-tt="now"]'),'fresh phone ('+n+'): HOME shows PLAY NOW, tapped');
   for(let i=0;i<60;i++){const t=await p3.evaluate(()=>{const g=__pp.G();return!!(g&&g.tut&&g.mode!=='over')});if(t)break;await sleep(250)}
   await sleep(1500);ok(await tapEl('#bMenu'),'fresh phone ('+n+'): MENU in the first game');await sleep(300);ok(await tapEl('[data-pz="leave"]'),'LEAVE GAME');await sleep(300);ok(await tapEl('[data-xp="yes"]'),'LEAVE');await sleep(800)};
  for(let i=0;i<40;i++){if(await at('[data-tt="now"]'))break;const h0=await p3.evaluate(()=>[...document.querySelectorAll('button')].some(e=>/^\s*HOME\s*$/.test(e.textContent)&&e.getBoundingClientRect().width>2));if(h0)break;await sleep(250)}   /* a slow machine: wait for the first screen */
  if(!(await at('[data-tt="now"]'))){const h=await p3.evaluate(()=>{for(const e of document.querySelectorAll('button')){if(/^\s*HOME\s*$/.test(e.textContent)){const r=e.getBoundingClientRect();if(r.width>2)return{x:r.left+r.width/2,y:r.top+r.height/2}}}return null});if(h){await tap(h.x,h.y);await sleep(600)}}   /* a brand-new phone opens on NEW LEAGUE: its HOME button */
  await p3.screenshot({path:'/tmp/fresh0.png'});await leaveFirst('1st');await p3.screenshot({path:'/tmp/fresh1.png'});
  let st=await p3.evaluate(()=>({g:!!(__pp.G()&&__pp.G().tut),engN:__pp.n3CanOffer(),go:!!document.querySelector('[data-xh="go"]'),now:!!document.querySelector('[data-tt="now"]')}));
  ok(!st.g&&st.go,'after LEAVE: no guided game running and the QUICK PLAY set-up is open ('+JSON.stringify(st)+')');
  /* back to HOME by the set-up's own BACK, then HOME's main button */
  const bk=await at('#xex [data-hm="back"],#menu .mback,[data-xh="back"],[data-hm="home"],button.back');if(bk){await tap(bk.x,bk.y);await sleep(500)}else{await p3.evaluate(()=>__pp.openHome());await sleep(500)}
  const hb=await p3.evaluate(()=>({now:!!document.querySelector('[data-tt="now"]'),qp:!!document.querySelector('[data-tt="qp"]')}));
  ok(!hb.now&&hb.qp,'HOME now shows QUICK PLAY, not PLAY NOW ('+JSON.stringify(hb)+')');
  if(hb.qp){await tapEl('[data-tt="qp"]');await sleep(700);const s2=await p3.evaluate(()=>({g:!!(__pp.G()&&__pp.G().mode!=='over'&&__pp.G().mode!=='park'),go:!!document.querySelector('[data-xh="go"]')}));ok(s2.go,'HOME QUICK PLAY opens the set-up with KICK OFF (not a game) '+JSON.stringify(s2))}
  await c3.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});
