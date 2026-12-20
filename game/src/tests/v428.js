/* v4.28 (Dec 13, 2026) owner's playtest fixes. usage: node v428.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await c.addInitScript(()=>{window.__TITLE=1;localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.fbk','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.PDA.want=true;   /* v5.33 (#304): FEEDBACK shows while play data is collected (or with the developer switch) */pp.newFranchise('ORS',0);pp.S().ofx='BASIC';pp.openExh();document.querySelector('[data-ex="go"]').click()});
 for(let i=0;i<120;i++){if(await p.evaluate(()=>!document.getElementById('bChk').classList.contains('hide')))break;await p.waitForTimeout(400)}
 /* CHECK: a real tap on FLIP works; the button opens and closes the menu */
 await p.tap('#bChk');const o1=await p.evaluate(()=>!document.getElementById('ckm').classList.contains('hide'));
 const f0=await p.evaluate(()=>window.__pp.G().flip);await p.tap('[data-ck="flip"]',{timeout:4000}).catch(()=>{});const f1=await p.evaluate(()=>window.__pp.G().flip);
 await p.tap('#bChk');const o2=await p.evaluate(()=>!document.getElementById('ckm').classList.contains('hide'));
 ok(o1&&f1!==f0&&!o2,'CHECK opens, FLIP takes a real tap, CHECK closes it ('+[o1,f0,f1,o2]+')');
 /* CALL A PLAY at BASIC: cards = name + diagram + i, one-line strip, same height; one tap calls; SUGGESTED holds its order */
 const r=await p.evaluate(()=>{const pp=window.__pp,o={};pp.openCalls();const e=document.getElementById('pcs');
  const cards=[...e.querySelectorAll('.ofc .ofb')];o.n=cards.length;o.h=[...new Set(cards.map(x=>Math.round(x.getBoundingClientRect().height)))];
  o.noText=!e.querySelector('.ofc .ofw')&&!!e.querySelector('.ofc .ofk')&&!!e.querySelector('.ofc canvas');
  o.strip=[...e.querySelectorAll('.ofst')].every(s=>{const bs=[...s.querySelectorAll('.btn')];return new Set(bs.map(x=>Math.round(x.getBoundingClientRect().top))).size<=1&&bs.every(x=>x.textContent.length<=5)});
  const sug=()=>[...e.querySelectorAll('.ofsug .ofk')].map(x=>x.textContent).join();o.s1=sug();pp.G().sg=null;pp.pcsDraw();o.s2=sug();
  const cb=e.querySelector('.ofgrid:not(.ofsug) .ofb[data-p]');o.want=+cb.dataset.p;cb.click();o.closed=!pp.PC.on;o.called=pp.S().call;return o});
 ok(r.n>=8&&r.h.length===1,'every card the same height ('+r.h+', '+r.n+' cards)');
 ok(r.noText,'the card is the name and the diagram; the text is behind the i');
 ok(r.strip,'formations: one line, short names');
 ok(r.s1&&r.s1===r.s2,'SUGGESTED keeps its order while the sheet is open ('+r.s1+')');
 ok(r.closed&&r.called===r.want,'one tap calls the play and closes the sheet');
 /* MENU > SETTINGS: MENU reads BACK (yellow), no game buttons through */
 await p.tap('#bMenu');await p.evaluate(()=>document.querySelector('[data-pz="set"]').click());await p.waitForTimeout(200);
 const m=await p.evaluate(()=>{const mb=document.getElementById('bMenu');return{t:mb.textContent,bg:getComputedStyle(mb).backgroundColor,chk:getComputedStyle(document.getElementById('bChk')).display,pzbk:!!document.querySelector('#pzs .pzbk,#pzs [data-pz=back]')}});
 ok(m.t==='BACK'&&/255, 212, 0/.test(m.bg)&&m.chk==='none'&&!m.pzbk,'SETTINGS: MENU is a yellow BACK, CHECK hidden, no second BACK ('+JSON.stringify(m)+')');
 await p.tap('#bMenu');const m2=await p.evaluate(()=>[document.getElementById('pzs').classList.contains('on'),document.getElementById('bMenu').textContent]);await p.tap('#bMenu');
 const m3=await p.evaluate(()=>document.getElementById('bMenu').textContent);
 ok(m2[0]===false&&m2[1]==='BACK'&&m3==='MENU','BACK steps back: SETTINGS > MENU > the game ('+m2+' / '+m3+')');
 /* REPLAY under MENU, FEEDBACK lower left */
 await p.evaluate(()=>window.__pp.snap('pass'));for(let i=0;i<60;i++){await p.waitForTimeout(250);if(await p.evaluate(()=>window.__pp.G().mode==='presnap'))break}await p.waitForTimeout(400);
 const L=await p.evaluate(()=>{const g=id=>document.getElementById(id).getBoundingClientRect();const mn=g('bMenu'),rp=g('bRpl'),fb=g('bFlag');return{rp:[rp.left-mn.left,rp.top-mn.bottom,rp.width],fb:[fb.left,innerHeight-fb.bottom,document.getElementById('bFlag').textContent]}});
 ok(Math.abs(L.rp[0])<2&&L.rp[1]>0&&L.rp[2]>0,'REPLAY sits under MENU ('+L.rp+')');
 ok(L.fb[0]<20&&L.fb[1]<60&&L.fb[2]==='FEEDBACK','FEEDBACK at the lower left ('+L.fb+')');
 /* the snap voice is off; routes brighter */
 const v=await p.evaluate(()=>[typeof window.__pp.SND,document.body.innerHTML.length>0]);
 const src=require('fs').readFileSync('/home/claude/pp/index.html','utf8');
 ok(/const SND_VOICE=0/.test(src)&&/drawRoutes\(\.85,false,true\)/.test(src),'SET/HUT voice off; routes at .85');
 /* TRAINING ROOM: question boxes, PICK FROM PLAYBOOK grid, labels */
 const t=await p.evaluate(()=>{const pp=window.__pp;pp.trnOpen('ex');const e=document.getElementById('trno'),o={q:e.querySelectorAll('.trnq').length,pick:!!e.querySelector('[data-trn="pick"]'),sel:!!e.querySelector('#trnP')};
  e.querySelector('[data-trn="pick"]').click();const g=document.getElementById('trno');o.cards=g.querySelectorAll('[data-trn="pl"] canvas').length;const nm=g.querySelectorAll('[data-trn="pl"]')[1];o.nm=nm.dataset.v;nm.click();
  o.after=document.getElementById('trno').querySelector('.trnpk b').textContent;o.font=getComputedStyle(document.querySelector('#trno .trnq h3')).fontFamily;document.getElementById('trno').remove();return o});
 ok(t.q===5&&t.pick&&!t.sel&&t.cards>5&&t.after===t.nm&&/Atk/.test(t.font),'TRAINING ROOM: 5 question boxes, plays picked from the playbook diagrams, readable font ('+JSON.stringify(t)+')');
 const lbl=src.includes('BACK TO TRAINING ROOM')&&src.includes("EXIT TRAINING ROOM");ok(lbl,'BACK TO TRAINING ROOM and EXIT TRAINING ROOM');
 ok(/G\.dfo\|\|LV\.on/.test(src)&&!/G\.trn\|\|\(typeof TRN!=='undefined'&&TRN\.on\)\|\|LV\.on/.test(src),'BEHIND QB allowed in the TRAINING ROOM');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();
