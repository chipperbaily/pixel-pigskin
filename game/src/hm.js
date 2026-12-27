/* own names hidden (#556): 84 names stay in this file, 56 are for the others. A new name another file needs: add it to the let line, and a function also to the f=f$ line. */
let HOME,hmEsc,hmShape,hmNoDupCity,hmDraft,hmName,openMenu,openLook,openHelp,hmTab,renderHome,tbFit,mrotUI,hmBks,hmInj,hmAiT,hmBootEnd,hmNew,hmTsRow,hmTeamOv,NLMO_KEY,hmQuickApply,CZ_C,CZ_F,CZ_MAXU,czMk,czSet,czJs,czUniK,czUnis,czOwnOf,czWd,czMark,czEditsOf,czApplyEd,czRebuild,czColWarn,czDraw,czWarn,czRedraw,czSetColor,czSleeveSame,czShHost,czShOpen,czShClose,hmCtTeams,hmCtInner,hmCtCopy,hmCpFill,hmMake,hmCopyLeague,hmStart,hmRename,hmPlay,ttlEl,ttlHide;
{hmNoDupCity=hmNoDupCity$;hmDraft=hmDraft$;hmName=hmName$;openMenu=openMenu$;openLook=openLook$;openHelp=openHelp$;hmTab=hmTab$;renderHome=renderHome$;tbFit=tbFit$;mrotUI=mrotUI$;hmBks=hmBks$;hmBootEnd=hmBootEnd$;hmNew=hmNew$;hmTsRow=hmTsRow$;hmTeamOv=hmTeamOv$;hmQuickApply=hmQuickApply$;czMk=czMk$;czSet=czSet$;czUnis=czUnis$;czOwnOf=czOwnOf$;czWd=czWd$;czEditsOf=czEditsOf$;czApplyEd=czApplyEd$;czRebuild=czRebuild$;czColWarn=czColWarn$;czDraw=czDraw$;czWarn=czWarn$;czRedraw=czRedraw$;czSetColor=czSetColor$;czSleeveSame=czSleeveSame$;czShHost=czShHost$;czShOpen=czShOpen$;czShClose=czShClose$;hmCtTeams=hmCtTeams$;hmCtInner=hmCtInner$;hmCtCopy=hmCtCopy$;hmCpFill=hmCpFill$;hmMake=hmMake$;hmCopyLeague=hmCopyLeague$;hmStart=hmStart$;hmRename=hmRename$;hmPlay=hmPlay$;ttlEl=ttlEl$;ttlHide=ttlHide$;

/* ---------- home page (v1.40): saved leagues, new league, customize, how to play ---------- */
HOME={inj:'OFF',tab:'lg',fmt:'STD|NFL',lk:'NFL',pl:'STD',cs:{teams:16,conferences:2,divisions:2,games:12,playoff:8},nm:'',drafts:{},pick:0,cz:{src:'draft',team:0},del:null,ren:null};   /* v2.42: lk = LEAGUE (NFL, COL, 8, CUSTOM), pl = PLAYERS (STD or CLS); fmt is the key of the open draft */
const hmTabs=[['lg','MY LEAGUES'],['new','NEW LEAGUE'],['ex','QUICK PLAY'],['cz','CUSTOMIZE'],['help','HOW TO PLAY']];
hmEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* v2.42 LEAGUE SHAPES: the NEW LEAGUE choices. LEAGUE: NFL (32 teams), COLLEGE (60), 8 TEAMS, CUSTOM (steppers). PLAYERS: STANDARD (every team has real players, std.js) or CLASSIC (the old simple league, NFL or college only). */
const hmBase=()=>HOME.lk==='NFL'?'NFL':HOME.lk==='COL'?'COLLEGE':HOME.lk==='CUSTOM'?Object.assign({},HOME.cs):undefined;
/* v2.64 COLLEGE PLAYOFF OPTIONS (lg-std 1.6): PLAYOFFS BY RANK (the national field comes from the TOP 25 ranking) and CONFERENCE PLAYOFFS (2 to 8 teams a conference, the champions go on). Only for a league with no ties: COLLEGE and a custom shape with no ties. NFL, 8 TEAMS and a custom shape with ties never show them (and never get them). */
const hmOptIn=()=>HOME.pl!=='CLS'&&(HOME.lk==='COL'||(HOME.lk==='CUSTOM'&&(r=>r.ok&&!!r.shape.noTie)(STD.shapeOf(Object.assign({},HOME.cs)))));
const hmWithOpt=()=>{const b=hmBase();if(!hmOptIn()||!(HOME.rk||HOME.cpo))return b;const o={};if(HOME.rk)o.rankPlayoffs=true;if(HOME.cpo)o.confPlayoffs=HOME.cpn||4;return typeof b==='string'?Object.assign({preset:b},o):Object.assign({},b,o)};
const hmOptMsg=()=>{const w=hmWithOpt();if(w===hmBase())return'';const r=STD.shapeOf(w);return r.ok?'':r.msg};   /* the plain reason when the chosen options cannot work (the league is then made without them) */
const hmSpec=()=>hmOptMsg()?hmBase():hmWithOpt();
const hmKeyOf=()=>HOME.pl==='CLS'?(HOME.lk==='COL'?'COL':'NFL'):(HOME.pl==='FULL'?'FULL|':'STD|')+(HOME.lk==='CUSTOM'?'C'+[HOME.cs.teams,HOME.cs.conferences,HOME.cs.divisions,HOME.cs.games,HOME.cs.playoff].join('.')+(HOME.cs.noTie?'.nt':''):HOME.lk);
hmShape=()=>HOME.pl!=='CLS'?STD.shapeOf(hmSpec()):{ok:true,shape:null,msg:''};   /* v2.60: PLAYERS = STD, FULL or CLS */
/* v4.75 (#157): a new league never repeats a city (no three TIMBER teams): a repeat takes the first unused city that fits (no random draw, so the league's own numbers are unchanged) */
function hmNoDupCity$(L){try{if(!L||!L.teams)return L;const city=n=>String(n).split(' ')[0],seen=new Set(),all=new Set(L.teams.map(t=>t.name));
 for(const t of L.teams){const c=city(t.name);if(!seen.has(c)){seen.add(c);continue}const m=String(t.name).split(' ').slice(1).join(' ');
  const nc=LG_CITY.find(x=>!seen.has(x)&&!L.teams.some(u=>u!==t&&city(u.name)===x)&&(x+' '+m).length<=15&&!all.has(x+' '+m));
  if(nc){all.delete(t.name);t.name=nc+' '+m;all.add(t.name);seen.add(nc)}}
 if(L._std)stdLookBack(L._std,L)}catch(e){quiet('hm:hmNoDupCity$',e)}return L}
function hmMake0(name){
 if(HOME.pl==='CLS')return hmNoDupCity(lgMake(name,HOME.lk==='COL'?'COL':'NFL'));
 if(!hmShape().ok)return null;
 const L=stdDraft(name,hmSpec(),HOME.pl==='FULL');
 if(HOME.lk==='NFL'||HOME.lk==='COL'){lgThemed(L);stdLookBack(L._std,L)}   /* NFL and COLLEGE start with the REAL-STYLE names */
 else hmNoDupCity(L);
 return L}
/* v2.64: a draft keeps its teams and players when an option is switched: only the two shape fields change (the ranking at the start does not depend on them). What the draft's screens changed (names, colors) goes back into the record first. */
function hmSyncOpt(L){const std=L&&L._std;if(!std||!std.shape)return L;const r=STD.shapeOf(hmSpec());if(!r.ok||!r.shape)return L;
 const pr=r.shape.pr?1:0,cp=r.shape.cp||0,sh=std.shape;if((sh.pr?1:0)===pr&&(sh.cp||0)===cp)return L;
 stdLookBack(std,L);if(pr)sh.pr=1;else delete sh.pr;if(cp)sh.cp=cp;else delete sh.cp;
 const v=stdView({std,stm:0});Object.defineProperty(v,'_std',{value:std});return v}
function hmDraft$(){HOME.fmt=hmKeyOf();let L=HOME.drafts[HOME.fmt];if(!L)return HOME.drafts[HOME.fmt]=hmMake(HOME.nm||'PIXEL LEAGUE');const n=hmSyncOpt(L);if(n!==L)L=HOME.drafts[HOME.fmt]=n;return L}   /* null when a custom shape cannot work (hmShape says why) */
function hmName$(){const n=$('lgn');if(n)HOME.nm=n.value.toUpperCase();const L=HOME.drafts[HOME.fmt];if(L&&HOME.nm)L.name=HOME.nm}   /* the name box keeps its text when LEAGUE, PLAYERS or a stepper changes the draft */
function hmPicked(){HOME.pick=0;const L=hmDraft();if(L&&HOME.nm)L.name=HOME.nm;for(const k of Object.keys(HOME.drafts))if(/^(STD|FULL)\|C/.test(k)&&k!==HOME.fmt)delete HOME.drafts[k]}   /* one custom draft is kept at a time */
function openMenu$(){if(S&&!S.sbx)save();UI.hm=true;HOME.ret=null;HOME.tab=rdVis().length?'lg':'new';HOME.del=null;renderHome();show('menu')}
function czFocusKey(){const a=document.activeElement;if(!a||a.tagName==='INPUT'||!$('mbody').contains(a))return null;const q=[...a.attributes].filter(x=>x.name.startsWith('data-')).map(x=>`[${x.name}="${x.value}"]`).join('');return q?'#mbody '+q:null} /* v2.04: a button that re-draws the LOOK tab keeps focus */
/* v2.05: LOOK under TEAM and HELP under MORE: the same screens as the home tabs (renderHome draws them into #mbody), shown inside the shell with their own screen ids */
function openLook$(){if(!S||!S.lg||(S.lnk&&!S.lnk.l2))return;   /* v2.42: a Standard league can be dressed too (what you change goes back into the league record, std.js stdLookBack). v2.98: a linked league of layout 2 can dress MY team (see czTarget, czSave); an older linked league cannot */
 save();UI.hm=false;HOME.cz={src:S.id,team:S.lg.me};HOME.tab='cz';HOME.ret=null;HOME.del=null;show('look');renderHome()}
function openHelp$(){HOME.tab='help';HOME.ret=null;HOME.del=null;show('help');renderHome()}
function hmTab$(k){HOME.tab=k;HOME.del=null;HOME.join=null;HOME.ret=null;renderHome()} /* v2.01: the five home tabs are drawn by the nav (sh.js) */
function renderHome$(){
 const f={lg:hmLeagues,new:hmNew,ex:hmExh,cz:hmCustom,help:hmHelp}[HOME.tab],cz=HOME.tab==='cz',m=$('menu'),st=cz?m.scrollTop:0,fk=cz?czFocusKey():null;
 if(!cz)czShClose(true);
 $('mbody').innerHTML=f();
 if(cz){czDraw();m.scrollTop=st;const e=fk&&document.querySelector(fk);if(e)try{e.focus({preventScroll:true})}catch(x){quiet('hm:renderHome$',x)}}
 mrotUI();pwaUI();cgFoot();shDraw();foPaintAll($('mbody'));if(HOME.tab==='new')tbFit()}
/* v4.54 (#127 12): NEW LEAGUE team names: the regular font, one line, shrunk to fit (never cut) */
function tbFit$(r){try{const go=()=>(r||document).querySelectorAll('.tg .tb .tbn').forEach(n=>{const t=n.firstChild&&n.firstChild.nodeType===3?n:n;n.style.fontSize='';let f=parseFloat(getComputedStyle(n).fontSize)||14,k=0;while(n.scrollWidth>n.clientWidth+1&&f>8&&k++<12){f-=1;n.style.fontSize=f+'px'}});go();requestAnimationFrame(go)}catch(e){quiet('hm:tbFit$',e)}}
/* v1.89: the AUTO / FLIP direction only matters while UPRIGHT PLAY is ON */
function mrotUI$(){const e=$('mrot');if(e){e.innerHTML='';return}   /* v4.54 (#127 14): AUTO / FLIP moved to SETTINGS > DEVICE, under UPRIGHT PLAY */
 if(e)e.innerHTML=coarse()&&upOn()?`<span class="sm">${sc(`UPRIGHT PLAY TURNS:`)}</span><button class="btn xs ${rotPref()===1?'sel':'alt'}" data-rot="1">AUTO</button><button class="btn xs ${rotPref()===-1?'sel':'alt'}" data-rot="-1">FLIP</button><p class="glmsg mrotn">Which way the field turns when you play with the phone upright.</p>`:''}   /* v3.57: says what it is */

/* ----- tab 1: saved leagues ----- */
/* v2.46: BACKUPS AND CODES: a small sheet with the three things that used to be loose buttons */
function hmBks$(){cgOpen('list')}   /* v3.61: one SAVES AND CODES screen (cg.js), the same from MY LEAGUES and SETTINGS > DEVICE */
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-hm]');if(!b)return;if(b.dataset.hm==='bks')hmBks();else if(b.dataset.hm==='tut'){try{localStorage.removeItem('pixelPigskin.tut')}catch(z){/*fine: storage*/}styFirst(tutGo)}}catch(x){quiet('hm:on click',x)}});
function hmLeagues(){
 if(HOME.join)return lnJoinHtml();   /* v2.33: JOIN LEAGUE (a linked league) */
 const olc=olHomeCard();if(olc)return olc+hmLeagues0();return hmLeagues0()}
function hmLeagues0(){
 const ix=rdVis();acKick();const ac=acRows(ix);   /* v2.43: the leagues in the account too, each marked ON THIS PHONE / IN YOUR ACCOUNT */
 /* v2.53: MY LEAGUES only picks. Each league is a team-color card (team, league, week, record, STANDARD / SIMPLE / LINKED); a tap opens it. Rename, back up and delete are in SETTINGS > LEAGUE of the open league. */
 const btns=`<div class="abar"><div class="stk2 mlb"><button class="btn${ix.length||ac.rows?' alt':''}" data-tab="new">NEW LEAGUE</button><button class="btn alt" data-ln="join">JOIN A FRIEND'S LEAGUE</button></div><button class="btn xs alt mlc" data-hm="bks">SAVES AND CODES</button></div>`;   /* v2.71 B5: one width, the pair equal, centered as a block */
 if(!ix.length&&!ac.rows)return`<div class="mlz">${foHomeHtml().replace('fop fotl','fop fotl fosm')}<p class="mlt">No leagues yet. Start one, or play a season with friends in theirs.</p></div>${ac.line}`+btns;   /* v3.60 */   /* v2.71 B15 */
 return'<div class="lgcols"><div class="lgmain"><div class="lst hsl2 hsbl">'+ix.map(e=>hsBig(e,'data-play')).join('')+(ix.length===1&&!ac.rows?'<button type="button" class="hsc hsb hsx" data-tab="new"><span class="hst">START ANOTHER LEAGUE</span></button>':'')+ac.rows+'</div>'+ac.line+'</div></div>'+btns}   /* v3.37: big cards; with one league a faint START ANOTHER LEAGUE card opens NEW LEAGUE */

/* ----- tab 2: new league wizard ----- */
/* v2.45: INJURIES OFF / LOW / NORMAL for a new Standard league (default OFF). A league saved to your account keeps it too. */
hmInj=L=>crow('INJURIES',['OFF','LOW','NORMAL'].map(v=>`<button class="btn xs ${(HOME.inj||'OFF')===v?'on':'alt'}" data-act2="inj" data-iv="${v}" aria-pressed="${(HOME.inj||'OFF')===v}">${v}</button>`).join(''))+`
 <div class="sm nlh">${HOME.pl==='FULL'?'Hurt players miss a few weeks. Their backup plays.':'Hurt players miss a few weeks. A weaker stand-in plays.'}</div>`;   /* plain sentence case on purpose: sc() keeps PLAYS in capitals (a button name) */
/* v2.64: the two playoff options (COLLEGE and custom shapes with no ties) */
/* v2.94: AI TRAINING LOW / NORMAL / HIGH for a new Standard or Full league (default NORMAL): how fast the other teams improve. It becomes rules.up.aiPct of the league. */
hmAiT=()=>crow('COMPUTER TEAMS IMPROVE',['LOW','NORMAL','HIGH'].map(v=>`<button class="btn xs ${(HOME.ait||'NORMAL')===v?'on':'alt'}" data-act2="ait" data-iv="${v}" aria-pressed="${(HOME.ait||'NORMAL')===v}">${v}</button>`).join(''))+`
 <div class="sm nlh">${sc(`HOW FAST THE OTHER TEAMS IMPROVE.`)}</div>`;
/* v3.43 AGING ON / OFF (lg-std 1.10 / lg-full 1.8: L.rules.age === false). Default ON; QUICK LEAGUE presets OFF. */
const hmAge=()=>crow('AGING',[[1,'ON'],[0,'OFF']].map(([v,t])=>`<button class="btn xs ${(HOME.age!==false)===!!v?'on':'alt'}" data-act2="age" data-iv="${v}" aria-pressed="${(HOME.age!==false)===!!v}">${t}</button>`).join(''))+`
 <div class="sm nlh">${HOME.age===false?'Off: players keep their age and ratings every season and nobody retires. Upgrades still count.':'On: players grow, peak, decline and retire.'}</div>`;
/* v3.87 (lg-std 1.11): the playoff-teams number the NEW LEAGUE screen shows (N in "the top N of the ranking") */
function hmPoN(){try{const r=STD.shapeOf(hmSpec()||'COLLEGE');if(r&&r.ok&&r.shape&&r.shape.po)return r.shape.po}catch(e){quiet('hm:hmPoN',e)}return 12}
function hmPoOpts(){
 const tg=(act,on,l)=>crow(l,[[0,'OFF'],[1,'ON']].map(([v,t])=>`<button class="btn xs ${(!!on)===!!v?'on':'alt'}" data-act2="${act}" data-iv="${v}" aria-pressed="${(!!on)===!!v}">${t}</button>`).join('')),m=hmOptMsg();
 return tg('rk',HOME.rk,'PLAYOFFS BY RANK')+`<div class="sm nlh">${sc(`THE PLAYOFF TEAMS ARE THE TOP ${hmPoN()} OF THE ${HOME.lk==='COL'?'TOP 25 ':''}RANKING, NOT THE CONFERENCE STANDINGS.`)}</div>`+
  tg('cpo',HOME.cpo,'CONFERENCE PLAYOFFS')+(HOME.cpo?crow('TEAMS IN EACH',`<button class="btn xs alt" data-cpn="-1" aria-label="FEWER TEAMS IN EACH CONFERENCE PLAYOFF">-</button><b style="min-width:3em;color:var(--c-acc)">${HOME.cpn||4}</b><button class="btn xs alt" data-cpn="1" aria-label="MORE TEAMS IN EACH CONFERENCE PLAYOFF">+</button>`):'')+
  `<div class="sm nlh">${sc(`EACH CONFERENCE PLAYS ITS OWN PLAYOFF FIRST.${HOME.rk?` THE RESULTS COUNT IN THE RANKING. THE NATIONAL PLAYOFF IS THE TOP ${hmPoN()} OF THE RANKING AFTER THE CONFERENCE PLAYOFFS.`:' THE CONFERENCE CHAMPIONS GO ON TO THE NATIONAL PLAYOFF.'}`)}</div>`+(m?`<p class="sm" style="color:var(--c-bad)" role="alert">${sc(hmEsc(m.toUpperCase()))}</p>`:'')}
/* v4.86 (#204 START-UP TIMING): on a new phone HOME opens over MY LEAGUES' NEW LEAGUE tab, and drafting its preview league (stdDraft: 8 teams and a
   shaped schedule) was the biggest cost before HOME showed (about 300 ms of 1,400 at CPU 4x). While the game starts (HM_BOOT) the tab is drawn empty;
   hmBootEnd() (p4.js, right after the start-up screen goes) draws it for real on the next frame. Nothing the player sees changes: HOME covers it. */
let HM_BOOT=true;
function hmBootEnd$(){HM_BOOT=false;try{if(HOME.tab==='new'&&HM_BOOT_SKIP)requestAnimationFrame(()=>{try{if(HOME.tab==='new')renderHome()}catch(e){quiet('hm:hmBootEnd$',e)}})}catch(e){quiet('hm:hmBootEnd$',e)}}
let HM_BOOT_SKIP=false;
function hmNew$(){
 if(HM_BOOT){HM_BOOT_SKIP=true;return''}
 if(HOME.qk==null){HOME.qk=rdVis().length===0||!styShows('nlfull');if(HOME.qk)hmQuickApply(true)}   /* v3.40: QUICK LEAGUE is picked for a player with no leagues */   /* v3.46: before the draft is made, so the first QUICK LEAGUE screen shows its 8 teams */
 const sh=hmShape(),L=sh.ok?hmDraft():null,cf=L?lgCfg(L):null,cls=HOME.pl==='CLS',cs=HOME.cs;
 const lkb=(k,l)=>`<button class="btn xs ${HOME.lk===k?'on':'alt'}" data-lk="${k}" aria-pressed="${HOME.lk===k}"${cls&&(k==='8'||k==='CUSTOM')?' disabled':''}>${l}</button>`;
 const stp=(k,l,v)=>crow(l,`<button class="btn xs alt" data-cs="${k}:-1" aria-label="LESS ${l}">-</button><b style="min-width:3em;color:var(--c-acc)">${v}</b><button class="btn xs alt" data-cs="${k}:1" aria-label="MORE ${l}">+</button>`);
 const qk=!!HOME.qk;
 const sizeH=`${crow('LEAGUE',lkb('NFL','PRO 32')+lkb('COL','COLLEGE 60')+lkb('8','8 TEAMS')+lkb('CUSTOM','CUSTOM'),'g2')}
 `,customH=`${HOME.lk==='CUSTOM'&&!cls?`<div class="card" style="flex:none;width:100%;max-width:34em">${`${crow('TIES',[[1,'ON'],[0,'OFF']].map(([v,t])=>`<button class="btn xs ${(!cs.noTie)===!!v?'on':'alt'}" data-act2="ties" data-iv="${v}" aria-pressed="${(!cs.noTie)===!!v}">${t}</button>`).join(''))}<div class="sm nlh">${sc(cs.noTie?`NO TIES: A TIED GAME GOES ON UNTIL SOMEONE WINS. THE RANKING AND THE PLAYOFF OPTIONS BELOW ARE ON.`:`TURN TIES OFF TO GET THE RANKING, PLAYOFFS BY RANK AND CONFERENCE PLAYOFFS.`)}</div>`}${stp('teams','TEAMS',cs.teams)+stp('conferences','CONFERENCES',cs.conferences)+stp('divisions','DIVISIONS PER CONFERENCE',cs.divisions?cs.divisions:'NONE')+stp('games','GAMES',cs.games)+stp('playoff','PLAYOFF TEAMS',cs.playoff)}${sh.ok?'':`<p class="sm" style="color:var(--c-bad)" role="alert">${sc(hmEsc(sh.msg.toUpperCase()))}</p>`}</div>`:''}`,playersH=`${crow('PLAYERS',`<button class="btn xs ${HOME.pl==='STD'?'on':'alt'}" data-pl="STD" aria-pressed="${HOME.pl==='STD'}">STANDARD</button><button class="btn xs ${HOME.pl==='FULL'?'on':'alt'}" data-pl="FULL" aria-pressed="${HOME.pl==='FULL'}">FULL</button>`)}
 <div class="sm nlh">${sc(HOME.pl==='FULL'?`FULL: 40 PLAYERS A TEAM, A DRAFT AND FREE AGENCY EVERY OFFSEASON. CAN BE LINKED TO FRIENDS.`:`STANDARD: REAL PLAYERS WHO AGE AND GET BETTER. FULL ADDS 40 PLAYERS A TEAM AND A DRAFT.`)}</div>
 `,optsH=`${cls?'':hmInj(L)}
 ${cls?'':hmAiT()}
 ${cls?'':hmAge()}
 ${cls?'':hmKp()}
 ${hmOptIn()?hmPoOpts():''}
 `;
 const head=`<div class="nlg">${hmCpBanner()}${hmModeSeg()}${crow('LEAGUE NAME',`<input id="lgn" aria-label="League name" maxlength="16" value="${hmEsc(L?L.name:HOME.nm||'PIXEL LEAGUE')}">`,'nm')}
 ${qk?'<p class="sm nlq">8 teams · 7 games · top 4 make the playoffs.</p>':sizeH+customH}${hmEngRow()}`;
 if(!L)return head+`<div class="abar"><button class="btn" disabled>START LEAGUE</button></div></div>`;
 const T=L.teams,t=T[HOME.pick]||T[0];
 const ovs=T.map((_,i)=>hmTeamOv(L,i)).filter(v=>v!=null).map(Number);   /* v3.72: the rating words come from this league's own teams */
 const conf=c=>`<div class="dv">${qk&&cf.nc===1?'':`<h4>${hmEsc(L.conf[c])}</h4>`}`+Array.from({length:cf.dv},(_,d)=>d).map(d=>(cf.dv>1?`<div class="sm" style="margin:.5em 0 .2em">${sc(`${hmEsc(L.div[d])}`)}</div>`:'')+`<div class="tg">`+lgDivIds(c,d,cf).map(id=>`<button class="tb ${id===HOME.pick?'on':''}" data-pick="${id}"><i style="background:${T[id].col.c};border-color:${T[id].col.d}"></i><span class="tbn">${hmEsc(T[id].name)}${(o=>o==null?'':(w=>w?`<small class="tbw">${w.toLowerCase()}</small>`:'')(rtWord(o,ovs)))(hmTeamOv(L,id))}</span>${(o=>o==null?'':styShows('numbers')?`<b class="tbr" aria-label="team rating ${o} out of 10">${o}</b>`:rtStarsHtml(rtStarN(o,ovs),'tbr'))(hmTeamOv(L,id))}</button>`).join('')+'</div>').join('')+'</div>';
 const moreH=qk?'':`<details class="nlmo" id="nlmo"${hmMoOpen()?' open':''}><summary class="btn alt">MORE OPTIONS</summary><div class="nlg nlmi">${playersH}${optsH} ${acSaveRow(cls)}
 ${crow('TEAM PERSONALITIES',[[0,'OFF'],[1,'ON']].map(([v,t])=>`<button class="btn xs ${(HOME.tp!==false)===!!v?'on':'alt'}" data-act2="tp" data-tv="${v}" aria-pressed="${(HOME.tp!==false)===!!v}">${t}</button>`).join(''))}
 <div class="sm nlh">${sc(`SOME TEAMS RUN MORE, SOME PASS MORE. THE SCOUTING NOTE UNDER AN OPPONENT'S NAME GIVES A HINT.`)}</div>
${hmTsRow(cf,L)}${hmSetNote(cf,L)}<div id="ctpn">${hmCtInner(L)}</div>${HOME.svMsg?`<p class="sm" role="status">${sc(`${hmEsc(HOME.svMsg)}`)}</p>`:''}</div></details>`;
 return head+`
 <div class="sm">${HOME.qk?'Pick your team:':sc(`${cf.info} PICK YOUR TEAM:`)}</div>
 <p class="sm tpk">Higher = a stronger team (easier to win). Pick a weaker team for a challenge. ${styShows('numbers')?'Ratings are out of 10.':'Stars compare the teams in this league.'}</p>
 <div class="dvg">${L.conf.map((_,c)=>conf(c)).join('')}</div>
 <div class="nlg1"><span class="sm tkc" style="${tkS(t.col.c)}">${sc(`YOU: ${hmEsc(tn(t.name))}`)}</span></div>${moreH}
 <div class="abar"><button class="btn" data-act2="start" ${HOME.saving?'disabled':''}>${HOME.saving?'SAVING...':'START LEAGUE'}</button></div>${!styShows('nlfull')&&HOME.qk?`<div class="row nlm"><button type="button" class="lnk nlmore" data-act2="qk" data-iv="0">More league types</button></div>`:''}</div>`}

/* v3.37: one short line under the team-set buttons that says what each one is (Atk, sentence case; the SIFA part stays while SIFA TEAMS is the chosen set) */
/* v4.54 (#127 12): the team sets are a choice row with the one in use marked (they looked like actions). NEW RANDOM PLAYERS stays an action under it. */
function hmTset(cf,L){const t=L&&L._tset;if(t)return t;return cf.id==='STD'&&!cf.sid?'rnd':'real'}
function hmTsRow$(cf,L){const cur=hmTset(cf,L),std=cf.id==='STD',real=!(std&&!cf.sid),sifa=(cf.id==='NFL'||cf.sid==='NFL');
 const o=[];if(!real||!std)o.push(['rnd',std?'MADE-UP':'RANDOM','reroll']);if(real)o.push(['real','REAL-STYLE','theme']);if(real&&sifa)o.push(['sifa','SIFA','sifa']);if(real)for(const k in LG_REAL)if(!LG_BASE[k]&&LG_REAL[k].fmt===(cf.sid||cf.id))o.push([k,LG_REAL[k].label||k,'sifa']);   /* v5.75 (#449): sets the presets pack adds */o.push(['copy','COPY','cty'],['cust','CUSTOM','cust']);
 const b=([k,t,a])=>`<button class="btn xs ${cur===k?'on':'alt'}" data-act2="${a}" data-ts="${k}" aria-pressed="${cur===k}"${a==='cty'?` aria-expanded="${!!(HOME.ct&&HOME.ct.open)}"`:''}>${t}</button>`;
 return crow('TEAMS',o.map(b).join(''),'g2 tsrow')+(std?`<div class="stk"><button class="btn xs alt" data-act2="reroll">NEW RANDOM PLAYERS</button></div>`:'')}
function hmSetNote(cf,L){try{const real=!(cf.id==='STD'&&!cf.sid),sifa=(cf.id==='NFL'||cf.sid==='NFL');
 const a=[cf.id==='STD'?'New random players: a fresh set of made-up players.':'New random teams: a fresh set of made-up teams.'];
 if(real)a.push('Real-style teams: pro-style team names.');if(real&&sifa)a.push('SIFA teams: South Carolina high school football teams.');
 a.push('Copy teams: start from the teams of a league you already have.');
 return`<p class="sm tsn" role="note">${a.join(' ')}</p>`}catch(e){return''}}
/* v3.46: the team buttons show each team's overall rating (the average of its starters; a Simple league: offense and defense) so a new player can pick an easy or a hard start */
function hmTeamOv$(L,id){try{if(L._std){const t=L._std.teams[id],st=t.ro.filter(p=>p.sl<(STD_NS[p.ps]||1));return st.length?stdR1(st.reduce((s,p)=>s+stdOv(p),0)/st.length).toFixed(1):null}
 const t=L.teams[id];return t.off!=null&&t.def!=null?stdR1((t.off+t.def)/2).toFixed(1):null}catch(e){return null}}
/* v3.40 NEW LEAGUE: QUICK LEAGUE (the CUSTOM shape with presets) or FULL SEASON (today's screen, extras under MORE OPTIONS) */
NLMO_KEY='pixelPigskin.nlmo';
const hmMoOpen=()=>{try{return localStorage.getItem(NLMO_KEY)==='1'}catch(e){return false}};
document.addEventListener('toggle',e=>{try{if(e.target&&e.target.id==='nlmo')localStorage.setItem(NLMO_KEY,e.target.open?'1':'0')}catch(x){/*fine: storage*/}},true);
const hmModeSeg=()=>!styShows('nlfull')&&HOME.qk?'':`<div class="seg nlm" role="group" aria-label="League type">${[[1,'QUICK LEAGUE'],[0,'FULL SEASON']].map(([v,t])=>`<button type="button" class="btn xs ${!!HOME.qk===!!v?'on':'alt'}" data-act2="qk" data-iv="${v}" aria-pressed="${!!HOME.qk===!!v}">${t}</button>`).join('')}</div>`;
const HM_QK={lk:'CUSTOM',pl:'STD',cs:{teams:8,conferences:1,divisions:2,games:7,playoff:4,noTie:true},inj:'OFF',ait:'LOW',tp:true,rk:false,cpo:false,age:false};
function hmQuickApply$(on){
 if(on){if(!HOME.fsv)HOME.fsv={lk:HOME.lk,pl:HOME.pl,cs:Object.assign({},HOME.cs),inj:HOME.inj,ait:HOME.ait,tp:HOME.tp,rk:HOME.rk,cpo:HOME.cpo,age:HOME.age};Object.assign(HOME,JSON.parse(JSON.stringify(HM_QK)))}
 else if(HOME.fsv){Object.assign(HOME,HOME.fsv);HOME.fsv=null}
 HOME.qk=!!on;HOME.pick=0}
/* ----- tab 3: customize (draft league or any saved league) ----- */
function czTarget(){
 const src=HOME.cz.src;
 if(src==='rk'){if(HOME.ret==='rku'||HOME.ret==='rt')return{L:rkuL(),obj:null};HOME.cz={src:'draft',team:0};return{L:hmCzDraft(),obj:null}}   /* v5.66 (#409): my ranked team and the rival (rku.js) */
 if(src==='draft')return{L:hmCzDraft(),obj:null};
 let obj=S&&S.id===src?S:loadSlot(src);
 if(!obj||!obj.lg||(obj.lnk&&!obj.lnk.l2)){HOME.cz.src='draft';return{L:hmCzDraft(),obj:null}}
 if(obj.lnk)HOME.cz.team=obj.lg.me;   /* v2.98: in a linked league only MY team can be dressed */
 return{L:obj.lg,obj}}
/* the draft the LOOK screen edits; a custom shape that cannot work falls back to the NFL league */
function hmCzDraft(){let L=hmDraft();if(!L){HOME.lk='NFL';L=hmDraft()}return L}
function czSave(o){const T=o?null:czTarget(),obj=o||T.obj;if(!obj){const D=T&&T.L;if(D&&D._rk){rkuSave(D);return}if(D&&D._std)stdLookBack(D._std,D);return}   /* v2.42: names, colors and uniforms of a Standard league go back into its record */   /* v1.66: save the object that was edited (re-reading the slot here threw away edits to a league that is not the active one) */
 const keep=S;S=obj;
 const me=obj.lg.teams[obj.lg.me];
 if(obj.lnk){   /* v2.98: a linked league: only MY team's look goes into the record (the league name and every other team are the commissioner's), and it is marked to go up to my team document (lnPushMine) before the next pull */
  if(obj.std)try{stdLookTeam(obj.std,obj.lg,obj.lg.me)}catch(e){quiet('hm:czSave',e)}
  if(obj.lnk.l2){obj.lnk.xd=1;obj.lnk.xl=1}
  if(keep&&keep.id===obj.id)S=keep;save();S=keep;if(keep&&keep.id===obj.id&&obj.lnk.l2)lnXSoon();return}
 obj.name=me.name;if(obj.std)stdLookBack(obj.std,obj.lg);if(keep&&keep.id===obj.id)S=keep;save();S=keep}
CZ_C=[['helmet','HELMET'],['jersey','JERSEY'],['pants','PANTS'],['socks','SOCKS']];
CZ_F={helmet:['shell','stripe','mask','logo'],jersey:['main','trim','number','sleeve'],pants:['main','stripe'],socks:['main','stripe']};
/* ----- v2.38: uniforms from two colors. HOME = primary everywhere with the secondary on the helmet stripe and logo, the jersey trim, the pants stripe and the sock stripe. AWAY = always the mirror (v2.52: the white fallback under 1.6:1 is gone). WHITE (white with the primary as trim) whenever neither color is white-ish (luminance .75; v2.52: the 'AWAY is not already white' part is gone). The number is the stripe color when that is 3:1 on the jersey, else white or #111827.
   A style made from the colors carries a:1; a style of your own uniform carries o:1 (your uniform is the style at the same place in all four lists). Mask, gloves and shoes are as before. ----- */
const CZ_MASK='#cfd3dc';CZ_MAXU=6;
const czMax=w=>CZ_MAXU+(w&&w.third?1:0); /* v3.02: a team with a THIRD color has one more built uniform, so it keeps room for the same number of its own */
const czNum=(base,alt)=>cRat(base,alt)>=3?alt:(rLum(base)>.4?'#111827':'#ffffff');
const czIsW=h=>rLum(h)>=.75;
function czMk$(base,trim,n){return{helmet:{shell:base,stripe:trim,mask:CZ_MASK,logo:trim,n,a:1},jersey:{main:base,trim,number:czNum(base,trim),n,a:1},pants:{main:base,stripe:trim,n,a:1},socks:{main:base,stripe:trim,n,a:1}}}
function czSet$(c,th){const P=c.c,S=c.d,out=[['HOME',czMk(P,S,'HOME')],['AWAY',czMk(S,P,'AWAY')]];   /* v2.52: AWAY is always the mirror (no white fallback); WHITE whenever neither color is white-ish */
 if(!(czIsW(P)||czIsW(S)))out.push(['WHITE',czMk('#ffffff',P,'WHITE')]);
 if(th)out.push(['THIRD',czMk(th,P,'THIRD')]);   /* v3.02: the THIRD uniform: the third color everywhere with the primary as the highlights (helmet stripe and logo, jersey trim, pants and sock stripes) */
 return out}
/* v3.02: a color for a new THIRD: the palette color furthest from both team colors (white only when there is no WHITE uniform because a team color is white-ish) */
const czThirdDef=t=>{const hw=czIsW(t.col.c)||czIsW(t.col.d),C=['#101820','#ffc324','#ffffff','#8a93a8','#2fc16f','#a45cf0'].filter(c=>c!=='#ffffff'||hw);let best=C[0],bd=-1;for(const c of C){const d=Math.min(dE76(c,t.col.c),dE76(c,t.col.d));if(d>bd){bd=d;best=c}}return best};
const czN=w=>Math.max(1,...CZ_C.map(([k])=>w[k].length));
czJs=o=>JSON.parse(JSON.stringify(o));
/* the four styles of uniform i (a shorter list gives its last style, as the worn uniform does) */
czUniK=(t,i)=>{const w=czWd(t),g=k=>w[k][Math.min(i,w[k].length-1)];return{helmet:g('helmet'),jersey:g('jersey'),pants:g('pants'),socks:g('socks'),gloves:w.gloves,shoes:w.shoes,outline:'#0b0b12'}};
function czUnis$(w){const out=[],N=czN(w);for(let i=0;i<N;i++){let n='',own=false,built=false;for(const k of['jersey','helmet','pants','socks']){const x=w[k][i];if(!x)continue;if(!n&&x.n)n=x.n;if(x.o)own=true;if(x.a)built=true}out.push({i,n:n||String(i+1),own,built})}return out}
/* your own uniforms of a wardrobe (copies), with which pieces were worn; used to carry them over a color change */
function czOwnOf$(w){const out=[];czUnis(w).forEach(u=>{if(!u.own)return;const s={};CZ_C.forEach(([k])=>{s[k]=czJs(w[k][Math.min(u.i,w[k].length-1)])});out.push({s,sel:CZ_C.map(([k])=>k).filter(k=>w.sel[k]===u.i)})});return out}
function czAddOwn(w,list){list.forEach(o=>{if(czN(w)>=czMax(w))return;const i=czN(w);CZ_C.forEach(([k])=>{while(w[k].length<i)w[k].push(czJs(w[k][w[k].length-1]));w[k].push(o.s[k])});o.sel.forEach(k=>{w.sel[k]=i})})}
/* wardrobe: HOME, AWAY, WHITE (if needed) and your own uniforms, as four lists (helmets, jerseys, pants, socks); wd.sel says which style of each piece is worn */
function czWd$(t,keepIn,thIn){
 if(t.wd&&!(t.two&&t.wv!==2))return t.wd;
 const keep=keepIn||(t.wd?czOwnOf(t.wd):[]),c=t.col,b=t.uni||defaultUni(c),th=thIn||(t.wd&&t.wd.third)||null,sets=czSet(c,th);
 const wd={helmet:[],jersey:[],pants:[],socks:[],sel:{helmet:0,jersey:0,pants:0,socks:0},gloves:b.gloves,shoes:b.shoes};
 sets.forEach(([n,u],i)=>CZ_C.forEach(([k])=>wd[k].push(i===0&&t.uni&&!t.two?Object.assign(czJs(b[k]),{n:'HOME',a:1}):czJs(u[k]))));
 if(th)wd.third=th;czAddOwn(wd,keep);t.wd=wd;
 if(t.two)t.wv=2;
 t.uni=null;return t.wd}
/* a color change (or RESET UNIFORM, RANDOM COLORS): HOME, AWAY and WHITE are rebuilt from the colors, your own uniforms stay */
/* v2.70: a color you picked on HOME, AWAY or WHITE (a style built from the team colors) is marked on that piece, e:['main',...]. A color change no longer wipes it: the styles are rebuilt and your picked colors are put back, and so is the style you were wearing. Only RESET UNIFORM and RANDOM COLORS (reset = true) start over. */
czMark=(x,f)=>{const a=Array.isArray(x.e)?x.e:[];if(a.indexOf(f)<0)a.push(f);x.e=a};
const czUnmark=(x,f)=>{if(Array.isArray(x.e)){x.e=x.e.filter(n=>n!==f);if(!x.e.length)delete x.e}};
function czEditsOf$(w){const out=[];if(!w)return out;czUnis(w).forEach(u=>{if(u.own||!u.built)return;CZ_C.forEach(([k])=>{const x=w[k][u.i];if(x&&Array.isArray(x.e)&&x.e.length){const f={};x.e.forEach(n=>{if(x[n]!=null)f[n]=x[n]});if(Object.keys(f).length)out.push({n:u.n,k,f})}})});return out}
function czApplyEd$(w,ed){ed.forEach(e=>czUnis(w).forEach(u=>{if(u.own||!u.built||u.n!==e.n)return;const x=w[e.k][u.i];if(x){Object.assign(x,e.f);x.e=Object.keys(e.f)}}))}
function czRebuild$(t,reset,dropTh){const old=t.wd,keep=old?czOwnOf(old):[],th=dropTh?null:(old&&old.third)||null,ed=reset?[]:czEditsOf(old),
  worn=old&&!reset?CZ_C.map(([k])=>{const x=old[k][Math.min(old.sel[k],old[k].length-1)];return[k,x&&x.a&&!x.o?x.n:null]}):[];
 t.uni=null;t.wd=null;if(keep.length||ed.length||worn.length||th)czWd(t,keep,th);
 if(t.wd&&old&&!reset){czApplyEd(t.wd,ed);worn.forEach(([k,n])=>{if(!n)return;const i=t.wd[k].findIndex(x=>x&&x.a&&x.n===n);if(i>=0)t.wd.sel[k]=i});t.wd.gloves=old.gloves;t.wd.shoes=old.shoes;if(old.e)t.wd.e=old.e.slice()}
 return t.wd}
/* the uniform being edited in the LOOK screen (a number): the one you tapped, else the worn jersey's */
const czUi=t=>{const w=czWd(t),n=czN(w),u=HOME.cz&&HOME.cz.ut===t.id&&HOME.cz.ui!=null?HOME.cz.ui:w.sel.jersey;return Math.max(0,Math.min(u,n-1))};
const czEd=(t,k)=>{const w=czWd(t);return w[k][Math.min(czUi(t),w[k].length-1)]};
/* ----- v2.04 UI step 4: the LOOK screen. A team button, a preview that stays in view, three steps (TEAM / WARDROBE / LEAGUE), swatches that open ONE color sheet, and a team sheet (with the league choice) in place of the two dropdowns. Stored data and the edit rules are unchanged. ----- */
const CZ_STEPS=[['team','TEAM'],['ward','WARDROBE'],['lg','LEAGUE']];
/* the 24 palette colors of the UI Test mock-up; any other color still works through HEX and ANY COLOR */
const CZ_PAL=['#e23b4a','#ff7a1a','#ffc324','#ffd400','#2fc16f','#18b8a8','#3b7cff','#2b66ff','#a45cf0','#f25cb0','#ffffff','#cfd6e4','#8a93a8','#4a5468','#1d2a44','#101820','#7a1522','#8a3a00','#8a6200','#14633a','#0a5e56','#163a8c','#4e1c8a','#8a1f5c'];
let CZSH=null,CZRO=null; /* CZSH = the open sheet: {t:'team'|'league'|'color', p, op, opSel} */
const czGet=(t,p)=>{const wd=czWd(t);if(p==='c'||p==='d')return t.col[p];if(p==='e')return wd.third||t.col.c;if(p[0]==='g')return wd[p.slice(2)];const cat=HOME.cz.cat||'helmet',v=czEd(t,cat)[p.slice(2)];return v||(p==='w:sleeve'?czEd(t,'jersey').main:v)};
const czSame=(t,p)=>p==='w:sleeve'&&!czEd(t,'jersey').sleeve;
const czSwBtn=(t,p,l)=>{const v=czGet(t,p),tx=czSame(t,p)?'SAME AS JERSEY':v.toUpperCase();return`<button class="czsw" data-csw="${p}" aria-haspopup="dialog" aria-label="${l} color ${tx}. Change it"><i style="background:${v}"></i><span>${l}${czSame(t,p)?`<b>${tx}</b>`:devOn()?`<b>${tx}</b>`:''}</span></button>`};   /* v3.57: the hex code only with the developer switch (and in the color picker) */
const czSub=(L,t)=>L._rk?(t._rt?'YOUR RANKED TEAM':'THE RIVAL'):hmEsc(L.conf[t.conf]||'')+(lgCfg(L).dv>1?' '+hmEsc(L.div[t.div]||''):'');
function czLgLabel(){if(HOME.cz.src==='draft')return'NEW LEAGUE (NOT STARTED)';const e=rdIdx().find(x=>x.id===HOME.cz.src);return e?e.name:czTarget().L.name}
/* v2.38: the warning under the colors (never a block) and the preview rows: one row of the four players (QB, WR, OL, RB) for HOME, AWAY, WHITE (if there is one) and each uniform of your own */
function czColWarn$(t){const r=cRat(t.col.c,t.col.d);if(r>=3)return'';
 const hw=czUnis(czWd(t)).some(u=>u.n==='WHITE'),tx=r<1.6?'These colors are very close. HOME and AWAY will look alike'+(hw?'; the WHITE uniform helps.':'.'):sc('THE COLORS ARE CLOSE: STRIPES WILL BE FAINT.');   /* v2.52: a plain string under 1.6:1, so HOME, AWAY and WHITE keep their capitals */
 return`<p class="czp czwr"><b class="czwi" aria-hidden="true">!</b><span>${tx}</span></p>`}
function czRowsHtml(t){return czUnis(czWd(t)).map(u=>`<div class="czur"><b>${hmEsc(u.n)}${u.own?' (YOURS)':''}</b><canvas class="czrc" data-czr="${u.i}" role="img" aria-label="${hmEsc(u.n)} uniform preview, four players"></canvas></div>`).join('')}
function czRowsPaint(t){document.querySelectorAll('#mbody canvas[data-czr]').forEach(c=>{try{czPaintRow(c,rkuU(t,czUniK(t,+c.dataset.czr)))}catch(e){quiet('hm:czRowsPaint',e)}})}
function czRowsSync(){const{L}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)],r=$('czrows');
 if(r){r.innerHTML=czRowsHtml(t);czRowsPaint(t)}const w=$('czcw');if(w)w.innerHTML=czColWarn(t)}
function hmCustom(){
 const{L,obj}=czTarget(),T=L.teams,ti=clamp(HOME.cz.team,0,T.length-1),t=T[ti];HOME.cz.team=ti;
 const rkd=!!L._rk,lkd=rkd||!!(obj&&obj.lnk),steps=lkd?CZ_STEPS.filter(x=>x[0]!=='lg'):CZ_STEPS,wd=czWd(t),cat=HOME.cz.cat||'helmet',step=lkd&&HOME.cz.step==='lg'?'team':HOME.cz.step||'team',pn=CZ_C.find(x=>x[0]===cat)[1],un=czUnis(wd),ui=czUi(t),cu=un[ui];
 const sw=(p,l)=>czSwBtn(t,p,l),fld=(id,l,v,max,extra)=>`<label class="czlb" for="${id}">${l}</label><input id="${id}" ${extra||''} maxlength="${max}" value="${hmEsc(v)}" autocomplete="off" autocapitalize="characters" spellcheck="false">`;
 let body;
 if(step==='team')body=`${rkd?'':`<div class="czs"><h4>TEAM NAME</h4>${fld('czname','NAME',t.name,15)}<div class="row"><button class="btn xs alt" data-cz="rname">RANDOM NAME</button></div></div>`}
  <div class="czs"><h4>TEAM COLORS</h4>${sw('c','PRIMARY')}${sw('d','SECONDARY')}${wd.third?sw('e','THIRD'):''}<div class="row">${wd.third?'<button class="btn xs alt" data-cz="rmth">REMOVE THIRD COLOR</button>':'<button class="btn xs alt" data-cz="addth">+ ADD THIRD COLOR</button>'}</div><div class="row"><button class="btn xs alt" data-cz="rcol">RANDOM COLORS</button><button class="btn xs alt" data-cz="runi">RESET UNIFORM</button></div><p class="czp">${sc(`CHANGING A TEAM COLOR REBUILDS HOME, AWAY AND WHITE FROM THE COLORS. YOUR OWN UNIFORMS STAY.${wd.third?' THE THIRD UNIFORM IS THE THIRD COLOR WITH YOUR PRIMARY AS THE HIGHLIGHTS.':' A THIRD COLOR MAKES A THIRD UNIFORM: THE THIRD COLOR WITH YOUR PRIMARY AS THE HIGHLIGHTS.'}`)}</p><div id="czcw">${czColWarn(t)}</div></div>
  <div class="czs"><h4>UNIFORMS</h4><div id="czrows">${czRowsHtml(t)}</div></div>`;
 else if(step==='ward')body=`<div class="czs"><h4>UNIFORM</h4><div class="seg" role="group" aria-label="Uniform to edit">${un.map(u=>`<button class="sb ${u.i===ui?'on':''}" data-wuni="${u.i}" aria-pressed="${u.i===ui}">EDIT ${hmEsc(u.n)}</button>`).join('')}</div>
  <div class="row"><button class="sb" data-wnew="1"${un.length>=czMax(wd)?' disabled':''}>+ NEW UNIFORM</button>${cu.own?`<button class="sb" data-wdelu="1">DELETE ${hmEsc(cu.n)}</button>`:''}</div>
  ${cu.own?fld('czitn','UNIFORM NAME',cu.n,8):`<p class="czp">${sc(`${hmEsc(cu.n)} IS BUILT FROM THE TEAM COLORS.`)}</p>`}
  <p class="czp">${sc(un.length>=czMax(wd)?`THAT IS THE MOST: ${czMax(wd)} UNIFORMS. DELETE ONE OF YOURS TO MAKE ROOM.`:`+ NEW UNIFORM COPIES THE ONE YOU ARE EDITING. CHANGING A TEAM COLOR REBUILDS HOME, AWAY AND WHITE (AND THEIR EDITS) AND KEEPS YOUR OWN.`)}</p></div>
  <div class="czs"><h4>PIECE</h4><div class="seg" role="group" aria-label="Uniform piece">${CZ_C.map(([k,l])=>`<button class="sb ${cat===k?'on':''}" data-wcat="${k}" aria-pressed="${cat===k}">${l}</button>`).join('')}</div>
  ${CZ_F[cat].map(f=>t._rt&&f==='stripe'&&cat==='helmet'&&!(rtGet().st&&rtOpen(4))?`<p class="czp">${rtOpen(4)?'HELMET STRIPE is off: turn it on in MY TEAM > UNLOCKS.':'HELMET STRIPE unlocks at GOLD.'}</p>`:sw('w:'+f,f==='sleeve'?'SLEEVES':f.toUpperCase())).join('')}</div>
  <div class="czs"><h4>ALL UNIFORMS</h4>${sw('g:gloves','GLOVES')}${sw('g:shoes','SHOES')}</div>`;
 else body=`<div class="czs"><h4>NAMES</h4>${fld('czln','LEAGUE',L.name,16)}${L.conf.map((_,c)=>fld('czcn'+c,'CONFERENCE '+(c+1),L.conf[c],14,`data-cn="${c}"`)).join('')}${(L.div.length>1?L.div:[]).map((_,d)=>fld('czdn'+d,'DIVISION '+(d+1),L.div[d],10,`data-dn="${d}"`)).join('')}</div>
  <div class="czs"><h4>ALL TEAMS</h4><div class="row"><button class="btn xs alt" data-cz="theme">REAL-STYLE TEAMS</button>${lgCfg(L).id==='NFL'?'<button class="btn xs alt" data-cz="sifa">SIFA TEAMS</button>':''}<button class="btn xs alt" data-cz="allnames">RANDOM TEAM NAMES</button><button class="btn xs alt" data-cz="allcols">RANDOM COLORS</button></div>${HOME.cz.sure?(()=>{const n=L.teams.length,q={theme:`Give all ${n} teams real-style names and colors?`,sifa:`Give all ${n} teams SIFA names and colors?`,allnames:`Change all ${n} teams' names?`,allcols:`Change all ${n} teams' colors?`}[HOME.cz.sure];return`<div class="czsure" role="alert"><p class="glmsg">${q} This can't be undone.</p><div class="row"><button class="btn xs" data-cz="${HOME.cz.sure}">YES, CHANGE THEM</button><button class="btn xs alt" data-cz="czno">NO</button></div></div>`})():''}
  <p class="czp">${sc(`${obj?'SAVED AUTOMATICALLY.':'APPLIES WHEN YOU START THE LEAGUE.'}`)}</p></div>`;
 return`<div class="czw"><div class="czbox"><div class="czl">${HOME.ret?`<button class="btn xs alt" data-ret="1">${HOME.ret==='next'?'BACK TO NEXT GAME':HOME.ret==='rku'?'BACK TO RANKED GAME':HOME.ret==='rt'?'BACK TO MY TEAM':'BACK TO QUICK PLAY'}</button>`:''}
  <button class="czt" ${lkd?'':'data-czs="team" aria-haspopup="dialog"'}><i class="czdot" style="background:${t.col.c};box-shadow:0 0 0 2px ${t.col.d}"></i><span class="czn"><b id="czpn">${hmEsc(t.name)}</b><small>${sc(`${czSub(L,t)}`)}</small></span>${lkd?'':'<em class="czchg">CHANGE TEAM</em>'}</button>
  <div class="czpv"><canvas id="czp" role="img" aria-label="Uniform preview"></canvas></div><div id="czwarn" role="status">${czWarn(t,ti)}</div></div>
  <div class="czr"><div class="seg czst kt-tabs" role="group" aria-label="Customize step">${steps.map(([k,l])=>`<button class="sb ${step===k?'on':''}" data-czstep="${k}" aria-pressed="${step===k}">${l}</button>`).join('')}</div>${body}</div></div></div>`}
/* v2.30: the previews draw the game's own smooth figures (ps.js figPv, the same skeleton, poses, outline and SPR_SCALE the field uses), side view, facing right, at the preview's own device-pixel size so they stay sharp on a retina screen.
   Same four players in the same left-to-right order as before: QB 12, WR 81, OL 64, RB 22; the OL in the 3-point stance, the other three in the 2-point ready stance. The skin tones are the same three as before. Only the drawn uniform fields show: helmet shell, stripe and mask, jersey main, pants main and stripe, socks main and stripe, gloves, shoes (the jersey number, the jersey trim and the helmet logo are not drawn by the game's figure any more). */
const CZ_P=[['QB',0,'ready'],['WR',1,'ready'],['OL',2,'p3'],['RB',0,'ready']],CZ_PITCH=17;
function czScene(c,u,W,H,d,cap){
 /* W x H = the drawing area in CSS px, d = device pixels per CSS px; c.width/height are set here */
 const Wd=Math.round(W*d),Hd=Math.round(H*d);c.width=Wd;c.height=Hd;
 /* the four players stand CZ_PITCH game units apart at the least (the figures' pictures may overlap a little; the transparent margins are wider than the bodies), evenly spread when the pane is wider */
 const fw=FG_W*SPR_SCALE,fh=FG_H*SPR_SCALE,ru=Math.min((W-8)/(3*CZ_PITCH+fw),(H-8)/(fh+4)),R=Math.max(.2,cap?Math.min(ru,cap):ru)*d, /* device px per game unit, the biggest that fits */
  x=c.getContext('2d');if(!x)return;
 const B=CZ_P.map(([k,tone,pose])=>figPv(u,tone,pose,1,R)),w=B[0].c.width,k=R*SPR_SCALE,pitch=Math.min((Wd-w-8*d)/3,CZ_PITCH*1.6*R),left=Math.round((Wd-(3*pitch+w))/2),base=Math.floor((Hd-FG_H*k)/2+FG_AY*k);
 x.setTransform(1,0,0,1,0,0);x.fillStyle='#2f6b3a';x.fillRect(0,0,Wd,Hd);
 x.fillStyle='rgba(255,255,255,.35)';x.fillRect(0,base,Wd,Math.max(2,Math.round(d*2)));
 B.forEach((b,i)=>{const ox=left+Math.round(i*pitch);
  x.fillStyle='rgba(0,0,0,.3)';x.beginPath();x.ellipse(ox+b.ax,base+FGSH[2]*R,FGSH[0]*R,FGSH[1]*R,0,0,7);x.fill();
  x.drawImage(b.c,ox,Math.round(base-b.ay))})}
/* the pane previews (LOOK step, locker room cards) are drawn at the pane's own size; fit = the LOOK pane (sized by its box), else a locker room card (sized by CSS width, aspect 200:130) */
function czPaint(c,u,fit){
 if(!c)return;const d=Math.max(1,Math.min(3,Math.round(window.devicePixelRatio||1)));
 if(fit)return czFit(c,u,d);
 const W=Math.floor(c.clientWidth);if(W<40)return;c._lw=W;
 czScene(c,u,W,Math.round(W*130/200),d)}
/* a preview row (the LOOK TEAM step): the four players at a fixed row height, sized by the canvas's CSS width */
function czPaintRow(c,u){const d=Math.max(1,Math.min(3,Math.round(window.devicePixelRatio||1))),W=Math.floor(c.clientWidth);if(W<40)return;c._lw=W;czScene(c,u,W,CZ_ROWH,d,CZ_ROWR)}
const CZ_ROWH=76,CZ_ROWR=2.2;
function czFit(c,u,d){
 const r=c.parentNode.getBoundingClientRect(),W=Math.floor(r.width),H=Math.floor(r.height);
 if(W<40||H<40)return;czScene(c,u,W,H,d);c.style.width=W+'px';c.style.height=H+'px'}
function czDraw$(){const{L}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)];czWd(t);const c=$('czp');czPaint(c,rkuU(t,lgUni(t)),true);czRowsPaint(t);
 if(c&&window.ResizeObserver){if(!CZRO)CZRO=new ResizeObserver(()=>{if(HOME.tab==='cz'&&$('czp'))czDraw()});if(CZRO.el!==c.parentNode){CZRO.disconnect();CZRO.el=c.parentNode;CZRO.observe(c.parentNode)}}}   /* v2.80: observe a new picture box once; observing again at every draw made the browser deliver a first notice at every frame, a draw at every frame and a ResizeObserver loop error at every frame on the LOOK screen */
/* v2.09 (UI step 7): a soft warning, never a block. Word plus a "!" symbol, not color alone. The turf test is the real game turf (two stripes, #2e7d32 and #2a7030) at under 3:1; the opponent test is the next opponent's jersey (delta E under 25 in normal, deuteranopia or protanopia vision) and only for your own team in the game that is open. */
function czWarn$(t,ti){
 try{const u=lgUni(t)||defaultUni(t.col),j=u.jersey.main;let m='';
  if(Math.min(cRat(j,FPAL.turf),cRat(j,FPAL.turf2))<3&&dE76(j,FPAL.turf)<40)m='Jersey looks like the turf. The outline will help.';
  if(!m&&S&&S.lg&&HOME.cz.src===S.id&&S.lg.me===ti){const o=lgNextOpp(),ou=o.uni||defaultUni(o.col);
   if(jClose(j,ou.jersey.main)<25)m=`Jersey looks like your next opponent's. ${afIsOn()?'They will wear their second uniform.':'Turn on team color auto-fix in SETTINGS.'}`}
  return m?`<p class="czp czwr"><b class="czwi" aria-hidden="true">!</b><span>${sc(m)}</span></p>`:''}catch(e){return''}}
function czWarnSync(){const e=$('czwarn');if(!e)return;try{const{L}=czTarget(),ti=clamp(HOME.cz.team,0,L.teams.length-1);e.innerHTML=czWarn(L.teams[ti],ti)}catch(x){quiet('hm:czWarnSync',x)}}
function czRedraw$(){resetSprites();czDraw();czWarnSync();czRowsSync()}
/* ONE place that sets a color (palette, HEX, ANY COLOR and the old color inputs all come here): the same state changes, save and redraw the old data-cu handler made. p = 'c' | 'd' | 'w:<field>' | 'g:gloves' | 'g:shoes' */
function czSetColor$(p,val){
 val=String(val).toLowerCase();if(!/^#[0-9a-f]{6}$/.test(val))return false;
 const{L,obj}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)];
 if(p==='c'||p==='d'){t.col={c:t.col.c,d:t.col.d};t.col[p]=val;czRebuild(t);czWd(t)}
 else if(p==='e'){czWd(t).third=val;czRebuild(t);czWd(t)}   /* v3.02: the THIRD color */
 else if(p[0]==='g'){const wd=czWd(t),f=p.slice(2);wd[f]=val;czMark(wd,f)}   /* v2.70: gloves and shoes picked are kept too (the old KNOWN BUG: a Standard league dropped them on save) */
 else{const x=czEd(t,HOME.cz.cat||'helmet'),f=p.slice(2);x[f]=val;if(x.a&&!x.o)czMark(x,f)}   /* v2.70: a color picked on a built style is kept */
 czSave(obj);czRedraw();czSyncSw();return true}
/* v2.38: SAME AS JERSEY (the sleeve color is removed) */
function czSleeveSame$(){const{L,obj}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)],jx=czEd(t,'jersey');delete jx.sleeve;czUnmark(jx,'sleeve');czSave(obj);czRedraw();czSyncSw();return true}
/* refresh what shows a color without re-rendering (so no field loses its caret): the swatches, the team dot and the open color sheet */
function czSyncSw(){const{L}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)];
 document.querySelectorAll('#mbody [data-csw]').forEach(b=>{const p=b.dataset.csw,v=czGet(t,p),tx=czSame(t,p)?'SAME AS JERSEY':v.toUpperCase();b.querySelector('i').style.background=v;const sp=b.querySelector('span');let bb=b.querySelector('b');const show=czSame(t,p)||devOn();if(show){if(!bb&&sp){bb=document.createElement('b');sp.appendChild(bb)}if(bb)bb.textContent=tx}else if(bb)bb.remove();b.setAttribute('aria-label',(sp&&sp.firstChild?sp.firstChild.textContent:'')+' color '+tx+'. Change it')});   /* v3.66: the hex line is only there for SAME AS JERSEY or with the developer switch (v3.57), so the label is added or removed here instead of assumed */
 const dot=document.querySelector('#mbody .czdot');if(dot){dot.style.background=t.col.c;dot.style.boxShadow='0 0 0 2px '+t.col.d}
 if(CZSH&&CZSH.t==='color')czShSync()}
function czTeamTxt(){const{L}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)],e=$('czpn');if(e)e.textContent=t.name}
/* ----- sheets (v2.04): one host inside #view; Escape and a tap outside close it; focus goes in and comes back to the control that opened it ----- */
const CZ_SHFOC='button,input,[tabindex]:not([tabindex="-1"])';
function czShHost$(){let h=$('czsh');if(!h){h=document.createElement('div');h.id='czsh';$('view').appendChild(h);
  h.addEventListener('click',czShClick);h.addEventListener('input',czShInput);h.addEventListener('keydown',czShKey)}return h}
function czShOpen$(sh,op){if(!CZSH)sh.op=op||document.activeElement,sh.opSel=op&&op.dataset&&(op.dataset.csw?`#mbody [data-csw="${op.dataset.csw}"]`:op.dataset.czs?'#mbody [data-czs="team"]':null);else{sh.op=CZSH.op;sh.opSel=CZSH.opSel}
 CZSH=sh;czShDraw();const f=$('czsh').querySelector('.czsheet [data-first]')||$('czsh').querySelector('.czsheet '+CZ_SHFOC);if(f)try{f.focus({preventScroll:true})}catch(e){quiet('hm:czShOpen$',e)}}
function czShClose$(quiet){if(!CZSH)return;const op=CZSH.op,sel=CZSH.opSel;CZSH=null;const h=$('czsh');if(h)h.innerHTML='';
 if(quiet)return;const e=op&&document.contains(op)?op:sel?document.querySelector(sel):null;if(e)try{e.focus({preventScroll:true})}catch(x){quiet('hm:czShClose$',x)}}
function czShDraw(){const h=czShHost(),sh=CZSH,{L}=czTarget(),ti=clamp(HOME.cz.team,0,L.teams.length-1),T=L.teams;let b;
 if(sh.t==='color'){const t=T[ti],v=czGet(t,sh.p),lab=(document.querySelector(`#mbody [data-csw="${sh.p}"] span`)||{}).firstChild;
  b=`<div class="czsh-h"><i class="czbig" id="czbig" style="background:${v}"></i><b class="czsh-t">PICK A COLOR<small>${sc(`${hmEsc(lab?lab.textContent:'')} <span id="czshhx">${v.toUpperCase()}</span>`)}</small></b><button class="btn" data-shx="1" data-first="1">DONE</button></div>
  <div class="czpal" role="group" aria-label="Palette">${CZ_PAL.map(c=>`<button data-shc="${c}" style="background:${c}" aria-label="${c.toUpperCase()}" aria-pressed="false"><u></u></button>`).join('')}</div>
  ${sh.p==='w:sleeve'?`<div class="row"><button class="btn alt" data-shsame="1" aria-pressed="${czSame(t,sh.p)}">SAME AS JERSEY${czSame(t,sh.p)?' (NOW)':''}</button></div>`:''}
  <div class="row czhexr"><label class="czlb" for="czhex">HEX</label><input id="czhex" maxlength="7" value="${v.toUpperCase()}" autocomplete="off" autocapitalize="characters" spellcheck="false"><label class="btn alt czany">ANY COLOR<input type="color" id="czany" value="${v}"></label></div>`}
 else if(sh.t==='league'){const ix=rdVis().filter(e=>e.fmt!=='CLASSIC 8 GAMES'&&!e.lk),o=[['draft','NEW LEAGUE (NOT STARTED)']].concat(ix.map(e=>[e.id,e.name+' - '+e.team]));
  b=`<div class="czsh-h"><b class="czsh-t">PICK A LEAGUE<small>${sc(`WHICH LEAGUE TO EDIT`)}</small></b><button class="btn alt" data-shback="1" data-first="1">BACK</button><button class="btn" data-shx="1">CLOSE</button></div>
  <div class="czlist">${o.map(([v,l])=>{const on=HOME.cz.src===v;return`<button class="czch wide ${on?'on':''}" data-shlg="${hmEsc(v)}" aria-current="${on}"><span>${hmEsc(l)}</span>${on?'<em>NOW</em>':''}</button>`}).join('')}</div>`}
 else{const cf=lgCfg(L),chip=id=>{const x=T[id],on=id===ti;return`<button class="czch ${on?'on':''}" data-shteam="${id}" aria-current="${on}"><i style="background:${x.col.c};box-shadow:0 0 0 2px ${x.col.d}"></i><span>${hmEsc(x.name)}</span>${on?'<em>NOW</em>':''}</button>`};
  b=`<div class="czsh-h"><b class="czsh-t">PICK A TEAM<small>${sc(`${T.length} TEAMS`)}</small></b><button class="btn" data-shx="1">CLOSE</button></div>
  <button class="czed" data-shlgopen="1" data-first="1"><span>EDITING: <b>${hmEsc(czLgLabel())}</b></span><em>CHANGE</em></button>
  ${L.conf.map((cn,c)=>`<h4 class="czgh">${hmEsc(cn)}</h4>`+Array.from({length:cf.dv},(_,d)=>d).map(d=>(cf.dv>1?`<div class="czgs">${hmEsc(L.div[d])}</div>`:'')+`<div class="czgrid">${lgDivIds(c,d,cf).map(chip).join('')}</div>`).join('')).join('')}`}
 h.innerHTML=`<div class="czbg" data-shx="bg"><div class="czsheet" role="dialog" aria-modal="true" aria-label="${sh.t==='color'?'Pick a color':sh.t==='league'?'Pick a league':'Pick a team'}">${b}</div></div>`;
 if(sh.t==='color')czShSync();
 const cur=h.querySelector('.czch.on');if(cur&&cur.scrollIntoView)try{cur.scrollIntoView({block:'center'})}catch(e){quiet('hm:czShDraw',e)}}
function czShSync(){const h=$('czsh');if(!h||!CZSH||CZSH.t!=='color')return;const{L}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)],v=czGet(t,CZSH.p);
 const big=$('czbig');if(big)big.style.background=v;const hx=$('czshhx');if(hx)hx.textContent=v.toUpperCase();
 h.querySelectorAll('[data-shc]').forEach(b=>{const on=b.dataset.shc===v.toLowerCase();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 const hex=$('czhex');if(hex&&document.activeElement!==hex)hex.value=v.toUpperCase();const an=$('czany');if(an&&document.activeElement!==an)an.value=v}
function czShClick(e){const b=e.target.closest('button,.czbg');if(!b)return;const d=b.dataset;
 if(b.classList.contains('czbg')&&e.target!==b)return;
 if(d.shx!=null)czShClose();
 else if(d.shc)czSetColor(CZSH.p,d.shc);
 else if(d.shsame){czSleeveSame();czShDraw()}
 else if(d.shlgopen)czShOpen({t:'league'});
 else if(d.shback)czShOpen({t:'team'});
 else if(d.shteam!=null){HOME.cz.team=+d.shteam;HOME.cz.ui=null;const keep=CZSH;czShClose(true);czAfter(keep)}
 else if(d.shlg!=null){HOME.cz.src=d.shlg;HOME.cz.ui=null;HOME.cz.team=czTarget().obj?czTarget().L.me:HOME.pick;const keep=CZSH;czShClose(true);czAfter(keep)}}
function czAfter(sh){renderHome();const e=sh&&sh.opSel&&document.querySelector(sh.opSel);if(e)try{e.focus({preventScroll:true})}catch(x){quiet('hm:czAfter',x)}}
function czShInput(e){const el=e.target;if(!CZSH||CZSH.t!=='color')return;
 if(el.id==='czhex'){const m=/^#?([0-9a-f]{6})$/i.exec(el.value.trim());if(m)czSetColor(CZSH.p,'#'+m[1])}
 else if(el.id==='czany')czSetColor(CZSH.p,el.value)}
function czShKey(e){if(e.key==='Escape'){e.stopPropagation();e.preventDefault();czShClose();return}
 if(e.key==='Tab'){const f=[...$('czsh').querySelectorAll('.czsheet '+CZ_SHFOC)].filter(x=>!x.disabled&&x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}

/* ----- tab 4: help ----- */
/* v3.40: a shorter HOW TO PLAY: REPLAY TUTORIAL, then one small pixel picture and one line per control; the long text is under MORE DETAILS (closed) */
const HQ_PIX=(c)=>`<svg class="hqp" viewBox="0 0 16 12" width="48" height="36" aria-hidden="true" shape-rendering="crispEdges"><rect width="16" height="12" fill="#2f7a3a"/><rect x="8" y="0" width="1" height="12" fill="#cfe9d2" opacity=".6"/>${c}</svg>`;
const HQ_P='<rect fill="#ffd400" ',HQ_W='<rect fill="#fff" ',HQ_R='<rect fill="#e33" ';
const HQ_ROWS=[
 ['PASS','Drag the QB back and let go. The ring shows where it lands.',HQ_PIX(HQ_P+'x="5" y="5" width="2" height="2"/>'+HQ_W+'x="2" y="5" width="3" height="1"/>'+HQ_W+'x="11" y="3" width="2" height="2"/><rect fill="none" stroke="#4ee08a" stroke-width=".6" x="10.5" y="2.5" width="3" height="3"/>')],
 ['QUICK THROW','Tap a receiver to throw to him right away.',HQ_PIX(HQ_P+'x="4" y="5" width="2" height="2"/>'+HQ_W+'x="11" y="5" width="2" height="2"/>'+HQ_W+'x="11" y="8" width="1" height="3"/>')],
 ['RUN','Tap the running back, then swipe up or down to steer.',HQ_PIX(HQ_P+'x="4" y="7" width="2" height="2"/>'+HQ_W+'x="7" y="3" width="1" height="3"/>'+HQ_W+'x="7" y="9" width="1" height="2"/>'+HQ_W+'x="6" y="7" width="5" height="1"/>')],
 ['PLAY CALL','Tap PLAY CALL to pick a play, or just snap and the suggested play runs.',HQ_PIX('<rect fill="#2b3a55" x="9" y="7" width="6" height="4"/>'+HQ_P+'x="10" y="8" width="4" height="1"/>'+HQ_W+'x="10" y="10" width="2" height="1"/>')],
 ['KICK','Pull down to kick. Pull sideways to aim, and watch the wind.',HQ_PIX(HQ_P+'x="7" y="2" width="2" height="2"/>'+HQ_W+'x="7.5" y="5" width="1" height="5"/><rect fill="#fff" x="13" y="3" width="1" height="6"/>')],
 ['4TH DOWN','Tap the corner button: punt, field goal or go for it.',HQ_PIX(HQ_R+'x="2" y="2" width="4" height="4"/>'+HQ_W+'x="3" y="3" width="2" height="2"/>'+HQ_P+'x="9" y="6" width="5" height="4"/>')]];
function hmHelp(){return`<div class="hpt">
<div class="row hqr"><button class="btn" data-hm="tut">REPLAY TUTORIAL</button><button class="btn alt" data-trn="open" data-from="hp">TRAINING ROOM</button></div><p class="sm hqt">${sc(`Training room: try any play against any defense.`)}</p>
${n3Pick()==='new'?hpNewHtml():`<div class="hql">${HQ_ROWS.map(r=>`<div class="hqi">${r[2]}<div><h4>${r[0]}</h4><p class="hqt">${r[1]}</p></div></div>`).join('')}</div>`}
<details class="hqm"><summary class="btn alt">MORE DETAILS</summary>
${n3Pick()==='new'?`<h4>${N3.old}</h4>`:''}${hpCards('SET')}
${n3Pick()==='new'?'':hpNewHtml()}
<h4>ON A PHONE</h4><p>${sc(`HOLD YOUR PHONE SIDEWAYS. IF THE GAME ASKS YOU TO TURN IT AND NOTHING HAPPENS, TURN OFF THE ROTATION LOCK IN CONTROL CENTER.`)}</p>
<h4>STARTING OUT</h4><p>${sc(`NEW LEAGUE: NAME IT, PICK THE FORMAT AND YOUR TEAM, THEN START LEAGUE. YOUR LEAGUES LIVE ON MY LEAGUES.`)}</p>
<h4>EACH WEEK</h4><p>${sc(`PLAY GAME: PLAY IT YOURSELF. TAP A TEAM ON THE GAME CARD FIRST IF YOU WANT TO PICK ITS UNIFORM. SIM GAME: THE COMPUTER PLAYS IT.<br>PLAYBOOK: DESIGN YOUR OWN PLAYS.<br>LEFT A GAME HALFWAY? TAP RESUME GAME ON YOUR LEAGUE SCREEN.<br>EARN CREDITS AFTER EVERY LEAGUE GAME AND SPEND THEM ON THE TEAM TAB, UPGRADES.`)}</p>
<h4>QUICK PLAY</h4><p>${sc(`QUICK PLAY LETS YOU PICK A LEAGUE (ONE OF YOURS, OR A NEW PRO OR COLLEGE ONE), YOUR TEAM AND THE OPPONENT. IT IS ONE GAME THAT DOES NOT COUNT AND IS NOT SAVED.`)}</p>
<h4>LEAGUE FORMATS</h4><p>${sc(`PRO LEAGUE: ${LGF.NFL.help}<br>COLLEGE LEAGUE: ${LGF.COL.help}<br>STANDARD LEAGUE: EVERY TEAM HAS 23 REAL STARTERS WHO GROW, AGE AND RETIRE. FULL LEAGUE: THE SAME WITH 40 PLAYERS A TEAM (STARTERS AND BACKUPS), AND EVERY OFFSEASON HAS A DRAFT, FREE AGENCY AND A ROSTER CHECK. PICK THE PRO SHAPE, COLLEGE, 8 TEAMS OR CUSTOM. PLAY EACH WEEK OR SIM IT. THE BEST TEAMS MAKE THE PLAYOFFS.`)}</p>
<h4>ADD TO HOME SCREEN</h4><p>${sc(`ON IPHONE: SAFARI, SHARE, ADD TO HOME SCREEN. ON ANDROID OR DESKTOP CHROME: TAP INSTALL BELOW WHEN IT SHOWS. THE GAME UPDATES ITSELF.`)}</p>
<p>${sc(`PROBLEMS? SETTINGS, DEVICE, SEND REPORT.`)}</p></details></div>
<div class="row"><button class="btn xs alt" data-hn="reset">${HOME.hnDone?'TIPS WILL SHOW AGAIN':'SHOW TIPS AGAIN'}</button></div>
`}

/* ----- v2.82 COPY TEAMS (owner, Dec 1, 2026: "option to copy team from another league when make a new league, show the list and multiselect which ones to copy, option to select all"). On NEW LEAGUE: COPY TEAMS opens a list of the saved leagues; pick one, tick the teams (or SELECT ALL), COPY. The copied teams (name, colors, uniforms; NOT players or records) fill the new league's teams in order, from the first team that has not been filled yet; the next copy carries on after them; NEW RANDOM TEAMS starts over. Linked leagues and classic 8-game leagues are not sources (as in CUSTOMIZE). Only the panel is redrawn (the page does not jump). Nothing is saved until START LEAGUE. ----- */
const hmCtOk=c=>typeof c==='string'&&/^#[0-9a-fA-F]{6}$/.test(c);
function hmCtTeams$(id){try{const o=S&&S.id===id?S:loadSlot(id);return o&&!o.lnk&&o.lg&&Array.isArray(o.lg.teams)&&o.lg.teams.length?o.lg.teams:null}catch(e){return null}}
const hmCtUsed=L=>HOME.ctU&&HOME.ctU.L===L?HOME.ctU.n:0;
function hmCtInner$(L){const c=HOME.ct;if(!c||!c.open||!L)return'';
 const ix=rdVis().filter(e=>e.fmt!=='CLASSIC 8 GAMES'&&!e.lk),used=hmCtUsed(L),room=L.teams.length-used,src=c.src?hmCtTeams(c.src):null,n=src?(c.sel||[]).filter((v,i)=>v&&src[i]).length:0;
 const lb=ix.map(e=>`<button class="btn xs ${c.src===e.id?'on':'alt'}" data-ctl="${hmEsc(e.id)}" aria-pressed="${c.src===e.id}">${hmEsc(e.name)}</button>`).join('');
 const tl=src?`<div class="stk"><button class="btn xs alt" data-cta="all">SELECT ALL</button><button class="btn xs alt" data-cta="none">CLEAR</button></div><div class="tg">${src.map((t,i)=>{const k=t.col||{},on=!!(c.sel&&c.sel[i]);return`<button class="tb ${on?'on':''}" data-ctt="${i}" aria-pressed="${on}"><i style="background:${hmCtOk(k.c)?k.c:'#888'};border-color:${hmCtOk(k.d)?k.d:'#444'}"></i>${hmEsc(String(t.name||'TEAM'))}</button>`}).join('')}</div>`:'';
 return`<div class="card" style="flex:none;width:100%;max-width:34em"><h4>${sc('COPY TEAMS FROM ANOTHER LEAGUE')}</h4>`+
  (ix.length?`<div class="sm">${sc('PICK A LEAGUE, TICK THE TEAMS, THEN COPY. NAME, COLORS AND UNIFORMS COPY (NOT PLAYERS). THEY FILL THE NEW LEAGUE FROM TEAM '+Math.min(used+1,L.teams.length)+' OF '+L.teams.length+'.')}</div><div class="stk">${lb}</div>${tl}`:`<div class="sm">${sc('NO SAVED LEAGUES TO COPY FROM YET.')}</div>`)+
  (c.src&&src?`<div class="stk"><button class="btn xs alt" data-ctw="1">${sc('COPY WHOLE LEAGUE: SAME SETUP, ALL TEAMS')}</button></div>`:'')+`<div class="stk"><button class="btn xs" data-ctc="1" ${n&&room>0?'':'disabled'}>${sc(room>0?'COPY '+n+' TEAM'+(n===1?'':'S'):'NO ROOM LEFT')}</button><button class="btn xs alt" data-ctx="1">CLOSE</button></div>`+
  (c.msg?`<p class="sm" role="status">${sc(hmEsc(c.msg))}</p>`:'')+`</div>`}
function hmCtDraw(){try{const e=$('ctpn');if(e)e.innerHTML=hmCtInner(hmDraft())}catch(x){quiet('hm:hmCtDraw',x)}}
function hmCtCopy$(){const c=HOME.ct;if(!c||!c.src)return;const L=hmDraft(),src=hmCtTeams(c.src);if(!L||!src)return;
 const used=hmCtUsed(L),room=L.teams.length-used,idx=[];(c.sel||[]).forEach((v,i)=>{if(v&&src[i])idx.push(i)});
 const take=idx.slice(0,Math.max(0,room));
 take.forEach((i,k)=>{const s=src[i],t=L.teams[used+k],cc=s.col||{};t.name=String(s.name||t.name).slice(0,15);t.col={c:hmCtOk(cc.c)?cc.c:t.col.c,d:hmCtOk(cc.d)?cc.d:t.col.d};t.two=!!s.two;
  t.wd=s.wd?JSON.parse(JSON.stringify(s.wd)):null;t.uni=!s.wd&&s.uni?JSON.parse(JSON.stringify(s.uni)):null});
 if(take.length&&L._std)stdLookBack(L._std,L);
 HOME.ctU={L,n:used+take.length};L._tset='copy';c.sel=[];
 c.msg=take.length?take.length+' TEAM'+(take.length===1?'':'S')+' COPIED.'+(idx.length>take.length?' '+(idx.length-take.length)+' left out: no more room.':''):'No room left in the NEW LEAGUE.';
 hmCtDraw();renderHomeTeams()}
/* ----- v3.11 COPY LEAGUE (owner, Dec 10, 2026: "be able to copy a league where you can pick a different team to play, from season 1: copy the teams, start a new league, can expand the teams, change playoff, etc."). COPY LEAGUE (SETTINGS, or the COPY TEAMS box) opens NEW LEAGUE with the saved league's setup: STANDARD or FULL, the shape (NFL, COLLEGE, 8 or its own numbers), the playoff options, injuries and AI training, and the NAME + COLORS + UNIFORMS of its teams in order (never players or records: season 1, new players). HOME.cpy = {id} stays on while the box is open, so every shape change (more teams, other playoff) fills the new draft's teams from the league again; teams beyond the old league's count stay random. YOUR TEAM starts as the next one after the one you played. Nothing in the source league changes. */
const hmCpTeam=(t,s)=>{const cc=s.col||{};t.name=String(s.name||t.name).slice(0,15);t.col={c:hmCtOk(cc.c)?cc.c:t.col.c,d:hmCtOk(cc.d)?cc.d:t.col.d};t.two=!!s.two;t.wd=s.wd?JSON.parse(JSON.stringify(s.wd)):null;t.uni=!s.wd&&s.uni?JSON.parse(JSON.stringify(s.uni)):null};
function hmCpFill$(L){const c=HOME.cpy;if(!c||!L||!L.teams)return;const src=hmCtTeams(c.id);if(!src)return;
 src.slice(0,L.teams.length).forEach((s,i)=>hmCpTeam(L.teams[i],s));if(L._std){stdLookBack(L._std,L);hmCpPlayers(L._std)}}
/* v3.11 the PLAYERS: the old league's rosters (starters and, in a FULL league, backups) are cloned into the first teams of the new league as they are now (names, ratings, age, potential, XP, depth order). Cleared: injuries, career lines and box-score stats, so every player starts season 1 clean. Only when the old league is a STANDARD or FULL league of the same kind as the new one, and not in the middle of a FULL offseason (rosters are only whole in the regular season and after the final). Extra teams (a bigger league) and the free-agent pool keep their new players; an id that the copies already use is changed there. */
function hmCtPlayers(id){try{const o=S&&S.id===id?S:loadSlot(id),sd=o&&!o.lnk&&o.std;return sd&&Array.isArray(sd.teams)&&(sd.ph==='reg'||sd.ph==='done')?sd:null}catch(e){return null}}
const hmCpCan=c=>{const sd=c&&hmCtPlayers(c.id);return !!sd&&HOME.pl!=='CLS'&&(sd.dp==='full')===(HOME.pl==='FULL')};
function hmCpPlayers(nd){const c=HOME.cpy;if(!c||c.pl===false||!hmCpCan(c))return;const sd=hmCtPlayers(c.id),n=Math.min(sd.teams.length,nd.teams.length),keep=new Set(),ros=[];
 for(let i=0;i<n;i++){const ro=JSON.parse(JSON.stringify(sd.teams[i].ro||[]));ro.forEach(p=>{delete p.ou;delete p.cs;delete p.bx;p.cr=[];keep.add(p.id)});ros.push(ro)}
 const used=new Set(keep),fresh=p=>{if(keep.has(p.id)){let id;do{id=Math.random().toString(36).slice(2,10).padEnd(8,'0')}while(used.has(id)||keep.has(id));p.id=id}used.add(p.id)};
 for(let i=n;i<nd.teams.length;i++)(nd.teams[i].ro||[]).forEach(fresh);(nd.fa||[]).forEach(fresh);
 for(let i=0;i<n;i++)nd.teams[i].ro=ros[i]}
function hmMake$(name){const L=hmMake0(name);try{hmCpFill(L)}catch(e){quiet('hm:hmMake$',e)}return L}
const hmCpName=n=>{n=String(n||'PIXEL LEAGUE');const m=n.match(/^(.*?) (\d+)$/);return(m?m[1]+' '+(+m[2]+1):n+' 2').slice(0,16)};
function hmCopyLeague$(id){
 const o=S&&S.id===id?S:loadSlot(id);if(!o||o.lnk||!o.lg||!Array.isArray(o.lg.teams)||!o.lg.teams.length)return false;
 const sd=o.std,sh=sd&&sd.shape;
 if(sd){HOME.pl=sd.dp==='full'?'FULL':'STD';
  if(!sh)HOME.lk='8';else{HOME.lk=sh.k==='NFL'?'NFL':sh.k==='COLLEGE'?'COL':'CUSTOM';
   HOME.cs={teams:sh.n,conferences:sh.nc,divisions:sh.dv||0,games:sh.games,playoff:sh.po};if(sh.noTie)HOME.cs.noTie=true;
   HOME.rk=!!sh.pr;HOME.cpo=!!sh.cp;HOME.cpn=sh.cp||4}
  HOME.inj=sd.inj==='LOW'||sd.inj==='NORMAL'?sd.inj:'OFF';
  const up=sd.rules&&sd.rules.up&&sd.rules.up.aiPct,a=AIT.find(x=>x[1]===up);HOME.ait=a?a[0]:'NORMAL'}
 else{HOME.pl='CLS';HOME.lk=o.lg.teams.length>40?'COL':'NFL'}
 if(!sh){HOME.rk=false;HOME.cpo=false}
 HOME.cpy={id,name:lgNameOf(o),pl:true};HOME.eng=lgEngOf(o);HOME.nm=hmCpName(lgNameOf(o));HOME.drafts={};HOME.ct=null;HOME.ctU=null;HOME.pick=0;
 openMenu();HOME.tab='new';
 const L=hmDraft();if(L&&L.teams.length>1)HOME.pick=((o.lg.me|0)+1)%L.teams.length;
 renderHome();return true}
function hmCpOff(){hmName();HOME.cpy=null;HOME.eng=null;HOME.drafts={};HOME.pick=0;renderHome()}
const hmCpBanner=()=>{const c=HOME.cpy;if(!c)return'';if(!hmCtTeams(c.id)){HOME.cpy=null;return''}
 const can=hmCpCan(c),pl=can&&c.pl!==false,tg=(v,l)=>`<button class="btn xs ${pl===v?'on':'alt'}" data-act2="cppl" data-iv="${v?1:0}" aria-pressed="${pl===v}">${l}</button>`;
 return`<div class="card" style="flex:none;width:100%;max-width:34em"><h4>${sc('COPY OF '+hmEsc(String(c.name||'').toUpperCase()))}</h4><div class="sm">${sc('SAME TEAMS (NAMES, COLORS, UNIFORMS), SEASON 1. PICK A DIFFERENT TEAM TO PLAY. CHANGE THE LEAGUE, TEAMS, PLAYOFF OR OPTIONS BELOW. TEAMS BEYOND THE OLD LEAGUE GET NEW NAMES AND NEW PLAYERS.')}</div>`+
  (can?crow('PLAYERS',tg(true,'KEEP THE OLD ONES')+tg(false,'NEW ONES'))+`<div class="sm nlh">${sc(pl?'EVERY PLAYER COMES OVER AS HE IS NOW (RATINGS, AGE, POTENTIAL). INJURIES, STATS AND CAREER LINES START OVER.':'THE TEAMS ARE THE OLD ONES. THE PLAYERS ARE NEW AND RANDOM.')}</div>`
   :`<div class="sm nlh">${sc('THE PLAYERS ARE NEW: THEY COPY ONLY FROM A STANDARD OR FULL LEAGUE OF THE SAME KIND (PLAYERS SETTING BELOW), NOT IN THE MIDDLE OF A FULL OFFSEASON.')}</div>`)+
  `<div class="stk"><button class="btn xs alt" data-act2="cpoff">STOP COPYING</button></div></div>`};
/* the team buttons of the new league (names and colors) change after a copy; the rest of the page stays */
function renderHomeTeams(){try{requestAnimationFrame(()=>tbFit());const L=hmDraft();if(!L)return;document.querySelectorAll('#mbody .tg .tb[data-pick]').forEach(b=>{const t=L.teams[+b.dataset.pick];if(!t)return;{const n=b.querySelector('.tbn');if(n)n.textContent=t.name;else b.lastChild.nodeValue=t.name}   /* v3.48: the name is in .tbn since v3.46 (the rating follows it) */const i=b.querySelector('i');if(i){i.style.background=t.col.c;i.style.borderColor=t.col.d}});
  const y=document.querySelector('#mbody .nlg1 .sm');if(y){const t=L.teams[HOME.pick]||L.teams[0];y.textContent=sc('YOU: '+tn(t.name));y.setAttribute('style',tkS(t.col.c))}}catch(x){quiet('hm:renderHomeTeams',x)}}
/* ----- events ----- */
function hmStart$(){try{styEnsure()}catch(e){quiet('hm:hmStart$',e)}
 hmName();const L=hmDraft();if(!L)return;const nameEl=$('lgn');L.name=(nameEl?nameEl.value.trim().toUpperCase():L.name)||'PIXEL LEAGUE';
 {const used=new Set(rdIdx().map(e=>String(e.name||'').toUpperCase()));let n=L.name,k=0;while(used.has(n)&&k++<50)n=hmCpName(n);L.name=n;if(L._std)L._std.nm=n}   /* v3.56: a new league gets a name no other league has (PIXEL LEAGUE 2, 3 ...) */
 if(HOME.tp!==false)styGive(L._std?L._std.teams:L.teams);   /* v2.37: TEAM PERSONALITIES (default ON): one style per team, by a hash of the team id; no random number is drawn */
 if(L._std&&HOME.pl!=='CLS'&&L._std.rules&&L._std.rules.up){const a=AIT.find(x=>x[0]===HOME.ait);if(a)L._std.rules.up.aiPct=a[1]}   /* v2.94 */
 if(L._std&&HOME.pl!=='CLS'&&(HOME.inj==='LOW'||HOME.inj==='NORMAL'))STD.setInjuries(L._std,HOME.inj);
 if(L._std&&HOME.pl!=='CLS'&&HOME.age===false)STD.setAging(L._std,false);   /* v3.43: AGING OFF (no key = ON) */   /* v2.45: a Standard league starts with the chosen setting */
 const eng=hmEng();   /* v5.80 (#439) */
 if(acWantsCloud(L)){Object.defineProperty(L,'_eng',{value:eng,configurable:true});hmStartCloud(L);return}   /* v2.43: SAVE TO MY ACCOUNT: the league is made in the account (lk.js, ac.js). v2.54: personalities and injuries go up with it (lg-cloud 1.1) */
 if(L._std)stdNew(L,HOME.pick);else lgNew(L,HOME.pick);if(S&&!S.lnk)S.diff=XH.diff;   /* v5.84 (#514): a new league starts at the level of SETTINGS > PLAY */lgEngNew(eng);if(L._std&&HOME.kp==='all'&&S&&S.std){S.kp='all';save()}HOME.kp=undefined;   /* v3.45 MANAGE: EVERYONE */if(HOME.qk)hmQuickApply(false);HOME.qk=null;HOME.age=undefined;HOME.inj='OFF';HOME.ait='NORMAL';HOME.drafts[HOME.fmt]=null;HOME.ct=null;HOME.ctU=null;HOME.cpy=null;HOME.nm='';HOME.pick=0;HOME.cz={src:'draft',team:0};resetSprites();renderHub();try{save();saveNow();0/* v4.74 (#156): KEEP IT SAFE is asked after the first game (bk.js bkNag), not before it */}catch(e){quiet('hm:hmStart$',e)}}   /* v3.60: offer the cloud copy once */
/* v2.42 RENAME: the league's name, for every league that is not linked (a commissioner names those). A Standard league keeps it in its record (std.nm), a simple league in lg.name, a classic game is named by its team. Same 16 letters as when it was made. */
function hmRename$(id,nm){
 nm=String(nm||'').trim().toUpperCase().slice(0,16);if(!nm)return false;
 const o=S&&S.id===id?S:loadSlot(id);if(!o||o.lnk)return false;
 if(o.std){o.std.nm=nm;stdSync(o)}else if(o.lg)o.lg.name=nm;else o.name=nm;
 const keep=S;S=o;save();S=keep;try{saveNow()}catch(e){quiet('hm:hmRename$',e)}
 const ix=rdIdx(),r=ix.find(e=>e.id===id);if(r){r.name=nm;wrIdx(ix)}
 return true}
function hmPlay$(id){const s=loadSlot(id);if(!s)return;S=s;if(S.lg){if(!S.lg.ho){lgOrient(S.lg.sched);S.lg.ho=1;save()}lgSync()}resetSprites();renderHub();sqKick();lnOpen();try{cgCheckNewer(id)}catch(e){quiet('hm:hmPlay$',e)}}
$('menu').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ret)foBack()
 else if(d.czs)czShOpen({t:'team'},b)
 else if(d.csw)czShOpen({t:'color',p:d.csw},b)
 else if(d.czstep){HOME.cz.step=d.czstep;renderHome()}
 else if(d.rot)setRotPref(+d.rot)
 else if(d.hp==='open')hpOpen(true)
 else if(d.hn==='reset'){hnReset();HOME.hnDone=true;renderHome();HOME.hnDone=false}
 else if(d.ln)lnMenu(d.ln,b)
 else if(d.tab)hmTab(d.tab)
 else if(d.play)hmPlay(d.play);
 else if(d.rn){if(d.rn==='open'){HOME.ren=d.id;HOME.del=null}else if(d.rn==='save'){const n=$('rnn');if(n&&hmRename(d.id,n.value))HOME.ren=null}else HOME.ren=null;renderHome()}
 else if(d.del){if(HOME.del===d.del){if(S&&S.id===d.del)S=null;delSlot(d.del);HOME.del=null}else HOME.del=d.del;renderHome()}
 else if(d.pick!=null){hmName();HOME.pick=+d.pick;renderHome()}
 else if(d.act2==='tp'){hmName();HOME.tp=d.tv!=null?d.tv==='1':HOME.tp===false;renderHome()}   /* v2.37 */
 else if(d.act2==='ties'){hmName();HOME.cs.noTie=d.iv==='0';hmPicked();renderHome()}   /* v2.67: CUSTOM leagues: TIES ON (as before) or OFF, which unlocks the playoff options and the RANKING */
 else if(d.act2==='rk'){hmName();HOME.rk=d.iv==='1';renderHome()}   /* v2.64 */
 else if(d.act2==='cpo'){hmName();HOME.cpo=d.iv==='1';if(!HOME.cpn)HOME.cpn=4;renderHome()}
 else if(d.cpn){hmName();HOME.cpn=Math.max(2,Math.min(8,(HOME.cpn||4)+(+d.cpn)));renderHome()}
 else if(d.act2==='inj'){hmName();HOME.inj=d.iv==='LOW'||d.iv==='NORMAL'?d.iv:'OFF';renderHome()}
 else if(d.act2==='ait'){hmName();HOME.ait=d.iv==='LOW'||d.iv==='HIGH'?d.iv:'NORMAL';renderHome()}   /* v2.94 */   /* v2.45 */
 else if(d.act2==='reroll'){hmName();const o0=hmDraft(),ts0=b.dataset.ts?null:o0&&o0._tset;HOME.drafts[HOME.fmt]=hmMake(HOME.nm||(HOME.drafts[HOME.fmt]||{}).name||'PIXEL LEAGUE');try{const L=hmDraft();if(L&&ts0&&ts0!=='copy'&&ts0!=='cust'){if(ts0==='sifa'||LG_REAL[ts0])lgThemed(L,ts0==='sifa'?'SIFA':ts0);if(L._std)stdLookBack(L._std,L);L._tset=ts0}}catch(x){quiet('hm:onclick',x)}renderHome()}
 else if(d.lk){hmName();if(!(HOME.pl==='CLS'&&(d.lk==='8'||d.lk==='CUSTOM'))){HOME.lk=d.lk;hmPicked()}renderHome()}   /* v2.42 */
 else if(d.pl){hmName();HOME.pl=d.pl;if(d.pl==='CLS'&&(HOME.lk==='8'||HOME.lk==='CUSTOM'))HOME.lk='NFL';hmPicked();renderHome()}
 else if(d.cs){hmName();const[k,dr]=d.cs.split(':'),c=HOME.cs,s=+dr;
  if(k==='teams')c.teams=clamp(c.teams+2*s,4,64);else if(k==='conferences')c.conferences=clamp(c.conferences+s,1,8);else if(k==='games')c.games=clamp(c.games+s,6,17);else if(k==='playoff')c.playoff=clamp(c.playoff+s,2,16);
  else if(k==='divisions'){let v=c.divisions+s;if(v===1)v=s>0?2:0;c.divisions=clamp(v,0,4)}
  hmPicked();renderHome()}
 else if(d.act2==='theme'){hmName();const L=hmDraft();lgThemed(L);L._tset='real';if(L._std)stdLookBack(L._std,L);renderHome()}
 else if(d.act2==='sifa'){hmName();const L=hmDraft();{const k=LG_REAL[d.ts]?d.ts:'SIFA';lgThemed(L,k);L._tset=k==='SIFA'?'sifa':k}if(L._std)stdLookBack(L._std,L);HOME.pick=0;renderHome()}
 else if(d.act2==='cust'){hmName();try{const L=hmDraft();if(L)L._tset='cust'}catch(x){quiet('hm:onclick',x)}HOME.cz={src:'draft',team:HOME.pick};HOME.tab='cz';renderHome()}
 else if(d.act2==='cty'){hmName();HOME.ct=HOME.ct&&HOME.ct.open?{open:0}:{open:1,src:null,sel:[],msg:''};hmCtDraw();b.setAttribute('aria-expanded',String(!!HOME.ct.open))}
 else if(d.ctl&&HOME.ct){HOME.ct.src=d.ctl;HOME.ct.sel=[];HOME.ct.msg='';hmCtDraw()}
 else if(d.ctt!=null&&HOME.ct){const i=+d.ctt;HOME.ct.sel=HOME.ct.sel||[];HOME.ct.sel[i]=!HOME.ct.sel[i];HOME.ct.msg='';hmCtDraw()}
 else if(d.cta&&HOME.ct&&HOME.ct.src){const src=hmCtTeams(HOME.ct.src)||[];HOME.ct.sel=src.map(()=>d.cta==='all');HOME.ct.msg='';hmCtDraw()}
 else if(d.ctc)hmCtCopy()
 else if(d.ctw&&HOME.ct&&HOME.ct.src)hmCopyLeague(HOME.ct.src)
 else if(d.act2==='cpoff')hmCpOff()
 else if(d.act2==='cppl'){hmName();if(HOME.cpy){HOME.cpy.pl=d.iv==='1';HOME.drafts={};renderHome()}}
 else if(d.ctx&&HOME.ct){HOME.ct={open:0};hmCtDraw();const o=document.querySelector('#mbody [data-act2=cty]');if(o){o.setAttribute('aria-expanded','false');try{o.focus({preventScroll:true})}catch(x){quiet('hm:onclick',x)}}}
 else if(d.act2==='start')hmStart();
 else if(d.act2==='kp'){hmName();HOME.kp=d.iv==='all'?'all':undefined;renderHome()}   /* v3.45 */
 else if(d.act2==='age'){hmName();HOME.age=d.iv==='0'?false:undefined;renderHome()}   /* v3.43 */
 else if(d.act2==='qk'){hmName();hmQuickApply(d.iv==='1');renderHome()}   /* v3.40 */
 else if(d.cz==='czno'){HOME.cz.sure=0;renderHome()}
 else if(d.cz&&/^(theme|sifa|allnames|allcols)$/.test(d.cz)&&HOME.cz.sure!==d.cz){HOME.cz.sure=d.cz;renderHome();const y=document.querySelector('#mbody .czsure [data-cz]');if(y)try{y.focus({preventScroll:true})}catch(x){quiet('hm:onclick',x)}}   /* v3.57: a league-wide change asks first */
 else if(d.cz){HOME.cz.sure=0;const{L,obj}=czTarget(),t=L.teams[HOME.cz.team];
  if(d.cz==='rname'){const used=new Set(L.teams.map(x=>x.name)),uc=new Set(L.teams.filter(x=>x!==t).map(x=>String(x.name).split(' ')[0]));let n,g=0;do{n=pick(LG_CITY)+' '+pick(LG_MASC)}while((n.length>15||used.has(n)||uc.has(n.split(' ')[0]))&&g++<500);t.name=n}
  else if(d.cz==='rcol'){t.col=lgCol(rnd(0,360));czRebuild(t,true,true)}
  else if(d.cz==='addth'){czWd(t).third=czThirdDef(t);czRebuild(t);czWd(t);HOME.cz.addth=1}   /* v3.02 */
  else if(d.cz==='rmth'){delete czWd(t).third;czRebuild(t);czWd(t)}
  else if(d.cz==='runi'){czRebuild(t,true)}
  else if(d.cz==='theme'){lgThemed(L,null,true)}
  else if(d.cz==='sifa'){lgThemed(L,'SIFA')}
  else if(d.cz==='allnames'){lgRollNames(L.teams.length).forEach((n,i)=>L.teams[i].name=n);hmNoDupCity(L)}
  else if(d.cz==='allcols'){const h=shuffle(Array.from({length:L.teams.length},(_,i)=>(i*137.508)%360));L.teams.forEach((x,i)=>{x.col=lgCol(h[i]);czRebuild(x,true,true)})}
  czSave(obj);resetSprites();renderHome();if(HOME.cz.addth){HOME.cz.addth=0;const b2=document.querySelector('#mbody [data-csw="e"]');if(b2)czShOpen({t:'color',p:'e'},b2)}}
 else if(d.wcat){HOME.cz.cat=d.wcat;renderHome()}
 else if(d.wuni!=null||d.wnew||d.wdelu){const{L,obj}=czTarget(),t=L.teams[HOME.cz.team],wd=czWd(t),ui=czUi(t);HOME.cz.ut=t.id;
  const wear=i=>{HOME.cz.ui=i;CZ_C.forEach(([k])=>{wd.sel[k]=Math.min(i,wd[k].length-1)})};
  if(d.wuni!=null)wear(Math.max(0,Math.min(+d.wuni,czN(wd)-1)));
  else if(d.wnew){const N=czN(wd);if(N<czMax(wd)){const un=czUnis(wd),used=new Set(un.map(u=>u.n));let m=1;while(used.has('CUSTOM '+m))m++;
    CZ_C.forEach(([k])=>{const L2=wd[k];while(L2.length<N)L2.push(czJs(L2[L2.length-1]));const n=czJs(L2[Math.min(ui,L2.length-1)]);delete n.a;n.o=1;n.n='CUSTOM '+m;L2.push(n)});wear(N)}}
  else if(d.wdelu){const un=czUnis(wd)[ui];if(un&&un.own){CZ_C.forEach(([k])=>{const L2=wd[k];if(ui<L2.length)L2.splice(ui,1);if(wd.sel[k]===ui)wd.sel[k]=0;else if(wd.sel[k]>ui)wd.sel[k]--;wd.sel[k]=Math.min(wd.sel[k],L2.length-1)});HOME.cz.ui=0}}
  czSave(obj);resetSprites();renderHome()}};
$('menu').oninput=e=>{const el=e.target;if(el.tagName!=='INPUT'||el.id==='rnn'||el.id==='lgn')return;
 const{L,obj}=czTarget(),t=L.teams[clamp(HOME.cz.team,0,L.teams.length-1)];
 if(el.id==='czname'){t.name=el.value.toUpperCase()||'TEAM '+(t.id+1);czSave(obj);czTeamTxt()}
 else if(el.id==='czitn'){const w=czWd(t),i=czUi(t),v=el.value.toUpperCase().slice(0,8),u=czUnis(w)[i];if(u&&u.own){CZ_C.forEach(([k])=>{if(w[k][i])w[k][i].n=v});czSave(obj);const b=document.querySelector('#mbody [data-wuni].on');if(b)b.textContent='EDIT '+(v||i+1)}}
 else if(el.id==='czln'){L.name=el.value.toUpperCase()||'PIXEL LEAGUE';czSave(obj)}
 else if(el.dataset.cn!=null){L.conf[+el.dataset.cn]=el.value.toUpperCase()||'CONF '+(+el.dataset.cn+1);czSave(obj)}
 else if(el.dataset.dn!=null){L.div[+el.dataset.dn]=el.value.toUpperCase()||'DIV '+(+el.dataset.dn+1);czSave(obj)}
 else if(el.dataset.cu)czSetColor(el.dataset.cu,el.value)};
migrateOld();

/* v2.53 part B: the locker room is gone (its screen, CSS and clicks). PLAY GAME goes straight to kickoff (fo.js foPlay); the uniform picks are on NEXT GAME and EXHIBITION (the team sheet, fo.js). */

/* ---------- v2.49 TITLE SCREEN ----------
   Shown once when the app opens (never coming back from a game or a menu, never on an online join link ?room=). PIXEL PIGSKIN over a field-stripe picture. CONTINUE (yellow) = RESUME GAME in the most recent league that has a saved game, else the most recent league's hub; MY LEAGUES = the home screen. With no leagues: QUICK GAME (yellow, v2.51: the same call as the first-launch EXHIBITION tap, xhQuick: random opponent, today's settings, straight to kickoff, sets pixelPigskin.qs) and START A LEAGUE. Under automation (navigator.webdriver, or jsdom) it stays hidden unless window.__TITLE is set, so the older test suites that click the home screen keep working. */
function ttlEl$(){let e=$('ttl');if(!e){e=document.createElement('div');e.id='ttl';e.className='screen ovp';e.setAttribute('role','dialog');e.setAttribute('aria-label','Pixel Pigskin Football');$('app').appendChild(e);
  e.addEventListener('click',x=>{const b=x.target.closest&&x.target.closest('[data-tt]');if(b)ttlGo(b.dataset.tt)})}
 return e}
function ttlHide$(){const e=$('ttl');if(e){e.classList.remove('on');if(e.contains(document.activeElement))document.activeElement.blur()}}
}
