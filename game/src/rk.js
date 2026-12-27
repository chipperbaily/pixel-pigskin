/* ---------- v5.14 (#245) RANKED, version 1. Design: claude/pixel-pigskin-prompt-ranked-v1.md ----------
   One rating on this phone (pixelPigskin.ranked = {v:1, r: null before placement, hist: last games newest first}). No cloud, no leaderboard.
   RATING = LEVEL x 100: rating 437 plays the level 4 bot with every difficulty term (DK, df.js) moved .37 of the way to level 5. Floor 100, no ceiling:
   above 1000 the bot is level 10 and its team's offense and defense go up .5 for every 100 points.
   PLACEMENT: the first game is at rating 200 (level 2); it places you at 200 + 5 x margin (margin -20..+20), so 100..300.
   A GAME: margin m (-20..+20, no ties); s = .6 + .4 m/20 on a win, .4 - .4 |m|/20 on a loss; change = round(K (s - .5)); K up 80 -> 40 from rating 100 to 1000,
   K down 40 -> 60 (flat beyond). FORFEIT = a loss by 20.
   THE GAME: QUICK PLAY's throwaway league (xhGo) with fixed settings: both teams flat 5, no upgrades, 90 s quarters, the player's own playbook, offense
   only (no CALL YOUR DEFENSE), game speed 3 + .4 (rating/100 - 1) between 3 and 5, sudden-death overtime again and again until someone scores,
   no credits, no league touched. A game in progress is kept (the throwaway league in pixelPigskin.rkS, the snapshot in pixelPigskin.g.ranked, gs.js)
   for RESUME; a snapshot that can't be resumed is dropped and not counted. */
const RK_KEY='pixelPigskin.ranked',RKS_KEY='pixelPigskin.rkS',RK_ID='ranked';
const RK_RANKS=[['COPPER','#d9714a','#8f3a1c'],['BRONZE','#b48a4e','#6b4f22'],['SILVER','#c8ccd2','#7d838c'],['GOLD','#f2c230','#a07c10'],['PLATINUM','#dfe6ee','#8fa3b5'],
 ['EMERALD','#2fbf71','#137a45'],['DIAMOND','#8fe3ff','#3b9fc4'],['ALL-PRO','#3b6cff','#1d3a9e'],['LEGEND','#b04cff','#6a1fa8'],['HALL OF FAME','#ffd84a','#9c6b00']];
const RKD={st:null,arm:null};
function rkLoad(){if(RKD.st)return RKD.st;let o=null;try{o=JSON.parse(lsGet(RK_KEY)||'null')}catch(e){o=null}
 if(!o||o.v!==1||!(o.r===null||(typeof o.r==='number'&&isFinite(o.r)))||!Array.isArray(o.hist))o={v:1,r:null,hist:[]};
 if(!(o.g>=0&&Number.isInteger(o.g)))o.g=o.r==null?0:Math.max(1,o.hist.length);   /* v5.16: ranked games played (the account rating compares it); a v5.14 rating counts its history */
 RKD.st=o;return o}
function rkSave(){try{lsSet(RK_KEY,JSON.stringify(RKD.st))}catch(e){/*fine: storage*/}}
const rkRankIx=r=>r==null?-1:clamp(Math.floor(r/100)-1,0,9);
const rkRankName=r=>r==null?'PLACEMENT':RK_RANKS[rkRankIx(r)][0];
const rkLevel=r=>clamp(r/100,1,10);   /* the bot level as a number (4.37) */
const rkSpeed=r=>clamp(3+.4*(r/100-1),3,5);   /* the game speed curve (also normal games: spdLevel) */
const rkBoost=r=>r>1000?.5*(r-1000)/100:0;
function rkK(r,win){const t=clamp((r-100)/900,0,1);return win?80-40*t:40+20*t}
/* v5.25 (#286, owner: close wins worth more): a WIN goes from the win-by-1 value to the win-by-20 value at that rating (straight line in the margin);
   both come from the anchors below, a straight line in the rating between them, flat above 1000. LOSSES unchanged (rkK down curve). */
const RK_WIN=[[100,20,40],[500,15,31],[800,12,27],[1000,6,20]];
function rkWin(r,m){const A=RK_WIN;let a=A[0],b=A[0];if(r>=A[A.length-1][0])a=b=A[A.length-1];else for(let i=1;i<A.length;i++)if(r<=A[i][0]){a=A[i-1];b=A[i];break}
 const t=b[0]===a[0]?0:clamp((r-a[0])/(b[0]-a[0]),0,1),w1=a[1]+(b[1]-a[1])*t,w20=a[2]+(b[2]-a[2])*t;return Math.round(w1+(w20-w1)*(clamp(m,1,20)-1)/19)}
function rkDelta(r,me,op){const m=clamp(me-op,-20,20);if(m>0)return rkWin(r,m);const s=.4-.4*Math.abs(m)/20;return Math.round(rkK(r,false)*(s-.5))}
const rkPlace=(me,op)=>Math.max(100,200+5*clamp(me-op,-20,20));
/* the result of one game (or a forfeit): the new rating, history, and what the post screen says */
/* what other files do with it: the ONE list, see partList in p2.js. c = {me, op, how} and, after, a = what is returned */
const RKRES=partList(['board',   /* wl.js   before: games played before this one */
 'season',   /* sea.js   the season's best rank; no season change in the middle */
 'stats',    /* rks.js   the career numbers */
 'career',   /* rkc.js   wins, streak, best win, RANK PROTECTED (it may change a.r1) */
 'history',  /* rkl.js   the LAST GAMES notes, the peak */
 'send']);   /* fd.js    after, first of all: the result goes to the account */
const onRankedResult=(name,part)=>RKRES.add(name,part);
function rkApply(me,op,how){const c={me,op,how};try{RKRES.before(c);c.a=rkApplyCore(me,op,how);RKRES.after(c)}finally{RKRES.done(c)}return c.a}
function rkApplyCore(me,op,how){const st=rkLoad(),r0=st.r,pl=r0==null,r1=pl?rkPlace(me,op):Math.max(100,r0+rkDelta(r0,me,op)),lv=pl?2:rkLevel(r0);
 st.r=r1;st.g=(st.g|0)+1;st.hist.unshift({me,op,lv:Math.round(lv*100)/100,d:pl?null:r1-r0,r:r1,pl:pl?1:0,ff:how==='ff'?1:0,t:Date.now()});st.hist=st.hist.slice(0,20);rkSave();
 return{r0,r1,pl,lv,up:!pl&&rkRankIx(r1)>rkRankIx(r0),down:!pl&&rkRankIx(r1)<rkRankIx(r0)}}
/* ---- the badge: one shield shape for all ten, in the rank's colours; the gems facet, the top three get stars, a laurel and a ring ---- */
function rkBadge(r,px){const i=rkRankIx(r),c=i<0?['','#59606e','#30353f']:RK_RANKS[i],f=c[1],d=c[2],id='rkg'+i+'_'+(px|0);
 const sh='M32 4 L56 12 L56 32 C56 46 46 55 32 60 C18 55 8 46 8 32 L8 12 Z';
 const gem=i===5||i===6?'<path d="M32 18 L42 28 L32 44 L22 28 Z" fill="#fff" opacity=".45"/><path d="M22 28 H42" stroke="#fff" stroke-width="1.5" opacity=".6"/>':'';
 const ball='<ellipse cx="32" cy="31" rx="11" ry="7" fill="'+d+'" opacity=".55"/><path d="M27 31 H37 M30 29 V33 M32 29 V33 M34 29 V33" stroke="#fff" stroke-width="1.3" opacity=".8"/>';
 const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 -5 L1.5 -1.6 L5 -1.5 L2.3 .8 L3.1 4.5 L0 2.5 L-3.1 4.5 L-2.3 .8 L-5 -1.5 L-1.5 -1.6 Z" fill="#fff"/>`;
 const stars=i===7?star(32,14,1):i===8?star(25,14,.9)+star(39,14,.9):i===9?star(22,15,.8)+star(32,12,1)+star(42,15,.8):'';
 const laurel=i>=8?'<path d="M14 40 C12 30 14 22 20 16 M50 40 C52 30 50 22 44 16" stroke="#fff" stroke-width="2" fill="none" opacity=".75"/>':'';
 const ring=i===9?'<path d="'+sh+'" fill="none" stroke="#fff6c8" stroke-width="3" transform="translate(32 32) scale(.86) translate(-32 -32)"/>':'';
 const q=i<0?'<text x="32" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="#cfd4dc" font-family="system-ui,sans-serif">?</text>':(gem||ball);
 return`<svg class="rkbdg" viewBox="0 0 64 64" width="${px}" height="${px}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${f}"/><stop offset="1" stop-color="${d}"/></linearGradient></defs><path d="${sh}" fill="url(#${id})" stroke="${d}" stroke-width="2.5"/><path d="M32 7 L53 14 L53 20 L11 20 L11 14 Z" fill="#fff" opacity=".22"/>${ring}${laurel}${q}${stars}</svg>`}
/* ---- a game in progress ---- */
function rkSaved(){try{const t=lsGet(RKS_KEY);if(!t)return null;const o=JSON.parse(t);return o&&o.v===1&&o.S&&o.rk?o:false}catch(e){return false}}
function rkDrop(){try{lsDel(RKS_KEY)}catch(e){/*fine: storage*/}try{lsDel(GSK+RK_ID)}catch(e){/*fine: storage*/}}
function rkCanResume(){const o=rkSaved();if(!o)return false;try{const p0=S;S=o.S;const g=gsPeek(RK_ID);S=p0;return !!g&&g.exh}catch(e){return false}}
/* ---- start, resume, forfeit, leave ---- */
function rkGo(){const st=rkLoad();if(rkSaved())return;   /* one ranked game at a time */
 const r=st.r==null?200:st.r,lv=Math.floor(rkLevel(r)),rk={r,lv,frac:r<1000?rkLevel(r)-lv:0,boost:rkBoost(r),spd:rkSpeed(r),pl:st.r==null?1:0};
 const sv={q:XH.q,diff:XH.diff,dd:XH.dd,site:XH.site,play:XH.play,me:XH.me,opp:XH.opp};
 XH.q=90;XH.diff=lv;XH.dd=0;XH.site=true;XH.play='full';XH.me=null;XH.opp=null;RKD.arm=rk;
 try{scrOvHide('rk');ttlHide();xhGo(true)}finally{RKD.arm=null;Object.assign(XH,sv)}}
onGameStart('ranked',{before(c){const rk=c.rk=RKD.arm;
 if(rk&&S&&S.sbx){S.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete S.ro;S.id=RK_ID;S.diff=rk.lv;S.dd=0;S.qLen=90;
  if(EXH&&EXH.o){EXH.o.off=5+rk.boost;EXH.o.def=5+rk.boost}
  /* v5.28 (#299): a real coin toss in RANKED (an exhibition always gave the player the opening kick); the other team receives the 2nd half (secondHalf reads G.first), RESUME keeps G.first (gs.js) */
  if(EXH&&!(EXH.first==='me'||EXH.first==='opp'))EXH.first=window.__RKFIRST==='me'||window.__RKFIRST==='opp'?window.__RKFIRST:Math.random()<.5?'me':'opp'}   /* window.__RKFIRST: tests only */
 },after(c){const rk=c.rk;
 if(rk&&G&&S&&S.id===RK_ID){G.rk=rk;G.label='RANKED';try{lsSet(RKS_KEY,JSON.stringify({v:1,S,rk}))}catch(e){/*fine: storage*/}}
 }});
function rkResume(){const o=rkSaved();if(!o)return;
 const p0=S;S=o.S;let g=null;try{g=gsPeek(RK_ID)}catch(e){g=false}
 if(!g||!g.exh){S=p0;rkDrop();rkOpen('That game could not be resumed. It does not count.');return}
 XH.prev=p0;scrOvHide('rk');ttlHide();resetSprites();gsResume();if(G){G.rk=o.rk;G.label='RANKED'}}
function rkForfeit(){if(!rkSaved())return;rkDrop();const a=rkApply(0,20,'ff');rkOpen('Forfeit: counted as a loss by 20 ('+(a.pl?'placed at '+a.r1:(a.r1-a.r0)+', now '+a.r1)+').')}
/* back from a ranked game (the post screen, SAVE AND EXIT or FORFEIT on the leave panel): the real league comes back, the RANKED screen opens */
function rkLand(msg){try{gameReset()}catch(e){quiet('rk:rkLand',e)}if(S&&S.sbx){S=XH.prev;XH.prev=null}XH.cache={};show('menu');rkOpen(msg)}
/* ---- no ties: a tie at the end of regulation or of an overtime goes to another sudden-death overtime ---- */
{const e0=endGame;endGame=function(){if(G&&G.rk&&!OL.on&&G.me===G.op){rkOT();return}return e0.apply(this,arguments)}}
function rkOT(){G.ot=true;G.rkOt=(G.rkOt||0)+1;G.clock=60;G.los=25;G.down=1;G.fd=35;G.bd=0;G.rev=null;formation();
 showBanner(G.rkOt>1?'OVERTIME '+G.rkOt:'OVERTIME','SUDDEN DEATH: THE FIRST SCORE WINS. YOU GET THE BALL AT YOUR 25.\n1:00 ON THE CLOCK. STILL TIED: ANOTHER OVERTIME.',4,setPresnap,'#ffd400')}
{const t0=timeUp;timeUp=function(){if(G&&G.rk&&G.me===G.op){rkOT();return}return t0.apply(this,arguments)}}
/* ---- offense only, the rating's speed ---- */
{const d0=dcIsOn;dcIsOn=function(){if(G&&G.rk)return false;return d0.apply(this,arguments)}}
{const s0=gameSpeed;gameSpeed=function(){if(G&&G.rk)return spdMulAt(G.rk.spd);return s0.apply(this,arguments)}}
/* ---- the end of a ranked game: the rating moves once, then the post screen says how ---- */
onEndShow('ranked',{before(c){const d=c.d;if(!(G&&G.rk&&d&&d.exh))return;c.rk=1;if(!G.rkDone){G.rkDone=rkApply(d.gm,d.go,'game');rkDrop()}},
 after(c){if(!c.rk)return;const d=c.d,a=G.rkDone,win=d.gm>d.go;
 const st=G.st,o=G.opp,rank=rkRankName(a.r1),chg=a.pl?'PLACED AT '+a.r1:(a.r1>=a.r0?'+':'')+(a.r1-a.r0);
 $('post').innerHTML=`<div class="sm">${sc(`RANKED · LEVEL ${(Math.floor(a.lv*10)/10).toFixed(1)} BOT`)}</div><h1 class="${win?'win':'lose'}" style="font-size:2em;${win?'color:var(--c-good);text-shadow:none':''}">${win?'VICTORY!':'DEFEAT'}${G.ot?' (OT)':''}</h1>
 <div style="font-size:1.4em">${hmEsc(S.name)} ${d.gm} - ${d.go} ${hmEsc(o.name)}</div>
 <div class="rkpost">${rkBadge(a.r1,a.up||a.pl?72:48)}<div><div class="rkpr">${sc(`RATING ${a.pl?'':a.r0+' → '}${a.r1}`)} <b class="${a.pl||a.r1>=a.r0?'rkup':'rkdn'}">${sc(chg)}</b></div><div class="sm">${sc(a.up?'RANK UP! '+rank:a.down?'DOWN TO '+rank:a.pl?'YOUR RANK: '+rank:rank)}</div></div></div>
 <p>${sc(`PASSING ${st.comp}/${st.att} FOR ${st.pyd} YDS · RUSHING ${st.ryd} YDS · TURNOVERS ${st.to}`)}</p>
 <div class="row"><button class="btn alt" id="bBox">BOX SCORE</button><button class="btn" id="bRkBack">RANKED</button></div>`;
 $('bBox').onclick=()=>{$('half').innerHTML=boxHTML(true)+'<div class="row"><button class="btn" id="bBoxBack">BACK</button></div>';show('half');$('bBoxBack').onclick=()=>show('post')};
 $('bRkBack').onclick=()=>rkLand();show('post')}});
/* ---- the leave panel in a ranked game: SAVE AND EXIT (resume later) or FORFEIT (a loss by 20) ---- */
{const x0=xpDraw;xpDraw=function(msg){x0.apply(this,arguments);try{if(!(G&&G.rk)||XP.v==='ask')return;const e=$('xp'),c=e&&e.querySelector('.xpc');if(!c)return;
 c.querySelectorAll('[data-xp="yes"],[data-xp="save"],[data-xp="abandon"]').forEach(b=>b.remove());const k=c.querySelector('[data-xp="keep"]');
 const h=`<button class="btn" data-rkx="save">SAVE AND EXIT</button><button class="btn alt" data-rkx="ff">FORFEIT (LOSS BY 20)</button>`;if(k){k.classList.add('alt');k.insertAdjacentHTML('beforebegin',h)}else c.insertAdjacentHTML('beforeend',h)}catch(e){quiet('rk:xpDraw',e)}}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rkx]');if(!b||!G||!G.rk)return;
 if(b.dataset.rkx==='save'){if(G.mode==='presnap')gsWrite();xpClose();rkLand('Saved. RESUME it here when you are ready.')}
 else if(b.dataset.rkx==='ff'){rkDrop();const a=rkApply(0,20,'ff');xpClose();rkLand('Forfeit: counted as a loss by 20 ('+(a.pl?'placed at '+a.r1:(a.r1-a.r0)+', now '+a.r1)+').')}}catch(x){quiet('rk:on click',x)}});
/* ---- the RANKED screen ---- */
function rkHtml(msg){const st=rkLoad(),r=st.r,pl=r==null,ix=rkRankIx(r),sv=rkSaved(),nx=ix>=0&&ix<9?RK_RANKS[ix+1][0]:'';
 const pct=pl?0:ix>=9?100:Math.round(r%100),lv=pl?2:rkLevel(r),spd=pl?rkSpeed(200):rkSpeed(r);
 const res=sv?`<div class="sm rkip">${sc('A RANKED GAME IS IN PROGRESS.')}</div><div class="row"><button class="btn" data-rk="resume">RESUME</button><button class="btn alt" data-rk="ff">FORFEIT</button></div>`
  :`<div class="row"><button class="btn" data-rk="play">${pl?'PLACEMENT GAME':'PLAY RANKED'}</button></div>`;
 const last=st.hist.slice(0,5).map(h=>`<li>${sc(`${h.ff?'FORFEIT':h.me>h.op?'W':'L'} ${h.ff?'':h.me+'-'+h.op} · LEVEL ${(Math.floor(h.lv*10)/10).toFixed(1)} · ${h.pl?'PLACED '+h.r:(h.d>=0?'+':'')+h.d}`)}</li>`).join('');
 return`<div class="rkw"><h1 class="mh">RANKED</h1>${msg?`<div class="sm rkmsg" role="status">${hmEsc(msg)}</div>`:''}
 <div class="rkhd">${rkBadge(r,88)}<div class="rkhdt"><div class="rkr">${pl?'—':r}</div><div class="rkn">${sc(rkRankName(r))}</div></div></div>
 ${pl?`<p class="sm">${sc('YOUR FIRST RANKED GAME IS A PLACEMENT GAME AGAINST THE LEVEL 2 BOT. IT PLACES YOU BETWEEN COPPER AND SILVER BY THE SCORE.')}</p>`
  :`<div class="rkbar" role="img" aria-label="${ix>=9?'Top rank':pct+' of 100 to '+nx}"><i style="width:${pct}%"></i></div><div class="sm">${sc(ix>=9?'THE TOP RANK. EVERY 100 POINTS MAKES THE BOT TEAM STRONGER.':(100-pct)+' TO '+nx)}</div>`}
 <div class="sm rkset">${sc(`NEXT GAME: LEVEL ${(Math.floor(lv*10)/10).toFixed(1)} BOT · BOTH TEAMS RATED 5 · 90-SECOND QUARTERS · SPEED ${spd.toFixed(1)} · NO TIES`)}</div>
 ${res}${last?`<h3>${sc('LAST GAMES')}</h3><ul class="rkl">${last}</ul>`:''}
 <div class="row"><button class="btn alt" data-rk="how">HOW RANKED WORKS</button></div><div class="row"><button class="btn alt" data-rk="fd">FRIENDS</button><button class="btn alt" data-rk="home">HOME</button></div></div>`}
/* ---- v5.17 (#255 B): HOW RANKED WORKS, one scrolling sheet. Every number comes from the functions above (rkLevel, rkDelta, rkPlace, rkSpeed, rkBoost). ---- */
function rkHowHtml(){const r=rkLoad().r,me=rkRankIx(r),sg=n=>n===0?'0':(n>0?'+':'−')+Math.abs(n),chg=(r0,m)=>Math.max(100,r0+rkDelta(r0,m>0?m:0,m>0?0:-m))-r0;
 const ranks=RK_RANKS.map((x,i)=>{const lo=(i+1)*100,mid=lo+50,lv=i<9?'Level '+(i+1)+' to '+(i+2)+' bot':'Level 10 bot, stronger every 100';
  return`<li class="rkhr${i===me?' rkhme':''}">${rkBadge(mid,34)}<span class="rkht"><b>${hmEsc(x[0])}</b><small>${i<9?lo+'–'+(lo+99):'1000+'} · ${lv}</small></span>${i===me?'<span class="rkyou">You are here</span>':''}</li>`}).join('');
 const ex=[100,500,1000],cols=[['Win by 20+',20],['Win by 1',1],['Lose by 1',-1],['Lose by 20+',-20]];
 const tbl=`<table class="rkhx"><thead><tr><th>Rating</th>${cols.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${ex.map(r0=>`<tr><th>${r0}</th>${cols.map(c=>`<td>${sg(chg(r0,c[1]))}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
 const p0=rkPlace(0,20),p1=rkPlace(20,0),s0=rkSpeed(100),s1=rkSpeed(1000);
 const V={low:p0,high:p1,slow:s0.toFixed(1),fast:s1.toFixed(1),cut:seaCut(900)},lines=['bot','place','margin','climb','forfeit','teams','speed',...(seaIx()>=0?['season']:[]),'stats','account'].map(k=>txh('rank.'+k,V));
 return`<div class="rkhw"><div class="rkhh"><h1 class="mh">HOW RANKED WORKS</h1><button class="btn" data-rk="howx">CLOSE</button></div>
 <h3>THE RANKS</h3>${me<0?'<p class="sm">You are not placed yet: play your placement game.</p>':''}<ol class="rkhl">${ranks}</ol>
 <h3>HOW IT WORKS</h3><ul class="rkhi">${lines.map(l=>`<li>${l}</li>`).join('')}</ul>
 <h3>EXAMPLE CHANGES</h3>${tbl}<p class="sm">A rating never goes below 100.</p>
 <div class="row"><button class="btn alt" data-rk="howx">CLOSE</button></div></div>`}
function rkHowOpen(){const e=scrOvMake('rkh');e.innerHTML=rkHowHtml();scrOvShow('rkh');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rk:rkHowOpen',x)}}
function rkOpen(msg){const e=scrOvMake('rk');e.innerHTML=rkHtml(msg);try{ttlHide()}catch(x){quiet('rk:rkOpen',x)}scrOvShow('rk');const b=e.querySelector('.btn');if(b)try{b.focus({preventScroll:true})}catch(x){quiet('rk:rkOpen',x)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rk]');if(!b)return;const a=b.dataset.rk;
 if(a==='play')rkuPlay();else if(a==='resume')rkResume();else if(a==='ff')rkForfeit();else if(a==='home'){scrOvHide('rk');show('menu');ttlShow(true)}else if(a==='fd'){scrOvHide('rk');fdOpen()}else if(a==='how')rkHowOpen();else if(a==='howx')scrOvHide('rkh')}catch(x){quiet('rk:on click',x)}});
/* the HOME button: badge, rank and rating */
function rkHomeBtn(){try{const r=rkLoad().r;return`<button type="button" class="btn alt hstl hsrk" data-tt="rk" aria-label="Ranked and friends${fdDot()?', something new from a friend':''}">${rkBadge(r,30)}<span>RANKED</span><small>${r==null?'PLACEMENT':hmEsc(rkRankName(r))+' '+r} · FRIENDS</small>${fdDot()}</button>`}catch(e){return''}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKD,spdOfLevel,spdLevel,spdMulAt,gameSpeed:()=>gameSpeed(),DKnow:()=>DK(),dcIsOnNow:()=>dcIsOn(),endGameNow:()=>endGame(),gsWriteNow:()=>gsWrite(),xpOpenNow:()=>xpOpen(),rkLoad,rkSave,rkApply,rkDelta,rkPlace,rkGo,rkResume,rkForfeit,rkOpen,rkSaved,rkBadge,rkHowOpen,rkHowHtml,rkRankName,rkSpeed,rkLevel,rkK})}catch(e){quiet('rk:start',e)}})}catch(e){quiet('rk:start',e)}
