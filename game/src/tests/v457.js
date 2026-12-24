/* v4.57 (bulletin #135, simple game JOB A): what CASUAL sees. usage: node v457.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,style,clear)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(([st,cl])=>{if(cl&&!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1');return}if(cl)return;localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',st);let k=7;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}},[style,clear]);   /* v5.37 (#310): seeded (the league's coin toss, v5.29, made the first snap random) */
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const game=async(p)=>p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.ttlShow(true);pp.xhQuick();   /* v5.37 (#310): a QUICK PLAY game (you receive; a league's first game is a coin toss since v5.29) */
  let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);
  const G=pp.G();G.rev={n:'COVER 2',d:1};await W(700);const vis=id=>{const e=document.getElementById(id);return !!e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'&&!e.hidden};
  const o={mot:vis('bMot'),chk:vis('bChk'),strip:vis('hstrip'),beats:(e=>!!e&&/beat/i.test(e.textContent))(document.querySelector('#bPlay .bpb')),ro:pp.roOn()};
  pp.openCalls();await W(300);const e=document.getElementById('pcs');o.tabs=!!e.querySelector('[data-a="tab"]');o.lv=!!e.querySelector('.ofxs');o.shown=/\d+ SHOWN/.test(e.innerText);
  const c0=e.querySelector('.pcb');o.sug=!!(c0&&c0.querySelector('.pcsgt'));o.line=c0?(c0.querySelector('.bkds')||{}).textContent:'';pp.closeCalls();
  pp.snap('pass');for(let i=0;i<60&&!G.play;i++)pp.update(.03);if(G.play)G.play.phase='back';   /* v5.37 (#310): the snap cadence can start the play a moment later */pp.ghUpdate();o.bullet=document.getElementById('bPlay').dataset.m==='bullet';return o});
 /* 1 CASUAL game screen and CALL A PLAY */
 {const {c,p,errs}=await page({width:844,height:390},'casual');const o=await game(p);
  ok(!o.mot&&!o.chk&&!o.strip&&!o.beats&&!o.ro,'1a CASUAL: no MOTION, CHECK, last-call strip, Beats line or read badges (v5.37 #310: the plain-words line of v4.91 is allowed) '+JSON.stringify(o));
  ok(!o.bullet,'1b CASUAL: no BULLET / SOFT while aiming');
  ok(!o.tabs&&!o.lv&&!o.shown&&o.sug,'2a CASUAL CALL A PLAY: one grid, the suggested play first, no tabs, no SHOWN');
  ok(o.line&&!/cover|tampa|\bman\b|zone|blitz|\bHOT\b|\bCK\b|bullet/i.test(o.line),'2b CASUAL plain line: "'+o.line+'"');
  ok(!errs.length,'1 no page errors '+errs.join(' | '));await c.close()}
 /* STANDARD and COACH */
 {const {c,p}=await page({width:844,height:390},'standard');const o=await game(p);
  ok(o.chk&&o.strip&&!o.mot&&!o.ro&&o.bullet,'6a STANDARD: CHECK and the strip, no MOTION or read badges '+JSON.stringify(o));await c.close()}
 {const {c,p}=await page({width:844,height:390},'coach');const o=await game(p);
  ok(o.chk&&!o.mot&&o.ro&&o.beats,'6b COACH: CHECK (MOTION is inside it since v4.59), read badges, the Beats line '+JSON.stringify(o));
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.ttlShow(true);pp.xhQuick();   /* v5.37 (#310): a quick game: a second startGame() left no game screen, so CALL A PLAY never opened and the old ADVANCED sheet was counted */
  let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);pp.ofxSet('SIMPLE');pp.openCalls();await W(300);const e=document.getElementById('pcs');const o={lv:pp.ofxLv(),tabs:!!e.querySelector('[data-a="tab"]'),shown:/\d+ SHOWN/.test(e.innerText),cards:e.querySelectorAll('.pgrid .pcb').length};pp.closeCalls();return o});
  ok(!r.tabs&&!r.shown&&r.cards>=8&&r.cards<=16,'2c SIMPLE at any level: the starter list, no STARTER / ALL PLAYS tabs '+JSON.stringify(r));await c.close()}
 /* 3 settings */
 {const {c,p}=await page({width:390,height:844},'casual');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.openSet();await W(300);const g=document.getElementById('gset');
   o.rows=[...g.querySelectorAll('.stl')].map(x=>x.textContent);o.acct=/YOUR ACCOUNT/i.test(g.innerText);o.rail=!!g.querySelector('.setr');
   g.querySelector('[data-hsmore="1"]').click();await W(300);o.rail2=!!g.querySelector('.setr');pp.hsSetTab('call');await W(200);o.call=[...g.querySelectorAll('.stw')].map(w=>w.dataset.sk);
   o.pres=(g.querySelector('[data-sk="pres"] .stfull,[data-sk="pres"] .spdn')||{}).textContent||'';pp.hsSetTab('scr');await W(200);o.pres=[...g.querySelectorAll('[data-sk="pres"] .spdn')].map(x=>x.textContent).join(' ');
   g.querySelector('[data-hsmore="0"]').click();await W(200);o.back=!g.querySelector('.setr');
   pp.styPick('coach');await W(100);const t=document.getElementById('stytoast');o.toast=t?{t:t.textContent,f:getComputedStyle(t).fontFamily}:null;
   pp.openSet();await W(200);pp.hsSetTab('call');await W(200);o.callCoach=[...g.querySelectorAll('.stw')].map(w=>w.dataset.sk);
   pp.hsSetTab('play');await W(200);o.styI=(g.querySelector('[data-sk="sty"] .stfull')||{}).textContent||'';return o});
  ok(JSON.stringify(r.rows)===JSON.stringify(['Play style','Classic: game speed','Ranked camera','Sound','Music','Theme','Presentation'])&&r.acct&&!r.rail,'3a CASUAL SETTINGS: seven rows (v5.37 #310: + Ranked camera, v5.15; v5.54 #383: GAME SPEED reads CLASSIC: GAME SPEED) and the account, no rail: '+r.rows);
  ok(r.rail2&&r.back,'3b MORE SETTINGS opens the usual categories; FEWER SETTINGS goes back');
  ok(!r.call.includes('ct')&&!r.call.includes('ro'),'3c no CALL SHEET row; read order not in CASUAL: '+r.call);
  ok(r.callCoach.includes('ro')&&!r.callCoach.includes('ct'),'3d COACH has the read-order row, still no CALL SHEET row: '+r.callCoach);
  ok(!/hit-stop|park shots|custom/i.test(r.pres),'3e CASUAL presentation note in plain words: '+r.pres);
  ok(r.toast&&/Atk/.test(r.toast.f)&&/Coach/.test(r.toast.t),'3f the play-style toast is in the regular font: '+JSON.stringify(r.toast));
  ok(/Casual:.*Standard:.*Coach:/.test(r.styI),'6c the Play style (i) says the three levels');await c.close()}
 /* 4 upgrades on AUTO */
 {const {c,p}=await page({width:390,height:844},'casual');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.styPick('casual',true);const d=pp.stdDraft('T');pp.stdNew(d,3);pp.S().credits=30;pp.autoUpSpend();pp.openCoach();await W(200);const e=document.getElementById('coach');
   const o={card:/spent \d+ credits/i.test(e.innerText),store:/TEAM RATINGS/i.test(e.innerText)};e.querySelector('[data-upm="1"]').click();await W(200);o.ask=/yourself from now on/.test(e.innerText);e.querySelector('[data-upm="2"]').click();await W(200);o.store2=/TEAM RATINGS/i.test(e.innerText);o.manual=!pp.upAuto();return o});
  ok(r.card&&!r.store&&r.ask&&r.store2&&r.manual,'4 UPGRADES on AUTO: one card; MANAGE UPGRADES asks, then MANUAL with the store '+JSON.stringify(r));await c.close()}
 /* fresh device */
 {const {c,p}=await page({width:844,height:390},'',true);
  const r=await p.evaluate(()=>window.__pp.styCur());ok(r==='casual','fresh device starts in CASUAL: '+r);await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
