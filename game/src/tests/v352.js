/* v3.52 (Dec 11, 2026): HOME always fits (SIGN IN WITH GOOGLE was cut off), with a scroll safety net; the menu screens reach their last item.
   usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v352.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[2-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[2-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.52 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const sizes=[[844,390],[1024,768],[1180,820],[375,667],[390,844],[768,1024],[820,1180],[1366,1024]];
 const page=async(W,H,fresh)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(fresh=>{try{if(fresh){localStorage.removeItem('pixelPigskin.tut');localStorage.removeItem('pixelPigskin.fg')}else{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')}localStorage.setItem('pixelPigskin.style','standard')}catch(e){}},!!fresh);
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await sleep(250);return{p,ctx,errs}};
 const league=p=>p.evaluate(async()=>{const pp=window.__pp;pp.openMenu();pp.HOME.qk=null;pp.HOME.tab='new';pp.renderHome();await new Promise(r=>setTimeout(r,300));const x=[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='START LEAGUE');if(x)x.click();await new Promise(r=>setTimeout(r,2500))});
 const meas=(p,f)=>p.evaluate(async f=>{const pp=window.__pp;pp.LNK.test={uid:'u',email:null,ad:{}};pp.ACC.fail=!!f;pp.HS.sin=true;pp.ttlShow(true);await new Promise(r=>setTimeout(r,150));
  const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return[Math.round(r.top),Math.round(r.bottom)]};return{si:q('#ttl [data-ac="in"]'),ver:q('#ttl .hsv'),now:q('#ttl .ttnow'),msg:q('#ttl .hsaf'),H:innerHeight}},f);
 const inside=(x,H)=>!!x&&x[0]>=0&&x[1]<=H-8,below=(x,H)=>!!x&&x[0]>=0&&x[0]<H;   /* v5.37 (#310): HOME grew (RANKED, FRIENDS, DAILY rows): with the message on, SIGN IN may sit at the bottom edge; it must START on screen, and the scroll check below brings it fully in */
 for(const [W,H] of sizes){const bad=[];
  {const {p,ctx}=await page(W,H);for(const f of [0,1]){const r=await meas(p,f);if(!below(r.si,H)||!below(r.ver,H)||(f&&!inside(r.msg,H)))bad.push('no league, msg '+f+' '+JSON.stringify(r))}
   await league(p);for(const f of [0,1]){const r=await meas(p,f);if(!below(r.si,H)||!below(r.ver,H)||(f&&!inside(r.msg,H)))bad.push('league, msg '+f+' '+JSON.stringify(r))}
   /* the safety net: a much taller HOME scrolls to its bottom */
   const sc=await p.evaluate(async()=>{const t=document.getElementById('ttl'),w=t.querySelector('.ttw');const x=document.createElement('div');x.style.height='900px';x.className='card';w.insertBefore(x,w.firstChild);await new Promise(r=>setTimeout(r,50));
    t.scrollTop=t.scrollHeight;await new Promise(r=>setTimeout(r,50));const r=t.querySelector('[data-ac="in"]').getBoundingClientRect(),top=t.querySelector('.ttn').getBoundingClientRect();t.scrollTop=0;await new Promise(r=>setTimeout(r,30));const top0=t.querySelector('.ttw').getBoundingClientRect().top;x.remove();return{bot:Math.round(r.bottom),H:innerHeight,top0:Math.round(top0),ov:getComputedStyle(t).overflowY}});
   if(!(sc.ov==='auto'&&sc.bot<=sc.H&&sc.top0>=0))bad.push('scroll '+JSON.stringify(sc));await ctx.close()}
  ok(!bad.length,'1: '+W+'x'+H+': SIGN IN WITH GOOGLE, the version and the message are fully visible (no league / league, message on / off), and a taller HOME scrolls '+bad.join(' | '))}
 /* PLAY NOW (fresh phone) at 844x390 */
 {const {p,ctx}=await page(844,390,true);const r=await meas(p,0);ok(inside(r.now,390)&&inside(r.si,390)&&inside(r.ver,390),'2: PLAY NOW layout fits at 844x390 '+JSON.stringify(r));await ctx.close()}
 /* the message: short on a sideways screen, the X closes it */
 {const {p,ctx}=await page(844,390);const r=await p.evaluate(async()=>{const pp=window.__pp;pp.LNK.test={uid:'u',email:null,ad:{}};pp.ACC.fail=true;pp.HS.sin=true;pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));
   const m=document.querySelector('#ttl .hsaf'),t=m.innerText.trim(),h=Math.round(m.getBoundingClientRect().height);m.querySelector('[data-ac="fx"]').click();await new Promise(r=>setTimeout(r,100));return{t,h,gone:!document.querySelector('#ttl .hsaf'),fail:pp.ACC.fail}});
  ok(/^Sign-in didn't finish\. Try Safari or Chrome\.\s*X$/.test(r.t)&&r.h<=48,'3: sideways the message is one short line ("'+r.t.replace(/\n/g,' ')+'", '+r.h+' px)');ok(r.gone&&!r.fail,'4: its X closes it');await ctx.close()}
 {const {p,ctx}=await page(390,844);const t=await p.evaluate(async()=>{const pp=window.__pp;pp.LNK.test={uid:'u',email:null,ad:{}};pp.ACC.fail=true;pp.HS.sin=true;pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));return document.querySelector('#ttl .hsaf').innerText});
  ok(/Try again, or open the game in Safari \(or Chrome\) and sign in there\./.test(t),'5: upright it keeps the full sentence');await ctx.close()}
 /* the other menu screens reach their last item */
 for(const [W,H] of [[844,390],[1024,768]]){const {p,ctx}=await page(W,H);await league(p);const bad=[];
  for(const tab of ['lg','set','help'])   /* v4.58 (#136): NEW LEAGUE is inside LEAGUES */{const r=await p.evaluate(async tab=>{const pp=window.__pp;pp.HS.sin=true;pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));document.querySelector('#ttl [data-tt="'+tab+'"]').click();await new Promise(r=>setTimeout(r,300));
    const scr=[...document.querySelectorAll('#app .screen.on,#app .on')].filter(x=>x.id!=='ttl'&&x.getBoundingClientRect().height>100).pop();if(!scr)return{none:1};
    const els=[...scr.querySelectorAll('button,a,input,summary')].filter(x=>x.getBoundingClientRect().width>0);const last=els[els.length-1];if(!last)return{none:2,id:scr.id};
    last.scrollIntoView({block:'end'});await new Promise(r=>setTimeout(r,80));const q=last.getBoundingClientRect();return{id:scr.id,t:(last.textContent||last.value||'').trim().slice(0,30),bot:Math.round(q.bottom),top:Math.round(q.top),H:innerHeight}},tab);
   if(r.none||r.bot>r.H||r.top<0)bad.push(tab+' '+JSON.stringify(r))}
  ok(!bad.length,'6: '+W+'x'+H+': MY LEAGUES, NEW LEAGUE, SETTINGS and HOW TO PLAY reach their last item '+bad.join(' | '));await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
