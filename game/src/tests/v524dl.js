/* v5.24 (#264, RANKED v3 JOB B): the DAILY CHALLENGE. The same day gives the same challenge; every type starts in its situation; stars by type; one counted
   try then practice; the day streak and the ET day; the TODAY line; the HOME button. usage: node v524dl.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const vp={width:844,height:390};const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={},q=s=>document.querySelector(s);
  o.same=JSON.stringify(pp.dlMake(20261218))===JSON.stringify(pp.dlMake(20261218));o.diff=JSON.stringify(pp.dlMake(20261218))!==JSON.stringify(pp.dlMake(20261219));
  const days=[];let d=20261201;for(let i=0;i<120;i++){days.push(d);const[y,m,dd]=[Math.floor(d/10000),Math.floor(d/100)%100,d%100];const u=new Date(Date.UTC(y,m-1,dd)+864e5);d=u.getUTCFullYear()*10000+(u.getUTCMonth()+1)*100+u.getUTCDate()}
  const ks={},tw={};let twn=0;for(const x of days){const c=pp.dlMake(x);ks[c.k]=ks[c.k]||x;if(c.tw){twn++;tw[c.tw]=1}}o.types=Object.keys(ks).sort().join(',');o.twists=Object.keys(tw).sort().join(',');o.twn=twn;
  o.et=[pp.dlDay(Date.UTC(2026,11,18,4,59)),pp.dlDay(Date.UTC(2026,11,18,5,1))].join(',');o.prev=pp.dlPrev(20270101);
  /* every type starts in its situation (the leave panel ends each one) */
  o.start={};const waitPre=async()=>{for(let i=0;i<150;i++){const G=pp.G();if(G&&G.mode==='presnap')return true;await Wt(30)}return false};
  for(const k of ['2MIN','RZ','FGR','CB','KILL','GAUNT']){window.__DLDAY=ks[k];localStorage.removeItem('pixelPigskin.daily');const ch=pp.dlMake(ks[k]);
   pp.dlOpen();await Wt(50);q('#dl [data-dly="play"]').click();const pre=await waitPre();const G=pp.G(),f=ch.sit;
   o.start[k]={pre,daily:!!(G&&G.daily),me:G.me===f.me,op:G.op===f.op,los:G.los===f.at,clk:(k==='RZ'||k==='GAUNT')?true:G.clock===f.t,to:G.to.me===f.to.me,opp:G.opp&&G.opp.name===ch.riv,count:pp.dlLoad().s===0&&pp.dlLoad().d===ks[k]};
   pp.xpOpenNow();await Wt(60);const lb=q('[data-dlx="quit"]');o.start[k].leave=!!lb;if(lb)lb.click();await Wt(150);o.start[k].back=!!q('#dl.on')&&/PRACTICE/.test(q('#dl').textContent)&&pp.dlToday().played&&pp.dlToday().stars===0}
  /* stars by type, from the end state */
  window.__DLDAY=ks['2MIN'];localStorage.removeItem('pixelPigskin.daily');pp.dlGo(true);await waitPre();const G=pp.G(),D=G.daily,set=(k,me,op,clk,st,n)=>{D.c=Object.assign({},D.c,{k,plays:k==='RZ'?4:0,full:k==='CB'?1:0});D.me0=me[0];G.me=me[1];G.op=op;G.clock=clk;G.st=Object.assign({},G.st,st);D.n=n||0};
  const S=[];
  set('2MIN',[13,19],17,12,{sacks:0});S.push(pp.dlStarsOf(D,'score'));set('2MIN',[13,19],17,6,{sacks:0});S.push(pp.dlStarsOf(D,'score'));set('2MIN',[13,16],17,30,{});S.push(pp.dlStarsOf(D,'score'));set('2MIN',[13,13],17,30,{});S.push(pp.dlStarsOf(D,'lost'));
  set('RZ',[0,7],0,90,{},0);S.push(pp.dlStarsOf(D,'score'));set('RZ',[0,7],0,90,{},2);S.push(pp.dlStarsOf(D,'score'));set('RZ',[0,7],0,90,{},1);S.push(pp.dlStarsOf(D,'score'));set('RZ',[0,3],0,90,{},1);S.push(pp.dlStarsOf(D,'score'));
  set('FGR',[19,22],20,2,{sacks:1});S.push(pp.dlStarsOf(D,'score'));set('FGR',[19,26],20,2,{sacks:1});S.push(pp.dlStarsOf(D,'score'));set('FGR',[19,26],20,2,{sacks:0});S.push(pp.dlStarsOf(D,'score'));
  set('CB',[10,24],20,0,{to:1});S.push(pp.dlStarsOf(D,'final'));set('CB',[10,21],20,0,{to:0});S.push(pp.dlStarsOf(D,'final'));set('CB',[10,27],20,0,{to:0});S.push(pp.dlStarsOf(D,'final'));
  set('KILL',[23,23],20,0,{to:0,fdn:0});S.push(pp.dlStarsOf(D,'time'));set('KILL',[23,23],20,0,{to:0,fdn:1});S.push(pp.dlStarsOf(D,'time'));set('KILL',[23,23],20,0,{to:0,fdn:2});S.push(pp.dlStarsOf(D,'time'));set('KILL',[23,23],20,10,{to:1,fdn:2});S.push(pp.dlStarsOf(D,'lost'));
  set('GAUNT',[0,3],0,90,{});S.push(pp.dlStarsOf(D,'score'));set('GAUNT',[0,7],0,90,{sacks:2});S.push(pp.dlStarsOf(D,'score'));set('GAUNT',[0,7],0,90,{sacks:0});S.push(pp.dlStarsOf(D,'score'));
  o.stars=S.join('');
  /* RED ZONE: the 4th play without a touchdown ends it (practice keeps the counted result) */
  D.c=pp.dlMake(ks['RZ']);G.daily.c=Object.assign({},pp.dlMake(ks['2MIN']),{k:'RZ',plays:4});D.n=3;pp.continueDriveNow?pp.continueDriveNow():null;
  pp.xpOpenNow();await Wt(60);const lb=q('[data-dlx="quit"]');o.prLeave=lb&&/LEAVE PRACTICE/.test(lb.textContent);if(lb)lb.click();await Wt(150);
  /* the streak: yesterday played -> +1; a missed day -> 1 */
  const t=ks['KILL'];window.__DLDAY=t;localStorage.setItem('pixelPigskin.daily',JSON.stringify({v:1,d:pp.dlPrev(t),s:2,st:3,bs:3,pb:null}));o.carry=pp.dlToday().streak===3&&!pp.dlToday().played;
  pp.dlGo(false);await waitPre();o.st1=pp.dlLoad().st===4&&pp.dlLoad().bs===4;pp.xpOpenNow();await Wt(60);q('[data-dlx="quit"]').click();await Wt(150);
  localStorage.setItem('pixelPigskin.daily',JSON.stringify({v:1,d:pp.dlPrev(pp.dlPrev(t)),s:2,st:3,bs:3,pb:null}));o.gone=pp.dlToday().streak===0;pp.dlGo(false);await waitPre();o.st2=pp.dlLoad().st===1&&pp.dlLoad().bs===3;pp.xpOpenNow();await Wt(60);q('[data-dlx="quit"]').click();await Wt(150);
  /* one counted try: PLAY becomes PRACTICE */
  o.again=!q('#dl [data-dly="play"]')&&!!q('#dl [data-dly="practice"]');
  /* the stats queue got the tries */
  const rq=pp.rkqRead();o.stats=rq.q.filter(x=>/"type":"daily"/.test(x.d)).length;
  /* FRIENDS: TODAY line; HOME: the DAILY button */
  const F=pp.FD;F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};F.list=[{uid:'u1',nick:'BOB',r:512,g:30,t:Date.now(),dy:{d:t,s:3,st:4,bs:6}},{uid:'u3',nick:'ANN',r:640,g:50,dy:{d:pp.dlPrev(t),s:1,st:1,bs:2}},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1}];F.reqs=[];F.out=[];
  pp.fdShow();await Wt(60);const tl=q('#fd .fdtoday');o.today=tl?tl.textContent.replace(/\s+/g,' ').trim():'';o.news3=/BOB got 3 stars/.test(q('#fd').textContent);
  localStorage.removeItem('pixelPigskin.daily');o.hb=pp.dlHomeBtn();
  return o});
 ok(r.same&&r.diff,'the same day gives the same challenge; another day another');
 ok(r.types==='2MIN,CB,FGR,GAUNT,KILL,RZ','all six types turn up in 120 days: '+r.types);ok(r.twists==='nosug,noto,rain'&&r.twn>20&&r.twn<60,'twists about 1 day in 3 ('+r.twn+' of 120): '+r.twists);
 ok(r.et==='20261217,20261218','the day changes at midnight Eastern: '+r.et);ok(r.prev===20261231,'the day before Jan 1 is Dec 31');
 for(const k in r.start){const s=r.start[k];ok(Object.values(s).every(Boolean),k+' starts in its situation vs the rival, counts at once, leaves to DAILY with 0 stars: '+JSON.stringify(s))}
 ok(r.stars==='310031201231231230123','stars by type: '+r.stars);
 ok(r.prLeave,'practice: LEAVE PRACTICE');ok(r.carry&&r.st1&&r.gone&&r.st2,'the day streak: yesterday +1, a missed day starts again at 1, best kept');
 ok(r.again,'after the counted try: PRACTICE, no second counted try');ok(r.stats>=8,'each try is queued for gameStats as lg.type daily ('+r.stats+')');
 ok(/BOB.*3 stars.*4-day streak/.test(r.today)&&/ANN.*not yet/.test(r.today)&&!/CHIP/.test(r.today)&&r.news3,'FRIENDS: TODAY line and 3-star news: '+r.today);
 ok(/DAILY/.test(r.hb)&&/fddot/.test(r.hb),'HOME: DAILY with a dot until today is played');
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();
