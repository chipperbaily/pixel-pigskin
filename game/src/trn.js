/* ---------- v4.13 TRAINING ROOM (bulletin #51, prompt claude/pixel-pigskin-prompt-training-room.md). src/trn.js
   Run single plays against a defense you pick: no clock, no score, no kicks, no drives, nothing saved, never online. Reached from EXHIBITION and HOW TO PLAY (one layer, #trno).
   SETUP: YOUR PLAY (your playbook, or SUGGESTED), THEIR DEFENSE (the BASIC 15 or RANDOM; COACH style also the advanced ones), VARY ON/OFF, SPOT, FLIP SIDES. Kept in pixelPigskin.trn.
   RUN: a throwaway league copy (S.sbx), team 0 vs team 1 at 5.0, your level. The start-from-a-situation code (st.js) puts the ball on the spot; FLIP SIDES runs DEFENSE ONLY (dfo.js) with
   the computer offense forced to YOUR PLAY. Every snap the defense is forced (DEFFORCE); VARY OFF also forces the look (no disguise), turns off the BASIC versions, cheats and blitz tells,
   so the alignment is the same each snap. After each play (p3.js endPlay hook) a bar: the tips, AGAIN / CHANGE / DONE; the ball goes back to the spot, 1st and 10.
   Hooks in other files (one line each): p3.js endPlay, p2.js setPresnap and the SITUATION banner, dfo.js dfoNext and dfoCalled. ---------- */
const TRN_K='pixelPigskin.trn';
const TRN={on:false,from:'ex',play:'SUG',def:'c3',vary:true,spot:'25',flip:false,n:0,cur:null,prevS:null,keep:null,last:null};
try{const o=JSON.parse(lsGet(TRN_K)||'null');if(o&&o.v===1){['play','def','spot'].forEach(k=>{if(typeof o[k]==='string')TRN[k]=o[k]});TRN.vary=o.vary!==false;TRN.flip=o.flip===true}}catch(e){}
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
const trnDefList=()=>{const adv=(typeof styCur==='function'&&styCur()==='coach');const b=DEF_BASIC_IDS.map(id=>DEFD.find(d=>d.id===id)).filter(Boolean);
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
  el.querySelectorAll('canvas[data-trnc]').forEach(cv=>{const p=book.find(x=>x.name===cv.dataset.trnc);if(p)try{thumb(cv,p)}catch(e){}});
  return}
 const cur=TRN.play==='SUG'?null:book.find(p=>p.name===TRN.play);
 el.innerHTML=`<div class="trnw"><div class="trnhd trntop"><div class="ttl"><h2 id="trnh">TRAINING ROOM</h2><small>PIXEL PIGSKIN</small></div><button type="button" class="hcb" data-trn="back">BACK</button></div>
<p class="trnn">Run any play against any defense. No clock, no score, nothing saved.</p>
${q(TRN.flip?'Their play (the computer runs it)':'Your play',`<div class="trnpk">${cur?'<canvas width="100" height="76" class="trnth" aria-hidden="true"></canvas>':''}<b>${cur?hmEsc(cur.name):'SUGGESTED'}</b><button type="button" class="btn alt" data-trn="pick">PICK FROM PLAYBOOK</button></div>`)}
${q(TRN.flip?'Your defense (you call it each snap; this is the first pick)':'Their defense',`<select id="trnD" aria-label="Defense"><option value="RND" ${TRN.def==='RND'?'selected':''}>RANDOM</option>${defs.map(d=>`<option value="${d.id}" ${TRN.def===d.id?'selected':''}>${hmEsc(d.name)}</option>`).join('')}</select>`)}
${q('Vary the defense?',`<div class="row trnr">${bt('vary',1,TRN.vary,'ON')}${bt('vary',0,!TRN.vary,'OFF')}</div>`,TRN.vary?'On: the defense shows different versions of its call.':'Off: the same look every time.')}
${q('Where on the field?',`<div class="row trnr">${Object.entries(TRN_SPOT).map(([k,s])=>bt('spot',k,TRN.spot===k,s.t)).join('')}</div>`)}
${q('Flip sides?',`<div class="row trnr">${bt('flip',0,!TRN.flip,'OFF')}${bt('flip',1,TRN.flip,'ON')}</div>`,TRN.flip?'On: you play defense, the computer runs the play above.':'Off: you run the play, the computer plays the defense.')}
<div class="abar"><button type="button" class="btn" data-trn="go">RUN PLAYS</button></div></div>`;
 document.body.appendChild(el);
 try{const cv=el.querySelector('canvas.trnth');if(cv&&cur)thumb(cv,cur)}catch(e){}
 el.querySelector('#trnD').addEventListener('change',e=>{TRN.def=e.target.value;trnSave()});
 try{el.querySelector('[data-trn="go"]').focus()}catch(e){}}
function trnClose(){try{const e=document.getElementById('trno');if(e)e.remove()}catch(e){}}
function trnClick(b){const a=b.dataset.trn,v=b.dataset.v;
 if(a==='open'){trnOpen(b.dataset.from||'ex');return}
 if(a==='back'){trnClose();return}
 if(a==='pick'){TRN.view='pick';trnOpen(TRN.from);return}
 if(a==='pickx'){TRN.view=null;trnOpen(TRN.from);return}
 if(a==='pl'){TRN.play=v;TRN.view=null;trnSave();trnOpen(TRN.from);return}
 if(a==='vary'){TRN.vary=v==='1';trnSave();trnOpen(TRN.from);return}
 if(a==='spot'){TRN.spot=v;trnSave();trnOpen(TRN.from);return}
 if(a==='flip'){TRN.flip=v==='1';trnSave();trnOpen(TRN.from);return}
 if(a==='go'){trnClose();trnGo();return}
 if(a==='again'){trnAgain();return}
 if(a==='change'){trnLeave(true);return}
 if(a==='done'){trnLeave(false);return}
 if(a==='info'){try{dciOpen(TRN.cur)}catch(e){}return}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-trn]');if(b){e.preventDefault();trnClick(b)}}catch(x){}});

/* ----- running ----- */
function trnVaryOff(on){   /* VARY OFF: no disguise (LOOKFORCE in trnArm), no BASIC versions, no cheats, no blitz tells; everything back on leaving */
 if(on&&!TRN.keep){TRN.keep={dv:Object.assign({},DEF_VAR),ck:CHEAT_K,tl:typeof TELL_ON!=='undefined'?TELL_ON:null};for(const k of Object.keys(DEF_VAR))delete DEF_VAR[k];CHEAT_K=0;try{TELL_ON=false}catch(e){}}
 else if(!on&&TRN.keep){Object.assign(DEF_VAR,TRN.keep.dv);CHEAT_K=TRN.keep.ck;try{if(TRN.keep.tl!==null)TELL_ON=TRN.keep.tl}catch(e){}TRN.keep=null}}
function trnGo(){if(OL.on)return;
 trnSave();TRN.prevS=S;TRN.n=0;TRN.last=null;
 let s;try{const L=lgMake('TRAINING','NFL');s=lgNew(L,0,true)}catch(e){return}
 const L=s.lg,t=L.teams[1];L.me=0;s.name=L.teams[0].name;s.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete s.ro;delete s.uni;s.names=nmRoster();
 s.sbx=1;s.qLen=90;s.flip=true;s.diff=(TRN.prevS&&TRN.prevS.diff)||XH.diff||5;s.dd=0;s.dfx=(TRN.prevS&&TRN.prevS.dfx)||'basic';
 if(TRN.def!=='RND'&&!DEF_BASIC_IDS.includes(TRN.def))s.dfx='advanced';
 S=s;resetSprites();TRN.on=true;trnVaryOff(!TRN.vary);trnForce();   /* the defense is picked when the play lines up, so it is forced before */
 EXH={o:{name:t.name,off:5,def:5,col:t.col,uni:lgUni(t),id:1},home:true,first:'me'};
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];
 if(TRN.flip){dfoStart(false);if(G)G.trn=1;return}
 SIT_GO=sitNorm({q:1,t:90,me:0,op:0,ball:'me',at:sp.at,down:1,togo:TRN.spot==='GL'?'G':10,to:{me:0,op:0}},90);
 startGame();if(G)G.trn=1}
const trnSub=()=>(TRN_SPOT[TRN.spot]||TRN_SPOT['25']).t+' · 1ST & '+(TRN.spot==='GL'?'GOAL':'10');
/* every snap: the defense call (and with VARY OFF its look), the play, the top line */
function trnForce(){const L=trnDefList();let id=TRN.def;if(id==='RND'){const d=L[Math.floor(Math.random()*L.length)];id=d?d.id:'c3'}TRN.cur=id;DEFFORCE=id;LOOKFORCE=TRN.vary?null:id}
function trnArm(){if(!G||!G.trn)return;
 if(!G.dfo&&TRN.play!=='SUG'){const i=S.plays.findIndex(p=>p.name===TRN.play);if(i>=0){try{cdSet(i);applyCall()}catch(e){}}}
 trnTop()}
function trnTop(){try{let e=document.getElementById('trnt');if(!G||!G.trn){if(e)e.remove();return}
 if(!e){e=document.createElement('div');e.id='trnt';(document.getElementById('app')||document.body).appendChild(e)}
 const pl=G.dfo?(TRN.play==='SUG'?'THEIR CALL':TRN.play):(TRN.play==='SUG'?'SUGGESTED':TRN.play);
 e.innerHTML=`TRAINING · ${hmEsc(pl)} vs ${G.dfo?'YOUR CALL':TRN.def==='RND'?'RANDOM':`<button type="button" class="trni" data-trn="info">${hmEsc(trnDefName(TRN.cur))}</button>`}`}catch(x){}}
/* FLIP SIDES: the spot before each snap (dfo.js dfoNext), and the computer offense forced to the chosen play (dfo.js dfoCalled) */
function trnDfoSpot(){TRN.cur=TRN.def==='RND'?null:TRN.def;if(TRN.def!=='RND'&&!G.dcLast)G.dcLast=TRN.def;   /* the setup's defense is the first pick on the CALL YOUR DEFENSE cards */
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];G.los=sp.at;G.down=1;G.fd=TRN.spot==='GL'?100:Math.min(100,sp.at+10);G.bd=0;G.clock=G.qLen*3;G.me=0;G.op=0;trnTop()}
function trnDfoCall(D){if(TRN.play==='SUG')return;const p=trnBook().find(q=>q.name===TRN.play);if(!p)return;
 if(p.run){D.act={type:'run',runPlay:true};D.cp=p}else{D.act={type:'pass',play:p.name};D.cp=p}
 G.flip=false;try{setRoutes();alignDef()}catch(e){}}
/* the play is over (p3.js endPlay, before any drive bookkeeping) */
function trnEnd(kind,x){const p=G.play;if(!p)return;
 const l=G.los;p.phase='done';for(const d of G.defs)d.lock=0;for(const o of G.ol)o.lock=0;
 const g=kind==='td'?Math.round(100-l):(kind==='incomplete'||kind==='int'||kind==='pick6')?0:Math.round((+x||l)-l);
 TRN.n++;TRN.last={kind,g,def:G.def&&G.def.id,look:G.look&&G.look.id};
 G.mode='trnw';try{updCtl()}catch(e){}
 const tips=trnTips(kind,g,p);trnBar(tips)}
function trnTips(kind,g,p){const d=G.def,lk=G.look,flip=!!G.dfo,out=[];
 const res=kind==='td'?'TOUCHDOWN':kind==='int'||kind==='pick6'?(flip?'YOU PICKED IT OFF':'INTERCEPTED'):kind==='sack'?(flip?'YOU GOT THE SACK':'SACKED'):kind==='incomplete'?'INCOMPLETE':kind==='fumble'?'FUMBLE':g>0?(flip?'THEY GAINED '+g:'GAIN OF '+g):g<0?'LOSS OF '+(-g):'NO GAIN';
 const dn=d?d.name:'THE DEFENSE';
 out.push(res+(TRN.def==='RND'&&!flip?'. THEY PLAYED '+dn+'.':'.'));
 if(lk&&d&&lk.id!==d.id)out.push(flip?`YOUR ${dn} SHOWED ${lk.name}.`:`THEY SHOWED ${lk.name}, PLAYED ${dn}.`);
 let why='';
 try{if(p.rob&&p.rob.on)why=flip?'Your robber jumped their first read.':'The robber jumped your first read. Look to #2.'}catch(e){}
 if(!why&&p.hotI!=null)why=flip?'They beat your blitz with the hot route.':'More rushers than blockers: the hot route was the answer.';
 if(!why){const n=(G.rush||[]).length;if(n>=6)why=(flip?'YOU SENT ':'BLITZ: ')+n+' RUSHERS.'}
 if(!why&&G.tl){why=G.tl.k==='B'?(flip?'Your walk-up was a bluff.':'The walk-up was a bluff.'):(flip?'Your walk-up was a real blitz.':'The walk-up was a real blitz.')}
 if(!why&&G.chk)why=G.chk==='S'?'A SAFETY CHEATED UP.':G.chk==='L'?'The linebackers crowded the line.':'A CORNER CHEATED INSIDE.';
 if(why)out.push(why);
 const soft=TRN_SOFT[trnCard(d)];if(soft)out.push(flip?'YOUR SOFT SPOT: '+soft:soft);
 return out.slice(0,3)}
function trnBar(tips){try{let e=document.getElementById('trnb');if(e)e.remove();e=document.createElement('div');e.id='trnb';e.setAttribute('role','status');
 e.innerHTML=`<div class="trnbt">${tips.map(t=>`<p>${hmEsc(t)}</p>`).join('')}</div><div class="row"><button type="button" class="btn" data-trn="again">AGAIN</button><button type="button" class="btn alt" data-trn="change">BACK TO TRAINING ROOM</button><button type="button" class="btn alt" data-trn="done">DONE</button></div>`;
 (document.getElementById('app')||document.body).appendChild(e);try{e.querySelector('[data-trn="again"]').focus()}catch(x){}}catch(x){}}
function trnBarOff(){try{const e=document.getElementById('trnb');if(e)e.remove()}catch(x){}}
function trnAgain(){if(!G||!G.trn)return;trnBarOff();G.play=null;G.kick=null;G.pat=false;G.rev=null;
 if(G.dfo){G.poss='opp';trnForce();trnDfoSpot();dfoUp();return}
 const sp=TRN_SPOT[TRN.spot]||TRN_SPOT['25'];G.los=sp.at;G.down=1;G.fd=TRN.spot==='GL'?100:Math.min(100,sp.at+10);G.bd=0;G.clock=G.qLen*4;G.half=false;G.me=0;G.op=0;G.poss='me';
 trnForce();setPresnap()}
function trnLeave(again){trnBarOff();TRN.on=false;const back=TRN.prevS;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);
 try{ctrl.down=false;fx=[]}catch(e){}G=null;EXH=null;S=back;TRN.prevS=null;try{resetSprites()}catch(e){}trnTop();
 if(TRN.from==='hp'){openHelp()}else{HOME.tab='ex';HOME.del=null;renderHome();show(UI.hm||!S?'menu':'xex')}
 if(again)trnOpen(TRN.from)}
/* the game was left another way (MENU > QUIT and the like): the forced defense and VARY OFF go, and the real league comes back */
function trnCleanup(){if(!TRN.on||(G&&G.trn))return;TRN.on=false;DEFFORCE=null;LOOKFORCE=null;trnVaryOff(false);trnBarOff();
 try{const e=document.getElementById('trnt');if(e)e.remove()}catch(x){}if(TRN.prevS!==null&&(!S||S.sbx)){S=TRN.prevS}TRN.prevS=null}
