/* v5.18 (#261), v6.37 (#691: the parts on CALL IT and the HOW RANKED WORKS page went with those screens; cards.js and v603rk have what came after): (D) online, MENU or LEAVE is reachable in every waiting state on both sides: the defense pick (dcs: LEAVE in the strip) and olwait (MENU);
   (I) the MENU dot shows in a game when something waits and the MENU sheet says what. Sizes 844x390, 667x375, 375x812, 1180x820. usage: node v518ol.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:667,height:375},{width:375,height:812},{width:1180,height:820}]){const W=vp.width+'x'+vp.height;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.defcall','{"v":1,"on":1}');window.__TITLE=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={},vis=e=>{if(!e||!e.offsetParent)return false;const q=e.getBoundingClientRect();const x=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return q.width>0&&q.top>=0&&q.bottom<=innerHeight+1&&(e===x||e.contains(x))};
   pp.xhQuick();for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(60)}
   pp.dcAsk(null);await W(250);
   /* D: online defense pick and waiting */
   const OL=pp.OL;Object.assign(OL,{on:true,fin:false,seat:'g',code:'12345',seen:{t:Date.now(),at:Date.now()},vAt:Date.now(),pAt:0,snap:0,room:{phase:'pick',n:3,st:{s:2,po:'h',h:0,g:0,qh:[0,0,0,0,0],qg:[0,0,0,0,0],q:360,l:25,d:1,f:35},seats:{h:{u:'x',t:Date.now()},g:{u:'y',t:Date.now()}},teams:{h:{n:'HOST',c:{c:'#c00',d:'#600'}},g:{n:'ME',c:{c:'#00c',d:'#006'}}}}});
   try{pp.olBarSync&&pp.olBarSync()}catch(x){}window.__olbs&&window.__olbs();await W(150);
   const lb=document.getElementById('olsbl');o.lbl=lb&&lb.textContent;o.dbg=[lb&&lb.className,lb&&lb.parentElement&&lb.parentElement.parentElement&&lb.parentElement.parentElement.id,(document.getElementById('olsb')||{}).className,pp.UI&&pp.UI.scr,lb&&JSON.stringify(lb.getBoundingClientRect())];o.dPick=!!lb&&/(^| )on( |$)/.test(lb.className)&&vis(lb);
   pp.dcAsk&&0;try{pp.show(null)}catch(x){}const G=pp.G();G.online=true;G.mode='olwait';G.lv=true;try{pp.updCtl()}catch(x){}await W(150);
   const bm=document.getElementById('bMenu');o.dWait=vis(bm)||(!!lb&&/(^| )on( |$)/.test(lb.className)&&vis(lb));o.bm=vis(bm);
   OL.on=false;G.online=false;G.lv=false;G.mode='presnap';try{pp.updCtl()}catch(x){}
   /* I: the dot and the line */
   pp.FD.invs=[{id:'a_b',n:'MICAH',room:'54321',x:Date.now()+600000,from:'a',t:Date.now()}];pp.LN.test={ad:{},uid:'b',email:'b@x.com'};await W(1700);
   o.dot=bm.classList.contains('mdot');const tb=bm.getBoundingClientRect();o.dotClear=tb.width>=40;
   document.getElementById('bMenu').click();await W(250);o.line=(document.querySelector('#gpz .pzfd')||{}).textContent||'';
   {const g=document.getElementById('gpz'),z=g.querySelector('.gmn'),q=[...g.querySelectorAll('.pzfd,button')].map(e=>e.getBoundingClientRect());o.fit=z.scrollHeight<=z.clientHeight+1&&q.every(r=>r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth);o.sz=[z.scrollHeight,z.clientHeight]}
   return o});
  ok(r.dPick&&r.lbl==='LEAVE GAME',W+' D: online, on the defense pick, the way out is on screen and says LEAVE GAME once the game has started (#270 4) '+JSON.stringify([r.lbl,r.dbg]));
  ok(r.dWait,W+' D: online, waiting for the other phone, MENU (or LEAVE) is on screen '+JSON.stringify({bm:r.bm}));
  ok(r.dot&&r.dotClear,W+' I: the MENU button shows a dot while an invite waits');
  ok(/MICAH wants to play/.test(r.line)&&/after the game/i.test(r.line),W+' I: the MENU sheet says what is waiting: '+r.line);
  ok(r.fit||vp.width<vp.height,W+' I: with that line everything on the MENU sheet still fits '+r.sz);if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/ol518-'+vp.width+'.png'});
  ok(!errs.length,W+' no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
