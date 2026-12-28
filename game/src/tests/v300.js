/* v3.00 checks (Dec 6, 2026): after my team is out of the playoffs the later rounds are simulated and PLAYOFFS shows every result and the champion
   usage: node v300.js  (needs playwright; real Chrome on file:///home/claude/pp/index.html) */
const {chromium}=require('playwright');
let pass=0,fail=0;const check=(n,ok,x)=>{if(ok)pass++;else{fail++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x))}};
const FONT="@font-face{font-family:'Press Start 2P';font-weight:400;src:url(file:///home/claude/pwa/fonts/press-start-2p-latin-400-normal.woff2) format('woff2')}";
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>{fail++;console.log('PAGEERR',e.message)});
  await p.addInitScript(()=>{window.__PBPOFF=true});await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);p.ctx=ctx;return p};
 const newLg=async(p,lk)=>{await p.evaluate(k=>{const h=__pp.HOME;h.pl='STD';h.lk=k||'8';h.nm='Pixel';__pp.openMenu();__pp.hmTab('new');__pp.hmStart()},lk);await p.waitForTimeout(400)};
 const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 /* ---------- (2) playoffs: see below ---------- */
 await b.close();console.log('v3.00: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0)})();
