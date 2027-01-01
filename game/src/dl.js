/* own names hidden (#556): 32 names stay in this file, 4 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let DL,dlLoad,dlToday,dlRun,dlOpen,dlHtml,dlDay,dlFgOk;
{dlDay=dlDay$;dlRun=d=>d===dlDay()||d===dlPrev(dlDay());   /* a day streak with this last day still runs */
dlOpen=dlOpen$;dlFgOk=dlFgOk$;dlHtml=dlHtml$;dlLoad=dlLoad$;dlToday=dlToday$;
/* v5.24 (#264, RANKED v3 JOB B): THE DAILY CHALLENGE. A short situation, the same for everyone each day (made from the date, Eastern time), 0-3 stars.
   One counted try a day (leaving counts as 0 stars), then PRACTICE (not counted). Never touches the rating. Starts mid-game with the v3.74 situation start
   (st.js SIT_GO / sitApply) against the day's rival team (rkc.js RK_RIVALS). The challenge ends at the first of: my score, the ball going to the other team,
   time up, the play limit (RED ZONE); LONG COMEBACK plays the game out. Saved on the phone (pixelPigskin.daily) and, signed in, as dy on the profile, so
   FRIENDS can show a TODAY line. Each try goes to gameStats as lg.type 'daily' (the ranked stats queue). */
const DL_KEY='pixelPigskin.daily',DL_ID='daily';
const DL_T={'2MIN':'TWO-MINUTE DRILL',RZ:'RED ZONE',FGR:'FIELD GOAL RANGE',CB:'LONG COMEBACK',KILL:'KILL THE CLOCK',GAUNT:'GAUNTLET'};
const DL_TW={rain:'RAIN: a wet ball',noto:'NO TIMEOUTS',nosug:'NO SUGGESTED PLAYS'};
DL={arm:null,e:null};   /* e: the engine picked on the page, until the app is closed */
/* the day: yyyymmdd in Eastern time (the same day for everyone) */
function dlDay$(t){if(t==null&&window.__DLDAY)return window.__DLDAY;const d=new Date(t==null?Date.now():t);   /* __DLDAY: the tests pick the day */
 try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),g=k=>+p.find(x=>x.type===k).value;return g('year')*10000+g('month')*100+g('day')}
 catch(e){const u=new Date(d.getTime()-5*36e5);return u.getUTCFullYear()*10000+(u.getUTCMonth()+1)*100+u.getUTCDate()}}
const dlYmd=n=>[Math.floor(n/10000),Math.floor(n/100)%100,n%100];
function dlPrev(n){const[y,m,d]=dlYmd(n),u=new Date(Date.UTC(y,m-1,d)-864e5);return u.getUTCFullYear()*10000+(u.getUTCMonth()+1)*100+u.getUTCDate()}
function dlRng(seed){let a=(Math.imul(seed|0,2654435761)^0x5bd1e995)>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
/* the challenge for a day: same date, same challenge, on every phone. v5.75 (#447): a day the owner picked by hand (packs/daily/current.json, checked by packs.js dlCheck) is made from its entry; what the entry
   leaves out, and every other day, comes from the date (dlGen) */
const DL_PK={days:{}};
const dlUse=o=>{const c=dlCheck(o);if(!c.ok)return false;DL_PK.days=c.days;return true};
const dlHand=day=>DL_PK.days[day]||null;
/* v6.29 (#675): PIXEL OR GRIDIRON. The player picks before the day's try (it starts on the engine of SETTINGS), and the try keeps it. GRIDIRON has its own numbers where the same ones were harder or easier
   (claude/pixel-pigskin-ranked-daily-gridiron-numbers.md), and the same game for everybody: SIM (#708, #891), time to throw NORMAL, gambles 3 (pk.js, penew.js, pe.js), the level with its fraction. A day picked by hand keeps the
   numbers it was given. It draws no rain, so a rain day is PIXEL's. Stars of the two don't compare: the engine stands beside them */
const dlCan=c=>c.tw!=='rain'&&n3CanOffer(),dlEng=c=>dlCan(c)&&(DL.e||n3Pick())==='new'?'new':'classic',dlEngN=e=>e==='new'?N3.label:N3.old;
/* v6.74 (#909): PIXEL's four long days four levels down: a normal team won a star in GAUNTLET, FIELD GOAL RANGE, TWO-MINUTE DRILL and LONG COMEBACK 8, 5, 6 and 1 times in 100; more time or a shorter field hardly helped. RED ZONE and KILL THE CLOCK stay */
function dlFor(c,e){const h=dlHand(c.day)||{};if(e!=='new'){if(c.k!=='RZ'&&c.k!=='KILL'&&h.lv===undefined)c.lv=Math.max(1,Math.round((c.lv-4)*10)/10);return c}const s=c.sit=Object.assign({},c.sit);c.e='new';
 if(c.k==='GAUNT'&&h.at===undefined)s.at=15;if(c.k==='KILL'&&h.t===undefined)s.t=60;if((c.k==='KILL'||c.k==='GAUNT')&&h.lv===undefined)c.lv=Math.min(10,Math.round((c.lv+2)*10)/10);return c}
function dlMake(day){const e=dlHand(day);if(!e)return dlGen(day);const c=dlGen(day,e.k),s=c.sit;c.hp=1;
 if(e.me!==undefined){s.me=e.me;s.op=e.op}if(e.t!==undefined)s.t=e.t;if(e.at!==undefined)s.at=e.at;if(e.plays)c.plays=e.plays;if(e.riv!==undefined){c.rv=e.riv;c.riv=RK_RIVALS[e.riv]}if(e.lv!==undefined)c.lv=Math.round(e.lv*10)/10;
 if(e.tw!==undefined){if(c.tw==='noto')s.to.me=dlGen(day,e.k,1).sit.to.me;c.tw=e.tw}if(e.to!==undefined)s.to.me=e.to;if(c.tw==='noto')s.to.me=0;
 if(e.name)c.name=e.name;if(e.k==='RZ')c.goal='A touchdown in '+c.plays+' plays';if(e.k==='FGR')c.goal=s.op>s.me?'Score to take the lead':'Score to break the tie';return c}
function dlGen(day,force,plain){const R=dlRng(day),pick=a=>a[Math.floor(R()*a.length)];
 const k0=pick(['2MIN','RZ','FGR','CB','KILL','GAUNT']),k=force||k0,bi=Math.floor(R()*6),b=[10,14,17,20,21,24][bi];
 /* v5.24 (#278): real football scores (me, them); the same number of draws as v5.23 */
 const sc=(tab,r)=>tab[Math.min(tab.length-1,Math.floor((bi+r)/6*tab.length))];let rv=3+Math.floor(R()*4),lv=rv+1+Math.floor(R()*10)/10,sit,goal,s2,s3,plays=0,full=0;
 if(k==='2MIN'){const[me,op]=sc([[3,7],[7,10],[10,14],[14,17],[17,21],[14,20],[21,24],[20,24],[17,20],[24,28],[10,13],[13,17]],R());sit={q:4,t:35,me,op,at:25,down:1,togo:10,to:{me:1,op:3}};goal='Score to take the lead';s2='with 10 or more seconds left';s3='and no sack'}
 else if(k==='RZ'){const at=R()<.5?90:85;sit={q:1,t:90,me:0,op:0,at,down:1,togo:'G',to:{me:0,op:0}};plays=4;goal='A touchdown in 4 plays';s2='in 2 plays or fewer';s3='on the first play'}
 else if(k==='FGR'){const[me,op]=sc([[7,7],[10,10],[14,14],[17,17],[20,20],[13,14],[20,21],[6,7],[16,17],[21,23],[24,24],[27,28]],R()),d=op-me;sit={q:4,t:20,me,op,at:30,down:1,togo:10,to:{me:1,op:3}};goal=d?'Score to take the lead':'Score to break the tie';s2='with a touchdown';s3='a touchdown and no sack'}
 else if(k==='CB'){const[me,op]=sc([[0,10],[7,17],[10,20],[14,24],[17,27],[13,23]],0);sit={q:4,t:90,me,op,at:25,down:1,togo:10,to:{me:3,op:3}};full=1;goal='Come back and win';s2='with no turnover';s3='by 4 or more, no turnover'}
 else if(k==='KILL'){const[me,op]=sc([[10,7],[17,14],[20,17],[24,21],[27,24],[13,10]],0);sit={q:4,t:45,me,op,at:30,down:1,togo:10,to:{me:0,op:3}};goal='Keep the ball until 0:00';s2='and make a first down';s3='and make two first downs'}
 else{rv=6;lv=7.5;sit={q:1,t:90,me:0,op:0,at:25,down:1,togo:10,to:{me:3,op:3}};goal='Score on one drive';s2='with a touchdown';s3='a touchdown and no sack'}
 const tw=!plain&&R()<1/3?pick(['rain','noto','nosug']):'';if(tw==='noto')sit.to.me=0;
 return{day,k,name:DL_T[k],sit,goal,s2,s3,plays,full,rv,lv:Math.round(lv*10)/10,riv:RK_RIVALS[rv],tw}}
/* the phone's record: today's stars (null = not played), the day streak and the best one, the practice best */
function dlLoad$(){let o=null;try{o=JSON.parse(lsGet(DL_KEY)||'null')}catch(e){o=null}if(!o||o.v!==1)o={v:1,d:0,s:null,st:0,bs:0,pb:null};return o}
function dlSave(o){try{lsSet(DL_KEY,JSON.stringify(o))}catch(e){/*fine: storage*/}}
function dlToday$(){const o=dlLoad(),t=dlDay();return{o,t,played:o.d===t&&o.s!=null,stars:o.d===t?o.s:null,pb:o.d===t?o.pb:null,streak:o.d===t||o.d===dlPrev(t)?o.st|0:0,best:o.bs|0}}
/* the situation line: "Q4 0:35 · 13-17 · OWN 25 · 1 TIMEOUT" */
function dlSitLine(c){const f=c.sit,tos=f.to.me,tl=c.k==='RZ'||c.k==='GAUNT'?'NO CLOCK':'Q'+f.q+' '+sitClk(f.t);
 return[tl,c.k==='RZ'||c.k==='GAUNT'?'':(f.me<f.op?'DOWN '+(f.op-f.me)+' ('+f.me+'-'+f.op+')':f.me>f.op?'UP '+(f.me-f.op)+' ('+f.me+'-'+f.op+')':'TIED '+f.me+'-'+f.op),f.togo==='G'?'1ST AND GOAL AT THE '+(100-f.at):sitSpot(f.at),c.k==='RZ'?c.plays+' PLAYS':tos+' TIMEOUT'+(tos===1?'':'S')].filter(Boolean).join(' · ')}
const dlStar=(on,px)=>`<svg class="dlst${on?' on':''}" viewBox="0 0 24 24" width="${px}" height="${px}" aria-hidden="true"><path d="M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z"/></svg>`;
const dlStars=(n,px)=>`<span class="dlss" role="img" aria-label="${n|0} of 3 stars">${[1,2,3].map(i=>dlStar(i<=n,px)).join('')}</span>`;
/* ---- the screen. v6.01 (#608 29), by Art's approved picture: the rival's player in his colors, a scoreboard, the ball on a strip of field, the three star goals in few words, PLAY ---- */
const DL_SH={'2MIN':['Take the lead','10 seconds left','And no sack'],RZ:['Touchdown','In 2 plays','On the first play'],FGR:['Take the lead','With a touchdown','And no sack'],CB:['Win','No turnover','And win by 4'],KILL:['Keep the ball','A first down','Two first downs'],GAUNT:['Score','A touchdown','And no sack']};
let DLT='c';   /* the tab: c the CHALLENGE, k KNOCKOUT (kop.js) */
function dlHtml$(msg){if(DLT==='k')return KOP.html(msg);const c0=dlMake(dlDay()),e=dlEng(c0),c=dlFor(c0,e),T=dlToday(),f=c.sit,v=rkRival(c.rv*100+150),nc=c.k==='RZ'||c.k==='GAUNT',r=MTE.rec({id:1,name:c.riv,col:v.col}),mc=rtGet().c,at=clamp(f.at,1,99);r.num=54;
 const cell=(l,x,y)=>`<div><small>${l}</small><b class="${y?'y':''}">${x}</b></div>`,sh=DL_SH[c.k].slice();if(c.k==='FGR'&&f.op<=f.me)sh[0]='Break the tie';
 const strip=`<svg class="dlf" viewBox="0 0 476 30" preserveAspectRatio="none" role="img" aria-label="${hmEsc(f.togo==='G'?'First and goal at the '+(100-f.at):'Ball on '+sitSpot(f.at).toLowerCase())}"><rect width="476" height="30" class="g"/><rect width="29" height="30" fill="${mc}"/><rect x="447" width="29" height="30" fill="${v.col.c}"/>${[...Array(9)].map((_,i)=>`<path d="M${29+(i+1)*41.8} 0V30" class="l"/>`).join('')}<path d="M${29+at*4.18+12} 15H445" class="d"/><ellipse cx="${29+at*4.18}" cy="15" rx="12" ry="8.500" class="b"/><path d="M${29+at*4.18-5} 15h10m-7 -2.500v5m2 -5v5m2 -5v5" class="s"/></svg>`;
 const line=msg||(T.played?(T.stars?`You got ${T.stars} star${T.stars===1?'':'s'}`:'No stars today')+(T.o.e?' on '+dlEngN(T.o.e):'')+'. New one at midnight.':'One try counts. Then practice all you like.')+(c0.tw==='rain'&&n3CanOffer()?' Rain plays on '+N3.old+'.':''),
  pk=dlCan(c0)?`<div class="dle" role="group" aria-label="Play it on">${['classic','new'].map(k=>`<button type="button" class="frt${k===e?' on':''}" data-dly="e:${k}" aria-pressed="${k===e}">${dlEngN(k)}</button>`).join('')}</div>`:'';
 return`<div class="sts">${MTE.stand(v.col.c)}<div class="stm">${MTE.man(r,'b',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}<b>${hmEsc(c.riv)}<small>${lvName(c.lv)} DEFENSE</small></b></div>
 <div class="str dlv"><header><h1>DAILY</h1>${KOP.tabs('c')}<span></span><button type="button" class="kbt y" data-dly="home">HOME</button></header>
 <div class="dlb"><h2>${hmEsc(c.name)}${c.tw?` <em>${hmEsc(c.tw==='rain'?'RAIN':DL_TW[c.tw])}</em>`:''}</h2><div>${cell('YOU',f.me)}${cell(hmEsc(c.riv.split(' ').pop()),f.op)}${nc?cell('NO CLOCK','--',1):cell(['1ST','2ND','3RD','4TH'][f.q-1]+' QUARTER',sitClk(f.t),1)}${c.k==='RZ'?cell('PLAYS',c.plays):cell('TIMEOUTS',f.to.me)}</div></div>
 ${strip}<ol class="dls3">${sh.map((x,i)=>`<li class="${T.stars>i?'on':''}">${dlStars(i+1,17)}<span>${x}</span></li>`).join('')}</ol>
 <button type="button" class="stgo" data-dly="${T.played?'practice':'play'}">${T.played?'PRACTICE':'PLAY'}</button><div class="dln">${pk}<p role="status">${hmEsc(line)}${T.streak>1?` <b>${T.streak} days in a row.</b>`:''}</p></div></div></div>`}
function dlOpen$(msg,tab){styFresh();DLT=tab||'c';pkLoad('daily',()=>{if(scrOvOn('dl')&&!dlLive()&&DLT==='c')dlOpen(msg)});const e=scrOvMake('dl');e.innerHTML=dlHtml(msg);try{ttlHide()}catch(x){quiet('dl:dlOpen',x)}scrOvShow('dl');const b=e.querySelector('.stgo');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('dl:dlOpen',x)}}
pkReg('daily',dlUse);
/* ---- start: like a ranked game, a sandboxed exhibition that starts mid-game ---- */
function dlGo(practice){if(G&&G.daily&&!G.daily.done)return;const c0=dlMake(dlDay()),c=dlFor(c0,dlEng(c0)==='new'&&n3PackOk()?'new':'classic'),T=dlToday();if(!practice&&T.played)practice=true;
 let was=null;if(!practice){const o=T.o,t=T.t;was=JSON.stringify(o);o.st=o.d===dlPrev(t)||o.d===t?(o.d===t?o.st|0:(o.st|0)+1):1;o.bs=Math.max(o.bs|0,o.st);o.d=t;o.s=0;o.pb=null;o.hp=c.hp|0;o.e=c.e||'classic';dlSave(o)}   /* the counted try is recorded now: leaving counts as 0; the account hears of it at the first snap, until then leaving gives the try back (#658) */
 const sv={q:XH.q,diff:XH.diff,site:XH.site,me:XH.me,opp:XH.opp};
 XH.q=90;XH.diff=Math.floor(c.lv);XH.site=true;XH.me=null;XH.opp=null;DL.arm={c,pr:practice?1:0,was};SIT_GO=sitNorm(c.sit,90);
 try{scrOvHide('dl');ttlHide();xhGo(true)}finally{DL.arm=null;SIT_GO=null;Object.assign(XH,sv)}}
onGameStart('daily',{before(c){const a=c.daily=DL.arm;
 if(a&&S&&S.sbx){S.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete S.ro;S.id=DL_ID;S.diff=Math.floor(a.c.lv);S.qLen=90;if(EXH)EXH.eng=a.c.e||null;
  if(EXH&&EXH.o){const v=rkRival(a.c.rv*100+150);EXH.o.name=a.c.riv;EXH.o.col=v.col;EXH.o.uni=null;const b=a.c.e?0:Math.max(0,a.c.lv-Math.floor(a.c.lv));EXH.o.off=5+b;EXH.o.def=5+b}}
 },after(c){const a=c.daily;
 if(a&&G&&S&&S.id===DL_ID){G.daily={c:a.c,pr:a.pr,was:a.was,n:0,me0:G.me,op0:G.op,done:0};G.label='DAILY'}
 }});
/* the banner at the start says what it is */
{const b0=showBanner;showBanner=function(t){if(DL.arm&&t==='SITUATION'){const c=DL.arm.c;arguments[0]='DAILY: '+c.name;arguments[1]=c.goal.toUpperCase()+(c.tw?'\nTWIST: '+DL_TW[c.tw].toUpperCase():'')}return b0.apply(this,arguments)}}
/* the twists */
{const w0=flWxGet;flWxGet=function(){if(G&&G.daily&&G.daily.c.tw==='rain')return 1;return w0.apply(this,arguments)}}
{const s0=sugCached;sugCached=function(){if(G&&G.daily&&G.daily.c.tw==='nosug')return[];return s0.apply(this,arguments)}}
/* ---- the end ---- */
const dlLive=()=>!!(G&&G.daily&&!G.daily.done);
function dlStarsOf(D,why){const c=D.c,st=G.st||{},gain=(G.me|0)-(D.me0|0),sk=st.sacks|0,to=st.to|0,fdn=st.fdn|0,used=D.n+1;let ok=false,s2=false,s3=false;
 if(c.k==='2MIN'){ok=why==='score'&&G.me>G.op;s2=ok&&G.clock>=10;s3=s2&&!sk}
 else if(c.k==='RZ'){ok=why==='score'&&gain>=6&&used<=c.plays;s2=ok&&used<=2;s3=ok&&used===1}
 else if(c.k==='FGR'){ok=why==='score'&&G.me>G.op;s2=ok&&gain>=6;s3=s2&&!sk}
 else if(c.k==='CB'){ok=why==='final'&&G.me>G.op;s2=ok&&!to;s3=s2&&G.me-G.op>=4}
 else if(c.k==='KILL'){ok=(why==='time'||why==='score')&&!to;s2=ok&&fdn>=1;s3=ok&&fdn>=2}
 else{ok=why==='score'&&gain>=3;s2=ok&&gain>=6;s3=s2&&!sk}
 return ok?(s3?3:s2?2:1):0}
/* #892 A KICK ON 4TH DOWN, IN THE DAY'S TRY: is it worth a star? Asked of the day's own rule (dlStarsOf): a field goal counts when 3 more points would give a star; a punt never does, the try ends when the ball goes over.
   null = play as in any game (no DAILY, or LONG COMEBACK, which is played out). 4TH-DOWN HELP (sy.js fourthSug) and the late field goal (p4.js lateFgSug) ask it */
function dlFgOk$(){if(!dlLive()||G.daily.c.full)return null;const me=G.me;try{G.me=(me|0)+3;return dlStarsOf(G.daily,'score')>0}finally{G.me=me}}
function dlStat(D,n,why){try{if(typeof rkqAdd==='function'){const st=G.st||{};rkqAdd(JSON.stringify({dv:2,lg:{type:'daily'},g:{pts_for:G.me|0,pts_against:G.op|0,overtime:G.ot?1:0},
  dl:{day:D.c.day,type:D.c.k,twist:D.c.tw||'',eng:D.c.e?'new':'',stars:n,practice:D.pr?1:0,end:why,plays:D.n+(why==='score'?1:0)},st:{att:st.att|0,comp:st.comp|0,pyd:st.pyd|0,ryd:st.ryd|0,to:st.to|0,sacks:st.sacks|0}}));setTimeout(()=>{rkqRun().catch(()=>{})},50)}}catch(e){quiet('dl:dlStat',e)}}
function dlEnd(why){const D=G.daily;if(!D||D.done)return;D.done=1;const n=dlStarsOf(D,why);D.stars=n;
 if(!D.pr){const o=dlLoad();if(o.d===D.c.day){o.s=n;dlSave(o);dlCloudSoon()}}else{const o=dlLoad();if(o.d===D.c.day){o.pb=Math.max(o.pb==null?0:o.pb,n);dlSave(o)}}
dlStat(D,n,why);
 /* v6.76 (#913, 10): the view's big TURNOVER ON DOWNS stays longer than its banner: this box waits until it is gone */
 const ms=n3Game()?Math.min(3000,(N3.sayTil||0)-performance.now()):0;if(ms>60){const g=G;setTimeout(()=>{if(G===g&&G.daily===D)dlOver(D,n,why)},ms);return}dlOver(D,n,why)}
function dlOver(D,n,why){
 const msg=(D.pr?'PRACTICE: ':'')+(n?n+' STAR'+(n===1?'':'S'):'NO STARS')+(n3CanOffer()?' ON '+dlEngN(D.c.e||'classic'):'')+(why==='lost'?' · THE BALL WENT OVER':why==='plays'?' · OUT OF PLAYS':'');
 showBanner(n?'CHALLENGE DONE':'CHALLENGE OVER',msg,1.6,()=>dlLand(n,D.pr),n?'#ffd400':null)}
function dlLand(n,pr){try{gameReset()}catch(e){quiet('dl:dlLand',e)}try{lsDel(GSK+DL_ID)}catch(e){/*fine: storage*/}if(S&&S.sbx){S=XH.prev;XH.prev=null}XH.cache={};show('menu');
 dlOpen(pr?'Practice: '+n+' star'+(n===1?'':'s')+'. It never counts.':'')}
{const a0=afterScore;afterScore=function(){if(dlLive()&&!G.daily.c.full){dlEnd('score');return}return a0.apply(this,arguments)}}
{const o0=oppPossession;oppPossession=function(){if(dlLive()&&!G.daily.c.full){dlEnd('lost');return}return o0.apply(this,arguments)}}
{const t0=timeUp;timeUp=function(){if(dlLive()&&!G.daily.c.full){dlEnd('time');return}return t0.apply(this,arguments)}}
{const c0=continueDrive;continueDrive=function(){if(dlLive()){G.daily.n++;if(G.daily.c.plays&&G.daily.n>=G.daily.c.plays){dlEnd('plays');return}}return c0.apply(this,arguments)}}
{const e0=endGame;endGame=function(){if(dlLive()){dlEnd(G.daily.c.full?'final':'time');return}return e0.apply(this,arguments)}}
/* leaving mid-challenge: the counted try stays at 0 stars; the leave panel's buttons go back to DAILY */
XPK.push(()=>!dlLive()?null:G.daily.pr?{b:['LEAVE PRACTICE','data-dlx="quit"']}:dlFree()?{b:[LVE.LINK,'data-dlx="free"'],p:' Your try today stays.'}:{b:['LEAVE','data-dlx="quit"'],p:' Leaving now gives 0 stars today.'});
/* v6.24 (#658): until the first snap (or kick) the try isn't used */
const dlFree=()=>dlLive()&&!G.daily.pr&&!!G.daily.was&&!G.daily.sn&&(G.mode==='presnap'||G.mode==='banner');
function dlUsed(){if(G&&G.daily&&!G.daily.sn){G.daily.sn=1;if(!G.daily.pr)dlCloudSoon()}}
{const u0=update;update=function(){const r=u0.apply(this,arguments);if(G&&G.daily&&!G.daily.sn&&/^(live|kick|kickaim)$/.test(G.mode))dlUsed();return r}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-dlx],[data-dly]');if(!b)return;
 if(b.dataset.dlx==='free'){if(!dlFree())return;const w=JSON.parse(G.daily.was);G.daily.done=1;xpClose();dlLand(0,0);dlSave(w);dlOpen(LVE.SAY);return}
 if(b.dataset.dlx==='quit'){const pr=G&&G.daily&&G.daily.pr;if(G&&G.daily&&!G.daily.done){G.daily.done=1;dlStat(G.daily,0,'quit')}xpClose();dlLand(0,pr);return}
 const a=b.dataset.dly;const go=pr=>{const k=dlEng(dlMake(dlDay()));n3Start(old=>{if(old===true)DL.e='classic';dlGo(pr)},k)};if(a&&a.startsWith('e:')){DL.e=a.slice(2);const x=$('dl');x.innerHTML=dlHtml('');const f=x.querySelector(`[data-dly="${a}"]`);if(f)f.focus({preventScroll:true})}else if(a==='play')pkFirst('daily',()=>go(false));else if(a==='practice')go(true);else if(a==='home'){scrOvHide('dl');try{renderHome();show('menu');ttlShow(true)}catch(x){quiet('dl:on click',x)}}
 else if(a==='open'){dlOpen()}}catch(x){quiet('dl:on click',x)}});
/* ---- the cloud: dy on the profile {d: the day, s: stars, st: day streak, bs: best} ---- */
/* v5.75 (#447): my phone played the day from the date while a hand-picked one was on (it had no connection), or the other way round: friends had a different challenge, so today's stars are not sent; the streak is */
function dlCloudOf(){const o=dlLoad();if(!o.d)return null;const odd=o.d===dlDay()&&o.s!=null&&o.hp!=null&&!!o.hp!==!!dlHand(o.d);return{d:odd?dlPrev(o.d):o.d,s:odd||o.s==null?0:Math.max(0,Math.min(3,o.s|0)),st:Math.max(0,Math.min(100000,o.st|0)),bs:Math.max(0,Math.min(100000,o.bs|0))}}
let DL_CT=0;function dlCloudSoon(){clearTimeout(DL_CT);DL_CT=setTimeout(()=>{dlCloud().catch(()=>{})},2500)}
async function dlCloud(){if(!(typeof acEmail==='function'&&acEmail())||!FD.me)return;const dy=dlCloudOf();if(!dy)return;if(JSON.stringify(FD.me.dy||null)===JSON.stringify(dy))return;
 const c=await fdConn();await c.ad.update('profiles/'+c.uid,{dy,t:Date.now()});FD.me.dy=dy}
onFdSync('daily',{after({p}){try{if(p){const o=dlLoad(),q=p.dy;
  if(q&&typeof q==='object'&&(q.d|0)>(o.d|0)){o.d=q.d|0;o.s=q.s|0;o.st=q.st|0;o.bs=Math.max(o.bs|0,q.bs|0);dlSave(o)}   /* a new phone takes today's result from the account */
  else if(JSON.stringify(p.dy||null)!==JSON.stringify(dlCloudOf()))dlCloudSoon()}}catch(e){quiet('dl:fdSync',e)}}});
/* ---- FRIENDS: the TODAY line and 3-star news ---- */
function fdTodayHtml(ls){const t=dlDay(),fr=(ls||[]).filter(f=>!f.mine);if(!fr.length)return'';
 const one=f=>{const q=f.dy,on=q&&typeof q==='object'&&(q.d|0)===t;return`<li>${hmEsc(f.nick||'')} ${on?dlStars(q.s|0,12)+'<small>'+(q.s|0)+' star'+((q.s|0)===1?'':'s')+'</small>':'<small>not yet</small>'}${q&&(q.st|0)>1&&((q.d|0)===t||(q.d|0)===dlPrev(t))?'<small class="dlfs">'+(q.st|0)+'-day streak</small>':''}</li>`};
 return`<div class="rklab fdnwh">TODAY'S CHALLENGE</div><ul class="fdtoday">${fr.slice(0,8).map(one).join('')}</ul>`}
{const n0=fdNews;fdNews=function(ls,now){const out=n0.apply(this,arguments);try{const t=now?dlDay(now):dlDay();now=now||Date.now();for(const f of ls||[]){if(f.mine||!f.dy)continue;const q=f.dy;
  if((q.d|0)===t&&(q.s|0)===3)out.push({t:(f.t||now)-2,k:rkKey(f.g?f.r:null),h:`<b>${hmEsc(f.nick||'')}</b> got 3 stars on today's challenge`})}}catch(e){quiet('dl:fdNews',e)}return out.sort((a,b)=>b.t-a.t).slice(0,5)}}
{const h0=fdHtml;fdHtml=function(){let s=h0.apply(this,arguments);try{if(FD.st==='ok'&&FD.list&&FD.list.length>1){const th=fdTodayHtml(FD.list);if(th)s=s.replace(/(<\/ol>)/,'$1'+th)}}catch(e){quiet('dl:fdHtml',e)}return s}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{DL,DL_PK,dlUse,dlGen,dlFor,dlCheck,dlSitLine,dlDay,dlPrev,dlMake,dlLoad,dlSave,dlToday,dlOpen,dlHtml,dlGo,dlEnd,dlStarsOf,dlCloudOf,fdTodayHtml})}catch(e){quiet('dl:start',e)}})}catch(e){quiet('dl:start',e)}
}
