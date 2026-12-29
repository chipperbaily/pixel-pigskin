/* v4.58 (bulletin #136, simple game JOB C): nothing of the field shows over CALL A PLAY or MENU, one font. v6.31 (#680): its checks of the old HOME, QUICK PLAY, GAME tab and CALL YOUR DEFENSE are retired (retired/v458-home.js); today's are in v600home.js, v608lg.js, v656gs.js and v592def.js. usage: node v458.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(vp,style)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(st=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',st);window.__TITLE=1;window.__INST=1},style);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 /* JOB C (#137) */
 {const {c,p}=await page({width:844,height:390},'coach');
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('C',0);pp.startGame();let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss==='me')&&g++<4000)pp.update(.2);await W(300);
   const vis=id=>{const e=document.getElementById(id);return !!e&&e.offsetParent!==null&&getComputedStyle(e).display!=='none'};
   o.play0=vis('bPlay');pp.openCalls();await W(200);o.playSheet=vis('bPlay')||vis('bChk')||vis('hstrip');pp.closeCalls();await W(200);
   pp.pzOpen&&pp.pzOpen();await W(200);o.playMenu=vis('bPlay')||vis('bChk');pp.pzClose&&pp.pzClose();
   return o});
  ok(r.play0&&!r.playSheet&&!r.playMenu,'C2 nothing on the field HUD shows over CALL A PLAY or MENU '+JSON.stringify(r));
  const f=await p.evaluate(async()=>{const pp=window.__pp;const d=pp.stdDraft('T');pp.stdNew(d,3);pp.renderHub();await new Promise(r=>setTimeout(r,300));const big=document.querySelector('#hub [data-act="play"]'),sec=document.querySelector('#hub [data-act="sim"]');return{big:getComputedStyle(big).fontFamily,sec:getComputedStyle(sec).fontFamily}});
  ok(/Atk/.test(f.big)&&/Atk/.test(f.sec),'C1 (v5.83, #513): every button is in the one regular font '+JSON.stringify(f));await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
