/* v4.73 (#155 BUILD A: SEASON AND KICKS). Screen side only: the sim, the engine and seeded games are unchanged (engine.js has none of this).
   1. AUTO kicks in CASUAL: the kickoff kicks deep and the extra point kicks by itself, no banner, no PLAYS tap.
   2. The season recap: the playoff line says the real finish (semifinal + 3rd-place game); the recap is written once per season and kept (ai.js).
   3. Season stakes: a one-line note on the GAME tab in the last two weeks and the playoffs; the result screen says where you stand;
      a SEASON N card after NEXT SEASON; a level change gets one line; a new season never opens against last season's week-1 opponent.
   4. THEIR DRIVE (CASUAL and STANDARD): when they score, or on a drive of 4+ plays, a short card over the OPPONENT DRIVE banner (about 4 s, a tap skips).
      The box score's other-team column shows what the sim tracks and leaves the rest empty (no rows of "-").
   6. Wind: one wording and one number everywhere (windWords; stk.js's gust uses the same mph). */

/* ---------- 1. AUTO kicks in CASUAL ---------- */
const kkAutoNow=()=>{try{return kicksAuto()&&styShows('autoKickNow')&&!!G&&!G.tut&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)}catch(e){return false}};
{const k0=showKickoffChoice,p0=showPatChoice;
 showKickoffChoice=function(){const r=k0.apply(this,arguments);if(kkAutoNow())queueMicrotask(()=>{try{if(G&&G.mode==='kickoff')INP.call('deep')}catch(e){quiet('ssn:showKickoffChoice',e)}});return r};
 showPatChoice=function(){const r=p0.apply(this,arguments);if(kkAutoNow())queueMicrotask(()=>{try{if(G&&G.mode==='patchoice')INP.call('xp')}catch(e){quiet('ssn:showPatChoice',e)}});return r}}

/* ---------- 6. wind: one number, one wording ("WIND 7 MPH, AT YOUR BACK, BLOWING RIGHT") ---------- */
const windMph=(c,a)=>Math.round(Math.hypot(c||0,a||0)*1.5);
function windWords(c,a){const m=windMph(c,a);if(!m)return'NO WIND';const p=['WIND '+m+' MPH'];
 if(Math.abs(a||0)>=.5)p.push(a>0?'AT YOUR BACK':'IN YOUR FACE');if(Math.abs(c||0)>=.5)p.push(c>0?'BLOWING RIGHT':'BLOWING LEFT');return p.join(', ')}
windTxt=function(){try{if(!G||!G.wind||OL.on||G.online)return'';const c=G.wind.c,a=windAl();return windMph(c,a)?windWords(c,a):''}catch(e){return''}};

/* ---------- 2. the playoff line on the season-end screen ---------- */
function ssPoFinish(L){try{const R=L.poRes;if(!R||!R.length)return null;const me=S&&S.std?S.stm:L.me,tot=S&&S.std&&S.std.shape?stdRoundsOf(S.std.shape):lgCfg(L).rnd.length,top=Math.max(...R.map(q=>q.r));
  const mine=[];for(const q of R)for(const g of q.games)if(g[0]===me||g[1]===me)mine.push({r:q.r,g,cons:q.r===top&&q.games.length>1&&L.champ!=null&&g[0]!==L.champ&&g[1]!==L.champ});
  if(!mine.length)return null;const sc=x=>{const a=x.g[0]===me?x.g[2]:x.g[3],b=x.g[0]===me?x.g[3]:x.g[2];return[a,b]},rn=r=>r===tot-1?'final':r===tot-2?'semifinal':String((lgCfg(L).rnd||[])[r]||'round '+(r+1)).toLowerCase();
  const last=mine[mine.length-1];
  if(L.champ===me){const[a,b]=sc(last);return{txt:'won the title',score:a+'-'+b}}
  if(last.cons){const[a,b]=sc(last),pre=mine.filter(x=>!x.cons).pop(),ps=pre?sc(pre):null;
   return{txt:'lost in the '+(pre?rn(pre.r):'semifinal')+(ps?' '+ps[0]+'-'+ps[1]:'')+'; '+(a>b?'won':a<b?'lost':'tied')+' the 3rd-place game',score:a+'-'+b,cons:1}}
  const[a,b]=sc(last);return{txt:(a>b?'won':a<b?'lost in':'tied')+' the '+rn(last.r),score:a+'-'+b}}catch(e){return null}}
lgPoLine=function(L,cf){const f=ssPoFinish(L);if(!f)return'';return`<p class="sm">${hmEsc('Playoffs: '+f.txt+(f.cons?' '+f.score:' '+f.score))}</p>`};

/* ---------- 3. season stakes ---------- */
/* an 8-team Standard league (no shape): every way the last one or two weeks can go (my games and the others', +7 / -7), ranked with the league's own rank() */
function ssClinch(){try{const L=S.std;if(!S.std||!L||L.shape||S.phase!=='reg'||S.lnk)return null;
  const nW=L.sch.length,w0=S.week|0,left=nW-w0;if(left<1||left>2)return null;const me=S.stm,N=L.rules&&L.rules.league&&L.rules.league.playoffTeams|0;if(!N)return null;
  const games=[];for(let w=w0;w<nW;w++)for(const[h,a]of L.sch[w])games.push([h,a,h===me||a===me]);if(games.length>14)return null;
  const mineIx=games.map((g,i)=>g[2]?i:-1).filter(i=>i>=0),othIx=games.map((g,i)=>g[2]?-1:i).filter(i=>i>=0);
  const run=(myWin)=>{let inAll=true,inAny=false,topAll=true;for(let m=0;m<(1<<othIx.length);m++){
    const T=L.teams.map(t=>({rc:t.rc.slice()}));const put=(h,a,hw)=>{const H=T[h].rc,A=T[a].rc;if(hw){H[0]++;A[1]++;H[3]+=7;A[4]+=7}else{H[1]++;A[0]++;A[3]+=7;H[4]+=7}};
    othIx.forEach((gi,k)=>{const[h,a]=games[gi];put(h,a,!!(m>>k&1))});mineIx.forEach(gi=>{const[h,a]=games[gi];put(h,a,h===me?myWin:!myWin)});
    const ord=STD.rank({rs:L.rs,ssn:L.ssn,teams:T},0),p=ord.indexOf(me);if(p<N)inAny=true;else inAll=false;if(p>1)topAll=false}
   return{inAll,inAny,topAll}};
  return{left,win:run(true),loss:run(false)}}catch(e){return null}}
function ssStake(){try{if(!S||!S.lg||S.over||S.lnk)return'';const L=LG(),cf=lgCfg(L);
  if(S.phase==='playoff'){const lb=lgLabel(),r=L.po&&L.po.round|0,tot=S.std&&S.std.shape?stdRoundsOf(S.std.shape):cf.rnd.length;
   if(lb==='CONSOLATION')return'Out of the title race. One more game: 3rd place.';
   if(r>=tot-1)return'The title game: win and you are champions.';
   const nx=String(cf.rnd[r+1]||'').toLowerCase();return cap1(String(lb).toLowerCase())+': win to reach the '+(r+1===tot-1?'final':nx||'next round')+'.'}
  const c=ssClinch();if(!c)return'';const W=c.win,both=c.left>1?'Win both':'Win';
  if(c.loss.inAll)return c.loss.topAll?'You have clinched a home playoff game.':W.topAll?"You're in the playoffs. "+both+' and you clinch a home playoff game.':"You're in the playoffs.";
  if(W.inAll)return W.topAll?both+' and you clinch a home playoff game.':both+" and you're in.";
  if(W.inAny)return both+' and get some help to make the playoffs.';
  return'Out of the playoff race. Play for pride.'}catch(e){return''}}
/* where you stand, for the result screens */
function ssStand(){try{if(!S||!S.lg||S.lnk)return'';const L=LG(),me=S.std?S.stm:L.me,t=L.teams[me];
  if(S.over==='missed')return'Missed the playoffs. Finished '+String(lgRank(me)).toLowerCase()+' in '+lgGrp(L,t)+'.';
  if(S.over==='champ')return'Champions!';
  if(S.over){const f=ssPoFinish(L);return f?'Season over: '+f.txt+'.':'Season over.'}
  if(S.phase==='playoff'){const st=ssStake();return st||'In the playoffs.'}
  if(!S.week)return'';const pl='Place: '+String(lgRank(me)).toLowerCase()+' in '+lgGrp(L,t)+'.',st=ssStake();return st?pl+' '+st:pl}catch(e){return''}}
/* a new season never opens against last season's week-1 opponent (a week of the first half swaps in; both halves keep their games) */
function ssFreshWeek1(prevOpp){try{if(prevOpp==null||prevOpp<0||S.lnk)return;const sch=S.std?S.std.sch:S.lg&&S.lg.sched,me=S.std?S.stm:S.lg&&S.lg.me;if(!Array.isArray(sch)||sch.length<2)return;
  const opp=w=>{for(const[a,b]of sch[w]){if(a===me)return b;if(b===me)return a}return -1};if(opp(0)!==prevOpp)return;
  const half=S.std&&!S.std.shape?Math.floor(sch.length/2):sch.length;for(let k=1;k<half;k++)if(opp(k)!==prevOpp&&opp(k)>=0){const t=sch[0];sch[0]=sch[k];sch[k]=t;return}}catch(e){quiet('ssn:ssFreshWeek1',e)}}
function ssWeek1Opp(){try{const sch=S.std?S.std.sch:S.lg&&S.lg.sched,me=S.std?S.stm:S.lg&&S.lg.me;if(!Array.isArray(sch)||!sch[0])return -1;for(const[a,b]of sch[0]){if(a===me)return b;if(b===me)return a}}catch(e){quiet('ssn:ssWeek1Opp',e)}return -1}
/* v4.76 (#170): the season-end title shrinks until it fits beside HOME (never breaks inside a word) */
function ssFitTitle(){try{const h=document.querySelector('#season>h1');if(!h)return;h.style.fontSize='';let f=parseFloat(getComputedStyle(h).fontSize)||28,g=0;
  const tw=()=>{const rg=document.createRange();rg.selectNodeContents(h);return rg.getBoundingClientRect().width};const room=()=>h.getBoundingClientRect().width;   /* v4.80 (#183): compare drawn width with drawn width; on iPad the menus are zoomed 1.15x, so the range (zoomed) against clientWidth (not) always looked too wide and the title shrank to 10 px */
  while((tw()>room()+1||h.scrollWidth>h.clientWidth+1)&&f>10&&g++<40){f-=1;h.style.setProperty('font-size',f+'px','important')}}catch(e){quiet('ssn:ssFitTitle',e)}}
{const e0=showSeasonEnd;showSeasonEnd=function(){const r=e0.apply(this,arguments);try{ssFitTitle();requestAnimationFrame(ssFitTitle)}catch(e){quiet('ssn:showSeasonEnd',e)}return r}}
{const n0=newSeason;newSeason=function(){let card=null,w1=-1;
  try{if(S&&S.lg&&!S.lnk){const L=LG(),me=S.std?S.stm:L.me,r=L.rec[me]||{},f=ssPoFinish(L);
    card={from:S.season|0,rec:(r.w|0)+'-'+(r.l|0)+(r.t?'-'+r.t:''),fin:S.over==='champ'?'won the title':S.over==='missed'?'missed the playoffs':f?f.txt:'out in the playoffs'};w1=ssWeek1Opp()}}catch(e){quiet('ssn:newSeason',e)}
  const r=n0.apply(this,arguments);
  try{if(card&&S&&S.season===card.from+1){ssFreshWeek1(w1);card.s=S.season;S.ssc=card;save();if(document.getElementById('hub')&&document.getElementById('hub').classList.contains('on'))renderHub()}}catch(e){quiet('ssn:newSeason',e)}
  return r}}
function ssCard(){try{const c=S&&S.ssc;if(!c||c.s!==S.season||(S.week|0)>0||S.phase!=='reg'||c.done)return'';const o=hbNext(),lv=lvNext();
  return`<div class="card ssc" role="region" aria-label="Season ${c.s}"><div class="ssct">SEASON ${c.s}</div>
  <p>${hmEsc('Last season: '+c.rec+' · '+c.fin+'.')}</p><p>${hmEsc('First game: '+(o&&o.name?o.name:'')+' · '+siteTxt(o&&o.home).toLowerCase()+'.')}</p>
  <p>${hmEsc((styShows('levelLine')?'Level: '+lv+' · ':'')+(S.credits|0)+' credits to spend'+(upAuto()?' (spent for you)':'')+'.')}</p>
  <button type="button" class="btn xs alt" data-ssc="ok">GOT IT</button></div>`}catch(e){return''}}
/* the level the next game plays, said once when it changes ("Level: PRO now. The first game played one level easier.") */
function ssLevel(){try{if(!S||!S.lg||!S.id)return'';const K='pixelPigskin.lvseen';let m={};try{m=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch(e){/*fine: storage*/}const v=lvNext(),w0=m[S.id],was=w0&&!/·/.test(w0)&&v.replace(/ · \d+/,'')===w0?v:w0;if(v!==w0){m[S.id]=v;try{localStorage.setItem(K,JSON.stringify(m))}catch(e){/*fine: storage*/}}   /* v4.76: kept on the device, not in the save (a draw of the hub never changes the league) */
  if(!was||was===v)return'';const plain=v.replace(/ \(first game\)$/,'');return'Level: '+plain+' now.'+(/\(first game\)/.test(was)&&!/\(first game\)/.test(v)?' The first game played easier.':'')}catch(e){return''}}
{const h0=hbHub;hbHub=function(){let h=h0.apply(this,arguments);try{const st=ssStake(),lv=ssLevel(),cd=ssCard();
  const ln=[st,lv].filter(Boolean).map(t=>`<div class="hbstk">${hmEsc(t)}</div>`).join('');
  if(ln){const i=h.indexOf('class="pst"');const j=i<0?-1:h.indexOf('</div>',i);if(j>0)h=h.slice(0,j+6)+ln+h.slice(j+6)}
  if(cd){const k=h.indexOf('<div class="hbcols">');if(k>0)h=h.slice(0,k)+cd+h.slice(k)}}catch(e){quiet('ssn:hbHub',e)}return h}}
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-ssc]');if(!b)return;try{if(S&&S.ssc){S.ssc.done=1;save()}const c=b.closest('.ssc');if(c)c.remove()}catch(x){quiet('ssn:on click',x)}});
/* the result screens: one "where you stand" line under the score */
{const e0=endGameShow;endGameShow=function(d){const r=e0.apply(this,arguments);try{if(d&&!d.exh&&!(G&&G.exh)){const t=ssStand(),p=document.getElementById('post');
  if(t&&p&&!p.querySelector('.ssst')){const at=p.querySelector('h1'),e=document.createElement('p');e.className='ssst';e.textContent=t;if(at&&at.nextElementSibling)at.nextElementSibling.after(e);else p.appendChild(e)}}}catch(x){quiet('ssn:endGameShow',x)}return r}}
{const f0=foSimShow;foSimShow=function(){const r=f0.apply(this,arguments);try{const t=ssStand(),u=document.querySelector('#post .fres');if(t&&u&&!u.querySelector('.ssst')){
  const li=document.createElement('li');li.className='ssst';li.textContent=t;u.appendChild(li);const pl=[...u.children].find(x=>/^PLACE/i.test(x.textContent||'')&&x!==li);if(pl&&/^Place:/.test(t))pl.remove()}}catch(e){quiet('ssn:foSimShow',e)}return r}}

/* ---------- 4. THEIR DRIVE ---------- */
const TD={s:null,el:null,bn:null};
{const a0=simOpp;simOpp=function(){const s=a0.apply(this,arguments);TD.s=s;return s}}
{const b0=simOppDrv;simOppDrv=function(){const s=b0.apply(this,arguments);TD.s=s;return s}}
const tdWant=s=>{try{return!!s&&!!G&&!G.online&&!G.dfo&&!(typeof OL!=='undefined'&&OL.on)&&styShows('tdShow')&&((s.pts|0)>0||(s.plays|0)>=4)}catch(e){return false}};
function tdBest(s){try{let b=null;for(const p of s.pl||[]){const m=/^(?:Go for it: )?(Run|Pass) \+(\d+)/.exec(p.desc||'');if(!m)continue;const y=+m[2];if(!b||y>b.y||(p.td&&y===b.y))b={y,k:m[1].toLowerCase(),td:!!p.td}}
  if(!b){const t=(s.pl||[]).find(p=>p.td);return t?'Best play: the touchdown.':''}return'Best play: '+(/^(8|11|18)$|^8\d$/.test(String(b.y))?'an ':'a ')+b.y+'-yard '+(b.td?'touchdown ':'')+b.k+'.'}catch(e){return''}}
function tdLines(s){const n=s.plays|0,yd=Math.max(0,Math.round(s.yd||0)),k=s.sub||s.kind;
 const res=k==='td'?'Touchdown, +'+s.pts:k==='fg'?'Field goal, +3':k==='fgm'?'Missed field goal':k==='punt'?'They punted':k==='to'?'Your defense took it away':k==='cut'?'Time ran out':(s.pts|0)>0?'+'+s.pts:'';
 return[n+(n===1?' play':' plays')+', '+yd+' yards'+(res?' · '+res:''),tdBest(s)].filter(Boolean)}
function tdClear(){try{if(TD.el)TD.el.remove()}catch(e){quiet('ssn:tdClear',e)}TD.el=null;TD.bn=null}
{const s0=showBanner;showBanner=function(t,sub,secs,fn,col,tc){if(t==='TOUCHDOWN!'&&sub==='EXTRA POINT OR TWO?'&&kkAutoNow())sub='';   /* v4.76 (#170): CASUAL kicks the extra point itself, so no question */const s=TD.s;let want=false;try{want=t==='OPPONENT DRIVE'&&tdWant(s)}catch(e){quiet('ssn:showBanner',e)}
  if(want)secs=Math.max(secs,4);const r=s0.call(this,t,sub,secs,fn,col,tc);
  if(want){try{tdClear();const e=document.createElement('div');e.className='tdc';e.setAttribute('role','status');
    e.innerHTML=`<div class="tdct">THEIR DRIVE</div>${tdLines(s).map(x=>`<p>${hmEsc(x)}</p>`).join('')}<div class="tdcs">TAP TO GO ON</div>`;
    e.addEventListener('pointerdown',ev=>{ev.preventDefault();ev.stopPropagation();try{INP.skip()}catch(x){quiet('ssn:on pointerdown',x)}tdClear()});
    (document.getElementById('app')||document.body).appendChild(e);TD.el=e;TD.bn=G.bn;G.bn.tdc=1}catch(x){quiet('ssn:showBanner',x)}}
  TD.s=null;return r}}
(function tdLoop(){try{if(TD.el&&(!G||G.bn!==TD.bn||G.mode!=='banner'))tdClear()}catch(e){quiet('ssn:tdLoop',e)}requestAnimationFrame(tdLoop)})();
/* the box score: the other team's column shows the sim's numbers; the rows the sim doesn't track stay empty */
{const x0=boxHTML;boxHTML=function(fin){let h=x0.apply(this,arguments);try{if(!G||G.online)return h;
  h=h.replace(/(<h4>TEAM STATS<\/h4><table>[\s\S]*?<\/table>)/,m=>m.replace(/<td>-<\/td><\/tr>/g,'<td></td></tr>').replace(/(<tr><td>DRIVES \/ PLAYS<\/td>)<td>-<\/td>/,'$1<td></td>'));
  h=h.replace("THE OPPONENT'S DRIVES ARE SIMULATED, SO ONLY ITS SCORING, YARDS AND TURNOVERS ARE TRACKED.","THEIR DRIVES ARE SIMULATED: THEIR COLUMN SHOWS YARDS, SCORES, TURNOVERS, DRIVES AND PLAYS.")}catch(e){quiet('ssn:boxHTML',e)}return h}}

{const h0=tnHalfLine;tnHalfLine=function(){try{if(!styShows('halfTips'))return null}catch(e){quiet('ssn:tnHalfLine',e)}return h0.apply(this,arguments)}}   /* v4.76 (#170): CASUAL halftime has no reading-you tip */
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{showKickoffChoice:()=>showKickoffChoice(),showPatChoice:()=>showPatChoice(),gpItems:()=>gpItems(),showBanner:(...a)=>showBanner(...a),boxHTML:f=>boxHTML(f),windTxt:()=>windTxt(),dcSit:()=>dcSit(),styMix,tdClear,lgPoLine:(L,c)=>lgPoLine(L,c),ssWeek1Opp,renderHub:()=>renderHub(),showSeasonEnd:()=>showSeasonEnd(),ssClinch,ssStake,ssStand,ssPoFinish,ssCard,ssLevel,tdLines,tdWant,TD,windWords,windMph,kkAutoNow,ssFreshWeek1})}catch(e){quiet('ssn:start',e)}});
/* v4.82 (#187 item 1): CASUAL halftime has no tip (the cn.js "TRY:" line still showed; #170 item 7) */
{const t0=cnTryLine;cnTryLine=function(){try{if(!styShows('halfTips'))return null}catch(e){quiet('ssn:cnTryLine',e)}return t0.apply(this,arguments)}}
{const h0=showHalfShow;showHalfShow=function(d){try{if(!styShows('halfTips')&&d){d=Object.assign({},d,{tryl:null});if(d.tnl)d.tnl=String(d.tnl).replace(/\s*TRY:[^.]*\./g,'').trim()||null}}catch(e){quiet('ssn:showHalfShow',e)}return h0.call(this,d)};try{engOn("HALF",showHalfShow)}catch(e){quiet('ssn:start',e)}}   /* engOn keeps the function it was given, so the wrapper registers itself; the 2nd-half plan's TRY: too (htPlan) */
