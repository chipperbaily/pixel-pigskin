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
/* v5.96 (#608): the NEXT GAME page is nxt.js */
function hbHub(){try{autoUpSpend()}catch(e){quiet('hb:hbHub',e)}   /* v3.41: UPGRADES AUTO (a setting) */
 if(S.lnk&&S.over)return lnWaitHub();   /* v2.33: a linked league whose season is over for my team */
 return NXT.html()}
/* how the two teams compare, in plain words (casual-words.md) */
function hbMatchLine(o){try{const me=(hbOff()+S.r.def)/2,op=(o.off+o.def)/2,d=me-op;return d>=.6?"You're favored":d<=-1.2?'Big underdog. Good luck!':d<=-.6?"They're favored":'About even'}catch(e){return'About even'}}
/* v2.46: the screen's one yellow button and its partner live in a bar that stays at the bottom: RESUME GAME + SIM GAME when a game is saved (SIM GAME then asks to abandon the saved game, as before), else PLAY GAME + SIM GAME */
function hbBar(L){let saved=false;try{saved=!!gsRead()}catch(e){quiet('hb:hbBar',e)}
 return(saved?'<button class="btn" data-gs="resume">RESUME GAME</button>':`<button class="btn" data-act="play">${S.lnk?lnPlayLabel():'PLAY GAME'}</button>`)+(L?'<button class="btn alt" data-act="sim">SKIP GAME</button>':'')}
/* ----- UPGRADES (v2.05): team ratings and players on ONE screen, one credits line. Was COACH ROOM plus ROSTER. ----- */
/* v4.57 (#135): UPGRADES on AUTO = one card (what the coach spent) and a small MANAGE UPGRADES link; the full store shows on MANUAL or after the link */
function upAutoCard(){const sp=S.aup?`Your coach spent ${S.aupC|0} credits on: ${S.aup}.`:`Saving ${S.credits|0} credits for the next upgrade.`;   /* casual-words.md */
 return`<div class="card hbw upauto"><h3>YOUR COACH HANDLED UPGRADES</h3><p class="sm upac">${hmEsc(sp)}</p>${UPASK?`<p class="sm upac">You'll spend credits yourself from now on.</p><div class="row"><button type="button" class="btn xs" data-upm="2">OK</button><button type="button" class="btn xs alt" data-upm="0">CANCEL</button></div>`:`<button type="button" class="lnk upml" data-upm="1">MANAGE UPGRADES</button>`}</div>`}
let UPASK=false;
function openCoach(){
 if(upAuto()&&!S.lnk){$('coach').innerHTML=upAutoCard();show('coach');return}
 ensureRo();$('coach').innerHTML=UPG.html();   /* v5.95 (#608): upg.js */
 show('coach');UPG.grow()}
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
