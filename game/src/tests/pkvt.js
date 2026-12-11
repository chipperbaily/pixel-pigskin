/* v2.20 pkvt: the PARK shot (a short zoomed-out look at the park before a game and at each change of possession).  node pkvt.js   (real Chrome; PP_INDEX=other build; SHOTS=1 writes the two screenshots to /home/claude/t/shots_v220/)
   Checks: the shot runs about PARK_MS (1.5 s) and leaves the clock, score, field position, down and camera exactly as they were; a tap cuts it short (0.2 s); reduced motion shows a still, no zoom; PARK VIEW OFF and window.__PARKOFF show nothing;
   leaving the game or a hidden page ends it with nothing stuck; the opening kickoff, startMyDrive and the opponent drive start it; the play-by-play screen and the shot never overlap; online, a resumed game and the kick screen get none; the setting is a device key outside every save;
   the same plays give the same score, clock and field position with and without it; frame times. */
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const URL=process.env.PP_INDEX||'file:///home/claude/pp/index.html';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(o={})=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:o.rm?'reduce':'no-preference'});
  await ctx.addInitScript('window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true'+(o.fresh?'':";try{localStorage.setItem('pixelPigskin.parkview','{\"v\":1,\"on\":1}')}catch(e){}"));
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});await p.goto(URL);await p.waitForTimeout(400);return{ctx,p}};
 const newG=(p,off)=>p.evaluate(off=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PV TEST','NFL'),3);window.__PARKOFF=!!off;pp.startGame();const G=pp.G();return{mode:G.mode,on:pp.PS.on}},off);
 /* wait (real time) until the game leaves 'park'; returns ms and what changed */
 const untilEnd=p=>p.evaluate(()=>new Promise(res=>{const pp=window.__pp,G=pp.G(),t0=performance.now(),zs=[],snap=()=>({clock:G.clock,me:G.me,op:G.op,los:G.los,down:G.down,fd:G.fd,cx:pp.camX(),poss:G.poss});
  const s0=snap();let lt=performance.now(),gap=0;const tick=()=>{const nw=performance.now();if(zs.length>2&&nw-lt>gap)gap=nw-lt;lt=nw;if(pp.G()!==G||G.mode!=='park'){res({ms:performance.now()-t0,gap,s0,s1:snap(),mode:G.mode,zs,fr:pp.PS.frames,avg:pp.PS.ms/Math.max(1,pp.PS.frames),max:pp.PS.max,bms:pp.PS.bms,pkw:pp.PKW.ms,fine:pp.PS.fms});return}zs.push(pp.parkZ());requestAnimationFrame(tick)};requestAnimationFrame(tick)}));
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 /* 1. the opening shot: length, zoom shape, nothing else changes */
 {const {ctx,p}=await mk();const r0=await newG(p,true);ok(r0.mode==='banner'&&!r0.on,'1: window.__PARKOFF = no shot, the first banner at once (mode '+r0.mode+')');
  const o=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PV TEST','NFL'),3);window.__PARKOFF=false;pp.startGame();const G=pp.G();return{mode:G.mode,on:pp.PS.on,dur:pp.PS.dur,rm:pp.PS.rm,vis:getComputedStyle(document.getElementById('cbg')).visibility}});
  ok(o.mode==='park'&&o.on&&o.dur===1500&&!o.rm,'1: the opening shot starts with the game: mode park, '+o.dur+' ms');
  const r=await untilEnd(p);
  ok(r.ms>1380&&r.ms<1750,'1: it lasts about 1.5 s ('+r.ms.toFixed(0)+' ms)');
  ok(Math.max(...r.zs)>.99&&r.zs[0]<.25&&r.zs[r.zs.length-1]<.25,'1: it zooms out to the whole park and back (peak '+Math.max(...r.zs).toFixed(2)+', first '+r.zs[0].toFixed(2)+', last '+r.zs[r.zs.length-1].toFixed(2)+')');
  ok(same(r.s0,r.s1),'1: clock, score, field position, down and camera are exactly as before the shot ('+JSON.stringify(r.s1)+')');
  ok(r.mode==='banner','1: then the first banner ('+r.mode+')');
  ok(r.fr>10&&r.avg<10&&r.max<40&&r.gap<60,'1: the zoom frames cost '+r.avg.toFixed(2)+' ms on average, '+r.max.toFixed(1)+' ms at worst ('+r.fr+' frames, longest gap between frames '+r.gap.toFixed(1)+' ms); the first frame made the pictures in '+r.bms.toFixed(1)+' ms (whole-park scenery '+r.pkw.toFixed(1)+' ms, field pictures '+r.fine.toFixed(1)+' ms)');
  const e=await p.evaluate(()=>({on:window.__pp.PS.on,vis:getComputedStyle(document.getElementById('cbg')).visibility,cw:document.getElementById('c').style.visibility}));
  ok(!e.on&&e.vis==='visible','1: afterwards the park backdrop is back to normal (no stuck state)');
  ok(p.errs.length===0,'1: no page errors '+p.errs.join('|'));await ctx.close()}
 /* 2. a tap skips it (0.2 s) */
 {const {ctx,p}=await mk();await newG(p,false);await p.waitForTimeout(450);const t0=Date.now();await p.touchscreen.tap(420,200);
  const r=await p.evaluate(()=>new Promise(res=>{const pp=window.__pp,G=pp.G(),t0=performance.now(),tick=()=>{if(G.mode!=='park'){res({ms:performance.now()-t0,sk:pp.PS.skips});return}requestAnimationFrame(tick)};tick()}));
  ok(r.sk===1&&r.ms<420,'2: a tap cuts it short: gone '+r.ms.toFixed(0)+' ms after the tap (skips '+r.sk+')');
  const m=await p.evaluate(()=>window.__pp.G().mode);ok(m==='banner','2: the game goes on with the first banner ('+m+')');await ctx.close()}
 /* 3. reduced motion: a still, no zoom */
 {const {ctx,p}=await mk({rm:true});await newG(p,false);
  const o=await p.evaluate(()=>({rm:window.__pp.PS.rm,dur:window.__pp.PS.dur,z:window.__pp.parkZ()}));ok(o.rm&&o.dur===900&&o.z===1,'3: reduced motion: no zoom, the whole park at once for '+o.dur+' ms (z '+o.z+')');
  await p.waitForTimeout(300);const z2=await p.evaluate(()=>window.__pp.parkZ());ok(z2===1,'3: it stays still (z '+z2+')');
  await p.touchscreen.tap(420,200);await p.waitForTimeout(150);const m=await p.evaluate(()=>window.__pp.G().mode);ok(m==='banner','3: a tap ends it at once ('+m+')');await ctx.close()}
 /* 4. the setting and the test switch */
 {const {ctx,p}=await mk({fresh:true});
  ok(!(await p.evaluate(()=>window.__pp.pvIsOn())),'4: PARK VIEW is OFF by default (v2.74)');
  ok(await p.evaluate(()=>{window.__PARKOFF=false;window.__pp.lgNew(window.__pp.lgMake('PV TEST','NFL'),3);window.__pp.startGame();const m=window.__pp.G().mode;window.__PARKOFF=true;return m==='banner'}),'4: a fresh phone starts straight at the banner, no zoom-out');
  const row=await p.evaluate(()=>{const h=document.querySelector('.pvw');return h?h.textContent:null});
  await p.evaluate(()=>{window.__pp.pvSet(false)});
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.parkview'))==='{"v":1,"on":0}','4: the device key pixelPigskin.parkview = {v:1,on:0}');
  const r=await newG(p,false);ok(r.mode==='banner'&&!r.on,'4: PARK VIEW OFF shows nothing (mode '+r.mode+')');
  await p.evaluate(()=>{window.__pp.pvSet(true);window.__PARKOFF=true;window.__pp.startGame()});ok(await p.evaluate(()=>window.__pp.G().mode)==='banner','4: __PARKOFF shows nothing even with PARK VIEW ON');
  const keys=await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='pixelPigskin.parkview'&&/parkview/i.test(localStorage.getItem(k)))o[k]=1}return Object.keys(o)});
  ok(keys.length===0,'4: the setting is in no save, backup or other stored key ('+keys.join(',')+')');await ctx.close()}
 /* 5. leaving the game and a hidden page */
 {const {ctx,p}=await mk();await newG(p,false);await p.waitForTimeout(350);
  await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(250);
  const e=await p.evaluate(()=>({on:window.__pp.PS.on,can:window.__pp.PS.cancels,mode:window.__pp.G()&&window.__pp.G().mode,vis:getComputedStyle(document.getElementById('cbg')).visibility}));
  ok(!e.on&&e.can===1&&e.mode!=='park','5: leaving the game ends the shot cleanly (on '+e.on+', cancels '+e.can+', mode '+e.mode+', #cbg '+e.vis+')');
  await newG(p,false);await p.waitForTimeout(300);
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});
  const h=await p.evaluate(()=>({on:window.__pp.PS.on,mode:window.__pp.G().mode}));
  ok(!h.on&&h.mode==='banner','5: a hidden page ends it and the game goes on ('+h.mode+')');
  await p.evaluate(()=>{delete document.hidden});ok(p.errs.length===0,'5: no page errors '+p.errs.join('|'));await ctx.close()}
 /* 6. each possession change, the #pbp screen, online, a resumed game */
 {const {ctx,p}=await mk();await newG(p,false);
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.1)});
  const a=await p.evaluate(()=>{const pp=window.__pp,r0=pp.PS.runs;pp.startMyDrive(30);const G=pp.G();return{r:pp.PS.runs-r0,mode:G.mode}});
  ok(a.r===1&&a.mode==='park','6: startMyDrive (the ball comes back to you) starts a shot ('+a.mode+')');
  const a2=await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode==='park'&&g++<400)pp.update(.1);return pp.G().mode+'|'+(pp.G().bn&&pp.G().bn.t)});ok(a2==='banner|YOUR BALL','6: then the YOUR BALL banner ('+a2+')');
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<400)pp.update(.1)});
  /* the opponent drive, PLAY DETAIL off: shot, then the OPPONENT DRIVE banner */
  await p.evaluate(()=>{window.__pp.dtSet(false)});
  const c=await p.evaluate(()=>{const pp=window.__pp,r0=pp.PS.runs;pp.oppPossession(25);return{r:pp.PS.runs-r0,mode:pp.G().mode}});ok(c.r===1&&c.mode==='park','6: the opponent drive (PLAY DETAIL off) starts a shot first ('+c.mode+')');
  const c2=await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode==='park'&&g++<400)pp.update(.1);return pp.G().mode+'|'+(pp.G().bn&&pp.G().bn.t)});ok(c2==='banner|OPPONENT DRIVE','6: then the OPPONENT DRIVE banner ('+c2+')');
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.1)});
  /* PLAY DETAIL on and the play-by-play screen enabled: no shot at the start of the drive; the shot comes after the screen, before YOUR BALL */
  await p.evaluate(()=>{window.__PBPOFF=false;window.__pp.dtSet(true)});
  const d=await p.evaluate(()=>{const pp=window.__pp,r0=pp.PS.runs;pp.oppPossession(25);return{r:pp.PS.runs-r0,mode:pp.G().mode,pbp:!!document.querySelector('#pbp.on')}});
  ok(d.r===0&&d.mode==='pbp','6: with the play-by-play screen up there is no shot at the same time (mode '+d.mode+', shots '+d.r+')');
  const d2=await p.evaluate(()=>new Promise(res=>{const pp=window.__pp,G=pp.G(),r0=pp.PS.runs,seen=[];let last='';const t0=performance.now(),tick=()=>{const m=G.mode;if(pp.PBP.on&&pp.PBP.fin){pp.PBP.dn=0;document.getElementById('pbGo').click()}/* v2.21: the report waits for CONTINUE */if(m!==last){seen.push(m);last=m}if(performance.now()-t0>9000||(seen.includes('park')&&m!=='park')){res({seen,r:pp.PS.runs-r0,pbp:!!document.querySelector('#pbp.on')});return}requestAnimationFrame(tick)};tick()}));
  ok(d2.seen.indexOf('pbp')<d2.seen.indexOf('park')&&d2.r===1&&!d2.pbp,'6: the shot runs after the play-by-play screen, never with it ('+d2.seen.join('>')+')');
  await p.evaluate(()=>{window.__PBPOFF=true});
  const g0=await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.1);return pp.G().mode});
  /* online and the kick screen get none */
  const o=await p.evaluate(()=>{const pp=window.__pp,r0=pp.PS.runs;pp.OL.on=true;pp.startMyDrive(30);const m=pp.G().mode;pp.OL.on=false;return{r:pp.PS.runs-r0,m}});ok(o.r===0&&o.m==='banner','6: online (OL.on) there is no shot ('+o.m+')');
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.1)});
  const k=await p.evaluate(()=>{const pp=window.__pp,r0=pp.PS.runs;pp.doKick('punt');const m=pp.G().mode;return{r:pp.PS.runs-r0,m}});ok(k.r===0&&k.m!=='park','6: a kick play (PUNT) starts none ('+k.m+')');
  /* a resumed game: the snapshot is restored at its play call, no shot */
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.1);pp.saveNow()});
  const rs=await p.evaluate(()=>{const pp=window.__pp,r0=pp.PS.runs;const had=pp.gsHas();let ok=false;try{pp.resumeGame();ok=true}catch(e){}return{had,ok,r:pp.PS.runs-r0,m:pp.G().mode}});
  ok(rs.r===0&&rs.m!=='park','6: a game resumed mid-drive gets no shot (had a save '+rs.had+', mode '+rs.m+')');
  ok(p.errs.length===0,'6: no page errors '+p.errs.join('|'));await ctx.close()}
 /* 7. the same plays, the same game, with and without the shot (v2.56: the defense now leans against a caller who only runs, so fewer opponent drives happen; at least one shot must still run) */
 const run=async(on)=>{const {ctx,p}=await mk();
  const r=await p.evaluate(on=>{let sd=987654321;Math.random=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   const pp=window.__pp;pp.lgNew(pp.lgMake('PV SAME','NFL'),3);window.__PARKOFF=!on;pp.startGame();const out=[];
   for(let n=0;n<14;n++){let g=0;while(pp.G().mode!=='presnap'&&g++<6000)pp.update(.1);const G=pp.G();if(G.mode!=='presnap')break;
    if(G.down===4)pp.doKick('punt');else pp.snap('run');
    let h=0;while(pp.G().mode!=='presnap'&&h++<6000)pp.update(.1);const q=pp.G();out.push([q.me,q.op,Math.round(q.clock),q.los,q.down,q.poss].join(','))}
   return{out,runs:pp.PS.runs}},on);await ctx.close();return r};
 {const A=await run(false),B=await run(true);
  ok(A.runs===0&&B.runs>=1,'7: without the shot none ran; with it '+B.runs+' ran during the same game');
  ok(same(A.out,B.out),'7: same plays, same score, clock, field position and down after each of '+A.out.length+' plays with and without the shot'+(same(A.out,B.out)?'':'  A='+A.out.join(' | ')+'  B='+B.out.join(' | ')))}
 /* 8. screenshots */
 if(process.env.SHOTS){const {ctx,p}=await mk();await newG(p,false);
  await p.evaluate(()=>{const P=window.__pp.PS;P.dur=1e9;P.t=.2e9});await p.waitForTimeout(250);await p.screenshot({path:'/home/claude/t/shots_v220/park_midzoom_844x390.png'});
  await p.evaluate(()=>{const P=window.__pp.PS;P.rm=true});await p.waitForTimeout(250);await p.screenshot({path:'/home/claude/t/shots_v220/park_whole_844x390.png'});await ctx.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0)})();
