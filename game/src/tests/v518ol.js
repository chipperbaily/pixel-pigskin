/* v5.18 (#261): (D) online, MENU or LEAVE is reachable in every waiting state on both sides: the defense pick (dcs: LEAVE ROOM in the strip) and olwait (MENU);
   (F) CALL IT sits on the card's bottom strip, not on the drawing, at least 44 px; (I) the MENU dot shows in a game when something waits and the MENU sheet says what;
   the lobby shows a different friend's invite with JOIN THEIR GAME. Sizes 844x390, 375x812, 1180x820. usage: node v518ol.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const W=vp.width+'x'+vp.height;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.defcall','{"v":1,"on":1}');window.__TITLE=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={},vis=e=>{if(!e||!e.offsetParent)return false;const q=e.getBoundingClientRect();const x=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return q.width>0&&q.top>=0&&q.bottom<=innerHeight+1&&(e===x||e.contains(x))};
   pp.xhQuick();for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(60)}
   /* F: CALL IT off the picture */
   pp.dcAsk(null);await W(250);const e=document.getElementById('dcs');const cs=[...e.querySelectorAll('.dcx>.btn.dcc')];const m=cs[Math.floor(cs.length/2)];m.scrollIntoView({block:'center'});m.click();await W(120);
   const g=m.parentElement.querySelector('.dcgo2'),gr=g.getBoundingClientRect(),pr=m.querySelector('.dcpic').getBoundingClientRect(),nb=m.querySelector('b'),nr=nb.getBoundingClientRect(),cut=nb.scrollWidth>nb.clientWidth+1;
   const hit=(a,b)=>a.top<b.bottom-1&&a.bottom>b.top+1&&a.left<b.right-1&&a.right>b.left+1;
   o.f={h:Math.round(gr.height),above:gr.bottom<=pr.top+1,over:hit(gr,pr),name:hit(gr,nr),vis:vis(g),cut};
   /* v5.19 (#270 1): the longest name, AUTO's, on the selected card */
   const au=e.querySelector('.dcxa>.btn.dcc');au.scrollIntoView({block:'center'});au.click();await W(120);const ag=au.parentElement.querySelector('.dcgo2'),ab=au.querySelector('b');
   o.fa={above:ag.getBoundingClientRect().bottom<=au.querySelector('.dcpic').getBoundingClientRect().top+1,name:hit(ag.getBoundingClientRect(),ab.getBoundingClientRect()),cut:ab.scrollWidth>ab.clientWidth+1,vis:vis(ag)};
   /* D: online defense pick and waiting */
   const OL=pp.OL;Object.assign(OL,{on:true,fin:false,seat:'g',code:'12345',seen:{t:Date.now(),at:Date.now()},vAt:Date.now(),pAt:0,snap:0,room:{phase:'pick',n:3,st:{s:2,po:'h',h:0,g:0,qh:[0,0,0,0,0],qg:[0,0,0,0,0],q:360,l:25,d:1,f:35},seats:{h:{u:'x',t:Date.now()},g:{u:'y',t:Date.now()}},teams:{h:{n:'HOST',c:{c:'#c00',d:'#600'}},g:{n:'ME',c:{c:'#00c',d:'#006'}}}}});
   try{pp.olBarSync&&pp.olBarSync()}catch(x){}window.__olbs&&window.__olbs();await W(150);
   const lb=document.getElementById('olsbl');o.lbl=lb&&lb.textContent;o.dbg=[lb&&lb.className,lb&&lb.parentElement&&lb.parentElement.parentElement&&lb.parentElement.parentElement.id,(document.getElementById('olsb')||{}).className,pp.UI&&pp.UI.scr,lb&&JSON.stringify(lb.getBoundingClientRect())];o.dPick=!!lb&&/(^| )on( |$)/.test(lb.className)&&vis(lb);
   pp.dcAsk&&0;try{pp.show(null)}catch(x){}const G=pp.G();G.online=true;G.mode='olwait';G.lv=true;try{pp.updCtl()}catch(x){}await W(150);
   const bm=document.getElementById('bMenu');o.dWait=vis(bm)||(!!lb&&/(^| )on( |$)/.test(lb.className)&&vis(lb));o.bm=vis(bm);
   OL.on=false;G.online=false;G.lv=false;G.mode='presnap';try{pp.updCtl()}catch(x){}
   /* I: the dot and the line */
   pp.rkHowOpen();await W(150);{const h=document.getElementById('rkh'),ff=x=>getComputedStyle(x).fontFamily;o.font={title:ff(h.querySelector('h1')),h3:ff(h.querySelector('h3')),rank:ff(h.querySelector('.rkht b')),li:ff(h.querySelector('.rkhi li')),td:ff(h.querySelector('.rkhx td')),w3:getComputedStyle(h.querySelector('h3')).fontWeight}}pp.scrOvHide?pp.scrOvHide('rkh'):document.getElementById('rkh').classList.remove('on');
   pp.FD.invs=[{id:'a_b',n:'MICAH',room:'54321',x:Date.now()+600000,from:'a',t:Date.now()}];pp.LN.test={ad:{},uid:'b',email:'b@x.com'};await W(1700);
   o.dot=bm.classList.contains('mdot');const tb=bm.getBoundingClientRect();o.dotClear=tb.width>=40;
   document.getElementById('bMenu').click();await W(250);o.line=(document.querySelector('#gpz .pzfd')||{}).textContent||'';
   return o});
  ok(r.f.vis&&r.f.above&&!r.f.over&&!r.f.name&&r.f.h>=(vp.width>=1000?52:44),W+' F (#270 1): CALL IT is on top of the selected card, above the drawing, covering neither the drawing nor the name, '+r.f.h+' px '+JSON.stringify(r.f));
  ok(r.fa.vis&&r.fa.above&&!r.fa.name&&!r.fa.cut,W+' F (#270 1): AUTO\'s long name stays fully visible under CALL IT '+JSON.stringify(r.fa));
  ok(r.dPick&&r.lbl==='LEAVE GAME',W+' D: online, on the defense pick, the way out is on screen and says LEAVE GAME once the game has started (#270 4) '+JSON.stringify([r.lbl,r.dbg]));
  ok(r.dWait,W+' D: online, waiting for the other phone, MENU (or LEAVE) is on screen '+JSON.stringify({bm:r.bm}));
  ok(r.dot&&r.dotClear,W+' I: the MENU button shows a dot while an invite waits');
  ok(/MICAH wants to play/.test(r.line)&&/after the game/i.test(r.line),W+' I: the MENU sheet says what is waiting: '+r.line);
  {const f=r.font,px=x=>/Press Start/i.test(x);ok(px(f.title)&&!px(f.h3)&&!px(f.rank)&&!px(f.li)&&!px(f.td)&&+f.w3>=700,W+' #270 2: HOW RANKED WORKS: only the title is the pixel font; headings bold '+JSON.stringify(f))}
  ok(!errs.length,W+' no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
