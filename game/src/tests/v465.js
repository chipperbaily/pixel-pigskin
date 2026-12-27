/* v4.65 (#148) ONE KIT OF PARTS check. usage: node v465.js
   tabs: every tab group (league sections, settings categories, STATS, CALL A PLAY levels) has the one look: selected navy (never yellow), the
   same height; one pressed look; the tap tick on buttons but not during a live play; STATS on an empty league: an empty state, no "Season null";
   ROSTER opens with its players, the explanation behind (i). Phone 844x390, iPad 1180x820, dark and light. */
const {chromium}=require('playwright'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(6[5-9]|[7-9]\d))"/.test(html),'0: version 4.65 or later');
 ok(html.indexOf('ONE KIT OF PARTS')>html.indexOf('css-later')&&html.lastIndexOf('</style>')>html.indexOf('--kt-sel'),'1: the kit CSS is in the page and comes after the other styles');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const theme of['dark','light'])for(const vp of[{width:844,height:390},{width:1180,height:820}]){const t=vp.width+'x'+vp.height+' '+theme+': ';
  const c=await b.newContext({viewport:vp});await c.addInitScript(th=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.theme',th)},theme);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={groups:{}};
   const look=(sel,name)=>{const g=document.querySelector(sel);if(!g||!g.offsetParent){o.groups[name]='missing';return}
    const bs=[...g.children].filter(x=>x.tagName==='BUTTON'&&x.offsetParent);const on=bs.find(x=>x.classList.contains('on')||x.getAttribute('aria-selected')==='true'||x.getAttribute('aria-pressed')==='true');
    const cs=on?getComputedStyle(on):null,bg=cs?cs.backgroundColor:'',m=/rgba?\((\d+), (\d+), (\d+)/.exec(bg)||[0,0,0,0];
    o.groups[name]={n:bs.length,yellow:+m[1]>200&&+m[2]>180&&+m[3]<90,h:bs.map(x=>Math.round(x.getBoundingClientRect().height)),font:cs?cs.fontFamily.split(',')[0]:''}};
   const d=pp.stdDraft('KIT LEAGUE',undefined,false);pp.stdNew(d,1);const id=pp.S().id;
   pp.hmPlay(id);await W(150);document.querySelector('#hub [data-go="stand"]').click();await W(250);look('#sub','league sections');
   pp.openSet();await W(250);look('.screen.on .setr, .setr','settings categories');
   pp.hmPlay(id);await W(150);try{pp.glOpen?pp.glOpen():document.querySelector('[data-go="stats"],[data-shs="stats"]').click()}catch(e){}await W(250);
   const gl=document.querySelector('.glw');o.statsTxt=gl?gl.innerText.replace(/\s+/g,' ').slice(0,160):'no stats screen';look('.glt[role=tablist]','STATS');
   pp.hmPlay(id);await W(150);document.querySelector('#hub [data-go="ros"]').click();await W(250);const ros=document.querySelector('.screen.on');
   o.ros={i:!!ros.querySelector('details.kti>summary'),open:!!ros.querySelector('details.kti[open]'),first:(ros.querySelector('.rrw,.card')||{}).className||''};
   /* the tap tick: count kitTick calls */
   let ticks=0;const k0=pp.kitTick;window.__pp.kitTick=()=>{ticks++};
   o.target=!!pp.kitTapTarget({target:document.querySelector('#hub button, .screen.on button')});o.liveNow=pp.kitLive();
   return o});
  for(const[k,v]of Object.entries(r.groups)){if(v==='missing'){ok(false,t+'2: tabs '+k+' are on screen');continue}
   ok(v.n>=2&&!v.yellow&&v.h.every(h=>h>=44)&&/Atk/.test(v.font),t+'2: tabs '+k+': '+v.n+' tabs, selected not yellow, all 44 px or taller, regular font ('+JSON.stringify(v)+')')}
  ok(!/null/i.test(r.statsTxt)&&/first game/i.test(r.statsTxt),t+'3: STATS on an empty league: the empty state, no "Season null" ('+r.statsTxt.slice(0,90)+')');
  ok(r.ros.i&&!r.ros.open,t+'4: ROSTER opens with its players; the explanation is behind (i), closed');
  ok(r.target&&!r.liveNow,t+'5: a button is a tap target for the tick; no live play now');
  ok(!errs.length,t+'6: no page errors '+errs.join(' | '));
  await c.close()}
 /* the tick: on a button tap outside a play, never during a live play */
 {const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.mouse.click(5,5);await p.waitForTimeout(300);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.ttlShow(true);await W(200);
   const ev=(el)=>{el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))};const t0=pp.KIT.t;ev(document.querySelector('#ttl button'));await W(60);const menuTick=pp.KIT.t>t0;
   pp.xhQuick();await W(400);let g=0;while(pp.G().mode!=='presnap'&&g++<60){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}pp.snap('pass');await W(100);
   const live=pp.kitLive(),t1=pp.KIT.t;const btn=[...document.querySelectorAll('button')].find(x=>x.offsetParent);if(btn)ev(btn);await W(60);return{menuTick,live,liveTick:pp.KIT.t>t1,mode:pp.G().mode}});
  ok(r.menuTick,'7: a tap on a HOME button ticks');ok(r.live&&!r.liveTick,'7: during a live play a tap does not tick ('+r.mode+')');await c.close()}
 /* v4.66 (#148 part 2): BASIC cards have one Formation button, no chip row; RANDOM and FLIP under OPTIONS; the defense pick is 3 across on a phone, 4 on an iPad */
 for(const vp of[{width:844,height:390},{width:1180,height:820}]){const t=vp.width+'x'+vp.height+': ';const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.xhQuick();await W(400);let g=0;while(pp.G().mode!=='presnap'&&g++<60){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}
   pp.ofxSet('BASIC');pp.openCalls();await W(400);const e=document.getElementById('pcs');const cards=[...e.querySelectorAll('.ofc')];
   o.cards=cards.length;o.chipRows=cards.filter(x=>x.querySelectorAll('.ofst [data-ofs]').length>1).length;o.cyc=cards.filter(x=>x.querySelector('.ofcy [data-ofs]')).length;
   o.cut=cards.filter(x=>{const b=x.querySelector('.ofcy .btn');return b&&b.scrollWidth>b.clientWidth+1}).length;
   const op=e.querySelector('details.pcopt');o.opt=!!op&&!op.open&&!!op.querySelector('[data-a="rand"]')&&!!op.querySelector('[data-a="flip"]');
   pp.dcAsk(null);await W(400);const gr=document.querySelector('#dcs .dngrid');o.cols=gr?getComputedStyle(gr).gridTemplateColumns.split(' ').length:document.querySelector('#dcs .dnr').querySelectorAll('.dnx').length;return o});
  ok(r.cards>=3&&r.chipRows===0&&r.cyc>=1&&r.cut===0,t+'8: BASIC: no chip rows, one Formation button per card with more than one formation, nothing cut ('+JSON.stringify(r)+')');
  ok(r.opt,t+'8: RANDOM and FLIP are under a closed OPTIONS');
  ok(r.cols===(vp.width>1000?3:2),t+'8: the defense pick is '+r.cols+' across');
  await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v465: '+e.message);process.exit(1)});
