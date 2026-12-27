/* ---------- v5.78 (#460, #461) KICKS, PUNTS AND PUNT RETURNS ON THE 3D FIELD ----------
   penew.js (Gameplay) makes a field goal, an extra point, my punt and their punt a play of the pack: G.mode 'kickaim' with G.ka.pen set (G.ka.type fg / xp / punt / puntret), PEN.p = the play. Here the game shows it and
   passes the player's input on; what a drag, a tap or the pad means is the pack's (PPNEW.touch, PPNEW.kickInput). No G.ka.pen = PIXEL's kick screen, as before.
   AUTO (owner: "keep kicks default to auto"): SETTINGS > PLAY > KICKS, AUTO unless the player picks MANUAL, whatever his play style is. AUTO asks for no tap: the kick or the return plays by itself, and a tap skips to
   how it ends. MANUAL: he kicks and runs the return himself.  In a STADIUM game this is what kicksAuto() reads (sy.js). ---------- */
const n3KickAuto=()=>{try{return setGet('n3kick')!=='MANUAL'}catch(e){return true}};
/* AUTO is brief in every play style (owner, Dec 25: 'Yes, in every mode'): sped up, and after N3_KMAX seconds it goes to its result, like a tap */
const N3_KMAX=1.4;
const n3Kick=()=>{try{return!!(n3Game()&&G.mode==='kickaim'&&G.ka&&G.ka.pen&&PEN.p&&N3.v&&N3.ready)}catch(e){return false}};
/* the frames that belong to a pack kick: the kick itself, then how it ended (its last state stays under the result) */
function n3KickShow(md){try{if(md==='kickaim'&&G.ka&&G.ka.pen&&PEN.p){if(N3.kp!==PEN.p){N3.kp=PEN.p;N3.kauto=kicksAuto()&&!(G.tut&&TUT.on);N3.KI=null;N3.kw=N3.kwt=0;N3.kf=/^(fg|xp)$/.test(G.ka.type)?3:5.5}
  if(N3.kauto&&!gpFrozen()&&PEN.p.state.phase!=='dead'){const d=Math.min(.05,ANIM_DT||1/60),p=PEN.p;{const w=performance.now()/1000;N3.kw+=N3.kwt?Math.min(.25,w-N3.kwt):d;N3.kwt=w}let r=d*(N3.kf-1);while(r>.001&&PEN.p===p&&G.mode==='kickaim'){penKickStep(Math.min(.05,r));r-=.05}if(N3.kw>=N3_KMAX&&PEN.p===p)n3KickSkip()}return!!PEN.p||!!N3.st}if(N3.kp&&(md==='kick'||md==='banner'&&!N3.kbn||N3.kbn&&N3.kbn===G.bn)){if(md==='banner')N3.kbn=G.bn;return!!N3.st}}catch(e){quiet('n3k:n3KickShow',e)}
 N3.kp=null;N3.kbn=null;return false}
const n3KickMine=()=>n3Kick()&&!N3.kauto&&!GPZ.on;
/* the input of a kick or a return, each frame (n3Frame) */
function n3KickInput(st){const o=N3.tp,A=[];if(!n3KickMine())return;
 if(o){if(o.snap)A.push({t:'SNAP'});for(const a of o.actions)if(a.t!=='STEER'||o.stick||N3.keys.size)A.push(a)}
 try{if(!N3.KI)N3.KI=window.PPNEW.kickInput();const K=N3.kk||{},k=N3.KI.poll({state:st,pre:st.phase==='pre',live:st.phase==='live',pad:gpOk()?PADS.calm(gpPad()):null,keys:K,dt:ANIM_DT||1/60,aimDir:(x,y)=>N3.v.aimDir(x,y)});
  const used=!!(gpOk()&&gpPad())||K.left||K.right||K.up||K.down||K.fire;if(k.snap)A.push({t:'SNAP'});for(const a of k.actions)if(a.t!=='STEER'||used&&!(o&&o.stick))A.push(a);N3.kmark=k.marks&&k.marks.kick&&(used||N3.kused)?k.marks.kick:null;if(used)N3.kused=1}catch(e){quiet('n3k:n3KickInput',e)}
 if(o&&o.marks&&o.marks.kick){N3.kmark=o.marks.kick;N3.kused=0}
 for(const a of A)PEN.acts.push(a)}
/* AUTO: a tap (or Space, Enter, A) goes to how it ends. The rest of the play is stepped at once, so nothing about the result changes */
function n3KickSkip(){try{if(!n3Kick()||!N3.kauto)return false;let n=0;const p=PEN.p;while(PEN.p===p&&G.mode==='kickaim'&&n++<900)penKickStep(.05);return true}catch(e){return false}}
/* the line that says what to do (MANUAL), or that a tap skips (AUTO) */
/* v5.93 (#599): their kick, in the words of what is in his hands (a controller's A and stick; it said SPACE and ARROWS) */
function n3TheirHint(kt,ph,pad,t){const go=pad?'A':'SPACE',tap=t&&!pad;return ph==='pre'?(tap?'TAP TO START THEIR ':go+': THEIR ')+(kt==='koret'?'KICKOFF':'PUNT'):ph==='run'?(pad?'THE STICK RUNS, A JUKES':tap?'DRAG TO RUN, TAP TO JUKE':'ARROWS RUN, SPACE JUKES'):ph==='fair'?'FAIR CATCH':tap?'TAP FOR A FAIR CATCH':go+': FAIR CATCH'}
function n3KickHint(){try{if(!n3Kick())return'';if(N3.kauto)return'TAP TO SKIP';const st=PEN.p.state,k=st.kick,t=n3Touch(),pad=!!(gpOk()&&gpPad());
 if(!k)return'';
 if(k.mine===false)return n3TheirHint(k.type==='koret'||G.ka.type==='koret'?'koret':'punt',st.phase==='pre'?'pre':st.ball.state==='carried'?'run':k.fair?'fair':'air',pad,t);
 if(k.plan)return'';
 if(!t&&(!N3.kmark||N3.kused)){const S=pad?['A SNAPS THE BALL','PULL THE STICK DOWN FOR POWER','LEFT AND RIGHT AIM, A KICKS']:['SPACE SNAPS THE BALL','HOLD THE DOWN ARROW FOR POWER','LEFT AND RIGHT AIM, SPACE KICKS'];return S[st.phase==='pre'?0:(N3.kmark&&N3.kmark.power||0)<.05?1:2]}   /* v5.92 (#582): what to do next, until the ball is kicked */
 if(N3.kmark)return'';return t?(G.ka.type==='punt'?'DRAG BACK AND LET GO TO PUNT':'DRAG BACK AND LET GO TO KICK'):''}catch(e){return''}}
function n3KickBits(){try{let e=$('n3kh');const s=G.bn?'':n3KickHint();if(!e){if(!s)return;e=document.createElement('div');e.id='n3kh';e.setAttribute('role','status');$('app').appendChild(e)}if(e.textContent!==s)e.textContent=s;const h=!s;if(e.hidden!==h)e.hidden=h}catch(x){quiet('n3k:n3KickBits',x)}}
{const a0=ctlApply;ctlApply=function(){try{ctlWant('n3kh',!document.getElementById('n3card'))}catch(e){quiet('n3k:ctlApply',e)}return a0.apply(this,arguments)}}
/* the setting: SETTINGS > PLAY > KICKS. To AUTO while a kick waits: it goes now */
function n3KickSet(v){try{setSet('n3kick',v)}catch(e){quiet('n3k:n3KickSet',e)}if(v==='AUTO'&&n3Kick()&&!N3.kauto&&PEN.p.state.phase==='pre'){N3.kauto=true;if(PEN.p.state.kick.mine===false)PEN.acts.push({t:'SNAP'},{t:'AUTO'});else PEN.acts.push({t:'KICK',auto:1})}}
function n3KickRow(){const v=n3KickAuto()?'AUTO':'MANUAL';return n3Row('n3kkw','STADIUM: KICKS',styBtns('data-n3kk',v,[['AUTO','AUTO'],['MANUAL','MANUAL']]),'Field goals, extra points, punts, kickoffs and returns in a STADIUM game. AUTO: they take a second or so by themselves, a tap skips to the result, and a kickoff is one line. MANUAL: you kick, and you run the return.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-n3kk]');if(!b)return;n3KickSet(b.dataset.n3kk);try{styRedraw()}catch(x){quiet('n3k:on click',x)}try{if(typeof GPZ!=='undefined'&&GPZ.on)pzSetDraw()}catch(x){quiet('n3k:on click',x)}try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('n3k:on click',x)}}catch(x){quiet('n3k:on click',x)}});
/* keys during a pack kick: held arrows / WASD and Space are the pack's; AUTO: Space or Enter skips */
const N3_KK={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right',' ':'fire',enter:'fire'};
addEventListener('keydown',e=>{try{if(!n3Kick()||gpLayer()||e.ctrlKey||e.metaKey)return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(a.tagName))return;const k=N3_KK[e.key.toLowerCase()];if(!k)return;e.preventDefault();e.stopImmediatePropagation();
 if(N3.kauto){if(k==='fire'&&!e.repeat)n3KickSkip();return}(N3.kk=N3.kk||{})[k]=true}catch(x){quiet('n3k:on keydown',x)}},true);
addEventListener('keyup',e=>{try{const k=N3_KK[e.key.toLowerCase()];if(k&&N3.kk)N3.kk[k]=false}catch(x){quiet('n3k:on keyup',x)}},true);
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{oppBall,n3KickHintAs:n3TheirHint,n3Kick,n3KickAuto,n3KickSkip,n3KickHint,n3KickSet})}catch(e){quiet('n3k:start',e)}})}catch(e){quiet('n3k:start',e)}
