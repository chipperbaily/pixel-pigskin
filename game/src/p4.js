/* ---------- v2.06 UI step 6 part A: the game screen's DOM parts ----------
   BANNER (#gh): team chips and scores, the clock box with a green dot (running) or hollow square (stopped), PAUSE, down and distance. ghUpdate() copies the state the old canvas HUD drew, once a frame, and touches the DOM only when a value changed.
   CORNER BUTTON (#bPlay): PLAYS before the snap (and after a touchdown), JUKE while a runner has the ball, BULLET while a pass is being aimed (then on the side away from the pulling hand, bul.js). It stands at the lower right, RUN (CASUAL) or CHECK above it (v6.22, #648: always there, before it changed sides with the ball).
   PLAYS SHEET (#gpl): that moment's choices. PAUSE SHEET (#gpz): RESUME, SETTINGS, HOW TO PLAY, LEAVE GAME; update() does not run while it is up (not for online games, which keep their own clock). */
const GPL={on:false,own:false},GPZ={on:false,v:'main'};
let GI={l:0,r:0,b:0},GEO={s:1,kb:1,Im:{t:0,r:0,b:0,l:0}};
const abPair=(a,b)=>{let x=abbr(a),y=abbr(b);if(x===y){const nk=s=>{const w=String(s||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().split(/\s+/);return(w[w.length-1]||'').slice(0,3)},x2=nk(a),y2=nk(b);if(x2&&y2&&x2!==y2){x=x2;y=y2}}return[x,y]};   /* v4.80 (#183 item 7): two teams from one city (TIMBER CROWS, TIMBER FOXES) show their nicknames (CRO, FOX), not TIM and TIM */
const abbr=n=>{const w=String(n||'').toUpperCase().replace(/[^A-Z0-9 ]/g,'').trim().split(/\s+/).filter(Boolean),a=w[0]||'';return(a.length<3?a+w.slice(1).join(''):a).slice(0,3)||'---'};
const qLbl=g=>g.ot?'OT':'Q'+clamp(Math.ceil((g.qLen*4-g.clock)/g.qLen+.0001)-(g.hold&&g.clock>0&&Math.abs(g.clock/g.qLen-Math.round(g.clock/g.qLen))<1e-6?1:0),1,4);
/* the corner button's rectangle in drawing coordinates (the field tips keep clear of it, see hnBoxes in hp.js) */
function hintArea(){const m=12;let L=m+GI.l,R=W-m-GI.r;const c=cbRect();if(c)R=Math.min(R,c.x0-m);
 /* v3.34: the FLAG button sits under the banner at the left */
 return{c:(L+R)/2,w:R-L}}
/* the small line under the called play's name: Trick play, what it beats, or CASUAL's plain words */
function ccSub(){return fnTrkOn()?(PEN.trk.run?'GRIDIRON run':'Trick play'):styShows('beatsLine')?ccBeats():styShows('plainWords')?(()=>{try{return casLine(ccPlay())}catch(e){return''}})():''}
function cbRect(){const cd=$('cc'),card=!!cd&&ctlWants('cc'),bp=$('bPlay');if(!GMD||!ctlWants('bPlay'))return null;const g=GEO,w=((card?CC_W:bp.classList.contains('cp')?CP_W:128))*g.kb/g.s,h=(54+(ctlWants('bRun')||ctlWants('bChk')?62:0)+(card?4+CC_H:0))*g.kb/g.s,m=8/g.s,yb=FT+258+(g.sp-g.Im.b)/g.s-m;
 return{x0:W-(g.Im.r/g.s+m)-w,x1:W-(g.Im.r/g.s+m),y0:yb-h,y1:yb}}
const GHC={};
function ghT(id,v){if(GHC[id]!==v){const pv=GHC[id];GHC[id]=v;const e=$(id);e.textContent=v;if(/^ghs[12]$/.test(id)&&pv!==undefined&&+v>+pv&&!RM()){try{e.animate([{transform:'scale(1.6)',filter:'brightness(2)'},{transform:'none',filter:'none'}],{duration:480,easing:'ease-out'})}catch(x){quiet('p4:ghT',x)}}}} /* v2.49: the banner score ticks up with a quick flash (none with reduced motion) */
function ghC(id,v){if(GHC['c'+id]!==v){GHC['c'+id]=v;$(id).className=v}}
/* v4.40 (bulletin #97): the strip under the scoreboard: your last snap against this defense (cleared when the other team has had the ball) and the THEY'RE EXPECTING line, in sentence case */
const hsCase=t=>{try{return sc(String(t))}catch(e){return String(t)}};
function hsStrip(){const e=document.getElementById('hstrip');if(!e)return;let r='',l='',sh=false;
 try{if(!styShows('lastCallStrip'))throw 0;   /* v4.57 (#135): the last-call strip is STANDARD and up */
  if(G&&!G.lv&&(G.mode==='presnap'||G.mode==='banner'&&!(G.bn&&G.bn.dl))&&G.rev){r=(G.rev.d?'Their last call: ':'Last play: ')+wdRev(G.rev.n)+(G.rev.l?' (showed '+G.rev.l+')':'');   /* play and defense names keep their capitals */sh=!!G.rev.l}
  if(G&&G.mode==='presnap'&&G.lh&&!G.lv&&!OL.on){const m=String(G.lh).match(/^THEY'RE EXPECTING (.+)$/);l=m&&S&&S.plays.some(q=>q.name===m[1])?"They're expecting "+m[1]:hsCase(G.lh)}}catch(x){quiet('p4:hsStrip',x)}
 const k=r+'|'+l;if(e.dataset.k===k)return;e.dataset.k=k;ctlWant('hstrip',!!(r||l));const a=e.querySelector('.hsr'),b=e.querySelector('.hsl');a.textContent=r;a.classList.toggle('sh',sh);b.textContent=l}
function ghH(id,v){if(GHC['h'+id]!==v){GHC['h'+id]=v;$(id).innerHTML=v}}
/* a narrow window (half a screen): the scoreboard's letters get smaller until both teams and their points stand clear of the clock; measured only when a text or the width changes. Where everything fits nothing changes */
function ghFit(){const e=$('gh'),L=e.querySelector('.bsc'),R=e.querySelector('.bdn'),k=[innerWidth,innerHeight,$('ghs1').textContent.length,$('ghs2').textContent.length,$('gha1').textContent,$('gha2').textContent,$('ghdd').textContent,!!$('bTo').offsetParent].join('|');if(GHC.fit===k||!L.clientWidth)return;GHC.fit=k;e.style.removeProperty('--k');
 const k0=parseFloat(getComputedStyle(e).getPropertyValue('--k'))||1;for(let q=1;q>.55;q-=.05){if(q<1)e.style.setProperty('--k',(k0*q).toFixed(3));if(L.scrollWidth<=L.clientWidth+1&&R.scrollWidth<=R.clientWidth+1&&$('ghdd').getBoundingClientRect().left>=Math.max($('ghck').getBoundingClientRect().right,$('bTo').getBoundingClientRect().right)-1)break}}   /* v6.91: the down box sits at the right end, so what sticks out of it lies over the clock and scrollWidth doesn't tell */
function ghUpdate(){
 const G=hlBoardG();   /* v4.53 (#126 8): a highlight shows its own clock, score and down */
 if(!GMD||!G||!S)return;
 const c=Math.ceil(G.clock),rem=G.ot||G.half?G.clock:Math.max(0,G.clock-G.qLen*2),u=rem<=30?2:rem<=120?1:0;
 const run=G.mode==='live'&&!G.pat&&!G.hold&&!G.dfo&&G.clock>0&&!gpFrozen();
 let dd,cls='dd';
 if(G.mode==='half')dd='HALFTIME';   /* v6.76 (#913, 9): no down of the last play over the board */
 else if(G.dfo)dd=G.dfo.n&&G.mode!=='banner'?dfoDD():'THEIR BALL';
 else if((()=>{const t=document.getElementById('toask');return!!(t&&t.classList.contains('on'))})())dd='THEIR BALL';   /* v4.40 (#98 1): the timeouts question is about their drive: no stale down of yours */
 else if(G.poss==='opp'){if(G.online&&G.down){dd=G.pat?'TWO-POINT TRY':'THEIR '+ORD[Math.min(G.down,4)-1]+' & '+togo();if(!G.pat&&G.down>=4)cls='dd hot'}else dd='THEIR BALL'} /* t4: online, the defense banner carries the down and distance too */
 else if(G.mode==='kickoff'){dd='KICKOFF'}
 else if(G.mode==='patchoice'||(G.mode==='banner'&&G.bn&&/^TOUCHDOWN/.test(G.bn.t||''))){dd='TOUCHDOWN';cls='dd td'}
 else if((G.mode==='kickaim'&&G.ka&&G.ka.type==='xp')||(G.mode==='kick'&&G.kick&&G.kick.type==='xp'))dd='EXTRA POINT'; /* v3.37: the chip names the kick try */
 else if(G.mode==='kickaim'&&G.ka&&G.ka.pen)dd={fg:'FIELD GOAL',punt:'PUNT',puntret:'PUNT RETURN'}[G.ka.type]||'KICK';   /* v5.78 (#460): STADIUM's kicks on the 3D field */
 else if(G.pat)dd='TWO-POINT TRY';
 else if(!G.sn&&G.mode!=='presnap'&&G.mode!=='live'&&!G.online&&!OL.on)dd='KICKOFF'; /* v2.46: until the first snap; v3.37: but once the ball is set for a scrimmage play it shows down and distance */
 else{dd=ORD[Math.min(G.down,4)-1]+' & '+togo(G);if(G.down>=4)cls='dd hot'}
 {const ab=abPair(S.name,G.opp.name);ghT('gha1',(G.exh?'':lgRkT(S.lg&&S.lg.me))+ab[0]);ghT('gha2',(G.exh?'':lgRkT(G.opp.id))+ab[1])}ghT('ghs1',''+G.me);ghT('ghs2',''+(G.op+drvPts()));   /* v5.02 (#215 4): THEIR DRIVE's points show on the scoreboard as the panel shows them (the engine adds them when it goes on) */
 const k1=RUNU&&RUNU.g===G?RUNU.me.jersey.main:myC().c,k2=RUNU&&RUNU.g===G?RUNU.opp.jersey.main:G.oc.c; /* v2.46: the chips follow the jerseys worn */if(GHC.k1!==k1){GHC.k1=k1;$('ghc1').style.background=k1}if(GHC.k2!==k2){GHC.k2=k2;$('ghc2').style.background=k2}
 const hd=!G.dfo&&halfDue(),ql=hd?'Q2':qLbl(G),qn=/^Q[1-4]$/.test(ql)?+ql[1]:0,cq=hd?0:qn?Math.ceil(Math.max(0,G.clock-(4-qn)*G.qLen)):c; /* v2.13: the banner clock is the time left IN THE QUARTER (the game clock G.clock still counts the whole game; OT shows its own clock) */
 {const sh=!!G.to&&toIsOn()&&!G.ot&&!G.online&&!OL.on,pips=n=>[0,1,2].map(i=>`<b class="${i<n?'':'x'}"></b>`).join(''); /* v2.40: timeouts left, as marks under each team's name */
  ghH('ghto1',sh?pips(G.to.me):'');ghH('ghto2',sh?pips(G.to.op):'');$('ghto1').title=sh?G.to.me+' timeouts left':'';$('ghto2').title=sh?G.to.op+' timeouts left':'';
  ghC('bTo','bt tcp');ctlWant('bTo',toCan(false)&&toTl()<=120&&(qn===2||qn===4))} /* v2.46: only in the last 2 minutes of Q2 and Q4 */
 ghT('ghq',G.dfo?'POSS':ql);ghT('ght',G.dfo?G.dfo.n+'/'+G.dfo.N:Math.floor(cq/60)+':'+String(cq%60).padStart(2,'0')); /* v2.58: DEFENSE ONLY shows the possession number */
 ghC('ghdot','dot'+(run?'':' off'));$('ghdot').title=run?'Clock running':'Clock stopped';
 ghC('ghck','bck u'+u);ghC('gh','gh u'+u);ghT('ghdd',dd);ghC('ghdd',cls);ghFit();
 /* the corner button */
 let m='',lab='';const p=G.play;
 if(G.dfo){m='';lab=''}
 else if(G.mode==='presnap'||G.mode==='patchoice'||G.mode==='kickoff'){m='plays';lab='PLAY CALL'}   /* v4.75 (#157): one name in every situation (the sheet is CALL A PLAY) */   /* v3.22: the corner button is back (CALL PLAY opens the call sheet); the small tag above it names the call */
 else if(G.mode==='live'&&p&&p.runner){m='juke';lab='JUKE'}
 else if(G.mode==='live'&&p&&p.phase==='back'&&p.type==='pass'&&!p.dr){m='bullet';lab='BULLET'}   /* v6.29 (#677): in every style, always this word; it lights up when it is on (bul.js) */
 ghC('bMenu','bt mn');ctlWant('bMenu',!(G.mode==='live'||G.mode==='kick'||(G.lv&&!(OL.on&&!olPlaying()))));pzHdr();   /* v5.18 (#261 D): online, MENU stays while you wait for the other phone (only a running play hides it) */   /* v4.28: while MENU / SETTINGS is open no game button (CHECK, REPLAY, FEEDBACK, PLAYS) shows through */ /* v2.34: MENU is out of the banner's way from the snap until the play is over, and while the defense phone watches a live play */
 const b=$('bPlay'),pn=m==='plays'?ccName():'';   /* v3.59: the called play's name sits on the button itself (no SUGGESTED box over the players) */
 const bs=pn?ccSub():'';   /* v4.91 (#206 A): CASUAL gets the plain line */   /* v4.57 (#135): CASUAL shows the play's name only */ghH('bPlay',pn?`<span class="bpt">${lab}</span><span class="bpn">${hmEsc(pn)}</span>${bs?`<span class="bpb">${hmEsc(bs)}</span>`:''}`:hmEsc(lab));   /* v4.39 (owner): the play's "beats ..." line under its name, when it fits (bpFit drops it) */ghC('bPlay','bt p big r'+(lab==='CALL PLAY'||pn?' cp':'')+(pn?' nm':'')+(m==='bullet'?BLT.cls():''));ctlWant('bPlay',!!m);b.dataset.m=m;if(pn)bpFit(b);
 if(m==='bullet')b.setAttribute('aria-pressed',String(BLT.on()));else b.removeAttribute('aria-pressed');
 ccUpdate();try{recFlagUi()}catch(e){quiet('p4:ghUpdate',e)}try{ckDraw()}catch(e){quiet('p4:ghUpdate',e)}try{motBtn()}catch(e){quiet('p4:ghUpdate',e)}try{rplDraw()}catch(e){quiet('p4:ghUpdate',e)}}   /* v4.49: MOTION (mot-ui.js) */   /* v4.14: the REPLAY chip */   /* v4.09: CHECK */
/* PLAYS sheet */
/* v2.46: the [x] key hints show on a keyboard device, and on a touch screen only after a key has been pressed in this session */
let KEYUSED=false;const keyOn=()=>{try{if(GP.last)return false}catch(e){}return KEYUSED};   /* v6.99 (#926 part 33): no key letters while the controller is in use */   /* v3.60: key hints only after a key press, never on touch (a touch or a mouse click hides them again) */
try{addEventListener('pointerdown',e=>{if(e.pointerType==='touch')KEYUSED=false},true)}catch(e){quiet('p4:start',e)}const kh=k=>keyOn()?' ['+k+']':'';
/* v4.54 (#127 idea): before 4th down, the last seconds of a half mark FIELD GOAL as SUGGESTED too (like 4th down in Q4).
   End of the 1st half: 10 s or less and in range. End of the game: 10 s or less, in range, tied or down by 1 to 3. */
function lateFgSug(lk){try{if(!lk||!fgInRange()||(typeof dlFgOk==='function'&&dlFgOk()===false))return null;const h=G.qLen*2,left=lk==='half'?G.clock-h:G.clock,d=G.op-G.me;
 if(left>10)return null;if(lk==='half'||d>=0&&d<=3)return'fg'}catch(e){quiet('p4:lateFgSug',e)}return null}
function gpItems(){const a=[];if(!G)return a;
 if(G.mode==='presnap'){const d4=G.down===4,lk=lateKick(),fs=d4?fourthSug():lateFgSug(lk),SG=' - SUGGESTED';   /* v3.41: 4TH-DOWN HELP marks one choice */
  const tdo=!!(G.daily&&!G.daily.done&&G.daily.c.k==='RZ');   /* v6.67 (#892, 1): DAILY's RED ZONE counts a touchdown only: no kicks there */
  if(d4&&!tdo){if(G.los>=50&&!penPuntOk()){a.push(['PUNT DEEP'+(fs==='punt'?SG:'')+kh('K'),()=>INP.call('punt'),fs==='punt'?1:0,0]);a.push(['PUNT SHORT',()=>INP.call('short'),0,0])}else a.push(['PUNT'+(fs==='punt'?SG:'')+kh('K'),()=>INP.call('punt'),fs==='punt'?1:0,0])} /* v3.27: past midfield there are two punts */
  if((d4||lk)&&!tdo&&fgInRange())a.push(['FIELD GOAL '+Math.round(fgDist())+' YD - '+Math.round(kMake(fgDist(),RO().k.acc,RO().k.rng,false,windAl())*20)*5+'%'+(fs==='fg'?SG:'')+kh('F'),()=>INP.call('fg'),fs==='fg'?1:0,0]); /* v3.27: only inside the kicker's range; the % is a good kick (kMake), rounded to 5 */
  if(d4&&!tdo&&fgInRange())a.push(['FAKE',()=>INP.call('fake'),0,0]); /* v3.28: one live snap from the kick formation */
  const kOK=!d4&&typeof kneelOK==='function'&&kneelOK(),kSug=kOK&&kneelSug();   /* v4.55 (#127 / #130): KNEEL when leading late (kn.js) */
  if(kOK)a.push(['KNEEL'+(kSug?SG:''),()=>INP.call('kneel'),kSug?1:0,1]);
  const gr=fs==='go'&&(togo()<=1||!!G.rn),gp=fs==='go'&&!gr,nf=fs!=='fg'&&!kSug;if(G.rn||rbBack())a.push([(d4?'GO FOR IT: RUN':'RUN')+(gr?SG:'')+kh('R'),()=>INP.snap('run'),(!d4&&nf)||gr,1]);   /* v3.62: no plain run with a wide RB */if(!G.rn)a.push([(d4?'GO FOR IT: PASS':'PASS')+(gp?SG:'')+kh('P'),()=>INP.snap('pass'),(!d4&&nf)||gp,1]);
  a.push(['PLAY CALL'+(keyOn()?': '+callName()+' [C]':(()=>{try{return GP.last}catch(e){return 0}})()?': '+callName():''),openCalls,0,0]);
  if(d4&&!OL.on&&!G.dfo&&styShows('simpleFourth')){   /* v4.73 (#155): CASUAL 4th down = two choices, GO FOR IT and the suggested kick (FIELD GOAL, else PUNT); the rest from STANDARD up */
   const fg=a.find(x=>/^FIELD GOAL/.test(x[0])),pu=a.find(x=>/^PUNT( DEEP)?(\b| -|\s\[|$)/.test(x[0])&&!/SHORT/.test(x[0])),kk=fs==='punt'?(pu||fg):(fg||pu);
   const go=['GO FOR IT'+(fs==='go'?SG:'')+kh(G.rn?'R':'P'),()=>INP.snap(G.rn?'run':'pass'),fs==='go'?1:0,1];
   a.length=0;a.push(go);if(kk){kk[2]=fs==='go'?0:1;kk[3]=1;a.push(kk)}}
  if(OL.on&&OL.wd)a.forEach((x,i)=>{if(i<a.length-1)x[0]=x[0].replace(/ \[[A-Z]\]$/,'')+' - LOCKED'})} /* t2: early on the field, the snap and the kicks wait for the defense's pick; CALL A PLAY stays open */
 else if(G.mode==='kickoff'){a.push(['KICK DEEP'+kh('1'),kickDeep,1,0]);a.push(['ONSIDE KICK'+kh('2'),kickOnside,0,0])}
 else if(G.mode==='patchoice'){a.push(['KICK XP +1'+kh('1'),()=>INP.call('xp'),1,0]);a.push(['GO FOR 2'+kh('2'),()=>INP.call('two'),0,0])}
 return a}
/* v3.27: under the kick sheet: the wind in one line, and the kicker's range when the field goal is out of it (no button then). 11 px or more. */
function gpNote(){if(!styShows('kickNotes'))return'';   /* v4.76 (#170): CASUAL: no kicker range / wind lines */
 if(G&&G.mode==='kickoff')return`<div class="gpn">ONSIDE RECOVERY ${Math.round(onsideP()*100)}% - ${onsideExp()?'THEY EXPECT IT':'A SURPRISE'}</div>`;if(!G||(G.mode!=='presnap'&&G.mode!=='patchoice'))return'';const w=windTxt(),out=G.mode==='presnap'&&(G.down===4||lateKick())&&!fgInRange();
 return(out?`<div class="gpn">KICKER RANGE ${Math.floor(kRange())} YD</div>`:'')+(w?`<div class="gpn">${hmEsc(w)}</div>`:'')}
let GPI=[];
function gpOpen(){if(GPL.on||GPZ.on||!G||!GMD||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 GPI=gpItems();if(!GPI.length)return;
 noticeClear();   /* v6.67 (#892): the scouting line lay over the last button */const lab=G.mode==='patchoice'?'Extra point or two?':G.mode==='kickoff'?'KICKOFF':'CALL A PLAY',e=$('gpl');   /* v4.76 (#170): the sheet's title matches CALL A PLAY */
 const bt=(x,i)=>`<button class="bt ${x[2]?'p':''}" data-gp="${i}">${hmEsc(x[0])}</button>`;
 const g2=GPI.map((x,i)=>x[3]?bt(x,i):'').join(''),one=GPI.map((x,i)=>x[3]?'':bt(x,i)).join('');
 const nt=gpNote();e.innerHTML=`<div class="shp" role="dialog" aria-label="${lab}"><div class="lab">${lab}</div>${g2?`<div class="g2">${g2}</div>`:''}${one}${nt}</div>`;
 GPL.on=true;GPL.own=true;e.classList.add('on')}
/* v5.88 (#555 1): the tap that opened the sheet also sends a click, and it lands on whatever stands under the finger (ONSIDE KICK, GO FOR 2). A click counts only after a new press; a key press (detail 0) always does */
addEventListener('pointerdown',()=>{GPL.own=false},true);
addEventListener('click',e=>{if(GPL.on&&GPL.own&&e.detail&&e.target.closest&&e.target.closest('#gpl')){e.preventDefault();e.stopPropagation()}},true);
function gpClose(){if(!GPL.on)return;GPL.on=false;TAP_T=performance.now();const e=$('gpl');e.classList.remove('on');e.innerHTML=''}
$('gpl').addEventListener('click',e=>{if(e.target===$('gpl')){gpClose();return}
 const b=e.target.closest&&e.target.closest('[data-gp]');if(!b)return;const it=GPI[+b.dataset.gp];gpClose();if(it)it[1]()});
/* the corner button */
$('bPlay').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const m=$('bPlay').dataset.m;
 if(m==='juke')INP.juke();else if(m==='bullet'&&!THR.press())INP.bullet()});
/* v2.07: PLAYS opens CALL A PLAY itself; only a kicking situation (4th down, a field goal in the last 30 s of a half, or the choice after a touchdown) opens the small sheet */
const fgInRange=()=>fgDist()<=kRange();
function gpKick(){return!!G&&(G.mode==='patchoice'||G.mode==='kickoff'||(G.mode==='presnap'&&(G.down===4||(!!lateKick()&&fgInRange()))))}
function gpTap(){if(GPL.on||GPZ.on||!G||!GMD||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 if(gpKick())gpOpen();else if(G.mode==='presnap')openCalls()}
$('bPlay').addEventListener('click',()=>{if($('bPlay').dataset.m==='plays')gpTap()});
/* ---------- v3.22: THE CALL TAG (v3.18 had a big card with a thumbnail and two buttons; the owner: "too big"). The corner button is back (CALL PLAY, #bPlay). Above it a small two-line tag names the call: SUGGESTED / YOUR PICK / RANDOM (+ FLIPPED) and the play's name. The default call is still suggestion 1 (cdSrc / cdIdx); RANDOM and FLIP live on the call sheet. Drawn from the game state, rebuilt only when what it shows changes. ---------- */
const CC_W=190,CC_H=40,CP_W=150;let CCK='';
const ccOn=()=>!!G&&G.mode==='presnap'&&!G.dfo&&!G.lv&&cdSrc()!==null;   /* v3.46: the suggested play name stays visible in the last seconds too (CALL A PLAY is on the PLAYS sheet) */
/* v3.59: the play name for the CALL PLAY button, in title case ("Curl Comeback"); none on the 4th-down PLAYS button unless a play is called */
/* v5.93 (#604 c): after CHECK, RUN the button names the run that will be played (pc.js: DIVE), not the pass it was */
const ccPlay=()=>{const i=cdIdx();return G&&G.ckRun&&G.mode==='presnap'&&NFLC.find(q=>q.name==='DIVE')||(i>=0?S.plays[i]:null)};
function ccName(){try{if(!ccOn())return'';const p=ccPlay();return p?plTitle(p.name)+(G.flip?' (flipped)':''):''}catch(e){return''}}
function bpFit(b){try{const n=b.querySelector('.bpn');if(!n)return;let z=13;n.style.fontSize=z+'px';while(z>10&&n.scrollHeight>n.clientHeight+1){z--;n.style.fontSize=z+'px'}
 const x=b.querySelector('.bpb');if(x){x.hidden=false;const kids=[...b.children].reduce((a,c)=>a+c.getBoundingClientRect().height,0);if(kids>b.clientHeight-2||x.scrollWidth>x.clientWidth+1||n.scrollHeight>n.clientHeight+1)x.hidden=true}}catch(e){quiet('p4:bpFit',e)}}   /* v4.39: the beats line only when the button has room for it */
/* v4.39 (owner): "if space on screen, show in the call button, under the play name, the 'beats x' line for that play, like suggested shows": the part of the play's one line from "beats" / "vs" on */
function ccBeats(){try{const p=ccPlay();if(!p)return'';const b=playBeats(p);return b?'Beats '+b:''}   /* v5.04 (#200): the play's own playBeats (pd.js) */catch(e){return''}}
function ccUpdate(){const el=$('cc');if(!el)return;
 if(true){ctlWant('cc',false);CCK='';return}   /* v4.84 (#196): the call card stays off (ctl.js) */
 const i=cdIdx(),src=cdSrc(),p=i>=0?S.plays[i]:null,fl=!!G.flip;
 const k=[src,i,p?p.name:'',fl].join('|');if(k===CCK)return;CCK=k;
 el.className='cc r';
 el.innerHTML=`<div class="ccl">${src==='SUG'?'SUGGESTED':src==='PICK'?'YOUR PICK':'RANDOM'}${fl?' - FLIPPED':''}</div><b class="ccn">${p?hmEsc(p.name):'?'}</b>`}
/* v2.40 TIMEOUTS. G.to = {me,op} left this half (3 each, back to 3 at halftime; an old snapshot resumes with 3). The setting (hp.js, TIMEOUTS ON/OFF) is read live. Not in online games, not in overtime.
   You call one before a snap: MENU sheet (TIMEOUT, n LEFT) any time, or the chip by the clock in the last 2 minutes of a half. It stops the clock: the run-off after your last play (G.ro, p3.js) is given back. */
/* v3.90 stage 3: toLeft and toTl (timeouts left, seconds left in the half) are in eng.js */
function toCan(menu){return!!G&&!G.dfo&&G.mode==='presnap'&&!G.pat&&!G.toUsed&&toLeft()>0&&G.clock>0&&!GPL.on&&!PC.on&&!XP.on&&!HP.on&&!TURN.on&&!DS.on&&(!!menu||!GPZ.on)&&!document.querySelector('#app .screen.on:not(#pzs)')}
function doTimeout(){if(!toCan(true))return false;   /* v3.90 stage 3: the screen's guard (no sheet or screen up) here; the timeout itself is the engine's (eng.js engTimeout) */
 if(!engTimeout())return false;updCtl();   /* v5.61 (#410): one a stoppage; the button goes until the next pre-snap */
 try{pop('TIMEOUT · '+G.to.me+' LEFT',G.los,12,'#ffd400');sfx('catch')}catch(e){quiet('p4:doTimeout',e)}
 try{moment('TOAST','Timeout: '+G.to.me+' left this half')}catch(e){quiet('p4:doTimeout',e)}   /* v4.53 (#126 10): a clear note too (the field word was easy to miss) */
 gsWrite();return true}
$('bTo').addEventListener('click',()=>{$('bTo').blur();doTimeout()});
/* v6.93: a mouse click on CHECK or PLAY CALL leaves no ring on the button: Space pressed CHECK again and never snapped. A press by keys (detail 0) keeps its ring */
document.addEventListener('click',e=>{const b=e.detail&&e.target.closest&&e.target.closest('#bChk,#bPlay,#ckm button');if(b)b.blur()});
/* v2.40 HIT EFFECTS. A tackled player (runner, sacked QB, returner) flashes white for 3 drawn frames and the field shakes 2 px for about 120 ms. Off with the setting or when the system asks for reduced motion. Art and game state are untouched. */
const HIT={sh:0,last:''};
const hitOn=()=>{try{return hxIsOn()&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}};
function hitGo(e){if(!e||!G)return;const sk=e===G.qb&&!!G.play&&G.play.phase==='back';try{const k=cmHitSize(e,sk);sndHit(k,e.x);if(k>HITSTOP_MIN||sk)sndHitStop()}catch(x){quiet('p4:hitGo',x)}   /* v4.18: the hit sound by size and the hit-stop (snd.js) */
 if(!hitOn())return;e.hit=3;try{cmHit(e,sk)}catch(x){HIT.sh=.12}}   /* v4.16: the shake scales with the hit (cm.js) */
function hitTint(b){if(b.wt)return b.wt;const c=document.createElement('canvas');c.width=b.c.width;c.height=b.c.height;const g=c.getContext('2d');g.drawImage(b.c,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return b.wt=c}
function hitShake(dt){let v='';
 if(HIT.sh>0){HIT.sh-=dt;if(HIT.sh>0&&hitOn()){const a=HIT.amp||2,k=HIT.t0?Math.max(.25,HIT.sh/HIT.t0):1;v=((Math.floor(HIT.sh/.03)%2?1:-1)*a*k).toFixed(1)+'px 0px'}else HIT.sh=0}
 if(v!==HIT.last){HIT.last=v;for(const id of['cbg','c','cfg','ctp'])$(id).style.translate=v}}
/* PAUSE */
const gpFrozen=()=>GPZ.on&&!(G&&(G.online||OL.on)); /* an online game keeps running: the other player does not wait */
/* v5.78 (#470): a compact panel: PAUSED and the level, the score and the clock, RESUME as the one yellow button, and the way out apart from the rest. Every game's MENU is this one */
function pzScore(){try{return`<div class="pzs1"><span>${hmEsc(String(S.name||'YOU'))} <b>${G.me|0}</b></span><span>${hmEsc(String(G.opp&&G.opp.name||'THEM'))} <b>${(G.op|0)+drvPts()}</b></span><span class="pzck">${hmEsc(xpQ(G))}</span></div>`}catch(e){return''}}
function pzDraw(){$('gpz').innerHTML=GMN.html()}   /* v5.93 (#587 3): the sheet is gmn.js */
function pzHdr(){try{document.body.classList.toggle('pzon',!!GPZ.on);const mb=$('bMenu'),t=GPZ.on?'BACK':'MENU';if(mb&&mb.textContent!==t){mb.textContent=t;mb.setAttribute('aria-label',GPZ.on?'Back':'Menu')}}catch(x){quiet('p4:pzHdr',x)}}
function pzOpen(){pzUnder();if(GPZ.on||!G||!GMD||DS.on||TURN.on||XP.on||HP.on||PC.on||document.querySelector('#app .screen.on'))return;
 gpClose();ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null;ctrl.dir=0; /* a finger that was down is let go */
 GPZ.on=true;GPZ.v='main';pzDraw();$('gpz').classList.add('on');pzHdr();try{$('gpz').querySelector('[data-pz=resume]').focus()}catch(x){quiet('p4:pzOpen',x)}}
/* v5.92 (#575): MENU opens over PLAY CALL (it closes) and over CALL YOUR DEFENSE (it waits and comes back as it was, with its picked card) */
function pzUnder(){try{if(GPZ.on||!G)return;if(PC.on)closeCalls();else if(DC.on&&UI.scr==='dcs'){const e=$('dcs');const f=document.activeElement;GPZ.dc={y:e.scrollTop,g:G,f:f&&e.contains(f)?f:null};show(null)}}catch(x){quiet('p4:pzUnder',x)}}
function pzOver(){const d=GPZ.dc;GPZ.dc=null;try{if(d&&DC.on&&d.g===G&&G){show('dcs');$('dcs').scrollTop=d.y;const f=d.f&&d.f.isConnected?d.f:DCN.first($('dcs'));if(f)f.focus({preventScroll:true})}}catch(x){quiet('p4:pzOver',x)}}
/* their drive waits while MENU is open: run fn now, or as soon as MENU closes */
function pzWait(fn){if(gpFrozen())setTimeout(()=>pzWait(fn),150);else fn()}
function pzSetClose(){scrOvHide('pzs');GPZ.v='main'}   /* v4.89 (#205) */
function pzClose(){if(!GPZ.on)return;pzSetClose();GPZ.on=false;GPZ.off=0;const e=$('gpz');e.classList.remove('on');e.innerHTML='';pzHdr();pzOver()}
/* v6.37 (#691): a game with a friend goes on under MENU. When my turn to call a defense comes, the question waits under MENU (its line there says that the clock runs) and RESUME shows it; any other screen closes MENU. Both used to lie on top of it, and MENU came back afterwards */
{const a0=dcAsk;dcAsk=function(){const r=a0.apply(this,arguments);try{if(GPZ.on&&DC.on&&UI.scr==='dcs'){GPZ.dc={y:0,g:G,f:null};show(null);if(GPZ.v==='main'){pzDraw();$('gpz').querySelector('[data-pz=resume]').focus()}}}catch(x){quiet('p4:dcAsk',x)}return r}}
{const s0=show;show=function(id){try{if(id&&id!=='dcs'&&GPZ.on&&(OL.on||G&&G.online)){GPZ.dc=null;pzClose()}}catch(x){quiet('p4:show',x)}return s0.apply(this,arguments)}}
function pzEsc(){if(GPZ.v==='set')pzSetClose();else pzClose()}
/* MENU > SETTINGS: the same pages as HOME > SETTINGS (stp.js) */
function pzSetDraw(){const e=$('pzs');if(!e)return;const g=e.querySelector('.sggr'),y=g?g.scrollTop:0;e.innerHTML=STP.html(GPZ.st||'play',true);const n=e.querySelector('.sggr');if(n)n.scrollTop=y}
function pzSet(){let e=$('pzs');
 if(!e){e=scrOvMake('pzs');   /* v4.89 (#205) */
  for(const ev of['keydown','keyup'])e.addEventListener(ev,x=>{x.stopPropagation();if(ev==='keydown'&&x.key==='Escape'){x.preventDefault();if(!STP.back())pzSetClose()}});
  e.addEventListener('click',x=>{const tb=x.target.closest&&x.target.closest('[data-setc]');if(tb){STP.pg();GPZ.st=tb.dataset.setc;pzSetDraw();return}if(x.target===e||(x.target.closest&&x.target.closest('[data-pz=back]')))pzSetClose()})}
 pzSetDraw(); /* v2.96: while an online room is live the report can be sent from here (it opens over this panel and leaves the room alone) */
 GPZ.v='set';scrOvShow('pzs');try{e.focus()}catch(x){quiet('p4:pzSet',x)}}
$('gpz').addEventListener('click',e=>{if(e.target===$('gpz')){pzClose();return}
 const b=e.target.closest&&e.target.closest('[data-pz]');if(!b)return;const a=b.dataset.pz;
 if(a.startsWith('fl:'))recFlagPick(a.slice(3));else if(a==='resume')pzClose();else if(a==='to'){pzClose();doTimeout()}else if(a==='tune'){pzClose();PRC.tune()}else if(a==='rpl')GMN.replay();else if(a==='xpl')XPL.open();else if(a==='set')pzSet();else if(a==='help')hpOpen(true);else if(a==='leave')xpOpen(true)});
$('bMenu').addEventListener('click',()=>{$('bMenu').blur();if(GPZ.on){pzEsc();return}pzOpen()});   /* v4.28: while MENU or SETTINGS is open it reads BACK: one step back */ /* v2.34: MENU (was the PAUSE icon): the same sheet */
/* portrait turn-sideways prompt: EXIT does what LEAVE GAME does (the same confirm panel; it is shown in place of the prompt and the prompt comes back after KEEP PLAYING) */
/* v4.69 (#153): PLAY UPRIGHT removed (the v2.46 button turned on UPRIGHT PLAY) */
$('tExit').addEventListener('click',()=>{if(DS.on){closeDesigner();return}if(!G){renderHub();return}
 if(XP.on)return;const t=$('turn');t.classList.add('xo');TURN.xp=true;xpOpen(true);if(!XP.on){TURN.xp=false;t.classList.remove('xo')}});
function turnXpEnd(){if(!TURN.xp)return;TURN.xp=false;$('turn').classList.remove('xo')}

/* v1.75: safe areas. A hidden probe element reads the phone's env(safe-area-inset-*); setInsets({t,r,b,l}) overrides it for tests (null clears).
   The game box gets a margin of max(8px, inset+4px) per side. In the CSS rotation the phone's insets are mapped to the game's sides:
   ROT 1 (rotate 90deg): game top = phone right, right = bottom, bottom = left, left = top. ROT -1: top = left, right = top, bottom = right, left = bottom. */
let INS_OVR=null;
function insets(){if(INS_OVR)return INS_OVR;
 try{const c=getComputedStyle($('saProbe')),f=k=>Math.max(0,parseFloat(c[k])||0);return{t:f('paddingTop'),r:f('paddingRight'),b:f('paddingBottom'),l:f('paddingLeft')}}catch(e){return{t:0,r:0,b:0,l:0}}}
function setInsets(o){INS_OVR=o?{t:Math.max(0,+o.t||0),r:Math.max(0,+o.r||0),b:Math.max(0,+o.b||0),l:Math.max(0,+o.l||0)}:null;fit()}
/* v3.53 TABLETS (shortest side 700 px or more; owner, Dec 11, 2026: "don't crowd it to the edges, make it comfortable"): a solid top band the system can blur
   (iPadOS 26 draws its own blurred edge over home-screen apps and Safari) = the safe-area top + 24 px, at least 44 px; and 28 px more on the left, right and bottom.
   They go through the same insets every screen already respects (--pt --pr --pb --pl, the game banner, the corner buttons). The field keeps its size: on a tablet it is
   limited by the width, so the band and the bottom margin come out of the letterbox. Phones: unchanged. */
const TAB_BAND=24,TAB_BAND_MIN=44,TAB_M=28;
function tabPad(I){if(Math.min(innerWidth,innerHeight)<700)return I;return{t:Math.max(TAB_BAND_MIN,I.t+TAB_BAND),r:I.r+TAB_M,b:I.b+TAB_M,l:I.l+TAB_M}}
const CORNER=14,TOPM=8;   /* v5.92 (#587): on a phone the top buttons keep TOPM px from the edge: iOS keeps touches that start right at it */
/* v5.92 (#587): iOS can leave the page scrolled after a turn or the keyboard: then a tap lands beside what is drawn. The page itself never scrolls, so it goes back to 0,0 (not while a field has the keyboard) */
function unScroll(){try{const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;const d=document.scrollingElement||document.documentElement;if(window.scrollX||window.scrollY||d.scrollTop||d.scrollLeft||document.body.scrollTop){window.scrollTo(0,0);d.scrollTop=d.scrollLeft=0;document.body.scrollTop=0;TAPS.un++}}catch(e){quiet('p4:unScroll',e)}}
/* the last tap for SEND REPORT: where it was, what it hit, and how far the page and the view were scrolled then (numbers and a button's id or class only) */
const TAPS={un:0,l:null};
addEventListener('pointerdown',e=>{try{const t=e.target,v=window.visualViewport,n=t&&t.closest?t.closest('button,[id]')||t:t;TAPS.l=[Math.round(e.clientX),Math.round(e.clientY),n?(n.tagName+(n.id?'#'+n.id:'')+(typeof n.className==='string'&&n.className?'.'+n.className.split(' ')[0]:'')).slice(0,40):'-',Math.round(window.scrollY),v?Math.round(v.offsetTop):0,v?+v.scale.toFixed(2):1]}catch(x){quiet('p4:TAPS',x)}},{capture:true,passive:true});
function tapLine(){const v=window.visualViewport,l=TAPS.l;return'TAP: '+(l?l[0]+','+l[1]+' ON '+l[2]+' SCROLL '+l[3]+' VIEW '+l[4]+' ZOOM '+l[5]:'NONE')+' · NOW SCROLL '+Math.round(window.scrollY)+' VIEW '+(v?Math.round(v.offsetTop):'-')+' · PUT BACK '+TAPS.un+'X'}
function fit(){
 unScroll();
 const W0=innerWidth,H0=innerHeight,wr=$('wrap'),a=$('app');
 const up=coarse()&&H0>W0; /* a touch screen held upright */
 const mn=UIM.has(UI.scr); /* v2.00: a menu screen is showing (UI.scr is set by show() in p1.js) */
 ROT=!mn&&up&&upOn()?rotPref():0;turnSet(!mn&&up&&!upOn());
 GMD=!mn&&!DS.on;if(!GMD)HR=0;a.classList.toggle('gm',GMD);a.classList.toggle('ds',!!DS.on&&!mn);a.classList.toggle('mn',mn);a.classList.toggle('sh',mn&&UI.sh);a.classList.toggle('bare',mn&&UI.sh&&UI.bare);a.classList.toggle('hm0',mn&&UI.sh&&!!UI.hm); /* v2.01: sh = the nav shell is up (destination screens), bare = without nav and header */
 const I=Object.assign({},tabPad(insets())),phone=coarse()&&Math.min(W0,H0)<600,mg=v=>Math.max(8,v+4);
 /* v6.32 (#681): sideways the menu pages count their own side margins (css-kit.css --sl --sr, at most 22 px); only the league's rail gets some here, --pn */
 const side=phone&&mn&&W0>H0,pn=side?Math.min(22,I.l):I.l;if(side){I.t=Math.max(TOPM,I.t);I.l=I.r=0}
 if(mn&&UI.sh&&!coarse()&&a.classList.contains('lgn'))I.t=0;   /* v6.76 (#913, 18): a computer has no rounded corner to stay clear of: no empty band over the league pages */
 if(mn){ /* menus: the whole window inside the safe areas, never rotated, never 16:9; their text comes from the CSS tokens, not from the 16:9 box */
  for(const k of['position','width','height','left','top','transform','transformOrigin'])wr.style[k]='';
  /* v2.01: with the nav shell up the safe areas go to the nav, header and view (--pt --pr --pb --pl, so the nav bar paints under the home bar and the rail under the notch); without it #wrap carries them as before */
  wr.style.padding=UI.sh?'0':I.t+'px '+I.r+'px '+I.b+'px '+I.l+'px';
  a.style.setProperty('--pt',I.t+'px');a.style.setProperty('--pr',I.r+'px');a.style.setProperty('--pb',I.b+'px');a.style.setProperty('--pl',I.l+'px');a.style.setProperty('--pn',pn+'px');
  a.style.width='100%';a.style.height='100%';a.style.fontSize='';return}
 const GW=ROT?H0:W0,GH=ROT?W0:H0; /* the game's own width and height (swapped when rotated) */
 if(ROT){
  Object.assign(wr.style,{position:'fixed',width:H0+'px',height:W0+'px',transformOrigin:'0 0'});
  if(ROT===1)Object.assign(wr.style,{left:W0+'px',top:'0px',transform:'rotate(90deg)'});
  else Object.assign(wr.style,{left:'0px',top:H0+'px',transform:'rotate(-90deg)'})}
 else{for(const k of['position','width','height','left','top','transform','transformOrigin'])wr.style[k]=''}
 if(GMD){ /* v2.06: the game screen. #app is the whole window (the field may run under the notch, the sides and the home bar); the DOM banner takes the top; the canvas is the field band (FT..FB, 258 rows) scaled to the rest of the height and as many columns as the width needs */
  const Im=ROT===1?{t:I.r,r:I.b,b:I.l,l:I.t}:ROT===-1?{t:I.l,r:I.t,b:I.r,l:I.b}:{t:I.t,r:I.r,b:I.b,l:I.l},
   /* v5.92 (#587) */ tpm=phone?Im.t=Math.max(TOPM,Im.t):0,
   /* v5.78 (#469, owner's Android: the bar was cut off by the rounded corners): Android often reports no safe area, so on a phone the bar and the corner buttons keep at least CORNER px from the sides (+8 in the CSS). The field itself still uses the real insets (Im, --pl0, --pr0) */
   cm=coarse()&&Math.min(GW,GH)<600?CORNER:0;
  /* v3.55 TABLETS: the field itself sits inside the side margins (28 px), but never smaller than a 1024-wide tablet's field (players keep their v3.53 size there) */
  const fm=Math.min(GW,GH)>=700?Math.max(0,Math.min(TAB_M,Math.floor((GW-1024)/2))):0,FW=GW-2*fm;
  const bigS=matchMedia('(pointer:fine)').matches?clamp(GH/860,1,1.4):1,bigV=document.documentElement.style.setProperty('--bigs',bigS),kb=clamp(GH/390,1,1.5)*bigS,kk=.9*kb,bh=Math.round(34*kk)+Math.round(Im.t),dbh=(typeof dbxRoom==='function'?dbxRoom(kb):0),fh=Math.max(40,GH-bh-dbh),s0=FW/600,hsH=Math.round(18*kb),hrm=Math.min(18,Math.max(8,Math.ceil(hsH/Math.min(s0,fh/266)))),hr=clamp(Math.floor(fh/s0-258),hrm,18),s=Math.min(fh/(258+hr),s0),cw=Math.max(120,Math.round(FW/s)),chh=(258+hr)*s,sp=Math.max(0,(fh-chh)/2); /* v2.10: HR extra rows above the band (heads at the top sideline): 18 when the width limit leaves black strips anyway (free), at least 8 on tall-narrow phones (about 3% smaller) */ /* v2.07: never narrower than 50 yards (600 columns); when the width limit wins the field band is centered and the spare rows above and below are black */
  wr.style.padding='0';a.style.width=GW+'px';a.style.height=GH+'px';a.style.fontSize='';
  HR=hr;
  if(cv.width!==cw||cv.height!==258+HR){cv.width=cw;cv.height=258+HR;cx.imageSmoothingEnabled=false} /* resizing a canvas resets its context */
  if(cvF&&cvT){ /* v2.18: the top layer matches the field canvas; the figure layer has the screen's own pixels: FIG.R device pixels per game unit (CSS scale s times the device pixel ratio, at most 6) */
   const R=Math.min(6,FIG.cap,Math.max(1,s*Math.max(1,Math.min(4,window.devicePixelRatio||1)))),fw=Math.round(cw*R),fh=Math.round((258+HR)*R);
   if(cvT.width!==cw||cvT.height!==258+HR){cvT.width=cw;cvT.height=258+HR;if(TX)TX.imageSmoothingEnabled=false}
   if(cvF.width!==fw||cvF.height!==fh||FIG.R!==R){cvF.width=fw;cvF.height=fh;FIG.R=R;FIG.bmp={}}}
  parkFit(s,bh+dbh+sp,chh,GH,bh+dbh);   /* v4.91 (#206 A): dbh = the DOWN BOX band under the scoreboard (CASUAL; 0 otherwise) */
  W=cw;H=258+HR;VW=W/PPY;GI={l:Im.l/s,r:Im.r/s,b:Math.max(0,(Im.b-sp)/s)};GEO={s,kb,Im,sp,ct:bh+dbh+sp,ch:chh,dbt:bh,dbh};
  a.style.setProperty('--hsh',hsH+'px');a.style.setProperty('--fm',fm+'px');a.style.setProperty('--k',kk);a.style.setProperty('--kb',kb);a.style.setProperty('--bh',bh+'px');a.style.setProperty('--ct',(bh+dbh+sp)+'px');a.style.setProperty('--dbt',bh+'px');a.style.setProperty('--dbh',dbh+'px');a.style.setProperty('--ch',chh+'px');
  a.style.setProperty('--pt',Im.t+'px');a.style.setProperty('--pr',Math.max(cm,Im.r)+'px');a.style.setProperty('--pb',Im.b+'px');a.style.setProperty('--pl',Math.max(cm,Im.l)+'px');a.style.setProperty('--pr0',Im.r+'px');a.style.setProperty('--pl0',Im.l+'px');return}
 /* the play designer keeps the 16:9 box and its 640x360 drawing */
 if(cv.width!==640||cv.height!==360){cv.width=640;cv.height=360;cx.imageSmoothingEnabled=false}
 W=640;H=360;VW=W/PPY;GI={l:0,r:0,b:0};
 const M=ROT===1?{t:mg(I.r),r:mg(I.b),b:mg(I.l),l:mg(I.t)}:ROT===-1?{t:mg(I.l),r:mg(I.t),b:mg(I.r),l:mg(I.b)}:{t:mg(I.t),r:mg(I.r),b:mg(I.b),l:mg(I.l)};
 const w=Math.max(40,Math.min(GW-M.l-M.r,(GH-M.t-M.b)*16/9,1280));
 wr.style.padding=M.t+'px '+M.r+'px '+M.b+'px '+M.l+'px';
 a.style.width=w+'px';a.style.height=w*9/16+'px';a.style.fontSize=Math.max(6,w/78)+'px';
 if(cvF&&DS.on){ /* v2.39: the designer's figures are on the figure layer too, sharp: FIG.R device pixels per drawing unit (the CSS scale of the 640x360 drawing times the device pixel ratio, at most 6) */
  const R=Math.min(6,Math.max(1,w/640*Math.max(1,Math.min(4,window.devicePixelRatio||1)))),fw=Math.round(640*R),fh=Math.round(360*R);
  if(cvF.width!==fw||cvF.height!==fh||FIG.R!==R){cvF.width=fw;cvF.height=fh;FIG.R=R;FIG.bmp={}}}}
/* v1.89: TURN YOUR PHONE SIDEWAYS. On a touch screen held upright (and UPRIGHT PLAY off) a full-screen prompt covers the game and the game waits: frame() skips update(), and
   every pointer and key event is stopped before it reaches the game. It goes away the moment the window is wider than tall and play resumes exactly where it was. */
const TURN={on:false};
const isIOS=()=>{try{return/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}catch(e){return false}};
/* v3.51: a tablet reads "Turn your iPad sideways" (another tablet: "tablet"); a phone as before */
const isTablet=()=>Math.min(innerWidth,innerHeight)>=700;
const isIPad=()=>/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
function turnWord(){try{const h=document.getElementById('turnh');if(h)h.textContent='TURN YOUR '+(isTablet()?(isIPad()?'IPAD':'TABLET'):'PHONE')+' SIDEWAYS'}catch(e){quiet('p4:turnWord',e)}}
function turnSet(v){v=!!v;if(v===TURN.on)return;TURN.on=v;if(v)turnWord();if(!v)turnXpEnd();
 const e=$('turn');if(e){e.classList.toggle('on',v);e.setAttribute('aria-hidden',v?'false':'true')}
 if(v){ctrl.ptr=false;ctrl.down=false;ctrl.sv=0;ctrl.aim=null;ctrl.kaim=null}} /* a finger that was down when the phone turned is let go */
for(const ev of['pointerdown','pointermove','pointerup','pointercancel','click','dblclick','touchstart','touchmove','touchend','keydown','keyup','wheel'])
 addEventListener(ev,e=>{if(!TURN.on||TURN.xp)return;if(e.target&&e.target.closest&&e.target.closest('#tExit,#tUp'))return;if(ev==='pointerup')fsTry();e.stopImmediatePropagation();if(ev!=='pointerup'&&ev!=='pointerdown'&&ev!=='touchstart'&&ev!=='touchend'&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
const fitSoon=()=>{fit();setTimeout(fit,120);setTimeout(fit,450)}; /* the phone reports its new size a moment after it turns */
addEventListener('resize',fit);addEventListener('orientationchange',fitSoon);addEventListener('pageshow',fitSoon);addEventListener('focus',fit);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fitSoon()});
if(window.visualViewport){visualViewport.addEventListener('resize',fit);visualViewport.addEventListener('scroll',unScroll)}
addEventListener('focusout',()=>{setTimeout(unScroll,60);setTimeout(unScroll,400)});
/* bonus: on the first tap of a portrait touch screen try fullscreen and a landscape lock (Android). v1.89: on an iPhone or iPad only when UPRIGHT PLAY is ON; if the device turns, the window is no longer portrait and the prompt / rotation turns itself off */
let fsTried=false;
function fsTry(){if(fsTried)return;if(!(coarse()&&innerHeight>innerWidth))return;if(isIOS()&&!upOn())return;
 fsTried=true;try{const p=document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen();if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){/*fine: no lock*/}}).catch(()=>{})}catch(e){quiet('p4:fsTry',e)}}
document.addEventListener('pointerup',fsTry,{capture:true});
UI.ready=true;fit();try{pbList()}catch(e){quiet('p4:start',e)}openMenu();olBoot();ttlShow();setTimeout(()=>{try{pbSync('start')}catch(e){quiet('p4:start',e)}},3000);   /* v2.53: the one playbook is read (or merged from the saves, first run) before any league loads; HOME is the permanent title screen */
try{styInit()}catch(e){quiet('p4:start',e)}   /* v3.41: an existing phone starts in COACH */
requestAnimationFrame(frame);
window.__pp={peNames:()=>Object.keys(PE.list),peCur:()=>PE.cur,peSplit:()=>typeof applyPlay==='function'&&typeof classicResult==='function'&&typeof peSetup==='function',   /* v5.41 (#331): the play connection, for the walk step */
tapLine,LGX,NLG,STP,GSP,PLC,KC,PDW,pcCall:(...a)=>pcCall(...a),pdwOpen:(...a)=>pdwOpen(...a),pullMax,maxThrowNow:()=>maxThrow(),aimNow:()=>{try{const a=ctrl.aim;return a?aimLanding(a.cx-a.px,a.cy-a.py):null}catch(e){return null}},leadPoint:r=>leadPoint(r),aimObj:()=>ctrl.aim,aimD:()=>{const a=ctrl.aim;return a?[a.cx-a.px,a.cy-a.py]:[0,0]},qbXY:()=>{const r=cv.getBoundingClientRect(),q=G.qb;if(bqOn()){const b=bqP(q.x,bqLat(q.y),1);return[r.left+b.x/BQ.cw*r.width,r.top+b.y/BQ.ch*r.height]}return[r.left+sx(q.x)*r.width/cv.width,r.top+(sy(q.y)-6)*r.height/cv.height]},TM,tmSync,tmIsOn,tmTeam,hbInk,tcPick,homeC,homeN,myCNow:()=>myC(),FLIPset:v=>{FLIP=v},TXZ,sugSheet,bqLat,volGet,volMute,volPaint,musFam,musSwap,BQ,bqOn,bqP,bqLat,bqInv,bqMap,bqSet,bqPref,bqRow,bqFig,ptc,netOff,netMark,netPaint,netPending,NET_SEL,WXG,AMB,ambGame,nightOn,wxLook,pgsWant,pgsRun,ambRows,flPic,flOpts,FLC,SNW,PKX:()=>PK,volSet,volGain,silOn,silSet,silRow,silCan,fxRow,sndDuck,crowdSync,MU,MP,musWant,musFan,musTick,musSet,musicOn,musRow,musStop,UIX:()=>UI,SND,sndLevel,sndFan,sndHit,sndHitStop,sndHsOn,sndTick,sndWhistle,sndHut,sndOut,crowdOn,crowdSet,crowdRow,get SND_DATA(){return sndData()},hitGo,muted:()=>muted,setMuted:v=>{muted=!!v},ACX:()=>AC,OFF_CONCEPTS,ofxLv,ofxSet,ofxGroups,ofxCards,ofxCur,playLine,playBeats,dcBest,dcGood,ofxForm,openBook:()=>openBook(),cmHitSize,cmLead,cmTdHold,HITX:()=>HIT,PSX:()=>PS,pvSetX:v=>pvSet(v),RPL,rplOpen,rplClose,rplSave,rplHas,HLlast:()=>HL.last,HLrp:()=>HL.rp,TRN,trnOpen,trnGo,trnAgain,trnLeave,PDW,trnFromBook,trnVers,xpCanRestart,xpRestart,getEXH:()=>EXH,trnArm,getDEFF:()=>[DEFFORCE,LOOKFORCE,CHEAT_K],dsTeamKey,dsOppKey,dsStart,dsScout:(...a)=>dsScout(...a),dsGame:()=>dsGame(),getPERS:()=>PERSONALITY,crFatal,crKept,instCardHtml,instOn,DA,DA_IO,daRow,daClick,daDelete,ttlSet,TTL_DAYS,ttlOff:v=>{if(v!=null)TTL_OFF=v;return TTL_OFF},holeSpot,holeScore,orsHotConvert,orsHotIdx,ckDo,ckCan,setORS:(a,b,c)=>{SIT_ON=a;OPT_ON=b;HOT_AUTO=c},DEF_VAR,DEF_VONLY,DC_ALSO,DEF_BASIC,DEF_BASIC_IDS,dfBasicId,dfVar,dcChips,defId,readOrder,roOn,roThumb,setRO:v=>v24Set('ro',!!v),CHEAT_SPLIT,chPick,chDeep,CHEAT_P,setCheatK:v=>{CHEAT_K=v},tnReadPlay,tnLogP,PLAY_HURTS,pxAll,cnPlayRead,cnBeats,intBehind,setIBF:v=>{INT_BEHIND_F=v},getIBF:()=>INT_BEHIND_F,tnOffType,shgCard,SHG_URL,SHG_QR,nvNotesSince,olLobby,olVerState,olVerHtml,olMyV,coachNote,cnTryLine,cnCheck,cnEnd,TN_COUNTER,tnCounterDef,cnPost,CNP,grn,rngSeed,INP,engTimeout,engOn,engEmit,toAnswer,pbpOpen,endGameShow,showHalfShow,toAskShow,gameStep,gameFacts,templateRecap,seasonFacts,seasonRecap,rcpText,aiCheck,aiAsk,AI,rcRead,rcPut,rcFor,rcpPost,rcpSeason,aiDayLeft,DC_FAM,playMax,NFLR,TN,tnSits,tnLog,tnRead,tnReadSit,tnLevel,TN_CAP,tnCounterDef,tnQ,tnDefTypes,tnCounterOff,tnHalfLine,tnPick,tnCtx,tnLv,pwShare,dfoTn,memAdd,NV,nvCheck,nvBar,nvHost,nvSeen,nvNotesSince,nvWhatsNew,nvUpdNote,NV_UPD:()=>NV_UPD,cgMake,cgPut,cgClose,acMoveWhy,acMoveLine,acMoveAsk,cgMovedMark,cgGet,cgRead,optStep,OPT:()=>OPT,OPT_AI,optTap,optInit,OPT_RC,pbUse,openDesigner,closeDesigner,v24On,fgDue,bkNag,bkAskedSet,bkAsked,xoSurplus,cbHelp,hsInk,hbInk,whiteLook,oppAlt,hnx0:()=>{HNX=[]},hnReset,FLIPG:()=>FLIP,rbBox,rsdSide,slRecap,rcLines,hnStrN,HNB:()=>HNB,drawRunRead,PLR,plKey,thumb,PW:()=>PW,pwQB,drawRunX,SLANT:()=>SLANT,slantPick,slSide,slEnc,slDec,slSlide,dcSlSet,DC:()=>DC,rtWord,bkHash,btOffer,btNeedAsk,chV,cgNewerOnline,cgUpload,endPlay,startSit,sitNorm,sitApply,sitStartSpot,SIT_PRESETS:()=>SIT_PRESETS,qNow,timeUp,CR_EARN:()=>CR_EARN,crGame,crEarnLine,crWhy,playDs,pcDs,hmTeamOv,lvName,lvNow,lvNext,lvAdjAsk,lvAdjAnswer,fgPost,LV_LINE:()=>LV_LINE,GSX:(v)=>sx(v),GSY:(v)=>sy(v)-(GMD?FT-HR:0),runGaps,gapSet,gapTap,gapStep,gapComputer,gapShow,gapAt,gapInside,olTurn,olTurnTxt,olPlaying,dfSpecialOK,pickSit,dfCtx,OLT:()=>OLT,assignDef,defCtx,alignDef,drawDefOv,dcJobs,dcSpots,DEFDS:()=>DEFD,formation,rbBack,gpItems,oppPossession,myTimeouts,PBP:()=>PBP,kh,doTimeout,xpOpen,toAskDef,ovTest:()=>({rev:OVR,hn:HNX.slice(),ft:FT,W}),dcAutoPick,olTeam,olHomeCard,olKeyGet,lkTryAgain,lkDrop,awToast,rrDraftDay,xhSaved,hmExh,notice,acRefresh,acRow,acMoveToAccount,acCanMove,acIsMine,noticeClear,qkFirstQ,openSet:typeof openSet!=="undefined"?openSet:null,acWarm,ACW,acReady,acSignOut,acFinishRedirect,acSignIn,acLogLine,ACC,CGX:()=>CG,ERRSX:()=>ERRS,isTablet,turnWord,usgGet,usgReport,repReset,repSend,USG,buildReport,hlEnd,hlClear,HL,hlRow,hlGo,hlSkip,hlClose,hlG,hlOn,render,pdaRow,rtRow,PDA,pdwPlay,pdwConcept,pdwDelete,thumbBig,pdaPartSend,pdaPartSave,xpLeave,qLbl,PDA_K,pdaStart,pdaEnd,pdaFlush,pdaRetry,pdaQ,pcsGet,pcsReport,pcsReset,rtAsk,rpSend,AW,AW_MS,awS,awPog,awPogOf,awRvOf,awSeason,awShare,awCard,awOn,lgAfterGame,lgSeasonEnd,lgNextOpp,glOpen:typeof glOpen!=="undefined"?glOpen:null,lgTab,ptOf:pt,ROTv:()=>ROT,pickLook,tutDraw,fgPost,tuCur,sx,sy,cvEl:()=>cv,hbRo,kpOn,kpOf,kpSet,kpFaBetter,kpAutoCut,xoStart,xoDraw,checkFullL:L=>FULL.checkFull(L),styPick,styCur,styShows,STY_TABLE,fourthSug,starterIdx,autoUpSpend,kicksAuto,upAuto,STY_IO,STYLES,PC,gpItems,endGame,kickFire,tutGo,TUT,tutMove,tutSkip,tuWait,tutPlayNow,throwAt,throwTo,openCalls,closeCalls,startKickAim,ezDrop,DIFF,DIFF0,hmQuickApply,HOME,recFlagOk,recFlagOpen,recFlagPick,recGz,kickDeep,kickOnside,onsideP,onsideOk,showKickoffChoice,ctrl,kRushT,kBlockP,kBlockChance,fakeKeep,kMake,windAl,windNew,gpNote,kRange,windTxt,oppK,fgInRange,dcName,defId,dfoRunPlay,paStep,runBlocks,runAuto,drawHand,applyCall,setRoutes,drawScene,callInit,pbLibRestore,ghUpdate,openBook,hmOpen,BOK,dciOpen,cdSet,cdFlip,cdSrc,cdIdx,cdOn,cdMode,sugCached,callSnap,playType,playMax,formGroup,pbMine,favToggle,favHas,favRename,favDrop,flipPlay,ccUpdate,ccOn,FORMS,get PCS(){return PC},protBl,blockFree,BLK_READ,pbTidy,pbCallFix,pbIsOldShipped,pbNoteHub,OLDLIB,OLDSEED,PB_OLD,protT,pickDef,pickSit,pickWeighted,defSit,dfCtx,defRMZ,PROT,hmCopyLeague,hmCpFill,sugTop3,sugSit,sugFeat,pzSet,rpOpen,rpClose,buildReport,LK,lkRxEv,olExit,olLeave,olIn,olLog,olgLoad,olgStart,olgSt,olgChk,olgWrite,olgReport,olgPing,OLG,olBarModel,olBarSync,olLinkK,OL_CONN,OL_AWAY,olGone,olFin,hbRec,openCoach,upOld,upNew,stdCap,upNoteHub,aiRow,aiLevel,hmAiT,AIT,stdRatingsOf,stdLeagueAvg,stdPower,dcSel:v=>{DC.sel=v},pickSit,lkTagSync,lkStatus,olRoute,fxl:()=>fx,moment,MQ,mqPump,plTitle,cnCaps,DC,sy,motOn,motGo,setOn,setGet,setSet,setRaw,presQuickOff,SET_REG,dcSet,showBanner,notice,gpItems,lateFgSug,kneelOK,kneelSug,rotPref,hmTsRow,mqCovered,mqBottomBusy,lgLabel,stdConsGi,runnerStep,rpSend,RP,hmCtCopy,hmCtInner,hmCtTeams,buildReport,lnXApply,pbLostOk,pbSync,pbPlan,pbLost,pbRestore,pbAskDo,pbAskHtml,pbLostHtml,pbList,pbFlush,pbMerge,pbText,PBK,saveAudit,saveUpdate,SVU,acAdopt,rdVis,foSetSel,foDressT,hmStartCloud,acLoadList,ACC,FIG,PERF,perfTick,lgRkT,lgRk,LNK,dSpd,dReact,dSack,dDisg,pickDef,LGSTD,dfCard,LF,lfFull,lfOn,lfDraw,lfStep,lfSave,lfDepthOK,lfDepthOpen,lfDepthSave,lfDepthDraw,lfEntries,FULL_RULES,xoOn,xoDraw,xoStart,xoCall,xoFinish,xoCanUp,xoUpTap,xoHint,xoSurplus,xoAutoCut,xoDcOf,xoFull,rrFill,stdFitTeam,openHome,DFO_SK,dfoStart,dfoPtr,dfoEnd,dfoDD,dfoCalled,DFO_N,dfoPbk,BRAIN,dfoObsPre,dfoObsLive,hmOpen,xexOpen,hsSetTab,hsInfo,pbList,pbMerge,PBK,HS,lgCol,lgColOk,czColWarn,xhQuick,XH,xhLeave,RUNU:()=>RUNU,scoreTD,confetti,roar,buzz,sndSet,bzSet,sfx,ttlShow,hpCards,hbInk,COLORS,cssK,rsz,kickFull,KN,cancelR,gpItems,keyOn,hmBks,whiteLook,pickSix,gsLine,ghUpdate,stdLookBack,stdCfgOf,stdOrder,hmRename,hmDraft,hmMake,hmShape,hmStart,hmName,hmNew,lgStand,lgOpenStand,lgPoTie,lgSimMine,openSet,persRec,persTake,PERS,PERS_N,scoutPhrases,scoutTxt,SCOUT_T,defLean,defBlitz,pickWeighted,memLean,memAdd,DEFD,styOpp,styNorm,newFranchise,renderHub,drvPref,openExh,v24Set,setPresnap,EXHset:v=>{EXH=v},mkOpp,pop,toLeft,toCan,toTl,doTimeout,hitGo,hitOn,hitTint,HIT,hitShake,oppTimeouts,figFront,figFMake,figSide,fgFrontSolve,fgFrontDraw,FIGX,FRB,hmPlay,exportCode,bkUnpack,bkCommit,lnLeave,lnFlush,lnBuy,lnPlayLabel,lnHubClick,lnOpen,lnWatch,lnUnwatch,lnAfterGame,lnPlayGo,lnSimGo,lnWaitHub,LN:LNK,LNC,CG,ACC,acSignIn,acSignOut,acFinishRedirect,acRow,acSaveRow,acCreate,hmStartCloud,acLoadList,acOpenCloud,acRows,acHint,acEmail,lnEnter,lnTakeover,LNA,lnAdv,lnIsCommish,lnSimMine,lnDerive,lnPull,lnFind,lnJoin,lnShape,lnCur,lnLast,lnWeeksOf,lnLocalize,lnKeepLocal,FULL,LGFULL,gsResume,LGD,simOppDrv,drvOn,drvCtx,drvMix,drvRng,LGE,bkPack,bkShape,bkInfo,STD,STD_RULES,STD_CFG,stdView,stdSync,stdAttach,stdDerive,stdDraft,stdNew,stdRt,stdGame,stdPoPairs,stdFinishWeek,stdEndRegular,stdPoRound,stdSimRestPo,stdSimMy,stdNewSeason,openRoster,rrInjLine,rrYours,rrCard,rrHand,stdStars,stdStandIn,stdFitTeam,stdSnap,stdYourSet,STD_POS,hmInj,stdTarget,stdCanUp,stdBuy,lgSimMy,lgAfterGame,lgSeasonEnd,lgSync,lgRt,hbOff,hbBuy,hbHub,upCost,migrate,slotInfo,sqNote,gsWrite,gsPeek,gsMatch,gsRead,newSeason,SAVE_VERSION,odCut,halfDue,timeUp,startMyDrive,pvIsOn,pvSet,PS,PKW,parkWant,parkRun,parkSkip,parkEnd,parkZ,parkCam,parkShot,PARK_MS,PK,parkBuild,parkDraw,figBmp,FIG,SPR_SCALE,figStance,shK,fgSolve,drawP,drawBall,flGet,flSet,flSetWx,flMidGet,flEzGet,flWxGet,fl:{build:flBuild,pic:flPic,K:FLK,C:FLC,wear:flWear,names:FL_NAMES,wxs:FX_NAMES,roll:wxRoll,rain:wxRain,R:RAIN,opts:flOpts,ezShade:FL_EZS},oppDrive,simOpp,PBP,pbpShow,pbpSkip,pbpGo,upSpent,upSh:upShift,upShift,stdRelief,stdSetRelief,stdCostR,RELIEF_SLOPE,RELIEF_CAP,teamPower,stdLeagueAvg,stdPower,stdCost,stdSpent,stdRatingsOf,UPSHIFT,UPCAP,LK,LV,lkUp,lkEnc,lkDec,lvStep,lvHold,lvGhost,lkEnts,czWarn,lgNextOpp,OLN_D,OLN_L,defaultUni,outlineRule,uniFix,jClose,dE76,cRat,rLum,cbSim,awayUni,oppAlt,unisSet,unis:()=>RUNU,formation,gpOpen,gpTap,sc,tn,cam:()=>cam,vw:()=>VW,gpKick,camBehind,gpClose,pzOpen,pzClose,pzEsc,cbRect,ghUpdate,goForTwo,showPatChoice,gpOn:()=>GPL.on,pzOn:()=>GPZ.on,geo:()=>GEO,gi:()=>GI,BOK,ST,openBook,boDraw,lgStand,lgSubs,cardSvg,dcSvg,dcSpots,dcCacheClear,defCtx,sepDef,fitRoster,dfParse,DFA,DEF_BASIC,dfxAdv,dciOpen,dciClose,DEFD,FM,UI,SHL,shDraw,hmTab,fit,show,hpOpen,rpOpen,cgOpen,bkOpenImport,dcAsk,gsAsk,showSeasonEnd,showHalf,foPlay,foDress,foPaint,foBack,foSimShow,FO,openSet,openCoach,openExh,openLook,openHelp,OL,olSend,olTick,FPS,batSet,batOn,fpsMs,FIGC:()=>FIG,olRecapEv,olApply,olSt,engState,engLoad,newSeries,otToss,startOT,rcLines,dtSet,dtIsOn,recap:()=>G&&G.recap,nmRoster,nmMore,HOME,turn:()=>TURN.on,upOn,isIOS,intercept,RET,glAdd,glBuild,glModel,glRating,glOpen,afterScore,safety,turnover,secondHalf,dcPickStyle,defcall:()=>dcIsOn(),setDefcall:cdSet,dc:()=>({on:DC.on,sel:DC.sel,start:DC.start}),dcGo,dcSelect,dcFactors,dcTend,dcFam:DC_FAM,DEFD,simOpp,oppPossession,speed:()=>{const m=gameSpeed();return{cur:spdN,n:spdN,mult:m,step:SPD_STEP[spdN-1]}},spdMul:SPD_MUL,spdStep:SPD_STEP,czSetColor,czRedraw,czDraw,FIGPV,figPv,setSpeed:spdSet,xpOpen,xpOn:()=>XP.on,gsHas,hints:()=>Object.assign({},hnGet()),hintStr:hnStr,helpOpen:hpOpen,helpClose:hpClose,helpOn:()=>HP.on,TK,resolveCatch,zoneStep,floatF,airSpd,simOpp,getSprite,sx,sy,DX,ctrl:()=>ctrl,pt,rot:()=>ROT,fit,setInsets,insets,version:APP_VERSION,buildReport,openReport:rpOpen,closeReport:rpClose,snapInfo,resumeGame:gsResume,saveNow,updateCheck:nvCheck,renderHub,updCtl,lateKick,NFLC,lgNew,lgSimMine,lgMake,lgOpenStand,openMenu,renderHome,HOME,delSlot,rdIdx,loadSlot,lgPoGames,lgCfg,lgSchedule,lgSeedPO,lgOrder,lgStand,setDef:id=>{DEFFORCE=id||null},setLook:id=>{LOOKFORCE=id||null},DEFD,openCalls,setRoutes,callPlay,openDesigner,routePath,playToRoute,DS:()=>DS,spriteGrid,defaultUni,resetSprites,dress,S:()=>S,G:()=>G,update,snap,camX:()=>cam.x,throwTo,throwAt,kickFire,startKickAim,predictRec,aimLanding,doKick,juke,startGame,newFranchise,endGame,setCtrl:c=>Object.assign(ctrl,c),sim:simOpp,render,renderHub,tiltV2:on=>{DC_TILT_V2=!!on;LGD.tiltV2(on)},tiltTable:()=>DC_T,dcAutoCall,lgPoTie,lgPoCoin,sty:t=>typeof t==='number'?styTeam(t):t&&typeof t==='object'?styNorm(t.sty):null,styNorm,wdFix,lgUni,jClose,olUni,czSet,czWd,czRebuild,czUnis,czUniK,czOwnOf,czEditsOf,czSleeveSame,kpPost,KP,fgPal,fgDraw,figMake,styFix,styGive,styMake,styClass,styOpp,styMine,STY_CLS,LG,shTop,foPaintAll,foRes,shNavFit,FO_POS,figPv,throwSpd,setHash:v=>{HASHSTART=!!v},hashOn:()=>HASHSTART,hashDy,playToRouteDy,hashBd,BD,N3,PEN,n3Pick,n3Eng,n3Tell,n3CanOffer,n3Card,n3Live:()=>n3Live(),penOnNow:()=>penOn(),rplHas:()=>rplHas()};   /* v5.45: N3 / PEN for the NEW tests */
try{ppBoot.done()}catch(e){quiet('p4:start',e)}try{hmBootEnd()}catch(e){quiet('p4:start',e)}try{crKept()}catch(e){quiet('p4:start',e)}try{setTimeout(sndFetch,800)}catch(e){quiet('p4:start',e)}try{partIdle();seaIdle();pkIdle()}catch(e){quiet('p4:start',e)}try{SPT.back()}catch(e){quiet('p4:start',e)}   /* v4.11: the last line of the game's script: the start-up screen goes (head.html) */
})();
</script></body></html>
