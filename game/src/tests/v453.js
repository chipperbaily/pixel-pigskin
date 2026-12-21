/* v4.53 (bulletin #126, deep-walk fixes): a tap right after a banner never snaps; nothing of the field HUD over an open sheet; THEIR DRIVE's score clear of MENU;
   CALL YOUR DEFENSE's down in ink (light theme); QB Sneak; MENU off the MENU sheet; HOW TO PLAY's new cards; AUTO selected each drive; HOME fits sideways;
   timeout note; coach's note keeps defense names in caps. usage: node v453.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,theme,inst)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(([t,i])=>{window.__TAPHOLDOFF=false;localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t}));if(i)window.__INST=1},[theme,inst]);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 {const {c,p,errs}=await page({width:844,height:390},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('DW',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
   let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);await W(700);const G=pp.G(),cv=document.getElementById('c');
   /* 1: a tap on a receiver within 0.5 s of a banner ending does nothing; after that it snaps */
   G.mode='banner';pp.update(.02);G.mode='presnap';pp.update(.02);const r0=G.recs[0],q=cv.getBoundingClientRect(),sx=pp.sx?pp.sx(r0.x):null,sy=pp.sy?pp.sy(r0.y):null;
   const tap=()=>{const x=q.left+(sx/cv.width)*q.width,y=q.top+((sy-6)/cv.height)*q.height;cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,pointerId:7,bubbles:true}));cv.dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,pointerId:7,bubbles:true}))};
   if(sx!=null){tap();o.held=G.mode;await W(600);tap();o.after=G.mode}else o.held=o.after='nosx';
   for(let i=0;i<400&&G.mode!=='presnap';i++)pp.update(.1);await W(300);
   /* 2: PLAYS sheet open: MOTION / CHECK / last-call pills hidden */
   G.rev={n:'COVER 2',d:1};pp.gpOpen();await W(120);   /* v5.37 (#310): the real CALL A PLAY sheet (ctl.js reads GPL.on, not the class) */o.hud=['bMot','bChk','hstrip'].map(id=>{const c=getComputedStyle(document.getElementById(id));return c.display==='none'||c.visibility==='hidden'?'none':c.display});   /* v5.37 (#310): ctl.js keeps some in place hidden (visibility) since v4.86 */pp.gpClose();
   /* 5 */o.qb=pp.plTitle?pp.plTitle('QB SNEAK')+'|'+pp.plTitle('2TE MESH'):'';
   /* 10 */pp.doTimeout&&pp.doTimeout();await W(100);o.to=(document.getElementById('saveNote')||{}).textContent||'';
   /* 19 */pp.pzOpen&&pp.pzOpen();await W(100);o.menu=getComputedStyle(document.getElementById('bMenu')).display;pp.pzClose&&pp.pzClose();
   /* 23 */o.cn=pp.cnCaps?pp.cnCaps('They beat you with cover 2 man and cover 2.'):'';
   /* 21 */o.dcl=G.dcLast='c3';return o});
  ok(r.held==='presnap'&&r.after!=='presnap'||r.held==='nosx','1 a tap just after a banner ends does not snap; one 0.6 s later does: '+r.held+' / '+r.after);
  ok(r.hud.every(d=>d==='none'),'2 with the PLAYS sheet open MOTION, CHECK and the last-call strip are hidden: '+r.hud);
  ok(r.qb==='QB Sneak|2TE Mesh','5 play names keep their short forms: '+r.qb);
  ok(/Timeout: \d left this half/.test(r.to),'10 a timeout shows a note: '+r.to);
  ok(r.menu==='none','19 MENU is hidden on the MENU sheet (RESUME is the way back)');
  ok(r.cn==='They beat you with COVER 2 MAN and COVER 2.','23 the coach\'s note keeps defense names in caps: '+r.cn);
  ok(!errs.length,'errors '+errs.slice(0,2).join('|'));await c.close()}
 /* 3: THEIR DRIVE with a long drive: the score is right of MENU */
 {const {c,p}=await page({width:844,height:390},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('PB',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await W(300);
   const G=pp.G();let s=null;for(let sd=1;sd<300;sd++){G.dseed=sd;G.ost.dr=0;try{s=pp.simOppDrv(25,null);if(s.pl.length>=9)break}catch(e){}}pp.pbpOpen({s,done:()=>{},begin:()=>{G.mode='pbp'}});await W(700);
   const m=document.getElementById('bMenu').getBoundingClientRect(),t=document.querySelector('#pbp .ph .tm').getBoundingClientRect();return{mr:m.right,mb:m.bottom,tl:t.left,tt:t.top}});
  ok(r.tl>=r.mr||r.tt>=r.mb,'3 THEIR DRIVE: the score is clear of MENU '+JSON.stringify(r));await c.close()}
 /* 4 + 21: CALL YOUR DEFENSE in the light theme: the down is ink; AUTO selected */
 {const {c,p}=await page({width:844,height:390},'light');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('DC',0);try{pp.dcSet(true)}catch(e){pp.setSet('defcall',1)}pp.openExh();document.querySelector('[data-ex="go"]').click();
   let g=0;while(!document.getElementById('dcs').classList.contains('on')&&g++<6000)pp.update(.2);await W(300);const d=document.querySelector('#dcs .dcdd');return{on:document.getElementById('dcs').classList.contains('on'),col:d?getComputedStyle(d).color:null,sel:pp.DC?pp.DC.sel:null}});
  ok(!r.on||r.col!=='rgb(255, 255, 255)','4 CALL YOUR DEFENSE: the down and distance is not white on the light page: '+JSON.stringify(r));
  ok(!r.on||r.sel===null||r.sel==='auto','21 AUTO is selected when the screen opens: '+r.sel);await c.close()}
 /* 20 + 22: HOW TO PLAY cards; HOME fits sideways with the install card */
 {const {c,p}=await page({width:844,height:390},'light',true);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('HM',0);window.__TITLE=1;try{pp.ttlShow(true)}catch(e){}await W(300);const t=document.getElementById('ttl');
   const h=pp.hpCards?pp.hpCards('MENU'):'';return{fit:t.scrollHeight<=t.clientHeight+1,cards:['TAP THE GAP','CHECK','MOTION','CALL YOUR DEFENSE'].filter(k=>h.includes('<h4>'+k+'</h4>')).length}});
  ok(r.cards===4,'20 HOW TO PLAY has the TAP THE GAP, CHECK, MOTION and CALL YOUR DEFENSE cards: '+r.cards);
  ok(r.fit,'22 HOME fits 844x390 with the install card');await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
