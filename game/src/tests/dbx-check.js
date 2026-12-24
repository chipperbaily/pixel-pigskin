/* v4.91 (#206 A) DOWN BOX: CASUAL shows the box over the line of scrimmage, off the field, with the stakes; a routine result becomes one big word
   that slides into it; STANDARD shows none of it and keeps its corner label. v4.92 (#206 B): the between-play beat (CASUAL), skippable with a tap. usage: node dbx-check.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const[sty,vp]of[['casual',{width:844,height:390}],['casual',{width:1180,height:820}],['standard',{width:844,height:390}]]){const W=sty+' '+vp.width+'x'+vp.height;
  const c=await b.newContext({viewport:vp});await c.addInitScript(s=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);window.__TITLE=1},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap')return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;await new Promise(r=>setTimeout(r,100))}});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const e=document.getElementById('dbox'),cv=document.getElementById('c'),gd=document.getElementById('ghdd');const on=!!e&&!e.hidden;if(!on)return{on,dd:getComputedStyle(gd).display};
   const R=e.getBoundingClientRect(),C=cv.getBoundingClientRect(),G=window.__pp.G();const X=C.left+window.__pp.sx(G.los)*C.width/cv.width;
   return{on,dd:getComputedStyle(gd).display,txt:e.textContent,offField:R.bottom<=C.top+1,overLos:X>=R.left-2&&X<=R.right+2||R.left<=6||R.right>=innerWidth-6,inBar:R.bottom<=parseFloat(getComputedStyle(document.getElementById('app')).getPropertyValue('--bh'))+1&&R.right>=innerWidth-60}});
  if(sty==='casual'){   /* v5.17 (#253 1): in-game SETTINGS covers the box (it drew over the SETTINGS title) */
   const cov=await p.evaluate(async()=>{const pp=window.__pp;pp.openSet();await new Promise(r=>setTimeout(r,300));const e=document.getElementById('dbox');const h=!e||e.hidden;pp.show(null);await new Promise(r=>setTimeout(r,300));const e2=document.getElementById('dbox');return{h,back:!!e2&&!e2.hidden}});
   ok(cov.h&&cov.back,W+' 1b: the DOWN BOX hides under in-game SETTINGS and comes back after '+JSON.stringify(cov));}
  if(sty==='casual'){ok(r.on&&/1ST & 10/.test(r.txt)&&/OWN \d+/.test(r.txt)&&/Q\d/.test(r.txt),W+' 1: the DOWN BOX shows down, spot and clock '+JSON.stringify(r));ok(r.offField,W+' 2: it sits off the field (above the canvas)');ok(r.inBar,W+' 3: it sits in the top bar, at the right (v5.58 #389, owner\'s pick B; it stood over the line of scrimmage before)');ok(r.dd==='none',W+' 4: the corner down label is gone')}
  else{ok(!r.on&&r.dd!=='none',W+' 1: STANDARD: no DOWN BOX, the corner label stays '+JSON.stringify(r));
   await p.evaluate(()=>{const pp=window.__pp,L=pp.gpItems(),it=L.find(x=>/^RUN/.test(x[0]))||L.find(x=>/^PASS/.test(x[0]));it&&it[1]()});let ps=false;for(let i=0;i<200&&!ps;i++){ps=await p.evaluate(()=>{const G=window.__pp.G();if(G.bn)G.bn.left=0;if(G.mode==='dcall'){try{document.querySelector('#dcs .dcbar [data-dc=go]').click()}catch(e){}}return G.mode==='presnap'});if(!ps)await p.waitForTimeout(50)}
   ok(ps&&!(await p.evaluate(()=>!!window.__pp.BEAT.on)),W+' 2: STANDARD: no between-play beat');
   ok(await p.evaluate(()=>document.getElementById('bRun').getAttribute('data-ctl-off')!==null),W+' 3: STANDARD: no RUN button')
   /* v5.02 (#215 3): the defense pick cards' drawing fills the card's width (it was a fixed height, about half the width) */
   await p.evaluate(()=>window.__pp.dcAsk(null));let dc=null;
   for(let i=0;i<40&&!dc;i++){dc=await p.evaluate(()=>{const cs=[...document.querySelectorAll('#dcs .btn.dcc')].filter(e=>e.offsetWidth&&e.querySelector('.dcpic svg'));if(!cs.length)return null;
     return cs.map(e=>{const s=e.querySelector('.dcpic svg').getBoundingClientRect(),r=e.getBoundingClientRect(),cst=getComputedStyle(e);return +(s.width/(r.width-parseFloat(cst.paddingLeft)-parseFloat(cst.paddingRight)-parseFloat(cst.borderLeftWidth)*2)).toFixed(2)})});if(!dc)await p.waitForTimeout(50)}
   ok(dc&&Math.min(...dc)>=.95,W+' 14: defense pick cards: the drawing fills the card width '+JSON.stringify(dc));
   /* v5.06 (owner: 'click and have a button to go'): the tapped card shows its own CALL IT, on screen, and it calls that defense */
   {const gv=await p.evaluate(async()=>{const e=document.getElementById('dcs');const vis=g=>{if(!g)return false;const q=g.getBoundingClientRect();const x=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return q.height>0&&q.top>=0&&q.bottom<=innerHeight+1&&g.contains(x)};
     e.scrollTop=0;await new Promise(r=>setTimeout(r,50));const shown0=[...e.querySelectorAll('.dcgo2')].filter(g=>g.offsetWidth).length,autoGo=vis(e.querySelector('.dcxa .dcgo2'));
     const cs=[...e.querySelectorAll('.dcx>.btn.dcc')],m=cs[Math.floor(cs.length/2)];m.scrollIntoView({block:'center'});m.click();await new Promise(r=>setTimeout(r,80));
     const g=m.parentElement.querySelector('.dcgo2'),shown=[...e.querySelectorAll('.dcgo2')].filter(g=>g.offsetWidth).length,v=vis(g),id=m.dataset.dc;g.click();await new Promise(r=>setTimeout(r,80));
     const r={shown0,autoGo,shown,v,id,called:window.__pp.G().dcLast||null,on:window.__pp.DC.on};window.__pp.dcAsk(null);await new Promise(r=>setTimeout(r,200));return r});
    ok(gv.shown0===1&&gv.autoGo&&gv.shown===1&&gv.v&&!gv.on,W+' 16: defense pick: the tapped card shows its own CALL IT, on screen, and it calls '+JSON.stringify(gv))}
   for(const v of[{width:1180,height:820},{width:844,height:500}]){await p.setViewportSize(v);await p.waitForTimeout(250);
    const d2=await p.evaluate(()=>[...document.querySelectorAll('#dcs .btn.dcc')].filter(e=>e.offsetWidth&&e.querySelector('.dcpic svg')).map(e=>{const s=e.querySelector('.dcpic svg').getBoundingClientRect(),r=e.getBoundingClientRect(),cst=getComputedStyle(e);return +(s.width/(r.width-parseFloat(cst.paddingLeft)-parseFloat(cst.paddingRight)-parseFloat(cst.borderLeftWidth)*2)).toFixed(2)}));
    ok(d2.length&&Math.min(...d2)>=.95,W+' 14: and at '+v.width+'x'+v.height+' '+JSON.stringify(d2))}
   await p.setViewportSize(vp)}
  if(sty==='casual'&&vp.width===844){
   const s=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.down=4;G.los=85;G.fd=100;pp.dbxTick();const e=document.getElementById('dbox');return{cls:e.className,txt:e.textContent}});
   ok(/d4/.test(s.cls)&&/rz/.test(s.cls)&&/GOAL/.test(s.txt)&&/RED ZONE/.test(s.txt),W+' 5: 4th & GOAL in the red zone: orange, RED ZONE, GOAL '+JSON.stringify(s));
   await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.down=1;G.los=25;G.fd=35;pp.setPresnap()});await p.waitForTimeout(200);
   const w=await p.evaluate(()=>['FIRST DOWN! SMITH','SACKED! -6 YDS','INCOMPLETE','JONES +7','JONES -2'].map(t=>window.__pp.dbxWord(t)[0]));ok(JSON.stringify(w)===JSON.stringify(['FIRST DOWN!','SACK −6','INCOMPLETE','+7','−2']),W+' 6: result words '+JSON.stringify(w));
   await p.evaluate(()=>{const pp=window.__pp,L=pp.gpItems(),it=L.find(x=>/^RUN/.test(x[0]))||L.find(x=>/^PASS/.test(x[0]));it&&it[1]()});
   let seen=null;for(let i=0;i<80&&!seen;i++){seen=await p.evaluate(()=>{const e=document.getElementById('dres'),G=window.__pp.G();return e&&e.classList.contains('on')&&G.bn&&G.bn.slide?e.textContent:null});if(!seen)await p.waitForTimeout(100)}
   ok(!!seen,W+' 7: the result shows as one big word at the spot ('+seen+')');
   /* v5.02 (#215 1): the in-game REPLAY hides the DOWN BOX */
   {await p.waitForTimeout(1700);const rr=await p.evaluate(()=>{const pp=window.__pp;pp.rplOpen();pp.dbxTick();const on=!!pp.HL.rp,box=!document.getElementById('dbox').hidden;pp.rplClose();pp.dbxTick();return{on,box,after:!document.getElementById('dbox').hidden}});
    ok(rr.on&&!rr.box,W+' 15: REPLAY: the DOWN BOX is hidden while it plays '+JSON.stringify(rr))}
   await p.waitForTimeout(1600);const z=await p.evaluate(()=>{const e=document.getElementById('dres');return{gone:!e.classList.contains('on'),box:document.getElementById('dbox').textContent}});ok(z.gone,W+' 8: then it has slid into the box and the box shows the next down ('+z.box+')')
   /* v4.92 (#206 B): the between-play beat */
   await p.evaluate(()=>{const pp=window.__pp,L=pp.gpItems(),it=L.find(x=>/^RUN/.test(x[0]))||L.find(x=>/^PASS/.test(x[0]));it&&it[1]()});
   let bt=false;for(let i=0;i<200&&!bt;i++){bt=await p.evaluate(()=>{const G=window.__pp.G();if(G.bn&&!G.bn.slide)G.bn.left=0;return G.mode==='presnap'&&!!window.__pp.BEAT.on});if(!bt)await p.waitForTimeout(50)}
   ok(bt,W+' 9: after the play the players jog back and walk up (the beat runs at the snap)');
   const sk=await p.evaluate(()=>{const c=document.getElementById('c'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.left+20,clientY:r.top+20}));const G=window.__pp.G();return{beat:!!window.__pp.BEAT.on,mode:G.mode}});
   ok(!sk.beat&&sk.mode==='presnap',W+' 10: a tap skips the beat and does nothing else '+JSON.stringify(sk));
   /* v4.98 (#206 E): impact words */
   if(vp.width===844){const im=await p.evaluate(()=>{const pp=window.__pp;pp.IMP.gain=24;const w=pp.dbxWord('SMITH +24');pp.IMP.gain=6;const w2=pp.dbxWord('SMITH +6');const n0=JSON.stringify(pp.MQ.q).length;pp.moment('CALLOUT','SACK!',{x:30,y:20,c:'#f00'});const n1=JSON.stringify(pp.MQ.q).length;pp.moment('CALLOUT','INTERCEPTED!',{x:30,y:20,c:'#f00'});const e=document.getElementById('dimp');return{w,w2,sackSkipped:n0===n1,int:!!e&&e.classList.contains('on')&&e.textContent}});
    ok(im.w[0]==='BIG GAIN +24'&&im.w2[0]==='+6',W+' 13: a 20+ yard gain reads BIG GAIN +24 in the result word ('+im.w2[0]+' for 6)');ok(im.sackSkipped,W+' 13: no small SACK! pop (the result word says it)');ok(im.int==='INTERCEPTED!',W+' 13: INTERCEPTED! big at the catch');
    await p.waitForTimeout(1200);ok(await p.evaluate(()=>!document.getElementById('dimp').classList.contains('on')),W+' 13: and gone after about 1 s')}
   /* v4.93 (#206 C): one target + RUN button */
   const rb=await p.evaluate(()=>{const pp=window.__pp,e=document.getElementById('bRun');return{rb:pp.rbBack(),rn:!!pp.G().rn,off:e.getAttribute('data-ctl-off')}});
   if(rb.rb&&!rb.rn){ok(rb.off===null,W+' 11: RUN shows beside PLAY CALL '+JSON.stringify(rb));await p.click('#bRun');await p.waitForTimeout(200);const t=await p.evaluate(()=>{const G=window.__pp.G();return[G.mode,G.play&&G.play.type]});ok(t[0]==='live'&&t[1]==='run',W+' 12: one tap on RUN snaps a run '+JSON.stringify(t))}
   else ok(rb.off!==null,W+' 11: no RB in the backfield (or a run play called): RUN is hidden '+JSON.stringify(rb))}
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
