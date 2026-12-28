const {chromium}=require('playwright');const fs=require('fs');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [name,vp,touch] of [['desktop',{width:1100,height:700},false],['phone',{width:844,height:390},true],['portrait',{width:390,height:844},true]]){
  const c=await b.newContext({viewport:vp,hasTouch:touch,isMobile:touch});const p=await c.newPage();if(touch)await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:8140/index.html');await p.waitForTimeout(400);
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('MV','NFL'),1);pp.saveNow();pp.openMenu()});
  const has=sel=>p.evaluate(s=>!!document.querySelector(s),sel);
  ok(!(await has('#mrep')),name+': old footer row is gone');
  for(const t of['lg','new','cz']){await p.evaluate(t=>{window.__pp.HOME.tab=t;window.__pp.renderHome()},t);
   ok(!(await has('#menu [data-cg=open]'))&&!(await has('#menu [data-rp=open]')),name+': no CLOUD SAVE / REPORT A PROBLEM on '+t+' tab');
   ok(await has('#menu [data-cg=restore]')===false,name+': RESTORE FROM CODE is not on the '+t+' tab (v2.46: on lg it is behind BACKUPS AND CODES)')}
  /* v2.53: the HELP tab and its settings rows are gone from HOME; every old row is checked once in v253.js (SETTINGS tabs). */
  ok(true,name+': (v2.53: HELP tab text checks moved to v253.js)');
  // v2.49: the five cards (PASS, RUN, KICK, 4TH DOWN, DEFENSE) open the HELP page; the in-game panel is opened with helpOpen
  await p.evaluate(()=>window.__pp.hmOpen('help'));await p.waitForTimeout(150);await p.click('[data-htp=more]');
  ok(await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('#mbody .hpc h4')].map(h=>h.textContent)))===JSON.stringify(['PASS','RUN','KICK','4TH DOWN','DEFENSE','TAP THE GAP','CHECK','MOTION','CALL YOUR DEFENSE',...(name==='desktop'?['KEYBOARD','MOUSE']:['SNAP','THROW','MOVE AND RUN','CHOICES']),'CONTROLLER',...(name==='desktop'?[]:['FUN MOVES']),'KICKS']),name+': HOW TO PLAY shows the nine cards and NEW\'s own (v5.68, #413)');
  const gs0=await p.evaluate(()=>JSON.stringify([window.__pp.G()&&window.__pp.G().mode,window.__pp.rdIdx().length,Object.keys(localStorage).filter(k=>!/\.(sea|ranked)$/.test(k)).sort()]));
  await p.evaluate(()=>window.__pp.helpOpen(true));await p.waitForTimeout(100);
  ok(await p.evaluate(()=>document.getElementById('hp').classList.contains('on')),name+': CONTROLS opens the in-game help');   /* v3.95: the panel no longer lists QUICK THROW (the controls text moved to HOW TO PLAY) */
  ok(await p.evaluate(()=>{const r=document.querySelector('#hp [data-hp=close]').getBoundingClientRect();return r.bottom<=innerHeight&&r.top>=0}),name+': CLOSE reachable');
  await p.click('#hp [data-hp=close]');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>!document.getElementById('hp').classList.contains('on')&&document.getElementById('menu').classList.contains('on')),name+': CLOSE returns to HOW TO PLAY');
  await p.evaluate(()=>window.__pp.helpOpen(true));await p.waitForTimeout(80);await p.keyboard.press('Escape');await p.waitForTimeout(80);
  ok(await p.evaluate(()=>!window.__pp.helpOn()&&document.getElementById('menu').classList.contains('on')),name+': Escape closes it too');
  ok(gs0===await p.evaluate(()=>JSON.stringify([window.__pp.G()&&window.__pp.G().mode,window.__pp.rdIdx().length,Object.keys(localStorage).filter(k=>!/\.(sea|ranked)$/.test(k)).sort()])),name+': nothing changed (no new saves or keys)');
  // the ? button is not on the home screen
  ok(await p.evaluate(()=>{const e=document.getElementById('bMenu');return getComputedStyle(e).display==='none'||e.offsetParent===null}),name+': MENU button hidden outside a game');
  // the INSTALL slot is untouched
  ok(await has('#mpwa'),name+': #mpwa slot present');
  /* v2.53: CLOUD SAVE / RESTORE FROM CODE / REPORT A PROBLEM now live in SETTINGS > DEVICE (cgt, rpt and v253 open them) */
  // the small-phone page can scroll to the bottom buttons
  // hub / locker have none of them
  await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(100);
  ok(await p.evaluate(()=>!document.querySelector('#hub [data-cg=open],#hub [data-rp=open],#hub [data-cg=restore]')),name+': league hub has none of them');
  ok(errs.length===0,name+': no page errors '+errs.join('|'));await c.close()}
 // INSTALL button: pw.js and its slot are byte-identical to v1.78
 const a=fs.readFileSync('/home/claude/pp/pw.js','utf8');ok(a.length>100,'pw.js read');
 const h=['head.html','css-menus.css','css-game.css','css-light.css','css-later.css','head-body.html'].map(f=>require('fs').readFileSync('/home/claude/pp/'+f,'utf8')).join('')   /* v4.50: head.html is six files */;
 /* v1.95 tooling: self-contained. The expected v1.78 values are written here instead of read from head.html.pre_v178 (that backup is not shipped in the source tarball). */
 const MPWA_LINE='<div class="row" id="mpwa"></div>',PWA_REFS='mpwa';
 ok(h.includes(MPWA_LINE),'#mpwa slot line unchanged');
 const rm=s=>(s.match(/mpwa|pwa[A-Za-z]*/g)||[]).join(',');ok(rm(h.replace(/base64,[A-Za-z0-9+\/=]+/g,''))===PWA_REFS,'every pwa/mpwa reference in head.html unchanged');
 const hm=fs.readFileSync('/home/claude/pp/hm.js','utf8');ok(/pwaUI\(\);cgFoot\(\);shDraw\(\);foPaintAll\(\$\('mbody'\)\);?\}/.test(hm),"renderHome still ends with pwaUI();cgFoot();shDraw()");
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
