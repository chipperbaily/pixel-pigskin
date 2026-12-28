/* ---------- v4.91 (#206 A): CASUAL GAME FEEL, THE DOWN BOX ----------
   One clear board for your drive, OFF the field: the band between the scoreboard and the field (fit() in p4.js makes room with dbxRoom, so the
   field is a little shorter and the box never covers a player). It stands over the line of scrimmage like a real down marker and slides with the
   ball: down and distance, the spot, the quarter and clock (regular bold, big). Stakes on the box: 3rd down yellow, 4th down orange, RED ZONE
   (red edge, and a soft pulse in the end zone: dbxZone), GOAL TO GO, a low clock (orange, ticking) in the last minute of a half (scaled to the
   quarter, as #105), a TWO-MINUTE WARNING moment at each half's late point, and in the last minute of a close game one more line
   ("DOWN 4 · 0:48 LEFT" / "UP 3 · RUN THE CLOCK").
   Results: a routine play's result is one big word at the spot (+7, FIRST DOWN!, INCOMPLETE, SACK −6) that after about 1 s slides into the box;
   then the box shows the new down. Full-width banners stay for touchdowns, turnovers, kicks and the ends of quarters.
   CASUAL only (STY_TABLE downBox / resultSlide); STANDARD and COACH are unchanged. The corner down label (#ghdd) goes while the box shows. */
const DBX={el:null,res:null,tmw:null,hold:0,frozen:'',lastHtml:'',x:-1};
function dbxRoom(kb){return 0}   /* v5.58 (#389, owner's pick B): the DOWN BOX sits in the top bar in every game (#app.gm #dbox), so no band of its own (v5.54 #386 did this for NEW) */
const dbxRM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const dbxMS=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const dbxHalfLeft=()=>G.ot||G.half?G.clock:Math.max(0,G.clock-G.qLen*2);   /* seconds left in this half */
/* v5.02 (#215 1): the in-game REPLAY (HL.rp) hides the DOWN BOX, as HIGHLIGHTS does */
const dbxCovered=()=>{try{const g=document.getElementById('gset');return!!(g&&g.classList.contains('on'))||scrOpenOv().some(k=>k!=='dcip')}catch(e){return false}};   /* v5.17 (#253 1): under SETTINGS and every overlay, as under REPLAY */
function dbxOn(){try{return!!(GMD&&G&&styShows('downBox')&&!dbxCovered()&&!(typeof HL!=='undefined'&&HL.rp)&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&G.poss==='me'&&!G.pat&&!/^(kickoff|kickaim|kick|patchoice|pbp|over|half)$/.test(G.mode))}catch(e){return false}}
function dbxScreenX(x){const cv=document.getElementById('c');if(!cv)return -1;const r=cv.getBoundingClientRect();return r.left+sx(x)*r.width/cv.width}
function dbxScreenY(y){const cv=document.getElementById('c');if(!cv)return -1;const r=cv.getBoundingClientRect();return r.top+(sy(y)-FT+HR)*r.height/cv.height}   /* v6.09: from the field's top edge, as ptc does */
function dbxHtml(){
 const ql=qLbl(G),qn=/^Q[1-4]$/.test(ql)?+ql[1]:0,cq=qn?Math.max(0,G.clock-(4-qn)*G.qLen):G.clock,hl=dbxHalfLeft(),low=hl>0&&hl<=G.qLen/3;
 const d=Math.min(G.down,4),gtg=G.fd>=100,rz=G.los>=80;let cls='dbx'+(d===3?' d3':d===4?' d4':'')+(rz?' rz':'')+(low?' low':'');
 let ln='';if((G.half||G.ot)&&G.clock<=G.qLen/3&&G.clock>0){const df=G.me-G.op;if(Math.abs(df)<=8)ln=df<0?'DOWN '+(-df)+' · '+dbxMS(G.clock)+' LEFT':df>0?'UP '+df+' · RUN THE CLOCK':'TIED · '+dbxMS(G.clock)+' LEFT'}
 return{cls,h:`<b class="dbd">${ORD[d-1]} &amp; ${gtg?'GOAL':togo()}</b><span class="dbs">${spotTxt(G.los)}</span><span class="dbc">${ql} ${dbxMS(cq)}</span>${rz?'<i class="dbz">RED ZONE</i>':''}${ln?`<span class="dbl">${ln}</span>`:''}`}}
function runBtnTick(){try{const b=document.getElementById('bRun');if(!b)return;
 const on=!!G&&styShows('runBtn')&&G.mode==='presnap'&&!G.rn&&!G.dfo&&ctlWants('bPlay')&&!!document.getElementById('bPlay').dataset.m&&rbBack();
 ctlWant('bRun',on);const sd=CBS==='l'?'l':'r';if(!b.classList.contains(sd)){b.classList.remove('l','r');b.classList.add(sd)}}catch(e){ctlWant('bRun',false)}}
try{document.getElementById('bRun').addEventListener('click',e=>{e.preventDefault();try{if(G&&G.mode==='presnap'&&!G.rn&&rbBack())INP.snap('run')}catch(_){quiet('dbx:on click',_)}})}catch(e){quiet('dbx:start',e)}   /* v4.93 (#206 C): one tap snaps the ball and hands it to the RB */
function dbxTick(){runBtnTick();try{
 const on=dbxOn();try{ctlWant('ghdd',!on)}catch(e){quiet('dbx:dbxTick',e)}
 let e=DBX.el;if(!on){if(e&&!e.hidden)e.hidden=true;dbxTmw();return}
 if(!e){e=DBX.el=document.createElement('div');e.id='dbox';e.setAttribute('role','status');e.setAttribute('aria-live','polite');(document.getElementById('app')||document.body).appendChild(e)}
 e.hidden=false;const now=performance.now(),c=dbxHtml(),key=c.cls+'|'+c.h;
 if(now<DBX.hold){if(e.dataset.k!==DBX.frozen){e.dataset.k=DBX.frozen;const[f0,f1]=DBX.frozen.split('||');e.className=f0;e.innerHTML=f1}}
 else{if(e.dataset.k!==key){const was=e.dataset.k;e.dataset.k=key;e.className=c.cls+(was&&DBX.hold&&now-DBX.hold<600?' new':'');e.innerHTML=c.h}DBX.lastHtml=c.cls+'||'+c.h}
 if(DBX.x!==null){DBX.x=null;e.style.left=''}   /* v5.58 (#389): in the top bar (no arrow to the line) */
 dbxTmw()}catch(x){quiet('dbx:dbxTick',x)}}
/* the TWO-MINUTE WARNING: once per half, when the half's late point (2/3 of a quarter, as #105) is passed */
function dbxTmw(){try{if(!GMD||!G||G.ot||!styShows('downBox'))return;const k=G.half?'tmw2':'tmw1',hl=dbxHalfLeft();if(G[k]||hl<=0||hl>G.qLen*2/3)return;G[k]=1;
 let t=DBX.tmw;if(!t){t=DBX.tmw=document.createElement('div');t.id='dbtmw';(document.getElementById('app')||document.body).appendChild(t)}
 t.textContent='TWO-MINUTE WARNING';t.className='on';setTimeout(()=>{try{t.className=''}catch(e){quiet('dbx:dbxTmw',e)}},1600)}catch(e){quiet('dbx:dbxTmw',e)}}
/* RED ZONE: a soft pulse over the end zone you are driving at (drawn on the field's top layer, under everything else) */
function dbxZone(){if(!dbxOn()||G.los<80)return;const a=.10+.07*Math.sin(performance.now()/260),x0=sx(100),x1=sx(110);cx.fillStyle='rgba(255,60,60,'+a.toFixed(3)+')';cx.fillRect(Math.min(x0,x1),FT,Math.abs(x1-x0),FB-FT)}
/* a routine result (endPlay's 1 s banner that continues the drive) becomes one big word that slides into the box */
/* CASUAL how-to line at the snap: shown until one good play, then only on the snap after a mistake (sack, incomplete, a loss) */
function dbxHintOff(){try{return styShows('downBox')&&!!DBX.good&&!DBX.miss}catch(e){return false}}
function dbxWord(t){t=String(t||'');let m;if(/^FIRST DOWN/.test(t))return['FIRST DOWN!','fd'];if((m=t.match(/SACKED!\s*(-?\d+)/)))return['SACK '+m[1].replace('-','−'),'bad'];
 if(/INCOMPLETE/.test(t))return['INCOMPLETE','inc'];if(/NO GAIN/.test(t))return['NO GAIN','inc'];if((m=t.match(/([+-]\d+)\s*$/)))return[m[1].replace('-','−'),+m[1]<0?'bad':'good'];return[t,'good']}
{const s0=showBanner;showBanner=function(t,sub,secs,fn,col,tc){const was=DBX.lastHtml,ok=(()=>{try{return styShows('resultSlide')&&fn===continueDrive&&G&&!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)&&GMD}catch(e){return false}})();
 const r=s0.apply(this,arguments);if(!ok||!G.bn)return r;G.bn.slide=true;
 try{const[w,k]=dbxWord(t);if(k==='good'||k==='fd'){DBX.good=true;DBX.miss=false}else DBX.miss=true;
  if(n3Game()&&document.getElementById('app').classList.contains('n3on')){DBX.hold=0;return r}   /* v5.81 (#499, owner's yes): STADIUM shows the result once, in its box, and the DOWN BOX has the new down with it */
  let e=DBX.res;if(!e){e=DBX.res=document.createElement('div');e.id='dres';(document.getElementById('app')||document.body).appendChild(e)}
  const X=dbxScreenX(G.los),Y=dbxScreenY(G.bp&&isFinite(G.bp.y)?G.bp.y:20);e.textContent=w;e.className='on '+k;e.style.transition='none';e.style.left=X+'px';e.style.top=Y+'px';e.style.opacity='1';e.style.transform='translate(-50%,-50%) scale(1)';
  DBX.frozen=was||DBX.frozen;const T0=dbxRM()?600:900,T1=dbxRM()?0:420;DBX.hold=performance.now()+T0+T1;
  setTimeout(()=>{try{const b=DBX.el;if(!b||b.hidden||T1===0){e.className='';return}const r2=b.getBoundingClientRect();e.style.transition='left .42s ease-in, top .42s ease-in, transform .42s ease-in, opacity .42s ease-in';e.style.left=(r2.left+r2.width/2)+'px';e.style.top=(r2.top+r2.height/2)+'px';e.style.transform='translate(-50%,-50%) scale(.35)';e.style.opacity='.15'}catch(x){quiet('dbx:showBanner',x)}},T0);
  setTimeout(()=>{try{e.className='';e.style.opacity='0'}catch(x){quiet('dbx:showBanner',x)}},T0+T1+30)}catch(x){quiet('dbx:showBanner',x)}
 return r}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{DBX,hlTop,hlScore,dbxOn,dbxHtml,dbxWord,dbxTick,HL,rplOpen,rplClose})}catch(e){quiet('dbx:start',e)}})}catch(e){quiet('dbx:start',e)}
