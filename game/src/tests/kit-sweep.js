/* v4.76 (#170, standing rule NO LEFTOVERS #171) KIT SWEEP. usage: node kit-sweep.js [index.html] [--baseline]
   Walks the menu screens, the game sheets and the season end at 844x390 (phone sideways), 375x812 (phone upright) and 1180x820 (iPad), dark and light,
   and on every visible element checks:
     RETIRED   an old part's class (tests/kit-retired.txt, one class per line) is still used
     DARK      a dark panel (a box of 20000+ px2 with a dark background) in the light theme, outside the game screen
     CUT       text cut off (scrollWidth past its box with overflow hidden) or a word that really breaks across two lines
     CONTRAST  text below 4.5:1 against the nearest background (3:1 for 24 px and up, or 18.7 px bold)
     YELLOW    more than one yellow button on one screen
     SMALL     a button smaller than 44 px (height or width)
   Every finding is one line "viewport theme | screen | CHECK | element". tests/kit-sweep-known.txt holds the findings that were already there when the
   sweep was added (v4.76); they print as KNOWN and do not fail. A NEW finding fails. Fix a known one and delete its line; --baseline rewrites the file
   (only when the owner or the cleanup job says so). The game field itself (#app.gm canvases) is not checked: it keeps its own look. */
const {chromium}=require('playwright'),fs=require('fs');const IDX=process.argv.find(a=>/\.html$/.test(a))||'/home/claude/pp/index.html';
const BASE=process.argv.includes('--baseline'),KF=__dirname+'/kit-sweep-known.txt',RF=__dirname+'/kit-retired.txt';
const known=new Set((fs.existsSync(KF)?fs.readFileSync(KF,'utf8'):'').split('\n').map(s=>s.trim()).filter(s=>s&&!s.startsWith('#')));
const retired=(fs.existsSync(RF)?fs.readFileSync(RF,'utf8'):'').split('\n').map(s=>s.replace(/#.*/,'').trim()).filter(Boolean);
const found=new Set();
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const theme of['dark','light','retro'])for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const tag=vp.width+'x'+vp.height+' '+theme;
  const c=await b.newContext({viewport:vp});if(process.env.KS_LARGE)await c.addInitScript(()=>{const f=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==='pixelPigskin.textsize'?'large':f.call(this,k)}});   /* v5.89 (#536): KS_LARGE=1 sweeps with TEXT SIZE: LARGE */await c.addInitScript(th=>{if(!sessionStorage.getItem('clr')){localStorage.clear();sessionStorage.setItem('clr','1')}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:th}))},theme);
  const p=await c.newPage();await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);
  await p.evaluate(ret=>{window.__sweep=(light)=>{const out=[],vis=e=>{if(!e.getClientRects().length)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&+cs.opacity>0};
   const rgb=s=>{const m=String(s).match(/[\d.]+/g);return m?m.map(Number):[0,0,0,0]};const lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
   const bgOf=e=>{for(let a=e;a;a=a.parentElement){const c=rgb(getComputedStyle(a).backgroundColor);if(c.length<4||c[3]>.9)return c;if(getComputedStyle(a).backgroundImage!=='none')return null}return[255,255,255,1]};
   const nm=e=>(e.id?'#'+e.id:e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/)[0]:''))+(e.textContent?' "'+e.textContent.trim().replace(/\s+/g,' ').slice(0,18)+'"':'');
   const inGame=e=>!!e.closest('#app.gm')&&!e.closest('#pcs,#dcs,#gpl,#gpz,#half,#post,#pbp,.dcip,#ckm');
   let yellow=0;
   for(const e of document.querySelectorAll('body *')){if(!vis(e)||e.closest('canvas,svg'))continue;if(inGame(e))continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2)continue;if(r.bottom<0||r.top>innerHeight*3)continue;
    {const cx=r.left+r.width/2,cy=r.top+r.height/2;if(cx>=0&&cy>=0&&cx<innerWidth&&cy<innerHeight){const t=document.elementFromPoint(cx,cy);if(t&&!e.contains(t)&&!t.contains(e)&&!(t.closest&&e.closest&&t.closest('label')===e.closest('label')&&t.closest('label')))continue}}   /* covered by another screen or sheet: not seen */
    const cs=getComputedStyle(e);
    for(const k of ret)if(e.classList&&e.classList.contains(k))out.push('RETIRED | .'+k+' '+nm(e));
    const own=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>1);
    if(light&&!e.closest('.sov,.nln')&&/^(DIV|SECTION|DETAILS|ASIDE|UL)$/.test(e.tagName)&&r.width*r.height>20000){const c=rgb(cs.backgroundColor);if((c.length<4||c[3]>.9)&&lum(c)<.06)out.push('DARK | '+nm(e))}
    if(own){if(e.scrollWidth>e.clientWidth+1&&/hidden|clip/.test(cs.overflowX))out.push('CUT | '+nm(e));if(cs.overflowWrap==='anywhere'||cs.wordBreak==='break-all'||cs.overflowWrap==='break-word'){let br=false;for(const tn of e.childNodes){if(tn.nodeType!==3)continue;const t=tn.textContent,re=/\S{2,}/g;let m;while((m=re.exec(t))&&!br){const rg=document.createRange();rg.setStart(tn,m.index);rg.setEnd(tn,m.index+m[0].length);const rs=[...rg.getClientRects()].filter(x=>x.width>0);if(rs.length>1&&Math.abs(rs[0].top-rs[rs.length-1].top)>2)br=true}}if(br)out.push('CUT | breaks inside a word: '+nm(e))}
     const fg=rgb(cs.color),bg=bgOf(e);if(bg&&fg[3]!==0){const L1=lum(fg),L2=lum(bg),cr=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05),fs=parseFloat(cs.fontSize),big=fs>=24||(fs>=18.7&&+cs.fontWeight>=700);if(cr<(big?3:4.5))out.push('CONTRAST | '+cr.toFixed(1)+':1 '+nm(e))}}
    if(e.tagName==='BUTTON'||(e.classList&&e.classList.contains('btn'))){const c=rgb(cs.backgroundColor);if(c[0]>230&&c[1]>190&&c[2]<80&&(c.length<4||c[3]>.5))yellow+=e.closest('.sgd,.egt')?0:1;
     if(r.height<43.5||r.width<43.5)out.push('SMALL | '+Math.round(r.width)+'x'+Math.round(r.height)+' '+nm(e))}}
   if(yellow>1&&!document.documentElement.classList.contains('tm'))out.push('YELLOW | '+yellow+' yellow buttons');   /* v5.10 (#225 B): with TEAM COLORS on, a yellow team's colour is not the theme's one yellow button (v510tm checks the trim's contrast) */return[...new Set(out)]}},retired);
  const step=async(name,fn,arg)=>{try{await p.evaluate(fn,arg)}catch(e){found.add(tag+' | '+name+' | STEP | '+String(e.message||e).slice(0,80));return}await p.waitForTimeout(300);
   const r=await p.evaluate(l=>window.__sweep(l),theme==='light');for(const x of r)found.add(tag+' | '+name+' | '+x)};
  await step('HOME',()=>window.__pp.ttlShow(true));
  await step('HOME signed out',()=>{const pp=window.__pp;window.__lnkT=pp.LNK.test;pp.LNK.test=1;pp.ttlShow(true)});await p.evaluate(()=>{const pp=window.__pp;pp.LNK.test=window.__lnkT;pp.ttlShow(true)});   /* v5.03 (#219): the 'Sign in' link shows only when sign-in can work (acOk); here it is forced so its contrast is checked */
  for(const k of['lg','pb','help','set'])await step('HOME > '+k.toUpperCase(),k=>{const pp=window.__pp;if(k==='lg'){pp.hmOpen('lg');return}if(k==='pb')pp.hmOpen('help');else pp.ttlShow(true);const b=document.querySelector(k==='pb'?'[data-htp=book]':'#ttl [data-tt="'+k+'"]');if(!b)throw new Error('no '+k);b.click()},k);
  await step('league hub',()=>{const pp=window.__pp;const d=pp.stdDraft('SWEEP',undefined,false);pp.stdNew(d,1);window.__id=pp.S().id;pp.hmPlay(window.__id)});
  /* v5.05 (#222): dark team colours (rust, purple) as team names on the hub, also after a theme switch that does not redraw the screen */
  await step('league hub, dark team colours',()=>{const pp=window.__pp,S=pp.S(),cs=['#9f4928','#7f29ae','#1b2a6b','#5a1010'];(S.teams||[]).forEach((t,i)=>{if(t&&t.col){window.__tc=window.__tc||[];window.__tc[i]=t.col.c;t.col.c=cs[i%4]}});pp.hmPlay(window.__id)});
  await step('league hub, dark team colours, theme switched after drawing',lt=>{const pp=window.__pp;if(!window.ppTheme)return;window.ppTheme.set(lt?'dark':'light');pp.hmPlay(window.__id);window.ppTheme.set(lt?'light':'dark')},theme==='light');
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S();(S.teams||[]).forEach((t,i)=>{if(t&&t.col&&window.__tc&&window.__tc[i])t.col.c=window.__tc[i]});pp.hmPlay(window.__id)});
  await step('HOME with a league',()=>window.__pp.ttlShow(true));
  const gos=await p.evaluate(()=>{window.__pp.hmPlay(window.__id);return[...document.querySelectorAll('#hub [data-go]')].filter(x=>x.offsetParent).map(x=>x.dataset.go)});
  for(const g of gos)await step('hub > '+g,g=>{const pp=window.__pp;pp.hmPlay(window.__id);const b=[...document.querySelectorAll('#hub [data-go]')].find(x=>x.dataset.go===g);if(!b)throw new Error('no '+g);b.click()},g);
  await step('settings',()=>{const pp=window.__pp;pp.hmPlay(window.__id);pp.openSet()});
  await step('SAVES AND CODES',()=>{const pp=window.__pp;pp.saveNow();pp.cgShow('list')});
  await step('how to play',()=>{try{window.__pp.cgShow&&document.getElementById('cg').classList.remove('on')}catch(e){}window.__pp.openHelp()});
  await step('season end',()=>{const pp=window.__pp;pp.hmPlay(window.__id);const S=pp.S();let g=0;while(!S.over&&g++<40)pp.lgSimMine();pp.showSeasonEnd()});
  await step('QUICK PLAY game',async()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();await new Promise(r=>setTimeout(r,400));const G=pp.G();if(G&&G.mode==='kickoff')pp.kickDeep()});
  await p.waitForTimeout(2000);
  await step('CALL A PLAY (BASIC)',async()=>{const pp=window.__pp;for(let i=0;i<40&&pp.G()&&pp.G().mode!=='presnap';i++){if(pp.G().bn)pp.G().bn.left=0;await new Promise(r=>setTimeout(r,120))}localStorage.setItem('pixelPigskin.ofx','BASIC');pp.openCalls()});
  await step('play info',()=>{const b=document.querySelector('#pcs .dci');if(!b)throw new Error('no (i)');b.click()});
  /* v5.10 (#225 B): TEAM COLORS ON with four sample teams (dark pair, light pair, clashing pair, normal), at 844 in every theme */
  if(vp.width===844)for(const[tn,tc]of[['navy/maroon',{c:'#14213d',d:'#5a1010'}],['yellow/white',{c:'#ffe600',d:'#ffffff'}],['red/green',{c:'#d00000',d:'#00a000'}],['normal',{c:'#1f6feb',d:'#f0f0f0'}]]){
   await p.evaluate(tc=>{const pp=window.__pp;try{pp.gameReset&&pp.gameReset()}catch(e){}localStorage.setItem('pixelPigskin.teamcol','{"v":1,"on":1}');pp.TM.over=tc},tc);
   await step('TEAM COLORS '+tn+': HOME',()=>window.__pp.ttlShow(true));
   await step('TEAM COLORS '+tn+': league hub',()=>window.__pp.hmPlay(window.__id));
   await step('TEAM COLORS '+tn+': settings',()=>{const pp=window.__pp;pp.hmPlay(window.__id);pp.openSet()})}
  await c.close()}
 await b.close();
 const all=[...found].sort();if(BASE){fs.writeFileSync(KF,'# kit-sweep known findings (v4.76 baseline). Delete a line when it is fixed; the cleanup sweep (#172) burns these down.\n'+all.join('\n')+'\n');console.log('BASELINE: '+all.length+' findings written to kit-sweep-known.txt');process.exit(0)}
 const nw=all.filter(x=>!known.has(x)),gone=[...known].filter(x=>!found.has(x));
 const by={};for(const x of all){const k=x.split(' | ')[2];by[k]=(by[k]||0)+1}
 for(const x of nw)console.log('FAIL NEW '+x);
 console.log('kit-sweep: '+all.length+' findings ('+Object.entries(by).map(([k,v])=>k+' '+v).join(', ')+'); '+(all.length-nw.length)+' known, '+nw.length+' new; '+gone.length+' known lines now fixed (delete them from kit-sweep-known.txt)');
 console.log(nw.length?nw.length+' NEW FINDINGS: FAILED':'KIT SWEEP OK (no new findings)');process.exit(nw.length?1:0)})().catch(e=>{console.log('FAIL kit-sweep: '+e.message);process.exit(1)});
