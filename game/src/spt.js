/* ---------- SPEED TEST (#966): SETTINGS > DEVELOPER > SPEED TEST ----------
   The phone plays five short stretches by itself (PIXEL, GRIDIRON with the small players from behind and from the side, 3D from behind and from the side) and says how many pictures a second it drew. Only DEVELOPER shows it, and nothing here
   runs before START is tapped, but one look into sessionStorage at the start for a result that waits.
   NOTHING OF THE PLAYER'S IS TOUCHED: from START to the end every write to localStorage goes into a map in memory (fence), no call leaves for another address, and at the end the page loads again, so the game in memory is thrown away too. A crash or a
   closed tab in the middle leaves the store as it was. The result waits in sessionStorage (this tab only) and is shown on the DEVELOPER page; COPY and SHARE, nothing is sent by itself.
   One name: SPT.   SPT.go()  start   SPT.stop()  end early   SPT.back()  show a waiting result   SPT.on()  is it running */
const SPT=(()=>{
const K='ppSpt',PLAYS=5,wait=ms=>new Promise(r=>setTimeout(r,ms));
let run=false,halt=false,rec=null,last=0,ms=0,bar=null,errs=[];
const PART=[['pixel','PIXEL','classic'],['small-behind','GRIDIRON, small players, from behind','new','spr','behind'],['small-side','GRIDIRON, small players, from the side','new','spr','side'],['3d-behind','GRIDIRON 3D, from behind','new','3d','behind'],['3d-side','GRIDIRON 3D, from the side','new','3d','side']];
/* ----- the fence ----- */
function fence(){const M=new Map(),P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,c=P.clear,mine=o=>{try{return o===localStorage}catch(e){return false}};
 P.getItem=function(k){k=String(k);return mine(this)&&M.has(k)?M.get(k):g.call(this,k)};P.setItem=function(k,v){if(mine(this))M.set(String(k),String(v));else s.call(this,k,v)};
 P.removeItem=function(k){if(mine(this))M.set(String(k),null);else r.call(this,k)};P.clear=function(){if(!mine(this))c.call(this)};
 const far=u=>{try{return new URL(String(u&&u.url||u),location.href).origin!==location.origin}catch(e){return false}};
 const f=window.fetch;window.fetch=function(u,o){return far(u)?Promise.reject(new TypeError('speed test')):f.call(window,u,o)};
 const X=XMLHttpRequest.prototype,op=X.open,se=X.send;X.open=function(m,u){this.__spt=far(u);return op.apply(this,arguments)};X.send=function(){if(this.__spt){setTimeout(()=>{try{this.dispatchEvent(new Event('error'))}catch(e){/*fine: nobody listens*/}},0);return}return se.apply(this,arguments)};
 try{navigator.sendBeacon=()=>true}catch(e){/*fine: read only*/}}
/* ----- what is measured: the gap between two screen refreshes, the pictures really drawn (FPS.ran), and the game's own work ----- */
function sptTick(ts){if(!run)return;requestAnimationFrame(sptTick);if(rec&&last)rec.push([ts-last,ms]);ms=0;last=ts}
const watch=()=>{const f=frameRun;frameRun=function(a,b){const t=performance.now();try{return f(a,b)}finally{ms+=performance.now()-t}};requestAnimationFrame(sptTick)};
const r1=x=>Math.round(x*10)/10;
function sum(L,n){const T=L.reduce((a,x)=>a+x[0],0)||1,J=L.reduce((a,x)=>a+x[1],0),g=L.map(x=>x[0]).sort((a,b)=>a-b);return{s:r1(T/1000),fps:r1(1000*n/T),slow:r1(100*g.filter(x=>x>25).length/(g.length||1)),p95:Math.round(g[Math.floor(g.length*.95)]||0),max:Math.round(g[g.length-1]||0),work:Math.round(1000*J/T)}}
/* ----- the player ----- */
const say=t=>{if(bar)bar.textContent=t+'. Tap to stop.'};
async function toSnap(lim){let T=Date.now();while(!halt&&Date.now()-T<lim){const m=G?G.mode:'',tn=$('turn');if(tn&&tn.classList.contains('on')){T=Date.now();await wait(200);continue}   /* upright: the game asks to turn the phone; the test waits for that */
 if(m==='presnap'&&G.poss==='me'&&!G.bn&&(G.eng!=='new'||N3.ready))return true;
 if(QBOX.on()){const b=[...document.querySelectorAll('button')].find(q=>/^KEEP 3D/i.test(q.textContent.trim())&&q.getBoundingClientRect().width>2);if(b)b.click()}   /* a slow device is asked once: here 3D stays, it is what is measured */
 try{if(m==='patchoice')INP.call('xp');else if(m==='kickoff')INP.call('deep');else if(m==='kickaim'){INP.kickAim();await wait(400);INP.kick(0,90)}else if(m==='half'){const b=[...document.querySelectorAll('button')].find(q=>/2ND HALF/i.test(q.textContent)&&q.getBoundingClientRect().width>2);if(b)b.click()}else if(m!=='live')INP.skip();
  if(GPL.on&&m!=='kickoff'&&m!=='patchoice')gpClose()}catch(e){errs.push('step '+m+': '+String(e&&e.message||e).slice(0,60))}
 await wait(200)}return false}
async function part(p){const o={k:p[0],n:p[1]};say(p[1]+': getting ready');
 setSet('engine',p[2]);if(p[3]){setSet('n3look',p[3]);setSet('n3cam',p[4])}if(p[3]==='3d'&&!N3.wgl)return Object.assign(o,{no:'no 3D on this device'});
 if(S&&S.sbx)xhLeave();XH.me=null;XH.opp=null;let up=false;n3Start(()=>{up=true;xhGo(true)});
 const T=Date.now();while(!up&&!halt&&Date.now()-T<90000){if(N3.err)break;await wait(200)}if(halt)return null;if(!up)return Object.assign(o,{no:'could not load'});
 const A=[],B=[];let na=0,nb=0,n=0;
 for(let i=0;i<PLAYS&&!halt;i++){if(!await toSnap(i?30000:60000))break;if(p[3]&&G.eng!=='new'){o.no='did not start';break}say(p[1]+', play '+(i+1)+' of '+PLAYS);
  if(G.down===4){G.down=1;G.fd=Math.min(100,G.los+10)}G.clock=Math.max(G.clock,60);
  let a=FPS.ran;last=0;rec=B;await wait(1200);rec=null;nb+=FPS.ran-a;const rn=i===2;INP.snap(rn?'run':'pass');a=FPS.ran;last=0;rec=A;const t=Date.now();let th=rn;
  await wait(120);while(!halt&&G&&G.mode==='live'&&Date.now()-t<12000){if(!th&&Date.now()-t>1500+i*150){th=true;try{INP.throw(p[3]?i%4:G.recs[i%3])}catch(e){errs.push('throw: '+String(e&&e.message||e).slice(0,60))}}await wait(60)}
  rec=null;na+=FPS.ran-a;n++}
 if(!n)return halt?null:Object.assign(o,{no:o.no||'no play started'});
 Object.assign(o,{plays:n,play:sum(A,na),pre:sum(B,nb)});if(p[3])try{const v=N3.v&&N3.v.perf&&N3.v.perf();o.cam=N3.cam;o.look=N3.look;if(v)o.step=v.step+(v.check?' '+v.check+' '+Math.round(v.ms||0):'')}catch(e){quiet('spt:perf',e)}else o.fig=FIG.R;return o}
async function sptGo(){if(run||G)return;run=true;halt=false;errs=[];fence();
 const box=document.createElement('div');box.id='spt';box.setAttribute('role','status');box.style.cssText='position:fixed;inset:0;z-index:9500;display:flex;align-items:flex-end;touch-action:none;cursor:pointer';
 bar=document.createElement('div');bar.style.cssText='width:100%;background:#0a1020;color:#fff;font:600 15px/20px system-ui,sans-serif;text-align:center;padding:7px 12px max(7px,env(safe-area-inset-bottom))';box.append(bar);document.body.append(box);
 box.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();sptStop()});addEventListener('keydown',e=>{if(e.key==='Escape')sptStop();e.stopImmediatePropagation();e.preventDefault()},true);
 const D={v:12,at:new Date().toISOString(),ph:pfPhone(),ua:navigator.userAgent,scr:[screen.width,screen.height,r1(devicePixelRatio)],win:[innerWidth,innerHeight],ver:APP_VERSION,parts:[]};let wl=null;
 try{wl=await navigator.wakeLock.request('screen')}catch(e){/*fine: not there*/}
 try{for(const k of['n3Card','fg','qs','tut'])lsSet('pixelPigskin.'+k,'1');setSet('kicks','AUTO');watch();say('Getting ready');rec=[];await wait(1500);{const g=rec.map(x=>x[0]).sort((a,b)=>a-b);D.hz=Math.round(1000/(g[g.length>>1]||16.7));rec=null}
  try{const n=performance.getEntriesByType('navigation')[0];if(n)D.load=[Math.round(n.domInteractive),Math.round(n.loadEventEnd)]}catch(e){/*fine: not there*/}D.saver=batOn()?1:0;
  for(const p of PART){if(halt)break;const o=await part(p);if(o)D.parts.push(o)}}catch(e){errs.push(String(e&&e.message||e).slice(0,120))}
 rec=null;if(halt)D.stopped=1;if(N3.pack&&D.parts.some(o=>o.look))D.pack=N3.pack;if(errs.length)D.err=errs.slice(0,4);
 try{sessionStorage.setItem(K,JSON.stringify(D))}catch(e){quiet('spt:keep',e)}try{if(wl)wl.release()}catch(e){/*fine*/}
 say('Done');location.reload()}
function sptStop(){halt=true;if(bar)bar.textContent='Stopping...'}
/* ----- the result, on the DEVELOPER page after the page has loaded again ----- */
const word=f=>f>=50?'smooth':f>=28?'good enough':f>=20?'a bit slow':'too slow';
const text=D=>'PIXEL PIGSKIN SPEED TEST, '+D.ph+', '+D.scr.join(' x ')+', v'+D.ver+(D.pack?', pack '+D.pack:'')+'\n'+D.parts.map(o=>o.n+': '+(o.no||Math.round(o.play.fps)+' pictures a second, '+word(o.play.fps))).join('\n')+(D.stopped?'\nStopped early':'')+'\nSPT '+JSON.stringify(D);
function sptBack(){let D=null;try{D=JSON.parse(sessionStorage.getItem(K)||'null');sessionStorage.removeItem(K)}catch(e){quiet('spt:back',e)}if(!D||!devOn())return;
 try{HS.home=true;HS.set='dvp';openSet()}catch(e){quiet('spt:open',e)}
 const w=document.createElement('div');w.id='spt';w.setAttribute('role','dialog');w.setAttribute('aria-label','Speed test');
 const B='flex:1 1 90px;min-height:52px;border:2px solid #ffd400;background:#ffd400;color:#10182a;font:700 17px/20px system-ui,sans-serif;border-radius:0;cursor:pointer';
 w.style.cssText='position:fixed;inset:0;z-index:9500;overflow:auto;background:#0a1020;color:#fff;font:16px/22px system-ui,sans-serif;padding:max(16px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left))';
 w.innerHTML=`<div style="max-width:640px;margin:0 auto"><h1 style="font:700 24px/28px system-ui,sans-serif;margin:0 0 4px;color:#fff;text-shadow:none;text-align:left">Speed test: ${hmEsc(D.ph)}</h1><p style="margin:0 0 10px;color:#c3cde4">Pictures a second in the plays. 60 is the best there is. Version ${hmEsc(D.ver)}${D.pack?', play pack '+(D.pack|0):''}.${D.stopped?' Stopped early.':''}${D.hz&&D.hz<45?' <b style="color:#ffd400">This phone only gives '+(D.hz|0)+' a second right now. Switch Low Power Mode off and run it again.</b>':''}${D.saver?' BATTERY SAVER is on, so about 30 is right.':''}</p>${D.parts.map(o=>`<div style="display:flex;gap:12px;border-top:1px solid #34456e;padding:8px 0"><span style="flex:1">${hmEsc(o.n)}</span><b style="text-align:right;color:#fff">${o.no?hmEsc(o.no):Math.round(o.play.fps)+', '+word(o.play.fps)}</b></div>`).join('')||'<p>Nothing was measured.</p>'}<div style="display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 8px"><button type="button" data-spt="copy" style="${B}">COPY</button>${navigator.share?`<button type="button" data-spt="share" style="${B}">SHARE</button>`:''}<button type="button" data-spt="shut" style="${B};background:transparent;color:#fff">CLOSE</button></div><p role="status" id="sptm" style="margin:0;color:#c3cde4">Your games and settings are as they were. Nothing was sent.</p></div>`;
 document.body.append(w);const m=t=>{const e=document.getElementById('sptm');if(e)e.textContent=t};
 w.addEventListener('click',async e=>{const b=e.target.closest('[data-spt]');if(!b)return;e.stopPropagation();const a=b.dataset.spt,t=text(D);if(a==='shut'){w.remove();return}
  if(a==='share'){try{await navigator.share({title:'Pixel Pigskin speed test',text:t})}catch(x){if(!x||x.name!=='AbortError')m('SHARE did not work here. Use COPY.')}return}
  try{await navigator.clipboard.writeText(t);m('Copied. Paste it into the chat.')}catch(x){const q=document.createElement('textarea');q.value=t;q.readOnly=true;q.style.cssText='width:100%;height:120px;font-size:16px';w.firstChild.append(q);q.select();m('Hold the text and copy it.')}});
 const f=w.querySelector('button');if(f)f.focus()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-spt="go"]');if(b&&devOn())sptGo()});
return{go:sptGo,stop:sptStop,back:sptBack,on:()=>run}})();
