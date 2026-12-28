const PPV=require('./ver.js');
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const NAMES={lg:'ZZYZX LEAGUE',team:'QWERTYU',pl:['XYLOPHONE','ZEPHYRINE','QUIXOTE','WOMBATTA','FJORDEN','GLOCKENSPIEL']};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const cfgs=[['desktop',{width:1100,height:700},false,0],['landscape',{width:844,height:390},true,0],['upright',{width:390,height:844},true,0]];
 for(const [name,vp,touch,rot] of cfgs){
  const c=await b.newContext({viewport:vp,hasTouch:touch,isMobile:touch});const p=await c.newPage();if(touch)await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});const perrs=[];p.on('pageerror',e=>perrs.push(e.message));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  const rep=()=>p.evaluate(()=>document.getElementById('rpout').value);
  const snap=()=>p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();return JSON.stringify({gm:G&&G.mode,S:S&&JSON.parse(JSON.stringify(S)),ls:Object.keys(localStorage).sort().map(k=>k+'='+localStorage.getItem(k).length)})});
  ok(await p.evaluate(()=>window.__pp.rot())===rot,name+' layout rot='+rot);
  // --- home: open/close without touching state
  const s0=await snap();
  await p.evaluate(()=>{window.__pp.HS.set='dev';window.__pp.openSet()});await p.click('[data-rp=open]');await p.waitForTimeout(150);
  ok(await p.evaluate(()=>document.getElementById('rp').classList.contains('on')),name+' REPORT A PROBLEM opens from the home screen');
  await p.screenshot({path:`rp_${name}.png`});
  // everything inside the app and the buttons reachable
  const geo=await p.evaluate(()=>{const a=document.getElementById('app').getBoundingClientRect(),bad=[];document.querySelectorAll('#rp button,#rp #rpin').forEach(e=>{const q=e.getBoundingClientRect();if(q.width===0||getComputedStyle(e).display==='none')return;if(q.left<a.left-1||q.right>a.right+1||q.top<a.top-1||q.bottom>a.bottom+1)bad.push((e.id||e.textContent)+[q.left,q.top,q.right,q.bottom].map(Math.round))});return bad});
  ok(geo.length===0,name+' panel buttons and boxes inside the game box '+JSON.stringify(geo));
  await p.fill('#rpin','The kicker froze on the 3rd play');
  let r=await rep();ok(r.includes('WHAT HAPPENED: The kicker froze on the 3rd play'),name+' typed text appears in the report');
  ok((await p.evaluate(()=>document.getElementById('rpn').textContent))==='',name+' no counter for a few words (v6.10)');
  await p.fill('#rpin','z'.repeat(450));ok((await p.evaluate(()=>document.getElementById('rpin').value.length))===300,name+' input is capped at 300 characters');ok((await p.evaluate(()=>document.getElementById('rpn').textContent))==='300 / 300',name+' the counter near the limit');
  await p.fill('#rpin','');
  const items=['WHAT HAPPENED:','VERSION: V'+PPV.cur(),'SPEED: 3 OF 10','TIME: ','HOST: ','INSTALLED APP: ','SERVICE WORKER: ','PLATFORM: ','BROWSER / OS: ','SCREEN: ','WINDOW: ','PIXEL RATIO: ','POINTER: ','ORIENTATION: ','ROTATION: ROT '+rot,'SAFE-AREA INSETS (T R B L): ','NETWORK: ONLINE','STORAGE: ','SCREEN NOW: SETTINGS','GAME MODE: ','LEAGUE: ','ERRORS: NONE'];
  r=await rep();const miss=items.filter(i=>!r.includes(i));ok(miss.length===0,name+' report has every item (missing: '+miss+')');
  ok(/TIME: \d{4}-\d\d-\d\d \d\d:\d\d:\d\d \(UTC[+-]\d\d:\d\d\)/.test(r),name+' local date/time format');
  ok(/STORAGE: \d+ SLOTS?, BYTES PER SLOT .*, PERSISTED (YES|NO|UNKNOWN), SAVE VERSION 2/.test(r),name+' storage line');
  ok(/BROWSER \/ OS: CHROME \d+ \/ /.test(r),name+' shortened user agent: '+(r.match(/BROWSER \/ OS: .*/)||[''])[0]);
  ok(new RegExp('WINDOW: '+vp.width+'x'+vp.height).test(r),name+' window size');
  await p.click('#rp [data-rp=back]');
  ok(!(await p.evaluate(()=>document.getElementById('rp').classList.contains('on'))),name+' closes');
  ok(await snap()===s0,name+' game state and saves unchanged by open/close');
  // --- HOW TO PLAY button
  await p.evaluate(()=>{window.__pp.HS.set='dev';window.__pp.openSet()});
  ok(await p.evaluate(()=>!!document.querySelector('#gset [data-rp=open]')),name+' button in HOW TO PLAY');
  await p.click('#gset [data-rp=open]');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>document.getElementById('rp').classList.contains('on')),name+' opens from HOW TO PLAY');await p.click('#rp [data-rp=back]');
  ok(perrs.length===0,name+' no page errors '+perrs.slice(0,2));await c.close()}

 // ---- league with unusual names: nothing personal in the report
 {const c=await b.newContext({viewport:{width:1100,height:700}});const p=await c.newPage();
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  const all=await p.evaluate(N=>{const pp=window.__pp;pp.lgNew(pp.lgMake(N.lg,'NFL'),1);const S=pp.S();S.lg.name=N.lg;S.lg.teams.forEach((t,i)=>{t.name=N.team+i+' TEAM'});S.name=S.lg.teams[S.lg.me].name;
    const n=S.names;n.qb=N.pl[0];n.rb=N.pl[1];n.wr=[N.pl[2],N.pl[3],N.pl[4]];n.te=N.pl[5];n.k='KICKAROO';pp.renderHub();
    return[S.lg.name,...S.lg.teams.map(t=>t.name),N.pl[0],N.pl[1],N.pl[2],N.pl[3],N.pl[4],N.pl[5],'KICKAROO']},NAMES);
  await p.evaluate(()=>window.__pp.openReport());const r=await p.evaluate(()=>document.getElementById('rpout').value);
  const leaks=all.filter(n=>r.toUpperCase().includes(String(n).toUpperCase()));
  ok(leaks.length===0,'report contains none of the '+all.length+' team/league/player names '+JSON.stringify(leaks));
  ok(/LEAGUE: NFL, SEASON 1, WEEK 1, PHASE reg/.test(r),'league line: '+(r.match(/LEAGUE: .*/)||[''])[0]);
  ok(r.includes('SCREEN NOW: HUB'),'screen: hub');
  const bt=await p.evaluate(()=>window.__pp.buildReport('x'));ok(bt.includes('WHAT HAPPENED: x'),'buildReport(text) hook');
  await p.evaluate(()=>window.__pp.closeReport());await c.close()}

 // ---- errors: last 5, 160 chars, URLs stripped
 {const c=await b.newContext({viewport:{width:1100,height:700}});const p=await c.newPage();p.on('pageerror',()=>{});
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  for(let i=1;i<=6;i++){await p.evaluate(i=>{setTimeout(()=>{throw new Error('FORCED'+i+' '+'x'.repeat(400)+' see https://example.com/secret/path?q=1 and file:///home/u/a.js')},0)},i);await p.waitForTimeout(60)}
  await p.evaluate(()=>{Promise.reject(new Error('REJ7 https://evil.test/x '+'y'.repeat(300)))});await p.waitForTimeout(100);
  await p.evaluate(()=>{Promise.reject('plain string reason')});await p.waitForTimeout(100);
  await p.evaluate(()=>window.__pp.openReport());const r=await p.evaluate(()=>document.getElementById('rpout').value);
  const el=r.split('\n').filter(l=>/^ERROR \d+: /.test(l));
  ok(el.length===5,'exactly 5 errors kept ('+el.length+')');
  ok(el.every(l=>l.replace(/^ERROR \d+: /,'').length<=160),'each error cut to 160 chars (lengths '+el.map(l=>l.replace(/^ERROR \d+: /,'').length)+')');
  ok(!/https?:|example\.com|evil\.test|file:/.test(r),'URLs stripped');
  {const e5=el.join('\n');ok(!e5.includes('FORCED1 ')&&!e5.includes('FORCED2 ')&&!e5.includes('FORCED3 ')&&e5.includes('FORCED4')&&e5.includes('FORCED6')&&e5.includes('REJ7')&&e5.includes('plain string reason'),'oldest dropped, newest kept: '+el.map(l=>l.slice(0,22)).join(' | '));}
  ok(/FORCED\d.*\(\d+:\d+\)$/m.test(r),'line:col shown on a thrown error: '+(el[0]||'').slice(-24));
  ok(!r.includes('ERRORS: NONE'),'not "none" once errors exist');
  // a throwing handler path: dispatch odd events, must not throw
  const bad=await p.evaluate(()=>{try{window.dispatchEvent(new ErrorEvent('error',{message:undefined}));window.dispatchEvent(new Event('unhandledrejection'));return 'ok'}catch(e){return 'threw '+e.message}});
  ok(bad==='ok','odd error events never throw from the handlers');await c.close()}

 // ---- clipboard and share
 {const c=await b.newContext({viewport:{width:1100,height:700}});const p=await c.newPage();
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  await p.evaluate(()=>window.__pp.openReport());
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('rpsh')).display==='none'),'SHARE hidden when navigator.share is missing');
  await p.fill('#rpin','clip test');
  // blocked clipboard + execCommand refused -> select-box fallback
  await p.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('NotAllowed'))},configurable:true});document.execCommand=()=>false});
  await p.evaluate(()=>document.querySelectorAll('#rp .rpfb').forEach(b=>{if(b.id!=='rpsh'||navigator.share)b.hidden=false}));   /* v3.61: COPY / SHARE show after a failed send */await p.click('#rp [data-rp=copy]');await p.waitForTimeout(150);
  const sel=await p.evaluate(()=>{const o=document.getElementById('rpout');return{act:document.activeElement===o,s:o.selectionStart,e:o.selectionEnd,len:o.value.length,msg:document.getElementById('rpm').textContent}});
  ok(sel.act&&sel.s===0&&sel.e===sel.len&&/BLOCKED/i.test(sel.msg),'clipboard blocked: report box selected + message ('+sel.msg.slice(0,40)+')');
  // working clipboard
  await p.evaluate(()=>{window.__cp=null;Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.__cp=t;return Promise.resolve()}},configurable:true})});
  await p.evaluate(()=>document.querySelectorAll('#rp .rpfb').forEach(b=>{if(b.id!=='rpsh'||navigator.share)b.hidden=false}));   /* v3.61: COPY / SHARE show after a failed send */await p.click('#rp [data-rp=copy]');await p.waitForTimeout(150);
  const cp=await p.evaluate(()=>({cp:window.__cp,btn:document.querySelector('#rp [data-rp=copy]').textContent,msg:document.getElementById('rpm').textContent,box:document.getElementById('rpout').value}));
  ok(cp.cp&&cp.cp.includes('WHAT HAPPENED: clip test')&&cp.btn==='COPIED'&&cp.msg.toUpperCase()==='COPIED','COPY REPORT copies the report and says COPIED');
  // share present
  await p.evaluate(()=>{window.__sh=null;navigator.share=o=>{window.__sh=o;return Promise.resolve()}});await p.evaluate(()=>{window.__pp.closeReport();window.__pp.openReport()});
  await p.evaluate(()=>document.querySelectorAll('#rp .rpfb').forEach(b=>{if(b.id!=='rpsh'||navigator.share)b.hidden=false}));   /* v3.61: COPY / SHARE show after a failed send */
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('rpsh')).display!=='none'),'SHARE shows when navigator.share exists (after a failed send)');
  await p.click('#rp [data-rp=share]');await p.waitForTimeout(100);
  ok(await p.evaluate(()=>window.__sh&&window.__sh.text.includes('PIXEL PIGSKIN PROBLEM REPORT')),'SHARE passes the report to navigator.share');await c.close()}

 // ---- during a league game's pre-snap
 {const c=await b.newContext({viewport:{width:1100,height:700}});const p=await c.newPage();const perrs=[];p.on('pageerror',e=>perrs.push(e.message));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PH','NFL'),1);pp.startGame()});
  let m='';for(let i=0;i<400&&m!=='presnap';i++){m=await p.evaluate(()=>{const pp=window.__pp,G=pp.G();if(G.mode==='kickaim'){const a=G.ka;pp.kickFire(0,140*Math.min(1,a.dist/a.maxR*1.04))}pp.update(.05);return pp.G().mode})}
  ok(m==='presnap','reached pre-snap ('+m+')');
  const key=()=>p.evaluate(()=>{const G=window.__pp.G();return JSON.stringify([G.mode,G.down,G.togo,G.los,G.clock,G.me,G.op,G.qb.x,G.qb.y])});
  const k0=await key();
  await p.evaluate(()=>window.__pp.openReport());await p.waitForTimeout(100);
  const r=await p.evaluate(()=>document.getElementById('rpout').value);ok(r.includes('SCREEN NOW: GAME FIELD')&&r.includes('GAME MODE: presnap'),'report during pre-snap: '+(r.match(/SCREEN NOW: .*/)||[''])[0]+' / '+(r.match(/GAME MODE: .*/)||[''])[0]);
  await p.click('#rpin');await p.keyboard.type('pr c  s b m 1 2');
  ok(await p.evaluate(()=>document.getElementById('rpin').value)==='pr c  s b m 1 2','typing (incl. game hot-keys and spaces) lands in the box');
  ok((await p.evaluate(()=>window.__pp.G().mode))==='presnap','game keys did not fire while typing (still pre-snap)');
  await p.evaluate(()=>window.__pp.closeReport());
  ok(await key()===k0,'closing leaves the game state exactly as it was');
  // the game still works afterwards
  await p.evaluate(()=>window.__pp.snap('pass'));for(let i=0;i<30;i++)await p.evaluate(()=>window.__pp.update(.05));
  ok(['live','banner','presnap'].includes(await p.evaluate(()=>window.__pp.G().mode))&&perrs.length===0,'game still plays after closing (mode '+await p.evaluate(()=>window.__pp.G().mode)+'), no page errors '+perrs.slice(0,2));await c.close()}
 await b.close();console.log(fails?'FAILURES '+fails:'ALL PASS')})();
