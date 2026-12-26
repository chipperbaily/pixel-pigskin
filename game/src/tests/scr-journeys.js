/* v4.86 (#197) SCREEN JOURNEYS: one screen manager (scrm.js). After every step, at 375x812 and 844x390:
   exactly one base screen is on; at most one overlay; no base screen that is off, or under an opaque overlay, is in layout; nothing outside the
   top layer is findable as a visible button; elementFromPoint at the center of each visible button of the top layer hits that button.
   Under a see-through overlay (the play window, MENU) the screen stays drawn but must be inert.
   Journeys: HOME (QUICK setup's KICK OFF not findable behind it) -> CONTINUE -> league -> PLAYBOOK -> a play's info -> SETTINGS (the info
   closes) -> HOME -> HOW TO PLAY -> close -> MY LEAGUES. usage: node scr-journeys.js */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 for(const vp of[{width:375,height:812},{width:844,height:390}]){const W=vp.width+'x'+vp.height;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__TITLE=1});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(W+': '+e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const check=async(name,exp)=>{await p.waitForTimeout(250);const r=await p.evaluate(()=>{const pp=window.__pp;pp.scrSync();const B=pp.SCR_BASE,OV=pp.SCR_OV,ov=pp.scrOpenOv(),cover=ov.some(k=>OV[k].cover);
    const on=B.filter(id=>{const e=document.getElementById(id);return e&&e.classList.contains('on')});
    const inLayout=B.filter(id=>{const e=document.getElementById(id);return e&&e.getClientRects().length>0&&(!e.classList.contains('on')||cover)});
    const top=ov.length?document.getElementById(ov[ov.length-1]):document.getElementById(on[0]);
    const vis=[...document.querySelectorAll('button, [data-tt], [data-a]')].filter(x=>x.offsetParent&&x.getClientRects().length);
    const outside=top?vis.filter(x=>!top.contains(x)&&!x.closest('[inert]')&&!x.closest('#nav')&&!x.closest('#gh,#hstrip,#saveNote,#app>.gm')&&x.closest('.screen')).map(x=>(x.id||x.textContent.trim()).slice(0,20)):[];
    const miss=[];if(top)for(const x of vis.filter(x=>top.contains(x)).slice(0,14)){const R=x.getBoundingClientRect();const cx=R.left+R.width/2,cy=R.top+R.height/2;if(cx<0||cy<0||cx>innerWidth||cy>innerHeight)continue;const h=document.elementFromPoint(cx,cy);if(h&&h.closest('#nav'))continue;   /* scrolled under the fixed bottom bar: off screen, not covered */if(h&&!x.contains(h)&&!h.contains(x))miss.push((x.textContent.trim()||x.id).slice(0,16)+' -> '+(h.id||h.className||h.tagName).toString().slice(0,20))}
    return{on,ov,inLayout,outside:[...new Set(outside)].slice(0,6),miss:miss.slice(0,4)}});
   ok(r.on.length===1&&r.ov.length<=1&&r.inLayout.length===0&&r.outside.length===0&&r.miss.length===0,W+' '+name+': one screen ['+r.on+'] overlay ['+r.ov+']'+(r.inLayout.length?' IN LAYOUT '+r.inLayout:'')+(r.outside.length?' FINDABLE BEHIND '+r.outside:'')+(r.miss.length?' COVERED '+r.miss:''));
   if(exp){const m=await p.evaluate(exp);ok(m===true,W+' '+name+': '+(m===true?'as expected':m))}};
  await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.HOME&&(pp.HOME.tab='ex');pp.renderHome();pp.show('menu');pp.ttlShow(true)});
  await check('1 HOME over the QUICK setup',()=>{const k=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&/KICK OFF|^MORE/.test(b.textContent.trim())&&!b.closest('#ttl'));return k.length===0?true:'findable behind HOME: '+k.map(b=>b.textContent.trim()).join(',')});
  await p.evaluate(()=>{const b=document.querySelector('#ttl [data-tt="lg"]');b&&b.click();const q=document.querySelector('#menu [data-play]');q&&q.click()});await check('2 LEAGUES -> the league');
  await p.evaluate(()=>window.__pp.openBook());await check('3 PLAYBOOK');
  await p.evaluate(()=>window.__pp.pdwPlay(0));await check('4 a play\'s info',()=>!!document.getElementById('dcip')||'no info screen');
  await p.evaluate(()=>window.__pp.openSet());await check('5 SETTINGS from the info screen',()=>!document.getElementById('dcip')?true:'the play info stayed open over SETTINGS');
  await p.evaluate(()=>window.__pp.ttlShow(true));await check('6 HOME');
  await p.evaluate(()=>window.__pp.openHelp());await check('7 HOW TO PLAY from HOME');
  await p.evaluate(()=>window.__pp.ttlShow(true));await check('8 back to HOME');
  await p.evaluate(()=>{window.__pp.ttlHide();window.__pp.show('menu')});await check('9 MY LEAGUES');
  /* v4.89 (#205): every overlay panel opens and closes through the screen manager (scrOvMake / scrOvShow / scrOvHide) */
  const ovCheck=async(id,open,close,name)=>{await p.evaluate(open);await p.waitForTimeout(250);
   const a=await p.evaluate(id=>{const pp=window.__pp;pp.scrSync();const e=document.getElementById(id),o=pp.SCR_OV[id];const base=pp.SCR_BASE.map(b=>document.getElementById(b)).filter(b=>b&&b.classList.contains('on'));
    return{on:!!e&&e.classList.contains('on'),listed:pp.scrOpenOv().includes(id),under:base.every(b=>o.cover?b.getClientRects().length===0:b.inert||!b.getClientRects().length)}},id);
   ok(a.on&&a.listed&&a.under,W+' 10 '+name+' opens through the manager (on, listed, the screen under it '+(a.under?'out of reach':'STILL REACHABLE')+') '+JSON.stringify(a));
   await p.evaluate(close);await p.waitForTimeout(250);
   const b2=await p.evaluate(id=>{const pp=window.__pp;pp.scrSync();const e=document.getElementById(id);const base=pp.SCR_BASE.map(b=>document.getElementById(b)).filter(b=>b&&b.classList.contains('on'));
    return{off:!e||!e.classList.contains('on'),focus:!(e&&e.contains(document.activeElement)),back:base.every(b=>b.getClientRects().length>0&&!b.inert)}},id);
   ok(b2.off&&b2.focus&&b2.back,W+' 10 '+name+' closes (off, no focus left inside, the screen under it back) '+JSON.stringify(b2))};
  await p.evaluate(()=>{window.__pp.ttlHide();window.__pp.renderHub()});
  await ovCheck('gl',()=>window.__pp.glOpen(),()=>window.__pp.glClose(),'GAME LOG');
  await ovCheck('cg',()=>window.__pp.cgOpen(),()=>window.__pp.cgClose(),'ACCOUNT');
  await ovCheck('rp',()=>window.__pp.rpOpen(),()=>window.__pp.rpClose(),'REPORT');
  await ovCheck('pers',()=>window.__pp.persOpen('ex',()=>{}),()=>{const e=document.getElementById('pers');e&&e.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))},'PERSONALITY');
  await ovCheck('bk',()=>window.__pp.bkOpenImport(),()=>{const b=document.querySelector('#bk [data-bk=close],#bk [data-bk=back],#bk .hcb');if(b)b.click();else{const e=document.getElementById('bk');e&&e.classList.remove('on')}},'BACKUPS');
  /* the in-game panels: a league game at its first snap */
  await p.evaluate(()=>{const pp=window.__pp;pp.renderHub();pp.startGame()});
  await p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap')return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(G&&G.mode==='dcall'){try{document.querySelector('#dcs .dcbar [data-dc=go]').click()}catch(e){}}await new Promise(r=>setTimeout(r,100))}});
  await ovCheck('hp',()=>window.__pp.helpOpen(),()=>window.__pp.helpClose(),'HOW TO PLAY (in the game)');
  await ovCheck('xp',()=>window.__pp.xpOpen(),()=>{const b=document.querySelector('#xp [data-xp=keep],#xp [data-xp=no]');if(b)b.click()},'LEAVE GAME');
  await ovCheck('pzs',()=>{const pp=window.__pp;pp.pzOpen();pp.pzSet()},()=>{const pp=window.__pp;pp.pzEsc();pp.pzClose()},'MENU > SETTINGS');
  await ovCheck('gsq',()=>{const pp=window.__pp;pp.gsWrite();pp.gameReset();pp.renderHub();pp.gsAsk(()=>{})},()=>{const b=document.querySelector('#gsq [data-gs=no]');b&&b.click()},'SAVED-GAME QUESTION');
  await c.close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
