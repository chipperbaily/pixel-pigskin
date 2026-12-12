/* v3.56 (Dec 11, 2026) POLISH PASS 3: designer sizes on phones, season-end HOME, milestone toast, FULL Draft day card, exhibition picker, small fixes.
   usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v356.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));const NEW='file:///home/claude/pp/index.html';
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:5[6-9]|[6-9]\d))"/.test(html)&&/pp-v1(2[6-9]|[3-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.56 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H)=>{const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')}catch(e){}});
  await p.goto(NEW);await p.waitForFunction(()=>window.__pp);await sleep(250);return{p,ctx,errs}};
 const league=p=>p.evaluate(async()=>{const pp=window.__pp;pp.openMenu();pp.HOME.tab='new';pp.renderHome();await new Promise(r=>setTimeout(r,300));const x=[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='START LEAGUE');if(x)x.click();await new Promise(r=>setTimeout(r,2500))});
 /* 1 designer sizes; set a route, change depth, preview */
 for(const [W,H] of [[844,390],[667,375]]){const {p,ctx,errs}=await page(W,H);await league(p);await p.evaluate(()=>window.__pp.openDesigner());await sleep(500);
  const r=await p.evaluate(()=>{const bs=[...document.querySelectorAll('#pdp button,#pdp select,#pdp input')].filter(x=>x.getBoundingClientRect().width).map(x=>{const q=x.getBoundingClientRect();return[x.textContent.trim().slice(0,12)||x.tagName,Math.round(q.width),Math.round(q.height)]});
   const h=document.getElementById('pdhint'),hs=parseFloat(getComputedStyle(h).fontSize);return{n:bs.length,small:bs.filter(x=>x[1]<44||x[2]<44),hs,font:getComputedStyle(h).fontFamily}});
  ok(r.n>=15&&!r.small.length,'1: '+W+'x'+H+' designer: '+r.n+' controls, none under 44 px '+JSON.stringify(r.small));
  ok(r.hs>=13&&/Atk/i.test(r.font),'2: '+W+'x'+H+' instruction text '+r.hs+' px in Atk');
  const a=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),q=s=>[...document.querySelectorAll('#pdp button')].find(x=>x.getBoundingClientRect().width&&s.test(x.textContent.trim()));
   const pr=[...document.querySelectorAll('#pdp button')].filter(x=>x.getBoundingClientRect().width);const before=document.getElementById('pdp').innerHTML;
   const rt=pr.find(x=>/^\d? ?(SLANT|OUT|POST|GO|CURL|IN|FLAT|CORNER|COMEBACK|HITCH)$/.test(x.textContent.trim())&&!x.classList.contains('sel'));if(rt)rt.click();await W(150);const mid=document.getElementById('pdp').innerHTML;
   const plus=[...document.querySelectorAll('#pdp .pdd button')].find(x=>x.textContent.trim()==='+');if(plus)plus.click();await W(150);const aft=document.getElementById('pdp').innerHTML;
   const pv=q(/^PREVIEW/);if(pv)pv.click();await W(400);return{rt:!!rt&&mid!==before,dp:!!plus&&aft!==mid,pv:!!pv}});
  ok(a.rt&&a.dp&&a.pv,'3: '+W+'x'+H+' route set, depth changed, preview runs '+JSON.stringify(a));
  ok(!errs.length,'4: no page errors '+errs.slice(0,1));await ctx.close()}
 /* 2 season end HOME; toast */
 {const {p,ctx,errs}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S(),sea=S.season;try{const L=pp.LG();if(L&&L.champ==null)L.champ=(L.me+1)%L.teams.length;S.over=S.over||'missed';pp.lgSeasonEnd()}catch(e){return{err:String(e)}}await new Promise(r=>setTimeout(r,200));
   const h=document.getElementById('bSeaHome');if(!h)return{h:0};const q=h.getBoundingClientRect();h.click();await new Promise(r=>setTimeout(r,300));
   return{h:1,w:Math.round(q.width),ht:Math.round(q.height),home:!!pp.UI.hm,sea:pp.S().season===sea}});
  ok(r.h&&r.w>=44&&r.ht>=44&&r.home&&r.sea,'5: season end has HOME (44 px), it goes HOME without starting the next season '+JSON.stringify(r));
  const t=await p.evaluate(async()=>{const pp=window.__pp;pp.awToast('Milestone: TEST');await new Promise(r=>setTimeout(r,300));const on=!!document.getElementById('awt');await new Promise(r=>setTimeout(r,4700));return{on,gone:!document.getElementById('awt')}});
  ok(t.on&&t.gone,'6: the milestone toast shows and is gone within 5 s '+JSON.stringify(t));
  ok(!errs.length,'7: no page errors '+errs.slice(0,1));await ctx.close()}
 /* 3 FULL season-2 Draft day card (stored data) */
 {const {p,ctx}=await page(844,390);await league(p);
  const r=await p.evaluate(()=>{const pp=window.__pp,S=pp.S();if(!S.std)return{std:0};const keep=[S.std.dp,S.yp,S.season,S.week,S.phase];
   S.std.dp='full';S.season=Math.max(2,S.season);S.week=0;S.phase='reg';S.yp={s:S.season-1,up:[],dn:[],rt:[],rk:[['QB','JOE ROOK',4,'x1'],['CB','AL NEW',2,'x2']],kw:[]};
   const h=pp.rrDraftDay();S.std.dp='std';const h2=pp.rrDraftDay();[S.std.dp,S.yp,S.season,S.week,S.phase]=keep;return{std:1,h,h2}});
  ok(r.std&&/DRAFT DAY/.test(r.h)&&/JOE ROOK/.test(r.h)&&/QB/.test(r.h)&&/4 of 5 stars/.test(r.h)&&/AL NEW/.test(r.h),'8: FULL season 2: Draft day card lists the rookies with position and stars');
  ok(r.h2==='','9: no Draft day card in a Standard league');await ctx.close()}
 /* 4 exhibition: own leagues in the picker, no lone Play row */
 {const {p,ctx}=await page(844,390);await league(p);
  const r=await p.evaluate(async()=>{const pp=window.__pp;localStorage.removeItem('pp_dev');pp.save&&pp.save();const sv=pp.xhSaved();const h=pp.hmExh();const d=document.createElement('div');d.innerHTML=h;
   const ops=[...d.querySelectorAll('#xhS option')].map(o=>o.textContent);localStorage.setItem('pp_dev','1');const h2=pp.hmExh();localStorage.removeItem('pp_dev');return{sv:sv.length,ops,play:/aria-label="Play"/.test(h),play2:/aria-label="Play"/.test(h2)}});
  ok(r.sv>=1&&r.ops.length>=3,'10: the exhibition picker lists the player\'s own league '+JSON.stringify(r.ops));
  ok(!r.play&&r.play2,'11: no lone Play row (it shows with the developer switch on)');await ctx.close()}
 /* 5 small fixes */
 {const js=fs.readFileSync('/home/claude/pp/hb.js','utf8')+fs.readFileSync('/home/claude/pp/rr.js','utf8')+fs.readFileSync('/home/claude/pp/hm.js','utf8')+fs.readFileSync('/home/claude/pp/cg.js','utf8')+fs.readFileSync('/home/claude/pp/bk.js','utf8');   /* v3.71 test fix: since v3.61 the backup wording lives in cg.js / bk.js */
  ok(/stdR1\(off\)\.toFixed\(1\)/.test(js)&&/stdR1\(def\)\.toFixed\(1\)/.test(js),'12: hub ratings with one decimal');
  ok(/bk\|\|!xp\?''/.test(js),'13: no "XP 0" on the roster');
  ok(/OPEN A BACKUP FILE/.test(js)&&!/data-bk="import">IMPORT</.test(js),'14: BACKUPS says OPEN A BACKUP FILE');
  const {p,ctx}=await page(844,390);await league(p);await league(p);
  const nm=await p.evaluate(()=>window.__pp.rdIdx?window.__pp.rdIdx().map(e=>e.name):JSON.parse(localStorage.getItem('pixelPigskin.idx')||'[]').map(e=>e.name));
  ok(nm.length>=2&&new Set(nm).size===nm.length,'15: two new leagues get different names '+JSON.stringify(nm));await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
