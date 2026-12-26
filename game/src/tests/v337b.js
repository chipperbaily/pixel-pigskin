/* v3.37 (Dec 10, 2026): POLISH PASS 1 in a real browser. usage: node v337b.js (NODE_PATH=/tmp/nm/node_modules, NODE_OPTIONS unset) */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SEED=`let k=7;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};`;
(async()=>{
 const html=fs.readFileSync('/home/claude/pp/index.html','utf8'),sw=fs.readFileSync('/home/claude/pwa/sw.js','utf8');
 ok(/APP_VERSION\s*=\s*['"](?:[4-9]\.\d\d|3\.(?:3[7-9]|[4-9]\d))['"]/.test(html)&&/pp-v1(0[7-9]|[1-9]\d)/.test(sw),'0: version 3.37 or newer');
 ok(!/NFL/.test(html.replace(/<script[\s\S]*?<\/script>/g,s=>'')),'0b: no NFL in the page markup');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:390,height:800},hasTouch:true,isMobile:true}),p=await ctx.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.evaluate(()=>localStorage.setItem('pixelPigskin.style','coach'));
 /* 1 fonts: the four --rf spots */
 const ff=await p.evaluate(()=>{const mk=(par,cls,tag)=>{const e=document.createElement(tag||'span');e.className=cls;e.textContent='x';par.appendChild(e);return getComputedStyle(e).fontFamily};const a=document.getElementById('app'),nav=document.getElementById('nav')||a,top=document.getElementById('top')||a;
  const h=document.createElement('div');h.className='hsc';a.appendChild(h);const f1=mk(h,'hsl');const f2=(()=>{top.classList.add('tc');const s=document.createElement('small');top.appendChild(s);return getComputedStyle(s).fontFamily})();const f3=mk(a,'mlt','p');const f4=mk(nav,'s');return[f1,f2,f3,f4]});
 ok(ff.every(f=>/Atk/.test(f)),'1: the four --rf spots are Atk '+JSON.stringify(ff));
 /* 2 names wrap at spaces */
 const nm=await p.evaluate(()=>{const a=document.getElementById('app');const d=document.createElement('div');d.style.width='160px';d.innerHTML='<button class="hsc" style="width:160px"><span class="hst">CLEVELAND IRON</span></button>';a.appendChild(d);const s=d.querySelector('.hst');const r=document.createRange();r.selectNodeContents(s);return{ow:getComputedStyle(s).overflowWrap,wb:getComputedStyle(s).wordBreak,h:Math.round(s.getBoundingClientRect().height)}});
 ok(nm.ow==='normal'&&nm.wb==='normal','2: .hst wraps at spaces only '+JSON.stringify(nm));
 /* 3 HOME: version tap x7 */
 await p.evaluate(()=>{localStorage.removeItem('pp_dev');window.__pp.ttlShow(true)});await p.waitForTimeout(200);
 const ver=()=>p.evaluate(()=>{const v=document.querySelector('#ttl .hsv');return v?v.textContent.trim():null});
 const v0=await ver();ok(/V[3-9]\.\d+/.test(v0||'')&&!/DEV/.test(v0),'3: HOME shows the version without DEV by default ('+v0+')');
 for(let i=0;i<7;i++)await p.evaluate(()=>document.querySelector('#ttl .hsv').click());await p.waitForTimeout(300);
 const v1=await ver();ok(/DEV/.test(v1||'')&&(await p.evaluate(()=>localStorage.getItem('pp_dev')))==='1','3b: seven taps turn DEVELOPER MODE ON ('+v1+')');
 const tab=async t=>{const go=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e){e.click();return true}return false},t);if(!(await go(t))){await go('HOME');await p.waitForTimeout(250);await go(t)}await p.waitForTimeout(250)};
 const btns=()=>p.evaluate(()=>[...document.querySelectorAll('#app button')].filter(x=>x.getBoundingClientRect().width).map(x=>x.textContent.trim()));
 const text=()=>p.evaluate(()=>document.querySelector('#app').innerText);
 await tab('QUICK PLAY');const xhOn=await btns();
 ok(xhOn.some(t=>/DEFENSE ONLY/.test(t)),'3c: DEFENSE ONLY (TEST) shows with the switch ON');
 ok(xhOn.some(t=>/NEW PRO LEAGUE/.test(t))||(await text()).includes('NEW PRO LEAGUE'),'3c2: exhibition picker says NEW PRO LEAGUE');
 await tab('SETTINGS');const t1=await text();const sb1=await btns();console.log('  ',sb1.slice(0,12).join(';'),'|',t1.slice(0,80).replace(/\n/g,' '));
 ok(['PLAY','CAMERA','LOOK','SOUND','ACCOUNT','DEVICE'].every(k=>sb1.includes(k)),'4: HOME > SETTINGS has the category rail PLAY ... DEVICE (v4.38)');
 await p.evaluate(()=>[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='DEVELOPER').click());await p.waitForTimeout(200);
 ok(/UPDATE SAVES/.test(await text()),'4b: DEVELOPER category shows UPDATE SAVES when dev is ON (v4.38)');
 /* switch OFF */
 await tab('HOME');await p.evaluate(()=>window.__pp.ttlShow(true));await p.waitForTimeout(200);
 for(let i=0;i<7;i++)await p.evaluate(()=>document.querySelector('#ttl .hsv').click());await p.waitForTimeout(300);
 const v2=await ver();ok(!/DEV/.test(v2||'')&&(await p.evaluate(()=>localStorage.getItem('pp_dev')))==='0','3d: seven more taps turn it OFF ('+v2+')');
 await tab('QUICK PLAY');const xhOff=await btns();
 ok(!xhOff.some(t=>/DEFENSE ONLY/.test(t)),'3e: DEFENSE ONLY (TEST) is hidden with the switch OFF');
 ok(!/NFL/.test(await text()),'3f: no NFL in the EXHIBITION text');
 ok(/NEW PRO LEAGUE/.test(await p.evaluate(()=>[...document.querySelectorAll('#app option')].map(x=>x.textContent).join('|'))),'3g: exhibition league list says PRO');
 await p.evaluate(()=>[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='HOME'||0));
 await tab('SETTINGS');await p.evaluate(()=>[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='DEVICE').click());await p.waitForTimeout(200);
 ok(!/UPDATE SAVES/.test(await text()),'4c: DEVICE tab hides UPDATE SAVES when dev is OFF');
 await tab('NEW LEAGUE');await tab('FULL SEASON');await p.evaluate(()=>{const d=document.getElementById('nlmo');if(d)d.open=true});const nl=await text();
 ok(/PRO 32/.test(nl)&&!/NFL/.test(nl),'5: NEW LEAGUE says PRO 32, no NFL');
 await p.evaluate(()=>[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='SIFA TEAMS').click());await p.waitForTimeout(200);
 ok(/SIFA teams: South Carolina high school football teams/.test(await text()),'5b: SIFA TEAMS shows its one-line explanation');
 const nt=await p.evaluate(()=>{const e=document.querySelector('.tsn');return e?e.textContent+'|'+getComputedStyle(e).fontFamily:''});
 ok(/Real-style teams/.test(nt)&&/Copy teams/.test(nt)&&/New random/.test(nt)&&/Atk/.test(nt),'5c: the line covers every team-set button, in Atk');
 await tab('HOW TO PLAY');const hp=await text();
 ok(!/NFL/.test(hp)&&(hp.match(/HOW TO PLAY/g)||[]).length<=1,'6: HOW TO PLAY has no NFL and shows its heading once ('+(hp.match(/HOW TO PLAY/g)||[]).length+')');
 ok(!/\(OR PRESS|THE M KEY/i.test(hp),'6b: no keyboard hints on a phone');
 /* ---- league on a phone, upright ---- */
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('pixelPigskin.style','coach')});await p.reload();await p.waitForFunction(()=>window.__pp);await p.evaluate(SEED=>{eval(SEED);window.__pp.ttlShow(true)},SEED);await p.waitForTimeout(300);
 await tab('NEW LEAGUE');await tab('FULL SEASON');await p.evaluate(()=>{const d=document.getElementById('nlmo');if(d)d.open=true});await tab('START LEAGUE');await p.waitForTimeout(2500);
 const hub=await text();
 const gm=hub.match(/Week 1 of 17 - (home|away)/);const card=hub.match(/YOU - (HOME|AWAY)/);
 ok(!!gm&&!!card&&gm[1].toUpperCase()===card[1],'7: the GAME card ('+(card&&card[1])+') matches the schedule line ('+(gm&&gm[1])+')');
 await tab('HOME');await tab('MY LEAGUES');
 const ml=await p.evaluate(()=>({cards:[...document.querySelectorAll('.hsb')].map(x=>x.innerText.replace(/\n+/g,' | ')),ab:[...document.querySelectorAll('.abar button')].map(x=>x.textContent.trim()),bar:(()=>{const a=document.querySelector('.abar');if(!a)return null;const r=a.getBoundingClientRect();return Math.round(r.bottom)+'/'+innerHeight})(),h:(()=>{const e=document.querySelector('.hsb:not(.hsx)');return e?Math.round(e.getBoundingClientRect().height):0})()}));
 ok(ml.cards.length===2&&/Week 1 · (at|vs) /.test(ml.cards[0])&&/STANDARD/.test(ml.cards[0])&&/ON THIS PHONE/.test(ml.cards[0])&&/\d+-\d+/.test(ml.cards[0]),'8: MY LEAGUES card shows team, league, record, next game, format and where saved: '+ml.cards[0]);
 console.log('   cards',JSON.stringify(ml.cards));ok(/START ANOTHER LEAGUE/.test(ml.cards[1]||''),'8b: with one league a faint START ANOTHER LEAGUE card follows');
 ok(['NEW LEAGUE','JOIN LEAGUE','BACKUPS AND CODES'].every(t=>ml.ab.includes(t))&&ml.h>=88,'8c: NEW LEAGUE / JOIN LEAGUE / BACKUPS AND CODES in the bottom bar (bar bottom '+ml.bar+', card '+ml.h+' px tall)');
 await p.evaluate(()=>document.querySelector('.hsb[data-play]').click());await p.waitForTimeout(800);
 ok(await p.evaluate(()=>document.querySelector('#app .screen.on').id)==='hub','8d: tapping the card opens the league');
 /* standings before a game */
 await p.evaluate(()=>[...document.querySelectorAll('#app button')].find(x=>/^STANDINGS/.test(x.textContent.trim())).click());await p.waitForTimeout(400);
 await p.evaluate(()=>[...document.querySelectorAll('#app button')].find(x=>/^PLAYOFF/.test(x.textContent.trim())).click());await p.waitForTimeout(300);
 const po0=await text();ok(/The playoff picture starts after week 1\./.test(po0)&&!/\bIN\b/.test(po0.replace(/[^A-Z ]/g,' ').replace(/\bPLAYOFFS?\b/g,'')),'9: PLAYOFFS before week 1 is one line, no 0-0 table');
 /* STATS tabs on one row */
 await tab('HOME');await p.evaluate(()=>window.__pp.ttlShow(true));
 await p.evaluate(()=>{document.querySelector('#ttl [data-tt=lg]').click();document.querySelector('#menu [data-play]').click()});await p.waitForTimeout(700);
 await p.evaluate(()=>window.__pp.glOpen&&0);
 const gl=await p.evaluate(()=>{const nav=[...document.querySelectorAll('#nav button')].find(x=>/^Team/i.test(x.textContent.trim()));if(nav)nav.click();return !!nav});await p.waitForTimeout(400);
 await p.evaluate(()=>{const e=[...document.querySelectorAll('#sub button')].find(x=>/STATS/.test(x.textContent));if(e)e.click()});await p.waitForTimeout(500);
 const st=await p.evaluate(()=>{const t=[...document.querySelectorAll('.glt .btn')];return{n:t.length,tops:[...new Set(t.map(x=>Math.round(x.getBoundingClientRect().top)))],h:t.map(x=>Math.round(x.getBoundingClientRect().height)),fam:t[0]?getComputedStyle(t[0]).fontFamily:'',empty:(document.querySelector('.gle,.glmsg')||{}).textContent||'',efam:document.querySelector('.gle,.glmsg')?getComputedStyle(document.querySelector('.gle,.glmsg')).fontFamily:''}});
 ok(st.n===4&&st.tops.length<=2&&st.h.every(h=>h>=44),'10: STATS tabs SEASON / PLAYERS / HISTORY / GAMES fit upright in one row or a tidy 2 x 2 '+JSON.stringify(st.tops)+' h='+st.h);
 ok(/No games logged yet/.test(st.empty)&&/Atk/.test(st.efam),'10b: the STATS empty line is sentence case in Atk ('+st.empty.slice(0,40)+')');
 /* sim the whole season */
 await tab('HOME');await p.evaluate(()=>window.__pp.ttlShow(true));await p.evaluate(()=>{document.querySelector('#ttl [data-tt=lg]').click();document.querySelector('#menu [data-play]').click()});await p.waitForTimeout(700);
 let first=null;
 for(let i=0;i<70;i++){const r=await p.evaluate(()=>{const f=t=>[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);const e=f('CONTINUE')||f('NEXT GAME')||f('SIM GAME');if(e){e.click();return 'c'}return 'none'});await p.waitForTimeout(110);
  if(!first){const t=await p.evaluate(()=>{const e=document.querySelector('#app .screen.on');return e?e.innerText:''});if(/SIM GAME - final/i.test(t))first=t.replace(/\n+/g,' | ')}
  if(r==='none')break}
 ok(first&&/^[^|]*SIM GAME - final \| (WIN|LOSS|TIE) \| /i.test(first),'11: the sim result leads with a big WIN / LOSS / TIE, then the score: '+(first||'').slice(0,90));
 const end=await p.evaluate(()=>document.querySelector('#app .screen.on').id+' :: '+document.querySelector('#app .screen.on').innerText.replace(/\n+/g,' | '));
 const rec=end.match(/(\d+)-(\d+)(?:-(\d+))? - titles/i)||end.match(/ (\d+)-(\d+)(?:-(\d+))? - titles/i);
 ok(rec&&(+rec[1]+ +rec[2]+(+rec[3]||0))===17,'12: the season record is the 17 regular-season games ('+(rec&&rec[0])+')');
 ok(!/MISSED/i.test(end)?/Playoffs: (won|lost|tied)/.test(end):true,'12b: a playoff game is told on its own "Playoffs:" line');
 console.log('   ',end.slice(0,200));
 console.log(errs);
 await ctx.close();
 /* ---- in a game, sideways ---- */
 const c2=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),q=await c2.newPage(),e2=[];q.on('pageerror',e=>e2.push(String(e)));
 await q.goto('file:///home/claude/pp/index.html');await q.waitForFunction(()=>window.__pp);
 await q.evaluate(SEED=>{eval(SEED);window.__pp.ttlShow(true)},SEED);await q.waitForTimeout(300);
 const click=t=>q.evaluate(t=>{const e=[...document.querySelectorAll('#nav button,#app button')].find(x=>x.textContent.trim()===t&&x.getBoundingClientRect().width);if(e)e.click();return !!e},t);
 await click('NEW LEAGUE');await q.waitForTimeout(300);await click('START LEAGUE');await q.waitForTimeout(2500);await click('PLAY GAME');await q.waitForTimeout(800);
 const chip=()=>q.evaluate(()=>(document.getElementById('ghdd')||{}).textContent);
 const c0=await chip();ok(c0==='KICKOFF','13: the chip says KICKOFF during the kickoff ('+c0+')');
 for(let i=0;i<300;i++){await q.evaluate(()=>window.__pp.update(.2));if(i%2)await q.waitForTimeout(20);if(await q.evaluate(()=>window.__pp.G().mode)==='presnap')break}
 const c1=await chip();ok(/^1ST & 10$/.test(c1),'13b: the first snap after the kickoff shows down and distance ('+c1+')');
 await q.evaluate(()=>{const G=window.__pp.G();G.clock=G.qLen*2;window.__pp.update(.01)});await q.waitForTimeout(100);
 const hq=await q.evaluate(()=>document.getElementById('ghq').textContent);ok(hq==='Q2','14: at the end of Q2 the banner holds Q2 (no Q3 flash) ('+hq+')');
 await q.evaluate(()=>{const G=window.__pp.G();G.clock=G.qLen*3+30;window.__pp.update(.01)});
 await q.evaluate(()=>window.__pp.pzOpen());await q.waitForTimeout(300);
 await q.evaluate(()=>[...document.querySelectorAll('#gpz button')].find(x=>x.textContent.trim()==='SETTINGS').click());await q.waitForTimeout(300);
 const ps=await q.evaluate(()=>{const e=document.querySelector('#pzs');return{t:e.innerText,h:(e.innerText.match(/SETTINGS/g)||[]).length,tabs:[...e.querySelectorAll('[data-pzt]')].map(x=>x.textContent.trim())}});
 ok(/^PLAY,CAMERA,(LEAGUE,)?LOOK,SOUND,DEVICE/.test(ps.tabs.join())&&ps.h===1,'15: in-game MENU > SETTINGS has the rail PLAY ... DEVICE, no ACCOUNT (v4.38) and its heading once '+ps.tabs.join());
 ok(!/UPDATE SAVES/.test(ps.t),'15b: no UPDATE SAVES in the game menu with developer mode off');
 await q.evaluate(()=>document.getElementById('bMenu').click());   /* v4.28: SETTINGS has no bottom BACK; the header's MENU reads BACK */await q.waitForTimeout(200);
 await q.evaluate(()=>[...document.querySelectorAll('#gpz button')].find(x=>x.textContent.trim()==='LEAVE GAME').click());await q.waitForTimeout(400);
 const lv=await q.evaluate(()=>{const e=document.querySelector('#xp')||document.querySelector('#app .screen.on');const G=window.__pp.G();const qc=(e.innerText.match(/Q\d (\d+:\d\d)/)||[])[1];return{t:e.innerText,qc,ghq:document.getElementById('ghq').textContent,ght:document.getElementById('ght').textContent,over:[...e.querySelectorAll('.xps span')].map(x=>x.scrollWidth>x.parentElement.clientWidth+1)}});
 ok(!/SETTINGS|PLAY DETAIL|DEFENSE PLAYBOOK/i.test(lv.t.replace(/LEAVE THIS GAME\?/,'')),'16: the LEAVE THIS GAME? sheet has no SETTINGS list');
 ok(lv.qc===lv.ght,'17: the LEAVE sheet clock ('+lv.qc+') equals the scoreboard ('+lv.ght+')');
 ok(!lv.over.some(Boolean),'17b: team names in the LEAVE sheet are not cut');
 ok(e2.length===0,'18: no page errors in the game '+e2.slice(0,2));
 await b.close();console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();
