/* v4.31 (Dec 13, 2026, bulletin #78) HOME shows your team, one naming pass, PRESENTATION FULL / QUICK / CUSTOM. usage: node v431.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const page=async(w,h,init)=>{const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(init||(()=>{window.__TITLE=1;localStorage.setItem('pixelPigskin.tut','1')}));const p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return p};
 for(const [w,h] of [[844,390],[390,844],[1180,820]]){const p=await page(w,h);await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('IRON SHARKS',0);pp.ttlShow(true)});await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const t=document.getElementById('ttl'),f=t.querySelector('.fotl'),fr=f&&f.getBoundingClientRect(),c=t.querySelector('.hsk .btn'),cr=c&&c.getBoundingClientRect(),bs=[...t.querySelectorAll('.ttb .btn')].map(x=>x.getBoundingClientRect());
   return{strip:fr?[Math.round(fr.width),Math.round(fr.height)]:null,cont:cr?Math.round(cr.height):0,small:Math.max(...bs.map(x=>x.height)),fits:Math.max(...bs.map(x=>x.bottom))<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth}});
  ok(r.strip&&r.strip[1]>=40&&r.cont>=r.small&&r.fits,'HOME '+w+'x'+h+': team strip '+r.strip+', CONTINUE '+r.cont+' px, the other buttons up to '+r.small+' px, nothing off screen')}
 {const src=require('fs').readFileSync('/home/claude/pp/index.html','utf8');ok(/Level: '\+hsFirstLv\(\)\+' \(first game\)/.test(src)&&/const hsFirstLv=\(\)=>\{try\{const d=Math\.round\(XH\.diff\|\|5\);return lvName\(Math\.max\(1,d-\(d<=5\?2:1\)\)\)/.test(src),'PLAY NOW names the level it really plays at, in the league screen\'s words (AMATEUR at the default 5)')}
 const src=require('fs').readFileSync('/home/claude/pp/index.html','utf8');
 ok(!/BASIC 16'/.test(src)&&!/'BASIC '\+DEF_BASIC\.length\]/.test(src)&&/BASIC: 16 CONCEPT CARDS/i.test(src),'playbook levels: SIMPLE / BASIC / ADVANCED, counts in the i');
 ok(/\['exh','EXHIB\.','EXHIBITION','vs'\]/.test(src)&&/<span class="s">\$\{s\}<\/span>/.test(src)&&!/class="scn"/.test(src),'rail labels in caps (EXHIB. on the phone rail, EXHIBITION on the iPad sidebar); no screen-name link in the header');
 ok(/role:s\?'OPPONENT':'YOUR TEAM'/.test(src),'exhibition pickers: YOUR TEAM / OPPONENT, the same words as a league');
 /* PRESENTATION */
 {const p=await page(844,390);const r=await p.evaluate(()=>{const pp=window.__pp,o={};const d=document.createElement('div');document.body.appendChild(d);
   const draw=()=>{d.innerHTML=pp.hsSetBody('disp');return[...d.querySelectorAll('.stc')][0]};let c=draw();o.first=c.dataset.sg;o.mode=localStorage.getItem('pixelPigskin.pres');
   const vis=()=>[...d.querySelectorAll('.stw')].filter(w=>['pcam','pv','shw','ngt','fx'].includes(w.dataset.sk)&&getComputedStyle(w).display!=='none').length;o.full=vis();
   d.querySelector('[data-pres="custom"]').click();o.custom=vis();d.querySelector('[data-pres="quick"]').click();o.quick=vis();o.q=[pp.pgsWant?'':'',localStorage.getItem('pixelPigskin.pres')];return o});
  ok(r.first==='PRESENTATION'&&r.mode==='full','PRESENTATION is the first card, default FULL');ok(r.full===0&&r.custom>=4&&r.quick===0,'CUSTOM shows the rows, FULL and QUICK hide them ('+[r.full,r.custom,r.quick]+')')}
 {const p=await page(844,390,()=>{window.__TITLE=1;window.__SHOWS=1;localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.pres','quick');localStorage.setItem('pixelPigskin.parkview',JSON.stringify({v:1,on:1}))});
  const r=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('Q',0);pp.openExh();document.querySelector('[data-ex="go"]').click();return{shows:pp.pgsWant(),park:pp.parkWant?pp.parkWant():'na'}});ok(r.shows===false&&r.park===false,'QUICK: no pregame show and no park shots ('+JSON.stringify(r)+')')}
 {const p=await page(844,390,()=>{window.__TITLE=1;localStorage.setItem('pixelPigskin.shows','0')});const m=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=window.__pp.hsSetBody('disp');return localStorage.getItem('pixelPigskin.pres')});ok(m==='custom','an old device with SHOW OFF starts on CUSTOM ('+m+')')}
 {const p=await page(844,390,()=>{window.__TITLE=1;localStorage.setItem('pixelPigskin.style','casual')});const k=await p.evaluate(()=>{const d=document.createElement('div');d.innerHTML=window.__pp.hsSetBody('disp');return[...d.querySelectorAll('[data-pres]')].map(x=>x.dataset.pres).join()});ok(k==='full,quick','CASUAL sees FULL / QUICK only ('+k+')')}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
