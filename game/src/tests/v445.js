/* v4.45 (bulletin #103 stage 2): ONE MOMENTS QUEUE (mq.js). A busy sequence (banner + callouts + coach + tip + toast at once) shows by priority, one per area, nothing
   under a banner or over the call sheet; notice() is a TOAST; phone 844x390 and iPad 1180x820 keep the note and the field words on screen. usage: node v445.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of [{width:844,height:390},{width:1180,height:820}]){
 const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={},M=pp.MQ,cur=a=>M.cur[a]?M.cur[a].kind:null,note=()=>{const e=document.getElementById('saveNote');return e&&e.style.opacity==='1'?e.textContent:''};
  pp.newFranchise('MQ',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);for(let i=0;i<5;i++)pp.update(.05);await W(200);
  const G=pp.G();o.pre=G.mode;
  /* 1. busy: a banner, two words at one spot, a coach line, a tip and a toast, all at once */
  pp.showBanner('TOUCHDOWN!','',3,()=>{pp.G().mode='presnap'},'#ffd400');const x=G.los+5,y=20;pp.moment('CALLOUT','JUKE!',{x,y,c:'#ffd400'});pp.moment('CALLOUT','+12',{x,y});
  pp.moment('TOAST','SAVED',{secs:.4});pp.moment('TIP','READ THE SAFETY',{secs:.4});pp.moment('COACH','KEEP IT SHORT',{secs:.4});pp.update(.02);await W(60);
  const f=pp.fxl();o.rows=f.slice(-2).map(q=>q.dy);o.top1=cur('top');o.bot1=cur('bottom');o.note1=note();o.wait=M.q.top.map(m=>m.kind).concat(M.q.bottom.map(m=>m.kind));
  o.cov=pp.mqCovered(100);
  await W(600);pp.update(.02);o.bot2=cur('bottom');o.note2=note();o.top2=cur('top');
  let k=0;while(G.mode==='banner'&&k++<400)pp.update(.05);pp.update(.02);await W(30);pp.update(.02);o.top3=cur('top');o.cov3=pp.mqCovered(100);
  await W(600);pp.update(.02);o.top4=cur('top');
  /* 2. the call sheet open: a toast waits, then shows when it closes */
  for(let i=0;i<10&&G.mode!=='presnap';i++)pp.update(.1);
  pp.PC.on=true;pp.notice('SYNCED');pp.mqPump();await W(50);o.sheet=[cur('bottom'),note()];pp.PC.on=false;pp.mqPump();await W(50);o.after=[cur('bottom'),note()];
  const e=document.getElementById('saveNote').getBoundingClientRect();o.box=[e.left>=0,e.right<=innerWidth,e.bottom<=innerHeight,e.top>=0];
  /* 3. a stale toast is dropped, never shown late */
  pp.PC.on=true;pp.moment('TOAST','OLD',{stale:.1});await W(250);pp.PC.on=false;pp.mqPump();o.stale=M.cur.bottom&&M.cur.bottom.text==='OLD';
  return o});
 const t=vp.width+'x'+vp.height+': ';
 ok(r.pre==='presnap','0 '+t+'a game at the snap');
 ok(r.rows[0]===0&&r.rows[1]===-12,'1 '+t+'two words at one spot take two rows: '+JSON.stringify(r.rows));
 ok(r.top1==='BANNER'&&r.bot1==='COACH'&&r.note1==='KEEP IT SHORT'&&r.wait.join()==='TIP,TOAST','2 '+t+'banner on top, coach below, tip and toast wait: '+JSON.stringify([r.top1,r.bot1,r.note1,r.wait]));
 ok(r.cov===true,'3 '+t+'no field word is drawn under the banner');
 ok(r.bot2==='TOAST'&&r.note2==='SAVED'&&r.top2==='BANNER','4 '+t+'the toast follows the coach line; the tip still waits: '+JSON.stringify([r.bot2,r.note2,r.top2]));
 ok(r.top3==='TIP'&&r.cov3===false,'5 '+t+'the tip shows once the banner is gone: '+JSON.stringify([r.top3,r.cov3]));
 ok(r.top4===null,'6 '+t+'the tip ends on time');
 ok(r.sheet[0]===null&&r.sheet[1]===''&&r.after[0]==='TOAST'&&r.after[1]==='SYNCED','7 '+t+'notice() is a TOAST that waits for the call sheet: '+JSON.stringify([r.sheet,r.after]));
 ok(r.box.every(Boolean),'8 '+t+'the note is on screen');
 ok(!r.stale,'9 '+t+'a stale toast is dropped');
 ok(!errs.length,'10 '+t+'no page errors '+errs.slice(0,2).join(' | '));
 await c.close()}
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();
