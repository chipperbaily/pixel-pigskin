/* v5.92 (#581) PLAY A FRIEND: the defense screen on two pages with the stand-in cloud (olstub.js; not the real one, not real phones): the clock, AUTO for the rest of the friend's drive and
   taking it back, MENU over it, the last play and the drive in the bar. usage: node v581ol.js */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const {startStub,installFake}=require('./olstub');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ROOT='/home/claude/pp',URL='http://localhost:8296/index.html',SP=8297;
(async()=>{
 const web=http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html':'text/javascript'});fs.createReadStream(f).pipe(r)});
 await new Promise(r=>web.listen(8296,r));const {srv,S}=await startStub(SP);
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:6[8-9]|[7-9]\d))"/.test(fs.readFileSync(ROOT+'/index.html','utf8')),'0: version 3.68 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(nolink)=>{const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:1});await installFake(c,SP);
  await c.addInitScript(nl=>{window.__ppIce=[];if(nl)window.__ppNoLink=true;try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')}catch(e){}},!!nolink);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(URL);await p.waitForFunction(()=>window.__pp);return{c,p,errs}};
 const exTab=p=>p.evaluate(()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='ex';pp.XH.on=true;pp.FRP.code('')});
 const pair=async(nolink,same)=>{const A=await mk(nolink),B=await mk(nolink);await exTab(A.p);await A.p.click('[data-ol=create]');await A.p.waitForFunction(()=>window.__pp.OL.on&&window.__pp.OL.code,null,{timeout:10000});
  const code=await A.p.evaluate(()=>window.__pp.OL.code);
  if(same){const d=S.docs.get('rooms/'+code);d.data.teams.h.c={c:'#2e8b3a',d:'#1a5022'};d.data.teams.h.u=null}
  await exTab(B.p);await B.p.evaluate(c=>window.__pp.FRP.code(c),code);await B.p.click('[data-ol=join]');await B.p.waitForSelector('[data-ol=joingo]',{timeout:8000});
  if(same)await B.p.evaluate(()=>{const pp=window.__pp;const o=pp.OL.pv;});
  await B.p.click('[data-ol=joingo]');await B.p.waitForFunction(()=>window.__pp.OL.on,null,{timeout:10000});
  if(same){const d=S.docs.get('rooms/'+code);d.data.teams.g.c={c:'#2f8d3c',d:'#1b5124'};d.data.teams.g.u=null;d.v++;}
  return{A,B,code}};
 const up=p=>p.evaluate(()=>window.__pp.lkUp());
 const waitUp=async(P,ms)=>{const t=Date.now();while(Date.now()-t<ms){if(await up(P.A.p)&&await up(P.B.p))return Date.now()-t;await sleep(250)}return -1};
 const start=async P=>{await P.A.p.waitForFunction(()=>{const b=document.querySelector('[data-ol=start]');return b&&!b.disabled},null,{timeout:10000});await P.A.p.click('[data-ol=start]');
  for(const X of [P.A,P.B])await X.p.waitForFunction(()=>{const d=window.__pp.OL.room;return d&&d.phase!=='lobby'},null,{timeout:10000})};
 const phase=p=>p.evaluate(()=>{const d=window.__pp.OL.room;return d&&d.phase});
 const close=async P=>{for(const X of [P.A,P.B])try{await X.c.close()}catch(e){}};


 const P=await pair(false);await waitUp(P,15000);await start(P);await sleep(800);
 const off=()=>P.A.p.evaluate(()=>window.__pp.OL.room.st.po===window.__pp.OL.seat?'A':'B');
 const k=await off(),O=P[k],D=k==='A'?P.B:P.A,open=()=>D.p.waitForFunction(()=>window.__pp.dc().on&&window.__pp.UI.scr==='dcs',null,{timeout:15000}).then(()=>true,()=>false);
 ok(await open(),'the friend has the ball: my defense screen opens');await sleep(500);
 const a=await D.p.evaluate(()=>{document.querySelector('[data-dcpan=auto]').click();const e=document.querySelector('#dcs'),c=document.getElementById('olcd'),r=c.getBoundingClientRect();return{t:e.innerText.replace(/\s+/g,' '),c:c.textContent,w:r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,rest:!!e.querySelector('[data-dcr=rest]'),alw:!!e.querySelector('[data-dcr=always]'),lv:!!e.querySelector('[data-ol=leave]')||!!document.querySelector('#olsb [data-ol=leave],#olsb button'),set:window.__pp.dcIsOnNow()}});
 ok(/^Pick in \d+$/.test(a.c)&&a.w,'the clock is in the top bar: '+a.c);ok(a.rest&&!a.alw,'AUTO, REST OF DRIVE is there, ALWAYS AUTO isn\'t');ok(a.lv,'LEAVE is there');if(process.env.SHOT)await D.p.screenshot({path:process.env.SHOT+'/ol-def.png'});
 await D.p.evaluate(()=>window.__pp.pzOpen());await sleep(700);const m=await D.p.evaluate(()=>(document.querySelector('.dnpz')||{}).textContent);await sleep(1600);const m2=await D.p.evaluate(()=>(document.querySelector('.dnpz')||{}).textContent);ok(/clock keeps running: Pick in \d+/.test(m||'')&&m!==m2,'MENU says that the clock keeps running, and it does: '+m+' > '+m2);
 await D.p.evaluate(()=>window.__pp.pzClose());await sleep(400);ok(await open(),'closing MENU shows the question again');
 await D.p.evaluate(()=>{const o=window.__pp.OL;o.pickAt=Date.now()-21500});await sleep(1700);ok(await D.p.evaluate(()=>document.getElementById('olcd').classList.contains('hot')),'the last 10 seconds stand out');
 const pk=()=>{const d=S.docs.get('rooms/'+P.code);return d&&d.data&&d.data.pk},ph=()=>{const d=S.docs.get('rooms/'+P.code);return d&&d.data&&d.data.phase};
 const seen=JSON.stringify(S.docs.get('rooms/'+P.code).data);ok(!/"rest"|auto/i.test(seen),'before the pick the room says nothing about my call or AUTO');
 /* the friend runs plays until his drive ends or n downs were asked */
 const play=async()=>{await O.p.waitForFunction(()=>{const g=window.__pp.G();return g&&g.mode==='presnap'&&window.__pp.OL.room.phase==='play'},null,{timeout:15000}).catch(()=>{});
  const s0=await O.p.evaluate(()=>window.__pp.OL.room.st.s);
  await O.p.evaluate(()=>{const pp=window.__pp,L=pp.gpItems(),i=pp.G().down===4?L.find(x=>/PUNT/.test(x[0])):null,r=i||L.find(x=>/^RUN/.test(x[0]))||L[0];r[1]()});
  for(let i=0;i<120;i++){await sleep(200);const q=await O.p.evaluate(()=>{const g=window.__pp.G();if(g&&g.bn)g.bn.left=0;return window.__pp.OL.room.st.s});await D.p.evaluate(()=>{const g=window.__pp.G();if(g&&g.bn)g.bn.left=0});if(q>s0)break}return s0};
 const cid=await D.p.evaluate(()=>{const c=document.querySelector('#dcs .kcb'),i=c.dataset.dc,n=c.querySelector('b').textContent;c.click();return[i,n]});await sleep(500);const p1=pk();ok(p1&&String(p1.d).startsWith(cid[0])&&ph()==='play','one tap on '+cid[1]+' sends it ('+JSON.stringify(p1)+')');
 await play();ok(await open(),'the next down asks again');await sleep(500);const b2=await D.p.evaluate(()=>document.querySelector('#dcs .kps').innerText.replace(/\s+/g,' '));ok(/Last play: .+ against your /.test(b2)&&b2.includes(cid[1])&&/This drive: 1 play, -?\d+ yards/.test(b2),'the bar tells the last play and the drive: '+b2);if(process.env.SHOT)await D.p.screenshot({path:process.env.SHOT+'/ol-def2.png'});
 await D.p.evaluate(()=>{document.querySelector('[data-dcpan=auto]').click();document.querySelector('[data-dcr=rest]').click()});await sleep(900);ok(ph()==='play'&&await D.p.evaluate(()=>{const e=document.getElementById('dntk');return !!e&&!e.hidden}),'AUTO, REST OF DRIVE: this down is answered, and a button to take it back is there');
 const s1=await play();let asked=false;for(let i=0;i<25;i++){await sleep(200);if(await D.p.evaluate(()=>window.__pp.dc().on&&window.__pp.UI.scr==='dcs')){asked=true;break}if(pk().s>s1)break}
 const po=await off();ok(po!==k||!asked&&pk().s>s1,'the next down is answered by itself ('+JSON.stringify(pk())+')');
 if(po===k){await D.p.evaluate(()=>document.getElementById('dntk').click());await play();if(await off()===k)ok(await open(),'TAKE IT BACK: the next down asks me again');else ok(true,'(the drive ended before the next question)')}
 ok(await D.p.evaluate(s=>window.__pp.dcIsOnNow()===s,a.set),'the CALL YOUR DEFENSE setting is untouched');
 ok(!P.A.errs.length&&!P.B.errs.length,'no page errors '+P.A.errs.concat(P.B.errs).slice(0,2).join(' | '));await close(P);srv.close();web.close();await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH '+(e&&e.stack||e));process.exit(1)});
