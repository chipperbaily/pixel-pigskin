/* v2.47 suite (theme + named colors): the THEME row saves only its device key; LIGHT sets lt on <html> before the first screen is added; DARK clears it; PHONE follows a faked prefers-color-scheme (and its changes); #app.gm never gets a light background; hbInk gives 4.5:1+ on #fbf8f1 for every built-in team color; the meta theme-color follows; dark menu colors unchanged (variables). */
const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL='file:///home/claude/pp/index.html';
async function page(b,o){o=o||{};const ctx=await b.newContext({viewport:{width:o.w||844,height:o.h||390},hasTouch:true,isMobile:true,colorScheme:o.cs||'dark'});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.addInitScript('window.__PBPOFF=true');
 if(o.theme)await p.addInitScript(`try{localStorage.setItem('pixelPigskin.theme',${JSON.stringify(JSON.stringify({v:1,t:o.theme}))})}catch(e){}`);
 /* record whether <html> already had lt at the moment the first screen element (#app) was added to the page */
 await p.addInitScript(`window.__ltAtApp=null;new MutationObserver((m,ob)=>{if(document.getElementById('app')){window.__ltAtApp=document.documentElement.classList.contains('lt');ob.disconnect()}}).observe(document,{childList:true,subtree:true})`);
 await p.goto(URL);await p.waitForTimeout(350);return p}
const lt=p=>p.evaluate(()=>document.documentElement.classList.contains('lt'));
const meta=p=>p.evaluate(()=>document.querySelector('meta[name="theme-color"]').getAttribute('content'));
const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 /* 1: default is dark; the row exists, last in the SETTINGS group, three buttons */
 let p=await page(b);
 ok(await lt(p)===false&&await meta(p)==='#1d2a44','default: no lt on <html>, theme-color #1d2a44');
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('ST',1);pp.HS.set='disp';pp.openSet()});await p.waitForTimeout(300);
 const row=await p.evaluate(()=>{const g=document.querySelector('#gset .stg')||document.querySelector('.stg');const w=g&&g.querySelector('.thw');if(!w)return null;const rows=[...g.children].filter(x=>x.classList.contains('stw'));const bs=[...w.querySelectorAll('[data-th]')];return{n:bs.length,labels:bs.map(x=>x.textContent).join('|'),pressed:bs.map(x=>x.getAttribute('aria-pressed')).join(),last:rows[rows.length-1]===w}});
 ok(!!row&&row.n===3&&row.labels==='DARK|LIGHT|PHONE'&&row.pressed==='true,false,false','THEME row: DARK | LIGHT | PHONE, DARK pressed ('+JSON.stringify(row)+')');
 ok(!!row,'THEME is a row of SETTINGS > DISPLAY (v2.53: no longer the last row of one group)');
 /* 2: the row saves only the device key */
 const before=await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
 await p.evaluate(()=>document.querySelector('.thw [data-th="light"]').click());await p.waitForTimeout(200);
 const after=await p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);o[k]=localStorage.getItem(k)}return o});
 const changed=Object.keys(after).filter(k=>after[k]!==before[k]);
 ok(changed.join()==='pixelPigskin.theme'&&after['pixelPigskin.theme']==='{"v":1,"t":"light"}','LIGHT writes only pixelPigskin.theme ({v:1,t:light}); changed: '+changed.join());
 ok(await lt(p)===true&&await meta(p)==='#efe9dc','tapping LIGHT sets lt at once and theme-color #efe9dc');
 ok(await p.evaluate(()=>[...document.querySelectorAll('.thw [data-th]')].map(x=>x.getAttribute('aria-pressed')).join())==='false,true,false','LIGHT shows as pressed');
 const inSave=await p.evaluate(()=>{const pp=window.__pp;const S=JSON.stringify(pp.S());const L=pp.S().lg?JSON.stringify(pp.S().lg):'';return /pixelPigskin\.theme|"theme"/i.test(S+L)});
 ok(inSave===false,'the theme is not inside the save data');
 await p.evaluate(()=>document.querySelector('.thw [data-th="dark"]').click());await p.waitForTimeout(150);
 ok(await lt(p)===false&&await meta(p)==='#1d2a44','tapping DARK clears lt and restores theme-color');
 ok(p.errs.length===0,'no page errors in the row tests '+p.errs.join(';'));
 await p.context().close();
 /* 3: LIGHT is on <html> before the first screen is added; DARK is not */
 p=await page(b,{theme:'light'});
 ok(await p.evaluate(()=>window.__ltAtApp)===true&&await lt(p)===true,'LIGHT: lt was on <html> before #app was added (no dark flash)');
 const bg=await p.evaluate(()=>getComputedStyle(document.documentElement).backgroundColor);
 ok(lum(bg)>.6,'LIGHT: page background is paper ('+bg+')');
 await p.context().close();
 p=await page(b,{theme:'dark'});ok(await p.evaluate(()=>window.__ltAtApp)===false&&await lt(p)===false,'DARK: no lt before or after');await p.context().close();
 /* 4: PHONE follows prefers-color-scheme, and its changes */
 p=await page(b,{theme:'phone',cs:'light'});
 ok(await lt(p)===true&&await p.evaluate(()=>window.__ltAtApp)===true,'PHONE with a light phone: lt before first paint');
 await p.emulateMedia({colorScheme:'dark'});await p.waitForTimeout(250);
 ok(await lt(p)===false&&await meta(p)==='#1d2a44','PHONE follows the phone going dark');
 await p.emulateMedia({colorScheme:'light'});await p.waitForTimeout(250);
 ok(await lt(p)===true&&await meta(p)==='#efe9dc','PHONE follows the phone going light again');
 await p.evaluate(()=>window.ppTheme.set('dark'));await p.emulateMedia({colorScheme:'dark'});await p.emulateMedia({colorScheme:'light'});await p.waitForTimeout(250);
 ok(await lt(p)===false,'with DARK chosen the phone setting is ignored');
 await p.context().close();
 p=await page(b,{theme:'phone',cs:'dark'});ok(await lt(p)===false,'PHONE with a dark phone: no lt');await p.context().close();
 /* 5: the game screen never gets a light background, even with LIGHT on */
 p=await page(b,{theme:'light'});
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('ST',1);pp.startGame()});await p.waitForTimeout(400);
 const gm=await p.evaluate(()=>{const a=document.getElementById('app');return{gm:a.classList.contains('gm'),bg:getComputedStyle(a).backgroundColor,pg:getComputedStyle(document.body).backgroundColor}});
 ok(gm.gm&&lum(gm.bg)<.1,'#app.gm keeps its dark background in LIGHT ('+gm.bg+')');
 ok(lum(gm.pg)<.1,'the bars around the field stay dark in a game ('+gm.pg+')');
 await p.context().close();
 /* 6: hbInk reaches 4.5:1 on paper for every built-in color, and still 4.6:1 on the dark card */
 p=await page(b,{theme:'light'});
 const ink=await p.evaluate(()=>{const pp=window.__pp,L=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4));return .2126*c[0]+.7152*c[1]+.0722*c[2]},R=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const cols=new Set();pp.COLORS.forEach(c=>{cols.add(c.c);cols.add(c.d)});
  try{pp.newFranchise('ST',1);const S=pp.S();(S.lg?S.lg.teams:[]).forEach(t=>t.col&&cols.add(t.col.c))}catch(e){}
  let worst=99,worstC='',nC=0;cols.forEach(c=>{if(!/^#[0-9a-f]{6}$/i.test(c))return;nC++;const r=R(pp.hbInk(c),'#fbf8f1');if(r<worst){worst=r;worstC=c}});
  document.documentElement.classList.remove('lt');let wd=99;cols.forEach(c=>{if(!/^#[0-9a-f]{6}$/i.test(c))return;const r=R(pp.hbInk(c),'#1c2a4a');if(r<wd)wd=r});
  return{nC,worst,worstC,wd}});
 ok(ink.nC>=16&&ink.worst>=4.5,'hbInk on #fbf8f1: worst of '+ink.nC+' colors is '+ink.worst.toFixed(2)+':1 ('+ink.worstC+')');
 ok(ink.wd>=4.5,'hbInk in dark on the navy card: worst '+ink.wd.toFixed(2)+':1 (unchanged rule)');
 await p.context().close();
 /* 7: named colors: dark menu looks the same (variables resolve to the old values) */
 p=await page(b);
 const cv=await p.evaluate(()=>{const s=getComputedStyle(document.documentElement);return['--c-page','--c-panel','--c-card','--c-row','--c-line','--c-mut','--c-y','--c-g','--c-r'].map(k=>s.getPropertyValue(k).trim()).join(' ')});
 ok(cv==='#070a12 #0a0f1d #141d36 #16213a #34497a #aebbd8 #ffd400 #4ee08a #c01818','dark: the named color variables hold the old values ('+cv+')');
 await p.evaluate(()=>{window.__pp.newFranchise('ST',1)});await p.waitForTimeout(250);
 const sh=await p.evaluate(()=>({nav:getComputedStyle(document.getElementById('nav')).backgroundColor,sub:getComputedStyle(document.getElementById('sub')).backgroundColor,view:getComputedStyle(document.getElementById('view')).backgroundColor}));
 ok(sh.nav==='rgb(20, 29, 54)'&&sh.view==='rgb(7, 10, 18)'||sh.view==='rgb(8, 12, 24)','dark shell colors: nav '+sh.nav+', view '+sh.view);
 await p.context().close();
 await b.close();
 console.log(fails?('\nFAILED '+fails+' of '+n):('\nALL '+n+' PASSED'));process.exit(fails?1:0)})();
