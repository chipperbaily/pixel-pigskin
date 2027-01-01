/* ----- v4.12 (Gameplay job #50) DEFENSIVE PERSONALITIES (owner, Dec 12; claude/pixel-pigskin-prompt-def-personalities.md, claude/pixel-pigskin-defense-smarts-plan.md). Logic only:
   no drawing, no page, no storage. Build draws the scouting card (dsScout) and saves each league team's style (team.dsty = dsStyleOf(team)).
   THE STYLE of this game's opponent (dsGame, kept in G.dsty): G.opp.dsty if the league saved one; else in a league game a stable hash of the team (dsStyleOf);
   in an exhibition a hash of the team and the game's random state at the first pick (no draw from G.rs). Not online, DEFENSE ONLY or the guided drive.
   THE CALL (dsPick, in pickDef0 after the tendency read): no change on short yardage / goal line (dfSy) or late in a half when they lead or trail (the prevent and pressure leans); else 70% (DS_MIX) from the
   style's card weights, 30% the normal pick. In BASIC the card plays its versions as always (dfVar); in ADVANCED a card's weight is shared evenly among its schemes.
   Disguise x dis (dDisg), cheats x ch (chPick), and RUN-STOPPER's cheats are half LB CROWD. PERSONALITY=false: no draws, the old game. ----- */
let PERSONALITY=true;
const DS_MIX=.7,DS_TIP=()=>tx('tip.scout');
const DS_BAL={c2:.12,c3:.14,c4:.10,c1:.12,c2m:.08,fz:.08,b1:.08,c0:.06,drop8:.06,under:.08,c6:.08};
const DS_STY={
 blitz:{name:'BLITZ-HAPPY',w:{c0:.20,b1:.20,fz:.30,drop8:.15,c2m:.15},dis:1,ch:1.3,plays:['screens','DBL WING DEEP','COMEBACKS','LEVELS'],kind:'screens and quick throws',
  line:'They bring pressure, most of all on 3rd down.',feat:e=>e.f==='BLITZ',fw:'blitzed'},
 /* v4.47 (Bots #112): bend has no pv share: dsPick ignores the prevent rule, so prevent comes only from the late-half picker */
 bend:{name:"BEND-DON'T-BREAK",w:{c2:.20,c4:.30,c6:.10,c3:.25,drop8:.15},dis:1,ch:.7,plays:['COMEBACKS','WIDE SWING','DBL WING DEEP','STICK NOD'],kind:'comebacks and swings underneath',
  line:'They keep everything in front of them and make you go the long way.',feat:e=>e.f==='ZONE'||e.f==='TWO'||e.f==='PREVENT',fw:'sat back in zone'},
 man:{name:'MAN PRESS',w:{c1:.20,c2m:.35,'2mrat':.30,b1:.05,c4:.10},dis:.7,ch:1,plays:['EMPTY TOSSER','BUNCH SCREEN','EMPTY DIG','2TE MESH'],kind:'bunch sets, rubs and crossers',
  line:'They press your receivers and play man all over the field.',feat:e=>e.f==='MAN',fw:'played man'},
 run:{name:'RUN-STOPPER',w:{bear:.25,under:.30,c3:.20,'2mrat':.15,c2:.10},dis:1,ch:1,lb:1,plays:['screens','2TE MESH','COMEBACKS','play-action'],kind:'screens and play-action',
  line:'They load the box to stop the run.',feat:e=>['bear','under','c3','2mrat','c2'].includes(e.d),fw:'loaded the box'},
 disg:{name:'DISGUISE-HEAVY',w:DS_BAL,dis:2,ch:.6,plays:[],kind:'reading it after the snap: progressions and hot routes',
  line:'They show one thing and play another.',feat:e=>true,fw:'disguised'},
 bal:{name:'BALANCED',w:DS_BAL,dis:1,ch:1,plays:['COMEBACKS','2TE MESH','LEVELS'],kind:'a bit of everything',
  line:'They mix it up with no clear habit.',feat:e=>true,fw:'mixed it up'}};
const DS_KEYS=['blitz','bend','man','run','disg','bal'];
const dsHash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;return h};
/* the style a league team keeps (Build saves it as team.dsty when the league is made) */
function dsStyleOf(team){if(!team)return'bal';if(team.dsty&&DS_STY[team.dsty])return team.dsty;return DS_KEYS[dsHash(team.id!=null?team.id:team.name)%DS_KEYS.length]}
const dsOff=()=>!PERSONALITY||!G||G.dfo||G.tut||G.online||(typeof OL!=='undefined'&&OL.on);
/* this game's style key, or null */
function dsGame(){if(dsOff()||G.dsty==='off')return null;   /* 'off': no style this game (tests) */if(G.dsty&&DS_STY[G.dsty])return G.dsty;const o=G.opp||{};
 G.dsty=o.dsty&&DS_STY[o.dsty]?o.dsty:G.exh?DS_KEYS[dsHash((o.name||'')+':'+(G.rs|0))%DS_KEYS.length]:dsStyleOf(o);return G.dsty}
/* v5.93 (#588, owner Dec 27: 'make defense more varied ... so not same play over and over') THE STYLE CHANGES DURING THE GAME. G.dsty stays the team's own style (scouting line, league, coach note).
   Their first drive on the field is always their own style; every later drive it is their own DS_OWN of the time, else one of the other five. DS_FDS first downs in one drive and they change at once: what they did
   wasn't working. No draws: a hash of the game's seed and the drive (G.dsv, saved with the game), so a resumed game goes on the same. RANKED and the DAILY keep one style a game. DS_VARY=false: the old game. */
let DS_VARY=true;const DS_OWN=.5,DS_FDS=2;
const dsHold=()=>!DS_VARY||!!rkOf()||!!G.daily||(!!S&&S.id==='daily');
function dsNow(){const k=dsGame();if(!k||dsHold())return k;const dr=(G.ost&&G.ost.dr)|0,fd=(G.st&&G.st.fdn)|0;let v=G.dsv;
 const pick=(t,not)=>{const h=dsHash(v.g+':'+t+':'+k);if(k!==not&&h%1000<DS_OWN*1000)return k;const L=DS_KEYS.filter(x=>x!==k&&x!==not);return L[(h>>>12)%L.length]};
 if(!v||!DS_STY[v.k]||v.o!==k)v=G.dsv={g:gameSeed(),o:k,d:dr,k,f:fd,n:0};
 else if(v.d!==dr){v.d=dr;v.f=fd;v.n=0;v.k=pick(dr,null)}
 else if(fd-v.f>=DS_FDS){v.f=fd;v.n++;v.k=pick(dr+'.'+v.n,v.k)}
 return v.k}
/* one number for this game, the same after a resume; no draw from G.rs */
function gameSeed(){if(typeof G.gsd!=='number')G.gsd=dsHash((typeof G.dseed==='number'?G.dseed:G.rs|0)+':'+((G.opp&&G.opp.name)||''));return G.gsd}
const dsCur=()=>{const k=dsNow();return k?DS_STY[k]:null};
/* df.js pickDef0: the style's call, or null for the normal pick */
function dsPick(){const st=dsCur();if(!st||!G.recs)return null;if(dfSy())return null;const c=dfCtx(false);if(c.late&&!(COACH.pv&&fgBeats(c)))return null;   /* v4.17 (#61): late in a half, leading or trailing, the normal pick decides (prevent / pressure leans) */
 if(grn()>=DS_MIX)return null;const A=dfAI();let t=0;const L=[];for(const id in st.w){const ms=A.filter(d=>(dfxAdv()?dfBasicId(d.id):d.id)===id);if(!ms.length)continue;L.push([ms,st.w[id]]);t+=st.w[id]}
 if(!t)return null;let r=grn()*t;for(const[ms,w]of L){r-=w;if(r<0)return ms.length>1?ms[Math.min(ms.length-1,Math.floor(grn()*ms.length))]:ms[0]}return L[L.length-1][0][0]}
const dsDis=()=>{const s=dsCur();return s?s.dis:1},dsCh=()=>{const s=dsCur();return s?s.ch:1};
/* chPick: RUN-STOPPER's cheats are half LB CROWD */
const dsSplit=()=>{const s=dsCur();return s&&s.lb?[.25,.5]:CHEAT_SPLIT};
/* the plays in my book that beat a style (2-3), or [] */
function dsBeats(key,book){const st=DS_STY[key];if(!st||!Array.isArray(book))return[];const o=[];book=book.filter(p=>!pxOut(p)&&!sugVer(p));
 for(const w of st.plays){if(o.length>=3)break;const m=w==='screens'?book.filter(p=>p&&/SCREEN/i.test(p.name||'')):w==='play-action'?book.filter(p=>p&&p.pa):book.filter(p=>p&&p.name===w);
  for(const p of m){if(o.length>=3)break;if(!o.includes(p.name)){o.push(p.name);if(w==='screens'||w==='play-action')break}}}return o}
/* the scouting card's line: {key, name, line, plays, text}. Before a hand-played game: dsScout(dsGame() or dsStyleOf(team), my book, their name) */
function dsScout(key,book,team){const st=DS_STY[key];if(!st)return null;const pl=dsBeats(key,book||[]);
 const hurt=pl.length?(pl.length===1?pl[0]:pl.slice(0,-1).join(', ')+' and '+pl[pl.length-1])+(pl.length>1?' hurt them.':' hurts them.'):cap1(st.kind)+(key==='disg'?' beat them.':' hurt them.');
 return{key,name:st.name,line:st.line,plays:pl,text:'SCOUTING: '+(team?String(team).toUpperCase()+' · ':'')+st.name+'. '+st.line+' '+hurt}}
/* cn.js coachNote: did I attack the style? A finding, or null (filled only where no other finding is) */
function dsNote(L){try{const k=G&&G.dsty,st=k&&DS_STY[k];if(!st||!L.length)return null;const book=(S&&S.plays)||[];const bt=dsBeats(k,book);
 const vs=L.filter(st.feat),mine=L.filter(e=>e.pn&&(bt.includes(e.pn)||(st.plays.includes('screens')&&/SCREEN/i.test(e.pn)))),y=mine.reduce((a,e)=>a+(e.y|0),0);
 if(mine.length>=2&&y>=25)return{k:'work',key:'DS',text:`They ${st.fw} ${vs.length} times; your ${bt.length?bt.slice(0,2).join(' and '):st.kind} went for ${y} yards.`,try:null};
 if(vs.length>=8&&mine.length<=1&&bt.length)return{k:'hurt',key:'DS',text:`They were ${st.name} and you rarely went at it. ${bt.slice(0,2).join(' and ')} beat that.`,try:`${bt.slice(0,2).join(' OR ')} AGAINST A ${st.name} DEFENSE`};
 return null}catch(e){return null}}
