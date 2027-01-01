/* ---------- v6.61 (#848; owner, Dec 30: 'not sure i want to be messing with the top banner', 'use quick words, not boxes. don't want to block the camera work. can show in the bar too') WHAT A PLAY CAME TO, ON GRIDIRON ----------
   No box over the field after any play. One line in a thin strip right under the scoreboard says what happened and why: '+26 YARDS, CATCH', 'INCOMPLETE, TIGHT COVERAGE', 'TOUCHDOWN, 26-YARD CATCH', 'INTERCEPTED, THEIR BALL AT THE 40'.
   Not in it: the score, the clock, the next down and FIRST DOWN (the scoreboard has them), and no player's name. It stays through the next line-up until the snap. The scoreboard itself is never touched (v6.59 put the line over it, #831).
   The big moments also come up as a quick word on the field, for about a second, when the pack's view can (v.say, view 2.08+): FIRST DOWN!, TOUCHDOWN!, FIELD GOAL IS GOOD! ... SACK!, INTERCEPTED! and FUMBLE! come from the pack itself.
   What the strip says is left out on the field (v.words({skip}), #830). Choices (kick or go for two, STOP THE CLOCK?), their drive, the start of a half and overtime keep their boxes and pages. PRACTICE has its own line (prc.js); PIXEL keeps its box.
   BETWEEN PLAYS on WATCH still waits for his tap: he picked that himself. One name: RLN.
     RLN.text()   what the strip says now, or '' */
const RLN=(()=>{
let L=null,app=null,wv=null,ws='';
const END={BROKEN_UP:'BROKEN UP',OVERTHROWN:'OVERTHROWN',UNDERTHROWN:'TOO SHORT',DROPPED:'DROPPED',OUT_OF_BOUNDS:'OUT OF BOUNDS'},SAME={'THROWN INTO COVERAGE':'TIGHT COVERAGE'};
const SKIP=['BIG GAIN!','STUFFED!','INCOMPLETE'],num=g=>(g>0?'+'+g:'−'+(-g))+(Math.abs(g)===1?' YARD':' YARDS'),yds=g=>g===0?'NO GAIN':num(g);
const game=()=>{try{return!!G&&n3Game()&&!!N3.v&&N3.ready&&!G.trn&&!G.online&&!OL.on}catch(e){return false}};
/* the banners that report a play; every other one (their drive, a new half, overtime, the start) keeps its box */
const REP=/^(TOUCHDOWN|TWO-POINT|ONSIDE KICK ·|SAFETY!|INTERCEPTED!|FUMBLE!|PICK SIX!|KICK IS BLOCKED!|EXTRA POINT|FIELD GOAL|NO GOOD!|PUNT|TURNOVER ON DOWNS)/;
/* why a pass fell, in the pack's own words (view ppFell): what stood on the field until v6.60 */
function fell(){try{const E=N3.evs,t=E.filter(e=>e.type==='THROW').pop(),e=E.filter(e=>e.type==='INCOMPLETE').pop(),y=e&&e.why;if(!e)return'';const w=t&&{HIT:'QB HIT',PRESS:'HURRIED',MOVE:'ON THE RUN'}[t.why];if(y==='THROWN_AWAY')return'THROWN AWAY';if(y==='BATTED')return'BATTED AT THE LINE';if(w)return w;
 if(y==='DROPPED')return'DROPPED';if(y==='BROKEN_UP'||y==='TIPPED')return e.help==='SAFETY'?'SAFETY HELP':e.room!==undefined&&e.room<1.5?'TIGHT COVERAGE':'KNOCKED DOWN';if(y==='OOB')return'OUT OF BOUNDS';return/^(NO_RECEIVER|REACHED|LOW|TOO_LOW|TOO_HIGH|OVERTHROWN)$/.test(y||'')?'BAD THROW':''}catch(e){return''}}
/* the parts: [class, words]. m = what happened, w = why, s = where they go on, x = their call */
function parts(t,sub){const r=G.dfo?null:G.recap,o=[],T=String(t),S1=String(sub||'').split('\n').filter(q=>q&&!/^EXTRA POINT OR TWO/.test(q)).map(q=>q.toUpperCase().replace(/\bYDS\b/g,'YARDS'));
 if(REP.test(T)){let m=T.replace(/!/g,'').replace(/ · /g,', ').replace(/^PUNT (?=\d)/,'PUNT, ').replace(/\bYDS\b/,'YARDS');
  if(r&&r.kind==='td'&&/^TOUCHDOWN/.test(T)&&r.gain>0)m='TOUCHDOWN, '+r.gain+'-YARD '+(r.tgt!==undefined||r.air!==undefined?'CATCH':'RUN');else if(r&&T==='TURNOVER ON DOWNS'&&r.kind!=='incomplete')m+=', '+yds(r.gain|0);
  o.push(['m',m]);if(/^(INTERCEPTED|PICK SIX)/.test(T)&&r&&r.rsn)o.push(['w',SAME[r.rsn]||r.rsn]);for(const q of S1)o.push(['s',q]);return o}
 if(!r)o.push(['m',T.replace(/^SACK! /,'SACKED, ').replace('FIRST DOWN! ','').replace(/-(?=\d)/,'−').replace(' YDS',' YARDS')]);
 else if(r.kind==='incomplete')o.push(['m','INCOMPLETE']);
 else if(r.kind==='sack')o.push(['m','SACKED, '+yds(r.gain|0)]);
 else o.push(['m',yds(r.gain|0)+(r.kind==='complete'?', CATCH':', RUN')]);
 if(r){let w=r.kind==='incomplete'&&fell()||r.rsn||'';if(!w&&r.kind==='incomplete'){const x=XPL.last(),e=x&&x.F&&x.F.thr&&x.F.thr.end;w=r.why||END[e]||''}w=SAME[w]||w;if(w)o.push(['w',w])}
 if(r&&r.def&&dtIsOn())o.push(['x','THEY RAN '+r.def]);
 return o}
/* the quick word on the field; the pack says a sack, a pick and a fumble by itself */
function word(t,col){try{if(typeof N3.v.say!=='function')return;const T=String(t),w=/^FIRST DOWN!/.test(T)?'FIRST DOWN!':REP.test(T)&&!/^(INTERCEPTED|FUMBLE|PICK SIX)/.test(T)?T.replace(/^TOUCHDOWN ·.*/,'TOUCHDOWN!').replace(/ · /g,', ').replace(/^PUNT.*/,'').replace(/^TWO-POINT TRY$/,'').replace(/^TWO-POINT CONVERSION GOOD!/,'TWO POINTS!').replace(/^TWO-POINT TRY FAILED/,'NO GOOD!').replace(/^ONSIDE KICK, /,''):'';
 if(w)N3.sayTil=performance.now()+(N3.v.say(w.slice(0,26),{bad:/^#(ff6b6b|ffb020)$/i.test(col||'')})||0)}catch(e){quiet('rln:word',e)}}
{const s0=showBanner;showBanner=function(t,sub,secs,fn,col){const v=s0.apply(this,arguments);try{L=null;if(G&&G.bn&&(fn===continueDrive||fn===dfoUp&&!/^POSSESSION/.test(t)||REP.test(t))&&game()){const b=G.bn;b.ln=1;b.dl=null;if(!b.n3h)b.left=secs;L={g:G,b,p:parts(t,sub),h:!!b.n3h,w:[t,col]}}}catch(e){L=null;quiet('rln:showBanner',e)}return v}}
const STAY=new Set(['presnap','patchoice','kickoff']);
const on=()=>!!L&&L.g===G&&(G.mode==='banner'?G.bn===L.b&&!(L.b.pre>0):STAY.has(G.mode)&&!G.kick)&&game();
/* the little words in games; PRACTICE has them all */
function lnWords(){const v=N3.v,k=game()?'g':n3Game()&&N3.ready?'a':'';if(!v||!k||wv===v&&ws===k||typeof v.words!=='function')return;wv=v;ws=k;try{v.words(k==='g'?{skip:SKIP}:true)}catch(e){quiet('rln:words',e)}}
function lnDraw(){try{lnWords();const o=on();if(L&&!o&&!(G===L.g&&G.mode==='banner'&&G.bn===L.b))L=null;
 let e=document.getElementById('n3ln');if(!e){if(!o)return;e=document.createElement('div');e.id='n3ln';e.setAttribute('role','status');app=document.getElementById('app');app.appendChild(e)}
 if(app.classList.contains('lnon')!==o)app.classList.toggle('lnon',o);if(e.hidden===o)e.hidden=!o;if(!o)return;
 if(L.w){const w=L.w;L.w=null;word(w[0],w[1])}
 const tap=L.h&&G.mode==='banner',k=L.p.map(q=>q.join()).join('|')+tap+app.clientWidth;if(e.dataset.k===k)return;e.dataset.k=k;e.className='';
 e.innerHTML=L.p.map(q=>`<span class="ln${q[0]}">${hmEsc(q[1])}</span>`).join('')+(tap?'<span class="lnt">TAP FOR THE NEXT PLAY</span>':'');
 const cut=()=>e.scrollWidth>e.clientWidth+1,rm=c=>{const x=cut()&&e.querySelector(c);if(x)x.remove()};rm('.lnx');if(cut())e.classList.add('sm');{const t=e.querySelector('.lnt');if(cut()&&t)t.textContent='TAP'}rm('.lnw');rm('.lns:last-of-type');rm('.lns')}catch(x){quiet('rln:draw',x)}}
{const b0=bnBox;bnBox=function(){lnDraw();return b0.apply(this,arguments)}}
return{text:()=>on()?L.p.map(q=>q[1]).join(', '):'',draw:lnDraw}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RLN})}catch(e){quiet('rln:start',e)}});
