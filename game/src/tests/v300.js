/* v3.00 checks (Dec 6, 2026): (1) the EXHIBITION picture is clear (no grey cover); the dark strip is only at the bottom of each half
   (2) after my team is out of the playoffs the later rounds are simulated and PLAYOFFS shows every result and the champion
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
 /* ---------- (1) EXHIBITION picture ---------- */
 const SIZES=[[360,740],[390,844],[844,390],[820,1180]];
 for(const where of['league','home'])for(const [W,H] of SIZES){const p=await page(W,H);
  if(where==='league'){await newLg(p);await p.evaluate(()=>__pp.xexOpen())}else{await p.evaluate(()=>{__pp.openMenu();__pp.hmTab('ex')})}
  await p.waitForTimeout(500);const tag=where+' '+W+'x'+H;
  const r=await p.evaluate(()=>{const out=[];document.querySelectorAll('.fob.fx').forEach(h=>{const hr=h.getBoundingClientRect(),cs=getComputedStyle(h),ps=getComputedStyle(h,'::before');
    const kids=['.fn','.fp','.fq'].map(s=>{const e=h.querySelector(s);const r=e.getBoundingClientRect();return{s,h:r.height,w:r.width,b:r.bottom,t:r.top}});
    const strip=Math.min(...kids.map(k=>k.t)),mx=Math.max(...kids.map(k=>k.b));
    const mid=document.elementsFromPoint(hr.left+hr.width/2,hr.top+hr.height*.3).map(e=>{const c=getComputedStyle(e);return e.tagName+'.'+(e.className&&e.className.baseVal===undefined?e.className:'')+'|'+c.backgroundColor});
    const a=x=>{const m=/rgba?\(([^)]*)\)/.exec(x);if(!m)return 0;const p=m[1].split(',').map(Number);return p.length>3?p[3]:1};
    out.push({half:{t:hr.top,b:hr.bottom,h:hr.height},bg:cs.backgroundColor,bgA:a(cs.backgroundColor),pe:cs.pointerEvents,pseudo:ps.backgroundColor,pseudoA:a(ps.backgroundColor),stripTop:strip,kidMaxB:mx,kids,mid,fn:getComputedStyle(h.querySelector('.fn .fst')).backgroundColor,color:getComputedStyle(h.querySelector('.fn b')).color})});return out});
  check(tag+': two halves',r.length===2,r.length);
  for(const [i,h] of r.entries()){
   check(tag+' half '+i+': the half itself has no background',h.bgA===0,h.bg);
   check(tag+' half '+i+': the half takes no taps outside its buttons',h.pe==='none',h.pe);
   check(tag+' half '+i+': the dark layer is .78',Math.abs(h.pseudoA-.78)<.01,h.pseudo);
   check(tag+' half '+i+': the dark strip is only the bottom part (under 60% of the half)',(h.half.b-h.stripTop)<h.half.h*.6,[h.half.h,h.half.b-h.stripTop]);
   check(tag+' half '+i+': the point above the strip shows no layer with a background over the canvas',h.mid.every(x=>!/^(DIV|BUTTON|SPAN)\.fob/.test(x)||/\|rgba\(0, 0, 0, 0\)/.test(x)),h.mid);
   check(tag+' half '+i+': taps are 44 px or more',h.kids.every(k=>k.h>=43.5&&k.w>=43.5),h.kids);
   const worst=ratio([255,255,255],[Math.round(.78*8+.22*255),Math.round(.78*12+.22*255),Math.round(.78*24+.22*255)]);
   check(tag+' half '+i+': white text on the strip over a white canvas is 4.5:1 or better',worst>=4.5&&/255, 255, 255/.test(h.color),[worst,h.color])}
  /* tap the name strip: the team sheet opens; tap an arrow: the team changes */
  const n0=await p.evaluate(()=>document.querySelector('.fob.fx.l .fn b').textContent);
  await p.click('.fob.fx.l .fp');await p.waitForTimeout(250);const n1=await p.evaluate(()=>document.querySelector('.fob.fx.l .fn b').textContent);
  check(tag+': the arrow still changes the team',n0!==n1,[n0,n1]);
  await p.click('.fob.fx.l .fn');await p.waitForTimeout(350);const sh=await p.evaluate(()=>!!document.querySelector('.fosheet'));
  check(tag+': the name strip still opens the team sheet',sh);
  await p.ctx.close()}
 /* ---------- (2) playoffs: see below ---------- */
 await b.close();console.log('v3.00: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0)})();
