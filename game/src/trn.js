/* ---------- v4.13 PRACTICE (called TRAINING ROOM until v6.21, #638: that is the page it is opened from now, htp.js). src/trn.js
   Run single plays against a defense you pick: no clock, no score, no kicks, no drives, nothing counts, never online. v6.21 (#639): the door goes straight to the field; everything is changed there, on the row (prc.js PRC).
   THE CHOICES, kept in pixelPigskin.trn: play (a name or SUG), def (an id or RND), vary, spot, flip (you play defense), tune (PRACTICE's own values, prc.js).
   RUN: a throwaway league copy (S.sbx), team 0 vs team 1 at 5.0. The start-from-a-situation code (st.js) puts the ball on the spot; FLIP runs DEFENSE ONLY (dfo.js) with the computer offense forced to the play.
   Every snap the defense is forced (DEFFORCE); VARY OFF also forces the look (no disguise), turns off the BASIC versions, cheats and blitz tells, so the alignment is the same each snap.
   After each play (p3.js endPlay, pe.js pePlayEnd -> trnEnd) PRC shows the result and lines up the next rep; the ball goes back to the spot, 1st and 10.
   Hooks in other files: p3.js endPlay, p2.js setPresnap and the SITUATION banner, dfo.js dfoNext and dfoCalled. The quiz (qpx.js) runs on the same reps with its own buttons.
   RUN THIS PLAY (v5.46, #343): from a play's PLAYBOOK info screen (pdw.js) straight to the line (TRN.from 'bk', TRN.bk = the play / concept and the list's scroll spot); MENU > LEAVE PRACTICE returns to it.
   #trno = the PLAYBOOK itself over the field, to pick a play or a defense from (trnPick, bo.js). ---------- */
const TRN_K='pixelPigskin.trn';
const TRN={on:false,from:'ex',play:'SUG',def:'c3',vary:true,spot:'25',flip:false,tune:{},x:{},cur:null,re:null,prevS:null,keep:null,last:null};
try{const o=JSON.parse(lsGet(TRN_K)||'null');if(o&&o.v===1){['play','def','spot'].forEach(k=>{if(typeof o[k]==='string')TRN[k]=o[k]});TRN.vary=o.vary!==false;TRN.flip=o.flip===true;if(o.tune&&typeof o.tune==='object')TRN.tune=o.tune;if(o.x&&typeof o.x==='object')TRN.x=o.x}}catch(e){quiet('trn:start',e)}
const trnSave=()=>lsSet(TRN_K,JSON.stringify({v:1,play:TRN.play,def:TRN.def,vary:TRN.vary,spot:TRN.spot,flip:TRN.flip,tune:TRN.tune,x:TRN.x}));
/* v6.56 (#808, the owner's asks while he played) GRIDIRON's own extras in TUNE, TRN.x: mot = a man in motion by himself before a pass, map = MAP VIEW (pmap.js), style = SIM or ARCADE for PRACTICE only (nothing picked: his own setting), eye = what the eye shows on a run (eye.js) */
const TRN_X={mot:'SOME',map:false,eye:'eyes'};
const trnX=k=>{if(TRN.x[k]!=null)return TRN.x[k];if(k==='style'){const e=pkoList().find(x=>x.id==='style');return e?pkoGet(e):'sim'}return TRN_X[k]};
const trnArc=()=>{try{return TRN.on&&trnX('style')==='arcade'}catch(e){return false}};
/* ARCADE in PRACTICE always has its trick plays. SET_OV, as TUNE's other values: his own settings stay as they are */
function trnStyPut(yes){try{const a=yes&&trnX('style')==='arcade';for(const[k,v]of[['pk.style',yes&&TRN.x.style||null],['pk.fun',a||null],['pk.funTrick',a||null]])setOwn(k,v)}catch(e){quiet('trn:trnStyPut',e)}}
/* v6.57 (#814): from the pack that says PPNEW.trickAny on, PRACTICE has the trick plays in SIM too (setup.trickOk) */
const trnMvOk=()=>{try{return typeof PPNEW!=='undefined'&&!!PPNEW.movesAny&&TRN.on&&n3Game()}catch(e){return false}};   /* v6.61 (#854): SPIN and STIFF ARM by name in PRACTICE, SIM too (pack 76+) */
const trnTkOk=()=>{try{return typeof PPNEW!=='undefined'&&!!PPNEW.trickAny&&TRN.on&&n3Game()}catch(e){return false}},TRN_TK=/^(FLEA FLICKER|HALFBACK PASS|HOOK AND LATERAL|COUNTER|TRAP|SPLIT ZONE)$/;
function trnXSet(k,v){TRN.x[k]=v;if(k==='eye')EYE.give();if(k==='style'){trnStyPut(true);if(v!=='arcade'&&!trnTkOk()&&!trnBook().some(p=>p.name===TRN.play))TRN.play='SUG'}}
/* v6.58: and the runs only GRIDIRON can block (penew.js penRuns) */
const trnTricks=()=>{try{return G&&!G.dfo?(trnArc()||trnTkOk()?penTricks():[]).concat(TRN.on?penRuns():[]):[]}catch(e){return[]}},trnTrick=n=>trnTricks().find(t=>t.name===n);
/* MOTION: half a second after the men are set the slot man jogs over and back (mo.js), so it shows man or zone. Once a rep (G.trnN). v6.65: with the new buttons (pbt.js) nobody goes by himself (v6.67, #896), motion is LB's; EVERY PASS still sends one */
let trnM=null;
function trnMot(){try{if(!TRN.on||!G||!G.trn||G.dfo||QPX.quizOn()||!n3Game()||G.mode!=='presnap'||!N3.st||N3.st.phase!=='pre'||trnX('mot')==='OFF')return;
 if(!trnM||trnM.g!==G||trnM.n!==G.trnN){trnM={g:G,n:G.trnN,t:performance.now()+500,d:false,go:trnX('mot')==='ALL'||!PBT.has()&&Math.random()<.5};return}
 if(!trnM.d&&performance.now()>trnM.t&&!scrOpenOv().length&&!PC.on&&!GPZ.on&&!document.getElementById('trno')){trnM.d=true;if(trnM.go&&!GPB.on()&&(GPB.canMotion()||motCan()))motTap()}}catch(e){quiet('trn:trnMot',e)}}
setInterval(trnMot,120);
const TRN_SPOT={'25':{at:25,t:'OWN 25',l:'YOUR OWN 25'},'50':{at:50,t:'MIDFIELD',l:'MIDFIELD'},'RZ':{at:85,t:'RED ZONE',l:'THEIR 15'},'GL':{at:97,t:'GOAL LINE',l:'THE GOAL LINE'}};
/* the main soft spot of each BASIC call (cards that have their own notes keep them; this is the one line the tips always have) */
const TRN_SOFT={c2:'Cover 2: the seam between the safeties, and the sideline behind the corners.',fz:'Fire zone: 5 rush with 3 deep and 3 under. Quick slants and the hot route beat it.',
 c4:'Cover 4: four deep, so the flats and the short middle are open.',c6:'Cover 6: half Cover 2, half Cover 4. Attack the Cover 2 side deep, the Cover 4 side short.',
 c3:'Cover 3: the seams, the flats and curls under the deep thirds.',under:'Under: Cover 3 with a safety down by the tight end. Four deep routes are too many for it.',drop8:'Drop 8: only 3 rush. Run the ball, or take the checkdown.',
 c1:'Cover 1: man with one deep safety. Crossers, rubs and double moves outside.',c2m:'2-Man: man under, two deep. Run it, or use crossers against the man.',
 '2mrat':'2-Man rat: a rat sits in the middle. Work the outside.',b1:'Blitz with Cover 1: 6 rush, man behind. Hot routes, screens and slants.',
 c0:'0 blitz: no deep help. One quick throw, or a deep shot, beats it.',bear:'Bear front: the box is loaded. Throw outside or use play-action.',
 gl62:'Goal line 6-2: everyone in the box. Play-action and fades.',pv:'Prevent: soft underneath. Run it and throw short.'};
const trnBook=()=>{try{return(pbList()||[]).filter(p=>p&&p.name&&!pxOut(p))}catch(e){return[]}};
const trnDefList=()=>{const adv=styShows('allDefenses');const b=DEF_BASIC_IDS.map(id=>DEFD.find(d=>d.id===id)).filter(Boolean);
 return IQS.list(adv?b.concat(dfAll().filter(d=>!DEF_BASIC_IDS.includes(d.id)&&!d.dfoOnly)):b,adv)};
const trnDefName=id=>{if(id==='RND')return'RANDOM';const d=DEFD.find(x=>x.id===id);return d?d.name:String(id).toUpperCase()};
const trnCard=d=>{try{return d?(d.card||(typeof dfBasicId==='function'?dfBasicId(d.id):d.id)):null}catch(e){return d&&d.id}};

/* ----- the door, and the PLAYBOOK to pick from ----- */
function trnOpen(from){if(OL.on)return;TRN.from=from||'hp';trnClose();TRN.def=TRN.def==='RND'?'RND':pxDef(TRN.def);const defs=trnDefList();if(TRN.def!=='RND'&&!defs.some(d=>d.id===TRN.def)){const f=IQS.fold(TRN.def);TRN.def=defs.some(d=>d.id===f)?f:'c3'}TRN.play=pxTwin(TRN.play)||TRN.play;if(TRN.play!=='SUG'&&!trnBook().some(p=>p.name===TRN.play)&&!TRN_TK.test(TRN.play))TRN.play='SUG';trnGo()}
function trnPick(def){trnClose();const el=document.createElement('div');el.id='trno';el.className='screen ovp on';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',def?'Pick a defense':'Pick a play');$('app').appendChild(el);
 BOK.pick=BOK.sub=def?'bd':'bo';BOK.pg=0;BOK.grp=[];pbUse();el.innerHTML='<div id="trnp" class="rkpg"></div>';el.firstChild.addEventListener('click',boTap);boDraw()}
/* the PLAYBOOK answers: a play's name, a defense's id, 'any', or nothing (BACK) */
function trnPicked(v){const def=BOK.pick==='bd';BOK.pick=null;BOK.grp=[];trnClose();if(!v){PRC.draw();return}PRC.change(()=>{if(def)TRN.def=v==='any'?'RND':v;else TRN.play=v==='any'?'SUG':v})}
/* v5.46 (#343): the versions of a play's concept (pdwConceptOf): SIMPLE and BASIC the concept's strip, ADVANCED all its plays; only plays in the book; the play itself always in */
function trnVers(name){if(!name||name==='SUG')return[];const bk=trnBook().map(p=>p.name);if(!bk.includes(name))return[];
 try{if(IDEA.on()){const L=IDEA.vers(name).filter(n=>bk.includes(n));if(L.includes(name))return L}}catch(e){quiet('trn:trnVers',e)}   /* #860: GRIDIRON's ADVANCED cards */
 let c=null;try{c=pdwConceptOf(name)}catch(e){quiet('trn:trnVers',e)}let lv='SIMPLE';try{lv=ofxLv()}catch(e){quiet('trn:trnVers',e)}
 const L=(c?(lv==='ADVANCED'?c.plays:(c.strip||c.plays)):[]).filter(n=>bk.includes(n));if(!L.includes(name))L.unshift(name);return L}
const trnVerLab=(n,L)=>{try{const f=ofxForm(n);return L.filter(x=>ofxForm(x)===f).length>1?n:ofxFull(f)}catch(e){return n}};   /* two versions with the same formation: the play's name */
function trnClose(){try{const e=document.getElementById('trno');if(e)e.remove()}catch(e){quiet('trn:trnClose',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-trn]');if(!b)return;e.preventDefault();if(b.dataset.trn==='open')trnOpen(b.dataset.from||'hp')}catch(x){quiet('trn:on click',x)}});

/* ----- running ----- */
function trnVaryOff(on){   /* VARY OFF: no disguise (LOOKFORCE in trnArm), no BASIC versions, no cheats, no blitz tells; everything back on leaving */
 if(on&&!TRN.keep){TRN.keep={dv:Object.assign({},DEF_VAR),ck:CHEAT_K,tl:typeof TELL_ON!=='undefined'?TELL_ON:null};for(const k of Object.keys(DEF_VAR))delete DEF_VAR[k];CHEAT_K=0;try{TELL_ON=false}catch(e){quiet('trn:trnVaryOff',e)}}
 else if(!on&&TRN.keep){Object.assign(DEF_VAR,TRN.keep.dv);CHEAT_K=TRN.keep.ck;try{if(TRN.keep.tl!==null)TELL_ON=TRN.keep.tl}catch(e){quiet('trn:trnVaryOff',e)}TRN.keep=null}}
/* v5.91 (#439 stage C1): YOUR PLAY runs on the ENGINE setting: on STADIUM the pack loads first, as in SCRIMMAGE. FLIP SIDES (the pack has no person on defense yet) and the quiz stay on PIXEL */
function trnGo(px){if(OL.on)return;if(TRN.flip||px)trnRun(null);else n3Start(()=>trnRun(n3Eng()))}
const trnLevel=()=>{const q=TRN.on?TRN.prevS:S;return q&&q.diff||XH.diff||5};   /* his own level, the one PRACTICE starts from */
function trnRun(eng){if(OL.on)return;
 trnSave();TRN.prevS=S;TRN.last=null;
 let s;try{const L=lgMake('TRAINING','NFL');s=lgNew(L,0,true)}catch(e){return}
 const L=s.lg,t=L.teams[1];L.me=0;s.name=L.teams[0].name;s.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete s.ro;delete s.uni;s.names=nmRoster();
 s.sbx=1;s.qLen=90;s.diff=trnLevel();s.dfx=(TRN.prevS&&TRN.prevS.dfx)||'basic';
 if(TRN.def!=='RND'&&!DEF_BASIC_IDS.includes(TRN.def))s.dfx='advanced';
 S=s;resetSprites();TRN.on=true;PRC.own(true);trnVaryOff(!TRN.vary);trnForce();   /* the defense is picked when the play lines up, so it is forced before */
 EXH={o:{name:t.name,off:5,def:5,col:t.col,uni:lgUni(t),id:1},home:true,first:'me',eng};
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];
 if(TRN.flip){dfoStart(false);if(G)G.trn=1;return}
 SIT_GO=sitNorm({q:1,t:90,me:0,op:0,ball:'me',at:sp.at,down:1,togo:TRN.spot==='GL'?'G':10,to:{me:0,op:0}},90);
 startGame();if(G)G.trn=1}
const trnSub=()=>(TRN_SPOT[TRN.spot]||TRN_SPOT['25']).t+' · 1ST & '+(TRN.spot==='GL'?'GOAL':'10');
/* every snap: the defense call (and with VARY OFF its look), the play, the top line */
function trnForce(keep){if(keep&&TRN.cur&&TRN.def==='RND'){DEFFORCE=TRN.cur;LOOKFORCE=TRN.vary?null:TRN.cur;return}const L=trnDefList();let id=TRN.def;if(id==='RND'){const d=L[Math.floor(Math.random()*L.length)];id=d?d.id:'c3'}TRN.cur=id;DEFFORCE=id;LOOKFORCE=TRN.vary?null:id}
function trnArm(){if(!G||!G.trn)return;
 TRN.miss=false;PRC.arm();const tp0=TRN.play==='SUG'&&PRC.re()||TRN.play,tp=pxTwin(tp0)||tp0;if(!G.dfo&&tp!=='SUG'){const i=S.plays.findIndex(p=>p.name===tp&&!pxOut(p));if(i>=0){try{cdSet(i);applyCall()}catch(e){quiet('trn:trnArm',e)}}else if(trnTrick(tp))penTrickCall(tp);else TRN.miss=TRN.play!=='SUG'}   /* v5.46: a play that is not in the book is said, not quietly swapped */
 trnTop()}
/* the line on top is the quiz's only (qpx.js writes it); everything else is on the row */
function trnTop(){try{let e=document.getElementById('trnt');if(!G||!G.trn||!QPX.quizOn()){if(e)e.remove()}else if(!e){e=document.createElement('div');e.id='trnt';(document.getElementById('app')||document.body).appendChild(e)}}catch(x){quiet('trn:trnTop',x)}PRC.draw()}
/* FLIP SIDES: the spot before each snap (dfo.js dfoNext), and the computer offense forced to the chosen play (dfo.js dfoCalled) */
function trnDfoSpot(){TRN.cur=TRN.def==='RND'?null:TRN.def;if(TRN.def!=='RND'&&!G.dcLast)G.dcLast=TRN.def;   /* the setup's defense is the first pick on the CALL YOUR DEFENSE cards */
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];G.los=sp.at;G.down=1;G.fd=TRN.spot==='GL'?100:Math.min(100,sp.at+10);G.bd=0;G.clock=G.qLen*3;G.me=0;G.op=0;trnTop()}
function trnDfoCall(D){if(TRN.play==='SUG')return;const p=trnBook().find(q=>q.name===TRN.play);if(!p)return;
 if(p.run){D.act={type:'run',runPlay:true};D.cp=p}else{D.act={type:'pass',play:p.name};D.cp=p}
 G.flip=false;try{setRoutes();alignDef()}catch(e){quiet('trn:trnDfoCall',e)}}
/* the play is over (p3.js endPlay, before any drive bookkeeping) */
function trnEnd(kind,x){const p=G.play;if(!p)return;
 const l=G.los;p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;
 const g=kind==='td'?Math.round(100-l):(kind==='incomplete'||kind==='int'||kind==='pick6')?0:Math.round((+x||l)-l);
 TRN.last={kind,g,def:G.def&&G.def.id,look:G.look&&G.look.id};
 try{if(typeof XPL!=='undefined')XPL.trn(kind,g,x)}catch(e){quiet('trn:trnEnd',e)}G.mode='trnw';try{updCtl()}catch(e){quiet('trn:trnEnd',e)}
 const tips=trnTips(kind,g,p);trnBar(tips)}
function trnTips(kind,g,p){const d=G.def,lk=G.look,flip=!!G.dfo,out=[];
 const res=kind==='td'?'TOUCHDOWN':kind==='int'||kind==='pick6'?(flip?'YOU PICKED IT OFF':'INTERCEPTED'):kind==='sack'?(flip?'YOU GOT THE SACK':'SACKED'):kind==='incomplete'?'INCOMPLETE':kind==='fumble'?'FUMBLE':g>0?(flip?'THEY GAINED '+g:'GAIN OF '+g):g<0?'LOSS OF '+(-g):'NO GAIN';
 const dn=d?d.name:'THE DEFENSE';
 out.push(res+(TRN.def==='RND'&&!flip?'. THEY PLAYED '+dn+'.':'.'));
 if(lk&&d&&lk.id!==d.id)out.push(flip?`Your ${dn} showed ${lk.name}.`:`They showed ${lk.name}, played ${dn}.`);
 let why='';if(!n3Game()){
 try{if(p.rob&&p.rob.on)why=flip?'Your robber jumped their first read.':'The robber jumped your first read. Look to #2.'}catch(e){quiet('trn:trnTips',e)}
 if(!why&&p.hotI!=null)why=flip?'They beat your blitz with the hot route.':'More rushers than blockers: the hot route was the answer.';
 if(!why){const n=(G.rush||[]).length;if(n>=6)why=(flip?'You sent ':'A blitz: ')+n+' rushers.'}
 if(!why&&G.tl){why=G.tl.k==='B'?(flip?'Your walk-up was a bluff.':'The walk-up was a bluff.'):(flip?'Your walk-up was a real blitz.':'The walk-up was a real blitz.')}
 if(!why&&G.chk)why=G.chk==='S'?'A safety cheated up.':G.chk==='L'?'The linebackers crowded the line.':'A corner cheated inside.';}   /* v5.91: these read PIXEL's own men; STADIUM's defense moves them itself */
 if(why)out.push(why);
 const soft=TRN_SOFT[trnCard(d)];if(soft)out.push(flip?'Your soft spot: '+soft:soft);
 return out.slice(0,3)}
function trnBar(tips){PRC.end(tips)}
function trnAgain(keep){if(!G||!G.trn)return;G.trnN=(G.trnN|0)+1;PRC.stop();G.play=null;G.kick=null;G.pat=false;G.rev=null;
 if(G.dfo){G.poss='opp';trnForce(keep);trnDfoSpot();dfoUp();return}
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];G.los=sp.at;G.down=1;G.fd=TRN.spot==='GL'?100:Math.min(100,sp.at+10);G.bd=0;G.clock=G.qLen*4;G.half=false;G.me=0;G.op=0;G.poss='me';
 trnForce(keep);setPresnap();if(keep){N3.cut=performance.now()+4000;N3.cutn=0}}
function trnLeave(){PRC.own(false);TRN.on=false;const back=TRN.prevS;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);trnClose();
 try{ctrl.down=false;fx=[]}catch(e){quiet('trn:trnLeave',e)}G=null;EXH=null;S=back;TRN.prevS=null;try{resetSprites()}catch(e){quiet('trn:trnLeave',e)}trnTop();
 if(TRN.from==='bk'){trnToBook();return}   /* v5.46 (#343) */
 openHelp()}   /* the TRAINING ROOM */
/* the game was left another way (MENU > QUIT and the like): the forced defense and VARY OFF go, and the real league comes back */
function trnCleanup(){if(!TRN.on||(G&&G.trn))return;PRC.own(false);TRN.on=false;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);trnClose();trnTop();if(TRN.prevS!==null&&(!S||S.sbx)){S=TRN.prevS}TRN.prevS=null}

/* ---------- v5.46 (#343) RUN THIS PLAY: the PLAYBOOK's way in, the way back ---------- */
/* the yellow RUN THIS PLAY on a play's (or a BASIC concept's) full info screen, from the PLAYBOOK only (pdw.js trnRunOk) */
const trnRunOk=()=>{try{return !!(UI.scr==='book'&&!G&&!(typeof OL!=='undefined'&&OL.on))}catch(e){return false}};
function trnFromBook(o){if(!trnRunOk())return;const name=o&&o.name;
 if(!name||!trnBook().some(p=>p.name===name)&&!PLC.runs().some(p=>p.name===name)){PDW.msg='This play is not in your playbook, so it cannot be run.';try{pdwDraw()}catch(e){quiet('trn:trnFromBook',e)}return}
 let y=0;try{const s=document.querySelector('#book .bkscroll');y=s?s.scrollTop:0}catch(e){quiet('trn:trnFromBook',e)}
 TRN.bk={name,k:o.k||'',y};TRN.from='bk';TRN.play=name;TRN.flip=false;
 {const L=trnDefList();if(TRN.def!=='RND'&&!L.some(d=>d.id===TRN.def))TRN.def='c3'}   /* the last defense, VARY and spot are kept */
 try{dciClose()}catch(e){quiet('trn:trnFromBook',e)}trnClose();trnGo()}
/* line up with the choices as they are now. was = the ones before: YOU PLAY, or a defense of the ADVANCED set, needs a new game underneath */
function trnLine(was){trnSave();const adv=TRN.def!=='RND'&&!DEF_BASIC_IDS.includes(TRN.def)&&!(S&&S.dfx==='advanced');
 if(was.flip!==TRN.flip||adv){if(TRN.flip)trnRestart();else n3Start(trnRestart);return}
 if(was.vary!==TRN.vary){trnVaryOff(false);trnVaryOff(!TRN.vary)}
 trnAgain(false)}
function trnRestart(){PRC.stop();const back=TRN.prevS;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);try{ctrl.down=false;fx=[]}catch(e){quiet('trn:trnRestart',e)}
 G=null;EXH=null;S=back;TRN.prevS=null;try{resetSprites()}catch(e){quiet('trn:trnRestart',e)}trnGo()}
/* the way back: the same play's info screen in the PLAYBOOK (the list under it at the same scroll spot), the real league untouched */
function trnToBook(){const b=TRN.bk||{};try{openBook()}catch(e){try{renderHub()}catch(x){quiet('trn:trnToBook',x)}return}
 try{if(b.k)pdwConcept(b.k);else{const i=S.plays.findIndex(p=>p.name===b.name);if(i>=0)pdwPlay(i)}}catch(e){quiet('trn:trnToBook',e)}}
/* v6.63 (#873, owner, Dec 30: 'in practice: don't need that done button. but menu should have a larger/more clear leave button. don't need the double check'): MENU > LEAVE PRACTICE (gmn.js) is the way out, at once, back where the practice was started. The turn prompt's EXIT too. The QUIZ keeps its question */
const trnFree=()=>{try{return!!(TRN.on&&G&&G.trn&&!QPX.quizOn())}catch(e){return false}};
{const o0=xpOpen;xpOpen=function(){if(trnFree()){pzClose();xpLeave();return}return o0.apply(this,arguments)}}
{const l0=xpLeave;xpLeave=function(){if(G&&G.trn){   /* v6.27 (#668): also from the TRAINING ROOM */
  try{xpClose()}catch(e){quiet('trn:xpLeave',e)}trnLeave();return}return l0.apply(this,arguments)}}
/* v6.46 (#757, owner: 'don't have interception returns during practice'): a pick ends the rep where he caught it. PIXEL: no return (p2.js intercept); GRIDIRON: the setup says noRet, the pack knows it from sim-2.21 on. The QUIZ too; games keep theirs */
{const i0=intercept;intercept=function(x){if(G&&G.trn){endPlay('int',x);return}return i0.apply(this,arguments)};
 const s0=peSetup;peSetup=function(){const r=s0.apply(this,arguments);if(r&&TRN.on){r.noRet=true;if(trnTkOk())r.trickOk=true;if(trnMvOk()){r.movesOk=true;if(!G.dfo&&fnCan('funGrab'))r.grabOk=true}}   /* v6.72 (#903): and dive / leap, from the pack that says grabAny on */return r}}
/* a play picked on CALL A PLAY sticks for the next snaps (the next rep re-arms TRN.play); RANDOM keeps the old way; CHECK swaps stay one snap */
{const c0=pcCall;pcCall=function(i){const r=c0.apply(this,arguments);try{if(G&&G.trn&&!G.dfo&&TRN.on&&i>=0&&S.plays[i]){if(TRN.play!==S.plays[i].name)PRC.zero();TRN.play=S.plays[i].name;TRN.miss=false;trnSave();setTimeout(()=>{try{trnTop()}catch(x){quiet('trn:pcCall',x)}},0)}}catch(x){quiet('trn:pcCall',x)}return r}}
/* v6.56 (#808): a trick play called on PLAY CALL sticks too */
{const t0=penTrickCall;penTrickCall=function(id){const r=t0.apply(this,arguments);try{if(r&&TRN.on&&G&&G.trn&&PEN.trk&&!PRC.re()&&TRN.play!==PEN.trk.name){PRC.zero();TRN.play=PEN.trk.name;TRN.miss=false;trnSave();setTimeout(trnTop,0)}}catch(x){quiet('trn:penTrickCall',x)}return r}}
/* v6.57 (#814): REDO: the very same call and the same look (TRN.re, set by prc.js), also when a BASIC card has several versions */
{const d0=pickDef,l0=pickLook;pickDef=function(){return TRN.on&&TRN.re&&G&&G.trn&&!G.dfo?TRN.re.d:d0.apply(this,arguments)};pickLook=function(){return TRN.on&&TRN.re&&G&&G.trn&&!G.dfo?TRN.re.l:l0.apply(this,arguments)}}
