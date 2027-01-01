/* ----- v3.41 PLAY STYLES (CASUAL / STANDARD / COACH) and the casual helpers -----
   A play style is ONLY a preset (it sets ordinary settings) and a visibility list (it hides rows, buttons and tabs). No game code reads the style:
   the game reads the ordinary settings, exactly as before. The style key is read only here (STYLES, styCur; what each style shows is p1.js STY_TABLE), on the settings screen and in the visibility helpers.
   Device keys: pixelPigskin.style ('casual' | 'standard' | 'coach'), pixelPigskin.stykeep (the COACH values, put back on the way back to COACH),
   pixelPigskin.kicks ('AIM' | 'AUTO'), pixelPigskin.autoup ('MANUAL' | 'AUTO'). Never in a save, backup, cloud copy or report. */
const STYLES={
 /* v5.84 (#514): each style is a full preset: the level (lv, quick play and the next new league), the shows (pres) and the replays (hl) too. t = the small line on its button, d = its lines on the first pick */
 casual:{t:'Quick and fun',d:['Quick, light, gun-slinging fun.','Automatic kicks, upgrades and timeouts','SCRIMMAGE: no shows in between','A simple play call','Replays of your best plays'],set:{lv:2,pres:'quick',hl:1,kicks:'AUTO',up:'AUTO',to:0,dt:0,dc:0,dfx:'basic'},   /* v4.90 (#201): what CASUAL hides is in STY_TABLE (p1.js) */   /* v4.07: PLAYBOOK shows in every style (CASUAL gets the basic view, bo.js); only the TO DO PLAYBOOK row stays hidden ('pbtodo') */
  line:'Just play. The game calls your defense and handles kicks, upgrades and timeouts.'},
 standard:{sug:1,t:'Real football',d:['Real football, still fast.','Automatic kicks','Pregame and touchdown shows','3 suggested plays, plus the whole book','Replays of your best plays'],set:{lv:5,pres:'full',hl:1,kicks:'AUTO',up:'MANUAL',to:1,dt:0,dc:0,dfx:'basic'},
  line:'You call your own plays from the BASIC book, plus CHECK, timeouts and scouting.'},
 coach:{t:'Every lever',d:['Every lever is yours.','You kick, and pick your team\'s upgrades','Every show','The full playbook; call the defense too if you like (SETTINGS)','Scouting and the numbers'],set:{lv:7,pres:'full',hl:1,kicks:'AIM',up:'MANUAL',to:1,dt:1,dc:0,dfx:'basic'},keep:true,moreOpen:true,
  line:'Every play, MOTION and the throw order. You can call the defense too.'}};
/* v6.20 (#642): the words follow the real Kicks setting: GRIDIRON has its own, AUTO unless changed */
const styKick=t=>{try{if(n3SetOn()?n3KickAuto():STY_IO.kicks[0]()==='AUTO')return t.replace('You kick, upgrade and use','You upgrade and use')}catch(e){quiet('sy:styKick',e)}return t};
const STY_KEY='pixelPigskin.style',STYK_KEY='pixelPigskin.stykeep',KK_KEY='pixelPigskin.kicks',UA_KEY='pixelPigskin.autoup';
const lsG=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){/*fine: storage*/}};
/* the ordinary settings a style touches: [read, write] */
const STY_IO={
 lv:[()=>clamp(Math.round(XH.diff||5),1,10),v=>{XH.diff=clamp(Math.round(+v||5),1,10);xhSave();if(!hsHasLg()&&EGO.eng()!=='new')spdLevel(XH.diff)}],   /* v5.84: the quick-play level (GAME SPEED follows it, unless a league is open: that has its own) */
 pres:[()=>presMode(),v=>{ssv('pres',v)}],hl:[()=>sgv('hl',1)?1:0,v=>{ssv('hl',v?1:0)}],
 kicks:[()=>sgv('kicks','AIM')==='AUTO'?'AUTO':'AIM',v=>{ssv('kicks',v==='AUTO'?'AUTO':'AIM')}],   /* v4.46: set.js */
 up:[()=>sgv('autoup','MANUAL')==='AUTO'?'AUTO':'MANUAL',v=>{ssv('autoup',v==='AUTO'?'AUTO':'MANUAL')}],
 to:[()=>v24On('to')?1:0,v=>v24Set('to',!!v)],
 dt:[()=>dtIsOn()?1:0,v=>dtSet(!!v)],
 dc:[()=>dcIsOn()?1:0,v=>dcSet(!!v)],
 dfx:[()=>S&&S.dfx==='advanced'?'advanced':'basic',v=>{if(S&&!S.sbx){S.dfx=v==='advanced'?'advanced':'basic';try{save()}catch(e){quiet('sy:start',e)}}}]};
const kicksAuto=()=>{try{if(n3Game())return n3KickAuto()}catch(e){quiet('sy:kicksAuto',e)}return STY_IO.kicks[0]()==='AUTO'},   /* v5.78 (#461): a STADIUM game has its own setting (n3k.js), AUTO by default */
 upAuto=()=>STY_IO.up[0]()==='AUTO';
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
/* #706: the red zone plays, each by its own name */
Object.assign(CAS_CON,{'RED ZONE':['Made for the last ten yards','Plays for when there is little room left.'],
 'BACK LINE':['Tight end along the back line','The tight end runs along the back of the end zone; another man crosses in front of him.'],
 'STACK SPLIT':['Two pairs, one in, one out','Two men start behind each other and split; one of them comes free.'],
 'BACK SHOULDER':['Run deep, stop, turn around','They run at the end zone, stop and turn to the sideline.'],
 'TE POP':['Fake the run, throw over it','Fake a handoff; the tight end slips behind the men who bite.'],
 'SWITCH':['Two men trade places','The outside man cuts in, the inside man cuts out; defenders get in each other\'s way.'],
 'RUB SLANT':['Cut inside behind a teammate','One man clears the way, the other cuts inside behind him.'],
 'BACK ANGLE':['The runner cuts up the middle','The running back starts outside, then cuts up the middle.'],
 'DOUBLE CROSS':['Two men cross in the end zone','Two men cross at different depths; throw to the one who comes free.']});
const CAS_TYPE={QUICK:'Quick, short throw',MIDDLE:'Medium throw',DEEP:'Deep throw',SIDELINE:'Throw to the sideline',SCREEN:'Throw behind the blockers',RUN:'Hand it off',MAX:'Extra blockers, then a deep throw'};
function casCon(p){try{if(!p)return null;if(p.name==='SINGLE WING')return['Snap it to the runner','The ball goes straight to the runner. He follows his blockers around the end.'];if(p.name==='TE SEAM')return['Tight end, deep up the middle','The tight end runs deep up the middle; the outside men turn to the sideline.'];if(p.name==='QB SNEAK'||isRz(p))return CAS_CON[p.name];const c=OFF_CONCEPTS.find(c=>c.plays.includes(p.name));if(c&&CAS_CON[c.k])return CAS_CON[c.k];if(c&&c.k==='SITUATIONAL'&&/HAIL/.test(p.name))return CAS_CON['HAIL MARY'];return null}catch(e){return null}}
function casLine(p){try{if(!p)return'';const c=casCon(p);if(c)return c[0];let t='';try{t=playMax(p)?'MAX':playType(p)}catch(e){quiet('sy:casLine',e)}if(p.run)t='RUN';return CAS_TYPE[t]||'Medium throw'}catch(e){return''}}
function casInfo(p){const c=casCon(p);return c?c[1]:casLine(p)+'.'}
/* the CASUAL SUGGESTED reason (first card of CALL A PLAY): the first that applies */
function casSugWhy(p){try{const tg=typeof togo==='function'?togo():10,h=G.qLen*2,left=G.ot?G.clock:(G.half||G.clock<=h?G.clock:G.clock-h);
 if(G.down>=3&&tg!=='GOAL'&&tg<=2)return'Short and safe for a first down';if(G.los>=90)return'Good near the end zone';if(left<=G.qLen*.5&&G.me<G.op)return'Gains yards fast';if(tg==='GOAL'||tg>=7)return'Good for a big gain';
 try{const sty=G.opp&&G.opp.dsty;if(sty&&/BLITZ|PRESS|PRESSURE|RUSH/i.test(String(sty)))return'Good against a big rush'}catch(e){quiet('sy:casSugWhy',e)}return casLine(p)}catch(e){return casLine(p)}}
function styEnsure(){if(!setRaw('style'))styPick('casual',true)}
/* v6.20 (#642): GRIDIRON's game style, game speed, time to throw and defense gambles stay with the play style they were changed in: pixelPigskin.styown = {style: {setting: value}}. No value = the usual one (SIM, 5, NORMAL, 3). They are GRIDIRON's: a new mode on PIXEL leaves them alone (v6.26) */
const STO_KEY='pixelPigskin.styown',STO=['pixelPigskin.pk.style','pixelPigskin.pk.speed','n3pocket','n3gamble'],stoRow=k=>SET_BY[k],stoGet=k=>stoRow(k)?setRaw(k):lsG(k);
const stoPut=(k,v)=>{const e=stoRow(k);if(e){setSet(k,v==null?e.def:v);return}if(v==null)lsDel(k);else lsS(k,v)};
function styOwn(was,name){try{let o={};try{o=JSON.parse(lsG(STO_KEY)||'{}')||{}}catch(e){o={}}if(was===name)delete o[name];   /* tapping the style you are on: its usual values again */
 else if(STYLES[was]){o[was]={};for(const k of STO){const v=stoGet(k);if(v!=null)o[was][k]=v}}
 lsS(STO_KEY,JSON.stringify(o));const q=o[name]||{};for(const k of STO)stoPut(k,q[k]==null?null:q[k]);pkoTell()}catch(e){quiet('sy:styOwn',e)}}
function styPick(name){if(!STYLES[name])return;const was=setRaw('style'),st=STYLES[name];if(was&&EGO.eng()==='new')styOwn(was,name);
 if(was==='coach'&&name!=='coach'){const k={};for(const x in STY_IO)k[x]=STY_IO[x][0]();lsS(STYK_KEY,JSON.stringify(k))}   /* what the player had in COACH */
 let keep={};if(st.keep&&was!==name){   /* v5.84: tapping the style you are on puts back its own values */try{keep=JSON.parse(lsG(STYK_KEY)||'{}')||{}}catch(e){keep={}}delete keep.dc}   /* v5.92 (#579): no style ever turns CALL YOUR DEFENSE on, also not COACH's own kept settings */
 for(const x in st.set)STY_IO[x][1](keep[x]!=null?keep[x]:st.set[x]);
 ssv('style',name);   /* v6.26: SETTINGS' bottom line says what the mode is; no note over the page */
}
/* ----- the settings rows (all ordinary settings) ----- */
const styBtns=(attr,cur,opts)=>opts.map(([v,t])=>`<button class="btn xs ${cur===v?'sel':'alt'}" ${attr}="${v}" aria-pressed="${cur===v}">${t}</button>`).join('');
/* v5.84 (#514): the rows a style sets that now differ: the page says CUSTOM and names them */
const STY_N={lv:'level',kicks:'kicks',up:'upgrades',pres:'cutscenes',hl:'highlights',to:'timeouts',dt:'play detail',dc:'defense calls'};
function styMix(){try{if(!setRaw('style'))return'';const st=STYLES[styCur()].set,ch=Object.keys(STY_N).filter(k=>STY_IO[k][0]()!==st[k]).map(k=>STY_N[k]);
 return ch.length?`CUSTOM: ${styCur().toUpperCase()} with your own ${ch.length>1?ch.slice(0,-1).join(', ')+' and '+ch[ch.length-1]:ch[0]}`:''}catch(e){return''}}
/* v5.84 (#514): A NEW PLAYER'S FIRST PICK, once, on the way into the first game: the three presets, one tap, then go */
/* a fresh phone where he picked no mode: CASUAL's own values, before a page shows them or a game uses them (v5.81, #499; v6.28 #676: SCRIMMAGE, leagues, RANKED and DAILY too) */
function styFresh(){try{if(!setRaw('style')&&!setRaw('kicks')&&!rdIdx().length)styEnsure()}catch(e){quiet('sy:styFresh',e)}}
function styFirst(go){if(setRaw('style')){go();return}const e=scrOvMake('styp');
 /* v6.15 (#627, 90): three pictures; the same values as before */
 const mine=MTE.look('rk'),man=(c,num)=>{const t=MTE.rec({id:0,name:'PLAYER',col:c},true);t.num=num;return t},P={casual:[man({c:'#2f8fe0',d:'#ffffff'},2),'w','#125f80','Quick and easy','The game kicks, upgrades and stops the clock'],standard:[mine,'b',mine.c,'Real football','You call the plays, the game kicks'],coach:[man({c:'#4a2380',d:'#ffc324'},2),'b','#2d3358','You run everything','You kick, upgrade and use the whole playbook']};
 e.innerHTML=`<div class="stpw"><h1>How do you like to play?</h1><div class="stpg">${Object.keys(STYLES).map(k=>{const s=STYLES[k],p=P[k];return`<button type="button" class="stpc${s.sug?' sug':''}" data-styp="${k}"><span class="stpm" style="background:${p[2]}" aria-hidden="true">${MTE.man(p[0],p[1],300).replace('<svg ','<svg preserveAspectRatio="xMidYMin meet" ')}${s.sug?'<i>SUGGESTED</i>':''}</span><b>${k.toUpperCase()}<small>Level ${s.set.lv} of 10</small></b><em>${p[3]}</em><span>${styKick(p[4])}</span></button>`}).join('')}</div><p>You can change it any time in SETTINGS</p></div>`;
 e.onclick=x=>{const b=x.target.closest&&x.target.closest('[data-styp]');if(!b)return;styPick(b.dataset.styp,true);scrOvHide('styp',true);go()};try{ttlHide()}catch(x){quiet('sy:styFirst',x)}scrOvShow('styp')}
const kkRow=()=>stRow('kkw',n3SetOn()?'PIXEL: KICKS':'KICKS',styBtns('data-kk',STY_IO.kicks[0](),[['AUTO','AUTO'],['AIM','AIM']]),'Auto: no kick to watch, just the result: a fair kick with the wind. The 4th-down choice stays yours.');
const uaRow=()=>stRow('uaw','UPGRADES',styBtns('data-ua',STY_IO.up[0](),[['MANUAL','MANUAL'],['AUTO','AUTO']]),'Auto: after each league game the coach spends your CREDITS on the weakest unit. Your play style sets the starting value; change it any time.');
function styRedraw(){try{STP.sync()}catch(e){quiet('sy:styRedraw',e)}try{shDraw&&shDraw()}catch(e){quiet('sy:styRedraw',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-sty],[data-kk],[data-ua]');if(!b)return;const d=b.dataset;
 if(d.sty)styPick(d.sty);else if(d.kk)STY_IO.kicks[1](d.kk);else if(d.ua)STY_IO.up[1](d.ua);
 styRedraw()}catch(x){quiet('sy:on click',x)}});
/* ----- STARTER play list: about 12 well-rounded plays from the current book (book order): 2 quick, 3 mid, 2 deep, 1 side, 1 screen, 2 runs, 1 max protect ----- */
/* v5.02 (#216): the plays on this level's CALL A PLAY sheet, as S.plays indices (CASUAL: the starters, plus HAIL MARY at the end of a half; STANDARD's BASIC: the concept cards' plays);
   null = the whole book (ADVANCED). The SUGGESTED cards, the PLAY CALL default and CHECK's swaps pick only from these (pc.js sugTop3Sheet). */
/* #706: inside the 10 every level's sheet has the red zone plays first */
const rzSheet=L=>rzNow()?[...S.plays.map((p,i)=>i).filter(i=>isRz(S.plays[i])),...L.filter(i=>!isRz(S.plays[i])&&sitOk(S.plays[i]))]:L.filter(i=>!isRz(S.plays[i]));
function sugSheet(){try{if(!S||!S.plays||typeof ofxLv!=='function')return null;const lv=ofxLv();
 if(lv==='SIMPLE'){const L=starterIdx();S.plays.forEach((p,i)=>{if(p&&/HAIL MARY/.test(p.name)&&!L.includes(i)&&sitOk(p))L.push(i)});return rzSheet(L)}
 if(lv==='BASIC'){const L=[];ofxCards(true).forEach(c=>{const i=ofxIdx(ofxCur(c));if(i>=0&&!L.includes(i))L.push(i)});return rzSheet(L)}
 return null}catch(e){return null}}
function starterIdx(){const want={QUICK:2,MIDDLE:3,DEEP:2,SIDELINE:1,SCREEN:1,RUN:2,MAX:1},got={},out=[];
 if(!S||!S.plays)return out;
 S.plays.forEach((p,i)=>{if(p&&(p.run&&p.run.k==='wing'||isRz(p)||pxOut(p)))return;   /* v4.08: SINGLE WING is in ALL PLAYS, never a starter */let t;try{t=playMax(p)?'MAX':playType(p)}catch(e){return}if((got[t]|0)<(want[t]|0)){got[t]=(got[t]|0)+1;out.push(i)}});
 return out}
/* ----- AUTO KICKS: a fair average pull: straight at the posts (the wind is not aimed for) with enough power to get there ----- */
function autoKick(){const a=G&&G.ka;if(!a||G.mode!=='kickaim')return;const pw=clamp(a.dist/a.maxR*1.15+.05,.1,1);kickFire(0,pw*140)}
/* ----- 4TH-DOWN HELP (always on): which choice the sheet marks SUGGESTED. Field position, distance, score and clock. ----- */
function fourthSug(){if(!G||G.down!==4)return null;const dk=typeof dlFgOk==='function'?dlFgOk():null;if(dk!==null)return dk&&fgInRange()?'fg':'go';   /* #892: DAILY, what the day's stars count */
 const tg=togo(),fg=fgInRange(),late=!!G.ot||G.clock<=G.qLen*.5,behind=G.me<G.op,lead=G.me-G.op;
 /* #913: behind, a punt has to leave time for every score he still needs. Their drive takes about .45 of a quarter, his own not much less: 1.2 quarters for one score, .6 more for each further one (it was half a quarter, whatever the score).
    Measured at level 5: from there down going for it wins more often, at the own 12 on 4th and 12 too. The field goal when it ties, wins or saves him a whole score (down 10) */
 const need=n=>Math.ceil(n/8);
 if(behind&&(G.ot||G.clock<=G.qLen*.6*(need(-lead)+1)))return fg&&need(-lead-3)<need(-lead)?'fg':'go';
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
/* the next thing he would buy, or null (also BEST BUY on UPGRADES, upg.js) */
function aupBest(o){let best=null;for(const tier of AUP_TIERS){for(const [kind,p] of tier){const v=kind==='up'?S.r[p]:roGet(o,p),c=kind==='up'?upCost(v,upUnit(p)):upCost(v);
    if(v>=10||S.credits<c)continue;if(S.std&&!stdCanUp(kind,p))continue;if(!best||v<best.v||(v===best.v&&c<best.c))best={kind,p,v,c}}
   if(best)break}return best}
function autoUpSpend(){if(!S||S.sbx||S.lnk||!upAuto()||!(S.lg||S.std))return;const did={},c0=S.credits|0;let o=S.std?hbRo():ensureRo();
 let spent=0;
 for(let g=0;g<60;g++){const best=aupBest(o);
  if(!best)break;
  if(S.std){if(!stdBuy(best.kind,best.p,best.c))break}
  else{S.credits-=best.c;if(best.kind==='up')S.r[best.p]++;else{const a=best.p.split('.'),z=a.pop(),t=a.reduce((x,y)=>x[y],o);t[z]++}}
  did[best.p]=(did[best.p]|0)+1;spent+=best.c;if(S.std)o=hbRo()}
 const ks=Object.keys(did);if(ks.length){S.aup=ks.map(p=>aupNm(p)+' +'+did[p]).join(', ');S.aupC=spent;   /* v4.76 (#170): the credits really spent (a Standard league pays from its own record, so the old before/after difference read 0) */S.aupW=(S.season|0)*100+(S.week|0);try{save()}catch(e){quiet('sy:autoUpSpend',e)}}}
/* the hub line stays until the next game (it was cleared by the first draw before) */
const styUpNote=()=>{if(!S||!S.aup)return'';if(S.aupW!=null&&S.aupW!==(S.season|0)*100+(S.week|0)){S.aup='';return''}return`<p class="sm aupn">Coach upgraded: ${hmEsc(S.aup)}</p>`};
