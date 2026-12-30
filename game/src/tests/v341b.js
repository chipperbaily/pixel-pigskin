/* v3.41 (Dec 10, 2026): PLAY STYLES in a real browser. usage: node v341b.js (NODE_PATH=/tmp/nm/node_modules; NODE_OPTIONS with pbpoff.js) */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=11;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:4[1-9]|[5-9]\d))"/.test(html)&&/pp-v1(1[1-9]|[2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.41 or newer');
 /* no logic branch: the style key is read only in sy.js (the table and helpers), the settings screen and the visibility helpers */
 const js=html.slice(html.lastIndexOf('<script>'));
 {const sj=require('fs').readFileSync('/home/claude/pp/set.js','utf8'),j2=js.replace(sj,'');ok((j2.match(/pixelPigskin\.style'/g)||[]).length===1,'0b: the style key appears once (the STYLES module; v4.46: plus the settings registry, set.js)')}
 {const src=['p2.js','p3.js','pc.js','df.js','dfo.js','ol.js','pd.js','ps.js','lg.js','std.js'].map(f=>fs.readFileSync('/home/claude/pp/'+f,'utf8')).join('\n');ok(!/styCur\(|styHidden\(|STY_KEY|STYLES\b/.test(src),'0c: no game file reads the play style (game code reads the ordinary settings only)')}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(w,h,pre)=>{const ctx=await b.newContext({viewport:{width:w||390,height:h||800},hasTouch:true,isMobile:true});if(pre)await ctx.addInitScript(pre);const p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>{if(!window.__KEEPSTY){localStorage.removeItem('pixelPigskin.style');localStorage.removeItem('pixelPigskin.tut');localStorage.removeItem('pixelPigskin.fg')}window.__pp.HOME.qk=null;window.__pp.HOME.fsv=null});await p.evaluate(SEED=>{eval(SEED);window.__PBPOFF=true;window.__pp.ttlShow(true)},SEED);await sleep(200);return{p,ctx,errs}};
 const click=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return !!e},t);
 const text=p=>p.evaluate(()=>document.querySelector('#app').innerText);
 /* ---- 1 fresh phone ---- */
 {const {p,ctx,errs}=await page();
  ok(await p.evaluate(()=>localStorage.getItem('pixelPigskin.style'))===null,'1: a fresh phone has no style yet');
  await p.evaluate(()=>{window.__pp.tutGo()});await sleep(200);await p.evaluate(()=>{const T=window.__pp.TUT;T.on=false;T.done=true;localStorage.setItem('pixelPigskin.tut','1');try{window.__pp.styPick&&0}catch(e){}});
  await p.evaluate(()=>{window.__pp.TUT.on=true;});await p.evaluate(()=>{const T=window.__pp.TUT;T.step=5;T.xp=1;window.__pp.G().mode='kickoff'});await sleep(250);
  const card=await p.evaluate(()=>{const e=document.getElementById('tut');return e?{t:e.innerText,sel:[...e.querySelectorAll('[data-tsy].sel')].map(x=>x.textContent)}:null});
  ok(card&&/How do you want to play\?/.test(card.t)&&card.sel.join()==='CASUAL','2: the "You\'re ready" card asks the play style, CASUAL picked ('+(card&&card.sel)+')');
  ok(await p.evaluate(()=>window.__pp.styCur())==='casual'&&await p.evaluate(()=>window.__pp.kicksAuto()&&window.__pp.upAuto()),'2b: CASUAL is applied: kicks and upgrades AUTO');
  await p.evaluate(()=>{document.querySelector('[data-tu="fin"]').click();window.__pp.xhLeave()});await sleep(200);
  await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(150);
  ok(await p.evaluate(()=>!!document.querySelector('[data-tt="pb"]')),'3: HOME has the PLAYBOOK button in CASUAL too (v4.07; the basic view)');
  await p.evaluate(()=>document.querySelector('[data-tt="set"]').click());await sleep(250);
  const s1=await p.evaluate(()=>({t:document.querySelector('#app').innerText,cls:['syw','kkw','uaw','ctw','tow','dtw','dcw','snw'].filter(c=>document.querySelector('#gset .'+c))}));
  ok(s1.cls.join()==='syw,kkw,uaw,ctw','4: SETTINGS > GAME shows PLAY STYLE and only the CASUAL rows ('+s1.cls+')');
  ok(/Just play\. The game handles kicks, upgrades and the details\.|Just play: kicks and upgrades are automatic\./.test(s1.t),'4b: the CASUAL line shows under PLAY STYLE');
  /* league in CASUAL */
  await click(p,'HOME');await sleep(200);await click(p,'NEW LEAGUE');await sleep(300);
  const nl=await p.evaluate(()=>[...document.querySelectorAll('#app button')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent.trim()));
  ok(nl.includes('More league types')&&!nl.includes('FULL SEASON'),'5: CASUAL NEW LEAGUE: QUICK LEAGUE only, plus "More league types"');
  await click(p,'START LEAGUE');await sleep(2500);
  const nav=await p.evaluate(()=>[...document.querySelectorAll('#nav button')].map(x=>x.textContent.trim()).join('|'));
  ok(/Book/i.test(nav)&&/Look/i.test(nav)&&/Exhib/i.test(nav),'6: the league nav has the Book tab in CASUAL too (v4.07), and Look and Exhibition: '+nav);
  ok(!/CREDITS TO SPEND/.test(await text(p)),'6b: TO DO has no "credits to spend" with auto upgrades');
  /* call sheet */
  await click(p,'PLAY GAME');await sleep(600);
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<3000&&!(pp.G().mode==='presnap'&&pp.G().poss==='me');i++)pp.update(.1)});
  const cs=await p.evaluate(()=>{const pp=window.__pp;pp.openCalls();const r={tab:pp.PC.tab,n:document.querySelectorAll('#pcs .pgrid .pc').length,names:[...document.querySelectorAll('#pcs .pgrid .pc span')].map(x=>x.textContent)};document.querySelector('#pcs [data-t="ALL"]').click();r.all=document.querySelectorAll('#pcs .pgrid .pc').length;pp.closeCalls();return r});
  ok(cs.tab==='STARTER'&&cs.n>=10&&cs.n<=13&&cs.all>cs.n,'7: CALL A PLAY opens on STARTER ('+cs.n+' plays), ALL PLAYS has '+cs.all);
  /* auto kicks: extra point and field goal */
  const ak=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.mode='patchoice';pp.startKickAim('xp');const a=G.mode;for(let i=0;i<200&&pp.G().mode==='kick';i++)pp.update(.05);
   for(let i=0;i<3000&&!(pp.G().mode==='presnap'&&pp.G().poss==='me');i++)pp.update(.1);const g=pp.G();g.down=4;g.los=75;g.fd=81;pp.setPresnap();g.down=4;g.fd=81;const it=pp.gpItems().map(x=>x[0]);const f=pp.gpItems().find(x=>/^FIELD GOAL/.test(x[0]));f[1]();return{xp:a,fg:g.mode,it}});
  ok(ak.xp==='banner'&&ak.fg==='banner','8: with KICKS AUTO the extra point and the field goal show only their result ('+ak.xp+', '+ak.fg+')');
  ok(ak.it.some(x=>/^FIELD GOAL.*SUGGESTED/.test(x)),'8b: their 25, 4th & 6: FIELD GOAL is marked SUGGESTED');
  /* 50 auto extra points */
  const xp=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();const m0=G.st.xp[0],t0=G.st.xp[1];for(let i=0;i<50;i++){G.mode='patchoice';pp.startKickAim('xp')}G.mode='presnap';return[G.st.xp[0]-m0,G.st.xp[1]-t0]});
  console.log('   auto extra points: '+xp[0]+' of '+xp[1]+' made');
  const fgr=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),r={};for(const los of [80,70,62]){let m=0,t=0;for(let i=0;i<50;i++){G.mode='presnap';G.down=4;G.los=los;G.fd=los+5;if(!pp.fgInRange())break;const m0=G.st.fg[0],t0=G.st.fg[1];pp.doKick('fg');m+=G.st.fg[0]-m0;t+=G.st.fg[1]-t0}r[(100-los+17)+' yd']=m+'/'+t}G.mode='presnap';G.down=1;return r});
  console.log('   auto field goals: '+JSON.stringify(fgr));ok(xp[1]===50&&xp[0]>=35,'9: 50 auto extra points kick ('+xp[0]+' made)');
  /* finish the game: NEXT GAME */
  await p.evaluate(()=>{const pp=window.__pp;pp.S().credits=30;pp.G().me=28;pp.endGame()});await sleep(400);
  const ng=await p.evaluate(()=>document.getElementById('bPostGo').textContent);ok(ng==='NEXT GAME','10: the final screen\'s main button is NEXT GAME');
  await p.evaluate(()=>document.getElementById('bPostGo').click());await sleep(500);
  const hub=await p.evaluate(()=>({scr:(document.querySelector('#app .screen.on')||{}).id,t:document.querySelector('#app').innerText,cr:window.__pp.S().credits}));
  ok(hub.scr==='hub'&&/PLAY GAME/.test(hub.t)&&/Week 2/i.test(hub.t),'10b: NEXT GAME opens the next week\'s GAME card in one tap');
  ok(/Coach upgraded: [A-Za-z -]+ \+\d/.test(hub.t)&&hub.cr<30,'11: the coach spent the credits and the hub says what ('+(hub.t.match(/Coach upgraded:[^\n]*/)||[''])[0]+', '+hub.cr+' left)');
  /* CASUAL -> COACH -> CASUAL -> COACH */
  const rt=await p.evaluate(()=>{const pp=window.__pp,IO=pp.STY_IO,g=()=>Object.fromEntries(Object.keys(IO).map(k=>[k,IO[k][0]()]));
   pp.styPick('coach');const c1=g();IO.dc[1](1);IO.dt[1](0);IO.to[1](0);IO.dfx[1]('advanced');IO.dcall[1]('RANDOM');IO.kicks[1]('AUTO');const mine=g();
   pp.styPick('casual');const cas=g();pp.styPick('coach');const back=g();return{c1,mine,cas,back}});
  ok(rt.cas.dc===0&&rt.cas.dfx==='basic'&&rt.cas.dcall==='SUGGESTED'&&rt.cas.to===0&&rt.cas.kicks==='AUTO','12: CASUAL sets its preset');
  ok(JSON.stringify(rt.back)===JSON.stringify(rt.mine),'12b: values set by hand in COACH come back after a round trip '+JSON.stringify(rt.back));
  await p.evaluate(()=>{window.__pp.openSet()});await sleep(200);
  const s2=await p.evaluate(()=>['syw','kkw','uaw','ctw','tow','dtw','dcw','snw','dfxw','cdw'].filter(c=>document.querySelector('#gset .'+c)));
  ok(s2.length===10,'12c: in COACH every hidden row shows again ('+s2+')');
  const nav2=await p.evaluate(()=>[...document.querySelectorAll('#nav button')].map(x=>x.textContent.trim()).join('|'));ok(/Book/i.test(nav2),'12d: COACH shows the Book tab');
  ok(errs.length===0,'13: no page errors '+errs.slice(0,2));await ctx.close()}
 /* ---- 2 existing phone ---- */
 {const {p,ctx,errs}=await page(390,800,"try{if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.clear();localStorage.setItem('pixelPigskin.speed',JSON.stringify({v:2,n:4}))}}catch(e){}window.__KEEPSTY=1");
  ok(await p.evaluate(()=>window.__pp.styCur())==='coach'&&await p.evaluate(()=>localStorage.getItem('pixelPigskin.style'))==='coach','14: an existing phone opens in COACH');
  ok(await p.evaluate(()=>!!document.querySelector('[data-tt="pb"]')),'14b: everything visible today is still visible (PLAYBOOK on HOME)');
  /* 4th-down help */
  await p.evaluate(()=>window.__pp.newFranchise('A',0));await sleep(200);
  await p.evaluate(()=>{const pp=window.__pp;pp.startGame();for(let i=0;i<3000&&!(pp.G().mode==='presnap'&&pp.G().poss==='me');i++)pp.update(.1)});
  const f4=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),r=[];const set=(los,tg,clk,me,op)=>{G.down=4;G.los=los;G.fd=los+tg;G.clock=clk;G.me=me;G.op=op;r.push(pp.fourthSug()+' | '+pp.gpItems().filter(x=>/SUGGESTED/.test(x[0])).map(x=>x[0]).join(','))};
   set(20,8,300,7,7);set(75,6,300,7,7);set(60,1,20,7,14);return r});
  ok(/^punt \| PUNT/.test(f4[0]),'15: own 20, 4th & 8: PUNT ('+f4[0]+')');
  ok(/^fg \| FIELD GOAL/.test(f4[1]),'15b: their 25, 4th & 6: FIELD GOAL ('+f4[1]+')');
  ok(/^go \| GO FOR IT: RUN/.test(f4[2]),'15c: their 40, 4th & 1, late and behind: GO FOR IT ('+f4[2]+')');
  ok(errs.length===0,'16: no page errors '+errs.slice(0,2));await ctx.close()}
 await b.close();console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
