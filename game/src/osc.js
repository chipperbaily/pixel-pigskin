/* ---------- v6.22 (#648, Art's drawing, the owner's yes Dec 28) THE CONTROLLER ON THE SCREEN ----------
   GRIDIRON on a touch screen with THROWS = BUTTONS, every camera: one cluster at the lower right (X Y B A RB) with the real controller's jobs, and a left stick that only shows the drag that exists. HIS FIRM RULE: the buttons
   don't move from the line-up to the whistle; only their words change. The old SNAP button is gone, and PLAY CALL, RUN, CHECK and JUKE give way to it here (ctl.js ctlNo asks OSC.has); PULL and PIXEL keep theirs.
   What a throw is stays the pack's (PPNEW.touch padDown / padMove / padUp).
   v6.42 (#739, owner: 'make pc have the keypad display if using contorller'): the same cluster on a computer while he plays with a controller, whatever THROWS says. The controller brings it at the line-up;
   the mouse or a key brings the big boxes back, but only between plays. No stick there; holding RB is ROUTE.
     OSC.els()   its two parts, for n3.js n3Els      OSC.draw()   every frame (n3Bits)      OSC.has()   the cluster has the play's buttons now      OSC.clear()   px from the field's bottom edge to the cluster's top (#649)
   v6.65 (#851): with a pack that has the new buttons (76+) the words before the snap are pbt.js's.
   ph: 'pre' before the snap, 'rt' ROUTE is on, 'thr' he can throw (or the ball is in the air), 'grab' in the air with FUN moves, 'run' my man runs, '' nothing */
const OSC=(()=>{
const WHO=['WR1','WR2','WR3','TE','RB'],S={rt:false,key:'',ph:'',t:0,p:null,cl:0,ct:0,play:'',use:null,pc:false,rb:0,g:null};
/* a computer: which one he used last (use) and whether the cluster stands there (pc). A play that runs changes nothing; a line-up only brings the cluster, it never takes it away */
const BTN=[2,3,1,0,5],press=(q,i)=>!!(q&&q.buttons[i]&&(q.buttons[i].pressed||q.buttons[i].value>.5));
function pcHand(){if(n3Touch()||!G){S.pc=false;return null}const q=gpOk()?gpPad():null;if(!q)S.use=S.use===null?null:false;else if(S.use===null||q.buttons.some((b,i)=>press(q,i))&&(n3LineUp(),true)||[...q.axes].slice(0,2).some(v=>Math.abs(v||0)>.5))S.use=true;
 const want=!!S.use,m=G.mode;if(want!==S.pc&&(want||S.g!==G||m!=='live'&&m!=='presnap'))S.pc=want;S.g=G;   /* v6.78 (#938, 8): the controller brings the cluster at once, in a running play too (owner, Dec 31: 'if push controller button, it activated it immediatly for that play'); the mouse or a key takes it away only between plays */
 S.rb=S.pc&&press(q,5)?S.rb||performance.now():0;return q}
addEventListener('keydown',e=>{if(e.isTrusted!==false&&!/^(Shift|Control|Alt|Meta)$/.test(e.key))S.use=false},true);
const pcOn=()=>!n3Touch()&&S.pc,held=()=>S.rb>0&&performance.now()-S.rb>180;   /* a short RB turns the camera */
const on=()=>{try{return(pcOn()||n3Touch()&&n3Pass()==='BUTTONS')&&!!G&&n3Game()&&!!N3.v&&N3.ready&&G.poss==='me'&&!G.dfo&&!QPX.asks()&&!n3RplOn()}catch(e){return false}};
const mine=(st,b)=>{const id=st.ret?st.ret.carrier:b.carrier,p=st.players.find(q=>q.id===id);return!st.ret&&(!p||p.side==='off')};
function phase(){if(!on())return'';if(n3Pre())return(S.rt||held())&&!G.rn?'rt':'pre';if(G.mode!=='live'||!PEN.p||PEN.cl||G.coach)return'';const st=PEN.p.state,b=st&&st.ball;if(!b||st.phase==='dead')return'';
 if(st.run)return mine(st,b)?'run':'';return b.state==='held'?'thr':b.state==='air'?st.moves?'grab':'thr':b.state==='carried'&&mine(st,b)?'run':''}
/* the word under each letter: [X, Y, B, A, RB]; null = the button is hidden, '' = the letter only */
function words(ph){if(ph==='pre'&&pcOn()&&G.ckOpen)return['','','CLOSE','PICK',''];   /* CHECK is open: the controller walks its sheet (gp.js) */
 if(ph==='pre'){if(QPX.quizOn())return['','','','SNAP',''];{const w=PBT.words(pcOn());if(w)return w}   /* v6.65 (#851) */const run=(ckCan()||gpKick()&&!OL.on)&&(G.ckRun||!G.rn&&!!rbBack());return[run?'RUN':'',gpKick()?'KICK':styShows('check')&&ckCan()?'CHECK':'','PLAY\nCALL','SNAP',G.rn?'':pcOn()?'HOLD:\nROUTE':'ROUTE']}
 if(ph==='run'&&RDO.open(N3.st))return[null,null,null,'KEEP',null];if(ph==='run'){const h=N3.st&&N3.st.holes;if(h&&h.open)return[h.L.word.replace(' ','\n'),null,h.R.word.replace(' ','\n'),'JUKE',null]}   /* v6.65 (#856): until he is at the line X and B pick the hole */if(ph==='run')return N3.st&&N3.st.moves?['STIFF\nARM',null,'SPIN','JUKE',null]:[null,null,null,'JUKE',null];return ph==='grab'?[null,null,null,'GRAB',null]:['','','','','']}
const say=(ph,i,w)=>w?w.replace('-\n','').replace('\n',' ').toLowerCase().replace(/^./,c=>c.toUpperCase()):ph==='rt'?'Change the route of '+WHO[i]:ph==='thr'?'Throw to '+WHO[i]:N3_GLY[i];
function els(){const pd=document.createElement('div');pd.id='n3pad';pd.setAttribute('role','group');pd.setAttribute('aria-label','Controller buttons');pd.innerHTML=N3_GLY.map((g,i)=>`<button type="button" class="n3pb n3p${g}" data-n3b="${i}"><b>${g}</b><small></small></button>`).join('');
 const s=document.createElement('div');s.id='n3stk';s.innerHTML='<span class="oss" aria-hidden="true"><i></i><i></i><i></i><i></i><b>MOVE</b></span><div class="osn"><b></b><small></small></div>';const f=document.createElement('i');f.className='osf';f.textContent='HOLD: FLIP';pd.appendChild(f);S.key='';S.ph='';return[pd,s,PBT.el()]}
function oscDraw(){const q=pcHand(),pd=$('n3pad'),sk=$('n3stk');if(!pd||!sk)return;const ph=phase();S.ph=ph;if(ph!=='pre'&&ph!=='rt')S.rt=false;if(!ph){S.p=null;return}
 const w=words(ph),nm=ph==='rt'?['CHANGE A ROUTE',pcOn()?'Press his letter':'Tap his letter']:ph==='pre'&&!QPX.quizOn()&&!PBT.on()?[ccName(),ccSub()]:['',''],cn=ph==='pre'?ccName():'';if(ph==='pre'&&S.play!==cn){S.play=cn;S.rt=false}PBT.draw(ph);
 const k=ph+w.join('|')+nm.join('|')+!!G.ckOpen+pcOn()+(PBT.on()&&ckCan());if(k!==S.key){S.key=k;pd.className=ph+(pcOn()?' pc':'')+(ph==='pre'&&PBT.on()&&ckCan()?' fl':'');sk.className=ph+(G.ckOpen&&ph==='pre'?' ck':'')+(pcOn()?' pc':'');
  pd.querySelectorAll('.n3pb').forEach((b,i)=>{const t=w[i];b.hidden=t===null;b.classList.toggle('w',!!t);{const na=t===''&&ph==='pre'&&!QPX.quizOn();b.classList.toggle('na',na);b.setAttribute('aria-disabled',String(na))}   /* v6.48 (#768): a letter with no job at this line-up is faint */b.classList.toggle('w2',!!t&&t.includes('\n'));b.classList.toggle('lw',!!t&&t.split('\n').some(q=>q.length>5));b.lastChild.textContent=t||'';b.setAttribute('aria-label',say(ph,i,t));if(i===4)b.setAttribute('aria-pressed',ph==='rt'?'true':'false')});
  const n=sk.lastChild;n.hidden=!nm[0];n.firstChild.textContent=nm[0];n.lastChild.textContent=nm[1];n.lastChild.hidden=!nm[1]}
 if(pcOn())pd.querySelectorAll('.n3pb').forEach((b,i)=>{const v=press(q,BTN[i]);if(b._pc!==v){b._pc=v;b.classList.toggle('on',v)}});   /* the button he presses lights up */
 if(!S.p||ph==='pre'||ph==='rt')knob(0,0);
 const t=performance.now();if(t-S.ct>400&&N3.cv){S.ct=t;const c=N3.cv.getBoundingClientRect(),r=pd.querySelector('.n3pRB'),q=pd.querySelector('.n3pY'),top=Math.min(...[r,q].filter(e=>e&&!e.hidden).map(e=>e.getBoundingClientRect().top));if(isFinite(top)&&top>0)S.cl=Math.round(c.bottom-top)}}
function knob(x,y){const v=x+','+y;if(S.kn===v)return;S.kn=v;const e=$('n3stk');if(e){e.style.setProperty('--kx',x+'px');e.style.setProperty('--ky',y+'px')}}
styPad=on;
/* before the snap: a tap does what the controller's button does */
function oscTap(i){const ph=phase();if(ph==='rt'){S.rt=false;if(i!==4)n3Hot(i);return}if(ph!=='pre')return;if(PBT.tap(i))return;const w=words(ph)[i];if(!w)return;if(pcOn()&&G.ckOpen){if(i===2){G.ckOpen=false;ckDraw()}return}
 if(i===3){S.t=performance.now();n3TouchSnap()}else if(i===0){if(ckCan())ckDo('run');else INP.snap('run')}   /* 4th down has no change of play at the line: RUN goes for it at once, as the kick sheet's GO FOR IT: RUN */
 else if(i===2){G.ckOpen=false;openCalls()}else if(i===1)check();else{S.rt=true;if(G.ckOpen){G.ckOpen=false;ckDraw()}}}   /* v6.27 (#668): CHECK's sheet and CHANGE A ROUTE close each other */
/* Y: the kicks on 4th down (and late in a half), CHECK on the others; the real controller's Y too (n3.js n3PadPre) */
function check(){if(gpKick())gpTap();else if(styShows('check')&&ckCan()){S.rt=false;G.ckOpen=!G.ckOpen;ckDraw()}}
/* v6.66 (#888): a second finger never gives a click, so with the left thumb on the MOVE stick A X Y B RB and LB did nothing before the snap: its letting go counts as the tap */
addEventListener('pointerup',e=>{try{if(e.pointerType!=='touch'||e.isPrimary)return;const b=e.target.closest&&e.target.closest('[data-n3b],[data-pbt]');if(!b)return;const q=b.getBoundingClientRect();if(e.clientX>q.left-12&&e.clientX<q.right+12&&e.clientY>q.top-12&&e.clientY<q.bottom+12)b.click()}catch(x){quiet('osc:second',x)}},true);
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-n3b]');if(!b)return;e.preventDefault();e.stopPropagation();try{const l=S.live;S.live=false;if(!l)oscTap(+b.dataset.n3b)}catch(x){quiet('osc:click',x)}},true);
/* in the play: a press throws (tap or hold is the pack's), jukes or grabs. The press that snapped never throws: a throw starts with a new press, and A waits out the second tap of a double tap */
addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')S.use=false;const b=e.target.closest&&e.target.closest('[data-n3b]');if(!b){oscField(e);return}e.preventDefault();e.stopPropagation();const i=+b.dataset.n3b,ph=phase();S.live=!!ph&&ph!=='pre'&&ph!=='rt';if(!S.live||!n3Live())return;
 if(ph==='run'||ph==='grab'){const a=ph==='grab'?i===3&&{t:'GRAB'}:i===3?{t:'JUKE'}:i===0?{t:'JUKE',move:'stiff',hole:'L'}:i===2?{t:'JUKE',move:'spin',hole:'R'}:null;if(a)N3.q.push(a);flash(b);return}
 if(!N3.T||i===3&&performance.now()-S.t<350)return;N3.padP={id:e.pointerId,i};try{N3.T.padDown(i,performance.now(),{x:e.clientX,y:e.clientY})}catch(x){quiet('osc:down',x)}b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(x){/*fine: pointer gone*/}},true);
const flash=b=>{b.classList.add('on');setTimeout(()=>b.classList.remove('on'),140)};
addEventListener('pointermove',e=>{const P=N3.padP;if(P&&e.pointerId===P.id&&N3.T&&N3.T.padMove){e.stopPropagation();try{N3.T.padMove(P.i,{x:e.clientX,y:e.clientY})}catch(x){quiet('osc:move',x)}return}   /* v5.93 (#604): SLIDE FOR A LOB */
 const q=S.p;if(!q||e.pointerId!==q.id)return;const dx=e.clientX-q.x,dy=e.clientY-q.y,d=Math.hypot(dx,dy)||1,m=Math.min(1,22/d);knob(Math.round(dx*m),Math.round(dy*m))},true);
const up=e=>{if(S.p&&e.pointerId===S.p.id){S.p=null;knob(0,0)}const P=N3.padP;if(!P||e.pointerId!==P.id)return;e.preventDefault();e.stopPropagation();N3.padP=null;
 try{document.querySelectorAll('#n3pad .on').forEach(x=>x.classList.remove('on'))}catch(x){quiet('osc:up',x)}try{N3.T&&N3.T.padUp(P.i,performance.now(),n3Ctx())}catch(x){quiet('osc:up',x)}};
addEventListener('pointerup',up,true);addEventListener('pointercancel',e=>{if(S.p&&e.pointerId===S.p.id){S.p=null;knob(0,0)}},true);
/* a finger on the field: in the play the stick shows its drag; with ROUTE on, a tap on a man (or his tag) changes his route */
function oscField(e){try{const t=e.target;if(t!==N3.cv&&t!==N3.ov)return;const ph=phase();if(ph==='rt'){e.preventDefault();e.stopPropagation();const i=oscMan(e.clientX,e.clientY);S.rt=false;if(i>=0)n3Hot(i);return}if((ph==='thr'||ph==='run'||ph==='grab')&&!S.p)S.p={id:e.pointerId,x:e.clientX,y:e.clientY}}catch(x){quiet('osc:back',x)}}
function oscMan(x,y){const st=N3.dr||N3.st,r=N3.ov.getBoundingClientRect();let m=-1,d=48;WHO.forEach((w,i)=>{const p=st.players.find(q=>q.side==='off'&&(q.slot===w||q.pos===w||q.id===w));if(!p)return;for(const z of[1,3]){const s=N3.v.project(p.x,p.y,z);if(!s||s.hide)continue;const q=Math.hypot(r.left+s.x*r.width/N3.ov.width-x,r.top+s.y*r.height/N3.ov.height-y);if(q<d){d=q;m=i}}});return m}
{const a0=ctlApply;ctlApply=function(){try{const card=!!(document.getElementById('n3card')||document.querySelector('#n3ld:not([hidden])')||PRC.panel()),v=!card&&!!phase();ctlWant('n3pad',v);ctlWant('n3stk',v);ctlWant('n3pre',v&&phase()==='pre'&&PBT.on())}catch(e){quiet('osc:ctlApply',e)}return a0.apply(this,arguments)}}
return{els,draw:oscDraw,check,has:()=>!!phase()||on()&&!!G&&G.mode==='live',clear:()=>on()?S.cl:0,phase,hand:()=>S.use===true,took(){S.use=true},_s:S}})();
