/* v3.57 (Dec 11, 2026) SETTINGS MADE FRIENDLY + LEAGUE SCREENS + COACH MODE + MENU BUTTON.
   usage: OLD=/path/to/v3.56/index.html NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v357.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const NEW='file:///home/claude/pp/index.html',OLD=process.env.OLD?'file://'+process.env.OLD:null;
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[7-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[7-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.57 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H,url,style)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(st=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',st||'coach')}catch(e){}},style);
  await p.goto(url||NEW);await p.waitForFunction(()=>window.__pp);await sleep(200);return{p,ctx,errs}};
 const league=p=>p.evaluate(async()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='new';pp.renderHome();await new Promise(r=>setTimeout(r,300));[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='START LEAGUE').click();await new Promise(r=>setTimeout(r,2500))});
const WANT={game:[],disp:[],dev:['THIS DEVICE','HELP IMPROVE THE GAME','HELP AND SHARING'],lg:["THIS LEAGUE'S GAMES",'TEAMS',"THIS LEAGUE'S SAVE"]};   /* v4.38: categories on a rail; PLAY and SCREEN are one plain list each, DEVICE has its two small headings */
 /* 1 settings groups, one-line descriptions, toggles */
 {const {p,ctx,errs}=await page(390,844);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,o={};for(const t of ['game','disp','dev','lg']){pp.hsSetTab(t);await new Promise(r=>setTimeout(r,200));const g=document.getElementById('gset');
   o[t]={groups:[...g.querySelectorAll('.stc')].map(c=>c.dataset.sg),over:[...g.querySelectorAll('.stc .stw:not(.acw) .spdn:not(.stfull):not(.lvwhat)')]   /* v3.71: the level's plain-words sentence is meant to be read in full */.filter(d=>d.scrollWidth>d.clientWidth+1||d.getClientRects().length>1).map(d=>d.textContent),
    tae:/Takes effect at once/i.test(g.textContent),per:/saved on this phone only/i.test(g.textContent),saved:/Saved on this device\./.test(g.textContent),
    seg2:[...g.querySelectorAll('.stw .row')].filter(r=>{const bs=[...r.querySelectorAll('button:not(.stI)')].filter(x=>x.getBoundingClientRect().width);return bs.length===2&&bs.every(x=>/^(ON|OFF)$/.test(x.textContent.replace(/[^A-Z]/g,'')))}).length,
    tg:[...g.querySelectorAll('.tgl')].filter(x=>x.closest('.stw')&&getComputedStyle(x.closest('.stw')).display!=='none').map(x=>Math.round(x.getBoundingClientRect().height)),   /* v4.31: rows hidden by PRESENTATION FULL are skipped */
    caps:[...g.querySelectorAll('.stl')].map(x=>x.textContent).filter(x=>/[A-Z]{2,}/.test(x.replace(/\b(AI|MENU|PIXEL|STADIUM|QB)\b/g,''))),
    order:(()=>{const row=g.querySelector('[data-hs="del"]');if(!row)return null;const bs=[...row.parentNode.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width);return{last:bs[bs.length-1]===row,red:row.classList.contains('dgr')}})()}}
   pp.hsSetTab('lg');await new Promise(r=>setTimeout(r,150));document.querySelector('#gset [data-hs="del"]').click();await new Promise(r=>setTimeout(r,150));o.sure=/SURE\? DELETE/.test(document.getElementById('gset').textContent)&&!!pp.S();
   return o});
  for(const t of ['game','disp','dev','lg'])ok(JSON.stringify(r[t].groups.filter(g=>WANT[t].includes(g)))===JSON.stringify(WANT[t]),'1: '+t+' groups in order '+JSON.stringify(r[t].groups));
  ok(['game','disp','dev','lg'].every(t=>!r[t].over.length),'2: no row description longer than one line at 390 wide '+JSON.stringify(['game','disp','dev','lg'].map(t=>r[t].over)));
  ok(['game','disp','dev','lg'].every(t=>!r[t].tae&&!r[t].per),'3: no "Takes effect at once." and no per-tab "saved on this phone only"');
  ok(r.game.saved&&r.disp.saved&&r.dev.saved,'4: "Saved on this device." once at the bottom');
  ok(['game','disp','dev','lg'].every(t=>r[t].seg2===0)&&r.game.tg.length>=3&&['game','disp','dev'].every(t=>r[t].tg.every(h=>h>=44)),'5: OFF/ON rows are switches at least 44 px tall '+JSON.stringify(['game','disp','dev','lg'].map(t=>r[t].tg)));
  ok(['game','disp','dev','lg'].every(t=>!r[t].caps.length),'6: row labels in sentence case '+JSON.stringify(['game','disp','dev','lg'].map(t=>r[t].caps)));
  ok(r.lg.order&&r.lg.order.last&&r.lg.order.red&&r.sure,'7: league settings: DELETE last, in red, with its confirm');
  ok(!errs.length,'8: no page errors '+errs.slice(0,1));await ctx.close()}
 /* 2 every OFF/ON switch writes what the old buttons wrote (same keys, same values) */
 if(OLD){const diff=async(url,useTgl)=>{const {p,ctx}=await page(390,844,url);await league(p);
   const r=await p.evaluate(async useTgl=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t)),out={};const snap=()=>Object.assign({},localStorage);
    for(const t of ['game','disp','dev','lg']){pp.hsSetTab(t);await W(150);
     const keys=[...document.querySelectorAll('#gset .stw')].map(w=>{const c=w.querySelector('[data-dcs],[data-v24],[data-dt],[data-hlo],[data-rta],[data-sq],[data-pv],[data-af],[data-snd],[data-bz],[data-up],[data-zl],[data-ag],[data-rl]');if(!c)return null;const a=[...c.attributes].find(x=>x.name.startsWith('data-'));return a.name+(a.name==='data-v24'?':'+a.value.replace(/\d$/,''):'')}).filter(Boolean);
     for(const k of keys){const [an,pre]=k.split(':');const find=()=>[...document.querySelectorAll('#gset ['+an+']')].filter(x=>!pre||x.getAttribute(an).startsWith(pre));
      const bs=find();if(bs.length!==2)continue;const sel=bs.find(x=>!x.classList.contains('alt'));const other=bs.find(x=>x!==sel);if(!sel||!other)continue;
      const a=snap();if(useTgl){const tg=other.closest('.stw').querySelector('.tgl');if(!tg){out[k]='NOTGL';continue}tg.click()}else other.click();await W(200);const z=snap(),d={};for(const q in z)if(z[q]!==a[q])d[q]=z[q];for(const q in a)if(!(q in z))d[q]=null;
      delete d['pixelPigskin.usg'];delete d['pixelPigskin.errs'];for(const q in d)if(/^pixelPigskin\.(sv|slot|s\.|bak|idx|lg)/.test(q)||/^pp_slot/.test(q))delete d[q];out[k]=JSON.stringify(d)}}
    return out},useTgl);await ctx.close();return r};
  const a=await diff(NEW,true),o=await diff(OLD,false),bad=Object.keys(o).filter(k=>a[k]!==o[k]);
  ok(Object.keys(o).length>=12&&!bad.length,'9: '+Object.keys(o).length+' switches save the same as v3.56 '+JSON.stringify(bad.map(k=>[k,a[k],o[k]])))}
 /* 3 play styles: CASUAL shows the same settings as before; empty groups hidden */
 if(OLD){const set=async(url,st)=>{const {p,ctx}=await page(390,844,url,st);await league(p);const r=await p.evaluate(async()=>{const pp=window.__pp,s=new Set();for(const t of ['game','disp','dev','lg']){pp.hsSetTab(t);await new Promise(r=>setTimeout(r,150));
   document.querySelectorAll('#gset .stw').forEach(w=>{const c=[...w.querySelectorAll('button,input,select')].find(x=>[...x.attributes].some(y=>y.name.startsWith('data-')&&y.name!=='data-first'));if(!c)return;const a=[...c.attributes].find(x=>x.name.startsWith('data-')&&x.name!=='data-first');if(a){const k=a.name+(a.name==='data-v24'?a.value.replace(/\d$/,''):'');if(k!=='data-rec')s.add(k)}})}   /* v3.61: COLLECT PLAY DATA is an owner tool now */
   const empty=[...document.querySelectorAll('#gset .stc')].filter(c=>!c.querySelector('.stw,.row,.stk')).length;return{k:[...s].sort(),empty}});await ctx.close();return r};
  for(const st of ['casual','coach']){const a=await set(NEW,st),o=await set(OLD,st);ok(JSON.stringify(a.k)===JSON.stringify(o.k)&&!a.empty,'10: '+st.toUpperCase()+': the same settings show as in v3.56 ('+a.k.length+'), no empty group'+(JSON.stringify(a.k)===JSON.stringify(o.k)?'':' new '+a.k+' old '+o.k))}}
 /* 4 standings rule + CONF; bracket codes at 390x844; tabs one row */
 {const {p,ctx}=await page(390,844);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));let g=0;while(!pp.S().over&&g++<60)pp.lgSimMine();pp.lgOpenStand(true);await W(300);
   const st=document.getElementById('stand'),note=(st.querySelector('.str')||{}).textContent||'';const tabs=st.querySelector('.stbare>.seg'),tb=[...tabs.querySelectorAll('.sb')].map(x=>Math.round(x.getBoundingClientRect().top));
   st.querySelector('[data-st="po"]').click();await W(250);const pb=st.querySelector('[data-st="pvb"]');if(pb)pb.click();await W(400);
   const labs=[...document.querySelectorAll('#stand .bdt')].filter(x=>x.getBoundingClientRect().width).map(x=>{const n=x.querySelector('.bdnm'),a=x.querySelector('.bdab');const vis=e=>e&&getComputedStyle(e).display!=='none';return vis(a)?a.textContent:vis(n)?(n.scrollWidth>n.clientWidth+1?n.textContent+'...':n.textContent):''}).filter(Boolean);
   return{note,rows:new Set(tb).size,labs}});
  ok(/Ranked by (overall|conference) record/.test(r.note),'11: the standings say their order rule: "'+r.note+'"');
  ok(r.rows===1,'12: the standings tabs are one row at 390 wide');
  ok(r.labs.length>=4&&r.labs.every(x=>!/\.\.\.|…/.test(x)),'13: bracket at 390x844: no "..." in team labels '+JSON.stringify(r.labs.slice(0,8)));await ctx.close()}
 /* 4b college: ordered by conference record, CONF on screen */
 {const {p,ctx}=await page(390,844);const r=await p.evaluate(async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('COLT','COL'),1);let g=0;while(!pp.S().over&&g++<60)pp.lgSimMine();pp.lgOpenStand(true);await new Promise(r=>setTimeout(r,300));
   const L=pp.LG(),T=document.querySelector('#stand .sdc table'),rows=[...T.querySelectorAll('tbody tr')],ccf=T.querySelector('th.ccf');const vis=ccf&&getComputedStyle(ccf).display!=='none';
   const cw=rows.map(r=>r.querySelector('td.ccf').textContent.split('-').map(Number)).map(([w,l])=>w/(w+l||1));let sorted=true;for(let i=1;i<cw.length;i++)if(cw[i]>cw[i-1]+1e-9)sorted=false;
   return{vis,sorted,note:(document.querySelector('#stand .str')||{}).textContent}});
  ok(r.vis&&r.sorted&&/conference record/.test(r.note),'14: college: CONF column on screen, the table follows conference record '+JSON.stringify(r));await ctx.close()}
 /* 5 stats: HISTORY real record, PLAYERS after a played game, sentence case; owner buttons hidden */
 {const {p,ctx}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S(),W=t=>new Promise(r=>setTimeout(r,t));
   for(let i=0;i<3;i++)pp.lgSimMine();const L=pp.LG()||pp.stdView(S),me=S.std?S.stm|0:L.me,rr=L.rec[me],real=rr.w+'-'+rr.l+(rr.t?'-'+rr.t:'');
   pp.glOpen();pp.glSetTab("players");pp.glRender();await W(200);const e=document.getElementById('gl');const pl=e?e.innerText:'';
   pp.glSetTab("history");pp.glRender();await W(100);const hi=document.getElementById('gl').innerText;pp.glSetTab("games");pp.glRender();const gm=document.getElementById('gl').innerHTML;
   return{real,pl,hi:hi.slice(0,600),cl:/CLEAR GAME LOG|COPY LOG/.test(gm),cs:/COPY STATS/.test(gm)}});
  ok(/No (player stats|games logged) yet/.test(r.pl)&&!/NONE YET|NO GAMES/.test(r.pl),'15: PLAYERS empty message in sentence case');
  ok(new RegExp(r.real.replace(/-/g,'\\-')).test(r.hi)&&/IN PROGRESS|In progress/i.test(r.hi),'16: HISTORY shows the real season record '+r.real+' '+JSON.stringify(r.hi).slice(0,300));
  ok(!r.cl,'17: COPY LOG and CLEAR GAME LOG only with the developer switch (v3.61: COPY STATS too)');await ctx.close()}
 /* 6 customize: no hex codes; league-wide buttons ask first; header one line */
 {const {p,ctx}=await page(390,844);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=t=>new Promise(r=>setTimeout(r,t));pp.openMenu();pp.HOME.tab='cz';pp.renderHome();await W(300);
   const t=document.getElementById('mbody').innerText;const hex=/#[0-9A-F]{6}/i.test([...document.querySelectorAll('#mbody .czsw')].map(x=>x.textContent).join(' '));
   const tabs=[...document.querySelectorAll('#mbody button')].map(x=>x.textContent.trim());const lgb=[...document.querySelectorAll('#mbody button')].find(x=>/^LEAGUE$/.test(x.textContent.trim()));if(lgb){lgb.click();await W(300)}
   const before=pp.LG().teams.map(x=>x.name).join();const rn=document.querySelector('#mbody [data-cz="allnames"]');if(!rn)return{hex,nob:1,tabs};rn.click();await W(200);
   const ask=document.querySelector('#mbody .czsure'),q=ask?ask.textContent:'',same=pp.LG().teams.map(x=>x.name).join()===before;document.querySelector('#mbody .czsure [data-cz="czno"]').click();await W(200);
   return{hex,q,same,still:pp.LG().teams.map(x=>x.name).join()===before}});
  ok(!r.hex,'18: no hex codes on the customize screen');
  ok(/Change all \d+ teams' names\? This can't be undone\./.test(r.q||'')&&r.same&&r.still,'19: RANDOM TEAM NAMES asks first; NO leaves the names '+JSON.stringify(r).slice(0,200));
  const hd=await p.evaluate(()=>{window.__pp.renderHub&&window.__pp.renderHub();const s=document.querySelector('#top .ttl small,#top small');return s?{t:s.textContent,lines:s.getClientRects().length,h:Math.round(s.getBoundingClientRect().height)}:null});
  ok(hd&&/Week \d+ of \d+ · \d+-\d+/i.test(hd.t)&&hd.h<26,'20: header "Week 1 of 7 · 0-0" on one line upright '+JSON.stringify(hd));await ctx.close()}
 /* 7 call your defense at 844x390 */
 {const {p,ctx,errs}=await page(844,390);
  const r=await p.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.S().dfx='basic';pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
   pp.G().me=0;pp.G().op=7;pp.setDefcall(true);pp.dcAsk(70);await new Promise(r=>setTimeout(r,300));const e=document.getElementById('dcs'),bar=e.querySelector('.dcbar').getBoundingClientRect();
   const cards=[...e.querySelectorAll('.dcc:not(.dca)')].map(c=>{const q=c.getBoundingClientRect();return{t:Math.round(q.top),b:Math.round(q.bottom),hint:(c.querySelector('.dch')||{}).textContent,sug:c.classList.contains('sug')}});
   const full=[...e.querySelectorAll('.dcc')].map(c=>c.getBoundingClientRect()).filter(q=>q.top>=0&&q.bottom<=bar.top).length;   /* v3.59: the AUTO card counts */
   pp.S().dfx='advanced';pp.dcAsk(70);await new Promise(r=>setTimeout(r,200));const all=[...document.querySelectorAll('#dcs .dcc:not(.dca) .dch')].map(x=>x.textContent);
   return{sit:(e.querySelector('.dcsit')||{}).textContent,full,hints:cards.map(c=>c.hint),sug:cards.filter(c=>c.sug).length,all,note:(e.querySelector('.dcnote')||{}).textContent}});
  ok(/^(1st & 10 )?at your 30 · down 0-7 /.test(r.sit||'')&&/Q\d \d+:\d\d/.test(r.sit),'21: situation line: "'+r.sit+'"');
  ok(r.full>=3,'22: three big cards fully visible without scrolling (v4.54: playbook-size cards, 3 across) ('+r.full+')');
  ok(new Set(r.hints).size===r.hints.length&&new Set(r.all).size===r.all.length,'23: no two cards share a hint (basic '+r.hints.length+', advanced '+r.all.length+')');
  ok(r.sug<=1&&/call it once/i.test(r.note),'24: one SUGGESTED card in COACH; "You call it once" line');
  ok(!errs.length,'25: no page errors '+errs.slice(0,1));await ctx.close()}
 /* 8 MENU button */
 for(const [W,H] of [[844,390],[667,375],[1180,820]]){const m=async url=>{const {p,ctx}=await page(W,H,url);const r=await p.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('AUTOC',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await new Promise(r=>setTimeout(r,300));
   const m=document.getElementById('bMenu'),q=m.getBoundingClientRect(),cs=getComputedStyle(m),c=document.getElementById('c').getBoundingClientRect(),gh=document.getElementById('gh').getBoundingClientRect(),ch=document.getElementById('ghc1').getBoundingClientRect();
   return{w:q.width,h:q.height,l:q.left,bd:parseFloat(cs.borderTopWidth),cw:Math.round(c.width),ch:Math.round(c.height),gh:Math.round(gh.height),gap:Math.round(ch.left-q.right),icon:getComputedStyle(m,'::before').content!=='none'}});await ctx.close();return r};
  const a=await m(NEW),o=OLD?await m(OLD):null;
  ok(a.w>=56&&a.h>=44&&a.bd>=2&&a.icon&&a.gap>=6,'26: '+W+'x'+H+' MENU '+Math.round(a.w)+'x'+Math.round(a.h)+' with an outline and icon, '+a.gap+' px before the chips');
  ok(!o||(a.cw>=o.cw&&a.ch>=o.ch&&a.gh-o.gh<=8),'27: '+W+'x'+H+' the field does not shrink ('+a.cw+'x'+a.ch+(o?' vs '+o.cw+'x'+o.ch:'')+'), bar grew '+(o?a.gh-o.gh:0)+' px')}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
