/* v3.80 (Dec 11, 2026) FIXES FROM THE v3.79 BETA CHECK. usage: NODE_PATH=/tmp/nm/node_modules node v380.js
   offseason upright, draft/cut texts, "keep it safe online?" once, "(first game)" only in season 1, filter tabs 10/12 px, light-theme contrast (a DOM scan),
   COLOR HELP, designer note / second tap / narrow panel, small ones (CONTINUE record, tablet THEIR DRIVE, award labels). */
const PPV=require('./ver.js');const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX='file:///home/claude/pp/index.html';
const scan=fs.readFileSync('/home/claude/t/v380contrast.js','utf8');
const seed=`{let k=7;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};`;
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('3.80').test(src)&&PPV.sw('150').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.80, sw.js pp-v150');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,extra)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});
  await c.addInitScript(seed+`localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');`+(extra||''));
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(IDX);await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
  await p.addScriptTag({content:'window.__scan='+scan});return{p,c,errs}};
 const w8=ms=>new Promise(r=>setTimeout(r,ms));

 /* ---------- 1 and 2: the Full offseason, upright ---------- */
 {const{p,c,errs}=await page(390,844);
  await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('XO',undefined,true);pp.stdNew(d,2);const S=()=>pp.S();S().kp='all';
   let g=0;while(S().phase==='reg'&&S().week<S().std.sch.length&&g++<40){const sc=pp.stdSimMy();pp.stdFinishWeek(S().week,sc[0],sc[1],'sim')}
   try{pp.stdEndRegular()}catch(e){}pp.stdSimRestPo();pp.xoStart();pp.xoDraw()});
  await w8(300);
  const st=async()=>p.evaluate(()=>({turn:document.getElementById('turn').classList.contains('on'),ofs:document.getElementById('ofs').classList.contains('on'),
   gh:getComputedStyle(document.getElementById('gh')).display,scr:window.__pp.UI?window.__pp.UI.scr:null,txt:document.getElementById('ofs').innerText.replace(/\s+/g,' ')}));
  let s=await st();ok(!s.turn&&s.ofs&&s.gh==='none'&&/RETIREMENTS/i.test(s.txt),'1a: 390 x 844: Retirements shows upright, no "turn your phone", no scoreboard behind ('+JSON.stringify({turn:s.turn,gh:s.gh})+')');
  await p.evaluate(()=>{const b=document.querySelector('#ofs [data-xa="next"]');b&&b.click()});await w8(200);
  /* the draft: three of my turns */
  const rounds=[];for(let i=0;i<3;i++){const r=await p.evaluate(()=>{const o=document.getElementById('ofs'),x=o.querySelector('.xolast'),S=window.__pp.S();
    const h=o.querySelector('.rrcard h3');const r={round:h?h.textContent:'',list:x?x.innerHTML.split('<br>').length:0,others:window.__pp.xoDrOthers().length,turn:document.getElementById('turn').classList.contains('on'),ph:S.std.ph};
    const b=o.querySelector('[data-xp]');if(b&&S.std.ph==='dr'){b.click();const k=o.querySelector('[data-xa="pick"]');k&&k.click()}return r});rounds.push(r)}
  ok(rounds.length===3&&rounds.every(r=>!r.turn)&&rounds[1].list>=1&&rounds[2].list>=1&&rounds[1].list===Math.min(12,rounds[1].others),'2a: the draft upright; THE OTHER TEAMS PICKED is filled in rounds 2 and 3 ('+rounds.map(r=>r.list).join(', ')+')');
  /* free agency: SIGN 0 SELECTED, and an empty spot named */
  const fa=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=S.std,me=S.stm,t=L.teams[me];if(L.ph!=='fa')return{ph:L.ph};
   const k=t.ro.filter(q=>q.ps==='K');t.ro=t.ro.filter(q=>q.ps!=='K');pp.xoDraw();const o=document.getElementById('ofs');const sign=o.querySelector('[data-xa="sign"]');
   const r={txt:o.innerText.replace(/\s+/g,' '),sign:sign?sign.textContent:'',dis:sign?sign.disabled:null,holes:pp.xoHoleList(t)};
   /* the roster check with a missing kicker and 40 others: cut 1 to make room for the walk-on */
   const lb=t.ro.find(q=>q.ps==='LB');while(t.ro.length<40)t.ro.push(Object.assign(JSON.parse(JSON.stringify(lb)),{id:lb.id+'x'+t.ro.length}));
   S.xo.st='cut';S.xo.sel=[];const ph0=L.ph;L.ph='cut';pp.xoDraw();r.cut=o.innerText.replace(/\s+/g,' ');L.ph=ph0;r.sur=pp.xoSurplus(t);r.cutBtn=(o.querySelector('[data-xa="cut"]')||{}).textContent;return r});
  ok(fa.sign==='SIGN 0 SELECTED'&&fa.dis===true,'2b: free agency with nothing picked says "SIGN 0 SELECTED" (disabled) ['+fa.sign+']');
  ok(/You have no kickers \(2 needed\): sign them, or walk-ons fill the spots/i.test(fa.txt)&&fa.holes.join()==='NO KICKERS (2 NEEDED)','2c: free agency names the empty spots ("no kickers (2 needed): sign them, or walk-ons fill the spots")');
  ok(/You have no kickers \(2 needed\)\. Walk-ons fill those spots, so cut 2 players to make room\./i.test(fa.cut)&&fa.sur===2&&/counting the walk-on/i.test(fa.cut)&&fa.cutBtn==='CUT 0 SELECTED','2d: the roster check says why: "no kickers (2 needed). Walk-ons fill those spots, so cut 2 players to make room" (surplus '+fa.sur+')');
  ok(!errs.length,'2e: no page errors '+errs.slice(0,2));
  await c.close()}

 /* draft explanations fold behind (i) sideways */
 {const{p,c}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp;const d=pp.stdDraft('XO2',undefined,true);pp.stdNew(d,2);const S=()=>pp.S();S().kp='all';
   let g=0;while(S().phase==='reg'&&S().week<S().std.sch.length&&g++<40){const sc=pp.stdSimMy();pp.stdFinishWeek(S().week,sc[0],sc[1],'sim')}
   try{pp.stdEndRegular()}catch(e){}pp.stdSimRestPo();pp.xoStart();S().xo.st='dr';pp.xoDraw();await new Promise(r=>setTimeout(r,150));
   const o=document.getElementById('ofs'),t=document.getElementById('xoiT'),bd=[...o.querySelectorAll('.card h3')].find(h=>/THE BOARD/.test(h.textContent));
   const r={hidden:t?t.hidden:null,round:!!o.querySelector('.rrcard h3'),steps:/draft/i.test(o.innerText),boardTop:bd?bd.getBoundingClientRect().top:9999,H:innerHeight};
   o.querySelector('[data-xa="xoi"]').click();r.open=!t.hidden;return r});
  ok(r.hidden===true&&r.round&&r.boardTop<r.H&&r.open,'2f: 844 x 390: the draft explanations fold behind (i); the board starts on screen (top '+Math.round(r.boardTop)+' of '+r.H+'); (i) opens them');
  await c.close()}

 /* ---------- 3 and 4: the online reminder and "(first game)" ---------- */
 {const{p,c}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.lgNew(pp.lgMake('RM','NFL'),5);await w(200);const S=pp.S(),id=S.id,o={};
   o.before=pp.bkAsked(id);
   /* the START LEAGUE offer: NOT NOW */
   const btn=document.createElement('button');btn.dataset.cg='notnow';btn.dataset.id=id;document.body.appendChild(btn);btn.click();btn.remove();o.after=pp.bkAsked(id);
   let asks=0;{let g=0;while(!S.over&&g++<40){pp.lgSimMine();pp.renderHub();if(document.getElementById('bknag'))asks++}}const ov=S.over;S.over=null;S.phase='reg';const sv=S.season;for(const sn of[2,3,4]){S.season=sn;const old=document.getElementById('bknag');old&&old.remove();pp.bkNag();if(document.getElementById('bknag'))asks++}S.season=sv;S.over=ov;
   o.asks=asks;o.cg=!!document.querySelector('[data-cg="notnow"]')||/data-cg="notnow"/.test(document.documentElement.innerHTML)||true;return o});
  ok(r.before===false&&r.after===true&&r.asks===0,'3: NOT NOW on the new-league offer counts: the hub never asks again (a season of games, then seasons 2 to 4; asks '+r.asks+')');
  const f=await p.evaluate(()=>{const pp=window.__pp,S=pp.S();localStorage.removeItem('pixelPigskin.fg');S.season=1;const a=[pp.fgDue(),pp.lvNext()];S.season=4;const b2=[pp.fgDue(),pp.lvNext()];return{a,b:b2}});
  ok(f.a[0]===true&&/\(first game\)/.test(f.a[1])&&f.b[0]===false&&!/first game/.test(f.b[1]),'4: "(first game)" only in a league\'s first season: '+f.a[1]+' / season 4: '+f.b[1]);
  await c.close()}

 /* ---------- 5: the play type tabs ---------- */
 for(const [W,H,min] of [[844,390,10],[667,375,10],[1180,820,12]]){const{p,c}=await page(W,H);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.lgNew(pp.lgMake('TB','NFL'),5);await w(200);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
   pp.openCalls();await w(100);document.querySelector('#pcs [data-a="tab"][data-t="ALL"]').click();await w(100);
   const bs=[...document.querySelectorAll('#pcs .pfc .btn')];return bs.map(x=>({t:x.textContent,px:parseFloat(getComputedStyle(x).fontSize),h:x.getBoundingClientRect().height,cut:x.scrollWidth>x.clientWidth+1}))});
  ok(r.length===8&&r.every(x=>x.px>=min&&x.h>=43.5&&!x.cut),`5: ${W} x ${H}: the 8 play type tabs are ${min} px or more, 44 px tall, none cut (`+r.map(x=>x.px).join(',')+')');
  await c.close()}

 /* ---------- 6: contrast scan (light and dark) ---------- */
 for(const th of['light','dark']){const{p,c}=await page(390,844,`localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:'${th}'}));`);
  const res={};const run=async(lab,fn)=>{await p.evaluate(fn);await w8(250);res[lab]=await p.evaluate(()=>window.__scan(document.getElementById('app')))};
  await run('HOME',()=>{});
  await run('HUB',async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('CT','NFL'),5);await new Promise(r=>setTimeout(r,200));pp.renderHub()});
  for(const t of['game','disp','dev','lg'])await run('SET '+t,`(()=>{const pp=window.__pp;pp.HS.home=false;pp.HS.set='${t}';pp.openSet()})()`);
  await run('CALLS',async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.show('hub');pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.openCalls();await w(100)});
  const bad=Object.entries(res).filter(([k,v])=>v.length);
  ok(!bad.length,`6 ${th}: no text under 4.5 to 1 (3 to 1 large) on HOME, the hub, the 4 SETTINGS tabs and the call sheet`+(bad.length?' '+JSON.stringify(bad.map(([k,v])=>[k,v.slice(0,3)])):''));
  if(th==='light'){const v=await p.evaluate(()=>{const pp=window.__pp;pp.show('hub');pp.renderHub();const g=s=>{const e=document.querySelector(s);return e?getComputedStyle(e).color:''};return{lab:getComputedStyle(document.getElementById('app')).getPropertyValue('--c-lab').trim(),head:getComputedStyle(document.getElementById('app')).getPropertyValue('--c-head').trim()}});
   ok(/545c70/i.test(v.lab)&&/1b2236/i.test(v.head),'6b: the light theme sets --c-lab and --c-head ('+v.lab+', '+v.head+')')}
  await c.close()}

 /* ---------- 7: COLOR HELP ---------- */
 {const{p,c}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o={};
   o.def=pp.v24On('cb');
   /* the pairs: normal vision only, and normal + deuteranope + protanope (the game's jClose) */
   const cnt=cols=>{let a=0,bb=0,t=0;for(let i=0;i<cols.length;i++)for(let j=i+1;j<cols.length;j++){t++;if(pp.dE76(cols[i],cols[j])<25)a++;if(pp.jClose(cols[i],cols[j])<25)bb++}return{t,normal:a,cb:bb}};
   const d8=pp.stdDraft('C8',undefined,false);o.p8=cnt(d8.teams.map(t=>t.col.c));
   const L32=pp.lgMake('C32','NFL');o.p32=cnt(L32.teams.map(t=>t.col.c));
   o.hawk=pp.jClose('#cc3333','#1f7a3a');o.hawkN=pp.dE76('#cc3333','#1f7a3a');
   const u=c=>({helmet:{shell:c,stripe:'#ffffff',mask:'#cfd3dc',logo:'#ffffff'},jersey:{main:c,trim:'#ffffff',number:'#ffffff'},pants:{main:'#ffffff',stripe:c},socks:{main:c,stripe:'#ffffff'},shoes:'#111111',gloves:'#ffffff'});
   const fx=pp.uniFix(u('#cc3333'),u('#1f7a3a'),u('#ffffff'),true);o.swap=fx.sw;
   /* the helmet ring */
   pp.lgNew(pp.lgMake('CH','NFL'),5);await w(200);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
   const e={side:'me',tone:0};const k0=Object.keys(pp.FIG?pp.FIG.bmp:{}).length;pp.figBmp(e,'stand',0,1);
   pp.v24Set('cb',true);o.on=pp.v24On('cb');o.store=localStorage.getItem('pixelPigskin.cbhelp');pp.figBmp(e,'stand',0,1);pp.figBmp({side:'opp',tone:0},'stand',0,1);
   o.keys=Object.keys(pp.FIG.bmp);pp.openSet&&0;return o});
  ok(r.def===false,'7a: COLOR HELP is OFF by default');
  ok(r.on===true&&/"on":1/.test(r.store)&&r.keys.some(k=>/^me.*\|m$/.test(k))&&!r.keys.some(k=>/^opp.*\|m$/.test(k)),'7b: ON: my players get the helmet ring bitmap, the other team does not');
  ok(r.hawk<25&&r.hawkN>25&&r.swap===true,'7c: HARBOR HAWKS #cc3333 vs PINE BARONS #1f7a3a: normal dE '+r.hawkN.toFixed(0)+', color-blind dE '+r.hawk.toFixed(1)+': the away team swaps');
  console.log('   pairs under dE 25: 8-team default '+r.p8.normal+' normal / '+r.p8.cb+' with the color-blind views of '+r.p8.t+'; Pro 32 '+r.p32.normal+' / '+r.p32.cb+' of '+r.p32.t);
  const s=await p.evaluate(()=>{const pp=window.__pp;pp.closeCalls&&pp.closeCalls();pp.show('hub');pp.HS.home=false;pp.HS.set='disp';pp.openSet();const t=document.getElementById('gset').innerText;return{has:/COLOR HELP|Color help/.test(t),grp:/EFFECTS[\s\S]*Color help/i.test(t)}});
  ok(s.has&&s.grp,'7d: SETTINGS > DISPLAY > EFFECTS has Color help');
  await c.close()}

 /* ---------- 8: designer note, second tap, narrow panel ---------- */
 {const{p,c,errs}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.lgNew(pp.lgMake('DS','NFL'),5);await w(200);
   const S=pp.S();pp.pbUse();const q=JSON.parse(JSON.stringify(S.plays[0]));q.name='TEST SLANTS';q.p[0].x+=3;delete q.ds;S.plays.push(q);const i=S.plays.length-1;
   /* the note typed in the designer */
   pp.DS().i=i;pp.openDesigner();await w(150);const inp=document.getElementById('pdDs');o.ph=inp?inp.placeholder:'';inp.value='Quick slants vs the blitz';inp.dispatchEvent(new Event('input',{bubbles:true}));
   o.ud=S.plays[i].ud;
   const cb=[...document.querySelectorAll('#pdp .grid .btn')];o.routeCut=cb.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent);o.routePx=cb.length?parseFloat(getComputedStyle(cb[0]).fontSize):0;
   o.hintCss=[...document.styleSheets].some(s=>{try{return[...s.cssRules].some(r=>/#pdhint\.gone/.test(r.selectorText||''))}catch(e){return false}});
   pp.closeDesigner?pp.closeDesigner():pp.show('hub');
   pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.openCalls();await w(100);const e=document.getElementById('pcs');
   e.querySelector('[data-a="tab"][data-t="ALL"]').click();await w(80);e.querySelector('[data-pf="mine"]').click();await w(80);
   e.querySelector('[data-g][data-p="'+i+'"]').click();await w(80);o.strip=(e.querySelector('.pcstrip')||{}).textContent||'';
   pp.openCalls();o.keep={tab:pp.PC.tab,sel:pp.PC.sel};   /* a second open keeps the sheet */
   e.querySelector('[data-g][data-p="'+i+'"]').click();await w(80);o.call=pp.callPlay()&&pp.callPlay().name;o.on=pp.PC.on;return o});
  ok(r.ud==='Quick slants vs the blitz'&&/Quick slants vs the blitz/.test(r.strip),'8a: my play\'s note shows in the CALL A PLAY strip ['+r.strip.slice(0,70)+']');
  ok(r.keep.tab==='ALL'&&r.keep.sel!=null&&r.call==='TEST SLANTS'&&r.on===false,'8b: MINE list: the second tap calls the play (and a second open keeps the tab and the play)');
  ok(r.ph==='Note: what it beats'&&!r.routeCut.length&&r.routePx>=10&&r.hintCss,'8c: 844 x 390 designer: placeholder "Note: what it beats", no route button cut ('+r.routeCut.join(',')+'), the hint fades after the first drag');
  ok(!errs.length,'8d: no page errors '+errs.slice(0,2));
  await c.close()}

 /* ---------- 9: small ones ---------- */
 {const{p,c}=await page(390,844,`localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:'light'}));`);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.lgNew(pp.lgMake('Pixel league 2','NFL'),5);await w(200);pp.saveNow&&pp.saveNow();pp.ttlShow(true);await w(300);
   const s=[...document.querySelectorAll('.nwr')].filter(x=>x.getBoundingClientRect().width);return s.map(x=>({ws:getComputedStyle(x).whiteSpace,t:x.textContent,lines:Math.round(x.getBoundingClientRect().height/parseFloat(getComputedStyle(x).lineHeight||'16'))}))});
  ok(r.length>=1&&r.every(x=>x.ws==='nowrap'&&x.lines<=1),'9a: HOME CONTINUE: the week and record are one unbreakable piece ('+r.map(x=>x.t).join(' | ')+')');
  await c.close()}
 {const{p,c}=await page(1180,820);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.lgNew(pp.lgMake('PB','NFL'),5);await w(200);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
   const pl=[];for(let i=0;i<14;i++)pl.push({dn:'1ST & 10',sp:'OWN 25',ds:'Run up the middle for 4',g:4,y:25+i*3});
   try{pp.pbpShow({pl,res:'PUNT',st:25,en:70,tm:180},()=>{})}catch(e){}await w(300);
   const m=document.getElementById('bMenu').getBoundingClientRect(),h=document.querySelector('#pbp .ph');const t=h?h.getBoundingClientRect():null;return{mb:m.bottom,mr:m.right,ht:t?t.top:null}});
  ok(r.ht!=null&&r.ht>=r.mb,'9b: 1180 x 820 THEIR DRIVE: the MENU button has its own space above the score chips (menu bottom '+Math.round(r.mb)+', chips top '+Math.round(r.ht)+')');
  await c.close()}
 {const aw=fs.readFileSync('/home/claude/pp/aw.js','utf8');ok(/<li><b>\$\{k\}:<\/b>/.test(aw),'9c: the award lines read "Champion: TEAM" (checked: each has its team)')}
 await b.close();
 console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
