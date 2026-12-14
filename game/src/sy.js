/* ----- v3.41 PLAY STYLES (CASUAL / STANDARD / COACH) and the casual helpers -----
   A play style is ONLY a preset (it sets ordinary settings) and a visibility list (it hides rows, buttons and tabs). No game code reads the style:
   the game reads the ordinary settings, exactly as before. The style key is read only here (STYLES, styCur, styHidden), on the settings screen and in the visibility helpers.
   Device keys: pixelPigskin.style ('casual' | 'standard' | 'coach'), pixelPigskin.stykeep (the COACH values, put back on the way back to COACH),
   pixelPigskin.kicks ('AIM' | 'AUTO'), pixelPigskin.autoup ('MANUAL' | 'AUTO'), pixelPigskin.calltab ('STARTER' | 'ALL'). Never in a save, backup, cloud copy or report. */
const STYLES={
 casual:{set:{kicks:'AUTO',up:'AUTO',ctab:'STARTER',to:0,dt:0,dc:0,dfx:'basic',dcall:'SUGGESTED',sn:1},hide:['to','dt','dc','dfx','dcall','sn','pbtodo','designer','nlfull','credits','upmath'],   /* v4.07: PLAYBOOK shows in every style (CASUAL gets the basic view, bo.js); only the TO DO PLAYBOOK row stays hidden ('pbtodo') */
  note:'Casual: kicks, upgrades and timeouts are now automatic. Change any of them in SETTINGS.',line:'Just play. The game handles kicks, upgrades and the details.'},
 standard:{set:{kicks:'AIM',up:'MANUAL',ctab:'STARTER',to:1,dt:0,dc:0,dfx:'basic',dcall:'SUGGESTED',sn:1},hide:[],
  note:'Standard: you kick, call timeouts and spend your upgrades.',line:'The usual game: you kick, call timeouts and spend your upgrades.'},
 coach:{set:{kicks:'AIM',up:'MANUAL',ctab:'ALL',to:1,dt:1,dc:0,dfx:'basic',dcall:'SUGGESTED',sn:1},hide:[],keep:true,moreOpen:true,
  note:'Coach: every setting and screen is shown.',line:'Everything: call your defense, every play, all the numbers.'}};
const STY_KEY='pixelPigskin.style',STYK_KEY='pixelPigskin.stykeep',KK_KEY='pixelPigskin.kicks',UA_KEY='pixelPigskin.autoup',CT_KEY='pixelPigskin.calltab';
const lsG=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
/* the ordinary settings a style touches: [read, write] */
const STY_IO={
 kicks:[()=>sgv('kicks','AIM')==='AUTO'?'AUTO':'AIM',v=>{ssv('kicks',v==='AUTO'?'AUTO':'AIM')}],   /* v4.46: set.js */
 up:[()=>sgv('autoup','MANUAL')==='AUTO'?'AUTO':'MANUAL',v=>{ssv('autoup',v==='AUTO'?'AUTO':'MANUAL')}],
 ctab:[()=>sgv('calltab','STARTER'),v=>{ssv('calltab',v==='STARTER'?'STARTER':'ALL')}],
 to:[()=>v24On('to')?1:0,v=>v24Set('to',!!v)],
 dt:[()=>dtIsOn()?1:0,v=>dtSet(!!v)],
 dc:[()=>dcIsOn()?1:0,v=>dcSet(!!v)],
 sn:[()=>v24On('sn')?1:0,v=>v24Set('sn',!!v)],
 dfx:[()=>S&&S.dfx==='advanced'?'advanced':'basic',v=>{if(S&&!S.sbx){S.dfx=v==='advanced'?'advanced':'basic';try{save()}catch(e){}}}],
 dcall:[()=>S&&(S.dcall==='RANDOM'||S.dcall==='KEEP')?S.dcall:'SUGGESTED',v=>{if(S&&!S.sbx){S.dcall=v==='RANDOM'||v==='KEEP'?v:'SUGGESTED';try{save()}catch(e){}}}]};
const kicksAuto=()=>STY_IO.kicks[0]()==='AUTO',upAuto=()=>STY_IO.up[0]()==='AUTO',callTab0=()=>STY_IO.ctab[0]();
/* an existing player (any save or older setting on this phone) starts in COACH, so nothing disappears; a new player gets CASUAL when the tutorial ends or is skipped, or at the first league */
function styInit(){if(setRaw('style'))return;let old=false;
 try{old=rdVis().length>0||Object.keys(localStorage).some(k=>/^pixelPigskin\./.test(k)&&!/\.(tut|fg|fgq|hints|qs|nlmo|style|stykeep|kicks|autoup|calltab|playbook)$/.test(k))}catch(e){}
 if(old)ssv('style','coach')}
const styCur=()=>{const v=setRaw('style');return STYLES[v]?v:'casual'};   /* v4.46: set.js (STYLES is the list of styles) */
const styHidden=id=>(STYLES[styCur()].hide||[]).includes(id)&&!devOn();   /* the developer switch shows everything on top of any style */
const styShow=(id,html)=>styHidden(id)?'':html;
function styEnsure(){if(!setRaw('style'))styPick('casual',true)}
function styPick(name,quiet){if(!STYLES[name])return;const was=setRaw('style'),st=STYLES[name];
 if(was==='coach'&&name!=='coach'){const k={};for(const x in STY_IO)k[x]=STY_IO[x][0]();lsS(STYK_KEY,JSON.stringify(k))}   /* what the player had in COACH */
 let keep={};if(st.keep){try{keep=JSON.parse(lsG(STYK_KEY)||'{}')||{}}catch(e){keep={}}}
 for(const x in st.set)STY_IO[x][1](keep[x]!=null?keep[x]:st.set[x]);
 ssv('style',name);if(!quiet)try{recToast(st.note)}catch(e){}
 try{if(name==='coach')lsS(NLMO_KEY,'1')}catch(e){}}
/* ----- the settings rows (all ordinary settings) ----- */
const styBtns=(attr,cur,opts)=>opts.map(([v,t])=>`<button class="btn xs ${cur===v?'sel':'alt'}" ${attr}="${v}" aria-pressed="${cur===v}">${t}</button>`).join('');
function styRow(){const c=styCur();return`<div class="stw syw">${crow('PLAY STYLE',styBtns('data-sty',c,[['casual','CASUAL'],['standard','STANDARD'],['coach','COACH']]))}<p class="sm spdn syl">${STYLES[c].line}</p></div>`}
const kkRow=()=>stRow('kkw','KICKS',styBtns('data-kk',STY_IO.kicks[0](),[['AIM','AIM'],['AUTO','AUTO']]),'Auto: extra points and field goals kick themselves, a fair kick with the wind. The 4th-down choice stays yours.');
const uaRow=()=>stRow('uaw','UPGRADES',styBtns('data-ua',STY_IO.up[0](),[['MANUAL','MANUAL'],['AUTO','AUTO']]),'Auto: after each league game the coach spends your CREDITS on the weakest unit.');
const ctRow=()=>stRow('ctw','CALL A PLAY OPENS ON',styBtns('data-ct',STY_IO.ctab[0](),[['STARTER','STARTER'],['ALL','ALL PLAYS']]),'Starter is a short list of well-rounded plays. All plays is the whole book.');
function styRedraw(){try{if($('gset').classList.contains('on'))openSet()}catch(e){}try{if(GPZ&&GPZ.on&&typeof pzSetDraw==='function'&&document.getElementById('pzs')&&document.getElementById('pzs').classList.contains('on'))pzSetDraw()}catch(e){}try{shDraw&&shDraw()}catch(e){}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-sty],[data-kk],[data-ua],[data-ct]');if(!b)return;const d=b.dataset;
 if(d.sty)styPick(d.sty);else if(d.kk)STY_IO.kicks[1](d.kk);else if(d.ua)STY_IO.up[1](d.ua);else if(d.ct)STY_IO.ctab[1](d.ct);
 styRedraw()}catch(x){}});
/* ----- STARTER play list: about 12 well-rounded plays from the current book (book order): 2 quick, 3 mid, 2 deep, 1 side, 1 screen, 2 runs, 1 max protect ----- */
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
function autoUpSpend(){if(!S||S.sbx||S.lnk||!upAuto()||!(S.lg||S.std))return;const did={};let o=S.std?hbRo():ensureRo();
 for(let g=0;g<60;g++){let best=null;
  for(const tier of AUP_TIERS){for(const [kind,p] of tier){const v=kind==='up'?S.r[p]:roGet(o,p),c=kind==='up'?upCost(v,upUnit(p)):upCost(v);
    if(v>=10||S.credits<c)continue;if(S.std&&!stdCanUp(kind,p))continue;if(!best||v<best.v||(v===best.v&&c<best.c))best={kind,p,v,c}}
   if(best)break}
  if(!best)break;
  if(S.std){if(!stdBuy(best.kind,best.p,best.c))break}
  else{S.credits-=best.c;if(best.kind==='up')S.r[best.p]++;else{const a=best.p.split('.'),z=a.pop(),t=a.reduce((x,y)=>x[y],o);t[z]++}}
  did[best.p]=(did[best.p]|0)+1;if(S.std)o=hbRo()}
 const ks=Object.keys(did);if(ks.length){S.aup=ks.map(p=>aupNm(p)+' +'+did[p]).join(', ');S.aupW=(S.season|0)*100+(S.week|0);try{save()}catch(e){}}}
/* the hub line stays until the next game (it was cleared by the first draw before) */
const styUpNote=()=>{if(!S||!S.aup)return'';if(S.aupW!=null&&S.aupW!==(S.season|0)*100+(S.week|0)){S.aup='';return''}return`<p class="sm aupn">Coach upgraded: ${hmEsc(S.aup)}</p>`};
