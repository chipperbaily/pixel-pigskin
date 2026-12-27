/* ---------- v5.92 (#575 8): CONTROLS ----------
   One page: a controller with its buttons named, and the keyboard, for the engine you play (STADIUM or PIXEL; the two buttons on top switch).
   It opens from MENU and from SETTINGS > PLAY, where there is a keyboard, a mouse or a controller (never on a phone without one). The rows say what gp.js, pad.js,
   p4-loop.js and n3.js (STADIUM: the pack's own controller) do: change them together. */
const CTRP=(()=>{
const P={e:''};
const ctrpHas=()=>{try{return keyOn()||!!gpPad()||matchMedia('(any-hover:hover) and (any-pointer:fine)').matches}catch(e){return false}};
const ctrpEng=()=>P.e||(G?n3Game()?'new':'classic':(()=>{try{return n3Eng()}catch(e){return'classic'}})());
/* button, before the snap, in the play, in the menus */
const CTRP_PAD={
 get new(){const F=PADS.face(),fun=funOn(),t=b=>(F?'Tap: throw to '+b+'. Hold: a lob':'Throw to '+b);return[['A','Snap',t('A')+'. On a run: juke'+(fun?'. Ball in the air: go up for it':''),'Pick'],['B','Play call',t('B')+(fun?'. On a run: spin':''),'Back'],['X','Make it a run',t('X')+(fun?'. On a run: stiff arm':''),''],['Y','Kick on 4th down',t('Y'),'More about it'],
  ['RB','Tap: turn the camera. Hold it and press a receiver\'s button: change his route',t('RB'),'Next tab'],['LB','With RB: the back\'s route','','Tab before'],['RT','zoom',(F?'':'Hold as you let go: a lob. ')+'On a run: juke','Next page'],['LT','',F?'':'While you hold a throw: the stick moves its spot','Page before'],
  ['A RECEIVER\'S BUTTON, TWICE','','Quickly: a pump fake',''],
  ['D-PAD','Left, right: swap the play. Up, down: CHECK','','Move'],['LEFT STICK','','Move the QB, steer the runner','Move'],['RIGHT STICK','','Turn the QB\'s eyes: the defense goes where he looks',''],['START','Menu','Menu','']]},
 classic:[['A','Snap','Throw to A','Pick'],['B','','Throw to B','Back'],['X','Run it','Throw to X',''],['Y','CHECK','Throw to Y','More about it'],
  ['RB','Motion','Throw to RB','Next tab'],['LB','','Bullet on or off','Tab before'],['RT','','Juke','Next page'],['LT','','Option: the QB keeps it','Page before'],
  ['D-PAD','Left, right: pick the gap','Up, down: steer','Move'],['LEFT STICK','','Steer','Move'],['VIEW','Play call','',''],['START','Menu','Menu','']]};
/* FUN moves can happen now (pk.js: ARCADE, FUN on, FUN MOVES on) */
function funOn(){try{const o=pkoOpts();return !!(o&&o.funMoves===true&&pkoList().some(e=>e.id==='funMoves'&&pkoOn(e,pkoList())))}catch(e){return false}}
const CTRP_KEY={
 get new(){return[['Space','Snap. On a run: juke'],['1 to 5','Before the snap: change his route. Then: throw to him'],['Shift + 1 to 5','Throw him a lob'],['Arrows or W A S D','Move the QB, steer the runner'],['C','Play call'],['A','CHECK'],['K, F','Punt, field goal'],['V','Turn the camera'],['Mouse','Click a receiver\'s tag to throw, or drag to aim a lob'],...(funOn()?[['Q, E','On a run: spin, stiff arm'],['Space or J','Ball in the air: go up for it']]:[])]},
 classic:[['P','Snap'],['R','Run it'],['1 to 5','Quick throw'],['Up, down or W, S','Steer'],['Space or Shift','Juke'],['B','Bullet on or off'],['Left, right','Pick the gap on a run'],['C','Play call'],['A','CHECK'],['K, F','Punt, field goal'],['M','Motion, or sound off and on']]};
const CTRP_MENU=[['Arrows','Move'],['Enter','Pick'],['Escape','Back. In a game: the menu'],['I','More about it']];
function ctrpPic(){const T=(x,y,t,s)=>`<text x="${x}" y="${y}" font-size="${s||15}" text-anchor="middle">${t}</text>`,b=(x,y,t,c)=>`<circle cx="${x}" cy="${y}" r="17" fill="#0b1020" stroke="${c}" stroke-width="3"/>${T(x,y+6,t,17)}`;
 return`<svg class="ctrps" viewBox="0 0 480 300" role="img" aria-label="A controller"><g fill="var(--c-pn2,#2b3a55)" stroke="var(--c-line,#5a6b8c)" stroke-width="3"><rect x="78" y="40" width="84" height="30" rx="10"/><rect x="318" y="40" width="84" height="30" rx="10"/><rect x="92" y="8" width="56" height="26" rx="9"/><rect x="332" y="8" width="56" height="26" rx="9"/>
 <path d="M118 74 H362 C410 74 428 110 440 160 C452 212 458 262 426 276 C396 288 372 252 350 222 H130 C108 252 84 288 54 276 C22 262 28 212 40 160 C52 110 70 74 118 74 Z"/></g>
 <g fill="#fff" font-family="Atk,sans-serif" font-weight="700">${T(120,27,'LT')}${T(360,27,'RT')}${T(120,61,'LB')}${T(360,61,'RB')}
 <circle cx="118" cy="130" r="29" fill="#0b1020" stroke="#8fa3c8" stroke-width="3"/><circle cx="118" cy="130" r="17" fill="#33425f"/>${T(112,178,'LEFT STICK',12)}
 <path d="M167 184h22v-22h22v22h22v22h-22v22h-22v-22h-22z" transform="translate(8 -2)" fill="#0b1020" stroke="#8fa3c8" stroke-width="3"/>${T(208,250,'D-PAD',12)}
 <rect x="194" y="112" width="30" height="18" rx="8" fill="#0b1020" stroke="#8fa3c8" stroke-width="2"/>${T(209,104,'VIEW',12)}<rect x="256" y="112" width="30" height="18" rx="8" fill="#0b1020" stroke="#8fa3c8" stroke-width="2"/>${T(271,104,'START',12)}
 ${b(362,162,'A','#4ee08a')}${b(398,128,'B','#ff6b6b')}${b(326,128,'X','#4ea3ff')}${b(362,94,'Y','#ffd400')}<circle cx="296" cy="190" r="22" fill="#0b1020" stroke="#8fa3c8" stroke-width="3"/><circle cx="296" cy="190" r="12" fill="#33425f"/></g></svg>`}
function ctrpHtml(){const e=ctrpEng(),two=(()=>{try{return n3CanOffer()}catch(x){return false}})(),k=e==='new'&&two?'new':'classic',c=x=>x?hmEsc(x):'';
 return`<div class="hph"><h1 class="mh">CONTROLS</h1><button class="btn alt" data-ctrp="close">CLOSE</button></div>
<div class="ctrpb">${two?`<div class="row ctrpe" role="tablist" aria-label="Engine">${[['classic',N3.old],['new',N3.label]].map(x=>`<button type="button" class="btn xs ${x[0]===k?'sel':'alt'}" role="tab" aria-selected="${x[0]===k}" data-ctrp="e:${x[0]}">${x[1]}</button>`).join('')}</div>`:''}
${PADS.has()?`<div class="row ctrpe">${PADS.btn()}</div>`:''}<section class="ctrpc">${ctrpPic()}<table class="ctrpt"><thead><tr><th>Button</th><th>Before the snap</th><th>In the play</th><th>Menus</th></tr></thead><tbody>${CTRP_PAD[k].map(r=>`<tr><th>${r[0]}</th><td>${r[1]==='zoom'?(N3.pack>=49?'Hold: zoom out':''):c(r[1])}</td><td>${c(r[2])}</td><td>${c(r[3])}</td></tr>`).join('')}</tbody></table></section>
<p class="sm ctrpn">Kicks, when SETTINGS > Kicks isn't on AUTO: ${k==='new'?'A snaps. Pull the left stick down for power, left and right to aim, then A kicks. On a keyboard: Space, Down arrow, Left and Right, Space.':'hold A for power, the left stick aims, let go to kick.'}</p>
<h4>KEYBOARD${k==='new'?' AND MOUSE':''}</h4><div class="ctrpk"><table class="ctrpt"><tbody>${CTRP_KEY[k].map(r=>`<tr><th>${r[0]}</th><td>${c(r[1])}</td></tr>`).join('')}</tbody></table><table class="ctrpt"><thead><tr><th colspan="2">In the menus</th></tr></thead><tbody>${CTRP_MENU.map(r=>`<tr><th>${r[0]}</th><td>${c(r[1])}</td></tr>`).join('')}</tbody></table></div></div>`}
function ctrpOpen(){P.e='';const e=scrOvMake('ctrp');e.innerHTML=ctrpHtml();scrOvShow('ctrp');ctlApply()}
function ctrpClose(){scrOvHide('ctrp',true);ctlApply()}
const ctrpBtn=c=>ctrpHas()?`<button type="button" class="${c}" data-ctrp="open">CONTROLS</button>`:'';
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-ctrp]');if(!b)return;const a=b.dataset.ctrp;if(a==='open')ctrpOpen();else if(a==='close')ctrpClose();else if(a.startsWith('e:')){P.e=a.slice(2);const s=$('ctrp'),y=s.scrollTop;s.innerHTML=ctrpHtml();s.scrollTop=y;const f=s.querySelector('[data-ctrp="'+a+'"]');if(f)f.focus({preventScroll:true})}}catch(x){quiet('ctrp:click',x)}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('ctrp')){e.preventDefault();e.stopImmediatePropagation();ctrpClose()}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{ctrpOpen,ctrpClose,CTRP_PAD,CTRP_KEY})}catch(e){quiet('ctrp:start',e)}});
const ctrpRedraw=()=>{const s=$('ctrp');if(s&&scrOvOn('ctrp')){const y=s.scrollTop;s.innerHTML=ctrpHtml();s.scrollTop=y}};
return{redraw:ctrpRedraw,has:ctrpHas,btn:ctrpBtn,open:ctrpOpen,close:ctrpClose}})();
