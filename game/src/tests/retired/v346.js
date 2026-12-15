/* v3.46 (Dec 11, 2026): POLISH PASS 2 in a real browser. usage: NODE_PATH=/tmp/nm/node_modules NODE_OPTIONS="--require /home/claude/t/pbpoff.js" node v346.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=9;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:4[6-9]|[5-9]\d))"/.test(html)&&/pp-v1(1[6-9]|[2-9]\d)/.test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.46 or newer');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(w,h,keep)=>{const ctx=await b.newContext({viewport:{width:w||844,height:h||390},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
  await p.evaluate(keep=>{if(!keep)['style','tut','fg','fgq','calltab','stykeep'].forEach(k=>localStorage.removeItem('pixelPigskin.'+k));window.__pp.HOME.qk=null;window.__pp.HOME.fsv=null},keep);
  await p.evaluate(SEED=>{eval(SEED);window.__PBPOFF=true;window.__pp.ttlShow(true)},SEED);await sleep(200);return{p,ctx,errs}};
 const click=(p,t)=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return !!e},t);
 const tutText=p=>p.evaluate(()=>{const e=document.getElementById('tut');return e&&e.classList.contains('on')?e.innerText.replace(/\n+/g,' | '):''});
 const toMyPre=p=>p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<6000;i++){const G=pp.G();if(G.mode==='presnap'&&G.poss==='me'&&G.down<4)break;if(G.mode==='presnap'&&G.poss==='me'&&G.down===4){G.down=1;continue}if(G.mode==='kickoff'||G.mode==='patchoice')return G.mode;pp.update(.1)}return pp.G().mode});
 /* ---- 1 the guided drive ---- */
 {const {p,ctx,errs}=await page();
  const hb=await p.evaluate(()=>{const r=[...document.querySelectorAll('#ttl .ttb>.btn')].filter(x=>x.getBoundingClientRect().width).map(x=>x.getBoundingClientRect());const l=r[r.length-1],row=r.filter(x=>Math.abs(x.top-l.top)<2);return{n:r.length,row:row.length,w:Math.round(l.width),w0:Math.round(r[0].width)}});
  ok(hb.row>1||hb.w>hb.w0*1.5,'1: HOME (new player): no lone button on the last row '+JSON.stringify(hb));
  await p.evaluate(()=>document.querySelector('[data-tt="now"]').click());await sleep(300);await toMyPre(p);await sleep(150);
  const d=await p.evaluate(()=>{const pp=window.__pp,ids=[],lk=[];for(let i=0;i<30;i++){const r=pp.pickDef();ids.push(r.id);lk.push(pp.pickLook(r)===r)}const c=pp.DEFD.find(x=>x.id==='c3');return{soft:pp.TUT.soft,ids:[...new Set(ids)],look:lk.every(x=>x),bl:!!(c&&c.blitz)}});
  ok(d.soft&&d.ids.join()==='c3'&&d.look,'2: from the first snap the tutorial defense is a soft zone, no disguise '+JSON.stringify(d));
  const pos=await p.evaluate(()=>{const e=document.querySelector('#tut .tuc'),h=document.querySelector('#tut .tuh'),r=e.getBoundingClientRect(),g=document.getElementById('gh'),gb=g&&g.getBoundingClientRect();return{top:Math.round(r.top),h:Math.round(r.height),vh:innerHeight,gb:gb?Math.round(gb.bottom):null,z:+getComputedStyle(document.getElementById('tut')).zIndex,hand:!!h}});
  ok(pos.top<pos.vh*.35&&pos.h<=60&&pos.z>=1000&&pos.hand,'3: the tutorial card sits in the top strip, one line high; the hand is on top '+JSON.stringify(pos));
  /* pre-snap tap on a receiver: snap and throw to him */
  const th=await p.evaluate(()=>{const pp=window.__pp,cv=pp.cvEl(),G=pp.G(),r=cv.getBoundingClientRect(),fx=r.width/cv.width,fy=r.height/cv.height,w=G.recs[0];
   let x=r.left+pp.sx(w.x)*fx,y=r.top+(pp.sy(w.y)-6)*fy;const q=pp.ptOf({clientX:x,clientY:y});x-=(q.x-pp.sx(w.x))*fx;y-=(q.y-(pp.sy(w.y)-6))*fy;cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,pointerId:7,bubbles:true,isPrimary:true}));cv.dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,pointerId:7,bubbles:true,isPrimary:true}));
   const m=G.mode;for(let i=0;i<20&&G.play&&G.play.phase==='back';i++)window.__pp.update(.05);return{m,ph:G.play&&G.play.phase,it:G.play&&G.play.it===G.recs[0]}});
  ok(th.m==='live'&&th.ph!=='back'&&th.it,'4: a tap on a receiver before the snap snaps it and throws to him '+JSON.stringify(th));
  await p.evaluate(()=>{const pp=window.__pp;for(let i=0;i<400&&pp.G().mode==='live';i++)pp.update(.05)});await toMyPre(p);
  /* 4th down and the extra point get a guided line */
  await p.evaluate(()=>{const G=window.__pp.G();G.down=4;window.__pp.TUT.ring=0});await sleep(200);let t=await tutText(p);
  ok(/4th down: tap PLAYS\. The yellow button is the suggested choice\./.test(t),'5: 4th down in the tutorial: '+t);
  await p.evaluate(()=>{const G=window.__pp.G();G.down=1;G.mode='patchoice'});await sleep(200);t=await tutText(p);
  const hp=await p.evaluate(()=>{const h=document.querySelector('#tut .tuh'),b=document.getElementById('bPlay');if(!h||!b)return null;const q=b.getBoundingClientRect();return Math.abs(parseFloat(h.style.left)-(q.left+q.width/2))<2});
  ok(/Tap PLAYS, then KICK\./.test(t)&&hp,'6: the extra-point choice is guided, the hand on PLAYS: '+t);
  ok(/if\(!\(TUT\.on&&G\.tut\)\)\{rtx\('PULL DOWN FROM ANYWHERE\./i.test(html),'7: the canvas kick tip stays off while the tutorial is on (one kick instruction)');
  await p.evaluate(()=>{const G=window.__pp.G();G.mode='presnap'});
  /* the ready card */
  await p.evaluate(()=>{const T=window.__pp.TUT;T.done=true;window.__pp.tutDraw()});await sleep(150);
  const r1=await p.evaluate(()=>document.getElementById('tut').innerText);
  await p.evaluate(()=>document.querySelector('#tut [data-tsy="coach"]').click());await sleep(150);
  const r2=await p.evaluate(()=>document.getElementById('tut').innerText),L=await p.evaluate(()=>[window.__pp.STYLES[window.__pp.styCur()].line,window.__pp.STYLES.casual.line]);
  ok(r2.includes(L[0])&&r1!==r2,'8: the ready card shows the picked style\'s one line, and it changes on a tap ('+L[0]+')');
  ok(errs.length===0,'9: no page errors '+errs.slice(0,2).join(' | '));await ctx.close()}
 /* ---- 2 CALL A PLAY before a style is chosen; the first-game question ---- */
 {const {p,ctx,errs}=await page();
  await p.evaluate(()=>document.querySelector('[data-tt="now"]').click());await sleep(300);
  const c=await p.evaluate(()=>window.__pp.STY_IO.ctab[0]());ok(c==='STARTER','10: until a style is chosen CALL A PLAY opens on STARTER ('+c+')');
  const q=await p.evaluate(()=>{const G=window.__pp.G()||{};const o={};const run=(me,op)=>{localStorage.removeItem('pixelPigskin.fgq');Object.assign(G,{ezLg:true,me,op});return fgPost()};const fgPost=window.__pp.fgPost;o.win=run(21,7);o.big=run(3,24);o.close=run(10,14);return o});
  /* RETIRED v3.95 (the first-game level question moved to S.adj / lvAdjAsk in v3.71; checked by v371): ok(/Want it harder\?/.test(q.win)&&/Want it easier\?/.test(q.big)&&/EASIER/.test(q.big)&&q.close==='','11: first league game: harder after a win, easier after a 14+ loss, nothing after a close loss'); */
  await ctx.close()}
 /* ---- 3 CASUAL: QUICK LEAGUE, auto upgrades, credits ---- */
 {const {p,ctx,errs}=await page(390,800);
  await p.evaluate(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__pp.styPick('casual')});
  await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(200);await click(p,'NEW LEAGUE');await sleep(400);
  const nl=await p.evaluate(()=>{const a=document.querySelector('#app .screen.on')||document.querySelector('#app'),t=a.innerText,bs=[...a.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width),st=bs.find(x=>x.textContent.trim()==='START LEAGUE'),mo=bs.find(x=>/More league types/.test(x.textContent));
   return{t,n8:(t.match(/8 teams · 7 games/g)||[]).length,pick:/Pick your team:/.test(t),conf:/conference/i.test(t),below:!!(st&&mo&&mo.getBoundingClientRect().top>st.getBoundingClientRect().top),tbr:[...a.querySelectorAll('[data-pick] .tbr')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent)}});
  ok(nl.n8===1&&nl.pick&&!nl.conf,'12: QUICK LEAGUE: one description line, then "Pick your team:", no "conference"');
  ok(nl.below,'13: "More league types" is a small link under START LEAGUE');
  ok(nl.tbr.length===8&&nl.tbr.every(x=>/^\d+(\.\d)?$/.test(x)),'14: the team buttons show each team\'s rating ('+nl.tbr.join(' ')+')');
  await click(p,'START LEAGUE');await sleep(2500);
  const hub=await p.evaluate(()=>({t:document.querySelector('#app').innerText,cr:!!document.querySelector('#app .cr')}));
  ok(!hub.cr&&!/CREDITS \d/.test(hub.t),'15: no CREDITS chip in CASUAL');
   ok(!/[a-z] League\b/.test(hub.t.replace(/Pixel League|Quick League|More league types/g,'')),'16b: no "League" capitalized mid-sentence on the hub');
  const e=await p.evaluate(()=>{const S=window.__pp.S();S.diff=5;localStorage.removeItem('pixelPigskin.fgq');document.body.insertAdjacentHTML('beforeend','<div id="fgq"><button data-fg="down">EASIER</button></div>');document.querySelector('[data-fg="down"]').click();return[S.diff,!!document.getElementById('fgq'),localStorage.getItem('pixelPigskin.fgq')!=null]}).catch(x=>String(x));
  ok(Array.isArray(e)&&e[0]===4&&!e[1]&&e[2],'11b: EASIER lowers the level by 1 and is asked once '+JSON.stringify(e));
  const up=await p.evaluate(()=>{const S=window.__pp.S();S.credits=60;const before=JSON.stringify(window.__pp.hbRo());window.__pp.autoUpSpend();const r={cr:S.credits,aup:S.aup||'',aupW:S.aupW};
   r.before=before.length;return r});
  ok(/^(pass protection|defense|o-line|offensive line|qb|line|.*(protection|defense|arm|accuracy))/i.test(up.aup),'17: CASUAL auto upgrades start with pass protection, defense or the QB ('+up.aup+', '+up.cr+' left)');
  const left=await p.evaluate(()=>{const S=window.__pp.S();let can=false;try{const c0=S.credits;window.__pp.autoUpSpend();can=S.credits<c0}catch(e){}return{can,cr:S.credits}});
  ok(!left.can,'17b: nothing affordable is left after the coach spends ('+left.cr+' left)');
  await p.evaluate(()=>window.__pp.renderHub());await sleep(200);
  ok(/Coach upgraded/.test(await p.evaluate(()=>document.querySelector('#app').innerText)),'17c: the hub says "Coach upgraded"');
  const um=await p.evaluate(()=>{try{window.__pp.openCoach()}catch(e){}return document.querySelector('#app').innerText});
  ok(!/ROUNDED UP/i.test(um),'18: no upgrade math in CASUAL');
  ok(errs.length===0,'19: no page errors '+errs.slice(0,2).join(' | '));await ctx.close()}
 /* ---- 4 the playoff table after the playoffs ---- */
 {const {p,ctx,errs}=await page(390,800);
  await p.evaluate(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__pp.styPick('standard')});
  await p.evaluate(()=>window.__pp.ttlShow(true));await sleep(200);await click(p,'NEW LEAGUE');await sleep(300);await click(p,'START LEAGUE');await sleep(2500);
  const st=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S();for(let i=0;i<40&&!(S.lg&&S.lg.champ!=null);i++){try{pp.lgSimMine()}catch(e){return'sim '+e}await new Promise(r=>setTimeout(r,30))}
   if(!(S.lg&&S.lg.champ!=null))return'no champ';pp.lgOpenStand();pp.lgTab('po');await new Promise(r=>setTimeout(r,200));const t=document.querySelector('#app').innerText;return t});
  ok(typeof st==='string'&&/CHAMPION/.test(st)&&/LOST FINAL/.test(st)&&/LOST SEMIFINAL/.test(st)&&!/\bIN\b\s*\n/.test(st.split('PLAYOFF')[1]||''),'20: after the playoffs STATUS says CHAMPION / LOST FINAL / LOST SEMIFINAL');
  if(!/LOST FINAL/.test(st||''))console.log(String(st).slice(0,600));
  ok(errs.length===0,'21: no page errors '+errs.slice(0,2).join(' | '));await ctx.close()}
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
