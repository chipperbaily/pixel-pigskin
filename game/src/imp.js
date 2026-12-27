/* ---------- v4.98 (#206 E): IMPACT POLISH (CASUAL) ----------
   1. BIG GAIN, SACK and INTERCEPTED are big and at the spot, in the regular bold font, held about 1 s, never on top of each other:
      - a routine play's result word (dbx.js, slides into the DOWN BOX) already carries SACK −6; a gain of 20+ now reads BIG GAIN +23 (yellow, larger);
        so the small pixel pops SACK! and BIG GAIN! are not drawn in CASUAL (one word, not two);
      - INTERCEPTED! (mid-play, before the turnover banner) is a big red word at the catch, 1 s, gone at once when a full-width banner shows.
   2. Deep ball (the engine's p.deep, 20+ yd in the air): the camera leans ahead toward where the ball will come down, and back when it lands;
      the crowd already rises for a deep ball in the air (snd.js sndLevel CROWD_SWELL).
   3. First down: the chains move (beat.js) and the crowd pops (fx-listen FIRST_DOWN -> sndFan), already in place.
   STANDARD / COACH: unchanged (STY_TABLE impact, CASUAL only). */
const IMP={gain:null,el:null,t:0};
{const e0=endPlay;endPlay=function(kind,x){try{IMP.gain=G&&kind!=='incomplete'&&kind!=='sack'&&isFinite(x)?Math.round(x-G.los):null}catch(e){IMP.gain=null}return e0.apply(this,arguments)}}   /* the yards of this play, for the result word (engOn keeps one listener per event, so not that) */
{const w0=dbxWord;dbxWord=function(t){const r=w0(t);try{if(styShows('impact')&&IMP.gain!=null&&IMP.gain>=20&&(r[1]==='good'||r[1]==='fd'))return['BIG GAIN +'+IMP.gain,'big']}catch(e){quiet('imp:dbxWord',e)}return r}}
{const m0=moment;moment=function(kind,text,o){try{if(kind==='CALLOUT'&&styShows('impact')&&G&&!G.dfo){
  if(text==='SACK!'||text==='BIG GAIN!')return;   /* the result word says it, big */
  if(text==='INTERCEPTED!'&&o&&isFinite(o.x)){impShow('INTERCEPTED!',o.x,o.y,'bad');return}}}catch(e){quiet('imp:moment',e)}return m0.apply(this,arguments)}}
function impShow(w,x,y,k){let e=IMP.el;if(!e){e=IMP.el=document.createElement('div');e.id='dimp';(document.getElementById('app')||document.body).appendChild(e)}
 e.textContent=w;e.className='on '+k;e.style.left=dbxScreenX(x)+'px';e.style.top=dbxScreenY(y)+'px';IMP.t=performance.now()+1000}
function impTick(){const e=IMP.el;if(!e||!e.classList.contains('on'))return;
 const big=G&&G.mode==='banner'&&G.bn&&!G.bn.slide;if(big||performance.now()>IMP.t||!G||!GMD)e.className=''}
{const c0=camTarget;camTarget=function(){const f=c0();try{const p=G&&G.play,b=p&&p.ball;if(styShows('impact')&&!G.dfo&&!LV.on&&p&&p.phase==='air'&&p.deep&&b&&b.dur>0){
  const u=Math.max(.15,Math.min(1,b.t/b.dur)),tx=b.sx+(b.x-b.sx)/u,lean=clamp((tx-b.x)*.5,0,10)*(1-u*u);return clamp(f+lean,-10,110-VW)}}catch(e){quiet('imp:camTarget',e)}return f}}
(function impLoop(){try{impTick()}catch(e){quiet('imp:impLoop',e)}requestAnimationFrame(impLoop)})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{IMP,impShow})}catch(e){quiet('imp:start',e)}})}catch(e){quiet('imp:start',e)}
