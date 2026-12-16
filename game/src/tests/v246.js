/* v2.46 suite (owner's UX audit): the four bottom action bars, the locker room, kick power (90 CSS px), the cancel zone, a tap on a receiver, first game and exhibition receive, KICKOFF slot, RESUME clock, snapshots at the coin toss and after a field goal,
   no [K] on a touch screen until a key is pressed, the halftime line score, no PLAYS inside a sentence, the CONTROLS overlay, PLAY UPRIGHT, one yellow button, the timeout chip, an opponent return TD and the extra point roll, a same-color pair switches to white. Playwright, real layout. usage: node v246.js */
const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL='file:///home/claude/pp/index.html';
const NEWL=`pp.hmTab('new');document.querySelector('[data-act2="start"]').click()`;
const PRESNAP=`let g=0;while(pp.G().mode!=='presnap'&&g++<6000)pp.update(.2)`;
async function page(b,w,h,touch=true){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch&&Math.min(w,h)<700});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.addInitScript('window.__PBPOFF=true');await p.goto(URL);await p.waitForTimeout(350);return p}
const inView=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return'missing';const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&r.top>=-.5&&r.left>=-.5&&r.bottom<=innerHeight+.5&&r.right<=innerWidth+.5},sel);
const yellow=p=>p.evaluate(()=>{let n=0;document.querySelectorAll('button,.btn').forEach(b=>{const r=b.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(b);if(cs.visibility==='hidden'||cs.display==='none')return;if(cs.backgroundColor==='rgb(255, 212, 0)')n++});return n});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 /* 1+2: the four bars, inside the viewport, two sizes; the locker room needs no scrolling */
 for(const[w,h]of[[844,390],[390,844]]){
  const p=await page(b,w,h),N=w+'x'+h;
  await p.evaluate(()=>{window.__pp.hmTab('new')});
  ok(await inView(p,'[data-act2="start"]')===true,N+': NEW LEAGUE: START LEAGUE is on screen without scrolling');
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);
  ok(await inView(p,'#hub [data-act="play"]')===true&&await inView(p,'#hub [data-act="sim"]')===true,N+': hub: PLAY GAME and SIM GAME are on screen');
  await p.evaluate(()=>document.querySelector('[data-fot="next:0"]').click());
  ok(await inView(p,'#fosh [data-fox="x"]')===true&&await inView(p,'#fosh [data-fox="edit"]')===true,N+': team sheet: DONE and EDIT COLORS AND UNIFORMS are on screen');
  await p.evaluate(()=>document.querySelector('#fosh [data-fox="parts"]').click());
  ok(await p.evaluate(()=>!!document.querySelector('#fosh [data-fox="p:jersey:1"]')),N+': CHANGE UNIFORM PARTS opens the part steppers');
  await p.evaluate(()=>document.querySelector('#fosh [data-fox="x"]').click());
  ok(await p.evaluate(()=>!document.querySelector('#fosh .czsheet')),N+': DONE closes the sheet');
  await p.evaluate(`(()=>{const pp=window.__pp;pp.startGame();${PRESNAP};const G=pp.G();G.half=false;G.clock=G.qLen*2-1;pp.afterScore();if(G.mode==="kickoff")pp.kickDeep()})()`);
  ok(await inView(p,'#bHalf')===true,N+': halftime: START 2ND HALF is on screen');
  const hl=await p.evaluate(()=>{const e=document.querySelector('#half .dvs'),t=e&&e.querySelector('table');if(!e)return null;const r=e.getBoundingClientRect(),tr=t.getBoundingClientRect();return{h:r.height,th:tr.height,fits:tr.bottom<=r.bottom+1&&tr.right<=r.right+1,codes:[...e.querySelectorAll('td:first-child')].map(x=>x.textContent).filter(Boolean)}});
  ok(hl&&hl.h>=hl.th-1&&hl.fits&&hl.th>40,N+': the halftime line score shows in full ('+Math.round(hl&&hl.h)+' px for a '+Math.round(hl&&hl.th)+' px table)');
  ok(hl&&hl.codes.length===2&&hl.codes.every(c=>/^[A-Z0-9]{1,3}$/.test(c)),N+': line score rows use 3-letter codes ('+(hl&&hl.codes.join(','))+')');
  const hd=await p.evaluate(()=>{const e=document.querySelector('#half .dvg table tr:first-child');return e?[...e.children].map(x=>x.textContent).join('|'):''});
  ok(/\|[A-Z0-9]{1,3}\|[A-Z0-9]{1,3}$/.test(hd),N+': team stats column heads are 3-letter codes ('+hd+')');
  ok(p.errs.length===0,N+': no page errors '+p.errs.slice(0,2));
  await p.context().close()}
 /* the saved-game hub bar: RESUME GAME (yellow) + SIM GAME, PLAY GAME hidden */
 {const p=await page(b,844,390);
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();${PRESNAP};pp.gsWrite();pp.renderHub()})()`);
  ok(await p.evaluate(()=>{const q=s=>document.querySelector('#hub '+s);return!!q('.abar [data-gs="resume"]')&&!q('[data-act="play"]')&&!!q('.abar [data-act="sim"]')}),'saved game: the bar shows RESUME GAME and SIM GAME, PLAY GAME is gone');
  ok(await inView(p,'#hub [data-gs="resume"]')===true,'saved game: RESUME GAME is on screen');
  await p.context().close()}
 /* 3: kick power. 90 CSS px of pull from anywhere is full power at every size */
 for(const[w,h]of[[844,390],[390,844],[1180,820]]){
  const p=await page(b,w,h),N=w+'x'+h;
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};if(innerHeight>innerWidth){pp.upSet(true)}pp.startGame();pp.fit();${PRESNAP}})()`);
  const run=async(pull)=>{
   await p.evaluate(`(()=>{const pp=window.__pp;pp.startKickAim('fg');const G=pp.G();G.ka.maxR=40;G.ka.dist=39;G.ka.wind=0})()`);
   return p.evaluate(({pull})=>{const pp=window.__pp,cv=document.getElementById('c'),R=cv.getBoundingClientRect();
    const rot=pp.rot(),x0=R.left+R.width*.5,y0=R.top+R.height*.45,ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,bubbles:true,pointerType:'touch'}));
    const dir=rot===1?[-1,0]:rot===-1?[1,0]:[0,1]; /* downward on the game's own screen */
    ev('pointerdown',x0,y0);ev('pointermove',x0+dir[0]*pull,y0+dir[1]*pull);dispatchEvent(new PointerEvent('pointerup',{clientX:x0+dir[0]*pull,clientY:y0+dir[1]*pull,pointerId:1,bubbles:true}));
    const G=pp.G();return{mode:G.mode,fx:G.kick&&G.kick.fx,sx:G.kick&&G.kick.sx}},{pull})};
  const full=await run(90);
  ok(full.mode==='kick'&&full.fx===110,N+': a 90 CSS px pull is full power (the kick is not short: fx '+full.fx+')');
  await p.evaluate(()=>{const G=window.__pp.G();G.mode='presnap';G.kick=null});
  const half=await run(45);
  ok(half.mode==='kick'&&half.fx!==110&&Math.abs((half.fx-half.sx)-20)<1.2,N+': a 45 CSS px pull is half power (reach '+(half.fx-half.sx).toFixed(1)+' of 40)');
  const sz=await p.evaluate(()=>{const pp=window.__pp;return{k:pp.cssK(),a:pp.rsz(6,11)*pp.cssK(),b:pp.rsz(7,10)*pp.cssK()}});
  ok(sz.a>=10.9&&sz.b>=9.9,N+': hint text is at least 11 CSS px, receiver numbers 10 ('+sz.a.toFixed(1)+' / '+sz.b.toFixed(1)+')');
  await p.context().close()}
 /* 4: passing. A tap on a receiver snaps a pass; a release inside the cancel zone throws nothing; a pull outside throws */
 {const p=await page(b,844,390);
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();${PRESNAP}})()`);
  const where=(which)=>p.evaluate(({which})=>{const pp=window.__pp,G=pp.G(),cv=document.getElementById('c'),R=cv.getBoundingClientRect();
   const e=which==='qb'?G.qb:G.recs[0];let best=null;
   for(let y=R.top;y<R.bottom;y+=1)for(let x=R.left;x<R.right;x+=1){const q=pp.pt({clientX:x,clientY:y});const d=Math.hypot(pp.sx(e.x)-q.x,pp.sy(e.y)-6-q.y);if(!best||d<best.d)best={d,x,y}}
   return best},{which});
  const rc=await where('rec');
  await p.evaluate(({x,y})=>{const cv=document.getElementById('c');cv.dispatchEvent(new PointerEvent('pointerdown',{clientX:x,clientY:y,pointerId:1,bubbles:true}));dispatchEvent(new PointerEvent('pointerup',{clientX:x,clientY:y,pointerId:1,bubbles:true}))},rc);
  const st=await p.evaluate(()=>({m:window.__pp.G().mode,t:window.__pp.G().play&&window.__pp.G().play.type}));
  ok(st.m==='live'&&st.t==='pass','a tap on a receiver at the pre-snap snaps a pass ('+st.m+' '+st.t+')');
  const drag=(q,dx,dy)=>p.evaluate(({q,dx,dy})=>{const cv=document.getElementById('c'),ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,pointerId:1,bubbles:true}));
   ev('pointerdown',q.x,q.y);ev('pointermove',q.x+dx,q.y+dy);dispatchEvent(new PointerEvent('pointerup',{clientX:q.x+dx,clientY:q.y+dy,pointerId:1,bubbles:true}));const G=window.__pp.G();return{ph:G.play&&G.play.phase,thrown:G.play&&G.play.thrown}},{q,dx,dy});
  await p.evaluate(`(()=>{const pp=window.__pp;pp.startGame();${PRESNAP}})()`);
  const qb=await where('qb');
  const c1=await drag(qb,0,12);
  ok(c1.ph==='back'&&!c1.thrown,'a release 12 CSS px from where the finger went down throws nothing ('+c1.ph+')');
  await p.evaluate(`(()=>{const pp=window.__pp;pp.startGame();${PRESNAP}})()`);
  const qb2=await where('qb');
  const r30=await p.evaluate(()=>{const E=window.__pp;return E.cancelR()*E.cssK()});
  ok(Math.abs(r30-30)<.6,'the cancel zone is 30 CSS px ('+r30.toFixed(1)+')');
  const c4=await drag(qb2,0,60);
  ok(c4.ph==='air'||c4.thrown,'a pull of 60 CSS px throws ('+c4.ph+')');
  await p.evaluate(`(()=>{const pp=window.__pp;pp.startGame();${PRESNAP};pp.snap('pass')})()`);
  const l1=await p.evaluate(()=>{window.__pp.ghUpdate();return document.getElementById('bPlay').textContent});
  await p.evaluate(()=>{const G=window.__pp.G();G.bullet=true;window.__pp.ghUpdate()});
  const l2=await p.evaluate(()=>document.getElementById('bPlay').textContent);
  ok(l1==='BULLET'&&l2==='SOFT','the corner button says BULLET, then SOFT (never BULLET OFF): '+l1+' / '+l2);
  await p.context().close()}
 /* 5: first game and exhibitions: you receive; KICKOFF until the first snap */
 {const p=await page(b,844,390);
  const r=await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();const a=pp.G().first;
   pp.EXHset({o:pp.lgNextOpp(),home:true});pp.startGame();const e=pp.G().first,ex=pp.G().exh;${PRESNAP};pp.ghUpdate();const dd=document.getElementById('ghdd').textContent;pp.snap('run');pp.ghUpdate();return{a,e,ex,dd,dd2:document.getElementById('ghdd').textContent}})()`);
  ok(r.a==='me','the first game of a new league: you receive the opening kick');
  ok(r.ex&&r.e==='me','an exhibition: you receive the opening kick');
  ok(/^\d(ST|ND|RD|TH) &/.test(r.dd)&&/^\d(ST|ND|RD|TH) &/.test(r.dd2),'v3.37: with the ball set for the first scrimmage play the slot shows down and distance, KICKOFF only during the kickoff ('+r.dd+' -> '+r.dd2+')');
  await p.context().close()}
 /* 7: RESUME clock = banner clock; snapshots after the coin toss and after a field goal */
 {const p=await page(b,844,390);
  const r=await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();${PRESNAP};const G=pp.G();G.clock=G.qLen*2+31;pp.gsWrite();pp.ghUpdate();const ban=document.getElementById('ghq').textContent+' '+document.getElementById('ght').textContent;pp.renderHub();return{ban,line:pp.gsLine(pp.gsRead()),hub:document.getElementById('hub').textContent}})()`);
  ok(/Q2 0:31/.test(r.line)&&/Q2 0:31/.test(r.ban),'the RESUME line shows the quarter clock like the banner ('+r.ban+' / '+r.line+')');
  const q=await page(b,844,390);
  await q.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame()})()`);
  let snap=null;for(let i=0;i<60&&!snap;i++){await q.waitForTimeout(250);snap=await q.evaluate(()=>{const o=window.__pp.gsPeek();return o&&o.g?{pend:o.g.pend||null,first:o.g.first}:null})}
  ok(snap&&snap.pend&&(snap.pend.k==='me'||snap.pend.k==='opp'),'a snapshot is written at the coin toss, so a game left before the first snap can be resumed ('+JSON.stringify(snap)+')');
  await q.evaluate(()=>{window.__pp.renderHub()});
  ok(await q.evaluate(()=>!!document.querySelector('#hub [data-gs="resume"]')),'the hub offers RESUME GAME');
  await q.evaluate(()=>document.querySelector('#hub [data-gs="resume"]').click());await q.waitForTimeout(300);
  const rs=await q.evaluate(`(()=>{const pp=window.__pp;${PRESNAP};return{m:pp.G().mode,pend:pp.G().pend}})()`);
  ok(rs.m==='presnap'&&rs.pend===undefined,'resuming from the coin-toss snapshot reaches a pre-snap with no leftover state ('+rs.m+')');
  await q.evaluate(`(()=>{const pp=window.__pp;pp.startGame();${PRESNAP};const G=pp.G();G.down=4;G.los=80;G.fd=90;Math.random=()=>.5;pp.startKickAim('fg');const a=G.ka;a.maxR=60;a.dist=25;a.wind=0;pp.kickFire(0,140)})()`);
  const fg=await q.evaluate(()=>{const pp=window.__pp;let g=0,o=null;while(g++<400){pp.update(.1);o=pp.gsPeek();if(o&&o.g&&o.g.me===3&&o.g.pend)break}return{me:pp.G().me,snap:o&&o.g?{me:o.g.me,pend:o.g.pend}:null}});
  ok(fg.snap&&fg.snap.me===3&&fg.snap.pend&&(fg.snap.pend.k==='opp'||fg.snap.pend.k==='ko'),'a snapshot exists after a field goal (v3.29: the pending kickoff choice) ('+JSON.stringify(fg.snap)+')');
  await q.context().close();await p.context().close()}
 /* 8: no [K] on a touch screen until a key is pressed */
 {const p=await page(b,844,390);
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();${PRESNAP};const G=pp.G();G.down=4;G.los=70;G.fd=80;G.wind={c:0,a:0}})()`);
  const labels=()=>p.evaluate(()=>window.__pp.gpItems().map(x=>x[0]));
  const a=await labels();
  ok(a.every(t=>!/\[[A-Z0-9]\]/.test(t))&&a.includes('PUNT DEEP')&&a.includes('PUNT SHORT')&&a.some(t=>/^FIELD GOAL \d+ YD - \d+%( - SUGGESTED)?$/.test(t))&&a.includes('GO FOR IT: RUN')&&a.includes('GO FOR IT: PASS')&&a.includes('CALL A PLAY'),'touch screen, no key pressed: '+a.join(' / '));
  await p.keyboard.press('x');
  const c=await labels();
  ok(c.some(t=>/PUNT DEEP \[K\]/.test(t))&&c.some(t=>/\[C\]/.test(t)),'after a key press the [K] [F] [R] [P] [C] labels show: '+c.join(' / '));
  await p.context().close()}
 /* 10+11+12: sentence case, help, the CONTROLS overlay */
 {const p=await page(b,844,390);
  const T=await p.evaluate(()=>{const sc=window.__pp.sc;return["DESIGN YOUR PLAYS","THE COMPUTER PLAYS IT","HOW HARD THE OPPONENT PLAYS.","THE PARK PLAYS BEFORE THE GAME","TAP ? FOR HELP","8 TEAMS - 14 GAMES - 4 DIVISION WINNERS","COST IS 3, ROUNDED UP.","3 UPGRADES COST 5 OR LESS."].map(sc)});
  ok(T.join(' | ')==='Design your plays | The computer plays it | How hard the opponent plays. | The park plays before the game | Tap ? for help | 8 teams - 14 games - 4 division winners | Cost is 3, rounded up. | 3 upgrades cost 5 or less.','sentence case: plays, ?, numbers: '+T.join(' | '));
  const S=await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};const out={};const bad=t=>{const m=t.match(/[A-Za-z]* ?PLAYS ?[A-Za-z]*/g)||[];return m.filter(x=>!/^(TAP|OPEN|IN|USE|PRESS) PLAYS|PLAYS (BUTTON|SHEET)|^PLAYS$/.test(x.trim()))};
   const txtOf=id=>[...document.querySelectorAll('#'+id+' .sm,#'+id+' p,#'+id+' small')].map(e=>e.textContent).join(' || ');
   out.hub=bad(txtOf('hub'));pp.openSet();out.set=bad(txtOf('gset'));pp.openMenu();pp.hmOpen('help');out.help=bad([...document.querySelectorAll('#menu .sm,#menu p,#menu small')].map(e=>e.textContent).join(' || '));
   out.helpText=document.getElementById('menu').textContent;out.sub=(document.querySelector('#top small')||{}).textContent;return out})()`);
  ok(S.hub.length===0&&S.set.length===0&&S.help.length===0,'no PLAYS inside a sentence on the hub, settings and help ('+JSON.stringify([S.hub,S.set,S.help])+')');
  ok(!/tap \? for the controls/i.test(S.helpText)&&/Settings are (below|in SETTINGS)\./.test(S.helpText),'the help line says MENU > HOW TO PLAY has the controls');
  ok(/Standard league: .*(NFL|pro).*college.*8 teams.*custom/i.test(S.helpText),'the Standard league format line covers NFL / COLLEGE / 8 TEAMS / CUSTOM');
  ok(/^pixel pigskin$/i.test(S.sub||''),'the header subtitle is "Pixel Pigskin" ('+S.sub+')');
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();${PRESNAP};pp.hpOpen()})()`);
  const hp=await p.evaluate(()=>{const e=document.getElementById('hp'),h4=[...e.querySelectorAll('h4')].map(x=>x.textContent),hd=e.querySelector('.hph'),cl=e.querySelector('[data-hp=close]');return{first:h4[0],order:h4.slice(0,6).join(','),settings:!!e.querySelector('.stg,.stw,[data-dcs],[data-fl]'),inHeader:!!hd&&hd.contains(cl)}});
  ok(hp.first==='PASS'&&hp.order==='PASS,RUN,KICK,4TH DOWN,DEFENSE,ON A PHONE','the HOW TO PLAY overlay starts with PASS and runs PASS, RUN, KICK, 4TH DOWN, DEFENSE (v2.49 cards) ('+hp.order+')');
  ok(!hp.settings&&hp.inHeader,'the CONTROLS overlay has no settings rows and CLOSE sits in the header');
  await p.context().close()}
 /* 12: PLAY UPRIGHT */
 {const p=await page(b,390,844);
  const r=await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.upSet(false);pp.startGame();pp.fit();return{turn:pp.turn(),has:!!document.getElementById('tUp')}})()`);
  ok(r.turn&&r.has,'a touch phone held upright shows the turn prompt with a PLAY UPRIGHT button');
  await p.click('#tUp');
  const a=await p.evaluate(()=>({up:window.__pp.upOn(),turn:window.__pp.turn()}));
  ok(a.up&&!a.turn,'PLAY UPRIGHT turns on UPRIGHT PLAY and goes straight to the game');
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('tExit')).backgroundColor)==='rgb(255, 212, 0)','EXIT stays the yellow button');
  await p.context().close()}
 /* 13+14+15: one yellow button, MY LEAGUES, the selected style, credits wording */
 {const p=await page(b,844,390);
  await p.evaluate(`(()=>{const pp=window.__pp;pp.openMenu();pp.hmOpen('new')})()`);
  const yn=await yellow(p);
  await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);const yh=await yellow(p);
  await p.evaluate(()=>window.__pp.openCoach());const yu=await yellow(p);
  await p.evaluate(()=>{const pp=window.__pp;pp.openMenu();window.__pp.hmOpen('lg')});const yl=await yellow(p);
  ok(yh<=1&&yl<=1&&yu<=1&&yn<=1,'at most one yellow button: hub '+yh+', MY LEAGUES '+yl+', UPGRADES '+yu+', NEW LEAGUE '+yn);
  const lg=await p.evaluate(()=>[...document.querySelectorAll('#menu button')].map(x=>x.textContent.trim()));
  ok(lg.includes('NEW LEAGUE')&&lg.includes('JOIN LEAGUE')&&lg.includes('BACKUPS AND CODES')&&!lg.includes('IMPORT')&&!lg.includes('BACK UP ALL LEAGUES')&&!lg.includes('RESTORE FROM CODE'),'MY LEAGUES: NEW LEAGUE, JOIN LEAGUE, BACKUPS; the other three are behind it ('+lg.filter(x=>/LEAGUE|BACKUP|IMPORT|RESTORE/.test(x)).join(', ')+')');
  await p.evaluate(()=>document.querySelector('[data-hm=bks]').click());
  const sh=await p.evaluate(()=>[...document.querySelectorAll('#bks button')].map(x=>x.textContent.trim()));
  ok(sh.includes('IMPORT')&&sh.includes('BACK UP ALL LEAGUES'),'BACKUPS opens a sheet with IMPORT and BACK UP ALL LEAGUES ('+sh.join(', ')+')');
  await p.evaluate(()=>{document.querySelector('#bks [data-hm=bksx]').click()});
  ok(await p.evaluate(()=>!document.getElementById('bks').classList.contains('on')),'the sheet closes');
  await p.evaluate(()=>window.__pp.openSet());
  const sel=await p.evaluate(()=>{const b=document.querySelector('#gset [aria-pressed="true"]'),c=b&&getComputedStyle(b);return c?[c.backgroundColor,c.color]:null});
  ok(sel&&sel[0]==='rgb(255, 255, 255)'&&sel[1]==='rgb(16, 20, 42)','the selected side of an ON/OFF row is white with dark text ('+sel+')');
  await p.evaluate(()=>{window.__pp.S().credits=50;window.__pp.openCoach()});
  const up=await p.evaluate(()=>{const b=document.querySelector('#coach [data-up]'),c=getComputedStyle(b),g=b.querySelector('.gn');return{bg:c.backgroundColor,g:g&&getComputedStyle(g).color,t:b.textContent}});
  ok(up.bg!=='rgb(255, 212, 0)'&&up.g==='rgb(78, 224, 138)'&&/^\+\d$/.test(up.t),'UPGRADES "+N" is a normal button with a green N ('+JSON.stringify(up)+')');
  const cl=await p.evaluate(()=>(document.querySelector('#coach .hbcr')||{}).textContent);
  ok(/^Credits 50\. \d+ upgrades cost 50 or less\./.test(cl),'the UPGRADES line reads "Credits 50. N upgrades cost 50 or less." ('+(cl||'').slice(0,60)+')');
  await p.evaluate(()=>window.__pp.renderHub());
  const hub=await p.evaluate(()=>{const r=document.querySelector('#hub [data-go=up]');return{t:r.textContent,b:(r.querySelector('.hbbd')||{}).className}});
  ok(/UPGRADES/.test(hub.t)&&/50 credits to spend/i.test(hub.t)&&/good/.test(hub.b||''),'the hub row says "50 credits to spend" with a green badge ('+hub.t+')');
  await p.context().close()}
 /* 16a: the timeout chip; 16b: the opponent return TD extra point; 16d: same-color pair */
 {const p=await page(b,844,390);
  const r=await p.evaluate(`(()=>{const pp=window.__pp;${NEWL};pp.startGame();${PRESNAP};const G=pp.G(),q=G.qLen,out={};
   const at=c=>{G.clock=c;pp.ghUpdate();return!document.getElementById('bTo').classList.contains('hide')};
   out.q1=at(q*4-60);out.q2=at(q*2+60);out.q3=at(q+60);out.q4=at(60);return out})()`);
  ok(!r.q1&&!r.q3&&r.q2&&r.q4,'the TIMEOUT chip shows only in the last 2 minutes of Q2 and Q4 (Q1 '+r.q1+', Q2 '+r.q2+', Q3 '+r.q3+', Q4 '+r.q4+')');
  const t=await p.evaluate(`(()=>{const pp=window.__pp,G=pp.G();const go=v=>{const o0=G.op;Math.random=()=>v;pp.pickSix(60);return G.op-o0};return{good:go(.5),miss:go(.99)}})()`);
  ok(t.good===7&&t.miss===6,'an opponent return touchdown rolls the extra point (good = '+t.good+', missed = '+t.miss+')');
  const u=await p.evaluate(`(()=>{const pp=window.__pp,G=pp.G(),S=pp.S();const red='#e23b4a';S.uni.jersey.main=red;G.opp.uni=JSON.parse(JSON.stringify(S.uni));G.oc={c:red,d:red};pp.unisSet();const U=pp.unis();return{sw:U.sw,opp:U.opp.jersey.main,me:U.me.jersey.main,dE:U.dE}})()`);
  ok(u.sw&&(u.opp==='#ffffff'||parseInt(u.opp.slice(1,3),16)>200&&parseInt(u.opp.slice(3,5),16)>200&&parseInt(u.opp.slice(5,7),16)>200)&&u.me==='#e23b4a','a same-color pair: the opponent wears WHITE (plain white, or the team\'s own WHITE jersey), your jersey never changes ('+JSON.stringify(u)+')');
  await p.context().close()}
 await b.close();
 console.log(fails?'FAILURES '+fails+' of '+n:'ALL '+n+' CHECKS PASSED');process.exit(fails?1:0)})();
