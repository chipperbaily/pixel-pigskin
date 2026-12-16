/* v4.97 (#206 D): CASUAL: their drive in a panel over the field, then YOUR BALL by itself; 'See their drive' opens the table; a tap goes on;
   STANDARD keeps the table. usage: node drv-check.js [--shots] */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};const SH=process.argv.includes('--shots');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const open=async(sty,vp)=>{const c=await b.newContext({viewport:vp||{width:844,height:390}});
  await c.addInitScript(s=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',s);window.__TITLE=1;window.__PBPOFF=false},sty);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;await new Promise(r=>setTimeout(r,60))}});
  await p.evaluate(()=>{const pp=window.__pp;try{pp.BEAT.on=null}catch(e){}pp.oppPossession(30)});return{c,p}};
 const state=p=>p.evaluate(()=>{const pp=window.__pp,G=pp.G(),e=document.getElementById('drvf'),t=document.getElementById('pbp');return{mode:G.mode,poss:G.poss,drv:!!e&&e.classList.contains('on'),fin:!!e&&e.classList.contains('fin'),tbl:!!t&&t.classList.contains('on'),txt:e?e.innerText.replace(/\n/g,' | '):''}});
 const waitM=async(p,f,ms)=>{for(let i=0;i<ms/50;i++){const s=await state(p);if(f(s))return s;await p.waitForTimeout(50)}return state(p)};
 for(const vp of[{width:844,height:390},{width:1180,height:820}]){const W='casual '+vp.width;const{c,p}=await open('casual',vp);
  const s0=await waitM(p,s=>s.drv,8000);ok(s0.drv&&!s0.tbl,W+' 1: their drive shows in the panel over the field, no table ('+s0.mode+')');
  if(SH){await p.waitForTimeout(700);await p.screenshot({path:'/tmp/sh/drv-'+vp.width+'-a.png'})}
  const s1=await waitM(p,s=>s.fin,3000);ok(s1.fin&&/YOUR D HELD|THEY SCORED|TURNOVER|TIME RAN OUT/.test(s1.txt),W+' 2: then one plain line: '+s1.txt.slice(0,120));
  if(SH)await p.screenshot({path:'/tmp/sh/drv-'+vp.width+'-b.png'});
  const s2=await waitM(p,s=>!s.drv&&s.mode!=='pbp',4000);ok(!s2.drv&&s2.mode!=='pbp',W+' 3: and goes on by itself ('+s2.mode+', '+s2.poss+')');
  await c.close()}
 {const{c,p}=await open('casual');await waitM(p,s=>s.drv,8000);await p.click('#dvLk');const s=await state(p);ok(s.tbl&&!s.drv&&s.mode==='pbp',' 4: See their drive opens the table');
  await p.evaluate(()=>window.__pp.pbpSkip());await p.waitForTimeout(100);await p.click('#pbGo');const s2=await waitM(p,s=>s.mode!=='pbp',2000);ok(!s2.tbl&&s2.mode!=='pbp',' 4: and its CONTINUE goes on ('+s2.mode+')');await c.close()}
 {const{c,p}=await open('casual');await waitM(p,s=>s.drv,8000);await p.click('#drvf .dvh');const s=await waitM(p,s=>!s.drv,1000);ok(!s.drv&&s.mode!=='pbp',' 5: a tap on the panel goes on at once ('+s.mode+')');await c.close()}
 {const{c,p}=await open('standard');const s=await waitM(p,s=>s.tbl||s.drv||s.mode==='banner',8000);ok(!s.drv,' 6: STANDARD: no panel ('+(s.tbl?'table':s.mode)+')');await c.close()}
 {let hit=0;for(let k=0;k<6&&!hit;k++){const{c,p}=await open('casual');await waitM(p,s=>s.drv,8000);   /* v5.02 (#215 4): the scoreboard agrees with the panel's score line while it shows */
  const r=await p.evaluate(()=>{const d=window.__pp.DRV.d,e=document.querySelector('#drvf .dvs'),m=e&&e.textContent.match(/(\d+)\s*$/);return{pts:d&&d.s?d.s.pts|0:0,card:m?+m[1]:-1,board:+document.getElementById('ghs2').textContent}});
  await p.waitForTimeout(200);const r2=await p.evaluate(()=>+document.getElementById('ghs2').textContent);
  ok(r.card===r2,' 7: scoreboard '+r2+' = panel '+r.card+' (drive points '+r.pts+')');if(r.pts>0)hit=1;await c.close()}
  ok(hit,' 7: a scoring drive was among the tries')}
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)})();
