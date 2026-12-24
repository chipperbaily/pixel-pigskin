/* v4.13 (Dec 12, 2026) TRAINING ROOM (bulletin #51; trn.js). usage: node v413.js
   checks: opens from EXHIBITION and from HOW TO PLAY; RUN PLAYS starts at the spot with the forced defense and play; 3 snaps VARY ON, 3 VARY OFF (OFF: the same look and alignment
   each snap, no disguise); after each play the tips bar with AGAIN and the CHANGE / DONE row (v5.46, #343); the ball goes back to the spot, 1st and 10, no score; CHANGE opens the setup over the game; DONE goes back
   and restores everything (the forced defense, VARY OFF's switches, the real league); FLIP SIDES runs a snap with the computer running the chosen play; no page errors. */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(400);
 const W=ms=>p.waitForTimeout(ms);
 /* 1. from EXHIBITION */
 await p.evaluate(()=>{window.__pp.hmTab?window.__pp.hmTab('ex'):null});
 const r1=await p.evaluate(async()=>{const pp=window.__pp;try{pp.HOME.tab='ex';pp.renderHome?pp.renderHome():null}catch(e){}await new Promise(r=>setTimeout(r,100));
  {const m=document.querySelector('[data-xh="more"][aria-expanded="false"]');if(m){m.click();await new Promise(r=>setTimeout(r,150))}}   /* v4.58: TRAINING ROOM is under MORE */
  const btn=document.querySelector('[data-trn="open"][data-from="ex"]');if(btn)btn.click();await new Promise(r=>setTimeout(r,100));return{btn:!!btn,open:!!document.getElementById('trno')}});
 ok(r1.btn&&r1.open,'1: TRAINING ROOM opens from EXHIBITION');
 await p.evaluate(()=>{document.querySelector('[data-trn="back"]').click()});
 const r2=await p.evaluate(async()=>{const pp=window.__pp;pp.HOME.tab='help';pp.renderHome();await new Promise(r=>setTimeout(r,100));const btn=document.querySelector('[data-trn="open"][data-from="hp"]');if(btn)btn.click();await new Promise(r=>setTimeout(r,100));
  return{btn:!!btn,open:!!document.getElementById('trno'),defs:(()=>{const b=document.querySelector('#trno [data-trn="dpick"]');if(!b)return 0;b.click();const n=document.querySelectorAll('#trno .trndc').length;document.querySelector('#trno [data-trn="defx"]').click();return n})(),plays:(()=>{const b=document.querySelector('#trno [data-trn="pick"]');if(!b)return 0;b.click();const n=document.querySelectorAll('#trno [data-trn="pl"]').length;document.querySelector('#trno [data-trn="pickx"]').click();return n})()}   /* v4.28: YOUR PLAY is picked from the playbook diagrams */});
 ok(r2.btn&&r2.open&&r2.defs===16&&r2.plays>5,'2: and from HOW TO PLAY; THEIR DEFENSE lists the BASIC 15 + RANDOM ('+r2.defs+'), YOUR PLAY your book + SUGGESTED ('+r2.plays+')');
 /* 3. run with VARY ON: pick COVER 2 and a pass play, spot OWN 25 */
 const go=async(o)=>p.evaluate(async(o)=>{const pp=window.__pp,T=pp.TRN;Object.assign(T,o);pp.trnOpen(T.from);document.querySelector('[data-trn="go"]').click();
  let g=0;while((!pp.G()||pp.G().mode!=='presnap')&&g++<200){await new Promise(r=>setTimeout(r,20));try{pp.update(.2)}catch(e){}}return pp.G()&&pp.G().mode},o);
 const snapOnce=async()=>p.evaluate(async()=>{const pp=window.__pp,G=pp.G();const pre={los:G.los,down:G.down,fd:G.fd,top:(document.getElementById('trnt')||{}).textContent||'',call:pp.S().plays[pp.S().call]&&pp.S().plays[pp.S().call].name};
  pp.INP.snap('pass');let t=0;while(G.mode==='live'&&t<12){pp.update(.033);t+=.033;if(G.play&&G.play.phase==='back'&&t>1.2){const r=G.recs[0];try{pp.INP.throw(r)}catch(e){}}}
  const bar=document.getElementById('trnb'),kk=document.getElementById('trnk');return Object.assign(pre,{keys:kk?kk.innerText:'',mode:G.mode,def:G.def&&G.def.id,look:G.look&&G.look.id,dpos:G.defs.map(d=>[+d.x0?.toFixed?.(1)||0]),bar:bar?bar.innerText:'',me:G.me,op:G.op})});
 const m3=await go({play:'CORNER POST',def:'c2',vary:true,spot:'25',flip:false});
 const on=[];for(let i=0;i<3;i++){on.push(await snapOnce());if(process.env.DBG)console.log(JSON.stringify(on[on.length-1]).slice(0,300));await p.evaluate(()=>{document.querySelector('[data-trn="again"]').click()});await W(60);await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<100)pp.update(.1)})}
 const sameSpot=on.every(s=>s.los===25&&s.down===1&&s.fd===35);
 ok(m3==='presnap'&&sameSpot&&on.every(s=>s.mode==='trnw'&&/AGAIN/.test(s.bar)&&/CHANGE/.test(s.keys)&&/DONE/.test(s.keys)),'3: VARY ON: 3 snaps from OWN 25, 1st & 10 each time, the tips bar with AGAIN and the CHANGE / DONE row after each (v5.46)');
 ok(on.every(s=>['c2','t2','c2t','tampa'].includes(s.def)||/^c2|^t2/.test(s.def||''))&&on.every(s=>/TRAINING · CORNER POST vs /.test(s.top)&&s.call==='CORNER POST'),'4: the top line names the play and the defense; the chosen play is called every snap ('+on.map(s=>s.def+'/'+s.look).join(' ')+')');
 ok(on.every(s=>s.me===0&&s.op===0)&&on.some(s=>s.bar.split('\n').length>=2),'5: no score; tips have 2+ lines: '+on[0].bar.replace(/\n/g,' | ').slice(0,160));
 /* 6. VARY OFF: same look and alignment each snap */
 await p.evaluate(()=>{window.__pp.trnLeave(false)});await W(100);
 const m6=await go({play:'CORNER POST',def:'c1',vary:false,spot:'50',flip:false});
 const off=[];for(let i=0;i<3;i++){const a=await p.evaluate(()=>{const G=window.__pp.G();return{los:G.los,al:G.defs.map(d=>d.x.toFixed(1)+','+d.y.toFixed(1)).join(' '),ff:window.__pp.getDEFF()}});off.push(Object.assign(a,await snapOnce()));
  await p.evaluate(()=>{document.querySelector('[data-trn="again"]').click()});await W(60);await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<100)pp.update(.1)})}
 ok(m6==='presnap'&&off.every(s=>s.los===50)&&off.every(s=>s.al===off[0].al)&&off.every(s=>s.def===off[0].def&&s.look===s.def)&&off[0].ff[1]==='c1'&&off[0].ff[2]===0,'6: VARY OFF: 3 snaps at MIDFIELD with the same alignment, no disguise (look = call '+off[0].def+'), cheats off');
 /* 7. CHANGE reopens the setup; DONE restores */
 await p.evaluate(async()=>{const pp=window.__pp,G=pp.G();pp.INP.snap('run');let t=0;while(G.mode==='live'&&t<12){pp.update(.033);t+=.033}document.querySelector('[data-trn="chg"]').click()});await W(150);
 const r7=await p.evaluate(()=>({open:!!document.getElementById('trno'),G:!!window.__pp.G(),ff:window.__pp.getDEFF(),sbx:!!(window.__pp.S()&&window.__pp.S().sbx),bar:!!document.getElementById('trnb')}));
 ok(r7.open&&r7.G&&r7.sbx,'7: CHANGE opens the setup over the game (v5.46: the game stays open behind it)');
 /* 8. FLIP SIDES */
 const r8=await p.evaluate(async()=>{const pp=window.__pp,T=pp.TRN;Object.assign(T,{play:'CORNER POST',def:'c3',vary:true,spot:'25',flip:true});document.querySelector('[data-trn="flip"][data-v="1"]').click();await new Promise(r=>setTimeout(r,50));
  document.querySelector('[data-trn="go"]').click();let g=0;while(g++<400){const G=pp.G();if(G&&G.mode==='dcall'||(G&&document.querySelector('[data-dc]')))break;try{pp.update(.1)}catch(e){}await new Promise(r=>setTimeout(r,5))}
  const G=pp.G();const o={dfo:!!G.dfo,trn:!!G.trn,los:G.los};o.sel=document.querySelector('#dcs [aria-pressed="true"],#dcs .on')?1:0;const b=document.querySelector('[data-dc="go"]');if(b)b.click();
  g=0;while(G.mode!=='presnap'&&g++<200){pp.update(.05)}o.cp=G.dfo.cp&&G.dfo.cp.name;o.pre=G.mode;
  let t=0;while(G.mode!=='trnw'&&t<20){pp.update(.033);t+=.033}o.after=G.mode;o.bar=(document.getElementById('trnb')||{}).innerText||'';return o});
 ok(r8.dfo&&r8.trn&&r8.los===25&&r8.cp==='CORNER POST'&&r8.after==='trnw'&&/AGAIN/.test(r8.bar),'8: FLIP SIDES: you defend, the computer runs CORNER POST from the spot, and the tips bar follows ('+r8.pre+' > '+r8.after+'): '+r8.bar.replace(/\n/g,' | ').slice(0,120));
 await p.evaluate(()=>{const d=document.querySelector('[data-trn="done"]');if(d)d.click()});await W(100);
 const r9=await p.evaluate(()=>({G:!!window.__pp.G(),ff:window.__pp.getDEFF(),scr:document.querySelector('.screen.on')&&document.querySelector('.screen.on').id}));
 ok(!r9.G&&r9.ff[0]===null&&r9.ff[2]===1,'9: DONE leaves and restores ('+r9.scr+')');
 ok(!errs.length,'10: no page errors '+errs.join(' | ').slice(0,300));
 await b.close();console.log(fails?`FAILED ${fails} of ${n}`:`PASS ${n}/${n}`);process.exit(fails?1:0)})();
