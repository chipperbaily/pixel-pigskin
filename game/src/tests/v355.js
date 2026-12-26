/* v3.55 (Dec 11, 2026): account wording, league settings rows, iPad field margins and HOME labels. (SAVE TO MY ACCOUNT: v355a.js)
   usage: OLD=/path/to/v3.54/index.html NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v355.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const NEW='file:///home/claude/pp/index.html',OLD=process.env.OLD?'file://'+process.env.OLD:null;
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[5-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[5-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.55 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,url,style)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(st=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',st||'standard')}catch(e){}},style);
  await p.goto(url||NEW);await p.waitForFunction(()=>window.__pp);await sleep(250);return{p,ctx,errs}};
 const click=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return!!e},t);
 const league=async p=>{await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(150);await click(p,'NEW LEAGUE');await sleep(350);await click(p,'START LEAGUE');await sleep(2500)};
 /* 1 the e-mail keeps its case; one plain line after signing in; no leftover note after sign-out */
 {const {p,ctx,errs}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.LNK.test={uid:'u1',email:'treavormorton@gmail.com',ad:{}};pp.ACC.hi=Date.now();pp.ttlShow(true);await new Promise(r=>setTimeout(r,100));
   const home=(document.querySelector('#ttl .hsa')||{}).textContent||'';const d=document.createElement('div');d.innerHTML=pp.acRowH?pp.acRowH():'';return{home}});
  const set=await p.evaluate(async()=>{const pp=window.__pp;document.querySelector('#ttl [data-tt="set"]').click();await new Promise(r=>setTimeout(r,300));const b=[...document.querySelectorAll('button')].find(x=>/^DEVICE$/i.test(x.textContent.trim())&&x.getBoundingClientRect().width);if(b)b.click();await new Promise(r=>setTimeout(r,300));
   return(document.querySelector('.acw .spdn')||{}).textContent||''});
  ok(/^Signed in\. Your account's leagues/.test(r.home)&&!/treavor/i.test(r.home),'1: HOME: "'+r.home+'"');
  ok(/Signed in as treavormorton@gmail\.com\. Your account's leagues and playbook are back\./.test(set)&&!/\.Com/.test(set)&&!/google account|already had an ID/i.test(set),'2: SETTINGS > DEVICE: "'+set.slice(0,140)+'"');
  const st=await p.evaluate(()=>{const pp=window.__pp;pp.ACC.hi=Date.now()-60000;pp.acRefresh&&pp.acRefresh();return(document.querySelector('.acw .spdn')||{}).textContent||''});
  ok(/^Signed in as treavormorton@gmail\.com\. Leagues you save/.test(st),'3: later the steady line: "'+st.slice(0,80)+'"');
  const so=await p.evaluate(async()=>{const pp=window.__pp;pp.notice('SAVED TO YOUR ACCOUNT. CODE 72270');await pp.acSignOut();await new Promise(r=>setTimeout(r,100));pp.openMenu();pp.HOME.tab='lg';pp.renderHome();await new Promise(r=>setTimeout(r,100));return document.body.innerText});
  ok(!/SAVED TO YOUR ACCOUNT/.test(so),'4: after sign-out no leftover SAVED TO YOUR ACCOUNT');
  ok(!errs.length,'5: no page errors '+errs.slice(0,1));await ctx.close()}
 /* 2 league settings: dev rows, UPGRADE TO FULL once */
 {const {p,ctx}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,out={};for(const dev of [0,1]){if(dev)localStorage.setItem('pp_dev','1');else localStorage.removeItem('pp_dev');pp.hsSetTab('lg');await new Promise(r=>setTimeout(r,250));const t=document.getElementById('gset').innerText;
    out[dev]={def:!!document.querySelector('#gset [data-dd]'),drv:/Opponent drives/i.test(t),up:(t.match(/UPGRADE TO FULL/g)||[]).length,q:/Quarter/i.test(t),lvl:/Level/i.test(t)}}return out});
  ok(!r[0].def&&!r[0].drv&&r[0].q&&r[0].lvl,'6: with the developer switch off: no Defense, no Opponent drives; Level and Quarter stay '+JSON.stringify(r[0]));
  ok(r[1].def&&r[1].drv,'7: with it on, both show '+JSON.stringify(r[1]));
  ok(r[0].up===1,'8: UPGRADE TO FULL shows once ('+r[0].up+')');await ctx.close()}
 /* 3 CASUAL first league: 60 s quarters */
 {const {p,ctx}=await page(390,844,null,'casual');await league(p);const q=await p.evaluate(()=>window.__pp.S().qLen);ok(q===60,'9: CASUAL\'s first league has 60 s quarters ('+q+')');await ctx.close()}
 /* 4 iPad field margins */
 const field=async(W,H,url)=>{const {p,ctx}=await page(W,H,url);await league(p);await click(p,'PLAY GAME');await sleep(300);
  const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();for(let k=0;k<4000&&!(G.mode==='presnap'&&G.poss==='me');k++)pp.update(.05);const c=document.getElementById('c'),q=c.getBoundingClientRect();return{l:Math.round(q.left),r:Math.round(innerWidth-q.right),k:+(q.width/c.width).toFixed(3)}});await ctx.close();return r};
 {const a=await field(1180,820),a0=OLD?await field(1180,820,OLD):null,c=await field(1024,768),c0=OLD?await field(1024,768,OLD):null;
  console.log('   field 1180x820: '+JSON.stringify(a)+(a0?' (v3.54 '+JSON.stringify(a0)+')':'')+'; 1024x768: '+JSON.stringify(c)+(c0?' (v3.54 '+JSON.stringify(c0)+')':''));
  ok(a.l>=28&&a.r>=28,'10: at 1180x820 the field starts 28 px or more from each side');ok(!c0||c.k>=c0.k-1e-6,'11: at 1024x768 the players are no smaller than v3.54')}
 /* 5 iPad HOME 1180x820: no label wraps */
 {const {p,ctx}=await page(1180,820);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(250);
  const w=await p.evaluate(()=>[...document.querySelectorAll('#ttl .hsnav .btn')].filter(x=>x.getBoundingClientRect().width).map(x=>{const r=document.createRange();r.selectNodeContents(x);return[x.textContent,r.getClientRects().length,Math.round(x.getBoundingClientRect().width)]}));
  ok(w.length>=4&&w.every(x=>x[1]===1),'12: iPad 1180x820 HOME: no label wraps '+JSON.stringify(w));await ctx.close()}
 /* 6 phones unchanged */
 if(OLD)for(const [W,H] of [[390,844],[844,390],[667,375]]){const pos=async url=>{const {p,ctx}=await page(W,H,url);await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(250);
   const h=await p.evaluate(()=>[...document.querySelectorAll('#ttl button')].filter(x=>x.getBoundingClientRect().width).map(x=>{const r=x.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]}));
   await league(p);await click(p,'PLAY GAME');await sleep(300);const g=await p.evaluate(()=>{const c=document.getElementById('c').getBoundingClientRect();return[Math.round(c.left),Math.round(c.width),Math.round(c.top)]});await ctx.close();return JSON.stringify([h,g])};
  const a=await pos(NEW),o=await pos(OLD);ok(a===o,'13: phone '+W+'x'+H+': HOME and the field as v3.54'+(a===o?'':' '+a.slice(0,120)+' vs '+o.slice(0,120)))}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
