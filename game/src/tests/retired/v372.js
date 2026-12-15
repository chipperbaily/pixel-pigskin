/* v3.72 (Dec 11, 2026) CLARITY PASS: rating words and "out of 10", the credits table and COST n, setting names, play descriptions (SUGGESTED cards, the full-list strip, BOOK), names that never break mid-word.
   usage: NODE_PATH=/tmp/nm/node_modules node v372.js */
const {chromium}=require('playwright');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const w8=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:7[2-9]|[89]\d))"/.test(src),'0: version 3.72 or newer');
 /* play names: byte-for-byte the names of the v3.71 library (the backup of pd.js) */
 const names=f=>{const s=fs.readFileSync(f,'utf8'),a=s.indexOf('const NFLC=['),b=s.indexOf('\n];',a);return[...s.slice(a,b).matchAll(/\{name:'([^']+)'/g)].map(m=>m[1])};
 const bk=['/mnt/user-data/outputs/v372/bk/pd.js','/home/claude/t/v372_pd_old.js'].find(f=>fs.existsSync(f));
 if(bk){const o=names(bk),nw=names('/home/claude/pp/pd.js');ok(o.length>=68&&JSON.stringify(o)===JSON.stringify(nw.filter(n=>n!=='POWER'&&n!=='QB SNEAK'))&&new Set(o.slice(0,68)).size===68,'P1: the play names (the 68 and the old lists after them) are byte-for-byte unchanged')}
 /* settings names (source) */
 const hs=fs.readFileSync('/home/claude/pp/hs.js','utf8'),hm=fs.readFileSync('/home/claude/pp/hm.js','utf8');
 ok(/HELP FOR A WEAK TEAM/.test(hs)&&!/sc\(`RELIEF`\)/.test(hs),'S1: league SETTINGS: RELIEF is now "Help for a weak team"');
 ok(/COMPUTER TEAMS IMPROVE/.test(hs)&&/COMPUTER TEAMS IMPROVE/.test(hm)&&!/sc\(`AI TRAINING`\)|crow\('AI TRAINING'/.test(hs+hm),'S2: AI TRAINING is "Computer teams improve" in SETTINGS and NEW LEAGUE');
 ok(!/Next drive\./.test(src)&&/OPPONENTS PLAY A LITTLE SOFTER\. TAKES EFFECT NEXT DRIVE\./.test(src),'S3: no bare "Next drive." left; the relief line says what it does');
 ok(/You manage 10 key players; the game handles the rest\./.test(src)&&/You manage 10; the game does the rest\./.test(src)&&/THE SCOUTING NOTE UNDER AN OPPONENT'S NAME GIVES A HINT/.test(hm),'S4: MANAGE and TEAM PERSONALITIES lines');
 ok(/SUGGESTED = THE TOP PLAY THE GAME RECOMMENDS FOR THE DOWN AND DISTANCE/.test(src)&&/ADVANCED ISN\\'T STRONGER, JUST MORE CHOICES\. ONLINE GAMES USE BASIC\./.test(src)&&/Online uses the (14|'\+DEF_BASIC\.length\+') basic calls/.test(src)&&/slower also makes each quarter take longer in real time/i.test(src),'S5: default call, defense playbook, online and game speed lines');
 ok(/Join league: play a season with friends/.test(hm),'S6: the JOIN LEAGUE line on MY LEAGUES');
 ok(/THE NUMBERS ARE YOUR RECEIVERS: TAP ONE TO THROW TO HIM/i.test(src)&&/PULL FARTHER FOR MORE POWER/i.test(src)&&/STRAIGHT DOWN AIMS STRAIGHT; WIND PUSHES THE BALL/i.test(src),'S7: receiver numbers (HOW TO PLAY and the pre-snap tip) and the kick screen lines');
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const page=async(W,H)=>{const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return{p,c,errs}};
 {const{p,c,errs}=await page(844,390);
  /* logic: words, credits */
  const u=await p.evaluate(()=>{const pp=window.__pp,o={};
   o.w=[pp.rtWord(5,[1,3,5]),pp.rtWord(2,[2,3,4,5,6]),pp.rtWord(3.7,[2,3,4,5,6]),pp.rtWord(4,[2,3,4,5,6]),pp.rtWord(4.4,[2,3,4,5,6]),pp.rtWord(5,[2,3,4,5,6.2])];
   const C=pp.CR_EARN();o.C=C;o.g=[pp.crGame(true,false,false,null,3).cr,pp.crGame(true,false,false,null,14).cr,pp.crGame(false,true,false).cr,pp.crGame(false,false,false).cr,pp.crGame(true,false,true,null,0).cr,pp.crGame(true,false,false,'sim').cr,pp.crGame(false,true,false,'sim').cr,pp.crGame(false,false,false,'sim').cr];
   o.why=pp.crWhy(8,pp.crGame(true,false,false,null,14),[['RIVALRY WIN',2]]);o.why1=pp.crWhy(4,pp.crGame(true,false,false,null,0),[]);o.line=pp.crEarnLine();
   const L=pp.NFLC;o.ds=L.map(q=>q.ds||'');o.n=L.length;return o});
  ok(JSON.stringify(u.w)==='["LEAGUE BEST","WEAK","BELOW AVERAGE","AVERAGE","ABOVE AVERAGE","TOP"]','R1: rating words from the league average, the best gets LEAGUE BEST ('+u.w.join(', ')+')');
  ok(JSON.stringify(u.g)==='[4,5,3,2,6,3,2,1]','C1: the credits table pays what the game always paid: played win 4 (+1 by 14), tie 3, loss 2, playoff win +2; sim 3/2/1 ('+u.g+')');
  const C=u.C,want=`Win +${C.play.win} (+${C.play.big} more by ${C.play.bigBy}+) · tie +${C.play.tie} · loss +${C.play.loss} · playoff win +${C.poWin} · title +${C.title} · new season +${C.season}`;
  ok(u.line.startsWith(want)&&u.line.includes(`Sim games: win +${C.sim.win} · tie +${C.sim.tie} · loss +${C.sim.loss}`),'C2: the earn line is built from the table: "'+u.line+'"');
  ok(u.why===' (win +4, won by 14+ +1, rivalry win +2, milestone +1)'&&u.why1==='','C3: the final screen says why: "+8 credits'+u.why+'"; a plain win adds nothing');
  ok(u.n>=68&&u.ds.every(d=>d.length>0&&d.length<=40),'P2: all '+u.n+' library plays have a description of 40 characters or fewer (longest '+Math.max(...u.ds.map(d=>d.length))+')');
  ok(new Set(u.ds).size===u.n,'P3: every description is its own');
  /* the team picker (NEW LEAGUE) */
  await p.evaluate(()=>window.__pp.ttlShow(true));await w8(200);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='NEW LEAGUE'&&x.getBoundingClientRect().width);b&&b.click()});await w8(400);
  const tp=await p.evaluate(()=>{const bs=[...document.querySelectorAll('[data-pick]')].filter(x=>x.getBoundingClientRect().width);const T=document.querySelector('.tpk');
   return{n:bs.length,w:bs.map(x=>{const e=x.querySelector('.tbw');return e?e.textContent:''}),r:bs.map(x=>{const e=x.querySelector('.tbr');return e?+e.textContent:null}),tpk:T?T.textContent:'',over:bs.filter(x=>x.scrollWidth>x.clientWidth+1).length}});
  const best=Math.max(...tp.r);
  ok(tp.n>=8&&tp.w.every(x=>x)&&tp.w.filter(x=>x==='league best').length===tp.r.filter(v=>v===best).length&&tp.r.every((v,i)=>v!==best||tp.w[i]==='league best'),'R2: the team picker: a word with every rating, the best team "league best" ('+tp.w.slice(0,4).join(', ')+' ...)');
  ok(/Higher = a stronger team \(easier to win\)\. Pick a weaker team for a challenge\./.test(tp.tpk)&&(tp.tpk.match(/out of 10/g)||[]).length===1,'R3: the picker line and one "out of 10" note');
  ok(tp.over===0,'R4: no team button overflows at 844 x 390');
  /* the hub */
  await p.evaluate(async()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('CLRTEST','NFL'),5);await new Promise(r=>setTimeout(r,200));pp.renderHub()});await w8(300);
  const hb=await p.evaluate(()=>{const h=document.getElementById('hub'),ws=[...h.querySelectorAll('.up .rtw')].map(x=>x.textContent),i=h.querySelector('.hbri');
   return{ws,ups:h.querySelectorAll('.up').length,txt:h.innerText,info:i?i.textContent:'',full:i&&i.querySelector('.stfull')?i.querySelector('.stfull').hidden:null}});
  ok(hb.ws.length===4&&hb.ws.every(x=>/^(weak|below average|average|above average|top|league best)$/.test(x)),'R5: the hub: a word with OFFENSE and DEFENSE for both teams ('+hb.ws.join(', ')+')');
  ok((hb.txt.match(/out of 10/gi)||[]).length===1&&hb.full===true,'R6: the hub: one "Ratings are out of 10" note, the detail behind (i)');
  await p.evaluate(()=>document.querySelector('#hub .hbri .stI').click());await w8(80);
  ok(await p.evaluate(()=>{const f=document.querySelector('#hub .hbri .stfull');return!f.hidden&&/QB, receivers, run game and line/.test(f.textContent)}),'R7: (i) opens "Offense comes from your QB, receivers, run game and line..."');
  /* UPGRADES */
  const up=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S();S.credits=40;pp.openCoach();await new Promise(r=>setTimeout(r,200));const e=document.getElementById('coach');
   return{line:(e.querySelector('.crearn')||{}).textContent||'',cost:[...e.querySelectorAll('.buy b.gn')].map(x=>x.textContent),plus:[...e.querySelectorAll('.buy')].filter(x=>/^\+\d/.test(x.textContent.trim())).length,t:e.innerText}});
  ok(up.line.startsWith(want),'C4: UPGRADES shows the earn line under the credits line');
  ok(up.cost.length>5&&up.cost.every(x=>/^COST \d+$/.test(x))&&up.plus===0,'C5: every buy button says COST n ('+up.cost.slice(0,3).join(', ')+')');
  ok(/opponents play a little tougher, so games stay close/i.test(up.t)&&!/PLAY HARDER IF YOU PULL AHEAD/i.test(up.t),'C6: the pull-ahead line in plain words');
  /* the call sheet */
  const cs=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
   const S=pp.S();S.dcall='SUGGESTED';const G=pp.G();G.down=1;pp.openCalls();await w(100);const e=document.getElementById('pcs');
   const sg=[...e.querySelectorAll('.sugl .sgr')].map(x=>x.textContent),sm=[...e.querySelectorAll('.sugl .sgm')].map(x=>x.textContent);
   const ds=pp.NFLC.map(q=>q.ds);
   e.querySelector('[data-a="tab"][data-t="ALL"]').click();await w(80);
   const gb=[...e.querySelectorAll('.pgrid [data-p]')],pick=gb[8],i=+pick.dataset.p,nm=S.plays[i].name;pick.click();await w(80);
   const st=e.querySelector('.pcstrip'),o={sg,sm,lib:sg.every(x=>ds.includes(x)),open:pp.PC.on,strip:st?st.textContent:'',nm,want:pp.pcDs(S.plays[i])};
   e.querySelector('.pcstrip [data-a="callit"]').click();await w(80);o.after={on:pp.PC.on,call:pp.callPlay()?pp.callPlay().name:null};return o});
  ok(cs.sg.length===3&&new Set(cs.sg).size===3&&cs.lib,'P4: the 3 SUGGESTED cards show three different play descriptions ('+cs.sg.join(' | ')+')');
  ok(cs.sm.length>=2,'P5: the route summary stays on the cards ('+cs.sm.join(' | ')+')');
  ok(cs.open&&cs.strip.includes(cs.nm)&&cs.strip.includes(cs.want)&&/CALL IT/.test(cs.strip),'P6: a tap in the full list shows the strip: "'+cs.strip+'"');
  ok(!cs.after.on&&cs.after.call===cs.nm,'P7: CALL IT calls that play and closes the sheet');
  /* BOOK > OFFENSE */
  const bo=await p.evaluate(async()=>{const pp=window.__pp;pp.closeCalls&&pp.closeCalls();try{pp.shGo('book')}catch(e){}await new Promise(r=>setTimeout(r,200));const e=document.getElementById('book');pp.boDraw();await new Promise(r=>setTimeout(r,100));
   return{n:e.querySelectorAll('.bkc').length,d:e.querySelectorAll('.bkc .bkds').length,first:(e.querySelector('.bkc .bkds')||{}).textContent}});
  ok(bo.n>=60&&bo.d===bo.n,'P8: BOOK > OFFENSE: a description on each library play ('+bo.d+' of '+bo.n+', e.g. "'+bo.first+'")');
  /* my own play: no description until I add one */
  const mine=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),q=JSON.parse(JSON.stringify(S.plays[0]));q.name='MY PLAY';q.p[0].d=q.p[0].d+2;delete q.ds;const a=pp.pcDs(q);q.ud='Quick out: my favorite';return[a,pp.pcDs(q)]});
  ok(mine[0]===''&&mine[1]==='Quick out: my favorite','P9: a play of my own has no description unless I type one');
  ok(errs.length===0,'E1: no page errors ('+errs.slice(0,2).join(' | ')+')');
  await c.close()}
 /* names never break mid-word (DOM), two phone sizes */
 for(const[W,H]of[[844,390],[667,375]]){const{p,c}=await page(W,H);
  const r=await p.evaluate(async()=>{const pp=window.__pp,w=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('NMTEST',0);pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
   pp.openCalls();await w(80);const e=document.getElementById('pcs');e.querySelector('[data-a="tab"][data-t="ALL"]').click();await w(120);
   const bad=[];let words=0;for(const b of e.querySelectorAll('.pgrid [data-p]')){const sp=b.querySelector('span');for(const nw of b.querySelectorAll('.nw')){words++;const rc=nw.getClientRects();if(rc.length!==1||nw.offsetWidth>sp.clientWidth+1)bad.push(nw.textContent)}}
   const nm=[...e.querySelectorAll('.pgrid [data-p] span')].map(s=>[...s.querySelectorAll('.nw')].map(x=>x.textContent).join(' '));
   return{bad,words,cards:e.querySelectorAll('.pgrid [data-p]').length,same:nm.every((x,i)=>x===pp.S().plays[+e.querySelectorAll('.pgrid [data-p]')[i].dataset.p].name)}});
  ok(r.cards>=60&&r.words>0&&r.bad.length===0,'P10: '+W+' x '+H+': no play name breaks mid-word ('+r.cards+' cards'+(r.bad.length?'; broken: '+r.bad.slice(0,4).join(', '):'')+')');
  ok(r.same,'P11: '+W+' x '+H+': the names on the cards read exactly as the play names');
  await c.close()}
 await b.close();console.log(fails?`${fails} of ${n} FAILED`:`all ${n} passed`);process.exit(fails?1:0)})();
