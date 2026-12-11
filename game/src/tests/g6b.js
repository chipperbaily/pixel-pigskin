/* v2.06 hands-on 2: real pointer input, PLAYS and PAUSE sheets, clock states, kick screen, portrait prompt, safe areas. node g6b.js [shots] */
const {chromium}=require('playwright');const {FONT}=require('./uis.js');
const SH=process.argv.includes('shots')?'/tmp/g6':'';let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const W8=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 async function open(w,h,flip,touch=true,upr=true){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  if(upr)await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
  await p.goto('file:///home/claude/pp/index.html');await p.addStyleTag({content:`@font-face{font-family:'Press Start 2P';src:url(${FONT}) format('woff2')}`});await W8(250);
  await p.evaluate(f=>{const pp=window.__pp;pp.lgNew(pp.lgMake('EXA','NFL'),1);pp.S().flip=f;pp.startGame()},flip);
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<80&&pp.G().mode!=='presnap';i++)pp.update(.5)});await W8(150);return{ctx,p,errs}}
 const st=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G();return{m:G.mode,ph:G.play&&G.play.phase,clock:G.clock,down:G.down,los:G.los,btn:document.getElementById('bPlay').textContent,bh:document.getElementById('bPlay').classList.contains('hide'),r:(r=>[r.left,r.top,r.width,r.height])(document.getElementById('bPlay').getBoundingClientRect()),gp:pp.gpOn(),pz:pp.pzOn()}});
 const shot=(p,n)=>SH?p.screenshot({path:`${SH}/${n}.png`}):0;
 /* screen position of a field entity (drawing coords) */
 const scr=(p,e,dy)=>p.evaluate(([e,dy])=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),r=cv.getBoundingClientRect(),o=e==='qb'?G.qb:G.recs[3];return{x:r.left+pp.sx(o.x)*r.width/cv.width,y:r.top+(pp.sy(o.y)-58+dy)*r.height/cv.height}},[e,dy]);
 for(const flip of[true,false]){const T='844x390 '+(flip?'drive-left ':'drive-right ');
  const {ctx,p,errs}=await open(844,390,flip);
  let s=await st(p);const r0=s.r;ok(s.m==='presnap'&&s.btn==='PLAYS'&&!s.bh,T+'pre-snap shows PLAYS');
  /* v2.07: on a normal down PLAYS opens CALL A PLAY itself (no sheet); closing it returns to the field with PLAYS still on the button */
  const pcOn=()=>p.evaluate(()=>document.getElementById('pcs').classList.contains('on'));
  await p.click('#bPlay');await W8(120);s=await st(p);ok(!s.gp&&await pcOn(),T+'1st down: PLAYS opens CALL A PLAY directly, no sheet');
  await shot(p,'calls_'+(flip?'L':'R'));
  await p.click('#pcs [data-a=close]');await W8(120);s=await st(p);ok(s.m==='presnap'&&s.btn==='PLAYS'&&!s.bh&&!(await pcOn()),T+'CLOSE returns to the field, button still PLAYS');
  await p.click('#bPlay');await W8(120);await p.click('#pcs [data-p="0"]');await W8(80);if(await p.evaluate(()=>window.__pp.PC.on))await p.click('#pcs [data-p="0"]');await W8(150);s=await st(p);ok(s.m==='presnap'&&!(await pcOn()),T+'choosing a play returns to the field');
  /* kicking situations still open the small sheet */
  await p.evaluate(()=>{const G=window.__pp.G();G.down=4;G.fd=Math.min(100,G.los+8);window.__pp.updCtl()});await W8(80);
  await p.click('#bPlay');await W8(80);s=await st(p);ok(s.gp&&!(await pcOn()),T+'4th down: the PLAYS sheet opens');
  const items=await p.$$eval('#gpl [data-gp]',a=>a.map(x=>x.textContent));console.log('   sheet',JSON.stringify(items));ok(items.length>=4&&items.some(x=>/PUNT/.test(x))&&items.some(x=>/GO FOR IT: RUN/.test(x))&&items.some(x=>/GO FOR IT: PASS/.test(x))&&items.some(x=>/CALL A PLAY/.test(x)),T+'4th-down sheet: PUNT, GO FOR IT RUN/PASS, CALL A PLAY');
  const mh=await p.$$eval('#gpl .bt',a=>Math.min(...a.map(x=>x.getBoundingClientRect().height)));ok(mh>=44,T+'sheet buttons >=44 px tall ('+mh+')');
  await shot(p,'sheet_'+(flip?'L':'R'));
  await p.click('#gpl [data-gp="'+items.findIndex(x=>/CALL A PLAY/.test(x))+'"]');await W8(120);ok(await pcOn(),T+'4th-down sheet: CALL A PLAY row opens CALL A PLAY');
  await p.click('#pcs [data-a=close]');await W8(120);
  await p.click('#bPlay');await W8(80);
  await p.mouse.click(150,120);await W8(60);ok(!(await st(p)).gp,T+'tap outside closes the sheet');
  await p.evaluate(()=>{const G=window.__pp.G();G.down=1;G.fd=Math.min(100,G.los+10);window.__pp.updCtl()});await W8(60);
  /* the last 30 s of a half with a kick in range: the sheet (field goal row) */
  const sv=await p.evaluate(()=>{const G=window.__pp.G();const o={h:G.hold,hf:G.half,c:G.clock,l:G.los,f:G.fd,d:G.down};G.hold=false;G.half=true;G.clock=20;G.los=60;window.__pp.updCtl();return o});await W8(60);
  await p.click('#bPlay');await W8(80);const itl=await p.$$eval('#gpl [data-gp]',a=>a.map(x=>x.textContent));ok(itl.some(x=>/FIELD GOAL/.test(x)),T+'last 30 s of the game, kick in range: sheet has FIELD GOAL '+JSON.stringify(itl));
  await p.mouse.click(150,120);await W8(60);
  await p.evaluate(o=>{const G=window.__pp.G();G.hold=o.h;G.half=o.hf;G.clock=o.c;G.los=o.l;G.fd=o.f;G.down=o.d;window.__pp.updCtl()},sv);await W8(60);
  await p.keyboard.press('Escape');await W8(60);s=await st(p);ok(s.pz,T+'Escape opens PAUSE');await shot(p,'pause_'+(flip?'L':'R'));
  /* RESUME restores exactly */
  const before=await p.evaluate(()=>{const G=window.__pp.G();return JSON.stringify([G.clock,G.los,G.down,G.mode,G.t])});await W8(600);
  const after=await p.evaluate(()=>{const G=window.__pp.G();return JSON.stringify([G.clock,G.los,G.down,G.mode,G.t])});ok(before===after,T+'game frozen while paused');
  await p.click('#gpz [data-pz=resume]');await W8(60);s=await st(p);ok(!s.pz,T+'RESUME closes');
  /* real pointer: tap the RB to run (v2.07: wait for the camera to settle after the test moved the ball) */
  await W8(900);
  let q=await scr(p,'rb',-6);await p.mouse.click(q.x,q.y);await W8(250);s=await st(p);ok(s.m==='live'&&s.btn==='JUKE'&&!s.bh,T+'tap RB: live run, corner button reads JUKE');
  ok(Math.abs(s.r[0]-r0[0])<1&&Math.abs(s.r[1]-r0[1])<1,T+'JUKE sits exactly where PLAYS was');await shot(p,'live_'+(flip?'L':'R'));
  const j0=await p.evaluate(()=>window.__pp.G().play.runner&&window.__pp.G().play.runner.jk);
  await p.dispatchEvent('#bPlay','pointerdown',{pointerType:'touch'});
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<300&&pp.G().mode==='live';i++)pp.update(.05)});await W8(100);s=await st(p);
  ok(s.m!=='live','run play finished ('+s.m+')');
  /* get back to a pre-snap, then pass with a real drag */
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<120&&pp.G().mode!=='presnap'&&pp.G().mode!=='over';i++)pp.update(.5)});await W8(100);s=await st(p);
  if(s.m==='presnap'){q=await scr(p,'qb',-6);await p.mouse.move(q.x,q.y);await p.mouse.down();await W8(120);s=await st(p);ok(s.m==='live'&&s.ph==='back'&&/BULLET/.test(s.btn),T+'QB drag: pass back-phase, corner button reads BULLET');
   await p.mouse.move(q.x+(flip?-30:30),q.y+60,{steps:6});await W8(60);await shot(p,'aim_'+(flip?'L':'R'));await p.mouse.up();await W8(150);
   await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<300&&pp.G().mode==='live';i++)pp.update(.05)});s=await st(p);ok(s.m!=='live','pass play resolved ('+s.m+')')}
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<120&&pp.G().mode!=='presnap'&&pp.G().mode!=='over';i++)pp.update(.5)});
  /* 4th down sheet, punt */
  await p.evaluate(()=>{const G=window.__pp.G();G.down=4;G.fd=Math.min(100,G.los+8);window.__pp.updCtl()});await W8(80);
  await p.click('#bPlay');await W8(80);const it4=await p.$$eval('#gpl [data-gp]',a=>a.map(x=>x.textContent));console.log('   4th',JSON.stringify(it4));ok(it4.some(x=>/^PUNT/.test(x))&&it4.some(x=>/GO FOR IT: RUN/.test(x)),T+'4th-down sheet has PUNT and GO FOR IT');
  await shot(p,'sheet4_'+(flip?'L':'R'));
  if(await p.$('#gpl [data-gp="1"]')&&it4.some(x=>/FIELD GOAL/.test(x))){}
  await p.click('#gpl [data-gp="0"]');await W8(100);s=await st(p);ok(s.m==='kick','PUNT starts the kick ('+s.m+')');
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<200&&pp.G().mode==='kick';i++)pp.update(.05)});
  /* clock states */
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<120&&pp.G().mode!=='presnap'&&pp.G().mode!=='over';i++)pp.update(.5)});
  for(const [c,cls] of[[200,'u0'],[100,'u1'],[20,'u2']]){await p.evaluate(c=>{const G=window.__pp.G();G.hold=false;G.clock=G.qLen*2+c;G.half=false},c);await W8(100);
   const k=await p.evaluate(()=>[document.getElementById('ghck').className,document.getElementById('gh').className,getComputedStyle(document.getElementById('ght')).color,document.getElementById('ghdot').className]);ok(k[0].includes(cls)&&k[1].includes(cls),T+'clock '+c+'s left in half -> '+cls+' '+JSON.stringify(k));
   if(!flip||true)await shot(p,'clk_'+cls+'_'+(flip?'L':'R'))}
  ok(errs.length===0,T+'no page errors '+errs.join('|'));await ctx.close()}
 /* TD, XP and the kick screen (drive-left) */
 {const {ctx,p,errs}=await open(844,390,true);const T='844x390 XP: ';
  await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.mode='patchoice';pp.updCtl()});await W8(120);let s=await st(p);
  const dd=await p.evaluate(()=>[document.getElementById('ghdd').textContent,document.getElementById('ghdd').className]);ok(dd[0]==='TOUCHDOWN'&&dd[1].includes('td'),T+'banner shows the green TOUCHDOWN tag');
  await shot(p,'td_pat');await p.click('#bPlay');await W8(80);const it=await p.$$eval('#gpl [data-gp]',a=>a.map(x=>x.textContent));ok(it.length===2&&/KICK XP/.test(it[0])&&/GO FOR 2/.test(it[1]),T+'after-TD sheet: KICK XP +1, GO FOR 2 ('+it+')');
  await p.click('#gpl [data-gp="0"]');await W8(150);s=await st(p);ok(s.m==='kickaim','KICK XP opens the kick screen');await shot(p,'kickaim');
  /* drag to aim: from the middle, pull down */
  await p.mouse.move(422,260);await p.mouse.down();await p.mouse.move(422,330,{steps:6});await W8(60);await shot(p,'kickaim_pull');
  const ka=await p.evaluate(()=>{const c=window.__pp;return JSON.stringify(c.G().ka?1:0)});await p.mouse.up();await W8(200);s=await st(p);ok(s.m==='kick'||s.m==='banner','kick fired from a drag ('+s.m+')');
  ok(errs.length===0,T+'no page errors '+errs.join('|'));await ctx.close()}
 /* LEAVE GAME from the pause sheet during a live play, then KEEP PLAYING */
 {const {ctx,p,errs}=await open(844,390,true);const T='844x390 pause/leave: ';
  const q=await scr(p,'rb',-6);await p.mouse.click(q.x,q.y);await W8(200);let s=await st(p);ok(s.m==='live','live run');
  const c0=s.clock;const dotLive=await p.evaluate(()=>!document.getElementById('ghdot').classList.contains('off'));ok(dotLive,T+'green dot while the clock runs');await p.keyboard.press('Escape');await W8(80);s=await st(p);ok(s.pz,T+'Escape opens the PAUSE sheet during a live play (MENU is hidden then, v2.34)');const cA=(await st(p)).clock;await W8(500);const c1=(await st(p)).clock;ok(cA===c1,T+'clock stopped during pause ('+cA+' '+c1+')');ok(await p.evaluate(()=>document.getElementById('ghdot').classList.contains('off')),T+'hollow square while paused');
  await p.click('#gpz [data-pz=set]');await W8(100);ok(await p.evaluate(()=>!!document.querySelector('#pzs.on [data-spd]')),T+'SETTINGS shows the shared group');await shot(p,'pause_settings');await p.click('#pzs [data-pz=back]');await W8(60);
  await p.click('#gpz [data-pz=help]');await W8(100);ok(await p.evaluate(()=>window.__pp.helpOn()),T+'HOW TO PLAY opens');await p.keyboard.press('Escape');await W8(60);ok(await p.evaluate(()=>window.__pp.pzOn()),T+'pause sheet still up behind help');
  await p.click('#gpz [data-pz=leave]');await W8(100);ok(await p.evaluate(()=>window.__pp.xpOn()),T+'LEAVE GAME opens the leave panel');
  ok(await p.evaluate(()=>!document.querySelector('#xp [data-xp=save]')),T+'no SAVE AND EXIT mid-play');await shot(p,'leave_live');
  await p.click('#xp [data-xp=keep]');await W8(100);s=await st(p);ok(!s.pz&&!(await p.evaluate(()=>window.__pp.xpOn())),T+'KEEP PLAYING resumes');await W8(300);ok((await st(p)).clock<c0||(await st(p)).m!=='live',T+'play runs again after resume');
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<300&&pp.G().mode!=='presnap';i++)pp.update(.1)});
  await p.evaluate(()=>{const q=window.__pp;q.pzOn()||q.pzOpen()});await p.click('#gpz [data-pz=leave]');await W8(100);ok(await p.evaluate(()=>!!document.querySelector('#xp [data-xp=save]')),T+'SAVE AND EXIT is offered at a pre-snap');
  await p.click('#xp [data-xp=abandon]');await p.click('#xp [data-xp=yes]');await W8(200);ok(await p.evaluate(()=>window.__pp.G()===null||window.__pp.G()===undefined),T+'ABANDON GAME leaves the game');
  ok(errs.length===0,T+'no page errors '+errs.join('|'));await ctx.close()}
 /* portrait turn prompt with EXIT */
 for(const [w,h] of[[390,844],[820,1180]]){const {ctx,p,errs}=await open(844,390,true,true,false);const T=w+'x'+h+' portrait prompt: ';
  await p.setViewportSize({width:w,height:h});await W8(250);await p.evaluate(()=>window.__pp.fit());
  const on=await p.evaluate(()=>window.__pp.turn());ok(on,T+'turn-sideways prompt is up');
  const rr=await p.evaluate(()=>{const r=document.getElementById('tExit').getBoundingClientRect();return[r.width,r.height]});ok(rr[0]>=128&&Math.abs(rr[1]-48)<1,T+'EXIT is '+rr.map(Math.round)+' px');await shot(p,'turn_'+w);
  await p.click('#tExit');await W8(120);ok(await p.evaluate(()=>window.__pp.xpOn()),T+'EXIT opens the leave panel');
  await p.click('#xp [data-xp=keep]');await W8(100);ok(await p.evaluate(()=>window.__pp.turn()&&!window.__pp.xpOn()&&!document.getElementById('turn').classList.contains('xo')),T+'KEEP PLAYING brings the prompt back');
  await p.click('#tExit');await W8(80);await p.click('#xp [data-xp=abandon]');await p.click('#xp [data-xp=yes]');await W8(250);ok(await p.evaluate(()=>!window.__pp.turn()),T+'ABANDON GAME leaves; prompt gone');
  ok(errs.length===0,T+'no page errors '+errs.join('|'));await ctx.close()}
 /* safe areas: notch left 47 right 59 bottom 21 */
 for(const flip of[true,false]){const {ctx,p,errs}=await open(844,390,flip);const T='844x390 insets 47/59/21 '+(flip?'L':'R')+': ';
  await p.evaluate(()=>window.__pp.setInsets({t:0,r:59,b:21,l:47}));await W8(150);
  const m=await p.evaluate(()=>{const R=id=>{const r=document.getElementById(id).getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]};return{bp:R('bPlay'),pz:R('bMenu'),gh:R('gh'),chip:R('ghc1'),dd:R('ghdd'),cv:R('c'),W:innerWidth,H:innerHeight}});
  ok(m.bp[0]>=47-.5&&m.bp[2]<=m.W-59+.5&&m.bp[3]<=m.H-21+.5,T+'corner button inside the safe area '+m.bp.map(Math.round));
  ok(m.chip[0]>=47&&m.dd[2]<=m.W-59+.5,T+'banner contents inside the side insets chip '+Math.round(m.chip[0])+' dd right '+Math.round(m.dd[2]));
  ok(m.cv[0]===0&&Math.abs(m.cv[2]-m.W)<1&&Math.abs(m.cv[3]-m.H)<1,T+'field runs under the notch, sides and home bar');await shot(p,'ins_'+(flip?'L':'R'));
  ok(errs.length===0,T+'no page errors '+errs.join('|'));await ctx.close()}
 await b.close();console.log(fails?fails+' FAILED':'all ok');process.exit(fails?1:0)})();
