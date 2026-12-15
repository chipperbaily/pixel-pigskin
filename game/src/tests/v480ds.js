/* v4.81 (#186): the designer and the defense pick.
   1 the designer's field shows in the light theme (its screen #pd is see-through); 2 its panel is paper in light, "WR 1" on one line;
   3 the hint is readable (4.5:1 or better); 4 BACK returns to the play's info screen it came from;
   5 defense cards are field-green pictures; 6 the defense (i) from the pick is the full info screen, CLOSE never yellow. */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const lum=c=>{const v=c.match(/[\d.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const page=async(style)=>{const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(s=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);localStorage.setItem('pixelPigskin.theme','{"v":1,"t":"light"}')},style);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);return p};
 {const p=await page('coach');
  const r=await p.evaluate(async()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.hmPlay(pp.S().id);pp.openBook();await new Promise(r=>setTimeout(r,300));
   const card=document.querySelector('#book [data-bpi]');card.click();await new Promise(r=>setTimeout(r,300));const ds=document.querySelector('.dcip [data-pw="ds"]');if(!ds)return{err:'no OPEN IN DESIGNER'};ds.click();await new Promise(r=>setTimeout(r,500));
   const pd=document.getElementById('pd'),pdp=document.getElementById('pdp'),h=document.getElementById('pdhint'),wr=[...pdp.querySelectorAll('.btn[data-s]')][0];
   const o={pdbg:getComputedStyle(pd).backgroundColor,pdp:getComputedStyle(pdp).backgroundColor,wrH:wr&&wr.getBoundingClientRect().height,wrLH:wr&&parseFloat(getComputedStyle(wr).lineHeight),hc:getComputedStyle(h).color,hb:getComputedStyle(h).backgroundColor};
   const back=[...pdp.querySelectorAll('button')].find(x=>/BACK/.test(x.textContent));back.click();await new Promise(r=>setTimeout(r,300));o.info=!!document.querySelector('.dcip');return o});
  ok(!r.err,'0: reached the designer from a play\'s info screen '+(r.err||''));
  ok(r.pdbg==='rgba(0, 0, 0, 0)','1: the designer screen is see-through in light, so the field shows ('+r.pdbg+')');
  ok(lum(r.pdp)>.6,'2: the panel is paper in the light theme ('+r.pdp+')');ok(r.wrH&&r.wrH<=50,'2: "WR 1" on one line (button '+r.wrH+' px)');
  const L1=lum(r.hc),L2=lum(r.hb.replace(/,\s*[\d.]+\)$/,')'));const cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);ok(cr>=4.5,'3: the hint reads at '+cr.toFixed(1)+':1');
  ok(r.info,'4: BACK returns to the play\'s info screen');await p.context().close()}
 {const p=await page('standard');
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();await new Promise(r=>setTimeout(r,500));pp.dcAsk(true);await new Promise(r=>setTimeout(r,400));
   const svg=document.querySelector('#dcs svg rect');const bg=svg&&svg.getAttribute('fill');document.querySelector('#dcs .dci').click();await new Promise(r=>setTimeout(r,300));const d=document.querySelector('.dcip');
   const yellow=d?[...d.querySelectorAll('button')].filter(b=>b.offsetParent&&/rgb\(255, 2[0-9]{2}, 0\)/.test(getComputedStyle(b).backgroundColor)).map(b=>b.textContent.trim()):[];return{bg,full:!!d&&d.classList.contains('pdwfull'),closes:d?[...d.querySelectorAll('[data-dcic]')].filter(b=>b.offsetParent).length:0,yellow}});
  ok(r.bg==='#2e7d32','5: defense card pictures are field green ('+r.bg+')');ok(r.full,'6: the (i) on the defense pick opens the full info screen');ok(r.closes===1,'6: one way back ('+r.closes+')');ok(!r.yellow.length,'6: no yellow CLOSE ('+r.yellow.join(',')+')');
  await p.context().close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join('|'));await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
