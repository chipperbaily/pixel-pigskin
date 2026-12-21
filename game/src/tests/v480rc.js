/* v4.80 (#183): the misses from Main's v4.79 release check, one check each so they can't come back (claude/pixel-pigskin-release-check-v479.md).
   1 iPad season-end title keeps its size, HOME clear of the recap; 2 STANDINGS view switch is the kit tab; 3 ADVANCED SUGGESTED uses the PLAY CARD;
   4 SUGGESTED tag and (i) clear of the play drawing; 5 play info buttons clear of the picture; 6 one 'Written by AI' wording, regular font;
   7 same-city teams get nickname codes; 8 HOME card says Champions after a title; 9 leaving HOME's QUICK GAME returns to HOME;
   10 upright HOME's HOW TO PLAY has room; 11 UPGRADES (i) beside the credits line; 12 HOME does not fade in; plus the LEAVE confirm shows alone. */
const {chromium}=require('playwright');const URL='file:///home/claude/pp/index.html';let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const ov=(a,b)=>a&&b&&a.right>b.left+1&&a.left<b.right-1&&a.bottom>b.top+1&&a.top<b.bottom-1;
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const errs=[];
 const page=async(vp,style,theme)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(o=>{if(!sessionStorage.getItem('x')){localStorage.clear();sessionStorage.setItem('x',1)}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',o.s);if(o.t)localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:o.t}));window.__TITLE=1},{s:style,t:theme});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);return p};
 const toSnap=p=>p.evaluate(async()=>{const pp=window.__pp;for(let i=0;i<100;i++){const G=pp.G();if(G&&G.mode==='presnap')return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;await new Promise(r=>setTimeout(r,100))}return false});
 /* 1: iPad season end */
 {const p=await page({width:1180,height:820},'coach');const r=await p.evaluate(async()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);const S=pp.S();let g=0;while(!S.over&&g++<60)pp.lgSimMine();pp.showSeasonEnd();await new Promise(r=>setTimeout(r,400));
   const h=document.querySelector('#season>h1'),home=[...document.querySelectorAll('#season button')].find(b=>/HOME/.test(b.textContent)),rc=document.querySelector('#season .rcpc');const R=e=>e&&e.getBoundingClientRect().toJSON();return{f:parseFloat(getComputedStyle(h).fontSize),home:R(home),rc:R(rc),w:document.querySelector('#season .rcpw')&&{t:document.querySelector('#season .rcpw').textContent,ff:getComputedStyle(document.querySelector('#season .rcpw')).fontFamily}}});
  ok(r.f>=20,'1: iPad season-end title keeps a real size ('+r.f+' px; it shrank to 10)');ok(!ov(r.home,r.rc),'1: HOME clear of the SEASON RECAP box');
  ok(!r.w||(!/press|start/i.test(r.w.ff)&&(r.w.t===''||r.w.t==='Written by AI from the stats'||r.w.t==='Offline recap')),'6: the recap label is regular font, one wording ('+JSON.stringify(r.w)+')');
  /* 8: HOME card after the title */
  const h8=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=S.lg||S.std&&S.lg;const i=pp.hsInfo?pp.hsInfo({id:S.id}):null;return{over:S.over,champ:L&&L.champ,me:L&&L.me,i}}).catch(e=>({err:e.message}));
  const card=await p.evaluate(()=>{window.__pp.ttlShow(true);const e=document.querySelector('#ttl .hsk');return e?e.textContent:''});
  ok(!/Playoffs/.test(card)||/Champions|Season complete/.test(card),'8: after the season the HOME card says Champions or Season complete, not Playoffs ('+card.replace(/\s+/g,' ').slice(0,80)+')');
  /* 2: STANDINGS view switch */
  const s2=await p.evaluate(async()=>{const pp=window.__pp;pp.ttlHide&&pp.ttlHide();pp.hmPlay(pp.S().id);const b=[...document.querySelectorAll('#hub [data-go]')].find(x=>x.dataset.go==='stand'||/STAND/.test(x.textContent));if(b)b.click();await new Promise(r=>setTimeout(r,200));
   const segs=[...document.querySelectorAll('.screen.on .seg')].filter(e=>e.offsetParent);return segs.map(s=>{const on=s.querySelector('button.on')||s.querySelector('button');const cs=getComputedStyle(on),bf=getComputedStyle(on,'::before');return{bg:cs.backgroundColor,before:bf.content}})});
  ok(s2.every(x=>!/rgb\(255, 2[0-9]{2}, 0\)/.test(x.bg)&&(x.before==='none'||x.before==='normal')),'2: every view switch (.seg) is the kit tab: no yellow, no check mark '+JSON.stringify(s2).slice(0,160));
  await p.context().close()}
 /* 3, 4, 5: the call sheet and the play info at 844x390, COACH */
 {const p=await page({width:844,height:390},'coach');await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});ok(await toSnap(p),'3: a QUICK GAME reaches a snap');
  const r3=await p.evaluate(async()=>{const pp=window.__pp;pp.ofxSet('ADVANCED');pp.openCalls();await new Promise(r=>setTimeout(r,250));return{old:!!document.querySelector('#pcs .sugl, #pcs .sg canvas[width="100"]'),big:document.querySelectorAll('#pcs .ofsug .pcb').length}});
  ok(!r3.old&&r3.big>=1,'3: ADVANCED SUGGESTED uses the PLAY CARD ('+r3.big+' cards, old small cards '+r3.old+')');
  const r4=await p.evaluate(async()=>{const pp=window.__pp;pp.closeCalls();pp.ofxSet('BASIC');pp.openCalls();await new Promise(r=>setTimeout(r,300));const bad=[];
   document.querySelectorAll('#pcs .pcb').forEach(b=>{const cv=b.querySelector('canvas');if(!cv)return;const C=cv.getBoundingClientRect();const t=b.querySelector('.pcsgt');const i=b.parentElement&&b.parentElement.querySelector(':scope>.ofi');
    for(const e of[t,i])if(e){const R=e.getBoundingClientRect();if(R.right>C.left+1&&R.left<C.right-1&&R.bottom>C.top+1&&R.top<C.bottom-1)bad.push(e.className)}});return{bad,n:document.querySelectorAll('#pcs .pcb').length}});
  ok(r4.n>0&&!r4.bad.length,'4: no SUGGESTED tag or (i) over a play drawing ('+r4.n+' cards, over: '+r4.bad.join(',')+')');
  const r5=await p.evaluate(async()=>{document.querySelector('#pcs [data-ofi]').click();await new Promise(r=>setTimeout(r,300));const cv=document.querySelector('.dcip .pdwpic canvas'),a=document.querySelector('.dcip .pdwa');const C=cv.getBoundingClientRect(),A=a.getBoundingClientRect();return{over:C.bottom>A.top+1,cv:[C.top|0,C.bottom|0],bar:[A.top|0,A.bottom|0]}});
  ok(!r5.over,'5: the play info button row is below the picture ('+JSON.stringify(r5)+')');
  /* the LEAVE confirm alone; 9: back to HOME */
  await p.evaluate(()=>{document.querySelectorAll('.dcip').forEach(x=>x.remove());window.__pp.closeCalls()});
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);document.querySelector('#bMenu').click()}).catch(()=>{});
  await p.waitForTimeout(200);
  await p.evaluate(()=>{window.__pp.ttlHide&&window.__pp.ttlHide()}).catch(()=>{});
  await p.close().catch(()=>{});await p.context().close()}
 {const p=await page({width:844,height:390},'standard');await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.ttlShow(true)});await p.waitForTimeout(300);
  await p.evaluate(()=>[...document.querySelectorAll('[data-tt="qp"]')].find(x=>x.offsetParent).click());ok(await toSnap(p),'9: HOME QUICK GAME reaches a snap');
  await p.click('#bMenu');await p.click('#gpz [data-pz=leave]');await p.waitForTimeout(150);
  const alone=await p.evaluate(()=>getComputedStyle(document.getElementById('gpz')).visibility);ok(alone==='hidden','LEAVE confirm shows alone (pause sheet under it: '+alone+')');
  await p.click('[data-xp=yes]');await p.waitForTimeout(400);
  const h9=await p.evaluate(()=>{const t=document.getElementById('ttl');return!!t&&t.classList.contains('on')&&getComputedStyle(t).display!=='none'});ok(h9,'9: leaving a QUICK GAME started from HOME lands on HOME');
  const a12=await p.evaluate(()=>getComputedStyle(document.getElementById('ttl')).animationName);ok(a12==='none','12: HOME has no fade-in ('+a12+')');
  /* 7 */
  const ab=await p.evaluate(()=>{const pp=window.__pp;return pp.abPair?[pp.abPair('Timber Crows','Timber Foxes'),pp.abPair('River Kings','Cedar Wolves')]:null});
  ok(ab&&ab[0][0]==='CRO'&&ab[0][1]==='FOX'&&ab[1][0]==='RIV'&&ab[1][1]==='CED','7: same-city teams show nickname codes '+JSON.stringify(ab));
  /* 11: UPGRADES (i) */
  const r11=await p.evaluate(async()=>{const pp=window.__pp;pp.ttlHide&&pp.ttlHide();localStorage.setItem('pixelPigskin.style','coach');pp.hmPlay(pp.S().id);const b=[...document.querySelectorAll('#hub [data-go]')].find(x=>x.dataset.go==='up');if(b)b.click();await new Promise(r=>setTimeout(r,250));
   const l=document.querySelector('.hbri>.row>.hbcr'),i=document.querySelector('.hbri>.row>.stI');if(!l||!i)return null;const L=l.getBoundingClientRect(),I=i.getBoundingClientRect();if(!L.width)return null;   /* UPGRADES on AUTO shows the coach card instead */return{same:!I.width||(I.top<L.bottom&&I.bottom>L.top),L:[L.left|0,L.top|0,L.width|0,L.height|0],I:[I.left|0,I.top|0,I.width|0,I.height|0],fw:getComputedStyle(l.parentElement).flexWrap,pw:l.parentElement.getBoundingClientRect().width|0}});
  ok(!r11||r11.same,'11: UPGRADES (i) sits beside the credits line '+JSON.stringify(r11));
  await p.context().close()}
 /* 10: upright HOME */
 {const p=await page({width:375,height:812},'standard');await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.ttlShow(true)});await p.waitForTimeout(300);
  const r10=await p.evaluate(()=>{const b=document.querySelector('#ttl [data-tt="help"]');if(!b)return null;const B=b.getBoundingClientRect(),rg=document.createRange();rg.selectNodeContents(b);const T=rg.getBoundingClientRect();return{l:T.left-B.left,r:B.right-T.right}});
  ok(r10&&r10.l>=2&&r10.r>=2,'10: upright HOME: HOW TO PLAY fits inside its button (v5.37 #310: the v4.58 HOME row of four is 94 px a button at 375 wide, so 2 px, was 4) '+JSON.stringify(r10));
  await p.context().close()}
 /* v4.82 (#187): CASUAL halftime has no TRY tip; highlights hide the game buttons and the possession label */
 {const p=await page({width:844,height:390},'casual');await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await toSnap(p);
  const h=await p.evaluate(async()=>{const pp=window.__pp;try{pp.engEmit?pp.engEmit('HALF',{tnl:'Plan line. TRY: play-action.',tryl:'TRY: play-action when the linebackers crowd.',cont:()=>{}}):pp.showHalf()}catch(e){pp.showHalf()}await new Promise(r=>setTimeout(r,300));const e=document.getElementById('half');return e?e.textContent:''});
  ok(!/TRY:/i.test(h),'187-1: CASUAL halftime shows no TRY tip ('+h.replace(/\s+/g,' ').slice(0,90)+')');
  ok(/HALFTIME/.test(h)&&/START 2ND HALF/.test(h)&&!/TEAM STATS|DRIVES \/ PLAYS|SIMULATED|RECEIVING|Q1/i.test(h),'193: CASUAL halftime is simple: HALFTIME and START 2ND HALF, no box score, TEAM STATS, DRIVES or simulated note ('+h.replace(/\s+/g,' ').slice(0,120)+')');
  await p.evaluate(()=>{document.getElementById('half')&&document.getElementById('half').classList.remove('on')});
  const g=await p.evaluate(async()=>{const e=document.createElement('div');e.id='hlov';e.className='hlov on';document.getElementById('app').appendChild(e);await new Promise(r=>setTimeout(r,100));const v=id=>{const x=document.getElementById(id);return x?getComputedStyle(x).display:'none'};const o={play:v('bPlay'),chk:v('bChk'),dd:v('ghdd')};e.remove();return o});
  ok(g.play==='none'&&g.chk==='none'&&g.dd==='none','187-2: during HIGHLIGHTS no PLAY CALL, CHECK or possession label '+JSON.stringify(g));
  await p.context().close()}
 /* v4.83 (#192 1-5): the v4.82 walk misses */
 {const p=await page({width:844,height:390},'coach');await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.ttlShow(true)});await p.waitForTimeout(400);
  const r1=await p.evaluate(()=>{const s=document.querySelector('#ttl .hsk small'),q=document.querySelector('#ttl .hsqg');s.textContent='Pixel league 2 · Champions · 4-3 · a long league line';const cs=getComputedStyle(s);return{r:s.getBoundingClientRect().right,q:q.getBoundingClientRect().left,clip:cs.overflow==='hidden'||s.scrollWidth<=s.clientWidth}});
  ok(r1.r<=r1.q&&r1.clip,'192-1: a long HOME card league line stays clear of QUICK GAME '+JSON.stringify(r1));
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S();S.over='champ';if(S.lg&&S.lg.champ==null)S.lg.champ=S.lg.me;pp.ttlHide();pp.lgSeasonEnd()});await p.waitForTimeout(300);await p.click('#bSeaHome');await p.waitForTimeout(400);
  await p.evaluate(()=>[...document.querySelectorAll('[data-tt="qp"]')].find(x=>x.offsetParent).click());const s2=await toSnap(p);
  await p.click('#bMenu');await p.click('#gpz [data-pz=leave]');await p.click('[data-xp=yes]');await p.waitForTimeout(400);
  ok(s2&&await p.evaluate(()=>document.getElementById('ttl').classList.contains('on')),'192-2: after season end, HOME > QUICK GAME > LEAVE returns to HOME');
  await p.evaluate(()=>{const pp=window.__pp;pp.ttlHide();pp.xhQuick()});await toSnap(p);await p.evaluate(()=>window.__pp.dcAsk(()=>{}));await p.waitForTimeout(400);
  const r3=await p.evaluate(()=>[...document.querySelectorAll('#dcs .btn.dcc')].slice(0,4).map(b=>{const pc=b.querySelector('.dcpic'),sv=pc&&pc.querySelector('svg');return pc&&sv?{card:Math.round(b.getBoundingClientRect().width),pic:Math.round(pc.getBoundingClientRect().width),bg:getComputedStyle(pc).backgroundColor,ov:getComputedStyle(sv).overflow}:null}));
  ok(r3.length&&r3.every(x=>x&&x.pic>=x.card-14&&x.bg==='rgb(46, 125, 50)'&&x.ov==='visible'),'192-3: defense pick pictures fill the card (field green, no cream bars) '+JSON.stringify(r3[0]));
  await p.evaluate(()=>{const b=document.querySelector('#dcs .btn.dcc:nth-child(2)');window.__pp.dciOpen('c2',b)});await p.waitForTimeout(300);
  const r4=await p.evaluate(()=>{const e=document.getElementById('dcip');if(!e)return null;const h=e.querySelector('.dcit h3');return{chips:e.querySelectorAll('.dctg').length,also:e.querySelectorAll('.dcak').length,font:h?getComputedStyle(h).fontFamily:'',w:h?getComputedStyle(h).fontWeight:''}});
  ok(r4&&r4.chips===1&&r4.also<=1&&/Atk/.test(r4.font)&&+r4.w>=700,'192-4: defense info: chips once, plain bold heads '+JSON.stringify(r4));
  await p.evaluate(()=>{window.__pp.dciClose()});
  await p.context().close()}
 {const p=await page({width:844,height:390},'coach');await p.evaluate(()=>{const pp=window.__pp;const d=pp.stdDraft('A',undefined,false);pp.stdNew(d,1);pp.openSet();pp.hsSetTab('call')});await p.waitForTimeout(400);
  const r5=await p.evaluate(()=>[...document.querySelectorAll('.setw .crow>.stl')].filter(l=>l.offsetParent).map(l=>{const lh=parseFloat(getComputedStyle(l).lineHeight)||20;return{t:l.textContent.trim(),w:Math.round(l.getBoundingClientRect().width),lines:Math.round(l.getBoundingClientRect().height/lh)}}));
  ok(r5.length>2&&r5.every(x=>x.w>=140&&x.lines<=1),'192-5: SETTINGS > PLAY CALLING labels on one line at 844x390 '+JSON.stringify(r5.slice(0,3)));
  await p.context().close()}
 ok(errs.length===0,'no page errors '+errs.slice(0,3).join('|'));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crash '+e.stack);process.exit(1)});
