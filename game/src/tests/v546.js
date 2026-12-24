/* v5.46 (Dec 23, 2026) #343 RUN THIS PLAY, and START A NEW GAME in a quick game. usage: node v546.js [page]
   checks: RUN THIS PLAY (yellow, first) on the PLAYBOOK's BASIC concept screen and on a play of your own, not on CALL A PLAY's window; one tap to the line with that play;
   the three training buttons (FORMATION ›, CHANGE, BACK TO PLAYBOOK) at 44 px, clear of MENU / PLAY CALL / CHECK / the top line, at 844x390 and 667x375; FORMATION › before the
   snap (new formation, same defense and spot, not snapped); hidden while the play is live, back after it; the bar is the tips and AGAIN only; CHANGE: Formation row, defense grid,
   RUN PLAYS lines up with the new defense; BACK changes nothing; a PLAY CALL pick sticks after AGAIN; BACK TO PLAYBOOK and MENU > EXIT TRAINING ROOM land on the same info screen
   with the BASIC card's formation unchanged; a play of your own (one version: no FORMATION); START A NEW GAME ends a quick game and kicks off a fresh one (not in training). */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const PAGE=process.argv[2]||'/home/claude/pp/index.html';
const box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width&&r.height?{x:r.x,y:r.y,w:r.width,h:r.height}:null};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const [w,h] of [[844,390],[667,375]]){
  const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.ofxs',JSON.stringify({SLANTS:'EMPTY TOSSER'}))});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(w+': '+String(e)));await p.goto('file://'+PAGE);await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(400);
  const T=w+'x'+h+': ';
  const pre=()=>p.evaluate(async()=>{const pp=__pp;let g=0;while((!pp.G()||pp.G().mode!=='presnap')&&g++<300){await new Promise(r=>setTimeout(r,20));try{pp.update(.2)}catch(e){}}await new Promise(r=>setTimeout(r,80));return pp.G()&&pp.G().mode});
  const keys=()=>p.evaluate(()=>{const k=document.getElementById('trnk');const bs=k?[...k.querySelectorAll('button')]:[];const B=e=>{if(!e)return null;const r=e.getBoundingClientRect();return r.width&&r.height?{x:r.x,y:r.y,w:r.width,h:r.height}:null};
   return{on:!!k&&!k.hasAttribute('data-ctl-off'),btn:bs.map(x=>({t:x.textContent,b:B(x)})),other:['bMenu','bPlay','bChk','trnt','bMot','trnb'].map(id=>{const e=document.getElementById(id);return e&&!e.hasAttribute('data-ctl-off')?B(e):null}).filter(Boolean)}});
  const hit=(a,c2)=>a.x<c2.x+c2.w&&c2.x<a.x+a.w&&a.y<c2.y+c2.h&&c2.y<a.y+a.h;
  /* 1. HOME > PLAYBOOK > a BASIC concept */
  const r1=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));const pp=__pp;pp.newFranchise('OF',0);const lid=pp.S().id;pp.openBook();const pb=pp.UI.scr==='book';await W(300);
   const cc=document.querySelector('#book [data-bpc="SLANTS"]')||document.querySelector('#book [data-bpc]');const k=cc&&cc.dataset.bpc;if(cc)cc.click();await W(200);
   const run=document.querySelector('#dcip [data-pwrun]'),first=document.querySelector('#dcip .pdwa button');
   return{pb,lid,k,run:!!run,yellow:!!run&&!run.classList.contains('alt'),first:first===run,name:run&&run.dataset.pwrun,ofx:localStorage.getItem('pixelPigskin.ofxs')}});
  ok(r1.pb&&r1.run&&r1.yellow&&r1.first&&r1.name==='EMPTY TOSSER',T+'1: PLAYBOOK > '+r1.k+' (BASIC concept): RUN THIS PLAY is there, yellow and first');
  await p.evaluate(()=>document.querySelector('#dcip [data-pwrun]').click());const m2=await pre();
  const r2=await p.evaluate(()=>{const pp=__pp,G=pp.G(),S=pp.S();return{trn:!!G.trn,from:pp.TRN.from,play:pp.TRN.play,call:S.plays[S.call]&&S.plays[S.call].name,top:(document.getElementById('trnt')||{}).textContent||'',setup:!!document.getElementById('trno'),los:G.los,def:pp.TRN.cur,flip:pp.TRN.flip}});
  ok(m2==='presnap'&&r2.trn&&r2.from==='bk'&&r2.play===r1.name&&r2.call===r1.name&&!r2.setup&&r2.flip===false&&r2.top.includes(r1.name),T+'2: one tap to the line, no setup screen: '+r2.top);
  let k=await keys();const kb=k.btn.map(x=>x.b).filter(Boolean);
  ok(k.on&&k.btn.length===3&&/^FORMATION: .* ›$/.test(k.btn[0].t)&&k.btn[1].t==='CHANGE'&&k.btn[2].t==='BACK TO PLAYBOOK',T+'3: the three training buttons before the snap: '+k.btn.map(x=>x.t).join(' | '));
  ok(kb.length===3&&kb.every(x=>x.h>=44&&x.w>=44&&x.x>=0&&x.y>=0&&x.x+x.w<=w&&x.y+x.h<=h)&&kb.every(x=>k.other.every(o=>!hit(x,o))),T+'4: 44 px, not cut off and over no other control ('+kb.map(x=>Math.round(x.x)+','+Math.round(x.y)+' '+Math.round(x.w)+'x'+Math.round(x.h)).join('; ')+')');
  if(w===844)await p.screenshot({path:'/tmp/t343/v546-pre'+w+'.png'});
  /* 5. FORMATION › before the snap */
  const r5=await p.evaluate(async()=>{const pp=__pp,G=pp.G(),S=pp.S(),b0={play:pp.TRN.play,def:pp.TRN.cur,los:G.los,rx:G.recs.map(r=>r.x.toFixed(1)+','+r.y.toFixed(1)).join(' ')};
   document.querySelector('#trnk [data-trn="fmx"]').click();await new Promise(r=>setTimeout(r,120));
   return{b0,play:pp.TRN.play,call:S.plays[S.call]&&S.plays[S.call].name,def:pp.TRN.cur,los:G.los,mode:G.mode,rx:G.recs.map(r=>r.x.toFixed(1)+','+r.y.toFixed(1)).join(' '),ofx:localStorage.getItem('pixelPigskin.ofxs')}});
  ok(r5.play!==r5.b0.play&&r5.call===r5.play&&r5.def===r5.b0.def&&r5.los===r5.b0.los&&r5.mode==='presnap'&&r5.rx!==r5.b0.rx,T+'5: FORMATION › before the snap: '+r5.b0.play+' -> '+r5.play+', same defense and spot, not snapped, the receivers moved');
  /* 6. snap: hidden while live, back after; the bar is the tips and AGAIN */
  const r6=await p.evaluate(async()=>{const pp=__pp,G=pp.G();pp.INP.snap('pass');let live=null,t=0;for(let i=0;i<4;i++)pp.update(.033);try{pp.ctlApply&&pp.ctlApply()}catch(e){}
   const k=document.getElementById('trnk');live=!!k&&k.hasAttribute('data-ctl-off');
   while(G.mode==='live'&&t<14){pp.update(.033);t+=.033;if(G.play&&G.play.phase==='back'&&t>1.2){try{pp.INP.throw(G.recs[0])}catch(e){}}}
   await new Promise(r=>setTimeout(r,80));const bar=document.getElementById('trnb');return{live,mode:G.mode,bar:bar?[...bar.querySelectorAll('button')].map(x=>x.textContent):[]}});
  k=await keys();
  ok(r6.live&&r6.mode==='trnw'&&k.on&&k.btn.length===3&&r6.bar.join()==='AGAIN',T+'6: hidden while the play is live, back after it; the bar has '+r6.bar.join(', '));
  ok(k.btn.map(x=>x.b).filter(Boolean).every(x=>k.other.every(o=>!hit(x,o))),T+'6b: after the play the row is clear of the tips bar too');
  /* 7. CHANGE: Formation row, defense grid; BACK changes nothing; RUN PLAYS lines up with the new defense */
  const r7=await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),T0=Object.assign({},pp.TRN);document.querySelector('#trnk [data-trn="chg"]').click();await W(100);
   const o=document.getElementById('trno'),fr=o?o.querySelectorAll('[data-trn="fv"]').length:0,game=!!pp.G();document.querySelector('#trno [data-trn="dpick"]').click();await W(80);
   const grid=document.querySelectorAll('#trno .trndc').length,pics=document.querySelectorAll('#trno .trndc svg').length,first=(document.querySelector('#trno .trndc')||{}).dataset.v;
   document.querySelector('#trno [data-trn="df"][data-v="c1"]').click();await W(80);document.querySelector('#trno [data-trn="spot"][data-v="50"]').click();await W(80);
   document.querySelector('#trno [data-trn="back"]').click();await W(80);const back={def:pp.TRN.def,spot:pp.TRN.spot,open:!!document.getElementById('trno'),mode:pp.G().mode};
   document.querySelector('#trnk [data-trn="chg"]').click();await W(80);document.querySelector('#trno [data-trn="dpick"]').click();await W(60);document.querySelector('#trno [data-trn="df"][data-v="c1"]').click();await W(60);
   document.querySelector('#trno [data-trn="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<200){await W(10);pp.update(.2)}
   return{T0def:T0.def,T0spot:T0.spot,fr,game,grid,pics,first,back,def:pp.TRN.def,cur:pp.TRN.cur,ff:pp.getDEFF()[0],open:!!document.getElementById('trno'),los:pp.G().los,trn:!!pp.G().trn}});
  ok(r7.game&&r7.fr>=2&&r7.grid>=16&&r7.pics>=15&&r7.first==='RND',T+'7: CHANGE opens the setup over the game: Formation row ('+r7.fr+'), defense grid ('+r7.grid+' cards, RANDOM first)');
  ok(r7.back.def===r7.T0def&&r7.back.spot===r7.T0spot&&!r7.back.open&&r7.back.mode==='trnw',T+'8: BACK changes nothing (picked COVER 1 and MIDFIELD, then BACK: '+r7.back.def+', '+r7.back.spot+')');
  ok(r7.def==='c1'&&r7.cur==='c1'&&r7.ff==='c1'&&!r7.open&&r7.trn&&r7.los===25,T+'9: RUN PLAYS lines up with the new defense (COVER 1), same game and spot');
  /* 10. a PLAY CALL pick sticks */
  const r10=await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),S=pp.S();const bp=document.getElementById('bPlay');bp.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:1,isPrimary:true}));await W(60);bp.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:1,isPrimary:true}));bp.click();await W(250);
   const cards=[...document.querySelectorAll('#pcs [data-p]')].filter(x=>S.plays[+x.dataset.p]&&S.plays[+x.dataset.p].name!==pp.TRN.play);if(!cards.length)return{none:1,pc:pp.PC&&pp.PC.on,any:document.querySelectorAll('[data-p]').length,pcs:document.querySelectorAll('#pcs [data-p]').length,scr:pp.UI.scr,mode:pp.G().mode,bp:!!bp&&bp.getAttribute('data-ctl-off'),trno:!!document.getElementById('trno'),tp:pp.TRN.play,m:bp.dataset.m,scrOn:(document.querySelector('#app .screen.on')||{}).id,xp:pp.XP&&pp.XP.on,hp:pp.HP&&pp.HP.on,ds:!!document.querySelector('#dcip'),gpz:pp.GPZ&&pp.GPZ.on,gpl:pp.GPL&&pp.GPL.on,down:pp.G().down,bn:!!pp.G().bn};const pick=S.plays[+cards[cards.length-1].dataset.p].name;cards[cards.length-1].click();await W(120);
   const G=pp.G();pp.INP.snap(G.rn?'run':'pass');let t=0;while(G.mode==='live'&&t<14){pp.update(.033);t+=.033;if(G.play&&G.play.phase==='back'&&t>1.2){try{pp.INP.throw(G.recs[0])}catch(e){}}}
   document.querySelector('[data-trn="again"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<200){await W(10);pp.update(.2)}await W(50);
   return{pick,play:pp.TRN.play,call:S.plays[S.call]&&S.plays[S.call].name,top:(document.getElementById('trnt')||{}).textContent}});
  if(!r10.pick)console.log('DBG10',JSON.stringify(r10));ok(r10.pick&&r10.play===r10.pick&&r10.call===r10.pick&&r10.top.includes(r10.pick),T+'10: a PLAY CALL pick sticks after AGAIN: '+r10.pick);
  /* 11. BACK TO PLAYBOOK before the snap: the same info screen, the BASIC card untouched */
  const r11=await p.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('#trnk [data-trn="done"]').click();await W(250);const pp=__pp;
   const h=document.querySelector('#dcip h2');return{scr:pp.UI.scr,g:!!pp.G(),h:h&&h.textContent,sbx:pp.S()&&pp.S().sbx,lid:pp.S()&&pp.S().id,ofx:localStorage.getItem('pixelPigskin.ofxs'),trnk:!!document.getElementById('trnk')}});
  ok(r11.scr==='book'&&!r11.g&&r11.h===r1.k&&!r11.sbx&&r11.lid===r1.lid&&!r11.trnk,T+'11: BACK TO PLAYBOOK lands on the '+r11.h+' info screen, no game, the same league ('+r11.lid+')');
  ok(r11.ofx===r1.ofx,T+'12: the BASIC card\'s formation is as before ('+r11.ofx+')');
  /* 13. a play of your own: one version (no FORMATION), and MENU > EXIT TRAINING ROOM back to its screen */
  const r13=await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));document.querySelector('#dcip [data-dcic]').click();await W(80);const S=pp.S();
   const src=S.plays.find(q=>!q.run&&q.p);const mine=JSON.parse(JSON.stringify(src));mine.name='MY TEST CROSS';mine.p.forEach(s=>{s.d=(s.d||5)+1});S.plays.push(mine);
   pp.styShows&&0;localStorage.setItem('pixelPigskin.style','coach');S.ofx='ADVANCED';pp.openBook();await W(250);const i=S.plays.findIndex(q=>q.name==='MY TEST CROSS');
   const card=document.querySelector('#book [data-bpi="'+i+'"]');if(card)card.click();else pp.pdwPlay(i);await W(150);const run=document.querySelector('#dcip [data-pwrun]');if(run)run.click();
   let g=0;while((!pp.G()||pp.G().mode!=='presnap')&&g++<300){await W(10);try{pp.update(.2)}catch(e){}}await W(80);
   const ks=[...document.querySelectorAll('#trnk button')].map(x=>x.textContent),top=(document.getElementById('trnt')||{}).textContent,call=pp.S().plays[pp.S().call]&&pp.S().plays[pp.S().call].name;
   pp.xpOpen(true);await W(120);const xp=[...document.querySelectorAll('#xp [data-xp]')].map(x=>x.dataset.xp);const y=document.querySelector('#xp [data-xp="yes"]');if(y)y.click();await W(250);
   const h=document.querySelector('#dcip h2');return{card:!!card,run:!!run,ks,top,call,xp,scr:pp.UI.scr,g:!!pp.G(),h:h&&h.textContent}});
  ok(r13.run&&r13.call==='MY TEST CROSS'&&r13.ks.join('|')==='CHANGE|BACK TO PLAYBOOK',T+'13: a play of your own runs; one version, so no FORMATION ('+r13.ks.join(' | ')+')');
  ok(!r13.xp.includes('restart')&&r13.scr==='book'&&!r13.g&&r13.h==='MY TEST CROSS',T+'14: MENU > EXIT TRAINING ROOM lands on MY TEST CROSS\'s info screen (no START A NEW GAME in training)');
  /* 15. not on CALL A PLAY's window: in a game the info screen has no RUN THIS PLAY (checked in 16's game) */
  await p.evaluate(()=>{try{document.querySelector('#dcip [data-dcic]').click()}catch(e){};const S=__pp.S();const i=S.plays.findIndex(q=>q.name==='MY TEST CROSS');if(i>=0)S.plays.splice(i,1);localStorage.setItem('pixelPigskin.style','standard');S.ofx='BASIC'});
  if(w===844){
   /* 16. a quick game: START A NEW GAME */
   const r16=await p.evaluate(async()=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.HOME.tab='ex';pp.renderHome();await W(300);document.querySelector('[data-xh="go"]').click();
    let g=0;while((!pp.G()||pp.G().mode!=='presnap')&&g++<600){await W(10);const G=pp.G();try{if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(G&&G.bn)G.bn.left=0;pp.update(.2)}catch(e){}}
    const G0=pp.G();G0.me=7;const opp=G0.opp&&G0.opp.name;
    pp.pdwPlay(0);await W(100);const runIn=!!document.querySelector('#dcip [data-pwrun]');try{document.querySelector('#dcip [data-dcic]').click()}catch(e){}
    pp.xpOpen(true);await W(120);const xp=[...document.querySelectorAll('#xp [data-xp]')].map(x=>x.textContent+'='+x.dataset.xp);const rb=document.querySelector('#xp [data-xp="restart"]');if(!rb)return{runIn,xp,dbg:JSON.stringify({exh:G0.exh,EXH:!!pp.getEXH(),o:!!(pp.getEXH()&&pp.getEXH().o),can:pp.xpCanRestart(),mode:G0.mode,rk:G0.rk,daily:G0.daily,tut:G0.tut})};rb.click();await W(80);
    const ask=(document.querySelector('#xp h1')||{}).textContent;document.querySelector('#xp [data-xp="rstyes"]').click();await W(300);
    const G1=pp.G();return{runIn,xp,ask,newG:!!G1&&G1!==G0,me:G1&&G1.me,op:G1&&G1.op,opp2:G1&&G1.opp&&G1.opp.name,opp,exh:G1&&G1.exh,clock:G1&&G1.clock,qLen:G1&&G1.qLen,xpOn:!!document.querySelector('#xp.on')}});
   if(r16.dbg)console.log('DBG',r16.dbg,r16.xp.join());ok(!r16.runIn,'15: CALL A PLAY\'s window in a game has no RUN THIS PLAY');
   ok(r16.xp.some(x=>/START A NEW GAME=restart/.test(x))&&r16.xp.some(x=>/LEAVE=yes/.test(x))&&r16.ask==='START A NEW GAME?',T+'16: a quick game\'s LEAVE panel: '+r16.xp.join(', ')+'; then asks '+r16.ask);
   ok(r16.newG&&r16.me===0&&r16.op===0&&r16.opp2===r16.opp&&r16.exh&&r16.clock===r16.qLen*4&&!r16.xpOn,T+'17: YES, NEW GAME: a fresh game against '+r16.opp2+', 0-0, full clock');}
  await c.close()}
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' / '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL OK '+n);process.exit(fails?1:0)})();
