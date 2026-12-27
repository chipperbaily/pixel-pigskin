/* ----- v3.41 PLAY STYLES (CASUAL / STANDARD / COACH) and the casual helpers -----
   A play style is ONLY a preset (it sets ordinary settings) and a visibility list (it hides rows, buttons and tabs). No game code reads the style:
   the game reads the ordinary settings, exactly as before. The style key is read only here (STYLES, styCur; what each style shows is p1.js STY_TABLE), on the settings screen and in the visibility helpers.
   Device keys: pixelPigskin.style ('casual' | 'standard' | 'coach'), pixelPigskin.stykeep (the COACH values, put back on the way back to COACH),
   pixelPigskin.kicks ('AIM' | 'AUTO'), pixelPigskin.autoup ('MANUAL' | 'AUTO'), pixelPigskin.calltab ('STARTER' | 'ALL'). Never in a save, backup, cloud copy or report. */
const STYLES={
 /* v5.84 (#514): each style is a full preset: the level (lv, quick play and the next new league), the shows (pres) and the replays (hl) too. t = the small line on its button, d = its lines on the first pick */
 casual:{t:'Quick and fun',d:['Quick, light, gun-slinging fun.','Automatic kicks, upgrades and timeouts','Quick games: no shows in between','A simple play call','Replays of your best plays'],set:{lv:2,pres:'quick',hl:1,kicks:'AUTO',up:'AUTO',ctab:'STARTER',to:0,dt:0,dc:0,dfx:'basic',dcall:'SUGGESTED',sn:1},   /* v4.90 (#201): what CASUAL hides is in STY_TABLE (p1.js) */   /* v4.07: PLAYBOOK shows in every style (CASUAL gets the basic view, bo.js); only the TO DO PLAYBOOK row stays hidden ('pbtodo') */
  note:'Casual: just play, at ROOKIE. The game calls your defense and handles kicks, upgrades and timeouts.',line:'Just play. The game calls your defense and handles kicks, upgrades and timeouts.'},
 standard:{sug:1,t:'Real football',d:['Real football, still fast.','Automatic kicks','Halftime and touchdown shows','3 suggested plays, plus the whole book','Replays of your best plays'],set:{lv:5,pres:'full',hl:1,kicks:'AUTO',up:'MANUAL',ctab:'STARTER',to:1,dt:0,dc:0,dfx:'basic',dcall:'SUGGESTED',sn:1},
  note:'Standard: your own plays from the BASIC book, at PRO, plus CHECK, timeouts and scouting. Kicks are automatic.',line:'You call your own plays from the BASIC book, plus CHECK, timeouts and scouting.'},
 coach:{t:'Every lever',d:['Every lever is yours.','You kick, and pick your team\'s upgrades','Every show','The full playbook; call the defense too if you like (SETTINGS)','Scouting and the numbers'],set:{lv:7,pres:'full',hl:1,kicks:'AIM',up:'MANUAL',ctab:'ALL',to:1,dt:1,dc:0,dfx:'basic',dcall:'SUGGESTED',sn:1},keep:true,moreOpen:true,
  note:'Coach: the full playbook and designer, at ALL-PRO. You kick; the defense is on AUTO until you turn CALL YOUR DEFENSE on.',line:'The full playbook and designer, motion, read order and scouting. You kick, and you can call the defense too.'}};
const STY_KEY='pixelPigskin.style',STYK_KEY='pixelPigskin.stykeep',KK_KEY='pixelPigskin.kicks',UA_KEY='pixelPigskin.autoup',CT_KEY='pixelPigskin.calltab';
const lsG=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){/*fine: storage*/}};
/* the ordinary settings a style touches: [read, write] */
const STY_IO={
 lv:[()=>clamp(Math.round(XH.diff||5),1,10),v=>{XH.diff=clamp(Math.round(+v||5),1,10);xhSave();if(!hsHasLg())spdLevel(XH.diff)}],   /* v5.84: the quick-play level (GAME SPEED follows it, unless a league is open: that has its own) */
 pres:[()=>presMode(),v=>{ssv('pres',v);presBody()}],hl:[()=>sgv('hl',1)?1:0,v=>{ssv('hl',v?1:0)}],
 kicks:[()=>sgv('kicks','AIM')==='AUTO'?'AUTO':'AIM',v=>{ssv('kicks',v==='AUTO'?'AUTO':'AIM')}],   /* v4.46: set.js */
 up:[()=>sgv('autoup','MANUAL')==='AUTO'?'AUTO':'MANUAL',v=>{ssv('autoup',v==='AUTO'?'AUTO':'MANUAL')}],
 ctab:[()=>sgv('calltab','STARTER'),v=>{ssv('calltab',v==='STARTER'?'STARTER':'ALL')}],
 to:[()=>v24On('to')?1:0,v=>v24Set('to',!!v)],
 dt:[()=>dtIsOn()?1:0,v=>dtSet(!!v)],
 dc:[()=>dcIsOn()?1:0,v=>dcSet(!!v)],
 sn:[()=>v24On('sn')?1:0,v=>v24Set('sn',!!v)],
 dfx:[()=>S&&S.dfx==='advanced'?'advanced':'basic',v=>{if(S&&!S.sbx){S.dfx=v==='advanced'?'advanced':'basic';try{save()}catch(e){quiet('sy:start',e)}}}],
 dcall:[()=>S&&(S.dcall==='RANDOM'||S.dcall==='KEEP')?S.dcall:'SUGGESTED',v=>{if(S&&!S.sbx){S.dcall=v==='RANDOM'||v==='KEEP'?v:'SUGGESTED';try{save()}catch(e){quiet('sy:start',e)}}}]};
const kicksAuto=()=>{try{if(n3Game())return n3KickAuto()}catch(e){quiet('sy:kicksAuto',e)}return STY_IO.kicks[0]()==='AUTO'},   /* v5.78 (#461): a STADIUM game has its own setting (n3k.js), AUTO by default */
 upAuto=()=>STY_IO.up[0]()==='AUTO',callTab0=()=>STY_IO.ctab[0]();
/* an existing player (any save or older setting on this phone) starts in COACH, so nothing disappears; a new player gets CASUAL when the tutorial ends or is skipped, or at the first league */
function styInit(){if(setRaw('style'))return;let old=false;
 try{old=rdVis().length>0||Object.keys(localStorage).some(k=>/^pixelPigskin\./.test(k)&&!/\.(tut|fg|fgq|hints|qs|nlmo|style|stykeep|kicks|autoup|calltab|playbook|lastv|pres|usg|theme)$/.test(k))   /* v4.57 (#135 fresh-device check): lastv, pres and usg are written at load, so a brand-new phone was taken for an old one and got COACH */}catch(e){quiet('sy:styInit',e)}
 if(old)ssv('style','coach')}
const styCur=()=>{const v=setRaw('style');return STYLES[v]?v:'casual'};   /* v4.46: set.js (STYLES is the list of styles) */
/* v4.90 (#201): styHidden / styShow are gone; screens ask styShows(feature) (p1.js STY_TABLE) */
/* v4.57 (#135, simple game): the three layers. CASUAL = play; STANDARD adds BASIC plays, timeouts, CHECK, the last-call strip, scouting; COACH adds everything
   (ADVANCED books, the designer, MOTION, read-order badges, the numbers). The developer switch counts as COACH. Screens ask styShows(feature) (v4.90, #201). */
/* (lyNow, STY_TABLE and styShows live in p1.js, so the engine files that call them still run headless: there they answer COACH.) */
/* v4.57 (#135): CASUAL words. One plain line per play (beside the coach line from pcDs, the "Beats ..." words), and one for each play type when a play has no line of its own.
   CASUAL cards, CALL PLAY and the info screen use these; STANDARD and COACH keep the coach lines. No Cover 3 / Tampa 2 / man / zone / HOT / CK / BULLET here. */
/* the data is claude/pixel-pigskin-casual-words.md (Main chat, Dec 14): [card line, info-screen sentence] by concept (OFF_CONCEPTS), then a card line by play type */
const CAS_CON={'SLANTS':['Quick throw over the middle','Receivers cut inside fast; get rid of it before the rush gets home.'],
 'STICK':['Short, safe catch','A short throw near the line to pick up a few yards.'],
 'SMASH':['Short or deep, one side','A short catch on the outside with a deep route over it; throw to whichever is open.'],
 'FLOOD':['Three receivers, one side','Fill one side of the field with receivers so someone comes open.'],
 'CURL-FLAT':['Stop and turn for the ball','Receivers stop and turn back to the ball; steady, safe yards.'],
 'MESH':['Receivers cross underneath','Two receivers cross close to the line; great when defenders follow them.'],
 'LEVELS':['Short and medium, middle','Receivers at short and medium depth over the middle; pick the open one.'],
 'Y-CROSS':['Tight end crosses the field','The tight end runs across the field for a medium gain.'],
 'FOUR VERTS':['Everyone goes deep',"Four receivers run deep; find the one that's open."],
 'SHOT':['Big play down the field','A deep throw for a big gain, or nothing.'],
 'SCREEN':['Throw behind the blockers','A quick pass behind the line with blockers in front; great against a big rush.'],
 'PLAY-ACTION':['Fake the run, throw deep','Fake a handoff to freeze the defense, then throw deep.'],
 'INSIDE RUN':['Run up the middle','Hand off straight ahead.'],
 'OUTSIDE RUN':['Race to the outside','Run wide and beat them to the corner.'],
 'OPTION':['Keep it or hand it off','The QB keeps it or hands off, depending on the defense.'],
 'DRAW':['Looks like a pass, then a run','Looks like a pass, then hands off; great against a big rush.'],
 'QB SNEAK':['QB pushes ahead','The QB dives forward for a yard; for short yardage.'],
 'HAIL MARY':['Throw it up and hope','Everyone runs deep; throw it into the end zone.']};
const CAS_TYPE={QUICK:'Quick, short throw',MIDDLE:'Medium throw',DEEP:'Deep throw',SIDELINE:'Throw to the sideline',SCREEN:'Throw behind the blockers',RUN:'Hand it off',MAX:'Extra blockers, then a deep throw'};
function casCon(p){try{if(!p)return null;if(p.name==='QB SNEAK')return CAS_CON['QB SNEAK'];const c=OFF_CONCEPTS.find(c=>c.plays.includes(p.name));if(c&&CAS_CON[c.k])return CAS_CON[c.k];if(c&&c.k==='SITUATIONAL'&&/HAIL/.test(p.name))return CAS_CON['HAIL MARY'];return null}catch(e){return null}}
function casLine(p){try{if(!p)return'';const c=casCon(p);if(c)return c[0];let t='';try{t=playMax(p)?'MAX':playType(p)}catch(e){quiet('sy:casLine',e)}if(p.run)t='RUN';return CAS_TYPE[t]||'Medium throw'}catch(e){return''}}
function casInfo(p){const c=casCon(p);return c?c[1]:casLine(p)+'.'}
/* the CASUAL SUGGESTED reason (first card of CALL A PLAY): the first that applies */
function casSugWhy(p){try{const tg=typeof togo==='function'?togo():10,h=G.qLen*2,left=G.ot?G.clock:(G.half||G.clock<=h?G.clock:G.clock-h);
 if(G.down>=3&&tg!=='GOAL'&&tg<=2)return'Short and safe for a first down';if(G.los>=90)return'Good near the end zone';if(left<=G.qLen*.5&&G.me<G.op)return'Gains yards fast';if(tg==='GOAL'||tg>=7)return'Good for a big gain';
 try{const sty=G.opp&&G.opp.dsty;if(sty&&/BLITZ|PRESS|PRESSURE|RUSH/i.test(String(sty)))return'Good against a big rush'}catch(e){quiet('sy:casSugWhy',e)}return casLine(p)}catch(e){return casLine(p)}}
function styToast(t){try{let e=document.getElementById('stytoast');if(!e){e=document.createElement('div');e.id='stytoast';e.setAttribute('role','status');document.body.appendChild(e)}
 e.textContent=t;e.classList.add('on');clearTimeout(styToast.t);styToast.t=setTimeout(()=>e.classList.remove('on'),3200)}catch(x){quiet('sy:styToast',x)}}
function styEnsure(){if(!setRaw('style'))styPick('casual',true)}
function styPick(name,quiet){if(!STYLES[name])return;const was=setRaw('style'),st=STYLES[name];
 if(was==='coach'&&name!=='coach'){const k={};for(const x in STY_IO)k[x]=STY_IO[x][0]();lsS(STYK_KEY,JSON.stringify(k))}   /* what the player had in COACH */
 let keep={};if(st.keep&&was!==name){   /* v5.84: tapping the style you are on puts back its own values */try{keep=JSON.parse(lsG(STYK_KEY)||'{}')||{}}catch(e){keep={}}delete keep.dc}   /* v5.92 (#579): no style ever turns CALL YOUR DEFENSE on, also not COACH's own kept settings */
 for(const x in st.set)STY_IO[x][1](keep[x]!=null?keep[x]:st.set[x]);
 ssv('style',name);if(!quiet)styToast(st.note);   /* v4.57 (#135): a regular-font toast that says what changed */
 try{if(name==='coach')lsS(NLMO_KEY,'1')}catch(e){quiet('sy:styPick',e)}}
/* ----- the settings rows (all ordinary settings) ----- */
const styBtns=(attr,cur,opts)=>opts.map(([v,t])=>`<button class="btn xs ${cur===v?'sel':'alt'}" ${attr}="${v}" aria-pressed="${cur===v}">${t}</button>`).join('');
/* v5.84 (#514): the rows a style sets that now differ: the page says CUSTOM and names them */
const STY_N={lv:'level',kicks:'kicks',up:'upgrades',pres:'presentation',hl:'highlights',to:'timeouts',dt:'play detail',dc:'defense calls',sn:'scouting'};
function styMix(){try{if(!setRaw('style'))return'';const st=STYLES[styCur()].set,ch=Object.keys(STY_N).filter(k=>STY_IO[k][0]()!==st[k]).map(k=>STY_N[k]);
 return ch.length?`CUSTOM: ${styCur().toUpperCase()} with your own ${ch.length>1?ch.slice(0,-1).join(', ')+' and '+ch[ch.length-1]:ch[0]}`:''}catch(e){return''}}
const styCards=attr=>Object.keys(STYLES).map(k=>{const on=!!setRaw('style')&&styCur()===k;return`<button type="button" class="syc${on?' on':''}" ${attr}="${k}" aria-pressed="${on}"><b>${k.toUpperCase()}</b><span>${STYLES[k].t}</span>${STYLES[k].sug?'<i>SUGGESTED</i>':''}</button>`}).join('');
function styRow(){const mx=styMix();return`<div class="stw syw"><h3 class="sth">How you like to play</h3><div class="syg" role="group" aria-label="How you like to play">${styCards('data-sty')}</div>${mx?`<p class="sm symix">${hmEsc(mx)}</p>`:''}<p class="sm spdn syl">${STYLES[styCur()].line}</p></div>`}
/* LEVEL on SETTINGS > PLAY: quick play's level. With a league open the row says whose level it is; the league's own stays under LEAGUE */
function lvRow(){const lg=hsHasLg();return`<div class="stw lvw">${crow(lg?'QUICK PLAY LEVEL':'LEVEL',`<button type="button" class="btn xs alt" data-lvs="-1" aria-label="Easier">-</button><b class="lvv">${lvTxt(XH.diff)}</b><button type="button" class="btn xs alt" data-lvs="1" aria-label="Harder">+</button>`)}<div class="sm spdn">1 is the easiest, 10 the hardest, 5 is even. It counts from your next quick game. A league has its own level.</div></div>`}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-lvs]');if(!b)return;STY_IO.lv[1](XH.diff+ +b.dataset.lvs);styRedraw()}catch(x){quiet('sy:on click',x)}});
/* v5.84 (#514): A NEW PLAYER'S FIRST PICK, once, on the way into the first game: the three presets, one tap, then go */
function styFirst(go){if(setRaw('style')){go();return}const e=scrOvMake('styp');
 e.innerHTML=`<div class="stpw"><h1 class="mh">HOW DO YOU LIKE TO PLAY?</h1><div class="stpg">${Object.keys(STYLES).map(k=>{const s=STYLES[k];return`<button type="button" class="stpc${s.sug?' sug':''}" data-styp="${k}"><b>${k.toUpperCase()}</b><span>${s.d[0]}</span><span class="stpl">${[lvTxt(s.set.lv)].concat(s.d.slice(1)).map(t=>`<em>${t}</em>`).join('')}</span>${s.sug?'<i>SUGGESTED</i>':''}</button>`}).join('')}</div><p class="sm">You can change it any time in SETTINGS.</p></div>`;
 e.onclick=x=>{const b=x.target.closest&&x.target.closest('[data-styp]');if(!b)return;styPick(b.dataset.styp,true);scrOvHide('styp',true);go()};try{ttlHide()}catch(x){quiet('sy:styFirst',x)}scrOvShow('styp')}
const kkRow=()=>stRow('kkw',n3SetOn()?'PIXEL: KICKS':'KICKS',styBtns('data-kk',STY_IO.kicks[0](),[['AIM','AIM'],['AUTO','AUTO']]),'Auto: extra points and field goals kick themselves, a fair kick with the wind. The 4th-down choice stays yours.');
const uaRow=()=>stRow('uaw','UPGRADES',styBtns('data-ua',STY_IO.up[0](),[['MANUAL','MANUAL'],['AUTO','AUTO']]),'Auto: after each league game the coach spends your CREDITS on the weakest unit. Your play style sets the starting value; change it any time.');
const ctRow=()=>stRow('ctw','PLAY CALL OPENS ON',styBtns('data-ct',STY_IO.ctab[0](),[['STARTER','STARTER'],['ALL','ALL PLAYS']]),'Starter is a short list of well-rounded plays. All plays is the whole book.');
function styRedraw(){try{if($('gset').classList.contains('on'))openSet()}catch(e){quiet('sy:styRedraw',e)}try{if(GPZ&&GPZ.on&&typeof pzSetDraw==='function'&&document.getElementById('pzs')&&document.getElementById('pzs').classList.contains('on'))pzSetDraw()}catch(e){quiet('sy:styRedraw',e)}try{shDraw&&shDraw()}catch(e){quiet('sy:styRedraw',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-sty],[data-kk],[data-ua],[data-ct]');if(!b)return;const d=b.dataset;
 if(d.sty)styPick(d.sty);else if(d.kk)STY_IO.kicks[1](d.kk);else if(d.ua)STY_IO.up[1](d.ua);else if(d.ct)STY_IO.ctab[1](d.ct);
 styRedraw()}catch(x){quiet('sy:on click',x)}});
/* ----- STARTER play list: about 12 well-rounded plays from the current book (book order): 2 quick, 3 mid, 2 deep, 1 side, 1 screen, 2 runs, 1 max protect ----- */
/* v5.02 (#216): the plays on this level's CALL A PLAY sheet, as S.plays indices (CASUAL: the starters, plus HAIL MARY at the end of a half; STANDARD's BASIC: the concept cards' plays);
   null = the whole book (ADVANCED). The SUGGESTED cards, the PLAY CALL default and CHECK's swaps pick only from these (pc.js sugTop3Sheet). */
function sugSheet(){try{if(!S||!S.plays||typeof ofxLv!=='function')return null;const lv=ofxLv();
 if(lv==='SIMPLE'){const L=starterIdx();S.plays.forEach((p,i)=>{if(p&&/HAIL MARY/.test(p.name)&&!L.includes(i)&&sitOk(p))L.push(i)});return L}
 if(lv==='BASIC'){const L=[];ofxCards(true).forEach(c=>{const i=ofxIdx(ofxCur(c));if(i>=0&&!L.includes(i))L.push(i)});return L}
 return null}catch(e){return null}}
function starterIdx(){const want={QUICK:2,MIDDLE:3,DEEP:2,SIDELINE:1,SCREEN:1,RUN:2,MAX:1},got={},out=[];
 if(!S||!S.plays)return out;
 S.plays.forEach((p,i)=>{if(p&&p.run&&p.run.k==='wing')return;   /* v4.08: SINGLE WING is in ALL PLAYS, never a starter */let t;try{t=playMax(p)?'MAX':playType(p)}catch(e){return}if((got[t]|0)<(want[t]|0)){got[t]=(got[t]|0)+1;out.push(i)}});
 return out}
/* ----- AUTO KICKS: a fair average pull: straight at the posts (the wind is not aimed for) with enough power to get there ----- */
function autoKick(){const a=G&&G.ka;if(!a||G.mode!=='kickaim')return;const pw=clamp(a.dist/a.maxR*1.15+.05,.1,1);kickFire(0,pw*140)}
/* ----- 4TH-DOWN HELP (always on): which choice the sheet marks SUGGESTED. Field position, distance, score and clock. ----- */
function fourthSug(){if(!G||G.down!==4)return null;const tg=togo(),fg=fgInRange(),late=!!G.ot||G.clock<=G.qLen*.5,behind=G.me<G.op,lead=G.me-G.op;
 if(late&&behind)return fg&&-lead<=3?'fg':'go';
 if(late&&fg)return'fg';
 if(tg<=1&&G.los>=50)return'go';
 if(fg)return'fg';
 if(tg<=2&&G.los>=60)return'go';
 return'punt'}
/* ----- AUTO UPGRADES: the coach spends the credits on the weakest unit he can raise, at the same prices and limits as the UPGRADES screen ----- */
/* v3.46: passing drives this game, so the coach raises the lowest of PASS PROTECTION, DEFENSE and the QB first, then the receivers, tight end and kicker, and the run game last.
   He spends whenever something is affordable (cheaper tiers when the first is out of reach), at the UPGRADES screen's prices and limits. */
const AUP_TIERS=[[['up','ol'],['up','def'],['ru','qb.arm'],['ru','qb.acc']],[['ru','wr.0.spd'],['ru','wr.0.cat'],['ru','wr.1.spd'],['ru','wr.1.cat'],['ru','wr.2.spd'],['ru','wr.2.cat'],['ru','te.spd'],['ru','te.cat'],['ru','k.acc'],['ru','k.rng']],[['up','rb']]];
const AUP_NM={ol:'pass protection',def:'defense',rb:'run game','qb.arm':'QB arm','qb.acc':'QB accuracy','te.spd':'TE speed','te.cat':'TE catching','k.acc':'kicker accuracy','k.rng':'kicker range'};
const aupNm=p=>AUP_NM[p]||(/^wr\.(\d)\.(spd|cat)$/.test(p)?'WR'+(+p[3]+1)+(p.endsWith('spd')?' speed':' catching'):p);
function autoUpSpend(){if(!S||S.sbx||S.lnk||!upAuto()||!(S.lg||S.std))return;const did={},c0=S.credits|0;let o=S.std?hbRo():ensureRo();
 let spent=0;
 for(let g=0;g<60;g++){let best=null;
  for(const tier of AUP_TIERS){for(const [kind,p] of tier){const v=kind==='up'?S.r[p]:roGet(o,p),c=kind==='up'?upCost(v,upUnit(p)):upCost(v);
    if(v>=10||S.credits<c)continue;if(S.std&&!stdCanUp(kind,p))continue;if(!best||v<best.v||(v===best.v&&c<best.c))best={kind,p,v,c}}
   if(best)break}
  if(!best)break;
  if(S.std){if(!stdBuy(best.kind,best.p,best.c))break}
  else{S.credits-=best.c;if(best.kind==='up')S.r[best.p]++;else{const a=best.p.split('.'),z=a.pop(),t=a.reduce((x,y)=>x[y],o);t[z]++}}
  did[best.p]=(did[best.p]|0)+1;spent+=best.c;if(S.std)o=hbRo()}
 const ks=Object.keys(did);if(ks.length){S.aup=ks.map(p=>aupNm(p)+' +'+did[p]).join(', ');S.aupC=spent;   /* v4.76 (#170): the credits really spent (a Standard league pays from its own record, so the old before/after difference read 0) */S.aupW=(S.season|0)*100+(S.week|0);try{save()}catch(e){quiet('sy:autoUpSpend',e)}}}
/* the hub line stays until the next game (it was cleared by the first draw before) */
const styUpNote=()=>{if(!S||!S.aup)return'';if(S.aupW!=null&&S.aupW!==(S.season|0)*100+(S.week|0)){S.aup='';return''}return`<p class="sm aupn">Coach upgraded: ${hmEsc(S.aup)}</p>`};
