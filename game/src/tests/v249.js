/* v2.49 suite (how it feels): HOW TO PLAY cards (HELP tab and in-game panel, same five, no settings rows in the shell), title band (top third, 2nd line 11+ px), reduced motion (no confetti, no slide), SOUND and BUZZ rows (SOUND OFF = silent, BUZZ only when ON and supported), title screen (on open, not after a game, not on a join link, CONTINUE goes to the saved game). */
const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL='http://localhost:8140/index.html';
const NEWL=`pp.hmTab('new');document.querySelector('[data-act2="start"]').click()`;
async function page(b,o){o=o||{};const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:o.rm?'reduce':'no-preference',storageState:o.state});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.ctx=ctx;
 await p.addInitScript('window.__PBPOFF=true');if(o.title)await p.addInitScript('window.__TITLE=true');
 if(o.init)await p.addInitScript(o.init);
 await p.goto(URL+(o.q||''));await p.waitForTimeout(400);return p}
const toBanner=(p)=>p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<4000;i++){const g=pp.G();if(g&&g.mode==='banner'&&g.bn&&g.bn.tc&&!(g.bn.pre>0))return true;pp.update(.05)}return false});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 /* 1: HELP tab cards, in the shell with a league */
 let p=await page(b);
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(300);
 await p.evaluate(()=>{window.__pp.openHelp?window.__pp.openHelp():0});await p.waitForTimeout(200);
 const h1=await p.evaluate(()=>{const m=document.getElementById('menu');return{on:m.classList.contains('on'),h:[...m.querySelectorAll('.hpc h4')].map(x=>x.textContent),stg:!!m.querySelector('.stg'),txt:m.textContent,tx:[...m.querySelectorAll('.hpc p')].map(x=>x.textContent),last:m.querySelector('#mbody')?m.querySelector('#mbody').lastElementChild.textContent.trim():''}});
 ok(h1.on&&JSON.stringify(h1.h)===JSON.stringify(['PASS','RUN','KICK','4TH DOWN','DEFENSE','TAP THE GAP','CHECK','MOTION','CALL YOUR DEFENSE','SNAP','THROW','MOVE AND RUN','CHOICES','CONTROLLER','FUN MOVES','KICKS']),'HELP tab has the nine cards and NEW\'s six (v5.68, #413): '+h1.h);
 ok(!h1.stg,'HELP tab (shell) has no settings rows');
 ok(/Settings are in SETTINGS/i.test(h1.txt),'HOW TO PLAY says where the settings are');
 ok(true,'(v2.53: the version line is in SETTINGS > DEVICE; checked in nv)');
 ok(await p.evaluate(()=>{const c=document.querySelector('#menu .hpc p');return parseFloat(getComputedStyle(c).fontSize)>=11}),'card text at least 11 px');
 /* two columns where there is room */
 ok(await p.evaluate(()=>{const dt=document.querySelector('#menu details.hqm');if(dt)dt.open=true;const a=[...document.querySelectorAll('#menu .hpc')].map(e=>Math.round(e.getBoundingClientRect().left));return new Set(a).size>=2}),'cards sit in two columns at 844 wide');
 /* 2: in game: MENU > HOW TO PLAY has the same cards and says MENU > SETTINGS */
 await p.evaluate(()=>{window.__pp.startGame()});await p.waitForTimeout(300);
 await p.evaluate(()=>window.__pp.helpOpen(true));await p.waitForTimeout(150);
 const h2=await p.evaluate(()=>{const e=document.getElementById('hp');return{on:e.classList.contains('on'),h:[...e.querySelectorAll('.hpc h4')].map(x=>x.textContent),tx:[...e.querySelectorAll('.hpc p')].map(x=>x.textContent),t:e.textContent}});
 ok(h2.on&&JSON.stringify(h2.h)===JSON.stringify(h1.h)&&JSON.stringify(h2.tx)===JSON.stringify(h1.tx),'in-game HOW TO PLAY: the same five cards, same words');
 ok(/Settings are in MENU > SETTINGS/i.test(h2.t),'in-game panel says MENU > SETTINGS');
 await p.evaluate(()=>window.__pp.helpClose());
 /* 3: title band */
 await p.evaluate(()=>{const g=window.__pp.G();});
 const got=await toBanner(p);ok(got,'a title card banner comes up ('+got+')');
 const tb=await p.evaluate(()=>{const pp=window.__pp,F=[],R=[];const ft=CanvasRenderingContext2D.prototype.fillText,fr=CanvasRenderingContext2D.prototype.fillRect;
  CanvasRenderingContext2D.prototype.fillText=function(t,x,y){F.push({t,y,f:this.font,s:this.fillStyle});return ft.apply(this,arguments)};
  CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(this.fillStyle==='rgba(6, 10, 20, 0.82)')R.push({y,h,w});return fr.apply(this,arguments)};
  pp.G().bn.a=1;pp.render();CanvasRenderingContext2D.prototype.fillText=ft;CanvasRenderingContext2D.prototype.fillRect=fr;
  const k=pp.cssK();const bn=pp.G().bn,sub=F.find(x=>bn.sub&&x.t===String(bn.sub).split('\n')[0]);
  return{R,bn:{t:bn.t,sub:bn.sub},subPx:sub?parseFloat((/([\d.]+)px/.exec(sub.f)||[0,0])[1])*k:0,k,hit:F.filter(x=>x.t===bn.t).length}});
 const FT=58,FB=316,third=FT+(FB-FT)/3;
 ok(tb.R.length>=1&&tb.R[0].y+tb.R[0].h<=third,'title band sits in the top third of the field ('+JSON.stringify(tb.R[0])+' limit '+third+')');
 ok(tb.R[0]&&tb.R[0].h<=60,'title band is shorter than the old 90 px');
 ok(tb.subPx>=10.9,'second line ('+tb.bn.sub+') is '+tb.subPx.toFixed(1)+' CSS px');
 /* the slide: at age 0 the band is above its place, at age .15 in place (not under reduced motion) */
 const y0=await p.evaluate(()=>{const pp=window.__pp,R=[];const fr=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(this.fillStyle==='rgba(6, 10, 20, 0.82)')R.push(y);return fr.apply(this,arguments)};pp.G().bn.a=0;pp.render();CanvasRenderingContext2D.prototype.fillRect=fr;return R[0]});
 ok(y0<tb.R[0].y-20,'the band slides in from the top (starts at '+y0+', rests at '+tb.R[0].y+')');
 ok(p.errs.length===0,'no page errors ('+p.errs.join('|')+')');
 await p.ctx.close();
 /* reduced motion: no slide, no confetti */
 p=await page(b,{rm:true});
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(300);await p.evaluate(()=>window.__pp.startGame());await p.waitForTimeout(200);
 await toBanner(p);
 const yr=await p.evaluate(()=>{const pp=window.__pp,R=[];const fr=CanvasRenderingContext2D.prototype.fillRect;CanvasRenderingContext2D.prototype.fillRect=function(x,y,w,h){if(this.fillStyle==='rgba(6, 10, 20, 0.82)')R.push(y);return fr.apply(this,arguments)};pp.G().bn.a=0;pp.render();pp.G().bn.a=1;pp.render();CanvasRenderingContext2D.prototype.fillRect=fr;return R.slice(0,2)});
 ok(yr.length===2&&yr[0]===yr[1],'reduced motion: the band does not slide ('+yr+')');
 await p.evaluate(()=>window.__pp.confetti());
 ok(await p.evaluate(()=>document.querySelectorAll('#cf i').length)===0,'reduced motion: no confetti');
 await p.ctx.close();
 /* normal motion: confetti, under the corner buttons */
 p=await page(b,{init:"localStorage.setItem('pixelPigskin.style','standard')"});   /* v5.25 (#281): BUZZ is a STANDARD/COACH row (CASUAL, the new-player default since v4.56, shows the short list) */
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(300);await p.evaluate(()=>window.__pp.startGame());await p.waitForTimeout(300);
 await p.evaluate(()=>window.__pp.confetti());
 const cf=await p.evaluate(()=>{const c=document.getElementById('cf'),g=document.getElementById('gh'),pl=document.getElementById('bPlay');const all=[...c.parentNode.children];return{n:c.querySelectorAll('i').length,before:all.indexOf(c)<all.indexOf(g)&&all.indexOf(c)<all.indexOf(pl),pe:getComputedStyle(c).pointerEvents}});
 ok(cf.n===40&&cf.before&&cf.pe==='none','touchdown confetti: 40 pieces, under the banner and corner button, never takes a tap ('+JSON.stringify(cf)+')');
 await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>document.querySelectorAll('#cf i').length)===0,'confetti is gone after about a second');
 /* 4: SOUND row and sfx silence */
 await p.evaluate(()=>{window.__pp.pzOpen&&0});
 await p.evaluate(()=>{window.__aud=0;const A=function(){return new Proxy({},{get(t,k){if(k==='currentTime')return 0;if(k==='sampleRate')return 44100;return(...a)=>{if(k==='createOscillator'||k==='createBufferSource')window.__aud++;return A()}},set(){return true}})};window.AudioContext=function(){return A()}});
 await p.evaluate(()=>{window.__pp.sfx('catch')});
 const a1=await p.evaluate(()=>window.__aud);
 await p.evaluate(()=>{window.__pp.HS.set='snd';window.__pp.openSet()});await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!!document.querySelector('.snw [data-snd="1"]')&&!!document.querySelector('.bzw'))===(await p.evaluate(()=>typeof navigator.vibrate==='function')),'SETTINGS has a SOUND row (and a BUZZ row where the phone can buzz)');
 ok(await p.evaluate(()=>!!document.querySelector('.snw [data-snd="1"][aria-pressed="true"]')),'SOUND is ON by default');
 await p.evaluate(()=>document.querySelector('.snw [data-snd="0"]').click());
 ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.sound'))==='0','SOUND OFF is kept in the device key pixelPigskin.sound');
 await p.evaluate(()=>{window.__aud=0;window.__pp.sfx('td');window.__pp.roar()});
 ok(await p.evaluate(()=>window.__aud)===0,'SOUND OFF: sfx and the roar make no sound');
 await p.evaluate(()=>document.querySelector('.snw [data-snd="1"]').click());
 await p.evaluate(()=>{window.__aud=0;window.__pp.roar()});
 ok(await p.evaluate(()=>window.__aud)>=1,'SOUND ON: the roar plays');
 /* 5: BUZZ */
 await p.evaluate(()=>{window.__vb=[];navigator.vibrate=function(x){window.__vb.push(x);return true}});
 await p.evaluate(()=>window.__pp.buzz(20));
 ok(JSON.stringify(await p.evaluate(()=>window.__vb))==='[20]','BUZZ ON: a tackle buzzes 20 ms');
 await p.evaluate(()=>{window.__pp.bzSet(false);window.__pp.buzz(60)});
 ok(JSON.stringify(await p.evaluate(()=>window.__vb))==='[20]','BUZZ OFF: nothing buzzes');
 ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.buzz'))==='0','BUZZ OFF is kept in pixelPigskin.buzz');
 await p.evaluate(()=>{window.__pp.bzSet(true);window.__pp.G().lv=true;window.__pp.buzz(60);window.__pp.G().lv=false});
 ok(JSON.stringify(await p.evaluate(()=>window.__vb))==='[20]','the phone that only watches a live play never buzzes');
 await p.ctx.close();
 /* no vibrate on this phone: no BUZZ row */
 p=await page(b,{init:'try{Object.defineProperty(Navigator.prototype,"vibrate",{value:undefined,configurable:true})}catch(e){}'});
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(300);await p.evaluate(()=>{window.__pp.HS.set='snd';window.__pp.openSet()});await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!document.querySelector('.bzw')&&!!document.querySelector('.snw')),'no vibrate: the BUZZ row is hidden, SOUND stays');
 await p.ctx.close();
 /* 6: title screen */
 p=await page(b,{title:true,init:"localStorage.setItem('pixelPigskin.tut','1')"});   /* v5.25 (#281): a player past the tutorial (a brand-new one gets PLAY NOW since v3.40) */
 const t0=await p.evaluate(()=>{const e=document.getElementById('ttl');return{on:!!e&&e.classList.contains('on'),b:e?[...e.querySelectorAll('.btn:not([data-ac])')].map(x=>x.textContent):[],h:e?e.querySelector('h1').textContent:'',noscroll:e?e.scrollHeight<=e.clientHeight+1:false,fs:e?parseFloat(getComputedStyle(e.querySelector('h1')).fontSize):0}});
 ok(t0.on&&t0.h==='PIXEL PIGSKIN'&&JSON.stringify(t0.b)===JSON.stringify(['PLAY NOWPRO · 5 · PIXEL','RANKEDPLACEMENT · FRIENDS','LEAGUESStart a season','DAILY','PLAYBOOK','HOW TO PLAY','']),'title screen on open, no leagues (v4.58: one big QUICK PLAY + the small row; v5.14: RANKED between them; v5.16: FRIENDS beside RANKED; v5.23: DAILY): '+t0.b);
 ok(t0.noscroll&&t0.fs>=20,'title fits without scrolling, large title ('+t0.fs.toFixed(0)+' px)');
 await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(150);
 ok(await p.evaluate(()=>!document.getElementById('ttl').classList.contains('on')&&(window.__pp.HOME.tab==='new'||window.__pp.HOME.tab==='lg')),'LEAGUES goes to the leagues screen (NEW LEAGUE with none yet; v4.58)');
 await p.ctx.close();
 /* with a league and a saved game: reload, CONTINUE resumes the game */
 p=await page(b,{title:true});
 await p.evaluate(()=>{window.__TITLE=false});
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(300);
 await p.evaluate(()=>window.__pp.startGame());await p.waitForTimeout(300);
 await toBanner(p);await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.05)});
 ok(await p.evaluate(()=>window.__pp.G().mode)==='presnap','played up to the first snap');
 await p.evaluate(()=>window.__pp.saveNow&&window.__pp.saveNow());
 const st=await p.ctx.storageState();await p.ctx.close();
 p=await page(b,{title:true,state:st});
 const t1=await p.evaluate(()=>{const e=document.getElementById('ttl');return{on:e.classList.contains('on'),b:[...e.querySelectorAll('.btn:not([data-ac])')].map(x=>x.textContent),yel:getComputedStyle(e.querySelector('.btn')).backgroundColor}});
 /* v5.90: the level under PLAY NOW is ROOKIE 2 or PRO 5, by how far the first game's guide got (time); not what is checked here */ ok(t1.on&&JSON.stringify(t1.b).replace('PRO · 5','ROOKIE · 2')===JSON.stringify(['PLAY NOWROOKIE · 2 · PIXEL','RANKEDPLACEMENT · FRIENDS','LEAGUESWeek 1 · 0-0','DAILY','PLAYBOOK','HOW TO PLAY','']),'title with a league (v4.58): CONTINUE and the small row ('+t1.b+')');
 ok(t1.yel==='rgb(255, 212, 0)','CONTINUE is the yellow button');
 await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(250);await p.click('#menu [data-play]');await p.waitForTimeout(500);
 /* v5.90 (#571): the league's card opens its hub, and the hub's big button goes on with the saved game */
 const hb=await p.evaluate(()=>{const b=[...document.querySelectorAll('#hub button')].filter(x=>x.offsetWidth&&/RESUME|CONTINUE|PLAY GAME/i.test(x.textContent))[0];if(b)b.click();return b?b.textContent.trim():''});await p.waitForTimeout(900);
 ok(await p.evaluate(()=>{const g=window.__pp.G();return!!g&&!document.getElementById('ttl').classList.contains('on')&&(g.mode==='presnap'||g.mode==='banner')}),'the league goes on with the saved game ('+hb+')');
 /* not after a game: leave to the menu, no title */
 await p.evaluate(()=>window.__pp.openMenu());await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!document.getElementById('ttl').classList.contains('on')),'the title does not come back after a game');
 await p.ctx.close();
 /* MY LEAGUES, and an online join link */
 p=await page(b,{title:true,state:st});
 await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!document.getElementById('ttl').classList.contains('on')&&window.__pp.HOME.tab==='lg'),'MY LEAGUES opens the league list');
 await p.ctx.close();
 p=await page(b,{title:true,state:st,q:'?room=12345'});
 ok(await p.evaluate(()=>{const e=document.getElementById('ttl');return!e||!e.classList.contains('on')}),'no title screen on an online join link');
 await p.ctx.close();
 /* a league without a saved game: CONTINUE goes to the hub */
 p=await page(b,{title:true});
 await p.evaluate(()=>{window.__TITLE=false});
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(300);
 const st2=await p.ctx.storageState();await p.ctx.close();
 p=await page(b,{title:true,state:st2});
 await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(250);await p.click('#menu [data-play]');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>window.__pp.UI.scr==='hub'&&!window.__pp.G()),'CONTINUE with no saved game goes to the league hub');
 await p.ctx.close();
 /* automation does not show the title unless asked (older suites rely on it) */
 p=await page(b);
 ok(await p.evaluate(()=>{const e=document.getElementById('ttl');return!e||!e.classList.contains('on')}),'under automation the title stays hidden unless window.__TITLE is set');
 await p.ctx.close();
 await b.close();
 console.log(`\n${n-fails}/${n} passed`);process.exit(fails?1:0)})();
