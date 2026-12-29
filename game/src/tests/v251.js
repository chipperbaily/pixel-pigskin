/* v2.51 suite: two checks. (1) no TIPS anywhere (no button, no #tp overlay, no tpOpen / TP_C in the build; HOW TO PLAY keeps its five cards).
   (2) the title screen's QUICK GAME reaches kickoff (sets pixelPigskin.qs; no EXHIBITION pulse behind the title; the pulse still shows past the title without a quick game).
   Needs the dev server on :8140. */
const fs=require('fs');const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL='http://localhost:8140/index.html';
async function page(b,o){o=o||{};const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
 await p.addInitScript('window.__PBPOFF=true');if(o.init)await p.addInitScript(o.init);if(o.title)await p.addInitScript('window.__TITLE=true');await p.goto(URL);await p.waitForTimeout(500);return p}
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(!/tpOpen|TP_C|tpDraw|tpClose|data-tp|id="tp"|id='tp'|#tp\b/.test(html),'1 no TIPS code in the build (tpOpen, TP_C, data-tp, #tp)');
 ok(!/>TIPS</.test(html)&&!/'TIPS'|"TIPS"/.test(html),'1 no TIPS button text in the build');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let q=await page(b);
 await q.evaluate(()=>{window.__pp.openMenu();window.__pp.hmTab('help');document.querySelector('[data-htp=more]').click()});await q.waitForTimeout(300);
 let r=await q.evaluate(()=>({tips:[...document.querySelectorAll('#menu button')].filter(x=>/^TIPS$/i.test(x.textContent.trim())).length,dtp:document.querySelectorAll('[data-tp]').length,tp:!!document.getElementById('tp'),fn:typeof window.__pp.tpOpen,cards:[...document.querySelectorAll('#menu .hpc h4')].map(x=>x.textContent)}));
 ok(r.tips===0&&r.dtp===0&&!r.tp&&r.fn==='undefined','1 HOW TO PLAY tab: no TIPS button, no #tp, no tpOpen ('+JSON.stringify(r)+')');
 ok(r.cards.join()==='PASS,RUN,KICK,4TH DOWN,DEFENSE,TAP THE GAP,CHECK,MOTION,CALL YOUR DEFENSE,SNAP,THROW,MOVE AND RUN,CHOICES,CONTROLLER,FUN MOVES,KICKS','1 HOW TO PLAY has its nine cards and NEW\'s six ('+r.cards+')');
 await q.evaluate(()=>{window.__pp.lgNew(window.__pp.lgMake('NOTIP','NFL'),3);window.__pp.startGame()});await q.waitForTimeout(300);
 await q.evaluate(()=>window.__pp.helpOpen(true));await q.waitForTimeout(150);
 r=await q.evaluate(()=>({tips:[...document.querySelectorAll('#hp button')].filter(x=>/^TIPS$/i.test(x.textContent.trim())).length,dtp:document.querySelectorAll('[data-tp]').length,tp:!!document.getElementById('tp'),cards:document.querySelectorAll('#hp .hpc').length}));
 ok(r.tips===0&&r.dtp===0&&!r.tp&&r.cards===16,'1 in-game HOW TO PLAY: no TIPS, all 16 cards ('+JSON.stringify(r)+')');
 await q.close();
 /* 2: v2.53: the title screen is HOME (six destinations, QUICK GAME is gone, the pulse is on EXHIBITION and a tap opens it); v253.js covers it. Here: only that QUICK GAME no longer exists. */
 q=await page(b,{title:true,init:"localStorage.setItem('pixelPigskin.tut','1')"});   /* v5.25 (#281): past the tutorial (a brand-new player gets PLAY NOW) */
 r=await q.evaluate(()=>{const t=document.getElementById('ttl');return{on:t.classList.contains('on'),b:[...t.querySelectorAll('.homr button')].map(x=>x.textContent),quick:!!t.querySelector('[data-tt=quick]')}});
 ok(r.on&&!r.quick&&r.b.join()==='RANKEDClimb the ranks,LEAGUESPlay a season,SCRIMMAGEJust for fun,FRIENDSPlay a friend,DAILYNew today,TRAINING ROOMHow to play, practice, playbook,','2 HOME has no QUICK GAME (v4.58: one QUICK PLAY + the small row; '+JSON.stringify(r)+')');
 await q.close();
 await b.close();
 console.log(`\n${n-fails}/${n} v251 checks ok`);process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e);process.exit(1)});
