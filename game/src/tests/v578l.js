/* v5.78 (#468, #469, #470) EXIT TUTORIAL and 'any other game counts', SNAP in the corner and the bar inside rounded corners, the MENU / LEAVE panels and the QUICK PLAY row with its ENGINE switch. By touch.
   Usage: node v578l.js [root] [sizes] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),LOOK=process.argv[3]||'3d';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';let f=path.join(ROOT,u);for(const up of['..','../..'])if(!fs.existsSync(f)&&u.startsWith('/play3d/'))f=path.join(ROOT,up,u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':TY[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const run=async(W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.__N3HOLDOFF=false;if(!sessionStorage.getItem('s1')){localStorage.clear();for(const[k,v]of[['style','standard'],['n3Card','1'],['n3Look','spr']])localStorage.setItem('pixelPigskin.'+k,v);sessionStorage.setItem('s1','1')}});
 const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await c.newCDPSession(p),touch=(t,x,y)=>cdp.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
 const tap=async(x,y)=>{await touch('touchStart',x,y);await sleep(40);await touch('touchEnd')},drag=async(x,y,dx,dy,hold)=>{await touch('touchStart',x,y);for(let i=1;i<=6;i++){await touch('touchMove',x+dx*i/6,y+dy*i/6);await sleep(40)}await sleep(hold||0);await touch('touchEnd')};
 const at=sel=>p.evaluate(sel=>{for(const e of document.querySelectorAll(sel)){const r=e.getBoundingClientRect();if(r.width<2||e.closest('[hidden],[data-ctl-off]')||getComputedStyle(e).display==='none')continue;const x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);if(t&&(t===e||e.contains(t)))return{x,y}}return null},sel),tapEl=async s=>{for(let i=0;i<30;i++){const q=await at(s);if(q){await tap(q.x,q.y);return true}await sleep(200)}return false};

 const T=W+'x'+H+' ',ls=k=>p.evaluate(k=>localStorage.getItem('pixelPigskin.'+k),k),R=sel=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.hidden||e.closest('[hidden],[data-ctl-off]'))return null;const r=e.getBoundingClientRect();return r.width<2?null:{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}},sel);
 const boot=async()=>{await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(600);await p.evaluate(()=>{__pp.openHome();try{__pp.ttlShow(true)}catch(e){}});await sleep(200)};
 const presnap=async nw=>{for(let i=0;i<200;i++){const k=await p.evaluate(nw=>{const pp=__pp,g=pp.G();if(!g)return 0;try{if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}else if(g.mode==='kickoff')pp.kickDeep();else if(g.mode==='kickaim')pp.n3KickSkip()}catch(e){}return g.mode==='presnap'&&g.poss==='me'&&!g.bn&&(!nw||pp.N3.ready)},nw);if(k)return true;await sleep(200)}return false};
 const apart=(a,b)=>!a||!b||a.r<=b.l||b.r<=a.l||a.b<=b.t||b.b<=a.t;
 /* 1 EXIT TUTORIAL */
 if(H>W){await p.goto('http://localhost:'+srv.address().port+'/');await p.evaluate(()=>{for(const k of['tut','qs','fg'])localStorage.setItem('pixelPigskin.'+k,'1')});await boot();await tapEl('[data-tt="qp"]');await sleep(400)}else{
 await boot();ok(await tapEl('[data-tt="now"]'),T+'a fresh phone: PLAY NOW starts the tutorial');ok(await presnap(),T+'the guided drive');await sleep(500);
 {const x=await R('#tutx'),q=await R('#bPlay'),m=await R('#bMenu'),tx=await p.evaluate(()=>(document.getElementById('tutx')||{}).textContent);ok(x&&tx==='EXIT TUTORIAL'&&x.h>=44&&x.w>=130,T+'EXIT TUTORIAL is there, '+(x&&Math.round(x.w)+'x'+Math.round(x.h)));ok(apart(x,q)&&apart(x,m)&&apart(x,await R('#bRun'))&&apart(x,await R('#tut .tuc')),T+'clear of PLAY CALL, RUN, MENU and the step card');ok(!(await p.evaluate(()=>/SKIP TUTORIAL/.test(document.body.innerText))),T+'SKIP TUTORIAL is gone');await p.screenshot({path:`/tmp/v578l-tut-${W}.png`})}
 await tapEl('#tutx');await sleep(500);ok(await ls('tut')==='1'&&await p.evaluate(()=>!__pp.G()&&!!document.querySelector('[data-xh="go"]')),T+'one tap: the tutorial is done, the QUICK PLAY set-up is up');
 }
 /* 2 QUICK PLAY: the ENGINE switch is the setting; the row lines up with the picture */
 {const m=await R('.exmore'),k=await R('[data-xh="go"]'),s=await R('.xhen');ok(m&&k&&s&&(H>W||k.w<W*.6)&&Math.abs(m.h-k.h)<4&&apart(m,k)&&apart(s,k)&&k.r<=W,T+'MORE, the ENGINE switch and KICK OFF in one row ('+Math.round(k&&k.w)+' px KICK OFF)')}
 const nameIn=()=>p.evaluate(()=>{const a=[...document.querySelectorAll('.fxr small')].map(e=>e.getBoundingClientRect().bottom),t=document.querySelector('.xhbar').getBoundingClientRect().top;return Math.round(t-Math.max(...a))});await p.evaluate(()=>{const m=document.getElementById('menu');if(m)m.scrollTop=0});{const n=await nameIn();ok(n>=0,T+'both lines of the team names are above the button row ('+n+' px)')}
 await tapEl('.xhen [data-n3e="new"]');await sleep(300);ok(await p.evaluate(()=>__pp.setGet('engine'))==='new'&&await p.evaluate(()=>/downloads about/.test(document.body.innerText)),T+'GRIDIRON picked there is the setting, and the download line shows');{const n=await nameIn();ok(n>=0,T+'and with that line too ('+n+' px)')}
 if(H>W)return c.close();
 /* 3 SNAP in the corner, PLAY CALL beside it, the bar inside the corners */
 await tapEl('[data-xh="go"]');ok(await presnap(true),T+'a GRIDIRON game');await sleep(800);
 {const s=await R('#n3pad .n3pA'),q=await R('#bPlay'),c=await R('#bChk'),d=(await R('#dbox'))||await R('#ghdd'),m=await R('#bMenu'),up=H>W;const o=await p.evaluate(()=>{const a=document.getElementById('app').getBoundingClientRect();return{l:a.left,t:a.top,r:a.right,b:a.bottom}});
  if(!up){ok(s&&W-s.r>=16&&W-s.r<=30&&H-s.b<=12,T+'SNAP is in the corner ('+(s&&Math.round(W-s.r))+' px from the side, '+(s&&Math.round(H-s.b))+' from the bottom)');ok(q&&q.r<=s.l&&s.l-q.r<=16,T+'PLAY CALL just left of it');ok(m&&m.l>=16&&d&&W-d.r>=16,T+'MENU and the down box keep off the rounded corners ('+(m&&Math.round(m.l))+', '+(d&&Math.round(W-d.r))+' px)')}
  ok(s&&apart(s,q)&&apart(s,c)&&apart(s,await R('#bRun')),T+'SNAP covers no other button');await p.screenshot({path:`/tmp/v578l-snap-${W}.png`});
  await p.evaluate(()=>{__pp.G();document.getElementById('bPlay').classList.contains('l')});
  if(s){await tap((s.l+s.r)/2,(s.t+s.b)/2);let l=false;for(let i=0;i<60&&!l;i++){l=await p.evaluate(()=>__pp.G().mode==='live');await sleep(50)}ok(l,T+'a tap on it snaps')}}
 await presnap(true);
 /* 4 MENU: compact, one width */
 await tapEl('#bMenu');await sleep(400);{const g=await R('.pzp'),bs=await p.evaluate(()=>[...document.querySelectorAll('.pzp .bt')].map(b=>{const r=b.getBoundingClientRect();return[Math.round(r.width),Math.round(r.height)]})),sc=await p.evaluate(()=>{const e=document.querySelector('.pzp');return e.scrollHeight-e.clientHeight});ok(g&&(H>W||g.w<=340)&&new Set(bs.map(x=>x[0])).size===1&&bs.every(x=>H>W||x[1]>=43),T+'MENU: '+Math.round(g&&g.w)+' px wide, '+bs.length+' buttons of one width');ok(sc<=1,T+'nothing to scroll in it ('+sc+')');await p.screenshot({path:`/tmp/v578l-menu-${W}.png`})}
 await tapEl('[data-pz="leave"]');await sleep(300);{const g=await R('#xp .xpc');ok(g&&g.w<=342,T+'LEAVE THIS GAME: '+Math.round(g&&g.w)+' px');await tapEl('[data-xp="yes"]');await sleep(400)}
 /* 5 the PIXEL game after it is a plain one; another kind of game first */
 for(const[nm,go]of[['QUICK PLAY',()=>{document.querySelector('[data-tt="qp"]').click()}],['a league game',()=>{__pp.newFranchise('OF',0);__pp.startGame()}]]){await p.evaluate(()=>{localStorage.clear();localStorage.setItem('pixelPigskin.style','standard')});await boot();if(nm==='a league game'){await p.evaluate(go)}else{await p.evaluate(()=>{__pp.xexOpen?__pp.xexOpen():__pp.openHome()});await p.evaluate(()=>{const b=document.querySelector('[data-xh="go"]');if(b)b.click()});if(!(await p.evaluate(()=>!!__pp.G())))await p.evaluate(go)}await sleep(900);ok(await ls('tut')==='1'&&await ls('fg')==='1',T+'after '+nm+' the tutorial counts as done (tut '+await ls('tut')+', first game '+await ls('fg')+')')}
 /* a phone that has played before (ranked on record), started up once */
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('pixelPigskin.ranked','{"v":1}')});await boot();ok(await ls('tut')==='1',T+'a phone with ranked on record: done at start-up');
 /* REPLAY TUTORIAL */
 await p.evaluate(()=>{const b=document.createElement('button');b.dataset.hm='tut';document.body.appendChild(b);b.click();b.remove()});await sleep(900);ok(await p.evaluate(()=>!!(__pp.TUT.on&&__pp.G()&&__pp.G().tut)),T+'REPLAY TUTORIAL still starts it');
 await c.close()};
 for(const s of(process.argv[3]||'844x390,667x375,800x360,375x812').split(','))await run(...s.split('x').map(Number));
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1)});
