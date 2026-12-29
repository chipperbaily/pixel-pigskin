/* v6.27 (#670): THE PHONE UPRIGHT, every page I can open without a sign-in, with an iPhone's notch (Chrome's own safe area, 59 at the top, 34 at the bottom), without one (Safari) and on a small phone.
   On every page: no button and no words under the notch, no two buttons on each other, no words of the page under a button, nothing outside at the sides, and no empty band under the notch (it was counted twice).
   usage: node v670up.js [index.html]; SHOT=dir for pictures; SZ=0,1,2 for some sizes; ONLY=words of a page's name */
const{chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),IDX0=path.resolve(process.argv[2]||process.env.PP_INDEX||path.join(__dirname,'..','index.html')),SH=process.env.SHOT;
const m='if(window.__pp)Object.assign(window.__pp,{HTP})',HTML=fs.readFileSync(IDX0,'utf8').replace(m,m+';window.__ev=f=>eval("("+f+")()")'),root=path.dirname(IDX0);
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'||u==='/index.html'){r.setHeader('content-type','text/html');return r.end(HTML)}const f=path.join(root,u);if(u.includes('..')||!fs.existsSync(f)||!fs.statSync(f).isFile()){r.statusCode=404;return r.end()}r.setHeader('content-type',u.endsWith('.js')?'text/javascript':'application/json');r.end(fs.readFileSync(f))});
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),E=(p,f)=>p.evaluate(f=>window.__ev(f),f.toString());let n=0,bad=0;const ok=(c,t)=>{n++;if(!c)bad++;console.log((c?'ok   ':'FAIL ')+t)};
const SZ=[[393,852,59,34],[390,664,0,0],[375,667,0,0]],pick=(process.env.SZ||'0,1,2').split(',').map(Number);
const look=top=>{const W=innerWidth,H=innerHeight,o=[],B=[],T=[];const nm=e=>(e.textContent||e.getAttribute('aria-label')||e.className||e.tagName).toString().trim().replace(/\s+/g,' ').slice(0,26);
 const seen=(e,r)=>{for(const[fx,fy]of[[.5,.5],[.15,.5],[.85,.5],[.5,.2],[.5,.8]]){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(x<0||y<0||x>=W||y>=H)continue;const t=document.elementFromPoint(x,y);if(t&&(e.contains(t)||t.contains(e)))return true}return false};
 /* a part that scrolls shows only what is inside it */
 const clip=(e,r)=>{let q={left:r.left,right:r.right,top:r.top,bottom:r.bottom};for(let a=e.parentElement;a;a=a.parentElement){const c=getComputedStyle(a);if(/auto|scroll|hidden|clip/.test(c.overflowY+c.overflowX)){const b=a.getBoundingClientRect();q={left:Math.max(q.left,b.left),right:Math.min(q.right,b.right),top:Math.max(q.top,b.top),bottom:Math.min(q.bottom,b.bottom)}}}q.width=q.right-q.left;q.height=q.bottom-q.top;return q};
 for(const e of document.querySelectorAll('#app *,body>*')){if(e.closest('svg')||/^(SCRIPT|STYLE)$/.test(e.tagName))continue;const c=getComputedStyle(e);if(c.visibility==='hidden'||+c.opacity<.05||c.pointerEvents==='none'&&e.tagName==='CANVAS'||!e.getClientRects().length)continue;
  const btn=e.matches('button,.btn,a[href],input,select,[role=button]');
  if(btn&&!e.closest('.mtp.zm')){const r=clip(e,e.getBoundingClientRect());if(r.width>4&&r.height>4&&r.top<H&&seen(e,r))B.push([e,r])}
  for(const t of e.childNodes)if(t.nodeType===3&&t.textContent.trim()){const g=document.createRange();g.selectNodeContents(t);for(const r0 of g.getClientRects()){const r=clip(e,r0);if(r.width>3&&r.height>5&&r.top<H&&r.bottom>0)T.push([e,r,t.textContent.trim().slice(0,26)])}}}
 const top1=e=>{let a=e;for(;a;a=a.parentElement)if(a.scrollTop>2)return true;return false};
 for(const[e,r]of B)if(r.top<top-.5&&!top1(e))o.push('NOTCH button '+nm(e)+' '+Math.round(r.top));
 for(const[e,r,t]of T)if(r.top<top-2&&!e.closest('button,.btn')&&!top1(e)&&seen(e,r))o.push('NOTCH words '+t+' '+Math.round(r.top));
 const pg=e=>e.closest('.screen');
 const hit=(a,b,k)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>k&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>k;
 for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){const[a,x]=B[i],[b,y]=B[j];if(!a.contains(b)&&!b.contains(a)&&pg(a)===pg(b)&&!(a.closest('.mtp')&&b.closest('.mtp'))&&!a.closest('.mtp.zm')&&!b.closest('.mtp.zm')&&hit(x,y,3))o.push('TWO BUTTONS '+nm(a)+' / '+nm(b))}
 for(const[e,r,t]of T)for(const[b,y]of B)if(!b.contains(e)&&!e.contains(b)&&pg(e)===pg(b)&&!(e.closest('p')&&e.closest('p').contains(b))&&seen(e,r)&&hit(r,y,4)){const x=(Math.max(r.left,y.left)+Math.min(r.right,y.right))/2,v=(Math.max(r.top,y.top)+Math.min(r.bottom,y.bottom))/2,h=document.elementFromPoint(x,v);if(h&&(h===e||b.contains(h)))o.push('WORDS '+t+' / button '+nm(b))}
 for(const[e,r]of B)if(e.getBoundingClientRect().right>W+1&&r.right>=W-1&&!e.closest('.ktabs,.scrx'))o.push('OUTSIDE '+nm(e));
 
 if(top)for(const e of document.querySelectorAll('#app *')){if(!e.getClientRects().length||e.closest('svg'))continue;const r=e.getBoundingClientRect(),c=getComputedStyle(e);if(r.top>top*.6&&r.top<H&&r.width>60&&parseFloat(c.paddingTop)>=top&&parseFloat(c.paddingTop)<top+24&&!top1(e))o.push('COUNTED TWICE '+(e.id||e.className))}
 return[...new Set(o)]};
const go=(f)=>f;
const LS={tut:'1',fg:'1',qs:'1',style:'standard',engine:'classic',n3Card:'1'};
const tapT=t=>`()=>{const b=[...document.querySelectorAll('button,.btn,[role=button]')].filter(e=>e.getClientRects().length&&${t});if(!b.length)throw new Error('no button');b[b.length-1].click()}`;
const tx=t=>tapT(`e.textContent.replace(/\\s+/g,' ').trim().toUpperCase().includes(${JSON.stringify(t)})`),sel=s=>tapT(`e.matches(${JSON.stringify(s)})`);
/* [name, first, then taps...]; each starts at HOME */
const RK=()=>{const s=rkLoad();s.r=1010;s.n=12;s.w=7;s.l=5;s.b=1040;lsSet('pixelPigskin.ranked',JSON.stringify(s));rkOpen()};
const STEPS=[['HOME',()=>0],
 ['HOW TO PLAY',()=>hmOpen('help')],['PLAYBOOK',()=>hmOpen('help'),sel('[data-htp=book]')],
 ['MY TEAM',()=>rtOpenEd()],['MY TEAM helmet',()=>rtOpenEd(),()=>document.querySelector('#rt .mtp button').click()],['MY TEAM field',()=>rtOpenEd(),sel('[data-mt="p:field"]')],['MY TEAM rewards',()=>rtOpenEd(),tx('REWARDS')],['MY TEAM colors',()=>rtOpenEd(),tx('COLORS')],['MY TEAM shoes +',()=>rtOpenEd(),sel('[data-mt="z:shoes"]'),sel('[data-mt="pc:zc"]')],['MY TEAM team color',()=>rtOpenEd(),tx('COLORS'),sel('[data-mt="pal:0"]')],['MY TEAM teams',()=>rtOpenEd(),tx('TEAMS')],
 ['WHATS NEW',()=>{ttlHide();nvWhatsNew()}],['RANKED',()=>rkOpen()],['RANKED stats',RK,tx('STATS')],['RANKED game settings',()=>rkOpen(),tx('GAME SETTINGS')],['RANKS',()=>rkOpen(),sel('[data-rka=o]')],['TROPHIES',()=>rkOpen(),sel('[data-tro=open]')],['DAILY',()=>dlOpen()],['DAILY challenge',()=>dlOpen(),tx('CHALLENGE')],
 ['SCRIMMAGE',()=>hmOpen('ex')],['SCRIMMAGE game settings',()=>hmOpen('ex'),tx('GAME SETTINGS')],['LEAGUES',()=>hmOpen('lg')],['NEW LEAGUE',()=>hmOpen('lg'),tx('NEW LEAGUE')],['NEW LEAGUE options',()=>hmOpen('lg'),tx('NEW LEAGUE'),tx('OPTIONS')],['NEW LEAGUE more options',()=>hmOpen('lg'),tx('NEW LEAGUE'),tx('FULL SEASON'),tx('OPTIONS'),tx('MORE OPTIONS')],['JOIN',()=>hmOpen('lg'),tx('JOIN')],
 ['FRIENDS',()=>fdOpen()],['SAVES',()=>{ttlHide();cgShow('list')}],['SEND REPORT',()=>{ttlHide();rpOpen()}],['RANKED with a rank',RK],['FIRST START',()=>styFirst(()=>0)],
 ...['play','ctl','cam','disp','snd','acct'].flatMap(t=>[['SETTINGS '+t,`()=>{HS.home=true;STP.open('${t}')}`],['SETTINGS '+t+' more',`()=>{HS.home=true;STP.open('${t}')}`,'opt'+tx('MORE')]]),['SETTINGS casual',()=>{setSet('style','casual');HS.home=true;STP.open('play')}],['SETTINGS coach more',()=>{setSet('style','coach');HS.home=true;STP.open('play')},tx('MORE')],['DAILY knockout',()=>dlOpen(),tx('KNOCKOUT')],['PLAYBOOK defense',()=>hmOpen('help'),sel('[data-htp=book]'),tx('DEFENSE')],['COMPARE',()=>{HS.home=true;STP.open('play')},tx('COMPARE')]];
const LG=[['LEAGUE',()=>0]];
const NAV=k=>sel(`#nav [data-go="${k}"],#hub [data-go="${k}"]`);
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),errs=[],RE=process.env.ONLY?new RegExp(process.env.ONLY,'i'):/./;
 for(const i of pick){const[w,h,t,bt]=SZ[i],at=w+'x'+h+(t?' notch':'');
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});await c.addInitScript(ls=>{window.__TITLE=1;window.__QKOFF=true;window.__PBPOFF=true;window.__N3HOLDOFF=true;if(!localStorage.getItem('t670')&&!localStorage.setItem('t670','1'))for(const[k,v]of Object.entries(ls))localStorage.setItem('pixelPigskin.'+k,v)},LS);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));const cdp=await c.newCDPSession(p);if(t)await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:t,topMax:t,bottom:bt,bottomMax:bt}});
  const load=async()=>{await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>window.__pp);await sleep(350)};await load();
  const one=async(name,...f)=>{if(!RE.test(name)||/undefined/.test(name))return;let e0='';for(const g of f){let s=g.toString(),opt=false;if(s.startsWith('opt')){opt=true;s=s.slice(3)}try{await p.evaluate(s=>window.__ev(s),s)}catch(e){if(opt)return;e0=String(e.message).split('\n')[0].slice(0,120);break}await sleep(220)}
   if(e0){ok(false,`${at} ${name}: ${e0}`);return}await sleep(120);const o=await p.evaluate(look,t);ok(!o.length,`${at} ${name}${o.length?': '+o.slice(0,7).join(' | '):''}`);if(SH)await p.screenshot({path:`${SH}/${i}-${name.replace(/\W+/g,'_')}.png`})};
  for(const[name,...f]of STEPS){if(!RE.test(name))continue;await load();await one(name,...f)}
  /* a league: its tabs, SETUP, DESIGN, the page after a game, the season's end */
  await load();await E(p,()=>{stdNew(stdDraft('SWEEP',undefined,false),1);save();window.__id=S.id;hmPlay(S.id)});await sleep(300);await one('LEAGUE',()=>hmPlay(S.id));
  const nav=await p.evaluate(()=>[...document.querySelectorAll('#nav button')].filter(e=>e.offsetParent).map(e=>e.textContent.trim()));if(process.env.V)console.log('nav '+nav);
  for(const t of nav){await one('LEAGUE '+t,()=>{(scrOpenOv().forEach(k=>{try{scrOvHide(k)}catch(e){}}));hmPlay(S.id)},`()=>{const b=[...document.querySelectorAll('#nav button')].find(e=>e.textContent.trim()===${JSON.stringify(t)});b.click()}`);if(!RE.test('LEAGUE '+t+' tab'))continue;
   const tabs=await p.evaluate(()=>[...document.querySelectorAll('.screen.on .ktabs button,.screen.on .lgtabs button,.screen.on .sgh .kbt,.screen.on .rkh .frt')].filter(e=>e.offsetParent&&!/HOME|BACK/.test(e.textContent)).map(e=>e.textContent.trim()));
   for(const u of[...new Set(tabs)])await one('LEAGUE '+t+' > '+u,()=>{(scrOpenOv().forEach(k=>{try{scrOvHide(k)}catch(e){}}));hmPlay(S.id)},`()=>{const b=[...document.querySelectorAll('#nav button')].find(e=>e.textContent.trim()===${JSON.stringify(t)});b.click()}`,`()=>{const b=[...document.querySelectorAll('.screen.on button')].find(e=>e.offsetParent&&e.textContent.trim()===${JSON.stringify(u)});if(b)b.click()}`)}
  await one('AFTER A GAME',()=>{(scrOpenOv().forEach(k=>{try{scrOvHide(k)}catch(e){}}));xhQuick();if(G.bn)G.bn=null;G.me=17;G.op=10;G.q=4;G.clock=0;endGame()});
  await one('GAME STATS',tx('STATS'));
  await one('AFTER A LOSS',()=>{(scrOpenOv().forEach(k=>{try{scrOvHide(k)}catch(e){}}));gameReset();xhQuick();if(G.bn)G.bn=null;G.me=10;G.op=17;G.q=4;G.clock=0;endGame()});
  await one('SEASON END',()=>{(scrOpenOv().forEach(k=>{try{scrOvHide(k)}catch(e){}}));gameReset();hmPlay(window.__id);let g=0;while(!S.over&&g++<40)lgSimMine();showSeasonEnd()});
  await c.close()}
 ok(!errs.length,'no page errors '+[...new Set(errs)].slice(0,4).join(' | '));await b.close();srv.close();console.log(bad?bad+' FAILED':'ALL OK ('+n+')');process.exit(bad?1:0)})().catch(e=>{console.log('CRASH '+e.stack.slice(0,500));process.exit(1)});
