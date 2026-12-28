/* v5.27 (#292): the RANKED screen's FORFEIT is ff1 + ff2 now (asks once more, v5.18); the last-games row reads W24-10 in textContent. */ /* v5.14 (#245): RANKED v1, light checks. The rating table and placement; the HOME button and the RANKED screen; a placement game's fixed settings;
   a score is never tied (overtime again); a won game moves the rating and shows it; the blend and the speed follow the rating; 1000+ makes the bot team
   stronger; resume after a reload; forfeit = a loss by 20; the speed curve for normal levels. usage: node v514rk.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const W=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp&&window.__pp.rkDelta);
 /* 1: the table */
 const t=await p.evaluate(()=>{const pp=window.__pp,o={};for(const r of[100,500,1000])o[r]=[pp.rkDelta(r,27,7),pp.rkDelta(r,8,7),pp.rkDelta(r,7,8),pp.rkDelta(r,7,27)];return{o,pl:[pp.rkPlace(0,35),pp.rkPlace(14,10),pp.rkPlace(35,0)],sp:[1,2,4,6,9].map(pp.spdOfLevel)}});
 ok(JSON.stringify(t.o)==='{"100":[40,20,-5,-20],"500":[31,15,-6,-24],"1000":[20,6,-7,-30]}','the rating table matches the design (v5.25 #286: close wins worth more): '+JSON.stringify(t.o));
 ok(JSON.stringify(t.pl)==='[100,220,300]','placement: lose by 20+ = 100, win by 4 = 220, win by 20+ = 300 ('+t.pl+')');
 ok(JSON.stringify(t.sp)==='[3,3.4,4.2,5,5]','the speed curve by level 1/2/4/6/9: '+t.sp);
 /* 2: HOME and the RANKED screen */
 const h=await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);const b=document.querySelector('#ttl .hsrk');if(!b)return null;const t=b.textContent;b.click();const rk=document.getElementById('rk');return{t,on:rk&&rk.classList.contains('on'),txt:rk?rk.textContent:'',btn:!!document.querySelector('#rk [data-rk="play"]')}});
 ok(h&&/RANKED/i.test(h.t)&&/PLACEMENT/i.test(h.t),'HOME has the RANKED button with PLACEMENT ('+(h&&h.t)+')');
 ok(h&&h.on&&/PLACEMENT GAME/i.test(h.txt)&&h.btn,'the RANKED screen opens with PLACEMENT GAME');
 /* 3: a placement game's settings */
 await p.evaluate(()=>{window.__RKFIRST='me';document.querySelector('#rk [data-rk="play"]').click();document.querySelector('#rku .rkgo').click();window.__RKFIRST=null});   /* v5.28 (#299): pin the coin toss to YOU RECEIVE for this check (the resume step plays from the player's first snap) */await W(400);
 const g=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();return G&&{rk:G.rk,q:G.qLen,r:S.r,opp:[G.opp.off,G.opp.def],sp:pp.gameSpeed(),dk:pp.DKnow(),dc:pp.dcIsOnNow(),label:G.label,saved:!!localStorage.getItem('pixelPigskin.rkS'),rkOff:!document.getElementById('rk').classList.contains('on')}});
 ok(g&&g.rk&&g.rk.r===200&&g.rk.pl===1&&g.q===90&&g.label==='RANKED','placement game: rating 200, 90 s quarters, RANKED ('+JSON.stringify(g&&{rk:g.rk,q:g.q})+')');
 ok(g&&Object.values(g.r).every(v=>v===5)&&g.opp[0]===5&&g.opp[1]===5,'both teams flat 5 ('+JSON.stringify(g&&{r:g.r,opp:g.opp})+')');
 ok(g&&Math.abs(g.sp-window_spd(3.4))<1e-6&&g.dk===-3&&g.dc===false,'speed 3.4, level 2 (DK -3), no CALL YOUR DEFENSE ('+JSON.stringify(g&&{sp:g.sp,dk:g.dk,dc:g.dc})+')');
 ok(g&&g.saved&&g.rkOff,'the game is kept for RESUME while it runs');
 /* 4: resume after a reload */
 await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await new Promise(r=>setTimeout(r,50))}const G=pp.G();G.me=10;G.op=3;pp.gsWriteNow()});
 await p.reload();await p.waitForFunction(()=>window.__pp&&window.__pp.rkOpen);
 const rs=await p.evaluate(async()=>{const pp=window.__pp;pp.rkOpen();const res=!!document.querySelector('#rk [data-rk="resume"]'),ff=!!document.querySelector('#rk [data-rk="ff1"],#rk [data-rk="ff"]');document.querySelector('#rk [data-rk="resume"]').click();await new Promise(r=>setTimeout(r,400));const G=pp.G();return{res,ff,me:G&&G.me,op:G&&G.op,rk:G&&G.rk&&G.rk.r,sbx:!!(pp.S()&&pp.S().sbx)}});
 ok(rs.res&&rs.ff,'after a reload the RANKED screen shows RESUME and FORFEIT');
 ok(rs.me===10&&rs.op===3&&rs.rk===200&&rs.sbx,'RESUME brings the game back (10-3, still ranked) '+JSON.stringify(rs));
 /* 5: no ties: overtime again */
 const ot=await p.evaluate(async()=>{const pp=window.__pp,G=pp.G();G.me=G.op=17;pp.endGameNow();await new Promise(r=>setTimeout(r,100));const a=[pp.G().ot,pp.G().mode];pp.G().me=17;pp.G().op=17;pp.endGameNow();await new Promise(r=>setTimeout(r,100));return a.concat([pp.G().rkOt,pp.G().mode])});
 ok(ot[0]===true&&ot[1]!=='over'&&ot[2]===2&&ot[3]!=='over','a tie never ends a ranked game: overtime, then overtime again ('+ot+')');
 /* 6: the end: placement 24-10 = 270, the post screen says it, back to RANKED shows the game */
 const en=await p.evaluate(async()=>{const pp=window.__pp,G=pp.G();G.me=24;G.op=10;pp.endGameNow();for(let i=0;i<60&&!document.getElementById('bRkBack');i++)await new Promise(r=>setTimeout(r,100));const post=(document.getElementById('post')||{}).textContent||'';const r=pp.rkLoad().r;const kept=!!localStorage.getItem('pixelPigskin.rkS');const bb=document.getElementById('bRkBack');if(bb)bb.click();await new Promise(r=>setTimeout(r,200));return{post,r,kept,rk:(document.getElementById('rk')||{}).textContent||'',sbx:!!(pp.S()&&pp.S().sbx)}});
 ok(en.r===270,'placement 24-10 places at 270 ('+en.r+')');
 ok(/RANKED/i.test(en.post)&&/270/.test(en.post)&&/BRONZE/i.test(en.post),'the post screen shows the rating and rank ('+en.post.replace(/\s+/g,' ').slice(0,140)+')');
 ok(!en.kept&&!en.sbx&&/W\s*24-10/i.test(en.rk)&&/PLAY RANKED/i.test(en.rk),'RANKED again: the real league back, the game listed, PLAY RANKED');
 /* 7: the blend and the speed at 437; 1000+ */
 const bl=await p.evaluate(async()=>{const pp=window.__pp,st=pp.rkLoad();st.r=437;pp.rkSave();pp.rkGo();await new Promise(r=>setTimeout(r,300));const G=pp.G(),o={lv:G.rk.lv,frac:Math.round(G.rk.frac*100)/100,diff:pp.S().diff,dk:Math.round(pp.DKnow()*100)/100,sp:pp.gameSpeed()};
  /* leave it: FORFEIT from the leave panel */
  G.mode='presnap';pp.xpOpenNow();await new Promise(r=>setTimeout(r,100));const f=document.querySelector('[data-rkx="ff"]');o.ffBtn=!!f;if(f)f.click();await new Promise(r=>setTimeout(r,200));{const y=document.querySelector('#qbox [data-qbx="1"]');if(y)y.click()}await new Promise(r=>setTimeout(r,200));o.after=pp.rkLoad().r;o.hist=pp.rkLoad().hist[0];return o});
 ok(bl.lv===4&&bl.frac===.37&&bl.diff===4&&bl.dk===-0.63,'rating 437 plays level 4 moved .37 toward 5 (DK '+bl.dk+')');
 ok(Math.abs(bl.sp-window_spd(4.348))<1e-3,'speed 4.35 at 437 (3 + .4 x 3.37) ('+bl.sp+')');
 ok(bl.ffBtn&&bl.after===437-24&&bl.hist&&bl.hist.ff===1,'FORFEIT on the leave panel is a loss by 20 (437 -> '+bl.after+')');
 const hi=await p.evaluate(async()=>{const pp=window.__pp,st=pp.rkLoad();st.r=1200;pp.rkSave();pp.rkGo();await new Promise(r=>setTimeout(r,300));const G=pp.G(),o={lv:G.rk.lv,opp:[G.opp.off,G.opp.def],sp:G.rk.spd};G.mode='presnap';pp.xpOpenNow();await new Promise(r=>setTimeout(r,100));const s=document.querySelector('[data-rkx="save"]');o.save=!!s;if(s)s.click();await new Promise(r=>setTimeout(r,200));o.kept=!!localStorage.getItem('pixelPigskin.rkS');o.resume=!!document.querySelector('#rk [data-rk="resume"]');
  document.querySelector('#rk [data-rk="ff1"],#rk [data-rk="ff"]').click();await new Promise(r=>setTimeout(r,100));{const y=document.querySelector('#rk [data-rk="ff2"]');if(y){y.click();await new Promise(r=>setTimeout(r,100))}}   /* v5.25: FORFEIT asks once more (ff1, then YES, FORFEIT = ff2) */o.after=pp.rkLoad().r;return o});
 ok(hi.lv===10&&hi.opp[0]===6&&hi.opp[1]===6&&hi.sp===5,'rating 1200: level 10, the bot team 6 / 6, speed 5 ('+JSON.stringify(hi)+')');
 ok(hi.save&&hi.kept&&hi.resume&&hi.after===1200-30,'SAVE AND EXIT keeps it for RESUME; FORFEIT on the RANKED screen = -30 at 1200 ('+hi.after+')');
 /* 8: a save that can't be resumed is dropped and not counted */
 const bad=await p.evaluate(async()=>{const pp=window.__pp;localStorage.setItem('pixelPigskin.rkS',JSON.stringify({v:1,S:{name:'X',sbx:1,id:'ranked',season:1},rk:{r:1170}}));localStorage.removeItem('pixelPigskin.g.ranked');pp.rkOpen();const r0=pp.rkLoad().r;document.querySelector('#rk [data-rk="resume"]').click();await new Promise(r=>setTimeout(r,200));return{r0,r1:pp.rkLoad().r,kept:!!localStorage.getItem('pixelPigskin.rkS'),msg:(document.querySelector('#rk .rkmsg')||{}).textContent||''}});
 ok(bad.r0===bad.r1&&!bad.kept&&/not count/i.test(bad.msg),'a game that cannot be resumed is dropped and not counted ('+bad.msg+')');
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
function window_spd(n){const M=Array.from({length:10},(_,i)=>Math.round((.5+i*.5/9)*1000)/1000),i=Math.floor(n),f=n-i;return i>=10?M[9]:M[i-1]+(M[i]-M[i-1])*f}
