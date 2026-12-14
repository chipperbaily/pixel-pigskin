/* v4.25 (Dec 13, 2026) DISPLAY / SOUND, a MUTE on each sound row, quiet HOME, no-cut music swaps, SHARE as a small link on HOME. usage: node v425.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 const c=await b.newContext({viewport:{width:844,height:390}});
 await c.addInitScript(()=>{window.__TITLE=1;if(!sessionStorage.getItem('init')){sessionStorage.setItem('init','1');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.sound','1')}});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));
  o.tab=pp.hsSetTabs().find(x=>x[0]==='disp')[1];
  const d=document.createElement('div');d.innerHTML=pp.hsSetBody('disp');document.body.appendChild(d);
  const cards=[...d.querySelectorAll('.stc')].map(x=>x.dataset.sg);o.first=cards[0];
  const sc=d.querySelector('.stc[data-sg="SOUND"]');o.inSound=sc?[...sc.querySelectorAll('.stw')].map(w=>w.dataset.sk).join():'';
  o.mutes=[...d.querySelectorAll('[data-vmu]')].map(x=>x.dataset.vmu).join();
  pp.volSet('crowd',60);pp.volPaint();
  const mb=d.querySelector('[data-vmu="crowd"]');mb.click();await W(100);o.m1=[pp.volGet('crowd'),mb.textContent,mb.getAttribute('aria-pressed'),d.querySelector('[data-vol="crowd"]').value].join();
  mb.click();await W(100);o.m2=[pp.volGet('crowd'),mb.textContent].join();
  pp.volSet('music',0);localStorage.removeItem('pixelPigskin.vol.music.last');d.querySelector('[data-vmu="music"]').click();o.m3=pp.volGet('music');
  d.remove();
  /* HOME: share is a small link by the version, no QR button */
  pp.ttlShow(true);await W(100);const t=document.getElementById('ttl');
  o.shr=!!t.querySelector('.hsf [data-shr="go"].hsshr');o.qr=!!t.querySelector('[data-shr="qr"]');o.big=!!t.querySelector('.shgb');
  /* music: quiet on HOME at first */
  pp.sndOut();await W(300);pp.musTick();o.home0=pp.musWant();
  pp.ttlShow&&document.getElementById('ttl').classList.remove('on');pp.show('menu');await W(50);o.menuW=pp.musWant();pp.musTick();await W(50);o.cur1=pp.MU.cur;
  t.classList.add('on');pp.musTick();o.pend=[pp.musWant(),pp.MU.cur,pp.MU.pend].join();
  return o});
 ok(r.tab==='DISPLAY / SOUND','the tab is called DISPLAY / SOUND ('+r.tab+')');
 ok(r.first==='PRESENTATION'||r.first==='SOUND','v4.31: PRESENTATION, then SOUND, are the first cards on that tab ('+r.first+')');
 ok(/snd/.test(r.inSound)&&(r.inSound.match(/vol/g)||[]).length===3,'the SOUND card holds SOUND and the three sliders ('+r.inSound+')');
 ok(r.mutes==='fx,crowd,music','a MUTE on effects, crowd and music ('+r.mutes+')');
 ok(r.m1==='0,MUTED,true,0','MUTE sets crowd to 0 and the button shows MUTED ('+r.m1+')');
 ok(r.m2==='60,MUTE','a second tap brings back the level it had ('+r.m2+')');
 ok(r.m3===35,'unmute with no saved level goes to the default ('+r.m3+')');
 ok(r.shr&&!r.qr&&!r.big,'HOME: SHARE is a small link in the version line, no QR button, no big button');
 ok(r.home0===null,'HOME is quiet on first open ('+r.home0+')');
 ok(r.menuW==='MENU'&&/^M[12]$/.test(r.cur1||''),'the menus start the music ('+r.cur1+')');
 ok(r.pend.startsWith('A,M')&&r.pend.endsWith(',A'),'back on HOME the menu tune keeps playing and A waits its turn ('+r.pend+')');
 /* the swap timing, driven directly */
 const s=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));const MU=pp.MU;const before=MU.cur;
  MU.bar=MU.P.bars-1;MU.t=window.__pp.MU.t;const tEnd=MU.t+4*MU.P.bt;pp.musTick();await W(50);for(let i=0;i<40&&MU.cur===before;i++){pp.musTick();await W(100)}
  return{before,after:MU.cur,pend:MU.pend,tEnd:Math.round(tEnd*100)/100,t0:Math.round((MU.t-MU.bar*4*MU.P.bt)*100)/100}});
 ok(s.after==='A'&&s.pend===null,'when the menu tune ends, A starts ('+s.before+' > '+s.after+')');
 ok(Math.abs(s.t0-s.tEnd)<.02,'A starts on the next downbeat, no gap and no overlap cut ('+s.tEnd+' / '+s.t0+')');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
