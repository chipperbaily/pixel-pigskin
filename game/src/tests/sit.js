/* v3.74 (Dec 11, 2026) START FROM A SITUATION (developer tool) and late-game checks built on it.
   usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node sit.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[4-9]|[89]\d))"/.test(src),'0: version 3.74 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async dev=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(d=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');if(d)localStorage.setItem('pp_dev','1');else localStorage.removeItem('pp_dev')},dev);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{p,c,errs}};
 const exTab=async p=>p.evaluate(async()=>{const pp=window.__pp;pp.ttlShow(true);await new Promise(r=>setTimeout(r,200));pp.HOME.tab='ex';pp.renderHome();await new Promise(r=>setTimeout(r,300));return document.body.innerText});
 /* developer switch OFF: nothing new anywhere */
 {const{p,c}=await page(false);const t=await exTab(p);const k=await p.evaluate(()=>!!document.querySelector('.xsit,[data-xs]'));const st=await p.evaluate(()=>window.__pp.startSit({q:4,t:40}));
  ok(!/START FROM A SITUATION/.test(t)&&!k&&st===false,'1: developer switch off: no form, no START FROM A SITUATION, startSit refuses');await c.close()}
 const{p,c,errs}=await page(true);
 {const dk=await p.evaluate(()=>localStorage.getItem('pp_dev'));const t=await exTab(p);ok(dk==='1'&&/START FROM A SITUATION/.test(t)&&await p.evaluate(()=>document.querySelectorAll('.xsit [data-xs^="p:"]').length===5),'2: developer switch on: the form under KICK OFF with 5 presets')}
 /* each preset through the form: tap the preset, START, then read the game */
 const P=await p.evaluate(()=>window.__pp.SIT_PRESETS().map(x=>[x[0],x[2]]));
 for(const[k,f]of P){
  const r=await p.evaluate(async k=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.HOME.tab='ex';pp.renderHome();await w(150);
   const d=document.getElementById('xsit');if(d)d.open=true;document.querySelector('.xsit [data-xs="p:'+k+'"]').click();await w(120);
   document.querySelector('.xsit [data-xs="go"]').click();await w(50);
   let g=0;const G0=pp.G();while(pp.G()&&!['presnap','over'].includes(pp.G().mode)&&!(document.getElementById('dcs')||{}).classList?.contains('on')&&g++<3000)pp.update(.05);
   const G=pp.G();return{mode:G.mode,q:pp.qNow(),clock:G.clock,ql:G.qLen,me:G.me,op:G.op,los:G.los,down:G.down,fd:G.fd,to:G.to,half:G.half,ot:G.ot,exh:G.exh,sit:G.sit,qs:[G.qs.me.reduce((a,b)=>a+b,0),G.qs.op.reduce((a,b)=>a+b,0)]}},k);
  const want=Object.assign({},f);
  if(k==='OT'){ok(r.ot&&r.exh&&r.me===r.op,'3 '+k+': tied at the end of the 4th goes to overtime (ot '+r.ot+', '+r.me+'-'+r.op+')');continue}
  const clk=(4-f.q)*r.ql+Math.min(f.t,r.ql);   /* a preset longer than the quarter starts at the full quarter */
  const base=r.exh&&r.q===f.q&&Math.abs(r.clock-clk)<1e-6&&r.qs[0]===r.me&&r.qs[1]===r.op&&r.half===(f.q>=3);
  if(f.ball==='me')ok(base&&r.mode==='presnap'&&r.me===f.me&&r.op===f.op&&r.los===f.at&&r.down===f.down&&r.fd===(f.togo==='G'?100:f.at+f.togo)&&r.to.me===f.to.me&&r.to.op===f.to.op,'3 '+k+': Q'+r.q+' clock '+r.clock+', '+r.me+'-'+r.op+', ball at '+r.los+', down '+r.down+', line '+r.fd+', timeouts '+r.to.me+'/'+r.to.op+' match the form');
  else ok(r.exh&&r.half&&r.me===f.me&&r.op>=f.op&&r.clock<=clk,'3 '+k+': their drive from their '+(100-f.at)+' at Q'+r.q+' (score after the drive '+r.me+'-'+r.op+', mode '+r.mode+')')}
 /* the late-game clock from TWO-MINUTE DRILL (the v3.60 rules) */
 const lc=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.startSit({q:4,t:40,me:17,op:20,ball:'me',at:30,down:1,togo:10,to:{me:2,op:2}});
  let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.05);const G=pp.G(),o={};
  pp.snap('run');let k=0;while(G.mode!=='presnap'&&G.mode!=='over'&&k++<3000)pp.update(.05);o.roP=G.roP;o.c0=G.clock;for(let i=0;i<20;i++)pp.update(.05);o.c1=G.clock;o.to0=G.to.me;o.t=pp.doTimeout();o.to1=G.to.me;
  /* an incomplete pass stops the clock */
  for(let i=0;i<60&&G.mode!=='presnap';i++)pp.update(.05);const c2=G.clock;pp.snap('pass');k=0;while(G.play&&G.play.phase!=='back'&&k++<200)pp.update(.02);const c3=G.clock;pp.endPlay('incomplete');k=0;while(G.mode!=='presnap'&&G.mode!=='over'&&k++<3000)pp.update(.05);
  o.inc={c2,c3,after:G.clock,roP:G.roP};
  /* the defense timeouts question: trailing late with timeouts */
  G.mode='presnap';G.toAsked=null;G.half=true;G.clock=90;G.me=17;G.op=20;G.to={me:2,op:3};const el=document.getElementById('toask');if(el){el.classList.remove('on');el.innerHTML=''}o.ask=pp.toAskDef(30);return o});
 ok(lc.roP>0&&lc.c1<lc.c0,'4: Q4 0:40 from startSit: after a run the run-off ticks on screen ('+lc.c0.toFixed(1)+' -> '+lc.c1.toFixed(1)+')');
 ok(lc.t!==false&&lc.to1===lc.to0-1,'5: TIMEOUT works ('+lc.to0+' -> '+lc.to1+')');
 ok(lc.inc.roP===0&&Math.abs(lc.inc.after-lc.inc.c3)<0.5,'6: an incomplete pass stops the clock ('+lc.inc.c3.toFixed(1)+' -> '+lc.inc.after.toFixed(1)+')');
 ok(!!lc.ask,'7: trailing late with timeouts: the defense timeouts question is asked');
 /* a tie at the end goes to the OT card; OT ends with (OT) on the final screen */
 const ot=await p.evaluate(async()=>{const pp=window.__pp;pp.startSit({ot:true,q:4,t:0,me:21,op:21});let g=0;const G=pp.G(),bn=[];while(g++<400){pp.update(.05);if(G.bn&&G.bn.t)bn.push(G.bn.t);if(G.mode==='presnap')break}
  const card=bn.includes('OVERTIME');G.me=27;G.clock=0;pp.timeUp();let k=0;while(G.mode!=='over'&&k++<400)pp.update(.05);return{card,ot:G.ot,post:(document.getElementById('post')||{}).innerText||''}});
 ok(ot.card&&ot.ot,'8: a tie at the end of the 4th shows the OVERTIME card');
 ok(/\(OT\)/.test(ot.post),'9: the final screen says (OT)');
 /* a last-play field goal ends the game */
 const fg=await p.evaluate(async()=>{const pp=window.__pp;pp.startSit({q:4,t:5,me:20,op:22,ball:'me',at:75,down:4,togo:5,to:{me:0,op:0}});let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.05);const G=pp.G();
  const inR=pp.fgInRange?pp.fgInRange():null;pp.startKickAim('fg');let k=0;while(G.mode!=='kickaim'&&k++<200)pp.update(.05);
  G.clock=0.5;pp.kickFire(0,140);k=0;while(G.mode!=='over'&&k++<3000)pp.update(.05);return{inR,mode:G.mode,me:G.me,op:G.op,post:(document.getElementById('post')||{}).innerText||''}});
 ok(fg.mode==='over'&&/VICTORY|DEFEAT|TIE/.test(fg.post),'10: LAST PLAY FG: the kick is the last play and the game ends ('+fg.me+'-'+fg.op+')');
 ok(errs.length===0,'11: no page errors ('+errs.slice(0,2).join(' | ')+')');
 await c.close();await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
