const PPV=require('./ver.js');
/* v2.41 suite (real Chrome): opponent drives NEW/CLASSIC, personality pick, scouting line, their blitz.
   usage: node v241.js   (PP_NEW=file:///.../index.html; about 40 s) */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'file:///home/claude/pp/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const MB='window.__mb=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const open=async(pbp)=>{const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await ctx.addInitScript(MB+'window.__DRV=undefined;window.__PBPOFF='+(pbp?'false':'true')+';window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem("pixelPigskin.upright",\'{"v":1,"on":1}\')}catch(e){}');
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(NEW);await p.waitForTimeout(300);return{ctx,p}};
 const toPre=p=>p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000){if(pp.PBP&&pp.PBP.on)document.getElementById('pbGo').click();pp.update(.2)}return pp.G().mode});
 const {ctx,p}=await open();
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.55');
 /* 1. the mode: a new game of a new save starts NEW; an old save (no mark) starts CLASSIC; a mark of 0 stays CLASSIC */
 const m=await p.evaluate(()=>{const pp=window.__pp,o={};
  pp.newFranchise('CL',1);o.clMark=pp.S().stx&&pp.S().stx.drv;pp.startGame();o.cl=[pp.G().drv,pp.G().dseed!==undefined];
  pp.lgNew(pp.lgMake('A','NFL'),1);o.lgMark=pp.S().stx.drv;pp.startGame();o.lg=[pp.G().drv,pp.G().dseed!==undefined];
  const d=pp.stdDraft('PROOF 8');pp.stdNew(d,2);o.stdMark=JSON.stringify(pp.S().stx);pp.startGame();o.std=[pp.G().drv,pp.G().dseed!==undefined];
  delete pp.S().stx;pp.startGame();o.old=[pp.G().drv,pp.G().dseed!==undefined,pp.drvPref()];
  pp.S().stx={drv:0};pp.startGame();o.zero=[pp.G().drv,pp.G().dseed!==undefined];
  return o});
 ok(m.clMark===1&&m.cl[0]===1&&m.cl[1],'a new classic season starts NEW ('+JSON.stringify(m.cl)+')');
 ok(m.lgMark===1&&m.lg[0]===1&&m.lg[1],'a new Simple league starts NEW');
 ok(m.stdMark==='{"relief":1,"drv":1}'&&m.std[0]===1&&m.std[1],'a new Standard league starts NEW and keeps RELIEF ON ('+m.stdMark+')');
 ok(m.old[0]===0&&!m.old[1]&&m.old[2]===false,'an old save (no mark) plays CLASSIC: no seed, no new drives ('+JSON.stringify(m.old)+')');
 ok(m.zero[0]===0&&!m.zero[1],'a mark of 0 plays CLASSIC');
 /* the mark survives a save and a load; the setting row flips it, a game in progress keeps the mode it started in */
 const sv=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('SV',2);pp.saveNow();const id=pp.S().id,x=pp.loadSlot(id);const a=x.stx&&x.stx.drv;
  pp.lgNew(pp.lgMake('B','NFL'),1);pp.saveNow();const y=pp.loadSlot(pp.S().id);return[a,y.stx&&y.stx.drv]});
 ok(sv[0]===1&&sv[1]===1,'the NEW mark survives a save and a load ('+sv+')');
 const row=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('C','NFL'),1);pp.startGame();const g=pp.G();pp.show('gset');return g.drv});
 await p.evaluate(()=>{window.__pp.hbSettings?window.__pp.hbSettings():0});
 const html=await p.evaluate(()=>{const pp=window.__pp;localStorage.setItem('pp_dev','1');   /* v3.55: OPPONENT DRIVES is a developer row */
  pp.HS.set='lg';pp.openSet();return document.getElementById('gset').innerHTML+' '+Object.values(pp.STP.D.vals).map(v=>v.full).join(' ')});
 ok(/OPPONENT DRIVES/i.test(html)&&/>NEW<\/button>/.test(html)&&/>CLASSIC<\/button>/.test(html)&&!/TEST/.test(html),'SETTINGS has the OPPONENT DRIVES row with NEW and CLASSIC and no (TEST) row ('+/OPPONENT DRIVES/i.test(html)+')');
 ok(/NEW plays the opponent like a real team/i.test(html)&&/CLASSIC is the old way/i.test(html),'the note line is there');
 await p.evaluate(()=>{const b=document.querySelector('#gset [data-dv="0"]');b&&b.click()});
 const fl=await p.evaluate(()=>{const pp=window.__pp;return{pref:pp.drvPref(),game:pp.G().drv,on:pp.G().drv}});
 ok(fl.pref===false&&fl.game===1,'CLASSIC on the row changes the save, not the game already in progress ('+JSON.stringify(fl)+')');
 /* old snapshot resumes in the mode it started in */
 const sn=await p.evaluate(()=>{const pp=window.__pp,o={};pp.lgNew(pp.lgMake('D','NFL'),1);pp.startGame();return 1});
 await toPre(p);
 const snap=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),G=pp.G(),k='pixelPigskin.g.'+S.id,r={};
  G.mode='presnap';pp.gsWrite();const o=JSON.parse(localStorage.getItem(k));
  /* (a) a pre-2.41 snapshot with a seed = a NEW game */
  delete o.g.drv;localStorage.setItem(k,JSON.stringify(o));S.stx={drv:0};pp.gsResume();r.seed=[pp.G().drv];
  /* (b) a pre-2.41 snapshot without a seed = CLASSIC, even in a save marked NEW */
  const G2=pp.G();G2.mode='presnap';pp.gsWrite();const o2=JSON.parse(localStorage.getItem(k));delete o2.g.drv;delete o2.g.dseed;delete o2.g.dsim;localStorage.setItem(k,JSON.stringify(o2));S.stx={drv:1};pp.gsResume();r.noseed=[pp.G().drv];
  /* (c) a 2.41 snapshot keeps its own mode */
  const G3=pp.G();G3.drv=1;G3.dseed=5;G3.mode='presnap';pp.gsWrite();S.stx={drv:0};pp.gsResume();r.keep=[pp.G().drv];
  return r});
 ok(snap.seed[0]===1&&snap.noseed[0]===0&&snap.keep[0]===1,'a resumed game keeps the mode it started in: old+seed NEW, old without seed CLASSIC, new snapshot as saved ('+JSON.stringify(snap)+')');
 /* 2. NEW drives and the v2.40 opponent timeouts together (a plain new league game, no __DRV) */
 const dr=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('E','NFL'),1);pp.startGame();return pp.G().drv});
 await toPre(p);
 const od=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.qLen=180;G.half=true;G.ot=false;G.me=14;G.op=0;G.to={me:3,op:3};G.clock=120;let found=-1;   /* v4.45: qLen 180 keeps the old 120 s late line (#105) */
  for(let sd=1;sd<500&&found<0;sd++){G.dseed=sd;G.ost.dr=0;try{const s=pp.simOppDrv(25,null);if(!s.cut&&s.stop==null&&s.time>=50&&s.time<=110&&s.pl.length>=4)found=sd}catch(e){}}
  G.dseed=found;G.ost.dr=0;G.clock=120;G.half=true;G.me=14;G.op=0;G.to={me:3,op:3};pp.oppDrive(25,null);
  return{drv:G.drv,found,to:G.to.op,err:window.__toerr||null,derr:window.__drverr||null}});
 ok(dr===1&&od.drv===1&&od.found>0&&od.to<3&&!od.err&&!od.derr,'NEW drives and the v2.40 opponent timeouts work together (timeouts left '+od.to+')');
 /* 3. the nine picks: the exhibition setup, the sheet, the game */
 const ex=async(i)=>{await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('EX',1);pp.openExh()});
  const btn=await p.evaluate(()=>{const e=document.querySelector('#exh [data-ex=pers]');const r=e&&e.getBoundingClientRect();return{t:e?e.textContent:null,h:r?r.height:0}});
  await p.click('#exh [data-ex=pers]');await p.waitForTimeout(100);
  const sh=await p.evaluate(()=>{const e=document.getElementById('pers');return{on:e.classList.contains('on'),rows:e.querySelectorAll('[data-pk]').length,txt:e.textContent,hs:[...e.querySelectorAll('[data-pk]')].map(x=>x.getBoundingClientRect().height)}});
  if(i!=null)await p.click('#pers [data-pk="'+i+'"]');else await p.click('#pers [data-pk="a"]');await p.waitForTimeout(100);
  return{btn,sh}};
 const r0=await ex(null);
 ok(r0.btn.h>=44,'the PERSONALITY button is at least 44 px tall ('+Math.round(r0.btn.h)+')');
 ok(r0.sh.on&&r0.sh.rows===10&&r0.sh.hs.slice(0,9).every(h=>h>=44),'the sheet shows AUTO and the eight classes, each row 44 px or more ('+r0.sh.rows+' buttons incl. CLOSE)');
 ok(/GROUND AND POUND/i.test(r0.sh.txt)&&/AIR RAID/i.test(r0.sh.txt)&&/WEST COAST/i.test(r0.sh.txt)&&/GAMBLER/i.test(r0.sh.txt)&&/BLITZ HAPPY/i.test(r0.sh.txt)&&/PASS HEAVY/i.test(r0.sh.txt)&&/BALANCED/i.test(r0.sh.txt)&&/RUN HEAVY/i.test(r0.sh.txt),'the eight class names are on the sheet');
 ok(/runs on about 65% of plays/i.test(r0.sh.txt)&&/throws on about 72% of plays/i.test(r0.sh.txt),'each class has its "in words" sentence');
 ok(/most of a personality shows with new drives/i.test(r0.sh.txt)===false,'with NEW drives the sheet has no CLASSIC line');
 const picks=[];
 for(let i=0;i<8;i++){await ex(i);
  const g=await p.evaluate(()=>{const pp=window.__pp;const line=[...document.querySelectorAll('#exh .scout')].map(x=>x.textContent).join('|');const rec=JSON.stringify(pp.persRec(pp.PERS.ex));
   document.querySelector('#exh [data-ex=go]').click();const G=pp.G();return{rec,line,psty:JSON.stringify(G.psty||null),opp:JSON.stringify(pp.styOpp()),exh:G.exh,want:JSON.stringify(pp.styNorm(pp.STY_CLS[pp.PERS_I]||null))}});
  picks.push(g)}
 const cls=await p.evaluate(()=>window.__pp.STY_CLS.map(c=>JSON.stringify(window.__pp.styNorm(c))));
 ok(picks.every((g,i)=>g.psty===cls[i]&&g.opp===cls[i]&&g.exh),'the eight picks give their class records in the game (G.psty and the opponent record) ');
 await ex(null);
 const au=await p.evaluate(()=>{const pp=window.__pp;document.querySelector('#exh [data-ex=go]').click();const G=pp.G();return{psty:G.psty,opp:pp.styOpp(),line:document.querySelectorAll('#exh .scout').length}});
 ok(au.psty===undefined&&au.opp===null,'AUTO stores nothing on the game and gives no record');
 /* PERS is forgotten when the game starts; a game started again has no pick */
 ok(await p.evaluate(()=>window.__pp.PERS.ex)===null,'the pick is forgotten when the game starts');
 /* scouting line text on the setup: shows for a pick, hidden by the setting */
 await ex(1);
 const sl=await p.evaluate(()=>{const pp=window.__pp;pp.openExh();const a=[...document.querySelectorAll('#exh .scout')].map(x=>x.textContent);pp.v24Set('sn',0);pp.openExh();const b=document.querySelectorAll('#exh .scout').length;pp.v24Set('sn',1);return{a,b}});
 ok(sl.a.length===1&&/passes a lot/i.test(sl.a[0])&&sl.b===0,'the exhibition setup shows the line for a pick (AIR RAID: '+sl.a[0]+') and SCOUTING NOTE OFF hides it');
 /* REMATCH passes the pick on */
 const rm=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('RM',1);pp.openExh();pp.PERS.ex=3;document.querySelector('#exh [data-ex=go]').click();const G=pp.G(),w=JSON.stringify(G.psty),f=G.first;G.me=7;G.op=0;pp.endGame();return{w,f,ag:document.getElementById('bAgain').textContent}});
 await p.click('#bAgain');await p.waitForTimeout(200);
 const rm2=await p.evaluate(()=>{const G=window.__pp.G();return{psty:JSON.stringify(G.psty),first:G.first}});
 ok(rm.ag==='PLAY AGAIN'&&rm2.psty===rm.w&&rm2.first!==rm.f,'REMATCH plays the same personality and flips the kickoff');
 /* the classic NEXT GAME card: button, pick, line, game */
 const cl=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('HUB',2);pp.renderHub();const b=document.querySelector('#hub [data-pers=cl]');return{has:!!b,h:b?b.getBoundingClientRect().height:0,sc:document.querySelectorAll('#hub .scout').length}});
 ok(cl.has&&cl.h>=44&&cl.sc===0,'the classic NEXT GAME card has the PERSONALITY button (44 px) and no line for AUTO');
 await p.click('#hub [data-pers=cl]');await p.waitForTimeout(100);
 await p.click('#pers [data-pk="0"]');await p.waitForTimeout(100);
 const cl2=await p.evaluate(()=>{const l=(document.querySelector('[data-nx=scout]').click(),[document.querySelector('.nxsc').innerText]);document.querySelector('[data-nx=x]').click();return{l,btn:document.querySelector('#hub [data-pers=cl]').textContent}});
 ok(cl2.l.length===1&&/runs a lot/i.test(cl2.l[0])&&/ground and pound/i.test(cl2.btn),'the card shows the pick and its line ('+cl2.l[0]+')');
 const cl3=await p.evaluate(()=>{const pp=window.__pp;document.querySelector('#hub [data-act=play]').click();const G=pp.G();return JSON.stringify(G.psty)});
 ok(cl3===cls[0],'the classic game plays the picked class');
 /* the CLASSIC line on the sheet, and not in a league */
 const cx=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('CX',2);pp.S().stx={drv:0};pp.renderHub();return 1});
 await p.click('#hub [data-pers=cl]');await p.waitForTimeout(100);
 ok(/most of a personality shows with new drives/i.test(await p.evaluate(()=>document.getElementById('pers').textContent)),'with CLASSIC drives the sheet adds "Most of a personality shows with NEW drives."');
 await p.click('#pers [data-pk="x"]');
 const lh=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('LG','NFL'),1);pp.renderHub();const a=!!document.querySelector('#hub [data-pers]');
  const d=pp.stdDraft('PROOF 8');pp.stdNew(d,2);pp.renderHub();const c=!!document.querySelector('#hub [data-pers]');return{a,c}});
 ok(!lh.a&&!lh.c,'a league game (Simple or Standard) has no PERSONALITY button');
 /* a league team's own record shows as the scouting line on the league NEXT GAME card */
 const lg2=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('LS','NFL'),1);const S=pp.S();S.lg.teams.forEach(t=>{t.sty=pp.persRec(3)});pp.renderHub();
  const see=()=>{document.querySelector('[data-nx=scout]').click();const t=document.querySelector('.nxsc').innerText;document.querySelector('[data-nx=x]').click();return t},a=[see()];pp.v24Set('sn',0);pp.renderHub();const off=/Offense:/.test(see())?1:0;pp.v24Set('sn',1);
  S.lg.teams.forEach(t=>{delete t.sty});pp.renderHub();const none=/Offense:/.test(see())?1:0;return{a,off,none}});
 ok(lg2.a.length===1&&/goes for two/i.test(lg2.a[0])&&lg2.off===0&&lg2.none===0,'a league NEXT GAME card shows the opponent team\'s own scouting line (GAMBLER: '+lg2.a[0]+'); SCOUTING NOTE OFF or no record = no line')
 /* 4. the phrase table */
 const tbl=await p.evaluate(()=>{const pp=window.__pp;const names=pp.PERS_N.map(x=>x[0]);const lines=pp.STY_CLS.map(c=>pp.scoutPhrases(c));
  return{names,lines,def:pp.scoutPhrases(null),none:pp.scoutPhrases({v:1,pass:0,tend:'hash',depth:0,aggr:.5,two:0,tempo:1,hurry:0,blitz:0})}});
 console.log('SCOUT LINES');tbl.names.forEach((n,i)=>console.log('  '+n+': '+tbl.lines[i].join(', ')));
 ok(tbl.lines.every(l=>l.length>=1&&l.length<=2),'every class shows one or two phrases');
 ok(new Set(tbl.lines.map(l=>l.join('|'))).size===8,'the eight lines are all different');
 ok(tbl.def.length===0&&tbl.none.length===0,'no record (or the default) gives no line');
 /* 5. their blitz on your snaps: blitz 0 draws exactly as before; blitz >0 sends more rushers */
 const bl=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('BL','NFL'),1);pp.startGame();const G=pp.G(),D=(pp.DEF_BASIC||pp.DEFD.filter(d=>!d.nw)).filter(d=>!d.sy);   /* v4.05: the BASIC list (15 since v4.05; GOAL LINE only on short yardage) */
  const old=()=>{let t=0;for(const s of D)t+=s.w||1;let r=pp.grn()*t;for(const s of D){r-=s.w||1;if(r<=0)return s}return D[0]};   /* v3.93: the old draw, from the game stream like pickWeighted */
  const seq=(f,seed)=>{Math.random=window.__mb(seed);G.rs=seed;const o=[];for(let i=0;i<200;i++)o.push(f().id);return o.join(',')};
  const same=seq(old,77)===seq(pp.pickWeighted,77);
  const press=(rec,seed)=>{G.psty=rec;Math.random=window.__mb(seed);G.rs=seed;let n=0,N=4000;for(let i=0;i<N;i++){const s=pp.pickWeighted();if([...s.lb,...s.db].some(x=>!x.as))n++}return n/N};
  const p0=press(null,5),pB=press(pp.persRec(4),5),pG=press(pp.persRec(0),5);G.psty=pp.persRec(6);const bal=seqEq=1;
  G.psty=pp.persRec(6);const same2=seq(old,31)===seq(pp.pickWeighted,31);G.psty=undefined;
  return{same,same2,p0,pB,pG,lean:[pp.defLean({lb:[{as:null}],db:[]},1),pp.defLean({lb:[{as:{z:[1,1,1]}}],db:[]},-1)]}});
 ok(bl.same&&bl.same2,'blitz 0 (no record, or BALANCED): the same 200 defense picks as the old draw from the same seed');
 ok(bl.pB>bl.p0+.05&&bl.pG<=bl.p0+.001,'a BLITZ HAPPY opponent sends extra rushers more often ('+bl.p0.toFixed(3)+' -> '+bl.pB.toFixed(3)+'); GROUND AND POUND leans to zone ('+bl.pG.toFixed(3)+')');
 ok(bl.lean[0]===1.5&&bl.lean[1]===1.5,'the lean is x1.5 at full blitz and x1.5 for zone at blitz -1 (small: x1.1 for GROUND AND POUND)');
 /* 6. the SETTINGS row SCOUTING NOTE */
 const rows=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('ST',1);pp.HS.set='play';pp.STP.D.sub='more';pp.openSet();const g=document.getElementById('gset');return{sn:!!g.querySelector('.snw [data-v24=sn1]'),n:g.querySelectorAll('.stw').length}});
 ok(rows.sn,'SETTINGS has the SCOUTING NOTE ON / OFF row');
 ok(p.errs.length===0,'no page errors '+p.errs.slice(0,2));
 await ctx.close();await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
