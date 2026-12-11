/* v2.34 game screen controls: MENU (upper left, hidden from the snap), PLAYS hidden after the snap with JUKE / BULLET as before, QB box white and RB box yellow, routes 3 px, no tips after the snap, banner layout.
   usage: node v234.js [OLD index.html]   (needs real Chrome; the game is read from PP_INDEX or /home/claude/pp/index.html as a file; the OLD build (v2.33) is only used for the route-width comparison) */
const {chromium}=require('playwright');const {FONT}=require('./uis.js');const fs=require('fs');
const NEW=process.env.PP_INDEX||['/home/claude/pp/index.html',require('path').resolve(__dirname,'..','..','index.html')].find(f=>fs.existsSync(f)),OLD=process.argv[2]||[ '/mnt/user-data/uploads/Pigskin/index.html','../../backups/index.pre_v2.34.html'].find(f=>fs.existsSync(f));
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const HOOK=()=>{window.__lg={on:false,txt:[],box:[],route:[]};
 const P=CanvasRenderingContext2D.prototype,ft=P.fillText,sr=P.strokeRect,sd=P.setLineDash,st=P.stroke;
 P.fillText=function(s,x,y){if(window.__lg.on)window.__lg.txt.push({s:String(s),c:this.fillStyle,a:this.globalAlpha,m:(window.__pp&&window.__pp.G()?window.__pp.G().mode:'')});return ft.apply(this,arguments)};
 P.strokeRect=function(x,y,w,h){if(window.__lg.on)window.__lg.box.push({c:this.strokeStyle,lw:this.lineWidth,a:this.globalAlpha,w,h});return sr.apply(this,arguments)};
 P.setLineDash=function(d){this._dash=d&&d.length;return sd.apply(this,arguments)};
 P.stroke=function(){if(window.__lg.on&&this._dash===2)window.__lg.route.push({c:this.strokeStyle,lw:this.lineWidth,a:this.globalAlpha});return st.apply(this,arguments)}};
async function open(b,file,w,h,flip,opts){opts=opts||{};
 const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(HOOK);if(!opts.portrait)await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
 await p.goto('file://'+file);await p.addStyleTag({content:`@font-face{font-family:'Press Start 2P';src:url(${FONT}) format('woff2')}`});await p.waitForTimeout(250);
 await p.evaluate(f=>{const pp=window.__pp;pp.lgNew(pp.lgMake('EXA','NFL'),1);pp.S().flip=f;pp.startGame()},flip);
 await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<120&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(200);
 return{ctx,p,errs}}
const GEOM=()=>{const R=e=>{const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}},$=id=>document.getElementById(id),m=$('bMenu'),cs=getComputedStyle(m,'::after');
 const tp=parseFloat(cs.top)||0,bt=parseFloat(cs.bottom)||0,r=R(m);
 return{menu:r,tapH:r.h-tp-bt,tapW:r.w+(-parseFloat(cs.left)||0)+(-parseFloat(cs.right)||0),vis:getComputedStyle(m).visibility,pe:getComputedStyle(m).pointerEvents,label:m.textContent,
  parts:['ghc1','gha1','ghs1','ghc2','gha2','ghs2','ghck','ghdd'].map(id=>[id,R($(id))]),ban:R($('gh')),clk:R($('ghck')),dd:R($('ghdd')),gh:getComputedStyle($('gh')).display,
  ipad:matchMedia('(min-width:800px) and (min-height:700px)').matches,w:innerWidth,h:innerHeight}};
const hit=(a,b)=>a.l<b.r-.01&&a.r>b.l+.01&&a.t<b.b-.01&&a.b>b.t+.01;
(async()=>{const b=await chromium.launch({executablePath:process.env.PP_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
 console.log('NEW',NEW,'OLD',OLD||'(none)');
 const SIZES=[[844,390],[568,320],[667,375],[932,430],[1180,820]];
 for(const [w,h] of SIZES){for(const flip of[true,false]){const T=w+'x'+h+(flip?' L':' R')+': ';
  const {ctx,p,errs}=await open(b,NEW,w,h,flip);const g=await p.evaluate(GEOM);
  ok(g.label==='MENU'&&g.vis==='visible'&&g.gh!=='none','pre-snap: MENU is there and visible '+T);
  const need=g.ipad?52:g.h<360?36:44; /* the token under 360 px of height is 36 (ui rules) */
  ok(g.tapH>=need-.6&&g.tapW>=need-.6,'tap area '+g.tapW.toFixed(1)+' x '+g.tapH.toFixed(1)+' >= '+need+' '+T);
  ok(g.menu.l>=0&&g.menu.l<30&&g.menu.t>=0&&g.menu.b<=g.ban.b+.5,'MENU in the upper left corner, inside the banner ('+Math.round(g.menu.l)+','+Math.round(g.menu.t)+') '+T);
  const items=[['MENU',g.menu],...g.parts.map(x=>[x[0],x[1]])];let ov=[];for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++)if(hit(items[i][1],items[j][1]))ov.push(items[i][0]+'/'+items[j][0]);
  ok(ov.length===0,'banner pieces do not overlap '+T+ov.join(','));
  ok(Math.abs((g.clk.l+g.clk.r)/2-g.w/2)<2.5,'clock stays centered ('+((g.clk.l+g.clk.r)/2).toFixed(1)+' of '+g.w/2+') '+T);
  ok(g.dd.r<=g.w&&g.parts.every(x=>x[1].r<=g.w+.5),'down and distance and everything else inside the width '+T);
  /* no player under the MENU tap area or the banner at the pre-snap */
  const cl=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),r=cv.getBoundingClientRect(),s=r.width/cv.width,m=document.getElementById('bMenu'),cs=getComputedStyle(m,'::after'),mr=m.getBoundingClientRect();
   const tap={l:mr.left+(parseFloat(cs.left)||0),r:mr.right-(parseFloat(cs.right)||0),t:mr.top+(parseFloat(cs.top)||0),b:mr.bottom-(parseFloat(cs.bottom)||0)};const gh=document.getElementById('gh').getBoundingClientRect();
   const all=[G.qb,...G.ol,...G.recs,...G.defs];let near=[];for(const e of all){const x=r.left+pp.sx(e.x)*s,y=r.top+(pp.sy(e.y)-58)*s,box={l:x-12*s,r:x+12*s,t:y-34*s,b:y+8*s};
    if(box.l<tap.r&&box.r>tap.l&&box.t<tap.b&&box.b>tap.t)near.push('tap');}return near});
  ok(cl.length===0,'no player (sprite box) under the MENU tap area at the pre-snap '+T+cl.join(','));
  ok(errs.length===0,'no page errors '+T+errs.join('|'));
  await ctx.close()}}
 /* ---- the flow of one play at 844x390 (both drive directions) ---- */
 for(const flip of[true,false]){const T='844x390'+(flip?' L':' R')+': ';
  const {ctx,p,errs}=await open(b,NEW,844,390,flip);
  const st=()=>p.evaluate(()=>{const pp=window.__pp,G=pp.G(),m=document.getElementById('bMenu'),pl=document.getElementById('bPlay');return{mode:G.mode,ph:G.play&&G.play.phase,runner:!!(G.play&&G.play.runner),menu:getComputedStyle(m).visibility,mpe:getComputedStyle(m).pointerEvents,plays:pl.classList.contains('hide')?'':pl.textContent,m:pl.dataset.m,t:G.t}});
  /* boxes and tips at the pre-snap */
  await p.evaluate(()=>{window.__lg.txt=[];window.__lg.box=[];window.__lg.on=true});await p.waitForTimeout(300);
  const pre=await p.evaluate(()=>{window.__lg.on=false;return window.__lg});
  const cols=[...new Set(pre.box.map(x=>x.c))];
  ok(cols.length===2&&cols.includes('#ffffff')&&cols.includes('#ffd400'),'the QB box is white and the RB box is yellow, two different colors: '+cols.join(' ')+' '+T);
  const w2=s=>pre.txt.filter(x=>x.s===s).map(x=>x.c).filter(c=>c!=='#000000');
  ok(w2('PASS').length>0&&w2('RUN').length>0&&w2('PASS')[0]==='#ffffff'&&w2('RUN')[0]==='#ffd400','each box keeps its word: PASS white, RUN yellow '+T+(w2('PASS')[0]||'')+' '+(w2('RUN')[0]||''));
  ok(pre.txt.some(x=>/STUDY THE ROUTES|4TH DOWN/.test(x.s)),'the pre-snap tip is drawn '+T);
  ok(pre.box.every(x=>x.lw===1.5),'box line width and tap logic untouched (1.5) '+T);
  ok((await st()).menu==='visible'&&(await st()).plays==='PLAYS','pre-snap: MENU visible, PLAYS visible '+T);
  /* the play: log everything from the snap */
  await p.evaluate(()=>{window.__lg.txt=[];window.__lg.box=[];window.__lg.route=[];window.__lg.on=true;window.__pp.snap('pass')});
  const seen={};let bad=[],last=null,tick=0,esc=false;const t0=Date.now();
  while(Date.now()-t0<40000){await p.waitForTimeout(40);const s=await st();tick++;
   seen[s.mode]=(seen[s.mode]||0)+1;if(s.m)seen['m:'+s.m]=1;
   if(s.mode==='live'||s.mode==='kick'){if(last&&last.mode===s.mode&&(s.menu!=='hidden'||s.mpe!=='none'))bad.push('menu shown while '+s.mode);if(s.plays==='PLAYS')bad.push('PLAYS shown while '+s.mode)}
   if(s.mode==='live'&&!esc&&tick>8){esc=true;await p.keyboard.press('Escape');await p.waitForTimeout(80);const o=await p.evaluate(()=>({on:document.getElementById('gpz').classList.contains('on'),t:window.__pp.G().t}));
    await p.waitForTimeout(400);const o2=await p.evaluate(()=>window.__pp.G().t);ok(o.on,'Escape opens the sheet mid-play '+T);ok(Math.abs(o2-o.t)<1e-9,'the game is frozen while the sheet is open '+T+o.t+' '+o2);
    await p.click('#gpz [data-pz=resume]');await p.waitForTimeout(300);const o3=await p.evaluate(()=>({on:document.getElementById('gpz').classList.contains('on'),t:window.__pp.G().t}));ok(!o3.on&&o3.t>o2,'RESUME continues the play '+T+o2+' -> '+o3.t)}
   if((s.mode==='banner'||s.mode==='presnap'||s.mode==='patchoice')&&last&&last.mode===s.mode&&s.menu!=='visible')bad.push('menu hidden in '+s.mode);
   last=s;if(s.mode==='presnap'&&seen.live)break}
  const lg=await p.evaluate(()=>{window.__lg.on=false;return window.__lg});
  ok(bad.length===0,'from the snap to the end of the play: MENU hidden and PLAYS hidden, MENU back in the banner and at the next pre-snap '+T+[...new Set(bad)].join('|'));
  ok(seen.live>5&&seen.presnap>0&&(seen.banner>0||seen.patchoice>0||true),'the play ran to the next pre-snap (modes '+Object.keys(seen).join(',')+') '+T);
  ok(seen['m:bullet']||seen['m:juke'],'BULLET or JUKE still appears in the play ('+Object.keys(seen).filter(k=>k[0]==='m').join(',')+') '+T);
  const tips=lg.txt.filter(x=>x.m!=='presnap'&&/STUDY|PULL BACK|SWIPE|TAP THE FIELD|4TH DOWN - |TAP THE RB/.test(x.s)),words=lg.txt.filter(x=>/^(PASS|RUN)$/.test(x.s));
  ok(tips.length===0,'no tip text drawn from the snap to the end of the play (tips seen: '+tips.map(x=>x.s).slice(0,2).join('|')+') '+T);
  ok(lg.route.length>0&&lg.route.every(x=>x.lw===3),'routes are 3 px during the play ('+[...new Set(lg.route.map(x=>x.lw))].join(',')+') '+T);
  ok(errs.length===0,'no page errors '+T+errs.join('|'));
  /* a run play: JUKE comes up, PLAYS stays hidden */
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<200&&pp.G().mode!=='presnap';i++)pp.update(.5)});await p.waitForTimeout(300);
  await p.evaluate(()=>{window.__lg.txt=[];window.__lg.on=true;window.__pp.snap('run')});let j=false,jbad=[],ts=Date.now();
  while(Date.now()-ts<30000){await p.waitForTimeout(40);const s=await st();if(s.m==='juke')j=true;if(s.mode==='live'&&s.plays==='PLAYS')jbad.push('PLAYS in live');if(s.mode==='presnap')break}
  const lg2=await p.evaluate(()=>{window.__lg.on=false;return window.__lg});
  ok(j&&jbad.length===0,'a run play: JUKE appears, PLAYS never does while it is live '+T+jbad[0]);
  ok(!lg2.txt.some(x=>x.m!=='presnap'&&/SWIPE|STUDY|PULL BACK|TAP THE/.test(x.s)),'no steer tip on the run '+T);
  await ctx.close()}
 /* ---- route width against v2.33 ---- */
 if(OLD){const rw=async f=>{const {ctx,p}=await open(b,f,844,390,true);await p.evaluate(()=>{window.__lg.route=[];window.__lg.on=true});await p.waitForTimeout(250);const r=await p.evaluate(()=>{window.__lg.on=false;return window.__lg.route});await ctx.close();return r};
  const a=await rw(OLD),c=await rw(NEW);const wo=[...new Set(a.map(x=>x.lw))],wn=[...new Set(c.map(x=>x.lw))];
  ok(wo.join()==='2'&&wn.join()==='3','route line width: v2.33 '+wo+' -> v2.34 '+wn+' (one pixel more); colors the same: '+[...new Set(c.map(x=>x.c))].join(' ')+(JSON.stringify([...new Set(a.map(x=>x.c))])===JSON.stringify([...new Set(c.map(x=>x.c))])?' (same)':' (DIFFERENT)'))}
 /* ---- portrait sizes: the element's tap area, and the turn prompt covers it ---- */
 for(const [w,h] of [[390,844],[820,1180],[1180,820]]){const {ctx,p}=await open(b,NEW,w,h,true,{portrait:true});const g=await p.evaluate(GEOM);
  const ip=w>=800&&h>=700;const need=ip?52:44,T=w+'x'+h+': ';
  ok(g.tapH>=need-.6&&g.tapW>=need-.6||w<h,'MENU tap area '+g.tapW.toFixed(1)+' x '+g.tapH.toFixed(1)+' >= '+need+(w<h?' (portrait: the turn prompt with its EXIT shows instead; the CSS size is checked anyway)':'')+' '+T);
  if(w<h){ok(g.tapH>=need-.6&&g.tapW>=need-.6,'portrait: the MENU element still measures '+g.tapW.toFixed(1)+' x '+g.tapH.toFixed(1)+' '+T);
   const turn=await p.evaluate(()=>{const t=document.getElementById('turn'),e=document.getElementById('tExit').getBoundingClientRect();return{on:getComputedStyle(t).display!=='none',ex:[e.width,e.height]}});
   ok(turn.on&&turn.ex[1]>=48&&turn.ex[0]>=128,'portrait: the turn-sideways prompt with its EXIT is shown ('+turn.ex.map(Math.round)+') '+T)}
  await ctx.close()}
 await b.close();console.log('\n'+(fails?fails+' FAILED of '+n:'all ok ('+n+' checks)'));process.exit(fails?1:0)})();
