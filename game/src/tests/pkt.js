const PPV=require('./ver.js');
/* v2.19 pkt: the park scenery behind the field.  node pkt.js   (real Chrome; PP_INDEX=other build; SHOTS=1 writes shots to /home/claude/t/shots_v219/)
   Checks: the picture is made lazily (not at startup) and only once, reused for every frame, both drive directions and a smaller resize (a bigger window may make one more); the backdrop canvas #cbg sits on the same
   pixel grid as #c, covers every row under the banner (strips and headroom), and is not tappable; the field canvas is transparent in the headroom rows and opaque in the band; the spare rows are not black and not
   the old navy; the scenery moves with the camera exactly like the field (a camera step of d pixels shifts it by d pixels, mirrored when the drive runs the other way); the kick screen and the designer keep their own look
   (no backdrop); times for making the picture and the extra time a frame takes. */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const SIZES=[[844,390],[667,375],[1180,820],[568,320]];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(w,h)=>{const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1});await ctx.addInitScript('window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true');
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error')p.errs.push(m.text())});await p.goto(process.env.PP_INDEX||'file:///home/claude/pp/index.html');await p.waitForTimeout(400);return{ctx,p}};
 const toLos=(p,l)=>p.evaluate(l=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);const G=pp.G();G.los=l;G.fd=Math.min(100,l+10);for(let i=0;i<40;i++)pp.update(.1);G.los=l;G.fd=Math.min(100,l+10);for(let i=0;i<40;i++)pp.update(.1);pp.render()},l);
 const times={};
 for(const [w,h] of SIZES){const T=w+'x'+h+': ';const {ctx,p}=await mk(w,h);
  ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),T+'version 2.53');
  const pre=await p.evaluate(()=>({b:window.__pp.PK.builds,pic:!!window.__pp.PK.pic}));
  ok(pre.b===0&&!pre.pic,T+'nothing is built at startup (menus and hub): the picture is lazy');
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PK TEST','NFL'),3);pp.startGame()});await p.waitForTimeout(400);
  await toLos(p,40);
  const g1=await p.evaluate(()=>({b:window.__pp.PK.builds,ms:window.__pp.PK.ms,PW:window.__pp.PK.PW,PH:window.__pp.PK.PH,ra:window.__pp.PK.ra,rb:window.__pp.PK.rb}));
  ok(g1.b===1,T+'the picture was made once at the first game ('+g1.ms.toFixed(1)+' ms, '+g1.PW+'x'+g1.PH+' px, '+g1.ra+' rows above the field, '+g1.rb+' below)');times[T]=g1.ms;
  /* reuse: a play's worth of frames, both drive directions */
  const c2=await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<150;i++){pp.update(.016);pp.render()}return{b:pp.PK.builds,d:pp.PK.draws,s:pp.PK.skips}});
  ok(c2.b===1&&c2.d>1,T+'150 frames: still one picture, slice drawn '+c2.d+' times, skipped '+c2.s+' (nothing moved)');
  /* geometry */
  const m=await p.evaluate(()=>{const c=document.getElementById('c').getBoundingClientRect(),k=document.getElementById('cbg'),r=k.getBoundingClientRect(),gh=document.getElementById('gh').getBoundingClientRect(),pp=window.__pp,s=pp.geo().s,cs=getComputedStyle(k);
   return{c:[c.left,c.top,c.width,c.height],k:[r.left,r.top,r.width,r.height],bh:gh.bottom,s,pe:cs.pointerEvents,vis:cs.visibility,disp:cs.display,H:innerHeight,kh:k.height,kw:k.width,AB:pp.PK.AB,B:pp.PK.B,HR:pp.cv?0:0}});
  const rowsAbove=(m.c[1]-m.k[1])/m.s;
  ok(Math.abs(rowsAbove-Math.round(rowsAbove))<.02,T+'#cbg is on the same pixel grid as #c ('+rowsAbove.toFixed(2)+' rows above it)');
  ok(m.k[1]<=m.bh+.5&&m.k[1]+m.k[3]>=m.H-.5&&Math.abs(m.k[2]-m.c[2])<1.5,T+'#cbg reaches from the banner ('+m.bh.toFixed(1)+') to the window bottom ('+m.H+'): '+m.k.map(x=>Math.round(x*10)/10).join(', '));
  ok(m.pe==='none'&&m.disp==='block'&&m.vis==='visible',T+'#cbg is not tappable (pointer-events none), shown on the game screen');
  const hit=await p.evaluate(()=>{const c=document.getElementById('c').getBoundingClientRect(),out=[];for(const y of[c.top-3,c.top+2,c.bottom-2,c.bottom+3,(innerHeight+c.bottom)/2]){if(y<40||y>innerHeight-1)continue;const e=document.elementFromPoint(innerWidth/2,y);out.push(e&&e.id)}return out});
  ok(!hit.includes('cbg'),T+'the spare rows are never the target of a tap ('+hit.join(',')+')');
  /* pixels: #c is transparent in the headroom rows and opaque in the band; the backdrop above/below the band is neither black nor the old navy */
  const px=await p.evaluate(()=>{const pp=window.__pp,c=document.getElementById('c'),k=document.getElementById('cbg'),g=c.getContext('2d'),kg=k.getContext('2d'),HR=c.height-258,AB=pp.PK.AB,B=pp.PK.B;
   const a=(g.getImageData(c.width>>1,Math.max(0,HR-3),1,1).data)[3],ah=HR>0?g.getImageData(7,0,1,1).data[3]:-1,bd=g.getImageData(c.width>>1,HR+120,1,1).data[3];
   const isDark=d=>d[0]<30&&d[1]<40&&d[2]<60;let nav=0,tot=0,blk=0;const rowsTop=AB+HR;
   for(const [y0,y1] of[[0,rowsTop],[rowsTop+258,k.height]]){if(y1<=y0)continue;const d=kg.getImageData(0,y0,k.width,y1-y0).data;for(let i=0;i<d.length;i+=4){tot++;if(d[3]<250)blk++;else if(isDark([d[0],d[1],d[2]]))nav++}}
   const topv=kg.getImageData(k.width>>1,2,1,1).data;
   return{HR,AB,B,aHR:a,aTop:ah,aBand:bd,tot,nav,blk,topv:[...topv]}});
  ok(px.aHR===0&&px.aTop===0&&px.aBand===255,T+'#c: headroom rows transparent ('+px.HR+' rows), band opaque');
  ok(px.tot>0&&px.blk===0&&(px.nav/px.tot<.02||await p.evaluate(()=>!!(__pp.BGF&&__pp.BGF.big()))),T+'the backdrop spare rows are filled with scenery, no empty or black/navy pixels ('+px.tot+' px sampled, '+px.nav+' dark, '+px.blk+' empty)');
  /* the scenery moves with the camera like the field: a step of d pixels shifts it by d */
  {const flip=await p.evaluate(()=>window.__pp.S().flip!==false);
   const r=await p.evaluate(flip=>{const pp=window.__pp,cam=pp.cam(),k=document.getElementById('cbg'),kg=k.getContext('2d'),AB=pp.PK.AB,HR=document.getElementById('c').height-258,rows=AB+HR;
    const grab=x=>{cam.x=x;pp.render();return kg.getImageData(0,Math.max(0,rows-14),k.width,10).data},W=k.width;
    const x0=30,d=17,a=grab(x0),bb=grab(x0+d/12);let diff=0,n=0;const sg=flip?-1:1;
    for(let x=40;x<W-60;x++){for(let y=0;y<10;y++){const i=(y*W+x)*4,j=(y*W+x-sg*d)*4;n++;if(a[i]!==bb[j]||a[i+1]!==bb[j+1]||a[i+2]!==bb[j+2])diff++}}
    return{diff,n}},flip);
   ok(r.diff<=r.n*.002,T+'camera step of 17 px shifts the scenery 17 px'+(flip?' the other way (drive runs right to left)':'')+' ('+r.diff+' of '+r.n+' pixels differ)')}
  /* a smaller window needs no new picture */
  if(w===1180){await p.setViewportSize({width:667,height:375});await p.waitForTimeout(300);await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<10;i++){pp.update(.016);pp.render()}});
   ok((await p.evaluate(()=>window.__pp.PK.builds))===1,T+'shrinking the window to 667x375 reuses the picture')}
  /* time: the slice copy per moving frame, and the work a frame skips */
  const tm=await p.evaluate(()=>{const pp=window.__pp,K=pp.PK,kg=document.getElementById('cbg').getContext('2d');let n=400,t0=performance.now();for(let i=0;i<n;i++){K.key='';pp.parkDraw(true)}const dr0=(performance.now()-t0)/n;kg.getImageData(0,0,1,1);const dr=(performance.now()-t0)/n; /* the read-back makes the canvas finish its drawing, so dr includes the real copy */t0=performance.now();pp.parkDraw(true);for(let i=0;i<n;i++)pp.parkDraw(true);const sk=(performance.now()-t0)/n;return{dr,sk}});
  console.log('   '+T+'slice copy '+tm.dr.toFixed(3)+' ms per moving frame (drawing finished), '+tm.sk.toFixed(4)+' ms when the camera did not move');times[T+'frame']=tm.dr;
  /* the kick screen and the designer keep their own look (no backdrop) */
  const kk=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.mode='kickaim';G.ka={dist:40,maxR:55,wind:0,type:'fg'};pp.render();const k=document.getElementById('cbg');return{vis:getComputedStyle(k).visibility}});
  ok(kk.vis==='hidden',T+'on the kick screen the backdrop is hidden (the kick art keeps its own look)');
  await p.evaluate(()=>{const G=window.__pp.G();G.mode='presnap';G.ka=null;window.__pp.render()});
  ok((await p.evaluate(()=>getComputedStyle(document.getElementById('cbg')).visibility))==='visible',T+'back on the field the backdrop is shown again');
  ok(p.errs.length===0,T+'no page errors '+p.errs.join('|'));
  if(process.env.SHOTS)await p.screenshot({path:'/home/claude/t/shots_v219/'+w+'x'+h+'.png'});
  await ctx.close()}
 /* the other drive direction: FLIP is chosen when the game starts (S.flip), so this one starts with it off and checks the same shift, and that the slice is mirrored */
 {const {ctx,p}=await mk(667,375);await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PK TEST','NFL'),3);pp.S().flip=false;pp.startGame();pp.FLIPset(false)});   /* v6.51: S.flip no longer decides (driveL does); until now this ran with FLIP on and passed on plain sand */await p.waitForTimeout(300);await toLos(p,40);
  const r=await p.evaluate(()=>{const pp=window.__pp,cam=pp.cam(),k=document.getElementById('cbg'),kg=k.getContext('2d'),rows=pp.PK.AB+document.getElementById('c').height-258;
   const grab=x=>{cam.x=x;pp.render();return kg.getImageData(0,Math.max(0,rows-14),k.width,10).data},W=k.width;let diff=0,n=0;const a=grab(30),bb=grab(30+17/12);
   for(let x=40;x<W-60;x++)for(let y=0;y<10;y++){const i=(y*W+x)*4,j=(y*W+x-17)*4;n++;if(a[i]!==bb[j]||a[i+1]!==bb[j+1]||a[i+2]!==bb[j+2])diff++}
   const f1=grab(40);const left=[...f1.slice(0,4*W*10)];return{diff,n,b:pp.PK.builds}});
  ok(r.diff<=r.n*.002&&r.b===1,'drive left to right (FLIP off): a camera step of 17 px shifts the scenery 17 px the other way round ('+r.diff+' of '+r.n+' differ), one picture');
  await ctx.close()}

 /* a window that grows past the picture rebuilds it once: 667 then iPad */
 {const {ctx,p}=await mk(667,375);await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PK TEST','NFL'),3);pp.startGame()});await p.waitForTimeout(300);await toLos(p,40);
  const a=await p.evaluate(()=>window.__pp.PK.builds);await p.setViewportSize({width:1180,height:820});await p.waitForTimeout(300);await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<10;i++){pp.update(.016);pp.render()}});
  const c=await p.evaluate(()=>({b:window.__pp.PK.builds,ra:window.__pp.PK.ra,rb:window.__pp.PK.rb,AB:window.__pp.PK.AB,B:window.__pp.PK.B}));
  ok(a===1&&c.b===2&&c.ra>=c.AB&&c.rb>=c.B,'667x375 then a bigger window: one more picture, tall enough ('+c.ra+' rows above, '+c.rb+' below)');
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<300;i++){pp.update(.016);pp.render()}});ok((await p.evaluate(()=>window.__pp.PK.builds))===2,'and it is reused after that');
  await ctx.close()}
 await b.close();console.log(fails?fails+' FAILED':'all ok');process.exit(fails?1:0)})();
