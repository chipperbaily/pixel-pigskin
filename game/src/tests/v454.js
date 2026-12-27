/* v4.54 (bulletin #127, deep-walk restyle): CALL YOUR DEFENSE cards (big picture, one line, chips on the (i) screen, 3 across sideways);
   NEW LEAGUE (regular font, names never cut, team sets a marked choice row); TRAINING ROOM (header, light theme, 44 px);
   UPRIGHT PLAY TURNS only in SETTINGS > DEVICE; LEAGUE rows match; UPGRADES rules behind (i); offense playbook (i); QB TD wording;
   FIELD GOAL suggested at the end of the first half. usage: node v454.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,theme,touch)=>{const c=await b.newContext({viewport:vp,hasTouch:!!touch,isMobile:!!touch});await c.addInitScript(([t])=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t}))},[theme]);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 /* 11: CALL YOUR DEFENSE */
 {const {c,p,errs}=await page({width:844,height:390},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('DC',0);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.dcAsk(25);await W(400);
   const e=document.getElementById('dcs'),g0=e.querySelector('.dngrid'),cols=getComputedStyle(g0).gridTemplateColumns.split(' ').length,card=e.querySelector('.dnc');
   const tg=card.querySelector('.dctg'),pic=card.querySelector('.dnp').getBoundingClientRect(),h=card.querySelector('.dnw>span');
   card.parentNode.querySelector('.dci').click();await W(200);const ip=document.getElementById('dcip');const chips=ip?ip.querySelectorAll('.dcitg i').length:0;
   return{cols,tgShown:tg&&tg.offsetParent!==null,picH:pic.height,oneLine:getComputedStyle(h).whiteSpace==='nowrap',chips}});
  ok(r.cols===2,'11a sideways: 2 defense cards across: '+r.cols);
  ok(!r.tgShown&&r.chips>=2,'11b the chips are on the (i) screen, not the card: '+r.chips);
  ok(r.picH>=100,'11c big picture ('+Math.round(r.picH)+' px)');
  ok(!errs.length,'11 no page errors '+errs.join(' | '));await c.close()}
 {const {c,p}=await page({width:390,height:844},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('DC',0);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.dcAsk(25);await W(300);
   return (document.querySelector('#dcs .dngrid')?getComputedStyle(document.querySelector('#dcs .dngrid')).gridTemplateColumns.split(' ').length:document.querySelector('#dcs .dnr').querySelectorAll('.dnx').length)});
  ok(r===1,'11d upright phone: 1 across: '+r);await c.close()}
 {const {c,p}=await page({width:1180,height:820},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('DC',0);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.dcAsk(25);await W(300);
   return (document.querySelector('#dcs .dngrid')?getComputedStyle(document.querySelector('#dcs .dngrid')).gridTemplateColumns.split(' ').length:document.querySelector('#dcs .dnr').querySelectorAll('.dnx').length)});
  ok(r===3,'11e iPad: 3 across, all rows: '+r);await c.close()}
 /* 12: NEW LEAGUE */
 {const {c,p}=await page({width:390,height:844},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.openMenu();pp.hmOpen('new');await W(200);const q=[...document.querySelectorAll('button')].find(b=>/FULL SEASON/.test(b.textContent));q&&q.click();await W(300);
   const d=document.getElementById('nlmo');if(d)d.open=true;await W(200);const ns=[...document.querySelectorAll('.tg .tbn')];
   const px=ns.filter(x=>/Press Start/.test(getComputedStyle(x).fontFamily)).length,cut=ns.filter(x=>x.scrollWidth>x.clientWidth+1).length,wrap=ns.filter(x=>getComputedStyle(x).whiteSpace!=='nowrap').length;
   const ts=()=>[...document.querySelectorAll('[data-ts]')].map(b=>b.dataset.ts+(b.getAttribute('aria-pressed')==='true'?'*':''));const t0=ts();
   document.querySelector('[data-ts="sifa"]').click();await W(300);const d2=document.getElementById('nlmo');if(d2)d2.open=true;const t1=ts();
   return{n:ns.length,px,cut,wrap,t0,t1,rr:!!document.querySelector('[data-act2="reroll"]:not([data-ts])')}});
  ok(r.n>=32&&!r.px&&!r.cut&&!r.wrap,'12a team names: regular font, one line, none cut ('+r.n+' names, '+r.px+' pixel, '+r.cut+' cut)');
  ok(r.t0.join()==='real*,sifa,copy,cust'&&r.t1.join()==='real,sifa*,copy,cust','12b team sets are a choice row with the one in use marked: '+r.t0+' then '+r.t1);
  ok(r.rr,'12c NEW RANDOM PLAYERS stays an action');await c.close()}
 /* 13: TRAINING ROOM */
 {const {c,p}=await page({width:390,height:844},'light');
  const r=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.documentElement.classList.add('lt');const b=document.createElement('button');b.dataset.trn='open';b.dataset.from='ex';document.body.appendChild(b);b.click();await W(300);
   const e=document.getElementById('trno'),small=[...e.querySelectorAll('button,select')].filter(x=>x.getBoundingClientRect().height<44).length;
   return{hd:!!e.querySelector('.trntop .ttl small')&&!!e.querySelector('.trntop .hcb[data-trn="back"]'),bg:getComputedStyle(e).backgroundColor,small}});
  ok(r.hd,'13a TRAINING ROOM has the standard header (title, PIXEL PIGSKIN, BACK)');
  ok(r.bg==='rgb(239, 233, 220)','13b light theme background: '+r.bg);
  ok(r.small===0,'13c every control is 44 px or taller: '+r.small+' smaller');await c.close()}
 /* 14-17 */
 {const {c,p,errs}=await page({width:390,height:844},'light',true);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};
   localStorage.setItem('pixelPigskin.upright','1');try{pp.setSet('upright',1)}catch(e){}pp.openMenu();pp.hmOpen('help');await W(200);o.menu=(document.getElementById('mrot')||{}).innerHTML||'';
   const d0=pp.stdDraft('T');pp.stdNew(d0,3);pp.openSet();await W(200);pp.hsSetTab('dev');await W(300);const g=document.getElementById('gset');
   const rw=g.querySelector('.rotw');o.rot=!!rw&&rw.offsetParent!==null;o.up=pp.upOn();
   if(rw){rw.querySelector('[data-rotp="-1"]').click();await W(100);o.flip=pp.rotPref();rw.querySelector('[data-rotp="1"]').click();await W(50);o.auto=pp.rotPref()}
   pp.hsSetTab('lg');await W(300);const rows=[...g.querySelectorAll('.stw>.row')].filter(x=>x.querySelector('.stl'));
   o.lgCrow=rows.length&&rows.every(x=>x.classList.contains('crow'));o.lgI=['dl','q','dir'].filter(k=>{const w=g.querySelector('[data-sk="'+k+'"]');return w&&w.querySelector('.stI')}).length;
   o.q=[...g.querySelectorAll('[data-q]')].map(x=>x.textContent).join('|');o.pro=!!g.querySelector('.lvnm b, .lvline');
   pp.hsSetTab('call');await W(200);const ofx=g.querySelector('[data-sk="ofx"]');o.ofxI=!!(ofx&&ofx.querySelector('.stI'));return o});
  ok(!r.menu,'14a no UPRIGHT PLAY TURNS on the menus');
  ok(!r.up,'14b v4.69 (#153): no UPRIGHT PLAY in SETTINGS > DEVICE (the mode is gone) '+JSON.stringify([r.up,r.rot]));
  ok(r.lgCrow&&r.lgI===3,'15a LEAGUE rows use the label / (i) / controls layout, LEVEL, QUARTER, DRIVE have an (i): '+r.lgI);
  ok(r.q==='60 s|90 s|150 s'&&!r.pro,'15b no pixel numbers or PRO: line: '+r.q);
  ok(r.ofxI,'17 the offense playbook row has its (i)');
  ok(!errs.length,'14-17 no page errors '+errs.join(' | '));await c.close()}
 {const {c,p}=await page({width:390,height:844},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));const d0=pp.stdDraft('T');pp.stdNew(d0,3);pp.openCoach();await W(300);
   const co=document.getElementById('coach');if(!co)return{none:1};const f=co.querySelector('.stfull');return{i:!!co.querySelector('.hbup .stI'),hid:!!f&&f.hidden,pull:/PULL FAR AHEAD/i.test(f?f.textContent:'')}});
  ok(!r.none&&r.i&&r.hid&&r.pull,'16 UPGRADES: the rules are behind an (i): '+JSON.stringify(r));await c.close()}
 /* 24 + FG idea */
 {const {c,p}=await page({width:844,height:390},'dark');
  const r=await p.evaluate(async()=>{const pp=window.__pp,o={};pp.newFranchise('FG',0);pp.startGame();let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);const G=pp.G();
   G.half=false;G.clock=G.qLen*2+7;G.down=2;G.los=78;G.me=7;G.op=7;const it=pp.gpItems();o.fg=it.filter(x=>/FIELD GOAL/.test(x[0])).map(x=>x[0]+':'+x[2]);o.run=it.filter(x=>/^(RUN|PASS)/.test(x[0])).map(x=>x[2]);
   G.clock=G.qLen*2+25;o.fg25=pp.gpItems().filter(x=>/FIELD GOAL/.test(x[0])).map(x=>x[2]);
   G.half=true;G.clock=6;G.me=3;G.op=20;o.fgBehind=pp.gpItems().filter(x=>/FIELD GOAL/.test(x[0])).map(x=>x[2]);
   o.qb=typeof pp.awLineTxt==='function'?pp.awLineTxt([1,0,0,0,0,0,0,0,2,0,0,0]):'';return o});
  ok(r.fg.length===1&&/SUGGESTED/.test(r.fg[0])&&r.run.every(x=>!x),'idea: 0:07 left in the half and in range: FIELD GOAL - SUGGESTED, RUN / PASS not yellow: '+r.fg+' / '+r.run);
  ok(r.fg25.length&&!r.fg25[0],'idea: 0:25 left: FG not suggested yet');
  ok(r.fgBehind.length&&!r.fgBehind[0],'idea: end of the game down 17: FG not suggested');
  await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
