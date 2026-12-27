/* v5.92 (#579) DEFENSE ON AUTO BY DEFAULT: a new phone in CASUAL, STANDARD and COACH plays a whole quick game (runs, short clock) and never sees CALL YOUR DEFENSE; a phone that turned it on does;
   no style change turns it on; a phone where it is on keeps it over an update. usage: node v592def.js */
const {chromium}=require('playwright');
/* over http: a file:// page sometimes loses its whole storage on a reload */
const http=require('http'),fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..');const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':({'.html':'text/html','.js':'text/javascript','.json':'application/json'})[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),errs=[];
 const open=async(ls)=>{const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(ls=>{window.__PBPOFF=true;if(sessionStorage.getItem('x'))return;localStorage.clear();sessionStorage.setItem('x','1');for(const k in ls)localStorage.setItem('pixelPigskin.'+k,ls[k])},ls);const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(500);return p};
 /* one whole game: returns how often the defense screen came, their drives, and whether the end screen was reached */
 const game=p=>p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.ttlHide();pp.hmOpen('ex');await W(200);document.querySelector('[data-xh=go]').click();let asks=0,opp=0,was='',t0=Date.now();
  while(Date.now()-t0<90000){const G=pp.G(),s=pp.UI.scr;if(s==='post')break;if(s==='half'){const h=[...document.querySelectorAll('#half .btn')].find(x=>x.offsetParent);h&&h.click()}
   if(G){if(G.mode==='dcall'&&was!=='dcall')asks++;if(G.poss==='opp'&&was!=='opp'&&G.mode!=='dcall')opp++;was=G.mode==='dcall'?'dcall':G.poss==='opp'?'opp':'';
    if(G.mode==='toask'){const n=[...document.querySelectorAll('#toask button')].pop();n&&n.click()}else if(G.mode==='dcall'){const g=document.querySelector('#dcs .dcbar [data-dc=go]');g&&g.click()}else if(G.bn)G.bn.left=0;else if(G.mode==='kickoff')pp.kickDeep();else if(G.mode==='patchoice'){const i=pp.gpItems()[0];i&&i[1]()}
    else if(G.mode==='presnap'){G.clock=Math.max(1,G.clock-20);if(G.down===4){const i=pp.gpItems().find(x=>/PUNT/.test(x[0]));if(i){i[1]();await W(30);continue}}const i=pp.gpItems().find(x=>/^RUN/.test(x[0]))||pp.gpItems()[0];i&&i[1]()}}
   await W(30)}
  return{asks,opp,end:pp.UI.scr,m:pp.G()&&pp.G().mode,ov:pp.scrOpenOv?pp.scrOpenOv().join():''}});
 for(const s of['casual','standard','coach']){const p=await open({tut:'1',fg:'1',qs:'1'});await p.evaluate(s=>window.__pp.styPick(s,true),s);ok(await p.evaluate(()=>!window.__pp.dcIsOnNow()),s.toUpperCase()+' on a new phone: CALL YOUR DEFENSE is off');
  const r=await game(p);ok(r.end==='post'&&r.asks===0,s.toUpperCase()+': a whole game never asks '+JSON.stringify(r));
  if(s==='coach'){ok(await p.evaluate(()=>{const T=document.createElement('div');window.__pp.openSet();return!/you call the defense|and you call/i.test(document.querySelector('#gset').textContent)}),'COACH\'s words no longer say that you call the defense');
   await p.evaluate(()=>window.__pp.dcSet(true));const q=await game(p);ok(q.asks>0,'turned on by the player: the game asks '+JSON.stringify(q));
   await p.reload();await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);ok(await p.evaluate(()=>window.__pp.dcIsOnNow()),'and it stays on after a new start of the game')}
  await p.context().close()}
 {const p=await open({tut:'1',fg:'1',style:'casual',stykeep:'{"lv":7,"dc":1,"to":1}',defcall:'{"v":1,"on":0}'});ok(await p.evaluate(()=>{const pp=window.__pp;pp.styPick('coach',true);const a=pp.dcIsOnNow();pp.styPick('standard',true);pp.styPick('coach',true);return !a&&!pp.dcIsOnNow()}),'going back to COACH with old kept settings doesn\'t turn it on');await p.context().close()}
 {const p=await open({tut:'1',fg:'1',style:'coach',defcall:'{"v":1,"on":1}'});ok(await p.evaluate(()=>window.__pp.dcIsOnNow()),'a phone where it is on today stays on');await p.context().close()}
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));console.log(fails?fails+' FAILED':'ALL OK');await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});
