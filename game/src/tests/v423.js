/* v4.23 (Dec 12, 2026) OFFLINE / ONLINE STATES (bulletin #72; net.js). usage: node v423.js
   checks: online = no tag and the online-only buttons work; the browser offline = an OFFLINE tag on menus (not on the game screen) and PLAY A FRIEND greyed with
   "Needs internet" and a tap that does nothing but say so; a failing call to our server while the phone says online also counts as offline, and the next answer brings it
   back; back online = tag gone, buttons back; the cloud copy line and the offline recap words; play itself works offline; no page errors. */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__NETTEST=1;window.__PARKOFF=true});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{window.__pp.newFranchise('NET',0);window.__pp.openExh();window.__hits=0;const add=()=>{if(!document.getElementById('tbn')){document.getElementById('exh').insertAdjacentHTML('beforeend','<button id="tbn" class="btn alt" data-xh="ol">ONLINE: PLAY A FRIEND</button>')}};add();window.__add=add;document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tbn'))window.__hits++})});await p.waitForTimeout(300);   /* the same data-xh="ol" button the home EXHIBITION tab has */
 const s0=await p.evaluate(()=>{window.__add();const b=document.querySelector('[data-xh="ol"]');window.__pp.netPaint();return{btn:!!b,grey:b&&b.classList.contains('netx'),tag:document.getElementById('nett').classList.contains('on')}});
 ok(s0.btn&&!s0.grey&&!s0.tag,'online: no tag, PLAY A FRIEND is normal');
 await c.setOffline(true);await p.waitForTimeout(1000);
 const s1=await p.evaluate(async()=>{const pp=window.__pp,b=document.querySelector('[data-xh="ol"]'),o={};o.off=pp.netOff();o.tag=document.getElementById('nett').classList.contains('on');o.txt=document.getElementById('nett').textContent;
  o.grey=b.classList.contains('netx')&&b.getAttribute('aria-disabled')==='true'&&b.title==='Needs internet';const scr0=pp.UIX().scr;b.click();await new Promise(r=>setTimeout(r,200));o.stay=pp.UIX().scr===scr0&&window.__hits===0;
  o.note=(document.body.textContent||'').toUpperCase().includes('NEEDS INTERNET');return o});
 ok(s1.off&&s1.tag&&/OFFLINE/.test(s1.txt),'offline: the OFFLINE tag on the menu ('+s1.txt+')');
 ok(s1.grey,'PLAY A FRIEND is greyed: aria-disabled, "Needs internet"');
 ok(s1.stay&&s1.note,'a tap on it does nothing but say NEEDS INTERNET');
 /* play works offline, and the tag is not on the game screen */
 const s2=await p.evaluate(async()=>{const pp=window.__pp;document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await new Promise(r=>setTimeout(r,900));
  return{mode:pp.G().mode,tag:document.getElementById('nett').classList.contains('on')}});
 ok(s2.mode==='presnap'&&!s2.tag,'offline: a game starts and plays; no tag on the game screen');
 await c.setOffline(false);await p.waitForTimeout(1000);
 const s3=await p.evaluate(()=>{const pp=window.__pp;pp.openExh();window.__add();pp.netPaint();const b=document.querySelector('[data-xh="ol"]');return{off:pp.netOff(),grey:b.classList.contains('netx'),tag:document.getElementById('nett').classList.contains('on')}});
 ok(!s3.off&&!s3.grey&&!s3.tag,'back online: tag gone, the button back');
 /* a failing call to our server while the phone says online */
 await p.route('https://firestore.googleapis.com/**',r=>r.abort('internetdisconnected'));
 const s4=await p.evaluate(async()=>{const pp=window.__pp;try{await fetch('https://firestore.googleapis.com/v1/x')}catch(e){}await new Promise(r=>setTimeout(r,900));return{online:navigator.onLine,off:pp.netOff(),tag:document.getElementById('nett').classList.contains('on')}});
 ok(s4.online&&s4.off&&s4.tag,'a failed call to our server counts as offline even when the phone says online');
 await p.unroute('https://firestore.googleapis.com/**');await p.route('https://firestore.googleapis.com/**',r=>r.fulfill({status:200,body:'{}'}));
 const s5=await p.evaluate(async()=>{const pp=window.__pp;try{await fetch('https://firestore.googleapis.com/v1/x')}catch(e){}return pp.netOff()});
 ok(s5===false,'the next answer from the server brings it back');
 await p.route('https://fonts.example.com/**',r=>r.abort());const s6=await p.evaluate(async()=>{try{await fetch('https://fonts.example.com/a.css')}catch(e){}return window.__pp.netOff()});
 ok(s6===false,'a failed call to someone else (a font, a CDN) does not count');
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(src.includes("Will sync when you're back online")&&/'Offline recap'|'OFFLINE RECAP'/.test(src),'the cloud copy line and the OFFLINE RECAP words are in');
 const sel=await p.evaluate(()=>window.__pp.NET_SEL);ok(['data-xh="ol"','data-ln="join"','data-hs="acsv"','data-ac="in"','data-da="go"','data-shr="go"'].every(x=>sel.includes(x)),'the online-only list: PLAY A FRIEND, JOIN, MOVE TO MY ACCOUNT, sign-in, delete account, share the game');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
