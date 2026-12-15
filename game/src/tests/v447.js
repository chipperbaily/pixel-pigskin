/* v4.47 (bulletins #111 / #114): offense play pictures fitted to the play (never clipped), the full info screen kept inside the page with its buttons on screen,
   the light-walk fixes (defense card names white, top bar without check marks and OPTIONS +/-, info headings in the regular font, one-width buttons, HOME fits sideways
   with the install card) and CALL A PLAY with the playbook card look and the filter row at ADVANCED. usage: node v447.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,sty,init)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(([sty,init])=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',sty);if(init)window.__INST=1},[sty,init]);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(200);return{c,p,errs}};
 /* 1. every play's big picture holds the whole play: no mark touches the picture's edge (flip on and off) */
 {const {c,p}=await page({width:844,height:390},'coach');
  const r=await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('FIT',0);pp.openBook();const S=pp.S(),bad=[];let n=0;const L=Array.isArray(S.plays)?S.plays:(pp.pbList?pp.pbList():[]);
   const edge=(cv)=>{const x=cv.getContext('2d'),W=cv.width,H=cv.height,d=x.getImageData(0,0,W,H).data;let t=0;const px=(i,j)=>{const o=(j*W+i)*4;return[d[o],d[o+1],d[o+2]]};
    const los=new Set();for(let i=0;i<W;i++){let k=0;for(let j=0;j<H;j+=4){const[r,g,b]=px(i,j);if(b>200&&r<120)k++}if(k>H/4*.5)for(let q=-6;q<=6;q++)los.add(i+q)}   /* the line of scrimmage's columns (full height, blue) */
    const mark=(i,j)=>{if(los.has(i))return false;const[r,g,b]=px(i,j);return!(g>100&&g<140&&r<60&&b<60)};
    for(let i=0;i<W;i++){if(mark(i,0)||mark(i,H-1))t++}for(let j=0;j<H;j++){if(mark(0,j)||mark(W-1,j))t++}return t};
   for(const pl of L)for(const fl of [false,true]){const cv=document.createElement('canvas');cv.width=400;cv.height=304;pp.thumbBig(cv,pl,fl);n++;const t=edge(cv);if(t>0)bad.push(pl.name+(fl?' (flip)':'')+':'+t)}
   return{n,bad}});
  ok(r.n>100&&!r.bad.length,'1 every offense picture is fitted: no mark on the edge ('+r.n+' pictures) '+r.bad.slice(0,6).join(', '));await c.close()}
 /* 2. the full info screen: no sideways scroll, the button row on screen, headings in the regular font, buttons one width */
 for(const vp of [{width:1280,height:700},{width:844,height:390},{width:375,height:812}]){const {c,p,errs}=await page(vp,'coach');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('PB',0);pp.openBook();await W(150);
   const cards=[...document.querySelectorAll('#book .bkc canvas')];o.ratio=cards.slice(0,4).map(cv=>Math.abs(cv.clientWidth/cv.clientHeight-400/304)<.03);
   document.querySelector('#book [data-bpi],#book [data-bpc]').click();await W(250);const d=document.getElementById('dcip');
   o.sw=document.documentElement.scrollWidth<=innerWidth&&d.scrollWidth<=d.clientWidth+1;
   const a=d.querySelector('.pdwa').getBoundingClientRect();o.row=a.bottom<=innerHeight+.5&&a.right<=innerWidth+.5&&a.left>=-.5;
   const bs=[...d.querySelectorAll('.pdwa .btn')].filter(x=>x.offsetParent).map(x=>Math.round(x.getBoundingClientRect().width));o.bw=bs;
   const h=d.querySelector('.pdws h3');o.h3=h?[getComputedStyle(h).fontFamily,getComputedStyle(h).fontWeight]:null;
   const t=d.querySelector('.pdwt');o.tag=t?getComputedStyle(t).fontFamily:null;
   const pic=d.querySelector('.pdwpic canvas');o.pic=pic?Math.abs(pic.clientWidth/pic.clientHeight-400/304)<.03:false;return o});
  const t=vp.width+'x'+vp.height+': ';
  ok(r.ratio.every(Boolean),'2 '+t+'the playbook cards show the whole picture (no crop)');
  ok(r.sw,'3 '+t+'the info screen does not scroll sideways');
  ok(r.row,'4 '+t+'the button row is on screen');
  ok(r.h3&&/Atk/.test(r.h3[0])&&+r.h3[1]>=700&&/Atk/.test(r.tag||''),'5 '+t+'headings and the type line in the regular font, bold: '+JSON.stringify([r.h3,r.tag]));
  ok(r.bw.length>=2&&Math.max(...r.bw)-Math.min(...r.bw)<=2,'6 '+t+'the buttons are one width: '+r.bw);
  ok(r.pic,'7 '+t+'the info picture keeps its shape');ok(!errs.length,'8 '+t+'no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 /* 3. light walk: defense names white, the top bar */
 {const {c,p}=await page({width:375,height:812},'coach');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('DF',0);pp.openBook();await W(150);
   document.querySelector('[data-bkside="bd"]').click();await W(150);const n1=document.querySelector('#book .bkdb .bkn1');o.col=n1?getComputedStyle(n1).color:null;o.beats=(document.querySelector('#book .bkdb .bkds')||{}).textContent;
   const bs=[...document.querySelectorAll('#book .bktop .bks')];o.check=bs.map(x=>getComputedStyle(x,'::before').content);o.fit=bs.map(x=>x.scrollWidth<=x.clientWidth+1);
   const op=document.querySelector('[data-bkopt]');o.op0=op.textContent;op.click();await W(100);o.op1=document.querySelector('[data-bkopt]').textContent;o.opsel=document.querySelector('[data-bkopt]').classList.contains('sel');return o});
  ok(r.col==='rgb(255, 255, 255)','9 the defense card names are white on the dark caption: '+r.col);
  ok(/^Good vs the (pass|run)$|^Any call/.test(r.beats||''),'10 the defense line reads "Good vs the pass / run": '+r.beats);
  ok(r.check.every(x=>x==='none'||x==='normal'||x==='""'&&false),'11 no check mark on OFFENSE / DEFENSE / OPTIONS: '+r.check);
  ok(r.fit.every(Boolean),'12 the top bar labels fit their buttons at 375 px');
  ok(/\+$/.test(r.op0)&&/−$/.test(r.op1)&&!r.opsel,'13 OPTIONS is a plain button with + / −: '+r.op0+' / '+r.op1);await c.close()}
 /* 4. CALL A PLAY at ADVANCED: the playbook card look, about 3 across sideways, the filter row */
 {const {c,p,errs}=await page({width:844,height:390},'coach');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('CS',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);for(let i=0;i<5;i++)pp.update(.05);
   const S=pp.S();S.ofx='ADVANCED';pp.openCalls();await W(300);const e=document.getElementById('pcs');o.big=e.querySelectorAll('.pgrid.pcbig .pcb').length;o.old=e.querySelectorAll('.pgrid:not(.pcbig) .pc canvas[data-gi]').length;
   o.pff=!!e.querySelector('.pff');const cards=[...e.querySelectorAll('.pcb')];const top=cards.length?cards[0].getBoundingClientRect().top:0;o.row1=cards.filter(x=>Math.abs(x.getBoundingClientRect().top-top)<2).length;
   o.nm=cards.slice(0,8).every(x=>{const w=x.querySelector('.bkn1 .nw'),b=x.querySelector('.bkn1');return w&&w.getBoundingClientRect().right<=b.getBoundingClientRect().right+1});
   o.cv=cards.slice(0,3).map(x=>{const cv=x.querySelector('canvas');return cv.width+'x'+cv.height});
   const fm=e.querySelector('[data-pf="mine"]');if(fm){fm.click();await W(200)}o.afterMine=document.getElementById('pcs').querySelectorAll('.pcb').length;
   const fm2=document.querySelector('#pcs [data-pf="mine"]');if(fm2){fm2.click();await W(150)}return o});
  ok(r.big>20&&r.old===0,'14 CALL A PLAY (ADVANCED) uses the big cards: '+r.big+' (old small ones '+r.old+')');
  ok(r.row1>=3&&r.row1<=4,'15 about 3 across on a sideways phone: '+r.row1);
  ok(r.pff,'16 the filter row is on the sheet at ADVANCED');
  ok(r.afterMine<r.big,'17 the filter works (MINE: '+r.afterMine+' of '+r.big+')');
  ok(r.nm&&r.cv.every(x=>x==='400x304'),'18 names fit on one line; pictures drawn big ('+r.cv+')');
  ok(!errs.length,'19 no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 /* 5. HOME sideways with the install card fits without scrolling */
 {const {c,p}=await page({width:844,height:390},'coach',true);
  const r=await p.evaluate(async()=>{const pp=window.__pp;window.__TITLE=1;try{pp.ttlShow(true)}catch(e){}await new Promise(r=>setTimeout(r,250));const t=document.getElementById('ttl');return{inst:!!t.querySelector('.inst,.hsih'),fit:t.scrollHeight<=t.clientHeight+1}});
  ok(r.inst&&r.fit,'20 HOME (844x390) fits with the install card: '+JSON.stringify(r));await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
