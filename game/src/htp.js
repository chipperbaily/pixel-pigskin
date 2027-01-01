/* ---------- v6.00 (#608 25, #613; #638, v6.21) THE TRAINING ROOM ----------
   By Art's approved picture (ready\clean-6): TUTORIAL, PRACTICE, QUIZ, PLAYBOOK and CONTROLS at the left; at the right HOW TO PLAY, six lessons, one at a time, with a picture, arrows, a swipe. The words are text.js (less.*): what
   is true for the way you play (GRIDIRON with PULL or BUTTONS, a controller). MORE DETAILS is the long text, a page under it. In a game MENU > HOW TO PLAY is hp.js. One name: HTP.
     HTP.back()  Escape on a page opened from here     HTP.html()  the screen, for hm.js renderHome     HTP.lesson(i)  [title, words, picture] ---------- */
const HTP=(()=>{
const D={i:0,more:false,x:null,sub:''};   /* sub (v6.45): the door whose page is open; Escape and B come back here from it */
const n3=()=>n3Pick()==='new',pad=()=>PADS.has(),btn=()=>n3()&&(pad()||n3Pass()==='BUTTONS');
/* ----- the pictures ----- */
const me=(x,y,n)=>`<circle cx="${x}" cy="${y}" r="13" class="m"/><text x="${x}" y="${y+5}" class="n">${n}</text>`,op=(x,y)=>`<path d="M${x-11} ${y-11}l22 22m0-22l-22 22" class="o"/>`,ln=(d,c)=>`<path d="${d}" class="${c}"/>`,tap=(x,y)=>`<circle cx="${x}" cy="${y}" r="24" class="t"/><circle cx="${x}" cy="${y}" r="32" class="t2"/>`,
 tag=(x,y,w,t,on)=>`<rect x="${x}" y="${y}" width="${w}" height="40" class="${on?'g on':'g'}"/><text x="${x+w/2}" y="${y+26}" class="gt${on?' on':''}">${t}</text>`;
const field=(()=>{let g='';for(let i=-4;i<11;i++)g+=`<rect x="${i*84}" y="-400" width="42" height="980" class="f2"/><rect x="${i*84-1}" y="-400" width="3" height="980" class="fl"/>`;return g})();
const catchR='<ellipse cx="428" cy="66" rx="30" ry="14" class="r"/>';
const PIC={pull:()=>ln('M168 106L96 130','y')+ln('M168 106Q290 -20 420 62','d')+catchR+me(168,106,12)+me(410,80,1)+op(350,118)+tap(90,132),
 btn:()=>ln('M150 110Q280 -14 402 56','d')+catchR+me(150,110,12)+me(410,80,1)+op(350,124)+`<circle cx="410" cy="34" r="17" class="g on"/><text x="410" y="40" class="gt on">X</text>`+tap(410,34),
 quick:()=>ln('M150 110L356 54','d')+me(150,110,12)+me(380,48,1)+me(330,138,2)+op(446,88)+tap(380,48),
 run:()=>ln('M130 96C220 96 230 40 330 44S400 96 446 90','y')+'<path d="M440 76L464 88L442 102Z" class="yf"/>'+me(130,96,28)+op(300,100)+op(390,34)+(pad()?'':tap(130,96)),
 call:()=>me(150,90,12)+ln('M210 40H290L330 18','w')+me(200,40,1)+ln('M210 140H270L300 110','w')+me(200,140,2)+tag(376,122,150,'PLAY CALL',1),
 kick:()=>'<path d="M430 30V84M430 84H486M486 30V84M458 84V120" class="p"/>'+ln('M160 120Q300 -30 452 50','d')+ln('M160 120V160','y')+'<path d="M148 152L160 172L172 152Z" class="yf"/>'+me(160,112,3)+tag(222,128,130,'WIND 5 →'),
 fourth:()=>me(120,90,12)+op(230,50)+op(230,128)+tag(376,20,150,'FIELD GOAL')+tag(376,68,150,'PUNT',1)+tag(376,116,150,'GO FOR IT')};
/* ----- the lessons ----- */
const key=k=>{const g=n3(),p=pad();return k==='pass'?!g?p?'less.pass.pad':'less.pass':p?'less.pass.npad':btn()?'less.pass.btn':'less.pass.pull':k==='quick'?p?'less.quick.pad':g?'less.quick.new':'less.quick':k==='run'?p?g?THR.has(76)?'less.run.xpad':'less.run.npad':'less.run.pad':g?'less.run.new':styShows('runBtn')?'less.run.btn':'less.run':k==='call'?p?g?'less.call.npad':'less.call.pad':'less.call':k==='kick'?g&&n3KickAuto()?'less.kick.auto':p?g?'less.kick.npad':'less.kick.pad':g?'less.kick.new':'less.kick':p&&g?THR.has(76)?'less.fourth.xpad':'less.fourth.npad':'less.fourth'};
const L=[['pass','PASS'],['quick','QUICK THROW'],['run','RUN'],['call','PLAY CALL'],['kick','KICK'],['fourth','4TH DOWN']];
const lesson=i=>{const[k,n]=L[i],p=k==='pass'?PIC[btn()||pad()?'btn':'pull']():PIC[k]();return[n,(()=>{const j=key(k),c=!pad()&&matchMedia('(pointer:fine)').matches;return pad()&&!n3()&&j==='less.fourth'?'VIEW or Y opens punt and field goal. Or press A and go for it.':c&&j==='less.pass.btn'?"Space snaps. Then press your man's number, or click his tag.":c&&j==='less.run.new'?'Steer with the arrows or W A S D. Space jukes.':txh(j)})(),`<svg viewBox="0 0 542 178" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="-400" y="-400" width="1400" height="980" class="f1"/>${field}${p}</svg>`]};
const right=()=>{const[n,w,p]=lesson(D.i);return`<div class="hts"><b>HOW TO PLAY</b><i></i><button type="button" class="htl" data-htp="more">More details</button><button type="button" class="htl" data-hn="reset">${HOME.hnDone?'Tips will show again':'Show tips again'}</button></div>${p}<div class="htw"><h2>${n}</h2><p>${w}</p></div><nav class="htn"><button type="button" data-htp="-1" aria-label="Lesson before">${STP.AR(-1)}</button><span role="img" aria-label="Lesson ${D.i+1} of 6">${L.map((x,i)=>`<i class="${i===D.i?'on':''}"></i>`).join('')}</span><button type="button" data-htp="1" aria-label="Next lesson">${STP.AR(1)}</button></nav>`};
const door=(at,n,w,y)=>`<button type="button" class="${y?'y':''}" ${at}><b>${n}</b><small>${w}</small></button>`;
const HOMEB='<button type="button" class="kbt y" data-shh="home">HOME</button>';
function htpHtml(){if(D.more)return`<div class="htp"><header class="hth"><button type="button" class="kbk" data-htp="back">${STP.AR(-1)}BACK</button><h1>MORE DETAILS</h1><i></i>${HOMEB}</header><div class="hpt htm">${details()}</div></div>`;
 return`<div class="htp"><header class="hth"><h1>TRAINING ROOM</h1><i></i>${HOMEB}</header>
 <div class="htg"><div class="htd">${door('data-hm="tut"','TUTORIAL','Play a few easy downs',1)}${door('data-trn="open" data-from="hp"','PRACTICE','Any play, any defense')}${door('data-qpz="go"','QUIZ','What defense is this?')}${door('data-htp="book"','PLAYBOOK','Every play and defense')}${door('data-ctrp="set"','CONTROLS','What each button does')}</div><section class="htr" aria-live="polite">${right()}</section></div></div>`}
/* ----- the long text ----- */
function details(){const T=(h,k)=>`<h4>${h}</h4><p>${txh(k)}</p>`;return`${n3()?hpNewHtml()+`<h4>${N3.old}</h4>`:''}${hpCards('SET')}${n3()?'':hpNewHtml()}
<h4>ON A PHONE</h4><p>${sc(tx('how.phone'))}</p>${T('STARTING OUT','how.start')}${T('EACH WEEK','how.week')}${T('SCRIMMAGE','how.scrim')}
<h4>LEAGUE FORMATS</h4><p>${sc(`PRO LEAGUE: ${LGF.NFL.help}<br>COLLEGE LEAGUE: ${LGF.COL.help}`)}<br>${txh('how.formats')}</p>${T('ADD TO HOME SCREEN','how.install')}<p>${txh('how.problem')}</p>`}
function htpGo(d){D.i=(D.i+d+L.length)%L.length;const e=document.querySelector('.htr');if(!e)return;const f=document.activeElement&&e.contains(document.activeElement);e.innerHTML=right();if(f){const b=e.querySelector(`[data-htp="${d}"]`);if(b)b.focus({preventScroll:true})}}
/* CONTROLS is opened by ctrp.js: noted before that, while this page is still there */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.htd [data-ctrp]'))D.sub='ctl'},true);
/* v6.45 (owner, Dec 29): one step back from PLAYBOOK or CONTROLS is this page, not HOME; the ring is on the door he came through. pad.js pnBack asks */
function htpBack(){const k=D.sub;if(!k||G||!UI.hm||!/^(book|gset)$/.test(UI.scr))return false;openHelp();const b=document.querySelector(k==='book'?'.htd [data-htp=book]':'.htd [data-ctrp]');if(b)b.focus({preventScroll:true});return true}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-htp],.htp [data-shh]');if(!b)return;const a=b.dataset.htp;if(!a)openHome();else if(a==='1'||a==='-1')htpGo(+a);else if(a==='book'){hmOpen('pb');D.sub='book'}else{D.more=a==='more';renderHome();const m=$('menu');if(m)m.scrollTop=0;const f=document.querySelector(D.more?'.hth .kbk':'.htl');if(f)f.focus({preventScroll:true})}}catch(x){quiet('htp:click',x)}});
/* a swipe over the lesson */
document.addEventListener('pointerdown',e=>{D.x=e.target.closest&&e.target.closest('.htr')?[e.clientX,e.clientY]:null});
document.addEventListener('pointerup',e=>{try{const p=D.x;D.x=null;if(!p||e.target.closest('[data-htp]'))return;const dx=e.clientX-p[0],dy=e.clientY-p[1];if(Math.abs(dx)>40&&Math.abs(dx)>1.5*Math.abs(dy))htpGo(dx<0?1:-1)}catch(x){quiet('htp:swipe',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{HTP})}catch(e){quiet('htp:start',e)}});
return{html:htpHtml,lesson,open(){D.more=false;D.sub=''},back:htpBack,left(){D.sub=''}}})();
