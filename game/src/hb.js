/* ---------- v2.05 UI step 5: the hub is the NEXT GAME screen (game card, PLAY/SIM, a short TO DO list, my division); the eight tiles are gone. UPGRADES is ONE screen (team ratings and players together). v1.91: the screens between games. The HUB is the main screen: team header with credits, the next game with a you-vs-them matchup, PLAY / SIM, and a menu of tiles.
   COACH ROOM (team upgrades) and SETTINGS now have a screen of their own; ROSTER, STATS, STANDINGS, PLAYBOOK and EXHIBITION already did. Same data and same saves as before:
   only the layout moved (the upgrade buttons keep data-up, the actions keep data-act). Used by both the league hub (lgHub) and the classic franchise hub (renderHub). ---------- */
const HB_BL={rb:['RUN GAME','MORE YARDS AND BREAKAWAYS ON RUNS'],ol:['PASS PROTECTION','More time before the rush gets to your QB'],def:['DEFENSE','The opponent scores less when they have the ball']};
const hbOff=()=>{const r=S.r;return(r.qb+r.wr+r.rb+r.ol)/4};
const hbRo=()=>{if(S.ro)return S.ro;const r=S.r;return{qb:{arm:r.qb,acc:r.qb},wr:[0,1,2].map(()=>({spd:r.wr,cat:r.wr})),te:{spd:r.wr,cat:r.wr},k:{acc:r.k,rng:r.k}}}; /* the same defaults as ensureRo, but it changes nothing */
const hbBuy=()=>{const o=hbRo(),ok=(v,u)=>v<10&&S.credits>=upCost(v,u);return RK.filter(k=>ok(S.r[k],upUnit(k))&&(!S.std||stdCanUp('up',k))).length+ROS_DEF().reduce((n,c)=>n+c.st.filter(([p])=>ok(roGet(o,p))&&(!S.std||stdCanUp('ru',p))).length,0)}; /* v2.05: team ratings AND players: how many upgrades the credits can buy */
/* v2.94: one line on the first hub screen after the offseason that gave an older league the new upgrade rules (S.upw is set before that offseason and cleared here) */
const pbNoteHub=()=>{const n=PBK.tidyN|0;if(n>0){PBK.tidyN=0;return`<p class="sm" id="pbnote">${sc('PLAYBOOK TIDIED: '+n+' OLD PLAY'+(n===1?'':'S')+' REMOVED')}</p>`}return''};
const upNoteHub=()=>{if(S.upw&&S.std&&S.std.rules&&S.std.rules.up){S.upw=0;try{save()}catch(e){quiet('hb:upNoteHub',e)}return`<p class="sm" id="upnote">Upgrades now cost more, go higher, and other teams improve too.</p>`}return''};
/* v5.13 (#232) PLAYOFFS IN RECORD (SETTINGS > GAME, this device, default OFF). A team's playoff games come from the results the league already keeps (L.poRes: rounds of [home, away, home score, away score]).
   OFF: the season record, then ' · PLAYOFFS w-l' once the playoffs are on (0-0 before the first game); ON: the two added together. Standings and seeding never change (they read L.rec). */
const poRecOn=()=>{try{return !!setGet('porec')}catch(e){return false}};
const poRecOf=(L,id)=>{try{const R=L&&L.poRes;if(!R||!R.length)return null;const p={w:0,l:0,t:0};let n=0;for(const q of R)for(const g of(q.games||[])){const a=g[0],b=g[1];if(a!==id&&b!==id)continue;n++;const m=a===id?g[2]:g[3],o=a===id?g[3]:g[2];if(m>o)p.w++;else if(m<o)p.l++;else p.t++}return n?p:null}catch(e){return null}};
const poMine=s=>{try{s=s||S;return !!(s&&s.std&&s.phase&&s.phase!=='reg'&&s.over!=='missed')}catch(e){return false}};   /* my team is in the playoffs (a Standard / FULL league) */
const hbRecP=(L,id,r,inPo)=>{try{if(!L||!r)return hbRec(r);const p=poRecOf(L,id);if(poRecOn())return hbRec(p?{w:r.w+p.w,l:r.l+p.l,t:(r.t||0)+p.t}:r);return hbRec(r)+(p||inPo?' · PLAYOFFS '+hbRec(p||{w:0,l:0,t:0}):'')}catch(e){return hbRec(r)}};
const hbRec=x=>{const y=x;   /* v3.37: the regular-season record only; playoff games are shown on their own line */
return y.w+'-'+y.l+(y.t?'-'+y.t:'')};   /* v2.91: a league team's x = the record with its playoff games (std.js stdView); a classic record has no x */
function hbNext(){
 if(S.lg){const o=lgNextOpp();return{name:o.name,col:o.col.c,cobj:o.col,off:o.off,def:o.def,home:o.home,id:o.id}}
 const o=nextOpp();return{name:o.name,col:COLORS[o.ci].c,cobj:COLORS[o.ci],off:o.off,def:o.def,home:homeOf(o)}}
/* v2.42: a team colour used as TEXT is lifted toward white until it reads on the dark card (4.6:1); a few violet and blue colours were too dark */
/* v5.10 (#225 B): THE one team-colour contrast function, used by tkS (hbInk) and the TEAM COLORS trim (tm.js). tcFit(c, against, min, to, max): c if it reaches min:1 against 'against'; else c mixed toward 'to' ('dark' = rgb 27, 'light' = white, 'auto' = away from 'against') in steps of .1, at most 'max' of the way; else null.
   tcPick(col, against, min, max, fb): the team's first colour fitted, else its second, else fb (the theme's own). */
const tcFit=(c,bg,min,to,max)=>{try{if(cRat(c,bg)>=min)return c;const dk=to==='dark'||(to==='auto'&&cRat('#ffffff',bg)<cRat('#1b1b1b',bg)),[r,g,b]=hexRGB(hx6(c));for(let t=.1;t<=(max==null?1:max)+.01;t+=.1){const s='#'+[r,g,b].map(v=>Math.round(dk?v*(1-t)+27*t:v+(255-v)*t).toString(16).padStart(2,'0')).join('');if(cRat(s,bg)>=min)return s}}catch(e){quiet('hb:tcFit',e)}return null};
const tcPick=(col,bg,min,max,fb)=>{const a=col&&(col.c||col),b=col&&col.d;return(a&&tcFit(a,bg,min,'auto',max))||(b&&tcFit(b,bg,min,'auto',max))||fb};
const hbInk=(c,LT)=>{const lt=LT===undefined?document.documentElement.classList.contains('lt'):!!LT;return tcFit(c,lt?'#efe9dc':'#1c2a4a',4.6,lt?'dark':'light',1)||(lt?'#1b2236':'#ffffff')};
/* v5.05 (#222): a team colour used as TEXT carries both inks, the dark theme's (--tkd) and the light theme's (--tkl); CSS .tkc picks one, so a theme change that does not redraw the screen
   (the theme switch, the system following) still reads at 4.6:1. Before, the colour was worked out once for the theme of the moment: in dark after light it could be 2.25:1. */
const tkS=c=>`--tkd:${hbInk(c,false)};--tkl:${hbInk(c,true)}`; /* v2.47: in the LIGHT theme the team colour is darkened toward ink until it reads on paper (4.6:1) */
/* ----- v2.48 the hub's top card is a game-day poster: my team left, theirs right, a small player figure each in his own uniform (the locker-room figure, facing each other) on a band of the team color, a big VS between. ----- */
function hbUni(side,o){try{
 if(side==='me')return S.lg?(lgUni(S.lg.teams[S.lg.me])||defaultUni(S.lg.teams[S.lg.me].col)):(S.uni||defaultUni(myC()));
 return S.lg?(lgUni(S.lg.teams[o.id])||defaultUni(S.lg.teams[o.id].col,true)):defaultUni(o.cobj,true)}catch(e){return null}}
function hbPosPaint(){foPaintAll($('hub'))}   /* v2.53: the picture is the face-off picture (fo.js) */
const hbSide=(side,name,col,rec,sub,off,def,wo,wd)=>`<div class="ps ${side==="me"?"pm":"po"}"><div class="pn tkc" style="${tkS(col.c||col)}">${hmEsc(name)}${side==='me'?'<span class="you1">YOU</span>':''}</div><div class="sm pr">${sc(`${rec}`)}</div>${sub?`<div class="sm pq">${sc(`${sub}`)}</div>`:''}<div class="up"><b>OFFENSE</b>${styShows('numbers')?`<span class="pbn">${pips(off)}<i class="pnm">${stdR1(off).toFixed(1)}</i></span>`:rtStarsHtml(rtStarN(stdR1(off),hbPool('off').map(stdR1)),'pbn')}${wo?`<span class="rtw">${hmEsc(wo.toLowerCase())}</span>`:''}</div><div class="up"><b>DEFENSE</b>${styShows('numbers')?`<span class="pbn">${pips(def)}<i class="pnm">${stdR1(def).toFixed(1)}</i></span>`:rtStarsHtml(rtStarN(stdR1(def),hbPool('def').map(stdR1)),'pbn')}${wd?`<span class="rtw">${hmEsc(wd.toLowerCase())}</span>`:''}</div></div>`;   /* v2.71 B17: the number at the end of each bar, for both teams */
/* v3.72: the league's offense and defense values for the rating words (mine as the hub shows it); no league: this season's schedule */
function hbPool(k){try{const mine=k==='off'?hbOff():S.r.def,L=S.lg?LG():null;
 if(L&&L.teams)return L.teams.map((t,i)=>i===L.me?mine:t[k]).filter(v=>v!=null);
 const a=(S.sched||[]).concat(S.po||[]).map(o=>o&&o[k]).filter(v=>v!=null);a.push(mine);return a}catch(e){return[]}}
const hbW=(v,k)=>{try{return rtWord(stdR1(v),hbPool(k).map(x=>stdR1(x)))}catch(e){return''}};
const hbRtInfo=()=>`<div class="stw hbri"><div class="row"><span class="sm">${styShows('numbers')?'Ratings are out of 10':'Stars compare the teams in this league'}</span><button type="button" class="stI" aria-expanded="false" aria-label="More about offense and defense"><i>i</i></button></div><div class="sm spdn stfull" hidden>Offense comes from your QB, receivers, run game and line. Defense from your defenders. Upgrades and player growth raise them.</div></div>`;
function hbHub(){try{autoUpSpend()}catch(e){quiet('hb:hbHub',e)}   /* v3.41: UPGRADES AUTO (a setting) */
 if(S.lnk&&S.over)return lnWaitHub();   /* v2.33: a linked league whose season is over for my team */
 const L=S.lg?LG():null,cf=L?lgCfg(L):null,po=S.phase==='playoff',o=hbNext(),r=L?L.rec[L.me]:S,mc=myC().c,n=hbBuy();
 const sub=L?`${L.name} - SEASON ${S.season}${S.champs?' - TITLES '+S.champs:''}`:`SEASON ${S.season}${S.champs?' - TITLES '+S.champs:''}`;
 const rank=L&&!po&&S.week?' · '+lgRank(L.me)+' IN '+lgGrp(L,L.teams[L.me]):'';
 const label=L?lgLabel():nextLabel();
 const kind=L?(po?(cf.id==='COL'||cf.one?'PLAYOFF':L.teams[o.id].conf===L.teams[L.me].conf?'CONFERENCE':'INTERCONFERENCE'):lgKind(L.me,o.id)):'',oRec=L?`${po?'SEED '+L.seed[o.id]+' - ':''}${hbRecP(L,o.id,L.rec[o.id],!!po&&!!S.std)}`:'';
 const row=(go,name,txt,bdg,good)=>`<button type="button" class="btn alt hbli" data-go="${go}"><span class="hbln"><b>${name}</b><small>${sc(`${txt}`)}</small></span>${bdg?`<i class="hbbd${good?' good':''}">${bdg}</i>`:''}<span class="hbgo" aria-hidden="true">&gt;</span></button>`;
 const hurt=S.std?rrInjLine():'',nOut=S.std&&rrMine()?rrMine().ro.filter(p=>p.ou>0).length:0;
 const todo=[...(upAuto()?[]:[row('up','UPGRADES',`${S.credits} CREDITS TO SPEND`,n?String(n):'',1)]),...(S.std?[row('ros','ROSTER',nOut?'PLAYERS HURT':'AGE, RATING, POTENTIAL AND CAREER',nOut?nOut+' OUT':'')]:[]),...(!styShows('pbtodo')?[]:[row('book','PLAYBOOK','DESIGN YOUR PLAYS')])];   /* v2.45: a Standard league has a ROSTER; a hurt starter shows as a badge */
 if(L)todo.push(row('stand','STANDINGS',rank?rank.slice(3):'SCHEDULE AND PLAYOFFS'));
 const dv=L?hbDiv(L):'';
 if(styShows('simpleHub'))return hbHubCas(L,o,r,mc,sub,label,kind,oRec,rank,todo,dv);   /* v4.58 (#136): CASUAL's GAME tab */
 return`<div class="hbh" style="border-color:${mc}"><div style="text-align:left"><div class="hbt tkc" style="${tkS(mc)}">${hmEsc(S.name)}</div><div class="sm">${sc(`${hmEsc(sub)}`)}</div></div><div class="hbc"><span class="sm">${sc(`CREDITS`)}</span><b>${S.credits}</b></div></div>
 <div class="hbcols"><div class="hbc1"><div class="card hbn pos">${awRvBanner()}<div class="pst">${sc(`${label} · ${siteTxt(o.home)}${kind?' · '+kind:''}`)}</div>
 ${foHub(o,L)}<div class="pbd">${hbSide('me',(L?lgRkT(L.me):'')+S.name,myC(),'RECORD '+(L?hbRecP(L,L.me,r,poMine()):hbRec(r)),rank?rank.slice(3):'',hbOff(),S.r.def,hbW(hbOff(),'off'),hbW(S.r.def,'def'))}<div class="pvs" aria-label="versus">VS</div>${hbSide('op',(L?lgRkT(o.id):'')+o.name,o.cobj,L?'RECORD '+oRec:'OPPONENT','',o.off,o.def,hbW(o.off,'off'),hbW(o.def,'def'))}</div>${hbRtInfo()}
 <div class="pxt">${persHubOK()?`<div class="row" style="margin-top:.9em">${persBtn('cl')}</div>${scoutHtml(persRec(persCur('cl')))}`:scoutHtml(L||S.std?styTeam(o.id,1):null)}
 ${S.std?stdOppLine(o):''}${dsHubLine(o)}${hurt?`<div class="sm hbinj">${sc(hurt)}</div>`:''}
 <div class="row lvrow"><button type="button" class="btn xs alt lvgo" data-lvgo="1">Level: ${hmEsc(lvNext())}</button></div><p style="margin-top:.6em">${sc(`${S.last&&!/^SEASON \d+ · NO AGING/.test(S.last)?'LAST: '+S.last:S.last?'':'FIRST GAME OF THE SEASON'}`)}</p>${upNoteHub()}${styUpNote()}${pbNoteHub()}</div></div>
 ${gsLine2()}${S.lnk?lnPanel():''}
 ${S.std?rrDraftDay()+rrYours():''}</div><div class="hbc2"><div class="card hbw"><h3>TO DO</h3><div class="hbtd">${todo.join('')}</div></div>${dv}</div></div>
 <div class="abar" role="group" aria-label="Game actions">${hbBar(L)}</div>`}
/* v4.58 (#136): CASUAL's GAME tab: the matchup picture, both records, one plain line (casual-words.md), PLAY GAME / SIM GAME.
   Season news folds into one line that opens on tap. Ratings out of 10, scouting and the offseason changes show from STANDARD up. */
function hbMatchLine(o){try{const me=(hbOff()+S.r.def)/2,op=(o.off+o.def)/2,d=me-op;return d>=.6?"You're favored":d<=-1.2?'Big underdog. Good luck!':d<=-.6?"They're favored":'About even'}catch(e){return'About even'}}
function hbHubCas(L,o,r,mc,sub,label,kind,oRec,rank,todo,dv){
 const side=(cls,name,col,rec)=>`<div class="ps ${cls}"><div class="pn tkc" style="${tkS(col.c||col)}">${hmEsc(name)}${cls==='pm'?'<span class="you1">YOU</span>':''}</div><div class="sm pr">${sc(`${rec}`)}</div></div>`;
 const news=[awRvBanner(),S.last&&!/^SEASON \d+ · NO AGING/.test(S.last)?`<p>${sc('LAST: '+S.last)}</p>`:'',styUpNote(),gsLine2()].filter(Boolean).join('');
 return`<div class="hbh" style="border-color:${mc}"><div style="text-align:left"><div class="hbt tkc" style="${tkS(mc)}">${hmEsc(S.name)}</div><div class="sm">${sc(`${hmEsc(sub)}`)}</div></div></div>
 <div class="hbcols"><div class="hbc1"><div class="card hbn pos hbcas"><div class="pst">${sc(`${label} · ${siteTxt(o.home)}`)}</div>
 ${foHub(o,L)}<div class="pbd">${side('pm',S.name,myC(),'RECORD '+(L?hbRecP(L,L.me,r,poMine()):hbRec(r)))}<div class="pvs" aria-label="versus">VS</div>${side('po',o.name,o.cobj,L?'RECORD '+oRec:'OPPONENT')}</div>
 <p class="hbml">${hbMatchLine(o)}</p>
 ${news?`<details class="hbnews"><summary>Season news</summary>${news}</details>`:''}</div>
 ${S.lnk?lnPanel():''}</div><div class="hbc2"><div class="card hbw"><h3>TO DO</h3><div class="hbtd">${todo.join('')}</div></div>${dv}</div></div>
 <div class="abar" role="group" aria-label="Game actions">${hbBar(L)}</div>`}
/* v2.46: the screen's one yellow button and its partner live in a bar that stays at the bottom: RESUME GAME + SIM GAME when a game is saved (SIM GAME then asks to abandon the saved game, as before), else PLAY GAME + SIM GAME */
function hbBar(L){let saved=false;try{saved=!!gsRead()}catch(e){quiet('hb:hbBar',e)}
 return(saved?'<button class="btn" data-gs="resume">RESUME GAME</button>':`<button class="btn" data-act="play">${S.lnk?lnPlayLabel():'PLAY GAME'}</button>`)+(L?'<button class="btn alt" data-act="sim">SIM GAME</button>':'')}
/* my division, small: rank, color, team, record (the same order as STANDINGS) */
function hbDiv(L){const t=L.teams[L.me],cf=lgCfg(L),ids=lgOrder(lgDivIds(t.conf,t.div,cf));
 return`<div class="card hbw hbd"><h3>${hmEsc(L.conf[t.conf]+(cf.dv>1?' '+L.div[t.div]:''))}</h3>${ids.map((id,i)=>{const x=L.teams[id];return`<div class="hbdr${id===L.me?' me':''}"><span>${i+1}</span><i style="background:${x.col.c}"></i><span class="hbdn">${hmEsc(x.name)}</span><span>${hbRec(L.rec[id])}</span></div>`}).join('')}</div>`}
/* ----- UPGRADES (v2.05): team ratings and players on ONE screen, one credits line. Was COACH ROOM plus ROSTER. ----- */
/* v2.71 B14: one row for each rating: its name, the one-line explanation, the bar and the number (3.5/10) on the left, the +N button on the right (44 px tall; a word when it cannot be bought) */
const upRw=(name,desc,v,btn)=>`<div class="uprw"><div class="upl"><b>${name}</b>${desc?`<span class="sm upe">${desc}</span>`:''}<span class="upb">${pips(v)}<span class="sm upn">${stdR1(v)}/10</span></span></div>${btn}</div>`;
/* v4.57 (#135): UPGRADES on AUTO = one card (what the coach spent) and a small MANAGE UPGRADES link; the full store shows on MANUAL or after the link */
function upAutoCard(){const sp=S.aup?`Your coach spent ${S.aupC|0} credits on: ${S.aup}.`:`Saving ${S.credits|0} credits for the next upgrade.`;   /* casual-words.md */
 return`<div class="card hbw upauto"><h3>YOUR COACH HANDLED UPGRADES</h3><p class="sm upac">${hmEsc(sp)}</p>${UPASK?`<p class="sm upac">You'll spend credits yourself from now on.</p><div class="row"><button type="button" class="btn xs" data-upm="2">OK</button><button type="button" class="btn xs alt" data-upm="0">CANCEL</button></div>`:`<button type="button" class="lnk upml" data-upm="1">MANAGE UPGRADES</button>`}</div>`}
let UPASK=false;
function openCoach(){
 if(upAuto()&&!S.lnk){$('coach').innerHTML=upAutoCard();show('coach');return}
 const n=hbBuy(),o=ensureRo();
 $('coach').innerHTML=`<div class="stw hbri hbup"><div class="row"><span class="sm hbcr">${sc(`CREDITS ${S.credits}. ${n?n+' UPGRADE'+(n>1?'S':'')+' COST '+S.credits+' OR LESS.':S.credits?'NOT ENOUGH CREDITS FOR ANOTHER UPGRADE.':'NO CREDITS LEFT.'}`)}</span><button type="button" class="stI" aria-expanded="false" aria-label="More about credits and upgrades"><i>i</i></button></div><div class="stfull" hidden><div class="sm hbcr">${sc(`EARN MORE AFTER EVERY GAME. ${!styShows('upmath')?'HIGHER RATINGS COST MORE.':`COST IS THE RATING x ${upNew()?upNew().up.mul:0.7}, ROUNDED UP.`}`)}</div><div class="sm hbcr crearn">${hmEsc(crEarnLine())}</div><div class="sm hbcr">${sc(`PULL FAR AHEAD OF THE LEAGUE AND OPPONENTS PLAY A LITTLE TOUGHER, SO GAMES STAY CLOSE.`)}</div>${S.std&&S.std.dp==='full'?`<div class="sm hbnt">${sc('FULL LEAGUE: CREDITS GO TO YOUR STARTERS ONLY. IF YOU MOVE AN UPGRADED STARTER DOWN THE DEPTH CHART, THE CREDITS YOU SPENT ON HIM HELP NOBODY.')}</div>`:''}</div></div>
 <div class="upg"><div class="card hbw"><h3>TEAM RATINGS</h3>${RK.map(k=>{const v=S.r[k],mx=v>=10,c=upCost(v,upUnit(k));return upRw(HB_BL[k][0],sc(`${HB_BL[k][1]}`),v,`<button class="btn xs alt buy" data-up="${k}" ${mx||S.credits<c?'disabled':''}>${mx?'MAX':S.credits<c?'NEED '+c:'<b class="gn">COST '+c+'</b>'}</button>`)}).join('')}</div>
 <div class="card hbw"><h3>PLAYERS</h3>${ROS_DEF().map(c=>`<div class="hbu"><div class="hbl"><b>${c.h} · ${hmEsc(c.who||'')}</b></div>${c.st.map(([p,l,d])=>{const v=roGet(o,p),mx=v>=10;return upRw(l,sc(`${d(v)}`),v,`<button class="btn xs alt buy" data-ru="${p}" ${mx||S.credits<upCost(v)?'disabled':''}>${mx?'MAX':S.credits<upCost(v)?'NEED '+upCost(v):'<b class="gn">COST '+upCost(v)+'</b>'}</button>`)}).join('')}</div>`).join('')}</div></div>`;
 show('coach')}
$('coach').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;let sel=null;
 if(d.upm){UPASK=d.upm==='1';if(d.upm==='2'){try{STY_IO.up[1]('MANUAL')}catch(x){quiet('hb:onclick',x)}}openCoach();return}   /* MANAGE UPGRADES: confirm, then UPGRADES = MANUAL */
 if(d.up){const k=d.up,c=upCost(S.r[k],upUnit(k));if(S.std){if(S.credits>=c&&S.r[k]<10&&stdBuy('up',k,c))sel='[data-up="'+k+'"]'}   /* v2.23: a Standard league raises the real players (std.js) */
  else if(S.credits>=c&&S.r[k]<10){try{usgUp(k,c,S.r[k],S.r[k]+1)}catch(e){quiet('hb:onclick',e)}S.credits-=c;S.r[k]++;save();sel='[data-up="'+k+'"]'}}
 else if(d.ru){const p=d.ru.split('.'),k=p.pop(),t=p.reduce((a,x)=>a[x],ensureRo()),c=upCost(t[k]);if(S.std){if(S.credits>=c&&t[k]<10&&stdBuy('ru',d.ru,c))sel='[data-ru="'+d.ru+'"]'}
  else if(S.credits>=c&&t[k]<10){try{usgUp(d.ru,c,t[k],t[k]+1)}catch(e){quiet('hb:onclick',e)}S.credits-=c;t[k]++;save();sel='[data-ru="'+d.ru+'"]'}}
 if(sel===null)return;const v=$('view'),st=v?v.scrollTop:0;openCoach(); /* the buttons are drawn again: keep the scroll place and the focus on the button that was used */
 if(v)v.scrollTop=st;const nb=$('coach').querySelector(sel);if(nb)try{(nb.disabled?$('coach').querySelector('.btn:not([disabled])')||$('sub').querySelector('.on'):nb).focus({preventScroll:true})}catch(x){quiet('hb:onclick',x)}};
/* ----- SETTINGS: the game options that used to sit on the hub, with the device settings under them ----- */
/* v2.53: openSet (SETTINGS, four tabs) lives in hs.js */
$('gset').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.hs){const a=d.hs;
  if(a==='ren'){HS.ren=true;openSet();const n=$('rnn');if(n)try{n.focus();n.select()}catch(x){quiet('hb:onclick',x)}}
  else if(a==='cpy'){if(S&&S.id)hmCopyLeague(S.id)}   /* v3.11 */
  else if(a==='rencancel'){HS.ren=false;openSet()}
  else if(a==='rensave'){const n=$('rnn');if(n&&S&&S.id&&hmRename(S.id,n.value)){HS.ren=false;openSet()}}
  else if(a==='acsv'){if(HS.acSure){HS.acSure=false;acMoveToAccount()}else{HS.acSure=true;openSet()}}   /* v3.82 MOVE TO MY ACCOUNT: the first tap asks (MOVE / NOT NOW), MOVE moves */
  else if(a==='acno'){HS.acSure=false;openSet()}
  else if(a==='del'){if(HS.del&&S&&S.id){const id=S.id,cc=S.lnk&&S.lnk.code&&lnIsCommish(S)?S.lnk.code:null;S=null;delSlot(id);HS.del=false;openMenu();if(cc)acDropCloud(cc)}else{HS.del=true;openSet()}}   /* v2.75: deleting a league that is mine in the account also takes it out of the account list (it came back in MY LEAGUES as IN YOUR ACCOUNT before) */
  else if(a==='delno'){HS.del=false;openSet()}
  else if(a==='help')openHelp();
  else if(a==='svup'){saveUpdate()}
  else if(a==='upg'||a==='upgyes'||a==='upgno')xoUpTap(a);   /* v2.60: UPGRADE TO FULL */
  return}
 else if(d.ln){lnHubClick(d.ln)}
 else if(d.dl){S.diff=clamp(DIFF0()+ +d.dl,1,10);spdLevel(S.diff);save();lnXMark(S);openSet()}
 else if(d.dd){S.dd=clamp(DD()+ +d.dd,-5,5);save();lnXMark(S);openSet()}  /* v2.66: the DEFENSE dial */
 else if(d.dir!=null){S.flip=d.dir==='1';save();lnXMark(S);openSet()}
 else if(d.q){S.qLen=+d.q;save();lnXMark(S);openSet()}
 else if(d.rl!=null&&S.std){stdSetRelief(d.rl==='1');openSet()}
 else if(d.ag!=null&&S.std&&!S.lnk&&S.phase==='reg'&&(S.week|0)===0){STD.setAging(S.std,d.ag==='1');save();openSet()}   /* v3.43 AGING: between seasons only */
 else if(d.ai&&S.std&&!S.lnk&&S.std.rules&&S.std.rules.up){const x=AIT.find(a=>a[0]===d.ai);if(x){S.std.rules.up.aiPct=x[1];save();openSet()}}   /* v2.94 AI TRAINING: the next offseason reads it */
 else if(d.dv!=null){drvSet(d.dv==='1');openSet()}};
