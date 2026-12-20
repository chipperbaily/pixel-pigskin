/* v3.34 (Dec 10, 2026): the FLAG button in a real browser: where it sits, its size, the sheet, FLAGGED. usage: node v334b.js */
const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL='file:///home/claude/pp/index.html';
async function page(b,w,h){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:Math.min(w,h)<700});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));await p.goto(URL);await p.waitForFunction(()=>window.__pp);return p}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const[w,h]of[[844,390],[568,320],[1180,820]]){
  const p=await page(b,w,h),N=w+'x'+h;
  await p.evaluate(()=>{const pp=window.__pp;localStorage.setItem('pixelPigskin.fbk','1');let k=5;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.fit();pp.recSet(true)});
  const st=()=>p.evaluate(()=>{const e=document.getElementById('bFlag'),cs=getComputedStyle(e),r=e.getBoundingClientRect(),gh=document.getElementById('gh').getBoundingClientRect(),m=document.getElementById('bMenu').getBoundingClientRect();return{disp:cs.display,txt:e.textContent,x:r.left,y:r.top,w:r.width,h:r.height,ghb:gh.bottom,menuR:m.right,vw:innerWidth,vh:innerHeight}});
  await p.evaluate(()=>{window.__pp.snap('pass')});await p.waitForTimeout(120);
  ok((await st()).disp==='none','pass play live: the FLAG button is hidden ('+N+')');
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<600&&pp.G().mode==='live';i++)pp.update(.05)});await p.waitForTimeout(200);
  const s=await st();
  ok(s.disp!=='none'&&s.txt==='FEEDBACK','after the whistle FEEDBACK shows (v4.28 name) ('+N+')');
  ok(s.h>=44&&s.w>=44,'it is at least 44 x 44 px ('+s.w.toFixed(0)+' x '+s.h.toFixed(0)+') '+N);
  ok(s.y>=s.ghb-1&&s.x>=0&&s.x+s.w<=s.vw&&s.y+s.h<=s.vh,'under the banner, inside the window (top '+s.y.toFixed(0)+' >= banner bottom '+s.ghb.toFixed(0)+') '+N);
  await p.click('#bFlag');await p.waitForTimeout(200);
  const sh=await p.evaluate(()=>{const e=document.querySelector('#gpz .shp'),r=e&&e.getBoundingClientRect(),bs=[...document.querySelectorAll('#gpz .bt')].map(x=>{const q=x.getBoundingClientRect();return Math.round(q.height)});return e?{t:r.top,b:r.bottom,l:r.left,r:r.right,vh:innerHeight,vw:innerWidth,bs,sc:e.scrollHeight>e.clientHeight+1}:null});
  ok(sh&&sh.t>=0&&sh.b<=sh.vh+1&&sh.l>=0&&sh.r<=sh.vw+1,'the sheet is inside the window ('+(sh&&Math.round(sh.t)+'-'+Math.round(sh.b))+' of '+N+')');
  ok(sh&&sh.bs.length===7&&sh.bs.every(x=>x>=40),'seven buttons, each about 44 px tall or more ('+(sh&&sh.bs.join(','))+') '+N);
  await p.click('#gpz [data-pz="fl:dumb"]');await p.waitForTimeout(250);
  const a=await st();ok(a.txt==='NOTED','the button reads NOTED (v4.28 name) ('+N+')');
  const f=await p.evaluate(()=>{const R=window.__pp.REC.rec;return JSON.stringify([R.flags,R.snaps[0].flag&&R.snaps[0].flag.why])});ok(f==='[[1],"dumb"]','the file has the flag: '+f);
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.1)});await p.waitForTimeout(150);
  const m=await p.evaluate(()=>{const pp=window.__pp;return{hint:(pp.hintStr&&1)||0}});
  ok(p.errs.length===0,'no page errors '+N+' '+p.errs.slice(0,2));
  await p.context().close()}
 await b.close();console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
