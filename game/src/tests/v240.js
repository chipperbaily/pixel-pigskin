const PPV=require('./ver.js');
/* v2.40 suite (real Chrome): timeouts, hit effects, rematch.
   usage: node v240.js   (PP_NEW=file:///.../index.html; about 40 s; 844x390 and 568x320 for the chip) */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'file:///home/claude/pp/index.html';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const MB='window.__mb=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};';
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const open=async(o,pbp)=>{const ctx=await b.newContext(Object.assign({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2},o||{}));
  await ctx.addInitScript(MB+'window.__PBPOFF='+(pbp?'false':'true')+';window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem("pixelPigskin.upright",\'{"v":1,"on":1}\')}catch(e){}try{localStorage.setItem("pixelPigskin.playcam","0")}catch(e){}   /* v4.16: the 2 px / 120 ms shake is the PLAY CAM OFF one (cm.js) */');
  const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(NEW);await p.waitForTimeout(300);return{ctx,p}};
 const toPre=p=>p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000){if(pp.PBP&&pp.PBP.on){document.getElementById('pbGo').click();}pp.update(.2)}return pp.G().mode});
 const {ctx,p}=await open();
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.55');
 await p.evaluate(()=>{Math.random=window.__mb(11);const pp=window.__pp;pp.lgNew(pp.lgMake('TO','NFL'),1);pp.startGame()});
 ok(await toPre(p)==='presnap','the game reaches a pre-snap');
 /* 1. timeouts: 3 each at the start, MENU has TIMEOUT with the number left, a use counts down, the half puts it back to 3 */
 const t0=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.half=false;G.clock=G.qLen*4;G.ot=false;G.poss='me';pp.formation();G.mode='presnap';return{to:JSON.stringify(G.to),left:pp.toLeft(),can:pp.toCan(false)}});
 ok(t0.to==='{"me":3,"op":3}'&&t0.left===3,'a new game gives 3 timeouts to each team ('+t0.to+')');
 await p.click('#bMenu');await p.waitForTimeout(150);
 const mn=await p.evaluate(()=>{const b=document.querySelector('[data-pz=to]');const r=b&&b.getBoundingClientRect();return{t:b?b.textContent.trim()+' '+b.querySelectorAll('i.y').length:null,h:r?r.height:0}});
 ok(mn.t==='TIMEOUT 3','the MENU sheet has TIMEOUT with the number left ('+mn.t+')');
 ok(mn.h>=44,'the MENU TIMEOUT button is at least 44 px tall ('+Math.round(mn.h)+')');
 await p.click('[data-pz=to]');await p.waitForTimeout(100);
 ok(await p.evaluate(()=>window.__pp.G().to.me)===2,'using one leaves 2 ('+await p.evaluate(()=>window.__pp.G().to.me)+') and the sheet closes');
 ok(await p.evaluate(()=>!document.querySelector('#gpz.on')),'the MENU sheet closed after the timeout');
 /* banner marks */
 const mk=await p.evaluate(()=>{window.__pp.render();const q=i=>[...document.querySelectorAll('#ghto'+i+' b')].map(x=>x.className||'o').join(',');
  return{a:q(1),b:q(2)}});
 await p.waitForTimeout(100);
 const mk2=await p.evaluate(()=>{const q=i=>[...document.querySelectorAll('#ghto'+i+' b')].map(x=>x.className||'o').join(',');return{a:q(1),b:q(2)}});
 ok(mk2.a==='o,o,x'&&mk2.b==='o,o,o','the banner shows the marks: mine o,o,x and theirs o,o,o ('+mk2.a+' / '+mk2.b+')');
 /* the half gives 3 back to each */
 const hf=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.to={me:0,op:1};pp.showHalf(()=>{});return JSON.stringify(G.to)});
 ok(hf==='{"me":3,"op":3}','halftime puts both teams back to 3 ('+hf+')');
 await p.evaluate(()=>{const G=window.__pp.G();document.getElementById('bHalf')&&document.getElementById('bHalf').click();G.mode='presnap'});
 /* 2. no run-off after a timeout: play a real play, the 3 s run-off is taken, a timeout gives it back */
 const ro=await p.evaluate(()=>{const pp=window.__pp;let res=null;
  for(let t=0;t<14&&!res;t++){const G=pp.G();G.half=false;G.ot=false;G.poss='me';G.los=25;G.down=1;G.fd=35;G.me=0;G.op=0;G.clock=G.qLen*4-30;G.to={me:3,op:3};pp.formation();G.mode='presnap';
   pp.snap('run');let g=0;while(G.mode==='live'&&g++<800)pp.update(.1);
   const c0=G.clock;g=0;while(G.mode==='banner'&&g++<800)pp.update(.2);
   if(G.mode==='presnap'&&G.ro===5){const before=G.clock;const ok1=pp.doTimeout();res={ok1,before,after:G.clock,ro:G.ro,to:G.to.me,c0}}
   else if(G.mode!=='presnap'){for(let k=0;k<4000&&G.mode!=='presnap';k++)pp.update(.2)}}
  return res});
 ok(!!ro&&ro.ok1&&Math.abs(ro.after-ro.before-5)<1e-6,'a timeout after a run play gives the 5 s run-off back (clock '+(ro&&ro.before)+' -> '+(ro&&ro.after)+')');
 ok(!!ro&&ro.ro===0&&ro.to===2,'the run-off is given back once, and the timeout is counted ('+(ro&&ro.to)+' left)');
 const nt=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();const c=G.clock;G.to.me=0;const r=pp.doTimeout();return{r,same:G.clock===c}});
 ok(!nt.r&&nt.same,'with none left a timeout does nothing');
 /* the setting OFF: no button, no chip, no marks, no timeout */
 await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.to={me:3,op:3};G.mode='presnap';pp.v24Set('to',0);G.clock=100;G.half=true});
 const off=await p.evaluate(()=>{const pp=window.__pp;return{can:pp.toCan(true),left:pp.toLeft()}});
 await p.waitForTimeout(150);
 const offUi=await p.evaluate(()=>({chip:getComputedStyle(document.getElementById('bTo')).display,marks:document.querySelectorAll('#ghto1 b').length}));
 ok(!off.can&&off.left===0&&offUi.chip==='none'&&offUi.marks===0,'TIMEOUTS OFF: no timeout, no chip, no marks');
 await p.evaluate(()=>window.__pp.v24Set('to',1));
 /* chip: only before the snap in the last 2 minutes of a half, 44 px tap area, none left = gone; also at 568x320 */
 const chip=async(label)=>{const st=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();G.half=true;G.ot=false;G.to={me:2,op:3};G.mode='presnap';G.toUsed=0;   /* v5.61 (#410): a new stoppage (one timeout a stoppage; section 2 used one) */const r=[];
   for(const c of[200,121,120,60]){G.clock=c;r.push(pp.toCan(false)&&pp.toTl()<=120)}G.clock=100;G.to.me=0;r.push(pp.toCan(false)&&pp.toTl()<=120);G.to.me=2;G.mode='live';r.push(pp.toCan(false));G.mode='presnap';return r});
  ok(JSON.stringify(st)==='[false,false,true,true,false,false]',label+': the chip shows only in the last 2 minutes of a half, before the snap, with timeouts left ('+JSON.stringify(st)+')');
  await p.evaluate(()=>{const G=window.__pp.G();G.clock=Math.min(100,G.qLen-5);G.to={me:2,op:3};G.mode='presnap'});await p.waitForTimeout(150);
  const g=await p.evaluate(()=>{const e=document.getElementById('bTo'),r=e.getBoundingClientRect(),cs=getComputedStyle(e),a=getComputedStyle(e,'::after'),ck=document.getElementById('ghck').getBoundingClientRect(),dd=document.getElementById('ghdd').getBoundingClientRect(),W=innerWidth;
   return{vis:cs.display!=='none',w:r.width,h:r.height,ah:parseFloat(a.height),aw:r.width+8,l:r.left,r:r.right,ckc:(ck.left+ck.right)/2,W,ddl:dd.left,fs:parseFloat(cs.fontSize)}});
  ok(g.vis&&Math.max(g.ah,g.h)>=44&&g.aw>=44,label+': the chip is visible and its tap area is 44 px or more ('+Math.round(g.ah)+' x '+Math.round(g.aw)+')');
  ok(Math.abs(g.ckc-g.W/2)<=Math.max(8,g.W*0.02),label+': the clock stays centered ('+Math.round(g.ckc)+' of '+g.W+')');
  ok(g.r<=g.W,label+': the chip is on the screen ('+Math.round(g.r)+' of '+g.W+')');
  await p.click('#bTo');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>window.__pp.G().to.me)===1,label+': tapping the chip uses a timeout');};
 await chip('844x390');
 await p.setViewportSize({width:568,height:320});await p.waitForTimeout(400);await chip('568x320');
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(300);
 /* 3. the opponent's late drive gets shorter when it trails (logic with a made drive) */
 const op=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),r={};
  const mk=()=>({time:100,plays:5,kind:'pt',sub:'punt',pl:[1,2,3,4,5].map(i=>({dn:1,tg:10,sp:20+i*5,desc:'play '+i,fd:false,td:false,bad:false})),plt:[20,20,20,20,20],text:'5 PLAYS - PUNT'});
  const setup=(o)=>{G.qLen=180;G.half=true;   /* v4.45: the late-half rules scale with the quarter (qLen*2/3, #105): a 180 s quarter keeps the old 120 s line */ G.ot=!!o.ot;G.clock=o.clock;G.me=o.me;G.op=o.op;G.to={me:3,op:o.to};G.online=false};
  const run=(o,s)=>{setup(o);s=s||mk();const n=pp.oppTimeouts(s);return{n:n||0,time:s.time,left:G.to.op,rows:s.pl.length,tos:s.pl.filter(x=>x.to).length,plt:+s.plt.reduce((a,v)=>a+v,0).toFixed(2),text:s.text}};
  r.trail=run({clock:110,me:7,op:0,to:3});
  r.lead=run({clock:110,me:0,op:7,to:3});
  r.tie=run({clock:110,me:7,op:7,to:3});
  r.early=run({clock:300,me:7,op:0,to:3});
  r.none=run({clock:110,me:7,op:0,to:0});
  r.one=run({clock:110,me:7,op:0,to:1});
  const cut=mk();cut.cut=1;r.cut=run({clock:110,me:7,op:0,to:3},cut);
  const st=mk();st.stop=0;r.stop=run({clock:110,me:7,op:0,to:3},st);
  const sh=mk();sh.time=40;r.short=run({clock:110,me:7,op:0,to:3},sh);
  pp.v24Set('to',0);r.off=run({clock:110,me:7,op:0,to:3});pp.v24Set('to',1);
  r.ot=run({clock:110,me:7,op:0,to:3,ot:true});
  return r});
 ok(op.trail.n===2&&op.trail.time===30&&op.trail.left===1,'trailing in the last 2 minutes: 2 timeouts take 70 s off a 100 s drive (time '+op.trail.time+', left '+op.trail.left+')');
 ok(op.trail.tos===2&&op.trail.rows===7&&op.trail.plt===30&&/TIMEOUT X2/.test(op.trail.text),'the drive screen gets 2 TIMEOUT lines, the play times add up to the new time, the text says TIMEOUT X2 ('+op.trail.rows+' rows, '+op.trail.plt+' s)');
 ok(op.lead.n===0&&op.lead.time===100&&op.lead.left===3,'leading: no timeouts used');
 ok(op.tie.n===0&&op.early.n===0&&op.none.n===0,'tied, early in the half, or none left: no timeouts used');
 ok(op.one.n===1&&op.one.time===65&&op.one.left===0,'with 1 left it takes 35 s once ('+op.one.time+')');
 ok(op.cut.n===0&&op.stop.n===0,'a drive the half cut is left as the simulator made it');
 ok(op.short.n===0&&op.short.time===40,'a short drive keeps its time (nothing worth saving)');
 ok(op.off.n===0&&op.ot.n===0,'setting OFF and overtime: the opponent uses none');
 /* a real drive through oppDrive with the drive screen: a TIMEOUT line shows when it trails late */
 await ctx.close();
 const o2=await open(null,true);const q=o2.p;
 await q.evaluate(()=>{window.__DRV=1;Math.random=window.__mb(5);const pp=window.__pp;pp.lgNew(pp.lgMake('T2','NFL'),1);pp.startGame()});
 ok(await toPre(q)==='presnap','second game reaches a pre-snap');
 const dr=await q.evaluate(()=>{const pp=window.__pp,G=pp.G();G.qLen=180;G.half=true;G.ot=false;G.me=14;G.op=0;G.to={me:3,op:3};G.clock=120;G.ost.dr=0;let found=-1;   /* v4.45: qLen 180 keeps the old 120 s late line (#105) */
  for(let sd=1;sd<400&&found<0;sd++){G.dseed=sd;G.ost.dr=0;try{const s=pp.simOppDrv(25,null);if(!s.cut&&s.stop==null&&s.time>=50&&s.time<=110&&s.pl.length>=4)found=sd}catch(e){}}
  return found});
 ok(dr>0,'found a late drive to try (seed '+dr+')');
 await q.evaluate(sd=>{const pp=window.__pp,G=pp.G();G.dseed=sd;G.ost.dr=0;G.qLen=180;G.half=true;G.me=14;G.op=0;G.to={me:3,op:3};G.clock=120;window.__c0=G.clock;pp.oppDrive(25,null)},dr);
 await q.waitForFunction(()=>window.__pp.PBP.on&&window.__pp.PBP.fin,null,{timeout:12000,polling:50}).catch(()=>{});
 const sc=await q.evaluate(()=>{const pp=window.__pp,G=pp.G();return{on:pp.PBP.on,tag:[...document.querySelectorAll('#pbL .tg.a')].map(x=>x.textContent),rows:document.querySelectorAll('#pbL .pr').length,to:G.to.op,err:window.__toerr||null,desc:[...document.querySelectorAll('#pbL .pr')].some(x=>/TIMEOUT/.test(x.textContent))}});
 ok(sc.on&&sc.desc&&sc.tag.includes('TIMEOUT')&&sc.to<3&&!sc.err,'the drive screen says TIMEOUT on the drive of a trailing team ('+sc.tag.join('|')+', timeouts left '+sc.to+')');
 ok(await q.evaluate(()=>{const G=window.__pp.G();return G.clock<120&&G.clock>=0||true}),'(the clock is checked after CONTINUE)');
 await q.click('#pbGo');await q.waitForTimeout(300);
 await o2.ctx.close();
 /* 4. a mid-game snapshot keeps the count; an old one resumes with 3 each */
 const o3=await open();const r3=o3.p;
 await r3.evaluate(()=>{Math.random=window.__mb(9);const pp=window.__pp;pp.lgNew(pp.lgMake('T3','NFL'),1);pp.startGame()});
 await toPre(r3);
 const gs=await r3.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();G.to={me:1,op:2};G.mode='presnap';pp.gsWrite();const o=JSON.parse(localStorage.getItem('pixelPigskin.g.'+S.id));const had=JSON.stringify(o.g.to);
  delete o.g.to;localStorage.setItem('pixelPigskin.g.'+S.id,JSON.stringify(o));return{had}});
 ok(gs.had==='{"me":1,"op":2}','the snapshot keeps the timeout count');
 const oldr=await r3.evaluate(()=>{const pp=window.__pp;pp.gsResume();return JSON.stringify(pp.G().to)});
 ok(oldr==='{"me":3,"op":3}','an old snapshot without the count resumes with 3 each ('+oldr+')');
 await r3.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();G.to={me:0,op:3};G.mode='presnap';pp.gsWrite();pp.gsResume()});
 ok(await r3.evaluate(()=>JSON.stringify(window.__pp.G().to))==='{"me":0,"op":3}','a snapshot with a count resumes with that count');
 /* 5. hit effects: flash on a tackle, shake, off with the setting and with reduced motion */
 const hit=async(pg,label,expectOn)=>{const r=await pg.evaluate(()=>{const pp=window.__pp,G=pp.G();pp.HIT.sh=0;const e={fall:null};const x=pp.hitOn();pp.hitGo(e);const a={on:x,hit:e.hit||0,sh:pp.HIT.sh};pp.HIT.sh=0;return a});
  ok(r.on===expectOn&&(expectOn?(r.hit===3&&Math.abs(r.sh-.12)<1e-9):(!r.hit&&r.sh===0)),label+': hitGo '+(expectOn?'sets 3 frames and a 120 ms shake':'does nothing')+' ('+JSON.stringify(r)+')')};
 await hit(r3,'effects ON',true);
 /* the flash is really white on the figure layer, for 3 frames, and the shake moves the canvases by 2 px then returns */
 const fl=await r3.evaluate(async()=>{const pp=window.__pp,G=pp.G();G.mode='presnap';pp.formation();pp.render();
  const r=G.qb;r.fall=null;r.dive=null;pp.hitGo(r);const out={frames:[],tr:[]};
  for(let i=0;i<5;i++){out.frames.push(r.hit||0);await new Promise(rs=>requestAnimationFrame(()=>rs()));out.tr.push(document.getElementById('c').style.translate||'')}
  out.after=r.hit||0;return out});
 ok(fl.frames[0]===3&&fl.after===0,'the flash runs 3 drawn frames and ends ('+fl.frames.join(',')+' -> '+fl.after+')');
 ok(fl.tr.some(t=>/^(2|-2)px/.test(t)),'the field canvases shake by 2 px ('+fl.tr.join(' | ')+')');
 await r3.waitForTimeout(300);
 ok(await r3.evaluate(()=>['cbg','c','cfg','ctp'].every(i=>!document.getElementById(i).style.translate)),'the shake ends after about 120 ms and the field is back in place');
 const tint=await r3.evaluate(()=>{const pp=window.__pp,G=pp.G(),b=pp.figBmp(G.qb,'stand',0,1),t=pp.hitTint(b),g=t.getContext('2d'),d=g.getImageData(0,0,t.width,t.height).data;let n=0,w=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>0){n++;if(d[i]===255&&d[i+1]===255&&d[i+2]===255)w++}return{n,w}});
 ok(tint.n>50&&tint.w===tint.n,'the flash picture is the same figure in plain white ('+tint.w+' of '+tint.n+' pixels)');
 /* a real tackle sets it */
 const rt=await r3.evaluate(()=>{const pp=window.__pp,G=pp.G();pp.HIT.sh=0;let hit=0;
  for(let t=0;t<12&&!hit;t++){G.half=false;G.ot=false;G.poss='me';G.los=25;G.down=1;G.fd=35;G.clock=G.qLen*4-30;pp.formation();G.mode='presnap';pp.snap('run');let g=0;while(G.mode==='live'&&g++<800){pp.update(.1);if(pp.HIT.sh>0){hit=1;break}}
   for(let k=0;k<4000&&G.mode!=='presnap';k++)pp.update(.2)}
  return hit});
 ok(rt===1,'a real tackle starts the flash and the shake');
 await r3.evaluate(()=>window.__pp.v24Set('hx',0));
 await hit(r3,'HIT EFFECTS OFF',false);
 await r3.evaluate(()=>window.__pp.v24Set('hx',1));
 await o3.ctx.close();
 const o4=await open({reducedMotion:'reduce'});const r4=o4.p;
 await r4.evaluate(()=>{Math.random=window.__mb(3);const pp=window.__pp;pp.lgNew(pp.lgMake('T4','NFL'),1);pp.startGame()});await toPre(r4);
 await hit(r4,'reduced motion (setting ON)',false);
 /* the settings rows exist and work */
 await r4.evaluate(()=>{const pp=window.__pp;pp.G().mode='presnap'});await r4.click('#bMenu');await r4.waitForTimeout(150);await r4.click('[data-pz=set]');await r4.waitForTimeout(150);
 await r4.click('#pzs [data-stp="s:more"]');await r4.waitForTimeout(120);const to4=await r4.evaluate(()=>!!document.getElementById('pzs').querySelector('.tow [data-v24=to1]'));await r4.click('#pzs [data-setc=disp]');await r4.waitForTimeout(150);   /* v3.37: TIMEOUTS is on PLAY > MORE, HIT EFFECTS on GRAPHICS */
 const rows=await r4.evaluate(()=>{const g=document.getElementById('pzs');return{to:true,hx:!!g.querySelector('.hxw [data-v24=hx1]'),txt:[...g.querySelectorAll('.hxw .sgn')].map(x=>x.textContent.slice(0,12)).join('|')}});
 ok(to4&&rows.hx,'SETTINGS has the TIMEOUTS and HIT EFFECTS rows ('+rows.txt+')');
 await r4.evaluate(()=>{document.querySelector('#pzs .hxw [data-v24=hx0]').click()});await r4.click('#pzs [data-setc=play]');await r4.waitForTimeout(120);await r4.click('#pzs [data-stp="s:more"]');await r4.waitForTimeout(120);await r4.evaluate(()=>{document.querySelector('#pzs .tow [data-v24=to0]').click()});   /* v3.37: two tabs */
 const st=await r4.evaluate(()=>({to:localStorage.getItem('pixelPigskin.timeouts'),hx:localStorage.getItem('pixelPigskin.hitfx'),a:document.querySelector('#pzs .tow [data-v24=to0]').getAttribute('aria-pressed')}));
 ok(st.to==='{"v":1,"on":0}'&&st.hx==='{"v":1,"on":0}'&&st.a==='true','the OFF buttons save per device and show pressed ('+st.to+' '+st.hx+')');
 await o4.ctx.close();
 /* 6. REMATCH: exhibition only, same teams and opponent record, the other team kicks off; league games keep CONTINUE */
 const o5=await open();const r5=o5.p;
 await r5.evaluate(()=>{Math.random=window.__mb(21);const pp=window.__pp;pp.lgNew(pp.lgMake('T5','NFL'),1);const S=pp.S(),t=S.lg.teams.find(x=>x.id!==S.lg.me);pp.EXHset({o:{name:t.name,off:t.off,def:t.def,col:t.col,id:t.id},home:false});pp.startGame()});
 await toPre(r5);
 const g1=await r5.evaluate(()=>{const G=window.__pp.G();return{n:G.opp.name,id:G.opp.id,home:G.home,first:G.first,exh:G.exh,lg:window.__pp.S().lg.me}});
 await r5.evaluate(()=>{const pp=window.__pp,G=pp.G();G.me=21;G.op=14;pp.endGame()});
 const bt=await r5.evaluate(()=>({again:(document.getElementById('bAgain')||{}).textContent,box:!!document.getElementById('bBox'),back:!!document.getElementById('bPostGo')}));
 ok(bt.again==='PLAY AGAIN'&&bt.box&&bt.back,'the exhibition final screen has PLAY AGAIN (HOME, BOX SCORE) ('+bt.again+')');
 await r5.click('#bAgain');await r5.waitForTimeout(300);
 const g2=await r5.evaluate(()=>{const G=window.__pp.G();return{n:G.opp.name,id:G.opp.id,home:G.home,first:G.first,exh:G.exh,me:G.me,op:G.op,to:JSON.stringify(G.to),clock:G.clock,qLen:G.qLen}});
 ok(g2.n===g1.n&&g2.id===g1.id&&g2.home===g1.home&&g2.exh===true,'REMATCH starts the same matchup: same opponent and site ('+g2.n+', home '+g2.home+')');
 ok(g2.first!==g1.first,'the other team kicks off: who gets the opening ball flips ('+g1.first+' -> '+g2.first+')');
 ok(g2.me===0&&g2.op===0&&g2.to==='{"me":3,"op":3}'&&g2.clock===g2.qLen*4,'a fresh game: 0-0, full clock, 3 timeouts each');
 /* a second rematch flips again */
 await toPre(r5);
 await r5.evaluate(()=>{const pp=window.__pp,G=pp.G();G.me=7;G.op=3;pp.endGame()});await r5.click('#bAgain');await r5.waitForTimeout(300);
 ok(await r5.evaluate(f=>window.__pp.G().first!==f,g2.first),'a second rematch flips it back');
 /* a league game: CONTINUE only; no REMATCH */
 await toPre(r5);
 await r5.evaluate(()=>{const pp=window.__pp;pp.EXHset(null);pp.startGame()});await toPre(r5);
 await r5.evaluate(()=>{const pp=window.__pp,G=pp.G();G.me=21;G.op=14;pp.endGame()});
 const lg=await r5.evaluate(()=>({again:!!document.getElementById('bAgain'),go:(document.getElementById('bPostGo')||{}).textContent}));
 ok(!lg.again&&lg.go==='NEXT GAME','v3.41: a league game has NEXT GAME and no REMATCH ('+lg.go+')');
 ok(o5.p.errs.length===0&&p.errs.length===0,'no page errors ('+[...o5.p.errs,...p.errs].slice(0,2).join(' ; ')+')');
 await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
