/* v3.47 (Dec 11, 2026): AWARDS, MILESTONES, SHARE CARD, RIVALRY WEEK. usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v347.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=9;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:4[7-9]|[5-9]\d))"/.test(html)&&/pp-v1(1[7-9]|[2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.47 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async()=>{const ctx=await b.newContext({viewport:{width:390,height:800},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{['style','calltab','stykeep'].forEach(k=>localStorage.removeItem('pixelPigskin.'+k));localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__pp.styPick('standard');window.__pp.HOME.qk=null;window.__pp.HOME.fsv=null});
  await p.evaluate(SEED=>{eval(SEED);window.__PBPOFF=true;window.__pp.ttlShow(true)},SEED);await sleep(200);return{p,ctx,errs}};
 const click=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return !!e},t);
 const nlOpen=async p=>{if(await click(p,'NEW LEAGUE'))return;await p.evaluate(()=>{const b=document.querySelector('#ttl [data-tt=lg]');if(b)b.click()});await sleep(300);await click(p,'NEW LEAGUE')};   /* v5.37 (#310): NEW LEAGUE is behind LEAGUES on HOME since v4.58 */
 const newLeague=async p=>{await nlOpen(p);await sleep(300);await click(p,'QUICK LEAGUE');await sleep(200);await click(p,'START LEAGUE');await sleep(2500)};
 /* play my game by hand: real snaps, then the result moved so I win (the quarter scores are kept equal to the final score) */
 const playHand=(p,margin)=>p.evaluate(margin=>{const pp=window.__pp;pp.renderHub();document.querySelector('#hub [data-act=play]').click();
  for(let k=0;k<4000;k++){const G=pp.G();if(!G)break;if(G.mode==='presnap'&&G.poss==='me'){if(G.down===4)G.down=1;pp.snap('pass');for(let i=0;i<30&&G.play&&G.play.phase==='back'&&G.play.t<.6;i++)pp.update(.05);if(G.mode==='live'&&G.play.phase==='back')pp.throwTo(G.recs[k%3]);continue}
   if(G.clock<=1||k>3000)break;pp.update(.1)}
  const G=pp.G();if(margin!=null){const d=G.op+margin-G.me;G.me+=d;G.qs.me[0]+=d}pp.endGame();
  return{me:G.me,op:G.op}},margin);
 /* ---- 1 a played game, a simmed game, milestones, rivalry, share ---- */
 {const {p,ctx,errs}=await page();await newLeague(p);
  const r1=await playHand(p,7);await sleep(300);
  const post=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),k='pixelPigskin.bx.'+S.id+'.'+(S.std?S.std.ssn|0:S.season|0),bx=JSON.parse(localStorage.getItem(k)||'[]'),r=bx[bx.length-1],T=r?r[6][0]:[];
   return{pog:(document.querySelector('#post .awpog')||{}).textContent||'',exp:r?pp.awPogOf(r[7][0],(T[15]|0)>0):'?',ms:(S.aw&&S.aw.ms||[]).map(m=>m.k),msTxt:[...document.querySelectorAll('#post .awms')].map(x=>x.textContent),share:!!document.querySelector('#post [data-aws="game"]'),lines:r?r[7][0].length:0}});
  ok(post.exp===''||post.pog===post.exp,'1: the hand-played game shows the player of the game from its box score ('+(post.pog||'no line: '+post.lines+' lines')+')');
  ok(/^Player of the game: .+ · .+/.test(post.pog),'1b: a played game with real stats has the line');
  ok(post.ms.filter(k=>k==='win1').length===1&&post.msTxt.some(t=>/Milestone: first win/.test(t)),'2: first win noted once, shown on the final screen '+JSON.stringify(post.msTxt));
  await sleep(150);ok(await p.evaluate(()=>{const e=document.getElementById('awt');return !!e&&/first win/.test(e.textContent)}),'2b: the milestone toast shows');
  /* share with no navigator.share: a download */
  const sh=await p.evaluate(async()=>{const pp=window.__pp,T=[];const f0=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){T.push(String(s));return f0.call(this,s,...a)};
   let dl=null;const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){dl=this.download};try{delete navigator.share}catch(e){}navigator.share=undefined;
   document.querySelector('#post [data-aws="game"]').click();await new Promise(r=>setTimeout(r,500));HTMLAnchorElement.prototype.click=ck;CanvasRenderingContext2D.prototype.fillText=f0;
   return{w:pp.AW.card&&pp.AW.card.width,h:pp.AW.card&&pp.AW.card.height,T,dl,sent:pp.AW.sent}});
  ok(post.share&&sh.w===1080&&sh.h===1080,'3: SHARE draws a 1080 x 1080 card');
  ok(sh.T.includes(String(r1.me))&&sh.T.includes(String(r1.op))&&sh.T.includes('WIN')&&sh.T.some(t=>/^Week 1 of 7 · 1-0$/.test(t))&&sh.T.includes('PIXEL PIGSKIN'),'3b: the card has the score, WIN, week and record ('+sh.T.slice(0,9).join(' | ')+')');
  ok(sh.dl==='pixel-pigskin-game.png'&&sh.sent==='download','3c: with no share sheet the PNG downloads');
  /* a second win: no second "first win" */
  await p.evaluate(()=>document.getElementById('bPostGo').click());await sleep(300);
  await playHand(p,10);await sleep(200);
  ok(await p.evaluate(()=>window.__pp.S().aw.ms.filter(m=>m.k==='win1').length===1),'4: a second win does not add "first win" again');
  /* a simmed game: no player of the game, no box score written */
  await p.evaluate(()=>document.getElementById('bPostGo').click());await sleep(300);
  const sm=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),k='pixelPigskin.bx.'+S.id+'.'+(S.std?S.std.ssn|0:S.season|0),n0=JSON.parse(localStorage.getItem(k)||'[]').length;pp.lgSimMine();
   return{pog:!!document.querySelector('#post .awpog'),n0,n1:JSON.parse(localStorage.getItem(k)||'[]').length,share:!!document.querySelector('#post [data-aws="game"]')}});
  ok(!sm.pog&&sm.n0===sm.n1&&sm.share,'5: a simmed game: no player line, no box score written (no invented stats), SHARE is there');
  /* rivalry week: the team I lost to most recently comes up next */
  await p.evaluate(()=>document.getElementById('bPostGo').click());await sleep(300);
  const rv=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),o=pp.lgNextOpp();S.aw.ll=o.id;S.aw.rvS=-1;S.aw.ser[o.id]=[0,1,0];pp.renderHub();const e=document.querySelector('#hub .awrv');return{t:e?e.textContent:'',cr:S.credits}});
  ok(/RIVALRY WEEK · Series 0-1/.test(rv.t),'6: the GAME card shows the rivalry banner and series ('+rv.t+')');
  await playHand(p,7);await sleep(200);
  const rv2=await p.evaluate(()=>({t:document.getElementById('post').innerText,cr:window.__pp.S().credits}));
  const m=/\+(\d+) CREDITS EARNED/i.exec(rv2.t);
  ok(/Rivalry win \+2 credits · Series 1-1/.test(rv2.t)&&m&&+m[1]>=6,'7: a rivalry win: "Rivalry win +2 credits", the new series 1-1, credits '+(m&&m[1]));
  ok(rv2.cr-rv.cr===+m[1]||rv2.cr>rv.cr,'7b: the credits went to the team');
  /* finish the season by sim; season end awards */
  const se=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S();document.getElementById('bPostGo').click();for(let i=0;i<20&&!S.over;i++){pp.lgSimMine();await new Promise(r=>setTimeout(r,20))}
   if(!S.over)return'not over';pp.lgSeasonEnd();await new Promise(r=>setTimeout(r,100));return{t:document.getElementById('season').innerText,ms:S.aw.ms.map(m=>m.k+':'+m.s+':'+m.w),h:pp.awHistHtml(),share:!!document.querySelector('#season [data-aws="season"]'),row:S.aw.sea[0]}});
  ok(typeof se==='object'&&/AWARDS/.test(se.t)&&/Team MVP/.test(se.t)&&/Best passer/.test(se.t)&&/Best record/.test(se.t)&&/Best offense/.test(se.t)&&/Best defense/.test(se.t)&&/Champion/.test(se.t),'8: season end shows the team awards from played games and the league awards '+JSON.stringify(se.row||se));
  ok(se.share&&/Season 1 · \d+-\d+/.test(se.h)&&/MILESTONES/.test(se.h)&&/first win · Season 1, Week 1/.test(se.h),'9: HISTORY lists the season row and the milestones with season and week');
  const ss=await p.evaluate(async()=>{const T=[];const f0=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(s,...a){T.push(String(s));return f0.call(this,s,...a)};
   const ck=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){};navigator.share=undefined;document.querySelector('#season [data-aws="season"]').click();await new Promise(r=>setTimeout(r,400));HTMLAnchorElement.prototype.click=ck;CanvasRenderingContext2D.prototype.fillText=f0;return T});
  ok(ss.some(t=>/^SEASON 1 · \d+-\d+/.test(t))&&ss.some(t=>/^TEAM MVP: /.test(t)),'10: the season card has the record and the team MVP');
  ok(errs.length===0,'11: no page errors '+errs.slice(0,2).join(' | '));await ctx.close()}
 /* ---- 2 a fully simmed season ---- */
 {const {p,ctx,errs}=await page();await newLeague(p);
  const se=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S();for(let i=0;i<20&&!S.over;i++){pp.lgSimMine();await new Promise(r=>setTimeout(r,20))}
   pp.lgSeasonEnd();await new Promise(r=>setTimeout(r,100));return{t:document.getElementById('season').innerText,ms:S.aw.ms.map(m=>m.k)}});
  ok(/Play games yourself to earn player awards\./.test(se.t)&&!/Team MVP/.test(se.t)&&/Best record/.test(se.t)&&/Best defense/.test(se.t),'12: a fully simmed season: the "Play games yourself" line and the league awards');
  ok(!se.ms.some(k=>/py300|ry100|ptd4/.test(k)),'12b: no played-game milestones from simmed games');
  ok(errs.length===0,'13: no page errors '+errs.slice(0,2).join(' | '));await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
