/* v4.62 (#142) SCREEN WALK (the v4.51 deep walk made standing; part of the release gate). usage: node walk.js [index.html]
   At 844x390 (sideways phone) and 1180x820 (iPad), COACH style (shows the most), dark and light theme: HOME and each HOME button, a Standard
   league's hub and every hub button, roster, standings, upgrades, settings, how to play, training room, play designer, a QUICK PLAY game and its
   call sheet. Each screen: no page error, and nothing is cut off at the right or left: an element is out when it runs past the parent
   that clips it (overflow hidden) or past the window. Inside a short sideways strip (chips) it is never out; a whole screen is not allowed to scroll sideways. */
const {chromium}=require('playwright');const IDX=process.argv[2]||'/home/claude/pp/index.html';
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for(const theme of['dark','light'])for(const vp of[{width:844,height:390},{width:1180,height:820}]){const tag=vp.width+'x'+vp.height+' '+theme+': ';
 const c=await b.newContext({viewport:vp});await c.addInitScript(th=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.theme',th);window.__INST=1},theme);
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,140)));
 await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{window.__out=()=>{const vw=innerWidth,bad=[];const boxOf=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='visible')continue;const r=a.getBoundingClientRect();if((o==='auto'||o==='scroll')&&r.height<innerHeight*.4)return null;   /* a short strip that scrolls sideways (chips) is fine; a whole screen that would scroll sideways is not */
  return{l:Math.max(r.left,0),r:Math.min(r.right,vw)}}return{l:0,r:vw}};   /* the edge that cuts it: a clipping parent, else the window; inside a sideways scroller it is never out. v5.52: a position:fixed bar is cut only by the window (a parent's overflow doesn't clip it; v5.49's overflow-x:hidden on #mbody made the fixed .abar read as out) */
  for(const e of document.querySelectorAll('body *')){if(!e.offsetParent&&getComputedStyle(e).position!=='fixed')continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;
   const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity===0)continue;
   const B=cs.position==='fixed'?{l:0,r:vw}:boxOf(e);if(B&&(r.right>B.r+2||r.left<B.l-2)){const t=(e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:''))+' "'+(e.textContent||'').trim().slice(0,24)+'" '+Math.round(r.left)+'..'+Math.round(r.right);bad.push(t)}}
  const outer=bad.filter((t,i)=>!bad.some((u,j)=>j<i&&false));return{bad:outer.slice(0,4),n:bad.length,doc:document.documentElement.scrollWidth>vw+2}}});
 const step=async(name,fn,arg)=>{const e0=errs.length;let err="";try{await p.evaluate(fn,arg)}catch(e){err=String(e.message||e).slice(0,140)}await p.waitForTimeout(350);
  const r=await p.evaluate(()=>window.__out());const pe=errs.slice(e0);
  ok(!err&&!pe.length&&!r.n&&!r.doc,tag+name+(err?' STEP ERROR '+err:'')+(pe.length?' PAGE ERROR '+pe[0]:'')+(r.n?' OUT OF THE WINDOW ('+r.n+'): '+r.bad.join(' | '):'')+(r.doc?' (the page scrolls sideways)':''))};
 await step('HOME',()=>window.__pp.ttlShow(true));
 for(const k of['lg','pb','help','set'])await step('HOME > '+k.toUpperCase(),k=>{const pp=window.__pp;if(k==='lg'){pp.hmOpen('lg');return}if(k==='pb')pp.hmOpen('help');else pp.ttlShow(true);const b=document.querySelector(k==='pb'?'[data-htp=book]':'#ttl [data-tt="'+k+'"]');if(!b)throw new Error('no '+k+' button');b.click()},k);
 await step('league hub',()=>{const pp=window.__pp;const d=pp.stdDraft('WALK LEAGUE',undefined,false);pp.stdNew(d,1);window.__id=pp.S().id;pp.hmPlay(window.__id)});
 const gos=await p.evaluate(()=>[...document.querySelectorAll('#hub [data-go]')].filter(x=>x.offsetParent).map(x=>x.dataset.go));
 for(const g of gos)await step('hub > '+g,g=>{const pp=window.__pp;pp.hmPlay(window.__id);const b=[...document.querySelectorAll('#hub [data-go]')].find(x=>x.dataset.go===g);if(!b)throw new Error('no '+g);b.click()},g);
 await step('MY LEAGUES',()=>window.__pp.openMenu());
 await step('settings',()=>{const pp=window.__pp;pp.hmPlay(window.__id);pp.openSet()});
 await step('how to play',()=>window.__pp.openHelp());
 await step('SEND REPORT',()=>window.__pp.rpOpen());
 await step('KNOCKOUT under DAILY, its teams and rings',async()=>{const pp=window.__pp;pp.rpClose&&pp.rpClose();const r=pp.rkLoad();if(r.r==null)r.r=300;pp.openHome();document.querySelector('[data-dly="open"]').click();document.querySelector('[data-ko="tab:k"]').click();for(const q of['[data-ko="all"]','[data-ko="back"]','[data-ko="rings"]','[data-tro="back"]']){const b=document.querySelector(q);if(!b)throw new Error('no '+q);b.click()}});
 await step('TROPHY ROOM, every case',async()=>{const pp=window.__pp;pp.TRO.open();for(const k of['sea','ri','lg','rec']){document.querySelector('[data-tro="go:'+k+'"]').click();document.querySelector('[data-tro="back"]').click()}document.querySelector('[data-tro="back"]').click()});
 await step('MY PROFILE and its backgrounds',async()=>{const pp=window.__pp;pp.PRF.open();document.querySelector('[data-prf="bg"]').click();document.querySelector('[data-prf="b:rays"]').click();document.querySelector('[data-prf="b:field"]').click();pp.PRF.shut()});
 await step('the offseason, retirements to the draft',async()=>{const pp=window.__pp;pp.rpClose&&pp.rpClose();const h=pp.HOME;h.pl='FULL';h.lk='NFL';h.fmt='NFL';h.nm='WALK FULL';pp.openMenu();pp.hmTab('new');pp.hmStart();await new Promise(r=>setTimeout(r,300));for(let i=0;i<30&&!pp.S().over;i++)pp.lgSimMine();pp.xoStart();const b=document.querySelector('#ofs [data-xq="next"]');if(!b)throw new Error('no GO TO THE DRAFT');b.click();if(!/THE DRAFT/.test(document.getElementById('ofs').textContent))throw new Error('no draft');pp.hmPlay(window.__id)});
 await step('training room',()=>window.__pp.trnOpen());
 await step('play designer',()=>{const pp=window.__pp;pp.hmPlay(window.__id);pp.openDesigner()});
 await step('QUICK PLAY game',async()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();await new Promise(r=>setTimeout(r,400));const G=pp.G();if(G&&G.mode==='kickoff')pp.kickDeep()});
 await p.waitForTimeout(2500);
 await step('call sheet',async()=>{const pp=window.__pp;for(let i=0;i<40&&pp.G()&&pp.G().mode!=='presnap';i++)await new Promise(r=>setTimeout(r,150));pp.openCalls()});
 await c.close()}
await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL walk: '+e.message);process.exit(1)});
