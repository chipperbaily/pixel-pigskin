/* v2.18 figt: the smooth side-view figures. node figt.js   (real Chrome; PP_INDEX=other build)
   layers (#c, #cfg figure layer at screen resolution, #ctp top layer; order and pointer-events), scale (SPR_SCALE 1.15 only; every bitmap one size), stances, facing (mirror), cache reuse (no rebuild per frame), resetSprites,
   the figure layer is painted and not clipped at the top in the formation, a banner on the top layer covers figures, tap areas (QB drag, RB tap, receiver tap, aim drag) with the CSS size of the radii, headroom numbers, no page errors. */
const {chromium}=require('playwright');
const IDX=process.env.PP_INDEX||'file:///home/claude/pp/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const [w,h,dpr] of[[844,390,2],[667,375,3],[1180,820,2]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:dpr});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
  await p.goto(IDX);await p.waitForTimeout(250);
  const T=w+'x'+h+'@'+dpr+': ';
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('EXA','NFL'),1);pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(200);
  const m=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),$=id=>document.getElementById(id),c=$('c'),f=$('cfg'),t=$('ctp'),rc=c.getBoundingClientRect(),rf=f.getBoundingClientRect(),rt=t.getBoundingClientRect(),FIG=pp.FIG;
   const sib=[...c.parentNode.children].map(e=>e.id);
   const k=FIG.R*pp.SPR_SCALE,bw=Math.ceil(22*k),bh=Math.ceil(24*k);
   const ents=G.ol.concat(G.defs,G.recs,[G.qb]);
   const stance={};for(const e of ents){(stance[e.k]=stance[e.k]||new Set()).add(pp.figStance(e))}
   const st={};for(const kk in stance)st[kk]=[...stance[kk]].join();
   pp.render();const n0=FIG.n;pp.render();pp.render();const n1=FIG.n;
   const sizes=Object.values(FIG.bmp).every(q=>q.c.width===bw&&q.c.height===bh);
   const alpha=(cv,y0,y1)=>{const g=cv.getContext('2d'),d=g.getImageData(0,y0,cv.width,y1-y0).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n};
   const fp=alpha(f,0,f.height),top=alpha(f,0,2),per=getComputedStyle(f).pointerEvents+'/'+getComputedStyle(t).pointerEvents;
   /* mirror: the left-facing bitmap is the right-facing one flipped */
   const e0=G.qb,A=pp.figBmp(e0,'stand',0,1).c,B=pp.figBmp(e0,'stand',0,-1).c;let diff=0,tot=0;{const w0=A.width,h0=A.height,da=A.getContext('2d').getImageData(0,0,w0,h0).data,db=B.getContext('2d').getImageData(0,0,w0,h0).data;for(let y=0;y<h0;y++)for(let x=0;x<w0;x++){const i=(y*w0+x)*4,j=(y*w0+(w0-1-x))*4;diff+=Math.abs(da[i+3]-db[j+3]);tot+=da[i+3]}}
   pp.resetSprites();const cleared=Object.keys(FIG.bmp).length===0;pp.render();
   return{sib,rc:[rc.left,rc.top,rc.width,rc.height],rf:[rf.left,rf.top,rf.width,rf.height],rt:[rt.left,rt.top,rt.width,rt.height],R:FIG.R,fw:f.width,fh:f.height,cw:c.width,ch:c.height,tw:t.width,th:t.height,sc:pp.SPR_SCALE,sizes,st,n0,n1,fp,top,per,mir:tot?diff/tot:1,cleared,cssPerUnit:rc.height/c.height,
    elTop:document.elementFromPoint(rc.left+rc.width/2,rc.top+rc.height/2).id}});
  ok(m.sib.indexOf('c')<m.sib.indexOf('cfg')&&m.sib.indexOf('cfg')<m.sib.indexOf('ctp'),T+'layer order field, figures, top '+m.sib.slice(0,4));
  ok(m.per==='none/none'&&m.elTop==='c',T+'the figure and top layers do not take taps (pointer-events '+m.per+', element at the middle: '+m.elTop+')');
  ok([0,1,2,3].every(i=>Math.abs(m.rc[i]-m.rf[i])<.6&&Math.abs(m.rc[i]-m.rt[i])<.6),T+'all three layers have the same box');
  ok(m.fw===Math.round(m.cw*m.R)&&m.fh===Math.round(m.ch*m.R)&&m.tw===m.cw&&m.th===m.ch,T+'figure layer '+m.fw+'x'+m.fh+' = canvas '+m.cw+'x'+m.ch+' x R '+m.R.toFixed(3)+'; top layer same as the canvas');
  ok(Math.abs(m.R-Math.min(6,3,Math.max(1,m.cssPerUnit*dpr)))<.01,T+'R is the CSS scale '+m.cssPerUnit.toFixed(3)+' x the device pixel ratio '+dpr+' (the screen\'s own resolution, but at most the v2.73 cap of 3)');
  ok(m.sc===1.15&&m.sizes,T+'SPR_SCALE is 1.15 and every figure bitmap has the one size (no other scale)');
  ok(m.st.OL==='p3'&&m.st.DL==='p3'&&m.st.QB==='ready'&&m.st.WR==='ready'&&m.st.RB==='ready'&&(m.st.LB||'ready')==='ready'&&(m.st.DB||'ready')==='ready',T+'stances before the snap '+JSON.stringify(m.st));
  ok(m.n1===m.n0,T+'drawing again builds no new bitmaps ('+m.n0+' bitmaps)');
  ok(m.cleared,T+'resetSprites() empties the figure bitmaps');
  ok(m.fp>22*40,T+'the figure layer has paint ('+m.fp+' pixels)');
  ok(m.mir<.02,T+'facing left is the facing-right bitmap mirrored (difference '+(m.mir*100).toFixed(2)+'%)');
  /* v5.70 (#413): a play's result is the one DOM box, above every canvas; a title strip (tc) is still painted on the top layer */
  const bn=await p.evaluate(async()=>{const pp=window.__pp,G=pp.G();G.mode='banner';G.bn={t:'TEST',sub:'',left:9,pre:0,col:'#fff'};pp.render();const e=document.getElementById('n3bn'),z=x=>+getComputedStyle(x).zIndex||0,r={on:!!e&&!e.hidden&&e.offsetWidth>0&&/TEST/.test(e.textContent),z:e?[z(e),z(document.getElementById('ctp')),z(document.getElementById('cfg'))]:[],pe:e&&getComputedStyle(e).pointerEvents};G.bn=null;G.mode='presnap';pp.render();r.off=!e||e.hidden;return r});
  ok(bn.on&&bn.off&&bn.z[0]>bn.z[1]&&bn.z[0]>bn.z[2]&&bn.pe==='none',T+'a result shows in its box above the figures, takes no taps, and goes away '+JSON.stringify(bn));
  /* taps */
  const geo=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),c=document.getElementById('c'),r=c.getBoundingClientRect(),k=r.width/c.width,flip=pp.S().flip!==false,cam=pp.cam().x;
   const X=x=>flip?c.width-(x-cam)*12:(x-cam)*12,Y=y=>58+y*258/40,HR=c.height-258;
   const at=(e,dy)=>({x:r.left+X(e.x)*k,y:r.top+(Y(e.y)+(dy||0)-(58-HR))*k});
   return{qb:at(G.qb,-6),rb:at(G.recs[3],-6),k,w:r.width}});
  const px40=geo.k*40;ok(px40>=(w>=1000?26:22),T+'the select radius 40 units is '+px40.toFixed(1)+' CSS px (needs at least '+(w>=1000?26:22)+')');
  ok(geo.k*70>=44,T+'the aim-start radius 70 units is '+(geo.k*70).toFixed(1)+' CSS px');
  /* RB tap (a run) */
  await p.waitForTimeout(550);   /* v4.53 (#126 1): field taps are held 0.5 s after a screen or banner closes */
  await p.mouse.move(geo.rb.x+4,geo.rb.y+3);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(80);
  let s=await p.evaluate(()=>{const G=window.__pp.G();return{m:G.mode,t:G.play&&G.play.type}});
  ok(s.m==='live'&&s.t==='run',T+'tapping the RB 5 px off his chest starts a run ('+s.m+' '+s.t+')');
  /* new game: QB drag aims */
  await p.evaluate(()=>{const pp=window.__pp;pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(600);
  const g2=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),c=document.getElementById('c'),r=c.getBoundingClientRect(),k=r.width/c.width,flip=pp.S().flip!==false,cam=pp.cam().x;
   const X=x=>flip?c.width-(x-cam)*12:(x-cam)*12,Y=y=>58+y*258/40,HR=c.height-258;const at=(e,dy)=>({x:r.left+X(e.x)*k,y:r.top+(Y(e.y)+(dy||0)-(58-HR))*k});return{qb:at(G.qb,-6)}});
  await p.mouse.move(g2.qb.x,g2.qb.y);await p.mouse.down();await p.waitForTimeout(60);
  s=await p.evaluate(()=>{const G=window.__pp.G();return{m:G.mode,t:G.play&&G.play.type,ph:G.play&&G.play.phase}});
  ok(s.m==='live'&&s.t==='pass',T+'pressing on the QB snaps a pass ('+s.m+' '+s.t+' '+s.ph+')');
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<20;i++)pp.update(.033)});
  const aimed=await p.evaluate(()=>window.__pp.G().play&&window.__pp.G().play.phase);
  await p.mouse.move(g2.qb.x-(w>900?60:40),g2.qb.y+30,{steps:4});await p.waitForTimeout(60);
  await p.mouse.up();await p.waitForTimeout(100);
  s=await p.evaluate(()=>{const G=window.__pp.G();return{ph:G.play&&G.play.phase,mode:G.mode}});
  ok(aimed==='back'&&(s.ph==='air'||s.ph==='run'||s.ph==='done'||s.mode!=='live'),T+'dragging back from the QB aims and releasing throws (phase before '+aimed+', after '+s.ph+')');
  /* receiver pick: snap a pass, let go without a drag, then tap 6 px off the first receiver */
  await p.evaluate(()=>{const pp=window.__pp;pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(600);
  const g3=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),c=document.getElementById('c'),r=c.getBoundingClientRect(),k=r.width/c.width,flip=pp.S().flip!==false,cam=pp.cam().x;
   const X=x=>flip?c.width-(x-cam)*12:(x-cam)*12,Y=y=>58+y*258/40,HR=c.height-258;const at=(e,dy)=>({x:r.left+X(e.x)*k,y:r.top+(Y(e.y)+(dy||0)-(58-HR))*k});return{qb:at(G.qb,-6)}});
  await p.mouse.move(g3.qb.x,g3.qb.y);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(60);
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<10;i++)pp.update(.033)});
  const g4=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),c=document.getElementById('c'),r=c.getBoundingClientRect(),k=r.width/c.width,flip=pp.S().flip!==false,cam=pp.cam().x;
   const X=x=>flip?c.width-(x-cam)*12:(x-cam)*12,Y=y=>58+y*258/40,HR=c.height-258;const e=G.recs[0];return{x:r.left+X(e.x)*k,y:r.top+(Y(e.y)-(58-HR))*k,ph:G.play&&G.play.phase}});
  await p.mouse.move(g4.x+6,g4.y+4);await p.mouse.down();await p.mouse.up();await p.waitForTimeout(80);
  s=await p.evaluate(()=>{const G=window.__pp.G();return{ph:G.play&&G.play.phase}});
  ok(g4.ph==='back'&&s.ph==='air',T+'tapping 7 px off a receiver throws to him (before '+g4.ph+', after '+s.ph+')');
  /* the kick screen (v2.39: the front and back figures are on the figure layer, sharp; before v2.39 the low-resolution kickFig left the layers empty) */
  const ka=await p.evaluate(()=>{const pp=window.__pp;pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5);const G=pp.G();G.down=4;G.los=70;pp.formation();for(let i=0;i<60;i++)pp.update(.1);pp.render();
   const f=document.getElementById('cfg'),paint=()=>{const d=f.getContext('2d').getImageData(0,0,f.width,f.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>20)n++;return n};const before=paint();
   pp.startKickAim('fg');pp.render();const mode=pp.G().mode,after=paint();return{before,after,mode}});
  ok(ka.mode==='kickaim'&&ka.before>0&&ka.after>0,T+'v2.39: the kick screen draws its 17 figures on the figure layer (paint before '+ka.before+', on the kick screen '+ka.after+')');
  ok(errs.length===0,T+'no page errors '+errs.join('|'));
  await ctx.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
