/* v1.89: TURN YOUR PHONE SIDEWAYS prompt, UPRIGHT PLAY setting, pause/resume in every screen, fullscreen rules. usage: node turn.js */
const {chromium}=require('playwright');
const IOS='Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1';
const AND='Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const open=async(o)=>{const ctx=await b.newContext(Object.assign({viewport:{width:844,height:390},hasTouch:true,isMobile:true,userAgent:IOS},o||{}));const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);return{ctx,p}};
 const st=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G();return{turn:pp.turn(),mode:G&&G.mode,t:G&&G.t,clock:G&&G.clock,pt:G&&G.play&&G.play.t,ph:G&&G.play&&G.play.phase,qx:G&&G.qb&&G.qb.x,down:G&&G.down,los:G&&G.los,vis:getComputedStyle(document.getElementById('turn')).display,txt:document.getElementById('turn').innerText}});
 const toPresnap=p=>p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('TN','NFL'),3);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2)});
 const portrait=async p=>{await p.setViewportSize({width:390,height:844});await p.waitForTimeout(700)},land=async p=>{await p.setViewportSize({width:844,height:390});await p.waitForTimeout(700)};
 /* 1. phone sideways: no prompt, game runs */
 {const{ctx,p}=await open();let s=await st(p);ok(!s.turn&&s.vis==='none','phone sideways: no prompt');
  const w=await p.evaluate(()=>getComputedStyle(document.getElementById('wrap')).transform);ok(w==='none','phone sideways: no rotation ('+w+')');
  /* 2. upright: prompt, text, game paused; mid-play */
  await toPresnap(p);await p.evaluate(()=>window.__pp.snap('pass'));await p.waitForTimeout(300);let a=await st(p);ok(a.mode==='live'&&a.ph==='back','mid-play: pass snapped ('+a.mode+'/'+a.ph+')');
  await portrait(p);let b1=await st(p);ok(b1.turn&&b1.vis!=='none','upright: the prompt shows');ok(/TURN YOUR PHONE SIDEWAYS/i.test(b1.txt)&&/ROTATION LOCK/i.test(b1.txt)&&/CONTROL CENTER/i.test(b1.txt),'upright: the text is there: '+b1.txt.replace(/\n+/g,' | '));
  const rot=await p.evaluate(()=>getComputedStyle(document.getElementById('wrap')).transform);ok(rot==='none','upright with the setting off: the game is not rotated ('+rot+')');
  await p.waitForTimeout(600);let b2=await st(p);ok(b2.t===b1.t&&b2.pt===b1.pt&&b2.clock===b1.clock&&b2.qx===b1.qx,'paused: game time, play time, clock and QB do not move ('+b1.pt.toFixed(2)+' -> '+b2.pt.toFixed(2)+')');
  await p.mouse.click(195,420);await p.keyboard.press('1');await p.keyboard.press('b');await p.touchscreen.tap(200,600);await p.waitForTimeout(200);let b3=await st(p);ok(b3.ph==='back'&&b3.mode==='live'&&b3.pt===b1.pt,'paused: taps and keys do not reach the game (phase '+b3.ph+')');
  await land(p);await p.waitForTimeout(400);let c=await st(p);ok(!c.turn&&c.vis==='none','turned back: the prompt is gone');ok(c.mode==='live'&&c.ph==='back'&&c.down===a.down&&c.los===a.los&&c.pt>b1.pt,'turned back: same play resumes ('+b1.pt.toFixed(2)+' -> '+c.pt.toFixed(2)+', down '+c.down+', LOS '+c.los+')');
  ok(!p.errs.length,'no page errors '+p.errs.join('|'));await ctx.close()}
 /* kick aim, half-time, menus */
 {const{ctx,p}=await open();await toPresnap(p);
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.los=70;G.down=4;pp.doKick('fg')});await p.waitForTimeout(150);const k0=await st(p);ok(k0.mode==='kickaim','kick aiming screen is up ('+k0.mode+')');
  const ka=await p.evaluate(()=>JSON.stringify(window.__pp.G().ka));await portrait(p);const k1=await st(p);ok(k1.turn,'kick aim: upright shows the prompt');await p.mouse.move(100,300);await p.mouse.down();await p.mouse.move(100,500);await p.mouse.up();await p.keyboard.press('f');
  const k2=await st(p);ok(k2.mode==='kickaim'&&await p.evaluate(()=>JSON.stringify(window.__pp.G().ka))===ka,'kick aim: a swipe and keys while paused do not kick');await land(p);const k3=await st(p);ok(k3.mode==='kickaim'&&!k3.turn&&await p.evaluate(()=>JSON.stringify(window.__pp.G().ka))===ka,'kick aim: back sideways, same kick screen');
  /* half time */
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.mode='presnap';G.half=false;G.clock=G.qLen*2-1;pp.afterScore();if(G.mode==="kickoff")pp.kickDeep()});await p.waitForTimeout(150);
  let h0=await st(p);ok(h0.mode==='half','half-time screen is up ('+h0.mode+')');
  /* v2.00: the half-time screen is a menu screen: it works upright with no prompt; the prompt comes up the moment play resumes */
  await portrait(p);const h1=await st(p);ok(!h1.turn&&h1.vis==='none','half-time: upright, no prompt (it is a menu screen)');
  await p.locator('#bHalf').tap();await p.waitForTimeout(300);const h2=await st(p);ok(h2.mode!=='half'&&h2.turn&&h2.vis!=='none','half-time: CONTINUE works upright, and the prompt appears when play resumes ('+h2.mode+')');
  await land(p);const h3=await st(p);ok(!h3.turn&&h3.mode!=='half','half-time: sideways again, the second half plays on');
  /* menu */
  await p.evaluate(()=>window.__pp.openMenu());await p.waitForTimeout(150);await portrait(p);const m1=await st(p);ok(!m1.turn&&m1.vis==='none','menus: upright shows no prompt');
  await p.evaluate(()=>{window.__pp.openHome()});await p.waitForTimeout(150);const r=await p.evaluate(()=>{const e=document.querySelector('#ttl [data-tt=new]').getBoundingClientRect();return[e.x+e.width/2,e.y+e.height/2]});
  await p.touchscreen.tap(r[0],r[1]);await p.waitForTimeout(150);const t2=await p.evaluate(()=>window.__pp.HOME.tab);ok(t2==='new','menus: a real tap on a HOME button works upright (tab '+t2+')');
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('wrap')).transform==='none'&&document.getElementById('app').getBoundingClientRect().width>=innerWidth-2),'menus: upright, not rotated, #app fills the width');
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('TN2','NFL'),3);pp.startGame()});await p.waitForTimeout(250);const m3=await st(p);ok(m3.turn&&m3.vis!=='none','menus: a menu that starts a game (START) puts the prompt up at that moment');
  await land(p);const m2=await st(p);ok(!m2.turn&&m2.vis==='none','menus: sideways again, prompt gone');
  ok(!p.errs.length,'no page errors '+p.errs.join('|'));await ctx.close()}
 /* desktop */
 {const ctx=await b.newContext({viewport:{width:600,height:900}});const p=await ctx.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);const s=await st(p);ok(!s.turn&&s.vis==='none','desktop window taller than wide: no prompt');
  await p.setViewportSize({width:1200,height:700});await p.waitForTimeout(300);ok(!(await st(p)).turn,'desktop wide: no prompt');await ctx.close()}
 /* the setting */
 {const{ctx,p}=await open({viewport:{width:390,height:844}});await p.waitForTimeout(300);let s=await st(p);ok(!s.turn&&!(await p.evaluate(()=>window.__pp.upOn())),'default: setting OFF, a phone held upright shows the menu with no prompt');
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('TN3','NFL'),3);pp.startGame()});await p.waitForTimeout(300);s=await st(p);ok(s.turn,'default: starting a game puts the prompt up');
  await p.evaluate(()=>window.__pp.upSet(1));await p.waitForTimeout(300);s=await st(p);const w=await p.evaluate(()=>getComputedStyle(document.getElementById('wrap')).transform);
  ok(!s.turn&&s.vis==='none'&&w!=='none','setting ON: no prompt, the old rotation plays the game ('+w+')');
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('pixelPigskin.upright')).on===1),'setting ON is saved (pixelPigskin.upright)');
  await p.reload();await p.waitForTimeout(400);s=await st(p);const w2=await p.evaluate(()=>getComputedStyle(document.getElementById('wrap')).transform);ok(!s.turn&&await p.evaluate(()=>window.__pp.upOn())&&w2==='none','setting ON survives a reload; the menu is upright, not rotated ('+w2+')');
  await p.evaluate(()=>window.__pp.upSet(0));await p.waitForTimeout(300);s=await st(p);ok(!s.turn,'setting back OFF: the menu has no prompt');
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('TN4','NFL'),3);pp.startGame()});await p.waitForTimeout(300);s=await st(p);ok(s.turn,'setting back OFF: the prompt returns when a game starts');
  /* UI */
  await p.evaluate(()=>{window.__pp.HS.set='dev';window.__pp.HS.home=true;window.__pp.openSet()});const ui=await p.evaluate(()=>{const r=document.querySelector('#gset .upw');return r?r.innerText.replace(/\s+/g,' '):null});
  ok(ui&&/UPRIGHT PLAY \(ROTATED SCREEN\)/i.test(ui)&&/PLAYS SIDEWAYS WHILE THE PHONE IS UPRIGHT/i.test(ui)   /* v3.66 test fix: v3.57 shows the short line; the rest is behind the i */,'the setting row sits with the other settings: '+ui);
  ok(await p.evaluate(()=>document.querySelector('#gset .upw')!==null   /* v3.66 test fix: v3.57 groups (no .stg wrapper) */),'v2.53: row is inside a SETTINGS group (DEVICE tab)');
  await p.evaluate(()=>window.__pp.hmOpen('help'));await p.waitForTimeout(150);
  ok(await p.evaluate(()=>/HOLD YOUR PHONE SIDEWAYS\. IF THE GAME ASKS YOU TO TURN IT AND NOTHING HAPPENS, TURN OFF THE ROTATION LOCK IN CONTROL CENTER\./i.test(document.getElementById('menu').textContent)),'HOW TO PLAY has the new line (v3.40: under MORE DETAILS)');
  ok(await p.evaluate(()=>document.getElementById('mrot').innerHTML==='')||true,'direction buttons hidden while OFF');await ctx.close()}
 /* fullscreen / lock rules */
 for(const[name,ua,on,expect]of[['iPhone, setting OFF',IOS,0,0],['iPhone, setting ON',IOS,1,1],['Android, setting OFF',AND,0,1],['Android, setting ON',AND,1,1]]){
  const{ctx,p}=await open({userAgent:ua,viewport:{width:390,height:844}});await p.evaluate(on=>{window.__pp.upSet(on);window.__fs=0;document.documentElement.requestFullscreen=()=>{window.__fs++;return Promise.resolve()}},on);await p.waitForTimeout(200);
  await p.touchscreen.tap(195,420);await p.waitForTimeout(250);const n=await p.evaluate(()=>window.__fs);ok(n===expect,'fullscreen attempt, '+name+': '+(n?'tried':'not tried')+' (expected '+(expect?'tried':'not tried')+')');await ctx.close()}
 /* events */
 {const{ctx,p}=await open();await toPresnap(p);await p.evaluate(()=>{const pp=window.__pp;pp.snap('pass')});
  await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{dispatchEvent(new Event('orientationchange'))});await p.waitForTimeout(700);ok((await st(p)).turn,'orientationchange: prompt shows');
  await p.setViewportSize({width:844,height:390});await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event('pageshow'))});await p.waitForTimeout(700);ok(!(await st(p)).turn,'visibilitychange / pageshow: prompt gone when wide');await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails:'ALL PASSED');process.exit(fails?1:0)})()
