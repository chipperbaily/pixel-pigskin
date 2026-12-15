/* v3.36 (Dec 10, 2026): the MENU sheet with SAVE and SEND PLAY DATA in a real browser. usage: node v336b.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const[w,h]of[[844,390],[568,320],[1180,820]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:Math.min(w,h)<700}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(()=>{const pp=window.__pp;let k=5;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.fit();pp.recSet(true);pp.snap('pass');for(let i=0;i<600&&pp.G().mode==='live';i++)pp.update(.05);pp.pzOpen()});
  await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const e=document.querySelector('#gpz .shp'),q=e.getBoundingClientRect(),bs=[...e.querySelectorAll('.bt')].map(x=>{const a=x.getBoundingClientRect();return[x.textContent,Math.round(a.height),Math.round(a.width)]});return{t:q.top,b:q.bottom,l:q.left,r:q.right,vh:innerHeight,vw:innerWidth,bs,sc:e.scrollHeight>e.clientHeight+1,over:[...e.querySelectorAll('.bt')].some(x=>x.scrollWidth>x.clientWidth+1)}});
  const N=w+'x'+h;
  ok(r.t>=0&&r.b<=r.vh+1&&r.l>=0&&r.r<=r.vw+1,'sheet inside the window '+N+' ('+Math.round(r.t)+'-'+Math.round(r.b)+' of '+r.vh+(r.sc?', scrolls':'')+')');
  ok(r.bs.filter(x=>/PLAY DATA/.test(x[0])).length===2&&r.bs.filter(x=>/PLAY DATA/.test(x[0])).every(x=>x[1]>=44),'both recording buttons are 44 px tall or more '+N+' '+JSON.stringify(r.bs.filter(x=>/PLAY DATA/.test(x[0]))));
  ok(!r.over,'no button text runs out of its button '+N);
  ok(errs.length===0,'no page errors '+N+' '+errs.slice(0,2));await ctx.close()}
 await b.close();console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
