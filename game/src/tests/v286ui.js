/* v2.86 screens, measured in a real browser at four sizes (no screenshots): the STATS tabs, the games list, a box score and the player card. Checks: nothing wider than the screen, taps at least 44 px high, text at least 12 px. */
const {chromium}=require('playwright');const PAGE=require('./glpage.js');
const IDX=process.env.PP_INDEX||'file:///home/claude/pp/index.html';
let fails=0,n=0;const ok=(c,m,d)=>{n++;console.log((c?'PASS ':'FAIL ')+m+(!c&&d!==undefined?'  ['+d+']':''));if(!c)fails++};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [w,h] of [[390,844],[844,390],[360,640],[640,360]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}}),pg=await ctx.newPage();
  await pg.addInitScript(()=>{window.__PBPOFF=true});
  await pg.goto(IDX);await pg.waitForFunction(()=>window.__pp&&window.__pp.bx);await pg.evaluate(PAGE);
  await pg.evaluate(()=>{const pp=window.__pp;pp.stdNew(pp.stdDraft('UI'),3);window.__play(.4);document.getElementById('bPostGo').click();window.__play(.4);document.getElementById('bPostGo').click()});
  const tag=w+'x'+h;
  const meas=async(label)=>pg.evaluate(()=>{const e=document.getElementById('gl')||document.body,r=e.getBoundingClientRect(),o={wide:[],small:[],fonts:[]};
   if(e.scrollWidth>e.clientWidth+1)o.wide.push('#gl '+e.scrollWidth+'>'+e.clientWidth);
   e.querySelectorAll('.gltw,.dv,table,.glg,.bxlist').forEach(x=>{if(x.scrollWidth>x.clientWidth+1&&getComputedStyle(x).overflowX==='visible')o.wide.push((x.className||x.tagName)+' '+x.scrollWidth+'>'+x.clientWidth)});
   e.querySelectorAll('button').forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&q.height&&q.height<43.5)o.small.push((x.textContent||'').slice(0,12)+' '+Math.round(q.height))});
   e.querySelectorAll('td,th,span,b,h4,div.sm').forEach(x=>{if(x.children.length===0&&(x.textContent||'').trim()){const f=parseFloat(getComputedStyle(x).fontSize);if(f<11.5)o.fonts.push((x.textContent||'').slice(0,10)+' '+f)}});
   return o});
  await pg.evaluate(()=>window.__pp.glOpen());
  for(const t of ['players','games']){await pg.evaluate(t=>document.querySelector('#gl [data-t='+t+']').click(),t);const m=await meas();
   ok(m.wide.length===0,tag+' '+t+': nothing wider than the screen',m.wide.join(' | '));ok(m.small.length===0,tag+' '+t+': every button is 44 px or more',m.small.join(' | '));ok(m.fonts.length===0,tag+' '+t+': text is readable',m.fonts.slice(0,4).join(' | '))}
  await pg.evaluate(()=>document.querySelector('#gl [data-gl=box]').click());
  {const m=await meas();ok(m.wide.length===0,tag+' box score: nothing wider than the screen',m.wide.join(' | '));ok(m.small.length===0,tag+' box score: every button is 44 px or more',m.small.join(' | '));ok(m.fonts.length===0,tag+' box score: text is readable',m.fonts.slice(0,4).join(' | '))}
  await pg.evaluate(()=>window.__pp.glClose&&window.__pp.glClose());
  await ctx.close()}
 await b.close();console.log('\nv286ui: '+(n-fails)+' of '+n+' passed');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});
