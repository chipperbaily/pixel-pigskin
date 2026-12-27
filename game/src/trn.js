/* ---------- v4.13 TRAINING ROOM (bulletin #51, prompt claude/pixel-pigskin-prompt-training-room.md). src/trn.js
   Run single plays against a defense you pick: no clock, no score, no kicks, no drives, nothing saved, never online. Reached from EXHIBITION and HOW TO PLAY (one layer, #trno).
   SETUP: YOUR PLAY (your playbook, or SUGGESTED), THEIR DEFENSE (the BASIC 15 or RANDOM; COACH style also the advanced ones), VARY ON/OFF, SPOT, FLIP SIDES. Kept in pixelPigskin.trn.
   RUN: a throwaway league copy (S.sbx), team 0 vs team 1 at 5.0, your level. The start-from-a-situation code (st.js) puts the ball on the spot; FLIP SIDES runs DEFENSE ONLY (dfo.js) with
   the computer offense forced to YOUR PLAY. Every snap the defense is forced (DEFFORCE); VARY OFF also forces the look (no disguise), turns off the BASIC versions, cheats and blitz tells,
   so the alignment is the same each snap. After each play (p3.js endPlay hook) a bar: the tips, AGAIN / CHANGE / DONE; the ball goes back to the spot, 1st and 10.
   Hooks in other files (one line each): p3.js endPlay, p2.js setPresnap and the SITUATION banner, dfo.js dfoNext and dfoCalled.
   v5.46 (#343, RUN THIS PLAY): from a play's PLAYBOOK info screen (pdw.js) straight to the line (TRN.from 'bk', TRN.bk = the play / concept and the list's scroll spot);
   three buttons on the field before the snap and after a play (#trnk: FORMATION ›, CHANGE, BACK TO PLAYBOOK / DONE; hidden while the play is live, by ctl.js);
   CHANGE opens the setup layer over the game (TRN.over; BACK puts every choice back); the setup has a Formation row and a defense picture grid;
   a play picked with PLAY CALL sticks (TRN.play); BACK TO PLAYBOOK and MENU > EXIT TRAINING ROOM return to the same info screen. ---------- */
const TRN_K='pixelPigskin.trn';
const TRN={on:false,from:'ex',play:'SUG',def:'c3',vary:true,spot:'25',flip:false,n:0,cur:null,prevS:null,keep:null,last:null};
try{const o=JSON.parse(lsGet(TRN_K)||'null');if(o&&o.v===1){['play','def','spot'].forEach(k=>{if(typeof o[k]==='string')TRN[k]=o[k]});TRN.vary=o.vary!==false;TRN.flip=o.flip===true}}catch(e){quiet('trn:start',e)}
const trnSave=()=>lsSet(TRN_K,JSON.stringify({v:1,play:TRN.play,def:TRN.def,vary:TRN.vary,spot:TRN.spot,flip:TRN.flip}));
const TRN_SPOT={'25':{at:25,t:'OWN 25'},'50':{at:50,t:'MIDFIELD'},'RZ':{at:85,t:'RED ZONE'},'GL':{at:97,t:'GOAL LINE'}};
/* the main soft spot of each BASIC call (cards that have their own notes keep them; this is the one line the tips always have) */
const TRN_SOFT={c2:'Cover 2: the seam between the safeties, and the sideline behind the corners.',fz:'Fire zone: 5 rush with 3 deep and 3 under. Quick slants and the hot route beat it.',
 c4:'Cover 4: four deep, so the flats and the short middle are open.',c6:'Cover 6: half Cover 2, half Cover 4. Attack the Cover 2 side deep, the Cover 4 side short.',
 c3:'Cover 3: the seams, the flats and curls under the deep thirds.',under:'Under: man underneath with two deep. Crossers and deep outs.',drop8:'Drop 8: only 3 rush. Run the ball, or take the checkdown.',
 c1:'Cover 1: man with one deep safety. Crossers, rubs and double moves outside.',c2m:'2-Man: man under, two deep. Run it, or use crossers against the man.',
 '2mrat':'2-Man rat: a rat sits in the middle. Work the outside.',b1:'Blitz with Cover 1: 6 rush, man behind. Hot routes, screens and slants.',
 c0:'0 blitz: no deep help. One quick throw, or a deep shot, beats it.',bear:'Bear front: the box is loaded. Throw outside or use play-action.',
 gl62:'Goal line 6-2: everyone in the box. Play-action and fades.',pv:'Prevent: soft underneath. Run it and throw short.'};
const trnBook=()=>{try{return(pbList()||[]).filter(p=>p&&p.name)}catch(e){return[]}};
const trnDefList=()=>{const adv=styShows('allDefenses');const b=DEF_BASIC_IDS.map(id=>DEFD.find(d=>d.id===id)).filter(Boolean);
 return adv?b.concat(DEFD.filter(d=>!DEF_BASIC_IDS.includes(d.id)&&!d.dfoOnly)):b};
const trnDefName=id=>{if(id==='RND')return'RANDOM';const d=DEFD.find(x=>x.id===id);return d?d.name:String(id).toUpperCase()};
const trnCard=d=>{try{return d?(d.card||(typeof dfBasicId==='function'?dfBasicId(d.id):d.id)):null}catch(e){return d&&d.id}};

/* ----- the setup layer ----- */
function trnOpen(from){if(OL.on)return;TRN.from=from||TRN.from||'ex';trnClose();
 const book=trnBook(),defs=trnDefList();if(TRN.def!=='RND'&&!defs.some(d=>d.id===TRN.def))TRN.def=defs[0]?defs[0].id:'c3';
 if(TRN.play!=='SUG'&&!book.some(p=>p.name===TRN.play))TRN.play='SUG';
 const el=document.createElement('div');el.id='trno';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','trnh');
 const bt=(k,v,cur,t)=>`<button type="button" class="btn xs ${cur?'sel':'alt'}" data-trn="${k}" data-v="${v}" aria-pressed="${!!cur}">${t}</button>`;
 const q=(h,body,note)=>`<section class="trnq"><h3>${h}</h3>${body}${note?`<p class="trnn">${note}</p>`:''}</section>`;   /* v4.28 (owner): one box per question, a readable font */
 if(TRN.view==='pick'){   /* v4.28: YOUR PLAY is picked from the playbook (the play diagrams), one tap */
  el.innerHTML=`<div class="trnw"><div class="trnhd trntop"><div class="ttl"><h2 id="trnh">PICK YOUR PLAY</h2><small>PIXEL PIGSKIN</small></div><button type="button" class="hcb" data-trn="pickx">BACK</button></div>
<div class="trng"><button type="button" class="btn alt pc trnpc ${TRN.play==='SUG'?'on':''}" data-trn="pl" data-v="SUG"><span class="trnsg">SUGGESTED</span><span class="trnpn">The play the game suggests each snap</span></button>${book.map(p=>`<button type="button" class="btn alt pc trnpc ${TRN.play===p.name?'on':''}" data-trn="pl" data-v="${hmEsc(p.name)}"><canvas width="100" height="76" data-trnc="${hmEsc(p.name)}" aria-hidden="true"></canvas><span class="trnpn">${hmEsc(p.name)}</span></button>`).join('')}</div></div>`;
  document.body.appendChild(el);
  el.querySelectorAll('canvas[data-trnc]').forEach(cv=>{const p=book.find(x=>x.name===cv.dataset.trnc);if(p)try{thumb(cv,p)}catch(e){quiet('trn:trnOpen',e)}});
  return}
 if(TRN.view==='def'){   /* v5.46 (#343): the defense is picked from a grid of its cards (the dcSvg picture and its name), RANDOM first, one tap */
  el.innerHTML=`<div class="trnw"><div class="trnhd trntop"><div class="ttl"><h2 id="trnh">${TRN.flip?'YOUR FIRST DEFENSE':'PICK THEIR DEFENSE'}</h2><small>PIXEL PIGSKIN</small></div><button type="button" class="hcb" data-trn="defx">BACK</button></div>
<div class="trng"><button type="button" class="btn alt pc trnpc trndc ${TRN.def==='RND'?'on':''}" data-trn="df" data-v="RND" aria-pressed="${TRN.def==='RND'}"><span class="trnsg">RANDOM</span><span class="trnpn">A different defense each snap</span></button>${defs.map(d=>{let pic='';try{pic=dcSvg(d)}catch(e){quiet('trn:trnOpen',e)}return`<button type="button" class="btn alt pc trnpc trndc ${TRN.def===d.id?'on':''}" data-trn="df" data-v="${hmEsc(d.id)}" aria-pressed="${TRN.def===d.id}"><i class="dcpic" aria-hidden="true">${pic}</i><span class="trnpn">${hmEsc(d.name)}</span></button>`}).join('')}</div></div>`;
  document.body.appendChild(el);try{(el.querySelector('.trndc.on')||el.querySelector('.trndc')).focus({preventScroll:false})}catch(e){quiet('trn:trnOpen',e)}
  return}
 const cur=TRN.play==='SUG'?null:book.find(p=>p.name===TRN.play);
 el.innerHTML=`<div class="trnw"><div class="trnhd trntop"><div class="ttl"><h2 id="trnh">TRAINING ROOM</h2><small>PIXEL PIGSKIN</small></div><button type="button" class="hcb" data-trn="back">BACK</button></div>
<p class="trnn">Run any play against any defense. No clock, no score, nothing saved.</p>
${TRN.over?'':QPX.quizRow()}${q(TRN.flip?'Their play (the computer runs it)':'Your play',`<div class="trnpk">${cur?'<canvas width="100" height="76" class="trnth" aria-hidden="true"></canvas>':''}<b>${cur?hmEsc(cur.name):'SUGGESTED'}</b><button type="button" class="btn alt" data-trn="pick">PICK FROM PLAYBOOK</button></div>${trnFormRow(cur)}`)}
${q(TRN.flip?'Your defense (you call it each snap; this is the first pick)':'Their defense',`<div class="trnpk">${trnDefPic()}<b>${hmEsc(trnDefName(TRN.def))}</b><button type="button" class="btn alt" data-trn="dpick">PICK A DEFENSE</button></div>`)}
${q('Vary the defense?',`<div class="row trnr">${bt('vary',1,TRN.vary,'ON')}${bt('vary',0,!TRN.vary,'OFF')}</div>`,TRN.vary?'On: the defense shows different versions of its call.':'Off: the same look every time.')}
${q('Where on the field?',`<div class="row trnr">${Object.entries(TRN_SPOT).map(([k,s])=>bt('spot',k,TRN.spot===k,s.t)).join('')}</div>`)}
${q('Flip sides?',`<div class="row trnr">${bt('flip',0,!TRN.flip,'OFF')}${bt('flip',1,TRN.flip,'ON')}</div>`,TRN.flip?'On: you play defense, the computer runs the play above.':'Off: you run the play, the computer plays the defense.')}
<div class="abar"><button type="button" class="btn" data-trn="go">RUN PLAYS</button></div></div>`;
 document.body.appendChild(el);
 try{const cv=el.querySelector('canvas.trnth');if(cv&&cur)thumb(cv,cur)}catch(e){quiet('trn:trnOpen',e)}
 try{el.querySelector('[data-trn="go"]').focus()}catch(e){quiet('trn:trnOpen',e)}}
/* v5.46 (#343): the versions of a play's concept (pdwConceptOf): SIMPLE and BASIC the concept's strip, ADVANCED all its plays; only plays in the book; the play itself always in */
function trnVers(name){if(!name||name==='SUG')return[];const bk=trnBook().map(p=>p.name);if(!bk.includes(name))return[];
 let c=null;try{c=pdwConceptOf(name)}catch(e){quiet('trn:trnVers',e)}let lv='SIMPLE';try{lv=ofxLv()}catch(e){quiet('trn:trnVers',e)}
 const L=(c?(lv==='ADVANCED'?c.plays:(c.strip||c.plays)):[]).filter(n=>bk.includes(n));if(!L.includes(name))L.unshift(name);return L}
const trnVerLab=(n,L)=>{try{const f=ofxForm(n);return L.filter(x=>ofxForm(x)===f).length>1?n:ofxFull(f)}catch(e){return n}};   /* two versions with the same formation: the play's name */
function trnFormRow(cur){if(!cur)return'';const L=trnVers(cur.name);if(L.length<2)return'';
 return`<div class="trnfm"><span class="trnfl">Formation</span><div class="row trnr" role="group" aria-label="Formation">${L.map(n=>`<button type="button" class="btn xs ${n===cur.name?'sel':'alt'}" data-trn="fv" data-v="${hmEsc(n)}" aria-pressed="${n===cur.name}">${hmEsc(trnVerLab(n,L))}</button>`).join('')}</div></div>`}
function trnDefPic(){if(TRN.def==='RND')return'';try{const d=DEFD.find(x=>x.id===TRN.def);return d?`<i class="dcpic trndp" aria-hidden="true">${dcSvg(d)}</i>`:''}catch(e){return''}}
function trnClose(){try{const e=document.getElementById('trno');if(e)e.remove()}catch(e){quiet('trn:trnClose',e)}}
function trnClick(b){const a=b.dataset.trn,v=b.dataset.v;
 if(a==='open'){trnOpen(b.dataset.from||'ex');return}
 if(a==='back'){if(TRN.over&&TRN.snap){Object.assign(TRN,TRN.snap);trnSave()}TRN.over=false;TRN.snap=null;TRN.view=null;trnClose();return}   /* v5.46: BACK over the game changes nothing */
 if(a==='dpick'){TRN.view='def';trnOpen(TRN.from);return}
 if(a==='defx'){TRN.view=null;trnOpen(TRN.from);return}
 if(a==='df'){TRN.def=v;TRN.view=null;trnSave();trnOpen(TRN.from);return}
 if(a==='fv'){TRN.play=v;trnSave();trnOpen(TRN.from);return}
 if(a==='fmx'){trnFormNext();return}
 if(a==='chg'){trnChange();return}
 if(a==='pick'){TRN.view='pick';trnOpen(TRN.from);return}
 if(a==='pickx'){TRN.view=null;trnOpen(TRN.from);return}
 if(a==='pl'){TRN.play=v;TRN.view=null;trnSave();trnOpen(TRN.from);return}
 if(a==='vary'){TRN.vary=v==='1';trnSave();trnOpen(TRN.from);return}
 if(a==='spot'){TRN.spot=v;trnSave();trnOpen(TRN.from);return}
 if(a==='flip'){TRN.flip=v==='1';trnSave();trnOpen(TRN.from);return}
 if(a==='go'){if(TRN.over&&G&&G.trn){trnApply();return}trnClose();trnGo();return}
 if(a==='again'){trnAgain();return}
 if(a==='done'){trnLeave(false);return}
 if(a==='info'){try{dciOpen(TRN.cur)}catch(e){quiet('trn:trnClick',e)}return}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-trn]');if(b){e.preventDefault();trnClick(b)}}catch(x){quiet('trn:on click',x)}});

/* ----- running ----- */
function trnVaryOff(on){   /* VARY OFF: no disguise (LOOKFORCE in trnArm), no BASIC versions, no cheats, no blitz tells; everything back on leaving */
 if(on&&!TRN.keep){TRN.keep={dv:Object.assign({},DEF_VAR),ck:CHEAT_K,tl:typeof TELL_ON!=='undefined'?TELL_ON:null};for(const k of Object.keys(DEF_VAR))delete DEF_VAR[k];CHEAT_K=0;try{TELL_ON=false}catch(e){quiet('trn:trnVaryOff',e)}}
 else if(!on&&TRN.keep){Object.assign(DEF_VAR,TRN.keep.dv);CHEAT_K=TRN.keep.ck;try{if(TRN.keep.tl!==null)TELL_ON=TRN.keep.tl}catch(e){quiet('trn:trnVaryOff',e)}TRN.keep=null}}
/* v5.91 (#439 stage C1): YOUR PLAY runs on the ENGINE setting: on STADIUM the pack loads first, as in QUICK PLAY. FLIP SIDES (the pack has no person on defense yet) and the quiz stay on PIXEL */
function trnGo(px){if(OL.on)return;if(TRN.flip||px)trnRun(null);else n3Start(()=>trnRun(n3Eng()))}
function trnRun(eng){if(OL.on)return;
 trnSave();TRN.prevS=S;TRN.n=0;TRN.last=null;
 let s;try{const L=lgMake('TRAINING','NFL');s=lgNew(L,0,true)}catch(e){return}
 const L=s.lg,t=L.teams[1];L.me=0;s.name=L.teams[0].name;s.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete s.ro;delete s.uni;s.names=nmRoster();
 s.sbx=1;s.qLen=90;s.flip=true;s.diff=(TRN.prevS&&TRN.prevS.diff)||XH.diff||5;s.dd=0;s.dfx=(TRN.prevS&&TRN.prevS.dfx)||'basic';
 if(TRN.def!=='RND'&&!DEF_BASIC_IDS.includes(TRN.def))s.dfx='advanced';
 S=s;resetSprites();TRN.on=true;trnVaryOff(!TRN.vary);trnForce();   /* the defense is picked when the play lines up, so it is forced before */
 EXH={o:{name:t.name,off:5,def:5,col:t.col,uni:lgUni(t),id:1},home:true,first:'me',eng};
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];
 if(TRN.flip){dfoStart(false);if(G)G.trn=1;return}
 SIT_GO=sitNorm({q:1,t:90,me:0,op:0,ball:'me',at:sp.at,down:1,togo:TRN.spot==='GL'?'G':10,to:{me:0,op:0}},90);
 startGame();if(G)G.trn=1}
const trnSub=()=>(TRN_SPOT[TRN.spot]||TRN_SPOT['25']).t+' · 1ST & '+(TRN.spot==='GL'?'GOAL':'10');
/* every snap: the defense call (and with VARY OFF its look), the play, the top line */
function trnForce(keep){if(keep&&TRN.cur&&TRN.def==='RND'){DEFFORCE=TRN.cur;LOOKFORCE=TRN.vary?null:TRN.cur;return}const L=trnDefList();let id=TRN.def;if(id==='RND'){const d=L[Math.floor(Math.random()*L.length)];id=d?d.id:'c3'}TRN.cur=id;DEFFORCE=id;LOOKFORCE=TRN.vary?null:id}
function trnArm(){if(!G||!G.trn)return;
 TRN.miss=false;if(!G.dfo&&TRN.play!=='SUG'){const i=S.plays.findIndex(p=>p.name===TRN.play);if(i>=0){try{cdSet(i);applyCall()}catch(e){quiet('trn:trnArm',e)}}else TRN.miss=true}   /* v5.46: a play that is not in the book is said, not quietly swapped */
 trnTop()}
function trnTop(){try{let e=document.getElementById('trnt');if(!G||!G.trn){if(e)e.remove();return}
 if(!e){e=document.createElement('div');e.id='trnt';(document.getElementById('app')||document.body).appendChild(e)}
 const pl=G.dfo?(TRN.play==='SUG'?'THEIR CALL':TRN.play):(TRN.play==='SUG'?'SUGGESTED':TRN.miss?TRN.play+' (NOT IN YOUR PLAYBOOK)':TRN.play);
 e.innerHTML=`TRAINING · ${hmEsc(pl)} vs ${G.dfo?'YOUR CALL':TRN.def==='RND'?'RANDOM':`<button type="button" class="trni" data-trn="info">${hmEsc(trnDefName(TRN.cur))}</button>`}`}catch(x){quiet('trn:trnTop',x)}trnKeys()}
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
 TRN.n++;TRN.last={kind,g,def:G.def&&G.def.id,look:G.look&&G.look.id};
 G.mode='trnw';try{updCtl()}catch(e){quiet('trn:trnEnd',e)}trnKeys();
 const tips=trnTips(kind,g,p);trnBar(tips)}
function trnTips(kind,g,p){const d=G.def,lk=G.look,flip=!!G.dfo,out=[];
 const res=kind==='td'?'TOUCHDOWN':kind==='int'||kind==='pick6'?(flip?'YOU PICKED IT OFF':'INTERCEPTED'):kind==='sack'?(flip?'YOU GOT THE SACK':'SACKED'):kind==='incomplete'?'INCOMPLETE':kind==='fumble'?'FUMBLE':g>0?(flip?'THEY GAINED '+g:'GAIN OF '+g):g<0?'LOSS OF '+(-g):'NO GAIN';
 const dn=d?d.name:'THE DEFENSE';
 out.push(res+(TRN.def==='RND'&&!flip?'. THEY PLAYED '+dn+'.':'.'));
 if(lk&&d&&lk.id!==d.id)out.push(flip?`YOUR ${dn} SHOWED ${lk.name}.`:`THEY SHOWED ${lk.name}, PLAYED ${dn}.`);
 let why='';if(!n3Game()){
 try{if(p.rob&&p.rob.on)why=flip?'Your robber jumped their first read.':'The robber jumped your first read. Look to #2.'}catch(e){quiet('trn:trnTips',e)}
 if(!why&&p.hotI!=null)why=flip?'They beat your blitz with the hot route.':'More rushers than blockers: the hot route was the answer.';
 if(!why){const n=(G.rush||[]).length;if(n>=6)why=(flip?'YOU SENT ':'BLITZ: ')+n+' RUSHERS.'}
 if(!why&&G.tl){why=G.tl.k==='B'?(flip?'Your walk-up was a bluff.':'The walk-up was a bluff.'):(flip?'Your walk-up was a real blitz.':'The walk-up was a real blitz.')}
 if(!why&&G.chk)why=G.chk==='S'?'A SAFETY CHEATED UP.':G.chk==='L'?'The linebackers crowded the line.':'A CORNER CHEATED INSIDE.';}   /* v5.91: these read PIXEL's own men; STADIUM's defense moves them itself */
 if(why)out.push(why);
 const soft=TRN_SOFT[trnCard(d)];if(soft)out.push(flip?'YOUR SOFT SPOT: '+soft:soft);
 return out.slice(0,3)}
function trnBar(tips){try{let e=document.getElementById('trnb');if(e)e.remove();e=document.createElement('div');e.id='trnb';e.setAttribute('role','status');
 e.innerHTML=`<div class="trnbt">${tips.map(t=>`<p>${hmEsc(t)}</p>`).join('')}</div><div class="row"><button type="button" class="btn" data-trn="again">AGAIN</button></div>`;
 (document.getElementById('app')||document.body).appendChild(e);try{e.querySelector('[data-trn="again"]').focus()}catch(x){quiet('trn:trnBar',x)}}catch(x){quiet('trn:trnBar',x)}}
function trnBarOff(){try{const e=document.getElementById('trnb');if(e)e.remove()}catch(x){quiet('trn:trnBarOff',x)}}
function trnAgain(keep){if(!G||!G.trn)return;trnBarOff();G.play=null;G.kick=null;G.pat=false;G.rev=null;
 if(G.dfo){G.poss='opp';trnForce(keep);trnDfoSpot();dfoUp();return}
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];G.los=sp.at;G.down=1;G.fd=TRN.spot==='GL'?100:Math.min(100,sp.at+10);G.bd=0;G.clock=G.qLen*4;G.half=false;G.me=0;G.op=0;G.poss='me';
 trnForce(keep);setPresnap()}
function trnLeave(again){trnBarOff();TRN.on=false;const back=TRN.prevS;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);
 try{ctrl.down=false;fx=[]}catch(e){quiet('trn:trnLeave',e)}G=null;EXH=null;S=back;TRN.prevS=null;try{resetSprites()}catch(e){quiet('trn:trnLeave',e)}trnTop();
 try{const k=document.getElementById('trnk');if(k)k.remove()}catch(x){quiet('trn:trnLeave',x)}TRN.over=false;TRN.snap=null;
 if(TRN.from==='bk'){trnToBook();return}   /* v5.46 (#343) */
 if(TRN.from==='hp'){openHelp()}else{HOME.tab='ex';HOME.del=null;renderHome();show(UI.hm||!S?'menu':'xex')}
 if(again)trnOpen(TRN.from)}
/* the game was left another way (MENU > QUIT and the like): the forced defense and VARY OFF go, and the real league comes back */
function trnCleanup(){if(!TRN.on||(G&&G.trn))return;TRN.on=false;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);trnBarOff();
 try{['trnt','trnk'].forEach(i=>{const e=document.getElementById(i);if(e)e.remove()})}catch(x){quiet('trn:trnCleanup',x)}if(TRN.prevS!==null&&(!S||S.sbx)){S=TRN.prevS}TRN.prevS=null}

/* ---------- v5.46 (#343) RUN THIS PLAY: the PLAYBOOK's way in, the field's three buttons, CHANGE over the game, the way back ---------- */
/* the yellow RUN THIS PLAY on a play's (or a BASIC concept's) full info screen, from the PLAYBOOK only (pdw.js trnRunOk) */
const trnRunOk=()=>{try{return !!(PDW.full&&UI.scr==='book'&&!G&&!(typeof OL!=='undefined'&&OL.on))}catch(e){return false}};
function trnFromBook(o){if(!trnRunOk())return;const name=o&&o.name;
 if(!name||!trnBook().some(p=>p.name===name)){PDW.msg='This play is not in your playbook, so it cannot be run.';try{if(PDW.k)pdwDrawConcept();else pdwDrawPlay()}catch(e){quiet('trn:trnFromBook',e)}return}
 let y=0;try{const s=document.querySelector('#book .bkscroll');y=s?s.scrollTop:0}catch(e){quiet('trn:trnFromBook',e)}
 TRN.bk={name,k:o.k||'',y};TRN.from='bk';TRN.play=name;TRN.flip=false;TRN.view=null;TRN.over=false;TRN.snap=null;
 {const L=trnDefList();if(TRN.def!=='RND'&&!L.some(d=>d.id===TRN.def))TRN.def='c3'}   /* the last defense, VARY and spot are kept */
 try{dciClose()}catch(e){quiet('trn:trnFromBook',e)}trnClose();trnGo()}
/* the row on the field: before the first snap and after each play, never while the play is live (ctl.js hides it under sheets and MENU) */
function trnKeys(){try{let e=document.getElementById('trnk');if(!G||!G.trn){if(e)e.remove();return}
 if(!e){e=document.createElement('div');e.id='trnk';e.setAttribute('role','group');e.setAttribute('aria-label','Training room');(document.getElementById('app')||document.body).appendChild(e)}
 const L=G.dfo?[]:trnVers(TRN.play),i=L.indexOf(TRN.play),nx=L.length>1?L[(i+1)%L.length]:null;
 const h=`${nx?`<button type="button" class="btn alt" data-trn="fmx" aria-label="Formation ${hmEsc(trnVerLab(TRN.play,L))}. Next: ${hmEsc(nx)}">FORMATION: ${hmEsc(trnVerLab(TRN.play,L))} ›</button>`:''}<button type="button" class="btn alt" data-trn="chg">CHANGE</button><button type="button" class="btn alt" data-trn="done">${TRN.from==='bk'?'BACK TO PLAYBOOK':'DONE'}</button>`;
 if(e.dataset.h!==h){e.dataset.h=h;e.innerHTML=h}}catch(x){quiet('trn:trnKeys',x)}}
const trnKeysWant=()=>{try{return !!(G&&G.trn&&(G.mode==='presnap'||G.mode==='trnw'||(G.dfo&&G.mode!=='live')))}catch(e){return false}};
{const a0=ctlApply;ctlApply=function(){try{ctlWant('trnk',trnKeysWant())}catch(e){quiet('trn:ctlApply',e)}return a0.apply(this,arguments)}}
/* FORMATION ›: the next version of the same concept, at the spot, the same defense; before the snap it changes right there */
function trnFormNext(){if(!G||!G.trn||G.dfo)return;const L=trnVers(TRN.play);if(L.length<2)return;
 TRN.play=L[(L.indexOf(TRN.play)+1)%L.length];trnSave();   /* the training play only: the BASIC card's formation (ofxPickSet) is left alone */
 if(G.mode==='presnap'){trnArm();try{ctlApply()}catch(e){quiet('trn:trnFormNext',e)}return}
 trnAgain(true)}
/* CHANGE: the setup layer over the game; BACK puts the choices back, RUN PLAYS lines up with them */
function trnChange(){if(!G||!G.trn)return;TRN.snap={play:TRN.play,def:TRN.def,vary:TRN.vary,spot:TRN.spot,flip:TRN.flip};TRN.over=true;TRN.view=null;trnOpen(TRN.from)}
function trnApply(){const sn=TRN.snap||{};TRN.over=false;TRN.snap=null;TRN.view=null;trnClose();trnSave();
 const adv=TRN.def!=='RND'&&!DEF_BASIC_IDS.includes(TRN.def)&&!(S&&S.dfx==='advanced');
 if(sn.flip!==TRN.flip||adv){if(TRN.flip)trnRestart();else n3Start(trnRestart);return}   /* FLIP SIDES, or a defense of the ADVANCED set: a new training game underneath */
 if(sn.vary!==TRN.vary){trnVaryOff(false);trnVaryOff(!TRN.vary)}
 trnAgain(false)}
function trnRestart(){trnBarOff();const back=TRN.prevS;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);try{ctrl.down=false;fx=[]}catch(e){quiet('trn:trnRestart',e)}
 G=null;EXH=null;S=back;TRN.prevS=null;try{resetSprites()}catch(e){quiet('trn:trnRestart',e)}trnGo()}
/* the way back: the same play's info screen in the PLAYBOOK (the list under it at the same scroll spot), the real league untouched */
function trnToBook(){const b=TRN.bk||{};try{openBook()}catch(e){try{renderHub()}catch(x){quiet('trn:trnToBook',x)}return}
 try{const s=document.querySelector('#book .bkscroll');if(s&&b.y)s.scrollTop=b.y}catch(e){quiet('trn:trnToBook',e)}
 try{PDW.full=true;if(b.k)pdwConcept(b.k);else{const i=S.plays.findIndex(p=>p.name===b.name);if(i>=0)pdwPlay(i);else PDW.full=false}}catch(e){quiet('trn:trnToBook',e)}}
/* MENU > EXIT TRAINING ROOM goes the same way as BACK TO PLAYBOOK when the training was started from the PLAYBOOK */
{const l0=xpLeave;xpLeave=function(){if(G&&G.trn&&TRN.from==='bk'){try{xpClose()}catch(e){quiet('trn:xpLeave',e)}trnLeave(false);return}return l0.apply(this,arguments)}}
/* a play picked on CALL A PLAY sticks for the next snaps (AGAIN re-arms TRN.play); RANDOM keeps the old way; CHECK swaps stay one snap */
try{document.getElementById('pcs').addEventListener('click',e=>{try{if(!G||!G.trn||G.dfo||!TRN.on)return;const b=e.target.closest&&e.target.closest('button');if(!b)return;
 let i=null;if(b.dataset.p!=null)i=+b.dataset.p;else if(b.dataset.a==='callit')i=PC.sel;
 if(i!=null&&S.plays[i]){TRN.play=S.plays[i].name;TRN.miss=false;trnSave();setTimeout(()=>{try{trnTop()}catch(x){quiet('trn:on click',x)}},0)}}catch(x){quiet('trn:on click',x)}},true)}catch(e){quiet('trn:start',e)}
