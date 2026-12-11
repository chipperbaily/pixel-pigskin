/* v2.70 hands-on (Chrome): a tap on a scrolled screen that is drawn again keeps its place. The phone's habit of snapping a redrawn scroller to the top is simulated by a hook that resets #menu's scroll whenever #mbody is redrawn. Not part of run.sh. node v270pw.js [index.html path] */
const {chromium}=require('playwright');
const IDX=process.argv[2]?'file://'+process.argv[2]:'file:///home/claude/pp/index.html';let fails=0,n=0;
const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL',m)}else console.log('ok  ',m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [W,H] of [[390,844],[844,390]]){
  const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.addEventListener('DOMContentLoaded',()=>{const mb=document.getElementById('mbody');if(!mb)return;const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');Object.defineProperty(mb,'innerHTML',{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);const m=document.getElementById('menu');if(m)m.scrollTop=0}})})});
  await p.goto(IDX);await p.waitForTimeout(600);
  await p.evaluate(()=>{__pp.openMenu();__pp.hmTab('new')});await p.waitForTimeout(250);
  const tag=W+'x'+H;
  for(const q of ['[data-pick]','[data-act2="tp"]','[data-act2="reroll"]','[data-pl]','[data-lk]']){
   const found=await p.evaluate(q=>{const l=[...document.querySelectorAll('#mbody '+q)],x=l[l.length-1];if(!x)return -1;x.scrollIntoView({block:'center'});const m=document.getElementById('menu');if(m.scrollTop<60)return -1;return l.length-1},q);
   if(found<0){console.log('skip',tag,q);continue}
   await p.waitForTimeout(80);
   const pre=await p.evaluate(()=>({st:document.getElementById('menu').scrollTop,top:0}));
   await p.locator('#mbody '+q).nth(found).tap();await p.waitForTimeout(250);
   const post=await p.evaluate(q=>{const m=document.getElementById('menu');const l=[...document.querySelectorAll('#mbody '+q)];return{st:m.scrollTop,n:l.length,on:m.classList.contains('on')}},q);
   ok(post.on&&Math.abs(post.st-pre.st)<=3,tag+' '+q+': scroll kept ('+pre.st+' -> '+post.st+')');
  }
  // a tab change is not a redraw in place: START at the top of the other tab
  await p.evaluate(()=>{document.getElementById('menu').scrollTop=300});
  ok(errs.length===0,tag+': no page errors '+errs.join('|'));
  await ctx.close()}
 await b.close();console.log(fails?'FAILS '+fails:'ALL OK '+n);process.exit(fails?1:0)})();
