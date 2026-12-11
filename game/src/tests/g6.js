/* v2.06 hands-on: node g6.js [shots]  game screen at several sizes, both drive directions. */
const {chromium}=require('playwright');const {FONT}=require('./uis.js');
const SH=process.argv.includes('shots')?'/tmp/g6':'';
const SIZES=[[667,375,0],[844,390,0],[852,393,0],[932,430,0],[1180,820,0],[844,390,1]]; // last: with notch insets
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const out=[];let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
 for(const [w,h,ins] of SIZES){for(const flip of[true,false]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(f=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}},0);
  await p.goto('file:///home/claude/pp/index.html');await p.addStyleTag({content:`@font-face{font-family:'Press Start 2P';src:url(${FONT}) format('woff2')}`});await p.waitForTimeout(250);
  if(ins)await p.evaluate(()=>window.__pp.fit&&0);
  await p.evaluate(f=>{const pp=window.__pp;pp.lgNew(pp.lgMake('EXA','NFL'),1);pp.S().flip=f;pp.startGame()},flip);
  if(ins)await p.evaluate(()=>{window.__ins=true});
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<80&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(150);
  if(ins)await p.evaluate(()=>window.__pp.fit()); // insets applied via setInsets below
  const T=w+'x'+h+(ins?' notch':'')+(flip?' L':' R')+': ';
  const m=await p.evaluate(()=>{const pp=window.__pp,cv=document.getElementById('c'),r=cv.getBoundingClientRect(),g=document.getElementById('gh').getBoundingClientRect(),bp=document.getElementById('bPlay').getBoundingClientRect(),pz=document.getElementById('bMenu').getBoundingClientRect(),geo=pp.geo(),a=document.getElementById('app').getBoundingClientRect();
   return{cvw:cv.width,cvh:cv.height,css:[r.left,r.top,r.width,r.height],ban:[g.left,g.top,g.width,g.height],bp:[bp.left,bp.top,bp.width,bp.height],pz:[pz.left,pz.top,pz.width,pz.height],s:geo.s,side:pp.cbSide(),app:[a.width,a.height],vis:document.getElementById('gh').offsetParent!==null,txt:document.getElementById('ghdd').textContent,clk:document.getElementById('ght').textContent,btn:document.getElementById('bPlay').textContent,vw:+(pp.G()&&cv.width/12).toFixed(1),mode:pp.G().mode}});
  out.push([T,m]);
  ok(m.mode==='presnap'&&m.btn==='PLAYS','presnap, button PLAYS '+T);
  const sp=(h-m.ban[3]-m.css[3])/2, ex=await p.evaluate(()=>{const pp=window.__pp,g=pp.G();return{los:g.los,cam:pp.cam().x,vw:pp.vw(),h:document.getElementById('c').height}});
  ok(Math.abs(m.css[2]-w)<1.5&&ex.h>=266&&ex.h<=276&&Math.abs(m.css[1]-m.ban[3]-sp)<1.5&&sp>=-0.5,'v2.10 canvas is 258 + 8..18 headroom rows (258+'+(ex.h-258)+'), full width, centered under the banner (spare strip '+sp.toFixed(1)+' px each, now park scenery) '+T);
  ok(ex.vw>=49.99,'v2.07 at least 50 yards visible: '+ex.vw.toFixed(1)+' '+T);
  const bh=ex.los-ex.cam, ah=ex.vw-bh;
  ok(bh>=14.99&&ah>=34.9,'v2.07 behind the line of scrimmage '+bh.toFixed(1)+' yd, ahead '+ah.toFixed(1)+' '+T);
  ok(Math.abs(m.s*ex.h-m.css[3])<1.5,'v2.10 canvas height = (258 + headroom) x scale '+T);
  ok((flip&&m.side==='r'&&Math.abs(m.bp[0]+m.bp[2]-w)<20)||(!flip&&m.side==='l'&&m.bp[0]<20),'corner side '+(flip?'right':'left')+' '+T+' btn '+m.bp.map(x=>Math.round(x)));
  ok(errs.length===0,'no page errors '+T+errs.join('|'));
  console.log('   yards visible',m.vw,'player px',(18*m.s).toFixed(1),'scale',m.s.toFixed(3),'banner',m.ban.map(x=>Math.round(x*10)/10),'pause',m.pz.map(x=>Math.round(x)),'txt',m.txt,m.clk);
  if(SH&&(flip||true)){await p.screenshot({path:`${SH}/pre_${w}x${h}${ins?'n':''}_${flip?'L':'R'}.png`});}
  await ctx.close();}}
 await b.close();console.log(fails?fails+' FAILED':'all ok');process.exit(fails?1:0)})();
