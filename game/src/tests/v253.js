const PPV=require('./ver.js');
/* v2.53 suite: THE MENUS. PART A: HOME (seven buttons, CONTINUE), MY LEAGUES (cards only), the team-color header card on every league tab, the seven-item league menu, SETTINGS (four tabs in a league, three on HOME, every old row once), the linked code in SETTINGS > LEAGUE and off NEXT GAME, one playbook per player (merge, edit in one league seen in the other and on HOME, BACK UP ALL LEAGUES carries it).
   PART B (added below when built): the face-off picture, tap a team, no locker room, one EXHIBITION, the SIM GAME result. Needs the dev server on :8140. No screenshots. */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'http://localhost:8140/index.html';
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const open=async(b,w,h,title,pre)=>{const ctx=await b.newContext({viewport:{width:w||844,height:h||390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
 await p.addInitScript(([title])=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;if(title)window.__TITLE=true},[!!title]);
 if(pre)await p.addInitScript(pre);
 await p.goto(NEW);await p.waitForTimeout(300);return p};
const E=(p,f,a)=>p.evaluate(f,a);
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 let p=await open(b,844,390,true);
 ok(await E(p,()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.55');
 /* ===== HOME: no leagues ===== */
 let h=await E(p,()=>{const D=document;return{on:D.getElementById('ttl').classList.contains('on'),btns:[...D.querySelectorAll('#ttl .btn:not([data-ac])')].map(x=>x.textContent),cont:!!D.querySelector('#ttl [data-tt=cont]'),yel:[...D.querySelectorAll('#ttl .btn:not(.alt)')].map(x=>x.textContent),pulse:!!D.querySelector('#ttl .qsp')}});
 ok(h.on,'HOME is up on a device with no saves');
 ok(h.btns.join()==='MY LEAGUES,NEW LEAGUE,EXHIBITION,PLAYBOOK,HOW TO PLAY,SETTINGS','no league: the six destination buttons ('+h.btns+')');
 ok(!h.cont,'no league: no CONTINUE card');
 ok(h.yel.join()==='EXHIBITION','no league: EXHIBITION is the yellow button ('+h.yel+')');
 ok(h.pulse,'a fresh device keeps the first-launch pulse on EXHIBITION');
 /* ===== a league: CONTINUE ===== */
 const mk=async(name)=>E(p,n=>{const pp=window.__pp;const d=pp.stdDraft(n);pp.stdNew(d,2);pp.saveNow();return pp.S().id},name);
 const idA=await mk('ALPHA LG');
 await E(p,()=>{window.__pp.openHome()});
 h=await E(p,()=>{const D=document;return{btns:[...D.querySelectorAll('#ttl .btn:not([data-ac])')].map(x=>x.textContent),yel:[...D.querySelectorAll('#ttl .btn:not(.alt)')].map(x=>x.textContent),card:D.querySelector('#ttl .hsk')&&D.querySelector('#ttl .hsk').innerText}});
 ok(h.btns.join()==='CONTINUE,MY LEAGUES,NEW LEAGUE,EXHIBITION,PLAYBOOK,HOW TO PLAY,SETTINGS','HOME has the seven buttons ('+h.btns+')');
 ok(h.yel.join()==='CONTINUE','with a league CONTINUE is the one yellow button ('+h.yel+')');
 ok(/ALPHA LG/i.test(h.card||''),'the CONTINUE card names the league ('+(h.card||'').replace(/\n/g,' | ')+')');
 const idB=await mk('BRAVO LG');
 await E(p,()=>{window.__pp.openHome()});
 ok(/BRAVO LG/i.test(await E(p,()=>document.querySelector('#ttl .hsk').innerText)),'CONTINUE shows the last-played league (BRAVO)');
 await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(250);await p.click('#menu [data-play]');await p.waitForTimeout(150);
 let s=await E(p,()=>({hub:document.getElementById('hub').classList.contains('on'),id:window.__pp.S().id,ttl:document.getElementById('ttl').classList.contains('on')}));
 ok(s.hub&&s.id===idB&&!s.ttl,'CONTINUE opens the last league (its NEXT GAME screen) and HOME goes away');
 /* ===== the team-color card on every league tab, the seven items ===== */
 const nav=await E(p,()=>[...document.querySelectorAll('#nav button')].map(x=>x.querySelector('.s').textContent+'/'+x.querySelector('.l').textContent));
 ok(nav.join()==='Game/NEXT GAME,League/LEAGUE,Team/MY TEAM,Book/PLAYBOOK,Look/CUSTOMIZE,Exhib/EXHIBITION,Settings/SETTINGS','the seven menu items ('+nav+')');
 ok(!(await E(p,()=>[...document.querySelectorAll('#nav button')].some(x=>/MORE/.test(x.textContent)))),'MORE is gone');
 const mini=await E(p,()=>Math.min(...[...document.querySelectorAll('#nav button')].map(x=>x.getBoundingClientRect().height)));
 ok(mini>=43.5,'every rail item is 44 px or more tall ('+mini+')');
 const tabs=['game','league','team','book','look','exh','set'];let bad=[];
 for(const k of tabs){await p.click('#nav [data-shn='+k+']');await p.waitForTimeout(120);
  const r=await E(p,()=>{const t=document.getElementById('top'),cs=getComputedStyle(t),D=document,L=window.__pp.S().lg,me=L.teams[L.me];return{cls:t.className,txt:t.innerText.replace(/\n/g,' | '),bg:cs.backgroundColor,prim:me.col.c,team:window.__pp.S().name,lg:L.name,home:!!t.querySelector('[data-shh=home]'),sw:!!t.querySelector('[data-shh=sw]'),cr:!!t.querySelector('.cr'),w:t.scrollWidth<=t.clientWidth+1}});
  const hex=r.prim.replace('#',''),rgb='rgb('+[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)).join(', ')+')';
  if(!(r.cls.includes('tc')&&r.bg===rgb&&r.txt.toUpperCase().includes(r.team.toUpperCase())&&r.txt.toUpperCase().includes(r.lg.toUpperCase())&&r.home&&r.sw&&r.cr&&r.w))bad.push(k+':'+JSON.stringify(r));}
 ok(bad.length===0,'the team-color card (primary background, team, league, week and record, CREDITS, HOME, SWITCH) is on all seven tabs '+bad.join(' ; '));
 /* HOME and SWITCH */
 await p.click('#top [data-shh=sw]');await p.waitForTimeout(120);
 s=await E(p,()=>({scr:window.__pp&&document.getElementById('menu').classList.contains('on'),cards:document.querySelectorAll('#mbody .hsc').length,title:document.querySelector('#top b').textContent,nav:getComputedStyle(document.getElementById('nav')).display}));
 ok(s.scr&&s.cards===2&&s.title==='MY LEAGUES'&&s.nav==='none','SWITCH goes to MY LEAGUES: a card per league, no league menu ('+JSON.stringify(s)+')');
 /* MY LEAGUES only picks */
 s=await E(p,()=>{const D=document,m=D.getElementById('mbody');return{rn:m.querySelectorAll('[data-rn]').length,del:m.querySelectorAll('[data-del]').length,ex:m.querySelectorAll('[data-bk=export]').length,play:m.querySelectorAll('[data-play]').length,tags:[...m.querySelectorAll('.hsc:not(.hsx) .hsm')].map(x=>x.textContent),bar:[...m.querySelectorAll('.abar .btn')].map(x=>x.textContent),card:m.querySelector('.hsc').innerText.replace(/\n/g,' | '),rec:/0-0/.test(m.querySelector('.hsc').innerText),hp:!!D.querySelector('#top [data-shh=home]')}});
 ok(s.rn===0&&s.del===0&&s.ex===0,'MY LEAGUES has no RENAME, DELETE or EXPORT');
 ok(s.play===2&&s.tags.length===2&&s.tags.every(t=>/^STANDARD/.test(t)),'each league is a card with a tag (v3.37: in the card\'s last line) ('+s.tags+') and a tap opens it');
 ok(s.bar.join()==='NEW LEAGUE,JOIN LEAGUE,BACKUPS AND CODES','the bottom bar: NEW LEAGUE, JOIN LEAGUE, BACKUPS AND CODES ('+s.bar+')');
 ok(/week/i.test(s.card)&&s.rec&&s.hp,'a card shows the week and the record ('+s.card+') and the screen has a HOME button');
 await p.click('#top [data-shh=home]');await p.waitForTimeout(120);
 ok(await E(p,()=>document.getElementById('ttl').classList.contains('on')),'HOME button returns to HOME');
 await p.click('#ttl [data-tt=lg]');await p.waitForTimeout(100);
 await p.click('#mbody [data-play="'+idA+'"]');await p.waitForTimeout(200);
 ok(await E(p,i=>window.__pp.S().id===i&&document.getElementById('hub').classList.contains('on'),idA),'tapping a card opens that league');
 /* ===== SETTINGS ===== */
 await p.click('#nav [data-shn=set]');await p.waitForTimeout(100);
 s=await E(p,()=>({sub:[...document.querySelectorAll('#sub button')].map(x=>x.textContent)}));
 ok(s.sub.join()==='GAME,DISPLAY,DEVICE,LEAGUE','SETTINGS has four tabs inside a league ('+s.sub+')');
 const rows={};
 for(const [k,t] of [['game','GAME'],['disp','DISPLAY'],['dev','DEVICE'],['lg','LEAGUE']]){
  await p.click('#sub [data-shs='+k+']');await p.waitForTimeout(80);
  rows[k]=await E(p,()=>{const g=document.getElementById('gset');return{lab:[...g.querySelectorAll('.stw>.row>.sm:first-child')].map(x=>x.textContent.trim().toUpperCase()),tp:g.querySelectorAll('.tph').length,btn:[...g.querySelectorAll('button')].map(x=>x.textContent.trim())}})}
 const all=[].concat(rows.game.lab,rows.disp.lab,rows.dev.lab).join('|');
 for(const l of ['GAME SPEED','CALL YOUR DEFENSE','TIMEOUTS','PLAY DETAIL','SCOUTING NOTE','UPRIGHT PLAY','TEAM COLOR AUTO-FIX','FIELD LOOK','PARK VIEW','HIT EFFECTS','THEME','SOUND','SHARE GAME STATS'])
  ok(all.split('|').filter(x=>x.indexOf(l)===0).length===1,'row '+l+' is present once in the three phone tabs');
 ok(rows.lg.lab.join('|').includes('DRIVE')&&rows.lg.lab.join('|').includes('LEVEL')&&rows.lg.lab.join('|').includes('QUARTER'),'LEAGUE tab keeps DRIVE, LEVEL, QUARTER ('+rows.lg.lab+')');
 ok(['RENAME','BACK UP (CODE OR FILE)','DELETE LEAGUE'].every(x=>rows.lg.btn.includes(x)),'LEAGUE tab: RENAME, BACK UP, DELETE LEAGUE ('+rows.lg.btn.filter(x=>x.length>6)+')');
 ok(rows.game.tp===0&&rows.disp.tp===0&&rows.dev.tp===0&&rows.lg.tp===0,'v2.71: no THIS PHONE chips on any tab ('+[rows.game.tp,rows.disp.tp,rows.dev.tp,rows.lg.tp]+')');
 ok(rows.dev.btn.includes('HOW TO PLAY')&&rows.dev.btn.includes('SEND REPORT'),'DEVICE has HOW TO PLAY and SEND REPORT');
 await p.click('#sub [data-shs=dev]');
 ok(await E(p,()=>/YOUR ACCOUNT/i.test(document.getElementById('gset').innerText)&&/sign/i.test(document.getElementById('gset').innerText)),'DEVICE has the account card');
 /* rename in the LEAGUE tab, delete asks twice */
 await p.click('#sub [data-shs=lg]');await p.click('#gset [data-hs=ren]');await p.fill('#rnn','RENAMED LG');await p.click('#gset [data-hs=rensave]');await p.waitForTimeout(120);
 ok(/RENAMED LG/i.test(await E(p,()=>document.getElementById('top').innerText)),'RENAME in SETTINGS > LEAGUE changes the league name in the card');
 const n0=await E(p,()=>window.__pp.rdIdx().length);
 await p.click('#gset [data-hs=del]');ok((await E(p,()=>window.__pp.rdIdx().length))===n0&&/SURE/.test(await E(p,()=>document.getElementById('gset').innerText)),'DELETE LEAGUE asks "SURE?" first');
 await p.click('#gset [data-hs=delno]');
 /* ===== linked code ===== */
 await E(p,()=>{const pp=window.__pp,S=pp.S();S.lnk={code:'QX7K2M',nm:'ME',uid:'u1',lastSync:Date.now(),queue:[],lastMeta:{},st:null}});
 await p.click('#nav [data-shn=game]');await p.waitForTimeout(150);
 const gm=await E(p,()=>document.getElementById('hub').innerText);
 ok(!/QX7K2M/i.test(gm),'the linked league code is not on NEXT GAME');
 await p.click('#nav [data-shn=set]');await p.click('#sub [data-shs=lg]');await p.waitForTimeout(100);
 ok(/QX7K2M/i.test(await E(p,()=>document.getElementById('gset').innerText)),'the linked league code is in SETTINGS > LEAGUE');
 await E(p,()=>{delete window.__pp.S().lnk});
 /* ===== HOME > SETTINGS has three tabs ===== */
 await E(p,()=>window.__pp.openHome());await p.click('#ttl [data-tt=set]');await p.waitForTimeout(100);
 s=await E(p,()=>({sub:[...document.querySelectorAll('#sub button')].map(x=>x.textContent),nav:getComputedStyle(document.getElementById('nav')).display,hb:!!document.querySelector('#top [data-shh=home]'),acc:/RENAME|DELETE LEAGUE/.test(document.getElementById('gset').innerText)}));
 ok(s.sub.join()==='GAME,DISPLAY,DEVICE'&&s.nav==='none'&&s.hb,'HOME > SETTINGS has GAME, DISPLAY and DEVICE only, no league menu, a HOME button ('+s.sub+')');
 await E(p,()=>window.__pp.hsSetTab('lg'));ok(!(await E(p,()=>/DELETE LEAGUE/.test(document.getElementById('gset').innerText))),'no LEAGUE tab on HOME');
 /* ===== other HOME destinations come back with a HOME button ===== */
 for(const k of ['lg','new','ex','pb','help','set']){
  await E(p,()=>window.__pp.openHome());await p.click('#ttl [data-tt='+k+']');await p.waitForTimeout(120);
  const r=await E(p,()=>({hb:!!document.querySelector('#top [data-shh=home]'),vis:getComputedStyle(document.getElementById('top')).display!=='none',ttl:document.getElementById('ttl').classList.contains('on'),nav:getComputedStyle(document.getElementById('nav')).display}));
  ok(r.hb&&r.vis&&!r.ttl&&r.nav==='none','HOME > '+k+' has a header with HOME and no league menu');}
 /* ===== ONE PLAYBOOK ===== */
 await p.close();
 p=await open(b,844,390,false);
 const seeds=await E(p,()=>{const pp=window.__pp;const d1=pp.stdDraft('PBA');pp.stdNew(d1,1);pp.openBook();const a=pp.S();const base=JSON.parse(JSON.stringify(a.plays[0]));
  const q=JSON.parse(JSON.stringify(base));q.name='ALPHA ONE';q.p[1].x=q.p[1].x+4;a.plays.push(q);pp.saveNow();const ia=a.id;
  const d2=pp.stdDraft('PBB');pp.stdNew(d2,3);pp.openBook();const bb=pp.S();const r=JSON.parse(JSON.stringify(base));r.name='BRAVO TWO';r.p[1].y=r.p[1].y+4;bb.plays.push(r);
  const c=JSON.parse(JSON.stringify(base));c.name='ALPHA ONE';c.p[1].x=c.p[1].x-5;bb.plays.push(c);   /* same name, other routes */
  pp.saveNow();return{ia,ib:bb.id,n:bb.plays.length,pa:JSON.parse(JSON.stringify(a.plays)),pb:JSON.parse(JSON.stringify(bb.plays))}});
 /* make the two saves differ the way old saves do (each league has its own plays), then forget the one playbook: the next start merges every save */
 const old=await E(p,({ia,ib,pa,pb})=>{const g=k=>JSON.parse(localStorage.getItem('pixelPigskin.slot.'+k)||localStorage.getItem(Object.keys(localStorage).find(x=>x.endsWith(k))));
  const keyOf=k=>Object.keys(localStorage).find(x=>x.endsWith(k)&&!/idx|\.bak|\.next/.test(x));
  const a=JSON.parse(localStorage.getItem(keyOf(ia))),b2=JSON.parse(localStorage.getItem(keyOf(ib)));a.plays=pa;b2.plays=pb;   /* v2.79: a save no longer holds plays; put them back the way an old save had them */
  const base=a.plays.filter(x=>x.name!=='ALPHA ONE'&&x.name!=='BRAVO TWO');
  const A=a.plays.find(x=>x.name==='ALPHA ONE')||b2.plays.find(x=>x.name==='ALPHA ONE'),Bq=b2.plays.find(x=>x.name==='BRAVO TWO'),C=b2.plays.filter(x=>x.name==='ALPHA ONE').pop();
  a.plays=base.concat([A]);b2.plays=base.concat([Bq,C]);
  return{ka:keyOf(ia),va:JSON.stringify(a),kb:keyOf(ib),vb:JSON.stringify(b2)}},seeds);
 /* v2.79: the app saves the open league when the page goes away, and a save no longer holds plays; so the old-style saves are written at the start of the next page, once */
 await p.addInitScript(([x])=>{try{if(sessionStorage.getItem('pp253old'))return;sessionStorage.setItem('pp253old','1');localStorage.setItem(x.ka,x.va);localStorage.setItem(x.kb,x.vb);localStorage.removeItem('pixelPigskin.playbook')}catch(e){}},[old]);
 await p.reload();await p.waitForTimeout(400);
 const m=await E(p,()=>{const l=window.__pp.pbList();return{names:l.map(x=>x.name),n:l.length,max:window.__pp.PBK.raised}});
 ok(m.names.includes('ALPHA ONE')&&m.names.includes('BRAVO TWO'),'first run: two leagues with different custom plays end with both ('+m.names.filter(x=>/ALPHA|BRAVO/.test(x))+')');
 ok(m.names.includes('ALPHA ONE 2')&&m.names.filter(x=>x==='ALPHA ONE').length===1,'same name, different routes = both, the second renamed " 2"');
 ok(new Set(m.names).size===m.names.length,'no play appears twice (same name and routes = one)');
 /* an edit in one league shows in the other and on HOME */
 const ed=await E(p,({ia,ib})=>{const pp=window.__pp;let s=pp.loadSlot(ia);pp.openHome&&0;window.__pp.S&&0;
  const A=pp.loadSlot(ia);A.plays.find(x=>x.name==='BRAVO TWO').p[1].x=77;const bl=pp.pbList().find(x=>x.name==='BRAVO TWO').p[1].x;
  const B=pp.loadSlot(ib);return{inA:A.plays===pp.pbList(),inB:B.plays.find(x=>x.name==='BRAVO TWO').p[1].x,bl}},seeds);
 ok(ed.inA&&ed.inB===77&&ed.bl===77,'an edit made in one league shows in the other ('+ed.inB+')');
 await E(p,()=>{const pp=window.__pp;pp.hmOpen('pb')});await p.waitForTimeout(150);
 const hb=await E(p,()=>({scr:document.getElementById('book').classList.contains('on'),x:window.__pp.S().plays.find(x=>x.name==='BRAVO TWO').p[1].x,cards:document.querySelectorAll('#book [data-bp]').length,n:window.__pp.pbList().length}));
 ok(hb.scr&&hb.cards===hb.n,'HOME > PLAYBOOK is the same BOOK screen with every play ('+hb.cards+')');
 await E(p,()=>{const pp=window.__pp;pp.S().plays.find(x=>x.name==='BRAVO TWO').name='BRAVO EDIT';pp.save&&pp.save()});
 const all2=await E(p,async()=>{const pp=window.__pp;const code=await pp.exportCode('all',{raw:true});const u=await pp.bkUnpack(code);return{pb:(u.playbook||[]).map(x=>x.name),ok:u.ok}});
 ok(all2.ok&&all2.pb.includes('BRAVO EDIT')&&all2.pb.includes('ALPHA ONE'),'BACK UP ALL LEAGUES carries the playbook ('+all2.pb.length+' plays)');
 /* an imported code merges the same way */
 const imp=await E(p,async()=>{const pp=window.__pp;const l=pp.pbList();const before=l.length;const u={ok:true,items:[],playbook:[(()=>{const c=JSON.parse(JSON.stringify(l[0]));c.name='FROM CODE';c.p[0].d+=1;return c})(),JSON.parse(JSON.stringify(l[1]))]};   /* v2.78: a play with the same routes under another name is no longer added, so the new play has other routes */pp.pbMerge(u.playbook);return{before,after:pp.pbList().length}});
 ok(imp.after===imp.before+1,'an imported playbook adds only the new play ('+imp.before+' -> '+imp.after+')');
 ok(p.errs.length===0,'no page errors in part A ('+p.errs.join(' | ')+')');
 /* ===================== PART B ===================== */
 p=await open(b,844,390,false);
 const lgId=await E(p,()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PB LG','NFL'),1);pp.saveNow();pp.renderHub();return pp.S().id});await p.waitForTimeout(250);
 /* the face-off picture */
 const px=()=>E(p,()=>{const c=document.querySelector('#hub .fop canvas'),x=c.getContext('2d'),w=c.width,hh=c.height;const cnt=h=>{const d=x.getImageData(h?w/2:0,0,w/2,hh).data;let k=0;for(let i=0;i<d.length;i+=4)if(!(d[i+1]>d[i]+20&&d[i+1]>d[i+2]+20))k++;return k};return{w,hh,l:cnt(0),r:cnt(1),dpr:window.devicePixelRatio,css:c.clientWidth,hash:x.getImageData(0,0,w,hh).data.reduce((a,v,i)=>(a*31+v+i)%1000003,7)}});
 let f=await px();
 ok(f.l>200&&f.r>200,'NEXT GAME: the face-off picture draws both teams ('+f.l+' / '+f.r+' pixels)');
 ok(f.w>=f.css*f.dpr-1,'the picture is sharp at the device pixel ratio ('+f.w+' px for '+f.css+' CSS px at '+f.dpr+'x)');
 const hbB=await E(p,()=>{const bs=[...document.querySelectorAll('#hub .fob')];return{n:bs.length,btn:bs.filter(x=>x.tagName==='BUTTON').length,tall:bs.every(x=>x.getBoundingClientRect().height>=44),txt:bs.map(x=>x.innerText.replace(/\n/g,' | '))}});
 ok(hbB.n===2&&hbB.btn===2&&hbB.tall,'each half is a button of at least 44 px ('+hbB.txt.join(' / ')+')');
 ok(/YOU/.test(hbB.txt[0])&&/HOME|AWAY/.test(hbB.txt[0])&&!/Tap a team to change it/.test(await E(p,()=>document.getElementById('hub').innerText)),'my half: name, YOU, the uniform; v3.37: no "Tap a team to change it" line on a league GAME card (EXHIBITION only)');
 ok(await E(p,()=>!document.getElementById('lock')&&!document.querySelector('#hub canvas[data-pos]')),'no locker room screen and no old poster figures');
 /* a tap opens the sheet; a pick changes the picture and is used at kickoff */
 await E(p,()=>document.querySelector('#hub [data-fot="next:0"]').click());await p.waitForTimeout(150);
 const sh=await E(p,()=>{const h=document.getElementById('fosh');return{on:!!h.querySelector('.czsheet'),card:!!h.querySelector('.hsc'),fig:!!h.querySelector('canvas.fo1'),unis:[...h.querySelectorAll('[data-fox^="u:"]')].map(x=>x.textContent),edit:!!h.querySelector('[data-fox=edit]'),done:!!h.querySelector('[data-fox=x]')}});
 ok(sh.on&&sh.card&&sh.fig&&sh.edit&&sh.done,'the sheet: team-color card, one figure, uniform row, EDIT COLORS AND UNIFORMS, DONE');
 ok(/HOME/.test(sh.unis.join())&&/AWAY/.test(sh.unis.join()),'the row has HOME and AWAY ('+sh.unis+')');
 const pickT=await E(p,()=>{const S=window.__pp.S(),t=S.lg.teams[S.lg.me],cur=t.wd?t.wd.sel.jersey:0,n=cur===1?'HOME':'AWAY';[...document.querySelectorAll('#fosh [data-fox^="u:"]')].find(x=>x.textContent===n).click();return n});   /* v3.37: the team is already dressed for the week's side, so pick the other one */
 const want=await E(p,()=>{const S=window.__pp.S(),t=S.lg.teams[S.lg.me];return{sel:Object.values(t.wd.sel).join(),j0:t.wd.jersey[0].main,j1:t.wd.jersey[1].main}});want.jer=pickT==='AWAY'?want.j1:want.j0;   /* v3.46: either side can be the one picked */
 ok(want.sel===(pickT==='AWAY'?'1,1,1,1':'0,0,0,0'),pickT+' is the wardrobe pick of my team ('+want.sel+')');
 await E(p,()=>document.querySelector('#fosh [data-fox=x]').click());await p.waitForTimeout(100);
 const f2=await px();
 ok(f2.hash!==f.hash,'the picture shows the new uniform');
 ok(new RegExp(pickT).test(await E(p,()=>document.querySelector('#hub [data-fot="next:0"] small').textContent)),'the half now says '+pickT);
 /* PLAY GAME: straight to kickoff, the pick is worn */
 await E(p,()=>document.querySelector('#hub [data-act=play]').click());await p.waitForTimeout(400);
 const kg=await E(p,()=>{const pp=window.__pp,g=pp.G(),S=pp.S();return{g:!!g,mode:g&&g.mode,jer:S.uni&&S.uni.jersey.main,lock:!!document.getElementById('lock')}});
 ok(kg.g&&!kg.lock,'PLAY GAME goes straight to the game with no locker room ('+kg.mode+')');
 ok(kg.jer===want.jer,'the uniform picked on NEXT GAME is the one worn ('+kg.jer+' = '+want.jer+')');
 ok(await E(p,()=>!!window.__pp.RUNU()),'TEAM COLOR AUTO-FIX still runs at kickoff (unisSet called by startGame)');
 await E(p,()=>{const pp=window.__pp;pp.gsClear&&pp.gsClear();pp.renderHub()});
 /* EXHIBITION: one screen, arrows, tap, KICK OFF */
 await E(p,()=>{const pp=window.__pp;pp.hmOpen('ex')});await p.waitForTimeout(200);
 const ex=await E(p,()=>{const D=document;return{pic:!!D.querySelector('#mbody .fop canvas'),arrows:D.querySelectorAll('#mbody .fa').length,names:[...D.querySelectorAll('#mbody .fn b')].map(x=>x.textContent),kick:!!D.querySelector('#mbody [data-xh=go]'),yel:[...D.querySelectorAll('#mbody .abar .btn:not(.alt)')].map(x=>x.textContent),on:!!D.querySelector('#mbody [data-xh=ol]'),quick:!!D.querySelector('#mbody [data-xh=quick]'),sel:!!D.getElementById('xhS')}});
 ok(ex.pic&&ex.arrows===4&&ex.names.length===2&&ex.kick&&ex.on&&ex.sel,'EXHIBITION is one screen: picture with four arrows, LEAGUE, ONLINE: PLAY A FRIEND, KICK OFF');
 ok(ex.yel.join()==='KICK OFF'&&!ex.quick,'KICK OFF is the one yellow button and QUICK START is gone ('+ex.yel+')');
 const before=ex.names.join('|');
 await E(p,()=>document.querySelector('#mbody [data-xh=b1]').click());await p.waitForTimeout(100);
 await E(p,()=>document.querySelector('#mbody [data-xh=a1]').click());await p.waitForTimeout(100);
 const af=await E(p,()=>[...document.querySelectorAll('#mbody .fn b')].map(x=>x.textContent).join('|'));
 ok(af!==before&&af.split('|')[0]!==af.split('|')[1],'the arrows change the teams ('+before+' > '+af+')');
 await E(p,()=>document.querySelector('#mbody [data-fot="exh:1"]').click());await p.waitForTimeout(150);
 ok(await E(p,()=>!!document.querySelector('#fosh .czsheet')&&!!document.querySelector('#fosh .hsc')),'a tap on a team opens the same sheet');
 await E(p,()=>[...document.querySelectorAll('#fosh [data-fox^="u:"]')].find(x=>x.textContent==='AWAY'||x.textContent==='HOME').click());
 const pickJ=await E(p,()=>{const pp=window.__pp;const k=Object.keys(pp.XH.ul)[0];return{k,v:pp.XH.ul[k]}});
 await E(p,()=>document.querySelector('#fosh [data-fox=x]').click());
 const lsBefore=await E(p,()=>JSON.stringify(Object.keys(localStorage).filter(k=>k!=='pixelPigskin.usg').sort().map(k=>k+':'+(k==='pixelPigskin.exh'?'':localStorage.getItem(k).length))));
 await E(p,()=>document.querySelector('#mbody [data-xh=go]').click());await p.waitForTimeout(400);
 const eg=await E(p,()=>{const pp=window.__pp;return{g:!!pp.G(),exh:pp.G()&&pp.G().exh,sbx:pp.S().sbx}});
 ok(eg.g&&eg.exh&&eg.sbx,'KICK OFF starts the exhibition game (throwaway league)');
 await E(p,()=>{const pp=window.__pp;pp.xhLeave&&pp.xhLeave()});await p.waitForTimeout(200);
 const lsAfter=await E(p,()=>JSON.stringify(Object.keys(localStorage).filter(k=>k!=='pixelPigskin.usg').sort().map(k=>k+':'+(k==='pixelPigskin.exh'?'':localStorage.getItem(k).length))));
 ok(lsBefore===lsAfter,'nothing saved changes by playing an exhibition');
 /* the HOME picture */
 await E(p,()=>{window.__TITLE=true;window.__pp.openHome&&window.__pp.ttlShow(true)});await p.waitForTimeout(200);
 const hmB=await E(p,()=>{const c=document.querySelector('#ttl .fop canvas');if(!c)return null;const x=c.getContext('2d'),d=x.getImageData(0,0,c.width,c.height).data;let k=0;for(let i=0;i<d.length;i+=4)if(!(d[i+1]>d[i]+20&&d[i+1]>d[i+2]+20))k++;return{k,art:!!document.querySelector('#ttl .ttart')}});
 ok(hmB&&hmB.k>200&&!hmB.art,'HOME shows the face-off picture in place of the field strip ('+(hmB&&hmB.k)+' pixels)');
 /* SIM GAME: the result screen */
 await E(p,(id)=>{const pp=window.__pp;pp.hmPlay(id)},lgId);await p.waitForTimeout(250);
 await E(p,()=>document.querySelector('#hub [data-act=sim]').click());await p.waitForTimeout(300);
 const sm=await E(p,()=>{const D=document,pp=window.__pp,S=pp.S(),L=S.lg,r=L.rec[L.me],post=D.getElementById('post');return{on:post.classList.contains('on'),h:(post.querySelector('.fsh')||{}).textContent,big:[...post.querySelectorAll('.fsc .big')].map(x=>+x.textContent),win:[...post.querySelectorAll('.fsc')].map(x=>!!x.querySelector('em')),winTxt:[...post.querySelectorAll('.fsc em')].map(x=>x.textContent),pic:!!post.querySelector('.fop canvas'),res:post.querySelector('.fres').innerText.replace(/\n/g,' | '),last:S.last,rec:r.w+'-'+r.l+(r.t?'-'+r.t:''),box:!!post.querySelector('#bBox'),go:!!post.querySelector('#bPostGo')}});
 ok(sm.on&&/^(WIN|LOSS|TIE)$/.test(sm.h)&&sm.pic&&sm.go&&!sm.box,'SIM GAME: full-screen result (v3.37: a big WIN / LOSS / TIE) with the picture and the main button, no box score the sim does not make');
 const lm=/^[WTL] (\d+)-(\d+) /.exec(sm.last);
 ok(!!lm&&sm.big[0]===+lm[1]&&sm.big[1]===+lm[2],'the scores on the cards are the score the league records ('+sm.big+' = '+sm.last+')');
 ok(sm.h===(+lm[1]>+lm[2]?'WIN':+lm[1]<+lm[2]?'LOSS':'TIE'),'v3.37: the big word matches my result ('+sm.h+', '+lm[1]+'-'+lm[2]+')');
 ok(sm.res.includes(sm.rec)&&/credits \+\d/i.test(sm.res),'the new record and the credits are the real ones ('+sm.res+')');
 await E(p,()=>document.querySelector('#post #bPostGo').click());await p.waitForTimeout(200);
 ok(await E(p,()=>document.getElementById('hub').classList.contains('on')),'CONTINUE goes back to NEXT GAME');
 ok(p.errs.length===0,'no page errors in part B ('+p.errs.join(' | ')+')');
 await b.close();
 console.log(`${n-fails}/${n} passed`);process.exit(fails?1:0)})();
