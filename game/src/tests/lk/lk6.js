/* v2.33 Milestone 3: phone-size layout of the new screens (join, linked hub card with long messages, waiting hub, leave question, help text) in portrait and landscape at two phone sizes.
   Needs the game served at http://localhost:8140/index.html (as the other browser suites) and Chrome. Prints PASS/FAIL per screen and size; no pictures are made. */
const {chromium}=require('playwright');
const H=require('./lkh.js');const{check,summary,sleep}=H;
const URL=process.env.PP_URL||'http://localhost:8140/index.html';
const SIZES=[['portrait 390x844',390,844],['landscape 844x390',844,390],['small portrait 360x640',360,640],['small landscape 640x360',640,360]];
(async()=>{
 /* a linked save made by the real code path: a friend that joined, played, bought, with a queue */
 const world=await H.newWorld(),cm=await H.commissioner(world,'A VERY LONG LEAGUE NAME FOR PHONE CHECKS',4242);
 const f=await H.friend(world,'lay');await f.join(cm.code,2,'A FRIEND WITH A LONG NAME ABCDEFGHIJ');
 await f.pp.lnPlayGo();f.pp.startGame();const G=f.pp.G();G.me=24;G.op=17;f.pp.endGame();await sleep(20);await f.pp.lnFlush();
 const S=f.S();S.credits+=10;f.net=false;f.pp.stdBuy('up','def',f.pp.upCost(S.r.def));f.pp.saveNow();
 const dump={};for(let i=0;i<f.env.w.localStorage.length;i++){const k=f.env.w.localStorage.key(i);dump[k]=f.env.w.localStorage.getItem(k)}
 const id=S.id,code=cm.code;
 const b=await chromium.launch({executablePath:process.env.PP_CHROME||'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const[name,w,h]of SIZES){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2});
  await ctx.addInitScript(d=>{try{localStorage.clear();for(const k in d)localStorage.setItem(k,d[k]);localStorage.setItem('pixelPigskin.rot','off')}catch(e){}},dump);
  const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(URL);await p.waitForTimeout(500);
  /* what to look at on a screen: nothing sticks out to the right or left, no text is cut off inside its box, and the last control can be scrolled into view */
  const audit=async(scr)=>p.evaluate(sel=>{const root=document.getElementById(sel);if(!root||!root.classList.contains('on'))return{err:'screen '+sel+' not shown'};
   const W=innerWidth,bad=[];
   root.querySelectorAll('*').forEach(e=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;const r=e.getBoundingClientRect();if(!r.width||!r.height)return;
    let p=e.parentElement,inScroll=false;while(p&&p!==root){const o=getComputedStyle(p).overflowX;if(o==='auto'||o==='scroll'){inScroll=true;break}p=p.parentElement}
    if(!inScroll&&(r.right>W+1.5||r.left<-1.5))bad.push('sticks out: '+e.tagName+'.'+(e.className||'')+' '+Math.round(r.left)+'..'+Math.round(r.right)+' '+(e.textContent||'').slice(0,30));
    if(e.tagName==='BUTTON'&&!inScroll&&e.scrollWidth>e.clientWidth+2)bad.push('button text cut: '+(e.textContent||'').slice(0,30))});
   const btns=[...root.querySelectorAll('button')].filter(e=>getComputedStyle(e).display!=='none');
   const sc=root.scrollHeight>root.clientHeight+2||document.scrollingElement.scrollHeight>innerHeight+2;
   const last=btns[btns.length-1];let reach=true;if(last){last.scrollIntoView({block:'end'});const r=last.getBoundingClientRect();reach=r.bottom<=innerHeight+2&&r.top>=-2}
   return{bad:bad.slice(0,5),reach,scroll:sc,buttons:btns.length}},scr);
  const rep=async(label,scr)=>{const r=await audit(scr);check(name+': '+label+(r.err?' ('+r.err+')':''),!r.err&&r.bad.length===0&&r.reach,JSON.stringify(r))};
  /* the hub of the linked league with every kind of message on it */
  await p.evaluate(id=>{const pp=window.__pp;pp.hmPlay(id)},id);await p.waitForTimeout(400);
  await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),k=S.lnk;k.note="THE COMMISSIONER'S RESULT STANDS: WEEK 12 WAS 17-24 (YOU SENT 31-10) | NEW SEASON: UPGRADES YOU HAD NOT SENT YET WERE DISCARDED (2). 6 CREDITS GIVEN BACK.";k.err='THE CLOUD REFUSED THIS. THE RULES FOR LINKED LEAGUES MAY NOT BE PUBLISHED YET.';
   k.queue=k.queue.filter(x=>x.k==='up');k.queue.push({k:'sub',s:S.std.ssn,w:S.std.wk,gi:0,a:S.stm,b:(S.stm+1)%8,pa:21,pb:20,t:Date.now(),st:'fail',n:2,e:'THE CLOUD REFUSED THIS. THE RULES FOR LINKED LEAGUES MAY NOT BE PUBLISHED YET.'});pp.renderHub()});
  await rep('hub: linked card with a note, an error, a failed result and a waiting upgrade','hub');
  await p.evaluate(()=>{window.__pp.LN.sure='leave';window.__pp.renderHub()});await rep('hub: the LEAVE question','hub');
  await p.evaluate(()=>{window.__pp.LN.sure=null;const S=window.__pp.S();S.lnk.st='claimed';window.__pp.renderHub()});await rep('hub: CLAIMED BY ANOTHER DEVICE','hub');
  await p.evaluate(()=>{const S=window.__pp.S();S.lnk.st=null;S.over='elim';window.__pp.renderHub()});await rep('waiting hub (out of the playoffs)','hub');
  await p.evaluate(()=>{const S=window.__pp.S();S.over=null;window.__pp.lgOpenStand()});await p.waitForTimeout(100);await rep('standings with the LINKED line','stand');
  /* control: the audit does see something that sticks out */
  await p.evaluate(()=>{window.__pp.renderHub();const d=document.createElement('button');d.id='ctl';d.className='btn';d.style.cssText='white-space:nowrap;overflow:hidden;width:120px';d.textContent='A BUTTON WITH FAR TOO MUCH TEXT FOR ITS BOX AND IT DOES NOT WRAP '.repeat(4);d.style.maxWidth='120px';document.getElementById('hub').appendChild(d)});
  {const r=await audit('hub');check(name+': control: the audit catches an element that sticks out',r.bad&&r.bad.length>0&&r.buttons>2,JSON.stringify(r))}
  await p.evaluate(()=>{const d=document.getElementById('ctl');if(d)d.remove()});
  /* join screens: code step, team step with long names */
  await p.evaluate(()=>{const pp=window.__pp;pp.show('menu');pp.HOME.tab='lg';pp.HOME.join={step:'code',code:'abc',busy:false,msg:'NO CONNECTION. TRY AGAIN WHEN YOU ARE ONLINE.',nm:'A FRIEND'};pp.renderHome()});await rep('join: code step with a message','menu');
  await p.evaluate(code=>{const pp=window.__pp,t=i=>({i:i,nm:['HARBOR HAWKS','MOUNTAIN LIONS OF THE NORTH','RIVER RATS','CAPITAL CITY KNIGHTS','LONG ISLAND SOUND SHARKS','OLD TOWN CHAMPIONS','BAYSIDE BANDITS','DESERT STORM'][i],slot:i%3===1?{nm:'A PLAYER WITH A VERY LONG NAME INDEED',uid:'x'}:null,mine:false});
   pp.HOME.join={step:'teams',code:code,busy:false,msg:'',nm:'A FRIEND WITH A LONG NAME',pick:0,info:{code:code,lg:'x',meta:{nm:'A VERY LONG LEAGUE NAME FOR THE PHONE LAYOUT CHECK 12345',season:3,wk:7,ph:'reg'},teams:[0,1,2,3,4,5,6,7].map(t),uid:'u'}};pp.renderHome()},code);
  await rep('join: team step, 8 teams, long names','menu');
  await p.evaluate(()=>{window.__pp.HOME.join=null;window.__pp.renderHome()});await rep('MY LEAGUES with a LINKED league in the list','menu');
  await p.evaluate(()=>{const pp=window.__pp;pp.helpOpen(true)});await p.waitForTimeout(100);
  const hp=await p.evaluate(()=>{const e=document.getElementById('hp');return{on:!!e&&e.classList.contains('on'),txt:/LINKED LEAGUE/.test(e?e.textContent:'')}});
  check(name+': help has the LINKED LEAGUE text',hp.on&&hp.txt,JSON.stringify(hp));
  await rep('help text','hp');
  check(name+': no page errors',errs.length===0,errs.join('|').slice(0,200));
  await ctx.close()}
 await b.close();
 process.exit(summary('lk6')?0:1)})().catch(e=>{console.error('CRASH',e&&e.stack||e);process.exit(2)});
