/* v2.76 measurement: a 36-team Standard league, Chrome at 4x CPU slowdown. node lagm.js [url]  */
const {chromium}=require('playwright');
const URL=process.argv[2]||'http://localhost:8140/index.html';
const RATE=+process.env.RATE||4;
const HELP=`
window.__t={mk:s=>{let x=s>>>0;return()=>{x=(x*1664525+1013904223)>>>0;return x/4294967296}},
 play(r,n,mode){const pp=window.__pp,S=pp.S();let g=0;while(g++<n&&!S.over){const po=S.phase==='playoff';let mp,op,src;
  if(mode==='sim'||(mode==='mix'&&r()<.5)){[mp,op]=pp.lgSimMy(po);src='sim'}else{const w=r()<.5?1:-1,a=3+Math.floor(r()*30),b=a+1+Math.floor(r()*13);mp=w>0?b:a;op=w>0?a:b;src=!po&&r()<.2?'pc':undefined}
  pp.lgAfterGame(mp>op,mp===op&&!po,mp>op?3:1,mp,op,src)}},
 inst(){if(window.__I)return;const I=window.__I={ws:[],str:[],par:[],on:false};
  const si=Storage.prototype.setItem,gi=Storage.prototype.getItem,js=JSON.stringify,jp=JSON.parse;
  Storage.prototype.setItem=function(k,v){const t=performance.now();const r=si.call(this,k,v);if(I.on&&/pixelPigskin\\.s\\./.test(k))I.ws.push({k:k.replace(/^pixelPigskin\\.s\\.[^.]+/,'S'),n:String(v).length,ms:performance.now()-t});return r};
  JSON.stringify=function(...a){const t=performance.now();const r=js.apply(this,a);const d=performance.now()-t;if(I.on&&r&&r.length>30000)I.str.push({n:r.length,ms:d});return r};
  JSON.parse=function(...a){const t=performance.now();const r=jp.apply(this,a);const d=performance.now()-t;if(I.on&&typeof a[0]==='string'&&a[0].length>30000)I.par.push({n:a[0].length,ms:d});return r};
  I.reset=()=>{I.ws=[];I.str=[];I.par=[]}}};`;
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true,deviceScaleFactor:3});
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.goto(URL);await p.waitForTimeout(500);await p.evaluate(HELP);await p.evaluate(()=>window.__t.inst());
 const cdp=await c.newCDPSession(p);
 const thr=async r=>cdp.send('Emulation.setCPUThrottlingRate',{rate:r});
 const out={};
 await p.evaluate(()=>{const pp=window.__pp,T=window.__t;const o=Math.random;Math.random=T.mk(36);
  const d=pp.stdDraft('BIG 36',{teams:36,conferences:2,divisions:3,games:12,playoff:8});pp.stdNew(d,0);Math.random=o;pp.renderHub()});
 const sizes=()=>p.evaluate(()=>{let o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k.replace(/^pixelPigskin\./,'')]=localStorage.getItem(k).length}return o});
 const TAPS=[['game','[data-shn=game]'],['league','[data-shn=league]'],['team','[data-shn=team]'],['book','[data-shn=book]'],['look','[data-shn=look]'],['set','[data-shn=set]'],['game2','[data-shn=game]']];
 const measure=async label=>{
  const r={label};
  r.sizes=await sizes();
  await p.evaluate(()=>{window.__pp.saveNow()});
  await thr(RATE);await p.waitForTimeout(300);
  /* one save of the whole league, as the game does it */
  r.save=await p.evaluate(()=>{const I=window.__I,pp=window.__pp;I.reset();I.on=true;const t=performance.now();pp.S().__x=0;delete pp.S().__x;
    /* force a write: saveNow writes S even when nothing changed */
    pp.saveNow();const ms=performance.now()-t;I.on=false;return{ms,ws:I.ws,str:I.str,par:I.par}});
  /* taps */
  r.taps={};
  for(const [n,sel] of TAPS){
   await p.waitForTimeout(1100);
   r.taps[n]=await p.evaluate(async sel=>{const I=window.__I;I.reset();I.on=true;const e=document.querySelector(sel);if(!e)return null;const t=performance.now();e.click();const sync=performance.now()-t;
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const frame=performance.now()-t;I.on=false;
     return{sync,frame,saves:I.ws.filter(x=>x.k==='S').length,strMs:I.str.reduce((a,x)=>a+x.ms,0),parMs:I.par.reduce((a,x)=>a+x.ms,0)}},sel)}
  /* league sub tabs */
  await p.evaluate(()=>document.querySelector('[data-shn=league]').click());
  const subs=await p.evaluate(()=>[...document.querySelectorAll('#sub [data-shs]')].map(e=>e.dataset.shs));r.subs=subs;
  r.sub={};for(const s of subs){await p.waitForTimeout(1100);r.sub['L:'+s]=await p.evaluate(async s=>{const I=window.__I;I.reset();I.on=true;const e=document.querySelector('#sub [data-shs="'+s+'"]');const t=performance.now();e.click();const sync=performance.now()-t;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const fr=performance.now()-t;I.on=false;return{sync,frame:fr,saves:I.ws.filter(x=>x.k==='S').length}},s)}
  await p.evaluate(()=>document.querySelector('[data-shn=team]').click());
  const subs2=await p.evaluate(()=>[...document.querySelectorAll('#sub [data-shs]')].map(e=>e.dataset.shs));r.subs2=subs2;
  for(const s of subs2){await p.waitForTimeout(1100);r.sub['T:'+s]=await p.evaluate(async s=>{const I=window.__I;I.reset();I.on=true;const e=document.querySelector('#sub [data-shs="'+s+'"]');const t=performance.now();e.click();const sync=performance.now()-t;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const fr=performance.now()-t;I.on=false;return{sync,frame:fr,saves:I.ws.filter(x=>x.k==='S').length}},s)}
  /* HOME and MY LEAGUES */
  await p.evaluate(()=>document.querySelector('[data-shn=game]').click());
  await p.waitForTimeout(1100);r.home=await p.evaluate(async()=>{const I=window.__I;I.reset();I.on=true;const e=document.querySelector('[data-shh=home]');if(!e)return null;const t=performance.now();e.click();const sync=performance.now()-t;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const fr=performance.now()-t;I.on=false;return{sync,frame:fr,saves:I.ws.filter(x=>x.k==='S').length}});
  await p.evaluate(()=>window.__pp.openMenu&&0);
  /* PLAY GAME (the pregame sheet) */
  await p.evaluate(()=>{window.__pp.renderHub()});
  await p.waitForTimeout(1100);r.pre=await p.evaluate(async()=>{const I=window.__I;I.reset();I.on=true;const e=document.querySelector('[data-act=play]');if(!e)return null;const t=performance.now();e.click();const sync=performance.now()-t;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const fr=performance.now()-t;I.on=false;return{sync,frame:fr,saves:I.ws.filter(x=>x.k==='S').length,scr:window.__pp.G()?'G':''}});
  await thr(1);
  await p.evaluate(()=>{window.__pp.renderHub()});
  return r};
 const adv=async(n)=>p.evaluate(n=>{window.__t.play(window.__t.mk(5+n),n,'mix')},n);
 await p.evaluate(()=>{window.__pp.saveNow()});
 await adv(6);out.w6=await measure('S1 week 6');
 await p.evaluate(()=>{const S=window.__pp.S(),T=window.__t;let g=0;while(!S.over&&g++<40)T.play(T.mk(9),1,'mix')});
 out.end1sizes=await sizes();
 await p.evaluate(()=>{window.__pp.stdNewSeason();window.__pp.renderHub()});
 out.s2w0=await measure('S2 week 0');
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),T=window.__t;let g=0;while(!S.over&&g++<40)T.play(T.mk(10),1,'mix');pp.stdNewSeason();g=0;while(!S.over&&g++<40)T.play(T.mk(11),1,'mix');pp.stdNewSeason();T.play(T.mk(12),6,'mix');pp.renderHub()});
 out.s3w6=await measure('S3 week 6');
 await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),T=window.__t;for(let k=0;k<2;k++){let g=0;while(!S.over&&g++<40)T.play(T.mk(13+k),1,'mix');pp.stdNewSeason()}pp.renderHub()});
 out.s5w0=await measure('S5 week 0');
 console.log(JSON.stringify(out));
 if(p.errs.length)console.error('ERRS',p.errs.slice(0,5));
 await b.close()})();
