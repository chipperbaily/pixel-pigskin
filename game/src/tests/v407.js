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
  const r=await p.evaluate(()=>{const o={};const bk=document.getElementById('book');o.t=[...bk.querySelectorAll('button')].map(x=>x.textContent.trim());o.cards=bk.querySelectorAll('.bkc').length;o.i=bk.querySelectorAll('.bki').length;o.n=window.__pp.S().plays.length;
   const all=[...bk.querySelectorAll('[data-bal]')].find(x=>x.dataset.bal==='1');if(all)all.click();o.cardsAll=bk.querySelectorAll('.bkc').length;
   const ib=bk.querySelector('.bki');if(ib)ib.click();const bar=bk.querySelector('.bkbar');o.bar=bar?bar.innerText:'';o.barBtns=bar?[...bar.querySelectorAll('button')].map(x=>x.textContent.trim()):[];return o});
  await p.screenshot({path:'/tmp/v407_casual_book.png'});
  ok(!r.t.some(t=>/OPEN DESIGNER|RESTORE|COPY & EDIT|^EDIT$/.test(t))&&r.t.includes('STARTER')&&r.t.includes('ALL PLAYS'),'2: CASUAL OFFENSE: STARTER / ALL PLAYS tabs, no designer, restore, copy or edit ('+r.t.filter(t=>/[A-Z]{3}/.test(t)).slice(0,8).join(', ')+')');
  ok(r.cards>=8&&r.cards<=16&&r.cardsAll===r.n&&r.i===r.cards,'3: STARTER shows '+r.cards+' plays with i buttons; ALL PLAYS shows all '+r.cardsAll+' of '+r.n);
  ok(r.bar.length>3&&!r.barBtns.length,'4: the i button selects the play: its name and line, no buttons ('+r.bar.replace(/\n/g,' ').slice(0,90)+')');
  ok(!errs.length,'5: no page errors (CASUAL) '+errs.slice(0,2).join(' | '))}
 /* COACH: unchanged */
 {const{p,errs}=await page(844,390,'coach');await p.evaluate(()=>[...document.querySelectorAll('[data-tt="pb"]')].find(x=>x.getBoundingClientRect().width).click());await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const bk=document.getElementById('book');const c=bk.querySelector('.bkc');if(c)c.click();return{t:[...bk.querySelectorAll('button')].map(x=>x.textContent.trim()),i:bk.querySelectorAll('.bki').length}});
  ok(r.t.includes('OPEN DESIGNER')&&r.t.includes('RESTORE DEFAULT')&&r.t.includes('COPY & EDIT')&&r.t.includes('EDIT')&&!r.i,'6: COACH keeps OPEN DESIGNER, RESTORE DEFAULT, COPY & EDIT and EDIT')}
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
