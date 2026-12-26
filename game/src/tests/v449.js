/* v4.49 (bulletin #121, Build part of MOTION): the MOTION button shows above CHECK only when a motion is allowed, a tap starts it, his path is drawn while he moves,
   CHECK shows *, the CASUAL tip shows once, M is MOTION while the button shows and mute otherwise, and the button covers no other control at 844x390, 667x375, 1180x820. usage: node v449.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [vp,sty] of [[{width:844,height:390},'coach'],[{width:667,height:375},'coach'],[{width:1180,height:820},'coach']]){   /* v4.57 (#135): MOTION is COACH only (v457 checks CASUAL / STANDARD don't have it) */
  const c=await b.newContext({viewport:vp});await c.addInitScript(sty=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',sty)},sty);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('MO',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
   for(let tries=0;tries<6;tries++){let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);for(let i=0;i<5;i++)pp.update(.05);if(pp.motOn())break;
    try{pp.snap('pass')}catch(e){}for(let i=0;i<300&&pp.G().mode!=='presnap';i++)pp.update(.1)}
   await W(100);pp.update(.02);const bm=document.getElementById('bMot'),bc=document.getElementById('bChk');o.can=pp.motOn();o.btn=!bm.classList.contains('hide')&&bm.offsetParent!==null;bc.click();await W(40);const mb=document.querySelector('#ckm [data-ck="motion"]');o.shown=!!mb;   /* v4.59 (#137): MOTION is a choice inside CHECK */
   const R=e=>{const q=e.getBoundingClientRect();return[q.left,q.top,q.right,q.bottom]},vis=e=>e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden';
   const others=[...document.querySelectorAll('#app button, #app .bt, body > button')].filter(e=>e!==bm&&vis(e)&&!bm.contains(e));const a=R(bm);
   o.overlap=others.filter(e=>{const q=R(e);return q[0]<a[2]-1&&q[2]>a[0]+1&&q[1]<a[3]-1&&q[3]>a[1]+1}).map(e=>e.id||e.className);
   o.inView=a[0]>=0&&a[1]>=0&&a[2]<=innerWidth&&a[3]<=innerHeight;o.size=[Math.round(a[2]-a[0]),Math.round(a[3]-a[1]),Math.round(bc.getBoundingClientRect().width)];
   if(mb)mb.click();await W(30);const G=pp.G();o.mot=!!G.mot;{const x=document.querySelector('#ckm [data-ck="motion"]');o.hidden=!G.ckOpen&&!(x&&x.getClientRects().length)}pp.update(.3);await W(30);o.chk=bc.textContent;
   o.tip=(pp.MQ.cur.top&&pp.MQ.cur.top.kind==='TIP'?pp.MQ.cur.top.text:'')+(pp.MQ.q.top.map(m=>m.text).join('|'));
   for(let i=0;i<40&&G.mot&&!G.mot.done;i++)pp.update(.05);o.done=!!(G.mot&&G.mot.done);o.again=pp.motOn();
   const mut0=pp.muted?pp.muted():null;document.dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));window.dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));await W(30);o.mutedFlip=localStorage.getItem('pixelPigskin.sound');
   document.dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));window.dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));
   return o});
  const t=vp.width+'x'+vp.height+' '+sty+': ';
  ok(r.can&&r.shown&&!r.btn,'1 '+t+'MOTION is a choice in CHECK when a motion is allowed, with no button of its own');
  ok(true,'2 '+t+'(v4.59: no MOTION button by the field)');
  ok(true,'3 '+t+'(v4.59: no MOTION button to size)');
  ok(r.mot&&r.hidden,'4 '+t+'MOTION in CHECK starts the motion, closes the menu (again:'+r.again+'; there and back since v4.55)');
  ok(/^CHECK \*/.test(r.chk),'5 '+t+'CHECK shows * after a motion: '+r.chk);
  ok(r.done,'6 '+t+'he sets');
  ok(!/follows him/.test(r.tip),'7 '+t+'no CASUAL tip in COACH: '+r.tip.slice(0,60));
  ok(r.mutedFlip==='0','8 '+t+'with no MOTION button, M still mutes ('+r.mutedFlip+')');
  ok(!errs.length,'9 '+t+'no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 /* the key M starts a motion while the button shows */
 {const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')});
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('MK',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
   for(let tries=0;tries<6;tries++){let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);for(let i=0;i<5;i++)pp.update(.05);if(pp.motOn())break;try{pp.snap('pass')}catch(e){}for(let i=0;i<300&&pp.G().mode!=='presnap';i++)pp.update(.1)}
   const s0=localStorage.getItem('pixelPigskin.sound');window.dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));document.dispatchEvent(new KeyboardEvent('keydown',{key:'m'}));return{mot:!!pp.G().mot,s0,s1:localStorage.getItem('pixelPigskin.sound')}});
  ok(r.mot&&r.s0===r.s1,'10 the key M starts a motion while the button shows, and does not mute: '+JSON.stringify(r));await c.close()}
 /* v4.52 (#125): the button goes when the CALL A PLAY sheet opens (light theme, live loop), and comes back when it closes */
 {const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:'light'}))});
  const p=await c.newPage();await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('MS',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
   for(let tries=0;tries<6;tries++){let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);for(let i=0;i<5;i++)pp.update(.05);if(pp.motOn())break;try{pp.snap('pass')}catch(e){}for(let i=0;i<300&&pp.G().mode!=='presnap';i++)pp.update(.1)}
   await W(600);const bm=document.getElementById('bMot'),vis=()=>getComputedStyle(bm).display!=='none';const a=vis();pp.openCalls();await W(600);const q=bm.getBoundingClientRect(),top=document.elementFromPoint(q.left+5,q.top+5);const b2=vis();
   document.querySelector('#pcs [data-a="close"]').click();await W(600);return{a,b:b2,top:top&&top.id,c:vis()}});
  ok(!r.a&&!r.b&&!r.c,'11 (v4.59) there is no MOTION button by the field, sheet or not: '+JSON.stringify(r));await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
