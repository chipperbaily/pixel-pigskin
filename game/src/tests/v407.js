/* v4.07 (Dec 12, 2026) PLAYBOOK in every style + SHOW QR CODE fix (bulletin #42; sy.js, bo.js, shg.js, p1.js). usage: node v407.js
   checks: CASUAL HOME has PLAYBOOK; its OFFENSE tab is the basic view (STARTER first, ALL PLAYS tab, i buttons, no designer / restore / copy / edit); COACH keeps the full view;
   SHOW QR CODE opens a page layer with the link and the QR on an iPad (820x1180, a share sheet present) and a phone, even with another screen marked on; CLOSE and any screen change
   remove it; it never shows up on another screen. Screenshots /tmp/v407_*.png */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(w,h,sty)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await c.addInitScript(s=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);navigator.share=async()=>{throw Object.assign(new Error('x'),{name:'AbortError'})}},sty);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
  await p.evaluate(()=>{const h=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='HOME'&&x.getBoundingClientRect().width);if(h)h.click()});await p.waitForTimeout(300);return{p,errs}};   /* a new CASUAL player starts on NEW LEAGUE: go to HOME */
 const btns=p=>p.evaluate(()=>[...document.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent.trim()));
 /* CASUAL */
 {const{p,errs}=await page(844,390,'casual');const hb=await btns(p);ok(hb.includes('PLAYBOOK'),'1: CASUAL HOME shows PLAYBOOK ('+hb.join(', ')+')');
  await p.evaluate(()=>[...document.querySelectorAll('[data-tt="pb"]')].find(x=>x.getBoundingClientRect().width).click());await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const o={};const bk=document.getElementById('book');o.t=[...bk.querySelectorAll('button')].map(x=>x.textContent.trim());o.cards=bk.querySelectorAll('.bkc').length;o.i=bk.querySelectorAll('.bki').length;o.n=window.__pp.S().plays.length;o.tabs=bk.querySelectorAll('[data-bal]').length;o.bar=!!bk.querySelector('.bkbar');
   const ib=bk.querySelector('.bkc');if(ib)ib.click();const d=document.getElementById('dcip');o.win=d?d.innerText:'';o.winBtns=d?[...d.querySelectorAll('.pdwa button')].map(x=>x.textContent.trim()):[];o.pic=!!(d&&d.querySelector('canvas'));if(d)window.__pp.dciClose();return o});
  await p.screenshot({path:'/tmp/v407_casual_book.png'});
  ok(!r.t.some(t=>/OPEN DESIGNER|RESTORE|COPY & EDIT|^EDIT$/.test(t))&&!r.tabs&&!r.bar,'2: CASUAL OFFENSE: no STARTER / ALL PLAYS tabs (v4.35), no bottom bar, no designer, restore, copy or edit ('+r.t.filter(t=>/[A-Z]{3}/.test(t)).slice(0,8).join(', ')+')');
  ok(r.cards>=8&&r.cards<=16&&r.i===0,'3: the starter plays ('+r.cards+'); the whole card opens the info screen (v4.40: no i button)');
  ok(r.pic&&r.win.length>20&&!r.winBtns.some(t=>/DESIGNER|DELETE|RESTORE/.test(t)),'4: a card opens the info screen: the diagram, the words, no designer / delete / restore ('+r.winBtns.join(', ')+')');
  ok(!errs.length,'5: no page errors (CASUAL) '+errs.slice(0,2).join(' | '))}
 /* COACH */
 {const{p,errs}=await page(844,390,'coach');await p.evaluate(()=>[...document.querySelectorAll('[data-tt="pb"]')].find(x=>x.getBoundingClientRect().width).click());await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const bk=document.getElementById('book');{const s=bk.querySelector('[data-bkopt]');if(s&&s.getAttribute('aria-expanded')!=='true')s.click()}   /* v4.40: DESIGNER folds out of OPTIONS */const t=[...document.getElementById('book').querySelectorAll('button')].map(x=>x.textContent.trim());const c=document.getElementById('book').querySelector('.bkc');if(c)c.click();const d=document.getElementById('dcip');const w=d?[...d.querySelectorAll('.pdwa button')].map(x=>x.textContent.trim()):[];if(d)window.__pp.dciClose();return{t,w}});
  ok(r.t.includes('DESIGNER')&&!r.t.includes('RESTORE DEFAULT')&&!r.t.includes('COPY & EDIT')&&r.w.includes('OPEN IN DESIGNER'),'6: COACH keeps DESIGNER (v4.38: in the OFFENSE fold); a card opens the play window with OPEN IN DESIGNER (RESTORE DEFAULT is in SETTINGS, COPY in the designer)')}
 /* SHOW QR CODE */
 for(const[w,h,nm]of[[820,1180,'ipad'],[1180,820,'ipadl'],[390,844,'phone']]){const{p,errs}=await page(w,h,'casual');
  /* the iPad case: another screen is marked on behind HOME */
  await p.evaluate(()=>{const s=document.getElementById('hub');if(s)s.classList.add('on')});
  /* v4.25: HOME has no SHOW QR CODE button any more (the owner's call); the layer is still the share fallback and DEVICE > HELP's button, so a stand-in button on HOME opens it here */
  const has=await p.evaluate(()=>{if(document.querySelector('#ttl [data-shr="qr"]'))return false;const t=document.getElementById('ttl')||document.body;const add=()=>{const x=document.createElement('button');x.className='btn xs alt';x.dataset.shr='qr';x.textContent='SHOW QR CODE';t.appendChild(x)};add();window.__addQr=add;return true});
  await p.evaluate(()=>[...document.querySelectorAll('[data-shr="qr"]')].find(x=>x.getBoundingClientRect().width).click());await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const o=document.getElementById('shgo');if(!o)return{on:false};const R=o.querySelector('.shgc').getBoundingClientRect();const q=o.querySelector('.shgq svg');
   return{on:true,par:o.parentElement===document.body,vis:R.width>100&&R.top>=-1&&R.top<innerHeight,qr:!!q,link:(o.querySelector('.shgu')||{}).value}});
  await p.screenshot({path:'/tmp/v407_qr_'+nm+'.png'});
  ok(has&&r.on&&r.par&&r.vis&&r.qr&&/chipperbaily\.github\.io\/pixel-pigskin\//.test(r.link||''),`7: ${w}x${h}: SHOW QR CODE opens the layer on the page with the link and the QR`);
  await p.evaluate(()=>document.querySelector('#shgo [data-shr="x"]').click());const gone=await p.evaluate(()=>!document.getElementById('shgo'));
  await p.evaluate(()=>{if(!document.querySelector('[data-shr="qr"]'))window.__addQr();[...document.querySelectorAll('[data-shr="qr"]')].find(x=>x.getBoundingClientRect().width).click()});await p.evaluate(()=>{[...document.querySelectorAll('[data-tt="lg"]')].find(x=>x.getBoundingClientRect().width).click()});await p.waitForTimeout(300);
  const gone2=await p.evaluate(()=>!document.getElementById('shgo')&&!document.getElementById('shgc'));
  ok(gone&&gone2,`8: ${w}x${h}: CLOSE removes it; going to MY LEAGUES removes it too (it never shows on another screen)`);
  ok(!errs.length,`9: ${w}x${h}: no page errors `+errs.slice(0,2).join(' | '))}
 await b.close();console.log(`\nv407: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});
