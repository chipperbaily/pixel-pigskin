const PPV=require('./ver.js');
/* v2.90: FIELD LOOK test, now with MIDFIELD, END ZONE and WEATHER (looks 0 CLEAN, 1 WORN, 2 = WORN + PANTHER as WORN with the PANTHER midfield).
   v2.18: FIELD LOOK test.  node flt.js   (needs the build in /home/claude/pp; real Chrome, 844x390)   SHOTS=1 writes the four screenshots to /home/claude/t/shots_v217/
   Checks: each look draws without error and differs from the others; the setting row and its device key (default CLEAN, never in a save, backup or report);
   the field picture is built once per look and reused every frame (the per-pixel wear runs once per look, not per frame); line and yard number contrast per look measured on the
   worst pixel of the turf mix (grass texture specks ignored, as the old flat-stripe numbers did; wear included); the Y goalposts show only with an end line on screen;
   the live-view ghost game draws; times for a picture and a frame. */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
/* FLOORS: lines 3:1 on CLEAN; yard numbers 4:1 on CLEAN. Worn looks (owner's decision Nov 20, 4:46 pm): numbers need only the floor below (just under the 2.07:1 the faded numbers measure on the worst worn pixel);
   lines on the worn looks are solid white and measure 2.85:1 on the heaviest wear, so their floor is just under that and the report asks the owner about it. A drop under a floor FAILS. */
const FLOOR={lines:[3,2.83,2.83],nums:[4,2.05,2.05]};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await ctx.addInitScript('window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{if(!localStorage.getItem("pixelPigskin.pres"))localStorage.setItem("pixelPigskin.pres","custom")}catch(e){}');   /* v4.31: the WEATHER row shows on PRESENTATION CUSTOM */
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(400);
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'version 2.53');
 ok(await p.evaluate(()=>window.__pp.flGet())===0,'default look is CLEAN (0)');
 await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('FL TEST','NFL'),3);pp.startGame()});await p.waitForTimeout(500);
 await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2)});
 const settle=(los)=>p.evaluate(l=>{const pp=window.__pp,G=pp.G();G.los=l;G.fd=Math.min(100,l+10);for(let i=0;i<40;i++)pp.update(.1);G.los=l;G.fd=Math.min(100,l+10);for(let i=0;i<40;i++)pp.update(.1);pp.render();return pp.cam().x},los);
 /* ---- 2: the picture is reused ---- */
 const cnt=()=>p.evaluate(()=>({b:window.__pp.fl.C.builds,w:window.__pp.fl.C.wearCalls}));
 await p.evaluate(()=>window.__pp.flSet(1));await p.evaluate(()=>{for(let i=0;i<5;i++)window.__pp.render()});const c1=await cnt();
 await p.evaluate(()=>{for(let i=0;i<120;i++){window.__pp.update(.016);window.__pp.render()}});const c2=await cnt();
 ok(c1.b===c2.b&&c1.w===c2.w,'120 frames on WORN: no new picture, the wear function did not run again ('+c1.w+' calls, '+c1.b+' pictures)');
 await p.evaluate(()=>window.__pp.flSetMid(1));await p.evaluate(()=>window.__pp.render());const c3=await cnt();
 ok(c3.b===c2.b+1&&c3.w>c2.w&&c3.w-c2.w<=c2.w,'a new look builds one new picture ('+(c3.w-c2.w)+' wear calls)');
 await p.evaluate(()=>window.__pp.flSetMid(3));await p.evaluate(()=>{for(let i=0;i<10;i++)window.__pp.render()});const c4=await cnt();
 ok(c4.b===c3.b&&c4.w===c3.w,'going back to a look already built reuses its picture');
 await p.evaluate(()=>window.__pp.flSet(0));await p.evaluate(()=>{for(let i=0;i<10;i++)window.__pp.render()});const c5=await cnt();
 ok(c5.w===c4.w,'CLEAN never runs the wear function');
 await p.setViewportSize({width:667,height:375});await p.waitForTimeout(300);await p.evaluate(()=>{for(let i=0;i<10;i++){window.__pp.update(.016);window.__pp.render()}});const c6=await cnt();
 ok(c6.b===c5.b,'a resize needs no new picture (the picture is the whole field, 1440 x 258, whatever the screen size)');
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);
 /* v2.90: every MIDFIELD, END ZONE and WEATHER choice builds ONE picture and is then reused for every frame */
 {await p.evaluate(()=>{const pp=window.__pp;pp.flSet(1);pp.flSetMid(3);pp.flSetEz(0);pp.flSetWx(0);pp.render()});
  const bad=[];let nBuilt=0;
  for(const[fn,n,nm]of[['flSetMid',5,'MIDFIELD'],['flSetEz',6,'END ZONE'],['flSetWx',3,'WEATHER']])for(let v=0;v<n;v++){
   await p.evaluate(([f,v])=>{window.__pp[f](v)},[fn,v]);await p.evaluate(()=>{for(let i=0;i<3;i++)window.__pp.render()});const a=await cnt();
   await p.evaluate(()=>{for(let i=0;i<60;i++){window.__pp.update(.016);window.__pp.render()}});const b2=await cnt();
   if(b2.b!==a.b||b2.w!==a.w)bad.push(nm+' '+v+' rebuilt while drawing');nBuilt+=a.b}
  ok(!bad.length,'every MIDFIELD (5), END ZONE (6) and WEATHER (3) choice: 60 more frames build nothing new '+bad.join(','));
  await p.evaluate(()=>{const pp=window.__pp;pp.flSetMid(3);pp.flSetEz(0);pp.flSetWx(0);pp.flSet(0);pp.render()});
  const k0=await cnt();await p.evaluate(()=>{window.__pp.flSetEz(2)});await p.evaluate(()=>window.__pp.render());await p.evaluate(()=>{window.__pp.flSetEz(0)});await p.evaluate(()=>{for(let i=0;i<5;i++)window.__pp.render()});const k1=await cnt();
  ok(k1.b-k0.b<=1,'going back to an end zone choice already built reuses its picture ('+(k1.b-k0.b)+' new)');}
 /* ---- 1: each look draws, and the three are different ---- */
 const sig={};
 for(const look of[0,1,2]){
  await p.evaluate(l=>{window.__pp.flSet(l>0?1:0);window.__pp.flSetMid(l===2?1:3)},look);const cx0=await settle(50);
  sig[look]=await p.evaluate(()=>{const c=document.getElementById('c'),g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data;let s=0,mid=0,n=0;for(let i=0;i<d.length;i+=4){s=(s+d[i]*3+d[i+1]*5+d[i+2]*7)%1000003;n+=d[i]+d[i+1]+d[i+2]}
   const m=g.getImageData(Math.floor(w/2)-70,Math.floor(h/2)-40,140,80).data;for(let i=0;i<m.length;i+=4)mid=(mid+m[i]*3+m[i+1]*5+m[i+2]*7)%1000003;return{s,mid,n,w,h}});
  ok(sig[look].n>0,'look '+look+' draws (canvas '+sig[look].w+'x'+sig[look].h+', camera x '+cx0.toFixed(1)+')')}
 ok(sig[0].s!==sig[1].s&&sig[1].s!==sig[2].s&&sig[0].s!==sig[2].s,'the three looks give three different pictures');
 ok(sig[1].mid!==sig[2].mid,'the panther head changes the middle of the field');
 /* ---- 3: contrast per look, worst pixel. v2.90: every MIDFIELD choice (the art sits under the 50) and the wet turf are measured with the same floors; the end zone patterns are measured against the team name and the goal line ---- */
 const meas=await p.evaluate(()=>{const pp=window.__pp,out=[];const lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)},L=(r,g,b)=>.2126*lin(r)+.7152*lin(g)+.0722*lin(b);
  const specs=[];for(const look of[0,1])for(const wet of[false,true])for(let mid=0;mid<5;mid++)specs.push({look,wet,mid});
  for(const sp of specs){const k=pp.fl.K[sp.look],pic=pp.fl.pic(sp.look,false,true,{mid:sp.mid,ez:0,wet:sp.wet}),W=pic.width,H=pic.height,d=pic.getContext('2d').getImageData(0,0,W,H).data;
   const cr=(a,i)=>{const R=d[i],G=d[i+1],B=d[i+2];return(L(a*255+(1-a)*R,a*255+(1-a)*G,a*255+(1-a)*B)+.05)/(L(R,G,B)+.05)};
   let l5=9,l10=9;for(let yd=5;yd<=95;yd+=5){const cc=(yd+10)*12; /* v2.56: the goal lines (0 and 100) are left out: the end zones carry the team colors since v2.52, so a goal line over a light team color has no fixed contrast */
    for(let dx=-1;dx<=0;dx++)for(let r=0;r<H;r++){const v=cr(yd%10===0?k.l10:k.l5,(r*W+cc+dx)*4);if(yd%10===0){if(v<l10)l10=v}else if(v<l5)l5=v}}
   let nw=9;for(let yd=10;yd<=90;yd+=10){const cc=(yd+10)*12;for(const[r0,r1]of[[235-16,235+2],[22-2,22+16]])for(let r=r0;r<r1;r++)for(let x=cc-30;x<=cc+30;x++){const v=cr(k.num,(r*W+x)*4);if(v<nw)nw=v}}
   out.push(Object.assign({l5,l10,nw,a5:k.l5,a10:k.l10,an:k.num},sp))}
  return out});
 const NM=['CLEAN','WORN'],MN=['NONE','PANTHER','MONOGRAM','STAR','SHIELD'];
 for(const m of meas){const lw=Math.min(m.l5,m.l10),tag=NM[m.look]+' '+MN[m.mid]+(m.wet?' WET':'');
  ok(lw>=FLOOR.lines[m.look>0?1:0],tag+': lines worst '+lw.toFixed(2)+':1; floor '+FLOOR.lines[m.look>0?1:0]);
  ok(m.nw>=FLOOR.nums[m.look>0?1:0],tag+': yard numbers worst '+m.nw.toFixed(2)+':1; floor '+FLOOR.nums[m.look>0?1:0])}
 {const c0=meas.find(m=>m.look===0&&!m.wet&&m.mid===0),w0=meas.find(m=>m.look===1&&!m.wet&&m.mid===0);
  ok(w0.nw<4&&w0.nw>FLOOR.nums[1]&&w0.nw<FLOOR.nums[1]+.05,'the worn number floor sits just under the measured value ('+FLOOR.nums[1]+' vs '+w0.nw.toFixed(3)+')');
  ok(c0.nw>=4&&c0.nw<4.1&&c0.l5>=3&&c0.l5<3.2,'CLEAN (NONE) still measures the old numbers: lines '+c0.l5.toFixed(2)+', yard numbers '+c0.nw.toFixed(2))}
 const ezm=await p.evaluate(()=>{const pp=window.__pp,lin=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)},Lh=h=>{const n=parseInt(h.slice(1),16);return .2126*lin(n>>16)+.7152*lin((n>>8)&255)+.0722*lin(n&255)};
  const teams=pp.S().lg.teams.map(t=>t.col).filter(c=>c&&/^#[0-9a-f]{6}$/i.test(c.c)&&/^#[0-9a-f]{6}$/i.test(c.d));
  const sh=(h,T,a)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(v+(T-v)*a);return[f(n>>16),f((n>>8)&255),f(n&255)]},LL=a=>{const v=a.map(lin);return .2126*v[0]+.7152*v[1]+.0722*v[2]},cr=(x,y)=>(Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  const out=[];for(let ez=0;ez<6;ez++){const a=pp.fl.ezShade[ez];let wn=9,wl=9,dn=0,dl=0,n=0,rn=9,rl=9;
   for(const t of teams){const bg=Lh(t.d),nm=Lh(t.c),T=ez===0?255:(bg>.35?0:255),s2=a>0?LL(sh(t.d,T,a)):bg,r0=cr(nm,bg),r1=cr(nm,s2),q0=cr(1,bg),q1=cr(1,s2);
    if(r1<wn)wn=r1;if(q1<wl)wl=q1;dn=Math.max(dn,r0-r1);dl=Math.max(dl,q0-q1);rn=Math.min(rn,r1/r0);rl=Math.min(rl,q1/q0);n++}
   out.push({ez,wn,wl,dn,dl,rn,rl,n})}
  return out});
 const EN=['STRIPES','SOLID','SLASHES','CHEVRONS','CHECKER','DIAMONDS'];
 for(const e of ezm){console.log('INFO end zone '+EN[e.ez]+' over '+e.n+' teams: name vs the second shade worst '+e.wn.toFixed(2)+':1 (keeps at least '+(e.rn*100).toFixed(0)+'% of the plain end zone contrast), goal line vs second shade worst '+e.wl.toFixed(2)+':1 (keeps at least '+(e.rl*100).toFixed(0)+'%)');
  ok(e.rn>=.75&&e.rl>=.75,'end zone '+EN[e.ez]+': the second shade keeps at least 75% of the plain end zone contrast for the team name ('+(e.rn*100).toFixed(0)+'%) and the goal line ('+(e.rl*100).toFixed(0)+'%)')}
 /* ---- 4: the setting row and the device key ---- */
 await p.evaluate(()=>{window.__pp.flSet(0);window.__pp.flSetMid(3);window.__pp.flSetEz(0);window.__pp.flSetWx(0)});
 await p.evaluate(()=>{const pp=window.__pp,P=pp.STP;pp.HS.more=true;pp.setSet('fieldsrc','MINE');const a=P.html('disp'),v=Object.assign({},P.D.vals);P.D.sub='shows';const b=P.html('cam');window.VAL=Object.assign(v,P.D.vals);P.D.sub='';const d=document.createElement('div');d.id='scr';d.innerHTML=a+b;document.body.appendChild(d)});await p.waitForTimeout(100);
 const row=await p.evaluate(()=>{const rows={};for(const[c,a]of[['flw','fl'],['fmw','fm'],['few','fe'],['fww','fx']]){const w=document.querySelector('.'+c);if(!w){rows[c]=null;continue}const bs=[...w.querySelectorAll('[data-'+a+']')];rows[c]={n:bs.length,labels:bs.map(x=>x.textContent),pressed:bs.map(x=>x.getAttribute('aria-pressed')),h:bs.map(x=>Math.round(x.getBoundingClientRect().height)),note:window.VAL[a].full}}return rows});
 const R=row;
 ok(!!R.flw&&R.flw.n===2&&R.flw.labels.join('|')==='CLEAN|WORN','the FIELD LOOK row has two buttons: '+(R.flw&&R.flw.labels.join(' | ')));
 ok(!!R.fmw&&R.fmw.labels.join('|')==='NONE|PANTHER|MONOGRAM|STAR|SHIELD','the MIDFIELD row: '+(R.fmw&&R.fmw.labels.join(' | ')));
 ok(!!R.few&&R.few.labels.join('|')==='STRIPES|SOLID|SLASHES|CHEVRONS|CHECKER|DIAMONDS','the END ZONE row: '+(R.few&&R.few.labels.join(' | ')));
 ok(!!R.fww&&R.fww.labels.join('|')==='OFF|RAIN|SNOW|RANDOM','the WEATHER row (v4.22: + SNOW): '+(R.fww&&R.fww.labels.join(' | ')));
 ok(R.flw.pressed.join()==='true,false'&&R.fmw.pressed.join()==='false,false,false,true,false'&&R.few.pressed.join()==='true,false,false,false,false,false'&&R.fww.pressed.join()==='true,false,false,false','defaults: CLEAN, STAR (the old midfield ring and star), STRIPES, OFF');
 ok(Object.values(R).every(r=>r&&/[a-z]/.test(r.note)&&/^[A-Z]/.test(r.note)),'every note is in sentence case');
 await p.evaluate(()=>{document.querySelector('.flw [data-fl="1"]').click();document.querySelector('.fmw [data-fm="1"]').click();document.querySelector('.few [data-fe="3"]').click();document.querySelector('.fww [data-fx="2"]').click()});await p.waitForTimeout(100);
 const key=await p.evaluate(()=>({k:localStorage.getItem('pixelPigskin.fieldlook'),g:window.__pp.flGet(),pr:['.flw [data-fl]','.fmw [data-fm]','.few [data-fe]','.fww [data-fx]'].map(q=>[...document.querySelectorAll(q)].map(x=>x.getAttribute('aria-pressed')==='true'?1:0).join('')).join('|')}));
 ok(key.k==='{"v":2,"look":1,"mid":1,"ez":3,"wx":2}'&&key.g===1&&key.pr==='01|01000|000100|0001','tapping WORN, PANTHER, CHEVRONS and RANDOM writes {v:2,look:1,mid:1,ez:3,wx:2} and presses them: '+key.k+' '+key.pr);
 const leak=await p.evaluate(async()=>{const pp=window.__pp;let hits=[];const S=JSON.stringify(pp.S());if(/fieldlook|"look":2/.test(S))hits.push('S');
  try{const c=await pp.exportCode();if(/fieldlook/.test(String(c)))hits.push('backup')}catch(e){}
  try{const r=pp.buildReport();if(/fieldlook|FIELD LOOK/i.test(String(r)))hits.push('report')}catch(e){}
  for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k!=='pixelPigskin.fieldlook'&&/fieldlook/.test(localStorage.getItem(k)||''))hits.push('ls:'+k)}
  return hits});
 ok(leak.length===0,'the look is not in the save, the backup code, the report or any other key '+JSON.stringify(leak));
 await p.evaluate(()=>{localStorage.setItem('pixelPigskin.fieldlook','garbage')});
 const bad=await p.evaluate(()=>{const keep=window.__pp;return keep.flGet()}); /* already loaded in memory: a fresh page below checks the unreadable key */
 const p2=await ctx.newPage();await p2.addInitScript("try{localStorage.setItem('pixelPigskin.fieldlook','{\"v\":1,\"look\":7}')}catch(e){}");await p2.goto('file:///home/claude/pp/index.html');await p2.waitForTimeout(300);
 ok(await p2.evaluate(()=>window.__pp.flGet())===0,'an unreadable or out-of-range saved look falls back to CLEAN');await p2.close();
 await p.evaluate(()=>{window.__pp.closeMenu&&0});
 /* ---- 5: goalposts show only when an end line is on screen ---- */
 await p.reload();await p.waitForTimeout(400);
 await p.evaluate(()=>{window.__pp.flSet(1);const pp=window.__pp;pp.lgNew(pp.lgMake('FL TEST 2','NFL'),3);pp.startGame()});await p.waitForTimeout(400);
 await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2)});
 const posts=l=>p.evaluate(()=>{const c=document.getElementById('c'),g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]===255&&d[i+1]===213&&d[i+2]===31)n++;return n});
 await settle(50);const pMid=await posts();
 await settle(97);const pEnd=await posts();
 ok(pMid===0&&pEnd>40,'goalpost pixels: none at midfield ('+pMid+'), '+pEnd+' with the end line on screen');
 /* ---- 6: the live-view ghost game and the other drive direction draw ---- */
 const lv=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();let e=null;try{G.lv=true;pp.render();G.lv=false;pp.render()}catch(x){e=String(x)}G.lv=false;return e});
 ok(lv===null,'a game drawn as the live view (teams swapped) draws without error '+(lv||''));
 /* ---- 7: times ---- */
 const tm=await p.evaluate(()=>{const pp=window.__pp,out={};for(const look of[0,1,2]){const t0=performance.now();const pic=pp.fl.pic(look>0?1:0,true,true,{mid:look===2?1:3,ez:0,wet:false});out['build'+look]=+(performance.now()-t0).toFixed(1)}out.wet=(()=>{const t0=performance.now();pp.fl.pic(1,true,true,{mid:2,ez:5,wet:true});return+(performance.now()-t0).toFixed(1)})()
  let t=performance.now();for(let i=0;i<200;i++)pp.render();out.frame=+((performance.now()-t)/200).toFixed(2);return out});
 console.log('INFO times: field picture CLEAN '+tm.build0+' ms, WORN '+tm.build1+' ms, WORN + PANTHER '+tm.build2+' ms; a wet WORN picture with MONOGRAM and DIAMONDS '+tm.wet+' ms; one frame (field + players, last look) '+tm.frame+' ms');
 ok(tm.build1<600&&tm.wet<900&&tm.frame<8,'a picture builds in under 0.6 s and a frame in under 8 ms (headless Chrome here, without a GPU)');
 /* ---- 8: optional screenshots: exactly four ---- */
 if(process.env.SHOTS){fs.mkdirSync('/home/claude/t/shots_v217',{recursive:true});
  await p.evaluate(()=>window.__pp.flSet(0));await settle(50);await p.screenshot({path:'/home/claude/t/shots_v217/1_clean_midfield.png'});
  await p.evaluate(()=>window.__pp.flSet(1));await settle(50);await p.screenshot({path:'/home/claude/t/shots_v217/2_worn_midfield.png'});
  await p.evaluate(()=>window.__pp.flSetMid(1));await settle(50);await p.screenshot({path:'/home/claude/t/shots_v217/3_panther_midfield.png'});
  await p.evaluate(()=>window.__pp.flSet(1));await settle(96);await p.screenshot({path:'/home/claude/t/shots_v217/4_worn_goal_line.png'})}
 ok(errs.length===0,'no page errors '+JSON.stringify(errs.slice(0,3)));
 await b.close();console.log(fails?'FAILURES '+fails:'FAILURES 0');process.exit(fails?1:0)})();
